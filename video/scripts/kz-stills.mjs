// Әр кадрдың ~72%-ынан бір сурет: node scripts/kz-stills.mjs <out_dir> [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
const sh = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(sh) ? sh : null;
const out = process.argv[2]; const scale = Number(process.argv[3] ?? 0.25);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const comp = await selectComposition({serveUrl, id: process.env.COMP ?? 'Kz01', browserExecutable});
const list = JSON.parse(fs.readFileSync(process.env.FRAMES ?? 'scripts/kz-frames.json', 'utf8'));
let i = 0;
for (const f of list) { await renderStill({composition: comp, serveUrl, frame: f, output: `${out}/${String(i++).padStart(3, '0')}.jpeg`, imageFormat: 'jpeg', scale, browserExecutable}); }
console.log('done', list.length);
