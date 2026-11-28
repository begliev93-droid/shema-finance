import React from 'react';
import {useCurrentFrame} from 'remotion';
import {P, OUT, SW, MOOD, Mood, FONT} from './pal';
import {rnd} from '../lib/util';
import {useShot} from '../lib/ctx';

// Параллакс: смещение слоя за весь кадр (k — глубина: 0 дальний, 1 ближний)
export const usePar = (k: number, amp = 60) => { const f = useCurrentFrame(); const {dur} = useShot(); return -(f / Math.max(1, dur)) * amp * k; };

export const Sky: React.FC<{mood: Mood; id?: string}> = ({mood, id = 'sky'}) => {
  const m = MOOD[mood]; const gid = `${id}-${mood}`;
  return <g><defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={m[0]} /><stop offset="1" stopColor={m[1]} /></linearGradient></defs>
    <rect x={-400} y={-400} width={2720} height={1880} fill={`url(#${gid})`} /></g>;
};
export const Glow: React.FC<{x: number; y: number; r: number; c: string; o?: number; id: string}> = ({x, y, r, c, o = 0.5, id}) => (
  <g><defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#${id})`} /></g>
);

// Городской силуэт в 3 слоя с окнами
export const Skyline: React.FC<{night?: boolean; y?: number; tint?: string; seed?: number; lit?: number}> = ({night, y = 820, tint, seed = 1, lit = 0.5}) => {
  const layers = [
    {k: 0.2, c: tint ?? (night ? '#1B2A48' : '#9FB3CC'), h: [260, 520], w: [80, 160], n: 22},
    {k: 0.5, c: night ? '#14213A' : '#7890AE', h: [200, 440], w: [90, 170], n: 18},
    {k: 0.9, c: night ? '#0D1628' : '#56708F', h: [120, 330], w: [110, 200], n: 14},
  ];
  return <g>{layers.map((L, li) => {
    const dx = usePar(L.k, 80);
    let x = -300; const out: React.ReactNode[] = [];
    for (let i = 0; i < L.n * 2 && x < 2300; i++) {
      const r1 = rnd(seed * 100 + li * 37 + i), r2 = rnd(seed * 200 + li * 53 + i);
      const w = L.w[0] + r1 * (L.w[1] - L.w[0]); const h = L.h[0] + r2 * (L.h[1] - L.h[0]);
      out.push(<g key={i}>
        <rect x={x} y={y - h} width={w} height={h + 400} fill={L.c} stroke={li === 2 ? OUT : 'none'} strokeWidth={li === 2 ? 3 : 0} />
        {r1 > 0.7 && <rect x={x + w / 2 - 4} y={y - h - 60} width={8} height={60} fill={L.c} />}
        {li > 0 && Array.from({length: Math.floor(h / 34)}).map((_, row) => Array.from({length: Math.floor(w / 26)}).map((__, col) => {
          const on = rnd(i * 131 + row * 17 + col * 7 + li) < (night ? lit : 0.15);
          return <rect key={row + '-' + col} x={x + 10 + col * 26} y={y - h + 16 + row * 34} width={12} height={18} fill={on ? (night ? '#FFD27A' : '#DCEBFA') : 'rgba(0,0,0,0.18)'} opacity={on ? 0.9 : 0.6} />;
        }))}
      </g>);
      x += w + 6;
    }
    return <g key={li} transform={`translate(${dx},0)`}>{out}</g>;
  })}</g>;
};

export const Ground: React.FC<{y?: number; c?: string; line?: string}> = ({y = 900, c = '#3A3F4A', line}) => (
  <g><rect x={-400} y={y} width={2720} height={800} fill={c} /><line x1={-400} y1={y} x2={2320} y2={y} stroke={OUT} strokeWidth={SW} />{line && <line x1={-400} y1={y + 70} x2={2320} y2={y + 70} stroke={line} strokeWidth={3.3} strokeDasharray="60 50" />}</g>
);

