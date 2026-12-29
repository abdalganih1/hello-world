// مين زرعها براسك؟ #5 · «هل هاتفك يتنصّت عليك؟». Same layout as #1-#4: hook (the owner's question, then the story: you talked
// about headphones and their ad showed up), the table (the lie's claim next to the truth: the microphone, the ad, the timing),
// the check (the coloured dot at the top of the screen), who planted it (puzzling timing + ads that know you), the takeaway
// («هاتفك لا يحتاج أن يسمعك… فهو يعرفك من نشاطك»), the next lie + follow.
// Lines: 0 hook question · 1 the story · 2 mic · 3 the ad · 4 the timing · 5 the dot · 6 who · 7 takeaway · 8 next + follow
"use strict";
window.EPISODE = 5;
window.BADGE_AT = () => L0(2);
const SEED = (pose, x, y, h, a = 1, o = {}) => K(pose, x, y, h, { a, bob: 1.2, ...o });
