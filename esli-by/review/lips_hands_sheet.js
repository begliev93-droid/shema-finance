const { chromium } = require('playwright'); const path = require('path');
const L = require('../rig/looks'); const { place, handSVG, HANDS, skeleton } = require('../rig/puppet'); const M = require('../rig/motion');
(async () => {
  const vis = [['rest', 'тыныш'], ['A', 'А, Я'], ['O', 'О, Ё'], ['U', 'У, Ю'], ['E', 'Э, Е'], ['I', 'И, Ы'], ['M', 'М, Б, П'], ['F', 'Ф, В'], ['L', 'Л, Д, Т, Н'], ['S', 'С, З, Ш, Ж, Ц, Ч'], ['R', 'Р, К, Г, Х']];
  let s = '<text x="40" y="60" font-family="Nunito,Arial" font-weight="900" font-size="38" fill="#2b2320">Ерін пішіндері (виземы) · Артём және Николай</text>';
  vis.forEach(([v, lab], i) => {
    for (const [row, id] of [[0, 'artyom'], [1, 'nikolai']]) {
      const lk = L[id], p = M.stand(lk); p.face = { vis: v, expr: 'neutral' }; p.turn = 0.3;
      const c = place(lk, p, 0, 0, 1, 1); const h = c.r.joints.hc;
      const x = 110 + i * 170, y = 190 + row * 230;
      const inner = `<svg xmlns="http://www.w3.org/2000/svg" width="224" height="224" viewBox="${h[0]-72} ${h[1]-64} 144 144"><clipPath id="cc"><circle cx="${h[0]}" cy="${h[1]+8}" r="70"/></clipPath><g clip-path="url(#cc)"><rect x="${h[0]-80}" y="${h[1]-80}" width="160" height="170" fill="#fff6e6"/>${c.all}</g></svg>`;
      s += `<image x="${x-75}" y="${y-110}" width="150" height="150" href="data:image/svg+xml;base64,${Buffer.from(inner).toString('base64')}"/>`;
    }
    s += `<text x="${110 + i * 170}" y="${190 + 460 - 70 + 40}" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="22" fill="#2b2320">${v === 'rest' ? '—' : v}</text><text x="${110 + i * 170}" y="${190 + 460 - 70 + 66}" text-anchor="middle" font-family="Nunito,Arial" font-size="16" fill="#6d625a">${lab}</text>`;
  });
  s += '<text x="40" y="760" font-family="Nunito,Arial" font-weight="900" font-size="38" fill="#2b2320">Қол пішіндері (саусақтар)</text>';
  const names = { relaxed: 'бос', open: 'ашық', wave: 'бұлғау', fist: 'жұдырық', point: 'көрсету', grip: 'ұстау', pinch: 'шымшу', thumbsUp: 'бас бармақ', flat: 'тегіс', claw: 'абдырау', peace: 'екі саусақ' };
  Object.keys(HANDS).forEach((k, i) => { const x = 110 + i * 170; s += `<g transform="translate(${x},800) scale(4.2)">${handSVG('#f6c9a4', 18, k, { palm: -1 })}</g><text x="${x}" y="1040" text-anchor="middle" font-family="Nunito,Arial" font-weight="800" font-size="20" fill="#2b2320">${names[k]}</text>`; });
  const W = 110 + 11 * 170, H = 1080;
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5 });
  await pg.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#f6f0e4"/>${s}</svg></body>`);
  await pg.screenshot({ path: path.join(__dirname, 'lips_hands.png') }); await b.close();
})();
