// Общие SVG-хелперы для персонажей, реквизита и локаций.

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


const resetUid = () => { uid = 0; };
const nextId = p => p + (uid++);
module.exports = { OL, SW, h2r, r2h, shade, tint, rng, P, S, line, ell, cloud, limb, bend, headPath, ears, face, spikyCap, fringe, resetUid, nextId };
