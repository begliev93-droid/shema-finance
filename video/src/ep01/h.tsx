import React from 'react';
import {useCurrentFrame, Easing} from 'remotion';
import {sentences, FPS} from './sentences';
import {P, OUT, FONT} from '../fin/pal';
import {lerp, pop, rnd} from '../lib/util';
import {Human, HLook} from '../fin/Human';
import {Token, Bill, fitT, Phone, Bucket} from '../fin/props';
import {Title} from '../fin/info';

// ---------- тайминги ----------
const S = Object.fromEntries(sentences.map((x) => [x.id, x]));
export const id3 = (n: number) => String(n).padStart(3, '0');
/** длительность реплики в кадрах */
export const D = (id: string) => Math.round((S[id].end - S[id].start) * FPS);
/** смещение слова от начала реплики, кадры (оценка по доле символов) */
export const W = (id: string, word: string) => {
  const s = S[id]; const k = s.text.toLowerCase().indexOf(word.toLowerCase()); if (k < 0) throw new Error(`нет слова «${word}» в ${id}`);
  return Math.round((k / s.text.length) * (s.end - s.start) * FPS);
};
/** глобальный кадр слова */
export const G = (id: string, word?: string) => Math.round(S[id].start * FPS) + (word ? W(id, word) : 0);

// ---------- сцены-помощники ----------
// очередь людей с вёдрами: переливают воду вперёд
export const BucketLine: React.FC<{n?: number; gold?: boolean; era?: 'modern' | '1920'; y?: number}> = ({n = 5, gold, y = 900}) => {
  const f = useCurrentFrame();
  return <g>{Array.from({length: n}).map((_, i) => {
    const x = 260 + i * 330; const pour = Math.max(0, Math.sin(f * 0.06 - i * 0.9));
    return <g key={i}>
      <Human name={'bl' + i} look={looks[i % looks.length]} x={x} y={y} s={0.8} pose="hold" facing={-1} expr={i === 0 ? 'happy' : 'neutral'} />
      <g transform={`translate(${x - 70},${y - 150}) rotate(${-pour * 40})`}><Bucket x={0} y={0} s={0.22} level={0.5} drip={false} gold={gold} /></g>
      {i > 0 && pour > 0.5 && <path d={`M ${x - 110} ${y - 160} Q ${x - 200} ${y - 200} ${x - 280} ${y - 140}`} fill="none" stroke={gold ? P.amber : P.sky} strokeWidth={10} strokeLinecap="round" opacity={0.85} />}
    </g>;
  })}</g>;
};
const looks: HLook[] = [
  {hair: 'bun', hairC: '#B7B2AC', top: 'cardigan', topC: '#8E5B7A', skin: P.skin1, old: true},
  {hair: 'short', hairC: '#3A2A1E', top: 'hoodie', topC: '#3E7CB1', skin: P.skin3},
  {hair: 'bob', hairC: '#8A4A2A', top: 'blazer', topC: '#4A9A7A', skin: P.skin2},
  {hair: 'curly', hairC: '#1A1210', top: 'tshirt', topC: '#E0B04A', top2: P.coral, skin: P.skin4},
  {hair: 'side', hairC: '#6B5240', top: 'sweater', topC: '#D9644A', skin: P.skin2},
  {hair: 'long', hairC: '#2A1E16', top: 'shirt', topC: '#C7D3E0', skin: P.skin5},
];

// синяя калька-чертёж пирамиды
export const Blueprint: React.FC<{draw?: number; labels?: boolean; flags?: number}> = ({draw = 1, labels, flags = 0}) => {
  const L = 2200; const f = useCurrentFrame();
  return <g>
    <rect x={-300} y={-300} width={2520} height={1680} fill={'#1D4E89'} />
    <g opacity={0.25}>{Array.from({length: 50}).map((_, i) => <line key={i} x1={-300 + i * 50} y1={-300} x2={-300 + i * 50} y2={1400} stroke="#fff" strokeWidth={i % 4 ? 1 : 3} />)}{Array.from({length: 34}).map((_, i) => <line key={'h' + i} x1={-300} y1={-300 + i * 50} x2={2300} y2={-300 + i * 50} stroke="#fff" strokeWidth={i % 4 ? 1 : 3} />)}</g>
    <g transform="translate(960,560)" fill="none" stroke="#E8F4FF" strokeWidth={4.4} strokeLinejoin="round">
      <path d="M 0 -380 L 440 330 L -440 330 Z" strokeDasharray={L} strokeDashoffset={L * (1 - draw)} />
      {[-200, -40, 120, 260].map((y, i) => { const w = 440 * (y + 380) / 710; return <line key={i} x1={-w} y1={y} x2={w} y2={y} strokeDasharray={1000} strokeDashoffset={1000 * (1 - Math.max(0, Math.min(1, draw * 1.4 - 0.4)))} />; })}
      <line x1={-520} y1={380} x2={520} y2={380} strokeWidth={1.7} strokeDasharray="20 12" />
      {labels && <g fill="#E8F4FF" stroke="none" fontFamily={FONT} fontWeight={800} fontSize={30}><text x={480} y={-300}>ОРГАНИЗАТОР</text><text x={480} y={300}>ВКЛАДЧИКИ</text></g>}
      {Array.from({length: flags}).map((_, i) => { const pos = [[-300, 240], [-160, 100], [150, 100], [260, 240], [0, -60], [0, -300]][i]; return <g key={i} transform={`translate(${pos[0]},${pos[1]}) scale(${pop(f, 0, 8)})`}><line x1={0} y1={0} x2={0} y2={-90} stroke={OUT} strokeWidth={3.3} /><path d="M 0 -90 L 60 -72 L 0 -54 Z" fill={P.coral} stroke={OUT} strokeWidth={2.2} /><text x={10} y={-62} fontSize={22} fontWeight={900} fill={P.white} stroke="none" fontFamily={FONT}>{i + 1}</text></g>; })}
    </g>
  </g>;
};

