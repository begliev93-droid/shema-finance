import React from 'react';
import {useCurrentFrame} from 'remotion';
import {P, OUT, FONT, Mood} from './pal';
import {rnd} from '../lib/util';
import {Sky, Skyline, Glow, usePar, Clock} from './sets';

// ======================= Локации v2: детальные интерьеры и улицы, параллакс, свет =======================
const mixC = (a: string, b: string, k: number) => { const h = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }; const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const L = (c: string) => mixC(c, '#1A1C26', 0.5); // контур тоном темнее
const lw = 2;
const Plant: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-40, -15, 10, 35, -28, 22].map((a, i) => <path key={i} d={`M 0 -80 Q ${a * 1.2} ${-150 - (i % 3) * 30} ${a * 2.2} ${-190 - (i % 2) * 40}`} fill="none" stroke={i % 2 ? '#3E8A5A' : '#2F6E48'} strokeWidth={14} strokeLinecap="round" />)}
    <path d="M -40 -84 L 40 -84 L 30 0 L -30 0 Z" fill="#D8CBB4" stroke={L('#D8CBB4')} strokeWidth={lw} />
  </g>
);
const Lamp: React.FC<{x: number; y: number; on?: boolean}> = ({x, y, on = true}) => (
  <g transform={`translate(${x},${y})`}><line x1={0} y1={-400} x2={0} y2={-60} stroke="#3A3E48" strokeWidth={3} /><path d="M -46 -60 L 46 -60 L 30 -10 L -30 -10 Z" fill="#2E3440" stroke="#1A1C26" strokeWidth={lw} />{on && <Glow x={0} y={60} r={360} c="#FFE2A8" o={0.28} id={'lp' + x} />}</g>
);
const Window: React.FC<{x: number; y: number; w: number; h: number; night?: boolean; seed?: number; id: string}> = ({x, y, w, h, night, seed = 3, id}) => (
  <g>
    <clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath>
    <g clipPath={`url(#${id})`}><Sky mood={night ? 'night' : 'cold'} id={id + 's'} /><g transform={`translate(0,${y + h - 820})`}><Skyline night={night} y={820} seed={seed} lit={0.5} /></g>
      <path d={`M ${x} ${y} L ${x + w * 0.4} ${y} L ${x} ${y + h * 0.7} Z`} fill="#fff" opacity={0.08} /></g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#2A2E38" strokeWidth={10} />
    {Array.from({length: Math.floor(w / 260)}).map((_, i) => <line key={i} x1={x + (i + 1) * (w / (Math.floor(w / 260) + 1))} y1={y} x2={x + (i + 1) * (w / (Math.floor(w / 260) + 1))} y2={y + h} stroke="#2A2E38" strokeWidth={6} />)}
  </g>
);

