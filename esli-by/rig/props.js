// Реквизит серии 1 «Кошелёк с миллионом». Все функции → SVG-строка в локальных координатах.
// Ручные предметы: (0,0) — точка хвата. Напольные: (0,0) — центр опоры на полу.
const { OL, SW, shade, tint, P, S, line, ell, cloud, nextId } = require('./svg');

const txt = (x, y, s, size, fill = OL, o = {}) => `<text x="${x}" y="${y}" font-family="${o.font ?? "Nunito, 'Segoe UI', Arial, sans-serif"}" font-size="${size}" font-weight="${o.w ?? 800}" fill="${fill}" text-anchor="${o.anchor ?? 'middle'}" ${o.extra ?? ''}>${s}</text>`;
const rect = (x, y, w, h, fill, o = {}) => S(`M${P(x + (o.r ?? 0), y)} L${P(x + w - (o.r ?? 0), y)} Q${P(x + w, y)} ${P(x + w, y + (o.r ?? 0))} L${P(x + w, y + h - (o.r ?? 0))} Q${P(x + w, y + h)} ${P(x + w - (o.r ?? 0), y + h)} L${P(x + (o.r ?? 0), y + h)} Q${P(x, y + h)} ${P(x, y + h - (o.r ?? 0))} L${P(x, y + (o.r ?? 0))} Q${P(x, y)} ${P(x + (o.r ?? 0), y)} Z`, fill, { k: o.k ?? 4, sw: o.sw });
const circ = (x, y, r, fill, o = {}) => S(`M${P(x - r, y)} A${r} ${r} 0 1 0 ${P(x + r, y)} A${r} ${r} 0 1 0 ${P(x - r, y)} Z`, fill, { k: o.k ?? 3, sw: o.sw });

const PR = {};

