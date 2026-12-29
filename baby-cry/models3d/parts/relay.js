// 2-channel 5 V relay module (SONGLE SRD-05VDC-SL-C), lying on its side: screw terminals left, pin headers right, JD-VCC jumper removed.
// Relay working principle modelled for real: coil + core + yoke pull the armature, whose contact moves from NC (above) to NO (below).
import { THREE, mat, mesh, cyl, lathe, decal, group, explode } from '../kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const view = { az: 0, el: 0 };
const BW = 50, BH = 38, T = 1.6, ZC = 8;                    // board size, thickness, depth shift that centres the part
const CY = [7.85, -7.85];                                    // centre line of each channel
const RX = -5.75, TX = -21.4;                                // relay and terminal block centres
const PIN = 5.08, HX = 22.5;                                 // terminal pitch, header column
const H4 = [10.9, 8.36, 5.82, 3.28], H3 = [-3.3, -5.84, -8.38];
const N4 = ['GND', 'IN1', 'IN2', 'VCC'], N3 = ['JD-VCC', 'VCC', 'GND'];
const HOLES = [[-22.75, 16.95], [-22.75, -16.95], [22.6, 16.6], [22.6, -16.6]];
const RPINS = [[8.0, 0], [6.0, 6], [6.0, -6], [-7.3, 6], [-7.3, -6]];   // COM, coil, coil, NO, NC (relative to the relay centre)
const FONT = 'Arial, Helvetica, sans-serif';

