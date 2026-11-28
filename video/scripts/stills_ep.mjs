// node tools/stills_ep.mjs <Comp> <outDir> <scale> f1 f2 ... | --mids — один браузер на все стиллы
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const [comp, out, scale, ...rest] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await openBrowser('chrome', fs.existsSync(browserExecutable) ? {browserExecutable} : {});
const composition = await selectComposition({serveUrl, id: comp, puppeteerInstance: browser, browserExecutable});
let frames = rest.map(Number);
if (rest[0] === '--mids') frames = JSON.parse(fs.readFileSync(rest[1], 'utf8'));
let i = 0;
for (const f of frames) {
  i++;
  await renderStill({serveUrl, composition, frame: f, output: path.join(out, `s${String(i).padStart(3, '0')}.jpeg`), imageFormat: 'jpeg', scale: Number(scale), puppeteerInstance: browser, jpegQuality: 80});
}
await browser.close({silent: true});
console.log('done', frames.length);
