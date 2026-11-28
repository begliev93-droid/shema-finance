import React from 'react';
import {useCurrentFrame, Easing} from 'remotion';
import {P, OUT, SW, FONT} from './pal';
import {rnd, lerp, pop} from '../lib/util';

const st = (w = 2.2) => ({stroke: OUT, strokeWidth: w, strokeLinejoin: 'round' as const});

// Купюра: реалистичная (гильош, портретный овал, номинал, водяной знак), без толстой обводки
export const Bill: React.FC<{x: number; y: number; s?: number; rot?: number; c?: string; sym?: string; o?: number}> = ({x, y, s = 1, rot = 0, c = '#7DBE8A', sym = '₽', o = 1}) => {
  const d = mix(c, '#14301E', 0.45), l = mix(c, '#FFFFFF', 0.45);
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-84} y={-40} width={168} height={80} rx={3} fill="rgba(0,0,0,0.18)" transform="translate(3,4)" />
    <rect x={-84} y={-40} width={168} height={80} rx={3} fill={c} stroke={d} strokeWidth={1.4} />
    <rect x={-84} y={-40} width={168} height={80} rx={3} fill="url(#billSheen)" opacity={0.0} />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M -80 ${-30 + i * 10} Q -40 ${-36 + i * 10} 0 ${-30 + i * 10} T 80 ${-30 + i * 10}`} fill="none" stroke={l} strokeWidth={0.8} opacity={0.55} />)}
    <rect x={-74} y={-31} width={148} height={62} rx={2} fill="none" stroke={d} strokeWidth={1} opacity={0.7} />
    <ellipse cx={-34} cy={0} rx={22} ry={24} fill={l} stroke={d} strokeWidth={1} opacity={0.85} />
    <path d="M -46 18 Q -34 2 -22 18 M -34 -4 m -8 0 a 8 9 0 1 0 16 0 a 8 9 0 1 0 -16 0" fill={mix(c, '#14301E', 0.25)} stroke="none" opacity={0.7} />
    <circle cx={36} cy={4} r={16} fill="none" stroke={d} strokeWidth={1} opacity={0.6} />
    <text x={58} y={-16} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={15} fill={d}>5000</text>
    <text x={36} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} fill={d}>{sym}</text>
    <rect x={-74} y={24} width={60} height={4} fill={d} opacity={0.5} />
  </g>;
};
const mix = (a: string, b: string, k: number) => { const h = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }; const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
// пачка купюр с бандеролью
export const Stack: React.FC<{x: number; y: number; n?: number; s?: number; sym?: string; c?: string}> = ({x, y, n = 6, s = 1, sym = '₽', c = '#7DBE8A'}) => {
  const h = 8 + n * 5; const d = mix(c, '#14301E', 0.45);
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={96} ry={10} fill="rgba(0,0,0,0.25)" />
    <path d={`M -84 0 L -84 ${-h} L 84 ${-h} L 84 0 Z`} fill={mix(c, '#E8F1E4', 0.55)} stroke={d} strokeWidth={1.2} />
    {Array.from({length: n * 2}).map((_, i) => <line key={i} x1={-84} x2={84} y1={-3 - i * (h / (n * 2))} y2={-3 - i * (h / (n * 2))} stroke={d} strokeWidth={0.6} opacity={0.45} />)}
    <g transform={`translate(0,${-h - 40})`}><Bill x={0} y={0} s={1} sym={sym} c={c} /></g>
    <rect x={-18} y={-h - 82} width={36} height={h + 82} fill="#E9E2CF" stroke="#B9AE90" strokeWidth={1} opacity={0.95} />
    <text x={0} y={-h / 2 - 34} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={11} fill="#7A6E50" transform={`rotate(-90 0 ${-h / 2 - 38})`}>100 шт</text>
  </g>;
};
export const Coin: React.FC<{x: number; y: number; s?: number; spin?: number}> = ({x, y, s = 1, spin = 0}) => {
  const f = useCurrentFrame(); const k = spin ? Math.abs(Math.cos(f * spin)) : 1;
  return <g transform={`translate(${x},${y}) scale(${s * Math.max(0.15, k)},${s})`}>
    <defs><radialGradient id="coinG" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFE7A3" /><stop offset="0.55" stopColor="#E8B64A" /><stop offset="1" stopColor="#A8761E" /></radialGradient></defs>
    <circle r={34} fill="url(#coinG)" stroke="#8A5E14" strokeWidth={1.6} />
    <circle r={27} fill="none" stroke="#8A5E14" strokeWidth={1} opacity={0.7} />
    {Array.from({length: 36}).map((_, i) => <line key={i} x1={0} y1={-34} x2={0} y2={-31} stroke="#8A5E14" strokeWidth={0.8} transform={`rotate(${i * 10})`} />)}
    <text y={10} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#8A5E14">₽</text>
    <path d="M -20 -18 Q -6 -28 10 -24" stroke="#fff" strokeOpacity={0.6} strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>;
};
export const Flow: React.FC<{from: [number, number]; to: [number, number]; n?: number; speed?: number; s?: number; arc?: number; sym?: string; c?: string; start?: number}> = ({from, to, n = 8, speed = 1, s = 0.5, arc = -120, sym, c, start = 0}) => {
  const f = useCurrentFrame() - start; if (f < 0) return null;
  return <g>{Array.from({length: n}).map((_, i) => {
    const t = ((f * 0.012 * speed + i / n) % 1); const x = from[0] + (to[0] - from[0]) * t; const y = from[1] + (to[1] - from[1]) * t + arc * Math.sin(Math.PI * t);
    return <Bill key={i} x={x} y={y} s={s} rot={-20 + t * 40 + rnd(i) * 20} o={Math.min(1, t * 6, (1 - t) * 6)} sym={sym} c={c} />;
  })}</g>;
};
export const Envelope: React.FC<{x: number; y: number; s?: number; money?: boolean; rot?: number}> = ({x, y, s = 1, money = true, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {money && <Bill x={0} y={-50} s={0.9} rot={-6} />}
    <rect x={-120} y={-70} width={240} height={150} rx={6} fill={'#E6D5B8'} {...st(SW)} />
    <path d="M -120 -70 L 0 20 L 120 -70" fill="none" {...st(SW)} />
  </g>
);

// Телефон с экраном; дети рисуются в координатах экрана (0,0 — центр, 300×600)
// Современный смартфон: тонкие рамки, «островок» камеры, блик стекла
export const Phone: React.FC<{x: number; y: number; s?: number; rot?: number; children?: React.ReactNode; bg?: string; id?: string}> = ({x, y, s = 1, rot = 0, children, bg = '#F4F6FA', id = 'ph'}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-162} y={-326} width={324} height={664} rx={48} fill="rgba(0,0,0,0.3)" transform="translate(8,12)" />
    <rect x={-162} y={-330} width={324} height={660} rx={48} fill="#2B2F38" stroke="#5A6070" strokeWidth={2} />
    <rect x={-156} y={-324} width={312} height={648} rx={43} fill="#0B0C10" />
    <clipPath id={id}><rect x={-148} y={-316} width={296} height={632} rx={36} /></clipPath>
    <g clipPath={`url(#${id})`}><rect x={-148} y={-316} width={296} height={632} fill={bg} />{children}
      <path d="M -148 -316 L 40 -316 L -148 120 Z" fill="#fff" opacity={0.06} /></g>
    <rect x={-44} y={-304} width={88} height={24} rx={12} fill="#0B0C10" />
    <rect x={164} y={-200} width={4} height={60} rx={2} fill="#5A6070" /><rect x={-168} y={-220} width={4} height={40} rx={2} fill="#5A6070" />
  </g>
);
export const Notif: React.FC<{y: number; text: string; sub?: string; at?: number; c?: string; icon?: string}> = ({y, text, sub, at = 0, c = P.emerald, icon = '₽'}) => {
  const f = useCurrentFrame(); const k = pop(f, at, 10); if (f < at) return null;
  return <g transform={`translate(0,${y + (1 - k) * -40})`} opacity={Math.min(1, k)}>
    <rect x={-138} y={-44} width={276} height={88} rx={18} fill={P.white} stroke={'#D4DAE4'} strokeWidth={1.7} />
    <circle cx={-98} cy={0} r={26} fill={c} /><text x={-98} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill={P.white}>{icon}</text>
    <text x={-60} y={sub ? -4 : 10} fontFamily={FONT} fontWeight={900} fontSize={fitT(text, 180, 30)} fill={P.ink}>{text}</text>
    {sub && <text x={-60} y={26} fontFamily={FONT} fontWeight={800} fontSize={fitT(sub, 180, 18)} fill={P.slate}>{sub}</text>}
  </g>;
};
export const Bubble: React.FC<{x: number; y: number; text: string; at?: number; me?: boolean; w?: number; size?: number}> = ({x, y, text, at = 0, me, w = 240, size = 22}) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = pop(f, at, 8);
  const lines = wrap(text, Math.floor(w / (size * 0.62)));
  const h = lines.length * size * 1.25 + 24;
  return <g transform={`translate(${x},${y}) scale(${k})`}>
    <rect x={me ? -w : 0} y={-h / 2} width={w} height={h} rx={18} fill={me ? P.blue : P.white} stroke={'#C8D0DC'} strokeWidth={me ? 0 : 2} />
    {lines.map((l, i) => <text key={i} x={me ? -w + 16 : 16} y={-h / 2 + 12 + size + i * size * 1.25} fontFamily={FONT} fontWeight={800} fontSize={size} fill={me ? P.white : P.ink}>{l}</text>)}
  </g>;
};
export const wrap = (t: string, n: number) => { const out: string[] = []; let cur = ''; for (const w of t.split(' ')) { if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; } if (cur.trim()) out.push(cur.trim()); return out; };

