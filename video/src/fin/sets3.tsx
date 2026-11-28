import React from 'react';
import {useCurrentFrame, Easing} from 'remotion';
import {P, FONT} from './pal';
import {rnd, lerp, pop} from '../lib/util';
import {Sky, Skyline, Glow, usePar, Clock} from './sets';
import {fitT} from './props';

// ======================= Локации v3 (ep02): телефонное мошенничество =======================
const mixC = (a: string, b: string, k: number) => { const h = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }; const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const Ln = (c: string) => mixC(c, '#1A1C26', 0.5);
const lw = 2;

// Кухня Нины: гарнитур, холодильник с магнитами, окно, часы, стол с чайником и чашкой
export const KitchenN: React.FC<{night?: boolean; clock?: [number, number]; tick?: boolean}> = ({night, clock = [10, 0], tick}) => {
  const wall = night ? '#3A3448' : '#EFE3CF'; const tile = night ? '#463E54' : '#E2D3BA';
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={wall} />
    <rect x={-400} y={440} width={2720} height={190} fill={tile} />
    {Array.from({length: 40}).map((_, c) => <line key={c} x1={-300 + c * 70} y1={440} x2={-300 + c * 70} y2={630} stroke={mixC(tile, '#000', 0.12)} strokeWidth={1.5} />)}
    {[0, 1, 2].map((r) => <line key={r} x1={-400} y1={440 + r * 63} x2={2320} y2={440 + r * 63} stroke={mixC(tile, '#000', 0.12)} strokeWidth={1.5} />)}
    {/* верхние шкафы */}
    {[0, 1, 2, 3].map((i) => <g key={i}><rect x={-120 + i * 250} y={130} width={240} height={290} rx={6} fill={night ? '#5A4E62' : '#B9D0C8'} stroke={Ln('#B9D0C8')} strokeWidth={lw} /><rect x={-20 + i * 250} y={260} width={40} height={8} rx={4} fill="#8A8A8A" /></g>)}
    {/* окно */}
    <g><clipPath id="knw"><rect x={1120} y={120} width={480} height={420} /></clipPath><g clipPath="url(#knw)"><Sky mood={night ? 'night' : 'cold'} id="knws" /><g transform="translate(0,-280)"><Skyline night={night} y={820} seed={21} lit={0.5} /></g></g>
      <rect x={1120} y={120} width={480} height={420} fill="none" stroke="#F4F0E6" strokeWidth={16} /><line x1={1360} y1={120} x2={1360} y2={540} stroke="#F4F0E6" strokeWidth={10} />
      <path d="M 1100 110 Q 1150 300 1110 560 L 1170 560 Q 1190 300 1150 110 Z M 1620 110 Q 1570 300 1610 560 L 1550 560 Q 1530 300 1570 110 Z" fill="#C9705A" opacity={0.85} /><rect x={1090} y={100} width={540} height={14} rx={6} fill="#8A6A4A" /></g>
    <Clock x={900} y={230} r={58} h={clock[0]} m={clock[1]} tick={tick} />
    {/* холодильник */}
    <g transform="translate(1760,170)"><rect x={0} y={0} width={300} height={720} rx={18} fill="#ECEEF0" stroke="#9AA0A8" strokeWidth={lw} /><line x1={0} y1={270} x2={300} y2={270} stroke="#9AA0A8" strokeWidth={lw} /><rect x={26} y={120} width={10} height={100} rx={4} fill="#9AA0A8" /><rect x={26} y={320} width={10} height={140} rx={4} fill="#9AA0A8" />{[['#D7263D', 90, 60], ['#2F80ED', 160, 110], ['#F2B84B', 210, 70]].map(([c, x, y], i) => <rect key={i} x={x as number} y={y as number} width={34} height={26} rx={5} fill={c as string} />)}<rect x={70} y={330} width={120} height={90} fill="#FBF6EC" transform="rotate(-4,130,375)" /></g>
    {/* столешница */}
    <rect x={-400} y={630} width={1460} height={40} fill="#C9B79A" stroke={Ln('#C9B79A')} strokeWidth={lw} />
    <rect x={-400} y={670} width={1460} height={260} fill={night ? '#4A3E56' : '#9FBDB3'} stroke={Ln('#9FBDB3')} strokeWidth={lw} />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-380 + i * 290} y={690} width={270} height={220} rx={6} fill="none" stroke={Ln('#9FBDB3')} strokeWidth={1.5} />)}
    <g transform="translate(320,560)"><path d="M -60 70 Q -70 0 0 -10 Q 70 0 60 70 Z" fill="#E8E8EC" stroke="#8A8E98" strokeWidth={lw} /><path d="M 60 20 q 40 0 50 -40" fill="none" stroke="#8A8E98" strokeWidth={8} /><rect x={-12} y={-24} width={24} height={14} rx={4} fill="#2E3440" /></g>
    <rect x={-400} y={930} width={2720} height={550} fill={night ? '#2A2430' : '#B8A48A'} /><line x1={-400} y1={930} x2={2320} y2={930} stroke="#1A1C26" strokeWidth={lw} />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={-400 + i * 260} y1={930} x2={-800 + i * 330} y2={1480} stroke={night ? '#3A3240' : '#A8947A'} strokeWidth={2} />)}
    <Glow x={1360} y={360} r={700} c={night ? '#7FA0FF' : '#FFF2D0'} o={night ? 0.12 : 0.25} id="kng" />
  </g>;
};
// Кухонный стол на переднем плане (после персонажей): скатерть, чашка, телефон
export const KitchenTable: React.FC<{x?: number; phone?: boolean; cup?: boolean}> = ({x = 960, phone, cup = true}) => (
  <g transform={`translate(${x},0)`}>
    <path d="M -420 880 L 420 880 L 460 1080 L -460 1080 Z" fill="#F4EAD8" stroke="#B8AA92" strokeWidth={lw} />
    {Array.from({length: 9}).map((_, i) => <line key={i} x1={-400 + i * 100} y1={880} x2={-440 + i * 110} y2={1080} stroke="#D9A0A0" strokeWidth={3} opacity={0.5} />)}
    {cup && <g transform="translate(-220,890)"><path d="M -26 -40 L 26 -40 L 20 0 L -20 0 Z" fill="#FBF6EC" stroke="#9A8E7A" strokeWidth={2} /><path d="M 24 -32 q 18 0 18 12 q 0 12 -20 12" fill="none" stroke="#9A8E7A" strokeWidth={4} /><ellipse cx={0} cy={0} rx={40} ry={8} fill="#E8DCC6" stroke="#9A8E7A" strokeWidth={1.5} /></g>}
    {phone && <g transform="translate(120,900) rotate(-8)"><rect x={-40} y={-18} width={80} height={36} rx={8} fill="#1A1C26" /><rect x={-34} y={-13} width={68} height={26} rx={5} fill="#2F80ED" /></g>}
  </g>
);

