// NodeMCU ESP8266 board (ESP-12E module, CP2102, v2 "Amica" size), seen from above: antenna up, micro-USB down
import { THREE, mat, mesh, cyl, lathe, extrude, decal, group, explode } from '../kit.js';
export const view = { az: 0, el: 0 };
const L = 'A0 RSV RSV SD3 SD2 SD1 CMD SD0 CLK GND 3V3 EN RST GND VIN'.split(' ');
const R = 'D0 D1 D2 D3 D4 3V3 GND D5 D6 D7 D8 RX TX GND 3V3'.split(' ');
const PX = 11.43, py = (i) => 17.78 - 2.54 * i, HX = 10.4, HY = 21.75, T = 0.8;   // T: half board thickness = top face z

// Rounded-rectangle solid made of stacked outlines. rings: [inset, z] from bottom to top; closed on top.
function solid(w, h, r, rings, seg = 3) {
  const P = [], I = [], n = 4 * (seg + 1);
  const ring = ([q, z]) => { const rr = Math.max(0.01, r - q), hw = w / 2 - q - rr, hh = h / 2 - q - rr; for (let c = 0; c < 4; c++) for (let s = 0; s <= seg; s++) { const a = (c + s / seg) * Math.PI / 2; P.push((c === 0 || c === 3 ? hw : -hw) + Math.cos(a) * rr, (c < 2 ? hh : -hh) + Math.sin(a) * rr, z); } };
  rings.forEach(ring);
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; I.push(a, b, b + n, a, b + n, a + n); }
  ring(rings.at(-1)); const t = rings.length * n; for (let i = 1; i < n - 1; i++) I.push(t, t + i, t + i + 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const chip = (w, h, d, b = 0.08, r = 0.08) => solid(w, h, r, [[0, 0], [0, d - b], [b, d]], 2);
const at = (o, x, y, z = 0) => { o.position.set(x, y, z); return o; };
const text = (x, s, px, X, Y, { c = '#fff', a = 'center', w = 700, f = 'Arial, Helvetica, sans-serif' } = {}) => { x.font = `${w} ${px}px ${f}`; x.fillStyle = c; x.textAlign = a; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
const rrect = (w, h, r) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, 1.5 * Math.PI); return s; };
const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };

