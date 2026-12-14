// Локации серии 1 (фоны 1920×1080). Пол/линия стояния персонажей — FLOOR.
const { OL, shade, tint, P, S, line, ell, cloud, rng } = require('./svg');
const PR = require('./props');

const W = 1920, H = 1080;
const sw = 2.6; // фоны — тоньше контур, чем у персонажей
const R = (x, y, w, h, fill, o = {}) => {
  const r = o.r ?? 0;
  const d = `M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} L${x},${y + r} Q${x},${y} ${x + r},${y} Z`;
  return S(d, fill, { k: o.k ?? 0, sw: o.sw ?? sw, noStroke: o.ns });
};
const T = (x, y, s, size, fill, o = {}) => `<text x="${x}" y="${y}" font-family="${o.font ?? "Nunito, Arial, sans-serif"}" font-size="${size}" font-weight="${o.w ?? 900}" fill="${fill}" text-anchor="${o.a ?? 'middle'}" ${o.extra ?? ''}>${s}</text>`;
const grad = (id, stops, vertical = true) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
const at = (x, y, s, svg, flip = 1) => `<g transform="translate(${x},${y}) scale(${s * flip},${s})">${svg}</g>`;

// окно дома
function win(x, y, w, h, o = {}) {
  let s = R(x - 6, y - 6, w + 12, h + 12, o.frameOut ?? '#e9e2d4');
  s += R(x, y, w, h, o.glass ?? '#9cc6dd');
  if (o.lit) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.lit}" opacity="0.85"/>`;
  s += line(`M${x + w / 2},${y} L${x + w / 2},${y + h} M${x},${y + h * 0.38} L${x + w},${y + h * 0.38}`, 3, o.frame ?? '#f6f2ea');
  s += `<path d="M${x + 6},${y + h - 8} L${x + w * 0.4},${y + 8}" stroke="#fff" stroke-width="5" opacity="0.35"/>`;
  if (o.curtain) s += `<path d="M${x},${y} Q${x + w * 0.2},${y + h * 0.5} ${x + 4},${y + h} L${x},${y + h} Z" fill="${o.curtain}" opacity="0.9"/>`;
  return s;
}
function tree(x, y, s, c = '#e0a43a', seed = 1) {
  const r = rng(seed);
  const pts = Array.from({ length: 7 }, (_, i) => [x + (r() - 0.5) * 120 * s, y - 180 * s - r() * 110 * s, (50 + r() * 34) * s]);
  return S(`M${x - 10 * s},${y} L${x - 7 * s},${y - 150 * s} L${x + 7 * s},${y - 150 * s} L${x + 10 * s},${y} Z`, '#6b4a33', { k: 2, sw }) + cloud(pts, c, { shk: 0.85 });
}
function sky(top = '#9fd2f0', bot = '#e9f5fb', id = 'sky') { return grad(id, [[0, top], [1, bot]]) + `<rect width="${W}" height="${H}" fill="url(#${id})"/>`; }
function clouds(seed = 3) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < 4; i++) { const x = 150 + i * 480 + r() * 120, y = 90 + r() * 90; s += `<g opacity="0.9">${cloud([[x, y, 34], [x + 40, y - 18, 40], [x + 85, y, 32], [x + 40, y + 8, 30]], '#ffffff', { shk: 0.93 })}</g>`; }
  return s;
}
function sidewalk(y0 = 860, c = '#cfc6b8') {
  let s = `<rect x="0" y="${y0}" width="${W}" height="${H - y0}" fill="${c}"/>`;
  for (let x = 0; x < W; x += 120) s += line(`M${x},${y0} L${x - 40},${H}`, 2, shade(c, 0.85));
  s += line(`M0,${y0} L${W},${y0}`, 3, shade(c, 0.7));
  return s;
}
function road(y0, h, c = '#55585f') {
  let s = `<rect x="0" y="${y0}" width="${W}" height="${h}" fill="${c}"/>`;
  for (let x = 40; x < W; x += 200) s += `<rect x="${x}" y="${y0 + h / 2 - 4}" width="110" height="8" fill="#f1f1f1" opacity="0.85"/>`;
  return s + line(`M0,${y0} L${W},${y0} M0,${y0 + h} L${W},${y0 + h}`, 5, '#9a9da3');
}
function brickWall(x, y, w, h, c) {
  let s = R(x, y, w, h, c);
  for (let yy = y + 26; yy < y + h; yy += 26) s += line(`M${x},${yy} L${x + w},${yy}`, 1.4, shade(c, 0.86));
  return s;
}
function floorWood(y0, c = '#b98a5a') {
  let s = `<rect x="0" y="${y0}" width="${W}" height="${H - y0}" fill="${c}"/>`;
  for (let i = 0; i < 6; i++) { const y = y0 + (H - y0) * (i / 6) ** 1.4; s += line(`M0,${y} L${W},${y}`, 1.6, shade(c, 0.85)); }
  for (let x = -400; x < W + 400; x += 160) s += line(`M${W / 2 + (x - W / 2) * 0.55},${y0} L${x},${H}`, 1.4, shade(c, 0.88));
  return s;
}
function wallpaper(y1, c, pat) {
  let s = `<rect x="0" y="0" width="${W}" height="${y1}" fill="${c}"/>`;
  if (pat) for (let x = 30; x < W; x += 90) for (let y = 30; y < y1; y += 90) s += `<circle cx="${x + ((y / 90) % 2) * 45}" cy="${y}" r="6" fill="${pat}" opacity="0.5"/>`;
  return s;
}
const baseboard = (y, c = '#8a6a4a') => R(-5, y - 14, W + 10, 20, c);
const lamp = (x, y, c = '#fff3c4', glow = true) => line(`M${x},0 L${x},${y - 20}`, 3) + S(`M${x - 40},${y} L${x + 40},${y} L${x + 22},${y - 30} L${x - 22},${y - 30} Z`, '#3a3a3a', { k: 2, sw }) + (glow ? `<ellipse cx="${x}" cy="${y + 200}" rx="280" ry="260" fill="${c}" opacity="0.18"/>` : '');

