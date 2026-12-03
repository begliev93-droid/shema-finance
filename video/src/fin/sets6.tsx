import React from 'react';
import {useCurrentFrame, Easing} from 'remotion';
import {P, FONT, OUT} from './pal';
import {rnd, lerp, pop} from '../lib/util';
import {Sky, Skyline, Glow} from './sets';
import {fitT} from './props';

// ======================= ep05 «Свиной забой»: локации, интерфейсы и схемы (стиль v3) =======================
const mixC = (a: string, b: string, k: number) => { const h = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }; const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const T: React.FC<{x: number; y: number; t: string; s?: number; c?: string; a?: 'start' | 'middle' | 'end'; w?: number; wt?: number; o?: number}> = ({x, y, t, s = 28, c = P.cream, a = 'middle', w = 900, wt = 900, o = 1}) => <text x={x} y={y} textAnchor={a} fontFamily={FONT} fontWeight={wt} fontSize={fitT(t, w, s)} fill={c} opacity={o}>{t}</text>;
const ease = (f: number, a: number, b: number) => lerp(f, a, b, 0, 1, Easing.inOut(Easing.cubic));
/** перенос строки по словам */
export const wrap = (t: string, n: number) => { const out: string[] = []; let cur = ''; for (const w of t.split(' ')) { if ((cur + ' ' + w).trim().length > n) { if (cur) out.push(cur.trim()); cur = w; } else cur += ' ' + w; } if (cur.trim()) out.push(cur.trim()); return out; };

// ---------- кошка ----------
export const Cat: React.FC<{x: number; y: number; s?: number; c?: string; sleep?: boolean}> = ({x, y, s = 1, c = '#D9883A', sleep}) => {
  const f = useCurrentFrame(); const tail = Math.sin(f * 0.07) * 14; const d = mixC(c, '#2A1A10', 0.35);
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={60} ry={10} fill="#000" opacity={0.18} />
    <path d={`M 40 -10 Q ${90 + tail} -30 ${70 + tail} -90`} stroke={c} strokeWidth={12} fill="none" strokeLinecap="round" />
    {sleep ? <g><ellipse cx={0} cy={-26} rx={58} ry={32} fill={c} /><ellipse cx={-40} cy={-30} rx={26} ry={22} fill={c} /><path d="M -58 -46 l 6 -20 l 10 16 Z M -34 -50 l 8 -18 l 8 18 Z" fill={c} /><path d="M -52 -30 q 6 4 12 0 M -36 -30 q 6 4 12 0" stroke={d} strokeWidth={2.4} fill="none" /></g>
      : <g><path d="M -36 0 Q -46 -70 -10 -88 Q 26 -96 36 -50 Q 44 -10 30 0 Z" fill={c} />
        <path d="M -30 -40 Q -10 -60 20 -40" stroke={d} strokeWidth={3} fill="none" opacity={0.5} />
        <g transform="translate(-4,-108)"><ellipse cx={0} cy={0} rx={30} ry={26} fill={c} /><path d="M -26 -10 l 4 -26 l 16 16 Z M 26 -10 l -4 -26 l -16 16 Z" fill={c} /><path d="M -22 -14 l 3 -14 l 8 9 Z M 22 -14 l -3 -14 l -8 9 Z" fill="#F2B8A8" />
          <ellipse cx={-11} cy={-2} rx={5} ry={6} fill="#3A5A2A" /><ellipse cx={11} cy={-2} rx={5} ry={6} fill="#3A5A2A" /><ellipse cx={-11} cy={-2} rx={1.6} ry={5} fill="#111" /><ellipse cx={11} cy={-2} rx={1.6} ry={5} fill="#111" />
          <path d="M -3 8 l 3 3 l 3 -3 Z" fill="#C86A6A" /><path d="M -30 8 l 20 2 M -30 14 l 20 -1 M 30 8 l -20 2 M 30 14 l -20 -1" stroke="#fff" strokeWidth={1.2} opacity={0.7} /></g>
        <rect x={-26} y={-8} width={14} height={10} rx={5} fill={c} /><rect x={8} y={-8} width={14} height={10} rx={5} fill={c} /></g>}
  </g>;
};

// ---------- квартира Марины: кухня-гостиная, тёплый свет ----------
export const MarinaHome: React.FC<{night?: boolean; morning?: boolean; cat?: boolean; lamp?: boolean}> = ({night, morning, cat = true, lamp = true}) => {
  const f = useCurrentFrame();
  const wallT = night ? '#3A3240' : morning ? '#F1E2CC' : '#E6CDB0', wallB = night ? '#2C2632' : morning ? '#E8D4B8' : '#D8B894';
  return <g>
    <defs><linearGradient id="mhW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wallT} /><stop offset="1" stopColor={wallB} /></linearGradient>
      <linearGradient id="mhF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? '#3A2C24' : '#8A6248'} /><stop offset="1" stopColor={night ? '#22180F' : '#5A3E2C'} /></linearGradient></defs>
    <rect x={-400} y={-400} width={2720} height={1880} fill="url(#mhW)" />
    {/* окно с подоконником */}
    <g><clipPath id="mhWin"><rect x={140} y={150} width={560} height={500} /></clipPath>
      <g clipPath="url(#mhWin)"><Sky mood={night ? 'night' : morning ? 'warm' : 'cold'} id="mhs" /><g transform="translate(0,-240)"><Skyline night={night || !morning} y={860} seed={21} lit={night ? 0.6 : 0.35} /></g></g>
      <rect x={140} y={150} width={560} height={500} fill="none" stroke="#F4EEE4" strokeWidth={14} /><line x1={420} y1={150} x2={420} y2={650} stroke="#F4EEE4" strokeWidth={9} /><line x1={140} y1={400} x2={700} y2={400} stroke="#F4EEE4" strokeWidth={7} />
      <rect x={110} y={650} width={620} height={26} rx={4} fill="#F4EEE4" /><rect x={110} y={676} width={620} height={8} fill="#000" opacity={0.12} />
      {/* шторы */}
      <path d="M 90 120 Q 120 400 70 700 L 150 700 Q 170 400 150 120 Z" fill={night ? '#5A3A48' : '#B8746A'} /><path d="M 750 120 Q 720 400 770 700 L 690 700 Q 670 400 690 120 Z" fill={night ? '#5A3A48' : '#B8746A'} />
      <rect x={60} y={110} width={720} height={14} rx={7} fill="#6A4A3A" />
      <g transform="translate(600,650)"><path d="M -24 0 L 24 0 L 18 -40 L -18 -40 Z" fill="#C86A4A" />{[-28, -8, 12, 30].map((a, i) => <ellipse key={i} cx={a} cy={-60 - (i % 2) * 18} rx={14} ry={26} fill="#4E7A4A" transform={`rotate(${a} ${a} ${-60})`} />)}</g>
      {cat && <Cat x={300} y={650} s={0.9} sleep={night} />}
    </g>
    {/* полка с фото */}
    <rect x={860} y={300} width={420} height={12} fill="#6A4A3A" />
    {[[900, 220, '#8AB4D8'], [1000, 230, '#E8B88A'], [1100, 214, '#9AC89A']].map(([x, y, c], i) => <g key={i}><rect x={x as number} y={y as number} width={70} height={300 - (y as number)} fill="#F4EEE4" stroke="#6A4A3A" strokeWidth={3} /><rect x={(x as number) + 8} y={(y as number) + 8} width={54} height={300 - (y as number) - 16} fill={c as string} opacity={0.8} /></g>)}
    <g transform="translate(1220,300)"><path d="M -16 0 L 16 0 L 12 -30 L -12 -30 Z" fill="#E8E4D8" /><path d="M 0 -30 Q -20 -70 -6 -90 M 0 -30 Q 18 -60 26 -84" stroke="#4E7A4A" strokeWidth={6} fill="none" /></g>
    {/* кухня справа */}
    <g transform="translate(1420,0)">
      <rect x={0} y={250} width={800} height={190} fill="#EDE6DA" stroke="#B8AC98" strokeWidth={3} />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={10 + i * 196} y={260} width={186} height={170} rx={6} fill="#F7F2EA" stroke="#C8BCA8" strokeWidth={2} /><rect x={90 + i * 196} y={400} width={26} height={6} rx={3} fill="#8A7A66" /></g>)}
      <rect x={0} y={540} width={800} height={160} fill="#D8CCBA" />{Array.from({length: 8}).map((_, i) => <rect key={i} x={i * 100} y={540} width={100} height={160} fill="none" stroke="#C4B6A0" strokeWidth={2} />)}
      <rect x={-10} y={690} width={820} height={30} fill="#5A4A3E" /><rect x={0} y={720} width={800} height={190} fill="#7A5A44" />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={10 + i * 196} y={730} width={186} height={170} rx={6} fill="#86644C" stroke="#5A4232" strokeWidth={2} /><rect x={90 + i * 196} y={745} width={26} height={6} rx={3} fill="#E8D8B8" /></g>)}
      <g transform="translate(160,690)"><path d="M -30 0 L 30 0 L 24 -60 L -24 -60 Z" fill="#E8E4D8" stroke="#9A8E7A" strokeWidth={2} /><path d="M 30 -46 q 18 6 0 26" stroke="#E8E4D8" strokeWidth={6} fill="none" />{!night && <path d={`M -6 -70 q 8 -14 0 -28 q -8 -14 0 -28`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.3 + 0.2 * Math.sin(f * 0.1)} />}</g>
    </g>
    {/* торшер */}
    {lamp && <g transform="translate(1320,880)"><rect x={-3} y={-520} width={6} height={520} fill="#3A3028" /><ellipse cx={0} cy={0} rx={50} ry={10} fill="#3A3028" /><path d="M -70 -520 L 70 -520 L 46 -620 L -46 -620 Z" fill="#F6E2B8" stroke="#C8A878" strokeWidth={3} />
      <Glow x={0} y={-540} r={night ? 520 : 360} c="#FFC870" o={night ? 0.35 : 0.18} id="mhLamp" /></g>}
    {/* пол и диван */}
    <rect x={-400} y={880} width={2720} height={600} fill="url(#mhF)" />{Array.from({length: 16}).map((_, i) => <line key={i} x1={-400 + i * 180} y1={880} x2={-400 + i * 180 - 60} y2={1480} stroke="#000" strokeOpacity={0.08} strokeWidth={2} />)}
    <ellipse cx={760} cy={960} rx={520} ry={60} fill={night ? '#4A3A44' : '#B89A7A'} opacity={0.7} />
    {night && <rect x={-400} y={-400} width={2720} height={1880} fill="#0A0E20" opacity={0.25} />}
  </g>;
};

