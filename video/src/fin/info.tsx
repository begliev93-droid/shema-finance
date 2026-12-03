import React from 'react';
import {useCurrentFrame, Easing, AbsoluteFill} from 'remotion';
import {P, OUT, FONT, Mood} from './pal';
import {lerp, pop, rnd} from '../lib/util';
import {useShot} from '../lib/ctx';
import {Camera} from '../lib/Camera';
import {fitT, wrap} from './props';

// ---------- обёртка кадра: камера + вход + виньетка + зерно ----------
export type Enter = 'cut' | 'fade' | 'whip' | 'whipL' | 'zoom' | 'drop' | 'iris';
// scr: наезд камеры в экран переговорной/студии (сначала ведущая у экрана, затем схема на весь кадр). over — слой поверх, без наезда.
const SCR = {meeting: {cx: 1140, cy: 440, Z: 1.708}, news: {cx: 960, cy: 366, Z: 1.633}} /* news.cy подобран так, чтобы бегущая строка уходила за кадр целиком */ as const;
const ScreenZoom: React.FC<{kind: keyof typeof SCR; children: React.ReactNode; shake?: number[]}> = ({kind, children, shake = []}) => {
  const f = useCurrentFrame(); const {dur} = useShot(); const S = SCR[kind];
  const a = dur < 60 ? 8 : Math.min(36, Math.max(14, Math.round(dur * 0.2)));
  const k = lerp(f, a, a + 20, 0, 1, Easing.inOut(Easing.cubic));
  const drift = 1 + lerp(f, a + 20, Math.max(a + 21, dur), 0, 0.03, (t) => t);
  const sc = (1 + (S.Z - 1) * k) * drift; const fx = 960 + (S.cx - 960) * k, fy = 540 + (S.cy - 540) * k;
  let sx = 0, sy = 0; for (const t of shake) { const d = f - t; if (d >= 0 && d < 12) { const am = 14 * (1 - d / 12); sx += Math.sin(d * 2.7) * am; sy += Math.cos(d * 3.3) * am; } }
  return <g transform={`translate(${960 + sx},${540 + sy}) scale(${sc}) translate(${-fx},${-fy})`}>{children}</g>;
};
export const Shot: React.FC<{children: React.ReactNode; enter?: Enter; z?: [number, number]; focus?: [number, number]; focus2?: [number, number]; shake?: number[]; vig?: number; tint?: string; grain?: boolean; scr?: keyof typeof SCR; over?: React.ReactNode}> = ({children, enter = 'cut', z = [1, 1.06], focus, focus2, shake, vig = 0.45, tint, grain = true, scr, over}) => {
  const f = useCurrentFrame();
  let tr = '', op = 1;
  if (enter === 'fade') op = lerp(f, 0, 12, 0, 1);
  if (enter === 'whip' || enter === 'whipL') { const d = enter === 'whip' ? 1 : -1; const k = lerp(f, 0, 9, 1, 0, Easing.out(Easing.cubic)); tr = `translate(${d * k * 1400},0)`; }
  if (enter === 'zoom') { const k = lerp(f, 0, 12, 1.6, 1, Easing.out(Easing.cubic)); tr = `translate(960,540) scale(${k}) translate(-960,-540)`; op = lerp(f, 0, 6, 0, 1); }
  if (enter === 'drop') { const k = lerp(f, 0, 12, -700, 0, Easing.out(Easing.back(1.4))); tr = `translate(0,${k})`; }
  const blur = (enter === 'whip' || enter === 'whipL') && f < 8 ? 1 : 0;
  return <g opacity={op}>
    <g transform={tr}>
      {scr ? <ScreenZoom kind={scr} shake={shake}>{children}</ScreenZoom> : <Camera z={z} focus={focus} focus2={focus2} shake={shake}>{children}</Camera>}
      {blur ? <rect x={-200} y={0} width={2400} height={1080} fill="#fff" opacity={0.12} /> : null}
    </g>
    {enter === 'iris' && <IrisIn />}
    {tint && <rect x={0} y={0} width={1920} height={1080} fill={tint} style={{mixBlendMode: 'multiply'}} opacity={0.35} />}
    <Light />
    <Vig k={scr ? vig * 0.6 : vig} />
    {over}
    {grain && <Grain />}
  </g>;
};
const IrisIn: React.FC = () => { const f = useCurrentFrame(); const r = lerp(f, 0, 16, 0, 1300); if (f > 16) return null;
  return <g><defs><mask id="iris"><rect width={1920} height={1080} fill="#fff" /><circle cx={960} cy={540} r={r} fill="#000" /></mask></defs><rect width={1920} height={1080} fill={P.ink} mask="url(#iris)" /></g>; };