// ======================= ЛОКАЦИИ =======================
const LOC = {};

// 1. Улица Садовая: школа, «ВелоМир», через дорогу — пекарня «Зуевы» и банк
LOC.street = () => {
  let s = sky() + clouds(4);
  // дальний план (через дорогу): банк, пекарня
  s += brickWall(60, 330, 520, 330, '#c9b8a2') + T(320, 380, 'БАНК', 34, '#2f5c95') + win(120, 420, 110, 130) + win(270, 420, 110, 130) + win(420, 420, 110, 130) + R(250, 580, 140, 80, '#2f5c95');
  s += brickWall(640, 360, 460, 300, '#e8c9a0') + R(640, 360, 460, 70, '#7a2420') + T(870, 410, 'ЗУЕВЫ · Хлеб как дома', 30, '#fff3d6', { font: 'Georgia,serif', w: 700 });
  s += S('M650,430 L1090,430 L1070,470 L670,470 Z', '#c0392b', { sw }) + [0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${670 + i * 58}" y="430" width="29" height="40" fill="#f6efe2" opacity="0.9"/>`).join('');
  s += win(680, 490, 170, 140, { lit: '#ffe2a6' }) + R(900, 500, 90, 160, '#7a4a2a') + win(1010, 490, 70, 120, {});
  s += brickWall(1150, 300, 700, 360, '#b8c7cf') + win(1200, 360, 100, 110) + win(1340, 360, 100, 110) + win(1480, 360, 100, 110) + win(1620, 360, 100, 110) + win(1760, 360, 60, 110);
  s += sidewalk(660, '#bdb5a8').replace(`height="${H - 660}"`, 'height="40"');
  s += road(700, 150);
  // ближний план: веломагазин и край школы
  s += sidewalk(850);
  s += tree(140, 870, 1.2, '#e8a33a', 5) + tree(1820, 870, 1.1, '#d9832f', 9);
  s += R(560, 520, 820, 360, '#f4f1ea', { k: 0 }) + R(560, 500, 820, 70, '#2a7d8f') + T(970, 550, 'ВЕЛОМИР', 46, '#fff');
  s += R(600, 600, 560, 260, '#cfe6f2') + `<rect x="600" y="600" width="560" height="260" fill="#fff" opacity="0.25"/>`;
  s += at(880, 830, 1.1, PR.bikeStorm().svg) + at(1060, 655, 0.9, PR.priceTag());
  s += `<path d="M620,850 L760,610" stroke="#fff" stroke-width="12" opacity="0.35"/><path d="M700,850 L820,640" stroke="#fff" stroke-width="6" opacity="0.3"/>`;
  s += R(1190, 640, 150, 220, '#2a7d8f') + win(1210, 660, 110, 100, {});
  return s;
};

// 2. Остановка «Садовая»
LOC.busStop = () => {
  let s = sky('#a9cfe6', '#eef6fa', 'sky2') + clouds(8);
  s += brickWall(0, 260, 760, 600, '#d8cbb6') + R(60, 300, 640, 80, '#2a9d6a') + T(380, 355, '+ АПТЕКА', 52, '#fff');
  s += win(90, 420, 260, 220, { lit: '#e6f7ef' }) + win(420, 420, 260, 220, { lit: '#e6f7ef' }) + R(300, 680, 160, 180, '#2a9d6a');
  s += at(700, 300, 1.2, PR.cctv({ wire: true }), -1);
  s += brickWall(780, 320, 1140, 540, '#c3ccd4');
  for (let i = 0; i < 6; i++) s += win(830 + i * 180, 380, 110, 130) + win(830 + i * 180, 580, 110, 130);
  s += road(860, 220);
  s += `<rect x="0" y="840" width="${W}" height="30" fill="#a9a196"/>`;
  // павильон остановки
  s += R(980, 440, 16, 410, '#6c7480') + R(1560, 440, 16, 410, '#6c7480');
  s += S('M950,430 L1610,430 L1590,470 L970,470 Z', '#3a7bd5', { sw }) + T(1280, 461, 'САДОВАЯ', 26, '#fff');
  s += `<rect x="996" y="470" width="564" height="300" fill="#cfe6f2" opacity="0.35" stroke="${OL}" stroke-width="2"/>`;
  s += R(1440, 520, 90, 120, '#fff') + T(1485, 560, '7', 40, '#3a7bd5') + T(1485, 600, '23 · 41', 18, '#333');
  s += at(1170, 860, 1.25, PR.bench()) + at(1150, 875, 1.3, PR.puddle());
  return s;
};

// 3. Гаражи (вечер)
LOC.garages = () => {
  let s = sky('#4b3a7a', '#f08a5d', 'sky3');
  s += `<circle cx="1500" cy="560" r="90" fill="#ffcf7a" opacity="0.9"/>`;
  s += S('M0,620 L300,560 L620,600 L980,540 L1400,590 L1920,560 L1920,700 L0,700 Z', '#3b2f5e', { sw: 0 });
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * 310, c = ['#6f6a7e', '#7d6f68', '#5f6e7e', '#7a7468', '#666a7a', '#7e7064'][i];
    s += R(x, 520, 290, 340, c) + S(`M${x - 10},520 L${x + 300},520 L${x + 290},500 L${x},500 Z`, shade(c, 0.7), { sw });
    s += R(x + 30, 580, 230, 280, shade(c, 0.85)) + Array.from({ length: 8 }, (_, k) => line(`M${x + 30},${600 + k * 32} L${x + 260},${600 + k * 32}`, 2, shade(c, 0.7))).join('');
    s += T(x + 145, 560, `№ ${14 + i}`, 20, '#f3e6d0');
  }
  s += R(1290, 420, 300, 70, '#1b1530', { r: 10 }) + T(1440, 468, 'ШИНОМОНТАЖ', 34, '#ff4fd8', { extra: 'style="filter:drop-shadow(0 0 8px #ff4fd8)"' });
  s += `<rect x="0" y="860" width="${W}" height="220" fill="#4a4550"/>` + `<ellipse cx="600" cy="960" rx="160" ry="16" fill="#7aa0c9" opacity="0.5"/>`;
  for (let i = 0; i < 4; i++) s += at(200 + i * 70, 880, 0.9, `<ellipse rx="34" ry="34" fill="#222" stroke="${OL}" stroke-width="3"/><ellipse rx="14" ry="14" fill="#555"/>`);
  return s;
};

