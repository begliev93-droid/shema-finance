// Риг персонажа: скелет с IK (руки/ноги), кисти с пальцами, лицо с виземами (липсинк), эмоции, моргание.
// drawPuppet(look, pose) → { back, body, front, hands:{far,near}, head } — SVG-строки по слоям,
// чтобы сцены могли переплетать персонажей (объятия, рукопожатие, драка).
const { OL, SW, shade, P, S, line, ell, limb, headPath, nextId } = require('./svg');

const d2r = a => a * Math.PI / 180, r2d = a => a * 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rot = ([x, y], a) => { const c = Math.cos(d2r(a)), s = Math.sin(d2r(a)); return [x * c - y * s, x * s + y * c]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];

// ---------- скелет из look ----------
function skeleton(lk) {
  const H = lk.H, ry = lk.ry, rx = lk.rx;
  const top = -H, hy = top + ry * (lk.headTop ?? 1), chin = hy + ry, sY = chin + (lk.neck ?? 10);
  const shoeH = lk.shoeH ?? 22;
  const hipY = sY + (0 - sY) * (lk.torsoK ?? 0.42);
  const ankle = -shoeH;
  const legLen = ankle - hipY;
  const aw = lk.armW ?? 26;
  const wristY = hipY + (lk.armLen ?? 14);
  const armTot = wristY - (sY + aw * 0.5);
  return {
    H, rx, ry, sY: sY - hipY, neck: lk.neck ?? 10, hipH: -hipY, shoeH,
    thigh: legLen * 0.505, shin: legLen * 0.505, legLen,
    upper: armTot * 0.51, fore: armTot * 0.51, armTot,
    sw: lk.shoulderW, hw: lk.hipW, aw, legW: lk.legW ?? lk.hipW * 0.44,
    handR: lk.handR ?? aw * 0.6, hem: lk.hem ?? 12,
  };
}

// ---------- IK ----------
function ik(s, t, l1, l2, bend) {
  let d = Math.hypot(t[0] - s[0], t[1] - s[1]);
  const base = Math.atan2(t[1] - s[1], t[0] - s[0]);
  const reach = l1 + l2 - 0.01;
  if (d > reach) d = reach;
  if (d < Math.abs(l1 - l2) + 0.01) d = Math.abs(l1 - l2) + 0.01;
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const ang = base + bend * a;
  const mid = [s[0] + Math.cos(ang) * l1, s[1] + Math.sin(ang) * l1];
  const ang2 = Math.atan2(t[1] - mid[1], t[0] - mid[0]);
  const end = [mid[0] + Math.cos(ang2) * l2, mid[1] + Math.sin(ang2) * l2];
  return { mid, end };
}

// трубка-конечность из ломаной: контур + заливка + блик (cel-shading)
function tube(pts, w, color, o = {}) {
  const d = 'M' + pts.map(p => P(...p)).join(' L');
  const w2 = o.w2 ?? w;
  if (w2 === w) {
    return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${w + SW * 2}" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="${d}" fill="none" stroke="${shade(color, 0.8)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w * 0.6}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${-w * 0.14},${-w * 0.08})"/>`;
  }
  // сегменты разной толщины: сначала все контуры, потом все заливки
  let s = '', f = '', g = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const ww = w + (w2 - w) * (i / Math.max(1, pts.length - 2));
    const dd = `M${P(...pts[i])} L${P(...pts[i + 1])}`;
    s += `<path d="${dd}" fill="none" stroke="${OL}" stroke-width="${ww + SW * 2}" stroke-linecap="round"/>`;
    f += `<path d="${dd}" fill="none" stroke="${shade(color, 0.8)}" stroke-width="${ww}" stroke-linecap="round"/>`;
    g += `<path d="${dd}" fill="none" stroke="${color}" stroke-width="${ww * 0.6}" stroke-linecap="round" transform="translate(${-ww * 0.14},${-ww * 0.08})"/>`;
  }
  return s + f + g;
}

