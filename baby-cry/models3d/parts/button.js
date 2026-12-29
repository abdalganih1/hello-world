// 12 x 12 mm tactile push button with a round snap-on cap. Front (+Z) is the side you press; the switched pair of pins leaves at the bottom edge
import { THREE, mat, mesh, box, cyl, lathe, extrude, decal, group, explode } from '../kit.js';
export const view = { az: 0, el: 16 };
const OZ = -4;                                              // the stack runs from z = 0 (bottom of the base) to 8.4 (top of the cap)
const Z = (g) => g.rotateX(Math.PI / 2);                    // lathe axis Y -> Z
const rr = (w, h, r, S = THREE.Shape) => { const s = new S(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * 4.75, b * 4.75]);
// flat strip of metal following a rounded path in the YZ plane, `w` wide in X, narrowed at the far end
function strip(path, w, t) {
  const c = new THREE.CurvePath(), P = path.map((p) => new THREE.Vector2(...p));
  let from = P[0]; for (let i = 1; i < P.length - 1; i++) { const a = P[i].clone().lerp(P[i - 1], Math.min(0.45, 0.5 / P[i].distanceTo(P[i - 1]))), b = P[i].clone().lerp(P[i + 1], Math.min(0.45, 0.5 / P[i].distanceTo(P[i + 1]))); c.add(new THREE.LineCurve(from, a)); c.add(new THREE.QuadraticBezierCurve(a, P[i], b)); from = b; } c.add(new THREE.LineCurve(from, P[P.length - 1]));
  const pts = c.getPoints(6), L = [], Rr = []; pts.forEach((p, i) => { const d = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(); L.push(new THREE.Vector2(p.x - d.y * t / 2, p.y + d.x * t / 2)); Rr.unshift(new THREE.Vector2(p.x + d.y * t / 2, p.y - d.x * t / 2)); });
  const g = new THREE.ExtrudeGeometry(new THREE.Shape([...L, ...Rr]), { depth: w - 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }).translate(0, 0, -(w - 0.08) / 2);
  return g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));   // (y, z, x) -> (x, y, z)
}
export function build({ color = 0x1f5fd0, cap = 'MENU' } = {}) {
  const black = mat.plastic(0x17191b, 0.55), bright = (c, r) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.8, roughness: r }), tin = bright(0xe6eaec, 0.34), steel = bright(0xd9dee1, 0.42), silver = mat.metal(0xe6e8e8, 0.22);
  // --- base: moulded housing with the round contact chamber
  const wall = rr(11.9, 11.9, 0.5); wall.holes.push(hole(0, 0, 4.3));
  const base = group(mesh(extrude(wall, 2.4, 0.05).translate(0, 0, 1.05), black), mesh(box(12, 12, 1.05, 0.12), black, 0, 0, 0.53));
  for (const [x, y] of corners) base.add(mesh(Z(lathe([[0.5, 3.3], [0.5, 3.8], [0.74, 3.82], [0.72, 3.98], [0.5, 4.14], [0, 4.2]], 24)), black, x, y, 0));   // heat-staked rivets
  for (const s of [-1, 1]) { base.add(mesh(Z(cyl(0.8, 0.9, 1.1, 28)), black, s * 4.5, 0, -0.5)); base.add(mesh(box(0.5, 2.6, 0.55, 0.1), black, s * 6.1, 0, 1.0)); }   // locating pegs, catches for the cover
  for (const [x, y] of corners) base.add(mesh(Z(cyl(0.7, 0.7, 0.25, 24)), black, x, y, -0.05));
  // pins: two bent flat at the bottom edge, two straight (through hole) at the top. Left pair and right pair are each one strip inside
  const out = strip([[-5.2, 0.75], [-6.55, 0.75], [-7.1, -0.6], [-9.8, -0.6], [-10.6, -0.6]], 1.0, 0.36), down = strip([[4.9, 0.6], [4.9, -2.0], [4.9, -2.7]], 1.0, 0.36);
  for (const g of [out, down]) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = g === out ? (-9.9 - p.getY(i)) / 0.7 : (-2.0 - p.getZ(i)) / 0.7; if (k > 0) p.setX(i, p.getX(i) * (1 - 0.4 * k)); } g.computeVertexNormals(); }
  for (const s of [-1, 1]) base.add(mesh(out, tin, s * 2.5, 0, 0), mesh(down, tin, s * 2.5, 0, 0));
  // fixed contacts: left strip feeds the ring the disc rests on, right strip feeds the centre
  base.add(mesh(box(1.1, 8.0, 0.12, 0.04), silver, -2.5, 0, 1.1), mesh(box(1.1, 7.4, 0.12, 0.04), silver, 2.5, 0, 1.1), mesh(box(2.3, 1.1, 0.12, 0.04), silver, 1.5, 0, 1.1), mesh(Z(lathe([[0.75, 1.1], [0.72, 1.32], [0.5, 1.42], [0, 1.44]], 28)), silver));
  for (const y of [-1, 1]) base.add(mesh(box(1.1, 1.0, 0.22, 0.08), silver, -2.5, y * 2.55, 1.13));
  explode(base, 0, 0, -9);
  // --- domed spring disc
  const dome = [], N = 18, Rd = 3.75; for (let i = 0; i <= N; i++) { const r = Rd * i / N; dome.push([Math.max(r, 0.0001), 0.78 * (1 - (r / Rd) ** 2) - 0.1 * Math.exp(-((r / 0.7) ** 4))]); } for (let i = N; i >= 0; i--) dome.push([dome[i][0], dome[i][1] - 0.07]);
  const disc = mesh(Z(lathe(dome, 56)), mat.metal(0xd6d9d6, 0.2)), discG = explode(group(disc), 0, 0, -2); disc.position.z = 1.3;
  // --- plunger: collar under the cover, square stem through it
  const stem = group(mesh(Z(lathe([[0, 2.0], [0.8, 2.0], [0.95, 2.4], [3.1, 2.4], [3.2, 2.5], [3.2, 3.15], [3.1, 3.25], [2.6, 3.3], [0, 3.3]], 48)), mat.plastic(0x202325, 0.5)), mesh(box(3.8, 3.8, 3.6, 0.25), mat.plastic(0x202325, 0.5), 0, 0, 5.0), mesh(box(2.9, 2.9, 0.6, 0.15), mat.plastic(0x202325, 0.5), 0, 0, 6.95));
  const plunger = explode(group(stem), 0, 0, 3);
  // --- pressed steel cover with side clips
  const ps = rr(11.4, 11.4, 0.7); ps.holes.push(hole(0, 0, 2.95)); for (const [x, y] of corners) ps.holes.push(hole(x, y, 0.8));
  const plate = explode(group(mesh(extrude(ps, 0.2, 0.05).translate(0, 0, 3.55), steel)), 0, 0, 12);
  const clip = rr(4.2, 2.9, 0.3); clip.holes.push(rr(2.9, 0.9, 0.12, THREE.Path));
  const clipG = extrude(clip, 0.16, 0.04).rotateX(Math.PI / 2).rotateZ(Math.PI / 2);
  for (const s of [-1, 1]) { plate.add(mesh(clipG, steel, s * 6.1 - 0.08, 0, 2.05), mesh(box(0.7, 4.2, 0.3, 0.12), steel, s * 5.86, 0, 3.65)); }
  // --- cap: hollow, lower step, softly dished top, printed legend
  const capM = mat.plastic(color, 0.36), prof = [[0, 7.3], [4.5, 7.3], [5.05, 6.8], [5.2, 4.45], [5.25, 4.4], [5.68, 4.4], [5.74, 4.47], [5.74, 5.12], [5.68, 5.2], [5.42, 5.24], [5.36, 5.32], [5.2, 7.75], [5.1, 8.08], [4.9, 8.28], [4.62, 8.38], [4.35, 8.38], [4.1, 8.33], [0, 8.28]];
  const capG = group(mesh(Z(lathe(prof, 96)), capM), mesh(Z(lathe([[1.0, 4.9], [2.9, 4.9], [2.9, 7.4]], 40)), capM));
  capG.children[1].material = capM.clone(); capG.children[1].material.side = THREE.DoubleSide;
  const legend = decal(7.6, 7.6, (c, W, H) => {
    c.fillStyle = '#f7f9fa'; const s = String(cap);
    if (s === '+' || s === '-') { const l = W * 0.62, t = W * 0.15; c.fillRect((W - l) / 2, (H - t) / 2, l, t); if (s === '+') c.fillRect((W - t) / 2, (H - l) / 2, t, l); return; }
    let px = H * 0.5; const font = () => { c.font = `700 ${px}px Arial, Helvetica, sans-serif`; }; font(); px *= Math.min(1, W * 0.94 / c.measureText(s).width); font(); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const m = c.measureText(s); c.fillText(s, W / 2, H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  }, { ppm: 64, rough: 0.5 }); legend.position.z = 8.36; capG.add(legend);
  const capX = explode(group(capG), 0, 0, 18);
  const inner = group(base, discG, plunger, plate, capX); inner.position.z = OZ;
  return {
    group: group(inner), anchors: { 1: [-2.5, -10.6, -0.6 + OZ], 2: [2.5, -10.6, -0.6 + OZ] },
    set({ on = false } = {}) { const d = on ? 0.5 : 0; capG.position.z = stem.position.z = -d; disc.scale.z = on ? 0.3 : 1; },   // the disc snaps down onto the centre contact
  };
}
