// 12 V 3 A switching adapter (closed "brick" 46 x 88 x 30 mm, IEC C8 inlet) with its output cable and a male 5.5 x 2.1 mm barrel plug
import { THREE, mat, mesh, box, cyl, tube, lathe, extrude, decal, group, explode } from '../kit.js';
export const view = { az: -12, el: 22 };
const PI = Math.PI, W = 46, H = 88, RC = 7;

// Hollow half shell: a rounded rectangle swept along a [inset, z] profile. Openings in the end walls come from raising the rim (z) there.
function halfShell(topHalf, topZ, botHalf, botZ) {
  const ring = [], corner = (sx, sy, a0) => { for (let i = 0; i <= 10; i++) { const a = a0 + i / 10 * PI / 2; ring.push([sx * (W / 2 - RC), sy * (H / 2 - RC), Math.cos(a), Math.sin(a), 0]); } };
  const notch = (s, a, z) => { for (const [x, q] of [[a, 0], [a, z], [-a, z], [-a, 0]]) ring.push([s * x, s * (H / 2 - RC), 0, s, q]); };
  corner(1, 1, 0); notch(1, topHalf, topZ); corner(-1, 1, PI / 2); corner(-1, -1, PI); notch(-1, botHalf, botZ); corner(1, -1, 1.5 * PI);
  const arc = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; arc.push([3 * (1 - Math.cos(a)), 12 + 3 * Math.sin(a)]); }
  // runs of points; shading is smooth inside a run and sharp between runs
  const runs = [[[2, 0], [0.45, 0]], [[0.45, 0], [0.45, 0.45]], [[0.45, 0.45], [0, 0.75]], [[0, 0.75], ...arc], [[3, 15], [4, 15]], [[4, 15], [4.4, 14.55]], [[2, 13], [2, 0]]];
  const pos = [], idx = [], n = ring.length;
  const put = ([ins, z]) => ring.forEach(([cx, cy, nx, ny, q]) => pos.push(cx + nx * (RC - ins), cy + ny * (RC - ins), Math.max(z, q)));
  for (const run of runs) run.forEach((p, k) => { const b = pos.length / 3; put(p); if (k) for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(b - n + i, b - n + j, b + j, b - n + i, b + j, b + i); } });
  for (const [ins, z, up] of [[4.4, 14.55, 1], [2, 13, 0]]) { const b = pos.length / 3; put([ins, z]); pos.push(0, 0, z); for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(b + n, ...(up ? [b + i, b + j] : [b + j, b + i])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const rrect = (w, h, r, s = new THREE.Shape()) => { const x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, 1.5 * PI); return s; };

function label(c, w, h) {
  const u = w / 36; c.scale(u, u); const X = 18;
  c.fillStyle = '#c3c7c9'; c.beginPath(); c.roundRect(0, 0, 36, h / u, 1.2); c.fill();
  c.fillStyle = '#0c0d0e'; c.strokeStyle = '#0c0d0e'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const t = (s, x, y, f, a = 'center', mw) => { c.textAlign = a; c.font = f + ' Arial, Helvetica, sans-serif'; c.fillText(s, x, y, mw); };
  c.fillRect(0, 2.2, 36, 6.6); c.fillStyle = '#eceff0'; t('AC/DC ADAPTER', X, 7, 'bold 4.1px', 'center', 33); c.fillStyle = '#0c0d0e';
  t('MODEL: SPA-1203', X, 12.6, 'bold 2.4px');
  t('INPUT:', 2.2, 17.4, 'bold 2.7px', 'left'); t('100-240V~  50/60Hz  1.0A', 2.2, 20.9, '2.65px', 'left', 31.6);
  t('OUTPUT:', 2.2, 26, 'bold 2.7px', 'left');
  t('12V', 2.2, 33.2, 'bold 7.2px', 'left'); t('3A', 33.8, 33.2, 'bold 7.2px', 'right');
  c.fillRect(18, 29, 5, 0.75); for (const x of [18, 19.9, 21.8]) c.fillRect(x, 31, 1.2, 0.75);      // DC symbol
  c.lineWidth = 0.5; const ring = (x, s) => { c.beginPath(); c.arc(x, 40.5, 2.3, 0, 7); c.stroke(); c.fillRect(x - 1.3, 40.2, 2.6, 0.6); if (s) c.fillRect(x - 0.3, 39.2, 0.6, 2.6); };
  ring(6.5, 0); ring(29.5, 1); c.beginPath(); c.moveTo(8.8, 40.5); c.lineTo(14.6, 40.5); c.moveTo(18, 40.5); c.lineTo(27.2, 40.5); c.stroke();
  c.lineWidth = 0.7; c.beginPath(); c.arc(18, 40.5, 3.2, 0.75, 2 * PI - 0.75); c.stroke(); c.beginPath(); c.arc(18, 40.5, 1.25, 0, 7); c.fill();
  c.lineWidth = 0.35; c.beginPath(); c.moveTo(2, 45.6); c.lineTo(34, 45.6); c.stroke();
  c.lineWidth = 0.45; c.strokeRect(3, 47.6, 5, 5); c.strokeRect(4.3, 48.9, 2.4, 2.4);                                       // class II
  c.beginPath(); c.moveTo(10.4, 50); c.lineTo(13.6, 47.4); c.lineTo(16.8, 50); c.moveTo(11.3, 49.4); c.lineTo(11.3, 52.6); c.lineTo(15.9, 52.6); c.lineTo(15.9, 49.4); c.stroke();   // indoor use
  let x = 19.4; for (const b of '3121132112312113211231213') { c.fillRect(x, 47.5, b * 0.16, 3.4); x += b * 0.16 + 0.24; } t('S/N 2412 003187', 26.4, 53, '1.7px');
}

function board(led) {
  const g = new THREE.Group(), tin = mat.solder(), blk = mat.plastic(0x1b1c1f), alu = mat.metal(0xb9bec2, 0.42), T = -8.4;                    // T = top face of the PCB
  const add = (...o) => { g.add(...o); };
  add(mesh(box(40, 70, 1.6, 0.25), mat.pcb(0x1f6b3c), 0, -3, T - 0.8));
  const silk = decal(39, 69, (c, w) => { const u = w / 39; c.scale(u, u); c.translate(19.5, 34.5 - 3); c.scale(1, -1); c.strokeStyle = c.fillStyle = '#e8efe6'; c.lineWidth = 0.22;
    c.setLineDash([1.2, 0.8]); c.beginPath(); c.moveTo(-19, -25.6); c.lineTo(19, -25.6); c.stroke(); c.setLineDash([]);
    for (const [x, y, a, b] of [[-13, 26, 9, 9], [9, 27, 15, 7.5], [9, 18.4, 16, 5], [-4, 4, 27, 17], [-4, -15, 25, 20]]) c.strokeRect(x - a / 2, y - b / 2, a, b);
    c.scale(1, -1); c.font = '1.7px Arial'; for (const [s, x, y] of [['L', -18.8, -30], ['N', 17.6, -30], ['BD1', 13, -14.7], ['Q1', 11.2, 9.6], ['HOT', -18.8, 24.8], ['COLD', -18.8, 28], ['+12V', -3, 36], ['GND', 3.5, 36]]) c.fillText(s, x, y); }, { ppm: 14 });
  silk.position.set(0, -3, T + 0.03); add(silk);
  const pin = cyl(0.32, 0.32, 3, 8), dot = new THREE.SphereGeometry(0.95, 10, 5, 0, 7, 0, PI / 2);
  const legs = (pts) => { for (const [x, y] of pts) add(mesh(pin, tin, x, y, T + 0.6, PI / 2), mesh(dot, tin, x, y, T - 1.6, -PI / 2)); };
  // fuse, varistor, X capacitor, choke
  add(mesh(lathe([[0, 0], [4, 0], [4.2, 0.3], [4.2, 7.4], [3.8, 7.9], [0, 7.9]], 32), mat.plastic(0x2a2c30), -13, 26, T + 0.8, PI / 2));
  const fuse = decal(6, 5, (c, w) => { c.fillStyle = '#e6e6e6'; c.textAlign = 'center'; c.font = `bold ${w * 0.25}px Arial`; c.fillText('T3.15A', w / 2, w * 0.38); c.fillText('250V', w / 2, w * 0.66); }); fuse.position.set(-13, 26, T + 8.75); add(fuse);
  add(mesh(box(14, 6.5, 12, 0.5), mat.plastic(0xe0b11c), 10, 27.4, T + 6.3));
  const xc = decal(12, 5, (c, w) => { c.fillStyle = '#3a2c05'; c.textAlign = 'center'; c.font = `bold ${w * 0.15}px Arial`; c.fillText('0.22µF X2', w / 2, w * 0.2); c.fillText('275V~', w / 2, w * 0.36); }); xc.position.set(10, 27.4, T + 12.35); add(xc);
  const core = new THREE.TorusGeometry(4.6, 2.1, 12, 36), cu = mat.copper(), turn = new THREE.TorusGeometry(2.55, 0.4, 6, 14);
  add(mesh(core, mat.plastic(0x2f6d4a), -12, 16.6, T + 3)); for (let s = 0; s < 2; s++) for (let i = 0; i < 9; i++) { const a = s * PI + 0.45 + i * 0.28, m = mesh(turn, cu, -12 + 4.6 * Math.cos(a), 16.6 + 4.6 * Math.sin(a), T + 3); m.rotation.set(PI / 2, a, 0, 'ZXY'); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(Math.cos(a), Math.sin(a), 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.sin(a), -Math.cos(a), 0))); add(m); }
  // bridge rectifier
  add(mesh(box(15, 3.8, 11, 0.4), blk, 8.5, 18.4, T + 8));
  for (const x of [2.8, 6.6, 10.4, 14.2]) add(mesh(box(0.9, 0.6, 4, 0.1), tin, x, 18.4, T + 1));
  const bd = decal(14, 9.6, (c, w) => { c.fillStyle = '#e8e8e8'; c.textAlign = 'center'; c.font = `bold ${w * 0.16}px Arial`; c.fillText('KBP307', w / 2, w * 0.27); c.font = `bold ${w * 0.17}px Arial`; ['+', '~', '~', '-'].forEach((s, i) => c.fillText(s, w * (0.09 + i * 0.27), w * 0.6)); }); bd.position.set(8.5, 16.45, T + 8); bd.rotation.x = PI / 2; add(bd);
  // main 400 V capacitor, lying down
  const cap = (R, L, sleeve, txt, x, y, z, lie) => {
    const q = group(mesh(lathe([[R - 1.3, 0], [R - 0.2, 0], [R, 0.35], [R, 1.6], [R - 0.45, 2.1], [R, 2.6], [R, L - 0.4], [R - 0.3, L - 0.05], [R - 1.1, L]], 40), mat.plastic(sleeve, 0.35)), mesh(lathe([[R - 1, L - 0.25], [0, L - 0.25]], 40), alu), mesh(cyl(R - 1.2, R - 1.2, 0.3, 30), mat.matte(0x222222), 0, 0.25, 0));
    for (const a of [0, 1, 2]) q.add(mesh(box((R - 1.4) * 2, 0.06, 0.25, 0), mat.matte(0x6a7074), 0, L - 0.2, 0, 0, a * PI / 3));
    const cv = decal(1, 1, () => {}, { ppm: 2 }); cv.geometry = new THREE.CylinderGeometry(R + 0.04, R + 0.04, L - 4, 40, 1, true); const C = document.createElement('canvas'); C.width = 1000; C.height = Math.round(1000 * (L - 4) / (2 * PI * R)); txt(C.getContext('2d'), 1000, C.height); cv.material.map = new THREE.CanvasTexture(C); cv.material.map.colorSpace = THREE.SRGBColorSpace; cv.position.y = L / 2 + 1; q.add(cv);
    if (lie) q.rotation.z = -PI / 2; else q.rotation.x = PI / 2; q.position.set(x, y, z); add(q); return cv;
  };
  const big = cap(7.6, 25, 0x1d2733, (c, w, h) => { c.fillStyle = '#d9c27a'; for (const x of [250, 750]) { c.save(); c.translate(x, h / 2); c.textAlign = 'center'; c.rotate(-PI / 2); c.font = 'bold 74px Arial'; c.fillText('400V', 0, -40); c.fillText('68µF', 0, 44); c.font = '34px Arial'; c.fillText('105°C', 0, 100); c.restore(); } c.fillRect(400, 0, 60, h); c.fillStyle = '#1d2733'; for (let y = 25; y < h; y += 90) c.fillRect(412, y, 36, 10); }, -17, 4, T + 7.8, 1);
  big.rotation.y = -PI / 2 + 0.15; legs([[-18.2, 6.5], [-18.2, 1.5]]);
  // primary heatsink with MOSFET
  const sink = (x, y, L, h, s) => { const p = group(mesh(box(1.8, L, h, 0.2), alu, 0, 0, h / 2)); for (let i = 0; i < 4; i++) p.add(mesh(box(2.6, 1, h - 0.6, 0.15), alu, s * 1.6, -L / 2 + 1 + i * (L - 2) / 3, h / 2)); p.position.set(x, y, T + 0.2); return p; };
  const to220 = (x, y, s) => { const p = group(mesh(box(1.3, 10, 15.4, 0.15), tin, 0, 0, 11.6), mesh(box(4.2, 10, 8.8, 0.4), blk, -s * 1.2, 0, 8), mesh(cyl(2.4, 2.4, 1.6, 20), tin, -s * 1.2, 0, 16, 0, 0, PI / 2), mesh(cyl(1.3, 1.3, 1.7, 6), mat.matte(0x222222), -s * 1.3, 0, 16, 0, 0, PI / 2)); for (const k of [-2.54, 0, 2.54]) p.add(mesh(box(0.5, 0.9, 5, 0.08), tin, -s * 1.4, k, 1.5)); p.position.set(x, y, T - 0.4); return p; };
  add(sink(16.6, -3, 27, 18.6, 1), to220(14.9, 2, 1));
  // transformer: ferrite E cores, bobbin, windings under yellow tape
  const fer = mat.matte(0x3c3e42, 0.6), tape = mat.plastic(0xf2c21a, 0.3), t = new THREE.Group();
  for (const x of [-10.2, 10.2]) t.add(mesh(box(5.2, 11, 17, 0.4), fer, x, 0, 0)); for (const z of [-7, 7.2]) t.add(mesh(box(25.6, 11, 4.2, 0.4), fer, 0, 0, z));
  t.add(mesh(box(14.4, 20, 9.4, 2.6), tape, 0, 0, 0.1), mesh(box(14.8, 20.6, 1, 0.4), blk, 0, 0, 4.7), mesh(box(14.8, 22, 1.6, 0.4), blk, 0, 0, -5.2), mesh(box(14.8, 22, 3.4, 0.4), blk, 0, 0, -7.6));
  t.add(mesh(box(26, 7.6, 18.9, 0.5), tape, 0, 0, 0.1));                                                      // tape band around the core
  t.position.set(-3.6, -14.6, T + 9.6); add(t); legs([[-8.6, -24.6], [-5.2, -24.6], [-1.8, -24.6], [1.6, -24.6]]);
  const tl = decal(9, 5, (c, w) => { c.fillStyle = '#2a2205'; c.textAlign = 'center'; c.font = `bold ${w * 0.23}px Arial`; c.fillText('EE25', w / 2, w * 0.24); c.fillText('12V 3A', w / 2, w * 0.48, w * 0.9); }); tl.position.set(-3.6, -14.6, T + 9.6 + 9.65); add(tl);
  // Y capacitor and optocoupler bridge the isolation gap
  add(mesh(lathe([[0, -1.7], [2.6, -1.5], [3.5, -0.8], [3.7, 0], [3.5, 0.8], [2.6, 1.5], [0, 1.7]], 28), mat.plastic(0x2a72c4, 0.35), 11.8, -20.5, T + 5, 0, 0, PI / 2)); legs([[11.8, -23], [11.8, -18]]);
  // output side
  const oc = (c, w, h) => { c.fillStyle = '#e8ecef'; c.fillRect(0, 0, 130, h); c.fillStyle = '#123c2c'; c.fillRect(35, h / 2 - 8, 60, 16); c.fillStyle = '#e8ecef'; c.font = 'bold 120px Arial'; c.textAlign = 'center'; c.fillText('1000µF', 560, h * 0.45); c.fillText('16V', 560, h * 0.45 + 125); };
  for (const x of [-14.6, -5.2]) cap(4.4, 16, 0x14503a, oc, x, -31, T + 0.2, 0).rotation.y = 2.4;
  add(sink(16.8, -31, 12, 18, 1), to220(15.1, -31, 1));
  add(mesh(box(5.4, 4.4, 3, 0.25), blk, 6, -28, T + 1.8)); for (const [x, y] of [[4.6, -25.4], [7.2, -25.4], [4.6, -30.6], [7.2, -30.6]]) add(mesh(box(0.8, 1, 1.8, 0.1), tin, x, y, T + 0.8));
  // LED on long legs, just under its window in the lid
  add(mesh(cyl(1.5, 1.5, 3, 24), led, 8, -36, T + 18, PI / 2), mesh(new THREE.SphereGeometry(1.5, 20, 10, 0, 7, 0, PI / 2), led, 8, -36, T + 19.5, PI / 2)); for (const x of [7.4, 8.6]) add(mesh(cyl(0.22, 0.22, 17, 8), tin, x, -36, T + 8.4, PI / 2));
  // output wires, soldered to the board, into the strain relief
  add(mesh(tube([[-2, -33, T], [-2, -33, T + 4], [-1.6, -36, -1.5], [-0.8, -41, 0], [-0.8, -46, 0]], 0.75, 30), mat.plastic(0xc81e1e)), mesh(tube([[3, -34, T], [3, -34, T + 4], [2, -37, -1.5], [0.8, -41, 0], [0.8, -46, 0]], 0.75, 30), mat.plastic(0x101113)));
  for (const [x, y] of [[-2, -33], [3, -34]]) add(mesh(new THREE.SphereGeometry(1.3, 14, 6, 0, 7, 0, PI / 2), tin, x, y, T, PI / 2));
  return g;
}

