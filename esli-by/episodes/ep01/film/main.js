// node main.js plan                    — таймлайн + cues.json
// node main.js stills <shotId|all> [n]  — превью-кадры (n на шот) → out/stills/*.jpg
// node main.js render <i> <N> [scale]   — рендер части i из N → out/part_i.mp4
const fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const E = require('./engine');
const { buildShot, renderScene, gradeDefs, W, H, FPS, ss } = E;
let { SHOTS } = require('./shots');
try { SHOTS = SHOTS.concat(require('./shots2').SHOTS2); } catch (e) { if (!/Cannot find module '\.\/shots2'/.test(e.message)) throw e; }
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

function plan() {
  let T = 0; const cues = { lines: [], sfx: [], music: [], shots: [] };
  for (const sh of SHOTS) {
    buildShot(sh); sh.t0 = T;
    sh.F = { say: sh._say, marks: sh._marks, dur: sh.dur, sfx: sh._sfx };
    for (const s of sh._say) cues.lines.push({ key: s.key, at: +(T + s.st).toFixed(3), vol: s.vol, phone: s.who === 'phone' || s.key.includes('operator') });
    for (const s of sh._sfx) cues.sfx.push({ name: s.name, at: +(T + s.at).toFixed(3), vol: s.vol });
    for (const m of sh._music) cues.music.push({ cue: m.cue, at: +(T + m.at).toFixed(3), vol: m.vol, fade: m.fade });
    cues.shots.push({ id: sh.id, t0: +T.toFixed(3), dur: +sh.dur.toFixed(3) });
    T += sh.dur;
  }
  cues.total = T;
  fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify(cues, null, 1));
  return cues;
}
function frameSVG(sh, t) {
  let s = sh.render ? sh.render(t, sh.F) : renderScene(sh, t, sh.F);
  if (sh.post) s += sh.post(t, sh.F);
  // мягкая склейка (затемнение 0.18 с), если не отключено
  const fi = sh.fadeIn ?? 0.18, fo = sh.fadeOut ?? 0.18;
  const k = Math.min(fi ? t / fi : 1, fo ? (sh.dur - t) / fo : 1, 1);
  if (k < 1) s += `<rect width="${W}" height="${H}" fill="#000" opacity="${(1 - Math.max(0, k)).toFixed(2)}"/>`;
  return gradeDefs + s;
}
async function withPage(scale, fn) {
  const { chromium } = require('playwright');
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
  await page.setContent(`<body style="margin:0;background:#000"><svg id="s" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"></svg></body>`);
  try { await fn(page); } finally { await b.close(); }
}
const draw = (page, svg) => page.evaluate(s => { document.getElementById('s').innerHTML = s; }, svg);

(async () => {
  const [cmd, a1, a2, a3] = process.argv.slice(2);
  const cues = plan();
  if (cmd === 'plan') { for (const s of cues.shots) console.log(s.id.padEnd(16), s.t0.toFixed(1).padStart(7), s.dur.toFixed(1).padStart(6)); console.log('TOTAL', cues.total.toFixed(1), 's =', (cues.total / 60).toFixed(2), 'min'); return; }
  if (cmd === 'stills') {
    const n = +(a2 || 4); const dir = path.join(OUT, 'stills'); fs.mkdirSync(dir, { recursive: true });
    const list = SHOTS.filter(s => a1 === 'all' || s.id === a1 || s.id.startsWith(a1));
    await withPage(0.5, async page => {
      for (const sh of list) {
        const files = [];
        for (let i = 0; i < n; i++) {
          const t = sh.dur * (i + 0.5) / n; await draw(page, frameSVG(sh, t));
          const f = path.join(dir, `${sh.id}_${i}.jpg`); await page.screenshot({ path: f, type: 'jpeg', quality: 80 }); files.push(f);
        }
        console.log(sh.id, sh.dur.toFixed(1));
      }
    });
    return;
  }
  if (cmd === 'frame') { // node main.js frame shotId t
    const sh = SHOTS.find(s => s.id === a1); await withPage(0.5, async page => { await draw(page, frameSVG(sh, +a2)); await page.screenshot({ path: path.join(OUT, `f_${a1}_${a2}.jpg`), type: 'jpeg', quality: 85 }); }); return;
  }
  if (cmd === 'render') {
    const i = +a1, N = +a2, scale = +(a3 || 1);
    const total = Math.round(cues.total * FPS); const f0 = Math.floor(total * i / N), f1 = Math.floor(total * (i + 1) / N);
    const out = path.join(OUT, `part_${i}.mp4`);
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', `${FPS}`, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-preset', 'veryfast', '-r', `${FPS}`, out]);
    ff.stderr.on('data', d => process.stderr.write(d));
    await withPage(scale, async page => {
      let si = 0; const t0 = Date.now();
      for (let f = f0; f < f1; f++) {
        const T = f / FPS; while (si < SHOTS.length - 1 && T >= SHOTS[si].t0 + SHOTS[si].dur) si++;
        const sh = SHOTS[si]; const t = T - sh.t0;
        await draw(page, frameSVG(sh, t));
        const buf = await page.screenshot({ type: 'jpeg', quality: 90 });
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if ((f - f0) % 600 === 0) console.log(`part ${i}: ${f - f0}/${f1 - f0}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      }
    });
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log('done', out);
  }
})();
