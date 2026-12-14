// Генератор персонажей мультсериала «Если бы ты поступил иначе», серия 1.
// node build.js → out/*.svg (+ render.js → PNG)
const fs = require('fs');
const path = require('path');

const OL = '#2b2320';
const SW = 3.2;
let uid = 0;

// ---------- цвет ----------
const h2r = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const r2h = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const shade = (h, k = 0.8) => r2h(h2r(h).map(v => v * k));
const tint = (h, k = 0.3) => r2h(h2r(h).map(v => v + (255 - v) * k));

// ---------- seeded random ----------
function rng(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

const P = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;

// Заливка с «полумесяцем» тени снизу-справа (свет сверху-слева) + контур
function S(d, fill, o = {}) {
  const k = o.k ?? 7, id = 'c' + (uid++), sh = o.shadow ?? shade(fill, 0.8);
  let s = '';
  if (k > 0) {
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
    s += `<path d="${d}" fill="${sh}"/>`;
    s += `<g clip-path="url(#${id})"><path d="${d}" fill="${fill}" transform="translate(${-k},${-k * 0.45})"/></g>`;
  } else s += `<path d="${d}" fill="${fill}"/>`;
  if (!o.noStroke) s += `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${o.sw ?? SW}" stroke-linejoin="round" stroke-linecap="round"/>`;
  return s;
}
const line = (d, w = SW, c = OL, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ell = (x, y, rx, ry, fill, stroke = true, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${stroke ? `stroke="${OL}" stroke-width="${SW}"` : ''} ${extra}/>`;

// Объединённый контур из кругов (кудри, облака, колпак)
function cloud(circles, fill, o = {}) {
  const sh = shade(fill, o.shk ?? 0.86);
  let s = '<g>';
  s += circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${OL}" stroke="${OL}" stroke-width="${SW * 2}"/>`).join('');
  s += circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${sh}"/>`).join('');
  s += circles.map(([x, y, r]) => `<circle cx="${x - r * 0.18}" cy="${y - r * 0.2}" r="${r * 0.78}" fill="${fill}"/>`).join('');
  if (o.curls) s += circles.map(([x, y, r]) => line(`M${P(x - r * 0.45, y + r * 0.1)} Q${P(x, y - r * 0.55)} ${P(x + r * 0.4, y + r * 0.05)}`, 1.8, shade(fill, 0.7))).join('');
  return s + '</g>';
}

// Сужающаяся «капсула» (руки, ноги, шея)
function limb(x1, y1, x2, y2, w1, w2) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const a = [x1 + nx * w1 / 2, y1 + ny * w1 / 2], b = [x2 + nx * w2 / 2, y2 + ny * w2 / 2];
  const c = [x2 - nx * w2 / 2, y2 - ny * w2 / 2], d = [x1 - nx * w1 / 2, y1 - ny * w1 / 2];
  return `M${P(...a)} L${P(...b)} A${w2 / 2} ${w2 / 2} 0 0 0 ${P(...c)} L${P(...d)} A${w1 / 2} ${w1 / 2} 0 0 0 ${P(...a)} Z`;
}

// Изогнутая «трубка» по квадратичной кривой (рука с лёгким изгибом в локте)
function bend(x1, y1, qx, qy, x2, y2, w1, w2) {
  const N = 14, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, mt = 1 - t;
    const x = mt * mt * x1 + 2 * mt * t * qx + t * t * x2, y = mt * mt * y1 + 2 * mt * t * qy + t * t * y2;
    const dx = 2 * mt * (qx - x1) + 2 * t * (x2 - qx), dy = 2 * mt * (qy - y1) + 2 * t * (y2 - qy), l = Math.hypot(dx, dy);
    const w = (w1 + (w2 - w1) * t) / 2, nx = -dy / l * w, ny = dx / l * w;
    L.push([x + nx, y + ny]); R.push([x - nx, y - ny]);
  }
  return `M${P(...L[0])} ` + L.slice(1).map(p => `L${P(...p)}`).join(' ')
    + ` A${w2 / 2} ${w2 / 2} 0 0 0 ${P(...R[N])} ` + R.slice(0, N).reverse().map(p => `L${P(...p)}`).join(' ')
    + ` A${w1 / 2} ${w1 / 2} 0 0 0 ${P(...L[0])} Z`;
}

// ---------- голова и лицо ----------
function headPath(cx, hy, rx, ry, jaw = 0.55) {
  return `M${P(cx, hy - ry)} C${P(cx + rx * 1.05, hy - ry)} ${P(cx + rx * 1.06, hy + ry * 0.35)} ${P(cx + rx * jaw, hy + ry * 0.82)}`
    + ` Q${P(cx, hy + ry * 1.1)} ${P(cx - rx * jaw, hy + ry * 0.82)}`
    + ` C${P(cx - rx * 1.06, hy + ry * 0.35)} ${P(cx - rx * 1.05, hy - ry)} ${P(cx, hy - ry)} Z`;
}
function ears(g, skin) {
  const { cx, hy, rx, ry } = g, er = rx / 60;
  let s = '';
  for (const sd of [-1, 1]) {
    const x = cx + sd * rx * 0.96, y = hy + ry * 0.18;
    s += S(`M${P(x, y - 14 * er)} Q${P(x + sd * 16 * er, y - 18 * er)} ${P(x + sd * 13 * er, y + 2 * er)} Q${P(x + sd * 10 * er, y + 16 * er)} ${P(x - sd * 2, y + 12 * er)} Z`, skin, { k: 3 });
    s += line(`M${P(x + sd * 4 * er, y - 6 * er)} Q${P(x + sd * 10 * er, y - 4 * er)} ${P(x + sd * 6 * er, y + 6 * er)}`, 2, shade(skin, 0.7));
  }
  return s;
}

