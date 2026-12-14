// Движок серии: таймлайн по аудио реплик, липсинк по словам (Whisper), эмоции, камера, сплит-скрин, рендер.
const path = require('path');
const fs = require('fs');
const L = require('../../../rig/looks');
const LOC = require('../../../rig/locations');
const PR = require('../../../rig/props');
const { place, skeleton, shoulders, clamp } = require('../../../rig/puppet');
const M = require('../../../rig/motion');

const EP = path.join(__dirname, '..');
const LINES = JSON.parse(fs.readFileSync(path.join(EP, 'voice/lines.json')));
const LID = Object.fromEntries(LINES.map(o => [o.id, o]));
const META = JSON.parse(fs.readFileSync(path.join(EP, 'audio/lines_meta.json')));
const EMO = JSON.parse(fs.readFileSync(path.join(__dirname, 'emo.json')));
const FPS = 30, W = 1920, H = 1080;
const clone = o => JSON.parse(JSON.stringify(o));
const ss = (a, b, t) => clamp((t - a) / (b - a), 0, 1);
const sm = (a, b, t) => M.E.io(ss(a, b, t));

// ---------- персонажи ----------
// голос → look
const LOOK = { artyom: 'artyom', artyom_vo: null, den: 'den', igor: 'igor', natasha: 'natasha', sonya: 'sonya', valya: 'babaValya', nikolai: 'nikolai',
  katya: 'katya', timur: 'timur', abramova: 'abramova', semenov: 'semenov', vadik: 'vadik', liza: 'liza', boy: 'boy', narrator: null, operator: null };
// мальчишка из двора — из Дэна, другие цвета
if (!L.boy) {
  L.boy = { ...L.den, H: 420, top: '#3a9d5d', sleeve: '#3a9d5d', cuff: '#2f7d4a', hood: '#2f7d4a', pants: '#3a3f55', hairC: '#7a4a2a' };
}
const lookOf = id => L[LOOK[id] ?? id];

// ---------- эмоции → выражение лица ----------
const EXPR_RULES = [
  [/плач|рыда|слёз|слез|всхлип|срыва/, 'sad', { tears: true }],
  [/стыд|винова|с виной/, 'guilt'], [/боль|горьк|опустош|груст|разочар|дрожащ|сдерж/, 'sad'],
  [/страх|испуг|ужас|тревож|встревож|отчаян|умоляю|в отчаянии/, 'fear'],
  [/удивл|потрясён|ошеломл|не веря|растерян/, 'surprise'],
  [/зло|раздраж|возмущ|обиж|вызов|резко/, 'angry'],
  [/насмешл|ухмыл|нагло|хитр|иронич|свысока|небрежно|кокетл|озорно/, 'sly'],
  [/устал|без сил|скуча|лениво|равнодуш|глухо/, 'tired'],
  [/твёрдо|решит|строго|серьёзно|уверенно|упрям|по-деловому|напорист|убежда|горячо/, 'determined'],
  [/смея|смех|весело|радост|восторж|восхищ|счастлив|с улыбкой|улыбк|шутлив|добродуш|полушутя|юмор/, 'joy'],
  [/тепло|ласково|мягко|нежн|доверчив|по-дружески|с надеждой|искренне/, 'happy'],
];
function exprOf(text) {
  for (const [re, e, extra] of EXPR_RULES) if (re.test(text)) return { expr: e, ...(extra || {}) };
  return { expr: 'neutral' };
}

// ---------- таймлайн шота ----------
// seq: {say:'005'} | {em:'E03'} | {wait:s} | {sfx:'name', vol, dt} | {mark:'x'} | {music:'cue', vol, fade} ; опции: gap, par (одновременно с прошлой), lead
function lineKey(id) { const o = LID[id]; return `${o.id}_${o.key}`; }
function buildShot(sh) {
  let t = sh.lead ?? 0.35, last = 0; const say = [], sfx = [], marks = {}, music = [];
  for (const it of sh.seq || []) {
    if (it.wait !== undefined) { t += it.wait; continue; }
    if (it.mark) { marks[it.mark] = t; continue; }
    if (it.sfx) { sfx.push({ name: it.sfx, at: t + (it.dt ?? 0), vol: it.vol ?? 1 }); continue; }
    if (it.music !== undefined) { music.push({ cue: it.music, at: t + (it.dt ?? 0), vol: it.vol ?? 1, fade: it.fade ?? 1.5, stop: it.stop }); continue; }
    let key, who, emo, id;
    if (it.say) { id = it.say; key = lineKey(id); who = LID[id].key; emo = EMO.emo[id]; }
    else if (it.em) { id = it.em; const e = EMO.snd[id]; key = e.file; who = e.key; emo = e.emo; }
    const m = META[key]; if (!m) throw new Error('нет аудио ' + key);
    const st = it.par ? last : t + (it.dt ?? 0);
    say.push({ id, key, who: it.as ?? who, st, en: st + m.dur, dur: m.dur, emo, em: !!it.em, vol: it.vol ?? 1, mute: it.mute });
    last = st; t = Math.max(t, st + m.dur + (it.gap ?? 0.18));
    if (it.mark2) marks[it.mark2] = st;
  }
  sh._say = say; sh._sfx = sfx; sh._marks = marks; sh._music = music;
  sh.dur = sh.dur ?? (t + (sh.tail ?? 0.5));
  if (sh.minDur) sh.dur = Math.max(sh.dur, sh.minDur);
  return sh;
}