// Переговорная со стеклом и большим экраном. content — рисуется в координатах 1920×1080, масштабируется в экран.
export const Meeting: React.FC<{content?: React.ReactNode; night?: boolean; screenOn?: boolean}> = ({content, night, screenOn = true}) => {
  const dx = usePar(0.3, 40);
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={night ? '#1C2230' : '#DCD6CC'} />
    <g transform={`translate(${dx},0)`}><Window x={-200} y={80} w={620} h={640} night={night} seed={4} id="mtw" /></g>
    <rect x={-400} y={720} width={2720} height={20} fill={night ? '#2A3040' : '#B8AE9E'} />
    {/* экран */}
    <rect x={560} y={110} width={1160} height={660} rx={10} fill="#111318" stroke="#2A2E38" strokeWidth={6} />
    <clipPath id="mtscr"><rect x={578} y={128} width={1124} height={624} /></clipPath>
    <g clipPath="url(#mtscr)"><rect x={578} y={128} width={1124} height={624} fill={screenOn ? '#0F1A2E' : '#0A0B0E'} />{screenOn && <g transform="translate(578,128) scale(0.5854)">{content}</g>}
      <path d="M 578 128 L 1000 128 L 578 600 Z" fill="#fff" opacity={0.05} /></g>
    <rect x={1060} y={770} width={60} height={30} fill="#2A2E38" />
    <Plant x={1830} y={900} s={1.1} />
    {/* пол и стол на переднем плане */}
    <rect x={-400} y={880} width={2720} height={600} fill={night ? '#2A2630' : '#8E7B66'} />
    <line x1={-400} y1={880} x2={2320} y2={880} stroke="#1A1C26" strokeWidth={lw} />
    <Glow x={1140} y={440} r={700} c="#7FB4FF" o={night ? 0.18 : 0.1} id="mtg" />
  </g>;
};
// Стол переговорной на самом переднем плане (рисовать ПОСЛЕ персонажей)
export const MeetingTable: React.FC<{y?: number}> = ({y = 960}) => (
  <g><path d={`M -300 ${y} L 2220 ${y} L 2220 ${y + 300} L -300 ${y + 300} Z`} fill="#4A3A2E" stroke="#2A1E16" strokeWidth={lw} /><rect x={-300} y={y} width={2520} height={16} fill="#6B5442" />
    <rect x={300} y={y - 6} width={140} height={10} rx={3} fill="#E8E8EC" /><rect x={1450} y={y - 30} width={180} height={34} rx={4} fill="#2E3440" /><circle cx={1100} cy={y - 14} r={18} fill="#F4F0E6" stroke="#B8AE9E" strokeWidth={2} /></g>
);

// Телестудия новостей
export const NewsStudio: React.FC<{content?: React.ReactNode; retro?: boolean}> = ({content, retro}) => {
  const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={retro ? '#1F3A44' : '#0E1630'} />
    {Array.from({length: 14}).map((_, i) => <rect key={i} x={-200 + i * 170} y={60} width={150} height={520} fill={retro ? '#2A5562' : '#15224A'} opacity={0.7} />)}
    <rect x={360} y={120} width={1200} height={560} rx={16} fill="#0A0E1A" stroke={retro ? '#E8E05A' : '#2F80ED'} strokeWidth={5} />
    <clipPath id="nsscr"><rect x={372} y={132} width={1176} height={536} rx={10} /></clipPath>
    <g clipPath="url(#nsscr)"><rect x={372} y={132} width={1176} height={536} fill={retro ? '#2A6E8A' : '#0F1A2E'} /><g transform="translate(372,132) scale(0.6125)">{content}</g></g>
    {/* бегущая строка */}
    <rect x={-400} y={700} width={2720} height={54} fill={retro ? '#B6563E' : '#D7263D'} />
    <text x={2000 - ((f * 6) % 3000)} y={738} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#fff">СРОЧНО • ФИНАНСОВЫЕ НОВОСТИ • КУРСЫ • РЫНКИ • СРОЧНО • ФИНАНСОВЫЕ НОВОСТИ • КУРСЫ • РЫНКИ •</text>
    {/* стол ведущего */}
    <path d="M 340 1080 L 480 820 L 1440 820 L 1580 1080 Z" fill={retro ? '#5A4A3A' : '#1E2A4A'} stroke="#0A0E1A" strokeWidth={lw} />
    <rect x={480} y={812} width={960} height={14} fill={retro ? '#8A7A5A' : '#3A6AC0'} />
    {[-1, 1].map((d) => <path key={d} d={`M ${960 + d * 900} -100 L ${960 + d * 500} 1080 L ${960 + d * 640} 1080 Z`} fill="#fff" opacity={0.04} />)}
  </g>;
};