// 4. Кухня хрущёвки
LOC.kitchen = (o = {}) => {
  let s = wallpaper(780, '#e9dfc0', '#c9b98a');
  s += R(0, 380, W, 400, '#d6e4e0') + Array.from({ length: 24 }, (_, i) => line(`M${i * 80},380 L${i * 80},780`, 1.4, '#b9cbc6')).join('') + Array.from({ length: 5 }, (_, i) => line(`M0,${380 + i * 80} L${W},${380 + i * 80}`, 1.4, '#b9cbc6')).join('');
  s += win(760, 120, 380, 300, { glass: '#bfe0f2', curtain: '#f2b8b0' });
  s += R(80, 120, 420, 200, '#f4efe6', { k: 4 }) + line('M290,120 L290,320', 2) + R(100, 330, 380, 20, '#cdbba0');
  s += R(1300, 420, 560, 360, '#f4efe6', { k: 6 }) + R(1300, 400, 560, 30, '#cdbba0') + line('M1580,430 L1580,780', 2) + `<circle cx="1560" cy="600" r="6" fill="#999"/><circle cx="1600" cy="600" r="6" fill="#999"/>`;
  s += R(1340, 300, 170, 100, '#ececec') + `<circle cx="1385" cy="350" r="18" fill="#333"/><circle cx="1465" cy="350" r="18" fill="#333"/>` + at(1650, 398, 1, PR.pot());
  s += R(140, 380, 220, 150, '#2b2b30', { r: 8 }) + R(152, 392, 196, 120, '#5a7a9a') + T(250, 460, '', 10, '#fff') + R(220, 530, 60, 20, '#2b2b30');
  s += floorWood(780, '#a36d4a');
  // стол с клеёнкой в клетку
  if (o.table !== false) s += LOC.parts.kitchenTable();
  s += at(950, 140, 0.9, PR.clock({ h: 7, m: 20 })).replace('Зуевы', '');
  return s;
};