function face(g, f, hairC) {
  const { cx, hy, rx, ry } = g;
  const sc = rx / 60;
  const ey = hy + ry * (f.eyeY ?? 0.12), dx = rx * (f.eyeDX ?? 0.38);
  let s = '';
  // румянец / веснушки
  if (f.blush !== false) for (const sd of [-1, 1]) s += ell(cx + sd * rx * 0.55, hy + ry * 0.45, 11 * sc, 6 * sc, '#ff8f8f', false, 'opacity="0.4"');
  if (f.freckles) {
    const r = rng(7);
    for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) s += `<circle cx="${cx + sd * (rx * 0.42 + r() * rx * 0.25)}" cy="${hy + ry * (0.32 + r() * 0.18)}" r="${1.6 * sc}" fill="#b8643f" opacity="0.8"/>`;
  }
  if (f.wrinkles) for (const sd of [-1, 1]) {
    s += line(`M${P(cx + sd * (dx + 14 * sc), ey - 2)} l${sd * 7 * sc},-3 M${P(cx + sd * (dx + 14 * sc), ey + 3)} l${sd * 7 * sc},3`, 1.6, shade(f.skin, 0.7));
    s += line(`M${P(cx + sd * rx * 0.32, hy + ry * 0.4)} Q${P(cx + sd * rx * 0.4, hy + ry * 0.55)} ${P(cx + sd * rx * 0.3, hy + ry * 0.66)}`, 1.8, shade(f.skin, 0.72));
  }
  if (f.stubble) s += `<path d="M${P(cx - rx * 0.78, hy + ry * 0.3)} Q${P(cx - rx * 0.7, hy + ry * 0.95)} ${P(cx, hy + ry * 1.02)} Q${P(cx + rx * 0.7, hy + ry * 0.95)} ${P(cx + rx * 0.78, hy + ry * 0.3)} Q${P(cx + rx * 0.5, hy + ry * 0.62)} ${P(cx, hy + ry * 0.66)} Q${P(cx - rx * 0.5, hy + ry * 0.62)} ${P(cx - rx * 0.78, hy + ry * 0.3)} Z" fill="${f.stubble}" opacity="0.35"/>`;

  // глаза
  for (const sd of [-1, 1]) {
    const x = cx + sd * dx;
    if (f.eye === 'big') {
      const er = (f.er ?? 15) * sc;
      s += ell(x, ey, er * 0.8, er, '#fff');
      const px = x + (f.look ?? 0) * er * 0.3 + sd * 0.5;
      s += ell(px, ey + er * 0.12, er * 0.52, er * 0.66, f.iris ?? '#3a2a20', false);
      s += ell(px, ey + er * 0.15, er * 0.28, er * 0.36, '#151010', false);
      s += `<circle cx="${px - er * 0.2}" cy="${ey - er * 0.22}" r="${er * 0.2}" fill="#fff"/>`;
      if (f.lashes) s += line(`M${P(x + sd * er * 0.75, ey - er * 0.6)} l${sd * 6 * sc},-5`, 2.4);
      if (f.lid) s += `<path d="M${P(x - er * 0.85, ey - er * 0.15)} Q${P(x, ey - er * 1.25)} ${P(x + er * 0.85, ey - er * 0.15)} Z" fill="${f.skin}" stroke="${OL}" stroke-width="2.4"/>`;
    } else {
      const er = (f.er ?? 6) * sc;
      if (f.eye === 'smallwhite') s += ell(x, ey, er * 1.5, er * 1.25, '#fff', true, 'stroke-width="2"');
      s += ell(x + (f.look ?? 0) * 2, ey, er * 0.7, er, OL, false);
      s += `<circle cx="${x - er * 0.2 + (f.look ?? 0) * 2}" cy="${ey - er * 0.35}" r="${er * 0.28}" fill="#fff"/>`;
      if (f.lid) s += line(`M${P(x - er * 1.4, ey - er * 0.6)} Q${P(x, ey - er * 1.3)} ${P(x + er * 1.4, ey - er * 0.6)}`, 2.6);
      if (f.bags) s += line(`M${P(x - er * 1.2, ey + er * 1.6)} Q${P(x, ey + er * 2.3)} ${P(x + er * 1.2, ey + er * 1.6)}`, 1.6, shade(f.skin, 0.7));
      if (f.lashes) s += line(`M${P(x + sd * er * 0.8, ey - er * 0.7)} l${sd * 5 * sc},-4`, 2.2);
    }
  }
  // брови
  const by = ey - (f.eye === 'big' ? (f.er ?? 15) * sc + 9 * sc : 13 * sc);
  const bw = (f.browW ?? 13) * sc, bc = f.browC ?? shade(hairC, 0.8), bt = (f.browT ?? 4.5) * sc;
  for (const sd of [-1, 1]) {
    const x = cx + sd * dx;
    let inner = 0, outer = 0, mid = -3;
    switch (f.brow) {
      case 'sad': inner = -6; outer = 3; mid = -2; break;
      case 'angry': inner = 5; outer = -4; mid = 0; break;
      case 'sly': if (sd > 0) { inner = -3; outer = -7; mid = -9; } else { inner = 2; outer = 1; mid = 0; } break;
      case 'up': inner = -2; outer = -1; mid = -7; break;
      case 'flat': mid = -1; break;
    }
    const xi = x - sd * bw, xo = x + sd * bw;
    s += line(`M${P(xi, by + inner * sc)} Q${P(x, by + mid * sc)} ${P(xo, by + outer * sc)}`, bt, bc);
  }
  // нос
  const ny = hy + ry * (f.noseY ?? 0.36);
  if (f.nose === 'button') s += ell(cx, ny, 6.5 * sc, 5 * sc, f.noseC ?? shade(f.skin, 0.9), true, `stroke-width="2.2"`);
  else if (f.nose === 'big') s += line(`M${P(cx - 2, ny - 16 * sc)} Q${P(cx + 10 * sc, ny + 2)} ${P(cx + 1, ny + 6 * sc)} Q${P(cx - 6 * sc, ny + 7 * sc)} ${P(cx - 9 * sc, ny + 2)}`, 2.6);
  else line;
  if (!f.nose || f.nose === 'line') s += line(`M${P(cx + 1, ny - 8 * sc)} Q${P(cx + 6 * sc, ny + 2)} ${P(cx - 3 * sc, ny + 4 * sc)}`, 2.4);

  // усы
  if (f.mustache) {
    const my = ny + 9 * sc, w = f.mustacheW ?? 30;
    s += S(`M${P(cx, my - 4 * sc)} Q${P(cx + w * 0.6 * sc, my - 10 * sc)} ${P(cx + w * sc, my + 8 * sc)} Q${P(cx + w * 0.55 * sc, my + 5 * sc)} ${P(cx, my + 6 * sc)} Q${P(cx - w * 0.55 * sc, my + 5 * sc)} ${P(cx - w * sc, my + 8 * sc)} Q${P(cx - w * 0.6 * sc, my - 10 * sc)} ${P(cx, my - 4 * sc)} Z`, f.mustache, { k: 3 });
  }
  // рот
  const my = hy + ry * (f.mouthY ?? 0.6), mw = (f.mouthW ?? 13) * sc;
  switch (f.mouth) {
    case 'grin': {
      const d = `M${P(cx - mw * 1.3, my - 3)} Q${P(cx, my + mw * 0.2)} ${P(cx + mw * 1.3, my - 3)} Q${P(cx + mw * 0.9, my + mw * 1.5)} ${P(cx, my + mw * 1.4)} Q${P(cx - mw * 0.9, my + mw * 1.5)} ${P(cx - mw * 1.3, my - 3)} Z`;
      const id = 'm' + (uid++);
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#7d2b2b"/><g clip-path="url(#${id})"><ellipse cx="${cx}" cy="${my + mw * 1.35}" rx="${mw * 0.8}" ry="${mw * 0.55}" fill="#e8737a"/><rect x="${cx - mw * 1.3}" y="${my - 6}" width="${mw * 2.6}" height="${mw * 0.42 + 4}" fill="#fff"/></g>`;
      s += `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
      break;
    }
    case 'open': s += ell(cx, my + 3, mw * 0.5, mw * 0.62, '#7d2b2b'); break;
    case 'smirk': s += line(`M${P(cx - mw, my + 1)} Q${P(cx + mw * 0.2, my + mw * 0.55)} ${P(cx + mw * 1.1, my - mw * 0.35)}`, 3); break;
    case 'sad': s += line(`M${P(cx - mw * 0.8, my + 4)} Q${P(cx, my - mw * 0.3)} ${P(cx + mw * 0.8, my + 4)}`, 3); break;
    case 'flat': s += line(`M${P(cx - mw * 0.7, my + 2)} Q${P(cx, my + 3.5)} ${P(cx + mw * 0.7, my + 1)}`, 3); break;
    case 'tired': s += line(`M${P(cx - mw * 0.8, my + 2)} Q${P(cx, my + mw * 0.35)} ${P(cx + mw * 0.8, my)}`, 3); break;
    case 'gap': {
      const d = `M${P(cx - mw * 1.1, my - 2)} Q${P(cx, my + 1)} ${P(cx + mw * 1.1, my - 2)} Q${P(cx, my + mw * 1.5)} ${P(cx - mw * 1.1, my - 2)} Z`;
      s += `<path d="${d}" fill="#7d2b2b" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
      s += `<rect x="${cx - mw * 0.7}" y="${my - 1}" width="${mw * 0.55}" height="${mw * 0.38}" fill="#fff"/><rect x="${cx + mw * 0.15}" y="${my - 1}" width="${mw * 0.55}" height="${mw * 0.38}" fill="#fff"/>`;
      break;
    }
    default: s += line(`M${P(cx - mw, my)} Q${P(cx, my + mw * 0.75)} ${P(cx + mw, my)}`, 3);
  }
  if (f.lips) s += line(`M${P(cx - mw * 0.6, my + mw * 0.55)} Q${P(cx, my + mw * 0.75)} ${P(cx + mw * 0.6, my + mw * 0.55)}`, 2, f.lips);
  return s;
}

