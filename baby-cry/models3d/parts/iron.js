// Heater of the incubator: the head of a 24 V soldering-station iron (907/936 type) without its handle. set({ on }) heats it.
import { THREE, mat, mesh, lathe, cyl, tube, decal, group, explode } from '../kit.js';
export const view = { az: 0, el: 14 };
// The iron is modelled along local +Y (tip up): collar -10..6, nut 0.3..9, barrel 6.3..32.4, tip 14..51, heater -4..35. Then it is tilted.
const TILT = 50 * Math.PI / 180, PI2 = Math.PI * 2;

const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// Vertex colours from the height, and uv.y = height between y0 and y1 (drives the brushed bump and the glow gradient)
function byHeight(g, y0, y1, stops) {
  const p = g.attributes.position, col = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2), S = stops.map(([y, c]) => [y, new THREE.Color(c)]), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i); let k = 0; while (k < S.length - 2 && y > S[k + 1][0]) k++;
    c.copy(S[k][1]).lerp(S[k + 1][1], Math.min(1, Math.max(0, (y - S[k][0]) / (S[k + 1][0] - S[k][0])))); c.toArray(col, i * 3);
    uv[i * 2] = 0.5; uv[i * 2 + 1] = (y - y0) / (y1 - y0);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
// Lathe with a crisp crease at every corner: repeated points split the smoothing
const turned = (pts, n = 72) => { const q = []; pts.forEach((p, i) => { if (i && i < pts.length - 1) { const a = pts[i - 1], b = pts[i + 1], l = Math.hypot(p[0] - a[0], p[1] - a[1]), m = Math.hypot(b[0] - p[0], b[1] - p[1]), e = 0.04; q.push([p[0] + (a[0] - p[0]) * Math.min(0.4, e / l), p[1] + (a[1] - p[1]) * Math.min(0.4, e / l)], [p[0] + (b[0] - p[0]) * Math.min(0.4, e / m), p[1] + (b[1] - p[1]) * Math.min(0.4, e / m)]); } else q.push(p); }); return lathe(q, n); };