// 5. Прихожая с антресолью
LOC.hall = () => {
  let s = wallpaper(800, '#d7c9a8', '#b8a57c');
  s += R(80, 60, 700, 170, '#c9a678', { k: 4 }) + line('M430,60 L430,230', 2.4) + `<circle cx="410" cy="150" r="6" fill="#6b4a33"/><circle cx="450" cy="150" r="6" fill="#6b4a33"/>` + T(430, 50, 'антресоль', 18, '#7a6a52', { w: 700 });
  s += R(900, 160, 360, 640, '#8a5a35', { k: 6 }) + `<circle cx="1220" cy="500" r="10" fill="#d9b56a" stroke="${OL}" stroke-width="2"/>` + R(1040, 300, 80, 16, '#6b4a33');
  s += R(1380, 220, 380, 20, '#6b4a33') + [1420, 1520, 1620, 1720].map(x => line(`M${x},240 L${x},270`, 4)).join('');
  s += S('M1400,262 Q1380,420 1420,560 L1520,560 Q1540,400 1500,262 Z', '#cdb48e', { k: 6, sw }) + S('M1590,262 Q1570,450 1600,620 L1700,620 Q1720,420 1680,262 Z', '#4f6a8a', { k: 6, sw });
  s += R(120, 360, 300, 420, '#d9d0c0', { k: 4 }) + R(140, 380, 260, 380, '#bcd6e6') + `<path d="M180,740 L360,420" stroke="#fff" stroke-width="10" opacity="0.4"/>`;
  s += baseboard(800) + floorWood(800, '#8f5e3f');
  s += R(1380, 880, 360, 30, '#6b4a33', { r: 6 }) + [1420, 1500, 1580].map((x, i) => at(x, 880, 0.9, `<path d="M-20,0 Q-24,-24 0,-26 Q26,-24 30,0 Z" fill="${['#9a5a2e', '#4a4a55', '#e2433b'][i]}" stroke="${OL}" stroke-width="3"/>`)).join('');
  return s;
};

