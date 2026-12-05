import React from 'react';
import {useCurrentFrame, Easing} from 'remotion';
import {lerp, pop} from '../lib/util';
// «ЕГЕР?» экран элементтері: HUD, белгілер, жазулар, инфографика.
export const F = '"Rubik", sans-serif';
export const K = {ink: '#0F1B2D', teal: '#14B8A6', or: '#FF7A1A', cream: '#F5EEDC', red: '#E5484D', green: '#2BB673', mist: '#A9B4C7', yel: '#FFD23F'};

// [[сөз]] — қызғылт сары, {{сөз}} — жасыл, ((сөз)) — қызыл
const parts = (t: string) => t.split(/(\[\[.*?\]\]|\{\{.*?\}\}|\(\(.*?\)\))/).filter(Boolean).map((p) =>
  p.startsWith('[[') ? [p.slice(2, -2), K.or] : p.startsWith('{{') ? [p.slice(2, -2), K.green] : p.startsWith('((') ? [p.slice(2, -2), K.red] : [p, '#FFFFFF']);
const plain = (t: string) => t.replace(/\[\[|\]\]|\{\{|\}\}|\(\(|\)\)/g, '');

/** үлкен жазу: қара контурлы ақ мәтін, түсті сөздер */
export const Cap: React.FC<{t: string; x?: number; y?: number; size?: number; at?: number; anchor?: 'middle' | 'start' | 'end'; maxW?: number}> = ({t, x = 960, y = 180, size = 76, at = 4, anchor = 'middle', maxW = 1700}) => {
  const f = useCurrentFrame(); const k = pop(f, at, 10); const fs = Math.min(size, maxW / Math.max(1, plain(t).length * 0.56));
  return <g transform={`translate(${x},${y}) scale(${0.6 + 0.4 * k})`} opacity={Math.min(1, k * 1.5)}>
    <text textAnchor={anchor} fontFamily={F} fontWeight={900} fontSize={fs} stroke={K.ink} strokeWidth={fs * 0.2} strokeLinejoin="round" paintOrder="stroke">
      {parts(t).map(([s, c], i) => <tspan key={i} fill={c}>{s}</tspan>)}</text>
  </g>;
};
/** субтитр-плашка (төменде) */
export const Sub: React.FC<{t: string; at?: number; y?: number}> = ({t, at = 6, y = 970}) => { const f = useCurrentFrame(); const k = lerp(f, at, at + 8, 0, 1);
  const w = Math.min(1700, plain(t).length * 23 + 80);
  return <g opacity={k} transform={`translate(960,${y + (1 - k) * 20})`}><rect x={-w / 2} y={-46} width={w} height={74} rx={16} fill="#0F1B2DE8" />
    <text textAnchor="middle" y={4} fontFamily={F} fontWeight={900} fontSize={40}>{parts(t).map(([s, c], i) => <tspan key={i} fill={c}>{s}</tspan>)}</text></g>; };
