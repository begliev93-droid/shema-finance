import React from 'react';
import {useCurrentFrame, Easing} from 'remotion';
import {P, FONT} from './pal';
import {rnd, lerp, pop} from '../lib/util';
import {Sky, Skyline, Glow, usePar, Clock} from './sets';
import {fitT, Token} from './props';

// ======================= ep03: локации и схемы =======================
const mixC = (a: string, b: string, k: number) => { const h = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }; const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const Ln = (c: string) => mixC(c, '#1A1C26', 0.5);
const lw = 2;
const T: React.FC<{x: number; y: number; t: string; s?: number; c?: string; a?: 'start' | 'middle' | 'end'; w?: number}> = ({x, y, t, s = 28, c = P.cream, a = 'middle', w = 900}) => <text x={x} y={y} textAnchor={a} fontFamily={FONT} fontWeight={900} fontSize={fitT(t, w, s)} fill={c}>{t}</text>;

// Общежитие: кровать, стол с ноутбуком, полка, окно, гирлянда, плакаты (без брендов)
export const Dorm: React.FC<{night?: boolean}> = ({night = true}) => {
  const f = useCurrentFrame(); const wall = night ? '#2E3446' : '#D8D2C4';
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={wall} />
    <g><clipPath id="drw"><rect x={1260} y={110} width={420} height={420} /></clipPath><g clipPath="url(#drw)"><Sky mood={night ? 'night' : 'cold'} id="drs" /><g transform="translate(0,-300)"><Skyline night={night} y={820} seed={41} lit={0.45} /></g></g><rect x={1260} y={110} width={420} height={420} fill="none" stroke="#E8E4D8" strokeWidth={14} /><line x1={1470} y1={110} x2={1470} y2={530} stroke="#E8E4D8" strokeWidth={8} /></g>
    {/* гирлянда */}
    <path d="M 120 90 Q 600 170 1100 90" fill="none" stroke="#3A3A3A" strokeWidth={2} />{Array.from({length: 14}).map((_, i) => { const x = 140 + i * 68; const y = 90 + Math.sin((i / 13) * Math.PI) * 70; return <circle key={i} cx={x} cy={y + 6} r={7} fill={['#FFD27A', '#FF8A7A', '#9FE3A6', '#8FD3FF'][i % 4]} opacity={night ? 0.7 + 0.3 * Math.sin(f * 0.1 + i) : 0.5} />; })}
    {/* плакаты */}
    <rect x={180} y={200} width={220} height={300} fill="#1D4E89" transform="rotate(-3,290,350)" /><circle cx={290} cy={330} r={60} fill="#F2B84B" opacity={0.8} /><rect x={440} y={230} width={200} height={260} fill="#8E2E3A" transform="rotate(2,540,360)" /><path d="M 470 420 L 540 280 L 610 420 Z" fill="#F3EBDD" opacity={0.7} />
    {/* полка с книгами */}
    <rect x={720} y={330} width={420} height={14} fill="#6B4A32" />{Array.from({length: 12}).map((_, b) => <rect key={b} x={730 + b * 32} y={250 + (b % 3) * 8} width={26} height={80 - (b % 3) * 8} fill={['#2F5E8A', '#8E2E2E', '#3E7A4A', '#C9A33A'][b % 4]} />)}
    <rect x={-400} y={880} width={2720} height={600} fill={night ? '#3A3230' : '#9A7A5A'} /><line x1={-400} y1={880} x2={2320} y2={880} stroke="#1A1C26" strokeWidth={lw} />
    {/* кровать */}
    <g transform="translate(-60,700)"><rect x={0} y={0} width={620} height={90} rx={10} fill="#4A5A7A" stroke={Ln('#4A5A7A')} strokeWidth={lw} /><rect x={0} y={-40} width={150} height={60} rx={20} fill="#E8E4D8" /><path d="M 160 0 Q 400 -30 620 0 L 620 60 L 160 60 Z" fill="#6A7A9A" /><rect x={0} y={90} width={620} height={90} fill="#3A3E48" /></g>
    {/* стол с ноутбуком */}
    <g transform="translate(1250,800)"><rect x={-260} y={-20} width={620} height={28} fill="#7A5A3E" stroke="#3E2A1A" strokeWidth={lw} /><rect x={-240} y={8} width={24} height={170} fill="#5A3E28" /><rect x={316} y={8} width={24} height={170} fill="#5A3E28" />
      <g transform="translate(40,-20)"><path d="M -120 0 L 120 0 L 140 14 L -140 14 Z" fill="#B9BEC8" /><rect x={-110} y={-150} width={220} height={150} rx={6} fill="#2A2E38" /><rect x={-100} y={-140} width={200} height={130} fill="#2F80ED" opacity={0.75} /></g>
      <g transform="translate(260,-20)"><path d="M -24 -50 L 24 -50 L 20 0 L -20 0 Z" fill="#E8E4D8" stroke="#9A8E7A" strokeWidth={2} /></g>
      {night && <Glow x={40} y={-90} r={420} c="#6FB0FF" o={0.25} id="drl" />}</g>
  </g>;
};

