// Статичные модельные листы персонажей. node build.js → out/*.svg (+ render.js → PNG)
const fs = require('fs');
const path = require('path');
const { OL, SW, shade, P, S, line, ell, limb, bend, headPath, ears, face, resetUid } = require('../rig/svg');
const LOOKS = require('../rig/looks');
let uid = 0;
const FLOOR = 800;

// ---------- тело ----------
function figure(sp) {
  const floor = sp.floor, H = sp.H, cx = sp.cx;
  const ry = sp.ry, rx = sp.rx;
  const top = floor - H;
  const hy = top + ry * (sp.headTop ?? 1.0);
  const chin = hy + ry;
  const sY = chin + (sp.neck ?? 10);
  const shoeH = sp.shoeH ?? 22;
  const hipY = sY + (floor - sY) * (sp.torsoK ?? 0.42);
  const ankle = floor - shoeH;
  const sw = sp.shoulderW, hw = sp.hipW, aw = sp.armW ?? 26;
  const g = { cx, hy, rx, ry, sY, hipY, ankle, floor, sw, hw, top };
  const skin = sp.skin;
  let s = `<g id="${sp.id}">`;

  // тень на полу
  s += `<ellipse cx="${cx}" cy="${floor + 2}" rx="${hw * 0.75 + 12}" ry="7" fill="#000" opacity="0.12"/>`;
  if (sp.backHair) s += sp.backHair(g);

  // ноги/штаны
  const legX = hw / 4 + 1;
  const hemY = hipY + (sp.hem ?? 12);
  const pantsBottom = sp.socks ? ankle - 8 : ankle + 2;
  if (sp.skirt) {
    const sk = sp.skirt;
    for (const sd of [-1, 1]) s += S(limb(cx + sd * legX, hipY, cx + sd * (legX + 1), ankle + 4, 22, 17), sp.legs ?? skin, { k: 4 });
    s += S(`M${P(cx - hw / 2, hipY - 10)} L${P(cx + hw / 2, hipY - 10)} L${P(cx + hw / 2 + sk.flare, hipY + sk.len)} Q${P(cx, hipY + sk.len + 8)} ${P(cx - hw / 2 - sk.flare, hipY + sk.len)} Z`, sk.color, { k: 8 });
  } else {
    const cr = hipY + (ankle - hipY) * 0.16, fl = sp.flare ?? 2;
    const d = `M${P(cx - hw / 2, hipY - 12)} L${P(cx + hw / 2, hipY - 12)} L${P(cx + hw / 2 + fl, pantsBottom)} L${P(cx + 3, pantsBottom)} L${P(cx + 2, cr)} L${P(cx - 2, cr)} L${P(cx - 3, pantsBottom)} L${P(cx - hw / 2 - fl, pantsBottom)} Z`;
    s += S(d, sp.pants, { k: 9 });
    if (sp.cuffs) for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? cx - hw / 2 - fl - 2 : cx + 2, x1 = sd < 0 ? cx - 2 : cx + hw / 2 + fl + 2;
      s += S(`M${P(x0, pantsBottom - 13)} L${P(x1, pantsBottom - 13)} L${P(x1, pantsBottom + 1)} L${P(x0, pantsBottom + 1)} Z`, sp.cuffs, { k: 3 });
    }
    if (sp.pantsSeam) for (const sd of [-1, 1]) s += line(`M${P(cx + sd * (hw / 2 - 6), hipY + 10)} L${P(cx + sd * (hw / 2 - 4), pantsBottom - 16)}`, 1.6, shade(sp.pants, 0.7), 'stroke-dasharray="4 4"');
    if (sp.stripe) for (const sd of [-1, 1]) s += line(`M${P(cx + sd * (hw / 2 - 2), hipY)} L${P(cx + sd * (hw / 2 + fl - 1), pantsBottom - 2)}`, 4, sp.stripe);
  }
  if (sp.socks) for (const sd of [-1, 1]) s += S(`M${P(cx + sd * legX - 12, ankle - 10)} L${P(cx + sd * legX + 12, ankle - 10)} L${P(cx + sd * legX + 13, ankle + 4)} L${P(cx + sd * legX - 13, ankle + 4)} Z`, sp.socks, { k: 2 });
  // обувь
  for (const sd of [-1, 1]) {
    const x = cx + sd * (legX + 2), w = sp.shoeW ?? 34;
    const d = `M${P(x - w / 2, floor)} Q${P(x - w / 2 - 3, floor - shoeH)} ${P(x, floor - shoeH - 2)} Q${P(x + w / 2 + 3, floor - shoeH)} ${P(x + w / 2, floor)} Z`;
    s += S(d, sp.shoes, { k: 4 });
    if (sp.sole) s += S(`M${P(x - w / 2 - 1, floor - 6)} L${P(x + w / 2 + 1, floor - 6)} L${P(x + w / 2, floor)} L${P(x - w / 2, floor)} Z`, sp.sole, { k: 0, sw: 2.4 });
    if (sp.laces) s += line(`M${P(x - 7, floor - shoeH + 6)} l14,0 M${P(x - 7, floor - shoeH + 11)} l14,0`, 2, sp.laces);
  }

  // шея
  s += S(limb(cx, chin - 14, cx, sY + 10, rx * 0.42, rx * 0.46), skin, { k: 4, shadow: shade(skin, 0.78) });
  if (sp.hood) s += S(`M${P(cx - sw * 0.38, sY + 14)} Q${P(cx - sw * 0.42, sY - 22)} ${P(cx, sY - 18)} Q${P(cx + sw * 0.42, sY - 22)} ${P(cx + sw * 0.38, sY + 14)} Z`, sp.hoodC ?? sp.top, { k: 6 });

  // торс
  const belly = sp.belly ?? 0;
  const tD = `M${P(cx - sw / 2, sY + 22)} Q${P(cx - sw / 2, sY)} ${P(cx - sw / 2 + 24, sY - 2)} L${P(cx + sw / 2 - 24, sY - 2)} Q${P(cx + sw / 2, sY)} ${P(cx + sw / 2, sY + 22)}`
    + ` Q${P(cx + hw / 2 + belly, (sY + hemY) / 2 + 20)} ${P(cx + hw / 2 + (sp.hemFlare ?? 4), hemY)} Q${P(cx, hemY + 6)} ${P(cx - hw / 2 - (sp.hemFlare ?? 4), hemY)} Q${P(cx - hw / 2 - belly, (sY + hemY) / 2 + 20)} ${P(cx - sw / 2, sY + 22)} Z`;
  s += S(tD, sp.top, { k: 10 });
  if (sp.torsoExtras) s += sp.torsoExtras(g);

  // руки
  const wristY = sp.wristY ?? hipY + (sp.armLen ?? 14);
  const hands = [];
  for (const sd of [-1, 1]) {
    const x1 = cx + sd * (sw / 2 - aw * 0.35), y1 = sY + aw * 0.5;
    const x2 = cx + sd * (sw / 2 + (sp.armOut ?? 6)), y2 = wristY;
    const qx = (x1 + x2) / 2 + sd * (sp.elbow ?? 9), qy = (y1 + y2) / 2;
    s += S(bend(x1, y1, qx, qy, x2, y2, aw, aw * 0.84), sp.sleeve ?? sp.top, { k: 6 });
    s += line(`M${P(qx - sd * aw * 0.15, qy - 4)} q${-sd * 6},6 ${-sd * 4},14`, 1.8, shade(sp.sleeve ?? sp.top, 0.72));
    if (sp.cuff) s += S(limb(x2, y2 - 8, x2, y2 + 2, aw * 0.9, aw * 0.9), sp.cuff, { k: 2 });
    hands.push([x2, y2 + 10]);
  }
  for (const [i, [x, y]] of hands.entries()) {
    const sd = i === 0 ? -1 : 1, hr = (sp.handR ?? 11);
    if (sp.prop && sd === sp.prop.side) { s += sp.prop.draw(x, y, g); }
    const hand = `M${P(x - hr * 0.85, y - hr * 0.7)} L${P(x + hr * 0.85, y - hr * 0.7)}`
      + ` Q${P(x + hr * 1.15, y + hr * 0.4)} ${P(x + hr * 0.75, y + hr * 1.05)} Q${P(x, y + hr * 1.45)} ${P(x - hr * 0.75, y + hr * 1.05)} Q${P(x - hr * 1.15, y + hr * 0.4)} ${P(x - hr * 0.85, y - hr * 0.7)} Z`;
    const thumb = `M${P(x - sd * hr * 0.7, y - hr * 0.2)} Q${P(x - sd * hr * 1.55, y + hr * 0.1)} ${P(x - sd * hr * 1.0, y + hr * 0.75)} Q${P(x - sd * hr * 0.6, y + hr * 0.6)} ${P(x - sd * hr * 0.6, y + hr * 0.2)} Z`;
    s += S(thumb, skin, { k: 2 }) + S(hand, skin, { k: 3 });
    s += line(`M${P(x - hr * 0.25, y + hr * 0.55)} l0,${hr * 0.5} M${P(x + hr * 0.25, y + hr * 0.55)} l0,${hr * 0.45}`, 1.6, shade(skin, 0.7));
    if (sp.prop && sd === sp.prop.side && sp.prop.front) s += sp.prop.front(x, y, g);
  }

  // голова
  s += ears(g, skin);
  s += S(headPath(cx, hy, rx, ry, sp.jaw), skin, { k: 8, shadow: shade(skin, 0.86) });
  s += face(g, { skin, ...sp.face }, sp.hairC ?? '#333');
  if (sp.frontHair) s += sp.frontHair(g);
  if (sp.acc) s += sp.acc(g);
  s += '</g>';
  return { svg: s, g };
}

