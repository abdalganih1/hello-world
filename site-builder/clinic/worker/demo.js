/* عيادة الديمو (clinic.md2.dev/demo): بترجع لحالتها الأصلية كل يوم الساعة 4 الصبح بتوقيت دمشق.
   الدخول: الطبيب 0900000001، السكرتيرة 0900000002، مريض 0900000003، والرمز للكل 1234 */

const MIN = 60000, DAY = 86400000, TZ = 180;
const PATIENTS = [
  ["رنا الخطيب", "0900000003", 1994, "f", "حساسية من البنسلين"], ["محمد العلي", "0933111222", 1987, "m", ""], ["سلمى حداد", "0944555666", 2001, "f", ""],
  ["أحمد الشامي", "0955123456", 1979, "m", "سكري نمط 2"], ["ليلى منصور", "0988765432", 1990, "f", ""], ["خالد يوسف", "0966321987", 1968, "m", "ضغط"],
  ["نور الدين قاسم", "0991472583", 2008, "m", ""], ["هبة السيد", "0936987123", 1997, "f", ""],
];
const NOTES = [
  "شكوى: ألم بالضرس 36 مع البارد.\nفحص: نخر عميق.\nالعلاج: حشوة مؤقتة، مراجعة بعد أسبوع لحشوة نهائية.",
  "تنظيف كلس وتلميع. اللثة ملتهبة خفيف، نصحت بغسول فموي مرتين باليوم.",
  "حشوة نهائية للضرس 36. ما في ألم. مراجعة بعد 6 أشهر.",
];

export async function seedDemo(env, createUser) {
  const old = await env.DB.prepare("SELECT id FROM clinics WHERE slug='demo'").first();
  if (old) await env.DB.batch(["appointments", "visits", "push_subs", "sessions", "users"].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE clinic_id=?`).bind(old.id)).concat([env.DB.prepare("DELETE FROM clinics WHERE id=?").bind(old.id)]));
  const now = Date.now();
  const settings = { hours: { 0: [["10:00", "14:00"], ["17:00", "20:00"]], 1: [["10:00", "14:00"], ["17:00", "20:00"]], 2: [["10:00", "14:00"], ["17:00", "20:00"]], 3: [["10:00", "14:00"], ["17:00", "20:00"]], 4: [["10:00", "14:00"]], 5: [], 6: [["10:00", "14:00"], ["17:00", "20:00"]] },
    slot: 20, auto_confirm: false, allow_signup: true, morning: 8, closed: [], notice: "", max_days: 30 };
  const r = await env.DB.prepare("INSERT INTO clinics (slug, name, doctor_name, specialty, phone, address, color, tz, settings, icon_v, active_until, created_at) VALUES ('demo',?,?,?,?,?,?,?,?,?,?,?)")
    .bind("عيادة د. سامر للأسنان", "د. سامر الأحمد", "طب وتجميل الأسنان", "0110000000", "دمشق، المزة، جانب الحديقة", "#0e7c86", TZ, JSON.stringify(settings), now % 100000, now + 3650 * DAY, now).run();
  const clinic = await env.DB.prepare("SELECT * FROM clinics WHERE id=?").bind(r.meta.last_row_id).first();
  await createUser(env, clinic, { role: "doctor", name: "د. سامر الأحمد", phone: "0900000001", pin: "1234" });
  await createUser(env, clinic, { role: "secretary", name: "مي", phone: "0900000002", pin: "1234" });
  const ps = [];
  for (let i = 0; i < PATIENTS.length; i++) { const [name, phone, by, g, info] = PATIENTS[i]; ps.push(await createUser(env, clinic, { role: "patient", name, phone, pin: "1234", file_no: 1001 + i, birth_year: by, gender: g, info })); }

  // اليوم المحلي وأوقات مواعيد حوله
  const local = new Date(now + TZ * MIN), y = local.getUTCFullYear(), mo = local.getUTCMonth(), d = local.getUTCDate();
  const at = (dayOff, h, m) => Date.UTC(y, mo, d + dayOff, h, m) - TZ * MIN;
  const nextOpen = (from) => { for (let k = from; k < from + 7; k++) { const wd = new Date(Date.UTC(y, mo, d + k)).getUTCDay(); if (settings.hours[wd].length) return k; } return from; };
  const t0 = nextOpen(0), t1 = nextOpen(t0 + 1), t2 = nextOpen(t1 + 1);
  const rows = [
    [ps[1], at(t0, 10, 0), "done", "تنظيف"], [ps[2], at(t0, 10, 40), "confirmed", "حشوة"], [ps[3], at(t0, 11, 20), "confirmed", "ألم بالفك"], [ps[5], at(t0, 12, 0), "confirmed", "مراجعة"],
    [ps[4], at(t0, 17, 0), "confirmed", "تبييض"], [ps[0], at(t0, 17, 40), "confirmed", "مراجعة الحشوة"], [ps[6], at(t0, 18, 20), "cancelled", "تقويم"],
    [ps[7], at(t1, 10, 20), "requested", "فحص عام"], [ps[5], at(t1, 11, 0), "requested", "خلع"], [ps[2], at(t1, 17, 20), "confirmed", "متابعة"], [ps[1], at(t2, 12, 0), "confirmed", "تركيب"],
    [ps[0], at(-14, 11, 0), "done", "ألم بالضرس"], [ps[0], at(-7, 17, 20), "done", "تنظيف"], [ps[3], at(-10, 10, 20), "done", "فحص"], [ps[4], at(-3, 18, 0), "noshow", "تبييض"],
  ];
  await env.DB.batch(rows.map(([p, t, st, reason], i) => env.DB.prepare("INSERT INTO appointments (clinic_id, patient_id, start_ts, dur, status, reason, created_by, created_at, remind_day, remind_hour) VALUES (?,?,?,?,?,?,?,?,1,1)")
    .bind(clinic.id, p.id, t, 20, st, reason, st === "requested" || i % 3 === 0 ? "patient" : i % 3 === 1 ? "secretary" : "doctor", now - (20 - i) * 3600000)));
  await env.DB.batch([[ps[0], -14, 0], [ps[0], -7, 1], [ps[3], -10, 2]].map(([p, off, n]) => env.DB.prepare("INSERT INTO visits (clinic_id, patient_id, note, created_at) VALUES (?,?,?,?)").bind(clinic.id, p.id, NOTES[n], at(off, 12, 0))));
  return clinic.id;
}
