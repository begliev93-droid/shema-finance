// Внешность персонажей «Если бы ты поступил иначе» (серия 1).
// Каждый look — данные + функции рисования волос/аксессуаров/деталей одежды в локальных координатах.
const { OL, SW, shade, tint, rng, P, S, line, ell, cloud, limb, spikyCap, fringe } = require('./svg');
const L = {};
// ---------- детали одежды ----------
const zipOpen = (inner, o = {}) => g => {
  const { cx, sY, hipY, sw } = g, w = o.w ?? sw * 0.22, hem = hipY + (o.hem ?? 12);
  let s = S(`M${P(cx - w, sY - 1)} Q${P(cx, sY + 12)} ${P(cx + w, sY - 1)} L${P(cx + w * 0.75, hem + 2)} L${P(cx - w * 0.75, hem + 2)} Z`, inner, { k: 5 });
  s += line(`M${P(cx - w, sY - 1)} L${P(cx - w * 0.75, hem + 2)} M${P(cx + w, sY - 1)} L${P(cx + w * 0.75, hem + 2)}`, SW);
  return s;
};
const pocket = (color, y, w = 28, h = 22, x = 0) => g => S(`M${P(g.cx + x - w, y(g))} L${P(g.cx + x + w, y(g))} L${P(g.cx + x + w - 3, y(g) + h)} Q${P(g.cx + x, y(g) + h + 4)} ${P(g.cx + x - w + 3, y(g) + h)} Z`, color, { k: 2, sw: 2.4 });

// ================= ПЕРСОНАЖИ =================
const SKIN = '#f6c9a4', SKIN2 = '#eab48c', SKIN_OLD = '#f1c3a3';

L.artyom = (() => {
  const hairC = '#1e1d26';
  return ({
    id: 'artyom', H: 440, rx: 62, ry: 70, skin: SKIN, hairC,
    shoulderW: 124, hipW: 104, armW: 30, torsoK: 0.44, hem: 22, armLen: 22,
    top: '#cdb48e', sleeve: '#cdb48e', hood: true, cuff: '#b79d78',
    pants: '#36507a', cuffs: '#4d6a96', socks: '#f2efe8', shoes: '#9a5a2e', sole: '#5b3419', shoeW: 38,
    torsoExtras: g => zipOpen('#2a2a30', { hem: 22 })(g) + pocket('#bfa47e', g => g.hipY - 16, 14, 18, -36)(g) + pocket('#bfa47e', g => g.hipY - 16, 14, 18, 36)(g)
      + line(`M${P(g.cx - 18, g.sY + 26)} l-3,18 M${P(g.cx + 18, g.sY + 26)} l3,18`, 2, '#f2efe8'),
    face: { eye: 'big', er: 15, iris: '#3b3f63', brow: 'up', nose: 'line', mouth: 'smile' },
    backHair: g => spikyCap(g, { color: hairC, n: 9, len: 0.4, seed: 11, a0: 150, a1: 392, sweep: 0.22, scale: 1.04, soft: true }),
    frontHair: g => fringe(g, { color: hairC, n: 6, base: -0.62, tip: [-0.3, -0.1], seed: 5, tilt: 0.07, side: 0.15, w: 1.03, soft: true }),
  });
})();

L.den = (() => {
  const hairC = '#7a4424';
  return ({
    id: 'den', H: 462, rx: 60, ry: 70, skin: '#f8c7a0', hairC,
    shoulderW: 126, hipW: 100, armW: 28, torsoK: 0.44, hem: 16, armLen: 18,
    top: '#f0a12a', hood: true, cuff: '#d98a1c',
    pants: '#2d3247', shoes: '#f2b02e', sole: '#ffffff', laces: '#ffffff', shoeW: 40, flare: -2,
    torsoExtras: g => zipOpen('#2f6b55', { hem: 16 })(g)
      + line(`M${P(g.cx - 16, g.sY + 20)} l-2,26 M${P(g.cx + 16, g.sY + 20)} l2,26`, 2.2, '#fff')
      + `<g transform="translate(${g.cx - g.sw / 2 - 6},${g.sY + 52}) rotate(8)">${S('M0,0 L16,-4 L18,8 L2,12 Z', '#7a3b22', { k: 0, sw: 2 })}${line('M3,4 l12,-3', 2.4, '#f3e6d0')}</g>`,
    face: { eye: 'big', er: 14, iris: '#5b7a3a', brow: 'sly', nose: 'button', noseC: '#f0a58a', mouth: 'smirk', freckles: true, look: 0.4 },
    backHair: g => spikyCap(g, { color: hairC, n: 7, len: 0.32, seed: 4, a0: 165, a1: 380, sweep: 0.25, soft: true, scale: 1.03 }),
    frontHair: g => fringe(g, { color: hairC, n: 5, base: -0.68, tip: [-0.5, -0.28], seed: 9, tilt: 0.12, side: 0.0, soft: true, w: 1.0, top: 1.6 })
      + S(`M${P(g.cx - 10, g.hy - g.ry * 0.95)} Q${P(g.cx + 10, g.hy - g.ry * 1.55)} ${P(g.cx + 45, g.hy - g.ry * 1.25)} Q${P(g.cx + 25, g.hy - g.ry * 1.15)} ${P(g.cx + 18, g.hy - g.ry * 0.85)} Z`, hairC, { k: 4 }),
  });
})();

