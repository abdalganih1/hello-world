/* مواعيد · Worker لنظام حجز المواعيد (SaaS للعيادات)
   - clinic.md2.dev/            صفحة التعريف + إنشاء عيادة جديدة
   - clinic.md2.dev/<slug>/     تطبيق العيادة (PWA) للطبيب والسكرتيرة والمريض، باسم العيادة وشعارها
   - /api/...                   الواجهة الخلفية (D1)
   - cron كل 5 دقايق            تنبيهات قبل الموعد: الصبح بنفس اليوم، وقبل ساعة
   الدخول: رقم الهاتف + رمز من 4 أرقام ضمن كل عيادة، مع قفل بعد المحاولات الغلط. */

import { sendPush } from "./push.js";
import { seedDemo } from "./demo.js";

const DAY = 86400000, MIN = 60000;
const RESERVED = new Set(["api", "assets", "admin", "vendor", "img", "static", "www", "app", "sw.js", "favicon.ico", "robots.txt"]);
const ROLES = ["doctor", "secretary", "patient"];
const ACTIVE = ["requested", "confirmed"];
const STATUSES = ["requested", "confirmed", "done", "cancelled", "rejected", "noshow"];
const DEFAULT_SETTINGS = {
  hours: { 0: [["10:00", "14:00"], ["17:00", "20:00"]], 1: [["10:00", "14:00"], ["17:00", "20:00"]], 2: [["10:00", "14:00"], ["17:00", "20:00"]], 3: [["10:00", "14:00"], ["17:00", "20:00"]], 4: [["10:00", "14:00"]], 5: [], 6: [["10:00", "14:00"], ["17:00", "20:00"]] },
  slot: 20, auto_confirm: false, allow_signup: true, morning: 8, closed: [], notice: "", max_days: 30,
};

// ---------- أدوات ----------
const te = new TextEncoder();
const json = (obj, status = 200, headers = {}) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
const err = (msg, status = 400, extra = {}) => json({ error: msg, ...extra }, status);
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const rand = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (s) => hex(await crypto.subtle.digest("SHA-256", te.encode(s)));
const str = (v, max = 200) => (typeof v === "string" ? v : v == null ? "" : String(v)).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
const int = (v, d = 0) => (Number.isFinite(+v) ? Math.trunc(+v) : d);
function randPin() { const a = crypto.getRandomValues(new Uint32Array(1))[0] % 10000; return String(a).padStart(4, "0"); }

// أرقام عربية/فارسية ← لاتينية، وتوحيد الرقم السوري لـ 09xxxxxxxx
export function normPhone(v) {
  let s = String(v || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\D/g, "");
  if (s.startsWith("00")) s = s.slice(2);
  if (s.startsWith("963") && s.length === 12) s = "0" + s.slice(3);
  if (s.length === 9 && s.startsWith("9")) s = "0" + s;
  return s.length >= 7 && s.length <= 15 ? s : "";
}
const normPin = (v) => String(v || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "");
const validPin = (p) => /^\d{4,6}$/.test(p);

async function hashPin(pin, saltHex) {
  const salt = new Uint8Array(saltHex.match(/../g).map((h) => parseInt(h, 16)));
  const key = await crypto.subtle.importKey("raw", te.encode(pin), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 60000 }, key, 256));
}
async function newPinHash(pin) { const salt = rand(16); return { pin_salt: salt, pin_hash: await hashPin(pin, salt) }; }
function safeEq(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }

function clinicSettings(c) { let s = {}; try { s = JSON.parse(c.settings || "{}"); } catch {} return { ...DEFAULT_SETTINGS, ...s, hours: { ...DEFAULT_SETTINGS.hours, ...(s.hours || {}) } }; }
const localParts = (ts, tz) => { const d = new Date(ts + tz * MIN); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay(), h: d.getUTCHours(), mi: d.getUTCMinutes() }; };
const localDate = (ts, tz) => { const p = localParts(ts, tz); return `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`; };
const localToUTC = (dateStr, hm, tz) => { const [y, m, d] = dateStr.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); return Date.UTC(y, m - 1, d, h, mi) - tz * MIN; };
const fmtTime = (ts, tz) => { const p = localParts(ts, tz); const h12 = p.h % 12 || 12; return `${h12}:${String(p.mi).padStart(2, "0")} ${p.h < 12 ? "صباحاً" : "مساءً"}`; };
const AR_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const fmtDay = (ts, tz) => { const p = localParts(ts, tz); return `${AR_DAYS[p.wd]} ${p.d}/${p.m}`; };

// حد محاولات حسب المفتاح (IP غالباً) بجدول rl
async function hit(env, k, limit, windowMs) {
  const now = Date.now();
  const row = await env.DB.prepare("SELECT n, reset FROM rl WHERE k=?").bind(k).first();
  if (!row || row.reset < now) { await env.DB.prepare("INSERT OR REPLACE INTO rl (k, n, reset) VALUES (?, 1, ?)").bind(k, now + windowMs).run(); return true; }
  if (row.n >= limit) return false;
  await env.DB.prepare("UPDATE rl SET n=n+1 WHERE k=?").bind(k).run();
  return true;
}
async function over(env, k, limit) { const row = await env.DB.prepare("SELECT n, reset FROM rl WHERE k=?").bind(k).first(); return !!(row && row.reset > Date.now() && row.n >= limit); }

async function readJSON(req) {
  if (!(req.headers.get("content-type") || "").includes("application/json")) throw new Error("ct");
  const t = await req.text();
  if (t.length > 900000) throw new Error("big");
  return JSON.parse(t || "{}");
}
function pngFromDataURL(v, maxBytes) {
  if (typeof v !== "string" || !v.startsWith("data:image/png;base64,")) return null;
  const s = atob(v.slice(22)); if (s.length > maxBytes) return null;
  const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 ? b : null;
}