// Банковский зал: стойки, табло очереди, колонны
export const BankHall: React.FC<{dark?: boolean}> = ({dark}) => {
  const dx = usePar(0.4, 50);
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={dark ? '#3A2A30' : '#E8E2D6'} />
    <g transform={`translate(${dx},0)`}>
      {[100, 700, 1300, 1900].map((x) => <g key={x}><rect x={x - 50} y={40} width={100} height={820} fill={dark ? '#5A4A4A' : '#F4EFE6'} stroke={L('#F4EFE6')} strokeWidth={lw} /><rect x={x - 66} y={40} width={132} height={30} fill={dark ? '#6A5A5A' : '#DCD3C2'} /></g>)}
      <rect x={300} y={160} width={300} height={110} rx={8} fill="#111318" /><text x={450} y={236} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#FF7A3A">A 047</text>
      <text x={1200} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={dark ? '#8A7A7A' : '#2F5E8A'} letterSpacing={8}>БАНК</text>
    </g>
    {/* стойки с окошками */}
    <rect x={-400} y={560} width={2720} height={300} fill={dark ? '#4A3A3A' : '#5E7A94'} stroke={L('#5E7A94')} strokeWidth={lw} />
    <rect x={-400} y={540} width={2720} height={24} fill={dark ? '#6A5A5A' : '#C9D3DE'} />
    {[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={-60 + i * 440} y={330} width={330} height={212} fill="#DDEBF5" opacity={0.55} stroke="#8AA0B4" strokeWidth={lw} /><rect x={50 + i * 440} y={380} width={110} height={28} rx={4} fill="#2E3440" /><text x={105 + i * 440} y={401} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} fill="#9FE3A6">{i + 1}</text></g>)}
    <rect x={-400} y={860} width={2720} height={600} fill={dark ? '#2A2024' : '#CFC4B0'} /><line x1={-400} y1={860} x2={2320} y2={860} stroke="#1A1C26" strokeWidth={lw} />
    {Array.from({length: 14}).map((_, i) => <line key={i} x1={-400 + i * 200} y1={860} x2={-1400 + i * 300} y2={1480} stroke={dark ? '#3A2A30' : '#B8AC96'} strokeWidth={2} />)}
  </g>;
};

// Open-space офис: ряды столов, мониторы, окна
export const OpenOffice: React.FC<{night?: boolean}> = ({night}) => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={night ? '#1A2030' : '#E4E0D8'} />
    <Window x={-100} y={60} w={2120} h={520} night={night} seed={6} id="oow" />
    <rect x={-400} y={580} width={2720} height={20} fill="#9A9488" />
    {[0, 1].map((r) => Array.from({length: 6}).map((_, i) => { const x = -100 + i * 360 + r * 180; const y = 700 + r * 170; const sc = 0.8 + r * 0.25;
      return <g key={r + '-' + i} transform={`translate(${x},${y}) scale(${sc})`}><rect x={-140} y={0} width={280} height={18} fill="#F4F2EE" stroke="#8A8478" strokeWidth={lw} /><rect x={-60} y={-110} width={120} height={80} rx={4} fill="#1A1C26" /><rect x={-54} y={-104} width={108} height={68} fill={night ? '#2F80ED' : '#9FC3E8'} opacity={0.9} /><rect x={-8} y={-30} width={16} height={30} fill="#3A3E48" /></g>; }))}
    <rect x={-400} y={1000} width={2720} height={500} fill={night ? '#2A2830' : '#A89C88'} />
    <Lamp x={500} y={60} /><Lamp x={1400} y={60} />
  </g>
);