// ---------- липсинк ----------
const visCache = {};
function visTrack(key) {
  if (visCache[key]) return visCache[key];
  const m = META[key]; let tr = [];
  if (m.words?.length) for (const [a, b, w] of m.words) tr.push(...M.visemes(w, a, Math.max(a + 0.06, b - 0.02)));
  visCache[key] = tr; return tr;
}
function mouthAt(s, t) { // t — время внутри реплики
  const m = META[s.key]; const fi = Math.floor(t * 30); const db = m.env[fi] ?? -90;
  if (db < -44) return 'rest';
  if (s.em) return db > -26 ? 'A' : db > -34 ? 'O' : 'E';
  const v = M.visAt(visTrack(s.key), t);
  if (!v || v === 'rest') return db > -30 ? 'E' : 'rest';
  return v;
}
const envAt = (s, t) => { const m = META[s.key]; return m.env[Math.floor(t * 30)] ?? -90; };

// ---------- позы ----------
function basePose(lk, c, t, seed) {
  let p;
  switch (c.pose) {
    case 'sit': p = M.idle(lk, t, seed, M.sit(lk, c.seat ?? 120)); break;
    case 'squat': p = M.squat(lk, c.depth ?? 0.6); break;
    default: p = M.idle(lk, t, seed);
  }
  if (c.turn !== undefined) p.turn = c.turn;
  return p;
}
function gesture(lk, p, amt, t, seed) { // жест говорящего ближней рукой
  if (amt <= 0.01 || p.hands.near?.p || p.hands.near?.lock) return p;
  const sk = skeleton(lk), A = sk.armTot;
  const g = [A * (0.38 + 0.08 * Math.sin(t * 3.1 + seed)), A * (0.32 - 0.1 * Math.sin(t * 4.3 + seed * 2))];
  const cur = p.hands.near?.rel ?? M.hangRel(lk, 'near');
  p.hands.near = { rel: [cur[0] + (g[0] - cur[0]) * amt, cur[1] + (g[1] - cur[1]) * amt], shape: amt > 0.5 ? 'open' : 'relaxed', palm: 1 };
  return p;
}
function handTo(lk, pose, side, pt, w, shape) {
  const sh = shoulders(lk, pose)[side];
  const cur = pose.hands[side]?.p ?? (pose.hands[side]?.rel ? [sh[0] + pose.hands[side].rel[0], sh[1] + pose.hands[side].rel[1]] : [sh[0], sh[1] + skeleton(lk).armTot]);
  pose.hands[side] = { ...(pose.hands[side] || {}), p: [cur[0] + (pt[0] - cur[0]) * w, cur[1] + (pt[1] - cur[1]) * w], rel: undefined, lock: true };
  if (shape && w > 0.5) pose.hands[side].shape = shape;
  return pose;
}
const toLocal = (wx, wy, c) => [(wx - c.x) / c.sc * c.f, (wy - c.y) / c.sc];
function walkAt(lk, c, t, t0, t1, x0, x1, o = {}) { // ходьба по прямой x0→x1 за [t0,t1]
  if (t <= t0) { c.x = x0; return null; }
  if (t >= t1) { c.x = x1; return null; }
  const cd = M.cycleDist(lk, o) * c.sc; const dist = Math.abs(x1 - x0); const cycles = Math.max(1, Math.round(dist / cd));
  const u = (t - t0) / (t1 - t0); c.x = x0 + (x1 - x0) * u; c.f = x1 > x0 ? 1 : -1;
  return M.gait(lk, u * cycles, o).pose;
}

