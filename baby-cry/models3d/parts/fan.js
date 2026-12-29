// 12 V brushless DC axial fan, 50 x 50 x 15 mm. Front (open, intake) side at +Z, struts and motor base at the back; rotor axis = Z through (0, 0)
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE, mat, mesh, cyl, tube, lathe, decal, group, explode } from '../kit.js';
export const view = { az: 0, el: 0 };                       // must stay 0/0: the rotor picture is spun in 2D
const box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 1, r);
const HP = Math.PI / 2, TAU = Math.PI * 2;
// extrusion that keeps the drawn outline (bevel cut inwards), from z0 to z0 + d
const ext = (s, z0, d, bevel = 0.25, n = 16) => new THREE.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: n }).translate(0, 0, z0 + bevel);
const turn = (pts, n = 72) => lathe(pts, n).rotateX(HP);     // [radius, z] profile around Z (list the points so that the skin faces outwards)
const hole = (s, x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, TAU, true); s.holes.push(p); return s; };
const disc = (r, r0 = 0, x = 0, y = 0) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, TAU, false); return r0 ? hole(s, x, y, r0) : s; };
const square = (w, r) => { const s = new THREE.Shape(), a = w / 2, b = a - r; s.moveTo(-b, -a); s.lineTo(b, -a); s.absarc(b, -b, r, -HP, 0); s.lineTo(a, b); s.absarc(b, b, r, 0, HP); s.lineTo(-b, a); s.absarc(-b, b, r, HP, Math.PI); s.lineTo(-a, -b); s.absarc(-b, -b, r, Math.PI, 1.5 * Math.PI); return s; };