/** ФАКТ / БОЛЖАМ */
export const Tag: React.FC<{kind: 'fact' | 'guess'; t?: string; x?: number; y?: number; at?: number}> = ({kind, t, x = 960, y = 120, at = 8}) => {
  const f = useCurrentFrame(); const k = pop(f, at, 10); const c = kind === 'fact' ? K.green : K.or; const head = kind === 'fact' ? '✓ ФАКТ' : '? БОЛЖАМ';
  const w = 200 + (t ? plain(t).length * 19 : 0);
  return <g transform={`translate(${x},${y}) scale(${k})`}><rect x={-w / 2} y={-38} width={w} height={70} rx={14} fill="#0F1B2DF0" stroke={c} strokeWidth={5} />
    <text x={-w / 2 + 24} y={10} fontFamily={F} fontWeight={900} fontSize={32} fill={c}>{head}</text>
    {t && <text x={-w / 2 + 196} y={10} fontFamily={F} fontWeight={800} fontSize={30} fill="#FFFFFF">{t}</text>}</g>;
};
/** штамп */
export const Stamp: React.FC<{t: string; x: number; y: number; c?: string; rot?: number; at?: number; size?: number}> = ({t, x, y, c = K.red, rot = -8, at = 10, size = 56}) => {
  const f = useCurrentFrame(); const k = lerp(f, at, at + 6, 0, 1, Easing.out(Easing.cubic)); const sc = 1.8 - 0.8 * k; const w = t.length * size * 0.62 + 50;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${sc})`} opacity={k}><rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.4} rx={10} fill="#FFFFFFD8" stroke={c} strokeWidth={7} />
    <text textAnchor="middle" y={size * 0.33} fontFamily={F} fontWeight={900} fontSize={size} fill={c}>{t}</text></g>;
};
/** HUD: күн, логотип, есептегіш */
export const Day: React.FC<{n: number; of?: number}> = ({n, of = 7}) => <g transform="translate(40,36)"><rect width={232} height={80} rx={16} fill={K.teal} stroke="#FFFFFF" strokeWidth={3} />
  <text x={116} y={54} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={38} fill="#FFF">{n ? `КҮН ${n}/${of}` : "ШЫН ӨМІР"}</text></g>;
export const Logo: React.FC = () => <g transform="translate(1690,36)"><rect width={190} height={72} rx={16} fill={K.ink} stroke="#FFF" strokeWidth={3} />
  <text x={95} y={52} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={42} fill="#FFF">ЕГЕР<tspan fill={K.or}>?</tspan></text></g>;
export const Debt: React.FC<{from?: number; to?: number; at?: number; label?: string; red?: boolean}> = ({from = 4230000, to = 0, at = 10, label = 'ЕРЛАННЫҢ ҚАРЫЗЫ', red}) => {
  const f = useCurrentFrame(); const v = Math.round(lerp(f, at, at + 30, from, to)); const done = f > at + 30;
  return <g transform="translate(40,136)"><rect width={420} height={110} rx={14} fill="#0F1B2DD8" stroke={done && !red ? K.green : K.red} strokeWidth={4} />
    <text x={22} y={38} fontFamily={F} fontWeight={800} fontSize={22} fill={K.mist}>{label}</text>
    <text x={22} y={90} fontFamily={F} fontWeight={900} fontSize={46} fill={done && !red ? K.green : '#FF6B6B'}>{v.toLocaleString('ru-RU').replace(/,/g, ' ')} ₸</text></g>;
};
/** телефон: хабарламалар кезекпен шығады */
export const Phone: React.FC<{x?: number; y?: number; s?: number; time?: string; notes: {t: string; b: string; c?: string; at: number}[]; rot?: number}> = ({x = 960, y = 540, s = 1, time = '06:00', notes, rot = 0}) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-190} y={-370} width={380} height={740} rx={54} fill="#1E2230" stroke={K.ink} strokeWidth={8} />
    <rect x={-172} y={-352} width={344} height={704} rx={40} fill="#22324F" /><rect x={-52} y={-344} width={104} height={24} rx={12} fill="#1E2230" />
    <text y={-230} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={84} fill="#FFF">{time}</text>
    {notes.map((n, i) => { const k = pop(f, n.at, 10); return <g key={i} transform={`translate(0,${-120 + i * 150}) scale(${k})`} opacity={k}>
      <rect x={-156} y={-58} width={312} height={128} rx={22} fill="#FFFFFFF2" /><rect x={-138} y={-40} width={36} height={36} rx={9} fill={n.c ?? K.teal} />
      <text x={-90} y={-14} fontFamily={F} fontWeight={800} fontSize={20} fill="#666">{n.t}</text>
      <text x={-138} y={38} fontFamily={F} fontWeight={900} fontSize={plain(n.b).length > 16 ? 24 : 30}>{parts(n.b).map(([s2, c], j) => <tspan key={j} fill={c === '#FFFFFF' ? K.ink : c}>{s2}</tspan>)}</text></g>; })}
  </g>;
};
/** чат көпіршіктері */
export const Chat: React.FC<{title: string; msgs: {who: string; t: string; at: number; me?: boolean}[]; x?: number}> = ({title, msgs, x = 960}) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},540)`}><rect x={-380} y={-460} width={760} height={920} rx={40} fill="#E9EEF3" stroke={K.ink} strokeWidth={8} />
    <rect x={-380} y={-460} width={760} height={110} rx={40} fill={K.teal} /><text x={0} y={-390} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={42} fill="#FFF">{title}</text>
    {msgs.map((m, i) => { const k = pop(f, m.at, 8); const w = Math.min(560, plain(m.t).length * 21 + 60); const xx = m.me ? 340 - w : -340;
      return <g key={i} transform={`translate(0,${-300 + i * 140})`} opacity={k}><g transform={`translate(${xx + (m.me ? w : 0)},0) scale(${k}) translate(${-(m.me ? w : 0)},0)`}>
        <rect x={0} y={-20} width={w} height={110} rx={24} fill={m.me ? '#C8F2DF' : '#FFFFFF'} />
        <text x={24} y={18} fontFamily={F} fontWeight={800} fontSize={22} fill={K.teal}>{m.who}</text>
        <text x={24} y={66} fontFamily={F} fontWeight={900} fontSize={32} fill={K.ink}>{m.t}</text></g></g>; })}
  </g>;
};
/** Қазақстан картасы, қалалар жанады */
const KZ: [number, number][] = [[46.5, 49], [48, 50.5], [50.5, 51.6], [53, 51.5], [55.5, 50.6], [58.5, 51], [61, 50.8], [61.5, 52.5], [60.5, 54], [65, 54.6], [69, 55.4], [73.5, 54], [76.5, 54.3], [78, 52.8], [80.5, 51.3], [83, 51], [85, 49.7], [87.3, 49.1], [85.5, 47], [83, 47.2], [82.5, 45.5], [80, 45], [80.3, 42.8], [78.5, 42.8], [74.5, 43], [71, 42.5], [69, 41], [67, 41.2], [65.5, 43.5], [62, 43.5], [58.5, 45.5], [56, 45], [56, 41.3], [54, 42], [52.5, 41.8], [53, 43], [51, 44.5], [50, 44.6], [51.5, 45.3], [53, 46.2], [51, 47], [49, 46.5], [47.5, 47.5]];
export const CITIES: [string, number, number][] = [['Шымкент', 69.6, 42.3], ['Астана', 71.4, 51.2], ['Алматы', 76.9, 43.2], ['Ақтөбе', 57.2, 50.3], ['Қарағанды', 73.1, 49.8], ['Атырау', 51.9, 47.1], ['Өскемен', 82.6, 49.95], ['Павлодар', 76.95, 52.3], ['Қостанай', 63.6, 53.2], ['Тараз', 71.4, 42.9], ['Орал', 51.4, 51.2], ['Ақтау', 51.2, 43.65], ['Қызылорда', 65.5, 44.85], ['Семей', 80.25, 50.4], ['Петропавл', 69.15, 54.87]];
const pj = (lon: number, lat: number): [number, number] => [160 + (lon - 46) * 38.5, 1000 - (lat - 40.5) * 53];
export const KzMap: React.FC<{at?: number; step?: number; c?: string; label?: string}> = ({at = 10, step = 6, c = K.green, label}) => {
  const f = useCurrentFrame();
  return <g><rect width={1920} height={1080} fill="#0F1B2D" />
    <path d={'M' + KZ.map(([a, b]) => pj(a, b).join(',')).join(' L') + 'Z'} fill="#1E3050" stroke={K.teal} strokeWidth={5} strokeLinejoin="round" />
    {CITIES.map(([n, a, b], i) => { const [x, y] = pj(a, b); const k = pop(f, at + i * step, 10);
      return <g key={n}><circle cx={x} cy={y} r={60 * k} fill={c} opacity={0.18 * k} /><circle cx={x} cy={y} r={14} fill={k > 0.5 ? c : '#5A6478'} stroke="#FFF" strokeWidth={3} />
        <text x={x + 22} y={y + 8} fontFamily={F} fontWeight={800} fontSize={24} fill="#FFF" opacity={0.4 + 0.6 * k}>{n}</text></g>; })}
    {label && <Cap t={label} y={130} at={at + CITIES.length * step} />}
  </g>;
};
/** банк «тартпасы»: сол жақ — несиелер (актив), оң жақ — депозиттер (міндеттеме) */
export const Ledger: React.FC<{emptyAt?: number; tiltAt?: number}> = ({emptyAt = 9999, tiltAt = 9999}) => {
  const f = useCurrentFrame(); const e = lerp(f, emptyAt, emptyAt + 30, 0, 1); const tilt = lerp(f, tiltAt, tiltAt + 30, 0, -9, Easing.out(Easing.back(1.6)));
  const items = ['Ерланның көлігі', 'ипотека', 'тоңазытқыш', 'несие картасы', 'бизнес несиесі'];
  const deps = ['Бауыржан ағаның жинағы', 'Күлән апаның өлімдігі', 'жалақы шоттары', 'Нұрлан мен Айгерім', 'кәсіпорындар'];
  return <g transform={`translate(960,600) rotate(${tilt})`}>
    <rect x={-760} y={-380} width={1520} height={680} rx={24} fill="#F5EEDC" stroke={K.ink} strokeWidth={8} /><path d="M0,-380 v680" stroke={K.ink} strokeWidth={6} />
    <text x={-380} y={-310} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={42} fill={K.ink}>БАНКТЕ НЕ БАР?</text>
    <text x={380} y={-310} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={42} fill={K.ink}>БАНК КІМГЕ ҚАРЫЗ?</text>
    {items.map((t, i) => <g key={t} opacity={1 - e} transform={`translate(${-380 + e * (i - 2) * 60},${-220 + i * 104 + e * 80})`}><rect x={-320} y={-38} width={640} height={80} rx={14} fill="#FFE2C4" stroke={K.or} strokeWidth={4} />
      <text textAnchor="middle" y={14} fontFamily={F} fontWeight={900} fontSize={34} fill={K.ink}>{t}</text></g>)}
    {e > 0.9 && <text x={-380} y={60} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110} fill={K.red} opacity={0.85}>БОС</text>}
    {deps.map((t, i) => <g key={t} transform={`translate(380,${-220 + i * 104})`}><rect x={-320} y={-38} width={640} height={80} rx={14} fill="#CDEFE7" stroke={K.teal} strokeWidth={4} />
      <text textAnchor="middle" y={14} fontFamily={F} fontWeight={900} fontSize={32} fill={K.ink}>{t}</text></g>)}
  </g>;
};
/** таразы */
export const ScalesAnim: React.FC<{a?: string; b?: string; tilt?: [number, number]; at?: number}> = ({a = 'қарыз кешірілді', b = 'жинақ жанды', tilt = [-14, 0], at = 10}) => {
  const f = useCurrentFrame(); const t = lerp(f, at, at + 40, tilt[0], tilt[1], Easing.out(Easing.back(1.4))) + Math.sin(f * 0.08) * 1.2;
  const r = (t * Math.PI) / 180;
  return <g transform="translate(960,620)">
    <rect x={-14} y={-260} width={28} height={420} fill="#B8913A" stroke={K.ink} strokeWidth={5} /><rect x={-140} y={150} width={280} height={40} rx={10} fill="#8A6A22" stroke={K.ink} strokeWidth={5} />
    <g transform={`translate(0,-250) rotate(${t})`}><rect x={-420} y={-12} width={840} height={24} rx={12} fill="#D9B85A" stroke={K.ink} strokeWidth={5} /></g>
    {[-1, 1].map((s) => { const px = s * 410 * Math.cos(r), py = -250 + s * 410 * Math.sin(r);
      return <g key={s} transform={`translate(${px},${py})`}><path d="M0,0 l-120,200 M0,0 l120,200" stroke="#8A6A22" strokeWidth={5} />
        <path d="M-170,200 Q0,290 170,200Z" fill="#E2C46A" stroke={K.ink} strokeWidth={5} />
        <text y={180} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill={K.ink} stroke="#F5EEDC" strokeWidth={8} paintOrder="stroke">{s < 0 ? a : b}</text></g>; })}
  </g>;
};
/** домино-тізбек */
export const Domino: React.FC<{items: string[]; at?: number; step?: number}> = ({items, at = 10, step = 14}) => {
  const f = useCurrentFrame(); const n = items.length; const gap = 1500 / n;
  return <g transform="translate(260,760)"><path d={`M-120,0 h${1640}`} stroke="#FFFFFF66" strokeWidth={6} />
    {items.map((t, i) => { const a = lerp(f, at + i * step, at + i * step + 14, 0, i === n - 1 ? 82 : 62, Easing.in(Easing.quad));
      return <g key={t} transform={`translate(${i * gap},0) rotate(${a})`}><rect x={-46} y={-300} width={92} height={300} rx={12} fill={a > 30 ? K.or : '#F5EEDC'} stroke={K.ink} strokeWidth={6} />
        <text transform="rotate(-90)" x={150} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill={K.ink}>{t}</text></g>; })}
  </g>;
};
/** жолақ: жалақы ↔ төлем */
export const PayBar: React.FC<{at?: number}> = ({at = 10}) => { const f = useCurrentFrame(); const k = lerp(f, at, at + 24, 1, 0);
  return <g transform="translate(260,520)"><text y={-80} fontFamily={F} fontWeight={900} fontSize={44} fill="#FFF">Жалақы: 350 000 ₸</text>
    <rect width={1400} height={120} rx={20} fill="#1E3050" stroke="#FFF" strokeWidth={4} />
    <rect width={1400 * (190 / 350)} height={120} rx={20} fill={K.green} /><text x={30} y={78} fontFamily={F} fontWeight={900} fontSize={40} fill={K.ink}>өмір: 190 000</text>
    <g opacity={k} transform={`translate(${1400 * (190 / 350)},${(1 - k) * 80})`}><rect width={1400 * (160 / 350)} height={120} rx={20} fill={K.red} /><text x={30} y={78} fontFamily={F} fontWeight={900} fontSize={40} fill="#FFF">несие: 160 000</text></g>
    {k < 0.1 && <g transform={`translate(${1400 * (190 / 350)},0)`}><rect width={1400 * (160 / 350)} height={120} rx={20} fill={K.or} opacity={lerp(f, at + 24, at + 34, 0, 1)} /><text x={30} y={78} fontFamily={F} fontWeight={900} fontSize={40} fill={K.ink} opacity={lerp(f, at + 24, at + 34, 0, 1)}>+160 000 саған</text></g>}
  </g>; };