// ---------- КИСТИ С ПАЛЬЦАМИ ----------
// Локальные координаты: запястье (0,0), кисть смотрит вниз (+y), видим тыльную сторону/ладонь.
// palm: -1 — большой палец со стороны +x (по умолчанию: «вперёд» у персонажа, смотрящего вправо).
// curl 0..1 — сгиб пальца (проекция фаланг: при сгибе >90° кончик уходит обратно к ладони).
const HANDS = {
  relaxed: { curl: [0.28, 0.34, 0.4, 0.46], thumb: 0.25, spread: 3 },
  open: { curl: [0, 0, 0, 0.02], thumb: -0.2, spread: 10 },
  wave: { curl: [0, 0, 0, 0], thumb: -0.35, spread: 16 },
  fist: { curl: [1, 1, 1, 1], thumb: 1, spread: 0 },
  point: { curl: [0, 1, 1, 1], thumb: 0.9, spread: 0 },
  grip: { curl: [0.72, 0.74, 0.76, 0.78], thumb: 0.7, spread: 0 },
  pinch: { curl: [0.55, 0.85, 0.92, 0.96], thumb: 0.65, spread: 2 },
  thumbsUp: { curl: [1, 1, 1, 1], thumb: -1, spread: 0 },
  flat: { curl: [0, 0, 0, 0], thumb: 0.15, spread: 0 },
  claw: { curl: [0.5, 0.5, 0.5, 0.5], thumb: 0.2, spread: 14 },
  peace: { curl: [0, 0, 1, 1], thumb: 0.9, spread: 12 },
};
function handSVG(skin, r, shape, o = {}) {
  const h = typeof shape === 'string' ? (HANDS[shape] ?? HANDS.relaxed) : shape;
  const side = o.palm ?? -1;           // сторона большого пальца: -side*x
  const hw = 2.2;                       // контур кисти
  const sk2 = shade(skin, 0.86);
  const cap = (pts, w, c) => {
    const d = 'M' + pts.map(p => P(...p)).join(' L');
    return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${w + hw * 2}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  // ладонь
  const palm = `M${P(-r * 0.6, -r * 0.05)} Q${P(-r * 0.72, r * 0.55)} ${P(-r * 0.6, r * 1.08)} Q${P(0, r * 1.22)} ${P(r * 0.6, r * 1.08)} Q${P(r * 0.72, r * 0.55)} ${P(r * 0.6, -r * 0.05)} Q${P(0, -r * 0.2)} ${P(-r * 0.6, -r * 0.05)} Z`;
  // пальцы: i=0 — указательный (со стороны большого)
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const kx = -side * (r * 0.44 - i * r * 0.29), ky = r * 1.02 + Math.abs(i - 1.2) * r * 0.03;
    const len = r * [0.95, 1.06, 0.98, 0.78][i];
    const c = h.curl[i];
    const sp = d2r(-side * (1.5 - i) * h.spread);
    const segs = [0.5, 0.3, 0.2], angs = [c * 75, c * 95, c * 70];
    let p = [kx, ky], cum = 0; const pts = [p];
    for (let k = 0; k < 3; k++) {
      cum += angs[k];
      const L = len * segs[k];
      const dy = Math.cos(d2r(cum)) * L, dxs = Math.sin(d2r(cum)) * L * 0.18; // лёгкий заход к центру
      p = [p[0] + Math.sin(sp) * dy - Math.sign(kx || 1) * dxs * 0.6, p[1] + Math.cos(sp) * dy];
      pts.push(p);
    }
    fingers.push({ pts, w: r * (i === 3 ? 0.27 : 0.31), c, i });
  }
  // большой палец
  const t = h.thumb;
  const tb = [-side * r * 0.5, r * 0.35];
  let s = '';
  const thumbAng = d2r(90 - (-side) * Math.min(48, 55 - t * 75)); // t<0 — отведён, t=1 — поперёк ладони
  const t1 = add(tb, [Math.cos(thumbAng) * r * 0.48, Math.sin(thumbAng) * r * 0.48]);
  const ta2 = thumbAng + (-side) * d2r(Math.max(0, t) * 35);
  const t2 = add(t1, [Math.cos(ta2) * r * 0.42, Math.sin(ta2) * r * 0.42]);
  const thumbUp = t <= -0.9;
  const tUp1 = add(tb, [-side * r * 0.25, -r * 0.4]), tUp2 = add(tUp1, [-side * r * 0.05, -r * 0.5]);
  const thumb = thumbUp ? [tb, tUp1, tUp2] : [tb, t1, t2];
  const thumbOver = t > 0.6; // в кулаке большой палец поверх пальцев
  if (!thumbOver) s += cap(thumb, r * 0.36, skin);
  s += `<path d="${palm}" fill="${skin}" stroke="${OL}" stroke-width="${hw}"/>`;
  s += o.prop ?? '';
  // рисуем от мизинца к указательному: указательный сверху, между пальцами видны контуры
  for (const f of [...fingers].reverse()) s += cap(f.pts, f.w, f.i % 2 ? sk2 : skin);
  if (h.curl[1] > 0.85) s += line(`M${P(-r * 0.5, r * 0.98)} Q${P(0, r * 0.9)} ${P(r * 0.5, r * 0.98)}`, 1.2, shade(skin, 0.6));
  if (thumbOver) s += cap(thumb, r * 0.36, skin);
  if (o.front) s += o.front;
  return s;
}

