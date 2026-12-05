import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useMouth} from '../lib/ctx';
// «ЕГЕР?» арнасының кейіпкерлері: үлкен бас (бойдың ~1/3), қарапайым дене —
// бірақ бет-әлпет (қабақ, қас, мұрын, ерін, әжім) және қол (5 саусақ, буын, тырнақ) шынайы адамдікіндей.
// Координаттар: аяқ (0,0), бой 1000 бірлік; <Toon s={0.5}/> → 500 px.

export type Hair = 'short' | 'messy' | 'bun' | 'pony' | 'long' | 'bald' | 'scarf' | 'side';
export type Expr = 'neutral' | 'happy' | 'shock' | 'sad' | 'worried' | 'angry' | 'suspicious' | 'cry';
export type Gesture = 'relaxed' | 'open' | 'point' | 'fist' | 'thumbsUp' | 'count3' | 'hold' | 'wave';
export type Look = {
  sex: 'm' | 'f'; skin: string; hair: Hair; hairC: string; old?: boolean; build?: number; belly?: number; tall?: number;
  top: string; top2?: string; topKind: 'tee' | 'hoodie' | 'jacket' | 'blouse' | 'shirt' | 'blazer' | 'dress';
  bottom: string; bottomKind: 'jeans' | 'trousers' | 'skirt' | 'dressLong'; shoes: string;
  glasses?: boolean; stubble?: boolean; mustache?: boolean; vest?: string; apron?: string; badge?: boolean; earrings?: boolean; scarfC?: string; curl?: string; print?: string; check?: boolean;
};
// lt/rt — сан бұрышы (0 = төмен, + = экранда оңға), lk/rk — тізе бүгілуі; sit — отырған (сан алдыға қарай қысқарады); bob — дененің тербелісі (px)
export type Pose = {la?: number; le?: number; ra?: number; re?: number; lg?: Gesture; rg?: Gesture; tilt?: number; lt?: number; lk?: number; rt?: number; rk?: number; sit?: boolean; bob?: number; lItem?: 'phone' | 'book' | 'cup' | 'notebook'; rItem?: 'phone' | 'book' | 'cup' | 'notebook'};

// ---------- түс ----------
const hx = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const mix = (a: string, b: string, k: number) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const INK = '#1B1D29';
const ln = (c: string) => mix(c, INK, 0.62);
const dk = (c: string, k = 0.2) => mix(c, INK, k);
const lt = (c: string, k = 0.2) => mix(c, '#FFFFFF', k);
const SW = 5; // контур (бірлікпен)
const HS = 1.8; // қолдың контуры

// ---------- геометрия ----------
type P2 = [number, number];
export const smooth = (p: P2[], closed = true) => {
  const n = p.length; const g = (i: number) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return closed ? d + 'Z' : d;
};
const R = (d: number) => (d * Math.PI) / 180;
const along = (a: P2, ang: number, L: number): P2 => [a[0] + Math.sin(R(ang)) * L, a[1] + Math.cos(R(ang)) * L];
// сегмент: басы a, бұрышы ang (0 = төмен), ұзындығы L, ені w1→w2
const segPath = (a: P2, ang: number, L: number, w1: number, w2: number, bulge = 0) => {
  const b = along(a, ang, L); const nx = Math.cos(R(ang)), ny = -Math.sin(R(ang));
  const m = along(a, ang, L * 0.45); const wm = (w1 + w2) / 2 + bulge;
  const pts: P2[] = [
    [a[0] - nx * w1 / 2 - Math.sin(R(ang)) * w1 * 0.35, a[1] - ny * w1 / 2 - Math.cos(R(ang)) * w1 * 0.35],
    along(a, ang + 180, w1 * 0.5),
    [a[0] + nx * w1 / 2 - Math.sin(R(ang)) * w1 * 0.35, a[1] + ny * w1 / 2 - Math.cos(R(ang)) * w1 * 0.35],
    [m[0] + nx * wm / 2, m[1] + ny * wm / 2],
    [b[0] + nx * w2 / 2, b[1] + ny * w2 / 2],
    along(b, ang, w2 * 0.45),
    [b[0] - nx * w2 / 2, b[1] - ny * w2 / 2],
    [m[0] - nx * wm / 2, m[1] - ny * wm / 2],
  ];
  return {d: smooth(pts), b};
};
// контур + бояу (2 өту — буындарда тігіс көрінбейді)
const Shape2: React.FC<{ds: string[]; c: string; shade?: boolean; sw?: number}> = ({ds, c, shade = true, sw = SW}) => <g>
  {ds.map((d, i) => <path key={'o' + i} d={d} fill={ln(c)} stroke={ln(c)} strokeWidth={sw * 2} strokeLinejoin="round" />)}
  {ds.map((d, i) => <path key={'f' + i} d={d} fill={c} />)}
  {shade && ds.map((d, i) => <path key={'s' + i} d={d} fill="url(#kzShade)" />)}
</g>;

export const Defs: React.FC = () => <defs>
  <linearGradient id="kzShade" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.16} /><stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0} />
    <stop offset="0.7" stopColor="#0A0C18" stopOpacity={0.04} /><stop offset="1" stopColor="#0A0C18" stopOpacity={0.26} />
  </linearGradient>
  <radialGradient id="kzHead" cx="0.4" cy="0.35" r="0.75">
    <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} /><stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
    <stop offset="1" stopColor="#3A1E12" stopOpacity={0.28} />
  </radialGradient>
  <radialGradient id="kzIris" cx="0.5" cy="0.6" r="0.6">
    <stop offset="0" stopColor="#8A5A2B" /><stop offset="0.7" stopColor="#4A2C14" /><stop offset="1" stopColor="#24160A" />
  </radialGradient>
</defs>;