// Коридор университета: шкафчики, доска объявлений с листовкой «подработка»
export const UniHall: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#E8E2D2" />
    <rect x={-400} y={-400} width={2720} height={440} fill="#DCD4C0" />
    {Array.from({length: 10}).map((_, i) => <g key={i}><rect x={-200 + i * 250} y={60} width={6} height={10} fill="#BFB6A0" /><rect x={-260 + i * 250} y={40} width={120} height={14} fill="#FFF6D8" opacity={0.9} /></g>)}
    {Array.from({length: 9}).map((_, i) => <g key={i}><rect x={900 + i * 130} y={360} width={124} height={520} fill="#4F7C8A" stroke={Ln('#4F7C8A')} strokeWidth={lw} />{[0, 1, 2].map((k) => <line key={k} x1={920 + i * 130} y1={390 + k * 12} x2={1000 + i * 130} y2={390 + k * 12} stroke={Ln('#4F7C8A')} strokeWidth={2} />)}<rect x={1004 + i * 130} y={600} width={8} height={40} rx={3} fill="#C9D3DE" /></g>)}
    {/* доска объявлений */}
    <g transform="translate(160,240)"><rect x={0} y={0} width={600} height={420} fill="#B8875A" stroke="#6B4A32" strokeWidth={8} />
      {[[30, 30, '#FBF6EC', 'Олимпиада'], [220, 20, '#DDEBF5', 'Расписание'], [410, 40, '#FFE3E0', 'Кружок'], [40, 210, '#FFF6A8', 'ПОДРАБОТКА 5 000/день'], [300, 220, '#FBF6EC', 'Сдам комнату']].map(([x, y, c, t], i) => <g key={i} transform={`translate(${x},${y}) rotate(${(i * 7) % 8 - 4})`}><rect width={i === 3 ? 240 : 160} height={i === 3 ? 170 : 150} fill={c as string} /><text x={10} y={36} fontFamily={FONT} fontWeight={900} fontSize={fitT(t as string, i === 3 ? 220 : 140, 22)} fill={i === 3 ? '#D7263D' : '#3A3E48'}>{t}</text>{i === 3 && <text x={10} y={70} fontFamily={FONT} fontWeight={800} fontSize={16} fill="#3A3E48">нужна только карта</text>}{Array.from({length: 4}).map((_, k) => <rect key={k} x={10} y={90 + k * 16} width={i === 3 ? 200 : 120} height={6} fill="#9AA0A8" opacity={0.6} />)}</g>)}</g>
    <rect x={-400} y={880} width={2720} height={600} fill="#BFB29A" /><line x1={-400} y1={880} x2={2320} y2={880} stroke="#1A1C26" strokeWidth={lw} />
    {Array.from({length: 14}).map((_, i) => <line key={i} x1={-400 + i * 220} y1={880} x2={-900 + i * 300} y2={1480} stroke="#AFA288" strokeWidth={2} />)}
  </g>
);

