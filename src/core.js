// Shared helpers: maths, materials, shell fur, limbs and expressive faces.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE };

// ---------- maths ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hump = (a, b, c, d, x) => ss(a, b, x) * (1 - ss(c, d, x));
export const back = (a, b, x) => { const t = clamp((x - a) / (b - a)); const c = 1.9; return t === 0 ? 0 : 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
// Decaying wobble that starts at t0
export const boing = (t, t0, f = 3, d = 4) => (t < t0 ? 0 : Math.sin((t - t0) * f * Math.PI * 2) * Math.exp(-(t - t0) * d));
export const rnd = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 7.3) * 43758.5453; return x - Math.floor(x); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const mixV = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));

// ---------- materials ----------
const cache = {};
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!cache[k]) cache[k] = soften(new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...o }), o.transparent ? 0 : 0.16);
  return cache[k];
}
// Warm fresnel glow: a cheap stand-in for subsurface scattering.
export function soften(m, amt = 0.2, tint = '#ffb090') {
  const c = new THREE.Color(tint);
  m.onBeforeCompile = (s) => {
    s.uniforms.uRimA = { value: amt }; s.uniforms.uRimC = { value: c };
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uRimA; uniform vec3 uRimC;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.4);
        totalEmissiveRadiance += uRimA * rimF * mix(diffuseColor.rgb, uRimC, 0.45);`);
  };
  m.customProgramCacheKey = () => 'soft';
  return m;
}
export function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
}
export function mesh(geo, material, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, typeof material === 'string' ? mat(material) : material);
  m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...(Array.isArray(scale) ? scale : [scale, scale, scale]));
  m.castShadow = m.receiveShadow = true; return m;
}
export const sph = (r, m, pos, scale) => mesh(new THREE.SphereGeometry(r, 36, 26), m, pos, undefined, scale);
export const cap = (r, l, m, pos, rot) => mesh(new THREE.CapsuleGeometry(r, l, 8, 16), m, pos, rot);
export const cyl = (r1, r2, h, m, pos, rot) => mesh(new THREE.CylinderGeometry(r1, r2, h, 36), m, pos, rot);
export const box = (w, h, d, m, pos, rot, r = 0.06) => mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2)), m, pos, rot);
export const tor = (r, t, m, pos, rot, scale) => mesh(new THREE.TorusGeometry(r, t, 14, 44), m, pos, rot, scale);
export const grp = (...k) => { const g = new THREE.Group(); k.forEach((x) => g.add(x)); return g; };
export const tube = (pts, r, m) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 24, r, 10), m);
export function starShape(R, r, n = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  s.closePath(); return s;
}
export const star = (R, m, pos, rot, depth = 0.05) => mesh(new THREE.ExtrudeGeometry(starShape(R, R * 0.52), { depth, bevelEnabled: true, bevelSize: R * 0.14, bevelThickness: R * 0.14, bevelSegments: 4 }), m, pos, rot);

// ---------- shell fur ----------
function strandTexture(n, rad, seed) {
  const S = 256, d = new Uint8Array(S * S * 4);
  for (let i = 0; i < n; i++) {
    const cx = rnd(i, seed) * S, cy = rnd(i, seed + 1) * S, h = 0.5 + 0.5 * rnd(i, seed + 2), R = rad * (0.8 + 0.5 * rnd(i, seed + 3));
    for (let y = Math.floor(-R); y <= R; y++) for (let x = Math.floor(-R); x <= R; x++) {
      const q = Math.hypot(x, y) / R; if (q > 1) continue;
      const k = ((((cy + y) | 0) + S) % S * S + (((cx + x) | 0) + S) % S) * 4, v = 255 * h * (1 - q * 0.9);
      if (v > d[k]) { d[k] = v; d[k + 1] = 255 * rnd(i, seed + 4); }
    }
  }
  for (let i = 3; i < d.length; i += 4) d[i] = 255;
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
let furTex, curlTex;
export const fq = { shells: 10, amb: { value: new THREE.Color(1, 1, 1) } };
// patches: [[x,y,z,r,color], ...] tints regions in rest space.
export function furMat(color, { len = 0.07, density = 1.5, curly = false, patches = [], droop = 0.35, root = 0.62 } = {}) {
  furTex ||= strandTexture(1500, 7, 1); curlTex ||= strandTexture(420, 14, 9);
  const P = patches.slice(0, 5), pv = [], pc = [];
  for (let i = 0; i < 5; i++) { const p = P[i]; pv.push(p ? new THREE.Vector4(p[0], p[1], p[2], p[3]) : new THREE.Vector4(0, 0, 0, -9)); pc.push(new THREE.Color(p ? p[4] : '#fff')); }
  const make = (shell) => {
    const m = new THREE.MeshLambertMaterial({ color });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uFur: { value: curly ? curlTex : furTex }, uLen: { value: len }, uDen: { value: density }, uDroop: { value: droop }, uRoot: { value: root }, uAmb: fq.amb, uPv: { value: pv }, uPc: { value: pc } });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec3 aFur; attribute vec3 aFurN; ${shell ? 'attribute float aShell;' : ''}
          uniform float uLen, uDroop; varying vec3 vF; varying vec3 vFN; varying float vS;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vF = aFur; vFN = aFurN; vS = ${shell ? 'aShell' : '0.0'};
          transformed += normalize(normal) * vS * uLen; transformed.y -= vS * vS * uLen * uDroop;`);
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D uFur; uniform vec3 uAmb; uniform float uDen, uRoot; uniform vec4 uPv[5]; uniform vec3 uPc[5];
          varying vec3 vF; varying vec3 vFN; varying float vS;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 an = abs(vFN); vec2 fuv = (an.x > an.y && an.x > an.z) ? vF.zy : (an.y > an.z ? vF.xz : vF.xy);
          vec4 ft = texture2D(uFur, fuv * uDen);
          ${shell ? 'if (ft.r < vS * 0.92 + 0.04) discard;' : ''}
          for (int i = 0; i < 5; i++) { float pd = distance(vF, uPv[i].xyz) + (ft.g - 0.5) * 0.05; diffuseColor.rgb = mix(diffuseColor.rgb, uPc[i], 1.0 - smoothstep(uPv[i].w - 0.02, uPv[i].w + 0.02, pd)); }
          diffuseColor.rgb *= mix(uRoot, 1.08, ${shell ? 'vS' : '0.0'}) * (0.9 + 0.2 * ft.g);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.0);
          totalEmissiveRadiance += (0.25 * rimF * vS + 0.34 + 0.16 * normalize(normal).y) * diffuseColor.rgb * uAmb;`);
    };
    m.customProgramCacheKey = () => 'fur' + shell + curly;
    return m;
  };
  return { fur: true, base: make(false), shell: make(true) };
}
// Returns a mesh; if `m` is a fur material, adds shells that share its geometry.
export function skinMesh(geo, m) {
  if (!m.fur) return mesh(geo, m);
  if (!geo.attributes.aFur) { geo.setAttribute('aFur', geo.attributes.position.clone()); geo.setAttribute('aFurN', geo.attributes.normal.clone()); }
  const b = mesh(geo, m.base), n = fq.shells, sg = new THREE.InstancedBufferGeometry();
  sg.index = geo.index; for (const k in geo.attributes) sg.setAttribute(k, geo.attributes[k]);
  sg.instanceCount = n; sg.setAttribute('aShell', new THREE.InstancedBufferAttribute(new Float32Array(n).map((_, i) => (i + 1) / n), 1));
  const s = new THREE.Mesh(sg, m.shell); s.frustumCulled = false; s.receiveShadow = true; b.add(s); return b;
}
export function ell(rx, ry, rz, m, pos = [0, 0, 0], deform, seg = [44, 32], theta = [0, Math.PI]) {
  const g = new THREE.SphereGeometry(1, seg[0], seg[1], 0, Math.PI * 2, theta[0], theta[1]); g.scale(rx, ry, rz);
  if (deform) { const p = g.attributes.position, v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); deform(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); }
  const o = skinMesh(g, typeof m === 'string' ? mat(m) : m); o.position.set(...pos); return o;
}

// ---------- bendy limb (quadratic bezier, tapered) ----------
export class Limb {
  constructor(m, r0, r1, L = 0.6) {
    this.r0 = r0; this.r1 = r1; const S = (this.S = 12), R = (this.R = 16), n = (S + 1) * (R + 1);
    const g = (this.g = new THREE.BufferGeometry()); const idx = [];
    for (const k of ['position', 'normal', 'aFur', 'aFurN']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const uv = new Float32Array(n * 2), f = g.attributes.aFur, fn = g.attributes.aFurN;
    for (let i = 0; i <= S; i++) for (let j = 0; j <= R; j++) {
      const k = i * (R + 1) + j, a = (j / R) * Math.PI * 2, r = lerp(r0, r1, i / S);
      uv[k * 2] = j / R; uv[k * 2 + 1] = i / S; f.setXYZ(k, Math.cos(a) * r, (i / S) * L, Math.sin(a) * r); fn.setXYZ(k, Math.cos(a), 0, Math.sin(a));
      if (i < S && j < R) idx.push(k, k + R + 1, k + 1, k + 1, k + R + 1, k + R + 2);
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    this.mesh = skinMesh(g, m); this.mesh.frustumCulled = false; this.dir = V(0, 1, 0);
  }
  set(a, b, c) {
    const A = V(...a), B = V(...b), C = V(...c), { S, R } = this, p = this.g.attributes.position, nn = this.g.attributes.normal;
    const T = V(0, 0, 0), N = V(0, 0, 0), U = V(0, 0, 0), P = V(0, 0, 0), ref = V(0, 0, 1);
    for (let i = 0; i <= S; i++) {
      const t = i / S, u = 1 - t;
      P.set(0, 0, 0).addScaledVector(A, u * u).addScaledVector(B, 2 * u * t).addScaledVector(C, t * t);
      T.set(0, 0, 0).addScaledVector(A, -2 * u).addScaledVector(B, 2 * u - 2 * t).addScaledVector(C, 2 * t).normalize();
      N.crossVectors(Math.abs(T.z) > 0.9 ? V(0, 1, 0) : ref, T).normalize(); U.crossVectors(T, N);
      const r = lerp(this.r0, this.r1, t);
      for (let j = 0; j <= R; j++) {
        const q = (j / R) * Math.PI * 2, k = i * (R + 1) + j, c1 = Math.cos(q), s1 = -Math.sin(q);
        const x = N.x * c1 + U.x * s1, y = N.y * c1 + U.y * s1, z = N.z * c1 + U.z * s1;
        nn.setXYZ(k, x, y, z); p.setXYZ(k, P.x + x * r, P.y + y * r, P.z + z * r);
      }
    }
    p.needsUpdate = nn.needsUpdate = true; this.dir.copy(T);
  }
}

// ---------- faces ----------
const DARK = mat('#5a0f1c', { roughness: 0.5 }), TONGUE = mat('#f2707e', { roughness: 0.35 }), TOOTH = mat('#ffffff', { roughness: 0.25 });
for (const [m, k] of [[DARK, 1], [TONGUE, 2], [TOOTH, 3]]) { m.side = THREE.DoubleSide; m.polygonOffset = true; m.polygonOffsetFactor = -k; m.polygonOffsetUnits = -k; }
class Strip { // sheet of quads laid over a surface
  constructor(m, nu = 28, nv = 6) {
    this.nu = nu; this.nv = nv; const g = (this.g = new THREE.BufferGeometry()), n = (nu + 1) * (nv + 1), idx = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = i * (nv + 1) + j; idx.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1); }
    g.setIndex(idx); this.mesh = mesh(g, m); this.mesh.castShadow = false; this.mesh.frustumCulled = false;
  }
  set(f) {
    const p = this.g.attributes.position; let k = 0;
    for (let i = 0; i <= this.nu; i++) for (let j = 0; j <= this.nv; j++) { const v = f((i / this.nu) * 2 - 1, j / this.nv); p.setXYZ(k++, v.x, v.y, v.z); }
    p.needsUpdate = true; this.g.computeVertexNormals();
  }
}
export class Mouth {
  constructor(surf, lip, { y = 0, teeth = true, scale = 1 } = {}) {
    Object.assign(this, { surf, y, k: scale });
    const lm = mat(lip, { roughness: 0.5 }); lm.side = THREE.DoubleSide;
    this.rim = new Strip(lm); this.hole = new Strip(DARK); this.tongue = new Strip(TONGUE); this.teeth = teeth && new Strip(TOOTH, 12, 3);
    this.group = grp(this.rim.mesh, this.hole.mesh, this.tongue.mesh); if (teeth) this.group.add(this.teeth.mesh);
  }
  set({ w = 0.15, open = 0, smile = 0.06, round = 0, dy = 0 }) {
    const { surf, k } = this; w *= k; open = Math.max(open, 0.004) * k; smile *= k; const y0 = this.y + dy;
    const e = (u) => Math.sqrt(Math.max(0, 1 - u * u)), up = (u) => y0 + smile * u * u + open * 0.45 * round * e(u), lo = (u) => up(u) - open * e(u) * (1 + 0.45 * round);
    const b = 0.016 * k;
    this.rim.set((u, v) => surf(u * (w + b), lerp(up(u) + b, lo(u) - b, v), 0.012));
    this.hole.set((u, v) => surf(u * w, lerp(up(u), lo(u), v), 0.022));
    const show = open > 0.05 * k; this.tongue.mesh.visible = show; if (this.teeth) this.teeth.mesh.visible = show && round < 0.5;
    if (show) {
      this.tongue.set((u, v) => { const q = u * 0.72, l = lo(q) + 0.008; return surf(q * w, lerp(l, l + open * 0.42 * e(u), v), 0.032); });
      if (this.teeth) this.teeth.set((u, v) => { const q = u * 0.42; return surf(q * w, lerp(up(q), up(q) - Math.min(0.05 * k, open * 0.3) * (1 - 0.25 * u ** 4), v), 0.034); });
    }
  }
}
export class Eye {
  constructor(r, { iris = '#5a3218', lid = '#888', lashes = false, side = 1, shape = [1, 1.16, 0.5] } = {}) {
    const g = (this.group = new THREE.Group()), s = (this.ball = new THREE.Group()); g.add(s); s.scale.set(...shape);
    const glossy = (c) => mat(c, { roughness: 0.12 });
    s.add(sph(r, glossy('#ffffff'), [0, 0, 0]));
    const disc = (rr, ang, m) => mesh(new THREE.SphereGeometry(rr, 32, 12, 0, Math.PI * 2, 0, ang), m, [0, 0, 0], [Math.PI / 2, 0, 0]);
    const ir = (this.iris = grp(disc(r * 1.012, 0.98, glossy(iris)), disc(r * 1.02, 0.68, glossy('#0c0708')))); s.add(ir);
    const hi = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const h1 = mesh(new THREE.SphereGeometry(r * 0.25, 16, 12), hi, [-0.3 * r, 0.42 * r, 0.84 * r], [0, 0, 0], [1, 1, 0.45]), h2 = mesh(new THREE.SphereGeometry(r * 0.12, 12, 8), hi, [0.32 * r, -0.3 * r, 0.9 * r], [0, 0, 0], [1, 1, 0.4]);
    h1.castShadow = h2.castShadow = false; this.hi = grp(h1, h2); s.add(this.hi);
    this.lid = mesh(new THREE.SphereGeometry(r * 1.09, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(lid)); s.add(this.lid); const rim = mesh(new THREE.TorusGeometry(r * 1.09, r * 0.055, 8, 30, Math.PI), mat('#22120f'), [0, 0, 0], [Math.PI / 2, 0, 0]); rim.castShadow = false; this.lid.add(rim);
    const arc = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.06 + 0.88 * (i / 12)); arc.push([Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.85 - r * 0.35, r * 0.36 + Math.sin(a) * r * 0.16]); }
    this.arc = tube(arc, r * 0.13, mat('#22120f', { roughness: 0.4 })); g.add(this.arc);
    if (lashes) { this.lash = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = 0.35 + i * 0.36; const c = cap(r * 0.05, r * 0.3, mat('#22120f'), [side * Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.3, r * 0.2], [0.3, 0, -side * (Math.PI / 2 - a)]); this.lash.add(c); } g.add(this.lash); }
  }
  set(gx, gy, blink, happy, wide = 0) {
    const h = happy > 0.5; this.ball.visible = !h; this.arc.visible = h;
    this.iris.rotation.set(-gy * 0.62, gx * 0.7, 0); this.hi.rotation.set(-gy * 0.3, gx * 0.35, 0);
    this.iris.scale.setScalar(1); this.lid.rotation.x = lerp(-0.98 - wide * 0.5, 1.0, blink); this.hi.visible = blink < 0.5;
    this.group.scale.setScalar(1 + wide * 0.14);
  }
}
// Soft round blush decal
let blushTex;
export function blush(surf, x, y, r, color, a = 0.55) {
  blushTex ||= canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const g = new THREE.PlaneGeometry(2, 2, 12, 12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = surf(x + p.getX(i) * r, y + p.getY(i) * r * 0.85, 0.012); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = mesh(g, new THREE.MeshStandardMaterial({ color, map: blushTex, transparent: true, opacity: a, depthWrite: false, roughness: 0.8 })); m.castShadow = false; return m;
}
export const surfOf = (rx, ry, rz, deform, c = [0, 0, 0]) => (x, y, e = 0) => {
  const q = (x / rx) ** 2 + (y / ry) ** 2, k = q > 0.97 ? Math.sqrt(0.97 / q) : 1; x *= k; y *= k;
  const v = V(x, y, rz * Math.sqrt(1 - Math.min(q, 0.97))); if (deform) deform(v); const l = v.length(); v.multiplyScalar((l + e) / l); return v.add(V(...c));
};
