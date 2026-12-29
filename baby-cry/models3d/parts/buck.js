// LM2596 DC-DC step-down module, 43 x 21 mm, IN left, OUT right. Board top = z 0 while building; everything is built Z-up.
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { THREE, mat, mesh, box, cyl, tube, extrude, decal, group, explode } from '../kit.js';
export const view = { az: 0, el: 12 };
const F = '"Arial Narrow","Liberation Sans Narrow",Arial,"Liberation Sans",sans-serif', PI = Math.PI;

// Rounded-rectangle ring (a circle when w = h = 2r) and a skin over a list of rings, bottom to top on the outside, then down the inside.
const rr = (w, h, r, z, k = 5, x = 0, y = 0) => { const p = []; r = Math.min(r, w / 2, h / 2); for (let c = 0; c < 4; c++) for (let j = 0; j <= k; j++) { const a = (c + j / k) * PI / 2, sx = c === 0 || c === 3 ? 1 : -1, sy = c < 2 ? 1 : -1; p.push([x + sx * (w / 2 - r) + Math.cos(a) * r, y + sy * (h / 2 - r) + Math.sin(a) * r, z]); } return p; };
const loft = (rings, crease = 0.6) => { rings = rings.map((q) => (Math.hypot(q[0][0] - q[q.length >> 1][0], q[0][1] - q[q.length >> 1][1]) < 0.02 ? q.map(() => [(q[0][0] + q[q.length >> 1][0]) / 2, (q[0][1] + q[q.length >> 1][1]) / 2, q[0][2]]) : q));
  const n = rings[0].length, P = rings.flat(), pos = P.flat(), idx = [], far = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1], P[a][2] - P[b][2]) > 1e-5, tri = (a, b, c) => far(a, b) && far(b, c) && far(a, c) && idx.push(a, b, c);   // closing rings shrink to one point; empty triangles are dropped
  for (let a = 0; a < rings.length - 1; a++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = a * n; tri(A + i, A + j, A + n + j); tri(A + i, A + n + j, A + n + i); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return toCreasedNormals(g, crease); };
const turn = (prof, k = 12) => loft(prof.map(([r, z]) => rr(2 * r + 1e-4, 2 * r + 1e-4, r + 5e-5, z, k)));
// Concave solder joint around a w x h foot
const fillet = (w, h, spread, top) => loft([rr(w + 2 * spread, h + 2 * spread, spread, 0.02, 3), rr(w + spread * 1.1, h + spread * 1.1, spread * 0.6, top * 0.28, 3), rr(w + spread * 0.4, h + spread * 0.4, spread * 0.3, top * 0.65, 3), rr(w, h, 0.05, top, 3), rr(0.01, 0.01, 0.005, top, 3)], 1.2);
// Flat strip of width w following a path in the (y, z) plane, thickness t
const strip = (path, w, t) => { const s = new THREE.Shape(), L = [], R = []; path.forEach((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * t / 2, ny = (b[0] - a[0]) / d * t / 2; L.push([p[0] + nx, p[1] + ny]); R.unshift([p[0] - nx, p[1] - ny]); }); [...L, ...R].forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); const g = extrude(s, w - 0.06, 0.03); g.translate(0, 0, -(w - 0.06) / 2); g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); return g; };
const txt = (x, s, px, py, size, o = {}) => { x.save(); x.translate(px, py); if (o.rot) x.rotate(o.rot); x.scale(o.sx || 1, 1); x.font = `${o.w || 'bold'} ${size}px ${F}`; x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 0); x.restore(); };

const W = 43, H = 21, T = 1.6, PADS = { 'IN+': [-19.3, 8.2], 'IN-': [-19.3, -8.2], 'OUT+': [19.3, 8.2], 'OUT-': [19.3, -8.2] }, HOLES = [[-14.2, 8], [14.2, -8]];
const AT = { cin: [-16.5, 0.4], cout: [16.8, 1.3], chip: [-6.3, 0.6], coil: [6.9, -1.6], pot: [6.6, 7.3], diode: [0.25, -2.2], led: [3.6, -8.8], r1: [7.2, -8.8], r2: [-1.2, 8.6], r3: [-12.1, -8.8], c1: [10.4, -8.8] };

