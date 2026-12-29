// KCD1 rocker switch, 2 pins, 21 x 15 mm bezel. I (left) pressed = closed: the plunger pushes the right end of the brass blade onto the OUT contact.
import { THREE, mat, mesh, box, cyl, lathe, tube, group, explode, decal } from '../kit.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
export const view = { az: 0, el: 24 };
const rr = (w, h, r, S = THREE.Shape) => { const s = new S(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
const ext = (s, d, b, n = 4) => toCreasedNormals(new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: n, curveSegments: 10 }).translate(0, 0, b), 0.6);
const ring = (w, h, r, w2, h2, r2, d, b) => { const s = rr(w, h, r); s.holes.push(rr(w2, h2, r2, THREE.Path)); return ext(s, d, b); };
export function build() {
  const black = mat.plastic(0x17181a, 0.3), red = new THREE.MeshPhysicalMaterial({ color: 0xc90d12, roughness: 0.24, clearcoat: 0.7, clearcoatRoughness: 0.15 }), white = mat.matte(0xffffff, 0.5), brass = mat.metal(0xd9b056, 0.3), tin = mat.metal(0xf1ede2, 0.2), silver = mat.metal(0xf2f3f3, 0.22), steel = mat.metal(0xaab0b4, 0.25);
  black.clearcoat = 0.6; black.clearcoatRoughness = 0.2;
  // housing: bezel, hollow body, floor, snap wings, moulded ribs and print
  const house = group(mesh(ring(21, 15, 1.5, 17.5, 11.6, 0.7, 2.1, 0.5), black), mesh(ring(19, 12.9, 0.9, 17.5, 11.6, 0.6, 12.3, 0.05), black, 0, 0, -12.2), mesh(ext(rr(18.9, 12.8, 0.9), 1.2, 0.2), black, 0, 0, -12.4));
  for (const s of [-1, 1]) {
    const w = new THREE.Shape([[0, -10.6], [0.5, -10.4], [1.75, -3.2], [1.75, -2.7], [1.35, -2.7], [1.35, -2.1], [1, -2.1], [1, -1.5], [0.65, -1.5], [0.65, -0.9], [0.1, -0.9], [0, -4]].map((p) => new THREE.Vector2(p[0], p[1])));
    const wing = mesh(ext(w, 6.4, 0.08, 1), black, s * 9.35, 3.2, 0, Math.PI / 2); wing.scale.x = s;
    house.add(wing);
    for (const y of [-4.7, 4.7]) house.add(mesh(box(0.7, 0.8, 10.4, 0.15), black, s * 9.5, y, -5.6));
    for (const x of [-7.2, 7.2]) house.add(mesh(box(1, 0.5, 11, 0.15), black, x, s * 6.5, -5.9));
    house.add(mesh(box(0.9, 2.6, 2.4, 0.15), black, s * 8.4, 0, -1.4));      // pivot blocks of the rocker
  }
  const print = decal(12.6, 5.6, (c, W, H) => { c.fillStyle = 'rgba(205,208,212,.8)'; c.textAlign = 'center'; c.font = `700 ${H * 0.36}px Arial`; c.fillText('KCD1', W * 0.5, H * 0.38); c.font = `600 ${H * 0.2}px Arial`; c.fillText('6A 250V~  10A 125V~', W * 0.5, H * 0.67, W * 0.94); c.font = `600 ${H * 0.19}px Arial`; c.fillText('T85   µ', W * 0.5, H * 0.93); }, { ppm: 40 });
  print.position.set(0, 6.49, -7.9); print.rotation.x = -Math.PI / 2; house.add(print);
  // rocker (profile in XZ, pivot at its origin)
  const P = new THREE.Shape(); const bx = -8.55 * Math.cos(0.31), by = -8.55 * Math.sin(0.31); P.absarc(0, 0, 8.55, Math.PI + 0.31, Math.PI - 0.4, true); P.quadraticCurveTo(-7.46, 4.3, -6.6, 4.164); P.lineTo(-1, 3.24); P.quadraticCurveTo(0, 3.08, 1, 3.24); P.lineTo(6.6, 4.164); P.quadraticCurveTo(7.46, 4.3, 7.875, 3.33); P.absarc(0, 0, 8.55, 0.4, -0.31, true); P.quadraticCurveTo(0, -3, bx, by);
  const tiltR = group(mesh(ext(P, 11, 0.4), red, 0, 5.5, 0, Math.PI / 2), mesh(lathe([[1.15, 0], [1.85, 0], [1.85, 2.4], [1.15, 2.4], [1.15, 0]], 32), red, 0, 0, -4.6, Math.PI / 2));
  const a = Math.atan(1.04 / 6.3), mark = (g, x) => { const k = group(mesh(g, white)); k.position.set(x, 0, 3.24 + (Math.abs(x) - 1) * Math.tan(a) + 0.0); k.rotation.y = x < 0 ? a : -a; tiltR.add(k); };
  mark(box(0.85, 4.4, 0.1, 0.04), -4.5);
  mark(new THREE.TorusGeometry(1.75, 0.4, 8, 48).scale(1, 1, 0.13), 4.5);
  tiltR.position.z = -1; const rocker = explode(group(tiltR), 0, 0, 35);
  // spring and plunger
  const pts = []; for (let i = 0; i <= 200; i++) { const t = i / 200, q = t * Math.PI * 2 * 6; pts.push([Math.cos(q) * 0.72, Math.sin(q) * 0.72, -4.1 + 3.6 * t]); }
  const tiltP = group(mesh(tube(pts, 0.13, 260), steel), mesh(lathe([[0, -1.5], [0.35, -1.42], [0.72, -1.1], [0.95, -0.6], [1, 0], [1, 0.75], [0.5, 0.8], [0.5, 1.2], [0, 1.2]], 32), mat.plastic(0xf0eee6, 0.4), 0, 0, -4.4, Math.PI / 2));
  tiltP.position.z = -1; const plunger = explode(group(tiltP), 0, 0, 21);
  // rocking contact blade: shallow V strip, dimple in the middle, silver button under the right end
  const V = new THREE.Shape(); V.moveTo(-6.4, 1.0); V.lineTo(-5.9, 1.1); V.lineTo(-1.2, 0.05); V.quadraticCurveTo(0, -0.2, 1.2, 0.05); V.lineTo(5.6, 0.75); V.lineTo(6.9, 0.75); V.lineTo(6.9, 0.3); V.lineTo(5.6, 0.3); V.lineTo(1.2, -0.4); V.quadraticCurveTo(0, -0.65, -1.2, -0.4); V.lineTo(-6, 0.65); V.lineTo(-6.4, 0.55);
  const tiltB = group(mesh(ext(V, 4.2, 0.08, 1), brass, 0, 2.1, 0, Math.PI / 2), mesh(cyl(1.1, 1.25, 0.5, 32), silver, 5.9, 0, 0.08, Math.PI / 2));
  for (const s of [-1, 1]) tiltB.add(mesh(box(1.6, 0.4, 1.3, 0.12), brass, 0, s * 2.2, -0.1));
  tiltB.position.z = -6.9; const blade = explode(group(tiltB), 0, 0, 13);
  // terminals: contact strap inside, bend behind the body, 4.8 mm spade with hole pointing down
  const spade = rr(1, 1, 0.1); spade.curves = []; spade.moveTo(-2.4, 0); spade.lineTo(-2.4, -19.4); spade.lineTo(-1.6, -20.7); spade.quadraticCurveTo(-1.4, -21, -1, -21); spade.lineTo(1, -21); spade.quadraticCurveTo(1.4, -21, 1.6, -20.7); spade.lineTo(2.4, -19.4); spade.lineTo(2.4, 0); const hole = new THREE.Path(); hole.absarc(0, -17.4, 0.85, 0, Math.PI * 2); spade.holes.push(hole);
  const L = new THREE.Shape(); L.moveTo(-10.4, 1.4); L.lineTo(-13.2, 1.4); L.absarc(-13.2, 0, 1.4, Math.PI / 2, Math.PI); L.lineTo(-13.8, 0); L.absarc(-13.2, 0, 0.6, Math.PI, Math.PI / 2, true); L.lineTo(-10.4, 0.6);
  const gS = ext(spade, 0.8, 0.26, 3), gL = ext(L, 4.8, 0.08, 1);
  const term = (s) => { const t = group(mesh(gS, tin, s * 5, 0.02, -14.6), mesh(gL, tin, s * 5 + 2.4, 0, 0, 0, -Math.PI / 2)); t.children[1].position.x = s * 5 + 2.4; return t; };
  const tin1 = term(-1), tin2 = term(1);
  tin1.add(mesh(box(10, 4.4, 0.8, 0.15), brass, -2.4, 0.4, -10.4), mesh(box(1.1, 4, 2.6, 0.15), brass, 0, 0, -8.9));
  for (const s of [-1, 1]) tin1.add(mesh(box(3.2, 0.6, 4, 0.2), brass, 0, s * 2.75, -8.5));
  tin2.add(mesh(box(5, 4.4, 0.8, 0.15), brass, 5.4, 0.4, -10.4), mesh(box(3.4, 3.4, 0.9, 0.15), brass, 5.9, 0, -9.7), mesh(cyl(1.25, 1.35, 0.7, 32), silver, 5.9, 0, -8.95, Math.PI / 2));
  explode(tin1, -4, -17, 0); explode(tin2, 5, -17, 0);
  const set = ({ on }) => { const k = on ? 1 : -1; tiltR.rotation.y = tiltP.rotation.y = -k * 0.19; tiltB.rotation.y = k * 0.13; };
  set({ on: false });
  return { group: group(house, rocker, plunger, blade, tin1, tin2), anchors: { IN: [-5, -20.8, -14.2], OUT: [5, -20.8, -14.2] }, set };
}