// Современная улица: витрины (кафе, аптека, банк с банкоматом), тротуар, проезжая часть
export const Street: React.FC<{night?: boolean; rain?: boolean}> = ({night, rain}) => {
  const f = useCurrentFrame(); const dx = usePar(0.7, 90);
  const shops = [['КАФЕ', '#B0643C'], ['АПТЕКА', '#3E8A6A'], ['БАНК', '#2F5E8A'], ['ЦВЕТЫ', '#A04A6A'], ['МАРКЕТ', '#C9A33A'], ['ОПТИКА', '#5A4A8A']];
  return <g>
    <Sky mood={night ? 'night' : 'cold'} id="str" />
    <g transform={`translate(${dx * 0.3},0)`}><Skyline night={night} y={460} seed={12} lit={0.4} /></g>
    <g transform={`translate(${dx},0)`}>{shops.map(([t, c], i) => { const x = -300 + i * 420;
      return <g key={i}><rect x={x} y={200} width={420} height={640} fill={i % 2 ? '#D9CDBA' : '#C8B9A2'} stroke={L('#C8B9A2')} strokeWidth={lw} />
        {[0, 1, 2].map((k) => <rect key={k} x={x + 40 + k * 120} y={240} width={90} height={110} fill={night ? '#FFD27A' : '#8FA9C2'} opacity={night ? 0.8 : 1} stroke={L('#8FA9C2')} strokeWidth={lw} />)}
        <rect x={x + 20} y={420} width={380} height={64} fill={c} stroke={L(c)} strokeWidth={lw} /><text x={x + 210} y={466} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#fff" letterSpacing={3}>{t}</text>
        <path d={`M ${x + 20} 484 L ${x + 400} 484 L ${x + 380} 530 L ${x + 40} 530 Z`} fill={mixC(c, '#ffffff', 0.25)} stroke={L(c)} strokeWidth={lw} />
        <rect x={x + 40} y={540} width={340} height={300} fill={night ? '#FFE9B8' : '#BCD3E4'} opacity={0.9} stroke={L('#BCD3E4')} strokeWidth={lw} />
        {t === 'БАНК' && <g><rect x={x + 300} y={600} width={70} height={130} rx={6} fill="#2E3440" /><rect x={x + 310} y={614} width={50} height={36} fill="#9FE3A6" /><text x={x + 335} y={700} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={14} fill="#fff">ATM</text></g>}
      </g>; })}
      {[0, 1, 2, 3].map((i) => <g key={i}><line x1={-100 + i * 700} y1={940} x2={-100 + i * 700} y2={560} stroke="#2E3440" strokeWidth={8} /><path d={`M ${-100 + i * 700} 560 q 40 0 50 20`} fill="none" stroke="#2E3440" strokeWidth={8} /><circle cx={-50 + i * 700} cy={586} r={12} fill={night ? '#FFE2A8' : '#E8E8E8'} />{night && <Glow x={-50 + i * 700} y={640} r={180} c="#FFE2A8" o={0.25} id={'stl' + i} />}</g>)}
    </g>
    <rect x={-400} y={840} width={2720} height={120} fill={night ? '#4A4E58' : '#B9B4AA'} /><line x1={-400} y1={840} x2={2320} y2={840} stroke="#1A1C26" strokeWidth={lw} />
    <rect x={-400} y={960} width={2720} height={500} fill={night ? '#2A2D34' : '#5A5E66'} />
    {Array.from({length: 10}).map((_, i) => <rect key={i} x={-300 + i * 260 + dx * 1.3} y={1020} width={140} height={10} fill="#E8E8E8" opacity={0.7} />)}
    {rain && Array.from({length: 90}).map((_, i) => { const x = (rnd(i) * 2200 + f * 4) % 2200 - 100; const y = (rnd(i + 3) * 1200 + f * 30) % 1200 - 60; return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 30} stroke="#BFD6EE" strokeWidth={2} opacity={0.5} />; })}
  </g>;
};