function board(M) {
  const s = new THREE.Shape(), r = 0.5, a = W / 2, b = H / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const hole = (x, y, q) => { const h = new THREE.Path(); h.absarc(x, y, q, 0, 2 * PI, true); s.holes.push(h); };
  Object.values(PADS).forEach((p) => hole(...p, 0.62)); HOLES.forEach((p) => hole(...p, 1.5));
  const g = group(mesh(extrude(s, T, 0), [mat.pcb(0x0b3f9e), mat.matte(0x5d7f8e, 0.7)], 0, 0, -T));
  const K = 34, paint = (back) => (x) => {
    const X = (v) => ((back ? -v : v) + W / 2) * K, Y = (v) => (H / 2 - v) * K, m = (v) => v * K;
    const poly = (c, pts) => { x.fillStyle = c; x.strokeStyle = c; x.lineWidth = m(0.5); x.lineJoin = 'round'; x.beginPath(); pts.forEach((p) => x.lineTo(X(p[0]), Y(p[1]))); x.closePath(); x.fill(); x.stroke(); };
    const via = (vx, vy, q = 0.32) => { x.fillStyle = '#5f8fe0'; x.beginPath(); x.arc(X(vx), Y(vy), m(q), 0, 7); x.fill(); x.fillStyle = '#04163f'; x.beginPath(); x.arc(X(vx), Y(vy), m(q * 0.48), 0, 7); x.fill(); };
    x.fillStyle = '#07348c'; x.beginPath(); x.roundRect(m(0.06), m(0.06), m(W - 0.12), m(H - 0.12), m(0.45)); x.fill(); const cu = '#0d49b4';
    if (!back) {
      poly(cu, [[-20.8, 9.8], [-12, 9.8], [-12, 5.2], [-11.6, -2], [-9.8, -5], [-10.4, -7.4], [-13, -2.2], [-20.8, -1]]); poly(cu, [[-20.8, -9.8], [-12, -9.8], [-7.2, -9.8], [-5.6, -8], [-5.6, -5.4], [-12.6, -5.2], [-20.8, -5.2]]);
      poly(cu, [[-11, 9.8], [-2.8, 9.8], [-0.6, 7], [-0.6, 0.4], [-11, 0.4]]); poly(cu, [[-1.4, -4], [1.2, -4.2], [3.2, -7], [4.6, -7], [4.6, 0], [-0.4, 0]]); poly(cu, [[12.6, 9.8], [20.8, 9.8], [20.8, 3], [12.4, 3], [9.6, -7], [8.2, -7], [10.4, 4.4]]); poly(cu, [[12.6, -9.8], [20.8, -9.8], [20.8, -0.6], [13.6, -0.6], [12.4, -5.6]]);
      for (let i = 0; i < 6; i++) { via(-20.2 + i * 1.15 * (i > 0) + (i > 0 ? 4 : 0), -6.1); }
      x.strokeStyle = cu; x.lineWidth = m(0.45); x.beginPath(); [[-2.9, -7], [-1.6, -9.6], [6, -9.9], [11.6, -9.9], [12.4, -9]].forEach((p) => x.lineTo(X(p[0]), Y(p[1]))); x.stroke(); x.beginPath(); [[-1.8, 8.6], [1, 9.9], [11.8, 9.9]].forEach((p) => x.lineTo(X(p[0]), Y(p[1]))); x.stroke();
    } else {
      poly(cu, [[-20.8, 9.8], [-12.2, 9.8], [-12.2, 5.4], [-16, 4], [-20.8, 4]]); poly(cu, [[-20.8, -9.8], [11.4, -9.8], [11.4, -6], [20.8, -5.6], [20.8, 3.6], [12, 3.6], [8, 9.8], [-11, 9.8], [-11, 4.6], [-15.4, 2.8], [-20.8, 2.8]]); poly(cu, [[13.2, 9.8], [20.8, 9.8], [20.8, 5], [13.6, 5]]);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) via(-10.3 + i * 1.6, 8.2 - j * 1.6, 0.36); for (let i = 0; i < 7; i++) via(-16 + i * 1.1, -6.1);
    }
    x.fillStyle = x.strokeStyle = '#f4f7fb'; x.lineWidth = m(0.17); x.lineJoin = 'miter';
    const line = (...p) => { x.beginPath(); p.forEach((q) => x.lineTo(X(q[0]), Y(q[1]))); x.stroke(); }, rect = (c, w, h) => x.strokeRect(X(c[0]) - m(w / 2), Y(c[1]) - m(h / 2), m(w), m(h));
    const S = (t, px, py, q, o) => txt(x, t, X(px), Y(py), m(q), o);
    if (!back) {
      S('IN+', -19.3, 5.7, 1.75); S('IN-', -15.9, -8.3, 1.6); S('OUT+', 15.1, 8.3, 1.7); S('OUT-', 19.2, -5.75, 1.75);
      for (const c of [AT.cin, AT.cout]) rect(c, 9.1, 9.1); rect(AT.coil, 10.7, 10.7); rect(AT.pot, 10, 5.3); rect(AT.diode, 3.1, 6.2); for (const n of ['led', 'r1', 'r2', 'r3', 'c1']) rect(AT[n], 3, 1.5);
      S('+', AT.cin[0] + 3.2, 5.6, 1.7); S('LM2596', -6.3, -9.35, 1.3);
    } else { S('IN+', -19.2, 5.5, 1.8); S('IN-', -15.7, -8.3, 1.8); S('OUT+', 15.3, 8.3, 1.8); S('OUT-', 18.9, -5.5, 1.8); S('DC-DC STEP DOWN', 6.2, 0.2, 1.7); S('LM2596S', 6.2, 3, 2.3); S('IN 4.5-40V  OUT 1.25-37V', 3, -4, 1.25); x.lineWidth = m(0.45); line([10, -7.8], [0, -7.8]); line([8.6, -7], [10, -7.8], [8.6, -8.6]); }
    x.globalCompositeOperation = 'destination-out'; const cut = (p, q) => { x.beginPath(); x.arc(X(p[0]), Y(p[1]), m(q), 0, 7); x.fill(); }; Object.values(PADS).forEach((p) => cut(p, 1)); HOLES.forEach((p) => cut(p, 1.53)); x.globalCompositeOperation = 'source-over';
    x.strokeStyle = '#f4f7fb'; x.lineWidth = m(0.16); if (!back) HOLES.forEach((p) => { x.beginPath(); x.arc(X(p[0]), Y(p[1]), m(2.05), 0, 7); x.stroke(); });
  };
  for (const back of [false, true]) { const d = decal(W, H, paint(back), { ppm: K }); d.material = new THREE.MeshPhysicalMaterial({ map: d.material.map, transparent: true, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 }); d.position.z = back ? -T - 0.02 : 0.02; if (back) d.rotation.y = PI; g.add(d); }
  const pad = loft([rr(1.24, 1.24, 0.62, -T - 0.07, 6), rr(2.9, 2.9, 0.5, -T - 0.07, 6), rr(3, 3, 0.55, -T - 0.02, 6), rr(3, 3, 0.55, -T, 6)]), top = loft([rr(3, 3, 0.55, 0, 6), rr(3, 3, 0.55, 0.05, 6), rr(2.9, 2.9, 0.5, 0.1, 6), rr(1.5, 1.5, 0.75, 0.1, 6), rr(1.24, 1.24, 0.62, 0.02, 6), rr(1.24, 1.24, 0.62, -T - 0.07, 6)]);
  Object.values(PADS).forEach((p) => g.add(mesh(pad, M.tin, ...p, 0), mesh(top, M.tin, ...p, 0)));
  return g;
}

