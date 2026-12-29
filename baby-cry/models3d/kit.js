// Shared helpers for the 3D parts. Units: millimetres. Y up, the face that carries the detail looks at +Z, centred on the origin.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
const std = (o) => new THREE.MeshPhysicalMaterial(o);
export const mat = {
  plastic: (c, r = 0.45) => std({ color: c, roughness: r, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
  matte: (c, r = 0.85) => std({ color: c, roughness: r }),
  metal: (c = 0xc9ced2, r = 0.28) => std({ color: c, metalness: 1, roughness: r }),
  gold: () => std({ color: 0xe2b34a, metalness: 1, roughness: 0.25 }),
  solder: () => std({ color: 0xd4d8da, metalness: 1, roughness: 0.35 }),
  copper: () => std({ color: 0xc9713a, metalness: 1, roughness: 0.3 }),
  pcb: (c) => std({ color: c, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
  glass: (c, o = 0.45) => std({ color: c, transparent: true, opacity: o, roughness: 0.08, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }),
  glow: (c, i = 0) => std({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 }),
};
export const mesh = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; return o; };
export const box = (w, h, d, r = 0.2) => (r > 0 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d));
export const cyl = (r1, r2, h, n = 48) => new THREE.CylinderGeometry(r1, r2, h, n);          // axis along Y
export const tube = (pts, r, n = 64) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 12);
export const lathe = (pts, n = 64) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), n);   // [radius, y] profile around Y
export const extrude = (shape, depth, bevel = 0.1) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24 });
// Flat decal (print, silkscreen, label). draw(ctx, W, H) paints a canvas of w*ppm by h*ppm pixels; place it 0.02 to 0.05 mm above the surface.
export function decal(w, h, draw, { ppm = 24, rough = 0.6, metal = 0 } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(w * ppm); c.height = Math.round(h * ppm); draw(c.getContext('2d'), c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: rough, metalness: metal, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; return m;
}
export const group = (...c) => { const g = new THREE.Group(); g.add(...c); return g; };
export const explode = (o, x, y, z) => { o.userData.explode = [x, y, z]; return o; };           // offset (mm) of this piece in the taken-apart view
