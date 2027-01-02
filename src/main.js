import { THREE, clamp, ss, back, boing, rnd, fq } from './core.js';
import { SCENES, build } from './scenes.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import lucky from '@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff2';
export const TOTAL = 82; const W = 1920, H = 1080;
let R, cam, key, hemi, world, built = {}, cur, out, x;
const scene = new THREE.Scene();
window.init = async () => {
  const f = new FontFace('Lucky', `url(${lucky})`); document.fonts.add(await f.load());
  R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.02;
  scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
  key = new THREE.DirectionalLight('#fff', 2.5); key.position.set(-3.5, 7, 6.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 6, bottom: -5, near: 1, far: 22 }); key.shadow.normalBias = 0.03; key.shadow.radius = 5; scene.add(key, key.target);
  cam = new THREE.PerspectiveCamera(28, W / H, 0.1, 60); world = build();
  out = document.createElement('canvas'); out.width = W; out.height = H; x = out.getContext('2d'); document.body.append(out); return TOTAL;
};
function enter(id) {
  if (cur?.id === id) return; if (cur) scene.remove(cur.s.g); world.all.forEach((c) => { c.root.removeFromParent(); c.face.clear(); });
  const s = (built[id] ||= world.make[id]()); scene.add(s.g); s.chars.forEach((c) => s.g.add(c.root)); s.enter?.(); key.color.set(s.key || '#fff'); scene.environmentIntensity = id === 'party' ? 0.42 : 0.58; fq.amb.value.set(s.amb || '#ffffff'); key.intensity = id === 'party' ? 2.1 : 2.5; cur = { id, s };
}
function word(str, cx, cy, size, fill, { stroke = '#3b1d5e', rot = 0, sc = 1, a = 1, wave = null } = {}) {
  x.save(); x.globalAlpha = a; x.translate(cx, cy); x.rotate(rot); x.scale(sc, sc); x.font = `${size}px Lucky`; x.textBaseline = 'middle'; x.lineJoin = 'round'; const w = x.measureText(str).width; let px = -w / 2; const L = [...str].map((ch) => { const q = { ch, px, cw: x.measureText(ch).width }; px += q.cw; return q; });
  for (const pass of [0, 1, 2]) L.forEach((l, i) => { const o = wave ? wave(i) : { y: 0, s: 1 }; if (o.s <= 0) return; x.save(); x.translate(l.px + l.cw / 2, o.y); x.scale(o.s, o.s); x.textAlign = 'center'; if (pass === 0) { x.strokeStyle = stroke; x.lineWidth = size * 0.26; x.strokeText(l.ch, 0, size * 0.06); } else if (pass === 1) { x.strokeStyle = '#fff'; x.lineWidth = size * 0.1; x.strokeText(l.ch, 0, 0); } else { x.fillStyle = Array.isArray(fill) ? fill[i % fill.length] : fill; x.fillText(l.ch, 0, 0); } x.restore(); });
  x.restore();
}
const RB = ['#ff5d8f', '#ff8a3d', '#ffc933', '#25b79b', '#5b8def', '#a06bff'];
window.frame = (T, thumb) => {
  let i = SCENES.findIndex((s) => T < s.start + s.dur); if (i < 0) i = SCENES.length - 1; const S = SCENES[i], t = T - S.start, N = SCENES[i + 1];
  // iris amount: 1 = open, 0 = closed
  let iris = 1, col = S.color, card = S.card, ct = t + 0.1; if (S.card && t < 1.35) iris = ss(0.9, 1.35, t); if (N && t > S.dur - 0.45) { iris = 1 - ss(S.dur - 0.45, S.dur - 0.05, t); col = N.color; card = N.card; ct = t - S.dur + 0.1; } if (!N && t > 15.9) { iris = 1 - ss(15.9, 16.4, t); col = '#ff5d8f'; card = null; }
  if (thumb) iris = 1;
  if (iris > 0) {
    enter(S.id); const s = cur.s; s.update(t); const c = s.cam(t), k = s.shake && t > s.shake ? Math.exp(-(t - s.shake) * 6) * 0.07 : 0; if (thumb?.cam) Object.assign(c, thumb.cam);
    cam.position.set(c.p[0] + Math.sin(t * 71) * k, c.p[1] + Math.cos(t * 83) * k, c.p[2]); cam.lookAt(c.l[0] + Math.sin(t * 71) * k, c.l[1], c.l[2]); R.render(scene, cam); x.drawImage(R.domElement, 0, 0);
    const v = x.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.15); v.addColorStop(0, 'rgba(40,10,60,0)'); v.addColorStop(1, 'rgba(40,10,60,.2)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
    if (!thumb) for (const [t0, str, fx, fy, c2, d] of s.sfx || []) if (t >= t0 && t < t0 + d) { const q = back(0, 0.16, t - t0), a = 1 - ss(d - 0.2, d, t - t0); word(str, W * fx, H * fy, str === str.toLowerCase() ? 110 : 190, c2, { sc: q * (1 + 0.04 * Math.sin((t - t0) * 40) * (1 - (t - t0) / d)), rot: -0.09, a }); }
    if (S.id === 'title' && !thumb) { word('ZURI', W / 2, 150, 230, RB, { wave: (j) => ({ y: Math.sin(t * 5 + j) * 9, s: back(0.9 + j * 0.08, 1.3 + j * 0.08, t) }) }); word('& THE WIGGLE PALS', W / 2, 335, 112, '#fff3c4', { wave: (j) => ({ y: Math.sin(t * 5 + j * 0.6) * 6, s: back(1.5 + j * 0.03, 1.8 + j * 0.03, t) }) }); }
    if (S.id === 'party' && t > 12.2 && !thumb) word('BYE-BYE!', W / 2, 160, 200, RB, { wave: (j) => ({ y: Math.sin(t * 6 + j) * 10, s: back(12.2 + j * 0.06, 12.6 + j * 0.06, t) }) });
  }
  if (iris < 1) {
    x.save(); x.fillStyle = col; x.beginPath(); x.rect(0, 0, W, H); if (iris > 0) x.arc(W / 2, H / 2, iris * W * 0.62, 0, Math.PI * 2, true); x.fill('evenodd'); if (iris > 0) { x.lineWidth = 26; x.strokeStyle = '#fff'; x.beginPath(); x.arc(W / 2, H / 2, iris * W * 0.62, 0, 7); x.stroke(); }
    x.clip('evenodd'); x.fillStyle = 'rgba(255,255,255,.16)'; for (let j = 0; j < 60; j++) { x.beginPath(); x.arc((j % 10) * 213 + ((j / 10) | 0) % 2 * 106, ((j / 10) | 0) * 205 + 40, 34, 0, 7); x.fill(); } x.restore();
    if (card && ct > 0 && iris < 0.3) word(card, W / 2, H / 2, 170, '#fff3c4', { sc: clamp(1 - iris * 4), wave: (j) => ({ y: Math.sin(ct * 7 + j * 0.7) * 8, s: back(0.05 + j * 0.015, 0.3 + j * 0.015, ct) }) });
    if (!N && iris === 0) { word('ZURI & THE WIGGLE PALS', W / 2, H / 2, 130, '#fff3c4', { sc: back(16.35, 16.6, t) }); }
  }
  if (thumb) { word('SO MANY', 560, 800, 175, '#ffe14a', { rot: -0.05 }); word('GIGGLES!', 700, 965, 215, '#ffffff', { rot: -0.05 }); }
};
window.jpg = (q = 0.95) => out.toDataURL('image/jpeg', q).slice(23);