// ---------- причёски ----------
function spikyCap(g, o) {
  const { cx, hy, rx, ry } = g, r = rng(o.seed ?? 1), sc = o.scale ?? 1.06;
  const a0 = (o.a0 ?? 155) * Math.PI / 180, a1 = (o.a1 ?? 385) * Math.PI / 180, n = o.n ?? 10;
  const ex = (t, k) => [cx + rx * sc * k * Math.cos(t), hy - (o.lift ?? 0.05) * ry + ry * sc * k * Math.sin(t)];
  let d = `M${P(...ex(a0, 1))}`;
  for (let i = 0; i < n; i++) {
    const t0 = a0 + (a1 - a0) * i / n, t1 = a0 + (a1 - a0) * (i + 1) / n, tm = (t0 + t1) / 2 + (o.sweep ?? 0.12);
    const len = 1 + (o.len ?? 0.35) * (0.6 + r() * 0.7);
    const tip = ex(tm, len), nb = ex(t1, 1);
    if (o.soft) {
      const c1 = ex(t0 + (tm - t0) * 0.2, len * 0.92), c2 = ex(tm + 0.25, 1.02);
      d += ` Q${P(...c1)} ${P(...tip)} Q${P(...c2)} ${P(...nb)}`;
    } else d += ` L${P(...tip)} L${P(...nb)}`;
  }
  d += ` L${P(cx + rx * 0.6, hy + ry * 0.3)} L${P(cx - rx * 0.6, hy + ry * 0.3)} Z`;
  return S(d, o.color, { k: 8 });
}
function fringe(g, o) {
  const { cx, hy, rx, ry } = g, r = rng(o.seed ?? 2), n = o.n ?? 6;
  const xL = cx - rx * (o.w ?? 1.0), xR = cx + rx * (o.w ?? 1.0);
  const yS = hy + ry * (o.side ?? 0.05);
  const baseY = x => hy + ry * (o.base ?? -0.55) - ry * 0.12 * (1 - ((x - cx) / rx) ** 2);
  let d = `M${P(xL, yS)}`;
  let prev = [xL, yS];
  for (let i = 0; i < n; i++) {
    const tx = xL + (i + 0.5) * (xR - xL) / n + (o.tilt ?? 0) * rx;
    const ty = hy + ry * ((o.tip ?? [-0.25, -0.05])[0] + r() * ((o.tip ?? [-0.25, -0.05])[1] - (o.tip ?? [-0.25, -0.05])[0]));
    const bx = xL + (i + 1) * (xR - xL) / n, by = i === n - 1 ? yS : baseY(bx);
    if (o.soft) d += ` Q${P(prev[0] + (tx - prev[0]) * 0.3, ty)} ${P(tx, ty)} Q${P(tx + (bx - tx) * 0.2, by - 4)} ${P(bx, by)}`;
    else d += ` L${P(tx, ty)} L${P(bx, by)}`;
    prev = [bx, by];
  }
  const top = hy - ry * (o.top ?? 1.45);
  d += ` C${P(cx + rx * 1.32, top)} ${P(cx - rx * 1.32, top)} ${P(xL, yS)} Z`;
  return S(d, o.color, { k: 7 });
}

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