// Колл-центр мошенников: полутёмный зал, ряды столов, гарнитуры, доска с планом
export const CallCenter: React.FC<{board?: boolean}> = ({board = true}) => {
  const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#121722" />
    {/* бетонная стена и трубы */}
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={-400 + i * 240} y={-200} width={236} height={760} fill={i % 2 ? '#1A2030' : '#182030'} />)}
    <rect x={-400} y={40} width={2720} height={14} fill="#2A3242" /><rect x={-400} y={64} width={2720} height={8} fill="#2A3242" />
    {[300, 960, 1620].map((x) => <g key={x}><rect x={x - 90} y={110} width={180} height={10} fill="#C8E0FF" opacity={0.9} /><path d={`M ${x - 90} 120 L ${x - 260} 900 L ${x + 260} 900 L ${x + 90} 120 Z`} fill="#BFD6FF" opacity={0.05} /></g>)}
    {board && <g transform="translate(1250,170)"><rect x={0} y={0} width={560} height={320} rx={8} fill="#E8ECF2" stroke="#6A7280" strokeWidth={lw} />
      <text x={24} y={52} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#1A1C26">ПЛАН НА ДЕНЬ</text>
      {[['Звонков', '300'], ['Дозвонов', '40'], ['Успех', '1–2']].map(([a, b], i) => <g key={i}><text x={24} y={110 + i * 62} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#3A3E48">{a}</text><text x={520} y={110 + i * 62} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={36} fill={i === 2 ? '#D7263D' : '#2F5E8A'}>{b}</text><line x1={24} y1={124 + i * 62} x2={536} y2={124 + i * 62} stroke="#B8BEC8" strokeWidth={1.5} /></g>)}
      <path d="M 380 290 q 40 -30 80 -10 q 30 15 60 -20" fill="none" stroke="#2F80ED" strokeWidth={3} /></g>}
    {/* ряды столов с мониторами */}
    {[0, 1].map((r) => Array.from({length: 6}).map((_, i) => { const x = -60 + i * 380 + r * 190; const y = 640 + r * 180; const sc = 0.85 + r * 0.25;
      return <g key={r + '-' + i} transform={`translate(${x},${y}) scale(${sc})`}><rect x={-120} y={-118} width={110} height={76} rx={4} fill="#0B0E14" /><rect x={-114} y={-112} width={98} height={64} fill={(i + r) % 3 ? '#1E4A7A' : '#7A2E2E'} opacity={0.85} />{Array.from({length: 4}).map((_, k) => <rect key={k} x={-108} y={-104 + k * 14} width={60 + ((i * 7 + k * 13) % 30)} height={6} fill="#C8E0FF" opacity={0.5} />)}
        <rect x={10} y={-118} width={110} height={76} rx={4} fill="#0B0E14" /><rect x={16} y={-112} width={98} height={64} fill="#1E4A7A" opacity={0.85} />
        <rect x={-160} y={-40} width={320} height={16} fill="#3A4252" /><rect x={-150} y={-24} width={300} height={140} fill="#262E3E" /></g>; }))}
    <rect x={-400} y={1010} width={2720} height={500} fill="#0E121A" />
    <Glow x={960} y={500} r={900} c="#5A8AFF" o={0.08 + 0.02 * Math.sin(f * 0.1)} id="ccg" />
  </g>;
};

// Фальшивый «кабинет следователя» для видеозвонка; reveal 0..1 — камера отъезжает и видно, что это декорация
export const FakeOffice: React.FC<{reveal?: number}> = ({reveal = 0}) => {
  const k = reveal; const sc = 1 - 0.45 * k;
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={k > 0 ? '#2A2622' : '#5A4632'} />
    {k > 0 && <g opacity={Math.min(1, k * 1.6)}>
      {/* съёмный павильон: штатив-свет, кабели, фанера */}
      <g transform="translate(240,700)"><line x1={0} y1={0} x2={-60} y2={300} stroke="#1A1A1A" strokeWidth={8} /><line x1={0} y1={0} x2={60} y2={300} stroke="#1A1A1A" strokeWidth={8} /><line x1={0} y1={0} x2={0} y2={-420} stroke="#1A1A1A" strokeWidth={8} /><rect x={-80} y={-520} width={160} height={110} rx={8} fill="#2A2A2E" /><rect x={-66} y={-506} width={132} height={82} fill="#FFF6D8" /></g>
      <g transform="translate(1700,760)"><line x1={0} y1={0} x2={-50} y2={260} stroke="#1A1A1A" strokeWidth={8} /><line x1={0} y1={0} x2={50} y2={260} stroke="#1A1A1A" strokeWidth={8} /><rect x={-60} y={-60} width={120} height={70} rx={10} fill="#1A1A1E" /><circle cx={0} cy={-25} r={22} fill="#3A6AC0" /></g>
      <path d="M 300 1000 Q 600 1060 900 1010 T 1500 1040" fill="none" stroke="#111" strokeWidth={6} />
      <rect x={-400} y={960} width={2720} height={520} fill="#1E1A16" />
    </g>}
    <g transform={`translate(960,540) scale(${sc}) translate(-960,-540)`}>
      <rect x={0} y={0} width={1920} height={1080} fill="#6E5640" />
      {Array.from({length: 10}).map((_, i) => <rect key={i} x={i * 192} y={0} width={186} height={700} fill="#7A5E46" stroke="#5A4230" strokeWidth={2} />)}
      {/* условный флаг (без реальной символики) */}
      <g transform="translate(1500,90)"><line x1={0} y1={0} x2={0} y2={620} stroke="#C9A33A" strokeWidth={8} /><path d="M 0 10 L 230 30 L 230 270 L 0 250 Z" fill="#1E3A6A" /><path d="M 0 10 L 230 30 L 230 52 L 0 32 Z" fill="#C9A33A" /><circle cx={115} cy={145} r={44} fill="none" stroke="#C9A33A" strokeWidth={6} /><path d="M 95 160 L 115 115 L 135 160 Z" fill="#C9A33A" /></g>
      <g transform="translate(560,170)"><circle r={90} fill="#C9A33A" opacity={0.85} /><circle r={70} fill="none" stroke="#7A5A1E" strokeWidth={4} /><path d="M -30 20 L 0 -40 L 30 20 Z" fill="#7A5A1E" /></g>
      <rect x={0} y={700} width={1920} height={380} fill="#4A3624" /><rect x={300} y={720} width={1320} height={60} fill="#2E2014" />
      {k > 0 && <rect x={0} y={0} width={1920} height={1080} fill="none" stroke="#8A6A4A" strokeWidth={14} />}
    </g>
  </g>;
};

// Банкомат ночью на улице: козырёк, экран, клавиатура, картоприёмник, отражение
export const ATMNight: React.FC<{screen?: string; sub?: string}> = ({screen = 'Внесение наличных', sub = 'Вставьте купюры'}) => {
  const f = useCurrentFrame();
  return <g>
    <Sky mood="night" id="atms" />
    <g transform="translate(0,-120)"><Skyline night y={820} seed={31} lit={0.35} /></g>
    <rect x={-400} y={700} width={2720} height={800} fill="#1E2230" />
    {/* стена здания */}
    <rect x={560} y={120} width={800} height={830} fill="#3A3E4A" stroke="#22252E" strokeWidth={lw} />
    {Array.from({length: 8}).map((_, r) => <line key={r} x1={560} y1={160 + r * 100} x2={1360} y2={160 + r * 100} stroke="#30343E" strokeWidth={2} />)}
    <rect x={600} y={150} width={720} height={70} rx={8} fill="#2F5E8A" /><text x={960} y={198} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#fff" letterSpacing={6}>БАНКОМАТ 24</text>
    <g transform="translate(960,560)">
      <rect x={-250} y={-300} width={500} height={620} rx={16} fill="#BFC6D0" stroke="#6A7280" strokeWidth={lw} />
      <rect x={-210} y={-260} width={420} height={250} rx={8} fill="#0B1A2E" />
      <rect x={-200} y={-250} width={400} height={230} fill="#1E5AA8" />
      <text x={0} y={-170} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fitT(screen, 360, 30)} fill="#fff">{screen}</text>
      <text x={0} y={-120} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={fitT(sub, 360, 24)} fill="#BFE0FF">{sub}</text>
      <rect x={-80} y={-80} width={160} height={40} rx={8} fill="#3DDC84" opacity={0.5 + 0.5 * Math.abs(Math.sin(f * 0.15))} />
      {Array.from({length: 12}).map((_, i) => <rect key={i} x={-150 + (i % 3) * 70} y={20 + Math.floor(i / 3) * 44} width={60} height={34} rx={5} fill={i === 9 ? '#D7263D' : i === 11 ? '#3DDC84' : '#E8ECF2'} stroke="#8A9098" strokeWidth={1.5} />)}
      <rect x={110} y={20} width={110} height={16} rx={4} fill="#1A1C26" /><rect x={110} y={70} width={110} height={40} rx={6} fill="#1A1C26" />
      <rect x={-200} y={230} width={400} height={30} rx={6} fill="#2A2E38" />
    </g>
    <Glow x={960} y={480} r={460} c="#6FB0FF" o={0.25} id="atmg" />
    <rect x={-400} y={950} width={2720} height={530} fill="#16181F" /><line x1={-400} y1={950} x2={2320} y2={950} stroke="#0A0B10" strokeWidth={lw} />
    {Array.from({length: 10}).map((_, i) => <ellipse key={i} cx={-200 + i * 260} cy={1010} rx={90} ry={8} fill="#6FB0FF" opacity={0.06} />)}
  </g>;
};