L.igor = (() => {
  const hairC = '#2c3340';
  return ({
    id: 'igor', H: 610, rx: 52, ry: 62, skin: '#efbf96', hairC, jaw: 0.66,
    shoulderW: 150, hipW: 118, armW: 34, torsoK: 0.4, hem: 14, armLen: 26, belly: 4,
    top: '#c5a679', cuff: '#b2935f', pants: '#3f6f78', shoes: '#6b4426', shoeW: 42, pantsSeam: true,
    torsoExtras: g => {
      const { cx, sY, hipY } = g;
      let s = S(`M${P(cx - 30, sY - 2)} L${P(cx + 30, sY - 2)} L${P(cx + 22, hipY + 14)} L${P(cx - 22, hipY + 14)} Z`, '#4f8186', { k: 5 });
      s += line(`M${P(cx, sY + 10)} L${P(cx, hipY + 12)}`, 2, shade('#4f8186', 0.7));
      for (let i = 0; i < 4; i++) s += `<circle cx="${cx + 4}" cy="${sY + 24 + i * 34}" r="2.6" fill="${OL}"/>`;
      // воротник рубашки
      s += S(`M${P(cx - 22, sY - 4)} L${P(cx, sY + 14)} L${P(cx - 4, sY + 22)} L${P(cx - 30, sY + 6)} Z`, '#5a8f93', { k: 2, sw: 2.4 }) + S(`M${P(cx + 22, sY - 4)} L${P(cx, sY + 14)} L${P(cx + 4, sY + 22)} L${P(cx + 30, sY + 6)} Z`, '#5a8f93', { k: 2, sw: 2.4 });
      // полы куртки
      s += line(`M${P(cx - 30, sY - 2)} L${P(cx - 22, hipY + 14)} M${P(cx + 30, sY - 2)} L${P(cx + 22, hipY + 14)}`, SW);
      // лацканы
      s += S(`M${P(cx - 30, sY - 2)} L${P(cx - 48, sY + 4)} L${P(cx - 36, sY + 40)} Z`, '#b89a6c', { k: 2, sw: 2.4 }) + S(`M${P(cx + 30, sY - 2)} L${P(cx + 48, sY + 4)} L${P(cx + 36, sY + 40)} Z`, '#b89a6c', { k: 2, sw: 2.4 });
      s += pocket('#b89a6c', g => g.sY + 50, 16, 20, 50)(g);
      // ремень
      s += S(`M${P(cx - 22, hipY - 4)} L${P(cx + 22, hipY - 4)} L${P(cx + 22, hipY + 6)} L${P(cx - 22, hipY + 6)} Z`, '#5a3b22', { k: 0, sw: 2 }) + `<rect x="${cx - 7}" y="${hipY - 4}" width="14" height="10" fill="none" stroke="#c9a25a" stroke-width="2.4"/>`;
      return s;
    },
    face: { eye: 'small', er: 6, brow: 'flat', browT: 5, nose: 'line', mouth: 'tired', mouthW: 12, stubble: '#2c3340', bags: true, blush: false },
    backHair: g => S(`M${P(g.cx - g.rx * 1.02, g.hy + g.ry * 0.05)} Q${P(g.cx - g.rx * 1.12, g.hy - g.ry * 1.2)} ${P(g.cx, g.hy - g.ry * 1.12)} Q${P(g.cx + g.rx * 1.12, g.hy - g.ry * 1.2)} ${P(g.cx + g.rx * 1.02, g.hy + g.ry * 0.05)} Z`, hairC, { k: 5 }),
    frontHair: g => fringe(g, { color: hairC, n: 5, base: -0.72, tip: [-0.62, -0.5], seed: 3, tilt: 0.06, side: -0.05, soft: true, w: 1.0, top: 1.42 })
      + line(`M${P(g.cx - g.rx * 0.98, g.hy - g.ry * 0.1)} L${P(g.cx - g.rx * 0.98, g.hy + g.ry * 0.25)}`, 6, hairC),
    acc: g => {
      const { cx, hy, ry, rx } = g, ey = hy + ry * 0.12, dx = rx * 0.38;
      let s = '';
      for (const sd of [-1, 1]) s += `<rect x="${cx + sd * dx - 15}" y="${ey - 12}" width="30" height="24" rx="6" fill="#bfe3ef" fill-opacity="0.25" stroke="${OL}" stroke-width="3"/>`;
      s += line(`M${P(cx - dx + 15, ey - 2)} Q${P(cx, ey - 7)} ${P(cx + dx - 15, ey - 2)}`, 3) + line(`M${P(cx - dx - 15, ey - 4)} L${P(cx - rx * 0.97, ey - 6)} M${P(cx + dx + 15, ey - 4)} L${P(cx + rx * 0.97, ey - 6)}`, 3);
      return s;
    },
  });
})();