// Ribbon rolled in a spiral: r0 + pitch per turn, from angle a0 to a1
function spiral(r0, pitch, a0, a1, th, z0, z1) {
  const n = Math.ceil((a1 - a0) / 0.19), pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, r = r0 + pitch * a / (2 * PI); for (const [q, z] of [[r + th, z0], [r + th, z1], [r, z1], [r, z0]]) pos.push(Math.cos(a) * q, Math.sin(a) * q, z); }
  for (let i = 0; i < n; i++) for (let e = 0; e < 4; e++) { const a = i * 4 + e, b = i * 4 + (e + 1) % 4; idx.push(a, a + 4, b + 4, a, b + 4, b); }
  const L = n * 4; idx.push(0, 1, 2, 0, 2, 3, L, L + 2, L + 1, L, L + 3, L + 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return toCreasedNormals(g, 0.5);
}
function capacitor(M, lines, dx) {
  const can = group(mesh(turn([[3.75, 1.35], [3.95, 1.4], [3.98, 1.7], [3.98, 2.2], [3.82, 2.42], [3.7, 2.65], [3.82, 2.88], [3.98, 3.1], [4, 3.4], [4, 9.75], [3.94, 10], [3.8, 10.15], [3.6, 10.2], [0, 10.2]], 14), M.alu), mesh(turn([[0, 9.95], [3.75, 9.95], [3.8, 3.2], [3.55, 2.65], [3.75, 2.2], [3.75, 1.35]].reverse().map(([r, z]) => [r, z]).reverse(), 14), M.aluIn));
  const top = decal(7.5, 7.5, (x, w) => {
    const c = w / 2, k = w / 7.5; x.save(); x.beginPath(); x.arc(c, c, 3.62 * k, 0, 7); x.clip(); x.fillStyle = '#131416'; x.fillRect(0, 0, 1.55 * k, w); x.restore();
    const cut = (a, b, o, s) => { x.strokeStyle = s; x.lineWidth = 0.09 * k; x.beginPath(); x.moveTo(c + a[0] * k + o, c + a[1] * k + o); x.lineTo(c + b[0] * k + o, c + b[1] * k + o); x.stroke(); };
    for (const [o, s] of [[0.09 * k, 'rgba(255,255,255,.75)'], [0, 'rgba(50,54,60,.6)']]) { cut([0, -2.9], [0, 2.9], o, s); cut([0, 0], [2.3, -1.9], o, s); cut([0, 0], [2.3, 1.9], o, s); }
    x.fillStyle = '#141518'; lines.forEach((s, i) => txt(x, s, c + 0.55 * k, c + (i * 1.55 - 1.55) * k, 1.42 * k));
  }, { ppm: 60, rough: 0.5 }); top.position.z = 10.23; can.add(top);
  // Black base with two cut corners on the + side, bung, legs
  const s = new THREE.Shape(); [[-4.05, -4.15], [3, -4.15], [4.15, -3], [4.15, 3], [3, 4.15], [-4.05, 4.15]].forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p)));
  const base = group(mesh(extrude(s, 0.95, 0.08), M.blackPl, 0, 0, 0.2), mesh(turn([[3.3, 1.2], [3.42, 1.4], [3.42, 2.9], [3.2, 3.05], [0, 3.05]]), M.rubber)); for (const [x, y] of [[-3.55, -3.6], [-3.55, 3.6], [3.3, -3.05], [3.3, 3.05]]) base.add(mesh(turn([[0.55, 1.1], [0.5, 1.75], [0.35, 1.85], [0, 1.85]], 3), M.blackPl, x, y));
  for (const q of [-1, 1]) base.add(mesh(box(1.6, 0.75, 0.18, 0.06), M.tin, q * 3.75, 0, 0.14), mesh(box(0.16, 1.1, 1.5, 0.05), M.alu, q * 1.3, 0, 3.6));
  // The roll: etched anode foil, paper soaked in electrolyte, cathode foil; the outer ends are stepped so every layer shows
  const P = 0.36, E = 2 * PI * 7.12, roll = group(mesh(spiral(0.72, P, 0, E + 1.7, 0.07, 3.75, 9.2), M.anode), mesh(spiral(0.81, P, 0, E + 0.7, 0.09, 3.5, 9.5), M.paper), mesh(spiral(0.92, P, 0, E - 0.5, 0.06, 3.75, 9.2), M.cathode), mesh(spiral(0.99, P, 0, E - 1.7, 0.08, 3.5, 9.5), M.paper), mesh(cyl(0.7, 0.7, 5.6, 20), M.paper, 0, 0, 6.5, PI / 2));
  return group(explode(can, dx, 3, 27), explode(roll, dx, 1.5, 14), explode(base, dx, 0, 4));
}

