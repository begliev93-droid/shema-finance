// Демо рига: липсинк, кисти, ходьба/бег, сесть/встать, поднять/нести/положить, приветствие, рукопожатие, объятие, драка.
// node demo.js [scale=0.6667] [only=sceneId] → demo.mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const L = require('../rig/looks');
const LOC = require('../rig/locations');
const PR = require('../rig/props');
const { place, skeleton, shoulders, clamp } = require('../rig/puppet');
const M = require('../rig/motion');
const { line, P } = require('../rig/svg');

const FPS = 30;
const W = 1920, H = 1080;
const ss = (a, b, t) => clamp((t - a) / (b - a), 0, 1);
const sm = (a, b, t) => M.E.io(ss(a, b, t));
const mix = (a, b, w) => M.lerp(a, b, w);
const clone = o => JSON.parse(JSON.stringify(o));

// поза + смещение по x (таз и стопы), руки в rel не трогаем
function shiftX(p, dx) { p = clone(p); p.hip[0] += dx; for (const k of ['far', 'near']) p.feet[k][0] += dx; for (const k of ['far', 'near']) if (p.hands[k]?.p) p.hands[k].p[0] += dx; return p; }
// мировые → локальные координаты персонажа
const toLocal = (wx, wy, x, y, sc, f) => [(wx - x) / sc * f, (wy - y) / sc];
// рука к локальной точке с весом w (0 — как в позе, 1 — точно в точке)
function handTo(lk, pose, side, pt, w, shape) {
  const sh = shoulders(lk, pose)[side];
  const cur = pose.hands[side]?.p ?? (pose.hands[side]?.rel ? [sh[0] + pose.hands[side].rel[0], sh[1] + pose.hands[side].rel[1]] : [sh[0], sh[1] + skeleton(lk).armTot]);
  pose.hands[side] = { ...(pose.hands[side] || {}), p: [cur[0] + (pt[0] - cur[0]) * w, cur[1] + (pt[1] - cur[1]) * w], rel: undefined };
  if (shape && w > 0.5) pose.hands[side].shape = shape;
  return pose;
}
function walkPose(lk, x0, t, speedT, o = {}) { // ходьба с неподвижной опорной ногой
  const T = speedT, cd = M.cycleDist(lk, o);
  const ph = t / T;
  return { pose: M.gait(lk, ph, o).pose, dx: ph * cd };
}
const face = (p, f) => { p.face = { ...p.face, ...f }; return p; };
const talk = (track, t) => M.visAt(track, t);

// подписи
function caption(title, sub, t, dur) {
  const a = Math.min(1, t * 3, (dur - t) * 3);
  return `<g opacity="${Math.max(0, a).toFixed(2)}"><rect x="30" y="28" rx="18" width="${Math.max(title.length * 22, sub.length * 12) + 70}" height="${sub ? 104 : 70}" fill="#14111a" opacity="0.72"/>
  <text x="60" y="76" font-family="Nunito,Arial" font-weight="900" font-size="38" fill="#fff">${title}</text>
  ${sub ? `<text x="60" y="110" font-family="Nunito,Arial" font-weight="700" font-size="22" fill="#ffd86b">${sub}</text>` : ''}</g>`;
}
function subtitle(text) { return text ? `<rect x="${960 - text.length * 12}" y="960" width="${text.length * 24}" height="64" rx="14" fill="#000" opacity="0.55"/><text x="960" y="1004" text-anchor="middle" font-family="Nunito,Arial" font-weight="800" font-size="36" fill="#fff">${text}</text>` : ''; }
const cam = (svg, cx, cy, z) => `<g transform="translate(${960 - cx * z},${540 - cy * z}) scale(${z})">${svg}</g>`;
const curLine = (lines, t) => { for (const l of lines) if (t >= l[0] && t <= l[1] + 0.3) return l[2]; return ''; };

const SC = {};