// lighter versions of the kit's box / extrude / tube: this part repeats many tiny pieces
const box = (w, h, d, r) => (r > 0 ? new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d));
const extrude = (shape, depth, bevel = 0.1, curveSegments = 5) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments });
const tube = (pts, r, n) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 6);
const rrect = (w, h, r, x = 0, y = 0, C = THREE.Shape) => { const s = new C(), a = x - w / 2, b = y - h / 2, c = x + w / 2, d = y + h / 2; s.moveTo(a + r, b); s.lineTo(c - r, b); s.absarc(c - r, b + r, r, -Math.PI / 2, 0); s.lineTo(c, d - r); s.absarc(c - r, d - r, r, 0, Math.PI / 2); s.lineTo(a + r, d); s.absarc(a + r, d - r, r, Math.PI / 2, Math.PI); s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5); return s; };
const circ = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
// Skin over stacked rounded rectangles [inset, z]; the last ring is closed with a flat cap. Equal consecutive rings give a hard edge.
function loft(w, h, r, rings, seg = 5) {
  const pos = [], idx = [], n = 4 * (seg + 1);
  rings.forEach(([i, z]) => { const rr = Math.max(0.02, r - i), a = w / 2 - i - rr, b = h / 2 - i - rr; for (let c = 0; c < 4; c++) for (let s = 0; s <= seg; s++) { const t = (c + s / seg) * Math.PI / 2; pos.push((c === 0 || c === 3 ? a : -a) + Math.cos(t) * rr, (c < 2 ? b : -b) + Math.sin(t) * rr, z); } });
  for (let k = 0; k < rings.length - 1; k++) { if (rings[k][0] === rings[k + 1][0] && rings[k][1] === rings[k + 1][1]) continue; for (let j = 0; j < n; j++) { const a = k * n + j, b = k * n + (j + 1) % n; idx.push(a, b, b + n, a, b + n, a + n); } }
  const L = (rings.length - 1) * n, c = pos.length / 3, last = rings[rings.length - 1]; for (let j = 0; j < n; j++) pos.push(pos[(L + j) * 3], pos[(L + j) * 3 + 1], last[1]); pos.push(0, 0, last[1]);
  for (let j = 0; j < n; j++) idx.push(c + j, c + (j + 1) % n, c + n);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const roundTop = (z0, z1, e) => [[0, z0], [0, z1 - e], [e * 0.08, z1 - e * 0.6], [e * 0.3, z1 - e * 0.29], [e * 0.62, z1 - e * 0.07], [e, z1]];

export function build() {
  const M = {
    pcb: mat.pcb(0x0a4526), cover: mat.plastic(0x0d4aa6, 0.36), term: mat.plastic(0x1a66c4, 0.42), base: mat.plastic(0x12151c, 0.55), black: mat.plastic(0x17181a, 0.5),
    steel: mat.metal(0xc3c8cc, 0.32), iron: mat.metal(0xa9aeb2, 0.42), solder: mat.solder(), slot: mat.metal(0x3d4144, 0.6), gold: mat.gold(), copper: mat.copper(), spring: mat.metal(0xd58a4c, 0.3), silver: mat.metal(0xf0f1ef, 0.18),
    bobbin: mat.plastic(0xe9e6da, 0.5), dark: mat.matte(0x07090c), cer: mat.matte(0xd8d2c2, 0.7), res: mat.plastic(0x16171b, 0.4), white: mat.plastic(0xf2f1ea, 0.4),
  };
  const root = new THREE.Group(), pcb = new THREE.Group(); root.add(pcb); root.position.z = -ZC;

  /* ---------- board ---------- */
  const s = rrect(BW, BH, 0.6); HOLES.forEach(([x, y]) => s.holes.push(circ(x, y, 1.5)));
  const SLOTS = CY.flatMap((y) => [[RX + 6.3, y + 3.1], [RX + 6.3, y - 3.1]]);           // milled gaps between mains (COM) and coil pins
  SLOTS.forEach(([x, y]) => s.holes.push(rrect(5.4, 1.1, 0.54, x, y, THREE.Path)));
  pcb.add(mesh(extrude(s, T - 0.16, 0.08, 18), M.pcb, 0, 0, 0.08));
  const punch = (c, X, Y, k) => { c.globalCompositeOperation = 'destination-out'; HOLES.forEach(([x, y]) => { c.beginPath(); c.arc(X(x), Y(y), 1.6 * k, 0, 7); c.fill(); }); SLOTS.forEach(([x, y]) => { c.lineCap = 'round'; c.lineWidth = 1.25 * k; c.beginPath(); c.moveTo(X(x - 2.15), Y(y)); c.lineTo(X(x + 2.15), Y(y)); c.stroke(); }); c.globalCompositeOperation = 'source-over'; };
  const ppm = 29;
  const layer = (back) => decal(BW, BH, (c, w, h) => {
    const k = ppm, X = (x) => (back ? BW / 2 - x : x + BW / 2) * k, Y = (y) => (BH / 2 - y) * k;
    const tr = (col, wd, ...p) => { c.strokeStyle = col; c.lineWidth = wd * k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.stroke(); };
    const pad = (x, y, a, b = a) => { c.fillStyle = '#aab0b2'; c.beginPath(); c.roundRect(X(x) - a * k / 2, Y(y) - b * k / 2, a * k, b * k, a === b ? a * k / 2 : 3); c.fill(); };
    const tx = (t, x, y, sz, al = 'center', rot = 0, col = '#f4f6f2') => { c.save(); c.translate(X(x), Y(y)); c.rotate(rot); c.font = `bold ${sz * k}px ${FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, 0, 0); c.restore(); };
    const ln = (x, y, a, b) => { c.strokeStyle = '#eef1ec'; c.lineWidth = 0.16 * k; c.strokeRect(X(back ? x + a / 2 : x - a / 2), Y(y + b / 2), a * k, b * k); };
    const cu = 'rgba(70,150,84,0.55)';
    if (back) {
      CY.forEach((y) => { [[6, PIN], [0, 0], [-6, -PIN]].forEach(([a, b], i) => { const x1 = i === 1 ? RX + 8 : RX - 7.3; tr(cu, 2.7, [x1, y + a], [i === 1 ? RX + 2 : x1 - 2, y + a], [TX + 2, y + b], [TX, y + b]); }); tr(cu, 0.7, [RX + 6, y + 6], [6, y + 6], [8.6, y + 2.17]); tr(cu, 0.7, [RX + 6, y - 6], [8, y - 6], [16, y - 6], [19, -1.5], [HX, H3[0]]); });
      tr(cu, 0.6, [HX, H4[1]], [18.5, H4[1]], [16.2, CY[0] + 2.17]); tr(cu, 0.6, [HX, H4[2]], [19.5, H4[2]], [19.5, -2.4], [16.2, CY[1] + 2.17]); tr(cu, 1, [HX, H4[3]], [20.8, 1.4], [20.8, -4], [HX, H3[1]]); tr(cu, 1, [HX, H4[0]], [24, 9], [24, -7], [HX, H3[2]]);
      N4.forEach((n, i) => tx(n, HX - 2, H4[i], 1.15, 'left')); N3.forEach((n, i) => tx(n, HX - 2, H3[i], 1.15, 'left'));
      tx('2 Relay Module', 11.5, -15.6, 1.7); tx('10A 250VAC  10A 30VDC', RX, 16.4, 1.3);
      const all = []; CY.forEach((y) => { RPINS.forEach(([a, b]) => all.push([RX + a, y + b, 2.7])); [-1, 0, 1].forEach((i) => all.push([TX, y + i * PIN, 2.9])); [[8.6, 2.17], [8.6, -0.37], [16.2, 2.17], [16.2, -0.37]].forEach(([a, b]) => all.push([a, y + b, 1.7])); }); [...H4, ...H3].forEach((y) => all.push([HX, y, 1.75])); all.forEach(([x, y, d]) => pad(x, y, d));
    } else {
      CY.forEach((y, q) => { const n = q + 1;
        tr(cu, 2.4, [TX, y + PIN], [RX - 7.3, y + 6]); tr(cu, 2.4, [TX, y], [RX, y]); tr(cu, 2.4, [TX, y - PIN], [RX - 7.3, y - 6]);
        tr(cu, 0.6, [6.3, y + 5.9], [6.3, y + 8], [4.4, y + 9], [2, y + 6]); tr(cu, 0.6, [6.3, y + 1.6], [6.3, y - 0.2]); tr(cu, 0.5, [8.6, y - 0.37], [7.4, y - 1.6]); tr(cu, 0.5, [7.2, y - 4.6], [9.8, y - 3.6]); tr(cu, 0.5, [12.4, y - 3.6], [13.6, y - 3.6]); tr(cu, 0.5, [16.2, y - 0.37], [16.2, y - 3.6]);
        ['NO', 'COM', 'NC'].forEach((t, i) => tx(t + n, -16.4, y + (1 - i) * PIN, 1.5, 'center', -Math.PI / 2));
        ln(12.4, y + 0.9, 9.3, 5.3); c.lineWidth = 0.16 * k; c.beginPath(); c.arc(X(16.75), Y(y + 3.0), 0.28 * k, 0, 7); c.fillStyle = '#eef1ec'; c.fill();
        ln(6.3, y + 3.7, 3.2, 6); ln(6.3, y - 1.1, 3.6, 3.1); ln(6.3, y - 4.6, 3.4, 1.9); ln(11.1, y - 3.6, 3.4, 1.9); ln(14.9, y - 3.6, 3.4, 1.9);
        tx('U' + n, 12.4, y + 4.3, 1.15); tx('D' + n, 6.3, y + 7.4, 1.15); tx('Q' + n, 8.72, y - 2.42, 0.95); tx('R' + (n + 2), 6.3, y - 6.3, 1.1); tx('IN' + n, 11.1, y - 5.3, 1.1); tx('R' + n, 14.9, y - 5.3, 1.1);
        pad(6.3, y + 5.95, 1.8, 1.2); pad(6.3, y + 1.45, 1.8, 1.2); [[5.35, -2.3], [7.25, -2.3], [6.3, 0.1]].forEach(([a, b]) => pad(a, y + b, 0.95, 1.1)); [[6.3, -4.6], [11.1, -3.6], [14.9, -3.6]].forEach(([a, b]) => { pad(a - 1.05, y + b, 0.95, 1.4); pad(a + 1.05, y + b, 0.95, 1.4); }); [[8.6, 2.17], [8.6, -0.37], [16.2, 2.17], [16.2, -0.37]].forEach(([a, b]) => pad(a, y + b, 1.7));
      });
      N4.forEach((n, i) => tx(n, HX - 1.75, H4[i], 1.55, 'right')); N3.forEach((n, i) => tx(n, HX - 1.75, H3[i], i ? 1.55 : 1.4, 'right'));
      ln(HX, (H4[0] + H4[3]) / 2, 3, 10.7); ln(HX, H3[1], 3, 8.15);
      tx('2 Relay Module', 12.6, -16.3, 1.75); tx('K1', RX, 17.3, 1.4); tx('K2', RX, -17.3, 1.4); tx('5V', 12.6, 17.2, 1.4);
    }
    HOLES.forEach(([x, y]) => { c.fillStyle = '#c9cdce'; c.beginPath(); c.arc(X(x), Y(y), 2.0 * k, 0, 7); c.fill(); });
    punch(c, X, Y, k);
  }, { ppm, rough: 0.5 });
  const front = layer(false); front.position.z = T + 0.02; const rear = layer(true); rear.rotation.y = Math.PI; rear.position.z = -0.02; pcb.add(front, rear);

  /* ---------- solder joints on the back ---------- */
  const jointG = lathe([[1, 0], [0.86, 0.12], [0.6, 0.36], [0.44, 0.7], [0.4, 0.78], [0.4, 1], [0.33, 1.05], [0, 1.05]], 14);
  const joint = (x, y, r, h = 1.5) => { const j = mesh(jointG, M.solder, x, y, 0, -Math.PI / 2, 0, 0); j.scale.set(r, h, r); pcb.add(j); };

  /* ---------- screw terminal blocks ---------- */
  const TL = 15.24, up = rrect(5.7, TL - 0.3, 0.25, 0.75, 0); [-1, 0, 1].forEach((i) => up.holes.push(circ(0.55, i * PIN, 2.1)));
  const upG = extrude(up, 3, 0.14, 16), fr = rrect(TL - 0.24, 6.76, 0.15, 0, 3.5); [-1, 0, 1].forEach((i) => fr.holes.push(rrect(3.5, 4.1, 0.3, i * PIN, 3.3, THREE.Path)));
  const frG = extrude(fr, 3.2, 0.12), seg = (sgn) => { const p = new THREE.Shape(), r = 1.86, a = Math.asin(0.4 / r); p.absarc(0, 0, r, a, Math.PI - a, false); p.closePath(); return extrude(p, 0.7, 0.08, 14); }, segG = seg(), headG = cyl(2.02, 2.02, 1.6, 28), slotG = box(3.5, 0.9, 0.1, 0), rimG = new THREE.TorusGeometry(2.14, 0.13, 6, 32);
  const coreG = box(4, TL - 0.02, 7, 0.15), ribG = box(0.5, 0.35, 9.6, 0.1), plateG = box(2.6, 3.3, 0.5, 0.1), jawG = box(2.4, 3.3, 0.45, 0.1), wallG = box(2.4, 0.3, 3.8, 0.05), blockG = box(0.6, 3.6, 4.2, 0), shankG = cyl(1.1, 1.1, 1.5, 16);
  CY.forEach((y, q) => { const t = new THREE.Group(); t.position.set(TX, y, T); pcb.add(t);
    t.add(mesh(upG, M.term, 0, 0, 6.85), mesh(frG, M.term, -0.5, 0, 0, Math.PI / 2, -Math.PI / 2, 0), mesh(coreG, M.term, 1.8, 0, 3.5));
    [-1, 0, 1].forEach((i) => { const Y = i * PIN, g = group(mesh(headG, M.steel, 0, 0, -0.8, Math.PI / 2, 0, 0), mesh(segG, M.steel, 0, 0, 0.06), mesh(slotG, M.slot, 0, 0, 0.03), mesh(segG, M.steel, 0, 0, 0.06, 0, 0, Math.PI)); g.position.set(0.55, Y, 7.95); g.rotation.z = [0.5, -0.35, 1.15, 0.2, 1.3, -0.6][q * 3 + i + 1];
      t.add(g, mesh(rimG, M.term, 0.55, Y, 9.98), mesh(blockG, M.dark, -0.35, Y, 3.3), mesh(plateG, M.steel, -1.75, Y, 1.6), mesh(jawG, M.steel, -1.7, Y, 4.85), mesh(wallG, M.steel, -1.7, Y + 1.6, 3.3), mesh(wallG, M.steel, -1.7, Y - 1.6, 3.3));
      joint(TX, y + Y, 1.35, 1.9); });
    [-1.5, -0.5, 0.5, 1.5].forEach((i) => { if (Math.abs(i) < 1) t.add(mesh(ribG, M.term, 3.7, i * PIN, 4.9)); });
  });

  /* ---------- relays ---------- */
  const coverG = loft(19, 15.5, 0.9, [[1, 14.6], [1, 14.6], [1, 0.35], [1, 0.35], [0, 0.35], ...roundTop(0.35, 15.5, 0.7)]);
  const label = decal(17.6, 14, (c, w, h) => { const k = w / 17.6; c.textBaseline = 'middle'; c.lineCap = 'round';
    const T2 = (t, x, y, sz, wd = 9, al = 'center') => { c.font = `bold ${sz * k}px ${FONT}`; c.textAlign = al; for (const [o, col] of [[0.07, 'rgba(0,14,52,.55)'], [0, '#dfe8f5']]) { c.fillStyle = col; c.fillText(t, (x + o) * k, (y + o) * k, wd * k); } };
    T2('SONGLE', 10.1, 2.35, 2.75, 11.4); c.strokeStyle = c.fillStyle = '#dfe8f5'; c.lineWidth = 0.28 * k; c.beginPath(); c.ellipse(2.55 * k, 2.3 * k, 1.5 * k, 1.15 * k, 0, 0, 7); c.stroke(); T2('S', 2.55, 2.4, 1.8, 2);
    T2('10A 250VAC  10A 125VAC', 8.8, 5.35, 1.38, 15.8); T2('10A   30VDC  10A   28VDC', 8.8, 7.35, 1.38, 15.8); T2('SRD-05VDC-SL-C', 8.8, 10, 1.98, 15.8);
    c.lineWidth = 0.17 * k; c.beginPath(); c.arc(3.1 * k, 12.55 * k, 0.8 * k, 0, 7); c.stroke(); T2('CQC', 3.1, 12.6, 0.68, 1.3); T2('c', 6.2, 12.9, 1.1); T2('RU', 7.7, 12.5, 1.5, 1.9); T2('us', 9.4, 12.9, 1); c.beginPath(); c.moveTo(12.2 * k, 13.3 * k); c.lineTo(13.1 * k, 11.75 * k); c.lineTo(14 * k, 13.3 * k); c.closePath(); c.stroke(); T2('TUV', 13.1, 12.95, 0.52, 1); }, { ppm: 40, rough: 0.5 });
  const turns = 17, prof = [[2.3, 4.3]]; for (let i = 0; i <= turns * 4; i++) prof.push([4.62 + 0.13 * Math.abs(Math.sin(i / 4 * Math.PI)), 4.3 + 5.75 * i / (turns * 4)]); prof.push([2.3, 10.05]);
  const coilG = lathe(prof, 40), flG = lathe([[2.2, 0], [5.25, 0], [5.35, 0.1], [5.35, 0.6], [5.25, 0.7], [2.2, 0.7]], 40), coreIG = cyl(1.9, 1.9, 8, 28), poleG = lathe([[0, 0], [2.95, 0], [3.05, 0.1], [3.05, 0.5], [2.9, 0.62], [0, 0.62]], 36);
  const baseG = loft(16.9, 13.4, 0.5, [[0, 0.2], ...roundTop(0.2, 2.3, 0.25)]), skirtG = loft(18.8, 15.3, 0.8, [[0, 0.05], [0, 0.34], [0, 0.34]]);
  const L = new THREE.Shape(); [[-4.6, 0], [7.5, 0], [7.5, 8.75], [6.4, 8.75], [6.4, 1.1], [-4.6, 1.1]].forEach(([a, b], i) => (i ? L.lineTo(a, b) : L.moveTo(a, b))); const yokeG = extrude(L, 9.4, 0.06);
  const plate = new THREE.Shape(); [[0.35, -4.6], [0.35, 4.6], [-9, 4.6], [-11, 2.6], [-11, -2.6], [-9, -4.6]].forEach(([a, b], i) => (i ? plate.lineTo(a, b) : plate.moveTo(a, b))); const armG = extrude(plate, 0.66, 0.07);
  const strip = new THREE.Shape(); [[0.1, -2.9], [0.1, 2.9], [-9.5, 2.9], [-11.5, 1.45], [-15.4, 1.45], [-15.7, 1.15], [-15.7, -1.15], [-15.4, -1.45], [-11.5, -1.45], [-9.5, -2.9]].forEach(([a, b], i) => (i ? strip.lineTo(a, b) : strip.moveTo(a, b))); const stripG = extrude(strip, 0.18, 0.02);
  const bend = new THREE.Shape(); bend.moveTo(0, 0.8); bend.quadraticCurveTo(1.25, 0.85, 1.05, -0.8); bend.lineTo(0.6, -2.1); bend.lineTo(0.6, -4.6); bend.lineTo(0.4, -4.6); bend.lineTo(0.4, -2.05); bend.lineTo(0.85, -0.8); bend.quadraticCurveTo(0.98, 0.62, 0, 0.6); const bendG = extrude(bend, 5.2, 0.02);
  const discG = lathe([[0, -0.42], [0.85, -0.42], [1.12, -0.24], [1.12, 0.24], [0.85, 0.42], [0, 0.42]], 24), rivG = lathe([[0.75, 0], [0.7, 0.2], [0.4, 0.36], [0, 0.4]], 18), postG = box(0.5, 1.7, 1, 0.08), armFG = box(2.6, 6.6, 0.42, 0.1), pinG = box(0.8, 0.8, 3.2, 0.1), coilPinG = box(0.6, 0.6, 3.2, 0.08);
  const PX = 6.95, PZ = 11.15, REST = Math.asin(1 / 14.35), MX = PX - 14.35, arms = [], leds = [];
  const post = (z, top) => { const p = mesh(postG, M.spring, -8, z, (1.5 + top) / 2); p.scale.z = top - 1.5; return p; };
  CY.forEach((y) => { const r = new THREE.Group(); r.position.set(RX, y, T); pcb.add(r);
    r.add(mesh(skirtG, M.base), mesh(baseG, M.base), mesh(yokeG, M.iron, 0, 4.7, 2.35, Math.PI / 2, 0, 0));
    r.add(mesh(flG, M.bobbin, 0.3, 0, 3.6, Math.PI / 2, 0, 0), mesh(flG, M.bobbin, 0.3, 0, 10.02, Math.PI / 2, 0, 0), mesh(coilG, M.copper, 0.3, 0, 0, Math.PI / 2, 0, 0), mesh(coreIG, M.iron, 0.3, 0, 7, Math.PI / 2, 0, 0), mesh(poleG, M.iron, 0.3, 0, 10.5, Math.PI / 2, 0, 0));
    // spring anchor on the yoke = COM, coil ends to their pins
    r.add(mesh(bendG, M.spring, PX + 0.05, 2.6, PZ, Math.PI / 2, 0, 0), mesh(rivG, M.iron, PX + 0.62, 1.3, 7.6, 0, 0, -Math.PI / 2), mesh(rivG, M.iron, PX + 0.62, -1.3, 7.6, 0, 0, -Math.PI / 2), mesh(pinG, M.solder, 8, 0, 2.2));
    for (const d of [-1, 1]) r.add(mesh(coilPinG, M.solder, 6, d * 6, 2.8), mesh(tube([[6, d * 6, 4], [5.4, d * 5.9, 4.1], [4, d * 4.6, 4.5], [2.2, d * 4.45, d > 0 ? 4.7 : 9.2]], 0.1, 20), M.copper), mesh(tube([[6.4, d * 6, 3.4], [6, d * 6.42, 3.55], [5.6, d * 6, 3.7], [6, d * 5.6, 3.85], [6.4, d * 6, 4]], 0.09, 20), M.copper));
    // fixed contacts: NO below (y > 0 side), NC above (y < 0 side)
    r.add(post(5.4, 11.3), mesh(armFG, M.spring, MX, 2.9, 11.1), mesh(discG, M.silver, MX, 0, 11.35, Math.PI / 2, 0, 0));
    r.add(post(-5.4, 14.3), mesh(armFG, M.spring, MX, -2.9, 14.25), mesh(discG, M.silver, MX, 0, 13.98, Math.PI / 2, 0, 0));
    const a = group(mesh(armG, M.iron, 0, 0, 0.07), mesh(stripG, M.spring, 0, 0, 0.84), mesh(discG, M.silver, -14.35, 0, 1.02, Math.PI / 2, 0, 0)); for (const d of [-1, 1]) a.add(mesh(rivG, M.iron, -4, d * 1.6, 1.03, Math.PI / 2, 0, 0), mesh(rivG, M.iron, -8.2, d * 1.6, 1.03, Math.PI / 2, 0, 0)); a.position.set(PX, 0, PZ); a.rotation.y = REST; r.add(a); arms.push(a);
    const lb = label.clone(); lb.position.set(0, 0, 15.53); const cv = group(mesh(coverG, M.cover), lb, mesh(lathe([[0.55, 0], [0.5, 0.16], [0.3, 0.2], [0, 0.2]], 16), M.cover, 8.2, 6.5, 15.45, Math.PI / 2, 0, 0)); r.add(explode(cv, 0, y > 0 ? 21 : -15, 20));
    RPINS.forEach(([px, py], i) => joint(RX + px, y + py, 1.2, 1.7));
  });

  /* ---------- small parts of each channel ---------- */
  const legC = new THREE.Shape(); [[0, 0], [0.9, 0], [0.9, -4.1], [0.65, -4.1], [0.65, -0.25], [0, -0.25]].forEach(([a, b], i) => (i ? legC.lineTo(a, b) : legC.moveTo(a, b)));
  const legG = extrude(legC, 1.1, 0.03), optoB = loft(6.4, 4.58, 0.15, [[0.22, 0.7], [0, 2.3], [0, 2.3]]), optoT = loft(6.4, 4.58, 0.15, [[0, 2.3], [0.2, 4.0], [0.28, 4.12], [0.42, 4.16]]), frameG = box(2.1, 1, 0.2, 0.03), dieG = box(0.7, 0.7, 0.3, 0.05), domeG = new THREE.SphereGeometry(1.25, 20, 10, 0, 7, 0, Math.PI / 2);
  const optoL = decal(5.6, 3.8, (c, w, h) => { const k = w / 5.6; c.fillStyle = '#c9ccd0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${1.55 * k}px ${FONT}`; c.fillText('817C', w / 2, 1.35 * k); c.font = `${0.95 * k}px ${FONT}`; c.fillText('F 512', w / 2, 2.75 * k); c.fillStyle = '#050506'; c.beginPath(); c.arc(5.05 * k, 0.55 * k, 0.36 * k, 0, 7); c.fill(); }, { ppm: 40 });
  const chipB = box(1.35, 1.22, 0.5, 0.05), chipE = box(0.4, 1.26, 0.56, 0.08), chipW = box(1.4, 1.24, 0.16, 0.03), fillG = box(0.5, 1.3, 0.22, 0.1), r102 = decal(1.3, 1.1, (c, w, h) => { c.fillStyle = '#f0f0ec'; c.font = `bold ${h * 0.62}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('102', w / 2, h * 0.54); }, { ppm: 60 });
  const m7 = decal(2.4, 3.9, (c, w, h) => { c.fillStyle = '#d5d7d8'; c.fillRect(0, h * 0.04, w, h * 0.13); c.font = `bold ${h * 0.29}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('M7', w / 2, h * 0.58); }, { ppm: 40 });
  const j3y = decal(2.6, 1.2, (c, w, h) => { c.fillStyle = '#c9ccd0'; c.font = `bold ${h * 0.68}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('J3Y', w / 2, h * 0.55); }, { ppm: 40 });
  const dioG = loft(2.6, 4.3, 0.12, [[0.12, 0.1], [0, 1], [0.14, 2.05], [0.25, 2.12]]), dioE = box(1.5, 0.6, 1.1, 0.12), sotG = loft(2.9, 1.35, 0.08, [[0.08, 0.1], [0, 0.6], [0.1, 1.02], [0.17, 1.08]]), sotL = box(0.42, 0.75, 0.14, 0.05), sotV = box(0.42, 0.14, 0.55, 0.04);
  const halo = decal(9, 9, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,90,70,.95)'); g.addColorStop(0.2, 'rgba(255,40,30,.55)'); g.addColorStop(0.55, 'rgba(255,20,20,.14)'); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }, { ppm: 20 });
  halo.material.dispose(); halo.material = new THREE.MeshBasicMaterial({ map: halo.material.map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }); halo.receiveShadow = false;
  const chip = (x, y, res) => { const g = new THREE.Group(); g.position.set(x, y, T); for (const d of [-1, 1]) g.add(mesh(chipE, M.solder, d * 0.82, 0, 0.3), mesh(fillG, M.solder, d * 1.15, 0, 0.1)); if (res) { const l = r102.clone(); l.position.z = 0.585; g.add(mesh(chipB, M.res, 0, 0, 0.32), l); } else g.add(mesh(chipW, M.white, 0, 0, 0.14)); pcb.add(g); return g; };
  CY.forEach((y) => {
    const o = new THREE.Group(); o.position.set(12.4, y + 0.9, T); const ol = optoL.clone(); ol.position.z = 4.18; pcb.add(o);
    o.add(mesh(optoB, M.black), explode(group(mesh(optoT, M.black), mesh(new THREE.ShapeGeometry(rrect(6.3, 4.5, 0.15)), M.black, 0, 0, 2.31, Math.PI, 0, 0), ol), 0, 0, 6));
    // inside: infrared LED (right, input side) facing the phototransistor (left) under clear gel
    for (const d of [-1, 1]) { for (const e of [-1, 1]) o.add(mesh(legG, M.solder, d * 2.95, e * 1.27 - d * 0.55 * -1, 2.4, Math.PI / 2, d < 0 ? Math.PI : 0, 0), mesh(frameG, M.steel, d * 1.95, e * 1.27, 2.32)); o.add(mesh(dieG, d > 0 ? M.gold : M.res, d * 1.35, 1.0, 2.55)); }
    o.add(mesh(domeG, optoGel, 0, 0, 2.3, Math.PI / 2, 0, 0)); o.children[o.children.length - 1].scale.set(1.9, 0.75, 1.3);
    [[8.6, 2.17], [8.6, -0.37], [16.2, 2.17], [16.2, -0.37]].forEach(([a, b]) => { joint(a, y + b, 0.8, 1.4); const f = mesh(jointG, M.solder, a, y + b, T, Math.PI / 2, 0, 0); f.scale.set(0.78, 0.7, 0.78); pcb.add(f); });
    const d = new THREE.Group(); d.position.set(6.3, y + 3.7, T); const dl = m7.clone(); dl.position.z = 2.14; d.add(mesh(dioG, M.black), mesh(dioE, M.solder, 0, 2.25, 0.55), mesh(dioE, M.solder, 0, -2.25, 0.55), dl); pcb.add(d);
    const q = new THREE.Group(); q.position.set(6.3, y - 1.1, T); const ql = j3y.clone(); ql.position.z = 1.1; q.add(mesh(sotG, M.black), ql); for (const [a, b] of [[-0.95, -1], [0.95, -1], [0, 1]]) q.add(mesh(sotL, M.solder, a, b * 1.2, 0.09), mesh(sotV, M.solder, a, b * 0.82, 0.34)); pcb.add(q);
    chip(6.3, y - 4.6, 1); chip(14.9, y - 3.6, 1); const l = chip(11.1, y - 3.6, 0), lm = new THREE.MeshPhysicalMaterial({ color: 0xf0b9ae, emissive: 0xff1a10, emissiveIntensity: 0, roughness: 0.2, clearcoat: 1, transparent: true, opacity: 0.95 }), h = halo.clone(); h.position.z = 0.95; h.visible = false; l.add(mesh(box(1.2, 1.16, 0.55, 0.14), lm, 0, 0, 0.42), h); leds.push([lm, h]);
  });

  /* ---------- pin headers (no jumper cap on JD-VCC) ---------- */
  const oct = new THREE.Shape(); [[-1.24, -0.85], [-0.85, -1.26], [0.85, -1.26], [1.24, -0.85], [1.24, 0.85], [0.85, 1.26], [-0.85, 1.26], [-1.24, 0.85]].forEach(([a, b], i) => (i ? oct.lineTo(a, b) : oct.moveTo(a, b))); const hdG = extrude(oct, 2.4, 0.03), hpG = loft(0.64, 0.64, 0.04, [[0, -1.2], [0, 8.1], [0, 8.1], [0.18, 8.6]], 1);
  [...H4, ...H3].forEach((y) => { pcb.add(mesh(hdG, M.black, HX, y, T + 0.05), mesh(hpG, M.gold, HX, y, T)); joint(HX, y, 0.85, 1.5); });

  const anchors = {}, az = -ZC + T;
  CY.forEach((y, q) => ['NO', 'COM', 'NC'].forEach((n, i) => { anchors[n + (q + 1)] = [TX - 3.8, y + (1 - i) * PIN, az + 3.3]; }));
  N4.forEach((n, i) => { anchors[n] = [HX, H4[i], az + 8.6]; }); anchors['JD-VCC'] = [HX, H3[0], az + 8.6];
  const set = (st = {}) => ['ch1', 'ch2'].forEach((k, i) => { if (!(k in st)) return; const on = !!st[k]; arms[i].rotation.y = on ? 0 : REST; leds[i][0].emissiveIntensity = on ? 3.2 : 0; leds[i][1].visible = on; });
  return { group: group(root), anchors, set };
}
const optoGel = mat.glass(0xf3e3b0, 0.35);