// Подземный переход: кафель, лампы, банкомат в стене, ступени, ларёк
export const Underpass: React.FC<{atmScreen?: string}> = ({atmScreen = 'Выдача наличных'}) => {
  const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#C9CCC2" />
    {Array.from({length: 30}).map((_, r) => <line key={r} x1={-400} y1={-200 + r * 40} x2={2320} y2={-200 + r * 40} stroke="#B8BBB0" strokeWidth={2} />)}
    {Array.from({length: 60}).map((_, c) => <line key={c} x1={-400 + c * 50} y1={-200} x2={-400 + c * 50} y2={880} stroke="#B8BBB0" strokeWidth={2} />)}
    <rect x={-400} y={-400} width={2720} height={460} fill="#8A8E86" />
    {[200, 700, 1200, 1700].map((x, i) => <g key={x}><rect x={x - 90} y={60} width={180} height={18} fill="#F4F8EC" opacity={0.6 + 0.4 * (i === 2 ? Math.abs(Math.sin(f * 0.7)) > 0.3 ? 1 : 0.2 : 1)} /><Glow x={x} y={160} r={260} c="#F4F8EC" o={0.18} id={'upl' + i} /></g>)}
    {/* банкомат */}
    <g transform="translate(660,560)"><rect x={-170} y={-260} width={340} height={440} rx={10} fill="#BFC6D0" stroke="#6A7280" strokeWidth={lw} /><rect x={-140} y={-230} width={280} height={170} fill="#0B1A2E" /><rect x={-132} y={-222} width={264} height={154} fill="#1E5AA8" /><text x={0} y={-150} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fitT(atmScreen, 240, 24)} fill="#fff">{atmScreen}</text>
      {Array.from({length: 12}).map((_, i) => <rect key={i} x={-110 + (i % 3) * 50} y={-30 + Math.floor(i / 3) * 34} width={42} height={26} rx={4} fill="#E8ECF2" />)}<rect x={60} y={-30} width={80} height={12} rx={3} fill="#1A1C26" /><rect x={-120} y={130} width={240} height={22} rx={5} fill="#2A2E38" />
      <circle cx={0} cy={-246} r={7} fill="#111" /><circle cx={0} cy={-246} r={3} fill="#D7263D" opacity={f % 30 < 15 ? 1 : 0.3} /></g>
    {/* ларёк */}
    <g transform="translate(1500,520)"><rect x={-200} y={-180} width={400} height={360} fill="#5E7A94" stroke="#3E5A74" strokeWidth={lw} /><rect x={-170} y={-150} width={340} height={180} fill="#FFE9B8" opacity={0.9} /><rect x={-200} y={-220} width={400} height={50} fill="#2F5E8A" /><T x={0} y={-184} t="ЦВЕТЫ · КОФЕ" s={30} /></g>
    {/* ступени */}
    {Array.from({length: 6}).map((_, i) => <rect key={i} x={-400 + i * 0} y={880 - i * 0} width={0} height={0} />)}
    <rect x={-400} y={880} width={2720} height={600} fill="#9A9E94" /><line x1={-400} y1={880} x2={2320} y2={880} stroke="#1A1C26" strokeWidth={lw} />
    {Array.from({length: 18}).map((_, i) => <line key={i} x1={-400 + i * 160} y1={880} x2={-1000 + i * 230} y2={1480} stroke="#8A8E84" strokeWidth={2} />)}
  </g>;
};

// Салон машины ночью: лобовое стекло, огни города, руль, приборка; пакет на пассажирском
export const CarNight: React.FC = () => {
  const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#0B0F18" />
    <clipPath id="cnw"><path d="M 140 140 Q 960 60 1780 140 L 1660 620 L 260 620 Z" /></clipPath>
    <g clipPath="url(#cnw)"><Sky mood="night" id="cns" /><g transform="translate(0,-170)"><Skyline night y={820} seed={51} lit={0.55} /></g>
      {Array.from({length: 10}).map((_, i) => { const t = ((f * 0.02 + i / 10) % 1); return <circle key={i} cx={960 + (i % 2 ? 1 : -1) * t * 900} cy={560 + t * 80} r={6 + t * 30} fill={i % 2 ? '#FF4D4D' : '#FFE2A8'} opacity={0.6 * (1 - t)} />; })}</g>
    <path d="M 140 140 Q 960 60 1780 140 L 1660 620 L 260 620 Z" fill="none" stroke="#05070C" strokeWidth={40} />
    <rect x={-400} y={620} width={2720} height={900} fill="#151922" />
    <path d="M -400 640 Q 960 560 2320 640 L 2320 760 L -400 760 Z" fill="#1E232E" />
    {/* руль */}
    <g transform="translate(560,900)"><circle r={230} fill="none" stroke="#0A0C12" strokeWidth={40} /><circle r={230} fill="none" stroke="#2A2E38" strokeWidth={10} /><rect x={-60} y={-30} width={120} height={60} rx={20} fill="#2A2E38" /></g>
    {/* приборка */}
    <g transform="translate(560,700)"><circle cx={-80} r={44} fill="#0E1420" stroke="#3A6AC0" strokeWidth={3} /><circle cx={80} r={44} fill="#0E1420" stroke="#3A6AC0" strokeWidth={3} /><line x1={-80} y1={0} x2={-60} y2={-30} stroke="#FF7A3A" strokeWidth={3} /></g>
    {/* пакет на сиденье */}
    <g transform="translate(1380,880)"><path d="M -110 -120 L 110 -120 L 130 80 L -130 80 Z" fill="#D9C7A4" stroke="#8A7A5A" strokeWidth={lw} /><path d="M -60 -120 Q 0 -180 60 -120" fill="none" stroke="#8A7A5A" strokeWidth={6} />{[0, 1, 2].map((i) => <rect key={i} x={-80 + i * 40} y={-150 + i * 6} width={60} height={30} fill="#7DBE8A" stroke="#3A6E48" strokeWidth={1.4} transform={`rotate(${-10 + i * 8})`} />)}</g>
    <Glow x={560} y={700} r={300} c="#3A6AC0" o={0.12} id="cng" />
  </g>;
};