// ---------- A. ЛИПСИНК ----------
SC.lips = {
  dur: 6.5, render(t) {
    const lk = L.artyom, sk = skeleton(lk), x = 960, y = 1000, sc = 1.25;
    const lines = [[0.4, 2.6, 'Мам, я в школу ещё не дошёл!'], [3.0, 5.6, 'Мама просила бородинский. Не нарезной!']];
    const tr = [...M.visemes(lines[0][2], lines[0][0], lines[0][1]), ...M.visemes(lines[1][2], lines[1][0], lines[1][1])];
    const p = M.idle(lk, t, 1);
    face(p, { vis: talk(tr, t), blink: M.blink(t, 2), expr: t < 2.8 ? 'neutral' : 'happy' });
    p.head.tilt = Math.sin(t * 2.5) * 3; p.head.nod = Math.sin(t * 5) * 0.3;
    const c = place(lk, p, x, y, sc, 1);
    const head = c.r.joints.hc;
    const z = 2.6;
    const vis = talk(tr, t);
    return `<rect width="${W}" height="${H}" fill="#f3dcb5"/>` + cam(LOC.bakeryShop({ door: false }), 960, 500, 1) .replace(/^/, '<g opacity="0.35">') + '</g>'
      + cam(c.all, x + head[0] * sc, y + head[1] * sc + 30, z)
      + caption('Еріннің дыбысқа сай қозғалысы', 'Виземы: А · О · У · Э · И · М/Б/П · Ф/В · Л/Д/Т/Н · С/З/Ш · Р/К/Г', t, this.dur)
      + `<g transform="translate(1720,150)"><circle r="70" fill="#14111a" opacity="0.75"/><text y="22" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="64" fill="#ffd86b">${vis === 'rest' ? '—' : vis}</text></g>`
      + subtitle(curLine(lines, t));
  },
};

// ---------- B. КИСТИ И ПАЛЬЦЫ ----------
SC.hands = {
  dur: 7.5, render(t) {
    const lk = L.artyom, sk = skeleton(lk), x = 900, y = 1000, sc = 1.25;
    const shapes = [['open', 'Ашық алақан'], ['fist', 'Жұдырық'], ['point', 'Көрсету'], ['thumbsUp', 'Бас бармақ'], ['pinch', 'Шымшу'], ['grip', 'Ұстау'], ['wave', 'Қол бұлғау'], ['claw', 'Абдырау']];
    const i = Math.min(shapes.length - 1, Math.floor(t / (this.dur / shapes.length)));
    const p = M.idle(lk, t, 3);
    const A = sk.armTot;
    p.hands.near = { rel: [A * 0.55, A * 0.12 + (shapes[i][0] === 'wave' ? -A * 0.55 : 0)], shape: shapes[i][0], wrist: shapes[i][0] === 'wave' ? Math.sin(t * 12) * 25 : 0 };
    p.hands.far = { rel: [A * 0.35, A * 0.45], shape: shapes[(i + 3) % shapes.length][0] };
    face(p, { blink: M.blink(t, 5), expr: ['happy', 'determined', 'neutral', 'joy', 'neutral', 'neutral', 'joy', 'fear'][i], look: 0.6 });
    p.head.turn = 0.1;
    const c = place(lk, p, x, y, sc, 1);
    const sh = c.r.joints.shR;
    return `<rect width="${W}" height="${H}" fill="#e8f1f5"/>` + cam(c.all, x + sh[0] * sc + 80, y + sh[1] * sc + 60, 2.0)
      + caption('Қолдар мен саусақтар', `${i + 1}/${shapes.length}: ${shapes[i][1]}`, t, this.dur);
  },
};

// ---------- C. ХОДЬБА И БЕГ ----------
SC.walk = {
  dur: 6.5, render(t) {
    const bg = LOC.street(); const fy = 1005, sc = 1.15;
    const a = walkPose(L.artyom, 0, t, 0.95);
    const ax = -120 + a.dx * sc;
    face(a.pose, { blink: M.blink(t, 1), expr: t > 3.3 ? 'surprise' : 'happy', look: t > 3.3 ? -0.8 : 0.3 });
    if (t > 3.3) a.pose.head.turn = -0.5;
    const tD = Math.max(0, t - 2.2);
    const d = walkPose(L.den, 0, tD, 0.7, { run: true });
    const dx = -300 + d.dx * sc;
    face(d.pose, { blink: M.blink(t, 4), expr: 'joy', vis: t > 3 && t < 3.6 ? 'A' : 'rest' });
    const A = place(L.artyom, a.pose, ax, fy, sc, 1), D = place(L.den, d.pose, dx, fy, sc, 1);
    return bg + A.all + D.all + caption('Жүру және жүгіру', 'Табан жерге қадалады, сырғымайды · таз тербелісі · қол аяққа қарсы', t, this.dur) + subtitle(t > 3 && t < 4.2 ? 'Дэн: — Догоняй, Тёмыч!' : '');
  },
};