// Документ со штампом
export const Doc: React.FC<{x: number; y: number; s?: number; rot?: number; title?: string; lines?: number; stamp?: string; stampAt?: number; stampC?: string; sign?: boolean; sepia?: boolean}> = ({x, y, s = 1, rot = 0, title, lines = 7, stamp, stampAt = 0, stampC = P.red, sign, sepia}) => {
  const f = useCurrentFrame(); const k = stamp ? lerp(f, stampAt, stampAt + 6, 2.2, 1, Easing.in(Easing.quad)) : 1; const so = stamp ? lerp(f, stampAt, stampAt + 3, 0, 1) : 0;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-190} y={-250} width={380} height={500} rx={8} fill={sepia ? P.sepiaLight : P.paper} {...st(SW)} />
    {title && <text x={0} y={-180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fitT(title, 320, 34)} fill={P.ink}>{title}</text>}
    {Array.from({length: lines}).map((_, i) => <rect key={i} x={-150} y={-130 + i * 40} width={i % 3 === 2 ? 200 : 300} height={12} rx={6} fill={P.mist} opacity={0.8} />)}
    {sign && <path d="M 30 200 q 20 -40 40 0 q 20 30 40 -10 q 10 -20 30 0" fill="none" stroke={P.blue} strokeWidth={2.2} />}
    {stamp && f >= stampAt && <g transform={`translate(0,60) rotate(-14) scale(${k})`} opacity={so}>
      <rect x={-170} y={-52} width={340} height={104} rx={10} fill="none" stroke={stampC} strokeWidth={9} />
      <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fitT(stamp, 300, 64)} fill={stampC} letterSpacing={3}>{stamp}</text></g>}
  </g>;
};
// подгонка шрифта по ширине: Rubik 900 заглавными ≈ 0,72 em на символ (урок ep02: текст вылезал за плашку)
export const fitT = (t: string, w: number, base: number) => Math.min(base, w / (Math.max(1, t.length) * 0.72));

