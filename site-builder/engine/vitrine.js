/* صمّم · قسم «الواجهة» (قالب vitrine)
   مسرح مظلم بضوء سبوت: المعروضات (منتجات قسم products) بتتبدّل وحدة ورا التانية كل 6 ثواني،
   كل وحدة بفيديوها أو صورتها أو رسمة خطوط حسب نوع المتجر (سيارة، خاتم، عطر…) بتنرسم قدامك.
   جنبها: الاسم، المواصفات، السعر، «التفاصيل» (صفحة المنتج) و«اسأل ع واتساب».
   كل حركة بتنتهي بموضع ثابت: الشرائح فوق بعض بنفس المكان، وبس الشفافية والتكبير الخفيف بيتغيروا. */
(function () {
  const SM = (window.SAMMEM = window.SAMMEM || {});
  const S = SM.sections, esc = SM.esc;
  if (!S) return;

  /* ---------- رسومات خطوط لكل نوع متجر (بتنرسم بالـ stroke) ---------- */
  const ART = {
    cars: '<path d="M22 168v-16c2-12 12-18 26-20l62-8 38-30c8-6 18-8 30-8h84c14 0 24 4 34 12l34 28 38 6c14 2 22 10 22 22v14"/><path d="M22 168h42M124 168h150M334 168h42"/><path d="M64 168a30 30 0 0 1 60 0M274 168a30 30 0 0 1 60 0"/><circle cx="94" cy="170" r="24"/><circle cx="94" cy="170" r="9"/><circle cx="304" cy="170" r="24"/><circle cx="304" cy="170" r="9"/><path d="M158 100l-12 22h78V98h-50c-6 0-12 0-16 2zM234 98v24h70l-22-20c-4-3-9-4-14-4z"/><path d="M228 124v40M352 140h18M30 146h14"/><path d="M6 200h388" opacity=".4"/>',
    jewelry: '<circle cx="200" cy="150" r="62"/><circle cx="200" cy="150" r="50"/><path d="M166 80l16-20h36l16 20-34 38z"/><path d="M166 80h68M182 60l18 20 18-20M200 80v38"/><path d="M288 60v18M279 69h18M104 96v12M98 102h12M300 190v10M295 195h10" opacity=".7"/>',
    perfume: '<rect x="176" y="28" width="48" height="30" rx="6"/><path d="M186 58v16M214 58v16"/><rect x="132" y="74" width="136" height="140" rx="26"/><rect x="160" y="120" width="80" height="50" rx="6"/><path d="M176 145h48" opacity=".6"/><path d="M290 60c10-8 20-8 30 0M296 78c8-6 16-6 24 0" opacity=".5"/>',
    electronics: '<rect x="146" y="24" width="108" height="200" rx="20"/><path d="M186 36h28"/><circle cx="200" cy="206" r="6"/><rect x="158" y="50" width="84" height="140" rx="6" opacity=".5"/><path d="M270 80c12 10 12 30 0 40M286 68c20 18 20 46 0 64" opacity=".5"/>',
    clothes: '<path d="M150 40l-60 30 18 44 30-12v110h124V102l30 12 18-44-60-30c-6 16-24 28-50 28s-44-12-50-28z"/><path d="M176 150h48M176 170h30" opacity=".5"/>',
    shoes: '<path d="M40 170v-58h70l22 30 80 14c60 10 150 16 150 42v10H40z"/><path d="M40 184h322M132 142l-10 22M160 148l-8 20M188 152l-6 18" /><path d="M20 206h360" opacity=".4"/>',
    furniture: '<path d="M76 130v-34a18 18 0 0 1 18-18h212a18 18 0 0 1 18 18v34"/><path d="M50 150a22 22 0 0 1 44 0v18h212v-18a22 22 0 0 1 44 0v44H50z"/><path d="M76 194v20M324 194v20M200 96v72" opacity=".6"/>',
    food: '<path d="M90 120h220a110 110 0 0 1-220 0z"/><path d="M150 90c0-20 20-20 20-40M200 90c0-20 20-20 20-40M250 90c0-20 20-20 20-40" opacity=".6"/><path d="M70 120h260"/>',
    handmade: '<rect x="100" y="100" width="200" height="120" rx="6"/><path d="M100 138h200M200 100v120"/><path d="M200 100c-24-46-76-46-70-10 4 20 40 10 70 10zm0 0c24-46 76-46 70-10-4 20-40 10-70 10z"/>',
    general: '<path d="M110 90h180l18 130H92z"/><path d="M160 90V74a40 40 0 0 1 80 0v16"/><path d="M150 130h100" opacity=".5"/>',
  };
  const artFor = (kind) => `<svg class="vt-art" viewBox="0 0 400 240" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(ART[kind] || ART.general).replace(/<(path|circle|rect)/g, '<$1 pathLength="1"')}</svg>`;

  const isUp = (v) => typeof v === "string" && /^(https?:\/\/|data:image\/|\/m\/)/.test(v);
  const productsOf = (site) => { const s = site.sections.find((x) => x.type === "products"); return s ? s.data : { items: [] }; };
  const SH = () => window.SAMMEM_SHOP;

  function slideMedia(it, kind, i) {
    const v = SH() && it.video ? SH().video(it.video) : null, img = [it.img, ...(Array.isArray(it.imgs) ? it.imgs : [])].find(isUp);
    if (v && v.type === "file") return `<video class="vt-m" src="${esc(v.src)}" muted playsinline loop preload="${i ? "none" : "metadata"}"${img ? ` poster="${esc(img)}"` : ""}></video>`;
    if (img) return `<img class="vt-m kb" src="${esc(img)}" alt="${esc(it.name)}" loading="${i ? "lazy" : "eager"}" decoding="async">`;
    if (v && v.type === "yt") return `<img class="vt-m kb" src="${esc(v.thumb)}" alt="${esc(it.name)}" loading="lazy">`;
    return `<span class="vt-ph">${artFor(kind)}</span>`;
  }

  S.vitrine = (d, site) => {
    const prods = productsOf(site), kind = prods.kind || "general", K = (SH() && SH().get(kind)) || {};
    const items = (prods.items || []).filter((it) => it && it.name).slice(0, 6);
    const slides = items.length ? items : [{ name: d.emptyTitle || (K.items || "المعروضات") + " عم تنضاف", desc: "", _empty: true }];
    const logo = site.brand.logo ? `<img src="${esc(site.brand.logo)}" alt="">` : `<span class="vt-mark">${esc(site.brand.mark)}</span>`;
    const wa = SM.waLink(site, `مرحبا ${site.brand.name}، `);
    const links = (d.links || []).filter((l) => l.id === "products" || site.sections.some((s) => (s.data && s.data.id) === l.id));
    const tick = (d.ticker || []).map((t) => `<span>${esc(t)}</span>`).join("");
    return `
  <section class="s-vt" id="${esc(d.id || "vitrine")}" data-vt data-kind="${esc(kind)}">
    <header class="vt-top">
      <a class="vt-logo" href="#">${logo}<b>${esc(site.brand.name)}</b></a>
      <nav aria-label="روابط الموقع">${links.map((l) => `<a href="#${esc(l.id)}">${esc(l.label)}</a>`).join("")}</nav>
      ${site.brand.whatsapp ? `<a class="vt-wa" href="${esc(wa)}" target="_blank" rel="noopener">${SM.icon("wa")}<span>واتساب</span></a>` : ""}
    </header>
    <div class="vt-main">
      <div class="vt-copy">
        ${d.eyebrow ? `<span class="vt-eyebrow" data-hero-in>${esc(d.eyebrow)}</span>` : ""}
        <h1 class="vt-title" data-split="hero">${esc(d.title || site.brand.tagline)}</h1>
        ${d.lead ? `<p class="vt-lead" data-hero-in>${esc(d.lead)}</p>` : ""}
        <div class="vt-acts" data-hero-in><a class="btn" href="#${esc(d.buttonTarget || "products")}" data-magnetic>${esc(d.button || "شوف كل المعروض")}</a></div>
      </div>
      <div class="vt-show" aria-roledescription="عرض متتالي" aria-label="المعروضات">
        <div class="vt-frame">
          <span class="vt-spot" aria-hidden="true"></span>
          ${slides.map((it, i) => `<figure class="vt-slide${i ? "" : " on"}" data-i="${i}" aria-hidden="${i ? "true" : "false"}">${slideMedia(it, kind, i)}</figure>`).join("")}
          ${slides.length > 1 ? `<button type="button" class="vt-nav prev" data-step="-1" aria-label="السابق">‹</button><button type="button" class="vt-nav next" data-step="1" aria-label="التالي">›</button>` : ""}
          <span class="vt-floor" aria-hidden="true"></span>
        </div>
        <div class="vt-cap" aria-live="polite">
          <div class="vt-idx"><b>01</b><span>/ ${String(slides.length).padStart(2, "0")}</span></div>
          <div class="vt-info"></div>
        </div>
        ${slides.length > 1 ? `<div class="vt-dots" role="tablist">${slides.map((it, i) => `<button type="button" role="tab" data-go="${i}" aria-label="${esc(it.name)}" aria-selected="${!i}"><i></i></button>`).join("")}</div>` : ""}
      </div>
    </div>
    ${tick ? `<div class="vt-ticker" aria-hidden="true"><div class="vt-tt">${tick}${tick}${tick}${tick}</div></div>` : ""}
  </section>`;
  };

  /* ---------- الحركة والتفاعل ---------- */
  function init(root, site) {
    const sec = root.querySelector("[data-vt]"); if (!sec) return;
    document.documentElement.classList.add("vt-site");
    const prods = productsOf(site), kind = prods.kind || "general", K = (SH() && SH().get(kind)) || {};
    const items = (prods.items || []).filter((it) => it && it.name).slice(0, 6);
    const slides = [...sec.querySelectorAll(".vt-slide")], dots = [...sec.querySelectorAll("[data-go]")];
    const info = sec.querySelector(".vt-info"), idx = sec.querySelector(".vt-idx b");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = { site, label: prods.addLabel || K.add || "اطلب ع واتساب", verb: K.verb, kind, noQty: K.noQty, noPrice: K.noPrice, imgUrl: (s) => (isUp(s) ? s : "") };
    let cur = 0, timer = 0, paused = false, visible = true;
    const DUR = 6500;

    const capHtml = (it) => {
      if (!it) return `<h2 class="vt-name">${esc(slides.length ? (K.items || "المعروضات") + " عم تنضاف" : "")}</h2><p class="vt-sub">رجاع بعد شوي، أو اسألنا ع واتساب شو في هلق.</p>`;
      const sum = SM.opts ? SM.opts.summary(it) : { price: it.price };
      const specs = SH() ? SH().specsOf(it).slice(0, 4) : [];
      const msg = `مرحبا ${site.brand.name}، بدي ${K.verb || "اطلب"}:\n• ${it.name}` + specs.slice(0, 2).map((x) => `\n${x.k}: ${SH().fmt(x, kind)}`).join("");
      return `<h2 class="vt-name">${esc(it.name)}</h2>
        ${specs.length ? `<ul class="vt-specs">${specs.map((x) => `<li><small>${esc(x.k)}</small><b>${esc(SH().fmt(x, kind))}</b></li>`).join("")}</ul>` : it.desc ? `<p class="vt-sub">${esc(it.desc)}</p>` : ""}
        <div class="vt-buy"><span class="vt-price">${sum.price ? (sum.from ? "<small>من </small>" : "") + esc(sum.price) : K.noPrice ? `<small>${esc(K.noPrice)}</small>` : ""}</span>
          <span class="vt-btns"><button type="button" class="btn ghost" data-more>التفاصيل</button>${sum.soldOut ? "" : `<a class="btn" href="${esc(SM.waLink(site, msg))}" target="_blank" rel="noopener">${SM.icon("wa")}${esc(ctx.label)}</a>`}</span></div>`;
    };
    function show(n, first) {
      cur = (n + slides.length) % slides.length;
      slides.forEach((s, i) => {
        const on = i === cur; s.classList.toggle("on", on); s.setAttribute("aria-hidden", on ? "false" : "true");
        const v = s.querySelector("video"); if (v) { if (on) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause(); }
        const art = s.querySelector(".vt-art"); if (art && on) { art.classList.remove("draw"); void art.getBoundingClientRect(); art.classList.add("draw"); }
      });
      dots.forEach((d, i) => { d.setAttribute("aria-selected", i === cur); d.classList.remove("run"); if (i === cur && !paused && !reduce) { void d.offsetWidth; d.classList.add("run"); } });
      idx.textContent = String(cur + 1).padStart(2, "0");
      info.classList.remove("in"); if (!first) void info.offsetWidth;
      info.innerHTML = capHtml(items[cur]); info.classList.add("in");
      const more = info.querySelector("[data-more]"); if (more) more.onclick = () => SM.opts && SM.opts.open(items[cur], ctx);
      arm();
    }
    function arm() { clearTimeout(timer); if (slides.length > 1 && !paused && visible && !reduce) timer = setTimeout(() => show(cur + 1), DUR); }
    sec.addEventListener("click", (e) => {
      const st = e.target.closest("[data-step]"); if (st) return show(cur + +st.dataset.step);
      const g = e.target.closest("[data-go]"); if (g) return show(+g.dataset.go);
      if (e.target.closest(".vt-slide") && items[cur] && SM.opts) SM.opts.open(items[cur], ctx);
    });
    const show$ = sec.querySelector(".vt-show");
    show$.addEventListener("mouseenter", () => { paused = true; clearTimeout(timer); dots.forEach((d) => d.classList.remove("run")); });
    show$.addEventListener("mouseleave", () => { paused = false; show(cur); });
    // سحب بالإصبع
    let sx = null;
    const frame = sec.querySelector(".vt-frame");
    frame.addEventListener("pointerdown", (e) => { sx = e.clientX; }, { passive: true });
    frame.addEventListener("pointerup", (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { show(cur + (dx < 0 ? 1 : -1)); } });
    // ضو السبوت بيلحق الماوس شوي
    if (!reduce && matchMedia("(pointer: fine)").matches) frame.addEventListener("pointermove", (e) => { const r = frame.getBoundingClientRect(); frame.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%"); frame.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%"); });
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arm(); else clearTimeout(timer); slides.forEach((s, i) => { const v = s.querySelector("video"); if (v) visible && i === cur ? v.play().catch(() => {}) : v.pause(); }); }).observe(sec);
    addEventListener("keydown", (e) => { if (!visible || document.querySelector(".so-sheet")) return; if (e.key === "ArrowLeft") show(cur + 1); if (e.key === "ArrowRight") show(cur - 1); });
    show(0, true);

    // بطاقات المنتجات بلا صور: رسمة خطوط حسب نوع المتجر بدل التدرّج
    root.querySelectorAll(".s-products .pimg > .ph:not(.has-up)").forEach((ph) => { ph.classList.add("vt-card-ph"); ph.innerHTML = artFor(kind); });
  }

  const baseRender = SM.render;
  if (baseRender) SM.render = function (cfg, mount) {
    const site = baseRender.call(this, cfg, mount), root = mount || document.getElementById("site");
    if (root.querySelector("[data-vt]")) init(root, site); else document.documentElement.classList.remove("vt-site");
    return site;
  };
  SM.vitrine = { artFor, ART };
})();
