// Heater of the incubator: only the inner element of a 24 V soldering iron, resistance wire wound on a ceramic tube. No tip, no metal sleeve. set({ on }) heats it.
import { THREE, mat, mesh, lathe, cyl, tube, group, explode } from '../kit.js';
export const view = { az: 0, el: 14 };
const TILT = 42 * Math.PI / 180, PI2 = Math.PI * 2, R = 3, L0 = -17, L1 = 17, TURNS = 19, RW = 0.36, RC = R + RW * 0.8;
export function build() {
  const cer = mat.matte(0xece5d6, 0.62), glowCer = new THREE.MeshPhysicalMaterial({ color: 0xece5d6, roughness: 0.62, emissive: 0xff3a08, emissiveIntensity: 0 });
  const wire = new THREE.MeshPhysicalMaterial({ color: 0x8d8580, metalness: 1, roughness: 0.36, emissive: 0xff4a10, emissiveIntensity: 0 }), cold = mat.metal(0xa8a5a0, 0.34);
  // ceramic tube, open bore, a thicker collar at each end that keeps the winding in place
  const core = explode(group(mesh(lathe([[1.15, -21], [R - 0.2, -21], [R, -20.8], [R, 20.8], [R - 0.2, 21], [1.15, 21], [1.15, -21]], 56), glowCer)), 0, 46, 0);
  for (const y of [-18.9, 18.9]) core.add(mesh(lathe([[R, y - 1], [R + 0.95, y - 1], [R + 1.15, y - 0.8], [R + 1.15, y + 0.8], [R + 0.95, y + 1], [R, y + 1]], 56), cer));
  // the winding: one wire, up around the tube, over the top edge and back down through the bore
  const h = []; for (let i = 0; i <= TURNS * 20; i++) { const t = i / (TURNS * 20), a = t * PI2 * TURNS + Math.PI; h.push([Math.cos(a) * RC, L0 + (L1 - L0) * t, Math.sin(a) * RC]); }
  const e = h[h.length - 1], b = h[0], coil = group(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(h.map((p) => new THREE.Vector3(...p))), TURNS * 28, RW, 7), wire));
  coil.add(mesh(tube([e, [-4.45, L1 + 1.2, -0.5], [-4.5, 20.2, -0.3], [-3.2, 21.9, 0], [-1.2, 22, 0], [0.3, 20.6, 0], [0.45, 10, 0], [0.45, -20, 0], [1.3, -23, 0], [1.6, -25.5, 0]], RW, 120), cold));
  coil.add(mesh(tube([b, [-4.45, L0 - 1.2, 0.4], [-4.45, -20.2, 0.3], [-3, -22.4, 0], [-1.7, -24, 0], [-1.6, -25.5, 0]], RW, 50), cold));
  for (const s of [-1, 1]) coil.add(mesh(lathe([[0.4, -24.6], [0.85, -24.6], [0.95, -24.8], [0.95, -26], [0.72, -26.3], [0.72, -27], [0.95, -27.3], [0.95, -28.4]], 24), mat.solder(), s * 1.6, 0, 0));      // crimp ferrules
  const el = group(core, coil); el.rotation.z = -TILT;
  // heat-resistant wires, drawn untilted so that they hang to the bottom edge
  const W = (x, y) => [x * Math.cos(TILT) + y * Math.sin(TILT), -x * Math.sin(TILT) + y * Math.cos(TILT), 0], g = group(el), anchors = {}, yi = -36, ye = -41;
  for (const [n, s, c, xe, via] of [['+', -1, 0xc0140f, -20, [[-25.2, -27.6, 0.3], [-22.2, -31, 0.2]]], ['-', 1, 0x17181a, -8, [[-21.2, -29.2, -0.4], [-17, -31.2, -0.4], [-11, -31.2, -0.2]]]]) {
    const m = mat.plastic(c, 0.55), path = [-28, -31, -34].map((y) => W(s * 1.6, y)).concat(via, [[xe, yi + 2.5, 0], [xe, yi, 0]]);
    g.add(mesh(tube(path, 1.2, 120), m), mesh(new THREE.SphereGeometry(1.2, 20, 12), m, ...path[0]), mesh(cyl(0.55, 0.45, yi - ye, 16), mat.solder(), xe, (yi + ye) / 2, 0));
    for (let k = 0; k < 6; k++) { const q = []; for (let i = 0; i <= 8; i++) { const t = i / 8, w = k / 6 * PI2 + t * 3.4, r = 0.55 - t * 0.12; q.push([xe + Math.cos(w) * r, yi - t * (yi - ye - 0.2), Math.sin(w) * r]); } g.add(mesh(tube(q, 0.18, 18), mat.solder())); }
    anchors[n] = [xe, ye, 0];
  }
  return { group: group(g), anchors, set: ({ on } = {}) => { if (on === undefined) return; wire.emissiveIntensity = on ? 0.95 : 0; wire.color.setHex(on ? 0x5a2a18 : 0x8d8580); glowCer.emissiveIntensity = on ? 0.16 : 0; } };
}