// ---------- ЛИЦО: эмоции + виземы ----------
const EXPR = {
  neutral: { brow: 'flat', rest: 'flat' },
  happy: { brow: 'up', rest: 'smile' },
  joy: { brow: 'up', rest: 'grin' },
  sad: { brow: 'sad', rest: 'sad' },
  guilt: { brow: 'sad', rest: 'sad', look: -0.7, lookY: 0.6 },
  fear: { brow: 'sad', rest: 'o', eyeK: 1.18, pupK: 0.7 },
  surprise: { brow: 'up', rest: 'o', eyeK: 1.15 },
  angry: { brow: 'angry', rest: 'flat' },
  determined: { brow: 'angry', rest: 'flat' },
  sly: { brow: 'sly', rest: 'smirk' },
  tired: { brow: 'flat', rest: 'tired', lid: true },
  pain: { brow: 'sad', rest: 'grit', squint: true },
  love: { brow: 'up', rest: 'smile', closed: true },
};
// виземы для русского языка
const VIS = {
  rest: null,
  A: { w: 1.1, h: 1.25, teethT: true, tongue: true },
  O: { w: 0.72, h: 1.0, round: true, tongue: true },
  U: { w: 0.46, h: 0.5, round: true },
  E: { w: 1.2, h: 0.62, teethT: true, teethB: true },
  I: { w: 1.25, h: 0.42, teethT: true, teethB: true },
  M: { closed: 'press' },
  F: { closed: 'f' },
  L: { w: 0.9, h: 0.62, teethT: true, tongueUp: true },
  S: { w: 1.1, h: 0.26, teethT: true, teethB: true },
  R: { w: 0.85, h: 0.66, teethT: true },
};
function mouthSVG(cx, my, mw, vis, rest, lipsC) {
  const v = VIS[vis];
  if (!v) {
    switch (rest) {
      case 'smile': return line(`M${P(cx - mw, my)} Q${P(cx, my + mw * 0.75)} ${P(cx + mw, my)}`, 3);
      case 'sad': return line(`M${P(cx - mw * 0.8, my + 4)} Q${P(cx, my - mw * 0.3)} ${P(cx + mw * 0.8, my + 4)}`, 3);
      case 'smirk': return line(`M${P(cx - mw, my + 1)} Q${P(cx + mw * 0.2, my + mw * 0.55)} ${P(cx + mw * 1.1, my - mw * 0.35)}`, 3);
      case 'tired': return line(`M${P(cx - mw * 0.8, my + 2)} Q${P(cx, my + mw * 0.35)} ${P(cx + mw * 0.8, my)}`, 3);
      case 'o': return mouthSVG(cx, my, mw, 'O', '', lipsC);
      case 'grin': return mouthSVG(cx, my, mw, 'E', '', lipsC).replace('<!--g-->', '');
      case 'grit': return mouthSVG(cx, my, mw, 'S', '', lipsC);
      default: return line(`M${P(cx - mw * 0.7, my + 2)} Q${P(cx, my + 3.5)} ${P(cx + mw * 0.7, my + 1)}`, 3);
    }
  }
  if (v.closed === 'press') return line(`M${P(cx - mw * 0.75, my + 2)} Q${P(cx, my + 4)} ${P(cx + mw * 0.75, my + 2)}`, 4.2) + line(`M${P(cx - mw * 0.4, my + 7)} Q${P(cx, my + 9)} ${P(cx + mw * 0.4, my + 7)}`, 1.6, shade(lipsC ?? '#c77', 0.9));
  if (v.closed === 'f') return `<rect x="${cx - mw * 0.45}" y="${my - 1}" width="${mw * 0.9}" height="${mw * 0.32}" rx="2" fill="#fff" stroke="${OL}" stroke-width="2"/>` + line(`M${P(cx - mw * 0.75, my + mw * 0.32)} Q${P(cx, my + mw * 0.55)} ${P(cx + mw * 0.75, my + mw * 0.32)}`, 3.4);
  const w = mw * v.w, h = mw * v.h;
  const id = nextId('mo');
  let d;
  if (v.round) d = `M${P(cx - w, my + h * 0.35)} C${P(cx - w, my - h * 0.45)} ${P(cx + w, my - h * 0.45)} ${P(cx + w, my + h * 0.35)} C${P(cx + w, my + h * 1.2)} ${P(cx - w, my + h * 1.2)} ${P(cx - w, my + h * 0.35)} Z`;
  else d = `M${P(cx - w, my)} Q${P(cx, my - h * 0.28)} ${P(cx + w, my)} Q${P(cx + w * 0.85, my + h * 1.15)} ${P(cx, my + h * 1.1)} Q${P(cx - w * 0.85, my + h * 1.15)} ${P(cx - w, my)} Z`;
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#6e2226"/><g clip-path="url(#${id})">`;
  if (v.tongue) s += `<ellipse cx="${cx}" cy="${my + h * 1.05}" rx="${w * 0.7}" ry="${h * 0.45}" fill="#e8737a"/>`;
  if (v.tongueUp) s += `<ellipse cx="${cx}" cy="${my + h * 0.2}" rx="${w * 0.45}" ry="${h * 0.35}" fill="#e8737a"/>`;
  if (v.teethT) s += `<rect x="${cx - w}" y="${my - h}" width="${w * 2}" height="${h * 0.32 + h}" fill="#fff"/>`;
  if (v.teethB) s += `<rect x="${cx - w}" y="${my + h * 0.8}" width="${w * 2}" height="${h}" fill="#f2efe8"/>`;
  s += `</g><path d="${d}" fill="none" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  return s;
}

function faceAnim(g, lk, f) {
  const { cx, hy, rx, ry } = g;
  const sc = rx / 60;
  const lf = lk.face || {};
  const E = EXPR[f.expr ?? 'neutral'] ?? EXPR.neutral;
  const skin = lk.skin;
  const turn = f.turn ?? 0;               // 0..1 поворот головы к +x (3/4)
  const fx = cx + turn * rx * 0.3;        // центр черт лица смещается
  const ey = hy + ry * (lf.eyeY ?? 0.12) + (f.nod ?? 0) * 6, dx = rx * (lf.eyeDX ?? 0.38) * (1 - turn * 0.12);
  const look = (f.look ?? E.look ?? 0) + turn * 0.6, lookY = f.lookY ?? E.lookY ?? 0;
  const blink = f.blink || E.closed;
  let s = '';
  if (lf.blush !== false) for (const sd of [-1, 1]) s += ell(fx + sd * rx * 0.55 * (sd < 0 ? 1 - turn * 0.3 : 1), hy + ry * 0.45, 11 * sc, 6 * sc, '#ff8f8f', false, `opacity="${f.blushK ?? 0.4}"`);
  if (lf.freckles) for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) s += `<circle cx="${fx + sd * (rx * 0.42 + ((i * 37) % 11) / 11 * rx * 0.25)}" cy="${hy + ry * (0.32 + ((i * 53) % 7) / 7 * 0.18)}" r="${1.6 * sc}" fill="#b8643f" opacity="0.8"/>`;
  if (lf.wrinkles) for (const sd of [-1, 1]) s += line(`M${P(fx + sd * rx * 0.32, hy + ry * 0.4)} Q${P(fx + sd * rx * 0.4, hy + ry * 0.55)} ${P(fx + sd * rx * 0.3, hy + ry * 0.66)}`, 1.8, shade(skin, 0.72));
  if (lf.stubble) s += `<path d="M${P(cx - rx * 0.78, hy + ry * 0.3)} Q${P(cx - rx * 0.7, hy + ry * 0.95)} ${P(cx, hy + ry * 1.02)} Q${P(cx + rx * 0.7, hy + ry * 0.95)} ${P(cx + rx * 0.78, hy + ry * 0.3)} Q${P(cx + rx * 0.5, hy + ry * 0.62)} ${P(cx, hy + ry * 0.66)} Q${P(cx - rx * 0.5, hy + ry * 0.62)} ${P(cx - rx * 0.78, hy + ry * 0.3)} Z" fill="${lf.stubble}" opacity="0.35"/>`;
  // глаза
  const eyeK = E.eyeK ?? 1, pupK = E.pupK ?? 1;
  for (const sd of [-1, 1]) {
    const far = sd < 0 && turn > 0;
    const x = fx + sd * dx * (far ? 1 - turn * 0.25 : 1);
    const wk = far ? 1 - turn * 0.3 : 1;
    if (blink) {
      const er = (lf.eye === 'big' ? (lf.er ?? 15) : (lf.er ?? 6) * 1.4) * sc;
      s += line(`M${P(x - er * 0.8 * wk, ey)} Q${P(x, ey + er * 0.5)} ${P(x + er * 0.8 * wk, ey)}`, 3);
      continue;
    }
    if (lf.eye === 'big') {
      const er = (lf.er ?? 15) * sc * eyeK;
      s += ell(x, ey, er * 0.8 * wk, er, '#fff');
      const px = x + look * er * 0.32 * wk, py = ey + er * 0.12 + lookY * er * 0.3;
      s += ell(px, py, er * 0.52 * wk * pupK, er * 0.66 * pupK, lf.iris ?? '#3a2a20', false);
      s += ell(px, py + er * 0.03, er * 0.28 * wk * pupK, er * 0.36 * pupK, '#151010', false);
      s += `<circle cx="${px - er * 0.2}" cy="${py - er * 0.34}" r="${er * 0.2}" fill="#fff"/>`;
      if (lf.lashes) s += line(`M${P(x + sd * er * 0.75 * wk, ey - er * 0.6)} l${sd * 6 * sc},-5`, 2.4);
      if (E.lid || E.squint) s += `<path d="M${P(x - er * 0.85 * wk, ey - er * (E.squint ? -0.1 : 0.15))} Q${P(x, ey - er * 1.25)} ${P(x + er * 0.85 * wk, ey - er * (E.squint ? -0.1 : 0.15))} Z" fill="${skin}" stroke="${OL}" stroke-width="2.4"/>`;
    } else {
      const er = (lf.er ?? 6) * sc * eyeK;
      if (lf.eye === 'smallwhite' || eyeK > 1.05) s += ell(x, ey, er * 1.5 * wk, er * 1.25, '#fff', true, 'stroke-width="2"');
      s += ell(x + look * 2.5, ey + lookY * 2, er * 0.7 * wk * pupK, er * pupK, OL, false);
      s += `<circle cx="${x - er * 0.2 + look * 2.5}" cy="${ey - er * 0.35 + lookY * 2}" r="${er * 0.28}" fill="#fff"/>`;
      if (lf.lid || E.lid || E.squint) s += line(`M${P(x - er * 1.4, ey - er * 0.6)} Q${P(x, ey - er * 1.3)} ${P(x + er * 1.4, ey - er * 0.6)}`, 2.6);
      if (lf.bags) s += line(`M${P(x - er * 1.2, ey + er * 1.6)} Q${P(x, ey + er * 2.3)} ${P(x + er * 1.2, ey + er * 1.6)}`, 1.6, shade(skin, 0.7));
      if (lf.lashes) s += line(`M${P(x + sd * er * 0.8, ey - er * 0.7)} l${sd * 5 * sc},-4`, 2.2);
    }
  }
  // брови
  const by = ey - (lf.eye === 'big' ? (lf.er ?? 15) * sc * eyeK + 9 * sc : 13 * sc) - (f.browUp ?? 0) * 6;
  const bw = (lf.browW ?? 13) * sc, bc = lf.browC ?? shade(lk.hairC ?? '#333', 0.8), bt = (lf.browT ?? 4.5) * sc;
  const brow = f.brow ?? E.brow;
  for (const sd of [-1, 1]) {
    const x = fx + sd * dx;
    let inner = 0, outer = 0, mid = -3;
    switch (brow) {
      case 'sad': inner = -6; outer = 3; mid = -2; break;
      case 'angry': inner = 5; outer = -4; mid = 0; break;
      case 'sly': if (sd > 0) { inner = -3; outer = -7; mid = -9; } else { inner = 2; outer = 1; mid = 0; } break;
      case 'up': inner = -2; outer = -1; mid = -7; break;
      case 'flat': mid = -1; break;
    }
    s += line(`M${P(x - sd * bw, by + inner * sc)} Q${P(x, by + mid * sc)} ${P(x + sd * bw, by + outer * sc)}`, bt, bc);
  }
  // нос
  const ny = hy + ry * (lf.noseY ?? 0.36), nx = fx + turn * rx * 0.08;
  if (lf.nose === 'button') s += ell(nx, ny, 6.5 * sc, 5 * sc, lf.noseC ?? shade(skin, 0.9), true, 'stroke-width="2.2"');
  else if (lf.nose === 'big') s += line(`M${P(nx - 2, ny - 16 * sc)} Q${P(nx + 10 * sc, ny + 2)} ${P(nx + 1, ny + 6 * sc)} Q${P(nx - 6 * sc, ny + 7 * sc)} ${P(nx - 9 * sc, ny + 2)}`, 2.6);
  else s += line(`M${P(nx + 1, ny - 8 * sc)} Q${P(nx + 6 * sc, ny + 2)} ${P(nx - 3 * sc, ny + 4 * sc)}`, 2.4);
  // рот (визема) — рисуем до усов
  const my = hy + ry * (lf.mouthY ?? 0.6), mw = (lf.mouthW ?? 13) * sc;
  s += mouthSVG(fx + turn * rx * 0.05, my, mw, f.vis ?? 'rest', E.rest, lf.lips);
  if (lf.mustache) {
    const mY = ny + 9 * sc, w = lf.mustacheW ?? 30, c = fx;
    s += S(`M${P(c, mY - 4 * sc)} Q${P(c + w * 0.6 * sc, mY - 10 * sc)} ${P(c + w * sc, mY + 8 * sc)} Q${P(c + w * 0.55 * sc, mY + 5 * sc)} ${P(c, mY + 6 * sc)} Q${P(c - w * 0.55 * sc, mY + 5 * sc)} ${P(c - w * sc, mY + 8 * sc)} Q${P(c - w * 0.6 * sc, mY - 10 * sc)} ${P(c, mY - 4 * sc)} Z`, lf.mustache, { k: 3 });
  }
  if (f.tears) for (const sd of [-1, 1]) s += `<path d="M${P(fx + sd * dx, ey + 14 * sc)} q5,10 0,14 q-5,-4 0,-14 Z" fill="#8fd3ff" stroke="${OL}" stroke-width="1.8"/>`;
  if (f.sweat) s += `<path d="M${P(cx + rx * 0.85, hy - ry * 0.3)} q6,11 0,15 q-6,-4 0,-15 Z" fill="#bfe8ff" stroke="${OL}" stroke-width="1.8"/>`;
  return s;
}

// ---------- обувь (вид 3/4, носок вперёд +x) ----------
function shoeSVG(lk, sk, ang) {
  const h = sk.shoeH, w = lk.shoeW ?? 34, c = lk.shoes;
  const d = `M${P(-w * 0.42, -h * 0.9)} Q${P(-w * 0.5, 0)} ${P(-w * 0.32, h * 0.1)} L${P(w * 0.78, h * 0.1)} Q${P(w * 0.95, h * 0.05)} ${P(w * 0.85, -h * 0.35)} Q${P(w * 0.6, -h * 0.75)} ${P(w * 0.15, -h * 0.85)} L${P(w * 0.1, -h * 1.05)} L${P(-w * 0.38, -h * 1.05)} Z`;
  let s = S(d, c, { k: 3 });
  if (lk.sole) s += S(`M${P(-w * 0.45, -h * 0.25)} L${P(w * 0.88, -h * 0.25)} Q${P(w * 0.92, h * 0.1)} ${P(w * 0.78, h * 0.12)} L${P(-w * 0.32, h * 0.12)} Q${P(-w * 0.5, h * 0.05)} ${P(-w * 0.45, -h * 0.25)} Z`, lk.sole, { k: 0, sw: 2.2 });
  if (lk.laces) s += line(`M${P(w * 0.05, -h * 0.8)} l${w * 0.25},${h * 0.18} M${P(w * 0.15, -h * 0.95)} l${w * 0.25},${h * 0.18}`, 2, lk.laces);
  return `<g transform="rotate(${ang ?? 0})"><g transform="translate(0,${(h * 0.9).toFixed(1)})">${s}</g></g>`;
}

// ---------- ПОЗА ПО УМОЛЧАНИЮ ----------
function restPose(lk) {
  const sk = skeleton(lk);
  return {
    hip: [0, -sk.hipH], lean: 0, turn: 0.55,
    feet: { far: [-sk.hw * 0.18, -sk.shoeH, 0], near: [sk.hw * 0.22, -sk.shoeH, 0] },
    hands: { far: null, near: null },
    head: { tilt: 0, turn: 0, nod: 0 },
    face: { expr: 'neutral', vis: 'rest', blink: false, look: 0 },
  };
}

// ---------- ГЛАВНАЯ ФУНКЦИЯ ----------
function drawPuppet(lk, pose) {
  const sk = skeleton(lk);
  const ps = { ...restPose(lk), ...pose };
  const turn = ps.turn;
  const hip = ps.hip;
  const lean = ps.lean ?? 0;
  const tw = 1 - turn * 0.16;               // сужение корпуса при повороте
  const toW = p => add(hip, rot(p, lean));  // из локальных координат торса в координаты персонажа
  const skin = lk.skin;
  const sY = sk.sY;
  // плечи
  const shL = toW([-(sk.sw / 2 - sk.aw * 0.35) * tw + turn * sk.sw * 0.06, sY + sk.aw * 0.45]);
  const shR = toW([(sk.sw / 2 - sk.aw * 0.35) * tw + turn * sk.sw * 0.06, sY + sk.aw * 0.45]);
  const hipFar = add(hip, [-sk.hw * 0.22 * tw, 0]), hipNear = add(hip, [sk.hw * 0.22 * tw, 0]);

  const res = { back: '', body: '', front: '', hands: {}, joints: {} };

  // --- ноги ---
  const legs = {};
  for (const side of ['far', 'near']) {
    const f = ps.feet[side];
    const hp = side === 'far' ? hipFar : hipNear;
    const { mid: knee, end: ankle } = ik(hp, [f[0], f[1]], sk.thigh, sk.shin, -1);
    legs[side] = { hp, knee, ankle, rot: f[2] ?? 0 };
  }
  const pantsBottomShort = lk.socks ? 8 : 0;
  const legSVG = side => {
    const L = legs[side];
    let s = '';
    if (lk.skirt) {
      s += tube([L.hp, L.knee, L.ankle], sk.legW * 0.55, lk.legs ?? skin);
    } else {
      // штанина до щиколотки
      const anc = sub(L.ankle, [0, pantsBottomShort]);
      if (lk.socks) s += tube([sub(L.ankle, [0, 10]), L.ankle], sk.legW * 0.62, lk.socks);
      s += tube([L.hp, L.knee, anc], sk.legW, lk.pants, { w2: sk.legW * 0.92 });
      if (lk.cuffs) s += tube([sub(anc, [0, 9]), anc], sk.legW * 1.02, lk.cuffs);
      if (lk.stripe) s += line(`M${P(L.hp[0] + sk.legW * 0.3, L.hp[1])} L${P(L.knee[0] + sk.legW * 0.3, L.knee[1])} L${P(anc[0] + sk.legW * 0.3, anc[1] - 4)}`, 3.4, lk.stripe);
    }
    s += `<g transform="translate(${P(...L.ankle)})">${shoeSVG(lk, sk, L.rot)}</g>`;
    return s;
  };

  // --- руки ---
  const arms = {};
  const armTot = sk.upper + sk.fore;
  for (const side of ['far', 'near']) {
    const sh = side === 'far' ? shL : shR;
    const hd = ps.hands[side] || {};
    let tgt = hd.p ?? (hd.rel ? add(sh, hd.rel) : null);
    if (!tgt) {
      // висят вдоль тела, чуть вперёд
      const sw = hd.swing ?? 0;
      tgt = add(sh, [sw * armTot * 0.45 + (side === 'near' ? 4 : -4) + armTot * 0.05, armTot * 0.96 * Math.cos(sw * 0.5)]);
    }
    const bend = hd.bend ?? 1;
    const { mid: el, end: wr } = ik(sh, tgt, sk.upper, sk.fore, bend);
    const ang = r2d(Math.atan2(wr[1] - el[1], wr[0] - el[0])) - 90 + (hd.wrist ?? 0);
    arms[side] = { sh, el, wr, ang, hd };
  }
  const handR = sk.handR;
  const armSVG = side => {
    const A = arms[side];
    let s = tube([A.sh, A.el, A.wr], sk.aw * 0.92, lk.sleeve ?? lk.top, { w2: sk.aw * 0.82 });
    // манжета
    const dir = sub(A.wr, A.el), L = Math.hypot(...dir), u = [dir[0] / L, dir[1] / L];
    if (lk.cuff) s += tube([sub(A.wr, [u[0] * 8, u[1] * 8]), sub(A.wr, [u[0] * 1, u[1] * 1])], sk.aw * 0.86, lk.cuff);
    const hd = A.hd;
    const shape = hd.shape ?? 'relaxed';
    const palm = hd.palm ?? -1;
    const hand = handSVG(skin, handR, shape, { palm, prop: hd.prop, front: hd.propFront });
    s += `<g transform="translate(${P(...A.wr)}) rotate(${A.ang.toFixed(1)})">${hand}</g>`;
    res.hands[side] = { p: A.wr, ang: A.ang };
    return s;
  };

  // --- голова ---
  const hd = ps.head || {};
  const neckBase = toW([turn * sk.sw * 0.04, sY + 6]);
  const tilt = (hd.tilt ?? 0) + lean * 0.35;
  const headPivot = toW([turn * sk.sw * 0.05, sY - sk.neck]);
  const hc = add(headPivot, rot([0, -sk.ry], tilt));
  const g = { cx: 0, hy: 0, rx: sk.rx, ry: sk.ry, sY: 0, hipY: 0, sw: sk.sw, hw: sk.hw };
  const headTurn = clamp(turn * 0.55 + (hd.turn ?? 0), -0.2, 1);
  let head = '';
  const backHairG = lk.backHair ? `<g transform="translate(${P(...hc)}) rotate(${((hd.tilt ?? 0) + lean * 0.35).toFixed(2)})">${lk.backHair(g)}</g>` : '';
  // уши
  for (const sd of [-1, 1]) {
    if (sd < 0 && headTurn > 0.45) continue;
    const er = sk.rx / 60, x = sd * sk.rx * 0.96 + (sd > 0 ? -headTurn * sk.rx * 0.25 : 0), y = sk.ry * 0.18;
    head += S(`M${P(x, y - 14 * er)} Q${P(x + sd * 16 * er, y - 18 * er)} ${P(x + sd * 13 * er, y + 2 * er)} Q${P(x + sd * 10 * er, y + 16 * er)} ${P(x - sd * 2, y + 12 * er)} Z`, skin, { k: 3 });
  }
  head += S(headPath(0, 0, sk.rx, sk.ry, lk.jaw ?? 0.55), skin, { k: 8, shadow: shade(skin, 0.86) });
  head += faceAnim(g, lk, { ...ps.face, turn: headTurn, nod: hd.nod });
  if (lk.frontHair) head += lk.frontHair(g);
  if (lk.acc) head += lk.acc(g);
  const headG = `<g transform="translate(${P(...hc)}) rotate(${tilt.toFixed(2)})">${head}</g>`;
  res.joints = { hc, hip, shL, shR, neckBase, legs, arms };

  // --- торс ---
  const belly = lk.belly ?? 0, sw = sk.sw, hw = sk.hw, hemY = sk.hem;
  const tD = `M${P(-sw / 2, sY + 22)} Q${P(-sw / 2, sY)} ${P(-sw / 2 + 24, sY - 2)} L${P(sw / 2 - 24, sY - 2)} Q${P(sw / 2, sY)} ${P(sw / 2, sY + 22)}`
    + ` Q${P(hw / 2 + belly, (sY + hemY) / 2 + 20)} ${P(hw / 2 + (lk.hemFlare ?? 4), hemY)} Q${P(0, hemY + 6)} ${P(-hw / 2 - (lk.hemFlare ?? 4), hemY)} Q${P(-hw / 2 - belly, (sY + hemY) / 2 + 20)} ${P(-sw / 2, sY + 22)} Z`;
  let torso = '';
  torso += S(limb(0, sY - sk.neck - 6, 0, sY + 10, sk.rx * 0.42, sk.rx * 0.46), skin, { k: 4, shadow: shade(skin, 0.78) });
  if (lk.hood) torso += S(`M${P(-sw * 0.38, sY + 14)} Q${P(-sw * 0.42, sY - 22)} ${P(0, sY - 18)} Q${P(sw * 0.42, sY - 22)} ${P(sw * 0.38, sY + 14)} Z`, lk.hoodC ?? lk.top, { k: 6 });
  // таз/пояс штанов
  if (!lk.skirt) torso += S(`M${P(-hw / 2, -12)} L${P(hw / 2, -12)} L${P(hw / 2 + 2, 14)} L${P(-hw / 2 - 2, 14)} Z`, lk.pants, { k: 5 });
  torso += S(tD, lk.top, { k: 10 });
  const sitK = clamp((legs.near.knee[0] - hip[0]) / sk.thigh - 0.25, 0, 1);
  if (lk.torsoExtras) torso += lk.torsoExtras({ ...g, cx: 0, sY, hipY: 0, sit: sitK });
  const torsoG = `<g transform="translate(${P(...hip)}) rotate(${lean.toFixed(2)}) translate(${(turn * sw * 0.05).toFixed(1)},0) scale(${tw.toFixed(3)},1)">${torso}</g>`;

  // юбка — после ног, до торса
  let skirt = '';
  if (lk.skirt) {
    const k = legs.near.knee, sit = clamp((k[0] - hip[0]) / sk.thigh, 0, 1);
    const len = lk.skirt.len, fl = lk.skirt.flare;
    const bl = [hip[0] - hw / 2 - fl * (1 - sit), hip[1] + len * (1 - sit) + sit * 22];
    const br = [hip[0] + hw / 2 + fl + sit * (k[0] - hip[0]) * 0.95, hip[1] + len * (1 - sit) + sit * (k[1] - hip[1] + 14)];
    skirt = S(`M${P(hip[0] - hw / 2, hip[1] - 10)} L${P(hip[0] + hw / 2, hip[1] - 10)} L${P(...br)} Q${P((bl[0] + br[0]) / 2, Math.max(bl[1], br[1]) + 8)} ${P(...bl)} Z`, lk.skirt.color, { k: 8 });
  }

  const shadow = `<ellipse cx="${((legs.far.ankle[0] + legs.near.ankle[0]) / 2).toFixed(1)}" cy="2" rx="${(sk.hw * 0.75 + 14 + Math.abs(legs.far.ankle[0] - legs.near.ankle[0]) * 0.5).toFixed(1)}" ry="7" fill="#000" opacity="${ps.noShadow ? 0 : 0.14}"/>`;
  res.back = shadow + armSVG('far') + legSVG('far');
  res.body = legSVG('near') + skirt + backHairG + torsoG + headG;
  res.front = armSVG('near');
  res.sk = sk;
  return res;
}

// Собрать персонажа целиком в мировых координатах
function place(lk, pose, x, y, scale = 1, facing = 1, layers = ['back', 'body', 'front']) {
  const r = drawPuppet(lk, pose);
  const tr = `translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${(scale * facing).toFixed(3)},${scale.toFixed(3)})`;
  const out = {};
  for (const l of ['back', 'body', 'front']) out[l] = `<g transform="${tr}">${r[l]}</g>`;
  out.all = layers.map(l => out[l]).join('');
  out.r = r;
  // мировые координаты кистей (для реквизита)
  out.hand = side => { const h = r.hands[side]; return { p: [x + h.p[0] * scale * facing, y + h.p[1] * scale], ang: facing > 0 ? h.ang : -h.ang }; };
  return out;
}

function shoulders(lk, pose) {
  const sk = skeleton(lk), ps = { ...restPose(lk), ...pose }, turn = ps.turn, tw = 1 - turn * 0.16, lean = ps.lean ?? 0;
  const toW = p => add(ps.hip, rot(p, lean));
  return {
    far: toW([-(sk.sw / 2 - sk.aw * 0.35) * tw + turn * sk.sw * 0.06, sk.sY + sk.aw * 0.45]),
    near: toW([(sk.sw / 2 - sk.aw * 0.35) * tw + turn * sk.sw * 0.06, sk.sY + sk.aw * 0.45]),
  };
}

module.exports = { shoulders, skeleton, drawPuppet, place, restPose, handSVG, HANDS, VIS, EXPR, mouthSVG, ik, clamp, add, sub, rot };