// ---------- кадр сцены ----------
const gradeDefs = `<defs><filter id="desat1" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.78"/></filter><filter id="desat2" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.55"/></filter><filter id="desat3" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.35"/></filter><filter id="blurBg"><feGaussianBlur stdDeviation="2.2"/></filter></defs>`;
const bgCache = {};
function bgOf(loc, o) { const k = loc + JSON.stringify(o || {}); return bgCache[k] ??= LOC[loc](o || {}); }
function camRaw(sh, t) {
  const c = typeof sh.cam === 'function' ? sh.cam(t, sh) : sh.cam;
  if (!c) return [960, 540, 1];
  if (Array.isArray(c)) return c;
  const u = M.E.io(ss(c.t0 ?? 0, c.t1 ?? sh.dur, t));
  return c.from.map((v, i) => v + (c.to[i] - v) * u);
}
// камера никогда не показывает край декорации (чёрные поля)
function camT(sh, t) {
  let [cx, cy, z] = camRaw(sh, t); if (sh.camFree) return [cx, cy, z];
  z = Math.max(1, z); const hw = 960 / z, hh = 540 / z;
  return [clamp(cx, hw, 1920 - hw), clamp(cy, hh, 1080 - hh), z];
}
function renderScene(sh, t, F) {
  // F — общий контекст шота (говорящие, метки)
  const S = { t, sh, cast: {}, poses: {}, props: [], over: '', under: '', fx: '' };
  for (const [id, c0] of Object.entries(sh.cast || {}).filter(([, v]) => v)) {
    const c = { ...c0, f: c0.f ?? 1, sc: c0.sc ?? 1 }; S.cast[id] = c;
    const lk = lookOf(id); const seed = id.length * 3 + (c0.seed ?? 0);
    c.tt = (sh.freezeAt !== undefined && t >= sh.freezeAt && t < (sh.freezeEnd ?? 1e9) && !c0.live) ? sh.freezeAt : t;
    S.poses[id] = basePose(lk, c, c.tt, seed);
  }
  // кто говорит
  const speaking = {};
  for (const s of F.say) if (t >= s.st && t <= s.en && S.cast[s.who] && !s.mute) speaking[s.who] = s;
  // пользовательские действия
  if (sh.act) sh.act(t, S, F);
  const layers = (typeof sh.layers === 'function' ? sh.layers(t, S) : sh.layers) || [];
  const items = Object.keys(S.cast).filter(id => !S.cast[id].hidden).map(id => ({ id, z: S.cast[id].z ?? S.cast[id].y })).concat(layers.map(l => ({ layer: l, z: l.z })));
  items.sort((a, b) => a.z - b.z);
  let out = '';
  const placed = {};
  for (const itm of items) {
    if (itm.layer) { out += itm.layer.svg; continue; }
    const id = itm.id;
    const c = S.cast[id], lk = lookOf(id), p = S.poses[id];
    const seed = id.length * 3 + (c.seed ?? 0);
    const sp = speaking[id];
    // эмоция: говорящий — по реплике; иначе — по последней своей реплике (затухает) или заданная
    let fe = { expr: c.expr ?? 'neutral' };
    let lastS = null; for (const s of F.say) if (s.who === id && s.st <= t) lastS = s;
    if (lastS && t - lastS.en < (c.hold ?? 1.2)) fe = exprOf(lastS.emo);
    if (c.exprLock) fe = { expr: c.exprLock };
    if (c.tears) fe.tears = true;
    p.face = { ...(p.face || {}), ...fe, blink: c.eyesClosed ? true : M.blink(c.tt, seed), vis: c.vis ?? (sp ? mouthAt(sp, t - sp.st) : (p.face?.vis ?? 'rest')) };
    if (c.faceX) Object.assign(p.face, c.faceX);
    if (c.look !== undefined) p.face.look = c.look;
    if (c.lookY !== undefined) p.face.lookY = c.lookY;
    if (sp && !sp.em && c.gest !== false && !c.walking && c.tt === t) {
      const k = ss(sp.st, sp.st + 0.4, t) * (1 - ss(sp.en - 0.3, sp.en + 0.1, t));
      gesture(lk, p, k * (c.gestAmt ?? 0.8), t, seed);
      p.head.nod = (p.head.nod ?? 0) + Math.sin(t * 7) * 0.6 * clamp((envAt(sp, t - sp.st) + 45) / 20, 0, 1);
    }
    const C = place(lk, p, c.x, c.y, c.sc, c.f);
    placed[id] = C;
    const rotT = c.rot ? ` transform="rotate(${c.rot} ${c.rx ?? c.x} ${c.ry ?? c.y})"` : '';
    out += `<g${rotT} ${c.opacity !== undefined ? `opacity="${c.opacity}"` : ''}>${C.back}${C.body}`;
    for (const pr of S.props.filter(q => q.who === id && !q.front)) out += propAt(C, pr);
    out += C.front;
    for (const pr of S.props.filter(q => q.who === id && q.front !== false)) out += propAt(C, pr);
    out += '</g>';
  }
  for (const pr of S.props.filter(q => !q.who)) out += `<g transform="translate(${pr.x},${pr.y}) rotate(${pr.rot ?? 0}) scale(${pr.sc ?? 1})">${pr.svg}</g>`;
  const bg = sh.loc ? bgOf(sh.loc, sh.locOpt) : (sh.bg ?? '');
  let world = (typeof sh.bgSvg === 'function' ? sh.bgSvg(t, S) : '') + bg + S.under + out + S.fx;
  const [cx, cy, z] = camT(sh, t);
  let svg = `<g transform="translate(${(960 - cx * z).toFixed(1)},${(540 - cy * z).toFixed(1)}) scale(${z.toFixed(4)})">${world}</g>`;
  if (sh.grade === 'r1') svg = `<g filter="url(#desat${sh.fade ?? 1})">${svg}</g>` + LOC.grade.r1;
  else if (sh.grade === 'r2') svg += LOC.grade.r2;
  else if (sh.grade === 'night') svg += `<rect width="${W}" height="${H}" fill="#0a1030" opacity="0.35"/>`;
  svg += S.over;
  return svg;
}
function propAt(C, pr) {
  const h = C.hand(pr.side ?? 'near');
  const ang = (pr.follow === false ? 0 : h.ang ?? 0) + (pr.rot ?? 0);
  return `<g transform="translate(${(h.p[0] + (pr.dx ?? 0)).toFixed(1)},${(h.p[1] + (pr.dy ?? 0)).toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${pr.sc ?? 1})">${pr.svg}</g>`;
}

