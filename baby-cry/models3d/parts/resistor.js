// 220 ohm, 1/4 W carbon film resistor (example of the format every part follows)
import { THREE, mat, mesh, lathe, cyl, tube, group, explode } from '../kit.js';
export const view = { az: 0, el: 18 };                      // degrees; camera of the still picture used in the diagram
export function build() {
  const r = (y) => 0.95 + 0.27 * (Math.exp(-(((Math.abs(y) - 2.25) / 0.62) ** 4)));
  const prof = [[0, -3.15]]; for (let y = -3.12; y <= 3.13; y += 0.06) prof.push([r(y) * Math.min(1, Math.sqrt(Math.max(0, (3.16 - Math.abs(y)) / 0.4))), y]); prof.push([0, 3.15]);
  const coat = explode(group(mesh(lathe(prof), mat.plastic(0xd9b77e, 0.4))), -3.6, 0, 0);
  for (const [y, c] of [[-2.1, 0xc4161c], [-0.75, 0xc4161c], [0.3, 0x6b3a17], [2.05, 0xc99a2e]]) coat.add(mesh(lathe([[r(y) + 0.02, y - 0.24], [r(y) + 0.03, y], [r(y) + 0.02, y + 0.24]]), c === 0xc99a2e ? mat.metal(c, 0.35) : mat.plastic(c)));
  const core = group(mesh(cyl(0.72, 0.72, 5.2), mat.matte(0xe9e4d8)));
  const helix = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 16; helix.push([Math.cos(a) * 0.73, -2.3 + 4.6 * i / 160, Math.sin(a) * 0.73]); }
  core.add(mesh(tube(helix, 0.09, 600), mat.matte(0x3a2f28)));
  const lead = (s) => explode(group(mesh(cyl(0.85, 0.85, 0.5), mat.metal(), 0, s * 2.6, 0), mesh(cyl(0.29, 0.29, 7), mat.solder(), 0, s * 6.3, 0)), 0, s * 2, 0);
  const g = group(coat, core, lead(-1), lead(1)); g.rotation.z = -Math.PI / 2;
  return { group: group(g), anchors: { 1: [-9.6, 0, 0], 2: [9.6, 0, 0] } };
}