// газета
export const Newspaper: React.FC<{x?: number; y?: number; head: string; sub?: string; s?: number; at?: number; spin?: boolean; old?: boolean}> = ({x = 960, y = 540, head, sub, s = 1, at = 0, spin = true, old = true}) => {
  const f = useCurrentFrame(); const k = lerp(f, at, at + 16, 0, 1, Easing.out(Easing.cubic)); if (f < at) return null;
  return <g transform={`translate(${x},${y}) rotate(${spin ? (1 - k) * 540 - 4 : -4}) scale(${s * (spin ? k : 1)})`}>
    <rect x={-560} y={-360} width={1120} height={720} fill={old ? '#EFE3C8' : P.paper} stroke={OUT} strokeWidth={3.3} />
    <text x={0} y={-270} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={60} fill={P.ink}>THE BOSTON POST</text>
    <line x1={-520} y1={-240} x2={520} y2={-240} stroke={OUT} strokeWidth={2.2} />
    <text x={0} y={-130} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fitT(head, 1000, 110)} fill={P.ink}>{head}</text>
    {sub && <text x={0} y={-50} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fitT(sub, 1000, 50)} fill={P.slate}>{sub}</text>}
    <rect x={-500} y={0} width={420} height={300} fill={P.sepia} stroke={OUT} strokeWidth={1.7} />
    {Array.from({length: 9}).map((_, i) => <rect key={i} x={-40} y={10 + i * 32} width={540} height={12} fill={P.mist} />)}
  </g>;
};

// таймлайн 4 фаз пирамиды (кардиограмма)
export const Phases: React.FC<{active: number; crash?: boolean}> = ({active, crash}) => {
  const f = useCurrentFrame();
  const names = ['СТАРТ', 'РОСТ', 'ПИК', 'ОБРЫВ'];
  const pts = [[0, 600], [380, 560], [760, 380], [1140, 200], [1300, 180], crash || active >= 3 ? [1340, 760] : [1500, 170]];
  const draw = lerp(f, 0, 24, 0, 1);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  return <g transform="translate(270,120)">
    <path d={d} fill="none" stroke={OUT} strokeWidth={22} strokeLinejoin="round" strokeDasharray={4000} strokeDashoffset={4000 * (1 - Math.min(1, draw + active * 0.25))} />
    <path d={d} fill="none" stroke={active >= 3 ? P.coral : P.emerald} strokeWidth={12} strokeLinejoin="round" strokeDasharray={4000} strokeDashoffset={4000 * (1 - Math.min(1, draw + active * 0.25))} />
    {names.map((n, i) => { const x = [190, 570, 950, 1330][i]; const on = i === active; return <g key={i} transform={`translate(${x},740)`} opacity={i <= active ? 1 : 0.35}>
      <rect x={-130} y={-40} width={260} height={80} rx={14} fill={on ? (i === 3 ? P.coral : P.amber) : P.navy2} stroke={OUT} strokeWidth={2.2} />
      <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={on ? P.ink : P.cream}>{n}</text></g>; })}
  </g>;
};