// обёртки: look + позиция на листе
const mk = id => (cx, opts = {}) => figure({ ...LOOKS[id], cx, floor: FLOOR, face: { ...LOOKS[id].face, ...(opts.face || {}) } });
const artyom = mk('artyom'), den = mk('den'), igor = mk('igor'), natasha = mk('natasha'), sonya = mk('sonya'), babaValya = mk('babaValya'),
  nikolai = mk('nikolai'), katya = mk('katya'), timur = mk('timur'), abramova = mk('abramova'), semenov = mk('semenov'), vadik = mk('vadik'), liza = mk('liza');

// ================= ЛИСТЫ =================
const CAST = [
  ['Артём', '12 лет · главный герой', artyom, 230],
  ['Дэн', '13 лет · лучший друг', den, 230],
  ['Соня', '6 лет · сестра', sonya, 200],
  ['Наташа', '38 лет · мама, медсестра', natasha, 230],
  ['Игорь', '40 лет · папа, водитель', igor, 250],
  ['Баба Валя', '67 лет · бабушка Дэна', babaValya, 260],
  ['Николай Зуев', '58 лет · хозяин пекарни', nikolai, 270],
  ['Катя Зуева', '26 лет · дочь Николая', katya, 230],
  ['Тимур', '30 лет · пекарь', timur, 260],
  ['Лиза', '12 лет · одноклассница', liza, 220],
  ['Вадик', '20 лет · продавец велосипеда', vadik, 240],
  ['Капитан Абрамова', '45 лет · инспектор ПДН', abramova, 250],
  ['Семёнов', '50 лет · участковый', semenov, 260],
];

