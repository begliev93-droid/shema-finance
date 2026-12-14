// Анимация: позы, интерполяция, циклы ходьбы/бега, моргание, липсинк.
const { skeleton, shoulders, restPose, clamp } = require('./puppet');

// ---------- easing ----------
const E = {
  lin: t => t,
  io: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  back: t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  smooth: t => t * t * (3 - 2 * t),
};

// ---------- глубокая интерполяция поз ----------
function lerp(a, b, t) {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lerp(v, b[i], t));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = lerp(a[k], b[k], t);
    return o;
  }
  return t < 0.5 ? a : b;
}
// keys: [{t, pose, e:'io'}] → поза в момент t
function keys(t, list) {
  if (t <= list[0].t) return list[0].pose;
  for (let i = 0; i < list.length - 1; i++) {
    const a = list[i], b = list[i + 1];
    if (t <= b.t) {
      const u = (t - a.t) / (b.t - a.t);
      return lerp(a.pose, b.pose, (E[b.e ?? 'io'])(u));
    }
  }
  return list[list.length - 1].pose;
}
const merge = (a, b) => lerp(a, b, 1);

// ---------- базовые позы ----------
function hangRel(lk, side, swing = 0) {
  const sk = skeleton(lk), A = sk.armTot;
  return [swing * A * 0.42 + (side === 'near' ? 3 : -3) + A * 0.06, A * 0.95 * Math.cos(swing * 0.55)];
}
function stand(lk, o = {}) {
  const sk = skeleton(lk), p = restPose(lk);
  p.hip = [0, -sk.hipH * 0.985];
  p.turn = o.turn ?? 0.55;
  p.hands = {
    far: { rel: hangRel(lk, 'far'), shape: 'relaxed' },
    near: { rel: hangRel(lk, 'near'), shape: 'relaxed' },
  };
  p.head = { tilt: 0, turn: 0, nod: 0 };
  return p;
}
// рука к точке в локальных координатах персонажа
function reach(lk, pose, side, pt, shape, extra = {}) {
  const sh = shoulders(lk, pose)[side];
  pose.hands = { ...pose.hands, [side]: { ...(pose.hands?.[side] || {}), rel: [pt[0] - sh[0], pt[1] - sh[1]], shape: shape ?? pose.hands?.[side]?.shape, ...extra } };
  return pose;
}
function idle(lk, t, seed = 0, base) {
  const p = base ? JSON.parse(JSON.stringify(base)) : stand(lk);
  const br = Math.sin(t * 2.1 + seed);
  p.hip[1] += br * 1.2;
  p.lean = (p.lean ?? 0) + br * 0.6;
  p.head.tilt = (p.head.tilt ?? 0) + Math.sin(t * 0.9 + seed * 3) * 2;
  return p;
}

// ---------- ходьба / бег ----------
// ph — фаза цикла (1 цикл = 2 шага). Возвращает позу и скорость (ед./цикл).
function gait(lk, ph, o = {}) {
  const sk = skeleton(lk), run = !!o.run;
  const S = sk.legLen * (run ? 1.35 : 0.78) * (o.stride ?? 1);
  const st = run ? 0.36 : 0.6;
  const lift = sk.legLen * (run ? 0.32 : 0.14);
  const p = stand(lk, o);
  const foot = phase => {
    const f = ((phase % 1) + 1) % 1;
    if (f < st) { const u = f / st; return [S / 2 - S * u, -sk.shoeH, u < 0.15 ? -12 * (1 - u / 0.15) : 0, 0]; }
    const u = (f - st) / (1 - st);
    const x = -S / 2 + S * E.smooth(u) - (run ? Math.sin(Math.PI * u) * S * 0.18 : 0);
    const y = -sk.shoeH - Math.sin(Math.PI * u) * lift - (run ? Math.sin(Math.PI * u) * lift * 0.4 : 0);
    return [x, y, -Math.sin(Math.PI * u) * (run ? 30 : 18) + (u > 0.8 ? -10 : 0), 1];
  };
  const fn = foot(ph), ff = foot(ph + 0.5);
  p.feet = { near: fn.slice(0, 3), far: ff.slice(0, 3) };
  // таз: выше на одиночной опоре, ниже на двойной; в беге — подлёт
  const bob = run ? Math.abs(Math.sin(2 * Math.PI * ph)) * sk.legLen * 0.07 : (1 - Math.cos(4 * Math.PI * ph)) * 0.5 * sk.legLen * 0.035;
  p.hip = [Math.sin(2 * Math.PI * ph) * 1.5, -sk.hipH * (run ? 0.93 : 0.975) - bob + (run ? 0 : sk.legLen * 0.03)];
  p.lean = run ? 13 : 4;
  // руки — в противофазе ногам
  const sw = -(fn[0] / (S / 2));
  if (run) {
    const A = sk.armTot;
    p.hands.near = { rel: [sw * A * 0.42 + A * 0.08, A * 0.5 - Math.abs(sw) * A * 0.1], shape: 'fist' };
    p.hands.far = { rel: [-sw * A * 0.42 + A * 0.08, A * 0.5 - Math.abs(sw) * A * 0.1], shape: 'fist' };
  } else {
    p.hands.near = { rel: hangRel(lk, 'near', sw * 0.8), shape: 'relaxed' };
    p.hands.far = { rel: hangRel(lk, 'far', -sw * 0.8), shape: 'relaxed' };
  }
  p.head.tilt = -p.lean * 0.4 + Math.sin(4 * Math.PI * ph) * 1;
  return { pose: p, dist: S / st * 1 }; // путь корня за 1 цикл = S/st * ... см. walkX
}
// Пройденный путь корня при постоянной скорости: стоящая нога неподвижна в мире.
const cycleDist = (lk, o = {}) => { const sk = skeleton(lk); const S = sk.legLen * (o.run ? 1.35 : 0.78) * (o.stride ?? 1); const st = o.run ? 0.36 : 0.6; return S / st; };