// ---------- экранные элементы ----------
const FONT = `font-family="Nunito,Arial" font-weight="900"`;
function titleCard(main, sub, t, t0, t1, o = {}) {
  const a = ss(t0, t0 + 0.6, t) * (1 - ss(t1 - 0.6, t1, t)); if (a <= 0) return '';
  const y = o.y ?? 520;
  return `<g opacity="${a.toFixed(2)}"><text x="960" y="${y}" text-anchor="middle" ${FONT} font-size="${o.size ?? 92}" fill="#fff8ea" stroke="#1a1410" stroke-width="10" paint-order="stroke" letter-spacing="3">${main}</text>
  ${sub ? `<text x="960" y="${y + 80}" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="${o.subSize ?? 46}" fill="#ffd27a" stroke="#1a1410" stroke-width="6" paint-order="stroke">${sub}</text>` : ''}</g>`;
}
function label(text, x, y, color, t, t0, t1 = 1e9, size = 54) {
  const a = ss(t0, t0 + 0.5, t) * (1 - ss(t1 - 0.4, t1, t)); if (a <= 0) return '';
  return `<g opacity="${a.toFixed(2)}"><text x="${x}" y="${y}" text-anchor="middle" ${FONT} font-size="${size}" fill="${color}" stroke="#0c0a14" stroke-width="9" paint-order="stroke" letter-spacing="6">${text}</text></g>`;
}
// трещина-«развилка» вертикальная по x
function crackLine(x, t, grow = 1, glow = 1) {
  const r = M.E.out(clamp(grow, 0, 1)); const y0 = H - H * r;
  let d = `M${x},${H}`; const segs = 18;
  for (let i = 1; i <= segs; i++) { const yy = H - (H * i / segs); if (yy < y0) break; d += ` L${x + Math.sin(i * 2.3) * 14 + Math.sin(i * 7.1) * 6},${yy}`; }
  return `<path d="${d}" stroke="#ffe9b0" stroke-width="${10 + 6 * glow}" fill="none" opacity="${0.35 * glow}" style="filter:blur(6px)"/><path d="${d}" stroke="#fffaf0" stroke-width="4" fill="none" stroke-linejoin="round"/>`;
}
// сплит: две сцены, граница x (может анимироваться)
function split(L_, R_, t, F, bx, o = {}) {
  let s = '';
  if (bx > 2) s += `<clipPath id="cl${o.id ?? ''}"><rect x="0" y="0" width="${bx}" height="${H}"/></clipPath><g clip-path="url(#cl${o.id ?? ''})">${renderScene(L_, t, F)}</g>`;
  if (bx < W - 2) s += `<clipPath id="cr${o.id ?? ''}"><rect x="${bx}" y="0" width="${W - bx}" height="${H}"/></clipPath><g clip-path="url(#cr${o.id ?? ''})">${renderScene(R_, t, F)}</g>`;
  if (bx > 2 && bx < W - 2) s += crackLine(bx, t, o.grow ?? 1, o.glow ?? 1);
  return s;
}
function vignette(k = 0.5) { return `<defs><radialGradient id="vg"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${k}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vg)"/>`; }

module.exports = { L, LOC, PR, M, LID, META, EMO, FPS, W, H, clone, ss, sm, buildShot, renderScene, place, skeleton, shoulders, clamp, handTo, toLocal, walkAt, lookOf,
  titleCard, label, crackLine, split, vignette, gradeDefs, exprOf, mouthAt };
