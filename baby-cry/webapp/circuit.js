'use strict';
// Interactive circuit: draws CIRCUIT with LAYOUT and ART, opens parts, follows the live state. Read only: it never sends a command.
{
  const API = 'https://incubator.abdalganih1.workers.dev', $ = (id) => document.getElementById(id);
  const { INSIDE, TRY, T } = ART, { at, zones } = LAYOUT, part = Object.fromEntries(CIRCUIT.parts.map((p) => [p.id, p]));
  const NET = { v12: 'تغذية 12V', v5: 'تغذية 5V', v33: 'تغذية 3.3V', gnd: 'الأرضي GND', sig: 'إشارة تحكم', load: 'سالب الحمل عبر الريليه', cable: 'كبل المحوّل', wifi: 'واي فاي (بدون سلك)' };
  const TOUR = ['adapter', 'jack', 'switch', 'buck', 'mcu', 'dht', 'relay', 'fan', 'heater', 'led_heat', 'led_alarm', 'buzzer', 'buttons', 'phone', 'cloud'].flatMap((x) => x === 'buttons' ? ['btn_menu', 'btn_minus', 'btn_plus'] : [x]);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // English names, pins and values inside Arabic keep their own direction
  const rich = (s) => esc(s.replace(/\u200e/g, '')).replace(/&\w+;|[+\-−]?[A-Za-z0-9][A-Za-z0-9+\-.\/°%Ω_]*(?: [A-Za-z0-9][A-Za-z0-9+\-.\/°%Ω_]*)*/g, (m) => { if (m[0] === '&') return m; const e = /[.\-\/]$/.test(m) && !/OUT-|IN-/.test(m) ? m.slice(-1) : ''; return `<bdi dir="ltr">${e ? m.slice(0, -1) : m}</bdi>${e}`; });
  const pid = (ref) => ref.slice(0, ref.indexOf('.')), pin = (ref) => ref.slice(ref.indexOf('.') + 1);
  const netTag = (n) => `<span class="net"><i style="background:${CIRCUIT.nets[n]}"></i>${rich(NET[n] || n)}</span>`;
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), phone = matchMedia('(max-width:820px)');

  // ---------- draw ----------
  const routes = LAYOUT.route(CIRCUIT), svg = $('svg');
  // a part without a 3D picture yet (a fuse added later in the data): a plain symbol with its pin names
  const plain = (p, a) => `<path d="M${a.w * .2} ${a.h * .7}q${a.w * .15} -${a.h * .3} ${a.w * .3} 0t${a.w * .3} 0" fill="none" stroke="#54646a" stroke-width="4"/>`;
  // rendered picture of the part, its leads to the pins on the edge of the box, and a tag per pin
  function picture(p, a) {
    const key = a.opts || a.model, m = SPRITES[key]; if (!m) return plain(p, a); const [bx, by, bw, bh] = a.img, k = Math.min(bw / m.w, bh / m.h), w = m.w * k, h = m.h * k, x = bx + (bw - w) / 2, y = by + (bh - h) / 2;
    const im = (suf, cls = '', e = '') => `<image href="parts/${key}${suf}.webp?v=3" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"${cls && ` class="${cls}"`} ${e}/>`;
    const net = (n) => { const q = CIRCUIT.wires.find((v) => v.from === p.id + '.' + n || v.to === p.id + '.' + n); return q ? CIRCUIT.nets[q.net] : null; };
    let leads = '', tags = '';
    for (const n of p.pins) { const [dx, dy] = a.pins[n], c = net(n), s = m.pins[n], side = dx === 0 ? 0 : dx === a.w ? 1 : 2, txt = n === '-' ? '−' : n.replace(/(IN|OUT)-$/, '$1−'), tw = Math.max(26, txt.length * 14 + 10), tx = side === 0 ? 5 : side === 1 ? a.w - tw - 5 : dx - tw / 2, ty = side === 2 ? dy - 40 : dy - 14;
      if (s && c) { const X = x + s[0] * w, Y = y + s[1] * h, d = side === 2 ? `M${dx} ${dy}V${dy - 26}L${X} ${Y}` : `M${dx} ${dy}H${side ? dx - tw - 4 : tw + 4}L${X} ${Y}`; leads += `<path class="lead" d="${d}" stroke="${c}"/>`; }
      if (n !== 'DC') tags += c ? `<rect x="${tx}" y="${ty}" width="${tw}" height="28" rx="7" fill="#fff" stroke="${c}" stroke-width="2.5"/>` + T(tx + tw / 2, ty + 22, esc(txt), '#12292d', 24) : T(side ? tx + tw / 2 : 40, ty + 22, esc(txt), '#5f6f73', 24) + T(56, ty + 47, 'غير مستعمل', '#55686b', 22); }
    if (a.model === 'nodemcu') { const L = ['A0', 'RSV', 'RSV', 'SD3', 'SD2', 'SD1', 'CMD', 'SD0', 'CLK', '', '3V3', 'EN', 'RST'], Q = { 6: 'GND', 11: 'RX', 12: 'TX', 13: 'GND', 14: '3V3' }; L[9] = 'GND'; L.forEach((n, i) => { tags += T(40, 113 + i * 30, n, '#6f7f83', 24); }); for (const i in Q) tags += T(410, 113 + i * 30, Q[i], '#6f7f83', 24); }
    const half = (i) => `style="clip-path:inset(${i ? '50% 0 0 0' : '0 0 50% 0'})"`;
    return leads + im('') + (a.model === 'nodemcu' ? im('-on', 'mcu-on') : a.model === 'relay' ? im('-on', 'ch1-led', half(0)) + im('-on', 'ch2-led', half(1)) : a.model === 'coil' ? im('-on', 'glow') : a.model === 'led' ? im('-on', a.opts === 'led_heat' ? 'led-heat' : 'led-alarm') : a.model === 'phone' ? im('-on', 'crywave') : a.model === 'fan' ? `<g class="rotor">${im('-rotor', 'spin', `style="transform-origin:${(x + m.pins.hub[0] * w).toFixed(1)}px ${(y + m.pins.hub[1] * h).toFixed(1)}px"`)}</g>` : a.model === 'buzzer' ? `<path class="wave" d="M${bx - 4} 96q-10 16 0 32M${bx + bw + 4} 96q10 16 0 32" fill="none" stroke="#e08a00" stroke-width="5" stroke-linecap="round"/>` : '') + tags;
  }
  svg.innerHTML = zones.map((z) => `<rect class="zone${z.plain ? ' plain' : ''}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="26"/>`).join('') +
    CIRCUIT.links.map((l, i) => { const g = LAYOUT.links[i]; return `<path class="link" data-link="${i}" d="${g.d}" stroke="${CIRCUIT.nets[l.net]}"/>` + T(g.lx, g.ly, esc(l.label), '#0b5a56', 24, `class="lt" data-link="${i}"`); }).join('') +
    '<g id="wires">' + CIRCUIT.wires.map((w) => `<path class="w" data-w="${w.id}" d="${routes.d[w.id]}" stroke="${CIRCUIT.nets[w.net]}"/>`).join('') + ['w3', 'w4', 'w5', 'w6', 'w29', 'w30'].filter((i) => routes.d[i]).map((i) => `<path class="fl f-${i}" data-w="${i}" d="${routes.d[i]}"/>`).join('') + '</g>' +
    (routes.rail ? `<path class="rail" d="M${routes.rail[0]} ${LAYOUT.rail.y}H${routes.rail[1]}"/>` : '') +
    routes.joints.map((j) => `<circle class="jt" data-node="${j.node}" cx="${j.at[0]}" cy="${j.at[1]}" r="8" fill="${CIRCUIT.nets[CIRCUIT.wires.find((w) => routes.node(w) === j.node).net]}"/>`).join('') +
    T(1000, LAYOUT.rail.y + 32, LAYOUT.rail.label, '#222', 24, 'class="lt"') +
    zones.map((z) => T(z.x + z.w - 120, z.y + 42, z.name, '', 28, 'class="zt"')).join('') +
    CIRCUIT.parts.map((p) => { const a = at[p.id]; return `<g class="pt" data-p="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}" transform="translate(${a.x} ${a.y})"><rect class="bg" width="${a.w}" height="${a.h}" rx="12"/>${picture(p, a)}` +
      T(a.lx || a.w / 2, 27, esc(a.label), '#12292d', 24, 'class="nm"') + (p.live && a.live ? T(a.live[0], a.live[1], '', '#0b5a56', 24, `class="lv" data-live="${p.id}"`) : '') + `<rect class="hit" width="${a.w}" height="${a.h}" rx="12"/></g>`; }).join('') +
    '<g id="far"></g>';
  $('legend').innerHTML = Object.keys(CIRCUIT.nets).map((n) => `<li>${netTag(n)}</li>`).join('');

  // ---------- view: pan, pinch, zoom ----------
  let V = { ...LAYOUT.view }, anim = 0, tab = 'all';
  const setV = (v) => { V = v; svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`); };
  const shape = (b) => { const r = (svg.clientWidth || 1) / (svg.clientHeight || 1); let { x, y, w, h } = b; if (w / h < r) { x -= (h * r - w) / 2; w = h * r; } else { y -= (w / r - h) / 2; h = w / r; } return { x, y, w, h }; };
  function go(b, quick) { const a = V, z = shape(b), t0 = performance.now(); cancelAnimationFrame(anim); if (quick || calm.matches) return setV(z);
    const f = (t) => { const k = Math.min(1, (t - t0) / 320), e = 1 - (1 - k) ** 3; setV({ x: a.x + (z.x - a.x) * e, y: a.y + (z.y - a.y) * e, w: a.w + (z.w - a.w) * e, h: a.h + (z.h - a.h) * e }); if (k < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); }
  const zoneBox = (id) => { const z = zones.find((q) => q.id === id); return z ? { x: z.x - 8, y: z.y - 8, w: z.w + 16, h: z.h + 16 } : LAYOUT.view; };
  function showTab(id, quick) { tab = id; for (const b of $('tabs').children) { const on = b.dataset.z === id; b.setAttribute('aria-pressed', on); if (on && !quick) b.scrollIntoView({ inline: 'center', block: 'nearest' }); } go(zoneBox(id), quick); }
  $('tabs').innerHTML = [{ id: 'all', name: 'الكل' }, ...zones].map((z) => `<button data-z="${z.id}">${z.name}</button>`).join('');
  $('tabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.z; if (cur) close(); showTab(b.dataset.z); };
  function zoom(k, cx = V.x + V.w / 2, cy = V.y + V.h / 2) { cancelAnimationFrame(anim); const w = Math.min(4200, Math.max(220, V.w * k)); k = w / V.w; setV({ x: cx - (cx - V.x) * k, y: cy - (cy - V.y) * k, w, h: V.h * k }); }
  $('zin').onclick = () => zoom(0.75); $('zout').onclick = () => zoom(1.33); $('zfit').onclick = () => showTab(tab);
  const pos = (e) => { const r = svg.getBoundingClientRect(); return [V.x + (e.clientX - r.left) / r.width * V.w, V.y + (e.clientY - r.top) / r.height * V.h]; };
  svg.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004), ...pos(e)); }, { passive: false });
  const fingers = new Map(); let moved = 0;
  svg.addEventListener('pointerdown', (e) => { if (!fingers.size) moved = 0; fingers.set(e.pointerId, e); cancelAnimationFrame(anim); });
  addEventListener('pointermove', (e) => {
    const o = fingers.get(e.pointerId); if (!o) return; const k = V.w / svg.clientWidth, dx = e.clientX - o.clientX, dy = e.clientY - o.clientY; moved += Math.hypot(dx, dy);
    if (fingers.size === 1) { if (moved > 8) setV({ ...V, x: V.x - dx * k, y: V.y - dy * k }); }
    else { const q = [...fingers.values()].find((f) => f.pointerId !== e.pointerId), d0 = Math.hypot(o.clientX - q.clientX, o.clientY - q.clientY), d1 = Math.hypot(e.clientX - q.clientX, e.clientY - q.clientY);
      zoom(d0 / Math.max(20, d1), ...pos({ clientX: (e.clientX + q.clientX) / 2, clientY: (e.clientY + q.clientY) / 2 })); setV({ ...V, x: V.x - dx * V.w / svg.clientWidth / 2, y: V.y - dy * V.w / svg.clientWidth / 2 }); }
    fingers.set(e.pointerId, e);
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => fingers.delete(e.pointerId));
  svg.addEventListener('click', (e) => {
    if (moved > 8) return; const g = e.target.closest('.pt'); if (g) return open(g.dataset.p);
    const [x, y] = pos(e), max = Math.min(40, 20 * V.w / svg.clientWidth); let best = null, bd = max;      // nearest wire within a finger's reach
    for (const w of CIRCUIT.wires) for (const [a, b] of routes.pts[w.id]) { const d = Math.hypot(a - x, b - y); if (d < bd - 0.01) { bd = d; best = w.id; } }
    if (best) open(best); else close();
  });
  svg.addEventListener('keydown', (e) => { const g = e.target.closest('.pt'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(g.dataset.p); } });
  new ResizeObserver(() => { if (cur && part[cur]) focusPart(cur, true); else if (!cur) go(zoneBox(tab), true); }).observe($('stage'));

  // ---------- open / close (the address holds what is open, so Back closes it) ----------
  // opened inside the dashboard (home.js keeps this page ready in a frame): no reload when switching, polling only while shown
  const host = window.parent !== window && window.parent.circuitHost || null; let shown = !host; const idle = () => document.hidden || !shown;
  let cur = null, pushed = false, tour = -1, back = null;
  const valid = (id) => part[id] || CIRCUIT.wires.some((w) => w.id === id);
  function open(id) { if (id === cur) return; if (!cur) back = document.activeElement; if (location.hash.length > 1) history.replaceState(null, '', '#' + id); else { history.pushState(null, '', '#' + id); pushed = true; } sync(); }
  function close() { if (!cur) return; if (pushed) history.back(); else { history.replaceState(null, '', location.pathname + location.search); sync(); } }
  function sync() {
    const id = decodeURIComponent(location.hash.slice(1)), next = valid(id) ? id : null; if (next === cur) return; cur = next; if (host) host.hash(cur ? '#' + cur : '');
    if (!cur) { pushed = false; tour = -1; drop3(); dropLab(); }
    document.body.classList.toggle('open', !!cur); $('info').hidden = !cur; mark();
    if (cur) { if (tour >= 0 && TOUR[tour] !== cur) tour = -1; part[cur] ? partPanel(part[cur]) : wirePanel(CIRCUIT.wires.find((w) => w.id === cur)); $('info').scrollTop = 0; $('iName').focus({ preventScroll: true }); if (part[cur]) focusPart(cur); else focusWire(cur); scrollTo(0, 0); }
    else { showTab(tab); if (back && back.isConnected) back.focus({ preventScroll: true }); }
    tourBar(); paint();
  }
  addEventListener('popstate', sync); addEventListener('hashchange', sync);
  addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!$('hits').hidden) { $('hits').hidden = true; return; } close(); });
  $('iClose').onclick = close;
  const touching = (id) => CIRCUIT.wires.filter((w) => pid(w.from) === id || pid(w.to) === id);
  const linksOf = (id) => CIRCUIT.links.map((l, i) => ({ ...l, i })).filter((l) => l.from === id || l.to === id);
  function focusPart(id, quick) { const a = at[id]; let b = { x: a.x, y: a.y, X: a.x + a.w, Y: a.y + a.h };
    if (!phone.matches) for (const w of touching(id).filter((w) => w.net !== 'gnd')) for (const r of [w.from, w.to]) { const q = at[pid(r)]; b = { x: Math.min(b.x, q.x), y: Math.min(b.y, q.y), X: Math.max(b.X, q.x + q.w), Y: Math.max(b.Y, q.y + q.h) }; }
    const m = 70; go({ x: b.x - m, y: b.y - m, w: b.X - b.x + 2 * m, h: b.Y - b.y + 2 * m }, quick); }
  function focusWire(id) { const p = routes.pts[id], X = p.map((q) => q[0]), Y = p.map((q) => q[1]), x = Math.min(...X) - 110, y = Math.min(...Y) - 110; go({ x, y, w: Math.max(...X) + 110 - x, h: Math.max(...Y) + 110 - y }); }
  function mark() {
    svg.classList.toggle('sel', !!cur); for (const e of svg.querySelectorAll('.on,.main')) e.classList.remove('on', 'main'); $('far').innerHTML = ''; if (!cur) return;
    const ws = part[cur] ? touching(cur) : CIRCUIT.wires.filter((w) => w.id === cur), ids = new Set(ws.map((w) => w.id)), ends = ws.flatMap((w) => [w.from, w.to]).filter((r) => pid(r) !== cur), ps = new Set([cur, ...(part[cur] ? [] : ends.map(pid))]), ls = part[cur] ? linksOf(cur) : [];
    for (const e of svg.querySelectorAll('[data-w]')) if (ids.has(e.dataset.w)) { e.classList.add('on'); e.parentNode.append(e); }
    for (const f of svg.querySelectorAll('.fl')) f.parentNode.append(f);
    const nodes = new Set(ws.map((w) => routes.node(w))), cells = new Set(ws.flatMap((w) => routes.pts[w.id].map(String)));
    for (const j of svg.querySelectorAll('.jt')) if (nodes.has(j.dataset.node) && cells.has(j.getAttribute('cx') + ',' + j.getAttribute('cy'))) j.classList.add('on');
    for (const e of svg.querySelectorAll('[data-p]')) if (ps.has(e.dataset.p)) e.classList.add('on', ...(e.dataset.p === cur ? ['main'] : []));
    for (const l of ls) { svg.querySelectorAll(`[data-link="${l.i}"]`).forEach((e) => e.classList.add('on')); svg.querySelector(`[data-p="${l.from === cur ? l.to : l.from}"]`).classList.add('on'); }
    $('far').innerHTML = [...new Set(ends)].map((r) => { const [x, y] = LAYOUT.pinXY(r), n = pid(r) === pid(ws[0].from) && !part[cur] ? 0 : 1; return `<circle class="far" cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y - 20}" font-size="22" font-weight="700" text-anchor="middle" fill="#7a4a00" stroke="#fff" stroke-width="6" paint-order="stroke">${esc(pin(r).replace(/-$/, '−'))}</text>`; }).join('');
  }

  // ---------- panel ----------
  let tryOn = '';
  const sec = (h, b) => `<h3>${h}</h3>${b}`, para = (s) => `<p>${rich(s)}</p>`, list = (a) => `<ul>${a.map((s) => `<li>${rich(s)}</li>`).join('')}</ul>`;
  const goBtn = (id, label) => `<button data-go="${id}">${rich(label)}</button>`;
  let unlab = null; const dropLab = () => { if (unlab) { unlab(); unlab = null; } };
  function partPanel(p) {
    dropLab();
    tryOn = ''; $('iName').innerHTML = rich(p.name); $('iEn').textContent = p.en;
    const kind = INSIDE[p.id] || INSIDE[at[p.id].model], tall = p.id === 'mcu', lab = LAB[p.id], T0 = p.id === 'relay' ? null : TRY[p.id];
    const rows = p.pins.flatMap((n) => { const ws = CIRCUIT.wires.filter((w) => w.from === p.id + '.' + n || w.to === p.id + '.' + n); return ws.length ? ws.map((w) => { const o = w.from === p.id + '.' + n ? w.to : w.from; return `<tr><td><bdi dir="ltr">${esc(n)}</bdi></td><td>${goBtn(pid(o), part[pid(o)].name + ' · ' + pin(o)).replace('data-go', `data-wire="${w.id}" data-go`)}</td><td>${netTag(w.net)}</td></tr>`; }) : [`<tr><td><bdi dir="ltr">${esc(n)}</bdi></td><td colspan="2" style="height:44px">غير مستعمل</td></tr>`]; })
      .concat(linksOf(p.id).map((l) => { const o = l.from === p.id ? l.to : l.from; return `<tr><td>لاسلكي</td><td>${goBtn(o, part[o].name)}</td><td>${netTag(l.net)}</td></tr>`; }));
    $('iBody').innerHTML = `<div class="view v3"><canvas id="c3" aria-label="مجسم ثلاثي الأبعاد: ${esc(p.name)}" role="img"></canvas><img id="s3" src="parts/${at[p.id].opts || at[p.id].model}.webp?v=3" alt=""><p id="m3">جارٍ تحميل المجسم…</p></div><div class="try"><button id="apart" aria-pressed="false" disabled>فكّك القطعة</button></div>` + (lab ? sec(lab.title, '<div id="lab"></div>') : '') + sec('كيف تعمل من الداخل', '') + `<div class="view"><svg id="inside" viewBox="0 0 340 ${tall ? 400 : 210}" role="img" aria-label="${esc(p.inside)}">${kind(p, CIRCUIT.wires, (r) => (pid(r) === 'relay' ? 'الريليه ' + pin(r) : at[pid(r)].label))}</svg></div>` +
      (T0 ? `<div class="try">${p.id === 'led_alarm' ? [['solid', 'ثابت'], ['fast', 'رمش سريع'], ['slow', 'رمش بطيء']].map(([c, n]) => `<button data-try="${c}" aria-pressed="false">${n}</button>`).join('') : `<button data-try="${T0[0]}" aria-pressed="false">${T0[1]}</button>`}</div>` : '') +
      (p.live ? '<p class="now" id="now"></p>' : '') + `<p style="margin-top:10px">${rich(p.inside)}</p>` + (p.note ? `<div class="note">${rich(p.note)}</div>` : '') +
      sec('ما هو ومهمته', para(p.job)) + sec('كيف يعمل', para(p.how)) + sec('أين موصول', `<table><thead><tr><th>رجل القطعة</th><th>يذهب إلى</th><th>نوع الخط</th></tr></thead><tbody>${rows.join('')}</tbody></table>`) + sec('مكانه في الحاضنة', para(p.where)) +
      (p.specs.length ? sec('المواصفات', list(p.specs)) : '') + sec('كيف أختبره', para(p.test)) + sec('أعطال شائعة', list(p.faults));
    if (lab) unlab = lab.mount($('lab'), (v) => { tryOn = v; paint(); });
    load3(p.id);
  }
  // 3D view, loaded the first time a part is opened
  let v3 = null, lib3 = null, want = null;
  async function load3(id) {
    drop3(); want = id; const a = at[id];
    if (!a.model) { $('m3').closest('.v3').remove(); $('apart').parentNode.remove(); return; }
    try { lib3 ??= import('./circuit3d.js?v=3'); const m = await lib3; if (want !== id || cur !== id || !$('c3')) return; v3 = m.mount($('c3'), a.model, a.opts, { still: calm.matches }); $('s3').remove(); $('m3').textContent = 'اسحب لتدويره'; $('apart').disabled = false; paint(); }
    catch (e) { console.warn(e); lib3 = null; if ($('m3') && cur === id) $('m3').textContent = 'المجسم لا يعمل على هذا المتصفح، وهذه صورته.'; }
  }
  function drop3() { want = null; if (v3) { v3.dispose(); v3 = null; } }
  function wirePanel(w) {
    drop3(); dropLab();
    tryOn = ''; $('iName').textContent = 'سلك ' + NET[w.net]; $('iEn').textContent = w.from + ' → ' + w.to;
    const n = routes.node(w), same = CIRCUIT.wires.filter((o) => o !== w && routes.node(o) === n);
    $('iBody').innerHTML = `<p>${netTag(w.net)}</p>` + sec('طرفا السلك', [w.from, w.to].map((r) => `<table><tbody><tr><td><bdi dir="ltr">${esc(pin(r))}</bdi></td><td>${goBtn(pid(r), part[pid(r)].name)}</td></tr></tbody></table>`).join('')) +
      (same.length ? sec('على الخط نفسه أيضاً', `<table><tbody>${same.map((o) => `<tr><td>${goBtn(o.id, part[pid(o.from)].name + ' · ' + pin(o.from) + ' ← ' + part[pid(o.to)].name + ' · ' + pin(o.to))}</td></tr>`).join('')}</tbody></table>`) : '');
  }
  $('iBody').onclick = (e) => { if (e.target.id === 'apart') { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', on); e.target.textContent = on ? 'اجمع القطعة' : 'فكّك القطعة'; e.target.classList.toggle('fill', on); if (v3) v3.apart(on); return; } const g = e.target.closest('[data-go]'); if (g) return open(g.dataset.go); const b = e.target.closest('[data-try]'); if (b) { tryOn = tryOn === b.dataset.try ? '' : b.dataset.try; paint(); } };

  // ---------- tour and search ----------
  function step(i) { if (i < 0 || i >= TOUR.length) return close(); tour = i; if (cur === TOUR[i]) tourBar(); else open(TOUR[i]); }
  function tourBar() { $('tourBar').hidden = tour < 0; if (tour < 0) return; $('tN').textContent = `${tour + 1} من ${TOUR.length}`; $('tPrev').disabled = !tour; $('tNext').textContent = tour === TOUR.length - 1 ? 'إنهاء' : 'التالي'; }
  $('tourBtn').onclick = () => step(0); $('tPrev').onclick = () => step(tour - 1); $('tNext').onclick = () => step(tour + 1);
  const norm = (s) => s.toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const hay = CIRCUIT.parts.map((p) => [p, norm([p.name, at[p.id].label, p.en, p.id, p.pins.join(' '), ...touching(p.id).flatMap((w) => [pin(w.from), pin(w.to)])].join(' ')), norm(p.job)]);
  $('q').oninput = () => { const q = norm($('q').value.trim()), h = $('hits'); h.hidden = !q; if (!q) return; const r = [...hay.filter((x) => x[1].includes(q)), ...hay.filter((x) => !x[1].includes(q) && x[2].includes(q))]; h.innerHTML = r.length ? r.map(([p]) => `<li>${goBtn(p.id, p.name)}</li>`).join('') : '<p>لا توجد قطعة بهذا الاسم.</p>'; };
  $('q').onkeydown = (e) => { if (e.key === 'Enter') $('hits').querySelector('button')?.click(); };
  $('hits').onclick = (e) => { const b = e.target.closest('[data-go]'); if (!b) return; $('hits').hidden = true; $('q').value = ''; open(b.dataset.go); };
  addEventListener('pointerdown', (e) => { if (!e.target.closest('.find')) $('hits').hidden = true; });

  // ---------- live state ----------
  let R = null, at0 = 0, reach = true, timer = 0, demoT = 0;
  const demo = () => $('demo').checked;
  const age = () => (R && R.age_s != null ? R.age_s + (Date.now() - at0) / 1000 : null);
  async function poll() { clearTimeout(timer); if (idle()) return; try { const r = await fetch(API + '/api/status', { cache: 'no-store' }); if (!r.ok) throw 0; R = await r.json(); at0 = Date.now(); reach = true; } catch { reach = false; } paint(); clearTimeout(timer); timer = setTimeout(poll, 3000); }
  function state() {      // null when nothing current is known
    if (demo()) { const al = $('dAlarm').value, fan = $('dFan').checked, cry = $('dCry').checked; return { online: true, age: 0, temp: al === 'sensor' ? null : al === 'over_temp' ? 38.1 : al === 'low_temp' ? 34.2 : 36.3, hum: al === 'sensor' ? null : 58, setpoint: 36.5, heater: $('dHeater').checked && fan && al !== 'sensor' && al !== 'over_temp', fan, alarm: al, muted: $('dMute').checked, cry: cry ? { type: 'بكاء', confidence: 0.86, ago: ((Date.now() - demoT) / 1000) % 15 } : null, uptime: (Date.now() - demoT) / 1000, rssi: -58 }; }
    if (!R || !R.online || !R.status || age() >= 20) return null; const s = R.status, c = s.cry;
    return { online: true, age: age(), temp: s.temp, hum: s.hum, setpoint: s.setpoint, heater: s.heater === true, fan: s.fan === true, alarm: s.alarm || 'none', muted: !!s.muted, cry: c && c.type && c.ago_s != null ? { type: String(c.type), confidence: +c.confidence || 0, ago: c.ago_s + age() } : null, uptime: s.uptime_s, rssi: s.rssi };
  }
  const ago = (s) => s < 60 ? `${Math.round(s)} ثانية` : s < 3600 ? `${Math.round(s / 60)} دقيقة` : s < 86400 ? `${Math.floor(s / 3600)} ساعة` : `${Math.floor(s / 86400)} يوم`;
  const n1 = (v, u) => v == null ? 'لا قراءة' : (+v).toFixed(1).replace(/\.0$/, u === '%' ? '' : '.0') + u;
  function paint() {
    const s = state(), crying = !!(s && s.cry && s.cry.ago < 15), pat = !s ? '' : s.alarm === 'over_temp' || s.alarm === 'low_temp' ? 'solid' : s.alarm === 'sensor' ? 'fast' : crying ? 'slow' : '';
    const buz = !!pat && !s.muted, cls = s ? { heater: s.heater, fan: s.fan, [pat || '_']: !!pat, buz, cry: crying, run: true } : {};
    const all = ['heater', 'fan', 'solid', 'fast', 'slow', 'buz', 'cry', 'run', 'closed', 'pressed', 'in'];
    for (const c of all) svg.classList.toggle(c, !!cls[c]);
    const ins = $('inside'), p = part[cur]; if (ins && p) { const mine = tryOn ? Object.fromEntries(tryOn.split(' ').map((c) => [c, true])) : cls; for (const c of all) ins.classList.toggle(c, !!mine[c] || (c === 'run' && !p.live)); }
    if (v3 && p) { const q = tryOn ? Object.fromEntries(tryOn.split(' ').map((c) => [c, true])) : cls, on = { heater: q.heater, fan: q.fan, led_heat: q.heater, led_alarm: q.solid || q.fast || q.slow, buzzer: q.buz, switch: q.closed, btn_menu: q.pressed, btn_minus: q.pressed, btn_plus: q.pressed, phone: q.cry, mcu: q.run, cloud: q.run, adapter: q.run, buck: q.run }[p.id]; v3.set(p.id === 'relay' ? { ch1: !!q.heater, ch2: !!q.fan } : { on: !!on }); }
    for (const b of $('iBody').querySelectorAll('[data-try]')) { const on = tryOn === b.dataset.try; b.setAttribute('aria-pressed', on); b.classList.toggle('fill', on); const t = TRY[cur]; if (t && t[1]) b.textContent = on ? t[2] : t[1]; }
    const AL = { solid: 'مضاء ثابت', fast: 'رمش سريع', slow: 'رمش بطيء', '': 'مطفأ' }, bz = !s ? '' : !pat ? 'صامت' : s.muted ? 'مكتوم' : 'يعمل';
    const short = s && { mcu: '', relay: '', heater: s.heater ? 'يعمل' : 'متوقف', fan: s.fan ? 'الأمر: تشغيل' : 'الأمر: إيقاف', dht: `${n1(s.temp, '°C')}  ${n1(s.hum, '%')}`, led_heat: s.heater ? 'مضاء' : 'مطفأ', led_alarm: AL[pat], buzzer: bz, phone: s.cry ? s.cry.type : 'لا بكاء', cloud: `قبل ${Math.round(s.age)} ث` };
    if (short) { short.relay = `1: ${s.heater ? 'موصولة' : 'مفصولة'}  |  2: ${s.fan ? 'موصولة' : 'مفصولة'}`; short.mcu = 'متصل'; if (s.temp == null) short.dht = 'لا قراءة'; }
    for (const e of svg.querySelectorAll('[data-live]')) { const v = short ? short[e.dataset.live] : 'غير متصل'; e.textContent = v; e.setAttribute('fill', short ? '#0b5a56' : '#5f6f73'); if (/[\u0600-\u06ff]/.test(v)) e.setAttribute('direction', 'rtl'); else e.removeAttribute('direction'); }
    const long = s && { mcu: `متصل. الإشارة ${s.rssi ?? '؟'} dBm، ويعمل منذ ${ago(s.uptime || 0)}.`, relay: `القناة 1 (السخان): ${s.heater ? 'موصولة' : 'مفصولة'}. القناة 2 (المروحة): ${s.fan ? 'موصولة' : 'مفصولة'}.`, heater: s.heater ? 'يعمل الآن' : 'متوقف الآن', fan: `أمر التشغيل: ${s.fan ? 'تشغيل' : 'إيقاف'}. الدوران نفسه غير مقاس.`, dht: s.temp == null ? 'لا توجد قراءة من الحساس' : `الحرارة ${n1(s.temp, '°C')}، والرطوبة ${n1(s.hum, '%')}`, led_heat: s.heater ? 'مضاء مع السخان' : 'مطفأ', led_alarm: AL[pat], buzzer: bz, phone: s.cry ? `آخر بكاء: ${s.cry.type}، الثقة ${Math.round(s.cry.confidence * 100)}%، قبل ${ago(s.cry.ago)}` : 'لم يصل أي بكاء منذ تشغيل المتحكم', cloud: `آخر تحديث قبل ${ago(s.age)}` };
    const a = age(), off = !reach && !R ? 'تعذّر الوصول إلى الخادم' : a == null ? 'غير متصلة، ولم يصل أي تحديث بعد' : `غير متصلة، آخر تحديث قبل ${ago(a)}`;
    if ($('now') && p) { $('now').textContent = tryOn ? 'تجربة توضيحية على الرسم، وليست حالة الحاضنة' : s ? (demo() ? 'تجريبي: ' : 'الآن: ') + long[p.id] : off; $('now').toggleAttribute('data-off', !s || !!tryOn); }
    const ct = demo() ? 'وضع التجربة' : s ? `متصلة، آخر تحديث قبل ${ago(s.age)}` : R || !reach ? off : 'جارٍ الاتصال…'; if ($('conn').textContent !== ct) $('conn').textContent = ct; $('conn').dataset.s = s && !demo() ? 'ok' : 'no';
  }
  for (const i of ['demo', 'dHeater', 'dFan', 'dCry', 'dMute', 'dAlarm']) $(i).onchange = () => { if (i === 'demo' || i === 'dCry') demoT = Date.now(); $('demoCtl').hidden = $('demoBar').hidden = !demo(); document.body.classList.toggle('demo', demo()); paint(); };
  $('demo').checked = false;
  document.addEventListener('visibilitychange', () => { if (idle()) clearTimeout(timer); else { paint(); poll(); } });
  if (host) { document.body.classList.add('off'); window.circuitShow = (on, h) => { shown = on; document.body.classList.toggle('off', !on); if (!on) return clearTimeout(timer); if (h != null && valid(h) && h !== cur) open(h); paint(); poll(); }; document.querySelector('.nav a[href="/"]').onclick = (e) => { e.preventDefault(); host.home(); }; }
  setInterval(() => { if (!idle()) paint(); }, 1000);

  // ---------- start ----------
  showTab(phone.matches ? 'control' : 'all', true);
  if (location.hash.length > 1) { const h = location.hash; if (valid(decodeURIComponent(h.slice(1)))) { history.replaceState(null, '', location.pathname + location.search); open(decodeURIComponent(h.slice(1))); } }
  paint(); poll();
}