// Подъезд: дверь квартиры с номером, глазок, коврик, лестница, тусклая лампа
export const Stairwell: React.FC<{open?: number}> = ({open = 0}) => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#6E7A6A" />
    <rect x={-400} y={480} width={2720} height={500} fill="#4E5A4C" />
    <line x1={-400} y1={480} x2={2320} y2={480} stroke="#3A4438" strokeWidth={4} />
    {Array.from({length: 6}).map((_, i) => <rect key={i} x={1300 + i * 90} y={860 - i * 70} width={600} height={70} fill="#8A8A80" stroke="#5A5A50" strokeWidth={lw} />)}
    <line x1={1290} y1={420} x2={1820} y2={20} stroke="#3A3A34" strokeWidth={8} />
    {/* дверь */}
    <rect x={520} y={120} width={440} height={860} fill="#3E2E22" stroke="#22180F" strokeWidth={lw} />
    <g transform={`translate(540,140)`}><path d={`M 0 0 L ${400 - open * 260} ${open * 30} L ${400 - open * 260} ${820 - open * 30} L 0 820 Z`} fill="#6B4A32" stroke="#3E2A1A" strokeWidth={lw} />
      {open < 0.3 && <g><rect x={40} y={60} width={320} height={300} rx={6} fill="none" stroke="#4E3422" strokeWidth={3} /><rect x={40} y={420} width={320} height={340} rx={6} fill="none" stroke="#4E3422" strokeWidth={3} /><circle cx={200} cy={250} r={8} fill="#1A1A1A" /><text x={200} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#C9A33A">47</text><rect x={330} y={420} width={20} height={70} rx={8} fill="#C9A33A" /></g>}</g>
    {open > 0 && <rect x={540 + (400 - open * 260)} y={140} width={open * 260} height={820} fill="#FFE2A8" opacity={0.5} />}
    <rect x={560} y={960} width={360} height={30} rx={6} fill="#7A3A2A" />
    <line x1={960} y1={-100} x2={960} y2={60} stroke="#2A2A2A" strokeWidth={3} /><circle cx={960} cy={80} r={24} fill="#FFF2C8" /><Glow x={960} y={200} r={500} c="#FFF2C8" o={0.22} id="swg" />
    <rect x={-400} y={980} width={2720} height={500} fill="#5A5A50" />
  </g>
);

