// Live 3D view of one part: drag to turn, pinch to zoom, take apart. Bundled to webapp/circuit3d.js and loaded only when a part is opened.
import { THREE, OrbitControls, studio, lightFor, setExplode } from './stage.js';
import { PARTS, OPTS } from './index.js';
export function mount(canvas, model, opt, { still = false } = {}) {
  const s = studio(canvas, Math.min(2, devicePixelRatio || 1)), part = PARTS[model].build(OPTS[opt] || {}), pivot = new THREE.Group(); pivot.add(part.group); s.scene.add(pivot);
  const box = (k) => { setExplode(part.group, k); part.group.updateMatrixWorld(true); return new THREE.Box3().setFromObject(part.group); };
  const b1 = box(1), b0 = box(0), C = b0.getCenter(new THREE.Vector3()), R0 = b0.getSize(new THREE.Vector3()).length() / 2, C1 = b1.getCenter(new THREE.Vector3()), R1 = b1.getSize(new THREE.Vector3()).length() / 2;
  lightFor(s, Math.max(R0, R1)); s.key.position.add(C1); s.key.target.position.copy(C1);
  const cam = new THREE.PerspectiveCamera(28, 1, R0 * 0.05, R1 * 40), ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.enablePan = false; ctl.autoRotate = !still; ctl.autoRotateSpeed = 1.4; ctl.minDistance = R0 * 1.2; ctl.maxDistance = R1 * 9;
  let k = 0, goal = 0, live = true, last = 0, angle = 0, state = {}, dist = 0, raf = 0;
  const fit = (R) => R / Math.sin(cam.fov / 2 * Math.PI / 180) / Math.min(1, cam.aspect) * 1;
  const size = () => { const w = canvas.clientWidth || 300, h = canvas.clientHeight || 220; s.r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  size(); ctl.target.copy(C); dist = fit(R0); cam.position.copy(C).add(new THREE.Vector3(0.5, 0.42, 1).normalize().multiplyScalar(dist));
  canvas.addEventListener('pointerdown', () => { ctl.autoRotate = false; });
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const frame = (t) => { if (!live) return; raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (t - last) / 1000); last = t; if (document.hidden) return;
    if (Math.abs(goal - k) > 0.001) { const was = k; k += (goal - k) * (still ? 1 : Math.min(1, dt * 5)); setExplode(part.group, k); const e = (x) => fit(R0 + (R1 - R0) * x) * (1 + 0.02 * x), q = e(k) / e(was); cam.position.sub(ctl.target).multiplyScalar(q); ctl.target.lerpVectors(C, C1, k); cam.position.add(ctl.target); }
    if (model === 'fan' && state.on && !still) { angle += dt * 9; part.set?.({ angle }); }
    ctl.update(dt); s.r.render(s.scene, cam); };
  raf = requestAnimationFrame(frame);
  return { set(v) { const j = JSON.stringify(v); if (j === state.j) return; state = { ...v, j }; if (model !== 'fan') part.set?.(v); }, apart(on) { goal = on ? 1 : 0; }, dispose() { live = false; cancelAnimationFrame(raf); ro.disconnect(); ctl.dispose(); s.scene.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } }); s.r.dispose(); s.r.forceContextLoss(); } };
}