function regulator(M) {   // TO-263-5, tab up, pins down
  const mold = group(mesh(loft([rr(9.7, 8.3, 0.12, 0.05, 2), rr(10.1, 8.7, 0.15, 1.9, 2), rr(10.1, 8.7, 0.15, 2.1, 2), rr(9.65, 8.25, 0.15, 4.3, 2), rr(9.45, 8.05, 0.12, 4.4, 2), rr(0.01, 0.01, 0.005, 4.4, 2)], 0.35), M.epoxy));
  const p = decal(9.2, 7.8, (x, w, h) => { const k = w / 9.2; x.fillStyle = '#d3d6d4'; txt(x, 'LM2596S', w / 2, 2.55 * k, 1.95 * k, { w: 'normal' }); txt(x, '-ADJ   P+', w / 2, 4.4 * k, 1.45 * k, { w: 'normal' }); txt(x, 'JM51AB', w / 2, 6 * k, 1.25 * k, { w: 'normal' }); }, { ppm: 60 }); p.position.set(0, 0, 4.43); mold.add(p);
  mold.add(mesh(turn([[0.62, 4.405], [0.55, 4.41], [0.5, 4.405]], 6), M.epoxyDk, -3.9, -3.2), mesh(cyl(0.5, 0.5, 0.01, 24), M.epoxyDk, -3.9, -3.2, 4.402, PI / 2));
  const lf = new THREE.Group(), t = new THREE.Shape(); [[-5, -3.6], [5, -3.6], [5, 4.55], [4.35, 4.75], [4.35, 5.55], [4, 5.9], [-4, 5.9], [-4.35, 5.55], [-4.35, 4.75], [-5, 4.55]].forEach((q, i) => (i ? t.lineTo(q[0] * 0.97, q[1]) : t.moveTo(q[0] * 0.97, q[1]))); lf.add(mesh(extrude(t, 1.12, 0.07), M.tin, 0, 0, 0.1));
  const pin = strip([[-3.7, 2.35], [-5.0, 2.35], [-5.45, 2.24], [-5.72, 1.9], [-6.02, 0.72], [-6.25, 0.34], [-6.65, 0.2], [-8.0, 0.2]], 0.82, 0.38), paddle = box(1.25, 0.9, 0.36, 0.08);
  for (let i = -2; i <= 2; i++) lf.add(mesh(pin, M.tin, i * 1.7), mesh(paddle, M.tin, i * 1.7, -3.65, 2.35)); lf.add(mesh(box(0.8, 0.5, 1.3, 0.05), M.tin, 0, -3.35, 1.8));
  lf.add(mesh(box(4.7, 3.5, 0.06, 0.02), M.solder, 0, 0.7, 1.32), mesh(box(4.3, 3.1, 0.32, 0.02), M.die, 0, 0.7, 1.5)); const d = decal(4.24, 3.04, (x, w, h) => { x.fillStyle = '#39415c'; x.fillRect(0, 0, w, h); const c = ['#6d7b9e', '#8a6f8d', '#5b8a94', '#a08a5c']; x.fillStyle = '#98a4bd'; x.fillRect(w * 0.05, h * 0.06, w * 0.52, h * 0.6); x.strokeStyle = '#59657f'; x.lineWidth = 2; for (let i = 1; i < 14; i++) { x.beginPath(); x.moveTo(w * 0.05, h * (0.06 + i * 0.043)); x.lineTo(w * 0.57, h * (0.06 + i * 0.043)); x.stroke(); } for (let i = 0; i < 24; i++) { x.fillStyle = c[i % 4]; x.fillRect(w * (0.61 + (i % 4) * 0.09), h * (0.07 + (i >> 2) * 0.1), w * 0.075, h * (0.045 + (i * 7 % 5) * 0.009)); } x.fillStyle = '#e8d9a4'; for (let i = 0; i < 5; i++) x.fillRect(w * (0.09 + i * 0.19), h * 0.78, w * 0.08, h * 0.13); }, { ppm: 70, rough: 0.3, metal: 0.3 }); d.position.set(0, 0.7, 1.68); lf.add(d);
  for (let i = -2; i <= 2; i++) { const a = [i * 0.81, -0.35, 1.68], b = [i * 1.7, -3.55, 2.54]; lf.add(mesh(tube([a, [a[0], a[1] - 0.25, 2.7], [(a[0] + b[0]) / 2, -1.9, 3.35], [b[0], b[1] + 0.35, 2.95], b], 0.075, 16), M.alu)); }
  const g = group(explode(mold, -3, 13, 14), explode(lf, 0, 1, 5)), feet = group(mesh(fillet(8.6, 1.4, 0.45, 0.8), M.solder, 0, 5.35)); for (let i = -2; i <= 2; i++) feet.add(mesh(fillet(0.8, 1.7, 0.2, 0.34), M.solder, i * 1.7, -7.3)); g.add(feet); return g;
}

