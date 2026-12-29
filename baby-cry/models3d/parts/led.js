// 5 mm round diffused LED lying on its side: dome to +X, legs to -X, anode (long) on top, cathode (short, flat side) below
import { THREE, mat, mesh, box, tube, lathe, extrude, group, explode } from '../kit.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
export const view = { az: 0, el: 10 };
const OX = 6;                                               // shifts the part so that body plus legs are centred
const poly = (pts) => new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
export function build({ color = 0xff7a1a } = {}) {
  // --- epoxy: tinted, slightly milky; the shader makes rims denser (longer path, refraction) and lights it from the die outwards
  const base = new THREE.Color(color), U = { uOn: { value: 0 }, uDie: { value: new THREE.Vector3(1.0, 0, 0) }, uCol: { value: base.clone() }, uHot: { value: base.clone().lerp(new THREE.Color(0xffd070), 0.42) } };
  const epoxy = (side, op, rim) => {
    const m = new THREE.MeshPhysicalMaterial({ color: base.clone().multiplyScalar(0.8), transparent: true, opacity: op, roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.1, side, depthWrite: false });
    m.customProgramCacheKey = () => 'led' + rim;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uDie; varying vec3 vL; varying vec3 vD;').replace('#include <project_vertex>', '#include <project_vertex>\nvL = (modelViewMatrix * vec4(position, 1.0)).xyz; vD = position - uDie;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uOn; uniform vec3 uCol; uniform vec3 uHot; varying vec3 vL; varying vec3 vD;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
          float rim = pow(1.0 - facing, 1.6);
          diffuseColor.a = mix(diffuseColor.a, 0.96, rim * ${rim.toFixed(2)});
          float d = length(vD * vec3(vD.x > 0.0 ? 0.62 : 0.8, 1.0, 1.0));
          float core = exp(-pow(max(d - 2.0, 0.0) / 0.85, 2.0)) * pow(facing, 2.0), body = exp(-max(d - 2.2, 0.0) * 0.12);
          diffuseColor.rgb *= 1.0 - 0.75 * uOn;
          totalEmissiveRadiance += uOn * (uCol * body * (1.0 + 0.8 * facing) + uHot * core * 3.6);
          diffuseColor.a = mix(diffuseColor.a, 0.93, uOn);`);
    };
    return m;
  };
  const X = (g) => g.rotateZ(-Math.PI / 2);                 // lathe axis Y -> X
  const prof = [[2.5, -3.32], [2.5, 1.7]]; for (let i = 1; i <= 22; i++) { const a = i / 22 * Math.PI / 2; prof.push([Math.max(0.0001, 2.5 * Math.cos(a)), 1.7 + 2.55 * Math.sin(a)]); }
  const barrel = X(lathe(prof, 72));
  // flange: ring with the flat on the cathode side (-Y)
  const ring = X(lathe([[0, -4.32], [2.8, -4.32], [2.88, -4.24], [2.88, -3.4], [2.8, -3.32], [2.45, -3.32]], 96)), rp = ring.attributes.position; for (let i = 0; i < rp.count; i++) rp.setY(i, Math.max(rp.getY(i), -2.54));
  const flange = toCreasedNormals(ring, 0.4);
  const back = epoxy(THREE.BackSide, 0.8, 0.5), front = epoxy(THREE.FrontSide, 0.42, 0.85);
  const body = new THREE.Group();
  for (const g of [barrel, flange]) for (const [m, o] of [[back, 1], [front, 3]]) { const q = mesh(g, m); q.castShadow = q.receiveShadow = false; q.renderOrder = o; body.add(q); }
  explode(body, 8.2, 0, 0);

  // --- stamped lead frame, tin plated, 0.5 mm sheet lying in the XY plane
  const tin = new THREE.MeshPhysicalMaterial({ color: 0xe6eaec, metalness: 0.92, roughness: 0.3 }), silver = mat.metal(0xe4e7e8, 0.2), T = 0.4, sheet = (pts, m = tin) => mesh(extrude(poly(pts), T, 0.05).translate(0, 0, -T / 2), m);
  // legs: straight out of the flange, a smooth joggle outwards, then straight; with the dam-bar stubs left after trimming
  const mid = (x) => 1.26 + 1.24 * THREE.MathUtils.smoothstep(-x, 7.6, 12.2), leg = (s, end) => {
    const up = [], lo = [], at = (x, h) => { up.push([x, s * (mid(x) + h)]); lo.unshift([x, s * (mid(x) - h)]); };
    at(-3.3, 0.19); at(-6.0, 0.19); at(-6.05, 0.34); at(-6.75, 0.34); at(-6.8, 0.19); for (let i = 0; i <= 24; i++) at(-7.6 - 4.6 * i / 24, 0.19); at(end + 0.2, 0.19); at(end, 0.08);
    const m = sheet([...up, ...lo]); m.geometry = toCreasedNormals(m.geometry, 0.35); return m;
  };
  // cathode: anvil carrying the reflector cup; anode: the slimmer post
  const anvil = sheet([[-3.4, -1.45], [-2.9, -1.45], [-2.5, -1.85], [-1.6, -1.95], [0.1, -1.45], [0.5, -0.72], [0.5, 0.62], [0.15, 0.62], [-0.9, 0.42], [-2.0, -0.55], [-2.7, -1.07], [-3.4, -1.07]]);
  const post = sheet([[-3.4, 1.07], [-2.6, 1.07], [-1.9, 0.5], [-1.45, 0.45], [-0.55, 0.95], [0.55, 1.12], [0.98, 1.16], [0.98, 1.58], [0.2, 1.85], [-1.7, 1.9], [-2.5, 1.45], [-3.4, 1.45]]);
  const cup = mesh(X(lathe([[0, 0.1], [0.5, 0.1], [0.6, 0.4], [0.78, 1.0], [0.72, 1.04], [0.66, 1.02], [0.36, 0.55], [0, 0.55]], 48)), silver);
  const dieM = new THREE.MeshPhysicalMaterial({ color: 0xd8c25e, emissive: U.uHot.value, emissiveIntensity: 0, roughness: 0.3 });
  const die = mesh(box(0.26, 0.36, 0.36, 0.03), dieM, 0.68, 0, 0), pad = mesh(box(0.03, 0.15, 0.15, 0.01), mat.gold(), 0.82, 0, 0);
  const wire = mesh(tube([[0.82, 0, 0], [1.2, 0.08, 0], [1.52, 0.45, 0], [1.45, 0.98, 0], [1.0, 1.36, 0]], 0.035, 40), mat.gold());
  const ball = mesh(new THREE.SphereGeometry(0.075, 12, 8), wire.material, 0.85, 0, 0), stitch = mesh(new THREE.SphereGeometry(0.08, 12, 8), wire.material, 1.0, 1.36, 0);
  const inner = group(body, leg(1, -18.3), leg(-1, -16.3), anvil, post, cup, die, pad, wire, ball, stitch); inner.position.x = OX;
  return {
    group: group(inner), anchors: { A: [-18.3 + OX, 2.5, 0], K: [-16.3 + OX, -2.5, 0] },
    set({ on = false } = {}) { U.uOn.value = on ? 1 : 0; dieM.emissiveIntensity = on ? 6 : 0; },
  };
}