L.natasha = (() => {
  const hairC = '#9a4a2c';
  return ({
    id: 'natasha', H: 568, rx: 50, ry: 60, skin: '#f7cdb0', hairC, jaw: 0.5,
    shoulderW: 124, hipW: 110, armW: 28, torsoK: 0.42, hem: 26, armLen: 22,
    top: '#8fd0c8', sleeve: '#f1efe9', cuff: '#e0ddd5', pants: '#8fd0c8', shoes: '#f4f4f4', sole: '#cfcfcf', shoeW: 36,
    torsoExtras: g => {
      const { cx, sY, hipY } = g;
      let s = S(`M${P(cx - 18, sY - 2)} L${P(cx, sY + 26)} L${P(cx + 18, sY - 2)} Z`, '#f7cdb0', { k: 0, sw: 2.6 });
      // кардиган
      s += S(`M${P(cx - g.sw / 2, sY + 22)} Q${P(cx - g.sw / 2, sY)} ${P(cx - g.sw / 2 + 24, sY - 2)} L${P(cx - 20, sY - 2)} L${P(cx - 30, hipY + 26)} L${P(cx - g.hw / 2 - 6, hipY + 26)} Z`, '#f1efe9', { k: 6 });
      s += S(`M${P(cx + g.sw / 2, sY + 22)} Q${P(cx + g.sw / 2, sY)} ${P(cx + g.sw / 2 - 24, sY - 2)} L${P(cx + 20, sY - 2)} L${P(cx + 30, hipY + 26)} L${P(cx + g.hw / 2 + 6, hipY + 26)} Z`, '#f1efe9', { k: 6 });
      // бейдж
      s += S(`M${P(cx + 34, sY + 38)} L${P(cx + 54, sY + 36)} L${P(cx + 55, sY + 52)} L${P(cx + 35, sY + 54)} Z`, '#ffffff', { k: 0, sw: 2 }) + line(`M${P(cx + 38, sY + 44)} l12,-1`, 2, '#3a7bd5');
      return s;
    },
    face: { eye: 'small', er: 6.5, lashes: true, brow: 'up', browT: 3.6, nose: 'line', mouth: 'smile', mouthW: 11, lips: '#c76b6b', bags: true },
    backHair: g => S(`M${P(g.cx - g.rx * 1.08, g.hy + g.ry * 0.5)} Q${P(g.cx - g.rx * 1.25, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.15)} Q${P(g.cx + g.rx * 1.25, g.hy - g.ry * 1.25)} ${P(g.cx + g.rx * 1.08, g.hy + g.ry * 0.5)} Z`, hairC, { k: 6 })
      + cloud([[g.cx + 6, g.hy - g.ry * 1.25, 24], [g.cx - 12, g.hy - g.ry * 1.18, 16]], hairC),
    frontHair: g => S(`M${P(g.cx - g.rx * 1.02, g.hy + g.ry * 0.3)} Q${P(g.cx - g.rx * 0.9, g.hy - g.ry * 0.6)} ${P(g.cx - g.rx * 0.05, g.hy - g.ry * 0.72)} Q${P(g.cx + g.rx * 0.8, g.hy - g.ry * 0.55)} ${P(g.cx + g.rx * 1.02, g.hy + g.ry * 0.1)} Q${P(g.cx + g.rx * 1.3, g.hy - g.ry * 1.2)} ${P(g.cx, g.hy - g.ry * 1.12)} Q${P(g.cx - g.rx * 1.3, g.hy - g.ry * 1.2)} ${P(g.cx - g.rx * 1.02, g.hy + g.ry * 0.3)} Z`, hairC, { k: 5 })
      + S(`M${P(g.cx - g.rx * 0.9, g.hy - g.ry * 0.3)} Q${P(g.cx - g.rx * 0.75, g.hy + g.ry * 0.2)} ${P(g.cx - g.rx * 0.95, g.hy + g.ry * 0.55)} Q${P(g.cx - g.rx * 1.05, g.hy + g.ry * 0.1)} ${P(g.cx - g.rx * 0.98, g.hy - g.ry * 0.2)} Z`, hairC, { k: 2 })
      + `<rect x="${g.cx - 14}" y="${g.hy - g.ry * 1.14}" width="28" height="8" rx="4" fill="#e85d75" stroke="${OL}" stroke-width="2.4"/>`,
  });
})();

L.sonya = (() => {
  const hairC = '#4a2b1a';
  return ({
    id: 'sonya', H: 318, rx: 56, ry: 60, skin: '#fbd2b2', hairC, jaw: 0.52,
    shoulderW: 92, hipW: 80, armW: 22, torsoK: 0.5, hem: 26, armLen: 8, neck: 6, shoeH: 18,
    top: '#ffd23f', sleeve: '#f6f1ff', cuff: '#ef6f8f', pants: '#ef6f8f', socks: null,
    legs: '#f6f1ff', skirt: { color: '#ffd23f', len: 38, flare: 18 }, shoes: '#e2433b', sole: '#ffffff', shoeW: 30,
    torsoExtras: g => {
      const { cx, sY, hipY } = g;
      let s = '';
      for (let i = 0; i < 3; i++) s += line(`M${P(cx - g.sw / 2 - 2, sY + 40 + i * 12)} l10,0`, 0, '#fff');
      s += S(`M${P(cx - 20, sY - 2)} Q${P(cx, sY + 14)} ${P(cx + 20, sY - 2)} Z`, '#f6f1ff', { k: 0, sw: 2.4 });
      s += `<circle cx="${cx - 18}" cy="${hipY + 10}" r="7" fill="#ef6f8f" stroke="${OL}" stroke-width="2"/><circle cx="${cx + 20}" cy="${hipY - 14}" r="5" fill="#7ac74f" stroke="${OL}" stroke-width="2"/>`;
      return s;
    },
    face: { eye: 'big', er: 17, iris: '#6a4126', brow: 'up', browT: 3.6, nose: 'button', noseC: '#f6b59a', mouth: 'gap', mouthW: 11, lashes: true },
    backHair: g => {
      let s = '';
      for (const sd of [-1, 1]) {
        const x = g.cx + sd * g.rx * 1.15, y = g.hy - g.ry * 0.15;
        s += S(`M${P(x - sd * 6, y - 8)} Q${P(x + sd * 46, y - 20)} ${P(x + sd * 34, y + 40)} Q${P(x + sd * 14, y + 20)} ${P(x - sd * 6, y + 12)} Z`, hairC, { k: 4 });
        s += `<circle cx="${x}" cy="${y + 2}" r="8" fill="#ffd23f" stroke="${OL}" stroke-width="2.6"/>`;
      }
      return s + S(`M${P(g.cx - g.rx * 1.05, g.hy + g.ry * 0.1)} Q${P(g.cx - g.rx * 1.15, g.hy - g.ry * 1.2)} ${P(g.cx, g.hy - g.ry * 1.12)} Q${P(g.cx + g.rx * 1.15, g.hy - g.ry * 1.2)} ${P(g.cx + g.rx * 1.05, g.hy + g.ry * 0.1)} Z`, hairC, { k: 5 });
    },
    frontHair: g => fringe(g, { color: hairC, n: 6, base: -0.6, tip: [-0.3, -0.24], seed: 2, soft: true, side: 0.0, w: 1.0, top: 1.42 }),
  });
})();

