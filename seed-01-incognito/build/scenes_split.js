// مين زرعها براسك؟ #1 · التصفح الخفي — layout «الكذبة ضد الحقيقة»: the screen is split; the lie on top (soft red),
// the truth below (teal). The seedling stands on the line between them and cuts across it whenever the story switches side.
// Each panel carries its own headline (no big top headline as in خوارزموسفير).
// Lines: 0 hook · 1 the myth · 2 the proof · 3 device only · 4 who still sees you · 5 who planted it · 6 2020 · 7 2024 · 8 rating · 9 next + follow
"use strict";
window.EPISODE = 1;
window.BADGE_AT = () => L0(1);
const SEED = (pose, x, y, h, a = 1, o = {}) => K(pose, x, y, h, { a, bob: 1.2, ...o });
const LIE = { x: 40, y: 160, w: 1000, h: 750, col: C.red, fill: "#fdf0f2", tag: "✗ الكذبة" }, TRU = { x: 40, y: 950, w: 1000, h: 690, col: C.teal, fill: "#e9f7f6", tag: "✓ الحقيقة" };
const DIV = 930;
// which side each line belongs to ("both" = a full-width moment over the divider)
const SIDE = ["lie", "lie", "truth", "truth", "truth", "lie", "truth", "truth", "both", "end"];
const sideAt = (t) => { let k = 0; TL.lines.forEach((l, i) => { if (t >= l.t0 - 0.25) k = i; }); return SIDE[k]; };
const focus = (t, side) => { let v = 0; TL.lines.forEach((l, i) => { const nx = TL.lines[i + 1], a0 = i === 0 ? -1 : l.t0 - 0.3, a1 = nx ? nx.t0 - 0.3 : TL.total; if (SIDE[i] === side || SIDE[i] === "both") v = Math.max(v, P(t, a0, 0.3) * (1 - P(t, a1, 0.3))); }); return v; };
const endA = (t) => 1 - eio(P(t, L0(9) - 0.2, 0.5));
// ---------- the two panels
function panel(R, t, on, a) {
  if (a <= 0) return; const k = 0.4 + 0.6 * on;
  fillRR(R.x, R.y, R.w, R.h, 44, R.fill, a, 18 * on); strokeRR(R.x, R.y, R.w, R.h, 44, hexA(R.col, 0.25 + 0.55 * on), 3 + 3 * on, a);
  const tw = measure(R.tag, 40) + 60; withT(R.x + R.w - 40 - tw / 2, R.y, 1, 1, 0, () => { fillRR(-tw / 2, -32, tw, 64, 32, R.col, a * k, 12 * on); T(R.tag, 0, 3, { size: 40, color: "#fff", a: a * k }); });
}
// panel headlines: each line's caption sits in its own panel and stays there (dimmed) until that panel speaks again
function captions(t) {
  ["lie", "truth"].forEach((side) => { const R = side === "lie" ? LIE : TRU; let cur = null, nxt = null;
    TL.lines.forEach((l, i) => { if (SIDE[i] !== side || !l.cap) return; if (l.instant || t >= l.t0 - 0.15) cur = { l, i }; else if (!nxt) nxt = { l, i }; });
    if (!cur) return; const c = cur.l.cap, t0 = cur.l.instant ? -1 : cur.l.t0 - 0.12, on = focus(t, side), a = endA(t) * (0.45 + 0.55 * on) * (1 - win(t, L0(8) - 0.3, L0(9) - 0.2, 0.3));
    const tp = c.pAt && !cur.l.instant ? Math.max(t0 + 0.25, AT(cur.i, c.pAt) - 0.05) : t0 + 0.3;
    headlineLine(c.k, R.y + 90, 42, t0, a, { color: C.ink, instant: cur.l.instant, marker: false });
    headlineLine(c.p, R.y + 168, 72, cur.l.instant ? -1 : (c.k ? tp : t0), a, { em: c.em, instant: cur.l.instant, marker: true, emColor: R.col }); });
}
// the divider + the seedling's cut whenever the story switches side
function divider(t, a) {
  if (a <= 0) return; seg(80, DIV, 1000, DIV, hexA(C.navy, 0.15), 4, a);
  [2, 5, 6, 8].forEach((li) => { const t0 = L0(li) - 0.35, u = P(t, t0, 0.45); if (u <= 0 || u >= 1.6) return; const x = lerp(1040, 40, eio(Math.min(1, u)));
    seg(x, DIV, 1040, DIV, hexA(C.teal, 0.9 * (1 - P(t, t0 + 0.45, 0.4))), 10, a); halo(x, DIV, 90, "rgba(31,181,181,0.55)", a * (u < 1 ? 1 : 0)); if (u < 1) T("✂️", x - 10, DIV - 4, { size: 56, a }); });
}
const PC = (R) => [R.x + R.w / 2, R === LIE ? 645 : 1400]; // content centres, below each panel's headline