// ---------- D. СЕСТЬ / ВСТАТЬ ----------
SC.sit = {
  dur: 8.5, render(t) {
    const lk = L.babaValya, sk = skeleton(lk), fy = 905, sc = 1.15;
    const bg = LOC.busStop();
    const seatWorldY = 860 - 62 * 1.25;
    const seatH = (fy - seatWorldY) / sc;
    const back = sk.thigh * 0.85;
    // 0–2.4 идёт, 2.4–3.4 садится, 3.4–5.6 сидит, 5.6–6.6 встаёт, 6.6+ уходит
    const T = 1.15, stopX = 1180 + back * sc;
    const w0 = walkPose(lk, 0, Math.min(t, 2.4), T);
    const startX = stopX - w0.dx * sc * (2.4 / Math.min(t, 2.4) || 1);
    const walkDist = M.cycleDist(lk) * (2.4 / T) * sc;
    let x, p;
    const stand = M.stand(lk), sitP = shiftX(M.sit(lk, seatH), -back);
    const midDown = shiftX(clone(sitP), back * 0.55); midDown.hip[1] = -sk.hipH * 0.72; midDown.lean = 32;
    if (t < 2.4) { x = stopX - walkDist + w0.dx * sc; p = mix(w0.pose, stand, ss(2.1, 2.4, t)); }
    else if (t < 6.6) {
      x = stopX;
      p = M.keys(t, [{ t: 2.4, pose: stand }, { t: 2.95, pose: midDown }, { t: 3.4, pose: sitP, e: 'out' }, { t: 5.6, pose: sitP }, { t: 6.1, pose: midDown }, { t: 6.6, pose: stand, e: 'out' }]);
      if (t > 3.4 && t < 5.6) { p = clone(p); p.hip[1] += Math.sin(t * 2) * 1; p.lean += Math.sin(t * 2) * 0.8; }
    } else { const w = walkPose(lk, 0, t - 6.6, T); x = stopX + w.dx * sc; p = mix(stand, w.pose, ss(6.6, 6.9, t)); }
    const lines = [[3.7, 5.2, 'Ох… ноги мои, ноги…']];
    const tr = M.visemes(lines[0][2], lines[0][0], lines[0][1]);
    face(p, { blink: M.blink(t, 6), vis: talk(tr, t), expr: t > 3.6 && t < 5.5 ? 'tired' : 'happy' });
    const V = place(lk, p, x, fy, sc, 1);
    return bg + V.all + caption('Отыру және тұру', 'Салмақ алға ауады, тізе бүгіледі, қолмен тізеге сүйенеді', t, this.dur) + subtitle(curLine(lines, t));
  },
};