// 1. Кошелёк-клатч (закрытый). hand grip = центр
PR.wallet = (o = {}) => {
  const w = 70, h = 44, c = '#6b3e22';
  let s = rect(-w / 2, -h / 2, w, h, c, { r: 8, k: 5 });
  s += line(`M${P(-w / 2 + 4, -h / 2 + 9)} L${P(w / 2 - 4, -h / 2 + 9)}`, 3, '#d9b56a');
  s += rect(w / 2 - 14, -h / 2 + 4, 9, 10, '#d9b56a', { k: 0, sw: 2 });
  s += line(`M${P(-w / 2 + 6, h / 2 - 7)} L${P(w / 2 - 6, h / 2 - 7)}`, 1.6, shade(c, 0.7), 'stroke-dasharray="3 3"');
  if (o.wet) s += `<g fill="#bfe8ff" opacity="0.8"><ellipse cx="-14" cy="6" rx="6" ry="3"/><ellipse cx="18" cy="-4" rx="4" ry="2"/></g>`;
  if (o.cardPeek) s += rect(-10, -h / 2 - 8, 22, 12, '#ffffff', { k: 0, sw: 2 });
  return s;
};
// 2. Кошелёк открытый: пачки, карты, паспорт, уголок визитки
PR.walletOpen = () => {
  let s = rect(-80, -40, 160, 80, '#6b3e22', { r: 10, k: 5 });
  s += rect(-74, -34, 70, 68, '#5a3119', { r: 6, k: 0, sw: 2 });
  s += rect(4, -34, 70, 68, '#5a3119', { r: 6, k: 0, sw: 2 });
  for (let i = 0; i < 4; i++) s += `<g transform="translate(${-62 + i * 4},${-28 + i * 3})">${PR.cash({ small: true })}</g>`;
  s += `<g transform="translate(14,-28)">${rect(0, 0, 48, 30, '#e0b84f', { r: 4, k: 2, sw: 2 })}${rect(6, 8, 10, 8, '#c9c9c9', { k: 0, sw: 1.5 })}</g>`;
  s += `<g transform="translate(18,6)">${rect(0, 0, 44, 26, '#7b1f2a', { r: 3, k: 2, sw: 2 })}${txt(22, 16, 'ПАСПОРТ', 6, '#d9b56a')}</g>`;
  s += `<g transform="translate(60,-38) rotate(12)">${rect(0, 0, 22, 14, '#fff', { k: 0, sw: 1.6 })}</g>`;
  return s;
};
// 3. Пачка 5000 ₽ (10 купюр) с аптечной резинкой
PR.cash = (o = {}) => {
  const w = o.small ? 44 : 88, h = o.small ? 22 : 44;
  let s = '';
  for (let i = 3; i >= 0; i--) s += rect(-0 + i * 1.5, i * 1.5, w, h, i ? '#c98a6a' : '#d9835b', { r: 2, k: 0, sw: 1.8 });
  s += `<rect x="${w * 0.08}" y="${h * 0.15}" width="${w * 0.84}" height="${h * 0.7}" rx="2" fill="none" stroke="#8f4f33" stroke-width="1.4"/>`;
  s += txt(w * 0.24, h * 0.62, '5000', o.small ? 6 : 11, '#7a3a24');
  s += ell(w * 0.72, h * 0.5, w * 0.1, h * 0.25, '#e9a07c', true, 'stroke-width="1.4"');
  s += `<rect x="${w * 0.45}" y="-2" width="${o.small ? 3 : 5}" height="${h + 6}" fill="#e85d5d" stroke="${OL}" stroke-width="1.2"/>`;
  return s;
};
// 4. Паспорт
PR.passport = (o = {}) => {
  if (o.open) {
    let s = rect(-70, -46, 140, 92, '#f4efe2', { r: 4, k: 3 });
    s += line('M0,-46 L0,46', 2);
    s += rect(-60, -30, 40, 50, '#dfe7ef', { k: 0, sw: 2 });
    s += `<g transform="translate(-40,-2)"><circle r="12" cy="-6" fill="#eeb38d" stroke="${OL}" stroke-width="2"/><path d="M-8,-3 q8,-6 16,0" stroke="${OL}" stroke-width="3" fill="none"/><path d="M-16,20 q16,-18 32,0 Z" fill="#555" stroke="${OL}" stroke-width="2"/></g>`;
    s += txt(-12, -26, 'ЗУЕВ', 9, OL, { anchor: 'start' }) + txt(-12, -14, 'НИКОЛАЙ', 7, OL, { anchor: 'start', w: 600 }) + txt(-12, -4, 'АНДРЕЕВИЧ', 7, OL, { anchor: 'start', w: 600 });
    for (let i = 0; i < 4; i++) s += line(`M${P(8, 0 + i * 10)} L${P(60, -30 + i * 12)}`, 1.2, '#b9b1a0');
    return s;
  }
  let s = rect(-24, -34, 48, 68, '#7b1f2a', { r: 4, k: 4 });
  s += `<circle cx="0" cy="-6" r="10" fill="none" stroke="#d9b56a" stroke-width="2"/>` + txt(0, 22, 'ПАСПОРТ', 7, '#d9b56a');
  return s;
};
// 5. Банковская карта
PR.card = (o = {}) => {
  const c = o.color ?? '#e0b84f';
  let s = rect(-27, -17, 54, 34, c, { r: 4, k: 3 });
  s += rect(-20, -8, 11, 9, '#c9c9c9', { r: 1, k: 0, sw: 1.4 });
  s += line('M-20,8 L14,8', 2.2, shade(c, 0.6)) + `<g transform="translate(18,-9)"><path d="M-3,-3 q3,3 0,6 M0,-5 q5,5 0,10" stroke="${shade(c, 0.5)}" stroke-width="1.4" fill="none"/></g>`;
  return s;
};
// 6. Визитка «Зуевы»
PR.bizcard = () => rect(-36, -21, 72, 42, '#fffaf0', { r: 2, k: 2, sw: 2.2 }) + txt(0, -4, 'ПЕКАРНЯ «ЗУЕВЫ»', 6.2, '#a8262e') + txt(0, 6, 'Хлеб как дома', 6, '#6d625a', { w: 600 }) + txt(0, 15, 'Садовая, 14', 6, OL, { w: 700 });

