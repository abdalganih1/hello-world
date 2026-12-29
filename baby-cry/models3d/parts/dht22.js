// DHT22 / AM2302 humidity and temperature sensor, bare white 4-pin part. Body 15.1 x 20 x 7.7 mm plus the mounting ear.
import { THREE, mat, mesh, box, cyl, tube, decal, group, explode } from '../kit.js';
export const view = { az: -14, el: 12 };
const W = 7.55, F = 3.85, SEAM = -2.2, BACK = -3.85, OY = 1.5;      // half width, front, joint between cover and back plate, back, vertical centring
const ext = (s, d, b = 0.14) => new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, b);
// U-shaped slice of the cover seen from above (x, -z): front wall and two side walls reaching back to z = zb
function uShape(zb, wall = 1.15, notches = false) {
  const s = new THREE.Shape(), r = 0.7, f = -F, b = -zb;
  s.moveTo(-W, b); s.lineTo(-W, f + r); s.quadraticCurveTo(-W, f, -W + r, f);
  if (notches) for (const x of [-2.54, 0, 2.54]) { s.lineTo(x - 0.66, f); s.lineTo(x - 0.66, f + 0.85); s.lineTo(x + 0.66, f + 0.85); s.lineTo(x + 0.66, f); }
  s.lineTo(W - r, f); s.quadraticCurveTo(W, f, W, f + r); s.lineTo(W, b); s.lineTo(W - wall, b); s.lineTo(W - wall, f + wall); s.lineTo(-W + wall, f + wall); s.lineTo(-W + wall, b); s.closePath(); return s;
}
export function build() {
  const white = mat.plastic(0xe6e3da, 0.5), tin = mat.solder(), green = mat.pcb(0x0b5530), black = mat.plastic(0x17181a, 0.55);
  const slab = (y0, y1, shape, b) => mesh(ext(shape, y1 - y0, b), white, 0, y0, 0, -Math.PI / 2, 0, 0);
  // front cover: solid bands top and bottom, 4 bars that wrap round the sides, 4 uprights
  const cover = group(slab(6.23, 8.25, uShape(SEAM)), slab(7.95, 10, uShape(SEAM, 1.75, true)), slab(-10, -5.2, uShape(SEAM)));
  for (const [a, b] of [[3.73, 5], [1.22, 2.44], [-1.28, -0.08], [-3.8, -2.6]]) cover.add(slab(a, b, uShape(-1.2)));
  const up = box(1.15, 12.2, 1.05, 0.12), rail = box(1.1, 19.6, 1.6, 0.12);
  for (const x of [-3.81, -1.27, 1.27, 3.81]) cover.add(mesh(up, white, x, 0.5, F - 0.6));
  for (const s of [-1, 1]) cover.add(mesh(rail, white, s * (W - 0.56), 0, SEAM + 0.8));
  cover.add(mesh(box(14.4, 1, 5.3, 0.1), white, 0, 9.45, 0.05), mesh(box(14.4, 1, 3.3, 0.1), white, 0, -9.45, 1.05));
  const print = decal(13.4, 4.2, (c, w, h) => { c.fillStyle = 'rgba(62,60,58,.88)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${h * 0.4}px "DejaVu Sans Mono", "Courier New", monospace`; c.fillText('AOSONG DHT22', w / 2, h * 0.27, w * 0.93); c.fillText('AM2302', w / 2, h * 0.74); }, { ppm: 60 });
  print.position.set(0, -7.6, F + 0.02); cover.add(print); explode(cover, -8, -5, 36);
  // back plate and mounting ear, one moulding
  const o = new THREE.Shape(), r = 0.7; o.moveTo(-W + r, -10); o.lineTo(W - r, -10); o.quadraticCurveTo(W, -10, W, -10 + r); o.lineTo(W, 10);
  o.lineTo(5.6, 14.2); o.quadraticCurveTo(5.3, 14.85, 4.6, 14.85); o.lineTo(-4.6, 14.85); o.quadraticCurveTo(-5.3, 14.85, -5.6, 14.2); o.lineTo(-W, 10); o.lineTo(-W, -10 + r); o.quadraticCurveTo(-W, -10, -W + r, -10);
  o.holes.push(new THREE.Path().absarc(0, 12.05, 1.6, 0, Math.PI * 2, true));
  const back = group(mesh(ext(o, SEAM - BACK), white, 0, 0, BACK));
  back.add(mesh(box(12.4, 0.6, 0.7, 0.1), white, 0, 8.2, SEAM + 0.2), mesh(box(0.6, 15, 0.7, 0.1), white, -5.95, 0.4, SEAM + 0.2), mesh(box(0.6, 15, 0.7, 0.1), white, 5.95, 0.4, SEAM + 0.2));
  // circuit board with its parts and the four pins
  const Z = -0.4, pcb = group(mesh(box(11.2, 15.4, 1, 0.08), green, 0, 0.1, Z - 0.5));
  const silk = decal(11, 15.2, (c, w, h) => {
    const u = w / 11, X = (x) => w / 2 + x * u, Y = (y) => h / 2 - y * u; c.strokeStyle = '#2c9560'; c.lineWidth = 0.28 * u; c.lineJoin = 'round';
    for (const l of [[[-3.81, -6.4], [-3.81, -4.6]], [[-1.27, -6.4], [-1.27, -5], [-1.27, -4.6]], [[3.81, -6.4], [4.9, -5.3], [4.9, 1.2], [3.9, 2.2]], [[-4.3, 2], [-4.8, 1.4], [-4.8, -0.2], [-3.8, -0.4]], [[-1.3, 2], [-1.3, -0.3]], [[2.5, 2.2], [2.5, 0.9], [1.27, -0.3]]]) { c.beginPath(); l.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); c.stroke(); }
    c.fillStyle = c.strokeStyle = '#e8efe9'; c.lineWidth = 0.13 * u; c.font = `bold ${1.05 * u}px sans-serif`; c.textAlign = 'center'; c.fillText('NTC', X(3.2), Y(0.95)); c.fillText('RH', X(-2.8), Y(0.55)); c.strokeRect(X(-4.75), Y(-0.2), 9.5 * u, 4.6 * u);
  }, { ppm: 60, rough: 0.4 }); silk.position.set(0, 0.1, Z + 0.02); pcb.add(silk);
  const pin = box(0.5, 11.2, 0.35, 0.07), blob = new THREE.SphereGeometry(0.72, 16, 10), anchors = {};
  ['VCC', 'DATA', 'NC', 'GND'].forEach((n, i) => { const x = (i - 1.5) * 2.54; pcb.add(mesh(pin, tin, x, -12.2, Z + 0.18)); const b = mesh(blob, tin, x, -6.75, Z + 0.1); b.scale.set(0.95, 1, 0.5); pcb.add(b); if (n !== 'NC') anchors[n] = [x, -17.8 + OY, Z + 0.18]; });
  pcb.add(mesh(box(8.65, 3.2, 1.35, 0.12), black, 0, -2.45, Z + 0.8)); const leg = box(0.42, 0.75, 0.16, 0.05), knee = box(0.42, 0.16, 0.7, 0.05);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) pcb.add(mesh(leg, tin, (i - 3) * 1.27, -2.45 + s * 2.05, Z + 0.1), mesh(knee, tin, (i - 3) * 1.27, -2.45 + s * 1.7, Z + 0.42));
  const chip = decal(8, 2.8, (c, w, h) => { c.fillStyle = '#b9bcbd'; c.textAlign = 'center'; c.font = `${h * 0.34}px sans-serif`; c.fillText('8-BIT MCU', w * 0.54, h * 0.62); c.beginPath(); c.arc(w * 0.06, h * 0.82, h * 0.09, 0, 7); c.fill(); }, { ppm: 60 }); chip.position.set(0, -2.45, Z + 1.5); pcb.add(chip);
  for (const [x, y, c] of [[0.4, 6.7, 0x1d1d1f], [0.4, 5.2, 0xb08a5a], [0.4, 3.7, 0x1d1d1f]]) pcb.add(mesh(box(0.9, 0.85, 0.5, 0.05), mat.plastic(c), x, y, Z + 0.25), mesh(box(0.3, 0.87, 0.54, 0.05), tin, x - 0.55, y, Z + 0.26), mesh(box(0.3, 0.87, 0.54, 0.05), tin, x + 0.55, y, Z + 0.26));
  explode(pcb, 0, 0, 8);
  // capacitive humidity element: ceramic plate, gold comb electrodes under a yellow polymer film, two legs
  const hum = group(mesh(box(4.4, 4.9, 0.55, 0.08), mat.plastic(0xf0eee6, 0.6), 0, 0.3, 0));
  const comb = decal(4.3, 4.8, (c, w, h) => { const u = w / 4.3; c.fillStyle = '#e8c23c'; c.fillRect(0.3 * u, 0.25 * u, 3.7 * u, 3.5 * u); c.fillStyle = '#fbf7e6'; c.fillRect(0.5 * u, 0.4 * u, 0.3 * u, 4.1 * u); c.fillRect(3.5 * u, 0.4 * u, 0.3 * u, 4.1 * u); for (let i = 0; i < 9; i++) c.fillRect((i % 2 ? 1.05 : 0.5) * u, (0.45 + i * 0.37) * u, 2.75 * u, 0.17 * u); c.fillStyle = '#c9ccce'; c.fillRect(0.3 * u, 4 * u, 0.95 * u, 0.7 * u); c.fillRect(3.05 * u, 4 * u, 0.95 * u, 0.7 * u); }, { ppm: 100, rough: 0.35 });
  comb.position.set(0, 0.3, 0.3); hum.add(comb);
  for (const x of [-1.5, 1.5]) { hum.add(mesh(tube([[x, -1.7, 0.36], [x, -2.4, 0.4], [x, -2.9, 0], [x, -3, -1.3]], 0.16, 16), tin)); const b = mesh(blob, tin, x, -1.75, 0.3); b.scale.set(0.6, 0.55, 0.35); hum.add(b); }
  hum.position.set(-2.8, 4.7, Z + 1.35); explode(hum, 0, 1, 21);
  // NTC thermistor: epoxy bead on two thin legs
  const bead = mesh(new THREE.SphereGeometry(0.95, 24, 18), mat.plastic(0x24262a, 0.3), 0, 0.9, 0), ntc = group(bead); bead.scale.set(1, 1.35, 0.8);
  for (const s of [-1, 1]) ntc.add(mesh(tube([[s * 0.35, 0.1, 0], [s * 0.45, -0.7, 0], [s * 0.7, -1.7, -0.1], [s * 0.7, -2.1, -0.5], [s * 0.7, -2.15, -1.4]], 0.14, 20), tin));
  ntc.position.set(3.2, 4.4, Z + 1.4); explode(ntc, 0, 10.5, 14);
  const g = group(cover, back, pcb, hum, ntc); g.position.y = OY;
  return { group: group(g), anchors };
}
