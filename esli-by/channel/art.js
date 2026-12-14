// Оформление YouTube-канала: превью серии 1, баннер, аватар.
// node art.js → channel/out/*.png|jpg
const fs = require('fs'), path = require('path');
const E = require('../episodes/ep01/film/engine');
const K = require('../episodes/ep01/film/kit');
const { PR, M, W, H, split, renderScene, gradeDefs, handTo, toLocal, lookOf, crackLine } = E;
const { holdFront, ride, floured, flourCloud, rain, sacks, moneySnow } = K;
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const at = (x, y, s, svg, f = 1) => `<g transform="translate(${x},${y}) scale(${s * f},${s})">${svg}</g>`;
const F0 = { say: [], marks: {}, dur: 10 };
const FONT = `font-family="Nunito,Arial Black,Arial" font-weight="900"`;
const txt = (x, y, s, size, fill, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor ?? 'middle'}" ${FONT} font-size="${size}" fill="${fill}" stroke="${o.stroke ?? '#0c0a14'}" stroke-width="${o.sw ?? size * 0.16}" paint-order="stroke" letter-spacing="${o.ls ?? 1}" ${o.rot ? `transform="rotate(${o.rot} ${x} ${y})"` : ''}>${s}</text>`;

// ЛЕВО: «ОСТАВИЛ» — Артём на «Шторме» под дождём, с пачкой денег, испуган
const left = (cam, snow = true) => ({ loc: 'street', grade: 'r1', fade: 2, cast: { artyom: { x: 700, y: 1005, sc: 1.1, f: 1, exprLock: 'fear' } },
  act(t, S) { ride(S, 'artyom', PR.bikeStorm, 700, 1005, 1.0, 1, 0, { moving: false }); const a = S.cast.artyom; a.look = 1; a.lookY = 0;
    holdFront(S, 'artyom', PR.cash(), { sc: 1.0, fwd: 0.55, down: 0.4, side: 'far' });
    S.fx += rain(1.3, [0, 0, W, H], 160, 2, 0.6) + (snow ? moneySnow(1.2, 0, 620, 120, 20) : ''); }, cam });
// ПРАВО: «ВЕРНУЛ» — Артём в муке на мешках, кошелёк в руках, улыбается
const right = (cam) => ({ loc: 'bakeryShop', locOpt: { counter: false }, grade: 'r2', cast: { artyom: { x: 1240, y: 1010, sc: 1.0, f: -1, pose: 'sit', seat: 130, exprLock: 'happy' } },
  layers: [{ z: 1005, svg: at(1250, 1015, 1.1, sacks()) }],
  act(t, S) { const a = S.cast.artyom; a.look = -1; holdFront(S, 'artyom', PR.wallet({}), { both: true, sc: 1.1, fwd: 0.5, down: 0.7 }); S.fx += floured(a.x, a.y - 250, 1.0); }, cam });
const scene = (L_, R_, bx = 960) => gradeDefs + split(L_, R_, 0, F0, bx, { id: 'x', grow: 1, glow: 1 });

const pages = {
  // превью 1280×720 (рисуем в 1920×1080 и масштабируем)
  thumb_A: { w: 1920, h: 1080, scale: 1280 / 1920, svg: () => scene(left([700 + 480 / 2.0, 640, 2.0])  && left([940, 640, 2.0]), right([1000, 690, 2.0])) +
    `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#vgT)"/>` +
    `<defs><radialGradient id="vgT"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient></defs>` +
    txt(480, 160, 'ОСТАВИЛ', 120, '#9fc8ff', { ls: 4 }) + txt(1440, 160, 'ВЕРНУЛ', 120, '#ffd27a', { ls: 4 }) +
    txt(960, 1010, 'КОШЕЛЁК С МИЛЛИОНОМ', 112, '#fff', { ls: 2 }) },
  thumb_B: { w: 1920, h: 1080, scale: 1280 / 1920, svg: () => scene(left([940, 620, 1.7]), right([1000, 660, 1.7])) +
    txt(960, 170, 'ВЕРНУТЬ ИЛИ ОСТАВИТЬ?', 118, '#fff') + `<g transform="rotate(-6 960 930)"><rect x="640" y="850" width="640" height="150" rx="20" fill="#e2433b" stroke="#0c0a14" stroke-width="8"/>${txt(960, 960, '1 000 000 ₽', 104, '#fff', { sw: 0, stroke: 'none' })}</g>` },
  thumb_C: { w: 1920, h: 1080, scale: 1280 / 1920, svg: () => scene(left([940, 600, 2.4]), right([1020, 640, 2.4])) +
    txt(960, 990, 'ДВЕ ВЕРСИИ ОДНОЙ ЖИЗНИ', 104, '#fff') },
  // аватар 800×800
  avatar: { w: 800, h: 800, scale: 1, svg: () => {
    const h = K.headLocal('artyom'); const hy = 1000 + h[1] * 1.0;
    const mk = (grade, expr, fade) => ({ loc: grade === 'r1' ? 'street' : 'bakeryShop', locOpt: { counter: false }, grade, fade, cast: { artyom: { x: 960, y: 1000, sc: 1.0, f: 1, exprLock: expr } }, act(t, S) { S.cast.artyom.look = 0; S.cast.artyom.lookY = 0; }, cam: [960, hy + 40, 3.0] });
    const sc = scene(mk('r1', 'fear', 2), mk('r2', 'happy'));
    return `<svg x="0" y="0" width="800" height="800" viewBox="420 0 1080 1080">${sc}</svg>`; } },
  // баннер 2560×1440, безопасная зона 1546×423 по центру
  banner: { w: 2560, h: 1440, scale: 1, svg: () => {
    const L1 = left([700, 560, 1.0], false), R1 = right([1240, 560, 1.0]);
    const crack = `<svg x="0" y="0" width="2560" height="1440" viewBox="320 0 1280 1080" preserveAspectRatio="none">${crackLine(960, 0, 1, 1)}</svg>`;
    return `<svg x="0" y="0" width="1280" height="1440" viewBox="300 0 960 1080">${gradeDefs}${renderScene(L1, 0, F0)}</svg>` +
      `<svg x="1280" y="0" width="1280" height="1440" viewBox="800 0 960 1080">${renderScene(R1, 0, F0)}</svg>` + crack +
      `<rect x="0" y="508" width="2560" height="424" fill="#0b0a10" opacity="0.5"/>` +
      txt(1280, 690, 'РАЗВИЛКА', 170, '#fffaf0', { ls: 14 }) +
      txt(1280, 790, 'мультсериал о выборе, который меняет всё', 58, '#ffe9b0', { sw: 8 }) +
      txt(900, 880, 'ОСТАВИЛ', 46, '#9fc8ff', { sw: 7, ls: 6 }) + txt(1660, 880, 'ВЕРНУЛ', 46, '#ffd27a', { sw: 7, ls: 6 }); } },
};

(async () => {
  const { chromium } = require('playwright'); const b = await chromium.launch();
  const only = process.argv[2];
  for (const [name, p] of Object.entries(pages)) {
    if (only && name !== only) continue;
    const page = await b.newPage({ viewport: { width: p.w, height: p.h }, deviceScaleFactor: p.scale });
    await page.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}">${p.svg()}</svg></body>`);
    const f = path.join(OUT, name + (name.startsWith('thumb') ? '.jpg' : '.png'));
    await page.screenshot({ path: f, type: name.startsWith('thumb') ? 'jpeg' : 'png', quality: name.startsWith('thumb') ? 92 : undefined });
    console.log(f); await page.close();
  }
  await b.close();
})();