// ---------- детали одежды ----------
const zipOpen = (inner, o = {}) => g => {
  const { cx, sY, hipY, sw } = g, w = o.w ?? sw * 0.22, hem = hipY + (o.hem ?? 12);
  let s = S(`M${P(cx - w, sY - 1)} Q${P(cx, sY + 12)} ${P(cx + w, sY - 1)} L${P(cx + w * 0.75, hem + 2)} L${P(cx - w * 0.75, hem + 2)} Z`, inner, { k: 5 });
  s += line(`M${P(cx - w, sY - 1)} L${P(cx - w * 0.75, hem + 2)} M${P(cx + w, sY - 1)} L${P(cx + w * 0.75, hem + 2)}`, SW);
  return s;
};
const pocket = (color, y, w = 28, h = 22, x = 0) => g => S(`M${P(g.cx + x - w, y(g))} L${P(g.cx + x + w, y(g))} L${P(g.cx + x + w - 3, y(g) + h)} Q${P(g.cx + x, y(g) + h + 4)} ${P(g.cx + x - w + 3, y(g) + h)} Z`, color, { k: 2, sw: 2.4 });

// ================= ПЕРСОНАЖИ =================
const FLOOR = 800;
const SKIN = '#f6c9a4', SKIN2 = '#eab48c', SKIN_OLD = '#f1c3a3';

function artyom(cx, opts = {}) {
  const hairC = '#1e1d26';
  return figure({
    id: 'artyom', cx, floor: FLOOR, H: 440, rx: 62, ry: 70, skin: SKIN, hairC,
    shoulderW: 124, hipW: 104, armW: 30, torsoK: 0.44, hem: 22, armLen: 22,
    top: '#cdb48e', sleeve: '#cdb48e', hood: true, cuff: '#b79d78',
    pants: '#36507a', cuffs: '#4d6a96', socks: '#f2efe8', shoes: '#9a5a2e', sole: '#5b3419', shoeW: 38,
    torsoExtras: g => zipOpen('#2a2a30', { hem: 22 })(g) + pocket('#bfa47e', g => g.hipY - 16, 14, 18, -36)(g) + pocket('#bfa47e', g => g.hipY - 16, 14, 18, 36)(g)
      + line(`M${P(g.cx - 18, g.sY + 26)} l-3,18 M${P(g.cx + 18, g.sY + 26)} l3,18`, 2, '#f2efe8'),
    face: { eye: 'big', er: 15, iris: '#3b3f63', brow: 'up', nose: 'line', mouth: 'smile', ...opts.face },
    backHair: g => spikyCap(g, { color: hairC, n: 9, len: 0.4, seed: 11, a0: 150, a1: 392, sweep: 0.22, scale: 1.04, soft: true }),
    frontHair: g => fringe(g, { color: hairC, n: 6, base: -0.62, tip: [-0.3, -0.1], seed: 5, tilt: 0.07, side: 0.15, w: 1.03, soft: true }),
  });
}

function den(cx, opts = {}) {
  const hairC = '#7a4424';
  return figure({
    id: 'den', cx, floor: FLOOR, H: 462, rx: 60, ry: 70, skin: '#f8c7a0', hairC,
    shoulderW: 126, hipW: 100, armW: 28, torsoK: 0.44, hem: 16, armLen: 18,
    top: '#f0a12a', hood: true, cuff: '#d98a1c',
    pants: '#2d3247', shoes: '#f2b02e', sole: '#ffffff', laces: '#ffffff', shoeW: 40, flare: -2,
    torsoExtras: g => zipOpen('#2f6b55', { hem: 16 })(g)
      + line(`M${P(g.cx - 16, g.sY + 20)} l-2,26 M${P(g.cx + 16, g.sY + 20)} l2,26`, 2.2, '#fff')
      + `<g transform="translate(${g.cx - g.sw / 2 - 6},${g.sY + 52}) rotate(8)">${S('M0,0 L16,-4 L18,8 L2,12 Z', '#7a3b22', { k: 0, sw: 2 })}${line('M3,4 l12,-3', 2.4, '#f3e6d0')}</g>`,
    face: { eye: 'big', er: 14, iris: '#5b7a3a', brow: 'sly', nose: 'button', noseC: '#f0a58a', mouth: 'smirk', freckles: true, look: 0.4, ...opts.face },
    backHair: g => spikyCap(g, { color: hairC, n: 7, len: 0.32, seed: 4, a0: 165, a1: 380, sweep: 0.25, soft: true, scale: 1.03 }),
    frontHair: g => fringe(g, { color: hairC, n: 5, base: -0.68, tip: [-0.5, -0.28], seed: 9, tilt: 0.12, side: 0.0, soft: true, w: 1.0, top: 1.6 })
      + S(`M${P(g.cx - 10, g.hy - g.ry * 0.95)} Q${P(g.cx + 10, g.hy - g.ry * 1.55)} ${P(g.cx + 45, g.hy - g.ry * 1.25)} Q${P(g.cx + 25, g.hy - g.ry * 1.15)} ${P(g.cx + 18, g.hy - g.ry * 0.85)} Z`, hairC, { k: 4 }),
  });
}

