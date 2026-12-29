// 12 mm active 5 V buzzer (TMB12A05 type). Axis along Y, pins down, + on the left with the longer pin.
import { THREE, mat, mesh, box, cyl, lathe, tube, extrude, decal, group, explode } from '../kit.js';
export const view = { az: -18, el: 32 };
const OY = -1;                                                // vertical centring
const ring = (ro, ri, y0, y1, c = 0.12, n = 64) => lathe([[ri, y0 + c], [ri + c, y0], [ro - c, y0], [ro, y0 + c], [ro, y1 - c], [ro - c, y1], [ri + c, y1], [ri, y1 - c], [ri, y0 + c]], n);
export function build() {
  const shell = mat.plastic(0x141517, 0.42), dark = mat.plastic(0x1d1e21, 0.6), tin = mat.solder(), steel = mat.metal(0xb9bec2, 0.3), copper = mat.copper();
  // cap: hollow can with a chamfered rim, a shallow dished top and the sound hole
  const cap = group(mesh(lathe([[5.3, 0], [5.75, 0], [5.85, 0.1], [5.85, 0.7], [6, 0.85], [6, 8.85], [5.93, 9.12], [5.72, 9.38], [5.45, 9.5], [1.62, 9.5], [1.45, 9.44], [1.3, 9.25], [1.25, 9], [1.25, 7.55], [1.9, 7.55], [1.9, 8.65], [5.25, 8.65], [5.3, 8.6], [5.3, 0]], 96), shell));
  const p = new THREE.Shape(), a = 0.95, t = 0.22; [[-a, -t], [-t, -t], [-t, -a], [t, -a], [t, -t], [a, -t], [a, t], [t, t], [t, a], [-t, a], [-t, t], [-a, t]].forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y)); p.closePath();
  cap.add(mesh(extrude(p, 0.14, 0.07), mat.plastic(0x3a3c40, 0.55), -3.7, 9.5, 0, -Math.PI / 2, 0, 0)); explode(cap, 0, 31, 0);
  // steel diaphragm with the weight in its middle; `moving` is separate so that set() does not disturb the taken-apart offsets
  const moving = group(mesh(lathe([[0, 6.5], [4.95, 6.5], [5, 6.55], [4.95, 6.6], [4.1, 6.6], [3.9, 6.68], [3.7, 6.6], [0, 6.6]]), steel), mesh(lathe([[0, 6.6], [1.7, 6.6], [1.75, 6.65], [1.75, 7.1], [1.65, 7.2], [0, 7.2]]), mat.metal(0x6d7276, 0.5)));
  const diaphragm = explode(group(moving), 0, 17.5, 0);
  const magnet = explode(group(mesh(ring(4.95, 3.55, 3.3, 6), mat.metal(0x5d6268, 0.5))), 0, 13, 0);
  // coil: core on a steel yoke plate, enamelled copper wire, two ends that go down to the board
  const coil = group(mesh(cyl(4.9, 4.9, 0.4, 64), steel, 0, 3, 0), mesh(cyl(1.1, 1.1, 3.1, 32), steel, 0, 4.75, 0), mesh(ring(2.75, 1.1, 3.22, 3.45, 0.05), dark), mesh(ring(2.75, 1.1, 5.85, 6.05, 0.05), dark));
  const wire = [[1.1, 3.45]]; for (let i = 0; i < 15; i++) for (const [k, r] of [[0.02, 2.4], [0.25, 2.49], [0.5, 2.52], [0.75, 2.49]]) wire.push([r, 3.45 + (i + k) * 0.16]); wire.push([2.4, 5.85], [1.1, 5.85]); coil.add(mesh(lathe(wire, 48), copper));
  for (const s of [-1, 1]) coil.add(mesh(tube([[s * 2.4, 3.6, 0.6], [s * 3.1, 3.5, 1.2], [s * 3.3, 2.8, 1.5], [s * 3.3, 1.75, 1.6]], 0.07, 20), copper)); explode(coil, 0, 8.5, 0);
  // oscillator board: transistor, resistor, pads
  const pcb = group(mesh(cyl(5.1, 5.1, 0.6, 64), mat.pcb(0x12703f), 0, 1.3, 0));
  const top = decal(9.6, 9.6, (c, w) => { const u = w / 9.6, m = w / 2; c.strokeStyle = '#35a06a'; c.lineWidth = 0.45 * u; for (const l of [[-3.8, 0, -1.2, -1.6], [3.8, 0, 1.4, -1.4], [-3.3, 1.6, -0.9, 1.9], [3.3, 1.6, 1, 1.9]]) { c.beginPath(); c.moveTo(m + l[0] * u, m + l[1] * u); c.lineTo(m + l[2] * u, m + l[3] * u); c.stroke(); } c.fillStyle = '#eef3ee'; c.font = `bold ${1.3 * u}px sans-serif`; c.textAlign = 'center'; c.fillText('+', m - 3.8 * u, m - 1 * u); c.fillText('Q1', m, m - 2.9 * u); }, { ppm: 60 }); top.rotation.x = -Math.PI / 2; top.position.y = 1.62; pcb.add(top);
  pcb.add(mesh(box(2.7, 0.85, 1.3, 0.1), dark, 0, 2.1, -1.5)); for (const [x, z] of [[-0.9, -0.65], [0.9, -0.65], [0, -2.35]]) pcb.add(mesh(box(0.42, 0.18, 0.7, 0.05), tin, x, 1.72, z));
  pcb.add(mesh(box(1.1, 0.45, 0.95, 0.05), dark, 0, 1.85, 1.9)); for (const s of [-1, 1]) pcb.add(mesh(box(0.35, 0.5, 0.97, 0.05), tin, s * 0.68, 1.86, 1.9));
  const blob = new THREE.SphereGeometry(0.65, 16, 10); for (const [x, z] of [[-3.8, 0], [3.8, 0], [-3.3, 1.6], [3.3, 1.6]]) { const b = mesh(blob, tin, x, 1.62, z); b.scale.set(z ? 0.7 : 1, 0.6, z ? 0.7 : 1); pcb.add(b); } explode(pcb, 0, 4.5, 0);
  // base plate with the pins
  const base = group(mesh(ring(5.25, 0.01, 0.1, 0.9, 0.1), dark)), anchors = {};
  for (const [n, x, len] of [['+', -3.8, 8.5], ['-', 3.8, 6.5]]) { base.add(mesh(lathe([[0, -len], [0.2, -len], [0.32, -len + 0.18], [0.32, 1.2], [0, 1.2]], 20), tin, x, 0, 0), mesh(lathe([[0, -0.12], [0.55, -0.05], [0.85, 0.12], [0, 0.12]], 24), dark, x, 0, 0)); anchors[n] = [x, -len + OY, 0]; }
  const g = group(cap, diaphragm, magnet, coil, pcb, base); g.position.y = OY;
  return { group: group(g), anchors, set: ({ on } = {}) => { if (on !== undefined) moving.position.y = on ? 0.3 : 0; } };
}