// ---------- الجلسات ----------
const cookieName = (slug) => "mw_" + slug.replace(/-/g, "_");
function getCookie(req, name) { const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)")); return m ? m[1] : ""; }
async function startSession(env, user, slug) {
  const token = rand(32), days = user.role === "patient" ? 90 : 30;
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, clinic_id, expires) VALUES (?, ?, ?, ?)").bind(await sha256(token), user.id, user.clinic_id, Date.now() + days * DAY).run();
  return `${cookieName(slug)}=${token}; Path=/; Max-Age=${days * 86400}; HttpOnly; Secure; SameSite=Lax`;
}
async function sessionUser(env, req, clinic) {
  const token = getCookie(req, cookieName(clinic.slug));
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  const row = await env.DB.prepare("SELECT u.* , s.expires FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.clinic_id=?").bind(await sha256(token), clinic.id).first();
  if (!row || row.expires < Date.now() || !row.active) return null;
  return row;
}

// ---------- التنبيهات ----------
async function notifyUsers(env, userIds, payload) {
  if (!env.VAPID_PRIVATE || !userIds.length) return 0;
  const q = `SELECT * FROM push_subs WHERE user_id IN (${userIds.map(() => "?").join(",")})`;
  const { results } = await env.DB.prepare(q).bind(...userIds).all();
  let sent = 0;
  await Promise.all(results.map(async (s) => {
    try {
      const st = await sendPush(env, s, payload);
      if (st === 404 || st === 410) await env.DB.prepare("DELETE FROM push_subs WHERE endpoint=?").bind(s.endpoint).run();
      else if (st < 300) sent++;
    } catch (e) { console.log("push fail", e && e.message); }
  }));
  return sent;
}
async function notifyStaff(env, clinic, payload) {
  const { results } = await env.DB.prepare("SELECT id FROM users WHERE clinic_id=? AND role IN ('doctor','secretary') AND active=1").bind(clinic.id).all();
  return notifyUsers(env, results.map((r) => r.id), payload);
}
const appUrl = (clinic, hash = "") => `/${clinic.slug}/${hash}`;

// ---------- المواعيد المتاحة ----------
async function freeSlots(env, clinic, dateStr, forPatient) {
  const s = clinicSettings(clinic), tz = clinic.tz;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return { slots: [], closed: true };
  const dayStart = localToUTC(dateStr, "00:00", tz), now = Date.now();
  if (dayStart + DAY < now) return { slots: [], closed: true, past: true };
  if (forPatient && dayStart > now + s.max_days * DAY) return { slots: [], closed: true, far: true };
  const wd = new Date(dayStart + tz * MIN).getUTCDay();
  const ranges = (s.closed || []).includes(dateStr) ? [] : s.hours[wd] || [];
  if (!ranges.length) return { slots: [], closed: true };
  const { results } = await env.DB.prepare("SELECT start_ts, dur FROM appointments WHERE clinic_id=? AND start_ts>=? AND start_ts<? AND status IN ('requested','confirmed')").bind(clinic.id, dayStart - 3 * 3600000, dayStart + DAY).all();
  const slot = Math.max(5, Math.min(120, int(s.slot, 20)));
  const out = [];
  for (const [a, b] of ranges) {
    if (!/^\d\d:\d\d$/.test(a) || !/^\d\d:\d\d$/.test(b)) continue;
    const end = localToUTC(dateStr, b, tz);
    for (let t = localToUTC(dateStr, a, tz); t + slot * MIN <= end; t += slot * MIN) {
      if (t < now + (forPatient ? 15 : 0) * MIN) continue;
      const busy = results.some((r) => t < r.start_ts + r.dur * MIN && r.start_ts < t + slot * MIN);
      out.push({ t, busy });
    }
  }
  return { slots: forPatient ? out.filter((x) => !x.busy).map((x) => ({ t: x.t })) : out, slot };
}

function publicClinic(c) {
  const s = clinicSettings(c);
  return { slug: c.slug, name: c.name, doctor_name: c.doctor_name, specialty: c.specialty, phone: c.phone, address: c.address, color: c.color, tz: c.tz, icon_v: c.icon_v, has_icon: !!c.has_icon,
    allow_signup: !!s.allow_signup, notice: s.notice, hours: s.hours, slot: s.slot, settings: { max_days: s.max_days, closed: s.closed }, expired: c.active_until < Date.now(), vapid: null };
}
const staffClinic = (c) => ({ ...publicClinic(c), settings: clinicSettings(c), active_until: c.active_until });
const userOut = (u) => ({ id: u.id, role: u.role, name: u.name, phone: u.phone, file_no: u.file_no, birth_year: u.birth_year, gender: u.gender, info: u.info, qr: u.qr_token, created_at: u.created_at });
const apptOut = (a) => ({ id: a.id, patient_id: a.patient_id, start_ts: a.start_ts, dur: a.dur, status: a.status, reason: a.reason, created_by: a.created_by, created_at: a.created_at, patient_name: a.patient_name, patient_phone: a.patient_phone, file_no: a.file_no });