function inductor(M) {
  const S = 10.1, shield = group(mesh(loft([rr(8.5, 8.5, 4.25, 0.5, 9), rr(S, S, 2.1, 0.5, 9), rr(S, S, 2.1, 5.15, 9), rr(S - 0.35, S - 0.35, 2, 5.35, 9), rr(8.75, 8.75, 4.375, 5.35, 9), rr(8.5, 8.5, 4.25, 5.2, 9), rr(8.5, 8.5, 4.25, 0.5, 9)]), M.ferrite));
  const drum = group(mesh(turn([[0, 0.55], [3.85, 0.55], [3.95, 0.65], [3.95, 1.25], [3.85, 1.35], [1.9, 1.35], [1.9, 4.2], [3.85, 4.2], [3.95, 4.3], [3.95, 5.05], [3.8, 5.2], [0, 5.2]]), M.ferrite2)), n = 5, h = []; for (let i = 0; i <= n * 26; i++) { const a = i / 26 * 2 * PI; h.push([Math.cos(a) * 3.28, Math.sin(a) * 3.28, 1.64 + 2.28 * i / (n * 26)]); }
  drum.add(mesh(cyl(3.1, 3.1, 2.8, 36), M.copper, 0, 0, 2.77, PI / 2), mesh(tube(h, 0.235, 190), M.copper));
  const d = decal(6.4, 3.2, (x, w, hh) => { x.fillStyle = '#eef0ee'; txt(x, '330', w / 2, hh / 2, hh * 0.92); }, { ppm: 60 }); d.position.z = 5.23; drum.add(d);
  const glue = mesh(turn([[3.9, 4.7], [3.93, 5.08], [4.3, 5.08], [4.32, 4.7]]), M.glue); shield.add(glue);
  const base = group(mesh(loft([rr(9.4, 9.4, 1.9, 0.1, 4), rr(9.4, 9.4, 1.9, 0.48, 4), rr(0.01, 0.01, 0.005, 0.48, 4)]), M.blackPl)); for (const q of [-1, 1]) base.add(mesh(box(3, 1.2, 0.3, 0.08), M.tin, 0, q * 4.75, 0.2), mesh(box(2.6, 0.2, 1.5, 0.06), M.tin, 0, q * 5.13, 0.85), mesh(fillet(2.8, 0.7, 0.35, 0.7), M.solder, 0, q * 5.05));
  return group(explode(shield, -4, -21, 14), explode(drum, -4, -11, 9), base);
}