// Подвал-обменник: кирпич, лампа, ноутбуки, счётная машинка, экран P2P
export const CryptoBasement: React.FC = () => {
  const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#3A2A24" />
    {Array.from({length: 26}).map((_, r) => Array.from({length: 26}).map((__, c) => <rect key={r + '-' + c} x={-400 + c * 120 + (r % 2) * 60} y={-200 + r * 50} width={112} height={44} fill={rnd(r * 31 + c) > 0.5 ? '#5A3A2E' : '#4E3228'} />))}
    <line x1={960} y1={-100} x2={960} y2={120} stroke="#1A1A1A" strokeWidth={3} /><circle cx={960} cy={140} r={24} fill="#FFE2A8" /><Glow x={960} y={300} r={700} c="#FFD27A" o={0.28} id="cbg" />
    <g transform="translate(1320,360)"><rect x={-300} y={-180} width={600} height={340} rx={10} fill="#0B0E14" stroke="#2A2E38" strokeWidth={6} />
      <T x={-270} y={-130} t="P2P · USDT / RUB" s={32} c="#3DDC84" a="start" />{Array.from({length: 5}).map((_, i) => <g key={i}><text x={-270} y={-70 + i * 46} fontFamily="monospace" fontWeight={700} fontSize={26} fill="#C8D4EC">{['Куплю', 'Продам', 'Куплю', 'Куплю', 'Продам'][i]} USDT</text><text x={250} y={-70 + i * 46} textAnchor="end" fontFamily="monospace" fontWeight={700} fontSize={26} fill={i % 2 ? '#FF6B6B' : '#3DDC84'}>{(92 + rnd(i + Math.floor(f / 20)) * 4).toFixed(2)}</text></g>)}</g>
    <rect x={-400} y={760} width={2720} height={60} fill="#5A4636" /><rect x={-400} y={820} width={2720} height={700} fill="#2A1E18" />
    <g transform="translate(560,760)"><path d="M -150 0 L 150 0 L 170 12 L -170 12 Z" fill="#B9BEC8" /><rect x={-140} y={-170} width={280} height={170} rx={6} fill="#2A2E38" /><rect x={-130} y={-160} width={260} height={150} fill="#123A2A" /><T x={0} y={-80} t="₮ → кошелёк" s={30} c="#3DDC84" /></g>
    <g transform="translate(980,760)"><rect x={-90} y={-60} width={180} height={60} rx={8} fill="#2E3440" /><rect x={-70} y={-90} width={140} height={34} fill="#7DBE8A" stroke="#3A6E48" strokeWidth={1.4} transform={`translate(0,${-(f % 10)})`} /><text x={0} y={-22} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={22} fill="#3DDC84">{String(20000 + (f * 1000) % 300000)}</text></g>
  </g>;
};

// Кабинет следователя (настоящий): стол, папки дел, сейф, жалюзи
export const InvestigatorOffice: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#D9D6CC" />
    <g transform="translate(1200,120)"><rect width={520} height={420} fill="#9FB4C8" />{Array.from({length: 14}).map((_, i) => <rect key={i} x={0} y={i * 30} width={520} height={18} fill="#E8E8E2" opacity={0.9} />)}<rect width={520} height={420} fill="none" stroke="#6A7280" strokeWidth={10} /></g>
    <g transform="translate(200,160)"><rect width={420} height={560} fill="#8A8E86" stroke="#5A5E56" strokeWidth={lw} />{[0, 1, 2, 3].map((r) => <g key={r}><rect x={14} y={14 + r * 136} width={392} height={124} fill="#7A7E76" />{Array.from({length: 9}).map((_, b) => <rect key={b} x={24 + b * 42} y={34 + r * 136} width={36} height={96} fill={['#C9A77A', '#B8C8D8', '#D9C7A4'][(b + r) % 3]} />)}</g>)}</g>
    <rect x={-400} y={880} width={2720} height={600} fill="#7A7468" />
  </g>
);
export const InvDesk: React.FC = () => <g><rect x={700} y={780} width={900} height={40} fill="#6B4A32" stroke="#3E2A1A" strokeWidth={lw} /><rect x={740} y={820} width={820} height={260} fill="#5A3E28" />{[0, 1, 2].map((i) => <rect key={i} x={1250 + i * 6} y={740 - i * 14} width={220} height={40} fill={['#C9A77A', '#E8DCC6', '#B8C8D8'][i]} stroke="#8A7A5A" strokeWidth={1.5} />)}<g transform="translate(900,700)"><rect x={-100} y={-70} width={200} height={130} rx={6} fill="#1A1C26" /><rect x={-92} y={-62} width={184} height={114} fill="#2F5E8A" opacity={0.8} /></g></g>;