function inlet() {                                                                                             // IEC 60320 C8 socket in the top end
  const s = rrect(21.4, 11.4, 1.2), f = new THREE.Path(), a = Math.acos(1.5 / 4), R = 3.9; f.absarc(4.3, 0, R, -PI / 2, PI / 2); f.absarc(-4.3, 0, R, PI / 2, 1.5 * PI); s.holes.push(f);
  const blk = mat.plastic(0x1c1d20, 0.5), g = group(mesh(extrude(s, 11, 0.25), blk, 0, 0, 0.25), mesh(box(21, 11, 1, 0.1), blk, 0, 0, -0.2)), pin = new THREE.CapsuleGeometry(1.15, 7.6, 6, 16);
  for (const x of [-4.3, 4.3]) g.add(mesh(pin, mat.metal(0xd6d8d8, 0.22), x, 0, 5, PI / 2), mesh(box(1.6, 0.6, 5, 0.1), mat.solder(), x, -3, -2.4));
  for (const y of [-3.9, 3.9]) g.add(mesh(box(1, 0.9, 10, 0.2), blk, 0, y * 0.93, 5.5));                                                    // waist of the figure eight
  g.rotation.x = -PI / 2; g.position.set(0, 32.9, 0); return g;
}

function plug() {                                                                                              // axis along +Y here, y = 0 at the front of the grip
  const blk = mat.plastic(0x17181a, 0.5), g = new THREE.Group(), nickel = mat.metal(0xd3d7da, 0.2);
  const grip = [[1.95, -31.5], [2.7, -31.4]]; for (let i = 0; i < 5; i++) { const y = -31 + i * 1.75, r = 2.75 + i * 0.22; grip.push([r, y], [r, y + 0.95], [r - 0.62, y + 1.05], [r - 0.62, y + 1.65]); }
  grip.push([3.9, -22.2], [4.5, -21.6], [5.0, -20.4], [5.2, -18.5], [5.2, -3.4], [4.95, -3.1], [4.95, -2.7], [5.2, -2.4], [5.2, -0.5], [4.8, 0], [2.7, 0]);
  const L = lathe(grip, 48); g.add(mesh(L, blk));
  const rib = box(0.7, 11.5, 0.8, 0.3); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; g.add(mesh(rib, blk, 5.15 * Math.cos(a), -11.2, 5.15 * Math.sin(a), 0, -a)); }
  g.add(mesh(lathe([[1.06, 0], [1.06, 9.6], [1.4, 9.6], [1.4, 0]].reverse(), 32), mat.gold()));
  g.add(explode(group(mesh(lathe([[1.42, 0.2], [2.3, 0.2], [2.3, 9.7], [2.55, 9.7], [2.5, 10.25], [2.3, 10.4], [1.25, 10.4], [1.12, 10.2], [1.12, 9.75], [1.42, 9.7], [1.42, 0.2]], 40), mat.plastic(0x0d0e0f, 0.4))), 0, 11, 0));
  g.add(explode(group(mesh(lathe([[2.32, 0], [2.9, 0], [2.9, 0.5], [2.75, 0.7], [2.75, 9.4], [2.62, 9.65], [2.32, 9.65], [2.32, 0]], 56), nickel)), 0, 24, 0));
  g.rotation.z = -PI / 2; return g;
}