// ---------- E. ПОДНЯТЬ — РАССМОТРЕТЬ — ПОЛОЖИТЬ ----------
SC.wallet = {
  dur: 9, render(t) {
    const lk = L.artyom, sk = skeleton(lk), fy = 915, sc = 1.15;
    const bg = LOC.busStop();
    const stopX = 980, T = 0.95;
    const wd = M.cycleDist(lk) * (2.0 / T) * sc;
    const wallet = [1060, 908], seat = [1150, 860 - 62 * 1.25 - 4];
    let x = stopX, p;
    const stand = M.stand(lk), sq = M.squat(lk, 0.85);
    if (t < 2) { const w = walkPose(lk, 0, t, T); x = stopX - wd + w.dx * sc; p = mix(w.pose, stand, ss(1.7, 2, t)); }
    else p = M.keys(t, [{ t: 2, pose: stand }, { t: 2.8, pose: sq }, { t: 3.0, pose: sq }, { t: 3.8, pose: stand, e: 'out' }, { t: 6.0, pose: stand }, { t: 6.7, pose: M.squat(lk, 0.25) }, { t: 7.1, pose: M.squat(lk, 0.25) }, { t: 7.7, pose: stand }]);
    p = clone(p);
    const held = t >= 2.95 && t < 6.95;
    const wl = toLocal(wallet[0], wallet[1] - 12, x, fy, sc, 1);
    const sl = toLocal(seat[0], seat[1] - 14, x, fy, sc, 1);
    if (t >= 2 && t < 2.95) handTo(lk, p, 'near', wl, sm(2.1, 2.8, t), 'grip');
    else if (t >= 2.95 && t < 3.8) { const chest = [sk.sw * 0.25, -sk.hipH + sk.sY * 0.55]; handTo(lk, p, 'near', [wl[0] + (chest[0] - wl[0]) * sm(2.95, 3.8, t), wl[1] + (chest[1] - wl[1]) * sm(2.95, 3.8, t)], 1, 'grip'); }
    else if (t >= 3.8 && t < 6.0) { handTo(lk, p, 'near', [sk.sw * 0.25, -sk.hipH + sk.sY * 0.55], 1, 'grip'); handTo(lk, p, 'far', [sk.sw * 0.05, -sk.hipH + sk.sY * 0.45], sm(3.9, 4.3, t) * (1 - sm(5.6, 6, t)), 'open'); }
    else if (t >= 6.0 && t < 7.7) { const chest = [sk.sw * 0.25, -sk.hipH + sk.sY * 0.55]; const k = sm(6.0, 6.8, t); handTo(lk, p, 'near', [chest[0] + (sl[0] - chest[0]) * k, chest[1] + (sl[1] - chest[1]) * k], 1 - sm(7.0, 7.6, t), t > 6.95 ? 'open' : 'grip'); }
    if (held) p.hands.near.prop = `<g transform="translate(0,${sk.handR * 1.1}) rotate(-90) scale(0.62)">${PR.wallet({ wet: true })}</g>`;
    const lines = [[4.1, 5.6, 'Это… миллион?!']];
    const tr = M.visemes(lines[0][2], lines[0][0], lines[0][1]);
    const looking = t > 3.6 && t < 6;
    p.head.nod = looking ? 1 : 0; p.head.tilt = looking ? 8 : 0;
    face(p, { blink: M.blink(t, 2), vis: talk(tr, t), expr: t > 4 && t < 6 ? 'surprise' : 'neutral', lookY: looking ? 1 : 0, look: t < 3 ? 0.6 : 0 });
    const A = place(lk, p, x, fy, sc, 1);
    let ground = '';
    if (t < 2.95) ground = `<g transform="translate(${wallet[0]},${wallet[1]})">${PR.wallet({ wet: true })}</g>`.replace('translate(', 'translate(').replace(`${wallet[1]})`, `${wallet[1]}) scale(${0.62 * sc})`);
    if (t >= 6.95) ground = `<g transform="translate(${seat[0]},${seat[1]}) scale(${0.62 * sc})">${PR.wallet({ wet: true })}</g>`;
    return bg + ground + A.all + caption('Затты көтеру, қарау, қою', 'Еңкею → ұстау (саусақтар жабылады) → көтеру → орнына қою', t, this.dur) + subtitle(curLine(lines, t));
  },
};

// ---------- F. ТЯЖЁЛОЕ: мешок муки двумя руками ----------
SC.sack = {
  dur: 8, render(t) {
    const lk = L.timur, sk = skeleton(lk), fy = 1010, sc = 1.05;
    const bg = LOC.bakeryWork();
    const x0 = 640, T = 1.2;
    const sack0 = [x0 + 150, fy - 4];
    const stand = M.stand(lk), sq = M.squat(lk, 0.75);
    let x = x0, p;
    const walkStart = 2.8, walkEnd = 5.2;
    const wd = t >= walkStart ? walkPose(lk, 0, Math.min(t, walkEnd) - walkStart, T) : null;
    const carry = M.stand(lk);
    if (t < walkStart) p = M.keys(t, [{ t: 0, pose: stand }, { t: 1.0, pose: sq }, { t: 1.4, pose: sq }, { t: 2.6, pose: carry, e: 'io' }]);
    else if (t < walkEnd) { x = x0 + wd.dx * sc * 0.8; p = clone(wd.pose); p.lean = -4; }
    else { x = x0 + M.cycleDist(lk) * ((walkEnd - walkStart) / T) * sc * 0.8; p = M.keys(t, [{ t: walkEnd, pose: carry }, { t: 6.2, pose: sq }, { t: 6.6, pose: sq }, { t: 7.4, pose: stand }]); }
    p = clone(p);
    // мешок в мире
    const lifted = t > 1.4 && t < 6.6;
    const chestY = -sk.hipH + sk.sY * 0.35;
    let sackW;
    const sackLocal0 = toLocal(sack0[0], sack0[1], x0, fy, sc, 1);
    if (t <= 1.4) sackW = sack0;
    else if (t < walkStart) { const k = sm(1.4, 2.6, t); const loc = [sackLocal0[0] + (sk.sw * 0.55 - sackLocal0[0]) * k, sackLocal0[1] + (chestY + 70 - sackLocal0[1]) * k]; sackW = [x + loc[0] * sc, fy + loc[1] * sc]; }
    else if (t < 6.2) sackW = [x + sk.sw * 0.55 * sc, fy + (chestY + 70 + (t < walkEnd ? Math.sin(t * 10) * 3 : 0)) * sc];
    else { const k = sm(5.2, 6.2, t); const end = [x + 150 * sc, fy - 4]; const st = [x + sk.sw * 0.55 * sc, fy + (chestY + 70) * sc]; sackW = [st[0] + (end[0] - st[0]) * k, st[1] + (end[1] - st[1]) * k]; }
    const sl = toLocal(sackW[0], sackW[1], x, fy, sc, 1);
    const grabW = t < 1.4 ? sm(0.2, 1.0, t) : (t > 6.6 ? 1 - sm(6.6, 7.2, t) : 1);
    handTo(lk, p, 'near', [sl[0] + 34, sl[1] - 70], grabW, 'grip');
    handTo(lk, p, 'far', [sl[0] - 34, sl[1] - 78], grabW, 'grip');
    const strain = lifted;
    face(p, { blink: M.blink(t, 3), expr: t > 1.2 && t < 2.8 ? 'pain' : (strain ? 'determined' : 'happy'), sweat: strain && t > 3, vis: t > 6.9 && t < 7.6 ? (t < 7.2 ? 'U' : 'F') : 'rest' });
    const C = place(lk, p, x, fy, sc, 1);
    const sack = `<g transform="translate(${sackW[0]},${sackW[1]}) scale(${sc})">${PR.flourSack({ dust: t > 6.5 && t < 7.2 })}</g>`;
    return bg + C.back + C.body + sack + C.front + caption('Ауыр затты көтеру және тасу', 'Екі қолмен · тізе бүгіліп көтереді · дене артқа ауады · тер шығады', t, this.dur) + subtitle(t > 6.9 && t < 7.8 ? 'Тимур: — Уф!' : '');
  },
};

