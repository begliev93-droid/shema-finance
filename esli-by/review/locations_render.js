// Рендер локаций: каждая 1920×1080 + контакт-лист + пример «Развилки» (Р1 холод / Р2 тепло)
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const LOC = require('../rig/locations');
const out = path.join(__dirname, 'locations'); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const only = process.argv[2];
  for (const [id, name] of LOC.LIST) {
    if (only && only !== id) continue;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">${LOC[id]()}<rect x="0" y="1020" width="1920" height="60" fill="#000" opacity="0.45"/><text x="40" y="1060" font-family="Nunito,Arial" font-weight="900" font-size="30" fill="#fff">${name}</text></svg>`;
    await p.setContent(`<body style="margin:0">${svg}</body>`);
    await p.screenshot({ path: path.join(out, `${id}.png`) });
  }
  if (!only) {
    // развилка
    const L = LOC.busStop();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><defs><clipPath id="l"><rect width="960" height="1080"/></clipPath><clipPath id="r"><rect x="960" width="960" height="1080"/></clipPath></defs>
    <g clip-path="url(#l)">${L}${LOC.grade.r1}</g><g clip-path="url(#r)">${L}${LOC.grade.r2}</g>
    <path d="M960,0 L948,180 L972,330 L950,520 L975,700 L952,880 L962,1080" stroke="#fff" stroke-width="6" fill="none" style="filter:drop-shadow(0 0 12px #fff)"/>
    <text x="480" y="90" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="64" fill="#fff" style="filter:drop-shadow(0 4px 6px #0008)">ОСТАВИЛ</text>
    <text x="1440" y="90" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="64" fill="#fff" style="filter:drop-shadow(0 4px 6px #0008)">ВЕРНУЛ</text></svg>`;
    await p.setContent(`<body style="margin:0">${svg}</body>`);
    await p.screenshot({ path: path.join(out, `00_razvilka.png`) });
  }
  await b.close();
})();