// Квартира Нины: гостиная, диван, торшер, рамки фото, окно
export const LivingRoom: React.FC<{night?: boolean}> = ({night}) => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={night ? '#3A3348' : '#E9DCC8'} />
    {Array.from({length: 26}).map((_, i) => <line key={i} x1={-400 + i * 110} y1={-400} x2={-400 + i * 110} y2={780} stroke={night ? '#433B52' : '#E0D1BA'} strokeWidth={30} />)}
    <Window x={1240} y={120} w={520} h={460} night={night} seed={9} id="lrw" />
    <path d="M 1200 100 Q 1220 380 1180 620 L 1250 620 Q 1260 380 1240 100 Z M 1800 100 Q 1780 380 1820 620 L 1750 620 Q 1740 380 1760 100 Z" fill="#8E5B7A" opacity={0.9} />
    {[[200, 200, 160, 120], [420, 170, 120, 160], [260, 360, 220, 130]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#6B4A2E" /><rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} fill={['#C9A27A', '#8FA9C2', '#BFA08A'][i]} /><circle cx={x + w / 2} cy={y + h / 2 - 6} r={Math.min(w, h) * 0.18} fill="#5A4A3A" opacity={0.5} /></g>)}
    <rect x={-400} y={780} width={2720} height={700} fill={night ? '#2A2430' : '#9A7A5A'} /><line x1={-400} y1={780} x2={2320} y2={780} stroke="#1A1C26" strokeWidth={lw} />
    <ellipse cx={900} cy={960} rx={600} ry={90} fill={night ? '#4A3A5A' : '#B5654A'} opacity={0.6} />
    {/* диван */}
    <g transform="translate(330,880)"><rect x={-260} y={-200} width={520} height={130} rx={30} fill="#4F6E7A" stroke={L('#4F6E7A')} strokeWidth={lw} /><rect x={-290} y={-90} width={580} height={110} rx={24} fill="#5E808C" stroke={L('#5E808C')} strokeWidth={lw} /><rect x={-300} y={-160} width={60} height={180} rx={20} fill="#4F6E7A" stroke={L('#4F6E7A')} strokeWidth={lw} /><rect x={240} y={-160} width={60} height={180} rx={20} fill="#4F6E7A" stroke={L('#4F6E7A')} strokeWidth={lw} /><rect x={-150} y={-150} width={90} height={70} rx={14} fill="#E0B04A" /></g>
    <Lamp x={760} y={600} on={!!night} />
    <rect x={720} y={600} width={80} height={180} fill="none" />
  </g>
);

// Вид сверху на стол: дерево, бумаги, ноутбук, кофе. children — предметы поверх
export const DeskTop: React.FC<{children?: React.ReactNode; wood?: string}> = ({children, wood = '#8A6240'}) => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={wood} />
    {Array.from({length: 30}).map((_, i) => <path key={i} d={`M -400 ${-300 + i * 60} Q 600 ${-320 + i * 60 + (i % 3) * 10} 2320 ${-300 + i * 60}`} fill="none" stroke={mixC(wood, '#000000', 0.18)} strokeWidth={2} opacity={0.5} />)}
    <g transform="translate(1600,180) rotate(8)"><rect x={-200} y={-130} width={400} height={260} rx={14} fill="#B9BEC8" stroke="#6A707C" strokeWidth={lw} /><rect x={-180} y={-112} width={360} height={200} fill="#1A1C26" /><rect x={-170} y={-104} width={340} height={184} fill="#2F5E8A" opacity={0.7} /></g>
    <g transform="translate(260,860)"><circle r={70} fill="#F4F0E6" stroke="#B8AE9E" strokeWidth={lw} /><circle r={52} fill="#4A2E1E" /><path d="M 60 -10 q 40 0 40 30 q 0 30 -40 30" fill="none" stroke="#F4F0E6" strokeWidth={14} /></g>
    <g transform="translate(1700,900) rotate(-20)"><rect x={-8} y={-110} width={16} height={180} rx={6} fill="#1A3A6A" /><path d="M -8 70 L 8 70 L 0 92 Z" fill="#C9A33A" /></g>
    {children}
  </g>
);

// Допросная: стол, лампа, зеркало-окно
export const Interrogation: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#4A5260" />
    {Array.from({length: 20}).map((_, i) => <line key={i} x1={-400} y1={-300 + i * 70} x2={2320} y2={-300 + i * 70} stroke="#3E4654" strokeWidth={3} />)}
    <rect x={1180} y={180} width={700} height={360} fill="#1E2430" stroke="#2A2E38" strokeWidth={12} /><path d="M 1180 180 L 1500 180 L 1180 460 Z" fill="#fff" opacity={0.06} />
    <line x1={960} y1={-100} x2={960} y2={200} stroke="#1A1C26" strokeWidth={4} /><path d="M 880 200 L 1040 200 L 1010 150 L 910 150 Z" fill="#2E3440" />
    <path d="M 900 200 L 400 1080 L 1520 1080 L 1020 200 Z" fill="#FFF2C8" opacity={0.12} />
    <rect x={-400} y={860} width={2720} height={600} fill="#363C48" />
  </g>
);
export const InterTable: React.FC = () => <g><rect x={420} y={820} width={1080} height={40} fill="#5A5E66" stroke="#2A2E38" strokeWidth={lw} /><rect x={460} y={860} width={30} height={220} fill="#3A3E48" /><rect x={1430} y={860} width={30} height={220} fill="#3A3E48" /></g>;