// Ведро с дыркой — главная метафора эпизода
export const Bucket: React.FC<{x: number; y: number; s?: number; level?: number; drip?: boolean; gold?: boolean; label?: string}> = ({x, y, s = 1, level = 0.6, drip = true, gold, label}) => {
  const f = useCurrentFrame(); const c = gold ? P.gold : '#8FA3B8'; const w = gold ? P.amber : P.sky;
  const top = -200, bot = 120; const ly = bot - (bot - top) * Math.max(0, Math.min(1, level)) * 0.92;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <clipPath id={'bk' + x + '-' + y}><path d="M -170 -200 L 170 -200 L 130 120 L -130 120 Z" /></clipPath>
    <path d="M -170 -200 L 170 -200 L 130 120 L -130 120 Z" fill={gold ? '#C98410' : '#5E6E82'} {...st(SW)} />
    <g clipPath={`url(#bk${x}-${y})`}><rect x={-200} y={ly + Math.sin(f * 0.2) * 3} width={400} height={400} fill={w} opacity={0.9} /><path d={`M -200 ${ly} q 50 ${-10 + Math.sin(f * 0.2) * 6} 100 0 t 100 0 t 100 0 t 100 0`} fill="none" stroke={P.white} strokeWidth={2.2} opacity={0.7} /></g>
    <path d="M -170 -200 L 170 -200 L 130 120 L -130 120 Z" fill="none" {...st(SW)} />
    <path d="M -150 -40 L 150 -40" stroke={OUT} strokeWidth={1.7} opacity={0.35} /><path d="M -140 40 L 140 40" stroke={OUT} strokeWidth={1.7} opacity={0.35} />
    <ellipse cx={0} cy={-200} rx={170} ry={22} fill="none" {...st(SW)} />
    <path d="M -170 -200 Q 0 -420 170 -200" fill="none" stroke={OUT} strokeWidth={4.4} />
    {gold && <path d="M -120 -150 L -90 60" stroke="#fff" strokeOpacity={0.4} strokeWidth={14} strokeLinecap="round" />}
    {label && <text x={0} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={P.white} stroke={OUT} strokeWidth={4.4} paintOrder="stroke">{label}</text>}
    {/* дырка и капли */}
    <ellipse cx={30} cy={122} rx={16} ry={7} fill={P.ink} />
    {drip && level > 0.02 && [0, 1, 2].map((i) => { const t = ((f + i * 12) % 36) / 36; return <path key={i} d="M 0 0 q 9 14 0 20 q -9 -6 0 -20 z" transform={`translate(30,${130 + t * 200}) scale(${1.4 - t * 0.5})`} fill={w} stroke={OUT} strokeWidth={2.5} opacity={1 - t} />; })}
  </g>;
};

