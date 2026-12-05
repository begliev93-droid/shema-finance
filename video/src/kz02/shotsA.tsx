import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ShotDef} from '../lib/Episode';
import {Scene} from './common';
import {W} from './h';
import {Street, Car, Bus, Bike, Pp, Cl, C2, Flat, Cafe, Office, Hills, Toi, Burst, Latte, Envelope, Jar, Saved, Rules, Fridge} from './world';
import {Cap, Sub, Tag, Stamp, Phone, Chat, ScalesAnim, K, F} from '../kz/ui';
import {Studio} from '../kz/sets';
import {lerp, pop} from '../lib/util';

/** көше бойымен жүру: фон жылжиды, кейіпкер орнында қадам басады */
export const Walk: React.FC<{v?: number; rain?: boolean; evening?: boolean; glow?: boolean; children?: React.ReactNode; cars?: boolean; jam?: boolean}> = ({v = 13, rain, evening, glow, children, cars = true, jam}) => {
  const f = useCurrentFrame(); const sx = f * v;
  return <g><Street sx={sx} rain={rain} evening={evening} glow={glow} />
    {cars && !jam && <Car x={((f * 26) % 2600) - 400} c="#3C7BD9" speed={26} driver={C2.boss} />}
    {cars && !jam && <Bus x={2300 - ((f * 18) % 3000)} speed={-18} />}
    {jam && [0, 1, 2, 3].map((i) => <Car key={i} x={((i * 560 - sx) % 2240 + 2240) % 2240 - 200} c={['#E5484D', '#FFD23F', '#7BC043', '#9AA8C8'][i]} taxi={i === 1} driver={[C2.boss, C2.timur, C2.colleague, C2.dauren][i]} de={i % 2 ? 'angry' : 'worried'} />)}
    {children}</g>;
};
const Coin: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}><circle r={34} fill="#F2B84B" stroke={K.ink} strokeWidth={5} /><text y={13} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={36} fill={K.ink}>₸</text></g>;
const Fly: React.FC<{from: [number, number]; to: [number, number]; at: number; n?: number; dur?: number}> = ({from, to, at, n = 8, dur = 26}) => { const f = useCurrentFrame();
  return <g>{[...Array(n)].map((_, i) => { const k = lerp(f, at + i * 4, at + i * 4 + dur, 0, 1); if (k <= 0 || k >= 1) return null;
    return <Coin key={i} x={from[0] + (to[0] - from[0]) * k} y={from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 200} s={0.8} />; })}</g>; };
/** күнтізбе парағы */
const Cal: React.FC<{d: string; x?: number; y?: number; at?: number; c?: string}> = ({d, x = 960, y = 520, at = 0, c = K.red}) => { const f = useCurrentFrame(); const k = pop(f, at, 10);
  return <g transform={`translate(${x},${y}) scale(${k})`}><rect x={-170} y={-190} width={340} height={380} rx={24} fill="#FFFFFF" stroke={K.ink} strokeWidth={7} /><rect x={-170} y={-190} width={340} height={100} rx={24} fill={c} />
    <text y={-118} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill="#FFF">АЙ</text><text y={110} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={170} fill={K.ink}>{d}</text></g>; };
/** әмиян */
const Wallet: React.FC<{x: number; y: number; open?: boolean; s?: number}> = ({x, y, open, s = 1}) => { const f = useCurrentFrame(); const r = open ? Math.sin(f * 0.5) * 8 : 0;
  return <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><rect x={-160} y={-100} width={320} height={200} rx={26} fill="#7A4E2E" stroke={K.ink} strokeWidth={7} /><rect x={-160} y={-100} width={320} height={80} rx={26} fill="#93603A" stroke={K.ink} strokeWidth={5} />
    <circle cx={120} cy={-20} r={16} fill="#E9C86A" stroke={K.ink} strokeWidth={4} />{open && [0, 1].map((k) => <path key={k} d={`M${-60 + k * 80},110 q10,30 -6,60`} stroke="#B8B8C0" strokeWidth={6} fill="none" opacity={0.7} />)}</g>; };
