// Помощники для шотов: реквизит вне PR, эффекты, езда, телефон у уха, камера полуэкрана.
const E = require('./engine');
const { L, PR, M, place, skeleton, handTo, toLocal, lookOf, clamp, ss, sm, W, H } = E;
const OL = '#2b2320';

const headCache = {};
function headLocal(id) { // центр головы в локальных координатах стоящего персонажа
  if (headCache[id]) return headCache[id];
  const lk = lookOf(id); const C = place(lk, M.stand(lk), 0, 0, 1, 1); return (headCache[id] = C.r.joints.hc);
}
const halfCam = (cx, cy, z, side) => [cx + (side === 'L' ? 480 : -480) / z, cy, z];

// ---- реквизит ----
function pigeon(wing = 0, f = 1) { // wing 0..1 — раскрытие
  const w = wing > 0.05 ? `<path d="M-4,-22 Q${-30 - 40 * wing},${-40 - 50 * wing} ${-60 - 20 * wing},${-30 - 60 * wing} Q-30,-26 -4,-14 Z" fill="#8d96a6" stroke="${OL}" stroke-width="3"/>` : '';
  return `<g transform="scale(${f},1)">${w}<path d="M-30,-10 Q-30,-32 -4,-34 Q16,-36 22,-22 L34,-18 L22,-14 Q18,4 -8,4 Q-26,4 -30,-10 Z" fill="#a9b1be" stroke="${OL}" stroke-width="3"/><path d="M-30,-12 L-46,-6 L-30,-4 Z" fill="#7d8696" stroke="${OL}" stroke-width="2.5"/><circle cx="12" cy="-24" r="2.6" fill="${OL}"/><path d="M8,-14 Q0,-6 -10,-10" stroke="#6fb59a" stroke-width="4" fill="none"/>${wing > 0.05 ? '' : `<path d="M-2,4 L-4,14 M6,4 L8,14" stroke="#d0705a" stroke-width="3"/>`}</g>`;
}
const stool = (h = 120) => `<rect x="-40" y="${-h}" width="80" height="14" rx="4" fill="#9a6a3e" stroke="${OL}" stroke-width="3"/><path d="M-32,${-h + 14} L-38,0 M32,${-h + 14} L38,0 M-10,${-h + 14} L-12,0 M10,${-h + 14} L12,0" stroke="${OL}" stroke-width="8"/><path d="M-32,${-h + 14} L-38,0 M32,${-h + 14} L38,0" stroke="#7a4a2a" stroke-width="5"/>`;
const chair = (h = 110, c = '#6b4a33') => `<path d="M-34,${-h} L-34,${-h - 120}" stroke="${OL}" stroke-width="12"/><path d="M-34,${-h} L-34,${-h - 120}" stroke="${c}" stroke-width="8"/><rect x="-42" y="${-h}" width="84" height="14" rx="3" fill="${c}" stroke="${OL}" stroke-width="3"/><path d="M-36,${-h + 14} L-36,0 M36,${-h + 14} L36,0" stroke="${OL}" stroke-width="8"/>`;
const sacks = () => [[0, 0], [90, 6], [44, -70]].map(([x, y]) => `<g transform="translate(${x},${y})">${PR.flourSack()}</g>`).join('');
const apron = '#f6f1e6';
function rain(t, area = [0, 0, W, H], n = 70, seed = 1, op = 0.5) {
  let s = ''; for (let i = 0; i < n; i++) { const r = (Math.sin(i * 12.9898 + seed) * 43758.5453) % 1, rr = Math.abs(r); const x = area[0] + (rr * 997 % 1) * area[2]; const y = area[1] + ((rr * 3.3 + t * 1.6 + i * 0.137) % 1) * area[3];
    s += `<path d="M${x.toFixed(0)},${y.toFixed(0)} l-7,24" stroke="#bcd8f0" stroke-width="2" opacity="${op}"/>`; }
  return s;
}
function moneySnow(t, t0, x0, y0, n = 26) {
  if (t < t0) return ''; const u = t - t0; let s = '';
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, sp = 0.6 + (i % 5) * 0.12; const x = x0 + Math.cos(a) * (60 + i * 18) * Math.min(1, u) + Math.sin(u * 2 + i) * 40;
    const y = Math.min(y0 + 60 + u * 140 * sp + Math.sin(i) * 30, 960 + (i % 4) * 14); const rot = Math.sin(u * 3 + i) * 50 + i * 20;
    s += `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) rotate(${rot.toFixed(0)}) scale(0.9)"><rect x="-26" y="-12" width="52" height="24" rx="2" fill="#d9835b" stroke="${OL}" stroke-width="2"/><rect x="-20" y="-7" width="40" height="14" fill="none" stroke="#8f4f33" stroke-width="1.2"/></g>`;
  }
  return s;
}
function hearts(t, t0, x, y) { if (t < t0 || t > t0 + 1.4) return ''; const u = (t - t0) / 1.4; let s = '';
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.55, r = 60 + 50 * u; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; const k = u < 0.75 ? 1 : 1 + (u - 0.75) * 3, op = u < 0.75 ? 1 : 1 - (u - 0.75) * 4;
    s += `<g transform="translate(${px.toFixed(0)},${py.toFixed(0)}) scale(${k.toFixed(2)})" opacity="${Math.max(0, op).toFixed(2)}"><path d="M0,8 C-14,-4 -10,-16 0,-8 C10,-16 14,-4 0,8 Z" fill="#ff6b8a" stroke="${OL}" stroke-width="2.4"/></g>`; }
  return s;
}
function flourCloud(t, t0, x, y, k = 1) { if (t < t0) return ''; const u = Math.min(1, (t - t0) / 1.6); const op = (1 - u) * 0.85; if (op <= 0) return '';
  let s = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; s += `<circle cx="${x + Math.cos(a) * 90 * u * k}" cy="${y + Math.sin(a) * 50 * u * k - 40 * u}" r="${(40 + 60 * u) * k}" fill="#fffaf0" opacity="${op.toFixed(2)}"/>`; } return s; }
