// Panel-mount female DC socket 5.5 x 2.1 mm: nickel plated threaded body, washer, hex nut, centre pin, sleeve spring contact, two solder tabs
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { THREE, mat, mesh, box, lathe, extrude, group, explode } from '../kit.js';
export const view = { az: -35, el: 18 };
const PI = Math.PI;
// Built with the axis along Y: opening at +Y (flange face at y = 0), tabs at -Y; turned at the end so that the opening looks at -X and the viewer.
function thread(R, d, pitch, y0, y1, n = 72, k = 8) {                                                        // real helical thread, faded out at both ends
  const rows = Math.round((y1 - y0) / pitch * k), pos = [], idx = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, y = y0 + (y1 - y0) * j / rows, t = ((y / pitch + i / n) % 1 + 1) % 1, saw = Math.min(1, Math.max(0, Math.abs(t - 0.5) * 2 * 1.3 - 0.12)), r = Math.min(R - d * saw, R - d + Math.min(y - y0, y1 - y) * 0.9 + 0.02); pos.push(r * Math.cos(a), y, r * Math.sin(a)); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const tab = (w, L) => { const s = new THREE.Shape(), h = new THREE.Path(), r = w / 2; s.moveTo(-r, 0); s.lineTo(-r, -L + r); s.absarc(0, -L + r, r, PI, 2 * PI); s.lineTo(r, 0); h.absellipse(0, -L + r + 0.1, 0.55, 0.95, 0, 2 * PI, true); s.holes.push(h); return extrude(s, 0.3, 0.06); };
export function build() {
  const nickel = mat.metal(0xdde1e4, 0.24), steel = mat.metal(0xb4babf, 0.34), black = mat.plastic(0x18191b, 0.5), brass = mat.metal(0xdfc078, 0.25), tin = mat.metal(0xd2d5d3, 0.3), R = 5.5, L = 12;
  // body: flange, neck and thread, open at both ends
  const body = group(mesh(lathe([[4.3, -L], [4.3, -0.5], [4.7, 0], [6.7, 0], [7.2, -0.18], [7.45, -0.6], [7.45, -1.7], [7.2, -2], [5, -2]].reverse(), 96), nickel), mesh(thread(R, 0.42, 0.9, -L, -2), nickel), mesh(lathe([[4.3, -L], [5.1, -L]], 64), nickel));
  // washer with internal teeth, hex nut
  const ws = new THREE.Shape(), N = 14; ws.absarc(0, 0, 7.3, 0, 2 * PI); const wh = new THREE.Path(); for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, s = PI / N; for (const [r, q] of [[5.6, 0], [5.6, 0.9], [6.3, 1], [6.3, 1.9]]) wh[i || q ? 'lineTo' : 'moveTo'](r * Math.cos(a + q * s), r * Math.sin(a + q * s)); } wh.closePath(); ws.holes.push(wh);
  const washer = explode(group(mesh(extrude(ws, 0.45, 0.08), steel, 0, -3, 0, PI / 2)), 0, -13, 0);
  const nut = explode(new THREE.Group(), 0, -16.5, 0);                                                                // corners cut by a cone, as on a turned nut
  nut.add(mesh(hexNut(5.35, 7, 2.6), nickel, 0, -4.95, 0, 0, PI / 12));
  // plastic insert that insulates pin and sleeve contact
  const ins = explode(group(mesh(lathe([[1.2, -12.6], [1.2, -10.4], [3, -10.4], [3, -0.95], [3.25, -0.6], [4.22, -0.6], [4.22, -L - 0.05], [5.05, -L - 0.05], [5.05, -13.4], [4.8, -13.7], [1.2, -13.7], [1.2, -12.6]].reverse(), 64), black)), 0, -26, 0);
  // centre pin (+), riveted to its tab
  const pin = explode(group(mesh(lathe([[0, -14.1], [1.7, -14.1], [1.7, -13.75], [1.18, -13.7], [1.18, -10.4], [1.7, -10.35], [1.7, -9.9], [1.0, -9.8], [1.0, -2.1], [0.85, -1.55], [0.5, -1.22], [0, -1.12]], 40), brass)), 0, -43.5, 0);
  pin.add(mesh(box(0.36, 0.36 + 1.2, 2.4, 0.1), tin, 1.2, -14.6, 0), mesh(tab(2.4, 9), tin, 1.38, -14.2, 0, 0, -PI / 2), mesh(box(2.9, 0.36, 2.4, 0.1), tin, 0.1, -14.05, 0));
  // sleeve contact (-): a strip that bows into the bore and presses on the plug's barrel
  const st = new THREE.Shape(), curve = []; for (let i = 0; i <= 24; i++) { const y = -13.9 + i / 24 * 11.8, u = i / 24; curve.push([-3.25 + (u > 0.4 ? 0.95 * Math.sin((u - 0.4) / 0.75 * PI) ** 2 : 0), y]); }
  curve.forEach(([x, y], i) => st[i ? 'lineTo' : 'moveTo'](x, y)); [...curve].reverse().forEach(([x, y]) => st.lineTo(x - 0.28, y)); st.closePath();
  const spring = explode(group(mesh(extrude(st, 2, 0.05), tin, 0, 0, -1), mesh(tab(2.4, 9), tin, -3.2, -13.6, 0, 0, -PI / 2)), -13, -26, 0);
  const g = group(body, washer, nut, ins, pin, spring); g.rotation.z = PI / 2; const mid = group(g); mid.position.x = -9; const top = group(mid); top.rotation.y = 7 * PI / 180; const root = group(top);
  root.updateMatrixWorld(true); const at = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(g.matrixWorld).toArray();
  return { group: root, anchors: { DC: at(0, 0, 0), '+': at(1.38, -22.4, 0), '-': at(-3.2, -21.8, 0) } };
}
// Hex nut around Y: outer radius follows the hexagon and is limited by a 30 degree chamfer cone; sharp shading between the faces
function hexNut(ri, across, h) {
  const pos = [], n = 96, hex = (a) => across / Math.cos(((a % (PI / 3)) + PI / 3) % (PI / 3) - PI / 6), c0 = across + 0.08, V = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)];
  const tri = (...v) => v.forEach((p) => pos.push(...p)), quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, m = 1e-6, ra = hex(a + m), rb = hex(b - m), f = across - 0.35, z = (r) => h / 2 - Math.max(0, r - f) * 0.62;
    quad(V(ra, a, -z(ra)), V(ra, a, z(ra)), V(rb, b, z(rb)), V(rb, b, -z(rb)));
    for (const s of [1, -1]) { const q = (...v) => quad(...(s > 0 ? v : v.reverse())); q(V(ra, a, s * z(ra)), V(f, a, s * h / 2), V(f, b, s * h / 2), V(rb, b, s * z(rb))); q(V(f, a, s * h / 2), V(ri + 0.3, a, s * h / 2), V(ri + 0.3, b, s * h / 2), V(f, b, s * h / 2)); q(V(ri + 0.3, a, s * h / 2), V(ri, a, s * (h / 2 - 0.3)), V(ri, b, s * (h / 2 - 0.3)), V(ri + 0.3, b, s * h / 2)); }
    quad(V(ri, b, -h / 2 + 0.3), V(ri, b, h / 2 - 0.3), V(ri, a, h / 2 - 0.3), V(ri, a, -h / 2 + 0.3)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return toCreasedNormals(g, 0.3);
}