// Линейный график с поэтапной отрисовкой; crash — индекс точки, после которой обвал
export const Chart: React.FC<{x: number; y: number; w: number; h: number; pts: number[]; draw?: number; c?: string; axis?: boolean; area?: boolean; dot?: boolean; label?: string; width?: number}> = ({x, y, w, h, pts, draw = 1, c = P.emerald, axis = true, area = true, dot = true, label, width = 10}) => {
  const n = pts.length; const max = Math.max(...pts, 1); const xy = pts.map((v, i) => [(i / (n - 1)) * w, h - (v / max) * h]);
  const k = Math.max(0, Math.min(1, draw)) * (n - 1); const i0 = Math.floor(k); const fr = k - i0;
  const shown = xy.slice(0, i0 + 1); if (i0 < n - 1) shown.push([xy[i0][0] + (xy[i0 + 1][0] - xy[i0][0]) * fr, xy[i0][1] + (xy[i0 + 1][1] - xy[i0][1]) * fr]);
  const d = shown.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const last = shown[shown.length - 1];
  return <g transform={`translate(${x},${y})`}>
    {axis && <g><line x1={0} y1={h} x2={w} y2={h} stroke={P.mist} strokeWidth={2.2} opacity={0.6} /><line x1={0} y1={0} x2={0} y2={h} stroke={P.mist} strokeWidth={2.2} opacity={0.6} />
      {[0.25, 0.5, 0.75].map((t) => <line key={t} x1={0} y1={h * t} x2={w} y2={h * t} stroke={P.mist} strokeWidth={2} opacity={0.18} strokeDasharray="10 10" />)}</g>}
    {area && shown.length > 1 && <path d={d + ` L ${last[0]} ${h} L 0 ${h} Z`} fill={c} opacity={0.16} />}
    <path d={d} fill="none" stroke={OUT} strokeWidth={width + 8} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    {dot && <circle cx={last[0]} cy={last[1]} r={width * 1.4} fill={c} stroke={OUT} strokeWidth={2.2} />}
    {label && <text x={last[0] + 24} y={last[1] - 18} fontFamily={FONT} fontWeight={900} fontSize={44} fill={c} stroke={OUT} strokeWidth={4.4} paintOrder="stroke">{label}</text>}
  </g>;
};

