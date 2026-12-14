// Лист реквизита: каждая вещь вписывается в ячейку по реальному bbox (в браузере).
const { chromium } = require('playwright');
const path = require('path');
const PR = require('../rig/props');
(async () => {
  const cols = 6, cw = 300, ch = 280, n = PR.LIST.length, rows = Math.ceil(n / cols);
  const W = cols * cw + 80, H = rows * ch + 160;
  let cells = '';
  PR.LIST.forEach(([name, fn, , note], i) => {
    const x = 40 + (i % cols) * cw, y = 120 + Math.floor(i / cols) * ch;
    cells += `<g transform="translate(${x},${y})"><rect x="8" y="8" width="${cw - 16}" height="${ch - 16}" rx="18" fill="#fffaf1" stroke="#e3d8c6" stroke-width="2"/>
      <g class="fit" data-w="${cw - 60}" data-h="${ch - 110}" data-x="${cw / 2}" data-y="${(ch - 70) / 2 + 10}">${fn()}</g>
      <text x="${cw / 2}" y="${ch - 50}" text-anchor="middle" font-family="Nunito,Arial" font-weight="800" font-size="19" fill="#2b2320">${name}</text>
      <text x="${cw / 2}" y="${ch - 27}" text-anchor="middle" font-family="Nunito,Arial" font-size="14" fill="#7a6e64">${note}</text></g>`;
  });
  const svg = `<svg id="s" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#f6f0e4"/>
  <text x="40" y="66" font-family="Nunito,Arial" font-weight="900" font-size="40" fill="#2b2320">Серия 1 · Реквизит (заттар)</text>
  <text x="40" y="98" font-family="Nunito,Arial" font-size="18" fill="#6d625a">${n} предметов по сценарию «Кошелёк с миллионом»</text>${cells}</svg>`;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: +(process.argv[2] || 1) });
  await p.setContent(`<body style="margin:0">${svg}</body>`);
  await p.evaluate(() => {
    for (const g of document.querySelectorAll('.fit')) {
      const bb = g.getBBox(); const w = +g.dataset.w, h = +g.dataset.h;
      const k = Math.min(w / bb.width, h / bb.height, 3);
      g.setAttribute('transform', `translate(${+g.dataset.x - (bb.x + bb.width / 2) * k},${+g.dataset.y - (bb.y + bb.height / 2) * k}) scale(${k})`);
    }
  });
  await p.screenshot({ path: path.join(__dirname, 'props.png') });
  await b.close();
})();
