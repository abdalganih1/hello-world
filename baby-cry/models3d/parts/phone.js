// Smartphone, 72 x 150 x 8 mm, showing the baby app: calm (teal) or alert (orange-red, crying)
import { THREE, mat, mesh, box, cyl, lathe, tube, group, explode, decal } from '../kit.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
export const view = { az: -16, el: 8 };
const rr = (w, h, r, S = THREE.Shape) => { const s = new S(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
const flat = (g) => { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i += 3) { const z = p.getZ(i); if (Math.abs(p.getZ(i + 1) - z) + Math.abs(p.getZ(i + 2) - z) < 1e-4) { g.boundingBox || g.computeBoundingBox(); const s = z * 2 > g.boundingBox.min.z + g.boundingBox.max.z ? 1 : -1; for (let j = 0; j < 3; j++) n.setXYZ(i + j, 0, 0, s); } } return g; };   // clean normals on the flat faces
const ext = (s, d, b, n = 5) => flat(toCreasedNormals(new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: n, curveSegments: 16 }).translate(0, 0, b), 0.6));
const TAU = Math.PI * 2, SW = 67.6, SH = 145.6;
function screen(alert) {
  return (c, W, H) => {
    const k = W / 676, disc = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }, line = (w, s) => { c.lineWidth = w; c.strokeStyle = s; c.lineCap = c.lineJoin = 'round'; };
    c.scale(k, k); H = H / k; W = 676;
    c.beginPath(); c.roundRect(0, 0, W, H, 78); c.clip();
    const bg = c.createLinearGradient(0, 0, 0, H); (alert ? ['#d9542a', '#c8431f', '#a83213'] : ['#1f7580', '#17606a', '#0f4a53']).forEach((q, i) => bg.addColorStop(i / 2, q)); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    // status icons: signal, wifi, battery
    c.fillStyle = 'rgba(255,255,255,.92)'; for (let i = 0; i < 4; i++) c.fillRect(496 + i * 10, 66 - 7 - i * 5, 7, 7 + i * 5);
    line(4, 'rgba(255,255,255,.92)'); for (const r of [9, 17]) { c.beginPath(); c.arc(557, 64, r, -Math.PI * 0.75, -Math.PI * 0.25); c.stroke(); } disc(557, 62, 3.5, '#fff');
    c.lineWidth = 3; c.beginPath(); c.roundRect(582, 45, 38, 20, 6); c.stroke(); c.fillStyle = '#fff'; c.fillRect(587, 50, 24, 10); c.fillRect(622, 51, 4, 8);
    const X = W / 2, Y = 560;
    for (const [r, o] of [[318, 0.07], [268, 0.1], [218, 0.15]]) { disc(X, Y, r, `rgba(255,255,255,${o})`); line(alert ? 5 : 3, `rgba(255,255,255,${o * 2.6})`); c.beginPath(); c.arc(X, Y, r, 0, TAU); c.stroke(); }
    // baby
    const skin = '#ffc79b', shade = '#f2a474', ink = '#5b3626';
    disc(X - 148, Y + 22, 30, shade); disc(X + 148, Y + 22, 30, shade); disc(X, Y + 10, 152, skin);
    const cap = () => { c.beginPath(); c.moveTo(X - 156, Y - 44); c.bezierCurveTo(X - 148, Y - 200, X + 148, Y - 200, X + 156, Y - 44); c.quadraticCurveTo(X, Y - 104, X - 156, Y - 44); c.fillStyle = '#fbfaf5'; c.fill(); c.beginPath(); c.moveTo(X - 156, Y - 46); c.quadraticCurveTo(X, Y - 106, X + 156, Y - 46); line(34, '#e4ecec'); c.stroke(); disc(X, Y - 176, 36, '#ffb91a'); disc(X - 10, Y - 187, 11, '#ffe08a'); }; cap();
    c.globalAlpha = 0.55; disc(X - 96, Y + 62, 27, '#ff9c86'); disc(X + 96, Y + 62, 27, '#ff9c86'); c.globalAlpha = 1;
    line(9, ink);
    if (!alert) {
      for (const s of [-1, 1]) { c.beginPath(); c.arc(X + s * 62, Y + 8, 27, Math.PI * 0.12, Math.PI * 0.88); c.stroke(); }
      c.lineWidth = 8; c.beginPath(); c.arc(X, Y + 60, 32, Math.PI * 0.16, Math.PI * 0.84); c.stroke();
    } else {
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X + s * 88, Y - 8); c.lineTo(X + s * 42, Y + 12); c.lineTo(X + s * 88, Y + 28); c.stroke(); }
      c.fillStyle = '#7c1f1a'; c.beginPath(); c.ellipse(X, Y + 98, 48, 41, 0, 0, TAU); c.fill(); c.save(); c.clip(); disc(X, Y + 140, 37, '#f0796f'); c.restore();
      for (const s of [-1, 1]) for (const [dx, dy, r] of [[112, 62, 17], [128, 122, 13]]) { const x = X + s * dx, y = Y + dy; c.fillStyle = '#58c4f5'; c.beginPath(); c.moveTo(x, y - r * 2); c.bezierCurveTo(x + r * 0.5, y - r, x + r, y - r * 0.5, x + r, y); c.arc(x, y, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * 0.5, x - r * 0.5, y - r, x, y - r * 2); c.fill(); disc(x - r * 0.35, y, r * 0.25, '#e2f6ff'); }
    }
    disc(X, Y + 42, 9, shade);
    // waveform card
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.roundRect(52, 985, W - 104, 246, 46); c.fill();
    for (let i = 0; i < 27; i++) { const u = (i - 13) / 13, e = Math.exp(-u * u * 1.7), h = alert ? 26 + 170 * e * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.9 + 0.6))) : 12 + 104 * e * (0.3 + 0.7 * Math.abs(Math.sin(i * 0.83 + 0.5))); c.fillStyle = alert ? '#ffe24d' : '#ffb91a'; c.beginPath(); c.roundRect(X + (i - 13) * 19.5 - 5.5, 1108 - h / 2, 11, h, 5.5); c.fill(); }
    // page dots and home bar
    for (let i = 0; i < 3; i++) disc(X - 34 + i * 34, 1312, i === 1 ? 10 : 7, i === 1 ? '#fff' : 'rgba(255,255,255,.4)');
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.roundRect(X - 115, H - 32, 230, 9, 5); c.fill();
  };
}
export function build() {
  const alu = mat.metal(0x7b828b, 0.34), black = mat.plastic(0x0b0c0e, 0.25), dark = mat.matte(0x25282c, 0.6), silver = mat.metal(0xc4c9cd, 0.35), chip = mat.plastic(0x1b1c1f, 0.5), gold = mat.gold(), pcb = mat.pcb(0x0d5a3a), lens = new THREE.MeshPhysicalMaterial({ color: 0x0a1020, roughness: 0.05, clearcoat: 1 });
  // frame with buttons, antenna gaps, USB-C, speaker and microphone holes
  const fr = rr(72, 150, 10.5); fr.holes.push(rr(68.4, 146.4, 8.8, THREE.Path));
  const frame = group(mesh(ext(fr, 7, 0.8), alu, 0, 0, -3.5), mesh(ext(rr(69, 147, 9), 0.8, 0), dark, 0, 0, -2.4));
  for (const [y, h] of [[34, 11], [20, 11], [2, 16]]) frame.add(mesh(box(1.4, h, 2.6, 0.5), alu, 36, y, 0));
  const gap = mat.matte(0x2b2e33, 0.6); for (const s of [-1, 1]) for (const y of [-58, 58]) frame.add(mesh(box(0.3, 1.2, 4.9, 0), gap, s * 35.9, y, 0));
  const slot = mesh(ext(rr(9, 3, 1.5), 0.4, 0), black, 0, -74.85, 0, Math.PI / 2); frame.add(slot, mesh(box(6.4, 0.3, 0.7, 0.1), silver, 0, -75.2, 0));
  const hole = cyl(0.65, 0.65, 0.4, 16); for (let i = 0; i < 6; i++) frame.add(mesh(hole, black, 9 + i * 2.1, -74.88, 0)); for (const x of [-9, -12]) frame.add(mesh(hole, black, x, -74.88, 0));
  // battery
  const bat = group(mesh(box(42, 74, 3.4, 1.2), mat.plastic(0x2f3338, 0.5), 9, -8, 0.1)), lab = decal(36, 64, (c, W, H) => { c.fillStyle = '#e9ebec'; c.beginPath(); c.roundRect(0, 0, W, H, 20); c.fill(); c.fillStyle = '#23272b'; c.textAlign = 'center'; c.font = `800 ${W * 0.15}px Arial`; c.fillText('Li-ion Polymer', W / 2, H * 0.2, W * 0.86); c.font = `700 ${W * 0.12}px Arial`; c.fillText('3.87 V', W / 2, H * 0.34); c.fillText('5000 mAh', W / 2, H * 0.43); c.fillText('19.35 Wh', W / 2, H * 0.52); c.fillRect(W * 0.12, H * 0.6, W * 0.76, 3); for (let i = 0, x = W * 0.14; i < 34; i++) { const w = 2 + (i * 7 % 5) * 1.6; c.fillRect(x, H * 0.68, w, H * 0.14); x += w + 3 + (i * 5 % 3) * 2; if (x > W * 0.84) break; } c.font = `700 ${W * 0.13}px Arial`; c.fillText('+          -', W / 2, H * 0.94); }, { ppm: 12 }); lab.position.set(9, -8, 1.84); bat.add(lab);
  // logic board (upside-down L), chips, shield, cameras
  const bs = new THREE.Shape([[-32, 66], [31, 66], [31, 32], [-14, 32], [-14, -44], [-32, -44]].map((p) => new THREE.Vector2(...p)));
  const board = group(mesh(ext(bs, 1, 0.1, 1), pcb, 0, 0, -1.5));
  const soc = decal(13, 13, (c, W) => { c.fillStyle = '#c9ccd0'; c.textAlign = 'center'; c.font = `800 ${W * 0.24}px Arial`; c.fillText('CPU', W / 2, W * 0.48); c.font = `600 ${W * 0.11}px Arial`; c.fillText('8 CORE  5G', W / 2, W * 0.68); c.beginPath(); c.arc(W * 0.12, W * 0.12, W * 0.04, 0, TAU); c.fill(); }); soc.position.set(4, 45, 0.98);
  board.add(mesh(box(15, 15, 1.4, 0.25), chip, 4, 45, 0.2), soc, mesh(box(13, 17, 1.5, 0.3), silver, 22, 45, 0.25), mesh(box(11, 13, 1.2, 0.2), chip, -23, 14, 0.1), mesh(box(12, 14, 1.5, 0.3), silver, -23, -5, 0.25), mesh(box(8, 8, 1, 0.2), chip, -23, -22, 0), mesh(box(9, 2.6, 1.2, 0.2), gold, -22, -37, 0.1));
  for (const [x, y] of [[-23, 55], [-23, 38]]) board.add(mesh(box(13, 13, 2.6, 0.8), dark, x, y, 0.8), mesh(cyl(4.8, 5, 1, 32), silver, x, y, 2.2, Math.PI / 2), mesh(new THREE.SphereGeometry(3.9, 24, 10, 0, TAU, 0, 1.1).scale(1, 0.3, 1), lens, x, y, 1.75, Math.PI / 2));
  const smd = box(1.5, 0.8, 0.7, 0), smdM = mat.matte(0xb99b78, 0.6); for (let i = 0; i < 9; i++) board.add(mesh(smd, i % 3 ? smdM : chip, -7 + i * 4, 60.5, -0.2)); for (let i = 0; i < 8; i++) board.add(mesh(smd, i % 2 ? smdM : chip, -5 + i * 2.9, 34.8, -0.2));
  for (const [x, y] of [[-29.5, 63.5], [28.5, 63.5], [-29.5, -41]]) board.add(mesh(cyl(1.6, 1.6, 0.7, 20), silver, x, y, -0.2, Math.PI / 2));
  // bottom board: USB-C, microphone (metal can with its sound hole), speaker, ribbon cable
  board.add(mesh(ext(rr(62, 15, 2), 1, 0.1, 1), pcb, 0, -61, -1.5), mesh(box(9.4, 7.4, 3, 1.2), silver, 0, -67.4, 0.6), mesh(box(20, 10.5, 3, 0.8), dark, 18, -61.5, 0.9), mesh(box(7.4, 5.4, 1.8, 0.4), gold, -14, -63, 0.3), mesh(cyl(0.75, 0.75, 0.1, 20), black, -14, -63, 1.18, Math.PI / 2), mesh(new THREE.TorusGeometry(1.15, 0.12, 6, 24), silver, -14, -63, 1.2), mesh(cyl(4, 4, 2, 32), silver, -25, -61, 0.4, Math.PI / 2));
  const grille = box(1, 6, 0.2, 0); for (let i = 0; i < 7; i++) board.add(mesh(grille, black, 12 + i * 2, -61.5, 2.4));
  const mic = decal(9, 3, (c, W, H) => { c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `800 ${H * 0.9}px Arial`; c.fillText('MIC', W / 2, H * 0.85); }); mic.position.set(-14, -57.4, -0.45); board.add(mic);
  board.add(mesh(box(7, 14.5, 0.3, 0.1), mat.plastic(0xb5651d, 0.4), -23, -48.4, -0.3));
  // display: panel, two pictures (calm and alert), black border
  const panel = explode(group(mesh(ext(rr(68, 146, 8.6), 0.9, 0.15, 2), black, 0, 0, 2.0)), 0, 0, 95), pic = (al) => { const d = decal(SW, SH, screen(al), { ppm: 10 }), t = d.material.map; d.material.dispose(); d.material = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: t, alphaMap: null, emissiveIntensity: 1.3, roughness: 0.5 }); d.geometry = new THREE.ShapeGeometry(rr(SW, SH, 7.8), 16); const p = d.geometry.attributes.position, uv = d.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / SW + 0.5, p.getY(i) / SH + 0.5); d.position.z = 2.95; d.castShadow = d.receiveShadow = false; return d; };
  const calm = pic(false), alert = pic(true); panel.add(calm, alert, mesh(cyl(2, 2, 0.06, 32), black, 0, 67.6, 2.99, Math.PI / 2), mesh(cyl(1.1, 1.1, 0.06, 32), lens, 0, 67.6, 3.03, Math.PI / 2));
  const gm = new THREE.MeshPhysicalMaterial({ color: 0x10242a, transparent: true, opacity: 0.12, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false }), glass = explode(group(mesh(ext(rr(68.8, 146.8, 9), 0.85, 0.35), gm, 0, 0, 3.05)), 0, 0, 180); glass.children[0].castShadow = glass.children[0].receiveShadow = false;
  // back cover with camera island and charging coil on its inner side
  const back = explode(group(mesh(ext(rr(69.6, 147.6, 9.4), 1, 0.45), mat.plastic(0x2c3137, 0.35), 0, 0, -4.1), mesh(ext(rr(25, 41, 7), 1.6, 0.6), mat.plastic(0x1a1d21, 0.2), 20.5, 48, -5.4)), 0, 0, -75);
  back.children[1].position.x = -20.5;
  for (const y of [57.5, 38.5]) back.add(mesh(cyl(7.2, 7.2, 1.4, 40), alu, -23, y, -5.6, Math.PI / 2), mesh(cyl(6, 6, 0.2, 40), lens, -23, y, -6.3, Math.PI / 2), mesh(cyl(2.4, 2.4, 0.1, 32), black, -23, y, -6.42, Math.PI / 2)); back.add(mesh(cyl(1.8, 1.8, 0.2, 24), mat.matte(0xfff3cf), -12, 48, -5.5, Math.PI / 2));
  const coil = []; for (let i = 0; i <= 400; i++) { const t = i / 400, q = t * TAU * 9, r = 11 + 9 * t; coil.push([Math.cos(q) * r, Math.sin(q) * r - 8, -2.95]); } back.add(mesh(cyl(21.5, 21.5, 0.1, 48), dark, 0, -8, -3.1, Math.PI / 2), mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil.map((p) => new THREE.Vector3(...p))), 500, 0.32, 5), mat.copper()));
  const set = ({ on }) => { alert.visible = !!on; calm.visible = !on; }; set({ on: false });
  return { group: group(frame, bat, board, panel, glass, back), anchors: {}, set };
}