// 6. Комната Артёма ночью
LOC.roomNight = () => {
  let s = wallpaper(800, '#2e3a5c', '#3d4b70');
  s += win(1300, 140, 380, 340, { glass: '#18213d', curtain: '#4a5a8a', frameOut: '#5a6890', frame: '#7a88b0' });
  s += `<circle cx="1560" cy="230" r="26" fill="#f4f0d0" opacity="0.9"/>`;
  s += `<path d="M1300,480 L800,1080 L1350,1080 L1680,480 Z" fill="#fff6c8" opacity="0.08"/>`;
  s += R(100, 120, 420, 320, '#3a4870') + T(310, 220, 'ПЛАН', 22, '#9fb0d8') + line('M140,260 L480,260 M140,300 L420,300', 4, '#5a6890');
  s += R(560, 260, 260, 340, '#3a4870', { k: 4 }) + [300, 380, 460, 540].map(y => R(570, y, 240, 8, '#2a3558')).join('');
  s += floorWood(800, '#3d3550');
  s += R(80, 640, 760, 120, '#4a5a8a', { r: 20, k: 6 }) + R(60, 560, 60, 220, '#3a3050') + R(100, 600, 200, 80, '#e9eef8', { r: 30 }) + S('M260,620 Q500,600 820,640 L820,700 L260,700 Z', '#6a7ab0', { sw, k: 4 });
  return s;
};

// 7. Двор многоэтажек (вдали — закрытая пекарня)
LOC.yard = () => {
  let s = sky('#b8d6ea', '#f0f6fa', 'sky7') + clouds(12);
  for (let b = 0; b < 3; b++) {
    const x = b * 650 - 40, c = ['#d9d2c4', '#c8d0d8', '#d8cdc0'][b];
    s += R(x, 140, 600, 620, c);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) s += win(x + 40 + k * 112, 180 + r * 112, 70, 80, { lit: (r * 5 + k + b) % 7 === 0 ? '#ffe2a6' : null });
  }
  s += R(1300, 520, 380, 240, '#e8c9a0') + R(1300, 520, 380, 50, '#7a2420') + T(1490, 556, 'ЗУЕВЫ', 28, '#fff3d6', { font: 'Georgia,serif', w: 700 }) + R(1440, 610, 90, 150, '#7a4a2a') + at(1485, 660, 0.35, PR.closedSign());
  s += `<rect x="0" y="760" width="${W}" height="320" fill="#9fae86"/>` + `<path d="M0,860 Q960,820 1920,870 L1920,1080 L0,1080 Z" fill="#c2b8a6"/>`;
  s += R(300, 600, 14, 260, '#5a6170') + R(560, 600, 14, 260, '#5a6170') + R(296, 596, 282, 14, '#5a6170', { r: 6 });
  s += at(820, 870, 0.9, PR.bench()) + tree(1200, 860, 1.1, '#e5a83a', 2) + tree(120, 860, 0.9, '#d9832f', 6);
  return s;
};