L.babaValya = (() => {
  const hairC = '#eeeef2';
  return ({
    id: 'valya', H: 520, rx: 54, ry: 60, skin: SKIN_OLD, hairC, jaw: 0.62,
    shoulderW: 136, hipW: 136, armW: 32, torsoK: 0.5, hem: 0, armLen: 10, belly: 16, hemFlare: 6,
    top: '#f7f5f0', sleeve: '#f7f5f0', cuff: '#8fc1c4', legs: '#e6b79a',
    skirt: { color: '#3f4b5c', len: 120, flare: 4 }, shoes: '#3b2c26', shoeW: 36, shoeH: 18,
    torsoExtras: g => {
      const { cx, sY, hipY } = g;
      let s = S(`M${P(cx - 36, sY + 8)} L${P(cx + 36, sY + 8)} L${P(cx + 40, hipY - 6)} Q${P(cx + 64, hipY + 40 * (1 - (g.sit ?? 0) * 0.6))} ${P(cx + 56 + (g.sit ?? 0) * 30, hipY + 104 - (g.sit ?? 0) * 80)} Q${P(cx, hipY + 114 - (g.sit ?? 0) * 80)} ${P(cx - 56, hipY + 104 - (g.sit ?? 0) * 80)} Q${P(cx - 64, hipY + 40 * (1 - (g.sit ?? 0) * 0.6))} ${P(cx - 40, hipY - 6)} Z`, '#a8262e', { k: 10 });
      s += line(`M${P(cx - 36, sY + 8)} L${P(cx - 30, sY - 4)} M${P(cx + 36, sY + 8)} L${P(cx + 30, sY - 4)}`, 4, '#a8262e');
      if (!(g.sit > 0.5)) s += pocket('#8f1f27', g => g.hipY + 24, 26, 26)(g);
      // мука
      s += `<g fill="#fff" opacity="0.75"><ellipse cx="${cx - 24}" cy="${hipY + 70}" rx="12" ry="6"/><ellipse cx="${cx + 30}" cy="${sY + 40}" rx="7" ry="4"/><circle cx="${cx - 12}" cy="${hipY + 80}" r="3"/></g>`;
      return s;
    },
    prop: {
      side: 1, draw: (x, y) => `<g transform="translate(${x},${y}) rotate(-25)">${line('M0,0 L0,-62', 7, OL)}${line('M0,0 L0,-62', 3.5, '#8a5a35')}${[-12, -6, 0, 6, 12].map(w => line(`M0,-58 Q${w * 1.4},-100 0,-118 Q${-w * 1.4},-100 0,-58`, 2.2, '#9aa3ad')).join('')}</g>`,
    },
    face: { eye: 'smallwhite', er: 5.5, brow: 'up', browT: 3.4, browC: '#bdbdc6', nose: 'button', noseC: '#efae96', mouth: 'grin', mouthW: 11, wrinkles: true, lashes: true, lips: null },
    backHair: g => cloud([[g.cx - g.rx * 0.95, g.hy - g.ry * 0.1, 22], [g.cx - g.rx * 1.0, g.hy + g.ry * 0.35, 18], [g.cx + g.rx * 0.95, g.hy - g.ry * 0.1, 22], [g.cx + g.rx * 1.0, g.hy + g.ry * 0.35, 18], [g.cx - g.rx * 0.6, g.hy - g.ry * 0.75, 24], [g.cx + g.rx * 0.6, g.hy - g.ry * 0.75, 24], [g.cx, g.hy - g.ry * 0.9, 26]], hairC, { curls: true }),
    frontHair: g => cloud([[g.cx - g.rx * 0.55, g.hy - g.ry * 0.62, 15], [g.cx - g.rx * 0.2, g.hy - g.ry * 0.72, 15], [g.cx + g.rx * 0.2, g.hy - g.ry * 0.72, 15], [g.cx + g.rx * 0.55, g.hy - g.ry * 0.62, 15]], hairC, { curls: true }),
    acc: g => {
      const { cx, hy, ry, rx } = g, ey = hy + ry * 0.12, dx = rx * 0.38, by = hy - ry * 0.98;
      let s = '';
      for (const sd of [-1, 1]) s += `<circle cx="${cx + sd * dx}" cy="${ey}" r="14" fill="#cfefff" fill-opacity="0.25" stroke="${OL}" stroke-width="3"/>`;
      s += line(`M${P(cx - dx + 14, ey)} Q${P(cx, ey - 6)} ${P(cx + dx - 14, ey)}`, 3);
      // поварской колпак
      s += cloud([[cx - 34, by - 40, 26], [cx, by - 58, 32], [cx + 34, by - 40, 26], [cx - 14, by - 30, 24], [cx + 16, by - 30, 24]], '#ffffff', { shk: 0.88 });
      s += S(`M${P(cx - 46, by - 18)} L${P(cx + 46, by - 18)} L${P(cx + 48, by + 6)} Q${P(cx, by + 12)} ${P(cx - 48, by + 6)} Z`, '#ffffff', { k: 4, shadow: '#e1e6ea' });
      return s;
    },
  });
})();