// Часы (закладка эпизода): время в часах и минутах, tick — идут ли
export const Clock: React.FC<{x: number; y: number; r?: number; h?: number; m?: number; tick?: boolean; face?: string}> = ({x, y, r = 60, h = 9, m = 0, tick, face = P.paper}) => {
  const f = useCurrentFrame(); const mm = m + (tick ? f / 30 : 0);
  const ma = (mm / 60) * 360; const ha = ((h % 12) / 12) * 360 + mm / 2;
  return <g transform={`translate(${x},${y})`}>
    <circle r={r + 8} fill={P.char} stroke={OUT} strokeWidth={SW} /><circle r={r} fill={face} stroke={OUT} strokeWidth={1.7} />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-r + 6} x2={0} y2={-r + (i % 3 ? 12 : 18)} stroke={OUT} strokeWidth={i % 3 ? 3 : 5} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={OUT} strokeWidth={3.9} strokeLinecap="round" transform={`rotate(${ha})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={OUT} strokeWidth={2.2} strokeLinecap="round" transform={`rotate(${ma})`} />
    <circle r={6} fill={P.coral} stroke={OUT} strokeWidth={2} />
  </g>;
};

// Фасад офиса фирмы-пирамиды: дверь, вывеска, часы над входом, листок на двери
export const OfficeFront: React.FC<{mood?: Mood; note?: boolean; sign?: string; clock?: [number, number]; lit?: boolean; doorOpen?: boolean}> = ({mood = 'warm', note, sign = 'ФИНАНС-ГАРАНТ', clock = [9, 0], lit = true, doorOpen}) => {
  const cold = mood === 'cold' || mood === 'night';
  return <g>
    <Sky mood={mood} id="of" />
    <Skyline y={620} seed={3} night={mood === 'night'} />
    {/* здание */}
    <rect x={260} y={140} width={1400} height={800} fill={cold ? '#7A8496' : '#E9DCC4'} stroke={OUT} strokeWidth={SW} />
    {Array.from({length: 5}).map((_, i) => <rect key={i} x={300 + i * 270} y={180} width={200} height={150} fill={cold ? '#5A6B82' : '#A9C7DA'} stroke={OUT} strokeWidth={2.2} />)}
    <rect x={260} y={380} width={1400} height={22} fill={cold ? '#5E6778' : '#CDBB9A'} stroke={OUT} strokeWidth={2.2} />
    {/* вывеска */}
    <rect x={620} y={420} width={680} height={96} rx={10} fill={cold ? '#3A4252' : P.navy} stroke={OUT} strokeWidth={SW} />
    <text x={960} y={486} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={cold ? '#8A93A6' : P.amber} letterSpacing={4}>{sign}</text>
    {/* витрины */}
    <rect x={320} y={560} width={360} height={300} fill={lit && !cold ? '#FFE9B8' : '#4A5568'} stroke={OUT} strokeWidth={SW} />
    <rect x={1240} y={560} width={360} height={300} fill={lit && !cold ? '#FFE9B8' : '#4A5568'} stroke={OUT} strokeWidth={SW} />
    {lit && !cold && <g opacity={0.9}><polyline points="360,800 430,760 500,780 570,700 640,640" fill="none" stroke={P.emerald} strokeWidth={10} strokeLinecap="round" /><text x={1420} y={740} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={88} fill={P.emerald}>+30%</text></g>}
    {/* дверь */}
    <rect x={800} y={560} width={320} height={380} fill={P.char} stroke={OUT} strokeWidth={SW} />
    {!doorOpen && <><rect x={824} y={584} width={272} height={340} fill={cold ? '#2E3440' : '#5A6B82'} stroke={OUT} strokeWidth={2.2} /><rect x={1060} y={740} width={16} height={60} rx={6} fill={P.gold} stroke={OUT} strokeWidth={1.7} /></>}
    {note && <g transform="translate(960,700) rotate(-3)"><rect x={-90} y={-60} width={180} height={124} fill={P.paper} stroke={OUT} strokeWidth={1.7} />
      <text x={0} y={-16} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.ink}>ЗАКРЫТО</text>
      <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={17} fill={P.ink}>на санитарный</text>
      <text x={0} y={36} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={17} fill={P.ink}>день</text>
      <rect x={-12} y={-70} width={24} height={18} fill={P.amber} opacity={0.7} /></g>}
    <Clock x={960} y={330} r={50} h={clock[0]} m={clock[1]} />
    <Ground y={940} c={cold ? '#4A5260' : '#B8A88E'} />
  </g>;
};

// Бостон 1920-х: кирпич, трамвай, фонари, сепия
export const Boston: React.FC<{y?: number; sign?: string; tram?: boolean; queue?: boolean}> = ({y = 900, sign = 'SECURITIES EXCHANGE CO.', tram}) => {
  const f = useCurrentFrame(); const dx = usePar(0.6, 70);
  return <g>
    <Sky mood="sepia" id="bos" />
    <g transform={`translate(${dx * 0.3},0)`}>{Array.from({length: 7}).map((_, i) => <rect key={i} x={-200 + i * 330} y={260 + rnd(i) * 120} width={300} height={700} fill="#C9A47E" stroke={P.sepiaDark} strokeWidth={1.7} opacity={0.6} />)}</g>
    <g transform={`translate(${dx},0)`}>
      {Array.from({length: 5}).map((_, i) => { const x = -160 + i * 460; const top = 170 + rnd(i + 4) * 90; return <g key={i}>
        <rect x={x} y={top} width={430} height={y - top} fill={i % 2 ? P.brick : '#B5683F'} stroke={OUT} strokeWidth={SW} />
        {Array.from({length: Math.floor((y - top - 260) / 120)}).map((_, r) => [0, 1, 2].map((c) => <g key={r + '-' + c}><rect x={x + 40 + c * 130} y={top + 40 + r * 120} width={90} height={80} fill={'#3D4A5A'} stroke={OUT} strokeWidth={1.7} /><rect x={x + 34 + c * 130} y={top + 118 + r * 120} width={102} height={10} fill={P.sepiaLight} stroke={OUT} strokeWidth={2} /></g>))}
        <rect x={x + 20} y={y - 220} width={390} height={220} fill={'#5A3A28'} stroke={OUT} strokeWidth={2.2} />
        <rect x={x + 40} y={y - 200} width={170} height={190} fill={'#E8D3A0'} stroke={OUT} strokeWidth={1.7} opacity={0.85} />
      </g>; })}
      <rect x={760} y={y - 300} width={620} height={70} fill={P.ink} stroke={P.gold} strokeWidth={2.2} />
      <text x={1070} y={y - 252} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={38} fill={P.gold}>{sign}</text>
      {[200, 1100, 1900].map((x, i) => <g key={i}><line x1={x} y1={y} x2={x} y2={y - 330} stroke={OUT} strokeWidth={12} /><circle cx={x} cy={y - 340} r={22} fill={'#FFE3A0'} stroke={OUT} strokeWidth={2.2} /></g>)}
    </g>
    {tram && <g transform={`translate(${-500 + (f * 6) % 3000},${y - 40})`}><rect x={0} y={-220} width={460} height={200} rx={20} fill={'#7A2E2E'} stroke={OUT} strokeWidth={SW} />{[0, 1, 2, 3].map((i) => <rect key={i} x={30 + i * 105} y={-195} width={80} height={80} fill={'#E8D3A0'} stroke={OUT} strokeWidth={1.7} />)}<line x1={230} y1={-220} x2={300} y2={-400} stroke={OUT} strokeWidth={2.8} /><circle cx={90} cy={-10} r={24} fill={P.ink} /><circle cx={370} cy={-10} r={24} fill={P.ink} /></g>}
    <Ground y={y} c={'#8C7A64'} />
    <rect x={-400} y={y} width={2720} height={14} fill={'#6E5E4A'} />
  </g>;
};

// Студия-инфографика: тёмно-синяя сетка с мягким светом
export const Studio: React.FC<{mood?: Mood; grid?: boolean}> = ({mood = 'studio', grid = true}) => {
  const m = MOOD[mood];
  return <g><Sky mood={mood} id="st" />
    {grid && <g opacity={0.12}>{Array.from({length: 40}).map((_, i) => <line key={'v' + i} x1={-200 + i * 60} y1={-200} x2={-200 + i * 60} y2={1300} stroke={P.white} strokeWidth={1.5} />)}
      {Array.from({length: 26}).map((_, i) => <line key={'h' + i} x1={-200} y1={-200 + i * 60} x2={2200} y2={-200 + i * 60} stroke={P.white} strokeWidth={1.5} />)}</g>}
    <Glow x={960} y={480} r={900} c={m[2]} o={0.16} id={'stg' + mood} />
  </g>;
};

// Комната 90-х: обои, ковёр на стене, ЭЛТ-телевизор
export const Room90: React.FC<{children?: React.ReactNode; tvOn?: boolean}> = ({children, tvOn = true}) => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={'#C9B98A'} />
    {Array.from({length: 30}).map((_, i) => <path key={i} d={`M ${-200 + i * 80} -100 q 20 40 0 80 q -20 40 0 80 q 20 40 0 80 q -20 40 0 80 q 20 40 0 80 q -20 40 0 80 q 20 40 0 80 q -20 40 0 80 q 20 40 0 80 q -20 40 0 80 q 20 40 0 80 q -20 40 0 80 q 20 40 0 80 q -20 40 0 80`} fill="none" stroke={'#A8955E'} strokeWidth={2.2} />)}
    {/* ковёр на стене */}
    <rect x={1240} y={120} width={560} height={420} fill={'#8C2A2A'} stroke={OUT} strokeWidth={SW} />
    <rect x={1270} y={150} width={500} height={360} fill="none" stroke={'#E0B04A'} strokeWidth={4.4} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${1520} ${210 + i * 90} l 60 40 l -60 40 l -60 -40 z`} fill={'#2F5E7A'} stroke={'#E0B04A'} strokeWidth={2.2} />)}
    <rect x={-400} y={860} width={2720} height={600} fill={'#7A5A3A'} /><line x1={-400} y1={860} x2={2320} y2={860} stroke={OUT} strokeWidth={SW} />
    {/* тумба и ТВ */}
    <rect x={300} y={640} width={640} height={240} fill={'#6B4A2E'} stroke={OUT} strokeWidth={SW} />
    <TVSet x={620} y={470} on={tvOn}>{children}</TVSet>
  </g>
);
export const TVSet: React.FC<{x: number; y: number; on?: boolean; s?: number; children?: React.ReactNode}> = ({x, y, on = true, s = 1, children}) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-260} y={-200} width={520} height={380} rx={40} fill={'#3A3A40'} stroke={OUT} strokeWidth={SW} />
    <rect x={-220} y={-165} width={380} height={300} rx={50} fill={on ? '#2A6E8A' : '#1E2228'} stroke={OUT} strokeWidth={2.8} />
    <clipPath id="tvclip"><rect x={-220} y={-165} width={380} height={300} rx={50} /></clipPath>
    <g clipPath="url(#tvclip)">{on && <g transform="translate(-30,-15) scale(0.2)">{children}</g>}
      {on && Array.from({length: 30}).map((_, i) => <line key={i} x1={-220} x2={160} y1={-165 + i * 10 + (f % 10)} y2={-165 + i * 10 + (f % 10)} stroke="#fff" strokeOpacity={0.06} strokeWidth={1.7} />)}</g>
    <circle cx={210} cy={-100} r={18} fill={P.mist} stroke={OUT} strokeWidth={2.2} /><circle cx={210} cy={-40} r={18} fill={P.mist} stroke={OUT} strokeWidth={2.2} />
    <line x1={-40} y1={-200} x2={-120} y2={-330} stroke={OUT} strokeWidth={3.3} /><line x1={40} y1={-200} x2={130} y2={-320} stroke={OUT} strokeWidth={3.3} />
  </g>;
};

