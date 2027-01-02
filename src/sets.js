// Sets and props.
import { THREE, V, mat, mesh, sph, cap, cyl, box, tor, grp, tube, star, ell, furMat, canvasTex, soften, rnd, skinMesh, fq, lerp, clamp } from './core.js';

export const PAL = ['#ff5d8f', '#ffc933', '#25b79b', '#5b8def', '#ff8a3d', '#a06bff'];
const plane = (w, h, m, pos, rot) => { const o = mesh(new THREE.PlaneGeometry(w, h), m, pos, rot); o.castShadow = false; return o; };
const sky = (a, b, c) => canvasTex(16, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, a); g.addColorStop(0.6, b); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, 16, 256); });
export function backdrop(a, b, c, z = -16) { const m = mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: sky(a, b, c), toneMapped: false }), [0, 9, z]); m.castShadow = m.receiveShadow = false; return m; }
export function cloud(x, y, z, k = 1, c = '#ffffff') { const g = grp(); const m = mat(c, { roughness: 1, emissive: c, emissiveIntensity: 0.25 }); for (const [a, b, r] of [[-0.9, 0, 0.5], [-0.3, 0.25, 0.7], [0.45, 0.15, 0.6], [1, -0.05, 0.42]]) g.add(sph(r, m, [a, b, 0], [1, 0.85, 0.7])); g.position.set(x, y, z); g.scale.setScalar(k); g.traverse((o) => (o.castShadow = false)); return g; }
const woodTex = (a, b, rep) => canvasTex(512, 512, (c) => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * 128, 0, 128, 512); c.strokeStyle = 'rgba(90,40,10,.35)'; c.lineWidth = 3; c.strokeRect(i * 128, -5 + ((i * 190) % 512), 128, 600); c.strokeStyle = 'rgba(90,40,10,.1)'; c.lineWidth = 2; for (let k = 0; k < 7; k++) { c.beginPath(); const x = i * 128 + 10 + rnd(k, i) * 108; c.moveTo(x, 0); c.bezierCurveTo(x + 8, 170, x - 8, 340, x, 512); c.stroke(); } } }, rep);
const paper = (bg, draw, rep) => canvasTex(256, 256, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 256, 256); draw(c); }, rep);
const starPath = (c, x, y, R) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 - 1.571, r = i % 2 ? R * 0.5 : R; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); };