// ---------- G. ПРИВЕТСТВИЕ + РУКОПОЖАТИЕ ----------
SC.greet = {
  dur: 7.5, render(t) {
    const fy = 1010, sc = 1.0;
    const bg = LOC.bakeryShop();
    const A = L.igor, B = L.nikolai, ka = skeleton(A), kb = skeleton(B);
    const bx = 1300;
    const gap = (ka.armTot + kb.armTot) * 0.55 * sc + (ka.sw + kb.sw) * 0.28 * sc;
    const stopX = bx - gap;
    const T = 1.05, wEnd = 2.4;
    const wd = M.cycleDist(A) * (wEnd / T) * sc;
    let ax, pa;
    if (t < wEnd) { const w = walkPose(A, 0, t, T); ax = stopX - wd + w.dx * sc; pa = mix(w.pose, M.stand(A), ss(2.1, 2.4, t)); }
    else { ax = stopX; pa = M.idle(A, t, 2); }
    pa = clone(pa);
    let pb = clone(M.idle(B, t, 7));
    // Николай машет 0.6–2.0
    const wv = sm(0.5, 0.9, t) * (1 - sm(1.9, 2.3, t));
    if (wv > 0) { pb.hands.near = { rel: [kb.armTot * 0.25, -kb.armTot * 0.7 * wv + kb.armTot * 0.95 * (1 - wv)], shape: wv > 0.5 ? 'wave' : 'relaxed', wrist: Math.sin(t * 13) * 22 * wv }; }
    // Игорь машет в ответ, на ходу 1.2–2.0 (дальняя рука)
    const wa = sm(1.0, 1.3, t) * (1 - sm(1.8, 2.1, t));
    if (wa > 0) pa.hands.far = { rel: [ka.armTot * 0.25, -ka.armTot * 0.6 * wa + ka.armTot * 0.95 * (1 - wa)], shape: 'wave', wrist: Math.sin(t * 12) * 20 * wa };
    // рукопожатие 2.6–5.2
    const hy = fy + (-ka.hipH + ka.sY * 0.1) * sc;
    const mx = (ax + bx) / 2;
    const hs = sm(2.5, 3.0, t) * (1 - sm(5.0, 5.5, t));
    const pump = t > 3.0 && t < 4.8 ? Math.sin((t - 3.0) * 11) * 14 : 0;
    if (hs > 0) {
      handTo(A, pa, 'near', toLocal(mx - 6, hy + pump, ax, fy, sc, 1), hs, 'grip');
      handTo(B, pb, 'near', toLocal(mx + 6, hy + pump, bx, fy, sc, -1), hs, 'grip');
      pa.lean = 5 * hs; pb.lean = 5 * hs;
    }
    pa.head.nod = t > 3.2 && t < 4 ? Math.sin((t - 3.2) * 8) * 1.5 : 0;
    const lines = [[0.7, 1.6, 'Игорь!'], [3.2, 4.6, 'Спасибо вам. За сына.'], [4.8, 5.8, 'Это он сам.']];
    const tB = [...M.visemes(lines[0][2], 0.7, 1.6), ...M.visemes(lines[1][2], 3.2, 4.6)];
    const tA = M.visemes(lines[2][2], 4.8, 5.8);
    face(pa, { blink: M.blink(t, 1), vis: talk(tA, t), expr: t > 2.6 ? 'happy' : 'neutral' });
    face(pb, { blink: M.blink(t, 9), vis: talk(tB, t), expr: t > 3 ? 'happy' : 'joy', look: 0.4 });
    const CA = place(A, pa, ax, fy, sc, 1), CB = place(B, pb, bx, fy, sc, -1);
    const who = t < 1.7 ? 'Николай: ' : t < 4.7 ? 'Николай: ' : 'Игорь: ';
    return bg + CA.back + CB.back + CA.body + CB.body + CA.front + CB.front + caption('Амандасу және қол алысу', 'Қол бұлғау · бір-біріне жақындау · қол алысып сілку · бас изеу', t, this.dur) + subtitle(curLine(lines, t) ? '— ' + curLine(lines, t) : '');
  },
};