async function createUser(env, clinic, { role, name, phone, pin, file_no = null, birth_year = null, gender = "", info = "" }) {
  const h = await newPinHash(pin);
  const r = await env.DB.prepare("INSERT INTO users (clinic_id, role, name, phone, pin_hash, pin_salt, qr_token, file_no, birth_year, gender, info, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
    .bind(clinic.id, role, name, phone, h.pin_hash, h.pin_salt, rand(16), file_no, birth_year, gender, info, Date.now()).run();
  return env.DB.prepare("SELECT * FROM users WHERE id=?").bind(r.meta.last_row_id).first();
}
async function nextFileNo(env, clinic) { const r = await env.DB.prepare("SELECT MAX(file_no) m FROM users WHERE clinic_id=? AND role='patient'").bind(clinic.id).first(); return (r && r.m ? r.m : 1000) + 1; }

// ---------- API العيادة ----------
async function clinicAPI(req, env, clinic, path) {
  const m = req.method, ip = req.headers.get("cf-connecting-ip") || "0";
  const body = m === "GET" ? {} : await readJSON(req).catch(() => null);
  if (body === null) return err("طلب غير صالح");
  const expired = clinic.active_until < Date.now();

  if (path === "info" && m === "GET") return json({ clinic: publicClinic(clinic) });

  // دخول: (phone | k) + pin
  if (path === "login" && m === "POST") {
    if (await over(env, "lf:" + ip, 30)) return err("محاولات كتير من هالجهاز. جرّب بعد ساعة.", 429);
    const pin = normPin(body.pin);
    let user = null;
    if (body.k && /^[0-9a-f]{32}$/.test(body.k)) user = await env.DB.prepare("SELECT * FROM users WHERE qr_token=? AND clinic_id=?").bind(body.k, clinic.id).first();
    else { const phone = normPhone(body.phone); if (phone) user = await env.DB.prepare("SELECT * FROM users WHERE phone=? AND clinic_id=?").bind(phone, clinic.id).first(); }
    const now = Date.now();
    if (user && user.locked_until > now) return err(`الحساب مقفول مؤقتاً بسبب محاولات غلط. جرّب بعد ${Math.ceil((user.locked_until - now) / MIN)} دقيقة، أو اطلب رمز جديد من العيادة.`, 423);
    const ok = user && user.active && validPin(pin) && safeEq(await hashPin(pin, user.pin_salt), user.pin_hash);
    if (!user) await hashPin(pin || "0000", "00000000000000000000000000000000"); // نفس الوقت تقريباً سواء الرقم موجود أو لا
    if (!ok) {
      await hit(env, "lf:" + ip, 30, 3600000);
      if (user) {
        const fails = user.fails + 1;
        const lock = fails >= 5 ? Math.min(24 * 60, 15 * 2 ** (fails - 5)) * MIN : 0; // 5 غلط = ربع ساعة، وبعدها بتتضاعف لحد يوم
        await env.DB.prepare("UPDATE users SET fails=?, locked_until=? WHERE id=?").bind(fails, lock ? now + lock : 0, user.id).run();
        if (lock) return err(`انقفل الحساب ${lock >= 60 * MIN ? Math.round(lock / 3600000) + " ساعة" : Math.round(lock / MIN) + " دقيقة"} بسبب محاولات غلط.`, 423);
        if (fails >= 3) return err(`الرقم أو الرمز غلط. بقيلك ${5 - fails} محاولات قبل ما ينقفل الحساب.`, 401);
      }
      return err("الرقم أو الرمز غلط.", 401);
    }
    await env.DB.prepare("UPDATE users SET fails=0, locked_until=0 WHERE id=?").bind(user.id).run();
    return json({ ok: true, role: user.role }, 200, { "set-cookie": await startSession(env, user, clinic.slug) });
  }

  // تسجيل مريض جديد من التطبيق نفسه
  if (path === "signup" && m === "POST") {
    if (!clinicSettings(clinic).allow_signup) return err("التسجيل من التطبيق مسكّر بهالعيادة. سجّل عند السكرتيرة.", 403);
    if (expired) return err("الحجز متوقف حالياً بهالعيادة.", 402);
    const name = str(body.name, 60), phone = normPhone(body.phone), pin = normPin(body.pin);
    if (name.length < 2) return err("اكتب اسمك الكامل.");
    if (!phone) return err("رقم الهاتف مو صحيح.");
    if (!validPin(pin)) return err("الرمز لازم يكون 4 أرقام.");
    if (!(await hit(env, "su:" + ip, 8, DAY))) return err("تسجيلات كتير من هالجهاز اليوم.", 429);
    const exists = await env.DB.prepare("SELECT id FROM users WHERE phone=? AND clinic_id=?").bind(phone, clinic.id).first();
    if (exists) return err("هالرقم مسجّل من قبل. ادخل برمزك، أو اطلب رمز جديد من العيادة.", 409);
    const user = await createUser(env, clinic, { role: "patient", name, phone, pin, file_no: await nextFileNo(env, clinic) });
    return json({ ok: true, role: "patient", qr: user.qr_token }, 200, { "set-cookie": await startSession(env, user, clinic.slug) });
  }

  if (path === "vapid" && m === "GET") return json({ key: env.VAPID_PUBLIC || "" });

  // من هون ورايح لازم دخول
  const me = await sessionUser(env, req, clinic);
  if (!me) return err("لازم تسجّل دخول.", 401);
  const staff = me.role === "doctor" || me.role === "secretary", doctor = me.role === "doctor";
  if (expired && m !== "GET" && !["logout", "push/subscribe", "push/unsubscribe"].includes(path)) return err(staff ? "انتهت الفترة التجريبية للعيادة. تواصل معنا لتفعيل الاشتراك." : "الحجز متوقف حالياً بهالعيادة.", 402);

  if (path === "logout" && m === "POST") {
    const token = getCookie(req, cookieName(clinic.slug));
    if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(token)).run();
    return json({ ok: true }, 200, { "set-cookie": `${cookieName(clinic.slug)}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` });
  }
  if (path === "me" && m === "GET") return json({ me: userOut(me), clinic: staff ? staffClinic(clinic) : publicClinic(clinic) });

  if (path === "slots" && m === "GET") return json(await freeSlots(env, clinic, new URL(req.url).searchParams.get("date") || "", !staff));

  // اشتراك التنبيهات
  if (path === "push/subscribe" && m === "POST") {
    const s = body.sub || {};
    if (typeof s.endpoint !== "string" || !/^https:\/\//.test(s.endpoint) || s.endpoint.length > 800 || !s.keys || !s.keys.p256dh || !s.keys.auth) return err("اشتراك غير صالح");
    await env.DB.prepare("INSERT OR REPLACE INTO push_subs (endpoint, user_id, clinic_id, p256dh, auth, created_at) VALUES (?,?,?,?,?,?)").bind(s.endpoint, me.id, clinic.id, str(s.keys.p256dh, 200), str(s.keys.auth, 100), Date.now()).run();
    const sent = await notifyUsers(env, [me.id], { title: clinic.name, body: "تمام! رح توصلك التنبيهات هون 🔔", url: appUrl(clinic), tag: "welcome" });
    return json({ ok: true, sent });
  }
  if (path === "push/unsubscribe" && m === "POST") { await env.DB.prepare("DELETE FROM push_subs WHERE endpoint=? AND user_id=?").bind(str(body.endpoint, 800), me.id).run(); return json({ ok: true }); }

  if (path === "my-pin" && m === "POST") {
    const cur = normPin(body.current), pin = normPin(body.pin);
    if (!safeEq(await hashPin(cur, me.pin_salt), me.pin_hash)) return err("الرمز الحالي غلط.", 401);
    if (!validPin(pin)) return err("الرمز الجديد لازم يكون 4 لـ 6 أرقام.");
    const h = await newPinHash(pin);
    await env.DB.prepare("UPDATE users SET pin_hash=?, pin_salt=? WHERE id=?").bind(h.pin_hash, h.pin_salt, me.id).run();
    return json({ ok: true });
  }

  // ----- المريض -----
  if (me.role === "patient") {
    if (path === "my/appointments" && m === "GET") {
      const { results } = await env.DB.prepare("SELECT * FROM appointments WHERE patient_id=? ORDER BY start_ts DESC LIMIT 60").bind(me.id).all();
      return json({ appointments: results.map(apptOut) });
    }
    if (path === "my/appointments" && m === "POST") {
      const t = int(body.start_ts);
      const active = await env.DB.prepare("SELECT COUNT(*) n FROM appointments WHERE patient_id=? AND status IN ('requested','confirmed') AND start_ts>?").bind(me.id, Date.now()).first();
      if (active.n >= 2) return err("عندك موعدين قادمين. ألغي واحد إذا بدك تحجز غيره.");
      const day = localDate(t, clinic.tz), fs = await freeSlots(env, clinic, day, true);
      if (!fs.slots.some((x) => x.t === t)) return err("هالوقت ما عاد متاح، اختار وقت تاني.", 409);
      const s = clinicSettings(clinic), status = s.auto_confirm ? "confirmed" : "requested";
      const sameDay = localDate(Date.now(), clinic.tz) === day ? 1 : 0;
      const r = await env.DB.prepare("INSERT INTO appointments (clinic_id, patient_id, start_ts, dur, status, reason, created_by, created_at, remind_day) VALUES (?,?,?,?,?,?,?,?,?)")
        .bind(clinic.id, me.id, t, fs.slot, status, str(body.reason, 200), "patient", Date.now(), status === "confirmed" ? sameDay : 0).run();
      await notifyStaff(env, clinic, { title: status === "confirmed" ? "حجز جديد" : "طلب موعد جديد", body: `${me.name} · ${fmtDay(t, clinic.tz)} ${fmtTime(t, clinic.tz)}`, url: appUrl(clinic, "#today"), tag: "req-" + r.meta.last_row_id });
      return json({ ok: true, id: r.meta.last_row_id, status });
    }
    const cm = path.match(/^my\/appointments\/(\d+)\/cancel$/);
    if (cm && m === "POST") {
      const a = await env.DB.prepare("SELECT * FROM appointments WHERE id=? AND patient_id=?").bind(+cm[1], me.id).first();
      if (!a || !ACTIVE.includes(a.status)) return err("ما في موعد لينلغى.", 404);
      await env.DB.prepare("UPDATE appointments SET status='cancelled' WHERE id=?").bind(a.id).run();
      await notifyStaff(env, clinic, { title: "إلغاء موعد", body: `${me.name} ألغى موعد ${fmtDay(a.start_ts, clinic.tz)} ${fmtTime(a.start_ts, clinic.tz)}`, url: appUrl(clinic, "#today"), tag: "cancel-" + a.id });
      return json({ ok: true });
    }
    return err("غير مسموح", 403);
  }

  // ----- الطبيب والسكرتيرة -----
  if (path === "appointments" && m === "GET") {
    const u = new URL(req.url).searchParams, from = int(u.get("from"), Date.now() - DAY), to = int(u.get("to"), from + 7 * DAY);
    const { results } = await env.DB.prepare("SELECT a.*, p.name patient_name, p.phone patient_phone, p.file_no FROM appointments a JOIN users p ON p.id=a.patient_id WHERE a.clinic_id=? AND a.start_ts>=? AND a.start_ts<? ORDER BY a.start_ts LIMIT 500").bind(clinic.id, from, Math.min(to, from + 62 * DAY)).all();
    const req2 = await env.DB.prepare("SELECT a.*, p.name patient_name, p.phone patient_phone, p.file_no FROM appointments a JOIN users p ON p.id=a.patient_id WHERE a.clinic_id=? AND a.status='requested' AND a.start_ts>? ORDER BY a.start_ts LIMIT 100").bind(clinic.id, Date.now()).all();
    return json({ appointments: results.map(apptOut), requests: req2.results.map(apptOut) });
  }
  if (path === "appointments" && m === "POST") {
    const p = await env.DB.prepare("SELECT * FROM users WHERE id=? AND clinic_id=? AND role='patient'").bind(int(body.patient_id), clinic.id).first();
    if (!p) return err("اختار المريض.");
    const t = int(body.start_ts), dur = Math.max(5, Math.min(240, int(body.dur, clinicSettings(clinic).slot)));
    if (t < Date.now() - 12 * 3600000) return err("الوقت بالماضي.");
    const clash = await env.DB.prepare("SELECT COUNT(*) n FROM appointments WHERE clinic_id=? AND status IN ('requested','confirmed') AND start_ts<? AND start_ts+dur*60000>?").bind(clinic.id, t + dur * MIN, t).first();
    if (clash.n && !body.force) return err("في موعد تاني بنفس الوقت.", 409, { clash: true });
    const sameDay = localDate(Date.now(), clinic.tz) === localDate(t, clinic.tz) ? 1 : 0;
    const r = await env.DB.prepare("INSERT INTO appointments (clinic_id, patient_id, start_ts, dur, status, reason, created_by, created_at, remind_day) VALUES (?,?,?,?,?,?,?,?,?)")
      .bind(clinic.id, p.id, t, dur, "confirmed", str(body.reason, 200), me.role, Date.now(), sameDay).run();
    await notifyUsers(env, [p.id], { title: clinic.name, body: `انحجزلك موعد ${fmtDay(t, clinic.tz)} الساعة ${fmtTime(t, clinic.tz)}`, url: appUrl(clinic), tag: "appt-" + r.meta.last_row_id });
    return json({ ok: true, id: r.meta.last_row_id });
  }
  const am = path.match(/^appointments\/(\d+)$/);
  if (am && m === "PATCH") {
    const a = await env.DB.prepare("SELECT * FROM appointments WHERE id=? AND clinic_id=?").bind(+am[1], clinic.id).first();
    if (!a) return err("الموعد مو موجود", 404);
    const status = STATUSES.includes(body.status) ? body.status : a.status;
    const t = body.start_ts ? int(body.start_ts) : a.start_ts;
    const moved = t !== a.start_ts;
    const sameDay = localDate(Date.now(), clinic.tz) === localDate(t, clinic.tz) ? 1 : 0;
    await env.DB.prepare("UPDATE appointments SET status=?, start_ts=?, remind_day=?, remind_hour=? WHERE id=?")
      .bind(status, t, moved || status !== a.status ? (status === "confirmed" ? sameDay : a.remind_day) : a.remind_day, moved ? 0 : a.remind_hour, a.id).run();
    const when = `${fmtDay(t, clinic.tz)} الساعة ${fmtTime(t, clinic.tz)}`;
    const msg = status !== a.status ? { confirmed: `تثبّت موعدك ${when} ✅`, rejected: `ما قدرنا نثبّت طلبك ${when}. اطلب وقت تاني من التطبيق.`, cancelled: `انلغى موعدك ${when}.` }[status] : moved ? `تغيّر موعدك لـ ${when}` : null;
    if (msg) await notifyUsers(env, [a.patient_id], { title: clinic.name, body: msg, url: appUrl(clinic), tag: "appt-" + a.id });
    return json({ ok: true });
  }

  if (path === "patients" && m === "GET") {
    const q = str(new URL(req.url).searchParams.get("q"), 40);
    const digits = normPin(q);
    const like = "%" + q.replace(/[%_]/g, "") + "%";
    const { results } = await env.DB.prepare(`SELECT u.*, (SELECT MAX(start_ts) FROM appointments a WHERE a.patient_id=u.id AND a.start_ts<?) last_visit, (SELECT MIN(start_ts) FROM appointments a WHERE a.patient_id=u.id AND a.start_ts>? AND a.status IN ('requested','confirmed')) next_appt
      FROM users u WHERE u.clinic_id=? AND u.role='patient' ${q ? "AND (u.name LIKE ? OR u.phone LIKE ? OR CAST(u.file_no AS TEXT)=?)" : ""} ORDER BY u.created_at DESC LIMIT 100`)
      .bind(...[Date.now(), Date.now(), clinic.id, ...(q ? [like, "%" + (digits || "x") + "%", digits || "x"] : [])]).all();
    return json({ patients: results.map((u) => ({ ...userOut(u), last_visit: u.last_visit, next_appt: u.next_appt })) });
  }
  if (path === "patients" && m === "POST") {
    const name = str(body.name, 60), phone = normPhone(body.phone);
    if (name.length < 2) return err("اكتب اسم المريض.");
    if (!phone) return err("رقم الهاتف مو صحيح.");
    const exists = await env.DB.prepare("SELECT id, role FROM users WHERE phone=? AND clinic_id=?").bind(phone, clinic.id).first();
    if (exists) return err(exists.role === "patient" ? "هالرقم مسجّل لمريض من قبل." : "هالرقم لحساب بالعيادة (طبيب أو سكرتيرة).", 409, { id: exists.role === "patient" ? exists.id : undefined });
    const pin = randPin();
    const user = await createUser(env, clinic, { role: "patient", name, phone, pin, file_no: await nextFileNo(env, clinic), birth_year: int(body.birth_year) || null, gender: ["m", "f"].includes(body.gender) ? body.gender : "", info: str(body.info, 500) });
    return json({ ok: true, patient: userOut(user), pin });
  }
  const pm = path.match(/^patients\/(\d+)(\/[a-z-]+)?$/);
  if (pm) {
    const p = await env.DB.prepare("SELECT * FROM users WHERE id=? AND clinic_id=? AND role='patient'").bind(+pm[1], clinic.id).first();
    if (!p) return err("المريض مو موجود", 404);
    const sub = pm[2] || "";
    if (!sub && m === "GET") {
      const ap = await env.DB.prepare("SELECT * FROM appointments WHERE patient_id=? ORDER BY start_ts DESC LIMIT 100").bind(p.id).all();
      const vi = doctor ? (await env.DB.prepare("SELECT * FROM visits WHERE patient_id=? ORDER BY created_at DESC LIMIT 200").bind(p.id).all()).results : null;
      return json({ patient: userOut(p), appointments: ap.results.map(apptOut), visits: vi });
    }
    if (!sub && m === "PATCH") {
      const phone = body.phone !== undefined ? normPhone(body.phone) : p.phone;
      if (!phone) return err("رقم الهاتف مو صحيح.");
      if (phone !== p.phone && (await env.DB.prepare("SELECT id FROM users WHERE phone=? AND clinic_id=?").bind(phone, clinic.id).first())) return err("هالرقم مستخدم بحساب تاني.", 409);
      await env.DB.prepare("UPDATE users SET name=?, phone=?, birth_year=?, gender=?, info=? WHERE id=?")
        .bind(str(body.name ?? p.name, 60) || p.name, phone, body.birth_year !== undefined ? int(body.birth_year) || null : p.birth_year, ["m", "f", ""].includes(body.gender) ? body.gender : p.gender, body.info !== undefined ? str(body.info, 500) : p.info, p.id).run();
      return json({ ok: true });
    }
    if (sub === "/reset-pin" && m === "POST") {
      const pin = randPin(), h = await newPinHash(pin);
      // رمز جديد + رابط QR جديد: البطاقة القديمة بتبطل تشتغل
      await env.DB.batch([
        env.DB.prepare("UPDATE users SET pin_hash=?, pin_salt=?, fails=0, locked_until=0, qr_token=? WHERE id=?").bind(h.pin_hash, h.pin_salt, rand(16), p.id),
        env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(p.id),
      ]);
      const u = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(p.id).first();
      return json({ ok: true, pin, patient: userOut(u) });
    }
    if (sub === "/visits" && m === "POST") {
      if (!doctor) return err("الملاحظات للطبيب بس.", 403);
      const note = str(body.note, 4000).replace(/\s{3,}/g, "\n\n");
      if (!note) return err("اكتب الملاحظة.");
      let apId = int(body.appointment_id) || null;
      if (apId && !(await env.DB.prepare("SELECT id FROM appointments WHERE id=? AND patient_id=?").bind(apId, p.id).first())) apId = null;
      const r = await env.DB.prepare("INSERT INTO visits (clinic_id, patient_id, appointment_id, note, created_at) VALUES (?,?,?,?,?)").bind(clinic.id, p.id, apId, str(body.note, 4000), Date.now()).run();
      if (apId && body.mark_done) await env.DB.prepare("UPDATE appointments SET status='done' WHERE id=? AND status IN ('confirmed','requested')").bind(apId).run();
      return json({ ok: true, id: r.meta.last_row_id });
    }
    return err("غير موجود", 404);
  }
  const vm = path.match(/^visits\/(\d+)$/);
  if (vm && doctor && (m === "DELETE" || m === "PATCH")) {
    if (m === "DELETE") await env.DB.prepare("DELETE FROM visits WHERE id=? AND clinic_id=?").bind(+vm[1], clinic.id).run();
    else await env.DB.prepare("UPDATE visits SET note=? WHERE id=? AND clinic_id=?").bind(str(body.note, 4000), +vm[1], clinic.id).run();
    return json({ ok: true });
  }

  // ----- الطبيب بس: الإعدادات والفريق -----
  if (!doctor) return err("هالشي للطبيب بس.", 403);
  if (path === "settings" && m === "PUT") {
    const s = clinicSettings(clinic), inS = body.settings || {};
    if (inS.hours && typeof inS.hours === "object") {
      const h = {};
      for (let d = 0; d < 7; d++) h[d] = (Array.isArray(inS.hours[d]) ? inS.hours[d] : []).slice(0, 4).filter((r) => Array.isArray(r) && /^\d\d:\d\d$/.test(r[0]) && /^\d\d:\d\d$/.test(r[1]) && r[0] < r[1]).map((r) => [r[0], r[1]]);
      s.hours = h;
    }
    if (inS.slot !== undefined) s.slot = Math.max(5, Math.min(120, int(inS.slot, 20)));
    if (inS.morning !== undefined) s.morning = Math.max(5, Math.min(12, int(inS.morning, 8)));
    if (inS.max_days !== undefined) s.max_days = Math.max(1, Math.min(120, int(inS.max_days, 30)));
    ["auto_confirm", "allow_signup"].forEach((k) => { if (inS[k] !== undefined) s[k] = !!inS[k]; });
    if (inS.notice !== undefined) s.notice = str(inS.notice, 200);
    if (Array.isArray(inS.closed)) s.closed = inS.closed.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(0, 60);
    const color = /^#[0-9a-f]{6}$/i.test(body.color || "") ? body.color : clinic.color;
    const i512 = body.icon512 ? pngFromDataURL(body.icon512, 400000) : null, i192 = body.icon192 ? pngFromDataURL(body.icon192, 120000) : null;
    const st = [env.DB.prepare("UPDATE clinics SET name=?, doctor_name=?, specialty=?, phone=?, address=?, color=?, settings=? WHERE id=?")
      .bind(str(body.name ?? clinic.name, 60) || clinic.name, str(body.doctor_name ?? clinic.doctor_name, 60), str(body.specialty ?? clinic.specialty, 60), str(body.phone ?? clinic.phone, 30), str(body.address ?? clinic.address, 120), color, JSON.stringify(s), clinic.id)];
    if (i512 && i192) st.push(env.DB.prepare("UPDATE clinics SET icon512=?, icon192=?, icon_v=icon_v+1 WHERE id=?").bind(i512, i192, clinic.id));
    await env.DB.batch(st);
    return json({ ok: true });
  }
  if (path === "staff" && m === "GET") {
    const { results } = await env.DB.prepare("SELECT * FROM users WHERE clinic_id=? AND role IN ('doctor','secretary') ORDER BY role, id").bind(clinic.id).all();
    return json({ staff: results.map((u) => ({ ...userOut(u), active: !!u.active, qr: undefined })) });
  }
  if (path === "staff" && m === "POST") {
    const name = str(body.name, 60), phone = normPhone(body.phone);
    if (name.length < 2 || !phone) return err("اكتب الاسم ورقم الهاتف.");
    if (await env.DB.prepare("SELECT id FROM users WHERE phone=? AND clinic_id=?").bind(phone, clinic.id).first()) return err("هالرقم مستخدم بالعيادة.", 409);
    const pin = randPin();
    const u = await createUser(env, clinic, { role: "secretary", name, phone, pin });
    return json({ ok: true, user: userOut(u), pin });
  }
  const sm = path.match(/^staff\/(\d+)(\/reset-pin)?$/);
  if (sm) {
    const u = await env.DB.prepare("SELECT * FROM users WHERE id=? AND clinic_id=? AND role='secretary'").bind(+sm[1], clinic.id).first();
    if (!u) return err("مو موجود", 404);
    if (sm[2] && m === "POST") {
      const pin = randPin(), h = await newPinHash(pin);
      await env.DB.batch([env.DB.prepare("UPDATE users SET pin_hash=?, pin_salt=?, fails=0, locked_until=0 WHERE id=?").bind(h.pin_hash, h.pin_salt, u.id), env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(u.id)]);
      return json({ ok: true, pin });
    }
    if (!sm[2] && m === "DELETE") {
      await env.DB.batch([env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(u.id), env.DB.prepare("DELETE FROM push_subs WHERE user_id=?").bind(u.id), env.DB.prepare("DELETE FROM users WHERE id=?").bind(u.id)]);
      return json({ ok: true });
    }
  }
  return err("غير موجود", 404);
}

// ---------- إنشاء عيادة ----------
async function createClinic(req, env) {
  const ip = req.headers.get("cf-connecting-ip") || "0";
  const body = await readJSON(req).catch(() => null);
  if (!body) return err("طلب غير صالح");
  const name = str(body.name, 60), doctor_name = str(body.doctor_name, 60), phone = normPhone(body.phone), pin = normPin(body.pin);
  if (name.length < 2) return err("اكتب اسم العيادة.");
  if (doctor_name.length < 2) return err("اكتب اسم الطبيب.");
  if (!phone) return err("رقم الهاتف مو صحيح.");
  if (!validPin(pin)) return err("الرمز لازم يكون 4 لـ 6 أرقام.");
  let slug = String(body.slug || "").toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 30);
  if (slug && (slug.length < 3 || RESERVED.has(slug))) return err("اختار رابط تاني (3 أحرف إنكليزية أو أكتر).", 409, { field: "slug" });
  if (slug && (await env.DB.prepare("SELECT id FROM clinics WHERE slug=?").bind(slug).first())) return err("هالرابط محجوز لعيادة تانية. جرّب غيره.", 409, { field: "slug" });
  if (!slug) slug = "c" + rand(3);
  if (!(await hit(env, "mk:" + ip, 5, DAY))) return err("عيادات كتير من هالجهاز اليوم.", 429);
  const color = /^#[0-9a-f]{6}$/i.test(body.color || "") ? body.color : "#0e7c86";
  const i512 = pngFromDataURL(body.icon512, 400000), i192 = pngFromDataURL(body.icon192, 120000);
  const now = Date.now(), trial = int(env.TRIAL_DAYS, 14);
  const r = await env.DB.prepare("INSERT INTO clinics (slug, name, doctor_name, specialty, phone, address, color, tz, settings, icon512, icon192, active_until, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)")
    .bind(slug, name, doctor_name, str(body.specialty, 60), phone, str(body.address, 120), color, 180, JSON.stringify(DEFAULT_SETTINGS), i512, i192, now + trial * DAY, now).run();
  const clinic = await env.DB.prepare("SELECT * FROM clinics WHERE id=?").bind(r.meta.last_row_id).first();
  const user = await createUser(env, clinic, { role: "doctor", name: doctor_name, phone, pin });
  return json({ ok: true, slug, url: `/${slug}/`, trial_days: trial }, 200, { "set-cookie": await startSession(env, user, slug) });
}