L.nikolai = (() => {
  const hairC = '#9a9a9f';
  return ({
    id: 'nikolai', H: 585, rx: 56, ry: 64, skin: '#eeb38d', hairC, jaw: 0.7,
    shoulderW: 152, hipW: 132, armW: 36, torsoK: 0.42, hem: 30, armLen: 22, belly: 22, hemFlare: 6,
    top: '#f6f3ec', cuff: '#e4ded2', pants: '#3a3a44', shoes: '#2a2422', shoeW: 42,
    torsoExtras: g => {
      const { cx, sY, hipY } = g;
      let s = S(`M${P(cx - 24, sY - 4)} L${P(cx, sY + 18)} L${P(cx + 24, sY - 4)} L${P(cx + 30, sY + 8)} L${P(cx, sY + 30)} L${P(cx - 30, sY + 8)} Z`, '#ece6da', { k: 0, sw: 2.6 });
      s += line(`M${P(cx + 10, sY + 26)} Q${P(cx + 18, hipY - 20)} ${P(cx + 10, hipY + 30)}`, 2.4, shade('#f6f3ec', 0.75));
      for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) s += `<circle cx="${cx + 2 + sd * 22}" cy="${sY + 46 + i * 40}" r="4.5" fill="#d8d2c4" stroke="${OL}" stroke-width="2"/>`;
      s += `<g fill="#ffffff"><ellipse cx="${cx - 40}" cy="${hipY + 10}" rx="14" ry="7" opacity="0.9"/></g>`;
      s += `<text x="${cx - 46}" y="${sY + 62}" font-family="Georgia,serif" font-style="italic" font-size="13" fill="#a8262e">Зуевы</text>`;
      return s;
    },
    prop: {
      side: -1, draw: (x, y) => S(`M${P(x - 34, y - 26)} L${P(x + 28, y - 26)} Q${P(x + 34, y - 26)} ${P(x + 34, y - 18)} L${P(x + 34, y + 14)} Q${P(x + 34, y + 20)} ${P(x + 28, y + 20)} L${P(x - 34, y + 20)} Q${P(x - 40, y + 20)} ${P(x - 40, y + 14)} L${P(x - 40, y - 18)} Q${P(x - 40, y - 26)} ${P(x - 34, y - 26)} Z`, '#6b3e22', { k: 5 })
        + line(`M${P(x - 36, y - 16)} L${P(x + 30, y - 16)}`, 2.4, '#d9b56a') + `<rect x="${x + 22}" y="${y - 20}" width="8" height="8" fill="#d9b56a" stroke="${OL}" stroke-width="2"/>`,
    },
    face: { eye: 'small', er: 6.5, brow: 'sad', browT: 7, browW: 15, browC: '#5c5c64', nose: 'big', mouth: 'sad', mouthY: 0.7, mouthW: 10, mustache: '#6c6c74', mustacheW: 34, bags: true, blush: true },
    backHair: g => cloud([[g.cx - g.rx * 0.98, g.hy + g.ry * 0.02, 13], [g.cx - g.rx * 1.02, g.hy - g.ry * 0.25, 11], [g.cx + g.rx * 0.98, g.hy + g.ry * 0.02, 13], [g.cx + g.rx * 1.02, g.hy - g.ry * 0.25, 11]], hairC, { curls: true }),
    acc: g => `<ellipse cx="${g.cx - g.rx * 0.35}" cy="${g.hy - g.ry * 0.7}" rx="14" ry="7" fill="#fff" opacity="0.55" transform="rotate(-25 ${g.cx - g.rx * 0.35} ${g.hy - g.ry * 0.7})"/>`
      + line(`M${P(g.cx - 14, g.hy - g.ry * 0.55)} q14,-5 28,0`, 1.8, shade('#eeb38d', 0.72)),
  });
})();

L.katya = (() => {
  const hairC = '#1f1a22';
  return ({
    id: 'katya', H: 560, rx: 50, ry: 60, skin: '#f7d0b6', hairC, jaw: 0.5,
    shoulderW: 118, hipW: 104, armW: 26, torsoK: 0.42, hem: 18, armLen: 20,
    top: '#8e2d4a', cuff: '#7a243e', pants: '#2f4f86', shoes: '#efe8dc', sole: '#bfb4a2', shoeW: 34, flare: -3,
    torsoExtras: g => {
      const { cx, sY, hipY } = g;
      let s = S(`M${P(cx - 34, sY + 30)} L${P(cx + 34, sY + 30)} L${P(cx + 42, hipY + 60 - (g.sit ?? 0) * 45)} Q${P(cx, hipY + 66 - (g.sit ?? 0) * 45)} ${P(cx - 42, hipY + 60 - (g.sit ?? 0) * 45)} Z`, '#e7cf9f', { k: 6 });
      s += line(`M${P(cx - 34, sY + 30)} L${P(cx - 26, sY - 2)} M${P(cx + 34, sY + 30)} L${P(cx + 26, sY - 2)}`, 3, '#c9a96d');
      s += `<text x="${cx - 22}" y="${sY + 66}" font-family="Georgia,serif" font-style="italic" font-size="14" fill="#8e2d4a">Зуевы</text>`;
      s += S(`M${P(cx - 20, sY - 2)} Q${P(cx, sY + 12)} ${P(cx + 20, sY - 2)} Z`, '#f7d0b6', { k: 0, sw: 2.4 });
      return s;
    },
    prop: {
      side: 1, draw: () => '', front: (x, y) => `<g transform="translate(${x - 4},${y - 22}) rotate(8)">${S('M-11,-18 L11,-18 L11,20 L-11,20 Z', '#2a2a33', { k: 0, sw: 2.4 })}<rect x="-8" y="-14" width="16" height="28" fill="#7fc8ff"/></g>`,
    },
    face: { eye: 'small', er: 6.5, lashes: true, brow: 'flat', browT: 3.6, nose: 'line', mouth: 'flat', mouthW: 10, lips: '#b44a5c', look: 0.6 },
    backHair: g => S(`M${P(g.cx - g.rx * 1.18, g.hy + g.ry * 0.95)} Q${P(g.cx - g.rx * 1.4, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.18)} Q${P(g.cx + g.rx * 1.4, g.hy - g.ry * 1.25)} ${P(g.cx + g.rx * 1.18, g.hy + g.ry * 0.95)} Q${P(g.cx + g.rx * 0.9, g.hy + g.ry * 1.05)} ${P(g.cx + g.rx * 0.7, g.hy + g.ry * 0.9)} L${P(g.cx - g.rx * 0.7, g.hy + g.ry * 0.9)} Q${P(g.cx - g.rx * 0.9, g.hy + g.ry * 1.05)} ${P(g.cx - g.rx * 1.18, g.hy + g.ry * 0.95)} Z`, hairC, { k: 7 }),
    frontHair: g => S(`M${P(g.cx - g.rx * 1.1, g.hy + g.ry * 0.9)} Q${P(g.cx - g.rx * 1.0, g.hy - g.ry * 0.2)} ${P(g.cx - g.rx * 0.82, g.hy - g.ry * 0.42)} L${P(g.cx + g.rx * 0.82, g.hy - g.ry * 0.42)} Q${P(g.cx + g.rx * 1.0, g.hy - g.ry * 0.2)} ${P(g.cx + g.rx * 1.1, g.hy + g.ry * 0.9)} L${P(g.cx + g.rx * 1.2, g.hy + g.ry * 0.2)} Q${P(g.cx + g.rx * 1.35, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.16)} Q${P(g.cx - g.rx * 1.35, g.hy - g.ry * 1.25)} ${P(g.cx - g.rx * 1.2, g.hy + g.ry * 0.2)} Z`, hairC, { k: 5 }),
  });
})();

