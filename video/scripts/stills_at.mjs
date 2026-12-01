// Рендер стоп-кадров по списку номеров кадров одной сборкой: node scripts/stills_at.mjs <CompId> <outDir> <f1,f2,...>
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
const [comp, outDir, list] = process.argv.slice(2);
const shell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(shell) ? shell : undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: comp, browserExecutable, chromiumOptions: {gl: 'angle'}});
fs.mkdirSync(outDir, {recursive: true});
for (const fr of list.split(',').map(Number)) {
  await renderStill({serveUrl, composition, frame: fr, output: path.join(outDir, `f${String(fr).padStart(5, '0')}.jpeg`), imageFormat: 'jpeg', browserExecutable, chromiumOptions: {gl: 'angle'}});
  process.stdout.write(fr + ' ');
}
console.log('\ndone');