// ================= ҚОЛ =================
// білек (0,0), саусақтар +y бағытында. curl 0 — түзу, 1 — жұдырық. back = қолдың сырты (тырнақтар көрінеді).
type FingerSet = {c: number[]; spread: number; thumbAng: number; thumbC: number; back: boolean};
const GEST: Record<Gesture, FingerSet> = {
  relaxed: {c: [0.25, 0.3, 0.35, 0.4], spread: 0.3, thumbAng: 25, thumbC: 0.2, back: true},
  open: {c: [0, 0, 0, 0], spread: 1, thumbAng: 55, thumbC: 0, back: false},
  wave: {c: [0, 0, 0, 0], spread: 0.8, thumbAng: 50, thumbC: 0, back: false},
  point: {c: [0, 1, 1, 1], spread: 0.2, thumbAng: 15, thumbC: 0.7, back: true},
  fist: {c: [1, 1, 1, 1], spread: 0, thumbAng: 10, thumbC: 0.9, back: true},
  thumbsUp: {c: [1, 1, 1, 1], spread: 0, thumbAng: 175, thumbC: 0, back: true},
  count3: {c: [0, 0, 0, 1], spread: 0.7, thumbAng: 15, thumbC: 0.9, back: false},
  hold: {c: [0.55, 0.6, 0.6, 0.65], spread: 0.1, thumbAng: 35, thumbC: 0.3, back: true},
};
export const Hand: React.FC<{g: Gesture; skin: string; mirror?: boolean; item?: Pose['lItem']}> = ({g, skin, mirror, item}) => {
  const G = GEST[g]; const fingers: string[][] = []; const nails: React.ReactNode[] = []; const creases: React.ReactNode[] = [];
  // алақан
  const palm = smooth([[-23, -4], [-30, 22], [-31, 50], [-26, 66], [0, 70], [26, 66], [31, 48], [29, 20], [23, -4], [0, -8]]);
  const bases: [number, number, number, number][] = [[-20, 60, 58, 14], [-6.5, 64, 64, 14.5], [7, 63, 60, 13.5], [19.5, 58, 46, 12]]; // x,y,ұзындық,ені
  bases.forEach(([x, y, L, w], i) => {
    const out: string[] = []; fingers.push(out); const c = G.c[i]; const ang = (i - 1.5) * -7 * G.spread; // желпуіш
    const lens = [L * 0.46, L * 0.3, L * 0.24]; let p: P2 = [x, y - 4]; let a = ang;
    lens.forEach((l, k) => {
      const fl = l * (1 - c * (k === 0 ? 0.6 : 0.92)); // бүгілгенде қысқарады (перспектива)
      const s = segPath(p, a, Math.max(2, fl), w - k * 1.1 + (c > 0.7 && k === 0 ? 3 : 0), w - (k + 1) * 1.1 + (c > 0.7 && k === 0 ? 3 : 0)); out.push(s.d);
      if (k < 2 && c < 0.7) creases.push(<path key={`cr${i}${k}`} d={`M${s.b[0] - w * 0.28},${s.b[1]} q${w * 0.28},${G.back ? -3 : 3} ${w * 0.56},0`} stroke={ln(skin)} strokeWidth={2} fill="none" opacity={0.55} />);
      if (k === 2 && G.back && c < 0.6) nails.push(<ellipse key={'n' + i} cx={s.b[0]} cy={s.b[1] - fl * 0.25} rx={w * 0.3} ry={Math.max(2, fl * 0.32)} fill={lt(skin, 0.35)} stroke={ln(skin)} strokeWidth={1.5} />);
      if (k === 0 && c > 0.6) creases.push(<ellipse key={'kn' + i} cx={s.b[0]} cy={s.b[1] - 2} rx={w * 0.32} ry={3} fill={dk(skin, 0.12)} opacity={0.6} />);
      p = s.b; a = a + c * 10;
    });
  });
  // бас бармақ
  const tb: P2 = [-24, 16]; const tA = G.thumbAng + G.thumbC * -30; const t1 = segPath(tb, tA, 34 * (1 - G.thumbC * 0.35), 18, 15.5);
  const t2 = segPath(t1.b, tA - 12 - G.thumbC * 40, 28 * (1 - G.thumbC * 0.3), 15.5, 13.5);
  const thumbNail = G.back && G.thumbC < 0.6 ? <ellipse cx={t2.b[0]} cy={t2.b[1]} rx={4.5} ry={6} transform={`rotate(${-tA} ${t2.b[0]} ${t2.b[1]})`} fill={lt(skin, 0.35)} stroke={ln(skin)} strokeWidth={1.5} /> : null;
  const thumbFront = G.thumbC > 0.5 || g === 'thumbsUp';
  const ItemEl = item ? <HandItem kind={item} /> : null;
  return <g transform={mirror ? 'scale(-1,1)' : undefined}>
    {item === 'phone' && <g transform="translate(0,20)">{ItemEl}</g>}
    {!thumbFront && <Shape2 ds={[t1.d, t2.d]} c={skin} shade={false} sw={HS} />}
    <Shape2 ds={[palm]} c={skin} sw={HS} />
    {[3, 2, 1, 0].map((i) => <Shape2 key={i} ds={fingers[i]} c={skin} sw={HS} shade={false} />)}
    {!G.back && <path d="M-20,30 q18,10 40,-4 M-14,48 q14,-6 30,2" stroke={ln(skin)} strokeWidth={2} fill="none" opacity={0.5} />}
    {G.back && <path d="M-12,20 l-6,38 M0,18 l0,42 M12,20 l6,36" stroke={lt(skin, 0.25)} strokeWidth={2.5} fill="none" opacity={0.5} />}
    {creases}{nails}
    {thumbFront && <Shape2 ds={[t1.d, t2.d]} c={skin} shade={false} sw={HS} />}
    {thumbNail}
    {item && item !== 'phone' && <g transform="translate(0,55)">{ItemEl}</g>}
  </g>;
};
const HandItem: React.FC<{kind: NonNullable<Pose['lItem']>}> = ({kind}) => {
  if (kind === 'phone') return <g><rect x={-34} y={-30} width={68} height={130} rx={12} fill="#1E2230" stroke={INK} strokeWidth={4} />
    <rect x={-28} y={-22} width={56} height={112} rx={7} fill="#2BB673" /><rect x={-22} y={0} width={44} height={22} rx={4} fill="#FFFFFF" opacity={0.9} /><text x={0} y={16} fontSize={14} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fill="#14532D">0 ₸</text></g>;
  if (kind === 'cup') return <g><path d="M-30,-10 L30,-10 L24,40 Q0,50 -24,40Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} /><path d="M-26,0 L26,0" stroke="#2F6FD1" strokeWidth={6} /></g>;
  if (kind === 'notebook') return <g><rect x={-45} y={-10} width={90} height={110} rx={5} fill="#2F5DA8" stroke={INK} strokeWidth={4} /><rect x={-38} y={-4} width={5} height={98} fill="#1E3D73" /></g>;
  return <rect x={-40} y={-10} width={80} height={100} rx={6} fill="#C24A3A" stroke={INK} strokeWidth={4} />;
};