// Квартира дроповода: темно, кольцевая лампа, два телефона, монитор
export const MaxFlat: React.FC = () => {
  const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#16141E" />
    <g transform="translate(1400,380)"><circle r={130} fill="none" stroke="#FFF2D8" strokeWidth={22} opacity={0.95} /><Glow x={0} y={0} r={420} c="#FFF2D8" o={0.2} id="mfr" /><line x1={0} y1={130} x2={0} y2={500} stroke="#2A2A2E" strokeWidth={8} /></g>
    <g transform="translate(500,520)"><rect x={-260} y={-170} width={520} height={320} rx={10} fill="#0B0E14" stroke="#2A2E38" strokeWidth={6} />{Array.from({length: 8}).map((_, i) => <g key={i}><rect x={-230} y={-140 + i * 36} width={26} height={26} rx={13} fill={['#3E7CB1', '#8E5B7A', '#4A9A7A', '#E0B04A'][i % 4]} /><rect x={-190} y={-134 + i * 36} width={180 + (i * 37) % 120} height={14} rx={7} fill="#C8D4EC" opacity={0.6} />{(i + Math.floor(f / 30)) % 3 === 0 && <circle cx={220} cy={-127 + i * 36} r={9} fill="#3DDC84" />}</g>)}</g>
    <rect x={-400} y={760} width={2720} height={40} fill="#2A2632" /><rect x={-400} y={800} width={2720} height={700} fill="#1E1A26" />
    <Glow x={500} y={520} r={500} c="#5A8AFF" o={0.15} id="mfg" />
  </g>;
};

