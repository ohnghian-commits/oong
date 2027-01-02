// Renders frames in headless Chromium and muxes with audio.
// node src/render.cjs                 full video   -> dist/wiggle-pals.mp4
// node src/render.cjs still 9.2 13 .. stills       -> build/still-*.jpg
// node src/render.cjs thumb           thumbnail    -> dist/thumbnail.jpg
const { chromium } = require('playwright'); const fs = require('fs'); const { spawn, execFileSync } = require('child_process'); const path = require('path');
const root = path.join(__dirname, '..'), B = path.join(root, 'build'), D = path.join(root, 'dist'); fs.mkdirSync(B, { recursive: true }); fs.mkdirSync(D, { recursive: true });
const FPS = 24, args = process.argv.slice(2);
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async () => { const p = await br.newPage(); p.on('pageerror', (e) => console.log('ERR', e.stack)); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 600))); await p.goto('about:blank'); await p.addScriptTag({ path: path.join(B, 'bundle.js') }); p.total = await p.evaluate(() => init()); return p; };
  const shot = async (p, t, th) => Buffer.from(await p.evaluate(([t, th]) => { frame(t, th); return jpg(); }, [t, th]), 'base64');
  if (args[0] === 'still') { const p = await open(); for (const t of args.slice(1)) { const a = Date.now(); fs.writeFileSync(path.join(B, `still-${t}.jpg`), await shot(p, +t)); console.log(t, Date.now() - a); } return br.close(); }
  if (args[0] === 'thumb') { const p = await open(); fs.writeFileSync(path.join(D, 'thumbnail.jpg'), await shot(p, +(args[1] || 48.1), { cam: { p: [0.05, 2.5, 6.6], l: [0.05, 2.02, 0] } })); return br.close(); }
  const F = path.join(B, 'frames'); fs.mkdirSync(F, { recursive: true }); let next = 0, done = 0; const t0 = Date.now(); const jobs = +(process.env.JOBS || 2);
  await Promise.all([...Array(jobs)].map(async () => { const p = await open(); const n = Math.round(p.total * FPS); while (next < n) { const a = next; next += 24; for (let i = a; i < Math.min(n, a + 24); i++) { const f = path.join(F, String(i).padStart(5, '0') + '.jpg'); if (!fs.existsSync(f)) { fs.writeFileSync(f + '.t', await shot(p, i / FPS)); fs.renameSync(f + '.t', f); } done++; } console.log(done, n, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }));
  await br.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', FPS, '-i', path.join(F, '%05d.jpg'), '-i', path.join(B, 'audio.wav'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', path.join(D, 'wiggle-pals.mp4')], { stdio: 'inherit' });
})();