// Кабинет на Манхэттене: окно со скайлайном, стол, кресло
export const ManhattanOffice: React.FC<{night?: boolean; red?: boolean}> = ({night = true, red}) => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={red ? '#3A1520' : '#1C2436'} />
    <g><clipPath id="mwin"><rect x={160} y={80} width={1600} height={700} /></clipPath>
      <g clipPath="url(#mwin)"><Sky mood={red ? 'danger' : 'night'} id="mo" /><Skyline night={night} y={800} seed={7} lit={0.55} /></g>
      <rect x={160} y={80} width={1600} height={700} fill="none" stroke={OUT} strokeWidth={14} />
      {[560, 960, 1360].map((x) => <line key={x} x1={x} y1={80} x2={x} y2={780} stroke={OUT} strokeWidth={10} />)}</g>
    <rect x={-400} y={780} width={2720} height={700} fill={red ? '#2A0E16' : '#2A2230'} /><line x1={-400} y1={780} x2={2320} y2={780} stroke={OUT} strokeWidth={SW} />
    <ellipse cx={960} cy={1010} rx={760} ry={90} fill={'#5A2E2E'} opacity={0.6} />
  </g>
);
export const Desk: React.FC<{x: number; y: number; w?: number; c?: string; lamp?: boolean; monitor?: React.ReactNode; papers?: boolean}> = ({x, y, w = 700, c = '#5A3A28', lamp, monitor, papers}) => (
  <g transform={`translate(${x},${y})`}>
    {monitor && <g transform="translate(0,-170)"><rect x={-150} y={-110} width={300} height={190} rx={10} fill={P.ink} stroke={OUT} strokeWidth={SW} /><g transform="translate(0,-15)">{monitor}</g><rect x={-20} y={80} width={40} height={50} fill={P.char} stroke={OUT} strokeWidth={2.2} /></g>}
    {lamp && <g transform={`translate(${-w * 0.36},-40)`}><line x1={0} y1={0} x2={30} y2={-110} stroke={OUT} strokeWidth={4.4} /><path d="M 0 -110 L 70 -110 L 50 -150 L 20 -150 Z" fill={P.emerald} stroke={OUT} strokeWidth={2.2} /><Glow x={35} y={-60} r={160} c={'#FFE3A0'} o={0.35} id={'lamp' + x} /></g>}
    {papers && <g>{[0, 1, 2].map((i) => <rect key={i} x={w * 0.12 + i * 14} y={-30 - i * 8} width={150} height={26} fill={P.paper} stroke={OUT} strokeWidth={1.7} transform={`rotate(${-4 + i * 3})`} />)}</g>}
    <rect x={-w / 2} y={-40} width={w} height={44} rx={6} fill={c} stroke={OUT} strokeWidth={SW} />
    <rect x={-w / 2 + 30} y={4} width={w - 60} height={190} fill={c} stroke={OUT} strokeWidth={SW} opacity={0.92} />
  </g>
);