// 8. Пекарня — торговый зал
LOC.bakeryShop = (o = {}) => {
  let s = wallpaper(790, '#f3dcb5', '#e8c48c');
  s += R(0, 0, W, 70, '#7a2420') + T(960, 50, 'ЗУЕВЫ · ХЛЕБ КАК ДОМА · С 1998', 30, '#fff3d6', { font: 'Georgia,serif', w: 700 });
  for (let k = 0; k < 2; k++) {
    const x = 80 + k * 1240;
    s += R(x, 170, 520, 500, '#a8763f', { k: 4 });
    for (let r = 0; r < 4; r++) { s += R(x + 14, 230 + r * 110, 492, 14, '#7a5230'); for (let j = 0; j < 4; j++) s += at(x + 80 + j * 120, 226 + r * 110, 0.8, r % 2 ? PR.borodinsky() : PR.baton()); }
  }
  s += at(960, 220, 1.4, PR.clock({ h: 4, m: 40 }));
  s += R(760, 330, 400, 330, '#5a3a22', { k: 4 }) + R(780, 350, 360, 290, '#2b1d14') + T(960, 300, 'ЦЕХ', 22, '#7a2420') + `<rect x="780" y="350" width="360" height="290" fill="#ffb347" opacity="0.18"/>`;
  s += lamp(560, 160) + lamp(1360, 160);
  s += floorWood(790, '#b98a5a');
  if (o.counter !== false) s += LOC.parts.bakeryCounter();
  if (o.door !== false) s += R(1780, 260, 140, 540, '#7a4a2a') + win(1800, 300, 100, 200, {}) + at(1795, 300, 1.4, PR.doorBell());
  return s;
};

// 9. Пекарня — цех
LOC.bakeryWork = () => {
  let s = `<rect width="${W}" height="${H}" fill="#efe3cf"/>` + R(0, 0, W, 760, '#e9d7b8');
  for (let y = 0; y < 760; y += 60) for (let x = (y / 60) % 2 * 60; x < W; x += 120) s += `<rect x="${x}" y="${y}" width="118" height="58" fill="#f3e6cf" stroke="#d9c4a0" stroke-width="2"/>`;
  for (let i = 0; i < 2; i++) {
    const x = 80 + i * 520;
    s += R(x, 200, 460, 560, '#8a8f98', { k: 8, r: 10 }) + R(x + 40, 260, 380, 200, '#3a2a20', { r: 8 }) + `<rect x="${x + 40}" y="260" width="380" height="200" rx="8" fill="#ff8a2a" opacity="0.45"/>` + R(x + 40, 490, 380, 200, '#3a2a20', { r: 8 }) + `<rect x="${x + 40}" y="490" width="380" height="200" rx="8" fill="#ff8a2a" opacity="0.3"/>`;
    s += R(x + 60, 225, 60, 20, '#ffcf33', { r: 4 }) + `<circle cx="${x + 400}" cy="235" r="10" fill="#ff3d3d" stroke="${OL}" stroke-width="2"/>`;
  }
  s += at(1260, 760, 1.2, PR.mixer());
  s += R(1440, 300, 420, 460, '#9aa3ad', { k: 4 }) + [340, 440, 540, 640].map(y => at(1650, y, 1.25, PR.tray({ buns: true }))).join('');
  s += `<rect x="0" y="760" width="${W}" height="320" fill="#d6cbb8"/>` + Array.from({ length: 16 }, (_, i) => line(`M${i * 130},760 L${i * 130 - 60},1080`, 2, '#c2b59e')).join('');
  s += [[140, 920], [260, 930], [200, 860]].map(([x, y]) => at(x, y, 1.0, PR.flourSack())).join('') + `<ellipse cx="420" cy="960" rx="120" ry="16" fill="#fff" opacity="0.7"/>`;
  s += `<g opacity="0.35">${cloud([[700, 200, 40], [760, 170, 50], [840, 200, 40]], '#ffffff')}</g>`;
  return s;
};