// ---------- комната Тимура: маленький город ----------
export const TimurRoom: React.FC<{night?: boolean}> = ({night}) => <g>
  <rect x={-400} y={-400} width={2720} height={1880} fill={night ? '#3A4048' : '#8A9A7E'} />
  {Array.from({length: 22}).map((_, i) => <g key={i}>{Array.from({length: 12}).map((_, k) => <path key={k} d={`M ${-300 + i * 110} ${-100 + k * 100} l 14 -20 l 14 20 l -14 20 Z`} fill={night ? '#4A5058' : '#9CAC8E'} />)}</g>)}
  <g><clipPath id="trWin"><rect x={1260} y={170} width={460} height={440} /></clipPath><g clipPath="url(#trWin)"><Sky mood={night ? 'night' : 'cold'} id="trs" />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${1250 + i * 170},${330 + (i % 2) * 40})`}><rect x={0} y={0} width={150} height={400} fill={night ? '#3A4252' : '#B8B0A4'} />{Array.from({length: 15}).map((_, k) => <rect key={k} x={14 + (k % 3) * 44} y={20 + Math.floor(k / 3) * 56} width={28} height={30} fill={night && rnd(k + i * 9) < 0.5 ? '#F2D27A' : '#5A6478'} />)}</g>)}</g>
    <rect x={1260} y={170} width={460} height={440} fill="none" stroke="#E8E4DA" strokeWidth={14} /><line x1={1490} y1={170} x2={1490} y2={610} stroke="#E8E4DA" strokeWidth={9} /><rect x={1230} y={610} width={520} height={22} fill="#E8E4DA" /></g>
  <g transform="translate(300,180)"><rect x={0} y={0} width={420} height={300} fill="#8A3A2E" stroke="#5A2418" strokeWidth={6} />{Array.from({length: 10}).map((_, i) => <path key={i} d={`M ${20 + i * 40} 20 l 20 30 l -20 30 l -20 -30 Z`} fill="#C8A04A" opacity={0.6} transform={`translate(0,${(i % 3) * 70})`} />)}</g>
  <rect x={-400} y={880} width={2720} height={600} fill={night ? '#3A2E26' : '#7A5A40'} />
  <g transform="translate(860,760)"><rect x={-300} y={0} width={600} height={22} fill="#6A4A34" /><rect x={-280} y={22} width={18} height={100} fill="#4A3424" /><rect x={262} y={22} width={18} height={100} fill="#4A3424" />
    <g transform="translate(40,0)"><path d="M -120 0 L 120 0 L 136 10 L -136 10 Z" fill="#9AA4B4" /><rect x={-110} y={-150} width={220} height={150} rx={6} fill="#2A2E38" /><rect x={-100} y={-140} width={200} height={130} fill="#E8EEF6" /><rect x={-90} y={-130} width={180} height={22} fill="#2F80ED" />{[0, 1, 2].map((k) => <rect key={k} x={-90} y={-96 + k * 26} width={120 + k * 18} height={10} rx={4} fill="#A8B4C4" />)}</g></g>
  {night && <rect x={-400} y={-400} width={2720} height={1880} fill="#0A0E20" opacity={0.2} />}
</g>;

// ---------- стойка с телефонами ----------
export const PhoneRack: React.FC<{x: number; y: number; n?: number; s?: number; seed?: number}> = ({x, y, n = 8, s = 1, seed = 1}) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-n * 21 - 8} y={4} width={n * 42 + 16} height={14} rx={4} fill="#2A2E38" />
    {Array.from({length: n}).map((_, i) => { const on = rnd(seed * 17 + i + Math.floor(f / 40)) < 0.7; return <g key={i} transform={`translate(${-n * 21 + 21 + i * 42},0)`}>
      <rect x={-17} y={-68} width={34} height={70} rx={6} fill="#14161F" /><rect x={-14} y={-64} width={28} height={60} rx={3} fill={on ? '#DCE8F2' : '#1E2A3A'} />
      {on && <g>{[0, 1, 2].map((k) => <rect key={k} x={k % 2 ? -4 : -12} y={-58 + k * 16} width={16} height={9} rx={3} fill={k % 2 ? '#2F80ED' : '#fff'} />)}</g>}</g>; })}
  </g>;
};

// ---------- компаунд: опен-спейс «фабрики» ----------
export const ScamFloor: React.FC<{board?: boolean; dim?: boolean; clocks?: boolean}> = ({board = true, dim, clocks}) => {
  const f = useCurrentFrame();
  return <g>
    <defs><linearGradient id="sfW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A5E62" /><stop offset="1" stopColor="#44484C" /></linearGradient></defs>
    <rect x={-400} y={-400} width={2720} height={1880} fill="url(#sfW)" />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={-400 + i * 260} y1={-400} x2={-400 + i * 260} y2={880} stroke="#3A3E42" strokeWidth={3} opacity={0.6} />)}
    {/* окна с решётками и колючей проволокой */}
    {[260, 1660].map((wx, i) => <g key={i} transform={`translate(${wx},170)`}><rect x={-150} y={0} width={300} height={220} fill="#0E1726" /><rect x={-150} y={150} width={300} height={70} fill="#1A2A1E" />
      <path d={Array.from({length: 12}).map((_, k) => `M ${-150 + k * 26} 120 q 13 -16 26 0`).join(' ')} stroke="#9AA0A8" strokeWidth={2.5} fill="none" />{Array.from({length: 7}).map((_, k) => <rect key={k} x={-150 + k * 50} y={0} width={6} height={220} fill="#7A7E84" />)}
      <rect x={-150} y={0} width={300} height={220} fill="none" stroke="#7A7E84" strokeWidth={8} /></g>)}
    {/* лампы */}
    {[400, 960, 1520].map((lx, i) => <g key={i}><rect x={lx - 150} y={40} width={300} height={16} rx={4} fill="#E8F2F0" opacity={0.6 + 0.4 * (rnd(i + Math.floor(f / 7)) < 0.97 ? 1 : 0.2)} /><Glow x={lx} y={120} r={420} c="#CFF2EA" o={0.12} id={'sfl' + i} /></g>)}
    {board && <g transform="translate(960,270)"><rect x={-280} y={-150} width={560} height={300} rx={6} fill="#F4F6F2" stroke="#2A2E38" strokeWidth={6} /><T x={0} y={-100} t="ПЛАН НА ДЕНЬ" s={40} c="#C8102E" w={500} />
      {[['Отдел 3', '$84 000'], ['Отдел 5', '$61 500'], ['Отдел 7', '$40 200'], ['Отдел 2', '$12 000']].map(([a, b], k) => <g key={k}><T x={-240} y={-40 + k * 50} t={a} s={30} c="#1A1C26" a="start" wt={800} /><T x={240} y={-40 + k * 50} t={b} s={30} c={k < 2 ? '#1F7A4A' : '#C8102E'} a="end" wt={900} /></g>)}</g>}
    {clocks && [['МЕСТНОЕ', '03:00', 700], ['МОСКВА', '23:00', 1220]].map(([a, b, cx], i) => <g key={i} transform={`translate(${cx},250)`}><circle r={110} fill="#F4F6F2" stroke="#2A2E38" strokeWidth={10} /><T x={0} y={14} t={b as string} s={56} c="#1A1C26" /><T x={0} y={-44} t={a as string} s={22} c="#5A6070" /></g>)}
    <rect x={-400} y={700} width={2720} height={800} fill="#3A3C40" /><line x1={-400} y1={700} x2={2320} y2={700} stroke="#2A2C30" strokeWidth={3} />
    {/* ряды столов */}
    {[0, 1].map((row) => <g key={row} transform={`translate(0,${row ? 200 : 0})`}>{[0, 1, 2, 3].map((k) => { const cx = 260 + k * 470 + (row ? 120 : 0); const sc = row ? 1.12 : 0.9;
      return <g key={k} transform={`translate(${cx},${700}) scale(${sc})`}><rect x={-200} y={0} width={400} height={18} fill="#8A8E94" /><rect x={-190} y={18} width={12} height={90} fill="#5A5E62" /><rect x={178} y={18} width={12} height={90} fill="#5A5E62" /><PhoneRack x={0} y={-2} n={8} s={0.95} seed={row * 10 + k} /></g>; })}</g>)}
    {dim && <rect x={-400} y={-400} width={2720} height={1880} fill="#050812" opacity={0.45} />}
  </g>;
};

// ---------- компаунд снаружи ----------
export const Compound: React.FC<{night?: boolean; raid?: boolean; gateOpen?: number}> = ({night = true, raid, gateOpen = 0}) => {
  const f = useCurrentFrame(); const sweep = Math.sin(f * 0.03) * 30;
  return <g>
    <Sky mood={night ? 'night' : 'cold'} id="cmS" />
    {/* джунгли */}
    {Array.from({length: 18}).map((_, i) => <ellipse key={i} cx={-200 + i * 140} cy={520 + rnd(i) * 30} rx={120} ry={90} fill={night ? '#0F2018' : '#2E5A3A'} />)}
    {/* корпуса */}
    {[[260, 380, 360, 7], [700, 300, 420, 9], [1200, 340, 380, 8], [1640, 400, 320, 6]].map(([x, y, w, fl], i) => <g key={i}><rect x={x} y={y} width={w} height={680 - y} fill={night ? '#4A4E56' : '#9A9EA4'} stroke="#2A2E38" strokeWidth={3} />
      {Array.from({length: fl * Math.floor(w / 60)}).map((_, k) => <rect key={k} x={x + 16 + (k % Math.floor(w / 60)) * 60} y={y + 18 + Math.floor(k / Math.floor(w / 60)) * 40} width={34} height={22} fill={night ? (rnd(k + i * 50) < 0.55 ? '#E8F2DC' : '#1A1E26') : '#5A6478'} opacity={0.9} />)}</g>)}
    {/* вышка */}
    <g transform="translate(1860,680)"><path d="M -40 0 L -20 -300 L 20 -300 L 40 0" stroke="#2A2E38" strokeWidth={10} fill="none" /><path d="M -34 -80 L 34 -160 M 34 -80 L -34 -160 M -28 -180 L 28 -260 M 28 -180 L -28 -260" stroke="#2A2E38" strokeWidth={5} /><rect x={-60} y={-370} width={120} height={70} fill="#3A3E48" /><path d="M -74 -370 L 74 -370 L 0 -410 Z" fill="#2A2E38" />
      {night && <path d={`M 0 -340 L ${-700 + sweep * 8} 0 L ${-460 + sweep * 8} 0 Z`} fill="#FFF8D8" opacity={0.14} />}<circle cx={0} cy={-340} r={12} fill="#FFF4C8" /></g>
    {/* стена + колючая проволока */}
    <rect x={-400} y={680} width={2720} height={160} fill={night ? '#6A6E74' : '#B8BCC0'} stroke="#2A2E38" strokeWidth={3} />
    {Array.from({length: 30}).map((_, i) => <line key={i} x1={-400 + i * 100} y1={680} x2={-400 + i * 100} y2={840} stroke="#2A2E38" strokeOpacity={0.3} strokeWidth={2} />)}
    {Array.from({length: 60}).map((_, i) => <circle key={i} cx={-400 + i * 46} cy={664} r={22} fill="none" stroke="#B8BEC6" strokeWidth={2.5} />)}
    {/* ворота */}
    <g transform="translate(960,680)"><rect x={-180} y={0} width={360} height={160} fill="#1A1E26" />
      <rect x={-180 - gateOpen * 170} y={0} width={180} height={160} fill="#4A4E58" stroke="#2A2E38" strokeWidth={4} /><rect x={0 + gateOpen * 170} y={0} width={180} height={160} fill="#4A4E58" stroke="#2A2E38" strokeWidth={4} />
      {Array.from({length: 8}).map((_, k) => <rect key={k} x={-170 + k * 45 + (k < 4 ? -gateOpen * 170 : gateOpen * 170)} y={10} width={6} height={140} fill="#2A2E38" />)}</g>
    <rect x={-400} y={840} width={2720} height={640} fill={night ? '#26241E' : '#6A6048'} />
    {raid && [[300, '#FF3B3B'], [1620, '#3B7BFF']].map(([x, c], i) => <Glow key={i} x={x as number} y={760} r={600} c={c as string} o={0.25 + 0.2 * Math.abs(Math.sin(f * 0.25 + i * 1.6))} id={'cmR' + i} />)}
  </g>;
};

// ---------- общежитие компаунда: двухъярусные кровати ----------
export const Bunks: React.FC = () => <g>
  <rect x={-400} y={-400} width={2720} height={1880} fill="#2E3238" />
  <g transform="translate(960,200)"><rect x={-120} y={0} width={240} height={150} fill="#0E1420" /><rect x={-120} y={0} width={240} height={150} fill="none" stroke="#5A5E64" strokeWidth={8} />{Array.from({length: 5}).map((_, k) => <rect key={k} x={-120 + k * 56} y={0} width={6} height={150} fill="#5A5E64" />)}<circle cx={60} cy={44} r={18} fill="#E8EEF6" opacity={0.7} /></g>
  {[220, 700, 1220, 1700].map((x, i) => <g key={i} transform={`translate(${x},0)`}>
    {[480, 820].map((y, k) => <g key={k}><rect x={-200} y={y} width={400} height={24} fill="#6A6E74" /><rect x={-196} y={y - 26} width={392} height={28} rx={8} fill={['#5A6A7A', '#6A5A5A', '#5A6A5A', '#6A6458'][(i + k) % 4]} /><rect x={-196} y={y - 34} width={90} height={22} rx={8} fill="#C8CCD2" /></g>)}
    <rect x={-206} y={330} width={14} height={600} fill="#4A4E54" /><rect x={192} y={330} width={14} height={600} fill="#4A4E54" /></g>)}
  <rect x={-400} y={930} width={2720} height={600} fill="#24262A" />
  <rect x={-400} y={-400} width={2720} height={1880} fill="#050A18" opacity={0.35} />
</g>;

// ---------- река на границе, ночь ----------
export const RiverNight: React.FC<{boat?: number}> = ({boat = 0.5}) => {
  const f = useCurrentFrame(); const bx = lerp(boat, 0, 1, 1500, 600, Easing.linear);
  return <g>
    <Sky mood="night" id="rvS" />
    <circle cx={1580} cy={180} r={50} fill="#F4F0DC" opacity={0.9} /><Glow x={1580} y={180} r={240} c="#F4F0DC" o={0.15} id="rvM" />
    {/* дальний берег: компаунд */}
    {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={-100 + i * 160} cy={470} rx={130} ry={60} fill="#0C1A14" />)}
    {[[200, 340, 260], [520, 300, 300], [900, 330, 240]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height={480 - y} fill="#2A2E38" />{Array.from({length: 18}).map((_, k) => <rect key={k} x={x + 14 + (k % 6) * (w / 6.3)} y={y + 14 + Math.floor(k / 6) * 34} width={18} height={14} fill={rnd(k + i * 9) < 0.6 ? '#E8F2DC' : '#14161F'} />)}</g>)}
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={100 + i * 28} cy={474} r={10} fill="none" stroke="#8A9098" strokeWidth={1.6} />)}
    <rect x={-400} y={490} width={2720} height={990} fill="#0C1A2A" />
    {Array.from({length: 30}).map((_, i) => <path key={i} d={`M ${-300 + ((i * 120 + f * 0.8) % 2600)} ${520 + (i % 8) * 60} q 40 -6 80 0`} stroke="#7AA0C8" strokeOpacity={0.25} strokeWidth={2} fill="none" />)}
    <path d={`M 1540 ${520} L 1580 1080`} stroke="#F4F0DC" strokeOpacity={0.08} strokeWidth={80} />
    {/* лодка */}
    <g transform={`translate(${bx},${720 + Math.sin(f * 0.08) * 6})`}><path d="M -260 0 L 260 0 L 210 60 L -200 60 Z" fill="#2A1E16" stroke="#14100C" strokeWidth={4} /><rect x={-260} y={-8} width={520} height={10} fill="#4A3424" />
      {[-160, -60, 40, 140].map((px, k) => <g key={k} transform={`translate(${px},-4)`}><path d="M -26 0 Q -28 -60 0 -70 Q 28 -60 26 0 Z" fill="#14161F" /><circle cx={0} cy={-86} r={18} fill="#14161F" /></g>)}
      <path d={`M ${-280} 40 q -40 10 -90 6`} stroke="#7AA0C8" strokeOpacity={0.4} strokeWidth={3} fill="none" /></g>
  </g>;
};

// ---------- дорога в джунгли с минивэном ----------
export const JungleRoad: React.FC<{t?: number}> = ({t = 0}) => {
  const f = useCurrentFrame(); const k = Math.min(1, t);
  return <g>
    <Sky mood={k > 0.6 ? 'night' : 'warm'} id="jrS" />
    <g opacity={1 - k}><g transform="translate(0,-200)"><Skyline y={760} seed={8} /></g></g>
    {Array.from({length: 26}).map((_, i) => { const x = -300 + i * 100; return <g key={i} opacity={k} transform={`translate(${x},${560 - rnd(i) * 80})`}><ellipse cx={0} cy={0} rx={110} ry={140} fill={i % 2 ? '#1E3A26' : '#264A30'} /><path d="M 0 140 L 0 300" stroke="#2A1E16" strokeWidth={14} /></g>; })}
    <rect x={-400} y={700} width={2720} height={780} fill="#2E4A2A" />
    <path d="M 760 700 L 1160 700 L 1960 1080 L -40 1080 Z" fill="#4A4640" />
    {Array.from({length: 6}).map((_, i) => { const p = ((i / 6) + f * 0.012) % 1; const y = 700 + p * 380; return <rect key={i} x={960 - 6 - p * 10} y={y} width={12 + p * 20} height={20 + p * 40} fill="#E8E0C8" opacity={0.7} />; })}
    {/* минивэн сзади */}
    <g transform={`translate(960,${930 + Math.sin(f * 0.5) * 2}) scale(1.1)`}><rect x={-200} y={-180} width={400} height={170} rx={30} fill="#E8EAEE" stroke="#2A2E38" strokeWidth={4} /><rect x={-170} y={-160} width={340} height={70} rx={12} fill="#2A3A4A" /><rect x={-200} y={-30} width={400} height={30} fill="#B8BCC4" />
      <rect x={-190} y={-60} width={50} height={24} rx={4} fill="#FF4A3A" /><rect x={140} y={-60} width={50} height={24} rx={4} fill="#FF4A3A" /><rect x={-60} y={-54} width={120} height={28} fill="#F4F6FA" stroke="#2A2E38" strokeWidth={2} /><rect x={-170} y={-10} width={60} height={30} rx={8} fill="#14161F" /><rect x={110} y={-10} width={60} height={30} rx={8} fill="#14161F" /></g>
  </g>;
};

// ---------- казино → офис мошенников ----------
export const CasinoHall: React.FC<{morph?: number; locked?: boolean}> = ({morph = 0, locked}) => {
  const f = useCurrentFrame();
  return <g>
    <defs><linearGradient id="chW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixC('#5A1A2A', '#4A4E52', morph)} /><stop offset="1" stopColor={mixC('#2A0A14', '#3A3C40', morph)} /></linearGradient></defs>
    <rect x={-400} y={-400} width={2720} height={1880} fill="url(#chW)" />
    {/* люстры */}
    {[480, 1440].map((x, i) => <g key={i} opacity={1 - morph}><path d={`M ${x} 0 L ${x} 90`} stroke="#C9A33A" strokeWidth={4} /><path d={`M ${x - 120} 90 L ${x + 120} 90 L ${x + 70} 170 L ${x - 70} 170 Z`} fill="#F2D27A" opacity={0.85} /><Glow x={x} y={140} r={380} c="#FFD88A" o={0.2} id={'chG' + i} /></g>)}
    {morph > 0 && [400, 960, 1520].map((lx, i) => <rect key={i} x={lx - 150} y={40} width={300} height={16} rx={4} fill="#E8F2F0" opacity={morph * 0.8} />)}
    {/* вывеска */}
    <g transform="translate(960,250)" opacity={1 - morph}><rect x={-300} y={-60} width={600} height={120} rx={14} fill="#1A0A10" stroke="#C9A33A" strokeWidth={5} /><T x={0} y={20} t="CASINO" s={70} c="#F2D27A" />{locked && <g><rect x={-320} y={-10} width={640} height={22} fill="#7A7E84" transform="rotate(-8)" /><T x={0} y={110} t="ЗАКРЫТО" s={40} c="#FF5A4E" /></g>}</g>
    <rect x={-400} y={700} width={2720} height={800} fill={mixC('#4A1A20', '#3A3C40', morph)} />
    {Array.from({length: 22}).map((_, i) => <path key={i} d={`M ${-400 + i * 140} 700 L ${-500 + i * 160} 1480`} stroke="#000" strokeOpacity={0.1} strokeWidth={2} />)}
    {/* игровые столы уезжают, столы с телефонами приезжают */}
    {[320, 960, 1600].map((x, i) => { const out = lerp(morph, 0, 0.5, 0, 1); const inn = lerp(morph, 0.5, 1, 0, 1); return <g key={i}>
      <g transform={`translate(${x + (i - 1) * out * 900 + (i === 1 ? out * 1400 : 0)},820)`} opacity={1 - out}><ellipse cx={0} cy={0} rx={220} ry={70} fill="#1F6A3A" stroke="#5A3A20" strokeWidth={16} /><circle cx={0} cy={-6} r={40} fill="#2A1A10" stroke="#C9A33A" strokeWidth={4} />{Array.from({length: 6}).map((_, k) => <circle key={k} cx={-150 + k * 40} cy={20} r={10} fill={['#D7263D', '#F4F6FA', '#2F80ED'][k % 3]} />)}</g>
      <g transform={`translate(${x},${700 + (1 - inn) * -900})`} opacity={inn}><rect x={-220} y={0} width={440} height={18} fill="#8A8E94" /><rect x={-210} y={18} width={12} height={90} fill="#5A5E62" /><rect x={198} y={18} width={12} height={90} fill="#5A5E62" /><PhoneRack x={0} y={-2} n={9} s={0.95} seed={i + 40} /></g></g>; })}
    {/* игровые автоматы по краям */}
    {[-60, 1980].map((x, i) => <g key={i} opacity={1 - morph} transform={`translate(${x},700)`}>{[0, 1, 2].map((k) => <g key={k} transform={`translate(${(i ? -1 : 1) * k * 130},0)`}><rect x={-50} y={-260} width={100} height={260} rx={10} fill="#6A1A2A" stroke="#C9A33A" strokeWidth={3} /><rect x={-36} y={-200} width={72} height={60} fill="#F4F0DC" /><T x={0} y={-158} t="777" s={28} c="#C8102E" /><circle cx={0} cy={-230} r={10} fill={f % 20 < 10 ? '#FFD84A' : '#C83A2A'} /></g>)}</g>)}
  </g>;
};

// ---------- комната видеозвонков (дипфейк) ----------
export const RingRoom: React.FC<{children?: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#2A2C34" />
    <rect x={1200} y={100} width={600} height={560} fill="#1A1C24" />{Array.from({length: 8}).map((_, i) => <rect key={i} x={1220 + (i % 4) * 140} y={130 + Math.floor(i / 4) * 260} width={120} height={230} fill="#22252E" stroke="#14161F" strokeWidth={3} />)}
    <g transform="translate(520,520)"><circle r={190} fill="none" stroke="#F8F4EA" strokeWidth={30} /><circle r={190} fill="none" stroke="#fff" strokeWidth={12} opacity={0.9} /><Glow x={0} y={0} r={520} c="#FFF8EA" o={0.2} id="rrG" /><rect x={-6} y={190} width={12} height={380} fill="#2A2E38" /><path d="M -90 570 L 0 450 L 90 570" stroke="#2A2E38" strokeWidth={8} fill="none" /></g>
    <g transform="translate(520,520)"><rect x={-60} y={-40} width={120} height={80} rx={12} fill="#14161F" /><circle cx={0} cy={0} r={26} fill="#2A3A5A" stroke="#5A6A8A" strokeWidth={4} /><circle cx={40} cy={-26} r={5} fill={f % 30 < 15 ? '#FF3B3B' : '#5A1A1A'} /></g>
    <rect x={-400} y={880} width={2720} height={600} fill="#1E2026" />
    <g transform="translate(1420,760)"><rect x={-260} y={0} width={520} height={20} fill="#3A3E48" /><rect x={-240} y={20} width={14} height={110} fill="#2A2E38" /><rect x={226} y={20} width={14} height={110} fill="#2A2E38" />
      <g transform="translate(0,-10)"><path d="M -180 0 L 180 0 L 200 12 L -200 12 Z" fill="#9AA4B4" /><rect x={-170} y={-230} width={340} height={230} rx={8} fill="#14161F" /><clipPath id="rrScr"><rect x={-158} y={-218} width={316} height={206} /></clipPath><g clipPath="url(#rrScr)"><rect x={-158} y={-218} width={316} height={206} fill="#2A3A4A" />{children}</g>
        <rect x={-158} y={-218} width={316} height={26} fill="#000" opacity={0.5} /><circle cx={-140} cy={-205} r={6} fill="#FF3B3B" /><T x={-126} y={-198} t="LIVE · FACE SWAP" s={16} c="#fff" a="start" w={260} /></g></g>
  </g>;
};

// ---------- фотокарточка (лента соцсети) ----------
type PhotoKind = 'sea' | 'gym' | 'cafe' | 'dog' | 'yacht' | 'breakfast' | 'house' | 'family';
export const PhotoBg: React.FC<{kind: PhotoKind; w: number; h: number}> = ({kind, w, h}) => {
  const f = useCurrentFrame();
  if (kind === 'sea' || kind === 'yacht' || kind === 'house') return <g><rect width={w} height={h * 0.55} fill="#8FD3F0" /><circle cx={w * 0.78} cy={h * 0.18} r={h * 0.08} fill="#FFF4C8" /><rect y={h * 0.55} width={w} height={h * 0.25} fill="#1E9CC0" /><rect y={h * 0.8} width={w} height={h * 0.2} fill="#EED9A8" />
    {kind === 'yacht' && <g transform={`translate(${w * 0.3},${h * 0.62})`}><path d={`M ${-w * 0.22} 0 L ${w * 0.22} 0 L ${w * 0.17} ${h * 0.08} L ${-w * 0.18} ${h * 0.08} Z`} fill="#F4F6FA" stroke="#5A6070" strokeWidth={2} /><rect x={-w * 0.12} y={-h * 0.08} width={w * 0.2} height={h * 0.08} fill="#E8EEF6" stroke="#5A6070" strokeWidth={2} /><path d={`M 0 ${-h * 0.08} L 0 ${-h * 0.36} L ${w * 0.15} ${-h * 0.1} Z`} fill="#fff" stroke="#9AA4B4" strokeWidth={2} /></g>}
    {kind === 'house' && <g transform={`translate(${w * 0.5},${h * 0.8})`}><rect x={-w * 0.2} y={-h * 0.24} width={w * 0.4} height={h * 0.24} fill="#F4EEE4" stroke="#6A5A4A" strokeWidth={3} /><path d={`M ${-w * 0.25} ${-h * 0.24} L 0 ${-h * 0.42} L ${w * 0.25} ${-h * 0.24} Z`} fill="#C8643C" /><rect x={-w * 0.04} y={-h * 0.14} width={w * 0.08} height={h * 0.14} fill="#6A4A3A" /></g>}</g>;
  if (kind === 'gym') return <g><rect width={w} height={h} fill="#3A3E48" /><rect y={h * 0.75} width={w} height={h * 0.25} fill="#2A2C30" />{[0.2, 0.8].map((x, i) => <g key={i}><rect x={w * x - 8} y={h * 0.2} width={16} height={h * 0.55} fill="#14161F" /><rect x={w * x - 40} y={h * 0.3} width={80} height={10} fill="#9AA4B4" /></g>)}</g>;
  if (kind === 'cafe') return <g><rect width={w} height={h} fill="#E8D4B8" /><rect y={h * 0.2} width={w} height={h * 0.35} fill="#8FC8E8" /><path d={`M 0 ${h * 0.2} L ${w} ${h * 0.2}`} stroke="#6A4A3A" strokeWidth={10} />{Array.from({length: 6}).map((_, i) => <path key={i} d={`M ${i * w / 6} ${h * 0.12} l ${w / 12} ${h * 0.08} l ${w / 12} ${-h * 0.08}`} fill={i % 2 ? '#C8102E' : '#F4F6FA'} />)}<rect x={w * 0.1} y={h * 0.78} width={w * 0.8} height={10} fill="#6A4A3A" /></g>;
  if (kind === 'dog') return <g><rect width={w} height={h} fill="#A8D88A" /><rect width={w} height={h * 0.4} fill="#B8E2F2" /><g transform={`translate(${w * 0.5},${h * 0.8})`}><ellipse cx={0} cy={-h * 0.12} rx={w * 0.2} ry={h * 0.1} fill="#D8A860" /><circle cx={w * 0.17} cy={-h * 0.25} r={h * 0.09} fill="#D8A860" /><ellipse cx={w * 0.12} cy={-h * 0.27} rx={h * 0.035} ry={h * 0.07} fill="#A8783A" /><circle cx={w * 0.2} cy={-h * 0.27} r={3} fill="#111" /><circle cx={w * 0.25} cy={-h * 0.22} r={5} fill="#111" />{[-0.12, -0.04, 0.06, 0.14].map((x, i) => <rect key={i} x={w * x} y={-h * 0.05} width={10} height={h * 0.07} fill="#D8A860" />)}<path d={`M ${-w * 0.2} ${-h * 0.15} q -20 -20 ${-10 + Math.sin(f * 0.3) * 8} -40`} stroke="#D8A860" strokeWidth={8} fill="none" /></g></g>;
  if (kind === 'breakfast') return <g><rect width={w} height={h} fill="#F4EEE4" /><circle cx={w * 0.42} cy={h * 0.55} r={h * 0.26} fill="#fff" stroke="#D8CCBA" strokeWidth={4} /><ellipse cx={w * 0.42} cy={h * 0.55} rx={h * 0.1} ry={h * 0.08} fill="#F4F6FA" /><circle cx={w * 0.42} cy={h * 0.55} r={h * 0.045} fill="#F2B84B" /><g transform={`translate(${w * 0.8},${h * 0.5})`}><rect x={-26} y={-30} width={52} height={60} rx={8} fill="#E8E4D8" stroke="#9A8E7A" strokeWidth={2} /><ellipse cx={0} cy={-28} rx={22} ry={6} fill="#6A3A1A" /></g></g>;
  return <g><rect width={w} height={h} fill="#C8D8E8" /><rect y={h * 0.7} width={w} height={h * 0.3} fill="#A8B8A0" /></g>;
};
export const PhotoCard: React.FC<{x: number; y: number; w?: number; h?: number; kind: PhotoKind; rot?: number; at?: number; children?: React.ReactNode; id: string; caption?: string; stamp?: string; stampAt?: number}> = ({x, y, w = 340, h = 340, kind, rot = 0, at = 0, children, id, caption, stamp, stampAt}) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = pop(f, at, 12);
  const sk = stamp && stampAt !== undefined ? pop(f, stampAt, 8) : 0;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${Math.min(1.04, k)})`}>
    <rect x={-w / 2 - 16 + 8} y={-h / 2 - 16 + 12} width={w + 32} height={h + (caption ? 90 : 32)} rx={6} fill="#000" opacity={0.25} />
    <rect x={-w / 2 - 16} y={-h / 2 - 16} width={w + 32} height={h + (caption ? 90 : 32)} rx={6} fill="#FBF8F2" />
    <clipPath id={id}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath>
    <g clipPath={`url(#${id})`}><g transform={`translate(${-w / 2},${-h / 2})`}><PhotoBg kind={kind} w={w} h={h} />{children}</g></g>
    {caption && <T x={0} y={h / 2 + 48} t={caption} s={30} c="#2A2E38" w={w} wt={800} />}
    {sk > 0 && <g transform={`rotate(-14) scale(${1 + (1 - Math.min(1, sk)) * 1.5})`} opacity={Math.min(1, sk)}><rect x={-w * 0.48} y={-46} width={w * 0.96} height={92} rx={10} fill="none" stroke="#D7263D" strokeWidth={8} /><T x={0} y={20} t={stamp!} s={56} c="#D7263D" w={w * 0.86} /></g>}
  </g>;
};