L.timur = (() => {
  const hairC = '#1c1816';
  return ({
    id: 'timur', H: 632, rx: 56, ry: 64, skin: '#d9a07a', hairC, jaw: 0.72,
    shoulderW: 168, hipW: 130, armW: 40, torsoK: 0.4, hem: 14, armLen: 24, belly: 12,
    top: '#f3f1ec', sleeve: '#d9a07a', pants: '#4a4f5c', shoes: '#22201f', shoeW: 44,
    torsoExtras: g => {
      const { cx, sY, hipY } = g;
      let s = S(`M${P(cx - 50, sY + 20)} L${P(cx + 50, sY + 20)} L${P(cx + 60, hipY + 74 - (g.sit ?? 0) * 55)} Q${P(cx, hipY + 80 - (g.sit ?? 0) * 55)} ${P(cx - 60, hipY + 74 - (g.sit ?? 0) * 55)} Z`, '#5b6b7a', { k: 8 });
      s += line(`M${P(cx - 50, sY + 20)} L${P(cx - 34, sY - 4)} M${P(cx + 50, sY + 20)} L${P(cx + 34, sY - 4)}`, 4, '#5b6b7a');
      s += `<g fill="#fff" opacity="0.8"><ellipse cx="${cx + 22}" cy="${hipY + 30}" rx="16" ry="8"/><ellipse cx="${cx - 26}" cy="${sY + 60}" rx="9" ry="5"/></g>`;
      s += S(`M${P(cx - 22, sY - 3)} Q${P(cx, sY + 12)} ${P(cx + 22, sY - 3)} Z`, '#d9a07a', { k: 0, sw: 2.4 });
      // короткие рукава футболки
      for (const sd of [-1, 1]) s += S(limb(cx + sd * (g.sw / 2 - 12), sY + 18, cx + sd * (g.sw / 2 + 4), sY + 58, 44, 40), '#f3f1ec', { k: 4 });
      return s;
    },
    prop: { side: 1, draw: () => '', front: (x, y) => S(`M${P(x - 20, y - 8)} Q${P(x - 24, y - 34)} ${P(x + 4, y - 36)} Q${P(x + 30, y - 32)} ${P(x + 22, y - 6)} Q${P(x, y + 2)} ${P(x - 20, y - 8)} Z`, '#c98a45', { k: 4 }) + line(`M${P(x - 10, y - 26)} l8,-4 M${P(x + 4, y - 28)} l8,-2`, 2, '#f1d3a0') },
    face: { eye: 'small', er: 6.5, brow: 'up', browT: 6, nose: 'big', mouth: 'grin', mouthW: 13, stubble: '#1c1816', blush: true },
    frontHair: g => S(`M${P(g.cx - g.rx * 1.02, g.hy - g.ry * 0.2)} Q${P(g.cx - g.rx * 1.05, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.2)} Q${P(g.cx + g.rx * 1.05, g.hy - g.ry * 1.25)} ${P(g.cx + g.rx * 1.02, g.hy - g.ry * 0.2)} Q${P(g.cx, g.hy - g.ry * 0.5)} ${P(g.cx - g.rx * 1.02, g.hy - g.ry * 0.2)} Z`, '#ffffff', { k: 5, shadow: '#dfe3e6' })
      + `<path d="M${P(g.cx - g.rx * 0.9, g.hy + g.ry * 0.35)} Q${P(g.cx - g.rx * 0.75, g.hy + g.ry * 1.08)} ${P(g.cx, g.hy + g.ry * 1.12)} Q${P(g.cx + g.rx * 0.75, g.hy + g.ry * 1.08)} ${P(g.cx + g.rx * 0.9, g.hy + g.ry * 0.35)} Q${P(g.cx + g.rx * 0.6, g.hy + g.ry * 0.85)} ${P(g.cx + 18, g.hy + g.ry * 0.85)} Q${P(g.cx, g.hy + g.ry * 0.75)} ${P(g.cx - 18, g.hy + g.ry * 0.85)} Q${P(g.cx - g.rx * 0.6, g.hy + g.ry * 0.85)} ${P(g.cx - g.rx * 0.9, g.hy + g.ry * 0.35)} Z" fill="${hairC}" stroke="${OL}" stroke-width="2.4" opacity="0.92"/>`,
  });
})();