// 10. Опорный пункт полиции (участковый)
LOC.policePost = (o = {}) => {
  let s = wallpaper(790, '#c9d4dc');
  s += R(0, 480, W, 310, '#7f97ab');
  s += R(120, 120, 300, 200, '#f4f1ea', { k: 3 }) + T(270, 175, 'ОПОРНЫЙ', 26, '#2b3a52') + T(270, 210, 'ПУНКТ', 26, '#2b3a52') + T(270, 260, 'ПОЛИЦИИ', 26, '#2b3a52') + `<circle cx="270" cy="292" r="12" fill="#e6c36a" stroke="${OL}" stroke-width="2"/>`;
  s += win(560, 120, 420, 300, { glass: '#a9c6da' });
  s += R(1200, 130, 520, 360, '#7a5a3a', { k: 4 }) + Array.from({ length: 7 }, (_, i) => R(1230 + i * 66, 160 + (i % 3) * 6, 50, 300 - (i % 3) * 6, ['#a8262e', '#2f5c95', '#d9b56a', '#3a7b4a'][i % 4], { k: 2 })).join('');
  s += floorWood(790, '#8a7a6a');
  if (o.desk !== false) s += LOC.parts.policeDesk();
  s +=  at(1250, 740, 1.2, `<rect x="-60" y="-14" width="120" height="14" fill="#f3ead6" stroke="${OL}" stroke-width="2"/><rect x="-55" y="-26" width="110" height="12" fill="#e8dcc0" stroke="${OL}" stroke-width="2"/>`);
  return s;
};

// 11. Кабинет ПДН (вечер, дождь, мигающая лампа)
LOC.pdn = (o = {}) => {
  let s = wallpaper(790, '#9fb0b8');
  s += R(0, 470, W, 320, '#6f8590');
  s += win(160, 110, 460, 330, { glass: '#2c3a4a' });
  const r = rng(4);
  for (let i = 0; i < 60; i++) { const x = 170 + r() * 440, y = 120 + r() * 310; s += line(`M${x},${y} l-6,18`, 1.6, '#9fc3e0', 'opacity="0.7"'); }
  s += R(1300, 120, 420, 680, '#5a6a72', { k: 4 }) + R(1330, 150, 360, 380, '#b8d6e4') + `<rect x="1330" y="150" width="360" height="380" fill="#fff" opacity="0.2"/>` + `<circle cx="1660" cy="560" r="10" fill="#d9b56a" stroke="${OL}" stroke-width="2"/>`;
  s += T(1510, 110, 'ПДН', 28, '#2b3a52');
  s += `<rect x="760" y="0" width="300" height="24" fill="#dfe8ec" stroke="${OL}" stroke-width="2.6"/><rect x="770" y="24" width="280" height="10" fill="#f2fbff"/><ellipse cx="910" cy="420" rx="520" ry="420" fill="#e8fbff" opacity="0.12"/>`;
  s += floorWood(790, '#6e6a66');
  if (o.desk !== false) s += LOC.parts.pdnDesk();
  return s;
};

// 12. «Продукты 24»
LOC.shop24 = () => {
  let s = wallpaper(790, '#e7eef2');
  s += R(0, 0, W, 90, '#1fbf6a') + T(960, 62, 'ПРОДУКТЫ 24', 48, '#fff');
  const goods = ['#d72c36', '#ffcf33', '#3a7bd5', '#1fbf6a', '#f08a2a', '#8a4ad5'];
  for (let k = 0; k < 3; k++) {
    const x = 60 + k * 420;
    s += R(x, 160, 380, 620, '#c9cdd3', { k: 4 });
    for (let r = 0; r < 5; r++) { s += R(x + 10, 260 + r * 110, 360, 10, '#9aa3ad'); for (let j = 0; j < 7; j++) s += R(x + 22 + j * 50, 190 + r * 110, 38, 68, goods[(j + r + k) % 6], { r: 4 }); }
  }
  s += R(1360, 140, 260, 640, '#dfe9ef', { k: 4 }) + R(1376, 160, 228, 600, '#bfe3f5') + Array.from({ length: 4 }, (_, i) => [0, 1, 2, 3].map(j => at(1410 + j * 55, 280 + i * 140, 0.9, PR.energy())).join('')).join('');
  s += at(1820, 140, 1.4, PR.cctv({}), -1);
  s += floorWood(790, '#cfd6da');
  s += R(1240, 700, 680, 200, '#4a4f5c', { k: 6 }) + R(1230, 690, 700, 22, '#6a7280') + at(1420, 690, 0.9, PR.terminal({ ok: true })) + at(1560, 690, 1.0, PR.energy()) + at(1620, 690, 1.0, PR.energy()) + at(1720, 692, 0.8, PR.chips());
  return s;
};