// ---------- сидение / приседание ----------
function sit(lk, seatH, o = {}) {
  const sk = skeleton(lk), p = stand(lk, o);
  p.hip = [0, -seatH - 12];
  p.feet = { near: [sk.thigh * 0.92, -sk.shoeH, 0], far: [sk.thigh * 0.78, -sk.shoeH, 0] };
  p.lean = o.lean ?? -2;
  reach(lk, p, 'near', [sk.thigh * 0.62, -seatH - 26], 'relaxed');
  reach(lk, p, 'far', [sk.thigh * 0.5, -seatH - 26], 'relaxed');
  return p;
}
function squat(lk, depth = 0.5, o = {}) {
  const sk = skeleton(lk), p = stand(lk, o);
  p.hip = [-sk.thigh * 0.45 * depth, -sk.hipH * (1 - depth * 0.55)];
  p.feet = { near: [sk.hw * 0.28, -sk.shoeH, 0], far: [-sk.hw * 0.12, -sk.shoeH, 0] };
  p.lean = 38 * depth;
  return p;
}

// ---------- моргание ----------
function blink(t, seed = 0) {
  const per = 3.1 + (seed % 7) * 0.31;
  const ph = (t + seed * 0.77) % per;
  return ph < 0.12 || (seed % 3 === 0 && ph > 0.3 && ph < 0.38);
}

// ---------- ЛИПСИНК (русский) ----------
const V_MAP = {};
for (const c of 'аАяЯ') V_MAP[c] = 'A';
for (const c of 'оОёЁ') V_MAP[c] = 'O';
for (const c of 'уУюЮ') V_MAP[c] = 'U';
for (const c of 'эЭеЕ') V_MAP[c] = 'E';
for (const c of 'иИыЫ') V_MAP[c] = 'I';
for (const c of 'мМбБпП') V_MAP[c] = 'M';
for (const c of 'фФвВ') V_MAP[c] = 'F';
for (const c of 'лЛдДтТнН') V_MAP[c] = 'L';
for (const c of 'сСзЗцЦшШщЩжЖчЧ') V_MAP[c] = 'S';
for (const c of 'рРкКгГхХйЙ') V_MAP[c] = 'R';
const isVowel = v => 'AOUEI'.includes(v);
// text → [{t0,t1,v,ch}] на отрезке [t0,t1]; позже t0/t1 слов берутся из выравнивания по аудио
function visemes(text, t0, t1) {
  const items = [];
  for (const ch of text) {
    const v = V_MAP[ch];
    if (v) items.push({ v, ch, w: isVowel(v) ? 2.2 : 1 });
    else if (/[\s,]/.test(ch)) items.push({ v: 'rest', ch, w: ch === ',' ? 2.5 : 0.6 });
    else if (/[.!?…—-]/.test(ch)) items.push({ v: 'rest', ch, w: 4 });
  }
  const W = items.reduce((a, b) => a + b.w, 0);
  let t = t0; const out = [];
  for (const it of items) { const d = (t1 - t0) * it.w / W; out.push({ t0: t, t1: t + d, v: it.v, ch: it.ch }); t += d; }
  // слить соседние одинаковые и слишком короткие (< 2 кадров) — рот не «дребезжит»
  const res = [];
  for (const s of out) {
    const last = res[res.length - 1];
    if (last && (last.v === s.v || s.t1 - s.t0 < 1 / 15 && !isVowel(s.v))) last.t1 = s.t1; else res.push({ ...s });
  }
  return res;
}
const visAt = (track, t) => { for (const s of track) if (t >= s.t0 && t < s.t1) return s.v; return 'rest'; };

module.exports = { E, lerp, keys, merge, stand, idle, reach, hangRel, gait, cycleDist, sit, squat, blink, visemes, visAt };