function sheet(items, title, opts = {}) {
  resetUid();
  const pad = 60, W = items.reduce((a, it) => a + it[3], 0) + pad * 2, Hh = 960;
  let x = pad, body = '';
  for (const [name, sub, fn, w] of items) {
    const cx = x + w / 2;
    body += fn(cx).svg;
    body += `<text x="${cx}" y="${FLOOR + 50}" text-anchor="middle" font-family="Nunito, 'Segoe UI', Arial, sans-serif" font-weight="800" font-size="24" fill="#2b2320">${name}</text>`;
    body += `<text x="${cx}" y="${FLOOR + 76}" text-anchor="middle" font-family="Nunito, 'Segoe UI', Arial, sans-serif" font-size="15" fill="#6d625a">${sub}</text>`;
    x += w;
  }
  let grid = '';
  for (let y = FLOOR; y > 120; y -= 50) grid += `<line x1="${pad - 20}" x2="${W - pad + 20}" y1="${y}" y2="${y}" stroke="#d9cfbf" stroke-width="1" ${y === FLOOR ? '' : 'stroke-dasharray="3 7"'}/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
<rect width="100%" height="100%" fill="#f6f0e4"/>${grid}
<line x1="${pad - 20}" x2="${W - pad + 20}" y1="${FLOOR}" y2="${FLOOR}" stroke="#bfb19c" stroke-width="2"/>
<text x="${pad}" y="70" font-family="Nunito, 'Segoe UI', Arial, sans-serif" font-weight="900" font-size="40" fill="#2b2320">${title}</text>
<text x="${pad}" y="104" font-family="Nunito, 'Segoe UI', Arial, sans-serif" font-size="18" fill="#6d625a">${opts.sub ?? ''}</text>
${body}</svg>`;
}