// ---------- H. ОБЪЯТИЕ ----------
SC.hug = {
  dur: 7, render(t) {
    const fy = 1000, sc = 1.12;
    const bg = LOC.yard();
    const A = L.den, B = L.babaValya, ka = skeleton(A), kb = skeleton(B);
    const bx = 1180;
    const touch = (ka.sw * 0.42 + kb.sw * 0.42) * sc;
    const stopX = bx - touch;
    const runEnd = 1.5, T = 0.72;
    const rd = M.cycleDist(A, { run: true }) * (runEnd / T) * sc * 0.85;
    let ax, pa;
    if (t < runEnd) { const w = walkPose(A, 0, t, T, { run: true }); ax = stopX - rd + w.dx * sc * 0.85; pa = mix(w.pose, M.stand(A), ss(1.2, 1.5, t)); }
    else { ax = stopX; pa = M.stand(A); }
    pa = clone(pa);
    let pb = clone(M.idle(B, t, 4));
    // руки распахиваются 1.0–1.6, объятие 1.6–5.4
    const open = sm(0.9, 1.4, t) * (1 - sm(1.4, 1.9, t));
    if (open > 0) { pb.hands.near = { rel: [kb.armTot * 0.6 * open, kb.armTot * (0.95 - 0.7 * open)], shape: 'open' }; pb.hands.far = { rel: [kb.armTot * 0.5 * open, kb.armTot * (0.95 - 0.6 * open)], shape: 'open' }; }
    const hug = sm(1.4, 1.9, t) * (1 - sm(5.2, 5.8, t));
    const sway = Math.sin((t - 1.9) * 2.2) * 3 * hug;
    if (hug > 0) {
      const backB = bx + kb.sw * 0.38 * sc, backA = ax - ka.sw * 0.38 * sc;
      const upB = fy + (-kb.hipH + kb.sY * 0.55) * sc, upA = fy + (-ka.hipH + ka.sY * 0.5) * sc;
      handTo(A, pa, 'near', toLocal(backB, upB + 10, ax, fy, sc, 1), hug, 'open');
      handTo(A, pa, 'far', toLocal(backB - 10, upB - 20, ax, fy, sc, 1), hug, 'open');
      const pat = t > 2.8 && t < 4.6 ? Math.abs(Math.sin((t - 2.8) * 8)) * -16 : 0;
      handTo(B, pb, 'near', toLocal(backA - 14, upA + 40 + pat, bx, fy, sc, -1), hug, 'open');
      handTo(B, pb, 'far', toLocal(backA - 4, upA + 10, bx, fy, sc, -1), hug, 'open');
      pa.lean = 8 * hug + sway; pb.lean = 10 * hug - sway; pa.head.tilt = 14 * hug; pb.head.tilt = 12 * hug;
    }
    const lines = [[2.4, 3.8, 'Внучок мой…'], [4.2, 5.0, 'Ба…']];
    const tB = M.visemes(lines[0][2], 2.4, 3.8), tA = M.visemes(lines[1][2], 4.2, 5.0);
    face(pa, { blink: M.blink(t, 3), vis: talk(tA, t), expr: hug > 0.6 ? 'love' : 'joy' });
    face(pb, { blink: M.blink(t, 8), vis: talk(tB, t), expr: hug > 0.6 ? 'love' : 'happy' });
    const CA = place(A, pa, ax, fy, sc, 1), CB = place(B, pb, bx, fy, sc, -1);
    return bg + CA.back + CB.back + CB.body + CB.front + CA.body + CA.front + caption('Құшақтасу', 'Қолдар арқаны орайды · басты иыққа қою · тербелу · арқасынан қағу', t, this.dur) + subtitle(curLine(lines, t) ? '— ' + curLine(lines, t) : '');
  },
};

