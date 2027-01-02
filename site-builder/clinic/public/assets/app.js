/* مواعيد · تطبيق العيادة (PWA)
   مريض: يحجز ويتابع موعده، بطاقة QR، تنبيهات. طبيب/سكرتيرة: اليوم، المواعيد، المرضى وسجلهم، إعدادات العيادة. */
(() => {
  "use strict";
  let CL = window.BOOT;
  const SLUG = CL.slug, API = `/api/c/${SLUG}/`, BASE = `/${SLUG}/`;
  const app = document.getElementById("app");
  let ME = null, deferredInstall = null;
  const S = { tab: "today", calDate: null, pq: "", settingsTab: "id" };

  // ---------- أدوات ----------
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const MIN = 60000, DAY = 86400000;
  const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
  const SHORT_M = ["كانون٢", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين١", "تشرين٢", "كانون١"];
  const ST = { requested: "بانتظار التثبيت", confirmed: "مثبّت", done: "خلصت الزيارة", cancelled: "ملغى", rejected: "مرفوض", noshow: "ما إجا" };
  const lp = (ts) => { const d = new Date(ts + CL.tz * MIN); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay(), h: d.getUTCHours(), mi: d.getUTCMinutes() }; };
  const ds = (ts) => { const p = lp(ts); return `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`; };
  const dayStart = (str) => { const [y, m, d] = str.split("-").map(Number); return Date.UTC(y, m - 1, d) - CL.tz * MIN; };
  const toUTC = (str, hm) => dayStart(str) + (+hm.slice(0, 2) * 60 + +hm.slice(3, 5)) * MIN;
  const tm = (ts) => { const p = lp(ts); return `${p.h % 12 || 12}:${String(p.mi).padStart(2, "0")}`; };
  const ap = (ts) => (lp(ts).h < 12 ? "ص" : "م");
  const tmf = (ts) => `${tm(ts)} ${lp(ts).h < 12 ? "صباحاً" : "مساءً"}`;
  const dayName = (ts) => { const t = ds(Date.now()), d = ds(ts); if (d === t) return "اليوم"; if (d === ds(Date.now() + DAY)) return "بكرا"; if (d === ds(Date.now() - DAY)) return "مبارح"; return DAYS[lp(ts).wd]; };
  const dateLong = (ts) => { const p = lp(ts); return `${p.d} ${MONTHS[p.m - 1]}`; };
  const rel = (ts) => { let s = Math.round((ts - Date.now()) / MIN); if (s < 0) return "هلق"; if (s < 60) return `بعد ${s} دقيقة`; const h = Math.floor(s / 60); if (h < 24) return `بعد ${h} ساعة${s % 60 ? ` و${s % 60} دقيقة` : ""}`; const d = Math.floor(h / 24); return d === 1 ? "بعد يوم" + (h % 24 ? ` و${h % 24} ساعة` : "") : `بعد ${d} أيام`; };
  const first = (n) => String(n || "").trim().split(/\s+/)[0];
  const initial = (n) => (String(n || "؟").trim().replace(/^(د\.|دكتور|الدكتور)\s*/, "")[0] || "؟");
  const waNum = (p) => { p = String(p || "").replace(/\D/g, ""); if (/^09\d{8}$/.test(p)) return "963" + p.slice(1); return p.replace(/^00/, ""); };
  const IOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const STANDALONE = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const STAFF = () => ME && (ME.role === "doctor" || ME.role === "secretary");
  const DOC = () => ME && ME.role === "doctor";
  const iconUrl = () => `${BASE}icon-192.png?v=${CL.icon_v}`;
  const selfLink = (qr) => `${location.origin}${BASE}?k=${qr}`;

  const I = {
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/></svg>',
    today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v.01M14 21h3M21 17v4h-4"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>',
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
  };

  function toast(msg, ms = 2600) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("on"), ms); }
  async function api(path, body, method) {
    const opt = { method: method || (body ? "POST" : "GET"), headers: {}, credentials: "same-origin" };
    if (body) { opt.headers["content-type"] = "application/json"; opt.body = JSON.stringify(body); }
    let r; try { r = await fetch(API + path, opt); } catch { throw Object.assign(new Error("ما في اتصال بالإنترنت."), { status: 0 }); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.error || "صار خطأ، جرّب كمان مرة."), { status: r.status, data: d });
    return d;
  }
  async function busy(btn, fn) {
    if (btn.disabled) return; const html = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
    try { return await fn(); } finally { btn.disabled = false; btn.innerHTML = html; }
  }
  function qrCanvas(text, px = 440) {
    const q = qrcode(0, "M"); q.addData(text); q.make();
    const n = q.getModuleCount(), m = 2, cell = Math.floor(px / (n + m * 2)), size = cell * (n + m * 2);
    const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, size, size); g.fillStyle = "#0f1a1e";
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + m) * cell, (r + m) * cell, cell, cell);
    c.className = "qr"; return c;
  }

  // ---------- شيت ----------
  function sheet(html, onMount) {
    const bg = document.createElement("div"); bg.className = "sheet-bg";
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    const close = () => { bg.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    bg.addEventListener("click", (e) => { if (e.target === bg || e.target.closest("[data-close]")) close(); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(bg);
    const s = bg.firstElementChild; s.close = close;
    if (onMount) onMount(s, close);
    const f = s.querySelector("[autofocus]"); if (f && !IOS) setTimeout(() => f.focus(), 250);
    return s;
  }
  const sheetHead = (title, sub = "") => `<div class="row"><div class="grow"><h2>${title}</h2>${sub ? `<p class="mut sm">${sub}</p>` : ""}</div><button class="ib" data-close aria-label="إغلاق">${I.x}</button></div>`;
  function ask(title, text, yes = "أكيد", danger = true) {
    return new Promise((res) => sheet(`${sheetHead(title)}<p class="mut mt">${text}</p><div class="row mt2"><button class="btn ${danger ? "bad" : ""} grow" data-y>${yes}</button><button class="btn ghost grow" data-close>لا، رجوع</button></div>`,
      (s, close) => { s.querySelector("[data-y]").onclick = () => { close(); res(true); }; s.parentElement.addEventListener("click", (e) => { if (e.target.closest("[data-close]") || e.target === s.parentElement) res(false); }); }));
  }

  // ---------- التشغيل ----------
  async function boot() {
    registerSW();
    try { const d = await api("me"); ME = d.me; CL = d.clinic; applyBrand(); route(); }
    catch (e) { if (e.status === 401 || e.status === 0) { ME = null; loginView(); } else { app.innerHTML = `<div class="login"><div class="card c mt2">${esc(e.message)}</div></div>`; } }
  }
  function applyBrand() { document.documentElement.style.setProperty("--b", CL.color); const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = CL.color; document.title = CL.name; }
  function registerSW() { if ("serviceWorker" in navigator) navigator.serviceWorker.register(`${BASE}sw.js`, { scope: BASE }).catch(() => {}); }
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; const t = $("#install-tip"); if (t) t.hidden = false; });
  addEventListener("hashchange", () => ME && route());

  function route() {
    if (!ME) return loginView();
    if (!STAFF()) return patientHome();
    const h = location.hash.slice(1) || "today";
    const pm = h.match(/^p\/(\d+)$/);
    if (pm) return staffShell("patients", () => patientFile(+pm[1]));
    const tab = ["today", "cal", "patients", "settings"].includes(h) ? h : "today";
    staffShell(tab, { today: todayView, cal: calView, patients: patientsView, settings: settingsView }[tab]);
  }

  // ---------- الدخول ----------
  const DEMO = [["doctor", "الطبيب", "0900000001"], ["secretary", "السكرتيرة", "0900000002"], ["patient", "مريض", "0900000003"]];
  let demoRole = ["doctor", "secretary", "patient"].includes(new URLSearchParams(location.search).get("as")) ? new URLSearchParams(location.search).get("as") : "doctor";
  function loginView(mode) {
    const k = new URLSearchParams(location.search).get("k");
    mode = mode || (k ? "k" : "login");
    const sub = [CL.doctor_name, CL.specialty].filter(Boolean).map(esc).join(" · ");
    app.innerHTML = `<div class="login view">
      <div class="hero"><img class="logo" src="${iconUrl()}" alt="" width="96" height="96"><h1>${esc(CL.name)}</h1>${sub ? `<p>${sub}</p>` : ""}${CL.address ? `<p class="sm">${esc(CL.address)}</p>` : ""}</div>
      ${CL.notice ? `<div class="banner info" style="margin:0 0 12px">${esc(CL.notice)}</div>` : ""}
      ${CL.expired ? `<div class="banner" style="margin:0 0 12px">الحجز من التطبيق متوقف مؤقتاً بهالعيادة.</div>` : ""}
      <div class="card">
        ${mode === "k" ? `<h3>أهلاً فيك 👋</h3><p class="mut sm">دخّل رمزك (4 أرقام) لتشوف مواعيدك وتحجز.</p>
          <form id="f"><label class="f"><span>الرمز</span><input class="in-t pin" name="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="6" required autofocus></label>
          <div class="err" id="e"></div><button class="btn block mt">دخول</button></form>
          <p class="c mt sm"><a href="${BASE}" id="other">مو أنا؟ ادخل برقم الهاتف</a></p>`
        : `${CL.allow_signup ? `<div class="tabs2"><button type="button" class="${mode === "login" ? "on" : ""}" data-m="login">عندي حساب</button><button type="button" class="${mode === "signup" ? "on" : ""}" data-m="signup">مريض جديد</button></div>` : ""}
          ${SLUG === "demo" && mode === "login" ? `<p class="sm mut" style="margin:10px 0 6px">عيادة تجريبية: اختار الدور وانكتب الرقم والرمز لحالهن</p><div class="row wrap" id="demo">${DEMO.map(([r, l]) => `<button type="button" class="btn sm ${r === demoRole ? "" : "soft"}" data-dr="${r}">${l}</button>`).join("")}</div>` : ""}
          <form id="f">
            ${mode === "signup" ? `<label class="f"><span>اسمك الكامل</span><input class="in-t" name="name" autocomplete="name" required maxlength="60"></label>` : ""}
            <label class="f"><span>رقم الموبايل</span><input class="in-t ltr" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="09xx xxx xxx" required dir="ltr" style="text-align:right"></label>
            <label class="f"><span>${mode === "signup" ? "اختار رمز من 4 أرقام (رح تدخل فيه كل مرة)" : "الرمز"}</span><input class="in-t pin" name="pin" type="password" inputmode="numeric" autocomplete="${mode === "signup" ? "new-password" : "current-password"}" minlength="4" maxlength="${mode === "signup" ? 4 : 6}" required></label>
            <div class="err" id="e"></div>
            <button class="btn block mt">${mode === "signup" ? "سجّلني" : "دخول"}</button>
          </form>`}
      </div>
      <div class="foot">${CL.phone ? `نسيت الرمز؟ <a href="tel:${esc(CL.phone)}">اتصل بالعيادة</a> لتعطيك رمز جديد.<br>` : "نسيت الرمز؟ اطلب رمز جديد من العيادة.<br>"}
        <span style="opacity:.7">نظام مواعيد من <a href="https://clinic.md2.dev/" target="_blank" rel="noopener">صمّم</a></span></div>
    </div>`;
    $$("[data-m]").forEach((b) => (b.onclick = () => loginView(b.dataset.m)));
    if (SLUG === "demo" && mode === "login") {
      const fill = (r) => { demoRole = r; const d = DEMO.find((x) => x[0] === r); $("#f").phone.value = d[2]; $("#f").pin.value = "1234"; $$("[data-dr]").forEach((b) => b.classList.toggle("soft", b.dataset.dr !== r)); };
      $$("[data-dr]").forEach((b) => (b.onclick = () => fill(b.dataset.dr))); fill(demoRole);
    }
    const other = $("#other"); if (other) other.onclick = (e) => { e.preventDefault(); history.replaceState(null, "", BASE); loginView("login"); };
    $("#f").onsubmit = (e) => {
      e.preventDefault(); const f = e.target, btn = f.querySelector("button:last-of-type"), err = $("#e"); err.textContent = "";
      const pin = f.pin.value.trim();
      busy(btn, async () => {
        try {
          if (mode === "signup") {
            if (!/^\d{4}$/.test(pin.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)))) throw new Error("الرمز لازم يكون 4 أرقام.");
            const d = await api("signup", { name: f.name.value, phone: f.phone.value, pin });
            await boot(); showMyCard(d.qr, true);
          } else {
            await api("login", mode === "k" ? { k, pin } : { phone: f.phone.value, pin });
            if (k) history.replaceState(null, "", BASE);
            await boot();
          }
        } catch (x) { err.textContent = x.message; f.pin.value = ""; f.pin.focus(); }
      });
    };
  }
  async function logout() { try { await api("logout", {}); } catch {} ME = null; location.hash = ""; loginView(); }

  // ---------- التنبيهات والتثبيت ----------
  async function pushState() {
    if (IOS && !STANDALONE) return "ios-install";
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
    if (Notification.permission === "denied") return "denied";
    try { const reg = await navigator.serviceWorker.ready; const s = await reg.pushManager.getSubscription(); return s ? "on" : "off"; } catch { return "off"; }
  }
  function b64ToU8(b) { const s = atob(b.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b.length + 3) % 4)); return Uint8Array.from(s, (c) => c.charCodeAt(0)); }
  async function enablePush() {
    const p = await Notification.requestPermission();
    if (p !== "granted") throw new Error("ما انسمح بالتنبيهات. فعّلها من إعدادات المتصفح.");
    const reg = await navigator.serviceWorker.ready;
    const { key } = await api("vapid");
    if (!key) throw new Error("التنبيهات مو مفعّلة على السيرفر بعد.");
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(key) });
    await api("push/subscribe", { sub: sub.toJSON() });
  }
  async function tipsHTML() {
    const st = await pushState();
    let h = "";
    if (st === "off") h += `<div class="tip" id="push-tip"><div class="ic">${I.bell}</div><div class="grow"><b>فعّل التنبيهات</b><p>${STAFF() ? "ليوصلك كل طلب حجز جديد فوراً." : "منذكّرك الصبح بيوم موعدك، وقبل الموعد بساعة."}</p></div><button class="btn sm" id="push-on">تفعيل</button></div>`;
    if (st === "ios-install") h += `<div class="tip"><div class="ic">${I.phone}</div><div class="grow"><b>ضيف التطبيق عالشاشة الرئيسية</b><p>على الآيفون التنبيهات بتشتغل بس بعد ما تضيفه.</p></div><button class="btn sm" id="ios-how">كيف؟</button></div>`;
    if (st === "denied") h += `<div class="tip"><div class="ic">${I.bell}</div><div class="grow"><b>التنبيهات مسكّرة</b><p>افتح إعدادات الموقع بالمتصفح واسمح بالإشعارات.</p></div></div>`;
    if (!STANDALONE && !IOS) h += `<div class="tip" id="install-tip" ${deferredInstall ? "" : "hidden"}><div class="ic">${I.dl}</div><div class="grow"><b>ثبّت التطبيق على موبايلك</b><p>بيفتح متل أي تطبيق، باسم ${esc(CL.name)}.</p></div><button class="btn sm soft" id="inst">تثبيت</button></div>`;
    return h;
  }
  function bindTips(root, after) {
    const on = $("#push-on", root); if (on) on.onclick = () => busy(on, async () => { try { await enablePush(); toast("تفعّلت التنبيهات 🔔"); $("#push-tip", root)?.remove(); } catch (e) { toast(e.message, 4000); } });
    const how = $("#ios-how", root); if (how) how.onclick = iosGuide;
    const inst = $("#inst", root); if (inst) inst.onclick = async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice.catch(() => {}); deferredInstall = null; $("#install-tip", root)?.remove(); };
    if (after) after();
  }
  function iosGuide() {
    sheet(`${sheetHead("ضيف التطبيق عالآيفون")}<div class="ios-steps">
      <div>افتح هالصفحة بـ Safari</div><div>اضغط زر المشاركة ${I.share.replace("<svg", '<svg style="width:20px;height:20px;vertical-align:-4px"')} تحت الشاشة</div>
      <div>اختار «إضافة إلى الشاشة الرئيسية»</div><div>افتح التطبيق من أيقونة ${esc(CL.name)} وفعّل التنبيهات</div></div>
      <button class="btn block mt2" data-close>تمام</button>`);
  }

  // ---------- المريض ----------
  function topBar(back) {
    return `<header class="top"><div class="in">${back ? `<button class="ib" id="back" aria-label="رجوع">${I.back}</button>` : ""}<img src="${iconUrl()}" alt=""><div class="grow"><b>${esc(CL.name)}</b><small>${esc(ME.role === "patient" ? [CL.doctor_name, CL.specialty].filter(Boolean).join(" · ") : `${ME.name} · ${ME.role === "doctor" ? "الطبيب" : "السكرتيرة"}`)}</small></div><button class="ib" id="menu" aria-label="القائمة">${I.menu}</button></div></header>`;
  }
  async function patientHome() {
    app.innerHTML = `${topBar()}<main class="shell"><div class="view" id="v"><div class="empty-s"><span class="spin" style="display:inline-block"></span></div></div></main>`;
    $("#menu").onclick = patientMenu;
    let list = [];
    try { list = (await api("my/appointments")).appointments; } catch (e) { if (e.status === 401) return logout(); toast(e.message); }
    const now = Date.now();
    const up = list.filter((a) => ["requested", "confirmed"].includes(a.status) && a.start_ts + a.dur * MIN > now).sort((a, b) => a.start_ts - b.start_ts);
    const past = list.filter((a) => !up.includes(a));
    const nx = up[0];
    const v = $("#v");
    v.innerHTML = `<h2 style="font-size:22px">أهلاً ${esc(first(ME.name))} 👋</h2>
      ${CL.notice ? `<div class="banner info">${esc(CL.notice)}</div>` : ""}
      <div class="mt">${nx ? `<div class="next"><div class="row"><span class="lbl grow">موعدك الجاي</span><span class="chip">${ST[nx.status]}</span></div>
          <div class="when">${tm(nx.start_ts)} <small style="font-size:18px">${lp(nx.start_ts).h < 12 ? "صباحاً" : "مساءً"}</small></div><div class="day">${dayName(nx.start_ts)} · ${dateLong(nx.start_ts)}</div>
          <div class="cd">⏱ ${rel(nx.start_ts)}</div>
          <div class="acts"><button class="btn sm" id="ics">${I.cal} ضيفه عالتقويم</button><button class="btn sm gl" id="cx">إلغاء</button></div>
          ${nx.status === "requested" ? `<p class="sm" style="margin-top:12px;opacity:.9">بعتنا طلبك للعيادة، ورح يوصلك تنبيه أول ما يتثبّت.</p>` : ""}</div>`
        : `<div class="next empty"><div style="font-size:38px">🗓️</div><h3>ما عندك موعد قادم</h3><p class="mut sm">احجز موعدك بثواني واختار الوقت اللي بيناسبك.</p></div>`}</div>
      <div id="tips">${await tipsHTML()}</div>
      ${CL.expired ? `<div class="banner">الحجز من التطبيق متوقف مؤقتاً. تواصل مع العيادة.</div>` : `<button class="btn block mt" id="book" style="min-height:56px;font-size:17px">${I.plus} احجز موعد جديد</button>`}
      <button class="btn soft block mt" id="card">${I.qr} بطاقتي</button>
      ${up.length > 1 ? `<div class="h"><h3>مواعيد قادمة</h3></div><div class="list">${up.slice(1).map(apptItem).join("")}</div>` : ""}
      ${past.length ? `<div class="h"><h3>مواعيدي السابقة</h3></div><div class="list">${past.slice(0, 20).map((a) => apptItem(a, true)).join("")}</div>` : ""}
      ${CL.phone ? `<p class="c mt2 sm mut">للاستفسار: <a href="tel:${esc(CL.phone)}" class="ltr">${esc(CL.phone)}</a></p>` : ""}`;
    bindTips(v);
    if ($("#book")) $("#book").onclick = () => bookSheet({ patient: ME, onDone: patientHome });
    $("#card").onclick = () => showMyCard(ME.qr);
    if (nx) {
      $("#ics").onclick = () => downloadICS(nx);
      $("#cx").onclick = async () => { if (await ask("إلغاء الموعد؟", `موعد ${dayName(nx.start_ts)} الساعة ${tmf(nx.start_ts)} رح ينلغى.`, "إيه، ألغيه")) { try { await api(`my/appointments/${nx.id}/cancel`, {}); toast("انلغى الموعد"); patientHome(); } catch (e) { toast(e.message); } } };
    }
  }
  function apptItem(a, pastish) {
    return `<div class="it ${pastish ? "past" : ""} st-${a.status}" data-id="${a.id}"><div class="t">${tm(a.start_ts)}<small>${ap(a.start_ts) === "ص" ? "صباحاً" : "مساءً"}</small></div><div class="grow"><b>${dayName(a.start_ts)} · ${dateLong(a.start_ts)}</b><div class="sub">${esc(a.reason || "موعد")}</div></div><span class="chip ${a.status}">${ST[a.status]}</span></div>`;
  }
  function patientMenu() {
    sheet(`${sheetHead(esc(ME.name), `رقم الملف ${ME.file_no || "-"} · <span class="ltr">${esc(ME.phone)}</span>`)}
      <div class="list mt">
        <button class="it" data-a="card"><div class="av">${I.qr}</div><div class="grow"><b>بطاقتي (QR)</b><div class="sub">افتحها لتفتح التطبيق بسرعة على أي موبايل</div></div></button>
        <button class="it" data-a="pin"><div class="av">🔒</div><div class="grow"><b>غيّر رمزي</b><div class="sub">رمز الدخول المؤلف من 4 أرقام</div></div></button>
        ${IOS && !STANDALONE ? `<button class="it" data-a="ios"><div class="av">${I.phone}</div><div class="grow"><b>ضيف التطبيق عالشاشة</b><div class="sub">لتوصلك التنبيهات على الآيفون</div></div></button>` : ""}
        <button class="it" data-a="out"><div class="av" style="background:var(--badt);color:var(--bad)">↩</div><div class="grow"><b>تسجيل خروج</b></div></button>
      </div>`, (s, close) => s.addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a; if (!a) return; close();
      ({ card: () => showMyCard(ME.qr), pin: changePin, ios: iosGuide, out: logout })[a]();
    }));
  }
  function showMyCard(qr, fresh) {
    sheet(`${sheetHead(fresh ? "أهلاً فيك! هي بطاقتك" : "بطاقتي")}
      <div class="qrcard print-me mt"><div class="hd"><img src="${iconUrl()}" alt=""><b>${esc(CL.name)}</b></div><div id="qrw"></div><b>${esc(ME.name)}</b><p class="mut sm">رقم الملف ${ME.file_no || "-"}</p></div>
      <p class="mut sm mt c">امسح البطاقة بكاميرا الموبايل لتفتح التطبيق، وبعدها دخّل رمزك. البطاقة لحالها ما بتفتح حسابك.</p>
      ${fresh ? `<div class="tip"><div class="ic">${I.bell}</div><div class="grow"><b>الخطوة الجاية</b><p>احجز موعدك وفعّل التنبيهات ليوصلك التذكير.</p></div></div>` : ""}
      <div class="row mt no-print"><button class="btn soft grow" id="pr">${I.print} طباعة</button><button class="btn grow" data-close>تمام</button></div>`,
    (s) => { $("#qrw", s).appendChild(qrCanvas(selfLink(qr))); $("#pr", s).onclick = () => print(); });
  }
  function changePin() {
    sheet(`${sheetHead("غيّر رمزك")}<form id="pf"><label class="f"><span>الرمز الحالي</span><input class="in-t pin" name="c" type="password" inputmode="numeric" maxlength="6" required autofocus></label>
      <label class="f"><span>الرمز الجديد (4 أرقام)</span><input class="in-t pin" name="n" type="password" inputmode="numeric" minlength="4" maxlength="6" required></label><div class="err" id="pe"></div><button class="btn block mt">حفظ</button></form>`,
    (s, close) => { $("#pf", s).onsubmit = (e) => { e.preventDefault(); const f = e.target; busy(f.querySelector("button"), async () => { try { await api("my-pin", { current: f.c.value, pin: f.n.value }); close(); toast("تغيّر الرمز ✅"); } catch (x) { $("#pe", s).textContent = x.message; } }); }; });
  }
  function downloadICS(a) {
    const f = (t) => new Date(t).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//md2//mawaid//AR", "BEGIN:VEVENT", `UID:appt-${a.id}@${location.host}`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(a.start_ts)}`, `DTEND:${f(a.start_ts + a.dur * MIN)}`,
      `SUMMARY:موعد ${CL.name}`, `LOCATION:${(CL.address || "").replace(/[,;]/g, " ")}`, `URL:${location.origin}${BASE}`,
      "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:موعدك بعد ساعة", "END:VALARM", "BEGIN:VALARM", "TRIGGER:-PT3H", "ACTION:DISPLAY", "DESCRIPTION:عندك موعد اليوم", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), l = document.createElement("a");
    l.href = url; l.download = `موعد-${ds(a.start_ts)}.ics`; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // ---------- شيت الحجز (مريض أو طاقم) ----------
  function dateStrip(from, count, sel, opts = {}) {
    let h = "";
    for (let i = 0; i < count; i++) {
      const t = dayStart(ds(Date.now())) + (from + i) * DAY + 3 * 3600000, d = ds(t), p = lp(t);
      const closed = !(CL.hours[p.wd] || []).length || (CL.settings?.closed || []).includes(d);
      h += `<button type="button" class="dt ${d === sel ? "on" : ""} ${closed && !opts.allowClosed ? "off" : ""} ${d === ds(Date.now()) ? "today" : ""}" data-d="${d}"><small>${i + from === 0 ? "اليوم" : DAYS[p.wd]}</small><b>${p.d}</b><i>${SHORT_M[p.m - 1]}</i></button>`;
    }
    return `<div class="dates">${h}</div>`;
  }
  function firstOpenDay() { for (let i = 0; i < 30; i++) { const t = Date.now() + i * DAY, p = lp(t); if ((CL.hours[p.wd] || []).length) return ds(t); } return ds(Date.now()); }
  function slotsHTML(slots, sel, staff) {
    if (!slots.length) return `<div class="empty-s">ما في أوقات فاضية بهاليوم. جرّب يوم تاني.</div>`;
    const am = slots.filter((s) => lp(s.t).h < 12), pm = slots.filter((s) => lp(s.t).h >= 12);
    const g = (arr, lbl) => arr.length ? `<div class="sl-g">${lbl}</div><div class="slots">${arr.map((s) => `<button type="button" class="sl ${s.busy ? "busy" : ""} ${s.t === sel ? "on" : ""}" data-t="${s.t}" ${s.busy && !staff ? "disabled" : ""}>${tm(s.t)}</button>`).join("")}</div>` : "";
    return g(am, "☀️ الصبح") + g(pm, "🌙 المسا");
  }
  // opts: { patient, onDone, t (وقت مختار مسبقاً), reschedule: appt }
  function bookSheet(opts) {
    const staff = STAFF();
    let patient = opts.patient || null, date = opts.t ? ds(opts.t) : opts.reschedule ? ds(opts.reschedule.start_ts) : firstOpenDay(), t = opts.t || null;
    const maxDays = staff ? 60 : (CL.settings?.max_days || 30);
    const s = sheet(`${sheetHead(opts.reschedule ? "تغيير وقت الموعد" : staff ? "موعد جديد" : "احجز موعد", opts.reschedule ? esc(opts.reschedule.patient_name || "") : "")}
      ${staff && !opts.reschedule ? `<div id="pp" class="mt"></div>` : ""}
      <div class="h" style="margin-top:16px"><h3>اختار اليوم</h3></div>${dateStrip(0, Math.min(maxDays, 45), date, { allowClosed: staff })}
      <div id="sl"></div>
      ${staff ? `<details class="mt"><summary class="sm mut" style="cursor:pointer">وقت تاني مو بالجدول</summary><div class="row mt"><input type="time" class="in-t" id="ct" style="max-width:160px"><button type="button" class="btn sm soft" id="cto">استخدم هالوقت</button></div></details>` : ""}
      ${opts.reschedule ? "" : `<label class="f"><span>سبب الزيارة (اختياري)</span><input class="in-t" id="rs" maxlength="200" placeholder="${staff ? "مراجعة، فحص، ..." : "مثلاً: ألم، مراجعة، استشارة"}"></label>`}
      <div class="err" id="be"></div>
      <button class="btn block mt" id="go" disabled>${opts.reschedule ? "حفظ الوقت الجديد" : staff ? "ثبّت الموعد" : "اطلب الموعد"}</button>`);
    const upd = () => {
      const ok = t && (patient || opts.reschedule);
      $("#go", s).disabled = !ok;
      if (t) $("#go", s).innerHTML = `${opts.reschedule ? "حفظ" : staff ? "ثبّت الموعد" : "اطلب الموعد"} · ${dayName(t)} ${tmf(t)}`;
    };
    const loadSlots = async () => {
      const box = $("#sl", s); box.innerHTML = `<div class="empty-s"><span class="spin" style="display:inline-block"></span></div>`;
      try { const d = await api(`slots?date=${date}`); box.innerHTML = slotsHTML(d.slots || [], t, staff); } catch (e) { box.innerHTML = `<div class="err">${esc(e.message)}</div>`; }
    };
    s.addEventListener("click", (e) => {
      const dt = e.target.closest(".dt"); if (dt) { if (dt.classList.contains("off")) return toast("العيادة مسكّرة بهاليوم"); date = dt.dataset.d; $$(".dt", s).forEach((b) => b.classList.toggle("on", b === dt)); t = null; upd(); loadSlots(); return; }
      const sl = e.target.closest(".sl"); if (sl) { if (sl.classList.contains("busy")) { if (!confirmBusy(sl)) return; } t = +sl.dataset.t; $$(".sl", s).forEach((b) => b.classList.toggle("on", b === sl)); upd(); }
    });
    function confirmBusy(sl) { if (sl.dataset.ok) return true; sl.dataset.ok = 1; toast("هالوقت محجوز. اضغط مرة تانية إذا بدك تحجز فوقه."); return false; }
    if ($("#cto", s)) $("#cto", s).onclick = () => { const v = $("#ct", s).value; if (!v) return; t = toUTC(date, v); $$(".sl", s).forEach((b) => b.classList.remove("on")); upd(); toast(`الوقت: ${tmf(t)}`); };
    if (staff && !opts.reschedule) patientPicker($("#pp", s), patient, (p) => { patient = p; upd(); });
    $$(".dt", s).find((b) => b.classList.contains("on"))?.scrollIntoView({ inline: "center", block: "nearest" });
    loadSlots(); upd();
    $("#go", s).onclick = () => busy($("#go", s), async () => {
      $("#be", s).textContent = "";
      try {
        if (opts.reschedule) { await api(`appointments/${opts.reschedule.id}`, { start_ts: t, status: opts.reschedule.status === "requested" ? "confirmed" : opts.reschedule.status }, "PATCH"); toast("تغيّر الوقت وانبعت تنبيه للمريض"); }
        else if (staff) {
          const body = { patient_id: patient.id, start_ts: t, reason: $("#rs", s).value };
          try { await api("appointments", body); } catch (x) { if (x.data?.clash && (await ask("في موعد بنفس الوقت", "بدك تثبّت هالموعد كمان بنفس الوقت؟", "إيه، ثبّتو", false))) await api("appointments", { ...body, force: true }); else throw x; }
          toast("تثبّت الموعد ✅");
        } else {
          const d = await api("my/appointments", { start_ts: t, reason: $("#rs", s).value });
          toast(d.status === "confirmed" ? "تثبّت موعدك ✅" : "انبعت طلبك للعيادة، ورح يوصلك تأكيد 👍", 3600);
        }
        s.close(); opts.onDone && opts.onDone();
      } catch (x) { $("#be", s).textContent = x.message; if (x.status === 409) { t = null; upd(); loadSlots(); } }
    });
  }
  function patientPicker(box, sel, onPick) {
    const show = () => {
      if (sel) { box.innerHTML = `<div class="it" style="cursor:default"><div class="av">${esc(initial(sel.name))}</div><div class="grow"><b>${esc(sel.name)}</b><div class="sub ltr" style="text-align:right">${esc(sel.phone)}</div></div><button type="button" class="btn sm ghost" id="chg">تغيير</button></div>`; $("#chg", box).onclick = () => { sel = null; onPick(null); show(); }; return; }
      box.innerHTML = `<label class="f" style="margin-top:0"><span>المريض</span><input class="in-t" id="pq" placeholder="ابحث بالاسم أو الرقم أو رقم الملف" autocomplete="off"></label><div class="list mt" id="pr"></div>
        <button type="button" class="btn sm soft mt" id="np">${I.plus} مريض جديد</button>`;
      const run = async () => { const q = $("#pq", box).value.trim(); try { const d = await api(`patients?q=${encodeURIComponent(q)}`); $("#pr", box).innerHTML = d.patients.slice(0, 6).map((p) => `<button type="button" class="it" data-id="${p.id}"><div class="av">${esc(initial(p.name))}</div><div class="grow"><b>${esc(p.name)}</b><div class="sub"><span class="ltr">${esc(p.phone)}</span> · ملف ${p.file_no || "-"}</div></div></button>`).join("") || `<p class="mut sm">ما في نتائج.</p>`; box._list = d.patients; } catch {} };
      let to; $("#pq", box).oninput = () => { clearTimeout(to); to = setTimeout(run, 250); };
      $("#pr", box).onclick = (e) => { const b = e.target.closest("[data-id]"); if (!b) return; sel = box._list.find((p) => p.id === +b.dataset.id); onPick(sel); show(); };
      $("#np", box).onclick = () => newPatientSheet((p) => { sel = p; onPick(p); show(); });
      run();
    };
    show();
  }

  // ---------- الطاقم ----------
  function staffShell(tab, fn) {
    S.tab = tab;
    const tabs = [["today", "اليوم", I.today], ["cal", "المواعيد", I.cal], ["patients", "المرضى", I.users], ["settings", DOC() ? "العيادة" : "حسابي", I.gear]];
    app.innerHTML = `${topBar()}<main class="shell"><div class="view" id="v"><div class="empty-s"><span class="spin" style="display:inline-block"></span></div></div></main>
      <button class="fab" id="fab" aria-label="موعد جديد">${I.plus}</button>
      <nav class="tabbar"><div class="in" style="--n:4">${tabs.map(([k, l, ic]) => `<button class="${k === tab ? "on" : ""}" data-t="${k}">${ic}<span>${l}</span>${k === "today" ? '<span class="dot" id="reqdot" hidden></span>' : ""}</button>`).join("")}</div></nav>`;
    $$(".tabbar button").forEach((b) => (b.onclick = () => { location.hash = b.dataset.t; }));
    $("#menu").onclick = () => { location.hash = "settings"; };
    $("#fab").onclick = () => bookSheet({ onDone: route });
    $("#fab").hidden = tab === "settings";
    fn();
  }
  async function loadDay(str) { const from = dayStart(str); return api(`appointments?from=${from}&to=${from + DAY}`); }
  async function todayView() {
    const v = $("#v"), today = ds(Date.now());
    let d; try { d = await loadDay(today); } catch (e) { if (e.status === 401) return logout(); v.innerHTML = `<div class="err">${esc(e.message)}</div>`; return; }
    const act = d.appointments.filter((a) => !["cancelled", "rejected"].includes(a.status));
    const done = act.filter((a) => a.status === "done").length;
    const nextA = act.find((a) => a.status === "confirmed" && a.start_ts + a.dur * MIN > Date.now());
    $("#reqdot").hidden = !d.requests.length; $("#reqdot").textContent = d.requests.length;
    v.innerHTML = `<div class="row"><div class="grow"><h2 style="font-size:22px">${lp(Date.now()).h < 12 ? "صباح الخير" : "مسا الخير"} ${esc(ME.role === "doctor" ? "دكتور " + first(ME.name.replace(/^(د\.|دكتور|الدكتور)\s*/, "")) : first(ME.name))} ${lp(Date.now()).h < 12 ? "☀️" : "🌙"}</h2><p class="mut sm">${DAYS[lp(Date.now()).wd]} · ${dateLong(Date.now())}</p></div></div>
      ${CL.expired ? `<div class="banner">انتهت الفترة التجريبية. التطبيق صار للقراءة بس. <a href="https://abdalgani.com" target="_blank" rel="noopener">تواصل معنا</a> لتفعيل الاشتراك.</div>` : ""}
      <div class="stats mt"><div class="st"><b>${act.length}</b><span>مواعيد اليوم</span></div><div class="st"><b>${d.requests.length}</b><span>طلبات جديدة</span></div><div class="st"><b>${done}</b><span>خلصت</span></div></div>
      <div id="tips">${await tipsHTML()}</div>
      ${nextA ? `<div class="next mt" data-id="${nextA.id}" style="cursor:pointer"><div class="row"><span class="lbl grow">المريض الجاي · ${rel(nextA.start_ts)}</span><span class="chip">ملف ${nextA.file_no || "-"}</span></div><div class="when" style="font-size:26px">${esc(nextA.patient_name)}</div><div class="day">${tmf(nextA.start_ts)}${nextA.reason ? " · " + esc(nextA.reason) : ""}</div></div>` : ""}
      ${d.requests.length ? `<div class="h"><h3>طلبات بانتظار التثبيت</h3><span class="chip requested">${d.requests.length}</span></div><div class="list">${d.requests.map((a) => `<div class="card req" style="padding:14px"><div class="row"><div class="av">${esc(initial(a.patient_name))}</div><div class="grow"><b>${esc(a.patient_name)}</b><div class="sub mut sm">${dayName(a.start_ts)} ${dateLong(a.start_ts)} · ${tmf(a.start_ts)}${a.reason ? " · " + esc(a.reason) : ""}</div></div></div>
        <div class="acts-row"><button class="btn sm ok" data-ok="${a.id}">${I.check} ثبّت</button><button class="btn sm soft" data-mv="${a.id}">وقت تاني</button><button class="btn sm bad" data-no="${a.id}">رفض</button></div></div>`).join("")}</div>` : ""}
      <div class="h"><h3>جدول اليوم</h3><a href="#cal" class="sm">كل المواعيد</a></div>
      <div class="list">${d.appointments.length ? d.appointments.map(staffItem).join("") : `<div class="empty-s">ما في مواعيد اليوم. اضغط + لتضيف موعد.</div>`}</div>`;
    bindTips(v);
    const all = [...d.appointments, ...d.requests];
    v.onclick = async (e) => {
      const b = e.target.closest("[data-ok],[data-no],[data-mv]");
      if (b) {
        const id = +(b.dataset.ok || b.dataset.no || b.dataset.mv), a = all.find((x) => x.id === id);
        if (b.dataset.mv) return bookSheet({ reschedule: a, onDone: route });
        if (b.dataset.no && !(await ask("رفض الطلب؟", `رح يوصل ${esc(a.patient_name)} تنبيه إنو ما انثبّت الموعد.`, "رفض"))) return;
        return busy(b, async () => { try { await api(`appointments/${id}`, { status: b.dataset.ok ? "confirmed" : "rejected" }, "PATCH"); toast(b.dataset.ok ? "تثبّت ✅ وانبعت تنبيه للمريض" : "انرفض الطلب"); route(); } catch (x) { toast(x.message); } });
      }
      const it = e.target.closest("[data-id]"); if (it) apptSheet(all.find((x) => x.id === +it.dataset.id));
    };
  }
  function staffItem(a) {
    const past = a.start_ts + a.dur * MIN < Date.now();
    return `<button class="it ${past ? "past" : ""} st-${a.status}" data-id="${a.id}"><div class="t">${tm(a.start_ts)}<small>${ap(a.start_ts) === "ص" ? "صباحاً" : "مساءً"}</small></div><div class="grow"><b>${esc(a.patient_name)}</b><div class="sub">ملف ${a.file_no || "-"}${a.reason ? " · " + esc(a.reason) : ""}</div></div><span class="chip ${a.status}">${ST[a.status]}</span></button>`;
  }
  function apptSheet(a) {
    if (!a) return;
    const active = ["requested", "confirmed"].includes(a.status);
    sheet(`${sheetHead(esc(a.patient_name), `${dayName(a.start_ts)} ${dateLong(a.start_ts)} · ${tmf(a.start_ts)} · <span class="chip ${a.status}">${ST[a.status]}</span>`)}
      ${a.reason ? `<p class="mt">${esc(a.reason)}</p>` : ""}
      <p class="mut sm mt">${a.created_by === "patient" ? "طلبه المريض من التطبيق" : a.created_by === "doctor" ? "حجزه الطبيب" : "حجزته السكرتيرة"}</p>
      <div class="list mt">
        ${a.status === "requested" ? `<button class="btn ok block" data-s="confirmed">${I.check} ثبّت الموعد</button>` : ""}
        ${a.status === "confirmed" ? `<button class="btn block" data-s="done">${I.check} خلصت الزيارة${DOC() ? " واكتب ملاحظة" : ""}</button>` : ""}
        <div class="row">
          <a class="btn soft grow" href="#p/${a.patient_id}" data-close>${I.note} ملف المريض</a>
          ${a.patient_phone ? `<a class="btn wa grow" href="https://wa.me/${waNum(a.patient_phone)}" target="_blank" rel="noopener">${I.wa} واتساب</a>` : ""}
        </div>
        ${active ? `<div class="row"><button class="btn ghost grow" data-mv>تغيير الوقت</button><button class="btn ghost grow" data-s="noshow">ما إجا</button><button class="btn bad grow" data-s="${a.status === "requested" ? "rejected" : "cancelled"}">${a.status === "requested" ? "رفض" : "إلغاء"}</button></div>` : `<button class="btn ghost block" data-s="confirmed">رجّعه مثبّت</button>`}
      </div>`, (s, close) => {
      s.addEventListener("click", async (e) => {
        if (e.target.closest("[data-mv]")) { close(); return bookSheet({ reschedule: a, onDone: route }); }
        const b = e.target.closest("[data-s]"); if (!b) return;
        const st = b.dataset.s;
        if ((st === "cancelled" || st === "rejected") && !(await ask(st === "rejected" ? "رفض الطلب؟" : "إلغاء الموعد؟", "رح يوصل المريض تنبيه بهالشي.", st === "rejected" ? "رفض" : "إلغاء"))) return;
        busy(b, async () => {
          try { await api(`appointments/${a.id}`, { status: st }, "PATCH"); close(); toast("تم ✅");
            if (st === "done" && DOC()) { location.hash = `p/${a.patient_id}`; setTimeout(() => $("#nt")?.focus(), 500); } else route();
          } catch (x) { toast(x.message); }
        });
      });
    });
  }
  async function calView() {
    const v = $("#v");
    S.calDate = S.calDate || ds(Date.now());
    v.innerHTML = `<h2 style="font-size:22px">المواعيد</h2>${dateStrip(-7, 60, S.calDate, { allowClosed: true })}<div id="cd"></div>`;
    $$(".dt", v).find((b) => b.classList.contains("on"))?.scrollIntoView({ inline: "center", block: "nearest" });
    const load = async () => {
      const box = $("#cd", v); box.innerHTML = `<div class="empty-s"><span class="spin" style="display:inline-block"></span></div>`;
      try {
        const [d, sl] = await Promise.all([loadDay(S.calDate), api(`slots?date=${S.calDate}`)]);
        const free = (sl.slots || []).filter((x) => !x.busy);
        box.innerHTML = `<div class="h"><h3>${dayName(dayStart(S.calDate) + 3600000)} ${dateLong(dayStart(S.calDate) + 3600000)}</h3><span class="mut sm">${d.appointments.filter((a) => ACTIVE.includes(a.status)).length} موعد</span></div>
          <div class="list">${d.appointments.length ? d.appointments.map(staffItem).join("") : `<div class="empty-s">ما في مواعيد بهاليوم.</div>`}</div>
          <div class="h"><h3>أوقات فاضية</h3><span class="mut sm">اضغط لتحجز</span></div>
          ${free.length ? `<div class="slots">${free.map((s) => `<button class="sl" data-t="${s.t}">${tm(s.t)} <small class="mut">${ap(s.t)}</small></button>`).join("")}</div>` : `<div class="empty-s">${sl.closed ? "العيادة مسكّرة بهاليوم." : "ما في أوقات فاضية."}</div>`}`;
        box.onclick = (e) => { const s = e.target.closest(".sl"); if (s) return bookSheet({ t: +s.dataset.t, onDone: load }); const it = e.target.closest("[data-id]"); if (it) apptSheet(d.appointments.find((x) => x.id === +it.dataset.id)); };
      } catch (e) { box.innerHTML = `<div class="err">${esc(e.message)}</div>`; }
    };
    v.querySelector(".dates").onclick = (e) => { const b = e.target.closest(".dt"); if (!b) return; S.calDate = b.dataset.d; $$(".dt", v).forEach((x) => x.classList.toggle("on", x === b)); load(); };
    load();
  }
  const ACTIVE = ["requested", "confirmed"];

  async function patientsView() {
    const v = $("#v");
    v.innerHTML = `<div class="row"><h2 style="font-size:22px" class="grow">المرضى</h2><button class="btn sm" id="np">${I.plus} مريض جديد</button></div>
      <input class="in-t mt" id="q" placeholder="ابحث بالاسم أو الرقم أو رقم الملف" value="${esc(S.pq)}" autocomplete="off"><div class="list mt" id="pl"></div>`;
    const run = async () => {
      S.pq = $("#q", v).value.trim();
      try {
        const d = await api(`patients?q=${encodeURIComponent(S.pq)}`);
        $("#pl", v).innerHTML = d.patients.map((p) => `<a class="it" href="#p/${p.id}" style="text-decoration:none;color:inherit"><div class="av">${esc(initial(p.name))}</div><div class="grow"><b>${esc(p.name)}</b><div class="sub"><span class="ltr">${esc(p.phone)}</span> · ملف ${p.file_no || "-"}${p.next_appt ? ` · موعد ${dayName(p.next_appt)} ${tm(p.next_appt)}` : ""}</div></div></a>`).join("")
          || `<div class="empty-s">${S.pq ? "ما لقينا حدا بهالاسم." : "لسا ما في مرضى. ضيف أول مريض، أو خلّي المرضى يسجّلوا من رابط العيادة."}</div>`;
      } catch (e) { $("#pl", v).innerHTML = `<div class="err">${esc(e.message)}</div>`; }
    };
    let to; $("#q", v).oninput = () => { clearTimeout(to); to = setTimeout(run, 250); };
    $("#np", v).onclick = () => newPatientSheet((p) => { location.hash = `p/${p.id}`; });
    run();
  }
  function newPatientSheet(onDone) {
    sheet(`${sheetHead("مريض جديد", "رح ينعمل إلو رمز دخول وبطاقة QR")}
      <form id="nf"><label class="f"><span>الاسم الكامل</span><input class="in-t" name="name" required maxlength="60" autofocus></label>
      <label class="f"><span>رقم الموبايل</span><input class="in-t" name="phone" type="tel" inputmode="tel" required dir="ltr" style="text-align:right" placeholder="09xx xxx xxx"></label>
      <div class="row"><label class="f grow"><span>سنة الميلاد</span><input class="in-t" name="birth_year" inputmode="numeric" maxlength="4" placeholder="1990"></label>
      <label class="f grow"><span>الجنس</span><select class="in-t" name="gender"><option value="">-</option><option value="m">ذكر</option><option value="f">أنثى</option></select></label></div>
      <label class="f"><span>ملاحظات عامة (حساسية، أمراض مزمنة...)</span><input class="in-t" name="info" maxlength="500"></label>
      <div class="err" id="ne"></div><button class="btn block mt">إضافة المريض</button></form>`,
    (s, close) => { $("#nf", s).onsubmit = (e) => { e.preventDefault(); const f = e.target; busy(f.querySelector("button"), async () => {
      try { const d = await api("patients", { name: f.name.value, phone: f.phone.value, birth_year: f.birth_year.value, gender: f.gender.value, info: f.info.value }); close(); credsSheet(d.patient, d.pin, true); onDone && onDone(d.patient); }
      catch (x) { $("#ne", s).innerHTML = esc(x.message) + (x.data?.id ? ` <a href="#p/${x.data.id}" data-close>افتح ملفه</a>` : ""); }
    }); }; });
  }
  // بطاقة المريض: QR + الرمز (مرة وحدة) + طباعة + واتساب
  function credsSheet(p, pin, fresh) {
    const link = selfLink(p.qr);
    const msg = `أهلاً ${first(p.name)} 👋\nهاد تطبيق ${CL.name} لحجز ومتابعة مواعيدك:\n${link}\n${pin ? `رمز الدخول: ${pin}\n` : ""}افتح الرابط وضيفه عالشاشة الرئيسية ليوصلك تذكير قبل موعدك.`;
    sheet(`${sheetHead(fresh ? "تمت إضافة المريض ✅" : pin ? "رمز جديد" : "بطاقة المريض")}
      <div class="qrcard print-me mt"><div class="hd"><img src="${iconUrl()}" alt=""><b>${esc(CL.name)}</b></div><div id="qrw"></div><b style="font-size:18px">${esc(p.name)}</b><p class="mut sm">رقم الملف ${p.file_no || "-"}</p>
        ${pin ? `<div class="pinbig">${pin}</div><p class="xs mut" style="margin-top:6px">رمز الدخول</p>` : `<p class="xs mut" style="margin-top:8px">الرمز: ________</p>`}</div>
      ${pin ? `<p class="sm mut mt c">الرمز بيبيّن هلق بس. عطيه للمريض أو ابعتله ياه عالواتساب.</p>` : `<p class="sm mut mt c">البطاقة بتفتح التطبيق، وبدها رمز المريض. إذا نسي رمزه اعمل «رمز جديد».</p>`}
      <div class="row mt no-print"><a class="btn wa grow" target="_blank" rel="noopener" href="https://wa.me/${waNum(p.phone)}?text=${encodeURIComponent(msg)}">${I.wa} ابعت عالواتساب</a><button class="btn soft grow" id="pr">${I.print} طباعة</button></div>
      <button class="btn ghost block mt no-print" data-close>تمام</button>`, (s) => { $("#qrw", s).appendChild(qrCanvas(link)); $("#pr", s).onclick = () => print(); });
  }
  async function patientFile(id) {
    const v = $("#v");
    let d; try { d = await api(`patients/${id}`); } catch (e) { v.innerHTML = `<div class="err">${esc(e.message)}</div>`; return; }
    const p = d.patient, age = p.birth_year ? new Date().getFullYear() - p.birth_year : null;
    const todays = d.appointments.find((a) => ds(a.start_ts) === ds(Date.now()) && ["confirmed", "requested", "done"].includes(a.status));
    const up = d.appointments.filter((a) => ACTIVE.includes(a.status) && a.start_ts > Date.now()).sort((a, b) => a.start_ts - b.start_ts);
    v.innerHTML = `<button class="btn sm ghost" id="bk">${I.back} المرضى</button>
      <div class="card mt"><div class="row"><div class="av" style="width:58px;height:58px;font-size:24px">${esc(initial(p.name))}</div><div class="grow"><h2 style="font-size:20px">${esc(p.name)}</h2>
        <p class="mut sm">ملف ${p.file_no || "-"}${age ? ` · ${age} سنة` : ""}${p.gender ? ` · ${p.gender === "m" ? "ذكر" : "أنثى"}` : ""}</p></div><button class="ib" id="ed" aria-label="تعديل">✎</button></div>
        ${p.info ? `<div class="banner" style="margin-top:12px">⚠️ ${esc(p.info)}</div>` : ""}
        <div class="row wrap mt"><a class="btn sm soft" href="tel:${esc(p.phone)}"><span class="ltr">${esc(p.phone)}</span></a><a class="btn sm wa" target="_blank" rel="noopener" href="https://wa.me/${waNum(p.phone)}">${I.wa}</a>
          <button class="btn sm" id="bkp">${I.plus} موعد</button><button class="btn sm soft" id="qr">${I.qr} البطاقة</button><button class="btn sm ghost" id="rp">رمز جديد</button></div></div>
      ${up.length ? `<div class="h"><h3>المواعيد القادمة</h3></div><div class="list">${up.map((a) => apptItem(a)).join("")}</div>` : ""}
      ${DOC() ? `<div class="h"><h3>سجل الزيارات</h3><span class="mut sm">${d.visits.length} ملاحظة</span></div>
        <div class="card"><textarea class="in-t" id="nt" placeholder="ملاحظات الزيارة: الشكوى، الفحص، التشخيص، العلاج..."></textarea>
          ${todays && todays.status !== "done" ? `<label class="chk"><input type="checkbox" id="md" checked> اعتبر موعد اليوم (${tmf(todays.start_ts)}) خالص</label>` : ""}
          <button class="btn block mt" id="sv">${I.note} حفظ الملاحظة</button></div>
        <div class="notes mt">${d.visits.map((n) => `<div class="note" data-n="${n.id}"><div class="d"><span>${DAYS[lp(n.created_at).wd]} ${dateLong(n.created_at)} ${lp(n.created_at).y} · ${tmf(n.created_at)}</span><button class="btn sm ghost" style="min-height:26px;padding:0 8px" data-del="${n.id}">حذف</button></div><p>${esc(n.note)}</p></div>`).join("") || `<div class="empty-s">لسا ما في ملاحظات.</div>`}</div>`
      : `<p class="mut sm mt">سجل الزيارات والملاحظات الطبية بيشوفها الطبيب بس.</p>`}
      <div class="h"><h3>كل المواعيد</h3></div><div class="list">${d.appointments.map((a) => apptItem(a, a.start_ts < Date.now())).join("") || `<div class="empty-s">ما في مواعيد.</div>`}</div>`;
    $("#bk", v).onclick = () => { location.hash = "patients"; };
    $("#bkp", v).onclick = () => bookSheet({ patient: p, onDone: () => patientFile(id) });
    $("#qr", v).onclick = () => credsSheet(p, null);
    $("#rp", v).onclick = async () => { if (!(await ask("رمز جديد للمريض؟", "الرمز القديم والبطاقة القديمة رح يبطلوا يشتغلوا، ورح ينعمل رمز وبطاقة جداد.", "اعمل رمز جديد", false))) return; try { const r = await api(`patients/${id}/reset-pin`, {}); credsSheet(r.patient, r.pin); } catch (e) { toast(e.message); } };
    $("#ed", v).onclick = () => editPatient(p, () => patientFile(id));
    v.onclick = async (e) => {
      const it = e.target.closest(".it[data-id]"); if (it) return apptSheet({ ...d.appointments.find((x) => x.id === +it.dataset.id), patient_name: p.name, patient_phone: p.phone, file_no: p.file_no });
      const del = e.target.closest("[data-del]"); if (del && (await ask("حذف الملاحظة؟", "ما فيك ترجعها بعد الحذف."))) { try { await api(`visits/${del.dataset.del}`, null, "DELETE"); patientFile(id); } catch (x) { toast(x.message); } }
    };
    if ($("#sv", v)) $("#sv", v).onclick = () => busy($("#sv", v), async () => {
      const note = $("#nt", v).value.trim(); if (!note) return toast("اكتب الملاحظة أول");
      try { await api(`patients/${id}/visits`, { note, appointment_id: todays?.id, mark_done: !!$("#md", v)?.checked }); toast("انحفظت الملاحظة ✅"); patientFile(id); } catch (x) { toast(x.message); }
    });
  }
  function editPatient(p, done) {
    sheet(`${sheetHead("تعديل بيانات المريض")}<form id="ef"><label class="f"><span>الاسم</span><input class="in-t" name="name" value="${esc(p.name)}" required maxlength="60"></label>
      <label class="f"><span>رقم الموبايل</span><input class="in-t" name="phone" value="${esc(p.phone)}" dir="ltr" style="text-align:right" required></label>
      <div class="row"><label class="f grow"><span>سنة الميلاد</span><input class="in-t" name="birth_year" value="${p.birth_year || ""}" inputmode="numeric"></label><label class="f grow"><span>الجنس</span><select class="in-t" name="gender"><option value="">-</option><option value="m" ${p.gender === "m" ? "selected" : ""}>ذكر</option><option value="f" ${p.gender === "f" ? "selected" : ""}>أنثى</option></select></label></div>
      <label class="f"><span>ملاحظات عامة</span><input class="in-t" name="info" value="${esc(p.info || "")}" maxlength="500"></label><div class="err" id="ee"></div><button class="btn block mt">حفظ</button></form>`,
    (s, close) => { $("#ef", s).onsubmit = (e) => { e.preventDefault(); const f = e.target; busy(f.querySelector("button"), async () => { try { await api(`patients/${p.id}`, { name: f.name.value, phone: f.phone.value, birth_year: f.birth_year.value, gender: f.gender.value, info: f.info.value }, "PATCH"); close(); toast("انحفظ ✅"); done(); } catch (x) { $("#ee", s).textContent = x.message; } }); }; });
  }

  // ---------- الإعدادات ----------
  const SWATCHES = ["#0e7c86", "#1f6feb", "#6d4aff", "#c2185b", "#e0562b", "#2e7d32", "#8d6e63", "#263238"];
  async function settingsView() {
    const v = $("#v"), doc = DOC();
    const tabs = doc ? [["id", "الهوية"], ["hours", "الدوام"], ["team", "الفريق"], ["share", "المشاركة"], ["acc", "حسابي"]] : [["share", "رابط العيادة"], ["acc", "حسابي"]];
    if (!tabs.some((t) => t[0] === S.settingsTab)) S.settingsTab = tabs[0][0];
    v.innerHTML = `<h2 style="font-size:22px">${doc ? "إعدادات العيادة" : "حسابي"}</h2><div class="pill-tabs">${tabs.map(([k, l]) => `<button class="${k === S.settingsTab ? "on" : ""}" data-st="${k}">${l}</button>`).join("")}</div><div id="sv" class="mt"></div>`;
    $$("[data-st]", v).forEach((b) => (b.onclick = () => { S.settingsTab = b.dataset.st; settingsView(); }));
    const box = $("#sv", v);
    ({ id: setId, hours: setHours, team: setTeam, share: setShare, acc: setAcc })[S.settingsTab](box);
  }
  async function saveSettings(patch, btn) {
    const s = CL.settings;
    const body = { name: CL.name, doctor_name: CL.doctor_name, specialty: CL.specialty, phone: CL.phone, address: CL.address, color: CL.color, settings: s, ...patch };
    return busy(btn, async () => { try { await api("settings", body, "PUT"); const d = await api("me"); CL = d.clinic; applyBrand(); toast("انحفظت الإعدادات ✅"); return true; } catch (e) { toast(e.message, 4000); } });
  }
  function setId(box) {
    let icons = null, color = CL.color;
    box.innerHTML = `<div class="card"><div class="logo-up"><img id="lg" src="${iconUrl()}" alt="شعار العيادة"><div class="grow"><b>شعار العيادة</b><p class="mut sm">بيطلع كأيقونة التطبيق على موبايلات المرضى</p><label class="btn sm soft mt" style="cursor:pointer">اختار صورة<input type="file" accept="image/*" id="lf" hidden></label></div></div>
      <label class="f"><span>اسم العيادة</span><input class="in-t" id="n" value="${esc(CL.name)}" maxlength="60"></label>
      <label class="f"><span>اسم الطبيب</span><input class="in-t" id="dn" value="${esc(CL.doctor_name)}" maxlength="60"></label>
      <label class="f"><span>الاختصاص</span><input class="in-t" id="sp" value="${esc(CL.specialty)}" maxlength="60" placeholder="طب أسنان، أطفال، جلدية..."></label>
      <label class="f"><span>هاتف العيادة</span><input class="in-t" id="ph" value="${esc(CL.phone)}" dir="ltr" style="text-align:right"></label>
      <label class="f"><span>العنوان</span><input class="in-t" id="ad" value="${esc(CL.address)}" maxlength="120"></label>
      <label class="f"><span>إعلان للمرضى (اختياري)</span><input class="in-t" id="nc" value="${esc(CL.settings.notice || "")}" maxlength="200" placeholder="مثلاً: العيادة مسكّرة من 10 لـ 15 الشهر"></label>
      <div class="f"><span class="sm mut" style="font-weight:700">لون التطبيق</span><div class="colors mt">${SWATCHES.map((c) => `<button type="button" style="background:${c}" data-c="${c}" class="${c === color ? "on" : ""}" aria-label="${c}"></button>`).join("")}<input type="color" id="cc" value="${esc(color)}" style="width:38px;height:38px;border:0;padding:0;background:none"></div></div>
      <button class="btn block mt2" id="save">حفظ</button></div>`;
    const pick = (c) => { color = c; document.documentElement.style.setProperty("--b", c); $$("[data-c]", box).forEach((b) => b.classList.toggle("on", b.dataset.c === c)); };
    box.querySelector(".colors").onclick = (e) => { const b = e.target.closest("[data-c]"); if (b) pick(b.dataset.c); };
    $("#cc", box).oninput = (e) => pick(e.target.value);
    $("#lf", box).onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { icons = await makeIcons(f); $("#lg", box).src = icons.icon192; } catch { toast("ما قدرنا نقرا الصورة"); } };
    $("#save", box).onclick = (e) => saveSettings({ name: $("#n", box).value, doctor_name: $("#dn", box).value, specialty: $("#sp", box).value, phone: $("#ph", box).value, address: $("#ad", box).value, color, settings: { ...CL.settings, notice: $("#nc", box).value }, ...(icons || {}) }, e.currentTarget).then((ok) => { if (ok) route(); });
  }
  function makeIcons(file) {
    return new Promise((res, rej) => {
      const img = new Image(); img.onload = () => {
        const draw = (n) => { const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, n, n);
          const s = Math.min(img.width, img.height), pad = n * 0.08; g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, pad, pad, n - pad * 2, n - pad * 2); return c.toDataURL("image/png"); };
        res({ icon512: draw(512), icon192: draw(192) }); URL.revokeObjectURL(img.src);
      }; img.onerror = rej; img.src = URL.createObjectURL(file);
    });
  }
  function setHours(box) {
    const s = JSON.parse(JSON.stringify(CL.settings));
    const order = [6, 0, 1, 2, 3, 4, 5];
    const row = (d) => { const r = s.hours[d] || []; return `<div class="hours-d" data-d="${d}"><b>${DAYS[d]}</b><label class="sw"><input type="checkbox" ${r.length ? "checked" : ""} data-on><i></i></label>
      <div ${r.length ? "" : "hidden"} data-rs>${[0, 1].map((i) => `<div data-r="${i}" ${i === 1 && !r[1] ? "hidden" : ""}><span>من</span><input type="time" value="${r[i]?.[0] || (i ? "17:00" : "10:00")}" data-a><span>لـ</span><input type="time" value="${r[i]?.[1] || (i ? "20:00" : "14:00")}" data-b></div>`).join("")}
      <button type="button" class="btn sm ghost" data-add style="min-height:32px">${r[1] ? "فترة وحدة" : "+ فترة مسائية"}</button></div></div>`; };
    box.innerHTML = `<div class="card"><h3>أيام وساعات الدوام</h3><p class="mut sm">المرضى بيشوفوا بس الأوقات الفاضية ضمن الدوام.</p>${order.map(row).join("")}</div>
      <div class="card"><label class="f" style="margin-top:0"><span>مدة الموعد الوحدة</span><select class="in-t" id="slot">${[10, 15, 20, 30, 45, 60].map((m) => `<option ${m === s.slot ? "selected" : ""} value="${m}">${m} دقيقة</option>`).join("")}</select></label>
        <label class="f"><span>المريض بيقدر يحجز لقدّام لحد</span><select class="in-t" id="md">${[7, 14, 30, 60, 90].map((m) => `<option ${m === s.max_days ? "selected" : ""} value="${m}">${m} يوم</option>`).join("")}</select></label>
        <label class="f"><span>تذكير الصبح بيوم الموعد الساعة</span><select class="in-t" id="mo">${[6, 7, 8, 9, 10].map((m) => `<option ${m === s.morning ? "selected" : ""} value="${m}">${m}:00 صباحاً</option>`).join("")}</select></label>
        <div class="row mt2"><div class="grow"><b>ثبّت طلبات المرضى تلقائياً</b><p class="mut sm">إذا مسكّرة، السكرتيرة أو الطبيب بيثبّتوا كل طلب.</p></div><label class="sw"><input type="checkbox" id="ac" ${s.auto_confirm ? "checked" : ""}><i></i></label></div>
        <div class="row mt"><div class="grow"><b>المرضى بيسجّلوا من التطبيق</b><p class="mut sm">إذا مسكّرة، بس العيادة بتضيف المرضى.</p></div><label class="sw"><input type="checkbox" id="as" ${s.allow_signup ? "checked" : ""}><i></i></label></div></div>
      <div class="card"><h3>أيام عطلة</h3><p class="mut sm">العيادة بتكون مسكّرة فيها حتى لو يوم دوام.</p><div class="row mt"><input type="date" class="in-t" id="cdi"><button class="btn sm soft" id="cda">إضافة</button></div><div class="row wrap mt" id="cdl"></div></div>
      <button class="btn block mt" id="save">حفظ</button>`;
    const drawClosed = () => { $("#cdl", box).innerHTML = s.closed.map((d) => `<span class="chip requested">${d} <button data-rm="${d}" style="border:0;background:none;cursor:pointer;color:inherit">✕</button></span>`).join("") || `<span class="mut sm">ما في.</span>`; };
    drawClosed();
    $("#cda", box).onclick = () => { const d = $("#cdi", box).value; if (d && !s.closed.includes(d)) { s.closed.push(d); s.closed.sort(); drawClosed(); } };
    box.onclick = (e) => {
      const rm = e.target.closest("[data-rm]"); if (rm) { s.closed = s.closed.filter((d) => d !== rm.dataset.rm); drawClosed(); }
      const add = e.target.closest("[data-add]"); if (add) { const r = add.parentElement.querySelector('[data-r="1"]'); r.hidden = !r.hidden; add.textContent = r.hidden ? "+ فترة مسائية" : "فترة وحدة"; }
    };
    box.onchange = (e) => { if (e.target.matches("[data-on]")) e.target.closest(".hours-d").querySelector("[data-rs]").hidden = !e.target.checked; };
    $("#save", box).onclick = (e) => {
      $$(".hours-d", box).forEach((el) => { const d = el.dataset.d; s.hours[d] = !$("[data-on]", el).checked ? [] : $$("[data-r]", el).filter((r) => !r.hidden).map((r) => [$("[data-a]", r).value, $("[data-b]", r).value]).filter((r) => r[0] && r[1] && r[0] < r[1]); });
      s.slot = +$("#slot", box).value; s.max_days = +$("#md", box).value; s.morning = +$("#mo", box).value; s.auto_confirm = $("#ac", box).checked; s.allow_signup = $("#as", box).checked;
      saveSettings({ settings: s }, e.currentTarget);
    };
  }
  async function setTeam(box) {
    box.innerHTML = `<div class="empty-s"><span class="spin" style="display:inline-block"></span></div>`;
    let d; try { d = await api("staff"); } catch (e) { box.innerHTML = `<div class="err">${esc(e.message)}</div>`; return; }
    box.innerHTML = `<p class="mut sm">السكرتيرة بتدخل بنفس رابط العيادة، برقمها ورمزها. بتقدر تثبّت المواعيد وتضيف مرضى، بس ما بتشوف الملاحظات الطبية.</p>
      <div class="list mt">${d.staff.map((u) => `<div class="it" style="cursor:default"><div class="av">${esc(initial(u.name))}</div><div class="grow"><b>${esc(u.name)}</b><div class="sub">${u.role === "doctor" ? "الطبيب" : "سكرتيرة"} · <span class="ltr">${esc(u.phone)}</span></div></div>
        ${u.role === "secretary" ? `<button class="btn sm ghost" data-rp="${u.id}">رمز جديد</button><button class="btn sm bad" data-rm="${u.id}">حذف</button>` : ""}</div>`).join("")}</div>
      <div class="card mt"><h3>إضافة سكرتيرة</h3><form id="sf"><label class="f"><span>الاسم</span><input class="in-t" name="name" required maxlength="60"></label><label class="f"><span>رقم الموبايل</span><input class="in-t" name="phone" type="tel" required dir="ltr" style="text-align:right"></label><div class="err" id="se"></div><button class="btn block mt">إضافة</button></form></div>`;
    const showPin = (name, phone, pin) => sheet(`${sheetHead("معلومات الدخول")}<div class="qrcard mt"><b>${esc(name)}</b><p class="mut sm ltr">${esc(phone)}</p><div class="pinbig">${pin}</div><p class="sm mut mt">الرابط: <span class="ltr">${location.host}${BASE}</span></p></div>
      <a class="btn wa block mt" target="_blank" rel="noopener" href="https://wa.me/${waNum(phone)}?text=${encodeURIComponent(`أهلاً ${first(name)}، هاد رابط تطبيق ${CL.name}:\n${location.origin}${BASE}\nرقمك: ${phone}\nالرمز: ${pin}`)}">${I.wa} ابعتلها عالواتساب</a><button class="btn ghost block mt" data-close>تمام</button>`);
    $("#sf", box).onsubmit = (e) => { e.preventDefault(); const f = e.target; busy(f.querySelector("button"), async () => { try { const r = await api("staff", { name: f.name.value, phone: f.phone.value }); showPin(r.user.name, r.user.phone, r.pin); setTeam(box); } catch (x) { $("#se", box).textContent = x.message; } }); };
    box.onclick = async (e) => {
      const rp = e.target.closest("[data-rp]"), rm = e.target.closest("[data-rm]"), u = d.staff.find((x) => x.id === +(rp || rm)?.dataset[rp ? "rp" : "rm"]);
      if (rp) { try { const r = await api(`staff/${u.id}/reset-pin`, {}); showPin(u.name, u.phone, r.pin); } catch (x) { toast(x.message); } }
      if (rm && (await ask("حذف الحساب؟", `${esc(u.name)} ما عاد بتقدر تدخل.`, "حذف"))) { try { await api(`staff/${u.id}`, null, "DELETE"); setTeam(box); } catch (x) { toast(x.message); } }
    };
  }
  function setShare(box) {
    const link = `${location.origin}${BASE}`;
    box.innerHTML = `<div class="qrcard poster print-me"><div class="hd"><img src="${iconUrl()}" alt="" style="width:54px;height:54px;border-radius:16px"></div><h2 class="mt">${esc(CL.name)}</h2><p class="mut">${esc([CL.doctor_name, CL.specialty].filter(Boolean).join(" · "))}</p>
        <div id="qrw"></div><h3>امسح الرمز واحجز موعدك</h3><p class="mut sm ltr">${esc(location.host + BASE)}</p></div>
      <div class="row mt no-print"><button class="btn grow" id="cp">نسخ الرابط</button><button class="btn soft grow" id="pr">${I.print} اطبع ملصق العيادة</button></div>
      <a class="btn wa block mt no-print" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`احجز موعدك بـ ${CL.name} من هالرابط:\n${link}`)}">${I.wa} شارك الرابط</a>
      <p class="mut sm mt c no-print">علّق الملصق بغرفة الانتظار: المريض بيمسحه، بيسجّل، وبيحجز لحاله.</p>`;
    $("#qrw", box).appendChild(qrCanvas(link, 600));
    $("#cp", box).onclick = async () => { try { await navigator.clipboard.writeText(link); toast("انتسخ الرابط"); } catch { toast(link, 5000); } };
    $("#pr", box).onclick = () => print();
  }
  async function setAcc(box) {
    box.innerHTML = `<div class="card"><b>${esc(ME.name)}</b><p class="mut sm"><span class="ltr">${esc(ME.phone)}</span> · ${ME.role === "doctor" ? "الطبيب" : "السكرتيرة"}</p>
      <div id="tips">${await tipsHTML()}</div>
      ${(await pushState()) === "on" ? `<div class="banner info">🔔 التنبيهات شغّالة على هالجهاز.</div>` : ""}
      <button class="btn soft block mt" id="cpin">🔒 غيّر رمزي</button><button class="btn bad block mt" id="out">تسجيل خروج</button></div>
      ${DOC() ? `<div class="card"><b>الاشتراك</b><p class="mut sm">${CL.expired ? "انتهت الفترة التجريبية." : `فعّال لحد ${dateLong(CL.active_until)} ${lp(CL.active_until).y}`}</p><a class="btn sm soft mt" href="https://abdalgani.com" target="_blank" rel="noopener">تواصل معنا للاشتراك</a></div>` : ""}`;
    bindTips(box);
    $("#cpin", box).onclick = changePin; $("#out", box).onclick = logout;
  }

  boot();
})();