function trimmer(M) {   // 3296W: 25-turn, screw on top
  const shell = group(mesh(loft([rr(8.5, 3.8, 0.1, 0.3, 3), rr(9.5, 4.8, 0.2, 0.3, 3), rr(9.5, 4.8, 0.2, 9.75, 3), rr(9.2, 4.5, 0.18, 10, 3), rr(0.01, 0.01, 0.005, 10, 3)], 0.5), M.blue), mesh(loft([rr(0.01, 0.01, 0.005, 9.1, 3), rr(8.5, 3.8, 0.1, 9.1, 3), rr(8.5, 3.8, 0.1, 0.3, 3)]), M.blue), mesh(cyl(1.28, 1.28, 0.02, 28), M.hole, -3.15, 0.75, 10.01, PI / 2));
  for (const q of [-1, 1]) { const d = decal(8.6, 6, (x, w, h) => { x.fillStyle = '#f2f5fa'; txt(x, 'W103', w / 2, h * 0.32, h * 0.42); txt(x, '3296', w / 2, h * 0.74, h * 0.3); }, { ppm: 40 }); d.position.set(0, q * 2.43, 5.3); d.rotation.x = -q * PI / 2; shell.add(d); }
  const X = -3.15, Y = 0.75, hx = []; for (let i = 0; i <= 160; i++) { const a = i / 16 * 2 * PI; hx.push([X + Math.cos(a) * 0.62, Y + Math.sin(a) * 0.62, 1.4 + i / 160 * 6.6]); }
  const half = new THREE.Shape(); half.absarc(0, 0, 1.08, 0.2, PI - 0.2); const hg = extrude(half, 0.42, 0.05);
  const screw = group(mesh(cyl(0.6, 0.6, 8.6, 20), M.brass, X, Y, 5.1, PI / 2), mesh(tube(hx, 0.13, 240), M.brass), mesh(turn([[1.13, 9.3], [1.13, 10.2], [0, 10.2]], 7), M.brass, X, Y), mesh(hg, M.brass, X, Y, 10.22, 0, 0, 0.5), mesh(hg, M.brass, X, Y, 10.22, 0, 0, 0.5 + PI));
  const plate = group(mesh(box(8.2, 0.6, 7.6, 0.08), M.ceramic, 0, -1.4, 4.7)), tr = decal(8, 7.4, (x, w, h) => { const k = w / 8; x.fillStyle = '#23201f'; x.fillRect(2.2 * k, 0.7 * k, 1.5 * k, 6 * k); x.fillStyle = '#c3c8cb'; x.fillRect(5 * k, 0.7 * k, 0.9 * k, 6 * k); x.fillRect(1.7 * k, 0.4 * k, 2.4 * k, 0.6 * k); x.fillRect(1.7 * k, 6.3 * k, 2.4 * k, 0.6 * k); }, { ppm: 40 }); tr.position.set(0, -1.08, 4.7); tr.rotation.x = -PI / 2; plate.add(tr);
  plate.add(mesh(box(8.4, 3.7, 0.7, 0.1), M.potting, 0, 0, 0.7)); for (const q of [-1, 0, 1]) plate.add(mesh(cyl(0.25, 0.25, 4, 12), M.tin, q * 2.54, q ? -0.6 : 0.9, -0.9, PI / 2));
  const slide = group(mesh(box(2, 1.7, 1.5, 0.15), M.white, X, Y, 4.6), mesh(box(6, 0.5, 1.1, 0.12), M.white, -0.6, -0.1, 4.6), mesh(box(5, 0.12, 0.5, 0.04), M.copper, -0.4, -0.6, 4.6), mesh(cyl(0.22, 0.22, 0.3, 10), M.copper, 1.45, -0.85, 4.6), mesh(cyl(0.22, 0.22, 0.3, 10), M.copper, -1.05, -0.85, 4.6));
  const joints = new THREE.Group(); for (const q of [-1, 0, 1]) joints.add(mesh(turn([[0, -2.8], [0.26, -2.75], [0.34, -2.3], [0.6, -1.85], [0.95, -1.62]], 5), M.solder, q * 2.54, q ? -0.6 : 0.9));
  return group(explode(shell, 3, 26, 5), explode(plate, 3, 7, 5), explode(screw, -1.5, 14, 5), explode(slide, 3, 12, 5), joints);
}