// маленький «жетон-человек» для пирамид и деревьев
export const Token: React.FC<{x: number; y: number; s?: number; c?: string; skin?: string; i?: number; sad?: boolean; glow?: string}> = ({x, y, s = 1, c, skin, i = 0, sad, glow}) => {
  const cc = c ?? [P.blue, P.coral, P.emerald, P.violet, P.amber, P.teal, P.magenta][i % 7];
  const sk = skin ?? [P.skin1, P.skin2, P.skin3, P.skin4][i % 4];
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    {glow && <circle r={46} fill={glow} opacity={0.3} />}
    <path d="M -26 40 Q -26 6 0 6 Q 26 6 26 40 Z" fill={cc} {...st(2.2)} />
    <circle cx={0} cy={-14} r={18} fill={sk} {...st(2.2)} />
    {sad && <path d="M -6 -6 q 6 -5 12 0" stroke={OUT} strokeWidth={2.5} fill="none" />}
  </g>;
};
// пирамида из людей: уровни появляются по reveal (число уровней)
export const useReveal = (n: number, reveal?: number, revealAt?: number[]) => { const f = useCurrentFrame(); if (!revealAt) return reveal ?? n; let r = 0; for (const a of revealAt) r += Math.max(0, Math.min(1, (f - a) / 10)); return r; };
export const PeoplePyramid: React.FC<{x: number; y: number; levels: number; reveal?: number; revealAt?: number[]; step?: number; s?: number; topGold?: boolean; bottomSad?: boolean}> = ({x, y, levels, reveal: rv, revealAt, step = 64, s = 1, topGold, bottomSad}) => { const reveal = useReveal(levels, rv, revealAt); return (
  <g transform={`translate(${x},${y}) scale(${s})`}>{Array.from({length: levels}).map((_, L) => {
    if (L >= reveal) return null; const n = L + 1; const yy = L * step;
    return <g key={L} opacity={Math.min(1, reveal - L)}>{Array.from({length: n}).map((__, k) => <Token key={k} x={(k - (n - 1) / 2) * 62} y={yy} s={0.9} i={L * 3 + k} sad={bottomSad && L === levels - 1} glow={topGold && L === 0 ? P.gold : undefined} />)}</g>;
  })}</g>
); };
// дерево рекрутинга: от корня вниз, branching детей у каждого
export const RecruitTree: React.FC<{x: number; y: number; depth: number; branching?: number; reveal?: number; revealAt?: number[]; w?: number; dy?: number; neon?: boolean; s?: number}> = ({x, y, depth, branching = 3, reveal: rv, revealAt, w = 1400, dy = 170, neon, s = 1}) => {
  const reveal = useReveal(depth, rv, revealAt);
  const nodes: React.ReactNode[] = []; const lines: React.ReactNode[] = [];
  const rec = (d: number, cx: number, span: number, idx: number) => {
    if (d >= depth) return; const vis = Math.max(0, Math.min(1, reveal - d));
    if (vis > 0) nodes.push(<g key={'n' + d + '-' + idx} opacity={vis}><Token x={cx} y={d * dy} s={Math.max(0.45, 1 - d * 0.18)} i={idx} glow={neon ? P.magenta : undefined} /></g>);
    if (d + 1 < depth) for (let b = 0; b < branching; b++) {
      const nx = cx - span / 2 + (b + 0.5) * (span / branching); const v2 = Math.max(0, Math.min(1, reveal - d - 1));
      if (v2 > 0) lines.push(<line key={'l' + d + '-' + idx + '-' + b} x1={cx} y1={d * dy + 30} x2={cx + (nx - cx) * v2} y2={d * dy + 30 + (dy - 50) * v2} stroke={neon ? P.magenta : P.mist} strokeWidth={2.2} opacity={0.8} />);
      rec(d + 1, nx, span / branching, idx * branching + b + 1);
    }
  };
  rec(0, 0, w, 0);
  return <g transform={`translate(${x},${y}) scale(${s})`}>{lines}{nodes}</g>;
};