// ================= БАС =================
type EX = {brow: number; inner: number; lid: number; smile: number; open: number; teeth: boolean; asym?: number; tear?: boolean};
const EXP: Record<Expr, EX> = {
  neutral: {brow: 0, inner: 0, lid: 1, smile: 0.12, open: 0, teeth: false},
  happy: {brow: 0.35, inner: 0, lid: 0.62, smile: 1, open: 0.45, teeth: true},
  shock: {brow: 1, inner: 0.2, lid: 1.3, smile: -0.1, open: 1, teeth: false},
  sad: {brow: 0.1, inner: 0.9, lid: 0.72, smile: -0.8, open: 0, teeth: false},
  worried: {brow: 0.35, inner: 0.7, lid: 1.05, smile: -0.35, open: 0.18, teeth: true},
  angry: {brow: -0.3, inner: -0.9, lid: 0.78, smile: -0.4, open: 0.3, teeth: true},
  suspicious: {brow: 0, inner: -0.3, lid: 0.55, smile: 0.15, open: 0, teeth: false, asym: 1},
  cry: {brow: 0.2, inner: 1, lid: 0.45, smile: -1, open: 0.55, teeth: false, tear: true},
};
export const Head: React.FC<{L: Look; expr?: Expr; gaze?: number; blink?: number; talk?: number}> = ({L, expr = 'neutral', gaze = 0, blink = 1, talk = 0}) => {
  const E0 = EXP[expr]; const E = talk > 0 ? {...E0, open: Math.max(E0.open, talk * 0.55)} : E0; const f = L.sex === 'f'; const sk = L.skin; const old = !!L.old;
  const jaw = f ? 86 : 98; const wide = L.belly ? 1.04 : 1;
  const head = smooth([[0, -168], [96 * wide, -150], [146 * wide, -88], [154 * wide, -5], [144 * wide, 66], [jaw * wide, 132], [44, 160], [0, 166], [-44, 160], [-jaw * wide, 132], [-144 * wide, 66], [-154 * wide, -5], [-146 * wide, -88], [-96 * wide, -150]]);
  const eye = (s: 1 | -1) => {
    const cx = s * 62, cy = -8; const lid = Math.max(0.05, E.lid * blink * (E.asym && s === 1 ? 1.35 : 1));
    const inX = cx - s * 34, outX = cx + s * 36; const up = 27 * Math.min(lid, 1.35), lo = 15 * Math.min(1.1, 0.6 + lid * 0.4);
    const top = `M${inX},${cy + 4} C${cx - s * 18},${cy - up - 2} ${cx + s * 16},${cy - up} ${outX},${cy - 8}`;
    const shape = `${top} C${cx + s * 18},${cy + lo + 2} ${cx - s * 14},${cy + lo + 4} ${inX},${cy + 4}Z`;
    const id = `eye${s}${L.hair}${expr}${Math.round(gaze * 10)}`;
    const ix = cx + gaze * 14, iy = cy + 1;
    return <g key={s}>
      <path d={shape} fill="#FBF7F2" />
      <clipPath id={id}><path d={shape} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <circle cx={ix} cy={iy} r={17.5} fill="url(#kzIris)" /><circle cx={ix} cy={iy} r={8} fill="#0E0906" />
        <circle cx={ix + 6} cy={iy - 7} r={4.5} fill="#FFFFFF" /><circle cx={ix - 6} cy={iy + 6} r={2} fill="#FFFFFF" opacity={0.7} />
        <path d={top} stroke={dk(sk, 0.35)} strokeWidth={14} fill="none" opacity={0.28} />
      </g>
      <path d={top} stroke="#22140C" strokeWidth={6.5} fill="none" strokeLinecap="round" />
      <path d={`M${outX},${cy - 8} l${s * 9},-5`} stroke="#22140C" strokeWidth={4} strokeLinecap="round" />
      {/* қабақ қатпары: сыртқы жартысында (қазақ көзі) */}
      {lid > 0.3 && <path d={`M${cx - s * 6},${cy - up - 9} Q${cx + s * 18},${cy - up - 12} ${outX + s * 2},${cy - 16}`} stroke={ln(sk)} strokeWidth={2.6} fill="none" opacity={0.7} />}
      <path d={`M${inX + s * 6},${cy + lo + 2} Q${cx},${cy + lo + 7} ${outX - s * 4},${cy + 2}`} stroke={ln(sk)} strokeWidth={2} fill="none" opacity={0.45} />
      {(old || E.lid < 0.7) && <path d={`M${outX + s * 4},${cy - 2} l${s * 14},-6 M${outX + s * 4},${cy + 4} l${s * 14},4`} stroke={ln(sk)} strokeWidth={2} opacity={0.5} />}
      {old && <path d={`M${inX + s * 8},${cy + lo + 12} Q${cx},${cy + lo + 20} ${outX - s * 6},${cy + lo + 6}`} stroke={ln(sk)} strokeWidth={2} fill="none" opacity={0.45} />}
      {E.tear && <path d={`M${cx - s * 4},${cy + 16} q-6,22 0,34 q8,-6 0,-34`} fill="#9ED8FF" stroke="#4A9BD6" strokeWidth={2} />}
    </g>;
  };
  const brow = (s: 1 | -1) => {
    const raise = E.brow * 18 + (E.asym && s === 1 ? 14 : 0), inn = E.inner * 14; const y0 = -56;
    const pts: P2[] = [[s * 24, y0 - raise - inn + 3], [s * 58, y0 - raise - 9 - inn * 0.3], [s * 100, y0 - raise + 2]];
    const th = f ? 8 : 12;
    const top = pts.map(([x, y], i) => [x, y - (i === 0 ? th : i === 1 ? th * 0.75 : th * 0.3)] as P2);
    return <path key={'b' + s} d={smooth([...pts, ...top.reverse()])} fill={L.hair === 'bald' || L.old ? mix(L.hairC, '#5A5A5A', 0.3) : dk(L.hairC, 0.1)} />;
  };
  // ауыз
  const W = 36 + E.smile * 8, my = 96, cy = my - E.smile * 13, op = E.open * 46;
  const upY = my - 3 - E.smile * 3 - op * 0.15, loY = my + op + Math.max(0, E.smile) * 12 + (op < 2 ? 0 : 4);
  const lip = mix(sk, '#B04A55', f ? 0.55 : 0.2);
  const mouthIn = `M${-W},${cy} Q0,${upY - 6} ${W},${cy} Q0,${loY + 6} ${-W},${cy}Z`;
  const mid = 'mo' + L.hair + expr;
  const mouth = op < 2 ? <g>
    <path d={`M${-W},${cy} Q${-14},${my - 10 - E.smile * 4} 0,${my - 6 - E.smile * 4} Q${14},${my - 10 - E.smile * 4} ${W},${cy} Q0,${my + 1 - E.smile * 2} ${-W},${cy}Z`} fill={lip} />
    <path d={`M${-W + 4},${cy + 1} Q0,${my + 20 + Math.max(0, E.smile) * 6} ${W - 4},${cy + 1} Q0,${my + 2} ${-W + 4},${cy + 1}Z`} fill={lt(lip, 0.08)} />
    <path d={`M${-W},${cy} Q0,${my + 3 - E.smile * 6} ${W},${cy}`} stroke={dk(lip, 0.5)} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={my + 10} rx={10} ry={3} fill="#FFFFFF" opacity={0.25} />
  </g> : <g>
    <path d={mouthIn} fill="#4A1518" />
    <clipPath id={mid}><path d={mouthIn} /></clipPath>
    <g clipPath={`url(#${mid})`}>
      {E.teeth && <rect x={-W} y={upY - 12} width={W * 2} height={17 + 3} fill="#F7F3EA" />}
      {E.teeth && <path d={`M-12,${upY - 10} v18 M12,${upY - 10} v18 M-30,${upY - 6} v12 M30,${upY - 6} v12`} stroke="#D9D0C0" strokeWidth={1.5} />}
      <ellipse cx={0} cy={loY + 4} rx={W * 0.6} ry={op * 0.35 + 4} fill="#C2525C" />
    </g>
    <path d={`M${-W},${cy} Q${-14},${upY - 18} 0,${upY - 12} Q14,${upY - 18} ${W},${cy} Q0,${upY - 4} ${-W},${cy}Z`} fill={lip} />
    <path d={`M${-W},${cy} Q0,${loY + 22} ${W},${cy} Q0,${loY + 6} ${-W},${cy}Z`} fill={lip} />
  </g>;
  return <g>
    {/* артқы шаш */}
    {L.hair === 'long' && <path d={smooth([[-150, -60], [-170, 60], [-178, 220], [-120, 250], [0, 230], [120, 250], [178, 220], [170, 60], [150, -60], [0, -180]])} fill={L.hairC} stroke={ln(L.hairC)} strokeWidth={SW} />}
    {L.hair === 'pony' && <path d={smooth([[100, -120], [190, -90], [215, 20], [200, 160], [170, 200], [176, 80], [150, -20]])} fill={L.hairC} stroke={ln(L.hairC)} strokeWidth={SW} />}
    {L.hair === 'bun' && <circle cx={0} cy={-185} r={52} fill={L.hairC} stroke={ln(L.hairC)} strokeWidth={SW} />}
    {L.hair === 'scarf' && <path d={smooth([[-160, -60], [-172, 70], [-130, 175], [-60, 210], [0, 214], [60, 210], [130, 175], [172, 70], [160, -60], [100, -175], [0, -196], [-100, -175]])} fill={L.scarfC} stroke={ln(L.scarfC!)} strokeWidth={SW} />}
    {/* құлақ */}
    {L.hair !== 'scarf' && [-1, 1].map((s) => <g key={s}><ellipse cx={s * 152} cy={8} rx={24} ry={40} fill={sk} stroke={ln(sk)} strokeWidth={SW} />
      <path d={`M${s * 150},-16 q${s * 14},12 ${s * 4},34 q${-s * 8},10 0,18`} stroke={ln(sk)} strokeWidth={2.5} fill="none" opacity={0.7} />
      {L.earrings && <circle cx={s * 152} cy={54} r={7} fill="#E8C35A" stroke="#8C6A1C" strokeWidth={2} />}</g>)}
    <path d={head} fill={sk} stroke={ln(sk)} strokeWidth={SW} />
    <path d={head} fill="url(#kzHead)" />
    {/* бет көлемі: бет сүйегінің көлеңкесі, иек, щек */}
    <path d={`M-128,40 Q-110,95 -70,120 M128,40 Q110,95 70,120`} stroke={dk(sk, 0.18)} strokeWidth={10} fill="none" opacity={0.25} strokeLinecap="round" />
    {[-1, 1].map((s) => <ellipse key={s} cx={s * 96} cy={42} rx={30} ry={18} fill="#E0707A" opacity={f ? 0.22 : 0.12} />)}
    {L.stubble && <path d={smooth([[-138, 50], [-96, 128], [-44, 156], [0, 162], [44, 156], [96, 128], [138, 50], [100, 100], [40, 120], [0, 126], [-40, 120], [-100, 100]])} fill="#2A2420" opacity={0.18} />}
    {old && <g stroke={ln(sk)} strokeWidth={2.2} fill="none" opacity={0.5}><path d="M-60,-100 q60,-12 120,0 M-50,-84 q50,-10 100,0" /><path d="M-44,112 q-10,26 -2,44 M44,112 q10,26 2,44" /></g>}
    {E.brow > 0.6 && <path d="M-50,-104 q50,-12 100,0 M-38,-90 q38,-8 76,0" stroke={ln(sk)} strokeWidth={2} fill="none" opacity={0.45} />}
    {E.inner < -0.5 && <path d="M-10,-58 l4,-18 M10,-58 l-4,-18" stroke={ln(sk)} strokeWidth={2.4} opacity={0.6} />}
    {eye(-1)}{eye(1)}{brow(-1)}{brow(1)}
    {/* мұрын */}
    <path d="M-10,-4 Q-16,26 -20,46" stroke={dk(sk, 0.2)} strokeWidth={6} fill="none" opacity={0.3} strokeLinecap="round" />
    <ellipse cx={2} cy={50} rx={13} ry={10} fill="#FFFFFF" opacity={0.18} />
    <path d="M-26,44 Q-34,62 -16,66 Q0,72 16,66 Q34,62 26,44" stroke={ln(sk)} strokeWidth={3} fill="none" strokeLinecap="round" />
    <path d="M-17,63 q5,-6 10,-1 M17,63 q-5,-6 -10,-1" stroke={dk(sk, 0.55)} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    <path d="M-6,74 L-6,82 M6,74 L6,82" stroke={dk(sk, 0.12)} strokeWidth={4} opacity={0.35} />
    {(E.smile > 0.5 || old) && <path d={`M-34,50 Q${-W - 6},${cy - 20} ${-W - 6},${cy + 6} M34,50 Q${W + 6},${cy - 20} ${W + 6},${cy + 6}`} stroke={ln(sk)} strokeWidth={2.4} fill="none" opacity={0.5} />}
    {mouth}
    {L.mustache && <path d={smooth([[-48, 96], [-30, 76], [0, 80], [30, 76], [48, 96], [24, 86], [0, 90], [-24, 86]])} fill={L.hairC} stroke={ln(L.hairC)} strokeWidth={3} />}
    {/* алдыңғы шаш */}
    <HairFront L={L} />
    {L.glasses && <g fill="none" stroke="#2A2A35" strokeWidth={6}><circle cx={-62} cy={-6} r={46} /><circle cx={62} cy={-6} r={46} /><path d="M-18,-10 q18,-12 36,0 M-108,-14 l-44,-8 M108,-14 l44,-8" />
      <circle cx={-62} cy={-6} r={46} fill="#BFE6FF" opacity={0.12} stroke="none" /><path d="M-90,-30 l20,-12" stroke="#FFFFFF" opacity={0.6} strokeWidth={5} /></g>}
  </g>;
};
const HairFront: React.FC<{L: Look}> = ({L}) => {
  const c = L.hairC; const st = {fill: c, stroke: ln(c), strokeWidth: SW, strokeLinejoin: 'round' as const};
  const sheen = (d: string) => <path d={d} stroke={lt(c, 0.3)} strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" />;
  switch (L.hair) {
    case 'short': return <g><path {...st} d={smooth([[-150, -20], [-156, -100], [-110, -168], [-20, -190], [80, -182], [140, -130], [156, -40], [148, 0], [130, -70], [80, -104], [20, -92], [-30, -110], [-60, -86], [-110, -90], [-136, -60]])} />{sheen('M-60,-150 q40,-20 90,-14')}</g>;
    case 'side': return <g><path {...st} d={smooth([[-152, -10], [-160, -110], [-100, -178], [10, -194], [110, -170], [158, -100], [152, -10], [130, -78], [60, -120], [-40, -126], [-110, -100], [-136, -60]])} />{sheen('M-40,-160 q60,-10 110,10')}</g>;
    case 'messy': return <g><path {...st} d={smooth([[-152, -20], [-170, -110], [-120, -150], [-130, -196], [-60, -180], [-30, -224], [20, -186], [80, -214], [100, -170], [166, -160], [156, -40], [140, -90], [96, -112], [40, -96], [0, -120], [-50, -96], [-100, -110], [-136, -70]])} />
      {sheen('M-80,-160 q30,-14 60,-8')}
      {L.curl && <path d="M20,-196 C10,-260 90,-276 96,-232 C100,-200 60,-196 58,-170" stroke={L.curl} strokeWidth={22} fill="none" strokeLinecap="round" />}
      {L.curl && <path d="M20,-196 C10,-260 90,-276 96,-232 C100,-200 60,-196 58,-170" stroke={lt(L.curl, 0.35)} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />}</g>;
    case 'bun': case 'pony': return <g><path {...st} d={smooth([[-150, -20], [-158, -110], [-100, -172], [0, -188], [100, -172], [158, -110], [150, -20], [124, -100], [40, -128], [0, -112], [-40, -128], [-124, -100]])} />{sheen('M-90,-140 q40,-30 80,-28')}<path d="M0,-186 L0,-118" stroke={dk(c, 0.3)} strokeWidth={3} /></g>;
    case 'long': return <g><path {...st} d={smooth([[-156, 40], [-166, -100], [-100, -176], [10, -192], [110, -170], [166, -100], [156, 40], [136, -60], [70, -116], [10, -118], [-40, -80], [-110, -60], [-140, -10]])} />{sheen('M-100,-130 q40,-34 100,-30')}</g>;
    case 'bald': return <g><path {...st} d="M-152,-10 Q-158,-80 -128,-108 Q-120,-60 -138,-6Z" /><path {...st} d="M152,-10 Q158,-80 128,-108 Q120,-60 138,-6Z" /><ellipse cx={-30} cy={-140} rx={40} ry={14} fill="#FFFFFF" opacity={0.35} /></g>;
    case 'scarf': {
      const sc = L.scarfC!;
      return <g><path d={smooth([[-120, -96], [-60, -116], [0, -120], [60, -116], [120, -96], [60, -104], [0, -106], [-60, -104]])} fill={L.hairC} />
        <path fill={sc} stroke={ln(sc)} strokeWidth={SW} d={smooth([[-166, 40], [-168, -100], [-110, -186], [0, -206], [110, -186], [168, -100], [166, 40], [150, -40], [120, -100], [60, -126], [0, -132], [-60, -126], [-120, -100], [-150, -40]])} />
        {[-130, -70, 0, 70, 130].map((x, i) => <circle key={i} cx={x} cy={-150 + Math.abs(x) * 0.4} r={6} fill={mix(sc, '#2F6FD1', 0.6)} />)}
        <path d={`M-162,10 Q-170,120 -120,170`} stroke={dk(sc, 0.15)} strokeWidth={4} fill="none" /></g>;
    }
  }
  return null;
};