export const Vig: React.FC<{k?: number}> = ({k = 0.45}) => (
  <g><defs><radialGradient id="vigF" cx="50%" cy="50%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={k} /></radialGradient></defs><rect width={1920} height={1080} fill="url(#vigF)" /></g>
);
// v3 «кино»: мягкий ключевой свет сверху, затемнение низа кадра, плёночное зерно (feTurbulence, меняется каждые 2 кадра)
const Light: React.FC = () => <g style={{pointerEvents: 'none'}}>
  <defs>
    <radialGradient id="keyL" cx="42%" cy="18%" r="70%"><stop offset="0" stopColor="#FFF4E0" stopOpacity={0.5} /><stop offset="1" stopColor="#FFF4E0" stopOpacity={0} /></radialGradient>
    <linearGradient id="floorD" x1="0" y1="0" x2="0" y2="1"><stop offset="0.62" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.28} /></linearGradient>
  </defs>
  <rect width={1920} height={1080} fill="url(#keyL)" style={{mixBlendMode: 'soft-light'}} />
  <rect width={1920} height={1080} fill="url(#floorD)" />
</g>;
const Grain: React.FC = () => { const f = useCurrentFrame(); const seed = Math.floor(f / 2) % 24;
  return <g><defs><filter id={'grn' + seed} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} /><feColorMatrix type="saturate" values="0" /></filter></defs>
    <rect width={1920} height={1080} filter={`url(#grn${seed})`} opacity={0.07} style={{mixBlendMode: 'overlay'}} /></g>; };
// парящие частицы-пылинки в свете
export const Motes: React.FC<{n?: number; c?: string; o?: number}> = ({n = 30, c = '#FFE3A0', o = 0.5}) => { const f = useCurrentFrame();
  return <g>{Array.from({length: n}).map((_, i) => { const x = (rnd(i) * 2100 + f * (0.3 + rnd(i + 1)) * 1.2) % 2100 - 90; const y = (rnd(i + 7) * 1200 - f * (0.2 + rnd(i + 2) * 0.6)) % 1200; return <circle key={i} cx={x} cy={(y + 1200) % 1200} r={2 + rnd(i + 3) * 4} fill={c} opacity={o * (0.4 + rnd(i + 4) * 0.6)} />; })}</g>; };