function chip2(M, body, label, h = 0.5) {   // 0805 resistor or capacitor
  const g = group(mesh(box(1.45, 1.22, h, 0.04), body, 0, 0, h / 2 + 0.06)), e = box(0.36, 1.26, h + 0.05, 0.05), f = fillet(0.4, 1.15, 0.25, h * 0.75); for (const q of [-1, 1]) g.add(mesh(e, M.tin, q * 0.84, 0, h / 2 + 0.06), mesh(f, M.solder, q * 0.95, 0));
  if (label) { const d = decal(1.3, 1.1, (x, w, H2) => { x.fillStyle = '#f0f0ec'; txt(x, label, w / 2, H2 / 2, H2 * 0.72); }, { ppm: 80 }); d.position.z = h + 0.09; g.add(d); } return g;
}
function diode(M) {   // SS34 in SMA, cathode band up
  const b = group(mesh(loft([rr(2.4, 4, 0.1, 0.2, 2), rr(2.65, 4.3, 0.12, 1.1, 2), rr(2.65, 4.3, 0.12, 1.25, 2), rr(2.35, 3.95, 0.12, 2.2, 2), rr(2.2, 3.8, 0.1, 2.28, 2), rr(0.01, 0.01, 0.005, 2.28, 2)], 0.35), M.epoxy)), d = decal(2.2, 3.8, (x, w, h) => { x.fillStyle = '#dfe2e0'; x.fillRect(0, h * 0.06, w, h * 0.13); txt(x, 'SS34', w * 0.52, h * 0.61, w * 0.56, { rot: -PI / 2, sx: 0.95 }); }, { ppm: 70 }); d.position.z = 2.31; b.add(d);
  const leg = strip([[1.7, 1.18], [2.2, 1.18], [2.42, 1.0], [2.46, 0.4], [2.35, 0.16], [1.5, 0.14]], 1.45, 0.2), lf = group(mesh(leg, M.tin), mesh(leg, M.tin, 0, 0, 0, 0, 0, PI), mesh(box(1.4, 3, 0.18, 0.04), M.tin, 0, 0.6, 1.14), mesh(box(1.5, 1.5, 0.25, 0.03), M.die, 0, 0.6, 1.36), mesh(box(1, 2.6, 0.16, 0.04), M.copper, 0, -0.7, 1.58));
  const f = new THREE.Group(); for (const q of [-1, 1]) f.add(mesh(fillet(1.5, 0.6, 0.35, 0.6), M.solder, 0, q * 2.4)); return group(explode(b, -8, -15, 6), explode(lf, -5, -9, 3), f);
}