function floured(cx, cy, k = 1) { // мука на одежде персонажа
  let s = ''; const r = [[-30, -40, 26], [20, -10, 30], [-10, 40, 22], [34, 60, 18], [-40, 90, 20], [10, 120, 24], [-20, -120, 22], [24, -150, 16]];
  for (const [x, y, rr] of r) s += `<ellipse cx="${cx + x * k}" cy="${cy + y * k}" rx="${rr * k}" ry="${rr * 0.7 * k}" fill="#fffdf6" opacity="0.55"/>`;
  return s;
}
function steam(t, x, y) { let s = ''; for (let i = 0; i < 6; i++) { const u = ((t * 0.25 + i / 6) % 1); s += `<circle cx="${x + Math.sin(u * 6 + i) * 30 + i * 40}" cy="${y - u * 260}" r="${30 + u * 50}" fill="#fff" opacity="${(0.28 * (1 - u)).toFixed(2)}"/>`; } return s; }
function drops(frozenT, x, y, n = 12) { let s = ''; for (let i = 0; i < n; i++) s += `<ellipse cx="${x + i * 37 % 300}" cy="${y - (i * 53 % 140)}" rx="5" ry="7" fill="#bfe3ff" stroke="${OL}" stroke-width="1.6" opacity="0.9"/>`; return s; }
function cctvBlink(t, x, y) { return Math.floor(t * 2) % 2 ? `<circle cx="${x}" cy="${y}" r="7" fill="#ff3030"/><circle cx="${x}" cy="${y}" r="16" fill="#ff3030" opacity="0.3"/>` : ''; }