// ============ СХЕМЫ ============
// «Река денег» (Sankey): колонки этапов, ленты с толщиной ∝ сумме, бегущие купюры. hi — подсветка колонки.
export type RiverStage = {label: string; items: {t: string; v: number; c?: string}[]; note?: string};
export const MoneyRiver: React.FC<{stages: RiverStage[]; at?: number; step?: number; hi?: number; x?: number; y?: number; w?: number; h?: number}> = ({stages, at = 0, step = 14, hi, x = 200, y = 220, w = 1520, h = 640}) => {
  const f = useCurrentFrame(); const n = stages.length; const colW = w / (n - 1); const NW = 26;
  const cols = stages.map((st, ci) => { const k = st.items.length; const gap = k > 6 ? 10 : 36; const tot = st.items.reduce((a, b) => a + b.v, 0);
    const avail = h - gap * (k - 1); const hs = st.items.map((it) => Math.max(14, (it.v / tot) * avail)); const sum = hs.reduce((a, b) => a + b, 0) + gap * (k - 1);
    let yy = y + (h - sum) / 2; return st.items.map((it, ii) => { const node = {x: x + ci * colW, y: yy, hh: hs[ii], it}; yy += hs[ii] + gap; return node; }); });
  const ribbon = (ax: number, ay1: number, ay2: number, bx: number, by1: number, by2: number) => { const mx = (ax + bx) / 2; return `M ${ax} ${ay1} C ${mx} ${ay1} ${mx} ${by1} ${bx} ${by1} L ${bx} ${by2} C ${mx} ${by2} ${mx} ${ay2} ${ax} ${ay2} Z`; };
  const out: React.ReactNode[] = [];
  for (let ci = 0; ci < n - 1; ci++) {
    const A = cols[ci], B = cols[ci + 1]; const k = Math.max(0, Math.min(1, (f - at - ci * step) / step)); if (k <= 0) continue;
    const clipId = `rv${ci}-${Math.round(x)}`; const ax = A[0].x + NW / 2, bx = B[0].x - NW / 2;
    out.push(<clipPath key={'c' + ci} id={clipId}><rect x={ax} y={-200} width={(bx - ax) * k + 2} height={1600} /></clipPath>);
    const bands: React.ReactNode[] = []; const pts: {x1: number; y1: number; x2: number; y2: number; c: string}[] = [];
    if (A.length === 1) { const a = A[0]; const tot = B.reduce((s2, b) => s2 + b.it.v, 0); let off = a.y;
      B.forEach((b, bi) => { const ah = a.hh * (b.it.v / tot); bands.push(<path key={bi} d={ribbon(ax, off, off + ah, bx, b.y, b.y + b.hh)} fill={b.it.c ?? a.it.c ?? '#3DDC84'} opacity={0.32} />); pts.push({x1: ax, y1: off + ah / 2, x2: bx, y2: b.y + b.hh / 2, c: b.it.c ?? '#3DDC84'}); off += ah; }); }
    else if (B.length === 1) { const b = B[0]; const tot = A.reduce((s2, a) => s2 + a.it.v, 0); let off = b.y;
      A.forEach((a, ai) => { const bh = b.hh * (a.it.v / tot); bands.push(<path key={ai} d={ribbon(ax, a.y, a.y + a.hh, bx, off, off + bh)} fill={b.it.c ?? '#3DDC84'} opacity={0.32} />); pts.push({x1: ax, y1: a.y + a.hh / 2, x2: bx, y2: off + bh / 2, c: b.it.c ?? '#3DDC84'}); off += bh; }); }
    else { const per = A.length / B.length; B.forEach((b, bi) => { const grp = A.filter((_, ai) => Math.floor(ai / per) === bi); const tot = grp.reduce((s2, a) => s2 + a.it.v, 0); let off = b.y;
      grp.forEach((a, gi) => { const bh = b.hh * (a.it.v / tot); bands.push(<path key={bi + '-' + gi} d={ribbon(ax, a.y, a.y + a.hh, bx, off, off + bh)} fill={b.it.c ?? '#3DDC84'} opacity={0.32} />); pts.push({x1: ax, y1: a.y + a.hh / 2, x2: bx, y2: off + bh / 2, c: b.it.c ?? '#3DDC84'}); off += bh; }); }); }
    out.push(<g key={'b' + ci} clipPath={`url(#${clipId})`}>{bands}</g>);
    if (k >= 1) pts.forEach((p, pi) => { if (pts.length > 6 && pi % 2) return; const t = ((f * 0.018 + pi * 0.137) % 1); const e = 3 * t * t - 2 * t * t * t;
      out.push(<rect key={'p' + ci + '-' + pi} x={p.x1 + (p.x2 - p.x1) * t - 13} y={p.y1 + (p.y2 - p.y1) * e - 8} width={26} height={16} rx={3} fill="#7DBE8A" stroke="#3A6E48" strokeWidth={1.2} />); });
  }
  return <g>{out}{cols.map((col, ci) => { if (f < at + (ci - 1) * step && ci > 0) return null; const st = stages[ci]; const dim = hi !== undefined && hi !== ci;
    const many = col.length > 4;
    return <g key={ci} opacity={dim ? 0.4 : 1}>
      <T x={col[0].x} y={y - 46} t={st.label} s={34} c={hi === ci ? P.coral : P.amber} w={colW - 10} />
      {col.map((c, k2) => <rect key={k2} x={c.x - NW / 2} y={c.y} width={NW} height={c.hh} rx={6} fill={c.it.c ?? '#3DDC84'} />)}
      {many ? <T x={col[0].x} y={y + h + 50} t={st.note ?? `${col.length} × ${col[0].it.t}`} s={28} c={P.cream} w={colW - 10} />
        : col.map((c, k2) => <T key={'t' + k2} x={c.x} y={c.y + c.hh + 34} t={c.it.t} s={28} c={P.cream} w={colW - 10} />)}
      {!many && st.note && <T x={col[0].x} y={y + h + 50} t={st.note} s={24} c={P.mist} w={colW - 10} />}
    </g>; })}</g>;
};
// Сеть «дроповод → дропы»: часть узлов гаснет (X), на их месте появляются новые
export const DropNet: React.FC<{n?: number; burn?: boolean; x?: number; y?: number; r?: number; label?: string}> = ({n = 18, burn, x = 960, y = 560, r = 360, label = 'ДРОПОВОД'}) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y})`}>
    {Array.from({length: n}).map((_, i) => { const a = (i / n) * Math.PI * 2; const rr = r * (0.75 + 0.25 * ((i * 7) % 3) / 2); const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.8;
      const cyc = burn ? ((f + i * 23) % 120) / 120 : 0; const dead = burn && cyc > 0.55 && cyc < 0.8; const op = burn ? (cyc > 0.8 ? (cyc - 0.8) / 0.2 : 1) : Math.min(1, Math.max(0, (f - i * 2) / 8));
      return <g key={i} opacity={op}><line x1={0} y1={0} x2={px} y2={py} stroke={dead ? '#D7263D' : '#5A8AFF'} strokeWidth={3} opacity={0.5} /><Token x={px} y={py} s={0.8} i={i} sad={dead} />{dead && <path d={`M ${px - 22} ${py - 30} L ${px + 22} ${py + 14} M ${px + 22} ${py - 30} L ${px - 22} ${py + 14}`} stroke="#D7263D" strokeWidth={7} />}</g>; })}
    <circle r={78} fill="#2A0E16" stroke="#D7263D" strokeWidth={5} /><T x={0} y={10} t={label} s={26} />
  </g>;
};

// Столбчатая диаграмма с подписями и анимацией роста
export const Bars: React.FC<{data: {t: string; v: number; c: string; label?: string}[]; x?: number; y?: number; w?: number; h?: number; at?: number; note?: string}> = ({data, x = 220, y = 200, w = 1480, h = 620, at = 0, note}) => {
  const f = useCurrentFrame(); const max = Math.max(...data.map((d) => d.v)); const bw = w / data.length;
  return <g>{data.map((d, i) => { const k = lerp(f, at + i * 8, at + i * 8 + 18, 0, 1, Easing.out(Easing.cubic)); const bh = (d.v / max) * h * k;
    return <g key={i}><rect x={x + i * bw + bw * 0.15} y={y + h - bh} width={bw * 0.7} height={bh} rx={10} fill={d.c} /><T x={x + i * bw + bw / 2} y={y + h - bh - 16} t={d.label ?? `${Math.round(d.v * k)}%`} s={44} c={d.c} w={bw * 0.9} /><T x={x + i * bw + bw / 2} y={y + h + 50} t={d.t} s={30} c={P.cream} w={bw * 0.95} /></g>; })}
    <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke={P.mist} strokeWidth={3} />{note && <T x={x + w / 2} y={y + h + 110} t={note} s={26} c={P.mist} />}</g>;
};
// Шкала риска
export const RiskMeter: React.FC<{v: number; x?: number; y?: number; w?: number; label?: string; at?: number}> = ({v, x = 360, y = 540, w = 1200, label = 'РИСК', at = 0}) => {
  const f = useCurrentFrame(); const k = lerp(f, at, at + 24, 0, v, Easing.out(Easing.cubic));
  return <g transform={`translate(${x},${y})`}><defs><linearGradient id="rmg" x1="0" x2="1"><stop offset="0" stopColor="#3DDC84" /><stop offset="0.5" stopColor="#FFB020" /><stop offset="1" stopColor="#D7263D" /></linearGradient></defs>
    <rect x={0} y={-20} width={w} height={40} rx={20} fill="url(#rmg)" /><g transform={`translate(${w * k},0)`}><path d="M 0 -30 L -20 -64 L 20 -64 Z" fill={P.cream} /><circle r={26} fill={P.cream} stroke="#1A1C26" strokeWidth={4} /></g>
    <T x={-30} y={12} t={label} s={36} c={P.cream} a="end" /></g>;
};
// Таймлайн недели
export const Week: React.FC<{active: number; x?: number; y?: number; labels?: string[]}> = ({active, x = 160, y = 120, labels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']}) => (
  <g transform={`translate(${x},${y})`}><line x1={0} y1={0} x2={1600} y2={0} stroke={P.mist} strokeWidth={4} opacity={0.6} />
    {labels.map((t, i) => { const on = i === active, past = i < active; return <g key={i} transform={`translate(${i * (1600 / 6)},0)`}><circle r={on ? 30 : 18} fill={on ? (i === 6 ? P.coral : P.amber) : past ? P.mist : '#2A3242'} stroke="#0E1726" strokeWidth={4} /><T x={0} y={on ? 74 : 60} t={`День ${i + 1}`} s={on ? 30 : 22} c={on ? P.cream : P.mist} /></g>; })}</g>
);
// Упрощённая карта мира + пульсирующие точки
export const WorldMap: React.FC<{dots?: [number, number][]}> = ({dots = [[930, 330], [870, 360], [1010, 300], [1500, 420], [520, 380], [600, 640], [1300, 700]]}) => {
  const f = useCurrentFrame();
  const land = ['M 260 260 Q 420 180 640 230 Q 700 320 620 420 Q 520 470 420 420 Q 300 380 260 260 Z', 'M 560 500 Q 640 480 680 560 Q 700 700 620 820 Q 560 760 560 640 Z', 'M 840 220 Q 1000 160 1120 230 Q 1100 300 1000 320 Q 900 330 840 280 Z', 'M 880 360 Q 1020 340 1080 420 Q 1080 600 980 700 Q 900 620 880 480 Z', 'M 1120 200 Q 1400 140 1640 240 Q 1700 380 1520 440 Q 1300 460 1160 380 Z', 'M 1460 640 Q 1580 600 1660 660 Q 1640 740 1520 740 Q 1450 700 1460 640 Z'];
  return <g><rect x={-400} y={-400} width={2720} height={1880} fill="#0B1424" />
    {Array.from({length: 40}).map((_, i) => <line key={i} x1={-200 + i * 60} y1={-200} x2={-200 + i * 60} y2={1300} stroke="#1A2A44" strokeWidth={1} />)}
    {land.map((d, i) => <path key={i} d={d} fill="#1E3456" stroke="#3A5A86" strokeWidth={2} />)}
    {dots.map(([x, y], i) => { const t = ((f + i * 13) % 50) / 50; return <g key={i}><circle cx={x} cy={y} r={10 + t * 40} fill="none" stroke={P.coral} strokeWidth={3} opacity={1 - t} /><circle cx={x} cy={y} r={9} fill={P.coral} /></g>; })}</g>;
};
// Вид с камеры банкомата: ч/б, REC, таймкод, рамка распознавания
export const CamFeed: React.FC<{children: React.ReactNode; stamp?: string}> = ({children, stamp = '14.03 21:47:12'}) => {
  const f = useCurrentFrame();
  return <g><defs><filter id="bw"><feColorMatrix type="saturate" values="0" /></filter></defs>
    <g filter="url(#bw)">{children}</g>
    {Array.from({length: 54}).map((_, i) => <line key={i} x1={0} y1={i * 20 + (f % 20)} x2={1920} y2={i * 20 + (f % 20)} stroke="#fff" strokeOpacity={0.05} strokeWidth={2} />)}
    <circle cx={90} cy={80} r={14} fill="#FF3B3B" opacity={f % 30 < 15 ? 1 : 0.2} /><text x={120} y={92} fontFamily="monospace" fontWeight={700} fontSize={34} fill="#fff">REC  CAM-03</text>
    <text x={1830} y={1030} textAnchor="end" fontFamily="monospace" fontWeight={700} fontSize={34} fill="#fff">{stamp}</text>
    {[[40, 40], [1880, 40], [40, 1040], [1880, 1040]].map(([x, y], i) => <path key={i} d={`M ${x} ${y + (y < 500 ? 60 : -60)} L ${x} ${y} L ${x + (x < 500 ? 60 : -60)} ${y}`} fill="none" stroke="#fff" strokeWidth={4} />)}
  </g>;
};
// Чат в телефоне (мессенджер): шапка с «Куратором», сообщения появляются по at
export const ChatUI: React.FC<{title?: string; msgs: {t: string; me?: boolean; at?: number}[]; dark?: boolean}> = ({title = 'Куратор', msgs, dark}) => {
  const f = useCurrentFrame(); let y = -230;
  return <g><rect x={-148} y={-316} width={296} height={632} fill={dark ? '#0E1520' : '#DCE8F2'} />
    <rect x={-148} y={-316} width={296} height={66} fill={dark ? '#18222E' : '#5A8AB4'} /><circle cx={-112} cy={-283} r={20} fill="#2A2E38" /><text x={-84} y={-276} fontFamily={FONT} fontWeight={900} fontSize={20} fill="#fff">{title}</text><text x={-84} y={-258} fontFamily={FONT} fontWeight={700} fontSize={13} fill="#C8D8EC">в сети</text>
    {msgs.map((m, i) => { if (f < (m.at ?? 0)) return null; const words = m.t.split(' '); const lines: string[] = []; let cur = ''; for (const w of words) { if ((cur + ' ' + w).trim().length > 22) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; } if (cur.trim()) lines.push(cur.trim());
      const hh = lines.length * 22 + 18; const yy = y; y += hh + 12; const k = pop(f, m.at ?? 0, 8);
      return <g key={i} transform={`translate(0,${yy}) scale(${Math.min(1, k)})`}><rect x={m.me ? -20 : -136} y={0} width={156} height={hh} rx={14} fill={m.me ? '#2F80ED' : (dark ? '#1E2A3A' : '#fff')} />{lines.map((l, k2) => <text key={k2} x={m.me ? -10 : -126} y={24 + k2 * 22} fontFamily={FONT} fontWeight={800} fontSize={15} fill={m.me ? '#fff' : (dark ? '#E8ECF2' : '#1A1C26')}>{l}</text>)}</g>; })}
  </g>;
};
// Пост-объявление в канале
export const AdPost: React.FC<{t: string; sub?: string; c?: string}> = ({t, sub = 'Без опыта · нужна только карта', c = '#2F80ED'}) => <g>
  <rect x={-148} y={-316} width={296} height={632} fill="#DCE8F2" /><rect x={-148} y={-316} width={296} height={66} fill="#5A8AB4" /><text x={-130} y={-276} fontFamily={FONT} fontWeight={900} fontSize={18} fill="#fff">Работа для студентов</text>
  <g transform="translate(0,-110)"><rect x={-136} y={-110} width={272} height={260} rx={16} fill="#fff" /><rect x={-136} y={-110} width={272} height={90} rx={16} fill={c} /><text x={0} y={-54} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fitT(t, 250, 30)} fill="#fff">{t}</text>
    <text x={-120} y={20} fontFamily={FONT} fontWeight={800} fontSize={16} fill="#1A1C26">{sub}</text><rect x={-120} y={50} width={220} height={10} rx={5} fill="#C8D0DC" /><rect x={-120} y={74} width={180} height={10} rx={5} fill="#C8D0DC" /><rect x={-80} y={100} width={160} height={36} rx={18} fill={c} /><text x={0} y={124} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={16} fill="#fff">Написать</text></g></g>;
