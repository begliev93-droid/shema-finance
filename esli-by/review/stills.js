// node stills.js scene t1,t2,... → stills_<scene>.png (сетка кадров для проверки)
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
const { SC } = require('./demo');
(async () => {
  const id = process.argv[2], ts = process.argv[3].split(',').map(Number);
  const dir = path.join(__dirname, 'tmp_stills'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5 });
  await p.setContent('<body style="margin:0"><svg id="s" xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"></svg></body>');
  for (const [i, t] of ts.entries()) { await p.evaluate(s => { document.getElementById('s').innerHTML = s; }, SC[id].render(t) + `<text x="1880" y="1060" text-anchor="end" font-size="40" font-family="Arial" fill="#f0f" font-weight="900">t=${t}</text>`); await p.screenshot({ path: path.join(dir, `${String(i).padStart(2, '0')}.png`) }); }
  await b.close();
  const cols = Math.min(3, ts.length);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(dir, '*.png'), '-vf', `tile=${cols}x${Math.ceil(ts.length / cols)}:padding=6`, '-frames:v', '1', path.join(__dirname, `stills_${id}.png`)]);
})();