// ---------- телефон: приложение фейковой «биржи» ----------
export const SCAM_NAME = 'VELORA·X';
export const ScamApp: React.FC<{balance?: string; delta?: string; state?: 'ok' | 'withdrawOk' | 'tax' | 'blocked' | 'deposit'; at?: number; tax?: string}> = ({balance = '$ 540', delta = '+0 %', state = 'ok', at = 0, tax = '$ 16 800'}) => {
  const f = useCurrentFrame(); const on = f >= at;
  return <g>
    <rect x={-148} y={-316} width={296} height={632} fill="#0D1424" />
    <rect x={-148} y={-316} width={296} height={86} fill="#151E34" /><circle cx={-116} cy={-258} r={14} fill="none" stroke="#F2B84B" strokeWidth={4} /><text x={-94} y={-250} fontFamily={FONT} fontWeight={900} fontSize={22} fill="#F2B84B">{SCAM_NAME}</text>
    <text x={-128} y={-210} fontFamily={FONT} fontWeight={700} fontSize={15} fill="#8A9AB8">Баланс счёта</text>
    <text x={-128} y={-166} fontFamily={FONT} fontWeight={900} fontSize={fitT(balance, 250, 42)} fill="#fff">{balance}</text>
    <text x={-128} y={-136} fontFamily={FONT} fontWeight={900} fontSize={20} fill="#3DDC84">{delta}</text>
    <g transform="translate(-130,-110)"><path d={`M 0 140 ${Array.from({length: 14}).map((_, i) => `L ${i * 20} ${120 - i * 7 - rnd(i * 3) * 26}`).join(' ')}`} stroke="#3DDC84" strokeWidth={3.5} fill="none" /><path d={`M 0 160 ${Array.from({length: 14}).map((_, i) => `L ${i * 20} ${120 - i * 7 - rnd(i * 3) * 26}`).join(' ')} L 260 160 Z`} fill="#3DDC84" opacity={0.12} /></g>
    {[['Пополнить', '#2F80ED', -70], ['Вывести', '#3DDC84', 70]].map(([t, c, x], i) => <g key={i} transform={`translate(${x},110)`}><rect x={-62} y={-26} width={124} height={52} rx={14} fill={c as string} /><text x={0} y={7} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={18} fill="#fff">{t}</text></g>)}
    <rect x={-130} y={160} width={260} height={130} rx={12} fill="#151E34" /><text x={-114} y={190} fontFamily={FONT} fontWeight={800} fontSize={14} fill="#8A9AB8">Поддержка 24/7 · Лицензия</text>{[0, 1, 2].map((k) => <rect key={k} x={-114} y={206 + k * 22} width={180 - k * 30} height={10} rx={5} fill="#2A3A5A" />)}
    {on && state === 'withdrawOk' && <g transform={`scale(${Math.min(1, pop(f, at, 10))})`}><rect x={-130} y={-60} width={260} height={130} rx={18} fill="#1F7A4A" /><text x={0} y={-12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#fff">Вывод выполнен</text><text x={0} y={28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff">10 000 ₽</text></g>}
    {on && state === 'tax' && <g transform={`scale(${Math.min(1, pop(f, at, 10))})`}><rect x={-138} y={-90} width={276} height={200} rx={18} fill="#F4F6FA" stroke="#D7263D" strokeWidth={4} /><text x={0} y={-50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill="#D7263D">Вывод приостановлен</text><text x={0} y={-16} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={15} fill="#1A1C26">Оплатите налог 20 %:</text><text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#1A1C26">{tax}</text><rect x={-90} y={54} width={180} height={40} rx={12} fill="#D7263D" /><text x={0} y={81} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={18} fill="#fff">Оплатить</text></g>}
    {on && state === 'blocked' && <g><rect x={-148} y={-316} width={296} height={632} fill="#1A0A10" opacity={0.85} /><circle cx={0} cy={-40} r={60} fill="none" stroke="#FF5A4E" strokeWidth={10} /><path d="M -42 2 L 42 -82" stroke="#FF5A4E" strokeWidth={10} /><text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#FF8A7A">Аккаунт</text><text x={0} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#FF8A7A">заблокирован</text></g>}
    {on && state === 'deposit' && <g transform={`scale(${Math.min(1, pop(f, at, 10))})`}><rect x={-138} y={-80} width={276} height={180} rx={18} fill="#F4F6FA" /><text x={0} y={-42} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={19} fill="#1A1C26">Пополнение через P2P</text><text x={0} y={-8} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={15} fill="#5A6070">Переведите на карту:</text><text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#1A1C26">•••• 4417 · Даниил К.</text><rect x={-90} y={48} width={180} height={38} rx={12} fill="#2F80ED" /><text x={0} y={74} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={17} fill="#fff">Я оплатил</text></g>}
  </g>;
};

// ---------- переписка (свой чат с аватаром и статусами) ----------
export type Msg = {t: string; me?: boolean; at?: number; read?: boolean; voice?: boolean};
export const Chat: React.FC<{title?: string; sub?: string; msgs: Msg[]; avatar?: string; dark?: boolean; gone?: boolean; typing?: number}> = ({title = 'Алекс', sub = 'в сети', msgs, avatar = '#8FD3F0', dark, gone, typing}) => {
  const f = useCurrentFrame(); let y = -206;
  return <g><rect x={-148} y={-316} width={296} height={632} fill={dark ? '#0E1520' : '#E8E2D6'} />
    {Array.from({length: 12}).map((_, i) => <circle key={i} cx={-120 + (i % 4) * 80} cy={-200 + Math.floor(i / 4) * 200} r={30} fill={dark ? '#141E2A' : '#DED6C8'} />)}
    <rect x={-148} y={-316} width={296} height={92} fill={dark ? '#18222E' : '#3E6A8A'} />
    {gone ? <circle cx={-114} cy={-256} r={20} fill="#8A9098" /> : <g><circle cx={-114} cy={-256} r={20} fill={avatar} /><circle cx={-114} cy={-261} r={8} fill="#E0A882" /><path d="M -128 -241 Q -114 -254 -100 -241" fill="#3A5A7A" /></g>}
    <text x={-86} y={-256} fontFamily={FONT} fontWeight={900} fontSize={fitT(gone ? 'Удалённый аккаунт' : title, 220, 20)} fill="#fff">{gone ? 'Удалённый аккаунт' : title}</text><text x={-86} y={-236} fontFamily={FONT} fontWeight={700} fontSize={13} fill="#C8D8EC">{gone ? 'был(а) давно' : sub}</text>
    {msgs.map((m, i) => { if (f < (m.at ?? 0)) return null; const lines = m.voice ? ['▶  ▂▅▇▅▃▆▂▅▇▃ 0:24'] : wrap(m.t, 18);
      const hh = lines.length * 24 + 20; const yy = y; y += hh + 12; const k = pop(f, m.at ?? 0, 8);
      return <g key={i} transform={`translate(0,${yy}) scale(${Math.min(1, k)})`}><rect x={m.me ? -56 : -136} y={0} width={192} height={hh} rx={14} fill={m.me ? '#DCF5C8' : '#fff'} />
        {lines.map((l, k2) => <text key={k2} x={m.me ? -46 : -126} y={26 + k2 * 24} fontFamily={FONT} fontWeight={800} fontSize={17} fill={m.voice ? '#2F80ED' : '#1A1C26'}>{l}</text>)}
        {m.me && <text x={124} y={hh - 6} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={12} fill={m.read ? '#2F80ED' : '#8A9098'}>✓✓</text>}</g>; })}
    {typing !== undefined && f >= typing && <g transform={`translate(-80,${y + 10})`}><rect x={-56} y={0} width={90} height={36} rx={14} fill="#fff" />{[0, 1, 2].map((k) => <circle key={k} cx={-30 + k * 22} cy={18} r={5} fill="#8A9098" opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.2 + k))} />)}</g>}
    <rect x={-148} y={262} width={296} height={54} fill={dark ? '#18222E' : '#F4F0E8'} /><rect x={-134} y={274} width={220} height={30} rx={15} fill={dark ? '#0E1520' : '#fff'} /><circle cx={118} cy={289} r={16} fill="#3E6A8A" />
  </g>;
};

// ---------- сайт фейковой биржи (для монитора 1920×1080) + «разрез» ----------
export const FakeSite: React.FC<{cut?: number; balance?: string}> = ({cut = 0, balance = '50 000 ₽'}) => {
  const f = useCurrentFrame(); const cx = 1920 * (1 - cut);
  return <g>
    <rect width={1920} height={1080} fill="#0D1424" />
    <rect width={1920} height={110} fill="#151E34" /><circle cx={90} cy={55} r={30} fill="none" stroke="#F2B84B" strokeWidth={8} /><text x={140} y={74} fontFamily={FONT} fontWeight={900} fontSize={50} fill="#F2B84B">{SCAM_NAME}</text>
    {['Рынки', 'Торговля', 'Поддержка 24/7'].map((t, i) => <text key={i} x={900 + i * 280} y={70} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#C8D2E8">{t}</text>)}
    <g transform="translate(120,200)"><rect width={1100} height={620} rx={20} fill="#151E34" /><g transform="translate(30,40)"><rect width={1040} height={540} fill="#0D1424" />{Array.from({length: 30}).map((_, i) => { const o = 0.5 + Math.sin(i * 0.5) * 0.15 + i * 0.012, c = o + (rnd(i) - 0.35) * 0.1; const up = c > o; const h1 = 540 - Math.max(o, c) * 480, h2 = 540 - Math.min(o, c) * 480; return <g key={i}><line x1={20 + i * 34} x2={20 + i * 34} y1={h1 - 12} y2={h2 + 12} stroke={up ? '#3DDC84' : '#FF5A4E'} strokeWidth={2} /><rect x={8 + i * 34} y={h1} width={24} height={Math.max(4, h2 - h1)} fill={up ? '#3DDC84' : '#FF5A4E'} /></g>; })}</g></g>
    <g transform="translate(1300,200)"><rect width={500} height={300} rx={20} fill="#151E34" /><text x={40} y={70} fontFamily={FONT} fontWeight={700} fontSize={30} fill="#8A9AB8">Ваш баланс</text><text x={40} y={160} fontFamily={FONT} fontWeight={900} fontSize={fitT(balance, 420, 80)} fill="#fff">{balance}</text><text x={40} y={230} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#3DDC84">+30 %</text></g>
    <g transform="translate(1300,540)"><rect width={500} height={280} rx={20} fill="#F4F0DC" /><circle cx={250} cy={110} r={70} fill="none" stroke="#C9A33A" strokeWidth={8} /><text x={250} y={124} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#C9A33A">LICENSE</text><text x={250} y={240} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#5A5040">«лицензия» — картинка</text></g>
    {cut > 0 && <g>
      <clipPath id="fsCut"><rect x={cx} y={0} width={1920 - cx} height={1080} /></clipPath>
      <g clipPath="url(#fsCut)"><rect width={1920} height={1080} fill="#E8E4DA" /><text x={1000} y={170} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#1A1C26">БАЗА ДАННЫХ МОШЕННИКОВ</text>
        <g transform="translate(1000,200)">{[['клиент', 'баланс', 'показать'], ['Марина', balance, '+30 %'], ['Джон', '$ 12 000', '+18 %'], ['Анна', '€ 8 400', '+25 %'], ['Ли', '$ 30 000', '+40 %']].map((r, i) => <g key={i} transform={`translate(0,${i * 110})`}><rect width={860} height={100} fill={i === 0 ? '#2A2E38' : i === 1 ? '#FFE8A8' : '#fff'} stroke="#9AA0A8" strokeWidth={2} />{r.map((c, k) => <text key={k} x={30 + k * 290} y={64} fontFamily={FONT} fontWeight={900} fontSize={i === 0 ? 30 : 38} fill={i === 0 ? '#fff' : '#1A1C26'}>{c}</text>)}</g>)}</g>
        <g transform="translate(1440,860)"><rect x={-300} y={0} width={600} height={30} fill="#6A4A34" /><rect x={-130} y={-120} width={260} height={120} rx={8} fill="#2A2E38" /><T x={0} y={-50} t="ввод: +30 %" s={34} c="#3DDC84" w={230} /></g></g>
      <line x1={cx} y1={0} x2={cx} y2={1080} stroke="#FFB020" strokeWidth={10} strokeDasharray="30 18" strokeDashoffset={-f * 3} /></g>}
  </g>;
};

// ---------- ферма: 4 стадии ----------
const ICON: Record<string, (c: string) => React.ReactNode> = {
  rod: (c) => <g><path d="M -60 60 L 50 -60" stroke={c} strokeWidth={10} strokeLinecap="round" /><path d="M 50 -60 Q 70 0 50 40" stroke={c} strokeWidth={3} fill="none" /><path d="M 50 40 q -10 18 6 22" stroke={c} strokeWidth={5} fill="none" /></g>,
  trough: (c) => <g><path d="M -70 -10 L 70 -10 L 50 50 L -50 50 Z" fill="none" stroke={c} strokeWidth={9} />{[-40, -10, 20, 45].map((x, i) => <path key={i} d={`M ${x} -40 l 8 -14 l 8 14 Z`} fill={c} />)}<path d="M -20 -60 C -40 -90, -70 -60, -20 -30 C 30 -60, 0 -90, -20 -60" fill="#FF5A4E" opacity={0.9} transform="translate(40,-10) scale(0.6)" /></g>,
  chart: (c) => <g><path d="M -60 50 L -60 -60 M -60 50 L 70 50" stroke={c} strokeWidth={8} /><path d="M -50 30 L -10 0 L 20 14 L 60 -50" stroke="#3DDC84" strokeWidth={10} fill="none" strokeLinecap="round" /><path d="M 60 -50 l -26 2 l 16 20 Z" fill="#3DDC84" /></g>,
  cliff: (c) => <g><path d="M -70 -20 L 10 -20 L 10 60" stroke={c} strokeWidth={9} fill="none" /><path d="M 10 -20 L 70 -20" stroke={c} strokeWidth={9} strokeDasharray="10 10" /><path d="M 30 0 l 0 50 M 18 36 l 12 14 l 12 -14" stroke="#FF5A4E" strokeWidth={7} fill="none" /></g>,
  cam: (c) => <g><rect x={-60} y={-36} width={90} height={72} rx={12} fill="none" stroke={c} strokeWidth={9} /><path d="M 30 -16 L 66 -36 L 66 36 L 30 16" fill="none" stroke={c} strokeWidth={9} strokeLinejoin="round" /></g>,
  lens: (c) => <g><circle cx={-12} cy={-12} r={40} fill="none" stroke={c} strokeWidth={10} /><path d="M 18 18 L 60 60" stroke={c} strokeWidth={14} strokeLinecap="round" /></g>,
  pair: (c) => <g>{[-30, 30].map((x, i) => <g key={i}><circle cx={x} cy={-30} r={22} fill={c} /><path d={`M ${x - 36} 50 Q ${x - 36} 0 ${x} 0 Q ${x + 36} 0 ${x + 36} 50 Z`} fill={c} /></g>)}</g>,
  lock: (c) => <g><path d="M -34 -6 L -34 -36 Q -34 -70 0 -70 Q 34 -70 34 -36 L 34 -6" stroke={c} strokeWidth={10} fill="none" /><rect x={-52} y={-8} width={104} height={74} rx={12} fill={c} /><circle cx={0} cy={22} r={10} fill="#1A1C26" /></g>,
  heart: (c) => <path d="M 0 60 C -90 0, -60 -70, 0 -30 C 60 -70, 90 0, 0 60 Z" fill={c} />,
  shh: (c) => <g><path d="M -50 0 Q 0 30 50 0" stroke={c} strokeWidth={10} fill="none" /><rect x={-8} y={-70} width={16} height={100} rx={8} fill="#E0A882" /></g>,
  clock: (c) => <g><circle r={60} fill="none" stroke={c} strokeWidth={10} /><path d="M 0 0 L 0 -40 M 0 0 L 28 16" stroke={c} strokeWidth={9} strokeLinecap="round" /></g>,
  coin: (c) => <g><circle r={56} fill="#F2B84B" stroke="#C98410" strokeWidth={8} /><text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#7A4A10">₽</text></g>,
  scales: (c) => <g><path d="M 0 -60 L 0 50 M -70 -40 L 70 -40 M -40 50 L 40 50" stroke={c} strokeWidth={8} /><path d="M -70 -40 L -94 10 L -46 10 Z M 70 -40 L 46 10 L 94 10 Z" fill="none" stroke={c} strokeWidth={6} /></g>,
  family: (c) => <g>{[-50, 0, 50].map((x, i) => <g key={i}><circle cx={x} cy={i === 1 ? -14 : -30} r={i === 1 ? 16 : 22} fill={c} /><path d={`M ${x - (i === 1 ? 22 : 32)} 50 Q ${x} ${i === 1 ? 0 : -10} ${x + (i === 1 ? 22 : 32)} 50 Z`} fill={c} /></g>)}</g>,
  shield: (c) => <path d="M 0 -66 L 56 -44 Q 56 30 0 66 Q -56 30 -56 -44 Z" fill="none" stroke={c} strokeWidth={10} />,
};
export const Icon: React.FC<{k: string; x?: number; y?: number; s?: number; c?: string}> = ({k, x = 0, y = 0, s = 1, c = P.cream}) => <g transform={`translate(${x},${y}) scale(${s})`}>{ICON[k](c)}</g>;

export const FarmStages: React.FC<{hi?: number[]; at?: number[]; y?: number}> = ({hi = [], at = [0, 0, 0, 0], y = 520}) => {
  const f = useCurrentFrame();
  const st = [['rod', 'НАЙТИ'], ['trough', 'ОТКОРМИТЬ'], ['chart', 'ПОКАЗАТЬ ПРИБЫЛЬ'], ['cliff', 'ЗАБРАТЬ ВСЁ']];
  return <g>{st.map(([ic, t], i) => { const k = pop(f, at[i], 12); if (f < at[i]) return null; const on = hi.length === 0 || hi.includes(i); const c = i === 3 ? P.coral : P.amber;
    return <g key={i} transform={`translate(${300 + i * 440},${y}) scale(${Math.min(1, k)})`} opacity={on ? 1 : 0.3}>
      <circle r={130} fill="#16233B" stroke={on ? c : '#4A5568'} strokeWidth={8} /><T x={-96} y={-74} t={String(i + 1)} s={44} c={c} a="middle" />
      <Icon k={ic} s={1.2} c={P.cream} /><T x={0} y={200} t={t} s={40} c={on ? P.cream : P.mist} w={400} />
      {i < 3 && <path d="M 150 0 L 280 0 M 262 -16 L 284 0 L 262 16" stroke={P.mist} strokeWidth={6} fill="none" opacity={0.6} />}</g>; })}</g>;
};

// ---------- воронка ----------
export const Funnel: React.FC<{steps: [string, string][]; at?: number[]; x?: number; y?: number}> = ({steps, at = [], x = 760, y = 240}) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y})`}>{steps.map(([n, t], i) => { const a = at[i] ?? 0; if (f < a) return null; const k = lerp(f, a, a + 12, 0, 1); const w1 = 1000 - i * 200, w2 = 1000 - (i + 1) * 200; const yy = i * 170;
    const c = [P.navy2, '#2A4A6A', '#3A5A7A', P.coral][i] ?? P.navy2;
    return <g key={i} opacity={k}><path d={`M ${-w1 / 2} ${yy} L ${w1 / 2} ${yy} L ${w2 / 2} ${yy + 150} L ${-w2 / 2} ${yy + 150} Z`} fill={c} stroke={P.cream} strokeWidth={3} />
      <T x={0} y={yy + 98} t={n} s={70} c={i === 3 ? P.white : P.amber} w={Math.max(160, w2)} /><T x={w1 / 2 + 40} y={yy + 92} t={t} s={46} c={P.cream} a="start" w={560} /></g>; })}</g>;
};

// ---------- ступени вниз (каждая новая «плата») ----------
export const StepsDown: React.FC<{items: string[]; at?: number[]; x?: number; y?: number; c?: string}> = ({items, at = [], x = 260, y = 220, c = P.coral}) => {
  const f = useCurrentFrame();
  return <g>{items.map((t, i) => { const a = at[i] ?? 0; if (f < a) return null; const k = pop(f, a, 10); const xx = x + i * 330, yy = y + i * 160;
    return <g key={i} transform={`translate(${xx},${yy})`} opacity={Math.min(1, k)}><rect x={0} y={0} width={420} height={150} fill={mixC('#3A2030', '#16233B', 1 - i / items.length)} stroke={c} strokeWidth={4} />
      <T x={210} y={56} t={`${i + 1}.`} s={40} c={c} /><T x={210} y={112} t={t} s={40} c={P.cream} w={390} />
      {i < items.length - 1 && <path d="M 420 75 Q 480 75 480 150" stroke={c} strokeWidth={5} fill="none" strokeDasharray="10 8" />}</g>; })}</g>;
};

// ---------- карта Юго-Восточной Азии (стилизованно) ----------
export const SEAMap: React.FC<{dots?: [number, number, string?][]; at?: number}> = ({dots = [], at = 0}) => {
  const f = useCurrentFrame();
  const land = '#2A3E58', edge = '#5A7A9A';
  return <g>
    <rect width={1920} height={1080} fill="#0F1A2E" />
    {Array.from({length: 20}).map((_, i) => <line key={i} x1={i * 100} y1={0} x2={i * 100} y2={1080} stroke="#1A2A44" strokeWidth={1} />)}
    {/* Мьянма */}<path d="M 520 120 L 700 140 L 760 300 L 720 480 L 780 640 L 740 820 L 680 700 L 600 560 L 520 420 L 460 260 Z" fill={land} stroke={edge} strokeWidth={3} />
    {/* Таиланд */}<path d="M 760 300 L 900 320 L 960 460 L 900 560 L 820 600 L 800 760 L 760 900 L 740 820 L 780 640 L 720 480 Z" fill="#33506E" stroke={edge} strokeWidth={3} />
    {/* Лаос */}<path d="M 900 200 L 1020 240 L 1100 380 L 1120 520 L 1040 520 L 960 460 L 900 320 Z" fill={land} stroke={edge} strokeWidth={3} />
    {/* Камбоджа */}<path d="M 900 560 L 960 460 L 1040 520 L 1120 520 L 1120 640 L 1040 700 L 940 680 Z" fill="#33506E" stroke={edge} strokeWidth={3} />
    {/* Вьетнам */}<path d="M 1020 240 L 1120 180 L 1200 260 L 1180 420 L 1220 560 L 1180 720 L 1060 760 L 1040 700 L 1120 640 L 1120 520 L 1100 380 Z" fill={land} stroke={edge} strokeWidth={3} />
    {/* Китай сверху */}<path d="M 400 0 L 1500 0 L 1500 160 L 1200 260 L 1120 180 L 1020 240 L 900 200 L 700 140 L 520 120 L 420 60 Z" fill="#22324A" stroke={edge} strokeWidth={2} />
    {[['МЬЯНМА', 600, 380], ['ТАИЛАНД', 860, 420], ['ЛАОС', 1010, 340], ['КАМБОДЖА', 1020, 600], ['ВЬЕТНАМ', 1210, 470], ['КИТАЙ', 960, 90]].map(([t, x, y], i) => <T key={i} x={x as number} y={y as number} t={t as string} s={30} c={P.mist} w={260} wt={800} />)}
    {dots.map(([x, y, l], i) => { const k = pop(f, at + i * 6, 10); if (f < at + i * 6) return null; const pulse = (f * 0.04 + i * 0.3) % 1; return <g key={i} transform={`translate(${x},${y})`}><circle r={14 + pulse * 50} fill="none" stroke={P.coral} strokeWidth={4} opacity={1 - pulse} /><circle r={14 * Math.min(1, k)} fill={P.coral} />{l && <T x={0} y={-30} t={l} s={26} c={P.cream} w={300} />}</g>; })}
  </g>;
};

// ---------- карточка термина ----------
export const TermCard: React.FC<{term: string; def: string; at?: number; y?: number; c?: string}> = ({term, def, at = 0, y = 540, c = P.amber}) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = lerp(f, at, at + 14, 0, 1, Easing.out(Easing.back(1.2)));
  const lines = wrap(def, 42); const h = 170 + lines.length * 62;
  return <g transform={`translate(960,${y + (1 - k) * 160})`} opacity={Math.min(1, k * 1.4)}>
    <rect x={-760 + 10} y={-h / 2 + 14} width={1520} height={h} rx={28} fill="#000" opacity={0.3} />
    <rect x={-760} y={-h / 2} width={1520} height={h} rx={28} fill={P.paper} stroke={OUT} strokeWidth={4} /><rect x={-760} y={-h / 2} width={22} height={h} rx={8} fill={c} />
    <T x={-700} y={-h / 2 + 96} t={term} s={70} c={P.ink} a="start" w={1400} />
    {lines.map((l, i) => <text key={i} x={-700} y={-h / 2 + 170 + i * 62} fontFamily={FONT} fontWeight={700} fontSize={46} fill="#3A3E48">{l}</text>)}
  </g>;
};

// ---------- СТОП-КАДР: красная рамка поверх кадра ----------
export const StopFrame: React.FC<{n: number; at?: number}> = ({n, at = 0}) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = lerp(f, at, at + 8, 0, 1); const blink = Math.floor((f - at) / 15) % 2 === 0;
  return <g opacity={k}>
    <rect x={0} y={0} width={1920} height={1080} fill="#3A0A10" opacity={0.18} style={{mixBlendMode: 'multiply'}} />
    <rect x={18} y={18} width={1884} height={1044} fill="none" stroke="#FF3B3B" strokeWidth={14} />
    <g transform="translate(60,52)"><rect x={0} y={0} width={n ? 480 : 420} height={84} rx={12} fill="#FF3B3B" /><rect x={24} y={20} width={14} height={44} fill="#fff" opacity={blink ? 1 : 0.4} /><rect x={46} y={20} width={14} height={44} fill="#fff" opacity={blink ? 1 : 0.4} />
      <text x={84} y={58} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff">{n ? `СТОП-КАДР ${n}` : 'СТОП-КАДР'}</text></g>
  </g>;
};

// ---------- интерфейс госпортала: самозапрет ----------
export const GovUI: React.FC<{onAt?: number}> = ({onAt = 30}) => {
  const f = useCurrentFrame(); const k = lerp(f, onAt, onAt + 10, 0, 1);
  return <g><rect x={-148} y={-316} width={296} height={632} fill="#EEF2F8" />
    <rect x={-148} y={-316} width={296} height={86} fill="#0D4CD3" /><text x={-128} y={-250} fontFamily={FONT} fontWeight={900} fontSize={22} fill="#fff">Госуслуги</text>
    <text x={-128} y={-200} fontFamily={FONT} fontWeight={900} fontSize={20} fill="#1A1C26">Самозапрет</text><text x={-128} y={-176} fontFamily={FONT} fontWeight={900} fontSize={20} fill="#1A1C26">на кредиты</text>
    {[['Кредиты в банках', -110], ['Займы в МФО', -30], ['Онлайн-займы', 50]].map(([t, y], i) => <g key={i} transform={`translate(0,${y})`}><rect x={-130} y={-30} width={260} height={64} rx={12} fill="#fff" /><text x={-114} y={8} fontFamily={FONT} fontWeight={800} fontSize={15} fill="#1A1C26">{t}</text>
      <rect x={60} y={-14} width={56} height={30} rx={15} fill={mixC('#C8CCD4', '#1FA37A', Math.min(1, Math.max(0, k * 3 - i)))} /><circle cx={75 + 26 * Math.min(1, Math.max(0, k * 3 - i))} cy={1} r={12} fill="#fff" /></g>)}
    {k >= 1 && <g><rect x={-130} y={120} width={260} height={70} rx={12} fill="#1FA37A" /><text x={0} y={163} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill="#fff">Запрет установлен ✓</text></g>}
  </g>;
};

// ---------- банк: доверенное лицо ----------
export const TrustUI: React.FC<{askAt?: number; name?: string}> = ({askAt = 40, name = 'Ольга (сестра)'}) => {
  const f = useCurrentFrame(); const k = pop(f, askAt, 10);
  return <g><rect x={-148} y={-316} width={296} height={632} fill="#F4F6FA" />
    <rect x={-148} y={-316} width={296} height={86} fill="#1F7A4A" /><text x={-128} y={-250} fontFamily={FONT} fontWeight={900} fontSize={22} fill="#fff">Мой банк</text>
    <text x={-128} y={-200} fontFamily={FONT} fontWeight={900} fontSize={20} fill="#1A1C26">Доверенное лицо</text>
    <g transform="translate(0,-110)"><rect x={-130} y={-44} width={260} height={88} rx={14} fill="#fff" /><circle cx={-90} cy={0} r={28} fill="#7A8AB8" /><text x={-90} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#fff">О</text><text x={-50} y={-4} fontFamily={FONT} fontWeight={900} fontSize={16} fill="#1A1C26">{name}</text><text x={-50} y={18} fontFamily={FONT} fontWeight={700} fontSize={13} fill="#1FA37A">подтверждает переводы</text></g>
    {f >= askAt && <g transform={`translate(0,60) scale(${Math.min(1, k)})`}><rect x={-136} y={-70} width={272} height={200} rx={16} fill="#FFF4E0" stroke="#FFB020" strokeWidth={4} /><text x={0} y={-34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={16} fill="#1A1C26">Перевод 1 500 000 ₽</text><text x={0} y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={14} fill="#5A6070">ждёт подтверждения</text>
      <rect x={-120} y={14} width={240} height={52} rx={12} fill="#fff" /><text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={15} fill="#C8102E">Ольга: «а это вообще кто?»</text>
      <rect x={-110} y={80} width={100} height={36} rx={10} fill="#D7263D" /><text x={-60} y={104} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={15} fill="#fff">Отклонить</text><rect x={10} y={80} width={100} height={36} rx={10} fill="#C8CCD4" /><text x={60} y={104} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={15} fill="#5A6070">Одобрить</text></g>}
  </g>;
};

// ---------- видеозвонок: «нет сигнала» / задание ----------
export const VideoCallUI: React.FC<{state: 'fail' | 'task'; at?: number; children?: React.ReactNode}> = ({state, at = 0, children}) => {
  const f = useCurrentFrame();
  return <g><rect x={-148} y={-316} width={296} height={632} fill="#14161F" />{children}
    <text x={0} y={-238} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#fff">Алекс</text>
    {state === 'fail' ? <g><text x={0} y={-212} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={15} fill="#C8D2E8">видеозвонок…</text><circle cx={0} cy={-40} r={70} fill="#2A2E38" /><path d="M -30 -40 L 30 -40" stroke="#FF5A4E" strokeWidth={10} /><text x={0} y={80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill="#FF8A7A">Абонент отклонил</text><text x={0} y={108} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={15} fill="#C8D2E8">«плохой интернет 😔»</text></g>
      : <g><text x={0} y={-212} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={15} fill="#3DDC84">в эфире 00:{String(Math.min(59, Math.floor(Math.max(0, f - at) / 30))).padStart(2, '0')}</text></g>}
    <g transform="translate(0,250)">{[['#FF3B3B', 0]].map(([c], i) => <g key={i}><circle r={34} fill={c as string} /><path d="M -16 4 Q 0 -10 16 4" stroke="#fff" strokeWidth={6} fill="none" /></g>)}</g>
  </g>;
};

// ---------- небоскрёбы-империя ----------
export const Empire: React.FC = () => {
  const f = useCurrentFrame();
  return <g><Sky mood="money" id="emS" /><g transform="translate(0,-120)"><Skyline night y={900} seed={55} lit={0.7} /></g>
    {[[420, 'КАЗИНО', 520, '#C9A33A'], [960, 'БАНК', 640, '#5AC8FF'], [1500, 'ОТЕЛЬ', 560, '#E87A6A']].map(([x, t, h, c], i) => <g key={i} transform={`translate(${x},880)`}><rect x={-120} y={-(h as number)} width={240} height={h as number} fill="#1A2236" stroke={c as string} strokeWidth={4} />{Array.from({length: Math.floor((h as number) / 50) * 4}).map((_, k) => <rect key={k} x={-100 + (k % 4) * 52} y={-(h as number) + 30 + Math.floor(k / 4) * 50} width={30} height={26} fill={rnd(k + i * 40) < 0.6 ? '#F2D27A' : '#2A3248'} />)}
      <rect x={-100} y={-(h as number) - 70} width={200} height={60} rx={8} fill="#0E1420" stroke={c as string} strokeWidth={3} /><T x={0} y={-(h as number) - 28} t={t as string} s={34} c={c as string} w={180} /></g>)}
    <rect x={-400} y={880} width={2720} height={600} fill="#0C1A2A" />{Array.from({length: 16}).map((_, i) => <path key={i} d={`M ${-300 + ((i * 170 + f) % 2600)} ${920 + (i % 5) * 40} q 40 -6 80 0`} stroke="#7AA0C8" strokeOpacity={0.3} strokeWidth={2} fill="none" />)}
    <g transform={`translate(${1700 - (f * 0.4) % 200},960)`}><path d="M -160 0 L 160 0 L 120 50 L -130 50 Z" fill="#F4F6FA" /><rect x={-90} y={-46} width={160} height={46} fill="#E8EEF6" /><rect x={-60} y={-80} width={90} height={34} fill="#F4F6FA" /></g>
  </g>;
};

// ---------- период охлаждения: часы ----------
export const CoolOff: React.FC<{at?: number[]}> = ({at = [0, 0]}) => {
  const f = useCurrentFrame();
  return <g>{[['от 50 000 ₽', '4 ЧАСА', P.amber], ['от 200 000 ₽', '48 ЧАСОВ', P.coral]].map(([a, b, c], i) => { if (f < at[i]) return null; const k = pop(f, at[i], 12); const sweep = ((f - at[i]) * 3) % 360;
    return <g key={i} transform={`translate(${560 + i * 800},560) scale(${Math.min(1, k)})`}><circle r={190} fill="#16233B" stroke={c as string} strokeWidth={12} /><path d={`M 0 0 L 0 -150`} stroke={P.cream} strokeWidth={10} strokeLinecap="round" transform={`rotate(${sweep})`} /><circle r={14} fill={P.cream} />
      <T x={0} y={290} t={b as string} s={80} c={c as string} w={600} /><T x={0} y={-230} t={a as string} s={44} c={P.cream} w={560} /></g>; })}</g>;
};
