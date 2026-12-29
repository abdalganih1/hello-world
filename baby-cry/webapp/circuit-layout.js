// Where each part sits (15-unit grid), which edge each pin is on, and the automatic wire router.
const LAYOUT = (() => {
  const G = 15;
  const zones = [
    { id: 'power', name: 'التغذية', x: 0, y: -30, w: 525, h: 555 },
    { id: 'control', name: 'التحكم', x: 570, y: -30, w: 555, h: 1035 },
    { id: 'air', name: 'التدفئة والهواء', x: 0, y: 555, w: 525, h: 450 },
    { id: 'face', name: 'الواجهة والحساس', x: 1200, y: -30, w: 570, h: 1035 },
    { id: 'net', name: 'الموبايل والإنترنت', x: 1830, y: -30, w: 285, h: 825, plain: true },
  ];
  // pins: name -> [dx, dy] on the edge of the box; img: the box [x, y, w, h] the picture is fitted in; model: file in models3d/parts
  const btn = { 1: [45, 150], 2: [105, 150] }, led = { A: [0, 75], K: [0, 120] }, res = { 1: [0, 60], 2: [180, 60] };
  const at = {
    adapter: { model: 'adapter', label: 'محوّل 12V', x: 15, y: 30, w: 240, h: 165, img: [4, 36, 232, 126], pins: { DC: [240, 90] } },
    jack: { model: 'jack', label: 'مدخل DC أنثى', x: 315, y: 30, w: 180, h: 165, img: [44, 36, 126, 84], pins: { DC: [0, 90], '+': [75, 165], '-': [135, 165] } },
    switch: { model: 'switch', label: 'السويتش', x: 15, y: 285, w: 150, h: 195, img: [16, 36, 118, 110], pins: { IN: [45, 195], OUT: [105, 195] } },
    buck: { model: 'buck', label: 'محوّل خفض 5V', x: 210, y: 285, w: 300, h: 195, img: [62, 44, 176, 130], pins: { 'IN+': [0, 75], 'IN-': [0, 150], 'OUT+': [300, 75], 'OUT-': [300, 150] } },
    mcu: { model: 'nodemcu', live: [372, 27], lx: 165, label: 'NodeMCU ESP8266', x: 615, y: 30, w: 450, h: 600, img: [74, 32, 302, 567], pins: { VIN: [0, 525], GND: [0, 495], '3V3': [450, 255], D0: [450, 105], D1: [450, 135], D2: [450, 165], D3: [450, 195], D4: [450, 225], D5: [450, 315], D6: [450, 345], D7: [450, 375], D8: [450, 405] } },
    relay: { model: 'relay', live: [345, 27], lx: 95, label: 'لوحة الريليه', x: 600, y: 690, w: 495, h: 285, img: [112, 42, 278, 222], pins: { NO1: [0, 60], COM1: [0, 90], NC1: [0, 120], NO2: [0, 180], COM2: [0, 210], NC2: [0, 240], GND: [495, 75], IN1: [495, 105], IN2: [495, 135], VCC: [495, 165], 'JD-VCC': [495, 210] } },
    heater: { model: 'iron', live: [97, 54], label: 'رأس كاوي (سخان)', x: 30, y: 615, w: 210, h: 255, img: [20, 64, 170, 142], pins: { '+': [60, 255], '-': [135, 255] } },
    fan: { model: 'fan', live: [97, 54], label: 'المروحة', x: 285, y: 615, w: 195, h: 255, img: [20, 64, 155, 142], pins: { '+': [60, 255], '-': [135, 255] } },
    dht: { model: 'dht22', live: [105, 54], label: 'حساس DHT22', x: 1290, y: 45, w: 210, h: 240, img: [30, 64, 150, 132], pins: { VCC: [30, 240], DATA: [105, 240], GND: [180, 240] } },
    buzzer: { model: 'buzzer', live: [82, 54], label: 'البزر', x: 1560, y: 45, w: 165, h: 240, img: [22, 66, 121, 128], pins: { '+': [45, 240], '-': [120, 240] } },
    r_heat: { model: 'resistor', label: 'مقاومة 220Ω', x: 1290, y: 375, w: 180, h: 105, img: [32, 40, 116, 40], pins: res },
    led_heat: { model: 'led', opts: 'led_heat', live: [150, 154], label: 'ليد السخان', x: 1530, y: 360, w: 210, h: 165, img: [38, 40, 166, 92], pins: led },
    r_alarm: { model: 'resistor', label: 'مقاومة 220Ω', x: 1290, y: 570, w: 180, h: 105, img: [32, 40, 116, 40], pins: res },
    led_alarm: { model: 'led', opts: 'led_alarm', live: [150, 154], label: 'ليد الإنذار', x: 1530, y: 555, w: 210, h: 165, img: [38, 40, 166, 92], pins: led },
    btn_menu: { model: 'button', opts: 'btn_menu', label: 'زر MENU', x: 1260, y: 765, w: 150, h: 150, img: [28, 34, 94, 78], pins: btn },
    btn_minus: { model: 'button', opts: 'btn_minus', label: 'زر الناقص', x: 1425, y: 765, w: 150, h: 150, img: [28, 34, 94, 78], pins: btn },
    btn_plus: { model: 'button', opts: 'btn_plus', label: 'زر الزائد', x: 1590, y: 765, w: 150, h: 150, img: [28, 34, 94, 78], pins: btn },
    cloud: { model: 'cloud', live: [127, 200], label: 'Cloudflare', x: 1845, y: 45, w: 255, h: 210, img: [20, 36, 215, 142], pins: {} },
    phone: { model: 'phone', live: [127, 318], label: 'الموبايل', x: 1845, y: 420, w: 255, h: 330, img: [40, 38, 175, 254], pins: {} },
  };
  const rail = { y: 1050, x1: 30, x2: 1755, from: 'jack.-', label: 'خط الأرضي المشترك GND' };
  const order = ['w30','w5','w17','w1','w16','w10','w32','w26','w6','w11','w24','w18','w12','w19','w29','w35','w15','w31','w33','w4','w34','w23','w2','w9','w21','w20','w28','w25','w27','w22','w3','w7','w8','w13','w14'];   // found by search: fewest crossings
  const links = [                                     // WiFi, one per CIRCUIT.links entry
    { d: 'M840 29V-60H1870V120', lx: 1410, ly: -76 },
    { d: 'M1885 452V262', lx: 2000, ly: 350 },
  ];
  const view = { x: -20, y: -108, w: 2143, h: 1204 };

  const pinXY = (ref) => { const i = ref.indexOf('.'), p = at[ref.slice(0, i)], d = p.pins[ref.slice(i + 1)]; return [p.x + d[0], p.y + d[1]]; };
  // electrical node of every pin: pins joined by wires, not by the net's colour (the switch splits "v12" in two)
  function nodes(wires) {
    const f = {}, find = (a) => { f[a] ??= a; while (f[a] !== a) a = f[a]; return a; };
    for (const w of wires) f[find(w.to)] = find(w.from);
    return (w) => find(w.from);
  }
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];      // R D L U ; bit i = the wire leaves the cell in direction i
  function route(data) {
    const wires = data.wires, node = nodes(wires), X0 = -4, Y0 = -6, W = 150, H = 80, N = W * H;
    const id = (x, y) => (y - Y0) * W + (x - X0);
    const wall = new Uint8Array(N), near = new Uint8Array(N);
    const box = (x, y, w, h) => { for (let j = Math.ceil(y / G); j <= (y + h) / G; j++) for (let i = Math.ceil(x / G); i <= (x + w) / G; i++) wall[id(i, j)] = 1; };
    for (const p of data.parts) { const a = at[p.id]; box(a.x, a.y, a.w, a.h); }
    for (const p of data.parts) for (const n of p.pins) if (!wires.some((w) => w.from === p.id + '.' + n || w.to === p.id + '.' + n)) { const a = at[p.id], [x, y] = pinXY(p.id + '.' + n); if (y === a.y + a.h) box(x - 45, y, 90, 30); }   // room for "not used"
    for (const z of zones) box(z.x + z.w - 225, z.y + 15, 210, 30);
    for (let c = 0; c < N; c++) if (wall[c]) for (const o of [1, -1, W, -W]) near[c + o] = 1;
    const out = (ref) => { const i = ref.indexOf('.'), a = at[ref.slice(0, i)], [dx, dy] = a.pins[ref.slice(i + 1)]; return dx === 0 ? 2 : dx === a.w ? 0 : dy === 0 ? 3 : 1; };
    const stub = new Map();                            // the cell in front of a pin belongs to that pin's node
    for (const w of wires) for (const r of [w.from, w.to]) { const [x, y] = pinXY(r), d = D[out(r)]; stub.set(id(x / G + d[0], y / G + d[1]), node(w)); }

    const run = (list) => {
      const used = new Map(), paths = {};              // cell -> Map(node -> bits)
      const mark = (c, n, b) => { let m = used.get(c); if (!m) used.set(c, m = new Map()); m.set(n, (m.get(n) || 0) | b); };
      const rn = node({ from: rail.from });
      for (let i = rail.x1 / G; i <= rail.x2 / G; i++) mark(id(i, rail.y / G), rn, (i > rail.x1 / G ? 4 : 0) | (i < rail.x2 / G ? 1 : 0));
      const other = (c, n) => { let b = 0; const m = used.get(c); if (m) for (const [k, v] of m) if (k !== n) b |= v; return b; };
      const own = (c, n) => { const m = used.get(c); return m ? m.get(n) || 0 : 0; };
      const lay = (cells, n) => { for (let i = 1; i < cells.length; i++) { const k = D.findIndex((q) => q[0] + q[1] * W === cells[i] - cells[i - 1]); mark(cells[i - 1], n, 1 << k); mark(cells[i], n, 1 << ((k + 2) % 4)); } };
      const railRow = rail.y / G - Y0, onRail = (c) => ((c / W) | 0) === railRow && c % W + X0 > rail.x1 / G && c % W + X0 < rail.x2 / G;
      const cell = (ref) => { const [x, y] = pinXY(ref); return id(x / G, y / G); };
      function search(n, from, to) {                   // from = null: start anywhere on the rail; to = null: end on the rail
        const S = from ? cell(from) : -1, T = to ? cell(to) : -1, sd = from ? out(from) : 0, td = to ? (out(to) + 2) % 4 : 1;
        const cost = new Float32Array(N * 4).fill(Infinity), prev = new Int32Array(N * 4).fill(-1), heap = [];
        const push = (f, s) => { let i = heap.length; heap.push([f, s]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
        const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[i][0] <= heap[k][0]) break; [heap[k], heap[i]] = [heap[i], heap[k]]; i = k; } } return r; };
        if (from) { cost[S * 4 + sd] = 0; push(0, S * 4 + sd); } else for (let i = rail.x1 / G + 1; i < rail.x2 / G; i++) { const c = id(i, rail.y / G); if (!other(c, n)) { cost[c * 4 + 3] = 0; push(0, c * 4 + 3); } }
        let end = -1;
        while (heap.length) {
          const [g, s] = pop(); if (g > cost[s] + 1e-3) continue;
          const c = s >> 2, d = s & 3; if (to ? c === T : onRail(c) && d === 1 && !other(c, n)) { end = s; break; }
          const ob = other(c, n);
          for (let k = 0; k < 4; k++) {
            if (k === (d + 2) % 4 || (k !== d && (ob || c === S))) continue;      // never turn on top of another wire
            const e = c + D[k][0] + D[k][1] * W, x = e % W, y = (e / W) | 0; if (x < 2 || x > W - 2 || y < 3 || y > H - 2) continue;
            if (e === T ? k !== td : wall[e]) continue;
            if (stub.has(e) && stub.get(e) !== n) continue;
            const eo = other(e, n); if (eo && eo !== (k % 2 ? 5 : 10)) continue;    // cross only a straight wire, at a right angle
            const mine = own(c, n) & (1 << k);
            const ng = g + (mine ? 0.25 : 1 + near[e] * 0.8) + (k !== d ? 4 : 0) + (eo ? 9 : 0), t = e * 4 + k;
            if (ng < cost[t] - 1e-3) { cost[t] = ng; prev[t] = s; push(ng, t); }
          }
        }
        if (end < 0) return null;
        const cells = []; for (let s = end; s >= 0; s = prev[s]) cells.push(s >> 2);
        return cells.reverse();
      }
      let trunk = null;
      for (const w of list) {
        const n = node(w), viaRail = w.from === rail.from && w.to !== rail.from, src = w.from;
        if (viaRail && !trunk) {                       // first the lead from the source down to the rail, then every ground pin hangs on the rail
          trunk = search(n, w.from, null); if (!trunk) return { fail: w }; lay(trunk, n);
        }
        let cells = search(n, viaRail ? null : src, w.to); if (!cells) return { fail: w }; lay(cells, n);
        if (viaRail) { const a = trunk[trunk.length - 1], b = cells[0], mid = []; for (let c = a; c !== b; c += Math.sign(b - a)) mid.push(c); const all = [...trunk.slice(0, -1), ...mid, ...cells], last = new Map(); all.forEach((c, i) => last.set(c, i)); cells = []; for (let i = 0; i < all.length; i++) { i = last.get(all[i]); cells.push(all[i]); } }
        paths[w.id] = cells;
      }
      return { paths, used };
    };
    const rank = (w) => { const i = order.indexOf(w.id); return i < 0 ? 99 + (w.net === 'gnd' ? 1 : 0) : i; };
    let list = [...wires].sort((a, b) => rank(a) - rank(b)), r;
    for (let k = 0; k < 60; k++) { r = run(list); if (!r.fail) break; list = [r.fail, ...list.filter((w) => w !== r.fail)]; }
    if (r.fail) throw new Error('no route for ' + r.fail.id);
    const xy = (c) => [(c % W + X0) * G, (((c / W) | 0) + Y0) * G];
    // joints and bridges come from what is really drawn (the unused ends of the rail do not count)
    const seen = new Map();
    for (const w of wires) { const n = node(w), p = r.paths[w.id]; for (let i = 0; i < p.length; i++) { let m = seen.get(p[i]); if (!m) seen.set(p[i], m = new Map()); let b = m.get(n) || 0; for (const q of [p[i - 1], p[i + 1]]) if (q !== undefined) b |= 1 << D.findIndex((v) => v[0] + v[1] * W === q - p[i]); m.set(n, b); } }
    const joints = [], bridges = [];
    for (const [c, m] of seen) { for (const [n, b] of m) if ([1, 2, 4, 8].filter((v) => b & v).length > 2) joints.push({ at: xy(c), node: n }); if (m.size > 1) bridges.push(xy(c)); }
    const bset = new Set(bridges.map(String)), out2 = {};
    for (const w of wires) out2[w.id] = r.paths[w.id].map(xy);
    const d = (pts) => { let s = 'M' + pts[0]; for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i], [px, py] = pts[i - 1], q = pts[i + 1];
      if (py === y && bset.has(String(pts[i]))) { const k = Math.sign(x - px) * 7; s += `L${x - k} ${y}A7 7 0 0 ${k > 0 ? 1 : 0} ${x + k} ${y}`; }
      else if (!q || (q[0] - x) * (y - py) !== (x - px) * (q[1] - y) || Math.abs(q[0] - px) + Math.abs(q[1] - py) !== 2 * G) s += `L${x} ${y}`; } return s; };
    const onR = wires.flatMap((w) => out2[w.id]).filter((p) => p[1] === rail.y).map((p) => p[0]);
    return { rail: onR.length ? [Math.min(...onR), Math.max(...onR)] : null, pts: out2, d: Object.fromEntries(wires.map((w) => [w.id, d(out2[w.id])])), joints, bridges, node };
  }
  return { G, zones, at, rail, links, view, order, pinXY, route };
})();
if (typeof module !== 'undefined') module.exports = LAYOUT;