export function windowBox(x, y, z, w = 2, h = 2, skyc = ['#6fc3ff', '#bfe6ff', '#eafff0']) {
  const g = grp(); const t = canvasTex(256, 256, (c) => { const q = c.createLinearGradient(0, 0, 0, 256); skyc.forEach((s, i) => q.addColorStop(i / 2, s)); c.fillStyle = q; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(255,255,255,.9)'; for (const [a, b, r] of [[60, 80, 18], [84, 72, 24], [110, 82, 17], [180, 50, 12], [196, 46, 16], [212, 52, 11]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } c.fillStyle = '#7ccf6a'; c.beginPath(); c.ellipse(60, 265, 130, 70, 0, 0, 7); c.fill(); c.fillStyle = '#5fb85a'; c.beginPath(); c.ellipse(220, 270, 120, 80, 0, 0, 7); c.fill(); });
  const p = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }), [0, 0, 0.02]); p.castShadow = p.receiveShadow = false; g.add(p); const W = mat('#fffdf5', { roughness: 0.45 });
  g.add(box(w + 0.3, 0.16, 0.16, W, [0, h / 2, 0.06]), box(w + 0.44, 0.14, 0.36, W, [0, -h / 2, 0.14]), box(0.16, h, 0.16, W, [-w / 2, 0, 0.06]), box(0.16, h, 0.16, W, [w / 2, 0, 0.06]), box(0.08, h, 0.08, W, [0, 0, 0.06]), box(w, 0.08, 0.08, W, [0, 0, 0.06]));
  g.position.set(x, y, z); return g;
}
export function curtains(x, y, z, w, h, c) { const g = grp(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(cap(0.11, h, mat(c, { roughness: 0.9 }), [s * (w / 2 + 0.05 + i * 0.15), 0, 0.12 + (i % 2) * 0.05])); g.add(cyl(0.04, 0.04, w + 1.5, '#e9b44c', [0, h / 2 + 0.12, 0.16], [0, 0, Math.PI / 2])); g.position.set(x, y, z); return g; }
export function plant(x, y, z, k = 1, c = '#ff8a3d') { const g = grp(cyl(0.2, 0.15, 0.3, c, [0, 0.15, 0]), tor(0.2, 0.035, c, [0, 0.3, 0], [Math.PI / 2, 0, 0])); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, r = i % 2 ? 0.2 : 0.12; g.add(mesh(new THREE.SphereGeometry(0.13, 14, 10), i % 2 ? '#43a860' : '#66c76e', [Math.cos(a) * r, 0.52 + (i % 3) * 0.1, Math.sin(a) * r], [0.5 * Math.sin(a), 0, -0.6 * Math.cos(a)], [0.5, 1.5, 0.3])); } g.position.set(x, y, z); g.scale.setScalar(k); return g; }
export function bunting(x0, x1, y, z, n = 11) { const g = grp(); const pts = []; for (let i = 0; i <= n; i++) { const u = i / n, px = lerp(x0, x1, u), py = y - 0.5 * 4 * u * (1 - u); pts.push([px, py, z]); if (i < n) { const um = (i + 0.5) / n, s = new THREE.Shape(); s.moveTo(-0.2, 0); s.lineTo(0.2, 0); s.lineTo(0, -0.38); g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }), PAL[i % 6], [lerp(x0, x1, um), y - 2 * um * (1 - um), z])); } } g.add(tube(pts, 0.015, mat('#ffffff'))); return g; }
export const block = (x, y, z, c, s = 0.38, r = 0) => { const g = grp(box(s, s, s, mat(c, { roughness: 0.45 }), [0, s / 2, 0], [0, 0, 0], 0.05), star(s * 0.24, mat('#fff8e6'), [0, s / 2, s / 2], [0, 0, 0], 0.005)); g.position.set(x, y, z); g.rotation.y = r; return g; };
export function rings(x, y, z, k = 1) { const g = grp(cyl(0.05, 0.05, 0.75, '#ffe9c2', [0, 0.38, 0])); ['#ff5d5d', '#ff9f1c', '#ffd23f', '#43c67a', '#5b8def'].forEach((c, i) => g.add(tor(0.24 - i * 0.033, 0.075, mat(c, { roughness: 0.35 }), [0, 0.08 + i * 0.135, 0], [Math.PI / 2, 0, 0]))); g.add(sph(0.08, '#ff5d8f', [0, 0.77, 0])); g.position.set(x, y, z); g.scale.setScalar(k); return g; }
function rocket(x, y, z) { const g = grp(ell(0.17, 0.4, 0.17, mat('#fff8ee', { roughness: 0.3 }), [0, 0.45, 0]), ell(0.11, 0.16, 0.11, mat('#ff5d5d'), [0, 0.76, 0]), sph(0.075, mat('#5ec8f2', { roughness: 0.1 }), [0, 0.5, 0.15], [1, 1, 0.5])); for (const a of [0, 2.1, 4.2]) g.add(mesh(new THREE.SphereGeometry(0.13, 12, 10), '#ff8a3d', [Math.sin(a) * 0.17, 0.16, Math.cos(a) * 0.17], [0, a, 0], [0.3, 1, 0.8])); g.position.set(x, y, z); return g; }