// Квартира Виктора Сергеевича: чертежи на стенах, модель самолёта, книжный шкаф, письменный стол с лампой
export const ViktorRoom: React.FC<{night?: boolean}> = ({night}) => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={night ? '#2E3440' : '#D9D4C6'} />
    {[[160, 130, 380, 260], [600, 110, 300, 210], [600, 360, 300, 170]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#1D4E89" stroke="#E8E4D8" strokeWidth={10} />
      <g stroke="#DDEBFF" strokeWidth={2} fill="none" opacity={0.85}>{i === 0 ? <><path d={`M ${x + 40} ${y + 140} L ${x + 330} ${y + 120} L ${x + 340} ${y + 140} L ${x + 40} ${y + 160} Z`} /><path d={`M ${x + 160} ${y + 140} L ${x + 230} ${y + 40} L ${x + 260} ${y + 40} L ${x + 210} ${y + 140}`} /><path d={`M ${x + 160} ${y + 150} L ${x + 230} ${y + 230} L ${x + 260} ${y + 230} L ${x + 210} ${y + 150}`} /></> :
        <>{Array.from({length: 5}).map((_, k) => <line key={k} x1={x + 20} y1={y + 30 + k * (h - 40) / 5} x2={x + w - 20} y2={y + 30 + k * (h - 40) / 5} strokeDasharray="8 6" />)}<circle cx={x + w / 2} cy={y + h / 2} r={Math.min(w, h) * 0.25} /></>}</g></g>)}
    {/* книжный шкаф */}
    <g transform="translate(1080,80)"><rect x={0} y={0} width={420} height={800} fill="#6B4A32" stroke="#3E2A1A" strokeWidth={lw} />{[0, 1, 2, 3].map((r) => <g key={r}><rect x={14} y={20 + r * 190} width={392} height={170} fill="#4E3424" />{Array.from({length: 11}).map((_, b) => <rect key={b} x={24 + b * 34} y={40 + r * 190 + (b % 3) * 6} width={28} height={150 - (b % 3) * 6} fill={['#8E2E2E', '#2F5E8A', '#3E7A4A', '#C9A33A', '#5A4A7A'][(b + r) % 5]} />)}</g>)}</g>
    {/* модель самолёта на полке */}
    <g transform="translate(1720,330)"><rect x={-120} y={40} width={240} height={14} fill="#6B4A32" /><path d="M -110 0 L 110 -10 Q 130 -6 110 4 L -110 10 Z" fill="#E8ECF2" stroke="#8A9098" strokeWidth={1.5} /><path d="M -10 0 L -60 -70 L -40 -70 L 30 -2 Z M -10 6 L -60 70 L -40 70 L 30 8 Z" fill="#C8D0DC" stroke="#8A9098" strokeWidth={1.5} /><path d="M -100 -2 L -125 -40 L -110 -40 L -80 -4 Z" fill="#B0303A" /><line x1={0} y1={10} x2={0} y2={40} stroke="#6B4A32" strokeWidth={4} /></g>
    <rect x={-400} y={880} width={2720} height={600} fill={night ? '#252830' : '#8A7058'} /><line x1={-400} y1={880} x2={2320} y2={880} stroke="#1A1C26" strokeWidth={lw} />
    <ellipse cx={700} cy={1020} rx={520} ry={70} fill="#7A3E3A" opacity={0.45} />
  </g>
);
export const ViktorDesk: React.FC = () => <g><rect x={1450} y={820} width={560} height={30} fill="#6B4A32" stroke="#3E2A1A" strokeWidth={lw} /><rect x={1480} y={850} width={30} height={220} fill="#4E3424" /><rect x={1950} y={850} width={30} height={220} fill="#4E3424" /><g transform="translate(1560,820)"><line x1={0} y1={0} x2={30} y2={-120} stroke="#2A2E38" strokeWidth={6} /><path d="M 10 -120 L 80 -120 L 60 -160 L 30 -160 Z" fill="#2E6A4A" /><Glow x={50} y={-60} r={200} c="#FFE2A8" o={0.3} id="vdl" /></g><rect x={1700} y={806} width={160} height={16} fill="#FBF6EC" transform="rotate(-5,1780,814)" /></g>;