// ---------- надписи ----------
const isDark = (c: string) => { const m = /^#([0-9a-f]{6})$/i.exec(c); if (!m) return false; const n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 135; };
export const Title: React.FC<{text: string; x?: number; y?: number; size?: number; c?: string; at?: number; maxW?: number; sw?: number; anchor?: 'middle' | 'start' | 'end'; rot?: number; font?: string}> = ({text, x = 960, y = 200, size = 120, c = P.cream, at = 0, maxW = 1600, sw = 16, anchor = 'middle', rot = 0, font = FONT}) => {
  const f = useCurrentFrame(); if (f < at) return null; const s = pop(f, at, 10); const fs = fitT(text, maxW, size);
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}><text x={0} y={fs * 0.35} textAnchor={anchor} fontFamily={font} fontWeight={900} fontSize={fs} fill={c} stroke={isDark(c) ? P.cream : OUT} strokeWidth={isDark(c) ? sw * 0.6 : sw} paintOrder="stroke" strokeLinejoin="round">{text}</text></g>;
};
// плашка-ярлык
export const Plate: React.FC<{text: string; x: number; y: number; at?: number; c?: string; fg?: string; size?: number; rot?: number; maxW?: number}> = ({text, x, y, at = 0, c = P.amber, fg = P.ink, size = 44, rot = 0, maxW = 1300}) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = lerp(f, at, at + 8, 0, 1, Easing.out(Easing.back(1.6)));
  const fs = fitT(text, Math.min(maxW, 1760) - 70, size); const w = text.length * fs * 0.72 + 70; const h = fs * 1.6;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k},${k})`}>
    <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w} height={h} rx={12} fill="#000" opacity={0.3} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill={c} stroke={OUT} strokeWidth={2.8} />
    <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={fg}>{text}</text>
  </g>;
};
// плашка с именем
export const NamePlate: React.FC<{name: string; role?: string; x?: number; y?: number; at?: number; c?: string}> = ({name, role, x = 120, y = 860, at = 6, c = P.amber}) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = lerp(f, at, at + 12, 0, 1, Easing.out(Easing.cubic));
  const fs = fitT(name, 760, 54); const rs = role ? fitT(role, 760, 30) : 0; const w = Math.max(name.length * fs * 0.6, role ? role.length * rs * 0.56 : 0) + 70;
  return <g transform={`translate(${x},${y})`}><g transform={`translate(${(1 - k) * -80},0)`} opacity={k}>
    <rect x={0} y={-50} width={w} height={role ? 128 : 84} rx={10} fill={P.night} opacity={0.88} stroke={OUT} strokeWidth={2.2} />
    <rect x={0} y={-50} width={12} height={role ? 128 : 84} fill={c} />
    <text x={36} y={8} fontFamily={FONT} fontWeight={900} fontSize={fs} fill={P.cream}>{name}</text>
    {role && <text x={36} y={56} fontFamily={FONT} fontWeight={800} fontSize={rs} fill={c}>{role}</text>}
  </g></g>;
};
// счётчик цифр
export const CountUp: React.FC<{to: number; from?: number; at?: number; dur?: number; x?: number; y?: number; size?: number; c?: string; prefix?: string; suffix?: string; dec?: number; sw?: number}> = ({to, from = 0, at = 0, dur = 30, x = 960, y = 540, size = 160, c = P.amber, prefix = '', suffix = '', dec = 0, sw = 18}) => {
  const f = useCurrentFrame(); if (f < at) return null; const v = lerp(f, at, at + dur, from, to, Easing.out(Easing.cubic));
  const s = (dec ? v.toFixed(dec).replace('.', ',') : Math.round(v).toString()).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const text = prefix + s + suffix; const fs = fitT(text, 1700, size);
  return <g transform={`translate(${x},${y}) scale(${pop(f, at, 8)})`}><text x={0} y={fs * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={c} stroke={OUT} strokeWidth={sw} paintOrder="stroke">{text}</text></g>;
};
export const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; at?: number; c?: string; w?: number; curve?: number}> = ({x1, y1, x2, y2, at = 0, c = P.amber, w = 14, curve = 0}) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = lerp(f, at, at + 12, 0, 1, Easing.out(Easing.cubic));
  const mx = (x1 + x2) / 2 - (y2 - y1) * curve, my = (y1 + y2) / 2 + (x2 - x1) * curve;
  const ex = x1 + (x2 - x1) * k, ey = y1 + (y2 - y1) * k; const cx = x1 + (mx - x1) * k, cy = y1 + (my - y1) * k;
  const ang = Math.atan2(ey - cy, ex - cx) * 180 / Math.PI; const d = `M ${x1} ${y1} Q ${cx} ${cy} ${ex} ${ey}`;
  return <g><path d={d} fill="none" stroke={OUT} strokeWidth={w + 10} strokeLinecap="round" /><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" />
    <g transform={`translate(${ex},${ey}) rotate(${ang})`}><path d={`M 0 0 L ${-w * 3} ${-w * 2.2} L ${-w * 3} ${w * 2.2} Z`} fill={c} stroke={OUT} strokeWidth={2.8} strokeLinejoin="round" /></g></g>;
};
export const Strike: React.FC<{x: number; y: number; w: number; at?: number; c?: string}> = ({x, y, w, at = 0, c = P.red}) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = lerp(f, at, at + 8, 0, 1);
  return <line x1={x - w / 2} y1={y + 6} x2={x - w / 2 + w * k} y2={y - 10} stroke={c} strokeWidth={16} strokeLinecap="round" />;
};
export const Thought: React.FC<{x: number; y: number; text: string; at?: number; w?: number; size?: number; c?: string}> = ({x, y, text, at = 0, w = 520, size = 40, c = P.white}) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = pop(f, at, 12); const lines = wrap(text, Math.floor(w / (size * 0.66))); const h = lines.length * size * 1.2 + 70;
  return <g transform={`translate(${x},${y}) scale(${k})`}>
    <circle cx={-w * 0.32} cy={h / 2 + 46} r={16} fill={c} stroke={OUT} strokeWidth={2.2} /><circle cx={-w * 0.4} cy={h / 2 + 86} r={10} fill={c} stroke={OUT} strokeWidth={2.2} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={c} stroke={OUT} strokeWidth={2.8} />
    {lines.map((l, i) => <text key={i} x={0} y={-h / 2 + 35 + size + i * size * 1.2 - size * 0.2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={P.ink}>{l}</text>)}
  </g>;
};
// большой штамп поверх кадра
export const StampBig: React.FC<{text: string; at?: number; x?: number; y?: number; c?: string; rot?: number; size?: number}> = ({text, at = 0, x = 960, y = 540, c = P.red, rot = -12, size = 140}) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = lerp(f, at, at + 6, 2.4, 1, Easing.in(Easing.quad)); const fs = fitT(text, 1300, size); const w = text.length * fs * 0.66 + 90;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`} opacity={lerp(f, at, at + 3, 0, 0.95)}>
    <rect x={-w / 2} y={-fs * 0.75} width={w} height={fs * 1.5} rx={14} fill="none" stroke={c} strokeWidth={14} />
    <text x={0} y={fs * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={c} letterSpacing={6}>{text}</text></g>;
};
// карточка-признак (номер + заголовок)
export const SignCard: React.FC<{n: number; title: string; x?: number; y?: number; at?: number; c?: string; icon?: React.ReactNode}> = ({n, title, x = 960, y = 260, at = 0, c = P.coral, icon}) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = lerp(f, at, at + 14, 0, 1, Easing.out(Easing.back(1.3)));
  const fs = fitT(title, icon ? 600 : 700, 68);
  return <g transform={`translate(${x - 20},${y + (1 - k) * 200}) rotate(${(1 - k) * -6})`} opacity={Math.min(1, k * 1.5)}>
    <rect x={-560} y={-110} width={1120} height={220} rx={26} fill={P.paper} stroke={OUT} strokeWidth={3.9} />
    <rect x={-560} y={-110} width={200} height={220} rx={26} fill={c} stroke={OUT} strokeWidth={3.9} />
    <text x={-460} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={P.white} stroke={OUT} strokeWidth={10} paintOrder="stroke">{n}</text>
    <text x={-320} y={fs * 0.36} fontFamily={FONT} fontWeight={900} fontSize={fs} fill={P.ink}>{title}</text>
    {icon && <g transform="translate(470,0)">{icon}</g>}
  </g>;
};