// Неоновая сцена с экраном и толпой
export const Stage: React.FC<{screen?: React.ReactNode; flash?: boolean}> = ({screen, flash}) => {
  const f = useCurrentFrame();
  return <g>
    <Sky mood="neon" id="stg" />
    {[-1, 1].map((d) => <path key={d} d={`M ${960 + d * 700} -100 L ${960 + d * 300} 900 L ${960 + d * 500} 900 Z`} fill={P.lav} opacity={0.12 + 0.05 * Math.sin(f * 0.1 + d)} />)}
    <rect x={460} y={110} width={1000} height={520} rx={14} fill={'#0A0820'} stroke={P.magenta} strokeWidth={4.4} />
    <g transform="translate(960,370)">{screen}</g>
    <rect x={200} y={700} width={1520} height={60} fill={'#2A1A4A'} stroke={OUT} strokeWidth={SW} />
    <rect x={200} y={760} width={1520} height={30} fill={P.magenta} opacity={0.6} />
    {flash && Array.from({length: 8}).map((_, i) => { const on = (Math.floor(f / 4) + i * 3) % 7 === 0; return on ? <circle key={i} cx={240 + rnd(i) * 1440} cy={880 + rnd(i + 3) * 120} r={30} fill="#fff" opacity={0.8} /> : null; })}
  </g>;
};
// головы зрителей в зале (силуэты)
export const Audience: React.FC<{y?: number; n?: number; c?: string; seed?: number}> = ({y = 1000, n = 22, c = '#0A0718', seed = 2}) => {
  const f = useCurrentFrame();
  return <g>{Array.from({length: n * 2}).map((_, i) => { const row = i % 2; const x = -100 + (Math.floor(i / 2) + row * 0.5) * (2120 / n) + rnd(i + seed) * 20; const yy = y + row * 70 + Math.sin(f * 0.15 + i) * 3;
    return <g key={i} fill={row ? '#000' : c} stroke={P.magenta} strokeOpacity={0.4} strokeWidth={2}><circle cx={x} cy={yy - 60} r={34 + rnd(i) * 6} /><rect x={x - 54} y={yy - 30} width={108} height={160} rx={46} /></g>; })}</g>;
};