// 7. Велосипед — общий рисовальщик
function bike(o) {
  const R = o.R, wb = o.wb, fc = o.frame, y0 = -R;
  const rw = [-wb / 2, y0], fw = [wb / 2, y0];
  const id = nextId('wh');
  const wheel = ([x, y], spin) => {
    let s = `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${OL}" stroke-width="${o.tire + SW * 2}"/><circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${o.tireC ?? '#2b2b30'}" stroke-width="${o.tire}"/>`;
    if (o.rimC) s += `<circle cx="${x}" cy="${y}" r="${R - o.tire / 2 - 2}" fill="none" stroke="${o.rimC}" stroke-width="2.5"/>`;
    const n = o.spokes ?? 12;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (spin ?? 0); s += line(`M${P(x, y)} L${P(x + Math.cos(a) * (R - o.tire / 2), y + Math.sin(a) * (R - o.tire / 2))}`, o.spokeW ?? 1.3, o.spokeC ?? '#9aa3ad'); }
    s += `<circle cx="${x}" cy="${y}" r="5" fill="#9aa3ad" stroke="${OL}" stroke-width="2"/>`;
    return s;
  };
  const bb = [o.bbX ?? -wb * 0.05, y0 + R * 0.12];       // каретка
  const seat = [-wb * 0.2, y0 - R * 1.25];               // подседельный узел
  const head = [wb * 0.32, y0 - R * 1.15];               // рулевая
  let s = wheel(rw, o.spin) + wheel(fw, o.spin);
  const tube = (a, b, w = o.tw ?? 7) => `<path d="M${P(...a)} L${P(...b)}" stroke="${OL}" stroke-width="${w + SW * 2}" stroke-linecap="round"/><path d="M${P(...a)} L${P(...b)}" stroke="${fc}" stroke-width="${w}" stroke-linecap="round"/>`;
  if (o.step) { // складная «Кама»: низкая рама
    s += tube(rw, bb) + tube(bb, [head[0], head[1] + R * 0.3], (o.tw ?? 7) + 3) + tube(seat, bb) + tube([head[0], head[1] + R * 0.3], fw) + tube(head, [head[0], head[1] + R * 0.3]);
    s += `<rect x="${(bb[0] + head[0]) / 2 - 8}" y="${(bb[1] + head[1] + R * 0.3) / 2 - 8}" width="16" height="16" rx="3" fill="#bbb" stroke="${OL}" stroke-width="2"/>`;
  } else {
    s += tube(rw, bb) + tube(rw, seat, 6) + tube(seat, bb, 8) + tube(seat, head, o.top ?? 9) + tube(bb, head, o.down ?? 11) + tube(head, fw, 7);
  }
  // шатун/звезда
  s += `<circle cx="${bb[0]}" cy="${bb[1]}" r="${R * 0.22}" fill="#c9cdd3" stroke="${OL}" stroke-width="2.4"/>` + tube(bb, [bb[0] + R * 0.18, bb[1] + R * 0.35], 4) + rect(bb[0] + R * 0.12, bb[1] + R * 0.33, 20, 7, '#333', { k: 0, sw: 2 });
  if (o.chainOff) s += `<path d="M${P(bb[0], bb[1] + R * 0.22)} q${-wb * 0.2},${R * 0.5} ${-wb * 0.4},${R * 0.25}" stroke="#555" stroke-width="2.4" fill="none" stroke-dasharray="3 2"/>`;
  else s += line(`M${P(bb[0], bb[1] - R * 0.22)} L${P(rw[0], rw[1] - 5)} M${P(bb[0], bb[1] + R * 0.22)} L${P(rw[0], rw[1] + 5)}`, 2, '#555');
  // седло
  const sp = [seat[0] - 4, seat[1] - 18];
  s += tube(seat, sp, 5) + S(`M${P(sp[0] - 22, sp[1] - 2)} Q${P(sp[0] - 10, sp[1] - 14)} ${P(sp[0] + 26, sp[1] - 6)} Q${P(sp[0] + 10, sp[1] + 6)} ${P(sp[0] - 22, sp[1] - 2)} Z`, o.seatC ?? '#2a2a2a', { k: 3 });
  if (o.tape) s += `<path d="M${P(sp[0] - 6, sp[1] - 11)} l8,0 l2,13 l-8,0 Z" fill="#3a7bd5" stroke="${OL}" stroke-width="1.6"/><path d="M${P(sp[0] + 8, sp[1] - 9)} l7,0 l1,11 l-7,0 Z" fill="#3a7bd5" stroke="${OL}" stroke-width="1.6"/>`;
  // руль
  const hb = [head[0] - 6, head[1] - 22];
  s += tube(head, hb, 5) + tube([hb[0] - 18, hb[1] + 4], [hb[0] + 14, hb[1] - 2], 5) + `<path d="M${P(hb[0] - 18, hb[1] + 4)} l-10,2" stroke="${OL}" stroke-width="10" stroke-linecap="round"/><path d="M${P(hb[0] - 18, hb[1] + 4)} l-10,2" stroke="${o.gripC ?? '#333'}" stroke-width="6" stroke-linecap="round"/>`;
  if (o.bell) s += `<circle cx="${hb[0] + 4}" cy="${hb[1] - 4}" r="5" fill="#d9d9d9" stroke="${OL}" stroke-width="2"/>`;
  if (o.led) s += `<path d="M${P(...bb)} L${P(...head)}" stroke="#ff3d3d" stroke-width="2.5" opacity="0.9"/><path d="M${P(...bb)} L${P(...head)}" stroke="#ff3d3d" stroke-width="8" opacity="0.25"/>`;
  if (o.label) s += `<g transform="translate(${(seat[0] + head[0]) / 2},${(seat[1] + head[1]) / 2 + 2}) rotate(${(Math.atan2(head[1] - seat[1], head[0] - seat[0]) * 180 / Math.PI).toFixed(1)})">${txt(0, 4, o.label, 9, '#ff3d3d', { extra: 'letter-spacing="1"' })}</g>`;
  if (o.basket) s += rect(fw[0] - 6, head[1] - 8, 30, 20, 'none', { k: 0 });
  s = `<g>${s}</g>`;
  return { svg: s, grip: [hb[0] - 26, hb[1] + 6], seat: sp, bb, w: wb + 2 * R, h: R * 2 + R * 1.25 + 40 };
}
PR.bikeKama = (o = {}) => bike({ R: 64, wb: 190, frame: '#3f8e8a', step: true, tire: 9, rimC: '#c0c4c8', seatC: '#2a2a2a', tape: true, bell: true, chainOff: o.chainOff, spin: o.spin, tw: 7 });
PR.bikeStorm = (o = {}) => bike({ R: 74, wb: 215, frame: '#1d1e24', tire: 12, tireC: '#18181c', rimC: '#e0303a', spokes: 5, spokeW: 4, spokeC: '#2c2d33', top: 11, down: 15, seatC: '#d72c36', gripC: '#d72c36', led: true, label: 'ШТОРМ-7', spin: o.spin, bell: o.bell });
// 8. Самокат Дэна (без тормоза)
PR.scooter = () => {
  let s = rect(-70, -18, 120, 12, '#2c2f3a', { r: 5, k: 3 });
  s += circ(-62, -10, 11, '#f0a12a') + circ(44, -10, 11, '#f0a12a');
  s += `<path d="M44,-16 L58,-120" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="M44,-16 L58,-120" stroke="#9aa3ad" stroke-width="7" stroke-linecap="round"/>`;
  s += `<path d="M40,-120 L76,-120" stroke="${OL}" stroke-width="11" stroke-linecap="round"/><path d="M40,-120 L76,-120" stroke="#222" stroke-width="7" stroke-linecap="round"/>`;
  s += txt(-12, -9, 'NO BRAKES', 7, '#f0a12a');
  return s;
};
// 9. Телефоны
PR.phone = (o = {}) => {
  let s = rect(-13, -24, 26, 48, o.c ?? '#18181d', { r: 4, k: 2 });
  s += `<rect x="-10" y="-20" width="20" height="38" rx="2" fill="${o.screen ?? '#7fc8ff'}"/>`;
  if (o.rec) s += `<circle cx="6" cy="-14" r="3" fill="#ff3d3d"/>` + txt(0, 4, 'REC', 6, '#ff3d3d');
  if (o.call) s += txt(0, -6, o.call, 5.5, '#fff') + `<circle cx="-5" cy="10" r="4" fill="#ff4d4d"/><circle cx="5" cy="10" r="4" fill="#4dd26b"/>`;
  return s;
};
PR.phoneButton = () => { // кнопочный телефон бабы Вали
  let s = rect(-12, -26, 24, 52, '#4a5a7a', { r: 6, k: 3 });
  s += `<rect x="-8" y="-20" width="16" height="14" rx="1" fill="#c9e7b6" stroke="${OL}" stroke-width="1.4"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) s += `<circle cx="${-6 + c * 6}" cy="${0 + r * 5.5}" r="2" fill="#dfe3ea"/>`;
  return s;
};
// 10. Школьный рюкзак
PR.backpack = (o = {}) => {
  let s = S('M-34,-58 Q-36,-74 0,-76 Q36,-74 34,-58 L36,30 Q0,38 -36,30 Z', '#3a6fb0', { k: 7 });
  s += rect(-24, -8, 48, 32, '#2f5c95', { r: 8, k: 3 }) + line('M-20,0 L20,0', 2, '#d9d9d9');
  s += line('M-10,-76 Q0,-90 10,-76', 4);
  if (o.cash) s += `<g transform="translate(-20,-82) rotate(-12)">${PR.cash({ small: true })}</g>`;
  return s;
};
// 11. Конверт «КОММУНАЛКА — СЕНТЯБРЬ»
PR.envelope = () => rect(-50, -28, 100, 56, '#f3ead6', { r: 3, k: 3 }) + line('M-50,-28 L0,4 L50,-28', 2.4) + txt(0, 20, 'КОММУНАЛКА · СЕНТЯБРЬ', 6, '#3a3a3a');
// 12. Хлеб
PR.borodinsky = () => S('M-46,-14 Q-48,-34 -30,-36 L30,-36 Q48,-34 46,-14 L44,12 Q0,18 -44,12 Z', '#4a2a1c', { k: 6 }) + [-24, -8, 8, 24].map(x => `<circle cx="${x}" cy="-30" r="2" fill="#c9a26b"/>`).join('') + line('M-40,-24 Q0,-28 40,-24', 1.6, '#6e3f29');
PR.baton = () => S('M-56,0 Q-58,-24 -30,-26 L30,-26 Q58,-24 56,0 Q0,10 -56,0 Z', '#d99a4e', { k: 5 }) + [-30, -10, 10, 30].map(x => line(`M${x - 8},-20 Q${x},-28 ${x + 8},-18`, 2.4, '#a8682a')).join('');
PR.bun = () => S('M-22,0 Q-24,-24 0,-26 Q24,-24 22,0 Q0,6 -22,0 Z', '#e2a35a', { k: 4 }) + line('M-10,-18 Q0,-24 10,-18', 2, '#fff', 'opacity="0.7"');
// 13. Монеты (47 ₽)
PR.coins = () => [[-14, 2, 9, '#d9b56a'], [4, 4, 8, '#c9cdd3'], [18, 0, 10, '#d9b56a'], [-2, -6, 7, '#c9a24a'], [10, -8, 6, '#c9cdd3']].map(([x, y, r, c]) => ell(x, y, r, r * 0.55, c, true, 'stroke-width="2"')).join('');
// 14. Ценники
PR.priceTag = (o = {}) => S('M-80,-30 L70,-30 L86,0 L70,30 L-80,30 Z', o.c ?? '#ffe14d', { k: 3 }) + `<circle cx="68" cy="0" r="4" fill="#fff" stroke="${OL}" stroke-width="2"/>` + txt(-6, -8, o.top ?? 'ШТОРМ-7 КАРБОН', 11, OL) + txt(-6, 18, o.price ?? '94 990 ₽', 20, '#d72c36', { w: 900 });
PR.priceSmall = (o = {}) => rect(-26, -16, 52, 32, '#fff', { r: 3, k: 2 }) + txt(0, 7, o.price ?? '52 ₽', 16, '#a8262e', { w: 900 });
// 15. Энергетик, чипсы
PR.energy = () => rect(-11, -34, 22, 68, '#1fbf6a', { r: 5, k: 3 }) + `<rect x="-11" y="-34" width="22" height="7" fill="#c9cdd3" stroke="${OL}" stroke-width="2"/>` + `<path d="M-4,-14 L6,-14 L-2,6 L8,6 L-6,26 L0,6 L-8,6 Z" fill="#ffe14d" stroke="${OL}" stroke-width="1.4"/>`;
PR.chips = () => S('M-30,-44 L30,-44 L26,-36 L32,36 L26,44 L-26,44 L-32,36 L-26,-36 Z', '#ffcf33', { k: 5 }) + ell(0, 2, 18, 14, '#f7a72a') + txt(0, 30, 'ЧИПСЫ', 9, '#d72c36');
// 16. Терминал оплаты
PR.terminal = (o = {}) => S('M-26,-50 L26,-50 Q32,-50 32,-44 L32,44 Q32,50 26,50 L-26,50 Q-32,50 -32,44 L-32,-44 Q-32,-50 -26,-50 Z', '#2c2f3a', { k: 4 })
  + `<rect x="-24" y="-42" width="48" height="34" rx="3" fill="${o.ok ? '#3cc46b' : '#7fc8ff'}" stroke="${OL}" stroke-width="2"/>` + (o.ok ? txt(0, -21, 'ОДОБРЕНО', 8.5, '#fff') : '')
  + Array.from({ length: 9 }, (_, i) => `<rect x="${-20 + (i % 3) * 15}" y="${2 + Math.floor(i / 3) * 13}" width="10" height="8" rx="2" fill="#555b6a"/>`).join('');
// 17. Камера наблюдения
PR.cctv = (o = {}) => S('M-10,-8 L40,-14 Q48,-14 48,-6 L48,10 Q48,16 40,16 L-10,10 Z', '#e8e8ea', { k: 4 }) + circ(48, 1, 9, '#2b2b30') + `<circle cx="48" cy="1" r="4" fill="#4a7bd5"/>` + rect(-26, -4, 18, 8, '#bbbbc0', { k: 0, sw: 2 }) + rect(-34, -22, 8, 40, '#9a9aa0', { k: 0, sw: 2 }) + `<circle cx="30" cy="-8" r="3" fill="${o.rec === false ? '#555' : '#ff3d3d'}"/>` + (o.wire ? line('M-30,18 q-6,20 4,34 q6,8 -2,20', 2.2, '#333') : '');
// 18. Венчик, противень, мешок муки, тестомес
PR.whisk = () => line('M0,0 L0,-62', 7) + line('M0,0 L0,-62', 3.5, '#8a5a35') + [-12, -6, 0, 6, 12].map(w => line(`M0,-58 Q${w * 1.4},-100 0,-118 Q${-w * 1.4},-100 0,-58`, 2.2, '#9aa3ad')).join('');
PR.tray = (o = {}) => { let s = rect(-80, -10, 160, 14, '#9aa3ad', { r: 3, k: 3 }); if (o.buns) for (let i = 0; i < 5; i++) s += `<g transform="translate(${-60 + i * 30},-8) scale(0.6)">${PR.bun()}</g>`; return s; };
PR.flourSack = (o = {}) => S('M-44,0 Q-50,-60 -40,-92 Q-30,-104 -20,-96 L20,-96 Q30,-104 40,-92 Q50,-60 44,0 Q0,8 -44,0 Z', '#efe6d2', { k: 8 }) + txt(0, -44, 'МУКА', 16, '#8a6a3a') + txt(0, -26, '50 кг', 10, '#8a6a3a') + (o.dust ? cloud([[-30, -100, 10], [-14, -108, 8], [10, -104, 9]], '#ffffff') : '');
PR.mixer = () => rect(-60, -150, 120, 150, '#c9cdd3', { r: 10, k: 8 }) + S('M-50,-150 L50,-150 L42,-200 L-42,-200 Z', '#e1e4e8', { k: 4 }) + ell(0, -150, 44, 10, '#f3e3c4') + rect(-56, -238, 112, 40, '#9aa3ad', { r: 8, k: 4 }) + `<circle cx="38" cy="-218" r="6" fill="#3cc46b" stroke="${OL}" stroke-width="2"/><circle cx="20" cy="-218" r="6" fill="#ff3d3d" stroke="${OL}" stroke-width="2"/>` + line('M0,-198 L0,-160', 6);
// 19. Таблички
PR.closedSign = () => rect(-90, -60, 180, 120, '#fffdf6', { r: 3, k: 3 }) + `<rect x="-2" y="-74" width="4" height="16" fill="#d9b56a"/>` + txt(0, -34, 'УВАЖАЕМЫЕ', 13, '#333', { font: "'Comic Sans MS', cursive", w: 700 }) + txt(0, -16, 'ПОКУПАТЕЛИ!', 13, '#333', { font: "'Comic Sans MS', cursive", w: 700 }) + txt(0, 10, 'ЗАКРЫТО', 22, '#c22', { font: "'Comic Sans MS', cursive", w: 900 }) + txt(0, 30, 'по техническим', 11, '#333', { font: "'Comic Sans MS', cursive", w: 600 }) + txt(0, 46, 'причинам', 11, '#333', { font: "'Comic Sans MS', cursive", w: 600 });
PR.evidenceTag = () => S('M0,0 L70,0 L84,16 L70,32 L0,32 Z', '#f3ead6', { k: 2 }) + `<circle cx="72" cy="16" r="3" fill="#fff" stroke="${OL}" stroke-width="1.6"/>` + txt(34, 13, 'ВЕЩДОК', 9, '#a8262e') + txt(34, 25, '№ 214', 8, '#333', { w: 600 }) + line('M84,16 q12,4 20,-10', 1.6);
PR.dumplings = () => S('M-40,-16 L40,-16 L34,14 L-34,14 Z', '#f0f4f7', { k: 3 }) + [[-20, -14], [0, -16], [20, -14], [-10, -22], [10, -22]].map(([x, y]) => S(`M${x - 9},${y + 4} Q${x},${y - 10} ${x + 9},${y + 4} Z`, '#f6ecd6', { k: 1, sw: 1.8 })).join('') + line('M-46,-16 L46,-16', 3.2, '#9fd4e8');
// 20. Монитор с записью камеры
PR.monitor = (o = {}) => {
  let s = rect(-120, -150, 240, 150, '#26282f', { r: 8, k: 4 }) + `<rect x="-108" y="-140" width="216" height="124" fill="#4b5a52"/>`;
  s += `<g opacity="0.85"><rect x="-108" y="-60" width="216" height="44" fill="#3a443f"/><rect x="-80" y="-110" width="40" height="50" fill="#56665d"/>`;
  if (o.kids) s += `<circle cx="-4" cy="-56" r="9" fill="#7b8a80"/><rect x="-12" y="-48" width="16" height="22" fill="#7b8a80"/><circle cx="22" cy="-52" r="8" fill="#9a8a6a"/><rect x="15" y="-45" width="14" height="20" fill="#b88a3a"/>`;
  s += `</g>` + Array.from({ length: 30 }, (_, i) => `<rect x="-108" y="${-140 + i * 4.2}" width="216" height="1.2" fill="#000" opacity="0.18"/>`).join('');
  s += txt(-60, -126, o.label ?? 'CAM 02 · АПТЕКА', 9, '#e8f6ea', { anchor: 'middle' }) + txt(70, -26, o.time ?? '15:43:12', 9, '#e8f6ea');
  s += rect(-20, 0, 40, 30, '#26282f', { k: 0 }) + rect(-60, 28, 120, 10, '#26282f', { r: 4, k: 0 });
  return s;
};
// 21. Настенные часы «Зуевы»
PR.clock = (o = {}) => circ(0, 0, 44, '#fffaf0', { k: 4 }) + `<circle r="38" fill="none" stroke="#a8262e" stroke-width="3"/>` + Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return line(`M${P(Math.sin(a) * 30, -Math.cos(a) * 30)} L${P(Math.sin(a) * 35, -Math.cos(a) * 35)}`, 2.4); }).join('')
  + line(`M0,0 L${P(Math.sin((o.h ?? 4) / 12 * Math.PI * 2) * 18, -Math.cos((o.h ?? 4) / 12 * Math.PI * 2) * 18)}`, 4) + line(`M0,0 L${P(Math.sin((o.m ?? 40) / 60 * Math.PI * 2) * 28, -Math.cos((o.m ?? 40) / 60 * Math.PI * 2) * 28)}`, 2.6) + txt(0, 20, 'Зуевы', 8, '#a8262e', { font: 'Georgia,serif', w: 400, extra: 'font-style="italic"' });
// 22. Скамейка на остановке + лужа
PR.bench = () => {
  let s = rect(-130, -62, 260, 14, '#7a5230', { r: 3, k: 3 }) + rect(-130, -104, 260, 12, '#7a5230', { r: 3, k: 3 }) + rect(-130, -84, 260, 12, '#7a5230', { r: 3, k: 3 });
  for (const x of [-110, 100]) s += rect(x, -62, 10, 62, '#55575e', { k: 0 }) + rect(x, -110, 10, 50, '#55575e', { k: 0 });
  return s;
};
PR.puddle = (o = {}) => `<ellipse cx="0" cy="0" rx="${o.w ?? 120}" ry="${(o.w ?? 120) * 0.16}" fill="#8fb4c9" stroke="${shade('#8fb4c9', 0.7)}" stroke-width="2.5" opacity="0.9"/><ellipse cx="-20" cy="-3" rx="${(o.w ?? 120) * 0.4}" ry="3" fill="#d6ecf5" opacity="0.8"/>`;
// 23. Дверной колокольчик
PR.doorBell = () => line('M0,-30 L0,-14', 2.4) + S('M-12,8 Q-12,-16 0,-16 Q12,-16 12,8 L15,12 L-15,12 Z', '#d9b56a', { k: 3 }) + `<circle cx="0" cy="15" r="3.5" fill="#b8913a" stroke="${OL}" stroke-width="1.6"/>`;
// 24. Прилавок + касса
PR.counter = (o = {}) => {
  const w = o.w ?? 520;
  let s = rect(-w / 2, -150, w, 150, '#c9925a', { r: 4, k: 10 }) + rect(-w / 2 - 12, -166, w + 24, 18, '#8a5a35', { r: 4, k: 4 });
  for (let i = 0; i < 4; i++) s += line(`M${P(-w / 2 + 20 + i * (w - 40) / 3, -140)} L${P(-w / 2 + 20 + i * (w - 40) / 3, -10)}`, 2, '#a8763f');
  s += txt(0, -70, 'ЗУЕВЫ', 30, '#7a2420', { font: 'Georgia,serif', w: 700 });
  if (o.register) s += `<g transform="translate(${w / 2 - 90},-166)">${rect(-44, -56, 88, 56, '#6a7280', { r: 6, k: 4 })}${rect(-34, -86, 68, 32, '#2c2f3a', { r: 4, k: 2 })}<rect x="-28" y="-80" width="56" height="20" fill="#7fe0a0"/>${txt(0, -65, '52.00', 12, '#1a4a2a')}</g>`;
  return s;
};
// 25. Тарелка с гречкой, кастрюля
PR.plate = () => ell(0, 0, 46, 12, '#ffffff') + ell(0, -4, 30, 8, '#7a5230', false) + [[-10, -6], [4, -8], [14, -4]].map(([x, y]) => `<rect x="${x}" y="${y}" width="14" height="5" rx="2.5" fill="#e98c7a" stroke="${OL}" stroke-width="1.4"/>`).join('');
PR.pot = () => S('M-40,-50 L40,-50 L36,0 Q0,6 -36,0 Z', '#cf4b3f', { k: 6 }) + ell(0, -50, 40, 8, '#b33d33') + line('M-40,-40 l-12,0 M40,-40 l12,0', 6);

// ---------- список для листа реквизита ----------
PR.LIST = [
  ['Кошелёк-клатч', s => PR.wallet(), 1.6, 'Миллион, карты, паспорт'],
  ['Кошелёк мокрый (из лужи)', s => PR.wallet({ wet: true, cardPeek: true }), 1.6, 'Сцена 3'],
  ['Кошелёк открыт', s => PR.walletOpen(), 1.1, '20 пачек · карты · паспорт · визитка'],
  ['Пачка 5000 ₽', s => `<g transform="translate(-44,-22)">${PR.cash()}</g>`, 1.4, '10 купюр, аптечная резинка'],
  ['Паспорт', s => PR.passport(), 1.6, 'Зуев Николай Андреевич'],
  ['Паспорт открыт', s => PR.passport({ open: true }), 1.2, 'Фото: лысый, усы'],
  ['Банковская карта', s => PR.card(), 1.8, 'Золотая — Дэн платит ею'],
  ['Визитка «Зуевы»', s => PR.bizcard(), 1.8, 'В потайном кармашке'],
  ['«Кама»', s => PR.bikeKama().svg, 0.62, 'Дедовская, изолента, цепь слетает'],
  ['«Кама» (цепь слетела)', s => PR.bikeKama({ chainOff: true }).svg, 0.62, 'Сцена 2'],
  ['«Шторм-7 Карбон»', s => PR.bikeStorm().svg, 0.55, '94 990 ₽ · подсветка'],
  ['Самокат Дэна', s => PR.scooter(), 0.85, 'Без тормоза'],
  ['Телефон Дэна (новый)', s => PR.phone({ rec: true }), 1.6, 'Снимает «Тёма-мажор»'],
  ['Телефон Артёма', s => PR.phone({ c: '#3a3a44', screen: '#9fb8d8', call: 'МАМА' }), 1.6, 'Звонок мамы'],
  ['Кнопочный (баба Валя)', s => PR.phoneButton(), 1.6, 'Звонит Дэну'],
  ['Телефон Кати', s => PR.phone({ c: '#e85d75' }), 1.6, ''],
  ['Школьный рюкзак', s => PR.backpack(), 1.0, 'Тайник на антресоли'],
  ['Рюкзак с деньгами', s => PR.backpack({ cash: true }), 1.0, 'Сцена 11'],
  ['Конверт «Коммуналка»', s => PR.envelope(), 1.3, 'Финал: доверие'],
  ['Бородинский', s => PR.borodinsky(), 1.3, '«Не нарезной!»'],
  ['Батон', s => PR.baton(), 1.2, ''],
  ['Булка', s => PR.bun(), 1.7, 'Горячая, из печи'],
  ['Монеты 47 ₽', s => PR.coins(), 2.0, '«Пять рублей будешь должен»'],
  ['Ценник витрины', s => PR.priceTag(), 0.9, ''],
  ['Ценник 52 ₽', s => PR.priceSmall(), 1.5, ''],
  ['Энергетик', s => PR.energy(), 1.3, ''],
  ['Чипсы', s => PR.chips(), 1.1, ''],
  ['Терминал «ОДОБРЕНО»', s => PR.terminal({ ok: true }), 1.1, 'Пик!'],
  ['Камера аптеки', s => PR.cctv({ wire: true }), 1.2, '«Муляж» — нет, настоящая'],
  ['Венчик', s => PR.whisk(), 0.85, 'Баба Валя'],
  ['Противень с булками', s => PR.tray({ buns: true }), 0.9, ''],
  ['Мешок муки', s => PR.flourSack({ dust: true }), 0.85, 'Артём садится — облако'],
  ['Тестомес', s => PR.mixer(), 0.42, 'Цех'],
  ['«Закрыто»', s => PR.closedSign(), 0.75, 'Дверь пекарни, Р1'],
  ['Бирка «вещдок»', s => PR.evidenceTag(), 1.2, 'На руле «Шторма»'],
  ['Пельмени в контейнере', s => PR.dumplings(), 1.3, 'Капитан Абрамова'],
  ['Монитор, запись камеры', s => PR.monitor({ kids: true }), 0.5, 'Опорный пункт'],
  ['Часы «Зуевы»', s => PR.clock(), 1.1, 'Тикают в хуке'],
  ['Скамейка остановки', s => PR.bench(), 0.45, ''],
  ['Лужа', s => PR.puddle(), 0.8, 'Кошелёк в луже'],
  ['Колокольчик двери', s => PR.doorBell(), 1.8, '«Дзынь»'],
  ['Прилавок с кассой', s => PR.counter({ register: true, w: 420 }), 0.3, 'Пекарня'],
  ['Гречка с сосисками', s => PR.plate(), 1.3, 'Ужин'],
  ['Кастрюля', s => PR.pot(), 1.1, ''],
];

module.exports = PR;