// лист эмоций: только головы
function headsSheet(fn, name, emos, y0, y1) {
  resetUid();
  const cell = 260, W = cell * emos.length + 80, ch = y1 - y0, Hh = ch + 140;
  let body = '';
  emos.forEach(([label, face], i) => {
    const cx = 40 + cell * i + cell / 2;
    const { svg } = fn(cx, { face });
    body += `<g transform="translate(0,${80 - y0})"><g clip-path="url(#hc)">${svg}</g></g>`;
    body += `<text x="${cx}" y="${80 + ch + 36}" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-weight="800" font-size="22" fill="#2b2320">${label}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
<defs><clipPath id="hc"><rect x="0" y="${y0}" width="${W}" height="${ch}" rx="24"/></clipPath></defs>
<rect width="100%" height="100%" fill="#f6f0e4"/>
<text x="40" y="50" font-family="Nunito, Arial, sans-serif" font-weight="900" font-size="30" fill="#2b2320">${name} — эмоции</text>
${body}</svg>`;
}

const out = path.join(__dirname, 'out');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'cast_main.svg'), sheet(CAST.slice(0, 9), '«Если бы ты поступил иначе» · Серия 1 · Главные герои', { sub: 'Модельный лист в масштабе: рост относительно друг друга. Линии сетки — шаг 50 px.' }));
fs.writeFileSync(path.join(out, 'cast_episode.svg'), sheet(CAST.slice(9), 'Серия 1 · Эпизодические персонажи', { sub: 'Лиза, Вадик, капитан Абрамова, участковый Семёнов' }));

const EMO_ART = [
  ['Мечтает', { brow: 'up', mouth: 'smile', look: 0.5 }],
  ['Радость', { brow: 'up', mouth: 'grin' }],
  ['Испуг', { brow: 'sad', mouth: 'open', er: 17 }],
  ['Вина', { brow: 'sad', mouth: 'sad', look: -0.8 }],
  ['Решимость', { brow: 'angry', mouth: 'flat' }],
];
const EMO_DEN = [
  ['Хитрый', { brow: 'sly', mouth: 'smirk', look: 0.6 }],
  ['Уговаривает', { brow: 'up', mouth: 'grin' }],
  ['Злится', { brow: 'angry', mouth: 'flat' }],
  ['Попался', { brow: 'sad', mouth: 'open', look: -0.6 }],
  ['Стыд', { brow: 'sad', mouth: 'sad', look: -1 }],
];
fs.writeFileSync(path.join(out, 'emo_artyom.svg'), headsSheet(artyom, 'Артём', EMO_ART, 300, 560));
fs.writeFileSync(path.join(out, 'emo_den.svg'), headsSheet(den, 'Дэн', EMO_DEN, 280, 540));
console.log('ok');