// ---------- لوحة صاحب المنصة ----------
async function ownerAPI(req, env, path) {
  const key = req.headers.get("x-admin-key") || "";
  if (!env.ADMIN_KEY || !safeEq(await sha256(key), await sha256(env.ADMIN_KEY))) return err("مفتاح غلط", 401);
  if (path === "seed-demo" && req.method === "POST") return json({ ok: true, id: await seedDemo(env, createUser) });
  if (path === "clinics" && req.method === "GET") {
    const { results } = await env.DB.prepare(`SELECT c.id, c.slug, c.name, c.doctor_name, c.specialty, c.phone, c.active_until, c.created_at,
      (SELECT COUNT(*) FROM users u WHERE u.clinic_id=c.id AND u.role='patient') patients,
      (SELECT COUNT(*) FROM appointments a WHERE a.clinic_id=c.id) appts,
      (SELECT MAX(created_at) FROM appointments a WHERE a.clinic_id=c.id) last_appt FROM clinics c ORDER BY c.created_at DESC LIMIT 500`).all();
    return json({ clinics: results });
  }
  const m = path.match(/^clinics\/(\d+)$/);
  if (m && req.method === "POST") {
    const body = await readJSON(req).catch(() => ({}));
    const c = await env.DB.prepare("SELECT * FROM clinics WHERE id=?").bind(+m[1]).first();
    if (!c) return err("مو موجودة", 404);
    const out = { ok: true };
    if (body.days !== undefined) { const until = Math.max(Date.now(), c.active_until) + int(body.days) * DAY; await env.DB.prepare("UPDATE clinics SET active_until=? WHERE id=?").bind(int(body.days) < 0 ? Date.now() - 1000 : until, c.id).run(); }
    if (body.reset_doctor) {
      const pin = randPin(), h = await newPinHash(pin);
      await env.DB.prepare("UPDATE users SET pin_hash=?, pin_salt=?, fails=0, locked_until=0 WHERE clinic_id=? AND role='doctor'").bind(h.pin_hash, h.pin_salt, c.id).run();
      out.pin = pin;
    }
    return json(out);
  }
  return err("غير موجود", 404);
}

