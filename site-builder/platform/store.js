/* صمّم · «افتح متجرك»: متجر إلكتروني جاهز بطلبات واتساب
   4 خطوات: شو بتبيع (نوع المتجر) ← شكل المتجر (قالب + طابع) ← الاسم ورقم الواتساب ← نشر ودخول مباشر للوحة لإضافة المنتجات.
   بلا ذكاء اصطناعي: النصوص جاهزة لكل نوع متجر (engine/shop-kinds.js)، فالنشر فوري.
   المتجر بينشر على /api/submit متل أي موقع، بقسم منتجات فاضي ونوعه محفوظ بـ content.products.kind */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const SH = window.SAMMEM_SHOP, TPL = window.SAMMEM_TEMPLATES || {};
  const root = $("#store");
  let DOMAIN = "md2.dev";
  fetch("/api/health").then((r) => r.json()).then((d) => { if (d.domain) DOMAIN = d.domain; paintSlug(); }).catch(() => {});

  // القوالب اللي فيها قسم منتجات (products)
  const STORE_TPLS = Object.values(TPL).filter((t) => t.sections.some((s) => s.type === "products"));
  const saved = (() => { try { return JSON.parse(localStorage.getItem("sammem-store") || "{}"); } catch (e) { return {}; } })();
  const st = Object.assign({ step: 0, kind: "", t: "", palette: "", name: "", whatsapp: "", city: "", slug: "", slugTouched: false, logo: "", owner: "", view: "phone" }, saved, { step: saved.result ? 3 : Math.min(saved.step || 0, 2) });
  const keep = () => { try { localStorage.setItem("sammem-store", JSON.stringify(Object.assign({}, st, { logo: st.logo && st.logo.length < 200000 ? st.logo : "" }))); } catch (e) {} };
  const K = () => SH.get(st.kind) || SH.get("general");
  const tplsFor = (kind) => { const rec = (SH.get(kind) || {}).tpls || []; return [...rec.filter((id) => TPL[id] && STORE_TPLS.includes(TPL[id])).map((id) => TPL[id]), ...STORE_TPLS.filter((t) => !rec.includes(t.id))]; };
  const palOf = (t, kind) => (((SH.get(kind) || {}).pal || {})[t]) || TPL[t].defaultPalette;

  /* ---------- الرابط: ترجمة صوتية بسيطة للاسم ---------- */
  const TR = { "ا": "a", "أ": "a", "إ": "e", "آ": "a", "ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "h", "خ": "kh", "د": "d", "ذ": "th", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "a", "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "ة": "a", "و": "w", "ي": "y", "ى": "a", "ئ": "e", "ؤ": "o", "ء": "" };
  const slugify = (s) => String(s || "").trim().replace(/^ال/, "").replace(/\sال/g, " ").split("").map((c) => (TR[c] !== undefined ? TR[c] : /[a-z0-9]/i.test(c) ? c.toLowerCase() : /\s|-/.test(c) ? "-" : "")).join("").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 24);

  /* ---------- النصوص حسب نوع المتجر والقالب ---------- */
  function content(forPreview) {
    const k = K(), c = k.copy, tp = TPL[st.t], types = new Set(tp.sections.map((s) => s.type)), name = st.name.trim() || "متجري";
    const out = {};
    out.products = { kind: st.kind, items: forPreview ? SH.samples(st.kind) : [], cats: [], eyebrow: k.items, title: "كل " + k.items, lead: `اضغط على أي ${k.item} لتشوف صورها وتفاصيلها، واطلب ع واتساب بضغطة.`, addLabel: k.add, chooseLabel: k.choose, note: "" };
    if (types.has("hero")) out.hero = { eyebrow: c.eyebrow, title: c.title, lead: c.lead, useName: false, primary: "تسوّق هلق", primaryTarget: "products", secondary: "", badges: [] };
    if (types.has("vitrine")) out.vitrine = { eyebrow: c.eyebrow, title: c.title, lead: c.lead, button: "شوف كل " + k.items, ticker: c.ticker };
    if (types.has("rack")) out.rack = { eyebrow: c.eyebrow, title: c.title, button: "شوف كل " + k.items, ticker: c.ticker };
    if (types.has("marquee")) out.marquee = { items: c.ticker };
    if (types.has("about")) out.about = { eyebrow: "عنّا", title: "عن " + name, paragraphs: [c.about + (st.city.trim() ? ` ومحلنا بـ ${st.city.trim()}.` : "")], stats: [], img: "", image: "" };
    if (types.has("process")) out.process = { eyebrow: "كيف بتطلب", title: "من واتساب لباب بيتك", steps: [{ title: "اختار", text: `اضغط على ${k.item} اللي عجبتك وشوف تفاصيلها.` }, { title: "اطلب ع واتساب", text: "بتنفتح رسالة جاهزة فيها كل شي، بس ابعتها." }, { title: "منأكد معك", text: "منرد عليك بسرعة لنأكد الطلب والعنوان." }, { title: "استلم", text: "منوصّلك طلبك، والدفع متل ما بيريحك." }] };
    if (types.has("faq")) out.faq = { eyebrow: "أسئلة", title: "قبل ما تطلب", items: [...c.faq.map(([q, a]) => ({ q, a })), { q: "كيف بطلب؟", a: `اضغط «${k.add}» وبتنفتح رسالة جاهزة ع واتساب فيها كل التفاصيل.` }] };
    if (types.has("cta")) out.cta = { title: "جاهزين لطلبك", lead: "ابعتلنا ع واتساب ومنرد عليك بسرعة.", button: k.add };
    if (types.has("contact")) out.contact = { eyebrow: "تواصل", title: "اطلب أو اسأل", subjects: ["طلب", "سؤال عن " + k.item, "شي تاني"], subjectLabel: "شو بدك", placeholder: `اسم ال${k.item === "سيارة" ? "سيارة" : k.item} وعنوانك`, button: "أرسل ع واتساب" };
    return out;
  }
  function cfg(forPreview) {
    const k = K(), tp = TPL[st.t], types = new Set(tp.sections.map((s) => s.type));
    const off = ["testimonials", "gallery", "team", "pricing", "services", "menu"].filter((x) => types.has(x));
    const wa = st.whatsapp.trim();
    const c = { t: st.t, palette: st.palette || palOf(st.t, st.kind), name: st.name.trim() || "متجري", tagline: k.copy.lead, whatsapp: wa || (forPreview ? "0900000000" : ""), phone: wa, off, content: content(forPreview), blank: ["email", "hours"] };
    if (st.city.trim()) c.address = st.city.trim(); else c.blank.push("address");
    if (!wa) c.blank.push("phone");
    if (st.logo) c.logo = st.logo;
    return c;
  }

  /* ---------- الرسم ---------- */
  const STEPS = ["شو بتبيع؟", "شكل متجرك", "اسمه ورقم واتسابك", "ضيف منتجاتك"];
  function paint() {
    const s = st.step;
    root.innerHTML = `
      <section class="st-hero"><div class="pw">
        <span class="st-kicker">متجر إلكتروني · طلبات ع واتساب</span>
        <h1>افتح متجرك <em>بدقيقة</em></h1>
        <p>اختار شو بتبيع وشكل متجرك، واكتب رقم واتسابك. كل طلب بيوصلك رسالة جاهزة فيها المنتج والمقاس واللون، وبتضيف منتجاتك بصورها وفيديوهاتها من لوحة إلك.</p>
        <ol class="st-steps">${STEPS.map((t, i) => `<li class="${i < s ? "done" : i === s ? "on" : ""}"><button type="button" data-goto="${i}" ${i < s && s < 3 ? "" : "disabled"}><i>${i < s ? "✓" : i + 1}</i><span>${t}</span></button></li>`).join("")}</ol>
      </div></section>
      <section class="st-body-in"><div class="pw" data-step></div></section>`;
    $$("[data-goto]").forEach((b) => (b.onclick = () => { st.step = +b.dataset.goto; keep(); paint(); }));
    const box = $("[data-step]");
    [kindStep, lookStep, infoStep, doneStep][s](box);
    if (s > 0) root.querySelector(".st-body-in").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function kindStep(box) {
    box.innerHTML = `<div class="st-head"><h2>شو بتبيع؟</h2><p>كل نوع متجر إلو منتجات مختلفة: الألبسة بدها مقاس ولون، المجوهرات عيار ووزن، السيارات سنة وممشى. اختار نوعك ومنجهّزلك كل شي.</p></div>
      <div class="st-kinds">${SH.order.map((id) => { const k = SH.kinds[id]; return `<button type="button" class="st-kind${st.kind === id ? " on" : ""}" data-kind="${id}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${k.icon}</svg>
        <b>${esc(k.label)}</b><small>${esc(k.hint)}</small>
        <span class="st-tags">${[...k.options.map((o) => o.name), ...k.specs.slice(0, 3).map((x) => x.k)].slice(0, 4).map((x) => `<em>${esc(x)}</em>`).join("")}${id === "cars" || id === "clothes" ? "<em>فيديو</em>" : ""}</span></button>`; }).join("")}</div>`;
    $$("[data-kind]", box).forEach((b) => (b.onclick = () => {
      const id = b.dataset.kind, changed = st.kind !== id;
      st.kind = id; if (changed || !st.t) { st.t = tplsFor(id)[0].id; st.palette = palOf(st.t, id); }
      st.step = 1; keep(); paint();
    }));
  }

  function previewHtml() {
    return `<div class="st-prev ${st.view}"><div class="st-prev-bar"><span class="st-url" dir="ltr">${esc(st.slug || slugify(st.name) || "my-store")}.${esc(DOMAIN)}</span>
      <span class="st-views"><button type="button" data-view="phone" aria-pressed="${st.view === "phone"}">موبايل</button><button type="button" data-view="desk" aria-pressed="${st.view === "desk"}">كمبيوتر</button></span></div>
      <div class="st-screen"><iframe title="معاينة المتجر" data-frame></iframe><span class="st-load" data-load>عم نجهّز المعاينة…</span></div>
      <p class="st-note">المنتجات بالمعاينة أمثلة بس. متجرك بينشر فاضي وإنت بتضيف منتجاتك الحقيقية.</p></div>`;
  }
  let frameT = 0;
  function loadPreview() {
    clearTimeout(frameT);
    frameT = setTimeout(() => {
      const f = $("[data-frame]"); if (!f) return;
      const l = $("[data-load]"); if (l) l.hidden = false;
      f.src = "site.html?embed=1&v=" + Date.now();
    }, 250);
  }
  addEventListener("message", (e) => {
    const f = $("[data-frame]");
    if (f && e.source === f.contentWindow && e.data && e.data.type === "sammem:ready") { f.contentWindow.postMessage({ type: "sammem:config", cfg: cfg(true) }, "*"); setTimeout(() => { const l = $("[data-load]"); if (l) l.hidden = true; }, 600); }
  });
  function bindPreview(box) {
    $$("[data-view]", box).forEach((b) => (b.onclick = () => { st.view = b.dataset.view; keep(); const p = $(".st-prev", box); p.className = "st-prev " + st.view; $$("[data-view]", box).forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
    const scr = $(".st-screen", box);
    if (scr && "ResizeObserver" in window) new ResizeObserver(() => scr.style.setProperty("--k", (scr.clientWidth / 1280).toFixed(4))).observe(scr);
    loadPreview();
  }

  function lookStep(box) {
    const k = K(), list = tplsFor(st.kind), rec = k.tpls || [];
    const tp = TPL[st.t];
    box.innerHTML = `<div class="st-split">
      <div class="st-side">
        <div class="st-head"><h2>شكل متجرك</h2><p>اخترنالك الأنسب لـ${esc(k.label)}. فيك تجرّب غيره وتشوفه جنبك فوراً.</p></div>
        <div class="st-tpls">${list.map((t) => `<button type="button" class="st-tpl${st.t === t.id ? " on" : ""}" data-t="${t.id}">
          <span class="st-sw">${["bg", "surface", "accent", "accent2"].map((c) => `<i style="background:${esc((t.palettes[palOf(t.id, st.kind)] || {})[c] || "#ccc")}"></i>`).join("")}</span>
          <b>${esc(t.label)}</b>${rec[0] === t.id ? "<em>الأنسب</em>" : rec.includes(t.id) ? "<em class='soft'>بيناسب</em>" : ""}</button>`).join("")}</div>
        <div class="st-pals"><span>الألوان:</span>${Object.entries(tp.palettes).map(([id, p]) => `<button type="button" data-pal="${id}" aria-pressed="${(st.palette || palOf(st.t, st.kind)) === id}" title="${esc(p.label || id)}"><i style="background:linear-gradient(135deg, ${esc(p.bg)} 0 50%, ${esc(p.accent)} 50%)"></i>${esc(p.label || ({ luxe: "فخم", calm: "هادي", bold: "جريء" })[id] || id)}</button>`).join("")}</div>
        <div class="st-nav"><button type="button" class="pbtn ghost" data-back>رجوع</button><button type="button" class="pbtn accent" data-next>كمّل ←</button></div>
      </div>
      ${previewHtml()}
    </div>`;
    $$("[data-t]", box).forEach((b) => (b.onclick = () => { st.t = b.dataset.t; st.palette = palOf(st.t, st.kind); keep(); lookStep(box); }));
    $$("[data-pal]", box).forEach((b) => (b.onclick = () => { st.palette = b.dataset.pal; keep(); $$("[data-pal]", box).forEach((x) => x.setAttribute("aria-pressed", x === b)); loadPreview(); }));
    $("[data-back]", box).onclick = () => { st.step = 0; keep(); paint(); };
    $("[data-next]", box).onclick = () => { st.step = 2; keep(); paint(); };
    bindPreview(box);
  }

  let slugT = 0, slugState = { s: "", ok: null, msg: "" };
  function paintSlug() {
    const m = $("[data-slugmsg]"), dom = $("[data-dom]"); if (dom) dom.textContent = "." + DOMAIN;
    if (!m) return;
    m.textContent = slugState.msg; m.className = "st-msg" + (slugState.ok === true ? " ok" : slugState.ok === false ? " bad" : "");
    const u = $(".st-url"); if (u) u.textContent = (st.slug || "my-store") + "." + DOMAIN;
  }
  function checkSlug() {
    clearTimeout(slugT);
    const s = st.slug;
    if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(s)) { slugState = { s, ok: false, msg: s ? "أحرف إنكليزية صغيرة وأرقام و - (من 3 لـ 30)." : "" }; paintSlug(); return; }
    slugState = { s, ok: null, msg: "عم نشيك…" }; paintSlug();
    slugT = setTimeout(async () => {
      try { const r = await (await fetch(`/api/slug?s=${encodeURIComponent(s)}&o=${encodeURIComponent(st.owner || "")}`)).json(); if (st.slug !== s) return; slugState = { s, ok: !!r.ok, msg: r.ok ? "العنوان متاح ✓" : r.reason === "taken" ? "محجوز، جرّب غيره." : "أحرف إنكليزية صغيرة وأرقام و - (من 3 لـ 30)." }; }
      catch (e) { slugState = { s, ok: null, msg: "" }; }
      paintSlug();
    }, 400);
  }
  const waOk = () => st.whatsapp.replace(/\D/g, "").length >= 9;

  function infoStep(box) {
    const k = K();
    if (!st.slug && st.name) st.slug = slugify(st.name);
    box.innerHTML = `<div class="st-split">
      <form class="st-side st-form" novalidate autocomplete="on">
        <div class="st-head"><h2>اسمه ورقم واتسابك</h2><p>على هالرقم بتوصلك كل الطلبات.</p></div>
        <label class="st-f"><span>اسم المتجر</span><input name="name" value="${esc(st.name)}" placeholder="${esc(({ cars: "معرض الأمير", jewelry: "مجوهرات الياسمين", clothes: "دولاب", perfume: "عطر الشام" })[st.kind] || "اسم محلك")}" required maxlength="40"></label>
        <label class="st-f"><span>رقم الواتساب</span><input name="whatsapp" value="${esc(st.whatsapp)}" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="09xx xxx xxx" required><small>بالرقم السوري (09…) أو مع رمز البلد (+971…).</small></label>
        <label class="st-f"><span>المدينة أو العنوان <small>(اختياري)</small></span><input name="city" value="${esc(st.city)}" placeholder="دمشق، المزة"></label>
        <label class="st-f"><span>رابط متجرك</span><span class="st-slug"><input name="slug" value="${esc(st.slug)}" dir="ltr" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="my-store"><b data-dom dir="ltr">.${esc(DOMAIN)}</b></span><small class="st-msg" data-slugmsg></small></label>
        <div class="st-logo"><span>الشعار <small>(اختياري)</small></span><label class="st-logo-in">${st.logo ? `<img src="${esc(st.logo)}" alt="">` : "+"}<input type="file" accept="image/*" hidden></label>${st.logo ? '<button type="button" class="st-link" data-nologo>شيل الشعار</button>' : ""}</div>
        <p class="st-err" role="alert"></p>
        <div class="st-nav"><button type="button" class="pbtn ghost" data-back>رجوع</button><button type="submit" class="pbtn accent" data-pub>انشر متجري</button></div>
        <p class="st-fine">بالنشر بيطلع متجرك فوراً على رابط مجاني لـ 3 أيام تجريبية، والذكاء الاصطناعي بيراجع المحتوى بالخلفية. بعدها منتواصل معك لنحدد التكلفة ونربط دومينك.</p>
      </form>
      ${previewHtml()}
    </div>`;
    const f = $("form", box);
    f.name.oninput = () => { st.name = f.name.value; if (!st.slugTouched) { st.slug = slugify(st.name); f.slug.value = st.slug; checkSlug(); } keep(); loadPreview(); };
    f.whatsapp.oninput = () => { st.whatsapp = f.whatsapp.value; keep(); };
    f.whatsapp.onchange = loadPreview;
    f.city.oninput = () => { st.city = f.city.value; keep(); };
    f.city.onchange = loadPreview;
    f.slug.oninput = () => { st.slugTouched = true; st.slug = f.slug.value.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30); if (f.slug.value !== st.slug) f.slug.value = st.slug; keep(); checkSlug(); };
    const li = $(".st-logo input", box);
    li.onchange = async () => { const file = li.files[0]; if (!file) return; st.logo = await shrink(file, 256); keep(); infoStep(box); };
    const nl = $("[data-nologo]", box); if (nl) nl.onclick = () => { st.logo = ""; keep(); infoStep(box); };
    $("[data-back]", box).onclick = () => { st.step = 1; keep(); paint(); };
    f.onsubmit = (e) => { e.preventDefault(); publish(f); };
    bindPreview(box);
    checkSlug();
  }
  function shrink(file, max) {
    return new Promise((res) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL("image/png")); };
      img.onerror = () => res("");
      img.src = url;
    });
  }

  async function publish(f) {
    const err = $(".st-err", f), b = $("[data-pub]", f);
    err.textContent = "";
    if (!st.name.trim()) { err.textContent = "اكتب اسم متجرك."; f.name.focus(); return; }
    if (!waOk()) { err.textContent = "اكتب رقم واتساب صحيح، عليه بتوصلك الطلبات."; f.whatsapp.focus(); return; }
    if (slugState.ok === false || !st.slug) { err.textContent = "اختار رابط تاني لمتجرك."; f.slug.focus(); return; }
    b.disabled = true; b.innerHTML = '<span class="st-spin"></span>عم ننشر…';
    try {
      const r = await fetch("/api/submit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: st.slug, contact: st.whatsapp.trim(), idea: `متجر ${K().label}: ${st.name.trim()}`, owner: st.owner, cfg: cfg(false) }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.reply || "ما زبط النشر، جرّب كمان مرة.");
      st.owner = d.owner; st.result = { url: d.url, admin: d.admin, liveUntil: d.liveUntil, at: Date.now() }; st.step = 3; keep(); paint();
    } catch (e) { err.textContent = e.message; b.disabled = false; b.textContent = "انشر متجري"; }
  }

  function doneStep(box) {
    const r = st.result || {}, k = K(), a = r.admin || {};
    const fresh = a.login && Date.now() - (r.at || 0) < 2 * 3600000 - 60000;
    box.innerHTML = `<div class="st-done">
      <div class="st-done-card">
        <span class="st-ok" aria-hidden="true">✓</span>
        <h2>متجرك صار عالإنترنت</h2>
        <a class="st-live" href="${esc(r.url)}" target="_blank" rel="noopener" dir="ltr">${esc((r.url || "").replace(/^https:\/\//, ""))}</a>
        <p>آخر خطوة: ضيف ${esc(k.items)}. كل ${esc(k.item)} بصورها${k.specs.length ? "، مواصفاتها (" + esc(k.specs.slice(0, 3).map((x) => x.k).join("، ")) + ")" : ""}${k.options.length ? "، وخياراتها (" + esc(k.options.map((x) => x.name).join("، ")) + ")" : ""}، وفيك ترفع فيديو.</p>
        <a class="pbtn accent big" href="${esc(fresh ? a.login : a.url)}" target="_blank" rel="noopener">ضيف ${esc(k.items)} هلق ←</a>
        <div class="st-pass"><span>كلمة سر لوحة متجرك <small>(احفظها، ما بتتغير)</small></span>
          <span class="st-pass-row"><code dir="ltr">${esc(a.password || "")}</code><button type="button" class="st-link" data-copy>انسخ</button></span>
          <small dir="ltr">${esc(a.url || "")}</small></div>
        <div class="st-done-acts"><a class="pbtn ghost" href="${esc(r.url)}" target="_blank" rel="noopener">افتح متجري</a><a class="pbtn ghost" href="https://wa.me/?text=${encodeURIComponent(`افتحت متجري الإلكتروني، شوفوه: ${r.url}`)}" target="_blank" rel="noopener">شاركه ع واتساب</a><button type="button" class="st-link" data-again>افتح متجر تاني</button></div>
      </div></div>`;
    $("[data-copy]", box).onclick = (e) => { navigator.clipboard && navigator.clipboard.writeText(a.password || "").then(() => { e.target.textContent = "انسخت ✓"; }); };
    $("[data-again]", box).onclick = () => { Object.assign(st, { step: 0, kind: "", t: "", palette: "", name: "", slug: "", slugTouched: false, logo: "", result: null, city: "" }); keep(); paint(); };
  }

  if (st.step >= 1 && (!st.kind || !TPL[st.t])) st.step = 0;
  if (st.step === 3 && !st.result) st.step = 0;
  // ?kind=cars من صفحة المنصة: بيفتح على الخطوة التانية مباشرة
  const qk = new URLSearchParams(location.search).get("kind");
  if (qk && SH.get(qk) && !st.result) { st.kind = qk; st.t = tplsFor(qk)[0].id; st.palette = palOf(st.t, qk); st.step = 1; }
  paint();
  if (st.step === 0) scrollTo(0, 0);
})();