function igor(cx, opts = {}) {
  const hairC = '#2c3340';
  return figure({
    id: 'igor', cx, floor: FLOOR, H: 610, rx: 52, ry: 62, skin: '#efbf96', hairC, jaw: 0.66,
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
    face: { eye: 'small', er: 6, brow: 'flat', browT: 5, nose: 'line', mouth: 'tired', mouthW: 12, stubble: '#2c3340', bags: true, blush: false, ...opts.face },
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
}

function natasha(cx, opts = {}) {
  const hairC = '#9a4a2c';
  return figure({
    id: 'natasha', cx, floor: FLOOR, H: 568, rx: 50, ry: 60, skin: '#f7cdb0', hairC, jaw: 0.5,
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
    face: { eye: 'small', er: 6.5, lashes: true, brow: 'up', browT: 3.6, nose: 'line', mouth: 'smile', mouthW: 11, lips: '#c76b6b', bags: true, ...opts.face },
    backHair: g => S(`M${P(g.cx - g.rx * 1.08, g.hy + g.ry * 0.5)} Q${P(g.cx - g.rx * 1.25, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.15)} Q${P(g.cx + g.rx * 1.25, g.hy - g.ry * 1.25)} ${P(g.cx + g.rx * 1.08, g.hy + g.ry * 0.5)} Z`, hairC, { k: 6 })
      + cloud([[g.cx + 6, g.hy - g.ry * 1.25, 24], [g.cx - 12, g.hy - g.ry * 1.18, 16]], hairC),
    frontHair: g => S(`M${P(g.cx - g.rx * 1.02, g.hy + g.ry * 0.3)} Q${P(g.cx - g.rx * 0.9, g.hy - g.ry * 0.6)} ${P(g.cx - g.rx * 0.05, g.hy - g.ry * 0.72)} Q${P(g.cx + g.rx * 0.8, g.hy - g.ry * 0.55)} ${P(g.cx + g.rx * 1.02, g.hy + g.ry * 0.1)} Q${P(g.cx + g.rx * 1.3, g.hy - g.ry * 1.2)} ${P(g.cx, g.hy - g.ry * 1.12)} Q${P(g.cx - g.rx * 1.3, g.hy - g.ry * 1.2)} ${P(g.cx - g.rx * 1.02, g.hy + g.ry * 0.3)} Z`, hairC, { k: 5 })
      + S(`M${P(g.cx - g.rx * 0.9, g.hy - g.ry * 0.3)} Q${P(g.cx - g.rx * 0.75, g.hy + g.ry * 0.2)} ${P(g.cx - g.rx * 0.95, g.hy + g.ry * 0.55)} Q${P(g.cx - g.rx * 1.05, g.hy + g.ry * 0.1)} ${P(g.cx - g.rx * 0.98, g.hy - g.ry * 0.2)} Z`, hairC, { k: 2 })
      + `<rect x="${g.cx - 14}" y="${g.hy - g.ry * 1.14}" width="28" height="8" rx="4" fill="#e85d75" stroke="${OL}" stroke-width="2.4"/>`,
  });
}

function sonya(cx, opts = {}) {
  const hairC = '#4a2b1a';
  return figure({
    id: 'sonya', cx, floor: FLOOR, H: 318, rx: 56, ry: 60, skin: '#fbd2b2', hairC, jaw: 0.52,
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
    face: { eye: 'big', er: 17, iris: '#6a4126', brow: 'up', browT: 3.6, nose: 'button', noseC: '#f6b59a', mouth: 'gap', mouthW: 11, lashes: true, ...opts.face },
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
}

function babaValya(cx, opts = {}) {
  const hairC = '#eeeef2';
  return figure({
    id: 'valya', cx, floor: FLOOR, H: 520, rx: 54, ry: 60, skin: SKIN_OLD, hairC, jaw: 0.62,
    shoulderW: 136, hipW: 136, armW: 32, torsoK: 0.5, hem: 0, armLen: 10, belly: 16, hemFlare: 6,
    top: '#f7f5f0', sleeve: '#f7f5f0', cuff: '#8fc1c4', legs: '#e6b79a',
    skirt: { color: '#3f4b5c', len: 120, flare: 4 }, shoes: '#3b2c26', shoeW: 36, shoeH: 18,
    torsoExtras: g => {
      const { cx, sY, hipY } = g;
      let s = S(`M${P(cx - 36, sY + 8)} L${P(cx + 36, sY + 8)} L${P(cx + 40, hipY - 6)} Q${P(cx + 64, hipY + 40)} ${P(cx + 56, hipY + 104)} Q${P(cx, hipY + 114)} ${P(cx - 56, hipY + 104)} Q${P(cx - 64, hipY + 40)} ${P(cx - 40, hipY - 6)} Z`, '#a8262e', { k: 10 });
      s += line(`M${P(cx - 36, sY + 8)} L${P(cx - 30, sY - 4)} M${P(cx + 36, sY + 8)} L${P(cx + 30, sY - 4)}`, 4, '#a8262e');
      s += pocket('#8f1f27', g => g.hipY + 24, 26, 26)(g);
      // мука
      s += `<g fill="#fff" opacity="0.75"><ellipse cx="${cx - 24}" cy="${hipY + 70}" rx="12" ry="6"/><ellipse cx="${cx + 30}" cy="${sY + 40}" rx="7" ry="4"/><circle cx="${cx - 12}" cy="${hipY + 80}" r="3"/></g>`;
      return s;
    },
    prop: {
      side: 1, draw: (x, y) => `<g transform="translate(${x},${y}) rotate(-25)">${line('M0,0 L0,-62', 7, OL)}${line('M0,0 L0,-62', 3.5, '#8a5a35')}${[-12, -6, 0, 6, 12].map(w => line(`M0,-58 Q${w * 1.4},-100 0,-118 Q${-w * 1.4},-100 0,-58`, 2.2, '#9aa3ad')).join('')}</g>`,
    },
    face: { eye: 'smallwhite', er: 5.5, brow: 'up', browT: 3.4, browC: '#bdbdc6', nose: 'button', noseC: '#efae96', mouth: 'grin', mouthW: 11, wrinkles: true, lashes: true, lips: null, ...opts.face },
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
}

function nikolai(cx, opts = {}) {
  const hairC = '#9a9a9f';
  return figure({
    id: 'nikolai', cx, floor: FLOOR, H: 585, rx: 56, ry: 64, skin: '#eeb38d', hairC, jaw: 0.7,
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
    face: { eye: 'small', er: 6.5, brow: 'sad', browT: 7, browW: 15, browC: '#5c5c64', nose: 'big', mouth: 'sad', mouthY: 0.7, mouthW: 10, mustache: '#6c6c74', mustacheW: 34, bags: true, blush: true, ...opts.face },
    backHair: g => cloud([[g.cx - g.rx * 0.98, g.hy + g.ry * 0.02, 13], [g.cx - g.rx * 1.02, g.hy - g.ry * 0.25, 11], [g.cx + g.rx * 0.98, g.hy + g.ry * 0.02, 13], [g.cx + g.rx * 1.02, g.hy - g.ry * 0.25, 11]], hairC, { curls: true }),
    acc: g => `<ellipse cx="${g.cx - g.rx * 0.35}" cy="${g.hy - g.ry * 0.7}" rx="14" ry="7" fill="#fff" opacity="0.55" transform="rotate(-25 ${g.cx - g.rx * 0.35} ${g.hy - g.ry * 0.7})"/>`
      + line(`M${P(g.cx - 14, g.hy - g.ry * 0.55)} q14,-5 28,0`, 1.8, shade('#eeb38d', 0.72)),
  });
}

function katya(cx, opts = {}) {
  const hairC = '#1f1a22';
  return figure({
    id: 'katya', cx, floor: FLOOR, H: 560, rx: 50, ry: 60, skin: '#f7d0b6', hairC, jaw: 0.5,
    shoulderW: 118, hipW: 104, armW: 26, torsoK: 0.42, hem: 18, armLen: 20,
    top: '#8e2d4a', cuff: '#7a243e', pants: '#2f4f86', shoes: '#efe8dc', sole: '#bfb4a2', shoeW: 34, flare: -3,
    torsoExtras: g => {
      const { cx, sY, hipY } = g;
      let s = S(`M${P(cx - 34, sY + 30)} L${P(cx + 34, sY + 30)} L${P(cx + 42, hipY + 60)} Q${P(cx, hipY + 66)} ${P(cx - 42, hipY + 60)} Z`, '#e7cf9f', { k: 6 });
      s += line(`M${P(cx - 34, sY + 30)} L${P(cx - 26, sY - 2)} M${P(cx + 34, sY + 30)} L${P(cx + 26, sY - 2)}`, 3, '#c9a96d');
      s += `<text x="${cx - 22}" y="${sY + 66}" font-family="Georgia,serif" font-style="italic" font-size="14" fill="#8e2d4a">Зуевы</text>`;
      s += S(`M${P(cx - 20, sY - 2)} Q${P(cx, sY + 12)} ${P(cx + 20, sY - 2)} Z`, '#f7d0b6', { k: 0, sw: 2.4 });
      return s;
    },
    prop: {
      side: 1, draw: () => '', front: (x, y) => `<g transform="translate(${x - 4},${y - 22}) rotate(8)">${S('M-11,-18 L11,-18 L11,20 L-11,20 Z', '#2a2a33', { k: 0, sw: 2.4 })}<rect x="-8" y="-14" width="16" height="28" fill="#7fc8ff"/></g>`,
    },
    face: { eye: 'small', er: 6.5, lashes: true, brow: 'flat', browT: 3.6, nose: 'line', mouth: 'flat', mouthW: 10, lips: '#b44a5c', look: 0.6, ...opts.face },
    backHair: g => S(`M${P(g.cx - g.rx * 1.18, g.hy + g.ry * 0.95)} Q${P(g.cx - g.rx * 1.4, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.18)} Q${P(g.cx + g.rx * 1.4, g.hy - g.ry * 1.25)} ${P(g.cx + g.rx * 1.18, g.hy + g.ry * 0.95)} Q${P(g.cx + g.rx * 0.9, g.hy + g.ry * 1.05)} ${P(g.cx + g.rx * 0.7, g.hy + g.ry * 0.9)} L${P(g.cx - g.rx * 0.7, g.hy + g.ry * 0.9)} Q${P(g.cx - g.rx * 0.9, g.hy + g.ry * 1.05)} ${P(g.cx - g.rx * 1.18, g.hy + g.ry * 0.95)} Z`, hairC, { k: 7 }),
    frontHair: g => S(`M${P(g.cx - g.rx * 1.1, g.hy + g.ry * 0.9)} Q${P(g.cx - g.rx * 1.0, g.hy - g.ry * 0.2)} ${P(g.cx - g.rx * 0.82, g.hy - g.ry * 0.42)} L${P(g.cx + g.rx * 0.82, g.hy - g.ry * 0.42)} Q${P(g.cx + g.rx * 1.0, g.hy - g.ry * 0.2)} ${P(g.cx + g.rx * 1.1, g.hy + g.ry * 0.9)} L${P(g.cx + g.rx * 1.2, g.hy + g.ry * 0.2)} Q${P(g.cx + g.rx * 1.35, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.16)} Q${P(g.cx - g.rx * 1.35, g.hy - g.ry * 1.25)} ${P(g.cx - g.rx * 1.2, g.hy + g.ry * 0.2)} Z`, hairC, { k: 5 }),
  });
}

function timur(cx, opts = {}) {
  const hairC = '#1c1816';
  return figure({
    id: 'timur', cx, floor: FLOOR, H: 632, rx: 56, ry: 64, skin: '#d9a07a', hairC, jaw: 0.72,
    shoulderW: 168, hipW: 130, armW: 40, torsoK: 0.4, hem: 14, armLen: 24, belly: 12,
    top: '#f3f1ec', sleeve: '#d9a07a', pants: '#4a4f5c', shoes: '#22201f', shoeW: 44,
    torsoExtras: g => {
      const { cx, sY, hipY } = g;
      let s = S(`M${P(cx - 50, sY + 20)} L${P(cx + 50, sY + 20)} L${P(cx + 60, hipY + 74)} Q${P(cx, hipY + 80)} ${P(cx - 60, hipY + 74)} Z`, '#5b6b7a', { k: 8 });
      s += line(`M${P(cx - 50, sY + 20)} L${P(cx - 34, sY - 4)} M${P(cx + 50, sY + 20)} L${P(cx + 34, sY - 4)}`, 4, '#5b6b7a');
      s += `<g fill="#fff" opacity="0.8"><ellipse cx="${cx + 22}" cy="${hipY + 30}" rx="16" ry="8"/><ellipse cx="${cx - 26}" cy="${sY + 60}" rx="9" ry="5"/></g>`;
      s += S(`M${P(cx - 22, sY - 3)} Q${P(cx, sY + 12)} ${P(cx + 22, sY - 3)} Z`, '#d9a07a', { k: 0, sw: 2.4 });
      // короткие рукава футболки
      for (const sd of [-1, 1]) s += S(limb(cx + sd * (g.sw / 2 - 12), sY + 18, cx + sd * (g.sw / 2 + 4), sY + 58, 44, 40), '#f3f1ec', { k: 4 });
      return s;
    },
    prop: { side: 1, draw: () => '', front: (x, y) => S(`M${P(x - 20, y - 8)} Q${P(x - 24, y - 34)} ${P(x + 4, y - 36)} Q${P(x + 30, y - 32)} ${P(x + 22, y - 6)} Q${P(x, y + 2)} ${P(x - 20, y - 8)} Z`, '#c98a45', { k: 4 }) + line(`M${P(x - 10, y - 26)} l8,-4 M${P(x + 4, y - 28)} l8,-2`, 2, '#f1d3a0') },
    face: { eye: 'small', er: 6.5, brow: 'up', browT: 6, nose: 'big', mouth: 'grin', mouthW: 13, stubble: '#1c1816', blush: true, ...opts.face },
    frontHair: g => S(`M${P(g.cx - g.rx * 1.02, g.hy - g.ry * 0.2)} Q${P(g.cx - g.rx * 1.05, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.2)} Q${P(g.cx + g.rx * 1.05, g.hy - g.ry * 1.25)} ${P(g.cx + g.rx * 1.02, g.hy - g.ry * 0.2)} Q${P(g.cx, g.hy - g.ry * 0.5)} ${P(g.cx - g.rx * 1.02, g.hy - g.ry * 0.2)} Z`, '#ffffff', { k: 5, shadow: '#dfe3e6' })
      + `<path d="M${P(g.cx - g.rx * 0.9, g.hy + g.ry * 0.35)} Q${P(g.cx - g.rx * 0.75, g.hy + g.ry * 1.08)} ${P(g.cx, g.hy + g.ry * 1.12)} Q${P(g.cx + g.rx * 0.75, g.hy + g.ry * 1.08)} ${P(g.cx + g.rx * 0.9, g.hy + g.ry * 0.35)} Q${P(g.cx + g.rx * 0.6, g.hy + g.ry * 0.85)} ${P(g.cx + 18, g.hy + g.ry * 0.85)} Q${P(g.cx, g.hy + g.ry * 0.75)} ${P(g.cx - 18, g.hy + g.ry * 0.85)} Q${P(g.cx - g.rx * 0.6, g.hy + g.ry * 0.85)} ${P(g.cx - g.rx * 0.9, g.hy + g.ry * 0.35)} Z" fill="${hairC}" stroke="${OL}" stroke-width="2.4" opacity="0.92"/>`,
  });
}

function abramova(cx, opts = {}) {
  const hairC = '#c8b48a';
  return figure({
    id: 'abramova', cx, floor: FLOOR, H: 565, rx: 50, ry: 60, skin: '#f2c8aa', hairC, jaw: 0.55,
    shoulderW: 126, hipW: 108, armW: 28, torsoK: 0.42, hem: 22, armLen: 20,
    top: '#40597a', cuff: '#34496a', pants: '#2b3a52', shoes: '#151515', shoeW: 34, stripe: '#b8343f',
    torsoExtras: police(),
    face: { eye: 'small', er: 6, lid: true, brow: 'flat', browT: 3.6, nose: 'line', mouth: 'flat', mouthW: 10, bags: true, blush: false, lips: '#b8737a', ...opts.face },
    backHair: g => S(`M${P(g.cx - g.rx * 1.08, g.hy + g.ry * 0.4)} Q${P(g.cx - g.rx * 1.25, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.18)} Q${P(g.cx + g.rx * 1.25, g.hy - g.ry * 1.25)} ${P(g.cx + g.rx * 1.08, g.hy + g.ry * 0.4)} Z`, hairC, { k: 6 }),
    frontHair: g => S(`M${P(g.cx - g.rx * 1.06, g.hy + g.ry * 0.35)} Q${P(g.cx - g.rx * 1.0, g.hy - g.ry * 0.55)} ${P(g.cx - g.rx * 0.2, g.hy - g.ry * 0.62)} Q${P(g.cx + g.rx * 0.6, g.hy - g.ry * 0.62)} ${P(g.cx + g.rx * 0.9, g.hy - g.ry * 0.2)} Q${P(g.cx + g.rx * 1.05, g.hy - g.ry * 0.05)} ${P(g.cx + g.rx * 1.06, g.hy + g.ry * 0.25)} Q${P(g.cx + g.rx * 1.35, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.16)} Q${P(g.cx - g.rx * 1.35, g.hy - g.ry * 1.2)} ${P(g.cx - g.rx * 1.06, g.hy + g.ry * 0.35)} Z`, hairC, { k: 5 })
      + line(`M${P(g.cx - g.rx * 0.3, g.hy - g.ry * 1.05)} Q${P(g.cx - g.rx * 0.5, g.hy - g.ry * 0.75)} ${P(g.cx - g.rx * 0.2, g.hy - g.ry * 0.6)}`, 2, shade(hairC, 0.7)),
  });
}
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

function semenov(cx, opts = {}) {
  const hairC = '#4a3c33';
  return figure({
    id: 'semenov', cx, floor: FLOOR, H: 595, rx: 56, ry: 62, skin: '#eab18d', hairC, jaw: 0.72,
    shoulderW: 150, hipW: 128, armW: 34, torsoK: 0.42, hem: 22, armLen: 22, belly: 20,
    top: '#40597a', cuff: '#34496a', pants: '#2b3a52', shoes: '#151515', shoeW: 42, stripe: '#b8343f',
    torsoExtras: police(),
    face: { eye: 'small', er: 6, brow: 'flat', browT: 6, nose: 'big', mouth: 'flat', mouthY: 0.72, mouthW: 9, mustache: '#4a3c33', mustacheW: 26, ...opts.face },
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
}

function vadik(cx, opts = {}) {
  const hairC = '#c49a5a';
  return figure({
    id: 'vadik', cx, floor: FLOOR, H: 600, rx: 46, ry: 60, skin: '#f3c9a8', hairC, jaw: 0.5,
    shoulderW: 116, hipW: 92, armW: 26, torsoK: 0.42, hem: 26, armLen: 22,
    top: '#8b8f99', hood: true, cuff: '#777b85', pants: '#1f1f26', shoes: '#ffffff', sole: '#d84a3a', laces: '#d84a3a', shoeW: 38, flare: -4, stripe: '#ffffff',
    torsoExtras: g => pocket('#7b808a', g2 => g2.hipY - 10, 34, 24)(g) + line(`M${P(g.cx - 12, g.sY + 14)} l-2,30 M${P(g.cx + 12, g.sY + 14)} l2,30`, 2.2, '#eee'),
    face: { eye: 'small', er: 5.5, lid: true, brow: 'flat', browT: 3.6, nose: 'line', mouth: 'flat', mouthW: 9, blush: false, look: -0.8, ...opts.face },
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
}

function liza(cx, opts = {}) {
  const hairC = '#d8a25e';
  return figure({
    id: 'liza', cx, floor: FLOOR, H: 432, rx: 58, ry: 68, skin: '#f9d3b6', hairC, jaw: 0.5,
    shoulderW: 108, hipW: 94, armW: 24, torsoK: 0.44, hem: 18, armLen: 18,
    top: '#6f9bd1', cuff: '#5d88bd', pants: '#2c2c3a', shoes: '#ffffff', sole: '#e9b7c6', laces: '#e9b7c6', shoeW: 32, flare: -4,
    torsoExtras: g => zipOpen('#f6e2a8', { hem: 18, w: 22 })(g) + `<g transform="translate(${g.cx},${g.sY + 44})"><path d="M0,6 C-10,-4 -8,-12 0,-6 C8,-12 10,-4 0,6 Z" fill="#e85d75" stroke="${OL}" stroke-width="1.8"/></g>`
      + pocket('#5d88bd', g2 => g2.sY + 30, 12, 14, -36)(g) + pocket('#5d88bd', g2 => g2.sY + 30, 12, 14, 36)(g),
    face: { eye: 'big', er: 15, iris: '#3f6fa8', lashes: true, brow: 'up', browT: 3.4, nose: 'button', noseC: '#f5b8a0', mouth: 'smile', mouthW: 11, ...opts.face },
    backHair: g => S(`M${P(g.cx - g.rx * 1.12, g.hy + g.ry * 1.9)} Q${P(g.cx - g.rx * 1.35, g.hy - g.ry * 1.25)} ${P(g.cx, g.hy - g.ry * 1.16)} Q${P(g.cx + g.rx * 1.35, g.hy - g.ry * 1.25)} ${P(g.cx + g.rx * 1.12, g.hy + g.ry * 1.9)} Q${P(g.cx, g.hy + g.ry * 2.05)} ${P(g.cx - g.rx * 1.12, g.hy + g.ry * 1.9)} Z`, hairC, { k: 8 }),
    frontHair: g => S(`M${P(g.cx - g.rx * 1.02, g.hy - g.ry * 0.1)} Q${P(g.cx - g.rx * 1.2, g.hy - g.ry * 1.2)} ${P(g.cx, g.hy - g.ry * 1.12)} Q${P(g.cx + g.rx * 1.2, g.hy - g.ry * 1.2)} ${P(g.cx + g.rx * 1.02, g.hy - g.ry * 0.1)} Q${P(g.cx + g.rx * 0.6, g.hy - g.ry * 0.7)} ${P(g.cx, g.hy - g.ry * 0.62)} Q${P(g.cx - g.rx * 0.6, g.hy - g.ry * 0.7)} ${P(g.cx - g.rx * 1.02, g.hy - g.ry * 0.1)} Z`, hairC, { k: 5 })
      + S(`M${P(g.cx + g.rx * 1.02, g.hy - g.ry * 0.1)} Q${P(g.cx + g.rx * 0.9, g.hy + g.ry * 0.6)} ${P(g.cx + g.rx * 1.05, g.hy + g.ry * 0.95)} Q${P(g.cx + g.rx * 1.18, g.hy + g.ry * 0.3)} ${P(g.cx + g.rx * 1.1, g.hy - g.ry * 0.2)} Z`, hairC, { k: 2 })
      + line(`M${P(g.cx - g.rx * 0.98, g.hy - g.ry * 0.45)} Q${P(g.cx, g.hy - g.ry * 1.05)} ${P(g.cx + g.rx * 0.98, g.hy - g.ry * 0.45)}`, 7, '#e85d75'),
  });
}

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
  uid = 0;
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
  uid = 0;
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