// ---------- صفحات ----------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
async function loadClinic(env, slug) {
  if (!/^[a-z0-9][a-z0-9-]{1,30}$/.test(slug)) return null;
  return env.DB.prepare("SELECT id, slug, name, doctor_name, specialty, phone, address, color, tz, settings, icon_v, active_until, created_at, (icon192 IS NOT NULL) has_icon FROM clinics WHERE slug=?").bind(slug).first();
}
async function appPage(req, env, clinic) {
  const r = await env.ASSETS.fetch(new URL("/app.html", req.url));
  let html = await r.text();
  const title = esc(clinic.name), sub = esc([clinic.doctor_name, clinic.specialty].filter(Boolean).join(" · "));
  html = html.replace(/__SLUG__/g, esc(clinic.slug)).replace(/__TITLE__/g, title).replace(/__SUB__/g, sub).replace(/__COLOR__/g, esc(clinic.color)).replace(/__IV__/g, String(clinic.icon_v))
    .replace("__BOOT__", JSON.stringify(publicClinic(clinic)).replace(/</g, "\\u003c"));
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY", "referrer-policy": "no-referrer" } });
}
function manifest(clinic) {
  return new Response(JSON.stringify({
    name: clinic.name, short_name: clinic.name.slice(0, 14), description: `احجز موعدك بـ ${clinic.name}`, lang: "ar", dir: "rtl",
    start_url: `/${clinic.slug}/?src=pwa`, scope: `/${clinic.slug}/`, id: `/${clinic.slug}/`, display: "standalone", orientation: "portrait",
    background_color: "#f5f7f8", theme_color: clinic.color,
    icons: [192, 512].map((s) => ({ src: `/${clinic.slug}/icon-${s}.png?v=${clinic.icon_v}`, sizes: `${s}x${s}`, type: "image/png", purpose: "any" })).concat([{ src: `/${clinic.slug}/icon-512.png?v=${clinic.icon_v}`, sizes: "512x512", type: "image/png", purpose: "maskable" }]),
  }), { headers: { "content-type": "application/manifest+json", "cache-control": "no-cache" } });
}