L.abramova = (() => {
  const hairC = '#c8b48a';
  return ({
    id: 'abramova', H: 565, rx: 50, ry: 60, skin: '#f2c8aa', hairC, jaw: 0.55,
    shoulderW: 126, hipW: 108, armW: 28, torsoK: 0.42, hem: 22, armLen: 20,
    top: '#40597a', cuff: '#34496a', pants: '#2b3a52', shoes: '#151515', shoeW: 34, stripe: '#b8343f',
    torsoExtras: police(),
    face: { eye: 'small', er: 6, lid: true, brow: 'flat', browT: 3.6, nose: 'line', mouth: 'flat', mouthW: 10, bags: true, blush: false, lips: '#b8737a' },
    backHair: g => S(`M${P(g.cx - g.rx * 1.08, g.hy + g.ry * 0.4)} Q${P(g.cx - g.rx * 1.25, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.18)} Q${P(g.cx + g.rx * 1.25, g.hy - g.ry * 1.25)} ${P(g.cx + g.rx * 1.08, g.hy + g.ry * 0.4)} Z`, hairC, { k: 6 }),
    frontHair: g => S(`M${P(g.cx - g.rx * 1.06, g.hy + g.ry * 0.35)} Q${P(g.cx - g.rx * 1.0, g.hy - g.ry * 0.55)} ${P(g.cx - g.rx * 0.2, g.hy - g.ry * 0.62)} Q${P(g.cx + g.rx * 0.6, g.hy - g.ry * 0.62)} ${P(g.cx + g.rx * 0.9, g.hy - g.ry * 0.2)} Q${P(g.cx + g.rx * 1.05, g.hy - g.ry * 0.05)} ${P(g.cx + g.rx * 1.06, g.hy + g.ry * 0.25)} Q${P(g.cx + g.rx * 1.35, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.16)} Q${P(g.cx - g.rx * 1.35, g.hy - g.ry * 1.2)} ${P(g.cx - g.rx * 1.06, g.hy + g.ry * 0.35)} Z`, hairC, { k: 5 })
      + line(`M${P(g.cx - g.rx * 0.3, g.hy - g.ry * 1.05)} Q${P(g.cx - g.rx * 0.5, g.hy - g.ry * 0.75)} ${P(g.cx - g.rx * 0.2, g.hy - g.ry * 0.6)}`, 2, shade(hairC, 0.7)),
  });
})();
function police() {
  return g => {
    const { cx, sY, hipY } = g;
    let s = S(`M${P(cx - 24, sY - 3)} L${P(cx, sY + 30)} L${P(cx + 24, sY - 3)} Z`, '#bcd6f0', { k: 0, sw: 2.4 });
    s += S(`M${P(cx - 4, sY + 10)} L${P(cx + 4, sY + 10)} L${P(cx + 5, sY + 32)} L${P(cx - 5, sY + 32)} Z`, '#1d2738', { k: 0, sw: 1.6 });
    s += line(`M${P(cx - 24, sY - 3)} L${P(cx - 2, sY + 40)} L${P(cx - 2, hipY + 20)} M${P(cx + 24, sY - 3)} L${P(cx + 2, sY + 40)}`, 2.6);
    for (let i = 0; i < 3; i++) s += `<circle cx="${cx + 8}" cy="${sY + 56 + i * 30}" r="3.6" fill="#d9b56a" stroke="${OL}" stroke-width="1.6"/>`;
    for (const sd of [-1, 1]) s += S(`M${P(cx + sd * 26, sY + 2)} L${P(cx + sd * (g.sw / 2 - 4), sY + 6)} L${P(cx + sd * (g.sw / 2 - 6), sY + 16)} L${P(cx + sd * 26, sY + 12)} Z`, '#2b3a52', { k: 0, sw: 2 }) + `<circle cx="${cx + sd * (g.sw / 2 - 20)}" cy="${sY + 10}" r="2.6" fill="#e6c36a"/>`;
    s += pocket('#3a5170', g2 => g2.sY + 40, 14, 18, -34)(g) + pocket('#3a5170', g2 => g2.sY + 40, 14, 18, 34)(g);
    return s;
  };
}

L.semenov = (() => {
  const hairC = '#4a3c33';
  return ({
    id: 'semenov', H: 595, rx: 56, ry: 62, skin: '#eab18d', hairC, jaw: 0.72,
    shoulderW: 150, hipW: 128, armW: 34, torsoK: 0.42, hem: 22, armLen: 22, belly: 20,
    top: '#40597a', cuff: '#34496a', pants: '#2b3a52', shoes: '#151515', shoeW: 42, stripe: '#b8343f',
    torsoExtras: police(),
    face: { eye: 'small', er: 6, brow: 'flat', browT: 6, nose: 'big', mouth: 'flat', mouthY: 0.72, mouthW: 9, mustache: '#4a3c33', mustacheW: 26 },
    backHair: g => S(`M${P(g.cx - g.rx * 1.02, g.hy + g.ry * 0.1)} Q${P(g.cx - g.rx * 1.05, g.hy - g.ry * 0.6)} ${P(g.cx, g.hy - g.ry * 0.7)} Q${P(g.cx + g.rx * 1.05, g.hy - g.ry * 0.6)} ${P(g.cx + g.rx * 1.02, g.hy + g.ry * 0.1)} Z`, '#8a8075', { k: 3 }),
    acc: g => {
      const { cx, hy, ry, rx } = g, y = hy - ry * 0.62;
      let s = S(`M${P(cx - rx * 1.25, y - 34)} Q${P(cx, y - 70)} ${P(cx + rx * 1.25, y - 34)} Q${P(cx + rx * 1.1, y - 6)} ${P(cx + rx * 0.95, y + 2)} L${P(cx - rx * 0.95, y + 2)} Q${P(cx - rx * 1.1, y - 6)} ${P(cx - rx * 1.25, y - 34)} Z`, '#2b3a52', { k: 6 });
      s += S(`M${P(cx - rx * 0.98, y - 12)} L${P(cx + rx * 0.98, y - 12)} L${P(cx + rx * 0.98, y + 4)} L${P(cx - rx * 0.98, y + 4)} Z`, '#b8343f', { k: 0, sw: 2.4 });
      s += S(`M${P(cx - rx * 0.95, y + 2)} Q${P(cx, y + 26)} ${P(cx + rx * 0.95, y + 2)} Z`, '#151515', { k: 0, sw: 2.4 });
      s += `<circle cx="${cx}" cy="${y - 26}" r="8" fill="#e6c36a" stroke="${OL}" stroke-width="2"/>`;
      return s;
    },
  });
})();

