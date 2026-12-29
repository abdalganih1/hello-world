// Lighting, camera and the two uses of a part: a still picture (transparent) and the live viewer.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export function studio(canvas, dpr) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(dpr); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.92; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.62;
  const key = new THREE.DirectionalLight(0xfff4e6, 2.0), rim = new THREE.DirectionalLight(0xcfe6ff, 0.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5; scene.add(key, key.target, rim);
  return { r, scene, key, rim };
}
export function lightFor(s, R) { s.key.position.set(-0.55 * R * 3, 0.85 * R * 3, 1 * R * 3); s.rim.position.set(R * 3, R, -R * 2); const c = s.key.shadow.camera; c.left = c.bottom = -R * 1.3; c.right = c.top = R * 1.3; c.near = 0.1; c.far = R * 9; c.updateProjectionMatrix(); }
export const dirOf = (v) => { const a = v.az * Math.PI / 180, e = v.el * Math.PI / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); };
export function setExplode(root, k) { root.traverse((o) => { const e = o.userData.explode; if (!e) return; o.userData.home ??= o.position.clone(); o.position.set(o.userData.home.x + e[0] * k, o.userData.home.y + e[1] * k, o.userData.home.z + e[2] * k); }); }
// Still: orthographic, cropped to the part. Returns the drawing size in mm and where each pin lands (0..1 of the picture).
export function still(s, part, view, px = 900, ex = 0) {
  s.scene.add(part.group); setExplode(part.group, ex); part.group.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(part.group, true), R = b.getSize(new THREE.Vector3()).length() / 2, C = b.getCenter(new THREE.Vector3()); lightFor(s, R); s.key.position.add(C); s.key.target.position.copy(C);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, R * 10); cam.position.copy(C).addScaledVector(dirOf(view), R * 4); cam.lookAt(C); cam.updateMatrixWorld(true);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const v = new THREE.Vector3(), inv = cam.matrixWorldInverse;
  part.group.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += p.count > 4000 ? 3 : 1) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
  const m = 0.012 * Math.max(x1 - x0, y1 - y0); x0 -= m; x1 += m; y0 -= m; y1 += m; Object.assign(cam, { left: x0, right: x1, top: y1, bottom: y0 }); cam.updateProjectionMatrix();
  const w = x1 - x0, h = y1 - y0, k = px / Math.max(w, h); s.r.setSize(Math.round(w * k), Math.round(h * k), true); s.r.render(s.scene, cam);
  const pins = {}; for (const [n, a] of Object.entries(part.anchors || {})) { v.set(...a).applyMatrix4(part.group.matrixWorld).applyMatrix4(inv); pins[n] = [+((v.x - x0) / w).toFixed(4), +((y1 - v.y) / h).toFixed(4)]; }
  let tris = 0; part.group.traverse((o) => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
  return { w: +w.toFixed(2), h: +h.toFixed(2), pins, tris: Math.round(tris) };
}
export { THREE, OrbitControls };