export function build() {
  const M = { tin: mat.metal(0xe3e6e8, 0.3), solder: mat.solder(), alu: mat.metal(0xd2d5d8, 0.32), aluIn: mat.metal(0xa9adb0, 0.5), blackPl: mat.plastic(0x141517, 0.5), rubber: mat.matte(0x1d1c1c), anode: mat.metal(0x7b8288, 0.6), cathode: mat.metal(0xe0e3e6, 0.35), paper: mat.matte(0xcda872), epoxy: mat.matte(0x1b1c1f, 0.62), epoxyDk: mat.matte(0x101113, 0.4), die: mat.metal(0x596079, 0.3), ferrite: mat.matte(0x2b2c2f, 0.6), ferrite2: mat.matte(0x35363a, 0.55), glue: mat.matte(0x0c0c0d, 0.35), copper: mat.copper(), blue: mat.plastic(0x1450b8, 0.36), hole: mat.matte(0x071a40), brass: mat.metal(0xd9ab48, 0.28), ceramic: mat.matte(0xf0ede6, 0.7), potting: mat.matte(0x27406f, 0.6), white: mat.plastic(0xe9e9e4), res: mat.matte(0x17181a, 0.5), mlcc: mat.plastic(0xb08a5c, 0.5) };
  for (const m of [M.anode, M.cathode, M.paper]) Object.assign(m, { polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 3 });   // the foils are seen edge-on: keeps them from sparkling through the can
  const put = (o, [x, y]) => { o.position.x += x; o.position.y += y; return o; }, g = group(board(M));
  g.add(put(capacitor(M, ['100uF', '50V', 'RVT'], -12), AT.cin), put(capacitor(M, ['220uF', '35V', 'RVT'], 15), AT.cout), put(regulator(M), AT.chip), put(inductor(M), AT.coil), put(trimmer(M), AT.pot), put(diode(M), AT.diode));
  g.add(put(chip2(M, M.res, '102'), AT.r1), put(chip2(M, M.res, '331'), AT.r2), put(chip2(M, M.mlcc, '', 0.8), AT.r3), put(chip2(M, M.mlcc, '', 0.8), AT.c1));
  // Red 0805 LED
  const lens = new THREE.MeshPhysicalMaterial({ color: 0xe8a9a0, emissive: 0xff1c08, emissiveIntensity: 0, roughness: 0.2, clearcoat: 1 }), led = group(mesh(box(2.2, 1.25, 0.4, 0.05), M.white, 0, 0, 0.28), mesh(loft([rr(1.4, 1.2, 0.1, 0.46, 3), rr(1.25, 1.05, 0.15, 0.9, 3), rr(1.05, 0.85, 0.15, 1, 3), rr(0.01, 0.01, 0.005, 1, 3)]), lens)); for (const q of [-1, 1]) led.add(mesh(box(0.4, 1.28, 0.44, 0.05), M.tin, q * 0.98, 0, 0.3), mesh(fillet(0.4, 1.1, 0.25, 0.35), M.solder, q * 1.1, 0));
  const halo = decal(3.3, 3.3, (x, w) => { const r = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,90,60,.95)'); r.addColorStop(0.25, 'rgba(255,40,20,.5)'); r.addColorStop(1, 'rgba(255,30,10,0)'); x.fillStyle = r; x.fillRect(0, 0, w, w); }, { ppm: 40 }); halo.renderOrder = 5; halo.material = new THREE.MeshBasicMaterial({ map: halo.material.map, transparent: true, depthWrite: false }); halo.position.z = 1.05; halo.castShadow = halo.receiveShadow = false; halo.visible = false; led.add(halo); g.add(put(led, AT.led));
  const Z = -4; g.position.z = Z;
  return { group: group(g), anchors: Object.fromEntries(Object.entries(PADS).map(([n, p]) => [n, [...p, Z + 0.1]])), set({ on } = {}) { if (on === undefined) return; lens.emissiveIntensity = on ? 2.6 : 0; lens.color.set(on ? 0xff2a14 : 0xe8a9a0); halo.visible = !!on; } };
}
