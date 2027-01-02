import { THREE } from './core.js';
import { Zuri, makePogo, makeClover, makePixel, makeBubbles } from './cast.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
window.go = () => {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(1600, 900); document.body.append(r.domElement);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping;
  const s = new THREE.Scene(); s.background = new THREE.Color('#ffe3b8'); s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.55;
  const k = new THREE.DirectionalLight('#fff0d8', 2.6); k.position.set(-3, 6, 6); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5 }); k.shadow.normalBias = 0.03; s.add(k);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#f7c98a' })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f);
  const c = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 100); c.position.set(0, 2, 11); c.lookAt(0, 1, 0);
  const L = [[new Zuri(), { mouth: { open: 0.17, w: 0.17, smile: 0.05 }, brow: [0.5, 0], handL: [-0.75, 1.2, 0.4] }], [makePogo(), { mouth: { open: 0.13, w: 0.13 } }], [makeClover(), { mouth: { open: 0.1 } }], [makePixel(), {}], [makeBubbles(), { mouth: { open: 0.12, w: 0.17 } }]];
  L.forEach(([o, p], i) => { s.add(o.root); o.pose({ ...p, pos: [(i - 2) * 1.75, 0, 0], rotY: (2 - i) * 0.12 }); });
  const z = new Zuri(); s.add(z.root); z.pose({ happy: 1, mouth: { open: 0.2, w: 0.18 }, pos: [-1.1, 0, 2.6], scale: 0.01 });
  r.render(s, c); const t = performance.now(); r.render(s, c); const g = r.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); const A=performance.now() - t; const out=[A]; for (const [w,h] of [[1280,720],[1920,1080]]) { r.setSize(w,h); r.render(s,c); const t0=performance.now(); r.render(s,c); g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4)); out.push(w, performance.now()-t0); } L.slice(2).forEach(([o])=>o.root.visible=false); { const t0=performance.now(); r.render(s,c); g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4)); out.push('2chars', performance.now()-t0);} L.forEach(([o])=>o.root.visible=true); r.setSize(1600,900); r.render(s,c); return out.join(' ');
};
