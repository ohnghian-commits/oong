// The cast: Zuri and the Wiggle Pals. Every design here is original.
import { THREE, V, mat, mesh, sph, cap, tor, grp, tube, star, ell, furMat, Limb, Mouth, Eye, blush, surfOf, canvasTex, soften, cyl, lerp, skinMesh } from './core.js';

const DEF = {
  pos: [0, 0, 0], rotY: 0, leanX: 0, leanZ: 0, squash: 0, scale: 1, head: [0, 0, 0], gaze: [0, 0], blink: 0, happy: 0, wide: 0,
  mouth: { w: 0.13, open: 0.0, smile: 0.06, round: 0 }, brow: [0, 0], ear: 0, tail: 0, handL: null, handR: null, footL: null, footR: null,
};
class Character {
  constructor() { this.root = new THREE.Group(); this.torso = new THREE.Group(); this.head = new THREE.Group(); this.root.add(this.torso); this.torso.add(this.head); }
  pose(p) {
    p = { ...DEF, ...p, mouth: { ...DEF.mouth, ...p.mouth } };
    this.root.position.set(...p.pos); this.root.rotation.y = p.rotY; this.root.scale.setScalar(p.scale);
    this.torso.rotation.set(p.leanX, 0, p.leanZ); this.torso.scale.set(1 + p.squash * 0.5, 1 - p.squash, 1 + p.squash * 0.5);
    this.headY ??= this.head.position.y; this.head.position.y = this.headY - (p.drop || 0); this.head.rotation.set(p.head[0], p.head[1], p.head[2], 'YXZ');
    this.eyes.forEach((e, i) => e.set(p.gaze[0] + (p.cross ? (i ? -p.cross : p.cross) : 0), p.gaze[1], p.blink, p.happy, p.wide));
    this.mouth.set(p.mouth); this.limbs(p); this.extra?.(p);
  }
  setLimb(l, end, a, c, out, drop) {
    const m = [(a[0] + c[0]) / 2 + out, (a[1] + c[1]) / 2 - drop, (a[2] + c[2]) / 2 + 0.02]; l.set(a, m, c);
    end.position.set(...c); end.quaternion.setFromUnitVectors(V(0, 1, 0), l.dir);
  }
}

