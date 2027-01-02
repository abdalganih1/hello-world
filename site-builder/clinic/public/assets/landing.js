/* مواعيد · صفحة التعريف: QR بالبطل، معاينة أيقونة العيادة، وإنشاء عيادة جديدة */
(() => {
  const $ = (s) => document.querySelector(s);
  const COLORS = ["#0e7c86", "#1f6feb", "#6d4aff", "#c2185b", "#e0562b", "#2e7d32", "#8d6e63", "#263238"];
  let color = COLORS[0], slugTouched = false;

  function drawQR(canvas, text, dark = "#0d1b1f") {
    const q = qrcode(0, "M"); q.addData(text); q.make();
    const n = q.getModuleCount(), m = 2, size = canvas.width, cell = size / (n + m * 2), g = canvas.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, size, size); g.fillStyle = dark;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(Math.floor((c + m) * cell), Math.floor((r + m) * cell), Math.ceil(cell), Math.ceil(cell));
  }
  drawQR($("#heroqr"), location.origin + "/demo/");

  // أيقونة افتراضية: أول حرف من اسم العيادة على لون التطبيق
  function iconFor(name, col, n) {
    const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, n, n); gr.addColorStop(0, col); gr.addColorStop(1, shade(col, -0.35)); g.fillStyle = gr; g.fillRect(0, 0, n, n);
    g.fillStyle = "rgba(255,255,255,.13)"; g.beginPath(); g.arc(n * .15, n * .05, n * .55, 0, 7); g.fill();
    const word = String(name || "").replace(/^(عيادة|مركز|مجمع|عيادات)\s+/, "").replace(/^(د\.|الدكتور|دكتور|الدكتورة|دكتورة)\s*/, "").trim();
    const ch = word[0] || "✚";
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 ${n * .5}px Alexandria, "IBM Plex Sans Arabic", sans-serif`; g.direction = "rtl";
    g.fillText(ch, n / 2, n * .54);
    g.font = `700 ${n * .16}px sans-serif`; g.fillText("✚", n * .78, n * .22);
    return c.toDataURL("image/png");
  }
  function shade(hex, p) { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v + (p < 0 ? v : 255 - v) * p))); return "#" + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join(""); }

  const MAP = { ا: "a", أ: "a", إ: "e", آ: "a", ب: "b", ت: "t", ث: "th", ج: "j", ح: "h", خ: "kh", د: "d", ذ: "th", ر: "r", ز: "z", س: "s", ش: "sh", ص: "s", ض: "d", ط: "t", ظ: "z", ع: "a", غ: "gh", ف: "f", ق: "q", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", ة: "a", و: "o", ي: "i", ى: "a", ئ: "e", ؤ: "o", ء: "" };
  const translit = (s) => String(s).replace(/^(عيادة|مركز)\s+/, "").replace(/(^|\s)(د\.|الدكتور|دكتور)\s*/g, "$1dr ").split("").map((c) => MAP[c] ?? c).join("").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24);

  const f = $("#mk");
  const pal = $("#colors");
  pal.innerHTML = COLORS.map((c) => `<button type="button" data-c="${c}" style="background:${c}" class="${c === color ? "on" : ""}" aria-label="${c}"></button>`).join("");
  pal.onclick = (e) => { const b = e.target.closest("[data-c]"); if (!b) return; color = b.dataset.c; [...pal.children].forEach((x) => x.classList.toggle("on", x === b)); preview(); };
  function preview() {
    $("#pvIcon").style.backgroundImage = `url(${iconFor(f.name.value || f.doctor_name.value, color, 128)})`;
    $("#pvName").textContent = f.name.value || "اسم العيادة";
    $("#pvLink").textContent = "clinic.md2.dev/" + (f.slug.value || "...");
  }
  let to;
  const check = () => { clearTimeout(to); const s = f.slug.value; if (!s) { $("#slugMsg").textContent = ""; return; } to = setTimeout(async () => { try { const r = await (await fetch(`/api/slug-check?s=${encodeURIComponent(s)}`)).json(); $("#slugMsg").textContent = r.ok ? "✓ الرابط متاح" : "✗ الرابط محجوز أو قصير، جرّب غيره"; $("#slugMsg").style.color = r.ok ? "#138a52" : "#c0392b"; } catch {} }, 350); };
  f.name.oninput = f.doctor_name.oninput = () => { if (!slugTouched) f.slug.value = translit(f.doctor_name.value || f.name.value); preview(); check(); };
  f.slug.oninput = () => { slugTouched = true; f.slug.value = f.slug.value.toLowerCase().replace(/[^a-z0-9-]/g, ""); preview(); check(); };
  preview();

  f.onsubmit = async (e) => {
    e.preventDefault(); const err = $("#mkErr"); err.textContent = "";
    const btn = f.querySelector("button:last-of-type"); if (btn.disabled) return;
    const pin = f.pin.value.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
    if (!f.name.value.trim() || !f.doctor_name.value.trim() || !f.phone.value.trim()) { err.textContent = "عبّي اسم العيادة واسم الطبيب ورقم الموبايل."; return; }
    if (!/^\d{4}$/.test(pin)) { err.textContent = "الرمز لازم يكون 4 أرقام."; return; }
    btn.disabled = true; const old = btn.textContent; btn.textContent = "لحظة...";
    try {
      const nm = f.name.value || f.doctor_name.value;
      const r = await fetch("/api/clinics", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: f.name.value, doctor_name: f.doctor_name.value, specialty: f.specialty.value, phone: f.phone.value, pin, slug: f.slug.value, color, icon512: iconFor(nm, color, 512), icon192: iconFor(nm, color, 192) }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "صار خطأ");
      const link = location.origin + d.url;
      f.hidden = true; const done = $("#done"); done.hidden = false;
      done.innerHTML = `<div style="font-size:44px">🎉</div><h3>انفتحت عيادتك!</h3><p class="mut">هاد رابط تطبيق العيادة. علّق الـ QR بغرفة الانتظار أو ابعت الرابط لمرضاك.</p>
        <canvas width="400" height="400" id="dq"></canvas><p class="ltr" style="font-weight:700">${link.replace(/^https?:\/\//, "")}</p>
        <p class="mut sm">فترة تجريبية ${d.trial_days} يوم. ادخل برقمك ورمزك من نفس الرابط.</p>
        <a class="btn big block" style="margin-top:16px" href="${d.url}">افتح لوحة العيادة</a>`;
      drawQR($("#dq"), link);
      done.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (x) { err.textContent = x.message; btn.disabled = false; btn.textContent = old; }
  };
  const miss = new URLSearchParams(location.search).get("missing");
  if (miss) { const b = document.createElement("div"); b.style.cssText = "background:#fff3dc;color:#6b4300;padding:10px 16px;text-align:center;font-size:14.5px"; b.textContent = `ما في عيادة على الرابط «${miss}». تأكد من الرابط، أو افتح عيادتك من تحت.`; document.body.prepend(b); }
})();