export function playroom() {
  const g = grp();
  const wall = new THREE.MeshStandardMaterial({ roughness: 0.95, map: paper('#8fa8f0', (c) => { c.fillStyle = '#a5bbf7'; starPath(c, 64, 64, 24); starPath(c, 192, 192, 24); c.beginPath(); c.arc(192, 64, 8, 0, 7); c.arc(64, 192, 8, 0, 7); c.fill(); }, [9, 4]) });
  g.add(plane(18, 8, wall, [0, 4, -3.2]), box(18, 1.0, 0.1, '#fff4e0', [0, 0.5, -3.15]), box(18, 0.1, 0.2, '#ffffff', [0, 1.03, -3.1]));
  for (let i = -8; i <= 8; i++) g.add(box(0.03, 0.9, 0.02, '#ecdcc0', [i * 0.9, 0.5, -3.09], [0, 0, 0], 0.01));
  g.add(plane(18, 12, new THREE.MeshStandardMaterial({ roughness: 0.55, map: woodTex('#e0a468', '#d69656', [5, 3]) }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  ['#ffcf56', '#fff3dc', '#ff8fb0', '#fff3dc', '#4fc9b0'].forEach((c, i) => { const r = cyl(3.2 - i * 0.52, 3.2 - i * 0.52, 0.03, mat(c, { roughness: 1 }), [0, 0.012 + i * 0.006, 0.3]); r.castShadow = false; g.add(r); });
  g.add(windowBox(-2.9, 2.6, -3.15, 1.9, 1.9), curtains(-2.9, 2.6, -3.1, 2.1, 2.2, '#ffb4c8'), bunting(-1.4, 5.4, 3.95, -2.9));
  for (const y of [1.55, 2.6]) g.add(box(2.9, 0.1, 0.55, '#fff6e8', [2.7, y, -2.85]));
  g.add(rings(1.7, 1.6, -2.8, 0.85), block(2.5, 1.6, -2.8, '#25b79b', 0.34, 0.3), block(2.9, 1.6, -2.8, '#ff8a3d', 0.34, -0.2), block(2.68, 1.94, -2.8, '#a06bff', 0.34, 0.1), rocket(3.6, 1.6, -2.75), plant(1.65, 2.65, -2.8, 0.85, '#ff5d8f'), sph(0.3, mat('#ffc933', { roughness: 0.3 }), [2.5, 2.95, -2.8]));
  ['#5b8def', '#ff5d8f', '#ffc933', '#25b79b', '#ff8a3d'].forEach((c, i) => g.add(box(0.13, 0.55 + 0.1 * (i % 2), 0.38, c, [3.1 + i * 0.16, 2.95 + 0.05 * (i % 2), -2.8], [0, 0, i === 4 ? 0.14 : 0], 0.02)));
  g.add(block(-3.1, 0, 0.1, '#ff5d5d', 0.45, 0.4), block(-3.4, 0, -0.7, '#ffc933', 0.45, -0.2), block(-3.15, 0.45, -0.3, '#5b8def', 0.42, 0.1), rings(3.2, 0, -0.7, 1.1), block(3.1, 0, 0.9, '#a06bff', 0.42, 0.5), sph(0.34, mat('#ff8a3d', { roughness: 0.25 }), [-2.6, 0.34, -1.6]));
  return g;
}
export function flower(x, z, c, k = 1, y = 0) { const g = grp(cyl(0.02, 0.025, 0.5, '#3f9e4d', [0, 0.25, 0]), sph(0.07, '#ffd23f', [0, 0.52, 0.04], [1, 1, 0.6])); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; g.add(mesh(new THREE.SphereGeometry(0.085, 12, 8), c, [Math.cos(a) * 0.115, 0.52 + Math.sin(a) * 0.115, 0.02], [0, 0, a], [1.1, 0.75, 0.4])); } g.position.set(x, y, z); g.scale.setScalar(k); g.rotation.x = -0.15; return g; }
export const blossom = (c, k = 1) => { const g = grp(sph(0.055, '#ffd23f', [0, 0, 0.03], [1, 1, 0.7])); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; g.add(mesh(new THREE.SphereGeometry(0.075, 12, 8), c, [Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0], [0, 0, a], [1.1, 0.8, 0.45])); } g.scale.setScalar(k); return g; };
function tree(x, z, k, c) { const g = grp(cyl(0.16, 0.24, 1.6, '#9a643c', [0, 0.8, 0])); for (const [a, b, d, r] of [[0, 2.2, 0, 0.85], [-0.6, 1.8, 0.1, 0.6], [0.62, 1.85, 0.1, 0.62], [0.1, 1.7, 0.45, 0.55]]) g.add(sph(r, mat(c, { roughness: 1 }), [a, b, d])); g.position.set(x, 0, z); g.scale.setScalar(k); return g; }
export function garden(dusk = false) {
  const g = grp(); g.add(dusk ? backdrop('#35307e', '#a45bb0', '#ffb07a') : backdrop('#4fb4f5', '#a9e0ff', '#f3ffe6'));
  const s0 = fq.shells; fq.shells = 6; const gg = new THREE.PlaneGeometry(16, 9, 1, 1); gg.rotateX(-Math.PI / 2);
  const lawn = skinMesh(gg, furMat(dusk ? '#5aa070' : '#74c94f', { len: 0.12, density: 0.55, droop: 0, root: 0.7 })); lawn.position.set(0, -0.08, -1.2); lawn.castShadow = false; g.add(lawn); fq.shells = s0;
  const H = dusk ? ['#4a8a6a', '#417a66'] : ['#8edb63', '#6fc65a'];
  g.add(ell(7, 2.2, 3, mat(H[0], { roughness: 1 }), [-5, -0.4, -8]), ell(8, 2.6, 3, mat(H[1], { roughness: 1 }), [5.5, -0.8, -9]));
  const T = dusk ? ['#4d8f6c', '#3f8068'] : ['#5fbf5a', '#4fae55']; g.add(tree(-4.2, -4.2, 1.25, T[0]), tree(4.4, -4.6, 1.4, T[1]), tree(2.1, -6.4, 1, T[0]));
  for (let i = 0; i < 17; i++) g.add(box(0.26, 0.95, 0.07, dusk ? '#d9c6e8' : '#fffaf0', [-5.6 + i * 0.7, 0.45, -3.6], [0, 0, 0], 0.03)); g.add(box(12, 0.1, 0.05, dusk ? '#d9c6e8' : '#fffaf0', [0, 0.65, -3.66]), box(12, 0.1, 0.05, dusk ? '#d9c6e8' : '#fffaf0', [0, 0.28, -3.66]));
  const C = ['#ff7eb0', '#ffffff', '#ff9f5a', '#b58bff', '#ff5d5d']; for (let i = 0; i < 22; i++) g.add(flower(-4.8 + i * 0.46 + rnd(i) * 0.3, -3.1 + rnd(i, 2) * 0.9, C[i % 5], 0.8 + rnd(i, 3) * 0.6)); for (const [x, z, c] of [[-3, 0.7, 0], [-3.35, 0.2, 3], [3, 0.8, 2], [3.3, 0.1, 1], [-2.75, -0.7, 1], [2.8, -0.9, 4]]) g.add(flower(x, z, C[c], 1.1));
  if (!dusk) g.add(cloud(-3.4, 4.6, -11, 1.2), cloud(3.8, 5.3, -12, 1.5), cloud(0.5, 6.2, -13, 1));
  else {
    const pts = []; for (let k = 0; k < 2; k++) { const q = []; for (let i = 0; i <= 14; i++) { const u = i / 14, x = -5 + 10 * u, y = 3.9 + k * 0.5 - 2.6 * u * (1 - u), z = -1.6 - k * 1.2; q.push([x, y, z]); const c = PAL[(i + k) % 6]; const b = sph(0.1, new THREE.MeshBasicMaterial({ color: c }), [x, y - 0.12, z], [1, 1.25, 1]); b.castShadow = false; g.add(b); } pts.push(q); g.add(tube(q, 0.014, mat('#2c2450'))); }
    const sm = new THREE.MeshBasicMaterial({ color: '#fff3c4' }); for (let i = 0; i < 40; i++) { const s = sph(0.03 + 0.03 * rnd(i, 4), sm, [-12 + 24 * rnd(i, 1), 4.5 + 6 * rnd(i, 2), -15]); s.castShadow = false; g.add(s); }
  }
  return g;
}
export function picnic() { const t = canvasTex(256, 256, (c) => { c.fillStyle = '#fff8ec'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(91,141,239,.75)'; for (let i = 0; i < 4; i++) { c.fillRect(i * 64, 0, 32, 256); c.fillRect(0, i * 64, 256, 32); } }, [3, 2]); const m = mesh(new THREE.BoxGeometry(5, 0.04, 2.5), new THREE.MeshStandardMaterial({ map: t, roughness: 1 }), [0, 0.06, 0.25]); return m; }
export function carrot() { const g = grp(ell(0.24, 0.62, 0.24, mat('#ff8426', { roughness: 0.5 }), [0, 0, 0], (v) => { const k = clamp((v.y + 0.62) / 1.0, 0.12, 1); v.x *= 0.35 + 0.65 * k; v.z *= 0.35 + 0.65 * k; })); for (let i = 0; i < 2; i++) g.add(tor(0.205 - i * 0.018, 0.012, mat('#e06a12'), [0, 0.26 - i * 0.2, 0], [Math.PI / 2, 0, 0])); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28; g.add(mesh(new THREE.SphereGeometry(0.1, 12, 8), i % 2 ? '#3fae54' : '#5cc86a', [Math.cos(a) * 0.1, 0.78, Math.sin(a) * 0.1], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], [0.55, 2.3, 0.4])); } return g; }
export function butterfly() { const g = grp(cap(0.022, 0.13, mat('#3a2450'), [0, 0, 0], [Math.PI / 2 - 0.5, 0, 0])); const w = [-1, 1].map((s) => { const q = grp(mesh(new THREE.SphereGeometry(0.13, 18, 12), '#ff8f1f', [s * 0.13, 0.06, 0], [0, 0, s * 0.5], [1, 0.8, 0.12]), mesh(new THREE.SphereGeometry(0.09, 18, 12), '#ff5d8f', [s * 0.1, -0.08, 0], [0, 0, -s * 0.5], [1, 0.85, 0.14]), sph(0.04, '#fff3c4', [s * 0.16, 0.08, 0.012], [1, 1, 0.3])); g.add(q); return q; }); g.userData.flap = (a) => { w[0].rotation.y = a; w[1].rotation.y = -a; }; return g; }
export function kitchen() {
  const g = grp(); const tile = new THREE.MeshStandardMaterial({ roughness: 0.3, map: paper('#ffffff', (c) => { c.fillStyle = '#bdeadd'; c.fillRect(4, 4, 120, 120); c.fillRect(132, 132, 120, 120); c.fillStyle = '#eefaf3'; c.fillRect(132, 4, 120, 120); c.fillRect(4, 132, 120, 120); }, [11, 5]) });
  g.add(plane(18, 8, tile, [0, 4, -2.6]), plane(18, 10, '#e7b27c', [0, 0, 0], [-Math.PI / 2, 0, 0]));
  g.add(windowBox(0, 3.15, -2.55, 2.5, 1.9), plant(-0.8, 2.3, -2.3, 0.7), plant(0.85, 2.3, -2.3, 0.7, '#ffc933'));
  g.add(box(12, 1.15, 1.5, '#ff9f7a', [0, 0.57, 1.0], undefined, 0.08), box(12.3, 0.13, 1.75, mat('#fff8ec', { roughness: 0.3 }), [0, 1.2, 1.0]));
  for (const s of [-1, 1]) { for (const y of [2.55, 3.65]) g.add(box(2.1, 0.1, 0.5, '#d48c4f', [s * 3.0, y, -2.3])); }
  const jar = (x, y, c) => g.add(cyl(0.2, 0.2, 0.42, mat(c, { roughness: 0.2 }), [x, y + 0.26, -2.25]), cyl(0.21, 0.21, 0.09, '#c97b3d', [x, y + 0.5, -2.25]));
  jar(-3.6, 2.55, '#ffd76b'); jar(-3.0, 2.55, '#ff9fb4'); jar(-2.4, 2.55, '#9ad9ff'); jar(2.4, 3.65, '#c6a5ff'); jar(3.0, 3.65, '#ffd76b'); g.add(plant(3.6, 2.6, -2.25, 0.8, '#5b8def'));
  for (const [x, y] of [[2.35, 2.6], [2.85, 2.6], [-3.5, 3.7], [-2.9, 3.7]]) g.add(cyl(0.2, 0.15, 0.26, mat(PAL[Math.abs(Math.round(x * 3)) % 6], { roughness: 0.25 }), [x, y + 0.13, -2.25]), tor(0.08, 0.025, mat('#fff'), [x + 0.22, y + 0.14, -2.25]));
  for (const [x, z, c] of [[-2.75, 0.75, '#ff8fb0'], [2.75, 0.8, '#a06bff'], [3.25, 0.6, '#ffc933']]) { g.add(cyl(0.2, 0.14, 0.22, c, [x, 1.37, z])); const q = mat('#fff3e0', { roughness: 0.5 }); g.add(sph(0.2, q, [x, 1.53, z], [1, 0.6, 1]), sph(0.14, q, [x, 1.66, z], [1, 0.7, 1]), sph(0.065, mat('#e2203c', { roughness: 0.2 }), [x, 1.79, z])); }
  return g;
}
export function cream(k = 1) { const m = mat('#fffaf0', { roughness: 0.45 }); const g = grp(); for (const [x, y, z, r] of [[0, 0, 0, 0.2], [0.13, -0.04, 0.06, 0.14], [-0.13, -0.03, 0.05, 0.15], [0.02, 0.14, 0, 0.13], [0, 0.25, 0, 0.07], [0, -0.06, 0.12, 0.14]]) g.add(sph(r, m, [x, y, z])); g.scale.setScalar(k); return g; }
export function bathroom() {
  const g = grp(); const tile = new THREE.MeshStandardMaterial({ roughness: 0.25, map: paper('#ffffff', (c) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = ['#c9b8f5', '#d8caf9', '#cfc0f7'][(x + y * 2) % 3]; c.beginPath(); c.roundRect(x * 64 + 3, y * 64 + 3, 58, 58, 8); c.fill(); } }, [9, 4]) });
  g.add(plane(18, 8, tile, [0, 4, -2.6]), box(18, 0.16, 0.12, '#ffd23f', [0, 2.15, -2.55]));
  g.add(plane(18, 10, new THREE.MeshStandardMaterial({ roughness: 0.2, map: paper('#fff', (c) => { c.fillStyle = '#8fdcd0'; c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); c.fillStyle = '#f4fffb'; c.fillRect(128, 0, 128, 128); c.fillRect(0, 128, 128, 128); }, [9, 5]) }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const port = grp(mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshBasicMaterial({ map: sky('#6fc3ff', '#c5ecff', '#f2fff4') }), [0, 0, 0.02]), tor(0.78, 0.11, mat('#ffffff', { roughness: 0.3 }))); port.position.set(2.5, 3.3, -2.5); g.add(port);
  g.add(box(1.7, 0.1, 0.45, '#ffffff', [-2.9, 2.7, -2.35])); [['#ff5d8f', 0.5], ['#25b79b', 0.62], ['#ffc933', 0.45]].forEach(([c, h], i) => g.add(cyl(0.13, 0.15, h, mat(c, { roughness: 0.25 }), [-3.4 + i * 0.45, 2.75 + h / 2, -2.3]), sph(0.09, '#ffffff', [-3.4 + i * 0.45, 2.8 + h, -2.3])));
  const mt = cyl(1.3, 1.3, 0.05, mat('#ff8fb0', { roughness: 1 }), [1.6, 0.03, 0.5]); g.add(mt, plant(3.5, 0, -1.6, 1.7, '#5b8def'), box(0.9, 0.5, 0.6, '#ffe08a', [-3.9, 0.25, -1.5]));
  const prof = [[0.01, 0.16], [0.9, 0.17], [1.15, 0.3], [1.28, 0.7], [1.34, 1.05], [1.44, 1.1], [1.46, 1.18], [1.36, 1.2], [1.26, 1.12], [1.2, 0.7], [1.0, 0.4], [0.01, 0.35]].map((p) => new THREE.Vector2(...p));
  const tub = mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60), 60), soften(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.15, side: THREE.DoubleSide }), 0.1), [-0.95, 0, 0], undefined, [1, 1, 0.72]); g.add(tub);
  for (const [x, z] of [[-1.8, 0.45], [-0.1, 0.45], [-1.8, -0.5], [-0.1, -0.5]]) g.add(sph(0.16, mat('#ffc933', { roughness: 0.2, metalness: 0.4 }), [x, 0.13, z]));
  g.add(tube([[-2.5, 0.9, -0.6], [-2.55, 1.7, -0.6], [-2.35, 1.95, -0.5], [-2.1, 1.8, -0.42]], 0.07, mat('#ffc933', { roughness: 0.2, metalness: 0.4 })));
  return g;
}
export function duck() { const y = mat('#ffd51f', { roughness: 0.22 }), o = mat('#ff7a1a', { roughness: 0.3 }), k = mat('#1a1010', { roughness: 0.1 }); const g = grp(sph(0.2, y, [0, 0.13, 0], [1.25, 0.8, 1]), sph(0.145, y, [0.1, 0.36, 0]), sph(0.08, y, [-0.24, 0.2, 0], [1.2, 0.7, 0.7]), sph(0.07, o, [0.25, 0.34, 0], [1.3, 0.5, 1]), sph(0.026, k, [0.2, 0.41, 0.085]), sph(0.026, k, [0.2, 0.41, -0.085]), sph(0.1, y, [-0.02, 0.17, 0.16], [1.2, 0.7, 0.4]), sph(0.1, y, [-0.02, 0.17, -0.16], [1.2, 0.7, 0.4])); return g; }
const bubM = new THREE.MeshStandardMaterial({ color: '#eefbff', roughness: 0.08, transparent: true, opacity: 0.5, emissive: '#cfeaff', emissiveIntensity: 0.15 }), foamM = mat('#ffffff', { roughness: 0.35 });
export const bubble = (r, p = [0, 0, 0]) => { const b = sph(r, bubM, p); b.castShadow = false; b.add(sph(0.2 * r, new THREE.MeshBasicMaterial({ color: '#fff' }), [-0.45 * r, 0.5 * r, 0.65 * r])); return b; };
export const foam = (pts) => grp(...pts.map(([x, y, z, r]) => sph(r, foamM, [x, y, z])));