// Зал суда
export const Courtroom: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#6B4A32" />
    {Array.from({length: 16}).map((_, i) => <rect key={i} x={-400 + i * 180} y={-100} width={170} height={760} fill="#7A5A3E" stroke="#5A3A24" strokeWidth={lw} />)}
    <circle cx={960} cy={200} r={110} fill="#C9A33A" stroke="#8A6A1E" strokeWidth={4} /><text x={960} y={226} textAnchor="middle" fontFamily="Georgia" fontWeight={700} fontSize={70} fill="#6B4A1E">⚖</text>
    <rect x={560} y={420} width={800} height={300} fill="#4A3020" stroke="#2A1A10" strokeWidth={lw} /><rect x={540} y={400} width={840} height={30} fill="#5A3A24" />
    <rect x={-400} y={860} width={2720} height={600} fill="#4A3424" />
    {[-1, 1].map((d) => <g key={d} transform={`translate(${960 + d * 560},420)`}><line x1={0} y1={0} x2={0} y2={300} stroke="#C9A33A" strokeWidth={6} /><path d={`M 0 0 L ${d * 90} 20 L ${d * 90} 130 L 0 110 Z`} fill={d < 0 ? '#2F5E8A' : '#D7263D'} /></g>)}
  </g>
);

// Биржевой зал: табло с котировками
export const TradingFloor: React.FC<{crash?: boolean}> = ({crash}) => {
  const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#0B1020" />
    {Array.from({length: 4}).map((_, r) => Array.from({length: 8}).map((__, c) => { const up = crash ? rnd(r * 9 + c) > 0.85 : rnd(r * 9 + c) > 0.35; const v = (rnd(r * 13 + c) * 9.9).toFixed(1);
      return <g key={r + '-' + c} transform={`translate(${-100 + c * 270},${60 + r * 130})`}><rect width={250} height={110} rx={6} fill="#121A30" stroke="#2A3A60" strokeWidth={2} />
        <text x={16} y={44} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#C8D4EC">{['AAPL', 'GAZP', 'SBER', 'TSLA', 'BTC', 'ETH', 'GOLD', 'OIL'][(c + r) % 8]}</text>
        <text x={16} y={92} fontFamily={FONT} fontWeight={900} fontSize={34} fill={up ? '#3DDC84' : '#FF4D4D'}>{up ? '▲' : '▼'} {v}%</text></g>; }))}
    <rect x={-400} y={600} width={2720} height={40} fill="#1A2440" />
    <text x={2000 - ((f * 8) % 3200)} y={630} fontFamily={FONT} fontWeight={800} fontSize={28} fill={crash ? '#FF4D4D' : '#3DDC84'}>{crash ? '▼ DOW −7,7% ▼ NASDAQ −9,1% ▼ S&P −8,9% ▼ LEHMAN BROTHERS ▼ ' : '▲ DOW +0,4% ▲ NASDAQ +0,7% ▲ S&P +0,5% ▲ '}{crash ? '▼ DOW −7,7% ▼ NASDAQ −9,1% ▼ S&P −8,9%' : '▲ DOW +0,4% ▲ NASDAQ +0,7%'}</text>
    <rect x={-400} y={880} width={2720} height={600} fill="#161B2A" />
    <Glow x={960} y={400} r={900} c={crash ? '#FF4D4D' : '#2F80ED'} o={0.14} id="tfg" />
  </g>;
};