// Части для слоёв (персонаж «за столом / за прилавком»)
LOC.parts = {
  kitchenTable: () => {
    let cloth = R(520, 700, 760, 60, '#ffffff');
    for (let x = 520; x < 1280; x += 40) cloth += `<rect x="${x}" y="700" width="20" height="60" fill="#d9534f" opacity="0.55"/>`;
    return R(560, 760, 26, 200, '#7a5230') + R(1214, 760, 26, 200, '#7a5230') + cloth + at(760, 704, 1.1, PR.plate()) + at(1000, 704, 1.1, PR.plate()) + at(1160, 696, 0.9, PR.borodinsky());
  },
  bakeryCounter: () => at(960, 900, 1.0, PR.counter({ register: true, w: 900 })) + at(1100, 734, 1.2, PR.tray({ buns: true })),
  policeDesk: () => R(500, 760, 960, 40, '#6b4a33', { r: 4, k: 4 }) + R(540, 800, 30, 180, '#5a3b22') + R(1390, 800, 30, 180, '#5a3b22') + at(900, 760, 1.6, PR.monitor({ kids: true })),
  pdnDesk: () => R(420, 740, 900, 40, '#5a4a3a', { r: 4, k: 4 }) + R(460, 780, 30, 200, '#4a3a2a') + R(1250, 780, 30, 200, '#4a3a2a') + at(1080, 742, 1.4, PR.dumplings()) + at(700, 740, 1.3, `<rect x="-70" y="-16" width="140" height="16" fill="#f3ead6" stroke="${OL}" stroke-width="2"/>`) + R(880, 610, 140, 130, '#3a3a40', { r: 6 }) + R(890, 620, 120, 90, '#6d8aa8'),
};

// Список для листа локаций
LOC.LIST = [
  ['street', '1. Улица Садовая', 'Школа · «ВелоМир» · через дорогу «Зуевы» и банк'],
  ['busStop', '2. Остановка «Садовая»', 'Лужа под скамейкой · аптека с камерой'],
  ['garages', '3. Гаражи, вечер', 'Покупка «Шторма» у Вадика · Р1'],
  ['kitchen', '4. Кухня хрущёвки', 'Ужин, «внутри горячо» · Р1'],
  ['hall', '5. Прихожая с антресолью', 'Тайник с рюкзаком · «денежный снег» · Р1'],
  ['roomNight', '6. Комната Артёма, ночь', 'Колокольчик «дзынь» · Р1'],
  ['yard', '7. Двор многоэтажек', '«Тёма-мажор» · закрытая пекарня · Р1'],
  ['bakeryShop', '8. Пекарня — зал', 'Возврат кошелька · хук · финал · Р2'],
  ['bakeryWork', '9. Пекарня — цех', 'Тесто в 7 утра · мешки муки · Р2'],
  ['policePost', '10. Опорный пункт', 'Запись с камеры · Р1'],
  ['pdn', '11. Кабинет ПДН', 'Дождь, мигающая лампа · хук · Р1'],
  ['shop24', '12. «Продукты 24»', 'Оплата чужой картой · Р1'],
];
LOC.W = W; LOC.H = H;
// Цветокор реальностей
LOC.grade = {
  r1: `<rect width="${W}" height="${H}" fill="#2a3a8a" opacity="0.28" style="mix-blend-mode:multiply"/><rect width="${W}" height="${H}" fill="#6fa8ff" opacity="0.12" style="mix-blend-mode:screen"/>`,
  r2: `<rect width="${W}" height="${H}" fill="#ffb347" opacity="0.2" style="mix-blend-mode:soft-light"/><rect width="${W}" height="${H}" fill="#ffd27a" opacity="0.1" style="mix-blend-mode:screen"/>`,
};

module.exports = LOC;
