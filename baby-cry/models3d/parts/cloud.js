// Cloud service: a glossy orange cloud resting on a small rack server (the Worker and its database)
import { THREE, mat, mesh, box, cyl, group, explode, decal } from '../kit.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
export const view = { az: -14, el: 14 };
const rr = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
// Balls melted together (smooth union) above a soft flat base; the surface is found along rays from the centre, normals from the field
function blob(balls, c, base, k, nu = 150, nv = 100) {
  const smin = (a, b, q) => { const h = Math.max(q - Math.abs(a - b), 0) / q; return Math.min(a, b) - h * h * q / 4; };
  const f = (x, y, z) => { let d = 1e3; for (const [X, Y, Z, r, s = 1] of balls) d = smin(d, Math.hypot(x - X, y - Y, (z - Z) / s) - r, k); return -smin(-d, -(base - y), 5); };
  const g = new THREE.SphereGeometry(1, nu, nv), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), e = 0.05;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize(); let a = 0, b = 90; for (let t = 90; t > 0; t -= 0.8) if (f(c[0] + v.x * t, c[1] + v.y * t, c[2] + v.z * t) < 0) { a = t; b = t + 0.8; break; }
    for (let j = 0; j < 16; j++) { const m = (a + b) / 2; f(c[0] + v.x * m, c[1] + v.y * m, c[2] + v.z * m) < 0 ? a = m : b = m; }
    const x = c[0] + v.x * a, y = c[1] + v.y * a, z = c[2] + v.z * a; p.setXYZ(i, x, y, z);
    v.set(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize(); n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
export function build() {
  const soft = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.18, sheen: 0.3, sheenColor: 0xffd9a0 });
  const cloud = explode(group(
    mesh(blob([[-32, 9.5, 0, 13], [-21, 23, -3, 13.5], [-3, 31, -3, 18.5], [13, 20, 0, 13.5], [-19, 9, 9, 12.5], [2, 9, 10, 13.5], [17, 8, 5, 11.5], [-8, 8, -8, 14]], [-7, 14, 0], 0, 4.8, 170, 104), soft(0xe85c04)),
    mesh(blob([[24, 21, -6, 13.5], [38, 9, -3, 11.5], [27, 8, 3, 12.5]], [27, 12, -3], 0, 4.8, 110, 70), soft(0xf28f04))), 0, 72, 0);
  cloud.position.y = 10.6;
  // server: open steel tray, lid, front panel
  const steel = mat.metal(0x3a4048, 0.42), face = mat.plastic(0x1d2126, 0.4), black = mat.matte(0x08090a, 0.8), silver = mat.metal(0xc5cace, 0.3), pcb = mat.pcb(0x0c5b46), chip = mat.plastic(0x17181b, 0.45), gold = mat.gold();
  const W = 104, H = 23, D = 58, srv = group(mesh(box(W, 1.4, D, 0.4), steel, 0, -H / 2 + 0.7, 0), mesh(box(W, H - 1.6, 1.4, 0.4), steel, 0, -0.8, -D / 2 + 0.7));
  for (const s of [-1, 1]) {
    srv.add(mesh(box(1.4, H - 1.6, D, 0.4), steel, s * (W / 2 - 0.7), -0.8, 0));
    const ear = mesh(toCreasedNormals(new THREE.ExtrudeGeometry(rr(9, H - 1, 1.5), { depth: 1.2, bevelSize: 0.4, bevelThickness: 0.4, bevelSegments: 3 }), 0.6), steel, s * (W / 2 + 3), 0, D / 2 - 0.6); srv.add(ear);
    for (const y of [-7, 7]) srv.add(mesh(cyl(1.7, 1.9, 1.1, 24), silver, s * (W / 2 + 4), y, D / 2 + 1.5, Math.PI / 2), mesh(box(2.2, 0.45, 0.3, 0), black, s * (W / 2 + 4), y, D / 2 + 2, 0, 0, 0.6));
    for (const x of [-38, 38]) srv.add(mesh(cyl(3.6, 4.2, 2.4, 32), black, x, -H / 2 - 1.1, s * 21));
  }
  const fz = D / 2; srv.add(mesh(box(W, H - 0.4, 2.6, 0.9), face, 0, -0.2, fz - 0.6));
  // hexagonal vents
  const hex = cyl(1.42, 1.42, 0.3, 6), holes = new THREE.InstancedMesh(hex, black, 80), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)); let n = 0;
  for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) holes.setMatrixAt(n++, m4.compose(new THREE.Vector3(-47 + i * 3 + (r % 2) * 1.5, -6 + r * 2.9, fz + 0.62), q, new THREE.Vector3(1, 1, 1))); holes.count = n; srv.add(holes);
  // drive bays with latch and LEDs
  const led = mat.glow(0x0be04c, 0.25), led2 = mat.glow(0x0be04c, 0.25), blue = mat.glow(0x2b9df4, 0.25), dome = new THREE.SphereGeometry(0.8, 16, 10), slot = box(9, 0.7, 0.3, 0), halo = new THREE.Group(), hd = decal(5, 5, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(40,255,110,.75)'); g.addColorStop(0.35, 'rgba(30,240,95,.28)'); g.addColorStop(1, 'rgba(20,230,80,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }), hg = hd.geometry, hm = new THREE.MeshBasicMaterial({ map: hd.material.map, transparent: true, depthWrite: false }); srv.add(halo);
  for (let c = 0; c < 2; c++) for (let r = 0; r < 3; r++) {
    const x = 3.5 + c * 24, y = 6.1 - r * 6.4; srv.add(mesh(box(22.6, 5.8, 1.2, 0.5), steel, x, y, fz + 0.7), mesh(box(3, 4.2, 0.8, 0.3), silver, x - 9, y, fz + 1.3));
    for (const d of [-1, 0, 1]) srv.add(mesh(slot, black, x - 1.6, y + d * 1.4, fz + 1.22)); srv.add(mesh(dome, r % 2 === c ? led : led2, x + 6, y, fz + 1.25), mesh(dome, led, x + 9, y, fz + 1.25)); for (const u of [6, 9]) { const o = mesh(hg, hm, x + u, y, fz + 2.2); o.castShadow = o.receiveShadow = false; halo.add(o); };
  }
  // database drum in relief, power button
  for (let i = 0; i < 3; i++) srv.add(mesh(cyl(4, 4, 2.5, 36), silver, 45, -4.6 + i * 3.5 + 0.6, fz + 1.2)); srv.add(mesh(cyl(1.9, 1.9, 1, 28), silver, 45, 7.2, fz + 0.9, Math.PI / 2), mesh(cyl(1, 1, 1.1, 24), blue, 45, 7.2, fz + 0.95, Math.PI / 2));
  // inside: motherboard, CPU with heatsink, RAM, storage chips, fans, power supply
  const fy = -H / 2 + 1.4; srv.add(mesh(box(72, 1, 44, 0.2), pcb, -13, fy + 1.4, -5));
  const fin = box(0.7, 9, 18, 0); srv.add(mesh(box(19, 2, 19, 0.3), mat.copper(), -27, fy + 3, -7)); for (let i = 0; i < 11; i++) srv.add(mesh(fin, silver, -36 + i * 1.8, fy + 8, -7));
  const ram = mat.pcb(0x14724f), rc = box(0.8, 3.6, 5, 0); for (let i = 0; i < 4; i++) { const x = -10 + i * 4.2; srv.add(mesh(box(1.8, 1.8, 35, 0.2), chip, x, fy + 2.6, -6), mesh(box(0.8, 8, 33, 0.1), ram, x, fy + 6.6, -6), mesh(box(0.9, 0.8, 32, 0), gold, x, fy + 3.6, -6)); for (let j = 0; j < 5; j++) srv.add(mesh(rc, chip, x + 0.6, fy + 7.4, -18.4 + j * 6.2)); }
  for (let i = 0; i < 3; i++) srv.add(mesh(box(12, 1.6, 7, 0.25), chip, 13.5, fy + 2.6, -20 + i * 10)); for (let i = 0; i < 4; i++) srv.add(mesh(cyl(1.6, 1.6, 4.5, 20), mat.metal(0x5e7fae, 0.4), -45, fy + 4, -20 + i * 6));
  for (let i = 0; i < 3; i++) srv.add(mesh(cyl(5.8, 5.8, 1.6, 40), silver, 35, fy + 3.3 + i * 4.4, 8), mesh(cyl(4.9, 4.9, 3, 32), chip, 35, fy + 5.4 + i * 4.4 - 4.4 * (i === 2 ? 0.55 : 0), 8));
  srv.add(mesh(box(22, 15, 24, 0.5), silver, 38, fy + 8, -14));
  const lab = decal(17, 17, (c, w) => { c.fillStyle = '#f3f3ee'; c.fillRect(0, 0, w, w); c.fillStyle = '#222'; c.font = `800 ${w * 0.17}px Arial`; c.fillText('POWER', w * 0.1, w * 0.26); c.font = `600 ${w * 0.11}px Arial`; c.fillText('100-240V~ 50/60Hz', w * 0.1, w * 0.46, w * 0.8); c.fillText('12V  25A  300W', w * 0.1, w * 0.62, w * 0.8); c.fillRect(w * 0.1, w * 0.74, w * 0.8, w * 0.05); }); lab.rotation.x = -Math.PI / 2; lab.position.set(38, fy + 15.55, -14); srv.add(lab);
  const lid = explode(group(mesh(box(W, 1.2, D - 1.6, 0.5), steel, 0, H / 2 - 0.9, -0.6)), 0, 31, 0); for (const s of [-1, 1]) for (const z of [-24, 22]) lid.add(mesh(cyl(1.3, 1.3, 0.5, 20), silver, s * 48.5, H / 2 - 0.2, z));
  const set = ({ on }) => { led.emissiveIntensity = on ? 0.95 : 0.12; led2.emissiveIntensity = on ? 0.7 : 0.12; blue.emissiveIntensity = on ? 0.9 : 0.15; for (const m of [led, led2]) m.color.setHex(on ? 0x0c8a35 : 0x176b38); halo.visible = !!on; blue.color.setHex(on ? 0x2b9df4 : 0x1d4c72); }; set({ on: false });
  const all = group(srv, lid, cloud); all.position.y = -18; return { group: group(all), anchors: {}, set };
}