// Аэропорт: панорамное окно, самолёты, табло вылетов
export const Airport: React.FC<{night?: boolean}> = ({night = true}) => {
  const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={night ? '#1A2030' : '#D8DEE6'} />
    <clipPath id="apw"><rect x={-100} y={80} width={2120} height={600} /></clipPath>
    <g clipPath="url(#apw)"><Sky mood={night ? 'night' : 'cold'} id="aps" /><rect x={-100} y={560} width={2120} height={120} fill={night ? '#2A2E38' : '#8A9098'} />
      <g transform={`translate(${(f * 3) % 2600 - 400},470) scale(0.7)`}><path d="M -200 0 Q -180 -30 0 -30 L 180 -30 Q 230 -20 230 0 Q 230 20 180 24 L -180 24 Q -200 20 -200 0 Z" fill="#F4F6FA" /><path d="M -40 -10 L -120 -120 L -70 -120 L 40 -10 Z" fill="#D8E0EA" /><path d="M -180 -10 L -220 -80 L -190 -80 L -140 -20 Z" fill="#2F5E8A" /></g></g>
    {Array.from({length: 7}).map((_, i) => <line key={i} x1={-100 + i * 353} y1={80} x2={-100 + i * 353} y2={680} stroke="#2A2E38" strokeWidth={10} />)}
    <rect x={-100} y={80} width={2120} height={600} fill="none" stroke="#2A2E38" strokeWidth={14} />
    <g transform="translate(1260,720)"><rect width={600} height={150} rx={8} fill="#111318" />{['СОФИЯ → АФИНЫ  ВЫЛЕТЕЛ', 'ВЕНА → ЛОНДОН  ПОСАДКА', 'ДУБАЙ → ДЕЛИ  ЗАДЕРЖАН'].map((t, i) => <text key={i} x={20} y={42 + i * 42} fontFamily="monospace" fontWeight={700} fontSize={26} fill="#FFC94A">{t}</text>)}</g>
    <rect x={-400} y={880} width={2720} height={600} fill={night ? '#2A2E38' : '#B8BEC8'} />
    {Array.from({length: 9}).map((_, i) => <line key={i} x1={-400 + i * 330} y1={880} x2={-900 + i * 420} y2={1480} stroke={night ? '#3A3E48' : '#A8AEB8'} strokeWidth={2} />)}
  </g>;
};

// Кафе: стол у окна
export const Cafe: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#5A3E30" />
    <rect x={-400} y={-400} width={2720} height={500} fill="#4A3228" />
    <Window x={160} y={140} w={900} h={520} seed={15} id="cfw" />
    {[1300, 1560].map((x) => <g key={x}><line x1={x} y1={-100} x2={x} y2={180} stroke="#1A1C26" strokeWidth={3} /><circle cx={x} cy={200} r={26} fill="#FFD27A" /><Glow x={x} y={260} r={260} c="#FFD27A" o={0.3} id={'cfl' + x} /></g>)}
    <rect x={1200} y={300} width={600} height={340} fill="#3A2820" /><text x={1500} y={380} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#F4E6C8">МЕНЮ</text>{[0, 1, 2, 3].map((i) => <rect key={i} x={1260} y={420 + i * 50} width={480} height={10} fill="#C9B89A" opacity={0.6} />)}
    <rect x={-400} y={860} width={2720} height={600} fill="#3A2820" />
  </g>
);
export const CafeTable: React.FC<{x?: number}> = ({x = 960}) => <g transform={`translate(${x},0)`}><rect x={-300} y={820} width={600} height={26} rx={6} fill="#C9A27A" stroke="#6B4A2E" strokeWidth={lw} /><rect x={-14} y={846} width={28} height={230} fill="#3A2820" /><g transform="translate(-140,800)"><path d="M -24 -40 L 24 -40 L 18 0 L -18 0 Z" fill="#F4F0E6" stroke="#B8AE9E" strokeWidth={2} /></g><g transform="translate(150,800)"><path d="M -24 -40 L 24 -40 L 18 0 L -18 0 Z" fill="#F4F0E6" stroke="#B8AE9E" strokeWidth={2} /></g></g>;