/** карточкалар тізімі (кеңес, жолдар) */
export const CardsRow: React.FC<{items: string[]; at?: number; step?: number; y?: number; c?: string}> = ({items, at = 8, step = 20, y = 560, c = K.teal}) => {
  const f = useCurrentFrame(); const w = 1700 / items.length;
  return <g>{items.map((t, i) => { const k = pop(f, at + i * step, 10); const x = 110 + w * i + w / 2;
    const words = t.split(' '); const lines: string[] = []; let cur = '';
    for (const wd of words) { if ((cur + ' ' + wd).trim().length > 16) { lines.push(cur.trim()); cur = wd; } else cur += ' ' + wd; } lines.push(cur.trim());
    return <g key={i} transform={`translate(${x},${y}) scale(${k})`}><rect x={-w / 2 + 20} y={-200} width={w - 40} height={400} rx={28} fill="#0F1B2DF0" stroke={c} strokeWidth={6} />
      <circle cx={0} cy={-130} r={44} fill={c} /><text y={-114} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={46} fill="#FFF">{i + 1}</text>
      {lines.map((l, j) => <text key={j} y={-20 + j * 52} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#FFF">{l}</text>)}</g>; })}</g>;
};
/** баға жапсырмасы өзгереді */
export const PriceTicker: React.FC<{x: number; y: number; name: string; vals: number[]; at?: number; step?: number; s?: number}> = ({x, y, name, vals, at = 10, step = 20, s = 1}) => {
  const f = useCurrentFrame(); const i = Math.max(0, Math.min(vals.length - 1, Math.floor((f - at) / step) + 1)); const bump = pop(f, at + (i - 1) * step, 8);
  return <g transform={`translate(${x},${y}) scale(${s * (i > 0 ? 0.9 + 0.1 * bump : 1)}) rotate(-6)`}>
    <path d="M-170,-80 L130,-80 L190,0 L130,80 L-170,80Z" fill="#FFE27A" stroke={K.ink} strokeWidth={6} /><circle cx={136} cy={0} r={14} fill="#F5EEDC" stroke={K.ink} strokeWidth={4} />
    <text x={-150} y={-30} fontFamily={F} fontWeight={800} fontSize={30} fill="#5A4A10">{name}</text>
    {i > 0 && <text x={-150} y={10} fontFamily={F} fontWeight={900} fontSize={30} fill="#8A8A8A" textDecoration="line-through">{vals[i - 1].toLocaleString('ru-RU').replace(/,/g, ' ')} ₸</text>}
    <text x={-150} y={62} fontFamily={F} fontWeight={900} fontSize={50} fill={i > 0 ? K.red : K.ink}>{vals[i].toLocaleString('ru-RU').replace(/,/g, ' ')} ₸</text></g>;
};
/** бөлім карточкасы: «1-КҮН · Жасыл экран» */
export const DayCard: React.FC<{title: string}> = ({title}) => { const f = useCurrentFrame();
  const [a, b] = title.split(' · '); const k = pop(f, 0, 12); const out = lerp(f, 48, 60, 1, 0);
  return <svg width={1920} height={1080} viewBox="0 0 1920 1080"><g opacity={out}>
    <rect width={1920} height={1080} fill="#0F1B2D" opacity={0.55} />
    <g transform={`translate(960,520) scale(${k})`}><rect x={-520} y={-150} width={1040} height={300} rx={36} fill={K.teal} stroke="#FFF" strokeWidth={8} />
      <text y={-20} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110} fill="#FFF">{a.toUpperCase()}</text>
      {b && <text y={90} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={58} fill={K.ink}>{b}</text>}</g></g></svg>; };
/** пікірлер ағыны */
export const Comments: React.FC<{at?: number}> = ({at = 6}) => { const f = useCurrentFrame();
  const cs: [string, string, number][] = [['Асқар', 'Егер интернет 1 айға өшсе?', 214], ['Мадина', 'Егер барлығына бірдей жалақы берілсе?', 1530], ['Нұрбол', 'Егер бензин тегін болса?', 402], ['Әйгерім', 'Егер той заңмен шектелсе?', 88]];
  return <g>{cs.map(([n, t, l], i) => { const k = pop(f, at + i * 12, 10); const top = i === 1 && f > at + 70;
    const y0 = 260 + i * 170; const y1 = i === 1 ? 260 : i === 0 ? 430 : y0; const y = lerp(f, at + 70, at + 90, y0, y1);
    return <g key={n} transform={`translate(960,${y}) scale(${k * (top ? 1.06 : 1)})`}>
      <rect x={-620} y={-70} width={1240} height={140} rx={24} fill={top ? '#FFF6E8' : '#FFFFFF'} stroke={top ? K.or : '#CCD'} strokeWidth={top ? 6 : 3} />
      <circle cx={-540} cy={0} r={44} fill={[K.teal, K.or, '#7B5CFF', K.green][i]} /><text x={-540} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#FFF">{n[0]}</text>
      <text x={-470} y={-14} fontFamily={F} fontWeight={800} fontSize={26} fill="#667">{n}</text><text x={-470} y={34} fontFamily={F} fontWeight={900} fontSize={38} fill={K.ink}>{t}</text>
      <text x={560} y={14} textAnchor="end" fontFamily={F} fontWeight={900} fontSize={34} fill={K.red}>♥ {Math.round(l * (i === 1 ? lerp(f, at + 30, at + 80, 0.1, 1) : 1))}</text></g>; })}</g>; };