// ---- езда на велосипеде ----
// bike: функция PR.bikeKama / PR.bikeStorm; S.under += svg; персонаж садится на седло, руки на руль, ноги на педали
function ride(S, id, bikeFn, bx, by, sc, f, t, o = {}) {
  const c = S.cast[id], lk = lookOf(id), sk = skeleton(lk);
  const b = bikeFn({ spin: (o.spin ?? t * 6) * (o.moving === false ? 0 : 1), chainOff: o.chainOff });
  const bsvg = `<g transform="translate(${bx},${by}) scale(${sc * f},${sc})">${b.svg}</g>`;
  if (o.front) S.fx += bsvg; else S.under += bsvg;
  const W_ = p => [bx + p[0] * sc * f, by + p[1] * sc];
  const seat = W_(b.seat), grip = W_(b.grip), bb = W_(b.bb);
  c.x = seat[0] - (o.hipBack ?? 6) * c.sc * f; c.y = by; c.f = f;
  const p = M.stand(lk); p.turn = c.turn ?? 0.55;
  p.hip = [0, (seat[1] - by) / c.sc - 6];
  p.lean = o.lean ?? 14;
  const ang = (o.pedal ?? t * 6);
  const crank = sk.thigh * 0.38;
  const pl = (k) => { const a = ang + k * Math.PI; const w = [bb[0] + Math.cos(a) * crank * c.sc * f, bb[1] + Math.sin(a) * crank * c.sc]; const l = toLocal(w[0], w[1], c); return [l[0], l[1], 0]; };
  p.feet = { near: pl(0), far: pl(1) };
  S.poses[id] = p;
  const g = toLocal(grip[0], grip[1], c);
  handTo(lk, p, 'near', [g[0] + 4, g[1]], 1, 'grip'); handTo(lk, p, 'far', [g[0] - 10, g[1] + 2], 1, 'grip');
  c.walking = true;
  return b;
}
// катит велосипед рядом (ходьба)
function pushBike(S, id, bikeFn, t, o = {}) {
  const c = S.cast[id]; const lk = lookOf(id);
  const b = bikeFn({ spin: o.spin ?? 0, chainOff: o.chainOff });
  const bx = c.x + (o.dx ?? 150) * c.sc * c.f, by = c.y;
  const bsc = o.bsc ?? c.sc * 0.92;
  S.under += `<g transform="translate(${bx},${by}) scale(${bsc * c.f},${bsc})">${b.svg}</g>`;
  const grip = [bx + b.grip[0] * bsc * c.f, by + b.grip[1] * bsc];
  const g = toLocal(grip[0], grip[1], c);
  handTo(lk, S.poses[id], 'near', g, o.w ?? 1, 'grip');
  return b;
}
// самокат: стоит/едет на деке
function scooterOn(S, id, sx, sy, sc, f, o = {}) {
  const c = S.cast[id], lk = lookOf(id);
  S.under += `<g transform="translate(${sx},${sy}) scale(${sc * f},${sc})">${PR.scooter()}</g>`;
  if (o.off) return;
  c.x = sx - 10 * sc * f; c.y = sy - 18 * sc; c.f = f;
  const bar = [sx + 58 * sc * f, sy - 120 * sc];
  const g = toLocal(bar[0], bar[1], c);
  handTo(lk, S.poses[id], 'near', g, 1, 'grip');
  if (o.push) { const p = S.poses[id]; const k = Math.sin(o.push); p.feet.far = [-30 - 60 * Math.max(0, k), -skeleton(lk).shoeH - (k > 0 ? 0 : 20 * -k), 0]; }
}
// телефон у уха
function phoneEar(S, id, w = 1, o = {}) {
  const c = S.cast[id], lk = lookOf(id), h = headLocal(id);
  const side = o.side ?? 'near';
  handTo(lk, S.poses[id], side, [h[0] + 26, h[1] + 14], w, 'grip');
  if (w > 0.6) S.props.push({ who: id, side, svg: (o.button ? PR.phoneButton() : PR.phone({})), sc: 0.9, rot: -70 });
}
// поднести предмет к груди / показать
function holdFront(S, id, svg, o = {}) {
  const c = S.cast[id], lk = lookOf(id), sk = skeleton(lk), h = headLocal(id);
  const pt = [sk.armTot * (o.fwd ?? 0.42), h[1] + (o.down ?? 1.0) * Math.abs(h[1]) * 0.42];
  handTo(lk, S.poses[id], 'near', pt, o.w ?? 1, o.shape ?? 'grip');
  if (o.both) handTo(lk, S.poses[id], 'far', [pt[0] - 18, pt[1] + 6], o.w ?? 1, o.shape ?? 'grip');
  if (svg && (o.w ?? 1) > 0.4) S.props.push({ who: id, side: 'near', svg, sc: o.sc ?? 0.9, rot: o.rot ?? 0, follow: false });
}
// подсветка темы реальности для текста
const RC = { r1: '#9fc8ff', r2: '#ffd27a' };

module.exports = { headLocal, halfCam, pigeon, stool, chair, sacks, apron, rain, moneySnow, hearts, flourCloud, floured, steam, drops, cctvBlink, ride, pushBike, scooterOn, phoneEar, holdFront, RC, OL };