// Офис Понци 1920-х: деревянные панели, сейф, корзины с деньгами, окно на Бостон
export const PonziOffice: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#6E4E34" />
    {Array.from({length: 14}).map((_, i) => <rect key={i} x={-400 + i * 200} y={380} width={190} height={480} fill="#7E5A3C" stroke="#4E321E" strokeWidth={lw} />)}
    <rect x={1300} y={80} width={500} height={420} fill="#E9D2A8" stroke="#3A2414" strokeWidth={12} />
    <clipPath id="pow"><rect x={1306} y={86} width={488} height={408} /></clipPath>
    <g clipPath="url(#pow)">{Array.from({length: 4}).map((_, i) => <rect key={i} x={1300 + i * 130} y={200 + (i % 2) * 60} width={110} height={400} fill="#B5683F" stroke="#7A3A28" strokeWidth={2} />)}</g>
    <line x1={1550} y1={80} x2={1550} y2={500} stroke="#3A2414" strokeWidth={8} /><line x1={1300} y1={290} x2={1800} y2={290} stroke="#3A2414" strokeWidth={8} />
    <g transform="translate(220,640)"><rect x={-120} y={-260} width={240} height={300} rx={10} fill="#3A3E44" stroke="#1A1C20" strokeWidth={lw} /><circle cx={0} cy={-110} r={56} fill="#5A5E66" stroke="#1A1C20" strokeWidth={lw} /><circle cx={0} cy={-110} r={12} fill="#C9A33A" /><text x={0} y={-200} textAnchor="middle" fontFamily="Georgia" fontWeight={700} fontSize={24} fill="#C9A33A">SAFE CO.</text></g>
    <rect x={-400} y={860} width={2720} height={600} fill="#4A3020" />
    <Clock x={760} y={200} r={60} h={10} m={10} tick face="#F5E8CF" />
  </g>
);
// Плетёная корзина с купюрами (Понци хранил деньги в корзинах/ящиках — стилизация)
export const MoneyBasket: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={-110 + (i % 6) * 36} y={-120 - Math.floor(i / 6) * 22 + (i % 2) * 6} width={60} height={30} rx={2} fill="#7DBE8A" stroke="#3A6E48" strokeWidth={1.2} transform={`rotate(${(i * 23) % 30 - 15},${-80 + (i % 6) * 36},${-110})`} />)}
    <path d="M -130 -100 L 130 -100 L 110 0 L -110 0 Z" fill="#B88A4A" stroke="#7A5A2A" strokeWidth={lw} />
    {Array.from({length: 6}).map((_, i) => <line key={i} x1={-120 + i * 48} y1={-96} x2={-104 + i * 44} y2={-4} stroke="#8A6430" strokeWidth={3} />)}
    {Array.from({length: 4}).map((_, i) => <line key={'h' + i} x1={-124 + i * 4} y1={-76 + i * 22} x2={124 - i * 4} y2={-76 + i * 22} stroke="#8A6430" strokeWidth={3} />)}
  </g>
);

// Размытая локация под инфографикой (эффект глубины резкости) + затемнение
export const Backdrop: React.FC<{children: React.ReactNode; dim?: number; tint?: string; blur?: number}> = ({children, dim = 0.55, tint = '#0B1222', blur = 10}) => (
  <g>
    <defs><filter id={'bd' + blur} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={blur} /></filter></defs>
    <g filter={`url(#bd${blur})`}>{children}</g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={tint} opacity={dim} />
  </g>
);
// Силуэт «через плечо» на переднем плане
export const OTS: React.FC<{x?: number; side?: 1 | -1; c?: string; hair?: string; s?: number}> = ({x = 260, side = -1, c = '#20283A', hair = '#2A1E16', s = 1}) => (
  <g transform={`translate(${x},1080) scale(${s * (side < 0 ? 1 : -1)},${s})`} opacity={0.97}>
    <defs><filter id="otsb"><feGaussianBlur stdDeviation={3} /></filter></defs>
    <g filter="url(#otsb)"><path d="M -320 0 Q -300 -300 0 -330 Q 300 -300 320 0 Z" fill={c} /><rect x={-50} y={-420} width={100} height={110} fill="#8A5E44" /><ellipse cx={0} cy={-520} rx={120} ry={150} fill={hair} /><ellipse cx={118} cy={-500} rx={18} ry={34} fill="#9A6A4E" /></g>
  </g>
);
export type {Mood};
