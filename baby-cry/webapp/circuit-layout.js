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
  // pins: name -> [dx, dy] on the edge of the box
  const btn = { 1: [45, 150], 2: [105, 150] }, led = { A: [0, 75], K: [0, 120] }, res = { 1: [0, 60], 2: [180, 60] };
  const at = {
    adapter: { zone: 'power', art: 'adapter', label: 'محوّل 12V', x: 45, y: 30, w: 210, h: 165, pins: { '+': [60, 165], '-': [150, 165] } },
    switch: { zone: 'power', art: 'switch', label: 'سويتش التشغيل', x: 300, y: 30, w: 180, h: 165, pins: { IN: [45, 165], OUT: [135, 165] } },
    buck: { zone: 'power', art: 'buck', label: 'محوّل خفض 5V', x: 105, y: 330, w: 315, h: 180, pins: { 'IN+': [0, 75], 'IN-': [0, 135], 'OUT+': [315, 75], 'OUT-': [315, 135] } },
    mcu: { live: [150, 422], zone: 'control', art: 'mcu', label: 'NodeMCU ESP8266', x: 690, y: 75, w: 300, h: 540, pins: { VIN: [0, 495], GND: [0, 465], '3V3': [300, 225], D0: [300, 75], D1: [300, 105], D2: [300, 135], D3: [300, 165], D4: [300, 195], D5: [300, 285], D6: [300, 315], D7: [300, 345], D8: [300, 375] } },
    relay: { live: [320, 64], zone: 'control', art: 'relay', label: 'لوحة الريليه', x: 600, y: 705, w: 495, h: 240, pins: { GND: [135, 0], IN1: [210, 0], IN2: [285, 0], VCC: [360, 0], 'JD-VCC': [435, 0], NO1: [45, 240], COM1: [120, 240], NC1: [195, 240], NO2: [285, 240], COM2: [360, 240], NC2: [435, 240] } },
    heater: { pad: 30, live: [97, 54], zone: 'air', art: 'heater', label: 'سخان PTC', x: 45, y: 615, w: 195, h: 255, pins: { '+': [60, 255], '-': [135, 255] } },
    fan: { pad: 30, live: [97, 54], zone: 'air', art: 'fan', label: 'المروحة', x: 285, y: 615, w: 195, h: 255, pins: { '+': [60, 255], '-': [135, 255] } },
    dht: { pad: 30, live: [105, 54], zone: 'face', art: 'dht', label: 'حساس DHT22', x: 1290, y: 45, w: 210, h: 240, pins: { VCC: [30, 240], DATA: [105, 240], GND: [180, 240] } },
    buzzer: { pad: 30, live: [82, 54], zone: 'face', art: 'buzzer', label: 'البزر', x: 1560, y: 45, w: 165, h: 240, pins: { '+': [45, 240], '-': [120, 240] } },
    r_heat: { zone: 'face', art: 'resistor', label: 'مقاومة 220Ω', x: 1290, y: 375, w: 180, h: 105, pins: res },
    led_heat: { live: [58, 154], zone: 'face', art: 'led', color: '#ff8a1f', label: 'ليد السخان', x: 1530, y: 360, w: 210, h: 165, pins: led },
    r_alarm: { zone: 'face', art: 'resistor', label: 'مقاومة 220Ω', x: 1290, y: 570, w: 180, h: 105, pins: res },
    led_alarm: { live: [58, 154], zone: 'face', art: 'led', color: '#ff3b30', label: 'ليد الإنذار', x: 1530, y: 555, w: 210, h: 165, pins: led },
    btn_menu: { zone: 'face', art: 'button', color: '#2f6fd6', cap: 'MENU', label: 'زر MENU', x: 1260, y: 765, w: 150, h: 150, pins: btn },
    btn_minus: { zone: 'face', art: 'button', color: '#46555a', cap: '−', label: 'زر الناقص', x: 1425, y: 765, w: 150, h: 150, pins: btn },
    btn_plus: { zone: 'face', art: 'button', color: '#46555a', cap: '+', label: 'زر الزائد', x: 1590, y: 765, w: 150, h: 150, pins: btn },
    cloud: { live: [127, 192], zone: 'net', art: 'cloud', label: 'Cloudflare', x: 1845, y: 75, w: 255, h: 210, pins: {} },
    phone: { live: [127, 292], zone: 'net', art: 'phone', label: 'الموبايل', x: 1845, y: 450, w: 255, h: 330, pins: {} },
  };
  const rail = { y: 1050, x1: 30, x2: 1755, from: 'adapter.-', label: 'خط الأرضي المشترك GND' };
  const order = ['w2','w10','w15','w23','w24','w20','w13','w17','w7','w1','w8','w32','w22','w9','w3','w14','w29','w11','w30','w34','w6','w18','w31','w16','w21','w5','w25','w33','w12','w26','w27','w28','w4','w19'];   // found by search: fewest crossings
  const links = [                                     // WiFi, one per CIRCUIT.links entry
    { d: 'M840 75V-60H1885V126', lx: 1410, ly: -76 },
    { d: 'M1912 505V204', lx: 2016, ly: 355 },
  ];
  const view = { x: -8, y: -108, w: 2131, h: 1204 };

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
    for (const p of data.parts) for (const n of p.pins) if (!wires.some((w) => w.from === p.id + '.' + n || w.to === p.id + '.' + n)) { const [x, y] = pinXY(p.id + '.' + n); box(x - 45, y, 90, 30); }   // room for "not used"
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
            const e = c + D[k][0] + D[k][1] * W, x = e % W, y = (e / W) | 0; if (x < 1 || x > W - 2 || y < 3 || y > H - 2) continue;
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