export function build() {
  const skin = mat.plastic(0x202125, 0.5), led = mat.glow(0x2f8a48, 0), lens = mat.glow(0x2f8a48, 0), sh = halfShell(10.8, 5.8, 4.6, 4.6);
  const lid = explode(group(mesh(sh, skin)), -62, 0, 0);
  const lb = decal(36, 55, label, { ppm: 26, rough: 0.45 }); lb.position.set(0, 9, 14.65); lid.add(lb);
  lid.add(mesh(lathe([[1.9, 0], [1.75, 0.5], [1, 0.95], [0, 1.1]], 28), lens, 8, -31, 14.5, PI / 2), mesh(new THREE.TorusGeometry(2.15, 0.3, 10, 32), skin, 8, -31, 14.6));
  const pw = decal(10, 3, (c, w) => { c.fillStyle = '#d5d9da'; c.font = `bold ${w * 0.24}px Arial`; c.fillText('POWER', 0, w * 0.24); }); pw.position.set(1, -31, 14.6); lid.add(pw);
  const base = explode(group(mesh(sh, skin, 0, 0, 0, 0, PI)), -134, 0, 0), foot = lathe([[3.8, 0], [3.6, 0.7], [3, 1], [0, 1]], 32);
  for (const x of [-14, 14]) for (const y of [-34, 34]) base.add(mesh(foot, mat.matte(0x3a3b3f), x, y, -14.5, -PI / 2));
  for (const x of [-18.6, 18.6]) for (const y of [-34, 25]) base.add(mesh(cyl(1.6, 1.8, 3, 20), skin, x, y, -11.6, PI / 2));                            // posts that carry the board
  // strain relief of the brick
  const boot = [[2, 5.2], [5.6, 5.2], [5.6, 2.3], [4.45, 2.3], [4.45, 0], [4.2, -0.4]]; for (let i = 0; i < 6; i++) { const y = -0.6 - i * 2, r = 4.1 - i * 0.24; boot.push([r - 0.7, y], [r - 0.7, y - 0.7], [r, y - 0.85], [r, y - 1.9]); } boot.push([2.6, -13], [1.9, -13]);
  const rubber = mat.plastic(0x141517, 0.6), cable = group(mesh(lathe(boot.reverse(), 40), rubber, 0, -H / 2, 0));
  const PX = 106, PY = -24, PZ = 3.2;                                                                          // tip of the plug
  cable.add(mesh(tube([[0, -53, 0], [0, -57.5, 0], [3.2, -65, -0.4], [12, -70, -1.6], [27, -70.5, -2.4], [44, -66, -2.6], [57, -53, -2.6], [63.5, -34, -2.6], [66, -12, -2.6], [65.5, 11, -2.4], [59, 26, -1.8], [47.5, 31, -0.8], [36.5, 25, 0.6], [32, 11, 2], [34.5, -6, 3], [44, -19, PZ], [56, -23.6, PZ], [PX - 41, PY, PZ], [PX - 34, PY, PZ]], 1.95, 260), rubber));
  const pl = plug(); pl.position.set(PX - 10.4, PY, PZ); cable.add(pl);
  const g = group(lid, base, board(led), inlet(), cable); g.position.set(-41, 13, 0);
  const set = ({ on } = {}) => { for (const m of [led, lens]) { m.color.setHex(on ? 0x12c040 : 0x2f8a48); m.emissive.setHex(0x00e038); m.emissiveIntensity = on ? 0.75 : 0; } }; set({ on: false });
  return { group: group(g), anchors: { DC: [PX - 41, PY + 13, PZ] }, set };
}