// ---------- I. ДРАКА (понарошку) ----------
SC.fight = {
  dur: 8, render(t) {
    const fy = 1000, sc = 1.15;
    const bg = LOC.garages();
    const A = L.den, B = L.artyom, ka = skeleton(A), kb = skeleton(B);
    let ax = 720, bx = 1060;
    const guard = (lk, k) => { const s = skeleton(lk), p = M.stand(lk); p.feet.near[0] += 14; p.feet.far[0] -= 18; p.hip[1] += 8; p.lean = 6; p.hands.near = { rel: [s.armTot * 0.42, s.armTot * 0.05], shape: 'fist' }; p.hands.far = { rel: [s.armTot * 0.35, s.armTot * 0.15], shape: 'fist' }; return M.lerp(M.stand(lk), p, k); };
    let pa = clone(guard(A, sm(0, 0.5, t))), pb = clone(guard(B, sm(0, 0.5, t)));
    const headB = () => [bx - 40 * sc, fy + (-kb.hipH + kb.sY - kb.neck - kb.ry) * sc];
    // удар 1 (0.8–1.2) — блок
    const j1 = sm(0.7, 0.95, t) * (1 - sm(1.0, 1.3, t));
    if (j1 > 0) { handTo(A, pa, 'near', toLocal(headB()[0] - 30, headB()[1] + 20, ax, fy, sc, 1), j1, 'fist'); pa.lean = 6 + 10 * j1; }
    const blk = sm(0.6, 0.8, t) * (1 - sm(1.2, 1.4, t));
    if (blk > 0) { pb.hands.near = { rel: [kb.armTot * 0.4, -kb.armTot * 0.18 * blk + kb.armTot * 0.05], shape: 'fist' }; pb.hands.far = { rel: [kb.armTot * 0.48, -kb.armTot * 0.1 * blk + kb.armTot * 0.1], shape: 'fist' }; pb.lean = 6 - 6 * blk; }
    // удар 2 (1.6–1.95) — попадание
    const j2 = sm(1.55, 1.85, t) * (1 - sm(2.0, 2.5, t));
    if (j2 > 0) { pa.feet.near[0] += 30 * j2; handTo(A, pa, 'far', toLocal(headB()[0] - 10, headB()[1] + 5, ax, fy, sc, 1), j2, 'fist'); pa.lean = 6 + 16 * j2; }
    // реакция: отлёт, шаги назад, падение на пол (1.85–3.0)
    const fall = M.sit(B, 0); const fallS = shiftX(fall, -skeleton(B).thigh * 0.85);
    let fx = '';
    if (t > 1.85) {
      const k = sm(1.85, 2.6, t);
      bx += 140 * M.E.out(ss(1.85, 2.6, t));
      const hit = 1 - sm(1.9, 2.3, t);
      pb = clone(M.keys(t, [{ t: 1.85, pose: pb }, { t: 2.3, pose: (() => { const q = clone(M.stand(B)); q.lean = -18; q.feet.far[0] -= 30; return q; })() }, { t: 2.9, pose: fallS, e: 'in' }, { t: 4.0, pose: fallS }]));
      if (t < 2.3) { pb.head.tilt = -22 * (1 - hit * 0.2); pb.hands.near = { rel: [kb.armTot * 0.1, kb.armTot * 0.6], shape: 'open' }; pb.hands.far = { rel: [-kb.armTot * 0.2, kb.armTot * 0.7], shape: 'open' }; }
      if (t > 1.85 && t < 2.15) { const h = headB(); fx = `<g transform="translate(${h[0] - 10},${h[1]}) scale(${1 + ss(1.85, 2.15, t)})" opacity="${1 - ss(1.85, 2.15, t)}"><path d="M0,-40 L10,-12 L40,-14 L16,4 L28,34 L0,16 L-28,34 L-16,4 L-40,-14 L-10,-12 Z" fill="#ffe14d" stroke="#2b2320" stroke-width="3"/></g>`; }
    }
    // Дэн испуган, протягивает руку (3.4–4.2), тянет вверх (4.4–5.4)
    if (t > 2.6) { pa = clone(M.stand(A)); }
    const offer = sm(3.4, 4.0, t);
    let pull = sm(4.4, 5.4, t);
    if (t > 3.0 && t < 5.4) {
      // Дэн подходит ближе
      ax += 120 * sm(3.0, 3.6, t);
      const meet = [(ax + bx) / 2 - 10, fy - 110 * sc - 170 * pull * sc];
      pa.lean = 22 * offer * (1 - pull * 0.6);
      handTo(A, pa, 'near', toLocal(meet[0] - 6, meet[1], ax, fy, sc, 1), offer, 'grip');
      if (t > 4.0) handTo(B, pb, 'near', toLocal(meet[0] + 6, meet[1], bx, fy, sc, -1), sm(4.0, 4.4, t), 'grip');
    }
    if (t >= 4.4) { pb = clone(M.keys(t, [{ t: 4.4, pose: fallS }, { t: 5.0, pose: (() => { const q = shiftX(M.squat(B, 0.7), -30); return q; })() }, { t: 5.5, pose: M.stand(B), e: 'out' }])); bx -= 0; ax = 720 + 120; if (t < 5.5) { const meet = [(ax + bx) / 2 - 10, fy - 110 * sc - 170 * pull * sc]; handTo(B, pb, 'near', toLocal(meet[0] + 6, meet[1], bx, fy, sc, -1), 1, 'grip'); handTo(A, pa, 'near', toLocal(meet[0] - 6, meet[1], ax, fy, sc, 1), 1, 'grip'); pa.lean = 10 * (1 - pull); } }
    if (t >= 5.5) { ax = 840; pa = M.idle(A, t, 2); pb = M.idle(B, t, 5); }
    const lines = [[3.0, 4.2, 'Тём! Ты живой?!'], [5.7, 7.0, 'Нормально. Реакция — ноль.']];
    const tA = M.visemes(lines[0][2], 3.0, 4.2), tB = M.visemes(lines[1][2], 5.7, 7.0);
    face(pa, { blink: M.blink(t, 4), vis: talk(tA, t), expr: t < 1.9 ? 'determined' : t < 5.5 ? 'fear' : 'joy' });
    face(pb, { blink: M.blink(t, 6), vis: talk(tB, t), expr: t < 1.85 ? 'determined' : t < 3.2 ? 'pain' : t < 5.5 ? 'sad' : 'joy' });
    const CA = place(A, pa, ax, fy, sc, 1), CB = place(B, pb, bx, fy, sc, -1);
    return bg + CB.back + CA.back + CB.body + CA.body + CB.front + CA.front + fx + caption('Төбелес (ойын-шын)', 'Соққы · қорғану · соққы тию · құлау · қол беріп тұрғызу', t, this.dur) + subtitle(curLine(lines, t) ? '— ' + curLine(lines, t) : '');
  },
};