export function build() {
  const M = { pcb: mat.pcb(0x0b1220), mod: mat.pcb(0x0a1a38), gold: mat.gold(), pad: new THREE.MeshPhysicalMaterial({ color: 0xe3ae45, metalness: 0.6, roughness: 0.34, clearcoat: 0.3 }), sold: mat.solder(), tin: mat.metal(0xc4c9cc, 0.32), can: mat.metal(0xd3d7da, 0.38), blk: mat.plastic(0x15161a, 0.55), chip: mat.matte(0x1b1c20, 0.6), cer: mat.matte(0xa98760, 0.6), dark: mat.matte(0x050506, 0.9), white: mat.matte(0xe6e4dc, 0.5) };
  for (const m of [M.pcb, M.mod]) { m.clearcoat = 0.3; m.clearcoatRoughness = 0.45; m.roughness = 0.55; }
  M.can.side = M.tin.side = THREE.DoubleSide;
  const g = new THREE.Group();

  // ---- main board
  const s = rrect(25.3, 47.8, 1.4); for (const a of [-1, 1]) { for (const b of [-1, 1]) s.holes.push(hole(a * HX, b * HY, 1.6)); for (let i = 0; i < 15; i++) s.holes.push(hole(a * PX, py(i), 0.52)); }
  const board = new THREE.Group(); g.add(board);
  board.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 1, curveSegments: 8 }), M.pcb, 0, 0, -0.7));
  const ringBig = lathe([[1.42, -T - 0.03], [2.0, -T - 0.03], [2.0, -T], [2.0, T], [2.0, T + 0.03], [1.42, T + 0.03], [1.42, -T - 0.03]], 40);
  const flat = (r0, r1, n) => new THREE.RingGeometry(r0, r1, n);
  const ringTop = flat(1.42, 2.05, 40), pad = flat(0.42, 0.88, 20), wall = cyl(1.45, 1.45, 1.64, 32); ringBig.dispose();
  const inner = M.gold.clone(); inner.side = THREE.BackSide; const tubeG = new THREE.CylinderGeometry(1.45, 1.45, 1.64, 32, 1, true); wall.dispose();
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) board.add(mesh(ringTop, M.pad, a * HX, b * HY, T + 0.02), mesh(ringTop, M.pad, a * HX, b * HY, -T - 0.02, 0, Math.PI), mesh(tubeG, inner, a * HX, b * HY, 0, Math.PI / 2));
    for (let i = 0; i < 15; i++) board.add(mesh(pad, M.pad, a * PX, py(i), T + 0.02), mesh(pad, M.pad, a * PX, py(i), -T - 0.02, 0, Math.PI));
  }
  const K = 30, silk = (back) => (x, W, H) => {
    const X = (v) => W / 2 + v * K, Y = (v) => H / 2 - v * K; x.lineJoin = 'round'; x.lineCap = 'round';
    // copper under the solder mask
    x.strokeStyle = 'rgba(70,105,160,.30)'; x.lineWidth = 0.26 * K; const tr = (...p) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b)))); x.stroke(); };
    if (back) for (let i = 0; i < 9; i++) { tr([-PX, py(i + 3)], [-8 + i * 0.6, py(i + 3)], [-6 + i * 0.6, py(i + 3) - 2], [-6 + i * 0.6, -16 + i * 0.5]); tr([PX, py(i)], [8 - i * 0.6, py(i)], [6 - i * 0.6, py(i) - 2], [6 - i * 0.6, -14 - i * 0.5]); }
    else { for (let i = 0; i < 7; i++) tr([-7.4 + i * 1.4, -0.4], [-7.4 + i * 1.4, -7.4], [-6.6 + i * 1.4, -8.4]); for (let i = 0; i < 6; i++) tr([1.6 + i * 0.8, -4.6], [1.6 + i * 0.8, -3.2], [2.2 + i, -2.2], [2.2 + i, -0.2]); for (let i = 9; i < 14; i++) { tr([PX, py(i)], [8 - (i - 9) * 0.1, py(i)], [6.4, py(i) + 1.4]); tr([-PX, py(i)], [-8.2, py(i)], [-7.8, py(i) + 0.4], [-7.8, py(i) + 1.6]); } tr([-0.8, -17.8], [-0.8, -14], [1.4, -10.4]); tr([0.3, -17.8], [0.3, -14], [2, -10.4]); x.fillStyle = 'rgba(70,105,160,.22)'; x.fillRect(X(-7.8), Y(-8.9), 7 * K, 3 * K);
      for (const [a, b] of [[-0.3, -8.8], [0.5, -11.4], [7.3, -11.2], [7.3, -4.4], [-0.2, -16.9], [7.4, -16.8]]) { x.fillStyle = '#8d7a45'; x.beginPath(); x.arc(X(a), Y(b), 0.27 * K, 0, 7); x.fill(); x.fillStyle = '#05070c'; x.beginPath(); x.arc(X(a), Y(b), 0.13 * K, 0, 7); x.fill(); } }
    // pin names
    const l = back ? R : L, r = back ? L : R, tx = (n, a, b, al) => { text(x, n, 1.2 * K, 0, -999); const w = x.measureText(n).width, k = Math.min(1, 1.95 * K / w); x.save(); x.translate(X(a), Y(b)); x.scale(k, 1); text(x, n, 1.2 * K, 0, 0, { a: al }); x.restore(); };
    for (let i = 0; i < 15; i++) { tx(l[i], -10.3, py(i), 'left'); tx(r[i], 10.3, py(i), 'right'); }
    x.strokeStyle = '#fff'; x.lineWidth = 0.14 * K; const rc = (a, b, w, h) => x.strokeRect(X(a - w / 2), Y(b + h / 2), w * K, h * K);
    if (back) { text(x, 'NodeMCU', 2.4 * K, X(0), Y(11.5)); text(x, 'DEVKIT V1.0', 1.5 * K, X(0), Y(8.9)); text(x, 'ESP-12E  +  CP2102', 1.15 * K, X(0), Y(6.8)); text(x, 'VIN 5V   I/O 3.3V', 1.15 * K, X(0), Y(-11.5)); text(x, '802.11 b/g/n  2.4 GHz', 1.05 * K, X(0), Y(-13.4)); rc(0, 9.6, 13.4, 8); }
    else {
      text(x, 'RST', 1.0 * K, X(-6), Y(-17.55)); text(x, 'FLASH', 1.0 * K, X(5.95), Y(-17.55));
      rc(3.6, -7.5, 5.7, 5.7); x.fillStyle = '#fff'; x.beginPath(); x.arc(X(0.45), Y(-5), 0.2 * K, 0, 7); x.fill();
      const d = (n, a, b) => text(x, n, 0.72 * K, X(a), Y(b)); 'R1 R2 R3 R4 R5 R6'.split(' ').forEach((n, i) => d(n, -7 + i * 1.4, -1.35)); 'C1 C2 R7 R8 C3'.split(' ').forEach((n, i) => d(n, -7 + i * 1.4, -7.75)); d('Q1', 0.35, -13); d('Q2', 7.75, -13); d('D1', 0.75, -16.2); d('U2', 7.2, -7.5); d('U1', -0.3, -10.3);
    }
  };
  board.add(at(decal(25.5, 48, silk(0), { ppm: K }), 0, 0, T + 0.015)); const bk = decal(25.5, 48, silk(1), { ppm: K }); bk.rotation.y = Math.PI; board.add(at(bk, 0, 0, -T - 0.015));

  // ---- small parts on the board
  const gBody = chip(1.0, 0.86, 0.45, 0.05, 0.05), gCap = chip(0.32, 0.88, 0.48, 0.07, 0.08), gC = chip(1.0, 0.88, 0.7, 0.07, 0.08), gCc = chip(0.34, 0.92, 0.74, 0.09, 0.1), gFil = chip(0.42, 1.0, 0.1, 0.06, 0.1);
  const smd = (cap, x, y, z, vert, code, k = 1) => { const o = group(mesh(cap ? gC : gBody, cap ? M.cer : M.chip)); for (const e of [-1, 1]) o.add(mesh(cap ? gCc : gCap, M.tin, e * 0.65), mesh(gFil, M.sold, e * 0.86)); if (code) o.add(at(decal(0.9, 0.7, (c, W, H) => text(c, code, H * 0.72, W / 2, H * 0.55, { c: '#e8e8e8' }), { ppm: 60 }), 0, 0, 0.47)); if (vert) o.rotation.z = Math.PI / 2; o.scale.setScalar(k); return at(o, x, y, z); };
  ['103', '103', '103', '472', '472', '103'].forEach((c, i) => board.add(smd(0, -7 + i * 1.4, -3.1, T, 1, c)));
  [1, 1, 0, 0, 1].forEach((c, i) => board.add(smd(c, -7 + i * 1.4, -5.95, T, 1, c ? 0 : '471')));
  [1, 0, 1].forEach((c, i) => board.add(smd(c, 2.6 + i * 2.3, -2.7, T, 0, c ? 0 : '220')));
  const qfn = (w, n, h, label) => { const o = group(mesh(chip(w, w, h, 0.05, 0.12), M.chip)), G = chip(0.24, 0.34, 0.2, 0.05, 0.05), pt = (w - 0.9) / (n - 1); for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { const q = -w / 2 + 0.45 + i * pt, e = w / 2 + 0.06, a = k * Math.PI / 2, m = mesh(G, M.sold, q * Math.cos(a) + e * Math.sin(a), q * Math.sin(a) - e * Math.cos(a), 0); m.rotation.z = a; o.add(m); } o.add(at(decal(w - 0.3, w - 0.3, label, { ppm: 70 }), 0, 0, h + 0.015)); return o; };
  const g8 = { c: '#c9ccd0', w: 600 };
  board.add(explode(at(qfn(5, 7, 0.85, (x, W, H) => { text(x, 'SILABS', H * 0.17, W / 2, H * 0.24, g8); text(x, 'CP2102', H * 0.21, W / 2, H * 0.47, g8); text(x, 'DCL00X', H * 0.13, W / 2, H * 0.68, g8); text(x, '1702+', H * 0.13, W / 2, H * 0.85, g8); x.beginPath(); x.arc(W * 0.09, H * 0.09, W * 0.035, 0, 7); x.fill(); }), 3.6, -7.5, T), 0, 0, 5));
  // gull-wing leg: bent strip in the YZ plane, foot towards -Y
  const leg = (w, out, top, th = 0.2) => { const p = new THREE.Shape(); [[0.3, top], [-out * 0.3, top], [-out * 0.5, th], [-out, th], [-out, 0], [-out * 0.5 - th * 0.9, 0], [-out * 0.3 - th * 0.8, top - th], [0.3, top - th]].forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); const e = extrude(p, w - 0.06, 0.03); e.translate(0, 0, -w / 2); e.rotateY(Math.PI / 2); e.rotateX(Math.PI / 2); return e; };
  const legMesh = (G, x, y, up, z = 0.02) => { const m = mesh(G, M.tin, x, y, z); if (up) m.rotation.z = Math.PI; return m; };
  const reg = group(mesh(solid(6.5, 3.5, 0.12, [[0.12, 0.08], [0, 0.85], [0.14, 1.65], [0.2, 1.7]], 2), M.chip)), l1 = leg(0.72, 1.7, 0.95, 0.26), l2 = leg(3.0, 1.7, 0.95, 0.26), pd = chip(1, 1, 0.07, 0.05, 0.1);
  for (const x of [-2.3, 0, 2.3]) { const q = mesh(pd, M.sold, x, -3.0, 0); q.scale.set(1.15, 1.5, 1); reg.add(legMesh(l1, x, -1.7, 0), q); } { const q = mesh(pd, M.sold, 0, 3.0, 0); q.scale.set(3.6, 1.5, 1); reg.add(legMesh(l2, 0, 1.7, 1), q); }
  reg.add(at(decal(6, 3, (x, W, H) => { text(x, 'AMS1117', H * 0.36, W / 2, H * 0.32, g8); text(x, '3.3  1722', H * 0.3, W / 2, H * 0.72, g8); }, { ppm: 50 }), 0, 0, 1.72)); board.add(at(reg, -4.35, -13, T));
  const l3 = leg(0.42, 0.62, 0.6, 0.14), sotB = solid(2.9, 1.35, 0.08, [[0.06, 0.08], [0, 0.5], [0.08, 1], [0.12, 1.03]], 2);
  for (const x of [2.3, 5.85]) { const q = group(mesh(sotB, M.chip), legMesh(l3, -0.95, -0.65, 0), legMesh(l3, 0.95, -0.65, 0), legMesh(l3, 0, 0.65, 1)); for (const [a, b] of [[-0.95, -1.1], [0.95, -1.1], [0, 1.1]]) { const f = mesh(pd, M.sold, a, b, 0); f.scale.set(0.7, 0.75, 1); q.add(f); } q.add(at(decal(2.4, 1, (c, W, H) => text(c, 'J3Y', H * 0.8, W / 2, H * 0.54, g8), { ppm: 60 }), 0, 0, 1.04)); board.add(at(q, x, -12.95, T)); }
  const di = group(mesh(solid(2.8, 1.7, 0.1, [[0.08, 0.08], [0, 0.55], [0.1, 1.1], [0.15, 1.13]], 2), M.chip)); for (const e of [-1, 1]) { const q = mesh(pd, M.sold, e * 1.65, 0, 0); q.scale.set(0.9, 1.3, 1.6); di.add(q, mesh(chip(0.7, 0.95, 0.2, 0.05, 0.05), M.tin, e * 1.55, 0, 0.05)); } di.add(at(decal(2.4, 1.3, (c, W, H) => { c.fillStyle = '#d5d8da'; c.fillRect(0, 0, W * 0.15, H); text(c, 'SS14', H * 0.56, W * 0.58, H * 0.54, g8); }, { ppm: 60 }), 0, 0, 1.145)); board.add(at(di, 3.6, -16.05, T));

  // ---- buttons
  for (const sx of [-1, 1]) {
    const b = group(mesh(chip(3.1, 4.1, 0.9, 0.08, 0.25), M.blk), mesh(solid(3.16, 3.5, 0.2, [[0, 0.35], [0, 1.25], [0.12, 1.36]], 3), M.tin), mesh(flat(0.93, 1.06, 28), M.dark, 0, 0, 1.372));
    for (const x of [-1, 1]) for (const y of [-1, 1]) b.add(mesh(chip(0.6, 0.75, 0.2, 0.06, 0.06), M.sold, x * 1.05, y * 2.2, 0));
    for (const x of [-1, 1]) for (const y of [-1, 1]) b.add(mesh(cyl(0.17, 0.2, 0.08, 10), M.blk, x * 1.2, y * 1.38, 1.38, Math.PI / 2));
    b.add(explode(mesh(lathe([[0.92, 0.9], [0.92, 1.78], [0.86, 1.9], [0.72, 1.95], [0, 1.95]], 28), mat.plastic(0x202227, 0.5), 0, 0, 0, Math.PI / 2), 0, 0, 2.5)); board.add(at(b, sx * 6.15, -20.75, T));
  }

  // ---- micro-USB: folded steel shell (mouth at -Y), black insert with five contacts
  const prof = (o) => { const a = 3.72 - o, b = 2.78 - o * 0.8, t = 2.65 - o, m = 1.15, z = o; return [[-b, z], [b, z], [a, m], [a, t - 0.35], [a - 0.35, t], [-a + 0.35, t], [-a, t - 0.35], [-a, m]]; };
  const poly = (p, C) => { p.forEach(([a, b], i) => (i ? C.lineTo(a, b) : C.moveTo(a, b))); C.closePath(); return C; };
  const along = (geo, y) => { geo.rotateX(Math.PI / 2); geo.translate(0, y, 0); return geo; };   // shape XY -> XZ, depth along -Y
  const sh = poly(prof(0), new THREE.Shape()); sh.holes.push(poly(prof(0.26), new THREE.Path()));
  const shell = explode(new THREE.Group(), 0, -9, 3), usb = explode(group(shell), 0, -5, 3); at(usb, 0, 0, T + 0.02); g.add(usb);
  shell.add(mesh(along(extrude(sh, 5.2, 0.04), -19.45), M.tin));
  const V = [], I = [], a0 = prof(0), a1 = prof(-0.32); a0.forEach(([x, z], i) => { V.push(x, -24.55, z, a1[i][0], -25.0, a1[i][1]); const n = (i + 1) % 8; if (i !== 0) I.push(i * 2, n * 2, n * 2 + 1, i * 2, n * 2 + 1, i * 2 + 1); });
  const lip = new THREE.BufferGeometry(); lip.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); lip.setIndex(I); lip.computeVertexNormals(); shell.add(mesh(lip, M.tin));
  for (const x of [-1, 1]) { shell.add(mesh(chip(0.95, 1.9, 0.02, 0.01, 0.12), M.dark, x * 2.15, -22.35, 2.695), mesh(chip(0.62, 1.55, 0.05, 0.03, 0.1), M.tin, x * 2.15, -22.3, 2.7), mesh(chip(1.6, 1.5, 0.5, 0.15, 0.2), M.tin, x * 3.4, -21.4, -0.02)); }
  shell.add(at(decal(6.7, 5.2, (x, W, H) => { const q = x.createLinearGradient(0, 0, W, 0); [[0, 0.1], [0.2, 0.55], [0.42, 0.12], [0.7, 0.4], [1, 0]].forEach(([p, a]) => q.addColorStop(p, `rgba(255,255,255,${a})`)); x.fillStyle = q; x.fillRect(0, 0, W, H); }, { metal: 0.3, rough: 0.4 }), 0, -22.05, 2.7));
  shell.add(mesh(chip(0.07, 5.1, 0.02, 0.01, 0.02), M.dark, 0, -22.05, 2.7));
  usb.add(mesh(chip(6.5, 1.6, 2.2, 0.1, 0.1), M.blk, 0, -19.95, 0.27), mesh(chip(3.8, 3.4, 0.55, 0.08, 0.1), M.blk, 0, -22.4, 1.55));
  const ct = chip(0.32, 3.1, 0.06, 0.02, 0.05), ft = chip(0.36, 1.2, 0.18, 0.05, 0.05); for (let i = -2; i <= 2; i++) { const c = mesh(ct, M.gold, i * 0.65, -22.4, 1.54); c.rotation.y = Math.PI; usb.add(c, mesh(ft, M.sold, i * 0.65, -18.75, 0)); }

  // ---- pin headers: soldered from the top, plastic strip under the board
  const st = new THREE.Shape(); { const e = [], c = 0.35; for (let i = 0; i < 15; i++) { const y = py(i); e.push([y + 1.27, 1.25 - c], [y + 1.27 - c, 1.25], [y - 1.27 + c, 1.25], [y - 1.27, 1.25 - c]); } [...e.map(([y, x]) => [x, y]), ...e.reverse().map(([y, x]) => [-x, y])].forEach(([x, y], i) => (i ? st.lineTo(x, y) : st.moveTo(x, y))); }
  const strip = extrude(st, 2.4, 0.05), pin = new THREE.CylinderGeometry(0.45, 0.45, 10.75, 4, 1).toNonIndexed(), tip = new THREE.CylinderGeometry(0.45, 0.22, 0.6, 4, 1).toNonIndexed(), fil = lathe([[0.9, 0], [0.86, 0.07], [0.68, 0.26], [0.54, 0.52], [0.47, 0.8], [0.4, 0.9], [0, 0.94]], 18);
  for (const q of [pin, tip]) { q.rotateY(Math.PI / 4); q.rotateX(Math.PI / 2); q.computeVertexNormals(); }
  for (const sx of [-1, 1]) {
    const h = explode(at(group(mesh(strip, M.blk, 0, 0, -T - 2.5)), sx * PX, 0), sx * 12, 0, -5);
    for (let i = 0; i < 15; i++) h.add(mesh(pin, M.pad, 0, py(i), -3.35), mesh(tip, M.pad, 0, py(i), -9), mesh(fil, M.sold, 0, py(i), T + 0.04, Math.PI / 2)); g.add(h);
  }

  // ---- ESP-12E module
  const mod = explode(at(new THREE.Group(), 0, 12, T + 0.03), 0, 7, 13); g.add(mod);   // local origin: module centre, 16 x 24
  const ms = new THREE.Shape(), CY = (i) => -10.4 + 2 * i, cr = 0.42; ms.moveTo(-8, -12); for (let i = 0; i < 6; i++) { const x = -5 + 2 * i; ms.lineTo(x - cr, -12); ms.absarc(x, -12, cr, Math.PI, 0, true); } ms.lineTo(8, -12); for (let i = 0; i < 8; i++) { ms.lineTo(8, CY(i) - cr); ms.absarc(8, CY(i), cr, -Math.PI / 2, Math.PI / 2, true); } ms.lineTo(8, 12); ms.lineTo(-8, 12); for (let i = 7; i >= 0; i--) { ms.lineTo(-8, CY(i) + cr); ms.absarc(-8, CY(i), cr, Math.PI / 2, -Math.PI / 2, true); } ms.closePath();
  mod.add(mesh(new THREE.ExtrudeGeometry(ms, { depth: 0.8, bevelEnabled: false, curveSegments: 6 }), M.mod)); const Z = 0.8;
  // castellated pads: gold half ring on top, plated half hole, solder joining it to the board
  const cp = new THREE.Shape(); cp.moveTo(0, -0.72); cp.lineTo(0.75, -0.72); cp.absarc(0.75, 0, 0.72, -Math.PI / 2, Math.PI / 2); cp.lineTo(0, 0.72); cp.lineTo(0, cr); cp.absarc(0, 0, cr, Math.PI / 2, -Math.PI / 2, true); cp.closePath();
  const cpG = new THREE.ShapeGeometry(cp, 8), ch = new THREE.CylinderGeometry(cr, cr, 0.82, 12, 1, true, 0, Math.PI); ch.rotateX(Math.PI / 2); const plated = M.gold.clone(); plated.side = THREE.DoubleSide;
  const blob = new THREE.SphereGeometry(0.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); blob.rotateX(Math.PI / 2);
  const padBase = chip(1.3, 1.3, 0.05, 0.02, 0.1);
  const cast = (x, y, a) => { const p = mesh(cpG, M.pad, x, y, Z + 0.012), q = mesh(ch, plated, x, y, 0.4), c = Math.cos(a), t = Math.sin(a), w = mesh(blob, M.sold, x + 0.1 * c, y + 0.1 * t, 0); p.rotation.z = q.rotation.z = w.rotation.z = a; w.scale.set(0.75, 0.8, 1.3); mod.add(p, q, w); const f = mesh(padBase, M.pad, x + 0.5 * c, y + 12 + 0.5 * t, T); f.rotation.z = a; board.add(f); };
  for (let i = 0; i < 8; i++) { cast(-8, CY(i), 0); cast(8, CY(i), Math.PI); } for (let i = 0; i < 6; i++) cast(-5 + 2 * i, -12, Math.PI / 2);
  // meander antenna
  const seg = (x0, y0, x1, y1, w = 0.55) => mod.add(mesh(new THREE.BoxGeometry(Math.abs(x1 - x0) + w, Math.abs(y1 - y0) + w, 0.05), M.pad, (x0 + x1) / 2, (y0 + y1) / 2, Z + 0.02));
  const path = [[-5.1, 6.2], [-5.1, 11.2]]; let up = 1; for (let x = -3.6; x < 7.2; x += 1.5) { path.push([x, up ? 11.2 : 7.6]); up ^= 1; path.push([x, up ? 11.2 : 7.6]); } path.unshift(); for (let i = 1; i < path.length; i++) seg(...path[i - 1], ...path[i]); seg(-6.8, 6.2, -6.8, 11.2); seg(-6.8, 11.2, -5.1, 11.2);
  const shX = 0, shY = -2.75, SW = 12.2, SH = 15.2;
  mod.add(at(decal(15.8, 23.8, (x, W, H) => { const k = 40, X = (v) => W / 2 + v * k, Y = (v) => H / 2 - v * k; x.strokeStyle = 'rgba(110,150,215,.4)'; x.lineWidth = 7; const tr = (...p) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b)))); x.stroke(); };
    for (let i = 0; i < 8; i++) { tr([-7, CY(i)], [-4.6, CY(i)], [-2.6, 1.6 + (i - 4) * 0.5]); tr([7, CY(i)], [4.4, CY(i)], [2.6, 1.6 + (i - 4) * 0.5]); } for (let i = 0; i < 6; i++) tr([-5 + 2 * i, -11], [-5 + 2 * i, -9.8], [-1.9 + i * 0.75, -9]);
    x.strokeStyle = '#caa04a'; x.lineWidth = 0.7 * k; x.strokeRect(X(shX - SW / 2), Y(shY + SH / 2), SW * k, SH * k); x.fillStyle = '#fff'; text(x, 'L', 26, X(3.2), Y(5.85)); }, { ppm: 40 }), 0, 0, Z + 0.008));
  // blue LED next to the antenna
  const led = mat.glow(0xdfeaf5, 0), LX = 5.1, LY = 5.9; led.emissive.set(0x1450ff); const ledG = group(mesh(chip(0.95, 0.75, 0.55, 0.08, 0.08), led)); for (const e of [-1, 1]) ledG.add(mesh(gFil, M.gold, e * 0.62, 0, 0)); mod.add(at(ledG, LX, LY, Z));
  const halo = decal(5, 5, (x, W, H) => { const q = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); q.addColorStop(0, 'rgba(150,195,255,1)'); q.addColorStop(0.14, 'rgba(60,130,255,.85)'); q.addColorStop(0.45, 'rgba(25,80,255,.25)'); q.addColorStop(1, 'rgba(10,50,255,0)'); x.fillStyle = q; x.fillRect(0, 0, W, H); }); halo.material = new THREE.MeshBasicMaterial({ map: halo.material.map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }); halo.receiveShadow = false; halo.visible = false; halo.renderOrder = 5; mod.add(at(halo, LX, LY, Z + 0.62));
  mod.add(smd(1, 2.0, 5.95, Z, 0, 0, 0.72), smd(0, -0.6, 5.95, Z, 0, 0, 0.72));
  // inside the shield: ESP8266EX, 4 MB flash, 26 MHz crystal
  mod.add(at(qfn(5, 8, 0.85, (x, W, H) => { text(x, 'ESPRESSIF', H * 0.14, W / 2, H * 0.27, g8); text(x, 'ESP8266EX', H * 0.165, W / 2, H * 0.5, g8); text(x, '142017', H * 0.13, W / 2, H * 0.72, g8); x.beginPath(); x.arc(W * 0.1, H * 0.9, W * 0.035, 0, 7); x.fill(); }), 0.2, 1.2, Z));
  const fl = group(mesh(solid(5.2, 5.2, 0.1, [[0.12, 0.08], [0, 0.75], [0.12, 1.45], [0.17, 1.48]], 2), M.chip)), l4 = leg(0.42, 1.05, 0.8, 0.18); for (let i = 0; i < 4; i++) fl.add(legMesh(l4, -1.905 + 1.27 * i, -2.5, 0), legMesh(l4, -1.905 + 1.27 * i, 2.5, 1)); fl.add(at(decal(4.8, 4.8, (x, W, H) => { text(x, '25Q32', H * 0.22, W / 2, H * 0.35, g8); text(x, '4 MB FLASH', H * 0.13, W / 2, H * 0.6, g8); x.beginPath(); x.arc(W * 0.12, H * 0.88, W * 0.05, 0, 7); x.fill(); }, { ppm: 60 }), 0, 0, 1.5)); fl.scale.set(0.92, 0.92, 0.95); fl.rotation.z = Math.PI / 2; mod.add(at(fl, 1.9, -6.5, Z));
  const xt = group(mesh(chip(2.2, 2.9, 0.3, 0.04, 0.12), M.white), mesh(solid(2, 2.7, 0.3, [[0, 0.3], [0, 0.62], [0.12, 0.74]], 3), M.tin), at(decal(1.8, 2.4, (x, W, H) => { x.translate(W / 2, H / 2); x.rotate(-Math.PI / 2); text(x, '26.000', H * 0.25, 0, 0, { c: '#333' }); }, { ppm: 60 }), 0, 0, 0.76)); mod.add(at(xt, -4.05, 0.6, Z));
  for (const [x, y, c, v] of [[-4.6, -2.8, 1, 0], [-4.6, -4.3, 1, 0], [-4.6, -5.8, 0, 0], [-4.6, -7.3, 1, 0], [-4.6, -8.8, 0, 0], [4.4, 3, 1, 1], [4.4, 0.8, 1, 1], [4.4, -1.4, 0, 1]]) mod.add(smd(c, x, y, Z, v, 0, 0.75));
  // shield can: hollow, open below
  const can = explode(at(new THREE.Group(), shX, shY, Z + 0.02), -7, 5, 13); mod.add(can);
  can.add(mesh(solid(SW, SH, 0.75, [[0, 0], [0, 1.95], [0.04, 2.08], [0.13, 2.18], [0.26, 2.22]], 5), M.can));
  can.add(at(decal(11.4, 14.4, (x, W, H) => {
    const sh = x.createLinearGradient(0, 0, W, H); [[0, 0.35], [0.3, 0.05], [0.48, 0.42], [0.62, 0.08], [1, 0]].forEach(([q, a]) => sh.addColorStop(q, `rgba(255,255,255,${a})`)); x.fillStyle = sh; x.fillRect(0, 0, W, H);
    const k = 60, dk = '#2b2f32', t = (s, px, X, Y, o = {}) => { text(x, s, px, X + 2, Y + 2, { ...o, c: 'rgba(255,255,255,.55)' }); text(x, s, px, X, Y, { c: dk, ...o }); };
    x.strokeStyle = dk; x.lineCap = 'butt';
    // Wi-Fi mark
    const wx = 1.95 * k, wy = 3.0 * k; x.lineWidth = 11; for (const r of [28, 52, 76]) { x.beginPath(); x.arc(wx, wy, r, -Math.PI * 0.75, -Math.PI * 0.25); x.stroke(); } x.fillStyle = dk; x.beginPath(); x.arc(wx, wy - 3, 11, 0, 7); x.fill(); t('Wi-Fi', 44, wx, wy + 40);
    t('FCC', 92, 5.1 * k, 2.55 * k, { w: 800 }); x.lineWidth = 5; t('CE', 88, 8.9 * k, 2.55 * k, { w: 500 });
    x.fillRect(0.5 * k, 4.55 * k, W - k, 4); t('FCC ID: 2ADUIESP-12', 58, W / 2, 5.3 * k); x.fillRect(0.5 * k, 6.05 * k, W - k, 4);
    const o = { a: 'left', w: 600 }; t('MODEL', 36, 0.6 * k, 7.2 * k, o); t('ESP8266MOD', 70, 3.2 * k, 7.15 * k, { a: 'left' }); t('VENDOR', 36, 0.6 * k, 8.8 * k, o); t('AI-THINKER', 66, 3.5 * k, 8.75 * k, { a: 'left' });
    t('ISM 2.4GHz', 50, 0.6 * k, 10.5 * k, o); t('PA +25dBm', 50, 6.2 * k, 10.5 * k, o); t('802.11 b/g/n', 50, 0.6 * k, 11.6 * k, o);
    x.beginPath(); x.arc(0.95 * k, H - 0.95 * k, 13, 0, 7); x.fill();
  }, { ppm: 60, rough: 0.5, metal: 0.35 }), 0, 0, 2.235));

  const anchors = { VIN: [-PX, py(14), T + 1], GND: [-PX, py(13), T + 1], '3V3': [PX, py(5), T + 1] };
  R.forEach((n, i) => { if (n[0] === 'D') anchors[n] = [PX, py(i), T + 1]; });
  const set = ({ on } = {}) => { if (on === undefined) return; led.color.set(on ? 0x5c9dff : 0xdfeaf5); led.emissiveIntensity = on ? 3 : 0; halo.visible = !!on; };
  return { group: g, anchors, set };
}
