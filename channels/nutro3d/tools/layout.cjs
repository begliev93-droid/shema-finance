// Сборка аватара, баннера и обложек из рендеров. node layout.cjs <папка рендеров> <папка вывода>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [R, O] = process.argv.slice(2);
const img = n => 'data:image/png;base64,' + fs.readFileSync(path.join(R, n + '.png')).toString('base64');
const css = `*{margin:0;box-sizing:border-box}body{font-family:'Inter Display',Inter;color:#fff;overflow:hidden;position:relative;background:#04121c}
img{position:absolute}.bg{position:absolute;inset:0}.h{font-weight:900;letter-spacing:-.03em;line-height:.95}.c{color:#ff5a4d}.t{color:#3fe0f0}`;
// мягкие «клетки» в глубине фона
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const cells = (W, H, n) => Array.from({ length: n }, () => { const d = 20 + rnd() * W * .07, b = 2 + rnd() * 14, r = rnd() < .5;
  return `<i style="position:absolute;left:${rnd() * W}px;top:${rnd() * H}px;width:${d}px;height:${d}px;border-radius:50%;filter:blur(${b}px);opacity:${.12 + rnd() * .22};background:radial-gradient(circle,transparent 25%,${r ? '#c22d2d' : '#1595a8'} 75%)"></i>`; }).join('');
const glow = (x, y, a = '#0e5a70') => `<div class="bg" style="background:radial-gradient(circle at ${x} ${y},${a} 0,#072a3b 32%,#04121c 72%)"></div>`;
const pages = {
  avatar_800: [800, 800, `${glow('50%', '48%', '#148aa0')}<img src="${img('avatar')}" style="width:900px;left:-44px;top:-34px;filter:brightness(1.15) drop-shadow(0 0 34px #19d3ea99)">`],
  'banner_2560x1440': [2560, 1440, `${glow('50%', '50%')}${cells(2560, 1440, 46)}
    <img src="${img('brain')}" style="height:1010px;left:-20px;top:215px;filter:brightness(1.55) saturate(1.45) drop-shadow(0 0 40px #ff5a4d55)">
    <img src="${img('avatar')}" style="height:560px;left:450px;top:432px;filter:drop-shadow(0 0 40px #19d3ea66)">
    <img src="${img('body')}" style="height:1090px;left:1836px;top:405px;filter:drop-shadow(0 0 50px #19d3ea55)">
    <div style="position:absolute;left:975px;top:560px;width:960px">
      <div class="h" style="font-size:186px;white-space:nowrap">НУТРО <span class="t">3D</span></div>
      <div style="font-size:44px;white-space:nowrap;font-weight:700;line-height:1.2;margin-top:26px">Что происходит внутри тебя прямо сейчас</div>
      <div style="font-size:36px;font-weight:600;color:#9cc9d6;margin-top:22px">3D-анатомия простыми словами</div></div>`],
};
const cover = (im, st, top, big, sub) => [1080, 1920, `${glow('50%', '42%')}${cells(1080, 1920, 20)}<img src="${img(im)}" style="${st};filter:${im === 'brain' ? 'brightness(1.55) saturate(1.45)' : 'brightness(1.15)'} drop-shadow(0 0 50px #19d3ea66)">
  <div class="bg" style="background:linear-gradient(#04121ce6 0,#04121c00 32%,#04121c00 56%,#04121ccc 78%)"></div>
  <div style="position:absolute;left:70px;right:70px;top:165px;text-align:center;font-size:76px;font-weight:800">${top}</div>
  <div class="h" style="position:absolute;left:50px;right:50px;top:1180px;text-align:center;font-size:138px;text-shadow:0 6px 30px #000a">${big}</div>
  <div style="position:absolute;left:70px;right:70px;top:1340px;text-align:center;font-size:76px;font-weight:800">${sub}</div>`];
pages.cover_1_mozg = cover('brain', 'height:2050px;left:-36px;top:-250px', 'Что будет с твоим', '<span class="c">МОЗГОМ</span>', 'если не спать 24 часа?');
pages.cover_3_serdce = cover('avatar', 'height:1330px;left:-125px;top:130px', 'Почему холодная вода', '<span class="t">ТОРМОЗИТ</span>', 'твоё сердце?');
pages.cover_2_palec = cover('hand', 'height:1750px;left:48px;top:-310px', 'Проверь на себе:', 'ЭТОТ <span style="color:#ffb02e">ПАЛЕЦ</span>', 'ты не поднимешь');
(async () => { const b = await chromium.launch();
  await Promise.all(Object.entries(pages).map(async ([n, [w, h, html]]) => { const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(`<style>${css}</style>${html}`); const jpg = n !== 'avatar_800';
    await p.screenshot({ path: `${O}/${n}.${jpg ? 'jpg' : 'png'}`, ...(jpg ? { type: 'jpeg', quality: 92 } : {}) }); }));
  await b.close(); })();