// Кухня вечером
export const Kitchen: React.FC<{night?: boolean}> = ({night = true}) => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={night ? '#3A3448' : '#E8DCC6'} />
    <rect x={1180} y={140} width={460} height={420} fill={night ? '#0E1726' : '#BFE0F2'} stroke={OUT} strokeWidth={SW} />
    <clipPath id="kwin"><rect x={1180} y={140} width={460} height={420} /></clipPath>{night && <g clipPath="url(#kwin)"><Skyline night y={560} seed={11} lit={0.4} /></g>}
    <rect x={1180} y={140} width={460} height={420} fill="none" stroke={OUT} strokeWidth={14} /><line x1={1410} y1={140} x2={1410} y2={560} stroke={OUT} strokeWidth={10} />
    <rect x={-400} y={620} width={1400} height={30} fill={'#7A5A3A'} stroke={OUT} strokeWidth={2.2} />
    {Array.from({length: 4}).map((_, i) => <rect key={i} x={-120 + i * 260} y={180} width={220} height={260} fill={night ? '#5A4A3A' : '#C9A47E'} stroke={OUT} strokeWidth={2.2} />)}
    <rect x={-400} y={880} width={2720} height={600} fill={night ? '#2A2430' : '#B8A88E'} /><line x1={-400} y1={880} x2={2320} y2={880} stroke={OUT} strokeWidth={SW} />
    <line x1={960} y1={-100} x2={960} y2={240} stroke={OUT} strokeWidth={2.2} /><path d="M 880 240 L 1040 240 L 1000 190 L 920 190 Z" fill={P.amber} stroke={OUT} strokeWidth={2.2} />
    <Glow x={960} y={420} r={520} c={'#FFD27A'} o={night ? 0.32 : 0.12} id="kglow" />
  </g>
);