// Band of tube wall (height y0..y1) with n real round holes; radii ro/ri
function holedBand(y0, y1, n, hole, phase, ro, ri) {
  const pos = [], nor = [], idx = [], W = PI2 / n, yc = (y0 + y1) / 2, hh = (y1 - y0) / 2, M = 48, K = 5;
  const put = (a, y, r, nx, ny, nz) => { pos.push(Math.sin(a) * r, y, Math.cos(a) * r); nor.push(nx, ny, nz); return pos.length / 3 - 1; };
  for (let i = 0; i < n; i++) {
    const a0 = phase + (i + 0.5) * W, ring = (r, s) => {
      const base = pos.length / 3;
      for (let k = 0; k <= K; k++) for (let j = 0; j <= M; j++) {
        const t = j / M * PI2 + Math.PI / 4, c = Math.cos(t), sn = Math.sin(t), q = 1 / Math.max(Math.abs(c), Math.abs(sn)), u = k / K;
        const a = a0 + (hole * c / ro) * (1 - u) + (W / 2 * c * q) * u, y = yc + hole * sn * (1 - u) + hh * sn * q * u;
        put(a, y, r, Math.sin(a) * s, 0, Math.cos(a) * s);
      }
      for (let k = 0; k < K; k++) for (let j = 0; j < M; j++) { const p = base + k * (M + 1) + j, q = p + M + 1; s > 0 ? idx.push(p, q, p + 1, q, q + 1, p + 1) : idx.push(p, p + 1, q, q, p + 1, q + 1); }
    };
    ring(ro, 1); ring(ri, -1);
    const b = pos.length / 3;
    for (let j = 0; j <= M; j++) { const t = j / M * PI2, c = Math.cos(t), sn = Math.sin(t), a = a0 + hole * c / ro, n3 = [-c * Math.cos(a), -sn, c * Math.sin(a)]; put(a, yc + hole * sn, ro, ...n3); put(a, yc + hole * sn, ri, ...n3); }
    for (let j = 0; j < M; j++) { const p = b + j * 2; idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
// Diamond knurl: flat-topped pyramids on a cylinder
function knurl(r, h, y0, y1, n) {
  const a = PI2 / (2 * n), rows = Math.round((y1 - y0) / (a * r * 1.1)), b = (y1 - y0) / rows, pos = [], P = (i, j, rr) => [Math.sin(i * a) * rr, y0 + j * b, Math.cos(i * a) * rr];
  for (let i = 0; i < 2 * n; i++) for (let j = 0; j <= rows; j++) if ((i + j) % 2) {
    const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], o = D.map(([x, y]) => P(i + x, j + y, r)), t = D.map(([x, y]) => P(i + x * 0.3, j + y * 0.3, r + h));
    for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; pos.push(...o[k], ...o[m], ...t[k], ...t[k], ...o[m], ...t[m]); }
    pos.push(...t[0], ...t[1], ...t[2], ...t[0], ...t[2], ...t[3]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}

export function build() {
  const hot = [], skins = [];                                        // [material, emissive intensity when on]; [geometry, cold colours, hot colours]
  const skin = (g, y0, y1, stops, a, b) => {                         // hot metal is also darker (oxide), more and more between heights a and b
    byHeight(g, y0, y1, stops); const cold = g.attributes.color, h = cold.clone(), p = g.attributes.position;
    for (let i = 0; i < h.count; i++) { const t = Math.min(1, Math.max(0, (p.getY(i) - a) / (b - a))), k = 1 - 0.86 * t * t * (3 - 2 * t); h.setXYZ(i, h.getX(i) * k, h.getY(i) * k * (0.5 + k / 2), h.getZ(i) * k * k); }
    skins.push([g, cold, h]); return g;
  };
  const grad = (stops) => canvasTex(4, 256, (x, w, h) => { const l = x.createLinearGradient(0, h, 0, 0); stops.forEach(([p, c]) => l.addColorStop(p, c)); x.fillStyle = l; x.fillRect(0, 0, w, h); });
  const brushed = canvasTex(4, 1024, (x, w, h) => { for (let i = 0; i < h; i++) { const s = Math.sin(i * 127.1) * 43758.5453, v = 110 + Math.floor((s - Math.floor(s)) * 60); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, i, w, 1); } }, false);
  const heated = (o, glowStops, k) => { const m = new THREE.MeshPhysicalMaterial({ metalness: 1, vertexColors: true, bumpMap: brushed, emissive: 0xffffff, emissiveIntensity: 0, emissiveMap: grad(glowStops), ...o }); hot.push([m, k]); return m; };

  // --- tip: hollow, iron plated, tinned point, heat tint where it leaves the barrel
  const tipM = heated({ roughness: 0.3, bumpScale: 0.25 }, [[0, '#ff5a14'], [0.42, '#f23c08'], [0.55, '#b02003'], [0.72, '#4a0a00'], [0.9, '#120100'], [1, '#000']], 0.62);
  const tipC = [[14, 0x9a9da0], [30, 0x8f8a86], [32.2, 0x6f7888], [33.4, 0x7a7488], [34.6, 0x917672], [35.8, 0xa88f68], [37.6, 0xa39a86], [39.5, 0x8c8e90], [44.2, 0x74777a], [44.9, 0x5a5c5f], [45.3, 0xdfe3e6], [51, 0xf0f3f5]];
  const tipG = skin(turned([[2.1, 14], [3.0, 14], [3.25, 14.3], [3.25, 31.6], [2.85, 32], [2.85, 36], [2.7, 36.6], [2.1, 39.6], [1.5, 43], [1.12, 45], [1.17, 45.25], [0.86, 47], [0.42, 50.1], [0.26, 50.75], [0, 50.95]], 64), 14, 51, tipC, 42, 34);
  const tipBore = skin(lathe([[0, 37], [1.2, 36.4], [2.1, 35.8], [2.1, 14]], 40), 14, 51, [[14, 0x6a6a6a], [37, 0x3c3a38]], 42, 34);
  const tip = explode(group(mesh(tipG, tipM), mesh(tipBore, tipM)), 0, 84, 0);

  // --- barrel: steel sleeve with vent holes, rolled front, flange held by the nut
  const Y0 = 6.3, Y1 = 32.4, ro = 4.05, ri = 3.62;
  const barM = heated({ roughness: 0.27, bumpScale: 0.35 }, [[0, '#000'], [0.3, '#0a0000'], [0.55, '#5a0c00'], [0.8, '#b82404'], [1, '#f8480c']], 0.42);
  const barC = [[6, 0xc6cacd], [22, 0xc6c8c8], [25, 0xc9bfa4], [27.4, 0xc2a472], [28.9, 0xa58073], [30, 0x7f7690], [31.2, 0x66799a], [32.4, 0x7f90a2]];
  const bar = (g) => mesh(skin(g, Y0, Y1, barC, 15, 27), barM), B = [21.4, 24.9, 28.4];
  const barrel = explode(group(
    bar(turned([[ri, B[0]], [ri, Y0], [4.75, Y0], [4.75, 7.1], [ro, 7.1], [ro, 14], [ro, 14.5], [ro, B[0]]])),
    bar(holedBand(B[0], B[1], 6, 0.95, 0, ro, ri)), bar(holedBand(B[1], B[2], 6, 0.95, Math.PI / 6, ro, ri)),
    bar(turned([[ro, B[2]], [ro, 29.6], [ro, 31.7], [3.9, 32.15], [3.6, 32.4], [3.1, 32.4], [2.98, 32.2], [2.98, 31.9], [ri, 31.7], [ri, B[2]]]))), 0, 55.5, 0);

  // --- knurled nut
  const nutM = mat.metal(0xb4b9bd, 0.26), knM = mat.metal(0xa4a9ad, 0.34);
  const nut = explode(group(
    mesh(turned([[4.95, 0.3], [5.8, 0.3], [6.15, 0.65], [6.15, 1.5], [5.72, 1.75], [5.72, 7.1], [6.15, 7.35], [6.15, 7.8], [5.35, 9], [4.5, 9], [4.2, 8.7], [4.2, 7.15], [4.95, 7.15], [4.95, 0.3]], 80), nutM),
    mesh(knurl(5.74, 0.42, 1.65, 7.2, 40), knM)), 0, 43.5, 0);

  // --- bakelite collar with the threaded spigot
  const bk = mat.plastic(0x35170d, 0.38), cp = [[2.65, 6], [4.3, 6]];
  for (let y = 5.8; y > 0.7; y -= 0.8) cp.push([4.78, y - 0.2], [4.4, y - 0.6]);
  cp.push([4.4, 0], [5.7, 0], [5.95, -0.25], [5.95, -6.6], [5.7, -6.85], [5.3, -6.85], [5.3, -7.45], [5.55, -7.45], [5.55, -8.6], [4.7, -10], [3.0, -10], [2.65, -9.65], [2.65, 6]);
  const collar = explode(group(mesh(turned(cp), bk)), 0, -15.6, 0);
  for (let i = 0; i < 2; i++) collar.add(mesh(new THREE.CapsuleGeometry(0.42, 4.6, 4, 10), bk, Math.sin(2.1 + i * 2.1) * 5.9, -3.4, Math.cos(2.1 + i * 2.1) * 5.9));   // moulded grip ribs (rear side)
  const print = decal(6.1, 2.9, (x, w, h) => { x.fillStyle = '#efe6d6'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${h * 0.47}px Arial, sans-serif`; x.fillText('24V', w / 2, h * 0.3, w * 0.96); x.font = `${h * 0.36}px Arial, sans-serif`; x.fillText('HEATER', w / 2, h * 0.76, w * 0.8); }, { ppm: 90 });
  { const g = new THREE.PlaneGeometry(6.1, 2.9, 1, 16), p = g.attributes.position, R = 5.975; for (let i = 0; i < p.count; i++) { const l = p.getX(i), a = -p.getY(i) / R - 0.05; p.setXYZ(i, Math.sin(a) * R, l - 3.42, Math.cos(a) * R); } g.computeVertexNormals(); print.geometry = g; }
  collar.add(print);

  // --- ceramic heater: alumina rod, printed resistance track, brazed pads and nickel leads
  const HR = 1.9, HL = 39, PX = 36, cw = Math.round(PI2 * HR * PX), ch = HL * PX, my = (y) => ch - (y + 4) / HL * ch;
  const track = (x, col, wd) => {                                     // meander, x = around, y = along; two feeders run back to the pads
    x.strokeStyle = col; x.lineJoin = 'round'; x.lineCap = 'round'; const u = (a) => a * cw - cw / 2, ln = (pts, w) => { x.lineWidth = w; for (const o of [0, cw]) { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0] + o, p[1]) : x.moveTo(p[0] + o, p[1]))); x.stroke(); } };
    const pts = [], n = 14, a0 = 0.29, a1 = 0.71; for (let i = 0; i < n; i++) { const y = my(13 + i * 1.45); const L = i % 2 ? a1 - 0.05 : a0, R = i % 2 ? a0 : a1 - 0.05; pts.push([u(L), y], [u(R), y]); }
    ln([[u(0.25), my(-1)], [u(0.25), my(10)], [u(a0), my(11.4)], ...pts, [u(a0), my(33.4)], [u(a1), my(33.4)], [u(a1), my(11)], [u(0.75), my(10)], [u(0.75), my(-1)]], wd);
    ln([[u(0.25), my(-1)], [u(0.25), my(10)]], wd * 2); ln([[u(0.75), my(-1)], [u(0.75), my(10)]], wd * 2);
  };
  const hm = new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0,
    map: canvasTex(cw, ch, (x, w, h) => { x.fillStyle = '#ece7da'; x.fillRect(0, 0, w, h); track(x, '#4a3b33', 17); }),
    emissiveMap: canvasTex(cw, ch, (x, w, h) => { const l = x.createLinearGradient(0, h, 0, 0); l.addColorStop(0.3, '#000'); l.addColorStop(0.45, '#7a1400'); l.addColorStop(0.7, '#d23406'); l.addColorStop(1, '#c02c04'); x.fillStyle = l; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.rect(0, 0, w, my(11)); x.clip(); track(x, '#ff9a3c', 19); x.restore(); }) }); hot.push([hm, 0.8]);
  const capM = new THREE.MeshPhysicalMaterial({ color: 0xe6e0d2, roughness: 0.55, emissive: 0xc02c04, emissiveIntensity: 0 }); hot.push([capM, 0.8]);
  const alumina = mat.matte(0xe6e0d2, 0.55), ni = mat.metal(0xbfc0bb, 0.32), heater = group(
    mesh(new THREE.CylinderGeometry(HR, HR, HL, 48, 1, true), hm, 0, HL / 2 - 4, 0),
    mesh(lathe([[HR, 35], [HR - 0.35, 35.35], [0, 35.4]], 48), capM), mesh(lathe([[0, -4.02], [HR, -4]], 48), alumina));
  // CylinderGeometry: u = 0.25 is +X, u = 0.75 is -X
  for (const s of [-1, 1]) {
    const pad = mesh(new THREE.SphereGeometry(1, 20, 12), mat.solder(), s * 1.88, -1.6, 0); pad.scale.set(0.3, 1.5, 0.62); heater.add(pad);
    heater.add(mesh(tube([[s * 2.08, -0.6, 0], [s * 2.1, -2.4, 0], [s * 2.05, -4, 0], [s * 1.5, -5, 0], [s * 1.27, -5.8, 0], [s * 1.27, -7.2, 0]], 0.2, 40), ni));
    heater.add(mesh(turned([[0.3, -5.3], [0.62, -5.3], [0.72, -5.45], [0.72, -6.2], [0.6, -6.4], [0.6, -6.9], [0.72, -7.1], [0.72, -7.9]], 24), ni, s * 1.27, 0, 0));   // crimp ferrule
  }

  const iron = group(heater, collar, nut, barrel, tip); iron.rotation.z = -TILT;

  // --- silicone wires, drawn in the untilted frame so that they can hang down to the bottom edge
  const W = (x, y) => [x * Math.cos(TILT) + y * Math.sin(TILT), -x * Math.sin(TILT) + y * Math.cos(TILT), 0], g = group(iron), anchors = {}, yIns = -36, yEnd = -41;
  for (const [name, s, c, xe, via] of [['+', -1, 0xc0140f, -19, [[-23.9, -19.6, 0.4], [-24.4, -24.2, 0.7], [-20.6, -29.2, 0.4]]], ['-', 1, 0x17181a, -7, [[-19.2, -20.6, -0.4], [-16.6, -25, -0.7], [-9, -29, -0.4]]]]) {
    const a = s * 1.22, path = [-7.6, -12, -17, -21, -24.5].map((y) => W(a, y)).concat(via, [[xe, yIns + 3, 0], [xe, yIns, 0]]), si = mat.plastic(c, 0.5);
    g.add(mesh(tube(path, 1.12, 150), si), mesh(lathe([[1.12, 0], [1.05, -0.12], [0.5, -0.12]], 24), si, xe, yIns, 0));
    const tin = mat.solder(), L = yIns - yEnd; g.add(mesh(cyl(0.5, 0.42, L - 0.3, 16), tin, xe, yIns - (L - 0.3) / 2, 0), mesh(new THREE.SphereGeometry(0.44, 16, 10), tin, xe, yEnd + 0.42, 0));
    for (let k = 0; k < 7; k++) { const h = []; for (let i = 0; i <= 10; i++) { const t = i / 10, w = k / 7 * PI2 + t * 3.6, r = 0.52 - t * 0.12; h.push([xe + Math.cos(w) * r, yIns + 0.05 - t * (L - 0.45), Math.sin(w) * r]); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(h.map((p) => new THREE.Vector3(...p))), 20, 0.17, 6), tin)); }
    anchors[name] = [xe, yEnd, 0];
  }
  const dx = -4, dy = 4; g.position.set(dx, dy, 0); for (const a of Object.values(anchors)) { a[0] += dx; a[1] += dy; }
  return { group: group(g), anchors, set: ({ on } = {}) => { if (on === undefined) return; for (const [m, k] of hot) m.emissiveIntensity = on ? k : 0; hm.color.setHex(on ? 0x5a4038 : 0xffffff); capM.color.setHex(on ? 0x52382f : 0xe6e0d2); for (const [q, a, b] of skins) q.setAttribute('color', on ? b : a); } };
}