// One blade: airfoil sections on cylinders of growing radius, pitch falling from root to tip, tips swept forward
function bladeGeo() {
  const U = 18, V = 16, r0 = 11.6, r1 = 22.75, P = [], I = [];
  for (let j = 0; j <= V + 1; j++) {
    const v = Math.min(1, j / V), r = r0 + (r1 - r0) * v + (j > V ? 0.12 : 0), k = 1 - 0.16 * Math.max(0, (v - 0.72) / 0.28) ** 2.4;
    const span = (0.93 - 0.05 * v) * k, sweep = 0.1 * v + 0.3 * v * v, high = (8.6 - 1.7 * v) * k, chord = Math.hypot(span * r, high), nx = -high / chord, nz = span * r / chord;
    for (let i = 0; i < 2 * U; i++) {
      const s = i <= U ? 1 : -1, u = 0.5 - 0.5 * Math.cos(Math.PI * i / U), t = (0.16 + 0.42 * Math.sqrt(4 * u * (1 - u)) + 0.5 * Math.exp(-v * 14)) * (j > V ? 0.02 : 1) * (i % U ? 1 : 0.0);
      const w = 0.9 * 4 * u * (1 - u) + s * t, x = (u - 0.5) * span * r + nx * w, z = 0.35 + (u - 0.5) * high + nz * w, a = sweep + x / r;
      P.push(Math.cos(a) * r, Math.sin(a) * r, z);
      if (j <= V) { const q = 2 * U, a0 = j * q + i, b0 = j * q + (i + 1) % q; I.push(a0, a0 + q, b0, b0, a0 + q, b0 + q); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// Enamelled wire wound on one stator arm (arm along +X): 3 layers
function coilGeo() {
  const pts = [], T = 9, w = 1.55, h = 2.65, S = 20;
  for (let L = 0; L < 3; L++) for (let i = 0; i < T * S - (L === 2 ? 2 * S : 0); i++) {
    const a = i / S * TAU, f = i / (T * S), o = L * 0.36, c = Math.cos(a), s = Math.sin(a), q = (v) => Math.sign(v) * Math.abs(v) ** 0.4;
    pts.push([L % 2 ? 6.45 - 2.75 * f : 3.7 + 2.75 * f + (L === 2 ? 0.25 : 0), q(c) * (w + o), q(s) * (h + o)]);
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 580, 0.19, 5);
}
const round = (x, W) => { x.beginPath(); x.arc(W / 2, W / 2, W / 2 - 1, 0, TAU); };
const line = (x, t, y, px, W, weight = 700) => { x.font = `${weight} ${Math.round(px * W)}px Arial, "Liberation Sans", sans-serif`; x.fillText(t, W / 2, y * W); };

export function build() {
  const black = mat.plastic(0x17191b, 0.52), rotorBlack = mat.plastic(0x2b2f34, 0.42), steel = mat.metal(0xb9bec2, 0.3), dark = mat.matte(0x0d0e0f), solder = mat.solder();

  // ---------- rotor ----------
  const rotor = new THREE.Group(); rotor.name = 'rotor';
  rotor.add(mesh(turn([[1.02, 5.2], [11.35, 5.2], [11.35, -4.3], [11.5, -4.45], [12.0, -4.45], [12.15, -4.3], [12.2, 5.1], [12.08, 5.62], [11.75, 6.02], [11.3, 6.2], [10.75, 6.2], [10.6, 6.05], [10.55, 5.85], [0, 5.85]], 84), rotorBlack));
  const bg = bladeGeo(); for (let i = 0; i < 7; i++) rotor.add(mesh(bg, rotorBlack, 0, 0, 0, 0, 0, i * TAU / 7));
  const sticker = decal(20.4, 20.4, (x, W) => {
    round(x, W); const g = x.createLinearGradient(0, 0, W, W); g.addColorStop(0, '#d3d7da'); g.addColorStop(0.5, '#bfc4c8'); g.addColorStop(1, '#cdd1d4'); x.fillStyle = g; x.fill();
    x.save(); x.clip(); x.fillStyle = '#123a7c'; x.fillRect(0, 0, W, W * 0.33); x.fillRect(0, W * 0.8, W, W * 0.2); x.restore();
    x.lineWidth = W * 0.012; x.strokeStyle = '#8d9398'; round(x, W); x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#e9edf0'; line(x, 'DC BRUSHLESS', 0.17, 0.082, W); line(x, 'FAN', 0.265, 0.09, W); x.fillStyle = '#14171a'; line(x, 'DC 12V  0.12A', 0.455, 0.128, W); line(x, 'MODEL 5015S', 0.595, 0.085, W, 400); line(x, '50 x 50 x 15 mm', 0.705, 0.075, W, 400); x.fillStyle = '#e9edf0'; line(x, 'BALL BEARING', 0.875, 0.055, W);
  }, { ppm: 44, rough: 0.42, metal: 0.25 }); sticker.position.z = 5.95; rotor.add(sticker);
  rotor.add(mesh(turn([[10.75, 5.1], [10.75, -4.1], [11.33, -4.1], [11.33, 5.1]]), steel));                                                   // steel flux ring, stays in the hub
  rotor.add(mesh(cyl(1, 1, 11, 24), steel, 0, 0, -0.3, HP), mesh(turn([[1, 3.2], [2, 3.4], [2.4, 5.3], [0, 5.3]], 32), rotorBlack));               // shaft and its boss
  const magnet = explode(group(mesh(turn([[9.15, 4.3], [9.0, 4.15], [9.0, -3.85], [9.15, -4], [10.55, -4], [10.7, -3.85], [10.7, 4.15], [10.55, 4.3], [9.15, 4.3]], 72), std(0x4a4644))), 0, 0, -38); rotor.add(magnet);
  explode(rotor, 0, 0, 122);

  // ---------- stator: laminated steel cross + 4 coils ----------
  const cross = new THREE.Shape(), R = 8.55, A = 0.62;
  for (let i = 0; i < 4; i++) { const c = i * HP, p = (r, a) => [Math.cos(c + a) * r, Math.sin(c + a) * r], arm = (x, y) => [Math.cos(c) * x - Math.sin(c) * y, Math.sin(c) * x + Math.cos(c) * y]; cross[i ? 'lineTo' : 'moveTo'](...arm(4.2, -1.1)); cross.lineTo(...arm(7, -1.1)); cross.lineTo(...p(7.75, -A)); cross.lineTo(...p(R, -A)); cross.absarc(0, 0, R, c - A, c + A, false); cross.lineTo(...p(7.75, A)); cross.lineTo(...arm(7, 1.1)); cross.lineTo(...arm(4.2, 1.1)); }
  hole(cross, 0, 0, 3.25); const lamG = ext(cross, 0, 0.5, 0.05, 8), stator = new THREE.Group(), iron = mat.metal(0x8f959a, 0.42);
  for (let i = 0; i < 8; i++) stator.add(mesh(lamG, iron, 0, 0, -1.75 + i * 0.5));
  const bob = mat.plastic(0xe8e4d6, 0.5), cu = mat.copper(), cg = coilGeo(), arm = box(3.7, 2.7, 4.9, 0.3), fl = box(0.35, 4.9, 7.1, 0.15);
  for (let i = 0; i < 4; i++) { const q = group(mesh(arm, bob, 5.05), mesh(fl, bob, 3.35), mesh(fl, bob, 6.95), mesh(cg, cu)); q.position.z = 0.25; q.rotation.z = i * HP; stator.add(q); }
  stator.add(mesh(turn([[3.25, 3.7], [3.25, -3.2], [4.1, -3.2], [4.1, 3.7], [3.25, 3.7]], 40), bob));
  for (const i of [0.5, 1.5, 2.5]) stator.add(mesh(cyl(0.28, 0.28, 2.4, 10), solder, Math.cos(i * HP) * 4.6, Math.sin(i * HP) * 4.6, -3.4, HP));   // terminal pins to the board
  explode(stator, 0, 0, 62);

  // ---------- driver board ----------
  const pcb = new THREE.Group(); pcb.add(mesh(ext(disc(10.4, 3.4), -5.6, 0.8, 0.06, 32), mat.pcb(0x14663a)));
  const art = decal(20.6, 20.6, (x, W) => { const k = W / 20.6, p = (r, a) => [W / 2 + Math.cos(a) * r * k, W / 2 - Math.sin(a) * r * k]; x.lineCap = 'round'; x.strokeStyle = '#2c8a55'; x.lineWidth = 0.55 * k;
    for (const [r, a, b] of [[4.6, 0.3, 2.2], [5.6, 2.4, 4.3], [9.3, 3.3, 4.4], [9.3, 5.1, 6.1], [6.3, 4.9, 6.2], [8.2, 0.9, 2.1]]) { x.beginPath(); x.arc(W / 2, W / 2, r * k, -b, -a); x.stroke(); }
    for (const [r0, r1, a] of [[4.6, 8.2, 2.1], [5.6, 9.3, 3.3], [4.6, 7.5, 0.3], [6.3, 9.3, 5.1]]) { x.beginPath(); x.moveTo(...p(r0, a)); x.lineTo(...p(r1, a)); x.stroke(); }
    x.fillStyle = '#f2f4f0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${1.15 * k}px Arial, sans-serif`; for (const [t, X, Y] of [['+', -2.9, -7.6], ['-', 2.9, -7.6], ['HALL', 3.2, 8.3], ['C1', -8.6, 1.9], ['D1', 8.7, -1.9]]) x.fillText(t, W / 2 + X * k, W / 2 - Y * k); }, { ppm: 40 });
  art.position.z = -4.77; pcb.add(art);
  const pad = turn([[0.34, 0.5], [0.42, 0.28], [0.85, 0], [0, 0], [0, 0.55], [0.34, 0.5]].reverse(), 16);
  for (const x of [-1.3, 1.3]) pcb.add(mesh(pad, solder, x, -8.2, -4.8), mesh(pad, solder, x, -8.2, -5.6, Math.PI));
  for (const i of [0.5, 1.5, 2.5]) pcb.add(mesh(pad, solder, Math.cos(i * HP) * 4.6, Math.sin(i * HP) * 4.6, -4.8));
  const hall = new THREE.Shape([[-2, -0.45], [2, -0.45], [2, 0.1], [1.3, 0.75], [-1.3, 0.75], [-2, 0.1]].map((p) => new THREE.Vector2(...p))), H = group(mesh(ext(hall, 1.1, 3.1, 0.08), dark)); for (let i = 0; i < 4; i++) H.add(mesh(box(0.35, 0.3, 1.5, 0.05), solder, -1.5 + i, 0, 0.6), mesh(pad, solder, -1.5 + i, 0, 0)); // Hall sensor + driver, 4 legs, stands between two coils
  H.position.set(4.9, 4.9, -4.8); H.rotation.z = -Math.PI / 4; pcb.add(H);
  const chip = (x, y, a, w, d, h, m) => { const q = group(mesh(box(w, d, h, 0.08), m, 0, 0, h / 2), mesh(box(0.45, d + 0.05, h + 0.06, 0.06), solder, -w / 2, 0, h / 2), mesh(box(0.45, d + 0.05, h + 0.06, 0.06), solder, w / 2, 0, h / 2)); q.position.set(x, y, -4.8); q.rotation.z = a; pcb.add(q); };
  chip(-6.3, 4.1, 1, 2.2, 1.3, 0.8, mat.matte(0xb08a5c)); chip(6.3, -4.1, 1, 2.8, 1.5, 0.9, dark); chip(-6.4, -5, -0.9, 1.7, 0.9, 0.5, dark);
  explode(pcb, 0, 0, 40);

  // ---------- ball bearings (one at each end of the brass tube) ----------
  const ringO = turn([[2.15, 1.05], [2.15, -1.05], [2.7, -1.05], [2.8, -0.95], [2.8, 0.95], [2.7, 1.05], [2.15, 1.05]], 40), ringI = turn([[1.02, 1.05], [1.02, -1.05], [1.5, -1.05], [1.5, 1.05], [1.02, 1.05]], 32), ball = new THREE.SphereGeometry(0.44, 12, 8), brg = (z, dz) => { const b = group(mesh(ringO, steel), mesh(ringI, steel)); for (let i = 0; i < 7; i++) b.add(mesh(ball, steel, Math.cos(i * TAU / 7) * 1.83, Math.sin(i * TAU / 7) * 1.83, 0.3)); b.position.z = z; return explode(b, 0, 0, dz); };

  // ---------- frame ----------
  const frame = new THREE.Group(), flange = square(50, 4.6), C = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; hole(flange, 0, 0, 24.1); for (const [a, b] of C) hole(flange, a * 20, b * 20, 2.15);
  frame.add(mesh(ext(flange, 4.6, 2.9, 0.3, 26), black), mesh(ext(flange, -7.5, 2.9, 0.3, 26), black));
  frame.add(mesh(turn([[24.75, 4.8], [24.75, -4.8]].concat([[24.3, -7.45], [23.5, -7.45], [23.35, -7.3], [23.35, 5.2], [23.5, 6.3], [23.85, 7.2], [24.1, 7.55], [24.4, 7.6], [24.6, 7.45], [24.75, 4.8]]).reverse(), 128), black));
  const post = turn([[2.15, 7.2], [2.15, -7.2], [3.15, -4.8], [3.15, 4.8]], 32), rib = box(0.9, 3.6, 9.4, 0.1), pip = cyl(0.75, 0.75, 0.08, 24);
  for (const [a, b] of C) { frame.add(mesh(post, black, a * 20, b * 20), mesh(rib, black, a * 21.9, b * 15.9, 0, 0, 0, a * b * 0.2), mesh(rib, black, a * 15.9, b * 21.9, 0, 0, 0, HP - a * b * 0.2)); }
  for (const [a, b] of C) frame.add(mesh(pip, dark, a * 22.6, b * 15.6, 7.49, HP), mesh(pip, dark, a * 15.6, b * 22.6, 7.49, HP));                      // ejector pin marks
  const ar = new THREE.Shape([[-2.2, -0.35], [0.5, -0.35], [0.5, -1.1], [2.2, 0], [0.5, 1.1], [0.5, 0.35], [-2.2, 0.35]].map((p) => new THREE.Vector2(...p))), aG = ext(ar, 0, 0.5, 0.1), arrow = (y, a) => { const q = group(mesh(aG, black, 0, 0, 0, 0, 0, a)); q.position.set(24.45, y, 0); q.rotation.y = HP; frame.add(q); };
  arrow(-4, 0); arrow(4, HP);                                                                                                                   // moulded arrows: air flow (to the back) and rotation
  // motor base, bearing tube, struts
  frame.add(mesh(turn([[0, -7.1], [10.9, -7.1], [11, -7.4], [11.2, -7.5], [12, -7.5], [12.3, -7.2], [12.3, -5], [12.1, -4.75], [11.6, -4.75], [11.4, -4.95], [11.4, -6.1], [0, -6.1]], 72), black));
  frame.add(mesh(turn([[2.82, 3.9], [2.82, -6.1], [3.2, -6.1], [3.2, 3.9], [2.82, 3.9]], 40), mat.metal(0xc9a24a, 0.3)));
  const strut = box(12.4, 1.9, 2.2, 0.45); for (const a of [30, 150, 210, 330]) { const t = a * Math.PI / 180, q = group(mesh(strut, black, 17.6, 0, -6.3, 0, 0, 0.22)); q.rotation.z = t; frame.add(q); }
  { const q = group(mesh(strut, black, 17.6, 0, -6.3, 0, 0, 0.22)); q.rotation.z = HP; frame.add(q); }
  frame.add(mesh(box(4.4, 12.4, 0.8, 0.2), black, 0, -17.6, -7), mesh(box(0.7, 12.4, 2.2, 0.25), black, -1.9, -17.6, -6.3), mesh(box(0.7, 12.4, 2.2, 0.25), black, 1.9, -17.6, -6.3), mesh(box(4, 0.5, 2, 0.2), dark, 0, -24.9, -5.9)); // wire channel and exit
  const back = decal(20.6, 20.6, (x, W) => { round(x, W); x.fillStyle = '#0f1113'; x.fill(); x.lineWidth = W * 0.01; x.strokeStyle = '#cfd3d6'; x.beginPath(); x.arc(W / 2, W / 2, W * 0.47, 0, TAU); x.stroke(); x.fillStyle = '#e4e7e9'; x.textAlign = 'center'; x.textBaseline = 'middle'; line(x, 'DC FAN', 0.2, 0.12, W); line(x, 'DC 12V  0.12A', 0.4, 0.115, W); line(x, 'RED +   BLACK -', 0.55, 0.08, W, 400); line(x, 'IMPEDANCE PROTECTED', 0.67, 0.06, W, 400); line(x, 'LOT 2408', 0.8, 0.07, W, 400); }, { ppm: 40 });
  back.position.z = -7.14; back.rotation.y = Math.PI; frame.add(back);

  // ---------- wires ----------
  const wire = (s, m) => { const pts = [[s * 1.3, -8.2, -5.75], [s * 0.95, -11, -6], [s * 0.7, -14, -6], [s * 0.7, -20, -6], [s * 0.7, -25, -6], [s * 1.1, -27.2, -5.9], [s * 3.4, -30, -5], [s * 6, -32.4, -3.6], [s * 7, -34.6, -3], [s * 7, -36.6, -3]];
    frame.add(mesh(tube(pts, 0.68, 110), m), mesh(cyl(0.7, 0.62, 0.12, 20), m, s * 7, -36.62, -3), mesh(tube([[s * 7, -36.5, -3], [s * 7, -38, -3], [s * 7, -39.85, -3]], 0.36, 10), solder), mesh(new THREE.SphereGeometry(0.37, 14, 10), solder, s * 7, -39.8, -3)); };
  wire(-1, mat.plastic(0xc2120f, 0.38)); wire(1, mat.plastic(0x141516, 0.38));

  return { group: group(frame, brg(-4.6, 14.5), brg(2.6, 16), pcb, stator, rotor), anchors: { hub: [0, 0, 0], '+': [-7, -40, -3], '-': [7, -40, -3] }, set: (s = {}) => { if (s.angle !== undefined) rotor.rotation.z = s.angle; } };
}
const std = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.6, metalness: 0.25 });   // ferrite ring magnet