/** жарнама тақтасы */
const Ad: React.FC<{x: number; y: number; t: string; c: string; at?: number; rot?: number}> = ({x, y, t, c, at = 0, rot = 0}) => { const f = useCurrentFrame(); const k = pop(f, at, 10);
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}><rect x={-230} y={-90} width={460} height={180} rx={18} fill={c} stroke={K.ink} strokeWidth={7} /><text y={24} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={66} fill="#FFF" stroke={K.ink} strokeWidth={8} paintOrder="stroke">{t}</text></g>; };
/** контейнер (үйден әкелген тамақ) */
const Lunch: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-130} y={-60} width={260} height={120} rx={20} fill="#E6F6FF" stroke={K.ink} strokeWidth={6} />
  <ellipse cx={-50} cy={0} rx={60} ry={34} fill="#FFFFFF" /><ellipse cx={50} cy={-4} rx={56} ry={30} fill="#C8743A" /><circle cx={70} cy={20} r={16} fill="#7BC043" /><rect x={-140} y={-80} width={280} height={30} rx={10} fill="#3C7BD9" stroke={K.ink} strokeWidth={5} opacity={0.6} /></g>;

export const shotsA: ShotDef[] = [
  // ---------- Кіріспе ----------
  {s: '001', r: () => <Scene day={-1} z={[1.05, 1.15]} focus={[900, 560]}><Walk v={13}><Pp w="aidos" x={760} y={960} s={0.6} walk={22} pose={{ra: 40, re: -100, rg: 'hold', rItem: 'phone'}} g={0.5} e="neutral" e2="happy" e2At={W('001', 'жалақы')} /></Walk>
    <Phone x={1420} y={560} s={0.72} time="09:00" notes={[{t: 'БАНК · қазір', b: 'Жалақы: {{+420 000 ₸}}', at: W('001', 'хабарлама')}]} /></Scene>},
  {s: '002', r: () => <Scene day={-1}><Burst c1="#7CCBFF" c2="#A9DDFF" /><Cal d="29" x={560} at={4} /><Fly from={[1350, 420]} to={[1350, 1200]} at={6} n={10} />
    <Cap t="420 000 ₸ → ((0 ₸))" x={1350} y={360} size={86} at={4} /><Wallet x={1350} y={640} open s={1.1} /><Cap t="Қайда кетті?" x={960} y={980} size={80} at={W('002', 'Қайда')} /></Scene>},
  {s: '003', r: () => <Scene day={-1} z={[1, 1.06]}><Street sx={300} /><Bus x={1500} /><Pp w="aidos" x={760} y={960} s={0.6} pose={{ra: 40, re: -100, rg: 'hold', rItem: 'phone'}} e="worried" g={0.5} />
    <Ad x={360} y={330} t="ЖЕҢІЛДІК!" c={K.red} at={6} rot={-4} /><Ad x={1550} y={330} t="ЖАҢА!" c={K.teal} at={16} rot={4} /><Ad x={960} y={190} t="ТЕК БҮГІН!" c={K.or} at={26} />
    <Sub t="келесі жалақыға дейін — [[шыдау]]" at={W('003', 'Бірақ')} /></Scene>},
  {s: '004', r: () => <Scene day={-1} z={[1, 1.08]} focus={[960, 560]}><Flat /><Pp w="aidos" x={680} y={1000} s={0.66} pose={{la: 70, le: 10, lg: 'point'}} e="angry" talk g={0.5} />
    <Pp w="zhansaya" x={1300} y={1000} s={0.64} pose={{la: 15, le: 100, ra: 15, re: 100}} e="suspicious" g={-0.5} /><Cap t="30 КҮН — [[0 ₸]]" y={200} size={110} at={W('004', 'отыз')} /></Scene>},
  {s: '005', r: () => <Scene day={-1} z={[1.1, 1.2]} focus={[1100, 520]}><Flat /><Cl w="zhansaya" x={1100} s={1.5} e="happy" talk /><Cap t="«Үш күнге шыдасаң — жақсы»" y={180} size={70} at={W('005', 'Үш')} /></Scene>},
  {s: '006', r: () => <Scene day={-1}><Burst c1="#14B8A6" c2="#3FD1BF" />
    {[[420, 360], [800, 520], [1180, 300], [1500, 560], [620, 760], [1300, 800]].map(([x, y], i) => <Stamp key={i} t="0 ₸" x={x} y={y} c={K.green} at={6 + i * 6} rot={(i % 2 ? 8 : -8)} size={50} />)}
    <Cap t="[[NO SPEND]] CHALLENGE" y={180} size={96} at={W('006', 'Бірақ')} /><Tag kind="fact" t="мыңдаған адам жасап көрген" x={960} y={980} at={W('006', 'мыңдаған')} /></Scene>},
  {s: '007', r: () => <Scene day={-1} z={[1.1, 1.25]} focus={[960, 520]}><Flat room="hall" /><Pp w="aidos" x={960} y={1000} s={0.7} pose={{ra: 60, re: 120, rg: 'open'}} e="cry" />
    <Stamp t="23-КҮН" x={360} y={220} c={K.or} at={4} /><Cap t="ең қымбат сабақ — [[ақшада емес]]" y={1010} size={64} at={W('007', 'Және')} /></Scene>},
  {s: '008', r: () => <Scene day={-1}><Burst /><Pp w="egerbek" x={520} y={1000} s={0.7} pose={{la: 150, le: 20, lg: 'wave'}} e="happy" talk />
    <Cap t="[[30 КҮН]]" x={1300} y={330} size={150} at={W('008', 'отыз')} /><Tag kind="guess" t="оқиға" x={1300} y={520} at={W('008', 'Оқиға')} /><Tag kind="fact" t="есеп" x={1300} y={640} at={W('008', 'Есеп')} /></Scene>},
  // ---------- 1-күн ----------
  {s: '009', r: () => <Scene day={1}><Burst c1="#BEE8DA" c2="#D8F3EA" /><Rules n={3} at={4} x={960} y={560} s={1.05} hl={W('009', 'қалғанына') > 0 ? -1 : -1} /><Stamp t="0 ₸" x={1420} y={700} c={K.red} at={W('009', 'қалғанына')} size={70} /></Scene>},
  {s: '010', r: () => <Scene day={1} z={[1, 1.04]}><Walk v={13}><Pp w="aidos" x={700} y={960} s={0.6} walk={22} e="neutral" /></Walk><Sub t="08:40 · кеңсеге" at={6} /></Scene>},
  {s: '010', w: 'Мадина', r: () => <Scene day={1} z={[1, 1.1]} focus={[1200, 560]}><Cafe /><Pp w="madina" x={1300} y={940} s={0.62} pose={{la: 150, le: 20, lg: 'wave'}} e="happy" talk /><Latte x={600} y={560} s={1.2} />
    <Cap t="«Үлкен латте, иә?»" x={1300} y={200} size={60} at={W('010', 'үлкен') - W('010', 'Мадина')} /></Scene>},
  {s: '011', r: () => <Scene day={1} z={[1.05, 1.12]} focus={[760, 600]}><Street sx={0} /><Pp w="aidos" x={600} y={960} s={0.62} e="worried" g={0.6} to={-200} at={W('011', 'Айдос')} dur={60} />
    <Latte x={1250} y={520} s={1.3} /><Stamp t="1 200 ₸" x={1250} y={760} c={K.red} at={6} size={64} /></Scene>},
  {s: '012', r: () => <Scene day={1}><Burst c1="#FFF1C4" c2="#FFE29A" />{[...Array(22)].map((_, i) => { const at = 4 + i * 2; return <g key={i} opacity={1}><Latte x={300 + (i % 11) * 132} y={420 + Math.floor(i / 11) * 230} s={0.42} steam={false} /></g>; })}
    <Cap t="1 200 × 22 = [[26 400 ₸]]" y={170} size={84} at={W('012', 'Яғни')} /><Cap t="жылына — ((300 000+ ₸))" y={1000} size={76} at={W('012', 'Жылына')} /></Scene>},
  {s: '013', r: () => <Scene day={1}><Studio c="#0E5E57" /><Pp w="egerbek" x={420} y={1000} s={0.7} pose={{la: 75, le: 5, lg: 'point'}} e="happy" talk />
    <Tag kind="fact" t="латте факторы" x={1150} y={200} at={4} /><Latte x={1000} y={620} s={0.6} steam={false} /><Cap t="ұсақ" x={1000} y={820} size={60} at={W('013', 'ұсақ')} />
    <g transform="translate(1500,620)"><rect x={-180} y={-260} width={360} height={360} rx={30} fill="#F2B84B" stroke={K.ink} strokeWidth={7} opacity={lerp(0, 0, 1, 1, 1)} /><text y={-40} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110} fill={K.ink}>₸₸₸</text></g>
    <Cap t="[[ірі сома]]" x={1500} y={820} size={60} at={W('013', 'ірі')} /></Scene>},
  {s: '014', r: () => <Scene day={1} z={[1, 1.08]} focus={[960, 600]}><Office /><Pp w="colleague" x={1400} y={1000} s={0.6} e="happy" pose={{ra: 40, re: -100, rg: 'hold', rItem: 'phone'}} />
    <Pp w="aidos" x={700} y={1000} s={0.6} e="worried" e2="happy" e2At={W('014', 'Бірақ')} g={0.4} /><Lunch x={960} y={690} s={0.7} /><Phone x={1660} y={520} s={0.45} time="13:00" notes={[{t: 'ТАМАҚ', b: 'Тапсырыс: 4 500 ₸', at: 6}]} /></Scene>},
  {s: '015', r: () => <Scene day={1}><Walk v={10} evening glow><Pp w="aidos" x={760} y={960} s={0.6} walk={24} e="worried" g={0.6} /></Walk>
    {['КОФЕ', 'ФАСТФУД', 'НАН'].map((t, i) => <Stamp key={t} t={t} x={1250 + (i % 2) * 260} y={300 + i * 150} c={K.or} at={W('015', 'Жолда') + i * 10} size={48} rot={-6 + i * 6} />)}</Scene>},
  {s: '016', r: () => <Scene day={1} z={[1.02, 1.1]} focus={[800, 600]}><Flat room="bedroom" night /><Pp w="aidosH" x={800} y={980} s={0.62} pose={{sit: true, la: 15, le: 100, ra: 15, re: 100}} e="worried" g={0.3} />
    <Cap t="ЕҢ ҚИЫНЫ — [[ӘДЕТ]]" y={300} size={96} at={W('016', 'Ең қиыны — әдет')} /></Scene>},
  // ---------- 3-күн ----------
  {s: '017', r: () => <Scene day={3} z={[1, 1.06]}><Street rain sx={0} /><Pp w="aidos" x={700} y={960} s={0.62} pose={{ra: 40, re: -100, rg: 'hold', rItem: 'phone'}} e="worried" g={0.5} />
    <Phone x={1380} y={540} s={0.78} time="07:50" notes={[{t: 'ТАКСИ', b: '((2 500 ₸)) · 4 мин', c: K.yel, at: W('017', 'Такси')}]} /></Scene>},
  {s: '018', r: () => <Scene day={3}><Walk rain v={12}><Pp w="aidos" x={760} y={960} s={0.6} walk={22} e="neutral" /><g transform="translate(760,400)"><path d="M-150,0 Q0,-120 150,0Z" fill="#E5484D" stroke={K.ink} strokeWidth={5} /><path d="M0,0 v140" stroke={K.ink} strokeWidth={6} /></g></Walk>
    <Cap t="40 минут — [[жаяу]]" x={1400} y={260} size={76} at={W('018', 'Кеңсеге')} /></Scene>},
  {s: '019', r: () => <Scene day={3} z={[1, 1.06]}><Office /><Pp w="aidos" x={760} y={1000} s={0.6} e="happy" />{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={700 + i * 40} cy={1010} rx={30} ry={6} fill="#7CCBFF" opacity={0.7} />)}
    <Pp w="boss" x={1300} y={1000} s={0.62} e="happy" talk e2="suspicious" e2At={W('019', 'Бірақ')} /><Cap t="ұйқышыл [[емес]]" y={200} size={80} at={W('019', 'ұйқышыл')} /></Scene>},
  {s: '020', r: () => <Scene day={3} z={[1, 1.08]}><Flat room="hall" /><Pp w="aidosH" x={600} y={1000} s={0.62} e="happy" pose={{la: 60, le: 40, lg: 'hold', ra: 60, re: 40, rg: 'hold'}} />
    <Bike x={1200} y={1000} s={0.9} speed={0} /><Cap t="3 жыл [[шаң]]" x={1200} y={300} size={80} at={W('020', 'Үш')} /></Scene>},
  {s: '021', r: () => <Scene day={4}><Walk v={20} jam><Bike x={820} y={930} s={0.95} rider={C2.aidosH} speed={20} e="happy" /></Walk><Sub t="кептеліс · [[велосипедпен]] — жылдамырақ" at={W('021', 'Кептелісте')} /></Scene>},
  {s: '022', r: () => <Scene day={4}><Burst c1="#FFD23F" /><Car x={700} y={760} taxi c="#FFD23F" s={1.1} />
    <Cap t="2 500 × 2 × 22 ≈ [[110 000 ₸]]" y={190} size={76} at={4} /><Stamp t="пәтер ақысының ½" x={1350} y={620} c={K.red} at={W('022', 'Бұл')} size={56} /></Scene>},
  {s: '023', r: () => <Scene day={4} z={[1.1, 1.2]} focus={[1000, 560]}><Flat room="bedroom" night /><Pp w="zhansaya" x={720} y={1000} s={0.62} pose={{ra: 40, re: -100, rg: 'hold', rItem: 'phone'}} e="suspicious" g={0.6} />
    <Phone x={1350} y={540} s={0.75} time="22:10" notes={[{t: 'МАРКЕТПЛЕЙС', b: 'Себет: көйлек 18 900', c: K.or, at: 6}, {t: 'СЕБЕТ', b: '{{Жабылды}}', at: W('023', 'жабады')}]} /></Scene>},
  // ---------- 6-күн ----------
  {s: '024', r: () => <Scene day={6} z={[1.05, 1.2]} focus={[1000, 560]}><Flat fridgeOpen fill={0} /><Pp w="aidosH" x={640} y={1000} s={0.62} e="shock" g={0.7} pose={{la: 40, le: 20, lg: 'open'}} />
    <Cap t="май · 2 жұмыртқа · 1 пияз" x={1000} y={180} size={64} at={W('024', 'Жарты')} /></Scene>},
  {s: '025', r: () => <Scene day={6} z={[1.15, 1.35]} focus={[370, 260]} focus2={[370, 300]}><Flat cupOpen fill={0} /><Pp w="aidosH" x={640} y={1000} s={0.62} e="shock" g={-0.5} pose={{la: 150, le: 20, lg: 'open'}} />
    <Cap t="Ұмытылған [[қорлар]]" x={380} y={460} size={44} at={W('025', 'Айлар')} /></Scene>},
  {s: '026', r: () => <Scene day={6} z={[1, 1.06]}><Flat cupOpen /><Pp w="aidosH" x={500} y={1000} s={0.62} e="happy" talk pose={{la: 40, le: 90, lg: 'hold', ra: 40, re: 90, rg: 'hold'}} />
    <Pp w="zhansaya" x={760} y={1000} s={0.6} e="happy" pose={{la: 40, le: 90, lg: 'hold', lItem: 'cup'}} /><Stamp t="ТАПСЫРЫС: 0" x={1500} y={300} c={K.green} at={W('026', 'Бір апта')} size={54} /></Scene>},
  {s: '027', r: () => <Scene day={6}><Flat room="hall" /><Pp w="aidosH" x={700} y={1000} s={0.62} e="neutral" to={900} at={4} dur={30} e2="shock" e2At={W('027', 'Сосын')} />
    <Cap t="Дүкенге...?" x={1350} y={260} size={70} at={6} /><Stamp t="ЕРЕЖЕ!" x={1350} y={430} c={K.red} at={W('027', 'Сосын')} /></Scene>},
  {s: '027', w: 'Сол кеші', r: () => <Scene day={6} z={[1.1, 1.2]} focus={[900, 640]}><Flat night /><Pp w="aidosH" x={600} y={1000} s={0.62} e="happy" talk /><Pp w="zhansaya" x={1300} y={1000} s={0.6} e="happy" pose={{la: 40, le: 90, lg: 'hold', lItem: 'cup'}} />
    <g transform="translate(960,700)"><ellipse rx={170} ry={46} fill="#3A3A44" stroke={K.ink} strokeWidth={6} />{[[-60, 0], [20, -10], [80, 10]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={34} ry={20} fill="#FFFFFF" /><circle cx={x} cy={y} r={11} fill="#FFC83D" /></g>)}
      {[...Array(6)].map((_, i) => <rect key={i} x={-120 + i * 36} y={14} width={26} height={14} rx={4} fill="#E9B04B" />)}</g>
    <Sub t="аптаның ең [[дәмді]] тамағы" at={W('027', 'Және') - W('027', 'Сол кеші')} /></Scene>},
  {s: '028', r: () => <Scene day={7} z={[1, 1.06]}><Flat room="hall" /><Pp w="gulnar" x={1300} y={1000} s={0.62} e="happy" to={1000} at={0} dur={30} pose={{la: 30, le: 20, lg: 'hold', ra: 30, re: 20, rg: 'hold'}} />
    {['сүт', 'ет', 'қияр', 'нан'].map((t, i) => <Stamp key={t} t={t} x={360 + i * 0} y={260 + i * 130} c={K.green} at={W('028', 'Қолында') + i * 8} size={46} rot={-4} />)}<Pp w="aidosH" x={560} y={1000} s={0.62} e="shock" /></Scene>},
  {s: '029', r: () => <Scene day={7} z={[1.15, 1.25]} focus={[1100, 520]}><Flat /><Cl w="gulnar" x={1250} s={1.45} e="worried" talk g={-0.5} /><Cl w="aidosH" x={560} s={1.35} e="shock" g={0.5} />
    <Sub t="«Балам, жұмыстан шығып қалған жоқсың ба?»" at={W('029', 'балам')} /></Scene>},
  {s: '030', r: () => <Scene day={7}><Burst /><Pp w="egerbek" x={480} y={1000} s={0.7} e="suspicious" talk pose={{la: 75, le: 5, lg: 'point'}} />
    <Cap t="ЕРЕЖЕ БҰЗЫЛДЫ МА?" x={1250} y={230} size={70} at={4} /><Stamp t="ЖОҚ" x={1250} y={420} c={K.green} at={W('030', 'Жоқ')} />
    <Cap t="жұмсамау ≠ [[тәуелсіздік]]" x={1250} y={700} size={60} at={W('030', 'ақша жұмсамау')} /></Scene>},
  // ---------- 9-күн ----------
  {s: '031', r: () => <Scene day={9}><Burst c1="#BEE8DA" c2="#D8F3EA" /><Chat title="ДОСТАР · ЖҰМА" msgs={[{who: 'Тимур', t: 'Жұма! 20:00, кафе', at: 4}, {who: 'Ерік', t: 'Бәріміз барамыз 🔥'.replace('🔥', ''), at: 20}, {who: 'Тимур', t: 'Айдос, сен ше?', at: W('031', 'Бүкіл')}]} /></Scene>},
  {s: '032', r: () => <Scene day={9} z={[1.1, 1.2]} focus={[700, 520]}><Flat /><Cl w="aidosH" x={640} s={1.4} e="worried" g={0.6} /><Phone x={1380} y={560} s={0.7} time="18:30" notes={[{t: 'КАФЕ', b: 'Орташа есеп: ((15 000 ₸))', c: K.or, at: W('032', 'Бір кеш')}]} /></Scene>},
  {s: '033', r: () => <Scene day={9} z={[1.05, 1.15]}><Burst c1="#FFD9D9" c2="#FFE9E9" /><Cl w="timur" x={1240} s={1.35} e="angry" talk g={-0.5} /><Cl w="aidosH" x={560} s={1.25} e="sad" g={0.5} />
    <Cap t="«Сараң болып кеттің бе?»" y={170} size={70} at={W('033', 'Сараң')} /><Sub t="көрінбейтін баға — [[айналаң түсінбейді]]" at={W('033', 'Бұл')} /></Scene>},
  {s: '034', r: () => <Scene day={9}><Burst c1="#BEE8DA" c2="#D8F3EA" /><Chat title="ДОСТАР · ЖҰМА" msgs={[{who: 'Тимур', t: 'Айдос, сен ше?', at: 0}, {who: 'Айдос', t: 'Бізге келіңдер!', at: W('034', 'бізге'), me: true}, {who: 'Айдос', t: 'Мен плов жасаймын', at: W('034', 'плов'), me: true}]} /></Scene>},
  {s: '035', r: () => <Scene day={9} z={[1, 1.06]}><Flat night party /><Pp w="timur" x={360} y={1000} s={0.56} e="happy" talk pose={{la: 40, le: 90, lg: 'hold', lItem: 'cup'}} /><Pp w="colleague" x={1500} y={1000} s={0.56} e="happy" />
    <Pp w="aidosH" x={860} y={1000} s={0.6} e="happy" pose={{la: 40, le: 80, lg: 'hold', ra: 40, re: 80, rg: 'hold'}} /><Pp w="zhansaya" x={1150} y={1000} s={0.58} e="happy" walk={18} />
    <g transform="translate(860,700)"><ellipse rx={150} ry={46} fill="#F2C14E" stroke={K.ink} strokeWidth={6} /><ellipse rx={120} ry={30} fill="#E9A23B" /></g>
    <Sub t="«Кафеден [[жақсы]] болды!»" at={W('035', 'Тимур')} /></Scene>},
  {s: '036', r: () => <Scene day={9}><Burst c1="#FFF1C4" c2="#FFE29A" /><Tag kind="fact" t="психологтардың бақылауы [?]" x={960} y={150} at={4} />
    <g opacity={lerp(0, 0, 1, 1, 1)}><Cap t="зат — [[тез ұмытылады]]" x={500} y={820} size={56} at={W('036', 'сатып')} /><Cap t="бірге кеш — {{есте қалады}}" x={1400} y={820} size={56} at={W('036', 'біреумен')} /></g>
    <g transform="translate(500,520)"><rect x={-160} y={-160} width={320} height={260} rx={20} fill="#C9CED8" stroke={K.ink} strokeWidth={6} /><text y={0} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill="#8A93A3">ЗАТ</text></g>
    <Pp w="timur" x={1300} y={720} s={0.4} e="happy" /><Pp w="aidosH" x={1500} y={720} s={0.4} e="happy" /></Scene>},
  // ---------- 12-күн ----------
  {s: '037', r: () => <Scene day={12} z={[1.05, 1.15]}><Flat /><Envelope x={1250} y={480} s={1.2} rot={-6} /><Pp w="aidosH" x={600} y={1000} s={0.62} e="shock" g={0.6} />
    <Cap t="ҰЗАТУ ТОЙЫ · [[СЕНБІ]]" x={1250} y={220} size={64} at={W('037', 'ұзату')} /></Scene>},
  {s: '038', r: () => <Scene day={12}><Burst c1="#E9D9FF" c2="#F3EBFF" /><Envelope x={700} y={540} s={1.4} q /><Rules n={3} at={0} x={1400} y={560} s={0.62} hl={1} /><Cap t="ТОЙ = [[КОНВЕРТ]]" y={160} size={90} at={W('038', 'Конверт')} /></Scene>},
  {s: '039', r: () => <Scene day={12}><Studio c="#3B2A5A" /><ScalesAnim a="ереже" b="туыстар" tilt={[0, 14]} at={6} /><Cap t="қарым-қатынас · сыйластық · [[салт]]" y={940} size={60} at={W('039', 'Ол')} /></Scene>},
  {s: '040', r: () => <Scene day={12} z={[1.05, 1.15]} focus={[1100, 560]}><Flat /><Pp w="zhansaya" x={1200} y={1000} s={0.64} e="happy" talk pose={{la: 75, le: 5, lg: 'point'}} /><Pp w="aidosH" x={600} y={1000} s={0.62} e="suspicious" e2="happy" e2At={W('040', 'Ол')} />
    <Stamp t="ЖОСПАРЛАНҒАН" x={1150} y={250} c={K.green} at={W('040', 'жоспарланған')} size={52} /></Scene>},
  {s: '041', r: () => <Scene day={12}><Burst c1="#BEE8DA" c2="#D8F3EA" /><Rules n={4} at={0} x={960} y={540} s={1.05} hl={3} /></Scene>},
  {s: '042', r: () => <Scene day={13} z={[1, 1.06]}><Toi /><Pp w="aidos" x={700} y={1020} s={0.6} e="happy" walk={16} pose={{la: 150, le: 30, lg: 'open'}} /><Pp w="zhansaya" x={1000} y={1020} s={0.58} e="happy" walk={16} pose={{la: 150, le: 30, lg: 'open', ra: 150, re: 30, rg: 'open'}} />
    <Pp w="gulnar" x={1400} y={1020} s={0.56} e="happy" walk={20} /><Pp w="timur" x={360} y={1020} s={0.56} e="happy" walk={18} pose={{la: 150, le: 20, lg: 'wave'}} />
    <Sub t="бәрі [[биді]] есте сақтайды — кофені емес" at={W('042', 'Бәрі')} /></Scene>},
];