// Deterministic particle burst: position is a pure function of time.
export class Burst {
  constructor(n, geo, material, colors, o) {
    this.o = { spread: [1, 1, 1], up: 3, speed: 4, g: 5, drag: 1.5, floor: 0.04, size: 1, spin: 6, dir: [0, 0, 0], ...o }; this.n = n;
    this.m = new THREE.InstancedMesh(geo, material, n); this.m.frustumCulled = false; this.m.castShadow = true; const c = new THREE.Color(); for (let i = 0; i < n; i++) this.m.setColorAt(i, c.set(colors[i % colors.length]));
  }
  set(dt, org) {
    this.m.visible = dt > 0; if (dt <= 0) return; const { o } = this, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), k = o.drag, e = (1 - Math.exp(-k * dt)) / k;
    for (let i = 0; i < this.n; i++) {
      const a = rnd(i, 1) * 6.283, z = rnd(i, 2) * 2 - 1, r = Math.sqrt(1 - z * z), s = o.speed * (0.35 + 0.65 * rnd(i, 3));
      const vx = Math.cos(a) * r * s * o.spread[0] + o.dir[0], vy = Math.abs(z) * s * o.spread[1] + o.up * rnd(i, 5) + o.dir[1], vz = Math.sin(a) * r * s * o.spread[2] + o.dir[2];
      let y = org[1] + (vy + o.g / k) * e - (o.g / k) * dt; const land = y < o.floor; if (land) y = o.floor + 0.002 * (i % 9);
      E.set(land ? -1.57 : i + dt * o.spin * (0.5 + rnd(i, 6)), land ? 0 : i * 2 + dt * 3, i); Q.setFromEuler(E); const sc = o.size * (0.7 + 0.7 * rnd(i, 7)) * (o.life ? clamp((o.life - dt) * 3) : 1);
      M.compose(V(org[0] + vx * e + (land ? 0 : Math.sin(dt * 3 + i) * 0.05), y, org[2] + vz * e), Q, V(sc, sc, sc)); this.m.setMatrixAt(i, M);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
export const confetti = (n, o) => new Burst(n, new THREE.PlaneGeometry(0.11, 0.075), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5 }), PAL, o);