// ---------------- Zuri ----------------
export class Zuri extends Character {
  constructor() {
    super();
    const skin = soften(new THREE.MeshStandardMaterial({ color: '#a9653c', roughness: 0.52 }), 0.34, '#ff8a5c'), SK = '#a9653c';
    const mint = soften(new THREE.MeshStandardMaterial({ color: '#25b79b', roughness: 0.8 }), 0.2, '#b8fff0');
    const stripes = soften(new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvasTex(64, 256, (c) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, 64, 256); c.fillStyle = '#ff7a59'; for (let i = 0; i < 8; i++) c.fillRect(0, i * 32, 64, 16); }) }));
    const yellow = mat('#ffc933', { roughness: 0.28 });
    // torso
    this.torso.add(ell(0.43, 0.5, 0.38, stripes, [0, 0.55, 0]), ell(0.465, 0.53, 0.415, mint, [0, 0.53, 0], null, [44, 32], [1.5, Math.PI - 1.5]));
    const bib = surfOf(0.465, 0.53, 0.415);
    const bg = new THREE.PlaneGeometry(1, 1, 14, 14), bp = bg.attributes.position;
    for (let i = 0; i < bp.count; i++) { const v = bib(bp.getX(i) * 0.46, 0.14 + bp.getY(i) * 0.38, 0.012); bp.setXYZ(i, v.x, v.y + 0.53, v.z); } bg.computeVertexNormals();
    const bm = mint.clone(); soften(bm); bm.side = THREE.DoubleSide; this.torso.add(mesh(bg, bm));
    const st = star(0.085, yellow, [0, 0.64, 0.41], [-0.22, 0, 0], 0.02); this.torso.add(st);
    for (const s of [-1, 1]) {
      const pts = []; for (let i = 0; i <= 6; i++) { const y = 0.3 + i * 0.035; const v = bib(s * (0.19 + i * 0.006), y, 0.015); pts.push([v.x, v.y + 0.53, v.z]); }
      pts.push([s * 0.23, 1.0, 0.0]); this.torso.add(tube(pts, 0.035, mint)); this.torso.add(sph(0.045, yellow, [s * 0.18, 0.83, 0.37], [1, 1, 0.5]));
    }
    this.torso.add(tor(0.2, 0.05, mat('#ff7a59', { roughness: 0.8 }), [0, 0.97, 0.02], [Math.PI / 2, 0, 0]));
    // head
    const def = (v) => { for (const s of [-1, 1]) { const d = (v.x - s * 0.33) ** 2 + (v.y + 0.19) ** 2 + (v.z - 0.42) ** 2; const k = 0.075 * Math.exp(-d / 0.055); v.x += s * k * 0.55; v.z += k * 0.7; v.y -= k * 0.25; } if (v.y < 0) v.x *= 1 + 0.06 * v.y; };
    const R = [0.64, 0.6, 0.58], surf = surfOf(...R, def); this.surf = surf; const H = this.head; H.position.set(0, 1.5, 0.02);
    H.add(ell(...R, skin, [0, 0, 0], def, [64, 48]));
    for (const s of [-1, 1]) H.add(sph(0.14, skin, [s * 0.63, -0.06, -0.02], [0.55, 1, 0.8]), sph(0.08, mat('#8a4a2b'), [s * 0.675, -0.06, 0.03], [0.4, 0.9, 0.7]), sph(0.032, yellow, [s * 0.68, -0.2, 0.03]));
    H.add(sph(0.068, skin, surf(0, -0.075, 0.012).toArray(), [1.15, 0.85, 0.85]));
    H.add(blush(surf, -0.35, -0.17, 0.17, '#ff4a3d', 0.5), blush(surf, 0.35, -0.17, 0.17, '#ff4a3d', 0.5));
    this.eyes = [-1, 1].map((s) => { const e = new Eye(0.15, { iris: '#6b3a16', lid: SK, lashes: true, side: s }); e.group.position.copy(surf(s * 0.225, 0.045, -0.028)); e.group.rotation.set(-0.04, s * 0.3, 0); H.add(e.group); return e; });
    this.brows = [-1, 1].map((s) => { const g = new THREE.Group(); g.add(mesh(new THREE.CapsuleGeometry(0.02, 0.12, 6, 12), '#2a1410', [0, 0, 0], [0, 0, Math.PI / 2 + s * 0.12])); g.userData.s = s; H.add(g); return g; });
    this.mouth = new Mouth(surf, '#8b3f2c', { y: -0.225 }); H.add(this.mouth.group);
    // hair
    const hair = furMat('#3a211b', { len: 0.085, density: 1.1, curly: true, droop: 0.05, root: 0.35 });
    const capG = new THREE.Group(); capG.rotation.x = -0.62; capG.add(ell(R[0] * 1.015, R[1] * 1.03, R[2] * 1.06, hair, [0, 0, 0], null, [60, 30], [0, 1.5])); H.add(capG);
    this.puffs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.42, 0.47, -0.08); const p = ell(0.27, 0.27, 0.27, hair, [s * 0.13, 0.19, 0]); g.add(p, tor(0.12, 0.05, mat('#ffc933', { roughness: 0.5 }), [0, 0.0, 0], [Math.PI / 2, 0, 0]));
      const bow = grp(sph(0.085, mat('#ff5d8f'), [-0.085, 0, 0], [1, 0.72, 0.5]), sph(0.085, mat('#ff5d8f'), [0.085, 0, 0], [1, 0.72, 0.5]), sph(0.04, mat('#e03c72'), [0, 0, 0.03])); bow.position.set(s * 0.02, 0.01, 0.15); g.add(bow); g.rotation.z = -s * 0.3; H.add(g); g.userData.s = s; return g; });
    for (const [x, y, r] of [[-0.1, 0.43, 0.075], [0.04, 0.42, 0.085], [0.17, 0.44, 0.07]]) { const v = surf(x, y, 0.02); H.add(ell(r, r, r, hair, v.toArray(), null, [20, 14])); }
    // limbs
    const arm = () => new Limb(stripes, 0.125, 0.105, 0.5), leg = () => new Limb(mint, 0.19, 0.145, 0.5);
    this.armL = arm(); this.armR = arm(); this.legL = leg(); this.legR = leg();
    const hand = (s) => { const g = new THREE.Group(); g.add(sph(0.105, skin, [0, 0.07, 0], [1, 1.05, 0.72])); for (let i = 0; i < 4; i++) g.add(cap(0.03, 0.06, skin, [(i - 1.5) * 0.05, 0.19 - Math.abs(i - 1.5) * 0.012, 0], [0, 0, -(i - 1.5) * 0.17])); g.add(cap(0.032, 0.05, skin, [-s * 0.11, 0.1, 0.02], [0, 0, s * 0.8])); g.add(tor(0.1, 0.032, mat('#ff7a59', { roughness: 0.8 }), [0, 0, 0], [Math.PI / 2, 0, 0])); return g; };
    this.hL = hand(-1); this.hR = hand(1);
    const boot = () => { const g = new THREE.Group(); g.add(sph(0.16, yellow, [0, 0.02, 0], [1, 1, 1]), sph(0.155, yellow, [0, -0.02, 0.13], [1, 0.85, 1.2]), sph(0.165, mat('#ff9f1c', { roughness: 0.4 }), [0, -0.09, 0.07], [0.98, 0.4, 1.35]), tor(0.145, 0.045, mat('#ff9f1c', { roughness: 0.35 }), [0, 0.12, 0], [Math.PI / 2, 0, 0])); return g; };
    this.fL = boot(); this.fR = boot();
    this.torso.add(this.armL.mesh, this.armR.mesh, this.hL, this.hR); this.root.add(this.legL.mesh, this.legR.mesh, this.fL, this.fR);
    this.hat = new THREE.Group(); H.add(this.hat); this.face = new THREE.Group(); H.add(this.face);
  }
  limbs(p) {
    const hl = p.handL || [-0.56, 0.42, 0.34], hr = p.handR || [0.56, 0.42, 0.34];
    this.setLimb(this.armL, this.hL, [-0.33, 0.84, 0.03], hl, -0.1, 0.06); this.setLimb(this.armR, this.hR, [0.33, 0.84, 0.03], hr, 0.1, 0.06);
    this.setLimb(this.legL, this.fL, [-0.2, 0.22, 0.12], p.footL || [-0.36, 0.17, 0.72], -0.06, -0.06); this.setLimb(this.legR, this.fR, [0.2, 0.22, 0.12], p.footR || [0.36, 0.17, 0.72], 0.06, -0.06);
    if (p.stand) { this.fL.quaternion.identity(); this.fR.quaternion.identity(); } else { this.fL.rotation.set(-0.15, -0.2, 0); this.fR.rotation.set(-0.15, 0.2, 0); this.fL.rotation.x = this.fR.rotation.x = -1.0; }
  }
  extra(p) {
    this.brows.forEach((b) => { const s = b.userData.s; b.position.copy(this.surf(s * 0.225, 0.275 + p.brow[0] * 0.07, 0.014)); b.rotation.set(-0.45, s * 0.35, s * (p.brow[1] * 0.45)); });
    this.puffs.forEach((g) => { g.rotation.z = -g.userData.s * (0.3 + p.ear * 0.35); g.rotation.x = p.ear * -0.25; });
  }
}