export const Hourglass: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame(); const t = (f % 120) / 120;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-90} y={-170} width={180} height={20} rx={6} fill={'#6B4A2E'} {...st()} /><rect x={-90} y={150} width={180} height={20} rx={6} fill={'#6B4A2E'} {...st()} />
    <path d="M -70 -150 L 70 -150 L 10 0 L 70 150 L -70 150 L -10 0 Z" fill={P.ice} opacity={0.6} {...st()} />
    <path d={`M ${-60 * (1 - t)} ${-140 + 130 * t} L ${60 * (1 - t)} ${-140 + 130 * t} L 0 -6 Z`} fill={P.amber} />
    <path d={`M -60 145 L 60 145 L ${50 * t} ${145 - 100 * t} L ${-50 * t} ${145 - 100 * t} Z`} fill={P.amber} />
    <line x1={0} y1={-6} x2={0} y2={145} stroke={P.amber} strokeWidth={2.2} />
  </g>;
};
export const Plane: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = -10}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -200 0 Q -180 -30 0 -30 L 180 -30 Q 230 -20 230 0 Q 230 20 180 24 L -180 24 Q -200 20 -200 0 Z" fill={P.white} {...st(SW)} />
    <path d="M -40 -10 L -120 -120 L -70 -120 L 40 -10 Z" fill={'#D8E0EA'} {...st()} /><path d="M -40 16 L -110 110 L -60 110 L 40 16 Z" fill={'#D8E0EA'} {...st()} />
    <path d="M -180 -10 L -220 -80 L -190 -80 L -140 -20 Z" fill={P.red} {...st()} />
    {Array.from({length: 8}).map((_, i) => <circle key={i} cx={-100 + i * 32} cy={-6} r={7} fill={P.sky} stroke={OUT} strokeWidth={2} />)}
  </g>
);
export const Wanted: React.FC<{x: number; y: number; s?: number; rot?: number; title?: string}> = ({x, y, s = 1, rot = 2, title = 'РАЗЫСКИВАЕТСЯ'}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-230} y={-310} width={460} height={620} fill={P.sepiaLight} {...st(SW)} />
    <text x={0} y={-240} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fitT(title, 400, 56)} fill={P.redDark}>{title}</text>
    <rect x={-150} y={-200} width={300} height={300} fill={'#D9C4A0'} {...st()} />
    <path d="M -60 60 Q -60 -40 0 -40 Q 60 -40 60 60" fill={P.ink} opacity={0.35} /><circle cx={0} cy={-80} r={50} fill={P.ink} opacity={0.35} />
    <text x={0} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={140} fill={P.ink} opacity={0.5}>?</text>
    {[150, 190, 230].map((yy) => <rect key={yy} x={-170} y={yy} width={340} height={14} rx={7} fill={P.sepiaDark} opacity={0.6} />)}
  </g>
);
// международный ответный купон (стилизация)
export const IRC: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-200} y={-120} width={400} height={240} fill={P.sepiaLight} {...st(SW)} />
    <rect x={-180} y={-100} width={360} height={200} fill="none" stroke={P.brick} strokeWidth={2.2} strokeDasharray="12 6" />
    <text x={0} y={-50} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={30} fill={P.brickDark}>COUPON-RÉPONSE</text>
    <text x={0} y={-14} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={30} fill={P.brickDark}>INTERNATIONAL</text>
    <circle cx={110} cy={50} r={40} fill="none" stroke={P.ink} strokeWidth={1.7} opacity={0.5} /><path d="M 70 40 q 40 -20 80 0 M 70 60 q 40 -20 80 0" stroke={P.ink} strokeWidth={1.7} fill="none" opacity={0.5} />
    <rect x={-150} y={30} width={160} height={50} fill={P.sepia} opacity={0.6} />
  </g>
);
// весы: tilt −1..1 (вправо тяжелее при >0)
export const Scales: React.FC<{x: number; y: number; s?: number; tilt?: number; left?: React.ReactNode; right?: React.ReactNode}> = ({x, y, s = 1, tilt = 0, left, right}) => {
  const a = tilt * 18; const dy = Math.sin((a * Math.PI) / 180) * 320;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -120 360 L 120 360 L 30 330 L 10 -40 L -10 -40 L -30 330 Z" fill={P.gold} {...st(SW)} />
    <g transform={`rotate(${a})`}><rect x={-330} y={-60} width={660} height={20} rx={10} fill={P.gold} {...st()} /></g>
    {[[-1, -dy], [1, dy]].map(([d, yy], i) => <g key={i} transform={`translate(${d * 320},${-50 + yy})`}>
      <line x1={0} y1={0} x2={-90} y2={160} stroke={OUT} strokeWidth={2.2} /><line x1={0} y1={0} x2={90} y2={160} stroke={OUT} strokeWidth={2.2} />
      <path d="M -120 160 L 120 160 Q 100 210 0 210 Q -100 210 -120 160 Z" fill={P.gold} {...st()} /><g transform="translate(0,150)">{i ? right : left}</g></g>)}
    <circle cx={0} cy={-50} r={16} fill={P.amber} {...st()} />
  </g>;
};
// стилизованный «билет» компании 90-х (НЕ копия реальных)
export const Ticket: React.FC<{x: number; y: number; s?: number; rot?: number; value?: string}> = ({x, y, s = 1, rot = 0, value = '1000'}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-170} y={-80} width={340} height={160} rx={6} fill={'#D8C8E8'} {...st(SW)} />
    <rect x={-155} y={-65} width={310} height={130} fill="none" stroke={P.violet} strokeWidth={1.7} />
    <circle cx={-90} cy={0} r={46} fill={'#BBA8D6'} stroke={P.violet} strokeWidth={1.7} /><circle cx={-90} cy={-12} r={18} fill={P.violet} opacity={0.6} /><path d="M -120 34 Q -90 6 -60 34" fill={P.violet} opacity={0.6} />
    <text x={50} y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={P.violet}>БИЛЕТ</text>
    <text x={50} y={36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={P.ink}>{value}</text>
  </g>
);
export const Domino: React.FC<{x: number; y: number; fall?: number; at?: number; label?: string; c?: string}> = ({x, y, fall: fl = 0, at, label, c = P.paper}) => { const f = useCurrentFrame(); const fall = at === undefined ? fl : lerp(f, at, at + 12, 0, 1, Easing.in(Easing.quad)); return (
  <g transform={`translate(${x},${y}) rotate(${fall * 75})`}>
    <rect x={-40} y={-240} width={80} height={240} rx={8} fill={c} {...st(SW)} />
    {label && <text x={0} y={-110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={P.ink} transform="rotate(-90,0,-110)">{label}</text>}
  </g>
); };
export const Well: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={240} ry={60} fill={P.ink} {...st(SW)} />
    <path d="M -240 0 L -240 160 Q 0 220 240 160 L 240 0" fill={'#6E6A66'} {...st(SW)} />
    {[0, 1, 2].map((r) => Array.from({length: 6}).map((_, c) => <rect key={r + '-' + c} x={-230 + c * 78 + (r % 2) * 38} y={30 + r * 44} width={70} height={36} fill="none" stroke={OUT} strokeWidth={1.7} opacity={0.5} />))}
    <ellipse cx={0} cy={0} rx={200} ry={44} fill={'#05070C'} />
  </g>
);
// круговая диаграмма: доля p (0..1) акцентом
export const Pie: React.FC<{x: number; y: number; r?: number; p: number; c?: string; base?: string}> = ({x, y, r = 220, p, c = P.red, base = P.mist}) => {
  const a = Math.max(0.0001, Math.min(0.9999, p)) * Math.PI * 2; const ex = Math.sin(a) * r, ey = -Math.cos(a) * r;
  return <g transform={`translate(${x},${y})`}><circle r={r} fill={base} {...st(SW)} />
    <path d={`M 0 0 L 0 ${-r} A ${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${ex} ${ey} Z`} fill={c} {...st(SW)} /></g>;
};
export const Monitor: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode; bg?: string; id?: string}> = ({x, y, s = 1, children, bg = '#0D1B33', id = 'mon'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-420} y={-260} width={840} height={520} rx={20} fill={P.ink} {...st(SW)} />
    <clipPath id={id}><rect x={-395} y={-235} width={790} height={470} rx={8} /></clipPath>
    <g clipPath={`url(#${id})`}><rect x={-395} y={-235} width={790} height={470} fill={bg} />{children}</g>
    <rect x={-60} y={260} width={120} height={70} fill={P.char} {...st()} /><rect x={-160} y={326} width={320} height={22} rx={8} fill={P.char} {...st()} />
  </g>
);
// Современный седан: плавный силуэт, отражения, диски
export const Car: React.FC<{x: number; y: number; s?: number; c?: string; facing?: 1 | -1}> = ({x, y, s = 1, c = '#1E2230', facing = 1}) => {
  const d = mix(c, '#000000', 0.35), l = mix(c, '#FFFFFF', 0.35);
  return <g transform={`translate(${x},${y}) scale(${s * facing},${s})`}>
    <ellipse cx={0} cy={4} rx={280} ry={14} fill="rgba(0,0,0,0.3)" />
    <path d="M -270 -30 Q -272 -70 -230 -78 L -150 -88 Q -100 -150 -10 -152 L 70 -150 Q 130 -146 180 -94 L 245 -82 Q 280 -74 282 -40 L 280 -12 Q 278 0 260 0 L -255 0 Q -272 0 -270 -30 Z" fill={c} stroke={d} strokeWidth={2} />
    <path d="M -132 -90 Q -90 -138 -14 -140 L -14 -92 Z" fill="#9FB6CC" stroke={d} strokeWidth={1.5} />
    <path d="M 2 -140 L 66 -138 Q 118 -134 158 -92 L 2 -92 Z" fill="#9FB6CC" stroke={d} strokeWidth={1.5} />
    <path d="M -120 -96 L -60 -132 L -40 -132 L -100 -96 Z M 20 -100 L 60 -134 L 76 -134 L 36 -100 Z" fill="#fff" opacity={0.35} />
    <path d="M -262 -46 L 270 -46" stroke={l} strokeWidth={2} opacity={0.6} />
    <path d="M -6 -88 L -6 -10" stroke={d} strokeWidth={1.5} />
    <rect x={250} y={-62} width={26} height={10} rx={4} fill="#FFF3C4" /><rect x={-270} y={-60} width={16} height={10} rx={3} fill="#D7263D" />
    {[-165, 170].map((cx) => <g key={cx} transform={`translate(${cx},0)`}><circle r={44} fill="#16181E" /><circle r={28} fill="#AEB6C2" stroke="#5A6070" strokeWidth={2} />{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={0} y1={-6} x2={0} y2={-26} stroke="#6A7280" strokeWidth={5} transform={`rotate(${i * 72})`} />)}<circle r={6} fill="#5A6070" /></g>)}
  </g>;
};
export const CardHouse: React.FC<{x: number; y: number; rows?: number; collapse?: number; s?: number}> = ({x, y, rows = 4, collapse = 0, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>{Array.from({length: rows}).map((_, r) => Array.from({length: rows - r}).map((__, k) => {
    const cx = (k - (rows - r - 1) / 2) * 140; const cy = -r * 170; const fall = Math.max(0, Math.min(1, collapse * 1.6 - (rows - r) * 0.12 + rnd(r * 10 + k) * 0.2));
    return <g key={r + '-' + k} transform={`translate(${cx + fall * (rnd(k + r) - 0.5) * 600},${cy + fall * (r * 170 + 60)}) rotate(${fall * (rnd(k * 3 + r) - 0.5) * 160})`}>
      <path d="M -60 0 L -10 -160 L 0 -160 L -50 0 Z" fill={P.paper} {...st(3.5)} /><path d="M 60 0 L 10 -160 L 0 -160 L 50 0 Z" fill={P.paper} {...st(3.5)} />
      <circle cx={-30} cy={-80} r={6} fill={P.red} /><circle cx={30} cy={-80} r={6} fill={P.ink} /></g>;
  }))}</g>
);
