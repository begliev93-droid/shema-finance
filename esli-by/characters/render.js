// node render.js [scale] → out/*.png
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const scale = Number(process.argv[2] || 1);
  const out = path.join(__dirname, 'out');
  const browser = await chromium.launch();
  for (const f of fs.readdirSync(out).filter(f => f.endsWith('.svg'))) {
    const svg = fs.readFileSync(path.join(out, f), 'utf8');
    const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/);
    const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: scale });
    await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await page.screenshot({ path: path.join(out, f.replace('.svg', '.png')), clip: { x: 0, y: 0, width: +w, height: +h } });
    await page.close();
  }
  await browser.close();
  console.log('rendered');
})();