// Окошко кассира в банке: крупный план, стекло, сотрудница по ту сторону
export const TellerWindow: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#E8E2D6" />
    <rect x={-400} y={-400} width={2720} height={460} fill="#DCD3C2" />
    <rect x={200} y={120} width={1520} height={560} fill="#F4F0E8" />
    <g>{children}</g>
    <rect x={200} y={120} width={1520} height={560} fill="#DDEBF5" opacity={0.28} />
    <path d="M 200 120 L 700 120 L 200 600 Z" fill="#fff" opacity={0.18} />
    <rect x={200} y={120} width={1520} height={560} fill="none" stroke="#8AA0B4" strokeWidth={8} />
    <rect x={760} y={600} width={400} height={80} rx={10} fill="#C9D3DE" stroke="#8AA0B4" strokeWidth={4} />
    <rect x={-400} y={680} width={2720} height={60} fill="#5E7A94" /><rect x={-400} y={740} width={2720} height={740} fill="#4E6A84" />
    <rect x={1300} y={180} width={300} height={60} rx={6} fill="#2E3440" /><text x={1450} y={222} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#9FE3A6">ОКНО 3</text>
  </g>
);

// Отделение полиции (настоящее): стол дежурного, компьютер, стенд с объявлениями
export const PoliceStation: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#D8DDE4" />
    <rect x={-400} y={-400} width={2720} height={500} fill="#C8CED8" />
    <rect x={-400} y={560} width={2720} height={20} fill="#2F4A6A" />
    <g transform="translate(240,160)"><rect width={420} height={340} fill="#C9A77A" stroke="#8A6A4A" strokeWidth={lw} />{Array.from({length: 6}).map((_, i) => <rect key={i} x={20 + (i % 3) * 132} y={20 + Math.floor(i / 3) * 160} width={118} height={140} fill="#FBF6EC" transform={`rotate(${(i * 7) % 6 - 3},${80 + (i % 3) * 132},${90 + Math.floor(i / 3) * 160})`} />)}<text x={210} y={-16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#2F4A6A">ВНИМАНИЕ: МОШЕННИКИ!</text></g>
    <g transform="translate(1100,140)"><rect width={600} height={90} rx={8} fill="#2F4A6A" /><text x={300} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff" letterSpacing={6}>ДЕЖУРНАЯ ЧАСТЬ</text></g>
    <rect x={-400} y={880} width={2720} height={600} fill="#9AA2AE" />
  </g>
);
export const PoliceDesk: React.FC = () => <g><rect x={900} y={780} width={900} height={50} fill="#5A6270" stroke="#2A2E38" strokeWidth={lw} /><rect x={940} y={830} width={820} height={250} fill="#4A5260" /><g transform="translate(1500,640)"><rect x={-110} y={-80} width={220} height={140} rx={6} fill="#1A1C26" /><rect x={-102} y={-72} width={204} height={124} fill="#2F5E8A" opacity={0.8} /><rect x={-14} y={60} width={28} height={80} fill="#2A2E38" /></g></g>;