// таблички цен с инфляцией
export const PriceTag: React.FC<{x: number; y: number; from: string; to: string; at?: number; rot?: number}> = ({x, y, from, to, at = 0, rot = -6}) => {
  const f = useCurrentFrame(); const k = lerp(f, at, at + 10, 0, 1);
  return <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <path d="M -150 -70 L 120 -70 L 170 0 L 120 70 L -150 70 Z" fill={P.paper} stroke={OUT} strokeWidth={2.8} /><circle cx={110} cy={0} r={12} fill={P.night} />
    <text x={-20} y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill={P.slate}>{from}</text>
    <line x1={-120} y1={-20} x2={-120 + 210 * k} y2={-26} stroke={P.red} strokeWidth={4.4} />
    {f > at + 6 && <text x={-20} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={P.red}>{to}</text>}
  </g>;
};

// экран сайта-«проверки» (схематично, без копирования интерфейса)
export const SiteCheck: React.FC<{query?: string; result?: 'bad' | 'none'; at?: number}> = ({query = 'ФИНАНС-ГАРАНТ', result = 'bad', at = 20}) => {
  const f = useCurrentFrame(); const typed = query.slice(0, Math.max(0, Math.floor((f - 6) / 2)));
  return <g>
    <rect x={-380} y={-220} width={760} height={60} fill={P.navy2} /><text x={-350} y={-180} fontFamily={FONT} fontWeight={900} fontSize={28} fill={P.cream}>Проверка финансовой организации</text>
    <rect x={-340} y={-130} width={680} height={70} rx={10} fill={P.white} stroke={P.mist} strokeWidth={1.7} /><text x={-320} y={-84} fontFamily={FONT} fontWeight={800} fontSize={34} fill={P.ink}>{typed}{f % 20 < 10 ? '|' : ''}</text>
    {f > at && <g transform={`scale(${pop(f, at, 10)})`}><rect x={-340} y={-30} width={680} height={200} rx={14} fill={result === 'bad' ? '#FFE3E0' : P.white} stroke={P.red} strokeWidth={2.2} />
      <text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={P.red}>Лицензии нет</text>
      <text x={0} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.ink}>Выявлены признаки нелегальной деятельности</text></g>}
  </g>;
};

// игрушечный «торговый робот»
export const Robot: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame(); const b = Math.sin(f * 0.3) * 6;
  return <g transform={`translate(${x},${y + b}) scale(${s})`}>
    <rect x={-110} y={-260} width={220} height={180} rx={30} fill={P.mist} stroke={OUT} strokeWidth={3.3} />
    <circle cx={-45} cy={-180} r={28} fill={P.white} stroke={OUT} strokeWidth={2.8} /><circle cx={45} cy={-180} r={28} fill={P.white} stroke={OUT} strokeWidth={2.8} />
    <circle cx={-45 + Math.sin(f * 0.2) * 8} cy={-180} r={11} fill={OUT} /><circle cx={45 + Math.sin(f * 0.2) * 8} cy={-180} r={11} fill={OUT} />
    <rect x={-50} y={-130} width={100} height={20} rx={8} fill={P.coral} stroke={OUT} strokeWidth={2.2} />
    <line x1={0} y1={-260} x2={0} y2={-310} stroke={OUT} strokeWidth={3.3} /><circle cx={0} cy={-316} r={14} fill={f % 20 < 10 ? P.red : P.amber} stroke={OUT} strokeWidth={2.2} />
    <rect x={-140} y={-80} width={280} height={200} rx={20} fill={P.slate} stroke={OUT} strokeWidth={3.3} />
    <text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={P.amber}>+3%</text>
    {/* ключ завода на спине */}
    <g transform={`translate(150,0) rotate(${f * 8})`}><rect x={-6} y={-40} width={12} height={80} fill={P.gold} stroke={OUT} strokeWidth={1.7} /><ellipse cx={0} cy={-46} rx={30} ry={14} fill={P.gold} stroke={OUT} strokeWidth={2.2} /></g>
  </g>;
};

// маска злодея (зачёркнутая)
export const Mask: React.FC<{x: number; y: number; s?: number; crossed?: number}> = ({x, y, s = 1, crossed = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -170 -40 Q -170 -110 -60 -90 Q 0 -70 60 -90 Q 170 -110 170 -40 Q 170 50 70 40 Q 20 30 0 0 Q -20 30 -70 40 Q -170 50 -170 -40 Z" fill={P.ink} stroke={OUT} strokeWidth={3.3} />
    <ellipse cx={-80} cy={-30} rx={40} ry={24} fill={P.night} /><ellipse cx={80} cy={-30} rx={40} ry={24} fill={P.night} />
    {crossed > 0 && <line x1={-220} y1={-160} x2={-220 + 440 * crossed} y2={-160 + 280 * crossed} stroke={P.red} strokeWidth={24} strokeLinecap="round" />}
  </g>
);

// лестница статусов
export const Ladder: React.FC<{at?: number}> = ({at = 0}) => {
  const f = useCurrentFrame(); const steps = ['НОВИЧОК', 'ПАРТНЁР', 'ЛИДЕР', 'БРИЛЛИАНТ'];
  return <g transform="translate(560,860)">{steps.map((t, i) => { const k = pop(f, at + i * 10, 10); return <g key={i} transform={`translate(${i * 230},${-i * 170}) scale(${k})`}>
    <rect x={0} y={-40} width={300} height={100} rx={12} fill={[P.mist, P.teal, P.violet, P.gold][i]} stroke={OUT} strokeWidth={2.8} />
    <text x={150} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fitT(t, 260, 40)} fill={P.ink}>{t}</text></g>; })}</g>;
};