// ---------------- animals ----------------
export class Pal extends Character {
  constructor(o) {
    super(); this.o = o;
    const coat = o.smooth ? soften(new THREE.MeshStandardMaterial({ color: o.color, roughness: 0.5 }), 0.3, o.rim || '#ffd0c0') : null;
    const fur = (extra = {}) => coat || furMat(o.color, { len: o.len ?? 0.065, density: 1.5, ...extra });
    const pale = o.smooth ? mat(o.pale, { roughness: 0.5 }) : furMat(o.pale, { len: 0.05, density: 1.6 });
    const B = o.body || [0.42, 0.5, 0.38];
    this.torso.add(ell(...B, fur({ patches: [[0, -0.02, B[2] * 1.05, 0.36, o.pale], ...(o.bodyPatches || [])] }), [0, 0.52, 0]));
    if (o.smooth) this.torso.add(ell(B[0] * 0.72, B[1] * 0.74, 0.2, pale, [0, 0.49, B[2] * 0.58]));
    const R = o.headR || [0.55, 0.5, 0.49], H = this.head, surf = surfOf(...R); this.surf = surf; H.position.set(0, o.headY || 1.36, 0.06);
    H.add(ell(...R, fur({ patches: o.headPatches || [] }), [0, 0, 0], null, [52, 40]));
    const M = o.muzzle; H.add(ell(M[0], M[1], M[2], o.smooth ? coat : furMat(o.pale, { len: 0.03, density: 1.9 }), [0, M[3], M[4]]));
    const ms = surfOf(M[0], M[1], M[2], null, [0, M[3], M[4]]); this.ms = ms;
    const pad = o.smooth ? 0 : 0.022, msurf = (x, y, e) => surfOf(M[0], M[1], M[2], null, [0, 0, 0])(x, y - M[3], e + pad).add(V(0, M[3], M[4]));
    this.mouth = new Mouth(msurf, o.lip || '#5a3a38', { y: M[3] + (o.mouthY ?? -0.05), teeth: o.teeth !== false, scale: o.mouthK || 1 }); H.add(this.mouth.group);
    if (!o.smooth) { const np = msurf(0, M[3] + M[1] * 0.52, 0.02); H.add(sph(o.noseR || 0.075, mat(o.nose, { roughness: 0.2 }), np.toArray(), [1.25, 0.85, 0.75])); this.nosePos = np; if (o.teeth !== false || 1) { const a = msurf(0, M[3] + M[1] * 0.4, 0.01), b = msurf(0, M[3] + (o.mouthY ?? -0.05) + 0.01, 0.006); H.add(tube([a.toArray(), b.toArray()], 0.009, mat('#5a3a38'))); } }
    else for (const s of [-1, 1]) { const v = msurf(s * 0.13, M[3] + M[1] * 0.55, 0.0); H.add(sph(0.045, mat('#a03c5e'), v.toArray(), [0.8, 1.15, 0.5])); }
    const er = o.eyeR || 0.125, ex = o.eyeX || 0.21, ey = o.eyeY ?? 0.09;
    this.eyes = [-1, 1].map((s) => { const e = new Eye(er, { iris: o.iris, lid: s < 0 ? o.lidL || o.color : o.lidR || o.color, side: s, lashes: !!o.lashes }); e.group.position.copy(surf(s * ex, ey, o.smooth ? -0.02 : 0.025)); e.group.rotation.set(-0.12, s * 0.33, 0); H.add(e.group); return e; });
    this.brows = [-1, 1].map((s) => { const g = grp(cap(0.018, 0.08, mat(o.browC || '#4a3028'), [0, 0, 0], [0, 0, Math.PI / 2])); g.userData.s = s; H.add(g); return g; });
    if (o.blush) H.add(blush((x, y, e) => surf(x, y, e + (o.smooth ? 0 : 0.055)), -0.36, -0.1, 0.13, '#ff6f91', 0.6), blush((x, y, e) => surf(x, y, e + (o.smooth ? 0 : 0.055)), 0.36, -0.1, 0.13, '#ff6f91', 0.6));
    // ears
    this.ears = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.userData.s = s; const ec = (s < 0 ? o.earL : o.earR) || o.color, f = o.smooth ? coat : furMat(ec, { len: 0.055, density: 1.6 });
      if (o.ears === 'flop') { g.position.set(s * 0.47, 0.27, 0.0); g.add(ell(0.11, 0.33, 0.2, f, [s * 0.06, -0.25, 0.02])); }
      if (o.ears === 'long') { g.position.set(s * 0.2, 0.42, -0.02); g.add(ell(0.125, 0.42, 0.085, f, [0, 0.36, 0]), ell(0.075, 0.33, 0.05, mat('#ffb3c7'), [0, 0.36, 0.068])); }
      if (o.ears === 'tri') { g.position.set(s * 0.33, 0.36, 0.0); const sh = (k, m, z) => { const e = ell(0.19 * k, 0.26 * k, 0.085, m, [0, 0.09, z], (v) => { const t = Math.max(0, v.y / (0.26 * k)); v.x *= 1 - 0.78 * t; }); return e; }; g.add(sh(1, f, 0), sh(0.62, mat('#ff9fb4'), 0.055)); }
      if (o.ears === 'nub') { g.position.set(s * 0.4, 0.38, -0.05); g.add(sph(0.12, coat, [0, 0.04, 0], [1, 1.05, 0.6]), sph(0.07, mat('#ffb9cc'), [0, 0.04, 0.05], [1, 1.05, 0.5])); }
      H.add(g); return g;
    });
    if (o.whiskers) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) H.add(tube([[s * 0.16, M[3] + 0.03 - i * 0.03, M[4] + 0.16], [s * 0.36, M[3] + 0.06 - i * 0.05, M[4] + 0.13], [s * 0.52, M[3] + 0.06 - i * 0.09, M[4] + 0.04]], 0.006, mat('#ffffff')));
    // limbs
    const lf = o.smooth ? coat : furMat(o.limb || o.color, { len: 0.055, density: 1.6 }), pf = o.smooth ? pale : furMat(o.paw || o.pale, { len: 0.05, density: 1.6 });
    this.armL = new Limb(lf, 0.125, 0.1, 0.5); this.armR = new Limb(lf, 0.125, 0.1, 0.5); this.legL = new Limb(lf, 0.18, 0.13, 0.4); this.legR = new Limb(lf, 0.18, 0.13, 0.4);
    const paw = (foot) => { const g = new THREE.Group(); g.add(foot ? ell(0.15, 0.13, 0.2, pf, [0, 0.03, 0.07], null, [26, 18]) : ell(0.125, 0.125, 0.115, pf, [0, 0.05, 0], null, [26, 18])); if (foot) { g.add(sph(0.065, mat(o.pad || '#ff9fb4'), [0, -0.1, 0.1], [1.2, 0.5, 1])); } return g; };
    this.hL = paw(); this.hR = paw(); this.fL = paw(1); this.fR = paw(1);
    this.torso.add(this.armL.mesh, this.armR.mesh, this.hL, this.hR); this.root.add(this.legL.mesh, this.legR.mesh, this.fL, this.fR);
    // tail
    this.tail = new THREE.Group(); this.tail.position.set(0, 0.24, -0.34);
    if (o.tail === 'puff') this.tail.add(ell(0.15, 0.15, 0.15, furMat('#ffffff', { len: 0.08, density: 1.5 }), [0, 0.05, -0.05], null, [24, 18]));
    else { const t = new Limb(o.smooth ? coat : furMat(o.tailC || o.color, { len: 0.08, density: 1.5 }), 0.07, o.tail === 'stub' ? 0.03 : 0.065, 0.6); t.set([0, 0, 0], [0, 0.05, -0.35], o.tail === 'stub' ? [0, 0.1, -0.22] : [0.12, 0.55, -0.32]); this.tail.add(t.mesh); if (o.tail !== 'stub') this.tail.add(ell(0.07, 0.07, 0.07, furMat(o.pale, { len: 0.08, density: 1.5 }), [0.12, 0.56, -0.32], null, [16, 12])); }
    this.torso.add(this.tail);
    this.hat = new THREE.Group(); H.add(this.hat); this.face = new THREE.Group(); H.add(this.face); o.dress?.(this);
  }
  limbs(p) {
    const hl = p.handL || [-0.42, 0.42, 0.38], hr = p.handR || [0.42, 0.42, 0.38];
    this.setLimb(this.armL, this.hL, [-0.31, 0.78, 0.06], hl, -0.09, 0.05); this.setLimb(this.armR, this.hR, [0.31, 0.78, 0.06], hr, 0.09, 0.05);
    this.setLimb(this.legL, this.fL, [-0.22, 0.2, 0.1], p.footL || [-0.34, 0.17, 0.6], -0.05, -0.05); this.setLimb(this.legR, this.fR, [0.22, 0.2, 0.1], p.footR || [0.34, 0.17, 0.6], 0.05, -0.05);
    for (const [f, s] of [[this.fL, -1], [this.fR, 1]]) f.rotation.set(p.stand ? 0 : -1.05, s * 0.2, 0);
  }
  extra(p) {
    const s0 = this.o.smooth ? 0.02 : 0.06, bx = (this.o.eyeX || 0.21), by = (this.o.eyeY ?? 0.09) + (this.o.eyeR || 0.125) * 1.5;
    this.brows.forEach((b) => { const s = b.userData.s; b.position.copy(this.surf(s * bx, by + 0.03 + p.brow[0] * 0.06, s0)); b.rotation.set(-0.5, s * 0.35, s * p.brow[1] * 0.45); });
    this.ears.forEach((g) => { const s = g.userData.s, k = this.o.ears; g.rotation.z = k === 'flop' ? s * (0.16 + p.ear * 1.1) : k === 'long' ? -s * (0.16 + p.ear * 0.5) : -s * (0.22 + p.ear * 0.3); if (k === 'long') g.rotation.x = -p.ear * 0.5; });
    this.tail.rotation.set(0, 0, p.tail * 0.6);
  }
}
const collar = (c, r, t, y = 0.95) => tor(r, t, mat(c, { roughness: 0.75 }), [0, y, 0.03], [Math.PI / 2 + 0.1, 0, 0], [1, 1, 1.25]);
export const makePogo = () => new Pal({ // patchy pup in an aviator scarf
  color: '#fff3e2', pale: '#fffaf2', nose: '#3a2420', iris: '#2f7fb8', ears: 'flop', earL: '#8a4f2c', earR: '#e8a35c', lidL: '#8a4f2c', lidR: '#fff3e2', muzzle: [0.25, 0.19, 0.2, -0.12, 0.36], mouthY: -0.06, tailC: '#8a4f2c',
  headPatches: [[-0.3, 0.2, 0.36, 0.3, '#8a4f2c'], [0.42, 0.42, 0.0, 0.25, '#e8a35c']], bodyPatches: [[0.4, 0.15, -0.1, 0.25, '#e8a35c'], [-0.3, -0.1, -0.35, 0.3, '#8a4f2c']],
  dress(p) { p.torso.add(collar('#2e86de', 0.27, 0.085)); const g = new THREE.Shape(); g.moveTo(-0.3, 0); g.quadraticCurveTo(0, -0.1, 0.3, 0); g.lineTo(0, -0.42); g.closePath();
    const b = mesh(new THREE.ExtrudeGeometry(g, { depth: 0.02, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), '#2e86de', [0, 0.95, 0.4], [-0.12, 0, 0]); p.torso.add(b); p.torso.add(star(0.07, mat('#ffd23f'), [0, 0.8, 0.46], [-0.12, 0, 0], 0.01)); },
});
export const makeClover = () => new Pal({ // lilac bunny in a mustard waistcoat
  color: '#b79be8', pale: '#f6efff', nose: '#ff7fa0', noseR: 0.05, iris: '#5b3a9e', ears: 'long', muzzle: [0.2, 0.15, 0.15, -0.12, 0.38], mouthY: -0.03, mouthK: 0.85, tail: 'puff', blush: true, browC: '#6a4fa0', paw: '#f6efff',
  dress(p) { const v = mat('#f4a51c', { roughness: 0.8 }); for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1, 30, 24, s > 0 ? Math.PI * 0.62 : -Math.PI * 0.42, Math.PI * 0.8, 0.5, 1.5); g.scale(0.5, 0.57, 0.46); const m = mesh(g, v.clone(), [0, 0.52, 0]); m.material.side = THREE.DoubleSide; p.torso.add(m); }
    const r = mat('#e63946', { roughness: 0.5 }); const bow = grp(sph(0.12, r, [-0.12, 0, 0], [1, 0.75, 0.5]), sph(0.12, r, [0.12, 0, 0], [1, 0.75, 0.5]), sph(0.055, mat('#b81f2e'), [0, 0, 0.04])); bow.position.set(0, 0.9, 0.44); p.torso.add(bow); },
});
export const makePixel = () => new Pal({ // tuxedo kitten in a striped scarf
  color: '#4a5068', pale: '#ffffff', nose: '#ff8fa6', noseR: 0.045, iris: '#7ccf3a', ears: 'tri', muzzle: [0.2, 0.14, 0.14, -0.13, 0.39], mouthY: -0.03, mouthK: 0.85, whiskers: true, tail: 'long', eyeR: 0.135, eyeX: 0.225, eyeY: 0.06, browC: '#262a3a', limb: '#4a5068', paw: '#ffffff',
  headPatches: [[0, -0.28, 0.46, 0.27, '#ffffff'], [0, 0.1, 0.56, 0.12, '#ffffff']],
  dress(p) { const c = ['#ff5d5d', '#fff1d6']; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const m = mesh(new THREE.TorusGeometry(0.28, 0.09, 12, 8, Math.PI / 6 + 0.01), c[i % 2], [0, 0.95, 0.03], [Math.PI / 2 + 0.1, 0, a]); p.torso.add(m); }
    for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(0.1, 18, 12), c[i % 2], [0.2 + i * 0.008, 0.84 - i * 0.085, 0.42 + i * 0.004], [0, 0, 0], [1, 0.52, 0.45]); p.torso.add(b); } },
});
export const makeBubbles = () => new Pal({ // coral hippo in a polka-dot shower cap
  smooth: true, color: '#ff9d8a', pale: '#ffd9c9', rim: '#fff0d8', iris: '#8a3b12', ears: 'nub', muzzle: [0.4, 0.25, 0.28, -0.17, 0.3], mouthY: -0.04, mouthK: 1.5, lip: '#c95f58', tail: 'stub', body: [0.5, 0.52, 0.45], eyeY: 0.17, eyeX: 0.19, eyeR: 0.12, lidL: '#ff9d8a', lidR: '#ff9d8a', lashes: true, browC: '#b5524a', blush: true,
  dress(p) { const t = canvasTex(512, 256, (c) => { c.fillStyle = '#5ec8f2'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#fff'; for (let y = 0; y < 6; y++) for (let x = 0; x < 12; x++) { c.beginPath(); c.arc(x * 43 + (y % 2) * 21, y * 44 + 20, 10, 0, 7); c.fill(); } });
    const g = new THREE.Group(); g.position.set(0, 0.27, -0.1); g.rotation.x = -0.28; const dome = mesh(new THREE.SphereGeometry(0.43, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), soften(new THREE.MeshStandardMaterial({ map: t, roughness: 0.3 })), [0, 0.03, 0], [0, 0, 0], [1.05, 0.95, 1]); g.add(dome);
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; g.add(sph(0.066, mat('#ffffff', { roughness: 0.4 }), [Math.cos(a) * 0.45, 0.02, Math.sin(a) * 0.43])); } p.hat.add(g); },
});