// ---------- HUD «Счётчик наивности» (глобальный слой эпизода) ----------
export const NaiveHUD: React.FC<{bumps: number[]; showFrom: number; hideRanges?: [number, number][]; final?: number}> = ({bumps, showFrom, hideRanges = [], final}) => {
  const f = useCurrentFrame(); if (f < showFrom) return null;
  if (hideRanges.some(([a, b]) => f >= a && f < b)) return null;
  const v = bumps.filter((b) => f >= b).length; const last = Math.max(...bumps.filter((b) => f >= b), -999);
  const d = f - last; const k = d >= 0 && d < 20 ? 1 + 0.5 * Math.sin((d / 20) * Math.PI) : 1;
  const enter = lerp(f, showFrom, showFrom + 14, 0, 1, Easing.out(Easing.back(1.5)));
  const big = final !== undefined && f >= final;
  return <AbsoluteFill><svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <g transform={big ? `translate(960,420) scale(${lerp(f, final!, final! + 20, 0.78, 2.6, Easing.out(Easing.cubic))})` : `translate(${1700 + (1 - enter) * 400},78) scale(0.78)`}>
      <rect x={-210} y={-62} width={420} height={124} rx={20} fill={P.night} opacity={0.86} stroke={P.amber} strokeWidth={2.2} />
      <text x={-186} y={-18} fontFamily={FONT} fontWeight={800} fontSize={24} fill={P.amber} letterSpacing={2}>СЧЁТЧИК НАИВНОСТИ</text>
      <g transform={`translate(0,32) scale(${k})`}><text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={d >= 0 && d < 20 ? P.coral : P.cream}>{v}</text></g>
      <g transform="translate(-150,32)">{[0, 1, 2].map((i) => <rect key={i} x={i * 14} y={-14} width={8} height={28} rx={3} fill={P.amber} opacity={0.3 + 0.7 * ((v + i) % 3 === 0 ? 1 : 0)} />)}</g>
      <g transform="translate(130,32)"><circle r={18} fill="none" stroke={P.amber} strokeWidth={2.2} /><text y={9} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={P.amber}>!</text></g>
    </g>
  </svg></AbsoluteFill>;
};

