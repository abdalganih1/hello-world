// Unified series cover (1080x1920) for «مين زرعها براسك؟» reel: Techno Enjaz mark · series name (hero) · topic · English name (no host on the cover).
// Per reel only window.COVER changes. Everything that matters sits inside the 4:5 grid crop (y 285..1635).
"use strict";
SCENES.order = [];
const COVER = window.COVER || { ep: 1, title: "الوضع الخفي", en: "Incognito Mode" };
let LOGO = null;
window.drawCover = async () => {
  // three things only: the Techno Enjaz mark, the series name, the myth's topic — centred in the 4:5 grid crop
  if (!LOGO) LOGO = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = "assets/te-logo.png"; });
  const t = 1.6; NOW = t; ctx.setTransform(1, 0, 0, 1, 0, 0); background(t, { focus: [540, 960, 600, 1] });
  const lh = 250, lw = lh * LOGO.width / LOGO.height; halo(540, 700, 300, "rgba(31,181,181,0.18)", 1); A(1); ctx.drawImage(LOGO, 540 - lw / 2, 560, lw, lh);
  ctx.save(); ctx.font = font(140, 900); const sw0 = ctx.measureText(SERIES).width; ctx.restore(); T(SERIES, 540, 975, { size: Math.min(140, Math.floor(140 * 960 / sw0)), color: C.navy });
  // the topic shrinks to fit 900 px so a long myth title never runs off the edges
  ctx.save(); ctx.font = font(118, 900); const tw0 = ctx.measureText(COVER.title).width; ctx.restore();
  const ts = Math.min(118, Math.floor(118 * 900 / tw0)), tw = tw0 * ts / 118, hy = 1195 + 27 * ts / 118;
  fillRR(540 - tw / 2 - 14, hy, tw + 28, 44 * ts / 118, 16, hexA(C.teal, 0.22)); T(COVER.title, 540, 1195, { size: ts, color: C.teal });
  T(COVER.en, 540, 1335, { size: 58, color: C.navy, fam: "mono" });
};