L.vadik = (() => {
  const hairC = '#c49a5a';
  return ({
    id: 'vadik', H: 600, rx: 46, ry: 60, skin: '#f3c9a8', hairC, jaw: 0.5,
    shoulderW: 116, hipW: 92, armW: 26, torsoK: 0.42, hem: 26, armLen: 22,
    top: '#8b8f99', hood: true, cuff: '#777b85', pants: '#1f1f26', shoes: '#ffffff', sole: '#d84a3a', laces: '#d84a3a', shoeW: 38, flare: -4, stripe: '#ffffff',
    torsoExtras: g => pocket('#7b808a', g2 => g2.hipY - 10, 34, 24)(g) + line(`M${P(g.cx - 12, g.sY + 14)} l-2,30 M${P(g.cx + 12, g.sY + 14)} l2,30`, 2.2, '#eee'),
    face: { eye: 'small', er: 5.5, lid: true, brow: 'flat', browT: 3.6, nose: 'line', mouth: 'flat', mouthW: 9, blush: false, look: -0.8 },
    backHair: g => S(`M${P(g.cx - g.rx * 1.06, g.hy + g.ry * 0.35)} L${P(g.cx - g.rx * 1.12, g.hy - g.ry * 0.2)} L${P(g.cx + g.rx * 1.12, g.hy - g.ry * 0.2)} L${P(g.cx + g.rx * 1.06, g.hy + g.ry * 0.35)} Z`, hairC, { k: 3 }),
    acc: g => {
      const { cx, hy, ry, rx } = g;
      let s = S(`M${P(cx - rx * 1.12, hy - ry * 0.28)} Q${P(cx - rx * 1.2, hy - ry * 1.5)} ${P(cx, hy - ry * 1.42)} Q${P(cx + rx * 1.2, hy - ry * 1.5)} ${P(cx + rx * 1.12, hy - ry * 0.28)} Z`, '#2c2f3a', { k: 6 });
      s += S(`M${P(cx - rx * 1.16, hy - ry * 0.5)} L${P(cx + rx * 1.16, hy - ry * 0.5)} L${P(cx + rx * 1.14, hy - ry * 0.2)} L${P(cx - rx * 1.14, hy - ry * 0.2)} Z`, '#3a3e4b', { k: 0 });
      for (let i = -3; i <= 3; i++) s += line(`M${P(cx + i * rx * 0.3, hy - ry * 0.48)} l0,${ry * 0.24}`, 1.6, '#23252e');
      return s;
    },
    prop: { side: -1, draw: () => '', front: (x, y) => `<g transform="translate(${x + 2},${y - 18}) rotate(-6)">${S('M-10,-16 L10,-16 L10,18 L-10,18 Z', '#18181d', { k: 0, sw: 2.4 })}<circle cx="0" cy="-10" r="3" fill="#fff"/></g>` },
  });
})();

L.liza = (() => {
  const hairC = '#d8a25e';
  return ({
    id: 'liza', H: 432, rx: 58, ry: 68, skin: '#f9d3b6', hairC, jaw: 0.5,
    shoulderW: 108, hipW: 94, armW: 24, torsoK: 0.44, hem: 18, armLen: 18,
    top: '#6f9bd1', cuff: '#5d88bd', pants: '#2c2c3a', shoes: '#ffffff', sole: '#e9b7c6', laces: '#e9b7c6', shoeW: 32, flare: -4,
    torsoExtras: g => zipOpen('#f6e2a8', { hem: 18, w: 22 })(g) + `<g transform="translate(${g.cx},${g.sY + 44})"><path d="M0,6 C-10,-4 -8,-12 0,-6 C8,-12 10,-4 0,6 Z" fill="#e85d75" stroke="${OL}" stroke-width="1.8"/></g>`
      + pocket('#5d88bd', g2 => g2.sY + 30, 12, 14, -36)(g) + pocket('#5d88bd', g2 => g2.sY + 30, 12, 14, 36)(g),
    face: { eye: 'big', er: 15, iris: '#3f6fa8', lashes: true, brow: 'up', browT: 3.4, nose: 'button', noseC: '#f5b8a0', mouth: 'smile', mouthW: 11 },
    backHair: g => S(`M${P(g.cx - g.rx * 1.12, g.hy + g.ry * 1.9)} Q${P(g.cx - g.rx * 1.35, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.16)} Q${P(g.cx + g.rx * 1.35, g.hy - g.ry * 1.25)} ${P(g.cx + g.rx * 1.12, g.hy + g.ry * 1.9)} Q${P(g.cx, g.hy + g.ry * 2.05)} ${P(g.cx - g.rx * 1.12, g.hy + g.ry * 1.9)} Z`, hairC, { k: 8 }),
    frontHair: g => S(`M${P(g.cx - g.rx * 1.02, g.hy - g.ry * 0.1)} Q${P(g.cx - g.rx * 1.2, g.hy - g.ry * 1.2)} ${P(g.cx, g.hy - g.ry * 1.12)} Q${P(g.cx + g.rx * 1.2, g.hy - g.ry * 1.2)} ${P(g.cx + g.rx * 1.02, g.hy - g.ry * 0.1)} Q${P(g.cx + g.rx * 0.6, g.hy - g.ry * 0.7)} ${P(g.cx, g.hy - g.ry * 0.62)} Q${P(g.cx - g.rx * 0.6, g.hy - g.ry * 0.7)} ${P(g.cx - g.rx * 1.02, g.hy - g.ry * 0.1)} Z`, hairC, { k: 5 })
      + S(`M${P(g.cx + g.rx * 1.02, g.hy - g.ry * 0.1)} Q${P(g.cx + g.rx * 0.9, g.hy + g.ry * 0.6)} ${P(g.cx + g.rx * 1.05, g.hy + g.ry * 0.95)} Q${P(g.cx + g.rx * 1.18, g.hy + g.ry * 0.3)} ${P(g.cx + g.rx * 1.1, g.hy - g.ry * 0.2)} Z`, hairC, { k: 2 })
      + line(`M${P(g.cx - g.rx * 0.98, g.hy - g.ry * 0.45)} Q${P(g.cx, g.hy - g.ry * 1.05)} ${P(g.cx + g.rx * 0.98, g.hy - g.ry * 0.45)}`, 7, '#e85d75'),
  });
})();


module.exports = L;