// ---------- фирменная заставка «СХЕМА» ----------
export const Intro: React.FC<{sub?: string}> = ({sub}) => {
  const f = useCurrentFrame();
  const draw = lerp(f, 0, 26, 0, 1, Easing.inOut(Easing.cubic)); const t1 = pop(f, 18, 14); const t2 = lerp(f, 34, 48, 0, 1);
  const L = 1600;
  return <g>
    <rect width={1920} height={1080} fill={P.night} />
    <g opacity={0.14}>{Array.from({length: 33}).map((_, i) => <line key={i} x1={i * 60} y1={0} x2={i * 60} y2={1080} stroke={P.sky} strokeWidth={1.5} />)}{Array.from({length: 19}).map((_, i) => <line key={'h' + i} x1={0} y1={i * 60} x2={1920} y2={i * 60} stroke={P.sky} strokeWidth={1.5} />)}</g>
    <g transform="translate(960,380)">
      <path d="M 0 -230 L 260 200 L -260 200 Z M -130 -15 L 130 -15 M -195 92 L 195 92" fill="none" stroke={P.amber} strokeWidth={14} strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - draw)} />
      <circle cx={0} cy={-230} r={20 * pop(f, 24, 10)} fill={P.coral} stroke={OUT} strokeWidth={2.2} />
    </g>
    <g transform={`translate(960,760) scale(${t1})`}><text textAnchor="middle" y={60} fontFamily={FONT} fontWeight={900} fontSize={190} fill={P.cream} letterSpacing={30} stroke={OUT} strokeWidth={10} paintOrder="stroke">СХЕМА</text></g>
    {sub && <text x={960} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={P.amber} opacity={t2} letterSpacing={6}>{sub}</text>}
  </g>;
};

// мягкая подсветка смены атмосферы (для сплит-скрина и т.п.)
export const Split: React.FC<{left: React.ReactNode; right: React.ReactNode; at?: number}> = ({left, right, at = 0}) => {
  const f = useCurrentFrame(); const k = lerp(f, at, at + 14, 0, 1, Easing.out(Easing.cubic));
  return <g>
    <clipPath id="splL"><rect x={0} y={0} width={960} height={1080} /></clipPath><clipPath id="splR"><rect x={960} y={0} width={960} height={1080} /></clipPath>
    <g clipPath="url(#splL)" transform={`translate(${-(1 - k) * 960},0)`}><g transform="translate(-480,0)">{left}</g></g>
    <g clipPath="url(#splR)" transform={`translate(${(1 - k) * 960},0)`}><g transform="translate(480,0)">{right}</g></g>
    <line x1={960} y1={0} x2={960} y2={1080} stroke={P.amber} strokeWidth={12} />
  </g>;
};
export type {Mood};
// хелпер: длительность текущего кадра
export const useDur = () => useShot().dur;