// ================= ҚОЗҒАЛЫС =================
/** жүру/жүгіру циклі: t — қадам фазасы (0..1 бір толық цикл). Оңға қарай жүргенде дұрыс; солға — flip. */
export const gait = (t: number, run = false): Pose => {
  const p = t * Math.PI * 2, A = run ? 34 : 22, K = run ? 80 : 38, sn = Math.sin(p), cs = Math.cos(p);
  return {rt: A * sn, lt: -A * sn, rk: K * Math.max(0, cs) + 4, lk: K * Math.max(0, -cs) + 4,
    ra: (run ? 24 : 12) - (run ? 12 : 8) * sn, la: (run ? 24 : 12) + (run ? 12 : 8) * sn, re: run ? 34 + 16 * sn : 10, le: run ? 34 - 16 * sn : 10, rg: run ? 'fist' : 'relaxed', lg: run ? 'fist' : 'relaxed', bob: -Math.abs(cs) * (run ? 22 : 9)};
};
/** велосипед педалі: екі аяқ кезекпен көтеріледі */
export const pedal = (t: number): Pose => { const p = t * Math.PI * 2;
  return {sit: true, rt: 18 + 14 * Math.sin(p), lt: 18 - 14 * Math.sin(p), rk: 40 + 30 * Math.cos(p), lk: 40 - 30 * Math.cos(p), la: 62, le: 30, ra: 62, re: 30, lg: 'fist', rg: 'fist'}; };