// Средиземноморский городок (Албания-90-е, обобщённо)
export const Town: React.FC<{dark?: boolean; smoke?: boolean}> = ({dark, smoke}) => {
  const f = useCurrentFrame(); const dx = usePar(0.5, 50);
  return <g>
    <Sky mood={dark ? 'danger' : 'med'} id="town" />
    <path d="M -400 620 L 0 380 L 300 520 L 700 300 L 1100 500 L 1500 340 L 1900 520 L 2320 400 L 2320 900 L -400 900 Z" fill={dark ? '#3A1E26' : '#9AA06A'} stroke={OUT} strokeWidth={2.2} />
    <g transform={`translate(${dx},0)`}>{Array.from({length: 9}).map((_, i) => { const x = -200 + i * 270; const h = 180 + rnd(i + 20) * 120; const y = 880;
      return <g key={i}><rect x={x} y={y - h} width={230} height={h} fill={dark ? '#5A4A4A' : (i % 2 ? '#EADBC0' : '#E4CBA4')} stroke={OUT} strokeWidth={2.2} />
        <path d={`M ${x - 16} ${y - h} L ${x + 115} ${y - h - 70} L ${x + 246} ${y - h} Z`} fill={dark ? '#4A2A2A' : P.terracotta} stroke={OUT} strokeWidth={2.2} />
        <rect x={x + 30} y={y - h + 40} width={50} height={60} fill={dark ? '#FF7A3A' : '#5A6B82'} stroke={OUT} strokeWidth={1.7} opacity={dark ? 0.8 : 1} />
        <rect x={x + 140} y={y - 110} width={60} height={110} fill={'#6B4A2E'} stroke={OUT} strokeWidth={1.7} /></g>; })}</g>
    {smoke && Array.from({length: 8}).map((_, i) => { const t = ((f + i * 20) % 160) / 160; return <circle key={i} cx={300 + i * 200 + t * 80} cy={600 - t * 500} r={60 + t * 140} fill="#2A2228" opacity={0.5 * (1 - t)} />; })}
    <Ground y={880} c={dark ? '#2A2228' : '#B8A27A'} />
  </g>;
};