const ORDER = ['lips', 'hands', 'walk', 'sit', 'wallet', 'sack', 'greet', 'hug', 'fight'];

module.exports = { SC, ORDER };
if (require.main === module) (async () => {
  const scale = +(process.argv[2] || 0.6667);
  const only = process.argv[3];
  const outFile = path.join(__dirname, only ? `demo_${only}.mp4` : 'demo_rig.mp4');
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
  await page.setContent(`<body style="margin:0;background:#000"><svg id="s" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"></svg></body>`);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', `${FPS}`, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'veryfast', outFile]);
  ff.stderr.on('data', d => process.stderr.write(d));
  let n = 0;
  for (const id of ORDER) {
    if (only && only !== id) continue;
    const sc = SC[id];
    const frames = Math.round(sc.dur * FPS);
    for (let f = 0; f < frames; f++) {
      const t = f / FPS;
      let svg = sc.render(t);
      // мягкая склейка: затемнение 0.25 с на стыках
      const fade = Math.min(1, t / 0.25, (sc.dur - t) / 0.25);
      if (fade < 1) svg += `<rect width="${W}" height="${H}" fill="#000" opacity="${(1 - fade).toFixed(2)}"/>`;
      await page.evaluate(s => { document.getElementById('s').innerHTML = s; }, svg);
      const buf = await page.screenshot({ type: 'jpeg', quality: 88 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      n++;
    }
    process.stdout.write(`${id} `);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await b.close();
  console.log(`\n${n} frames → ${outFile}`);
})();