// ================= ДЕНЕ =================
export const Toon: React.FC<{L: Look; x?: number; y?: number; s?: number; pose?: Pose; expr?: Expr; gaze?: number; flip?: boolean; talk?: boolean; seed?: number; walk?: number; run?: boolean}> = ({L, x = 0, y = 0, s = 1, pose: pose0 = {}, expr = 'neutral', gaze = 0, flip, talk, seed = 0, walk, run}) => {
  const fr = useCurrentFrame();
  // walk — бір қадам циклінің ұзақтығы (кадр); қолдағы позаны (телефон т.б.) сақтаймыз
  const pose: Pose = walk ? {...gait(fr / walk, run), ...pose0} : pose0; const mouth = useMouth(); const ph = (seed * 37 + (L.hairC.charCodeAt(3) || 0)) % 97;
  const blink = (fr + ph) % 113 < 4 ? 0.08 : 1; const sway = Math.sin((fr + ph) * 0.045) * 1.6; const breath = Math.sin((fr + ph) * 0.07) * 3;
  const f = L.sex === 'f'; const b = L.build ?? 1; const bel = L.belly ?? 0; const sk = L.skin; const T = L.tall ?? 1;
  const sh = (f ? 104 : 122) * b, waist = (f ? 84 : 100) * b + bel * 30, hip = (f ? 110 : 104) * b + bel * 14;
  const yNeck = -668, ySh = -628, yWaist = -440, yHip = -360, yCrotch = -318;
  // аяқтар
  const legTop = yHip + 10; const longSkirt = L.bottomKind === 'dressLong';
  const legs = [-1, 1].map((sd) => {
    const a: P2 = [sd * (hip * 0.45), legTop];
    const tA = (sd === -1 ? pose.rt : pose.lt); const kA = (sd === -1 ? pose.rk : pose.lk) ?? 0;
    const ang = tA ?? sd * 2; const thL = pose.sit ? 46 : 160;
    const th = segPath(a, ang, thL, 92 * b, pose.sit ? 84 : 70, 4); const sn = segPath(th.b, tA === undefined ? -ang * 0.5 : ang - kA, 150, 70, 56);
    return {th, sn, sd};
  });
  const pants = L.bottomKind === 'jeans' || L.bottomKind === 'trousers';
  const legC = pants ? L.bottom : mix(sk, '#3A3040', 0.25); // юбкамен — колготки
  // қолдар
  const armDef = (sd: -1 | 1) => {
    const a0 = sd === -1 ? pose.ra ?? 8 : pose.la ?? 8; const e0 = sd === -1 ? pose.re ?? 6 : pose.le ?? 6;
    const g = (sd === -1 ? pose.rg : pose.lg) ?? 'relaxed'; const item = sd === -1 ? pose.rItem : pose.lItem;
    const sp: P2 = [sd * (sh - 30), ySh + 18]; const a = sd * a0; const fa = sd * (a0 - e0);
    const up = segPath(sp, a, 150, 60 * b, 46, 4); const fo = segPath(up.b, fa, 128, 46, 38);
    const wrist = along(fo.b, fa, 6); return {up, fo, wrist, fa, g, sd, item, sp, a};
  };
  const arms = [armDef(-1), armDef(1)];
  const sleeveFull = L.topKind !== 'tee';
  const _torso = smooth([[-34, yNeck + 20], [-sh + 26, ySh], [-sh, ySh + 40], [-sh + 10, ySh + 120], [-waist, yWaist], [-hip, yHip + 10], [-hip + 10, yCrotch + 10], [0, yCrotch + 22], [hip - 10, yCrotch + 10], [hip, yHip + 10], [waist, yWaist], [sh - 10, ySh + 120], [sh, ySh + 40], [sh - 26, ySh], [34, yNeck + 20]]);
  const topLen = L.topKind === 'dress' ? 0 : L.topKind === 'blazer' || L.topKind === 'jacket' || L.topKind === 'hoodie' ? 30 : 0;
  const topShape = smooth([[-38, yNeck + 18], [-sh + 26, ySh], [-sh, ySh + 40], [-sh + 10, ySh + 120], [-waist - 4, yWaist], [-hip - 6, yHip + topLen], [0, yHip + topLen + 8], [hip + 6, yHip + topLen], [waist + 4, yWaist], [sh - 10, ySh + 120], [sh, ySh + 40], [sh - 26, ySh], [38, yNeck + 18]]);
  const shoes = legs.map(({sn, sd}) => <path key={'sh' + sd} d={smooth([[sn.b[0] - 30, sn.b[1] - 6], [sn.b[0] + 30, sn.b[1] - 6], [sn.b[0] + sd * 40 + 6, sn.b[1] + 10], [sn.b[0] + sd * 30, sn.b[1] + 24], [sn.b[0] - sd * 30, sn.b[1] + 24], [sn.b[0] - sd * 34, sn.b[1] + 8]])} fill={L.shoes} stroke={ln(L.shoes)} strokeWidth={SW} />);
  const H = <g transform={`translate(0,${-836 + breath}) rotate(${(pose.tilt ?? 0) + sway})`}><Head L={L} expr={expr} gaze={gaze} blink={blink} talk={talk ? mouth : 0} /></g>;
  const Arm = ({A}: {A: ReturnType<typeof armDef>}) => <g>
    <Shape2 ds={sleeveFull ? [A.up.d, A.fo.d] : [A.up.d]} c={L.topKind === 'dress' ? L.bottom : L.top} />
    {!sleeveFull && <Shape2 ds={[A.fo.d]} c={sk} />}
    {L.topKind === 'tee' && <Shape2 ds={[segPath(A.sp, A.a, 70, 66 * b, 54).d]} c={L.top} shade={false} />}
    {sleeveFull && <circle cx={A.fo.b[0]} cy={A.fo.b[1]} r={21} fill={dk(L.top, 0.15)} stroke={ln(L.top)} strokeWidth={SW} />}
    <g transform={`translate(${A.wrist[0]},${A.wrist[1]}) rotate(${-A.fa}) scale(1.3)`}><Hand g={A.g} skin={sk} mirror={A.sd === 1} item={A.item} /></g>
  </g>;
  const skirt = L.bottomKind === 'skirt' ? <path d={smooth([[-waist, yWaist + 10], [waist, yWaist + 10], [hip + 26, -170], [0, -158], [-hip - 26, -170]])} fill={L.bottom} stroke={ln(L.bottom)} strokeWidth={SW} />
    : longSkirt ? <path d={smooth([[-waist, yWaist], [waist, yWaist], [hip + 30, -200], [hip + 50, -40], [0, -30], [-hip - 50, -40], [-hip - 30, -200]])} fill={L.bottom} stroke={ln(L.bottom)} strokeWidth={SW} /> : null;
  const dy = (pose.sit ? 114 : 0) + (pose.bob ?? 0);
  return <g transform={`translate(${x},${y}) scale(${(flip ? -s : s) * 1},${s * T})`}>
    <ellipse cx={0} cy={14} rx={170} ry={22} fill="#000" opacity={0.16} />
    <g transform={`translate(0,${dy})`}>
    {legs.map(({th, sn, sd}) => <Shape2 key={sd} ds={[th.d, sn.d]} c={legC} />)}
    {pants && <path d={smooth([[-waist, yWaist + 20], [waist, yWaist + 20], [hip + 4, yCrotch + 30], [0, yCrotch + 50], [-hip - 4, yCrotch + 30]])} fill={L.bottom} stroke={ln(L.bottom)} strokeWidth={SW} />}
    {pants && legs.map(({th, sd}) => <path key={'pl' + sd} d={th.d} fill={L.bottom} />)}
    {L.bottomKind === 'jeans' && legs.map(({th, sn, sd}) => <path key={'st' + sd} d={`M${th.b[0] - sd * 6},${th.b[1] + 12} L${sn.b[0] - sd * 10},${sn.b[1] - 30}`} stroke={lt(L.bottom, 0.3)} strokeWidth={3} strokeDasharray="8 6" />)}
    {shoes}
    {skirt}
    {/* мойын */}
    <path d={`M-36,${yNeck - 30} L-38,${yNeck + 30} L38,${yNeck + 30} L36,${yNeck - 30}Z`} fill={sk} stroke={ln(sk)} strokeWidth={SW} />
    <path d={`M-36,${yNeck - 20} Q0,${yNeck + 6} 36,${yNeck - 20}`} fill={dk(sk, 0.2)} opacity={0.5} />
    <path d={topShape} fill={L.topKind === 'dress' ? L.bottom : L.top} stroke={ln(L.topKind === 'dress' ? L.bottom : L.top)} strokeWidth={SW} />
    <path d={topShape} fill="url(#kzShade)" />
    <TopDetail L={L} sh={sh} yNeck={yNeck} ySh={ySh} yWaist={yWaist} yHip={yHip} waist={waist} hip={hip} />
    {pants && L.topKind !== 'hoodie' && L.topKind !== 'jacket' && L.topKind !== 'blazer' && <rect x={-waist - 2} y={yWaist + 30} width={waist * 2 + 4} height={22} fill={dk(L.bottom, 0.35)} />}
    {arms.filter((A) => Math.abs(A.fa) <= 100).map((A) => <Arm key={A.sd} A={A} />)}
    {H}
    {arms.filter((A) => Math.abs(A.fa) > 100).map((A) => <Arm key={A.sd} A={A} />)}
    </g>
  </g>;
};
const TopDetail: React.FC<{L: Look; sh: number; yNeck: number; ySh: number; yWaist: number; yHip: number; waist: number; hip: number}> = ({L, sh, yNeck, ySh, yWaist, yHip, waist, hip}) => {
  const c = L.top; const t2 = L.top2 ?? '#FFFFFF';
  const els: React.ReactNode[] = [];
  if (L.topKind === 'tee') els.push(<path key="n" d={`M-44,${yNeck + 16} Q0,${yNeck + 58} 44,${yNeck + 16}`} fill={dk(c, 0.3)} />);
  if (L.topKind === 'hoodie') {
    els.push(<path key="hood" d={`M-80,${yNeck + 26} Q0,${yNeck + 110} 80,${yNeck + 26} Q60,${yNeck - 4} 0,${yNeck + 4} Q-60,${yNeck - 4} -80,${yNeck + 26}Z`} fill={dk(c, 0.18)} stroke={ln(c)} strokeWidth={SW} />);
    els.push(<path key="str" d={`M-18,${yNeck + 60} l-4,90 M18,${yNeck + 60} l4,90`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />);
    els.push(<path key="pk" d={`M-80,${yWaist + 10} L80,${yWaist + 10} L96,${yHip + 10} L-96,${yHip + 10}Z`} fill={dk(c, 0.08)} stroke={ln(c)} strokeWidth={3} />);
    els.push(<rect key="rib" x={-hip - 6} y={yHip + 12} width={hip * 2 + 12} height={20} rx={8} fill={dk(c, 0.15)} />);
    if (L.print) els.push(<text key="pr" x={0} y={yWaist - 30} fontSize={110} fontFamily="Rubik" fontWeight={900} textAnchor="middle" fill={L.print}>?</text>);
  }
  if (L.topKind === 'jacket' || L.topKind === 'blazer') {
    els.push(<path key="in" d={`M-46,${yNeck + 18} L-30,${yHip + 20} L30,${yHip + 20} L46,${yNeck + 18}Z`} fill={t2} stroke={ln(t2)} strokeWidth={3} />);
    els.push(<path key="lap" d={`M-50,${yNeck + 14} L-74,${yNeck + 100} L-40,${yNeck + 120} L-24,${yWaist - 10} M50,${yNeck + 14} L74,${yNeck + 100} L40,${yNeck + 120} L24,${yWaist - 10}`} fill="none" stroke={ln(c)} strokeWidth={4} />);
    if (L.topKind === 'jacket') els.push(<path key="zip" d={`M-28,${yNeck + 40} L-26,${yHip + 20} M28,${yNeck + 40} L26,${yHip + 20}`} stroke={lt(c, 0.4)} strokeWidth={3} strokeDasharray="5 4" />);
    if (L.topKind === 'blazer') els.push(<circle key="btn" cx={-20} cy={yWaist - 20} r={7} fill={dk(c, 0.4)} />);
  }
  if (L.topKind === 'blouse' || L.topKind === 'shirt') {
    els.push(<path key="col" d={`M-40,${yNeck + 16} L-10,${yNeck + 66} L0,${yNeck + 30} L10,${yNeck + 66} L40,${yNeck + 16}`} fill={lt(c, 0.3)} stroke={ln(c)} strokeWidth={3} />);
    els.push(<path key="pl" d={`M0,${yNeck + 34} L0,${yHip}`} stroke={ln(c)} strokeWidth={2.5} />);
    [0, 1, 2, 3].forEach((i) => els.push(<circle key={'b' + i} cx={6} cy={yNeck + 80 + i * 70} r={5} fill={dk(c, 0.3)} />));
    if (L.check) [-2, -1, 0, 1, 2].forEach((i) => els.push(<path key={'ch' + i} d={`M${i * 50},${ySh} L${i * 50},${yHip} M${-sh},${ySh + 60 + (i + 2) * 70} L${sh},${ySh + 60 + (i + 2) * 70}`} stroke={dk(c, 0.25)} strokeWidth={10} opacity={0.35} />));
  }
  if (L.topKind === 'dress') els.push(<path key="nd" d={`M-40,${yNeck + 18} Q0,${yNeck + 50} 40,${yNeck + 18}`} fill={lt(L.bottom, 0.2)} />);
  if (L.vest) { const v = L.vest;
    els.push(<path key="v" d={smooth([[-60, yNeck + 20], [-sh + 18, ySh + 6], [-sh + 12, ySh + 110], [-waist - 10, yWaist + 60], [-hip - 10, yHip + 40], [-20, yHip + 40], [-30, yWaist], [-44, yNeck + 80]])} fill={v} stroke={ln(v)} strokeWidth={SW} />);
    els.push(<path key="v2" d={smooth([[60, yNeck + 20], [sh - 18, ySh + 6], [sh - 12, ySh + 110], [waist + 10, yWaist + 60], [hip + 10, yHip + 40], [20, yHip + 40], [30, yWaist], [44, yNeck + 80]])} fill={v} stroke={ln(v)} strokeWidth={SW} />);
    // ою-өрнек жиегі
    els.push(<path key="oy" d={`M-44,${yNeck + 84} L-30,${yWaist} L-20,${yHip + 36} M44,${yNeck + 84} L30,${yWaist} L20,${yHip + 36}`} stroke="#E2B44A" strokeWidth={7} fill="none" strokeDasharray="14 6" />);
  }
  if (L.apron) els.push(<g key="ap"><path d={`M-70,${yNeck + 70} L70,${yNeck + 70} L${waist + 6},${yWaist + 20} L${hip + 10},${yHip + 120} L${-hip - 10},${yHip + 120} L${-waist - 6},${yWaist + 20}Z`} fill={L.apron} stroke={ln(L.apron)} strokeWidth={SW} />
    <rect x={-46} y={yWaist + 20} width={92} height={60} rx={6} fill={dk(L.apron, 0.12)} stroke={ln(L.apron)} strokeWidth={3} /><path d={`M-60,${yNeck + 70} L-36,${yNeck + 30} M60,${yNeck + 70} L36,${yNeck + 30}`} stroke={L.apron} strokeWidth={10} /></g>);
  if (L.badge) els.push(<g key="bd"><rect x={50} y={ySh + 90} width={64} height={34} rx={5} fill="#FFFFFF" stroke={INK} strokeWidth={3} /><rect x={56} y={ySh + 97} width={20} height={20} rx={3} fill="#14B8A6" /><path d={`M82,${ySh + 102} h26 M82,${ySh + 112} h20`} stroke="#555" strokeWidth={3} /></g>);
  return <g>{els}</g>;
};