// Длинный коридор в перспективе (тюрьма / суд / банк)
export const Corridor: React.FC<{c?: string; light?: string; bars?: boolean}> = ({c = '#5A6070', light = '#E8EEF6', bars}) => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={c} />
    <path d="M -400 -400 L 860 460 L 1060 460 L 2320 -400 Z" fill={'rgba(255,255,255,0.08)'} />
    <path d="M -400 1480 L 860 620 L 1060 620 L 2320 1480 Z" fill={'rgba(0,0,0,0.3)'} />
    <rect x={860} y={460} width={200} height={160} fill={light} stroke={OUT} strokeWidth={2.2} />
    {Array.from({length: 7}).map((_, i) => { const t = (i + 1) / 8; const xl = -400 + (860 + 400) * t; const xr = 2320 - (2320 - 1060) * t; const yt = -400 + 860 * t; const yb = 1480 - 860 * t; const w = 80 * (1 - t) + 10;
      return <g key={i}><rect x={xl} y={yt + (yb - yt) * 0.1} width={w} height={(yb - yt) * 0.8} fill={bars ? 'none' : '#3A4050'} stroke={OUT} strokeWidth={1.7} />
        <rect x={xr - w} y={yt + (yb - yt) * 0.1} width={w} height={(yb - yt) * 0.8} fill={bars ? 'none' : '#3A4050'} stroke={OUT} strokeWidth={1.7} />
        <rect x={xl + (xr - xl) / 2 - 60 * (1 - t)} y={yt - 4} width={120 * (1 - t) + 10} height={10} fill={light} opacity={0.8} /></g>; })}
    {bars && Array.from({length: 16}).map((_, i) => <line key={i} x1={-300 + i * 160} y1={-400} x2={-300 + i * 160} y2={1480} stroke={OUT} strokeWidth={20} opacity={0} />)}
  </g>
);

// Редакция 1920-х
export const Newsroom: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={'#B89A72'} />
    <rect x={-400} y={-400} width={2720} height={600} fill={'#A88A62'} />
    {[200, 760, 1320].map((x) => <g key={x}><rect x={x} y={120} width={400} height={300} fill={'#E9D8B0'} stroke={OUT} strokeWidth={SW} /><line x1={x + 200} y1={120} x2={x + 200} y2={420} stroke={OUT} strokeWidth={3.3} /><line x1={x} y1={270} x2={x + 400} y2={270} stroke={OUT} strokeWidth={3.3} /></g>)}
    <rect x={-400} y={860} width={2720} height={600} fill={'#6E5236'} /><line x1={-400} y1={860} x2={2320} y2={860} stroke={OUT} strokeWidth={SW} />
  </g>
);
export const Typewriter: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-60} y={-150 - (f % 8 < 4 ? 4 : 0)} width={120} height={100} fill={P.paper} stroke={OUT} strokeWidth={1.7} />
    <rect x={-130} y={-60} width={260} height={40} rx={10} fill={P.char} stroke={OUT} strokeWidth={SW} />
    <path d="M -150 -20 L 150 -20 L 130 60 L -130 60 Z" fill={'#2A2A30'} stroke={OUT} strokeWidth={SW} />
    {Array.from({length: 3}).map((_, r) => Array.from({length: 8}).map((__, c) => <circle key={r + '-' + c} cx={-98 + c * 28 + r * 8} cy={0 + r * 18} r={9} fill={(f >> 2) % 24 === r * 8 + c ? P.amber : P.cream} stroke={OUT} strokeWidth={2} />))}
  </g>;
};