// «приложение» с растущим балансом
export const AppBalance: React.FC<{from?: number; to?: number; at?: number; dur?: number; hand?: boolean}> = ({from = 50000, to = 184000, at = 0, dur = 90, hand}) => {
  const f = useCurrentFrame(); const v = Math.round(lerp(f, at, at + dur, from, to, Easing.inOut(Easing.quad)));
  const s = v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return <g>
    <rect x={-150} y={-310} width={300} height={620} fill={'#0E1C2E'} />
    <text x={0} y={-230} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill={P.mist}>Ваш баланс</text>
    <text x={0} y={-170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fitT(s + ' ₽', 270, 54)} fill={P.money}>{s} ₽</text>
    <polyline points={Array.from({length: 12}).map((_, i) => `${-120 + i * 22},${40 - i * i * 1.2 - Math.sin(i) * 6}`).join(' ')} fill="none" stroke={P.money} strokeWidth={3.3} />
    <rect x={-120} y={120} width={240} height={70} rx={35} fill={P.money} /><text x={0} y={166} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={P.ink}>ВЫВЕСТИ</text>
    {hand && <g transform={`translate(${80 + Math.sin(f * 0.1) * 10},${-170})`}><rect x={-12} y={-90} width={24} height={110} rx={10} fill={P.ink} stroke={OUT} strokeWidth={1.7} /><path d="M -12 20 L 12 20 L 0 40 Z" fill={P.money} /></g>}
  </g>;
};

// токены по кругу (сообщество)
export const Circle: React.FC<{x: number; y: number; r?: number; n?: number; label: string; c?: string; at?: number}> = ({x, y, r = 150, n = 6, label, c = P.amber, at = 0}) => {
  const f = useCurrentFrame(); const k = pop(f, at, 12); if (f < at) return null;
  return <g transform={`translate(${x},${y}) scale(${k})`}><circle r={r + 40} fill={c} opacity={0.18} stroke={c} strokeWidth={2.8} />
    {Array.from({length: n}).map((_, i) => { const a = (i / n) * Math.PI * 2 + f * 0.01; return <Token key={i} x={Math.cos(a) * r} y={Math.sin(a) * r * 0.8} s={0.8} i={i + Math.floor(x)} />; })}
    <text y={r + 110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={P.cream} stroke={OUT} strokeWidth={4.4} paintOrder="stroke">{label}</text></g>;
};

// падающие купюры (дождь)
export const MoneyRain: React.FC<{n?: number; c?: string; sym?: string}> = ({n = 24, c, sym}) => {
  const f = useCurrentFrame();
  return <g>{Array.from({length: n}).map((_, i) => { const sp = 3 + rnd(i) * 4; const y = ((rnd(i + 2) * 1400 + f * sp) % 1400) - 200; const x = rnd(i + 5) * 2000 - 40 + Math.sin(f * 0.05 + i) * 40;
    return <Bill key={i} x={x} y={y} s={0.45 + rnd(i + 9) * 0.3} rot={f * (rnd(i) - 0.5) * 4} c={c} sym={sym} />; })}</g>;
};

// экран телефона крупно, по центру
export const BigPhone: React.FC<{children: React.ReactNode; x?: number; y?: number; s?: number; bg?: string; id?: string}> = ({children, x = 960, y = 560, s = 1.35, bg, id}) => <Phone x={x} y={y} s={s} bg={bg} id={id ?? 'bp' + x}>{children}</Phone>;

export const Label: React.FC<{x: number; y: number; t: string; c?: string; size?: number; at?: number}> = ({x, y, t, c = P.cream, size = 46, at = 0}) => <Title text={t} x={x} y={y} size={size} c={c} at={at} sw={10} />;

// крупный план лица: голова персонажа в точке (cx, cy)
import {Who as WhoC} from '../fin/cast';
export const Face: React.FC<Omit<React.ComponentProps<typeof WhoC>, 'x' | 'y'> & {cx: number; cy: number}> = ({cx, cy, s = 3, ...p}) => <WhoC {...(p as any)} x={cx} y={cy + 396 * (s as number)} s={s} />;
