// Small panel-mount push button that looks like an emergency stop: wide red mushroom head, but momentary and normally open. Black bezel, threaded barrel with a hex nut, two solder tabs. set({ on }) presses it.
import { THREE, mat, mesh, lathe, box, cyl, tube, extrude, group, explode } from '../kit.js';
export const view = { az: 0, el: 34 };                       // the button stands upright: cap up (+Y), tabs down
const R = 5.2;                                              // barrel radius
export function build() {
  const red = mat.plastic(0xb80f0c, 0.34), chrome = mat.metal(0xc4c9cd, 0.24), nutM = mat.metal(0xaab0b4, 0.34), black = mat.plastic(0x1b1d1f, 0.55), tin = mat.solder(), silver = mat.metal(0xe6e8e8, 0.22), spring = mat.metal(0xb9bec2, 0.3);
  // cap with its stem; the stem carries the contact bridge
  const cap = explode(group(mesh(lathe([[0, 15.1], [2.5, 14.95], [5, 14.4], [7, 13.5], [8.3, 12.4], [8.9, 11.2], [8.95, 10.3], [8.6, 9.8], [7.9, 9.7], [4.7, 9.9], [4.5, 9.4], [4.5, 5.2], [0, 5.2]].reverse(), 64), red), mesh(cyl(1.5, 1.5, 9.4, 24), red, 0, 3.6, 0)), 0, 14, 0);
  // bezel and threaded barrel
  const p = [[4.95, -6], [4.95, 7.1], [5.3, 7.4], [6.3, 7.2], [6.9, 6.6], [7.05, 5.9], [7.05, 5.3], [R - 0.15, 5.3]];
  for (let y = 5; y > -5.6; y -= 0.75) p.push([R + 0.16, y - 0.18], [R - 0.45, y - 0.56]);
  p.push([R - 0.2, -6], [4.95, -6]); const barrel = explode(group(mesh(lathe(p.reverse(), 72), black)), 0, 0, 0);
  // hex nut and washer
  const hx = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6, q = [Math.cos(a) * 7.9, Math.sin(a) * 7.9]; i ? hx.lineTo(...q) : hx.moveTo(...q); } hx.closePath(); const ho = new THREE.Path(); ho.absarc(0, 0, R + 0.05, 0, Math.PI * 2, true); hx.holes.push(ho);
  const nut = explode(group(mesh(extrude(hx, 1.9, 0.2), nutM, 0, -1.2, 0, Math.PI / 2)), 0, -9, 0);
  const washer = explode(group(mesh(lathe([[R + 0.1, 0.2], [7.4, 0.2], [7.4, 0.7], [R + 0.1, 0.7], [R + 0.1, 0.2]], 56), chrome)), 0, -4.5, 0);
  // return spring, bridge disc, base with the two fixed contacts and tabs
  const h = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2 * 6; h.push([Math.cos(a) * 2.5, -0.6 + 5.4 * i / 120, Math.sin(a) * 2.5]); }
  const coil = explode(group(mesh(tube(h, 0.25, 260), spring)), 15, 8, 0);
  const disc = explode(group(mesh(cyl(3.6, 3.6, 0.4, 40), silver, 0, -1.6, 0), mesh(cyl(1.6, 1.6, 0.9, 24), black, 0, -1.2, 0)), 15, 0, 0);
  const base = group(mesh(lathe([[0, -8.2], [4.3, -8.2], [4.7, -7.8], [4.7, -4.6], [4.2, -4.6], [4.2, -5.6], [0, -5.6]], 56), black));
  for (const s of [-1, 1]) {
    const t = new THREE.Shape(); t.moveTo(-1, 0); t.lineTo(1, 0); t.lineTo(1, -5.6); t.absarc(0, -5.6, 1, 0, -Math.PI, true); t.closePath(); const e = new THREE.Path(); e.absellipse(0, -5.2, 0.45, 0.8, 0, Math.PI * 2, true); t.holes.push(e);
    base.add(mesh(extrude(t, 0.4, 0.06), tin, s * 2.6, -8, -0.2), mesh(cyl(0.95, 0.95, 0.9, 24), silver, s * 2.6, -5.2, 0));
  }
  explode(base, 0, -22, 0);
  const g = group(cap, barrel, nut, washer, coil, disc, base), lift = group(g);
  return { group: lift, anchors: { 1: [-2.6, -14, 0], 2: [2.6, -14, 0] }, set: ({ on } = {}) => { if (on === undefined) return; for (const c of cap.children) { c.userData.y ??= c.position.y; c.position.y = c.userData.y - (on ? 1.7 : 0); } for (const c of disc.children) { c.userData.y ??= c.position.y; c.position.y = c.userData.y - (on ? 2.4 : 0); } } };
}