// ========= UI телефона (координаты экрана Phone: центр 0,0, ширина 296, высота 632) =========
export const CallUI: React.FC<{name: string; sub?: string; incoming?: boolean; timer?: boolean}> = ({name, sub = 'мобильный', incoming = true, timer}) => {
  const f = useCurrentFrame(); const t = Math.floor(f / 30);
  return <g>
    <rect x={-148} y={-316} width={296} height={632} fill="#121A2A" />
    <circle cx={0} cy={-150} r={58} fill="#2F5E8A" /><path d="M -22 -150 a 22 22 0 1 0 44 0 a 22 22 0 1 0 -44 0 M -40 -100 q 40 -40 80 0" fill="#C8D8EC" />
    <text x={0} y={-50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fitT(name, 260, 28)} fill="#fff">{name}</text>
    <text x={0} y={-14} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill="#8FA8C8">{timer ? `0${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` : sub}</text>
    {incoming ? <g><circle cx={-80} cy={200} r={36} fill="#D7263D" /><circle cx={80} cy={200} r={36 + 4 * Math.abs(Math.sin(f * 0.2))} fill="#3DDC84" /><path d="M 66 196 q 14 -16 28 0" stroke="#fff" strokeWidth={6} fill="none" /><path d="M -94 204 q 14 -16 28 0" stroke="#fff" strokeWidth={6} fill="none" transform="rotate(180,-80,200)" /></g>
      : <g>{[0, 1, 2].map((i) => <circle key={i} cx={-80 + i * 80} cy={100} r={28} fill="#26324A" />)}<circle cx={0} cy={220} r={36} fill="#D7263D" /><path d="M -14 224 q 14 -16 28 0" stroke="#fff" strokeWidth={6} fill="none" transform="rotate(180,0,220)" /></g>}
  </g>;
};
export const SmsUI: React.FC<{code?: string; at?: number}> = ({code = '4 7 1 9', at = 0}) => {
  const f = useCurrentFrame(); if (f < at) return <rect x={-148} y={-316} width={296} height={632} fill="#EEF2F7" />;
  return <g><rect x={-148} y={-316} width={296} height={632} fill="#EEF2F7" />
    <g transform={`translate(0,${-170 + (1 - pop(f, at, 10)) * -40})`}><rect x={-136} y={-70} width={272} height={150} rx={18} fill="#fff" stroke="#D4DAE4" strokeWidth={2} />
      <text x={-118} y={-38} fontFamily={FONT} fontWeight={800} fontSize={18} fill="#5A6070">БАНК • СМС</text>
      <text x={-118} y={0} fontFamily={FONT} fontWeight={900} fontSize={30} fill="#1A1C26">Код: {code}</text>
      <text x={-118} y={34} fontFamily={FONT} fontWeight={800} fontSize={16} fill="#D7263D">Никому не сообщайте</text>
      <text x={-118} y={56} fontFamily={FONT} fontWeight={800} fontSize={16} fill="#D7263D">этот код!</text></g></g>;
};
export const TransferUI: React.FC<{amount: string; to: string; at?: number; done?: number}> = ({amount, to, at = 0, done}) => {
  const f = useCurrentFrame(); const ok = done !== undefined && f >= done;
  return <g><rect x={-148} y={-316} width={296} height={632} fill="#F4F6FA" />
    <text x={0} y={-240} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#5A6070">Перевод</text>
    <text x={0} y={-160} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fitT(amount, 260, 46)} fill="#1A1C26">{amount}</text>
    <rect x={-128} y={-110} width={256} height={90} rx={14} fill="#fff" stroke="#D4DAE4" strokeWidth={2} /><text x={-110} y={-74} fontFamily={FONT} fontWeight={800} fontSize={16} fill="#8A9098">Получатель</text><text x={-110} y={-42} fontFamily={FONT} fontWeight={900} fontSize={fitT(to, 220, 22)} fill="#1A1C26">{to}</text>
    <rect x={-120} y={120} width={240} height={70} rx={35} fill={ok ? '#3DDC84' : '#2F80ED'} /><text x={0} y={164} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#fff">{ok ? 'Отправлено ✓' : 'Перевести'}</text>
    {f >= at && !ok && <circle cx={60 + Math.sin(f * 0.2) * 6} cy={160} r={18} fill="#1A1C26" opacity={0.25} />}
  </g>;
};
export const AppInstallUI: React.FC<{p?: number}> = ({p = 1}) => <g><rect x={-148} y={-316} width={296} height={632} fill="#F4F6FA" />
  <rect x={-60} y={-230} width={120} height={120} rx={28} fill="#2F80ED" /><path d="M -26 -170 L -4 -148 L 30 -196" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" />
  <text x={0} y={-70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#1A1C26">«Защита банка»</text>
  <text x={0} y={-36} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={18} fill="#8A9098">разрешить доступ к экрану?</text>
  <rect x={-120} y={20} width={240} height={14} rx={7} fill="#D4DAE4" /><rect x={-120} y={20} width={240 * Math.max(0, Math.min(1, p))} height={14} rx={7} fill="#2F80ED" />
  <rect x={-120} y={120} width={240} height={70} rx={35} fill="#2F80ED" /><text x={0} y={164} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill="#fff">Разрешить</text></g>;

// ========= Таймер «15:00» (глобальный слой эпизода): идёт вниз между from и to =========
export const Countdown: React.FC<{from: number; to: number; show: [number, number][]; stopAt?: number}> = ({from, to, show, stopAt}) => {
  const f = useCurrentFrame(); if (!show.some(([a, b]) => f >= a && f < b)) return null;
  const ff = stopAt !== undefined ? Math.min(f, stopAt) : f;
  const left = Math.max(0, 900 - 900 * lerp(ff, from, to, 0, 1, (t) => t)); const mm = Math.floor(left / 60), ss = Math.floor(left % 60);
  const red = left < 180; const pulse = red ? 1 + 0.06 * Math.abs(Math.sin(f * 0.25)) : 1;
  return <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0}}>
    <g transform={`translate(190,92) scale(${pulse})`}>
      <rect x={-150} y={-52} width={300} height={104} rx={18} fill="#0E1726" opacity={0.88} stroke={red ? '#FF4D4D' : '#FFB020'} strokeWidth={4} />
      <circle cx={-104} cy={0} r={22} fill="none" stroke={red ? '#FF4D4D' : '#FFB020'} strokeWidth={4} /><line x1={-104} y1={0} x2={-104} y2={-14} stroke={red ? '#FF4D4D' : '#FFB020'} strokeWidth={4} transform={`rotate(${(f * 6) % 360},-104,0)`} />
      <text x={26} y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={red ? '#FF4D4D' : '#F3EBDD'}>{String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}</text>
    </g></svg>;
};