// ---------- the panel contents (drawn around 0,0 inside a panel)
function gIncognito(t, a, ghost) { browser(0, -10, 600, 340, a, { title: "incognito" }); spy(0, 10, 0.9, a); if (ghost > 0) withT(250, -150 + Math.sin(t * 3) * 8, ghost, ghost, 0, () => T("👻", 0, 0, { size: 110, a })); }
function gProof(t, a) {
  browser(0, 0, 760, 480, a, { title: "incognito · ip-check.example" }); spy(310, -185, 0.3, a);
  [["🌐", "IP:  185.•••.•••.12", L0(2) + 0.4], ["📍", "مدينتك", AT(2, "مدينتي") - 0.1], ["📡", "مزود الإنترنت", AT(2, "ومزود") - 0.1]].forEach(([ic, s, t0], i) => {
    const p = pop(t, t0, 0.4), y = -90 + i * 118; withT(0, y, p, p, 0, () => { fillRR(-320, -46, 640, 92, 22, "#33415c", a * clamp(p * 2)); T(ic, 255, 2, { size: 46, a: a * clamp(p * 2) });
      T(s, 205, 3, { size: i ? 40 : 36, color: "#e9f1f8", fam: i ? "Cairo" : "mono", align: "right", a: a * clamp(p * 2) }); if (i) { circle(-260, 0, 28, C.red, a * clamp(p * 2)); T("✓", -260, 2, { size: 32, color: "#fff", a: a * clamp(p * 2) }); } }); });
}
function gDevice(t, a) { // you (right) -> the device -> the next person (left)
  withT(0, 0, 0.9, 0.9, 0, () => { fillRR(-110, -200, 220, 400, 40, C.navy, a, 24); fillRR(-94, -176, 188, 352, 26, "#eef4f8", a); T("🕘", 0, -90, { size: 60, a }); T("∅", 0, 20, { size: 90, fam: "mono", color: C.mut, a }); });
  T("👤", 300, 0, { size: 110, a }); T("أنت", 300, 100, { size: 34, color: C.navy, a }); arrow(210, 0, 140, 0, C.teal, 6, a, 18);
  const tb = AT(3, "بعدك") - 0.15, p = pop(t, tb, 0.45); withT(-300, 0, p, p, 0, () => { T("👤", 0, 0, { size: 110, a: a * clamp(p * 2) }); T("من بعدك", 0, 100, { size: 34, color: C.navy, a: a * clamp(p * 2) }); });
  if (t > tb) { arrow(-140, 0, -210, 0, C.teal, 6, a * P(t, tb, 0.3), 18); const k = pop(t, tb + 0.3, 0.4); withT(-300, -120, k, k, 0, () => { circle(0, 0, 34, C.teal, a * clamp(k * 2)); T("✓", 0, 3, { size: 38, color: "#fff", a: a * clamp(k * 2) }); }); }
}
function gEyes(t, a) {
  withT(0, 120, 0.8, 0.8, 0, () => { fillRR(-230, -150, 460, 290, 24, C.navy, a, 26); fillRR(-210, -130, 420, 250, 14, "#26324a", a); fillRR(-280, 140, 560, 30, 15, C.card2, a); spy(0, 10, 0.75, a); });
  [["🌐", "المواقع", "المواقع", 330], ["📡", "المزود", "ومزود", 0], ["🏫", "العمل · الجامعة", "وعملك", -330]].forEach(([ic, lab, w, x]) => { const tw = AT(4, w) - 0.15, p = pop(t, tw, 0.45), y = -170;
    if (t < tw - 0.05) { fillRR(x - 110, y - 90, 220, 180, 34, hexA(C.navy, 0.05), a); T("؟", x, y, { size: 70, color: hexA(C.navy, 0.25), a }); return; }
    const dx = -x, dy = 120 - y, d = Math.hypot(dx, dy); withT(x, y, 0.82 * p, 0.82 * p, 0, () => watcher(0, 0, ic, "", a * clamp(p * 2), [dx / d, dy / d])); T(lab, x, y + 118, { size: 30, color: C.navy, a: a * clamp(p * 2) }); });
}
function gWho(t, a) {
  const p = pop(t, AT(5, "الاسم") - 0.1, 0.5), q = pop(t, AT(5, "قبعة") - 0.1, 0.5), g = pop(t, AT(5, "أشباح") - 0.2, 0.5);
  withT(0, -150, p, p, 0, () => { fillRR(-240, -54, 480, 108, 54, C.navy, a * clamp(p * 2), 20); T("Incognito", 0, 4, { size: 58, color: "#fff", fam: "mono", a: a * clamp(p * 2) }); });
  withT(-80, 90, q, q, 0, () => { circle(0, 0, 140, "#ffffff", a * clamp(q * 2), 24); spy(0, 0, 1.05, a * clamp(q * 2), C.navy); });
  if (g > 0) { arrow(80, 90, 170, 90, C.red, 6, a * clamp(g * 2), 18); withT(250, 90 + Math.sin(t * 3) * 10, g, g, 0, () => T("👻", 0, 0, { size: 110, a: a * clamp(g * 2) })); }
}
function gCourt(t, a) {
  const m = eio(P(t, L0(7) - 0.2, 0.8)); seg(-340, -150, 340, -150, C.line, 10, a); seg(-340, -150, lerp(-340, 340, 0.1 + 0.9 * m), -150, C.teal, 10, a);
  [["2020", "⚖️", "دعوى جماعية", 340, L0(6)], ["2024", "🤝", "تسوية", -340, L0(7)]].forEach(([y, ic, lab, x, t0]) => { const p = pop(t, t0 + 0.1, 0.45); withT(x, -150, p, p, 0, () => { circle(0, 0, 62, "#ffffff", a * clamp(p * 2), 18); ring(0, 0, 62, C.teal, 5, a * clamp(p * 2)); T(ic, 0, 4, { size: 62, a: a * clamp(p * 2) }); });
    T(y, x, -240, { size: 42, fam: "mono", color: C.navy, a: a * clamp(p * 2) }); });
  if (t > L0(7)) { const r = P(t, L0(7) + 0.2, 0.3), u = eio(P(t, L0(7) + 0.4, Math.max(1.2, L1(7) - L0(7) - 0.6)));
    withT(0, 110, 0.7, 0.7, 0, () => records(0, 0, t, L0(7) - 0.4, a * r, 30, -260)); withT(0, 250, 1, 1, 0, () => { fillRR(-240, -42, 480, 84, 42, "#ffffff", a * r, 10); T("🗑️ " + Math.round(lerp(0, 1e9, u)).toLocaleString("en-US") + "+", 0, 4, { size: 44, fam: "mono", color: C.teal, a: a * r }); }); }
}
// ---------------------------------------------------------------- the stage: panels, contents, the seedling on the line
SCENES.stage = (t) => {
  const ea = endA(t) * (1 - 0.7 * win(t, L0(8) - 0.3, L0(9) - 0.2, 0.3)); if (ea <= 0) return; const fl = focus(t, "lie"), ft = focus(t, "truth"), sd = sideAt(t);
  // the panels open on frame 0: the lie first, the truth below, still empty
  panel(LIE, t, fl, ea); panel(TRU, t, ft, ea);
  divider(t, ea);
  // lie side
  const [lx, ly] = PC(LIE); const la = (k) => ea * (0.35 + 0.65 * fl) * k;
  const li = t < L0(5) - 0.3 ? "inc" : "who";
  if (li === "inc") withT(lx, ly, 1, 1, 0, () => gIncognito(t, la(1), pop(t, t < L0(1) ? 0.6 : AT(1, "يعرف") - 0.1, 0.45)));
  else withT(lx, ly - 12, 1, 1, 0, () => gWho(t, la(1)));
  // truth side
  const [tx, ty] = PC(TRU); const ta2 = ea * (0.35 + 0.65 * ft);
  if (t < L0(2) - 0.3) T("؟", tx, ty, { size: 220, color: hexA(C.teal, 0.25), a: ea });
  else { const k = (i0, i1) => win(t, L0(i0) - 0.3, i1 != null ? L0(i1) - 0.2 : 1e9, 0.25);
    const kp = k(2, 3), kd = k(3, 4), ke = k(4, 6), kc = t >= L0(6) - 0.3 ? P(t, L0(6) - 0.3, 0.25) : 0;
    if (kp > 0) withT(tx, ty, 0.85, 0.85, 0, () => gProof(t, ta2 * kp)); if (kd > 0) withT(tx, ty, 1, 1, 0, () => gDevice(t, ta2 * kd));
    if (ke > 0) withT(tx, ty - 6, 0.85, 0.85, 0, () => gEyes(t, ta2 * ke)); if (kc > 0) withT(tx, ty - 12, 0.8, 0.8, 0, () => gCourt(t, ta2 * kc)); }
  // the seedling: on the line, at the side that is not speaking
  const pose = t < L0(1) - 0.2 ? "confused" : t < L0(2) - 0.2 ? "board" : t < L0(5) - 0.2 ? "inspect" : t < L0(6) - 0.2 ? "shrug" : "clipboard";
  const x = 150, cut = [2, 5, 6, 8].some((li2) => win(t, L0(li2) - 0.35, L0(li2) + 0.2, 0.15) > 0), hop = cut ? Math.sin(P(t, L0([2, 5, 6, 8].find((li2) => win(t, L0(li2) - 0.35, L0(li2) + 0.2, 0.15) > 0)) - 0.35, 0.55) * Math.PI) * 80 : 0;
  SEED(pose, x, DIV + 40 - hop, 310, ea);
};
// ---------------------------------------------------------------- the rating: a full-width card over the divider, both panels dimmed
SCENES.rate = (t) => {
  const s0 = L0(8) - 0.3, s1 = L0(9) - 0.2; if (t < s0 || t > s1 + 0.3) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  fillRR(70, 650, 940, 560, 48, "#ffffff", a * 0.97, 40); strokeRR(70, 650, 940, 560, 48, hexA(C.gold, 0.6), 4, a); T("تصنيف الكذبة", 540, 730, { size: 52, color: C.navy, a });
  const X0 = 140, W0 = 800, Y0 = 830; [["كاذبة ✗", C.red], ["تسويقية 📢", C.gold], ["صحيحة ✓", C.teal]].forEach(([s, col], i) => { fillRR(X0 + i * (W0 / 3) + 6, Y0, W0 / 3 - 12, 60, 30, hexA(col, 0.85), a); T(s, X0 + (i + 0.5) * (W0 / 3), Y0 + 100, { size: 34, color: C.navy, a }); });
  const u = eio(P(t, L0(8) + 0.2, 1.1)), wob = Math.sin(t * 14) * 30 * (1 - u), nx = lerp(X0 + W0 - 40, X0 + W0 / 2, u) + wob; poly([[nx - 22, Y0 - 46], [nx + 22, Y0 - 46], [nx, Y0 - 6]], null, 0, a, true, C.navy); circle(nx, Y0 - 58, 14, C.navy, a);
  const st = AT(8, "تسويقية") + 0.1, k = P(t, st, 0.28), sk = imp(t, st + 0.28, 0.4) * Math.sin(t * 60) * 10;
  if (k > 0) withT(540 + sk, 1090, lerp(2.2, 1, eio(k)), lerp(2.2, 1, eio(k)), -0.12, () => { strokeRR(-260, -70, 520, 140, 24, C.gold, 11, a * clamp(k * 2)); strokeRR(-246, -56, 492, 112, 16, C.gold, 4, a * clamp(k * 2)); T("كذبة تسويقية", 0, 6, { size: 66, color: C.gold, a: a * clamp(k * 2) }); });
};
// ---------------------------------------------------------------- the end: the panels fold away, the seedling pulls the lie out by its roots, then the follow card
SCENES.outro = (t) => {
  const s0 = L0(9); if (t < s0 - 0.3) return; const e = eo(P(t, s0 - 0.2, 0.5)), tf = AT(9, "تابع") - 0.45, XO = 1 - eio(P(t, tf, 0.35));
  if (XO > 0) { const pull = Math.sin(t * 22) * 6 * (t < tf ? 1 : 0); SEED("uproot", 540 + pull, 1700 + (1 - e) * 600, 760, XO); headlineLine("شو الكذبة الجاية؟", 420, 46, s0 - 0.1, XO, { color: C.ink, marker: false }); headlineLine("اكتبها بالتعليقات 👇", 520, 80, AT(9, "اكتبها") - 0.05, XO, { em: "بالتعليقات", marker: true }); }
  if (t > tf) SEED("shrug", 540, 1780 + (1 - eo(P(t, tf, 0.5))) * 500, 640, 1);
  followOutro(t, 9);
};
SCENES.order = ["stage", "rate", "outro"];
window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); ev(0.6, "pop"); ev(AT(1, "يعرف") - 0.1, "pop", 1);
  [2, 5, 6, 8].forEach((li, i) => ev(L0(li) - 0.35, "swish", i));
  ev(L0(2) + 0.4, "card"); ev(AT(2, "مدينتي") - 0.1, "no"); ev(AT(2, "ومزود") - 0.1, "no", 1);
  ev(AT(3, "بعدك") - 0.15, "pop", 1); ev(AT(3, "بعدك") + 0.15, "found", 4);
  ["المواقع", "ومزود", "وعملك"].forEach((w, i) => ev(AT(4, w) - 0.15, "no", i));
  ev(AT(5, "الاسم") - 0.1, "pop"); ev(AT(5, "قبعة") - 0.1, "pop", 1); ev(AT(5, "أشباح") - 0.2, "swish", 2);
  ev(L0(6) + 0.1, "hit"); ev(L0(7) + 0.1, "pop", 2); ev(L0(7) + 0.2, "rise", 2);
  ev(L0(8) + 0.2, "swish", 3); ev(AT(8, "تسويقية") + 0.38, "hit"); ev(AT(8, "تسويقية") + 0.4, "found", 9);
  { const tf = AT(9, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(9, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
  return { total: TL.total, scenes: TL.scenes, events: e.sort((a, b) => a.t - b.t) };
};