// ---------- التنبيهات المجدولة ----------
async function reminders(env) {
  const now = Date.now();
  const { results } = await env.DB.prepare(`SELECT a.*, c.name cname, c.slug, c.tz, c.settings FROM appointments a JOIN clinics c ON c.id=a.clinic_id
    WHERE a.status='confirmed' AND a.start_ts>? AND a.start_ts<? AND (a.remind_day=0 OR a.remind_hour=0) AND c.active_until>? LIMIT 400`).bind(now, now + 26 * 3600000, now).all();
  for (const a of results) {
    const clinic = { slug: a.slug }, left = a.start_ts - now;
    if (!a.remind_hour && left <= 65 * MIN) {
      await env.DB.prepare("UPDATE appointments SET remind_hour=1, remind_day=1 WHERE id=?").bind(a.id).run();
      await notifyUsers(env, [a.patient_id], { title: a.cname, body: `موعدك بعد ${Math.max(5, Math.round(left / MIN / 5) * 5)} دقيقة، الساعة ${fmtTime(a.start_ts, a.tz)}. منستناك!`, url: appUrl(clinic), tag: "appt-" + a.id });
      continue;
    }
    const morning = (() => { try { return JSON.parse(a.settings).morning || 8; } catch { return 8; } })();
    if (!a.remind_day && localDate(now, a.tz) === localDate(a.start_ts, a.tz) && localParts(now, a.tz).h >= morning) {
      await env.DB.prepare("UPDATE appointments SET remind_day=1 WHERE id=?").bind(a.id).run();
      await notifyUsers(env, [a.patient_id], { title: a.cname, body: `تذكير: عندك موعد اليوم الساعة ${fmtTime(a.start_ts, a.tz)}`, url: appUrl(clinic), tag: "appt-" + a.id });
    }
  }
  await env.DB.prepare("DELETE FROM sessions WHERE expires<?").bind(now).run();
  await env.DB.prepare("DELETE FROM rl WHERE reset<?").bind(now).run();
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    try {
      if (p.startsWith("/api/")) {
        if (p === "/api/clinics" && req.method === "POST") return await createClinic(req, env);
        if (p === "/api/slug-check") { const s = (url.searchParams.get("s") || "").toLowerCase(); const taken = RESERVED.has(s) || !!(await env.DB.prepare("SELECT id FROM clinics WHERE slug=?").bind(s).first()); return json({ ok: /^[a-z0-9][a-z0-9-]{2,29}$/.test(s) && !taken }); }
        if (p.startsWith("/api/admin/")) return await ownerAPI(req, env, p.slice(11));
        const m = p.match(/^\/api\/c\/([a-z0-9-]+)\/(.+)$/);
        if (m) { const clinic = await loadClinic(env, m[1]); if (!clinic) return err("العيادة مو موجودة", 404); return await clinicAPI(req, env, clinic, m[2]); }
        return err("غير موجود", 404);
      }
      if (p === "/" || p === "/index.html" || p === "/admin" || p.startsWith("/assets/") || p.startsWith("/vendor/") || p.startsWith("/img/") || p === "/favicon.ico") {
        return env.ASSETS.fetch(new Request(new URL(p === "/admin" ? "/admin" : p, url), req)); // ملاحظة: الأصول بتخدم admin.html على /admin، وطلب /admin.html بيرجع تحويل لـ /admin
      }
      const m = p.match(/^\/([a-z0-9][a-z0-9-]{1,30})(\/.*)?$/);
      if (m) {
        const clinic = await loadClinic(env, m[1]);
        if (!clinic) return Response.redirect(new URL("/?missing=" + m[1], url).toString(), 302);
        const rest = m[2] || "";
        if (!rest) return Response.redirect(new URL(`/${clinic.slug}/${url.search}`, url).toString(), 301);
        if (rest === "/sw.js") { const r = await env.ASSETS.fetch(new URL("/assets/sw.js", url)); return new Response(r.body, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-cache", "service-worker-allowed": `/${clinic.slug}/` } }); }
        if (rest === "/manifest.webmanifest") return manifest(clinic);
        const im = rest.match(/^\/icon-(192|512)\.png$/);
        if (im) {
          const row = await env.DB.prepare(`SELECT icon${im[1]} b FROM clinics WHERE id=?`).bind(clinic.id).first();
          if (row && row.b) return new Response(new Uint8Array(row.b), { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } });
          return env.ASSETS.fetch(new URL(`/img/icon-${im[1]}.png`, url));
        }
        return appPage(req, env, clinic);
      }
      return env.ASSETS.fetch(req);
    } catch (e) {
      console.log("error", e && e.stack);
      return err("صار خطأ بالسيرفر، جرّب كمان مرة.", 500);
    }
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(ev.cron === "0 1 * * *" ? seedDemo(env, createUser) : reminders(env)); },
};
