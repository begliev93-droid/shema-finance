import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ShotDef} from '../lib/Episode';
import {Scene, P, Close, Think, Paper} from './common';
import {W, WR} from './h';
import {Kitchen, Courtyard, Shop, BankHall, BankFront, ApaRoom, Studio, Exchange} from '../kz/sets';
import {Cap, Sub, Tag, Stamp, Debt, Phone, Chat, KzMap, Ledger, ScalesAnim, PayBar, K, F} from '../kz/ui';
import {Sandyq, BankBook, Atm, Taxi, ThermosCup} from '../kz/props';
import {lerp, pop} from '../lib/util';

const Shake: React.FC<{children: React.ReactNode; until?: number}> = ({children, until = 30}) => { const f = useCurrentFrame(); const a = f < until ? Math.sin(f * 2.3) * 6 : 0;
  return <g transform={`translate(${a},0)`}>{children}</g>; };
const Mover: React.FC<{from: [number, number]; to: [number, number]; at: number; dur?: number; children: React.ReactNode; n?: number}> = ({from, to, at, dur = 30, children, n = 6}) => { const f = useCurrentFrame();
  return <g>{[...Array(n)].map((_, i) => { const k = lerp(f, at + i * 6, at + i * 6 + dur, 0, 1); if (k <= 0 || k >= 1) return null;
    const x = from[0] + (to[0] - from[0]) * k, y = from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 220;
    return <g key={i} transform={`translate(${x},${y})`}>{children}</g>; })}</g>; };
const Coin = () => <g><circle r={30} fill="#F2B84B" stroke={K.ink} strokeWidth={4} /><text y={12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={32} fill={K.ink}>₸</text></g>;
const Box: React.FC<{x: number; y: number; t: string; c: string}> = ({x, y, t, c}) => <g transform={`translate(${x},${y})`}><rect x={-150} y={-90} width={300} height={180} rx={20} fill={c} stroke={K.ink} strokeWidth={6} />
  <text textAnchor="middle" y={14} fontFamily={F} fontWeight={900} fontSize={40} fill={K.ink}>{t}</text></g>;

export const shotsA: ShotDef[] = [
  // ---------- Кіріспе ----------
  {s: '001', r: () => <Scene day={-1} z={[1.15, 1.25]} focus={[760, 520]}><Kitchen night /><P w="erlan" x={760} y={1060} s={0.95} pose="phoneUp" e="neutral" e2="shock" e2At={W('001', 'Банктен')} g={-0.5} />
    <Cap t="06:00" x={1180} y={330} size={120} at={4} /></Scene>},
  {s: '001', w: 'Банктен', r: () => <Scene day={-1} z={[1, 1.08]}><Studio /><Shake><Phone notes={[{t: 'БАНК · қазір', b: 'Қарызыңыз: {{0 ₸}}', at: 4}]} /></Shake></Scene>},
  {s: '002', r: () => <Scene day={-1}><Studio /><Debt at={W('002', 'Бүгін')} /><Cap t="Автонесие — ((4 000 000 ₸))" y={430} at={W('002', 'төрт')} /><Cap t="Несие картасы — ((230 000 ₸))" y={560} at={W('002', 'екі жүз')} />
    <Stamp t="0 ₸" x={960} y={780} c={K.green} at={W('002', 'Бүгін')} size={90} /></Scene>},
  {s: '003', r: () => <Scene day={-1} z={[1, 1.04]} hud={false}><KzMap at={4} step={Math.max(2, Math.floor(W('003', 'Барлық') / 16))} label="БАРЛЫҒЫ · [[БІР ТҮНДЕ]]" /></Scene>},
  {s: '003', w: 'Барлық несие', r: () => <Scene day={-1}><Studio />{['НЕСИЕ', 'ИПОТЕКА', 'БӨЛІП ТӨЛЕУ'].map((t, i) => <g key={t}><Cap t={t} y={330 + i * 190} size={110} at={4 + i * 14} />
    <Stamp t="0 ₸" x={1560} y={320 + i * 190} c={K.green} at={10 + i * 14} rot={-10} /></g>)}</Scene>},
  {s: '004', r: () => <Scene day={-1} z={[1.05, 1.15]} focus={[960, 640]}><BankFront /><P w="granny" x={960} y={1000} s={0.8} pose="book" e="sad" />
    <Stamp t="7-КҮН" x={360} y={220} c={K.or} at={4} /><Cap t="ең бақытсыз — ((ақша жинаған)) адам" y={1020} size={60} at={W('004', 'өмір бойы')} /></Scene>},
  {s: '005', r: () => <Scene day={-1} z={[1.2, 1.6]} focus={[1560, 760]} focus2={[1560, 790]}><ApaRoom /><Cap t="Құпия — [[сандықта]]" x={1150} y={300} at={W('005', 'сандығындағы')} /></Scene>},
  {s: '006', r: () => <Scene day={-1}><Studio /><P w="egerbek" x={520} y={1040} s={0.92} pose="wave" e="happy" talk />
    <Cap t="[[7 КҮН]]" x={1300} y={330} size={150} at={W('006', 'жеті')} /><Tag kind="guess" t="оқиға" x={1300} y={520} at={W('006', 'Ойдан')} /><Tag kind="fact" t="есеп" x={1300} y={640} at={W('006', 'Есеп')} /></Scene>},
  // ---------- 1-күн ----------
  {s: '007', r: () => <Scene day={1} z={[1, 1.06]}><Kitchen night /><P w="erlan" x={640} y={1040} s={0.85} pose="phoneUp" e="happy" g={0.6} /><P w="dina" x={1280} y={1040} s={0.82} pose="think" e="suspicious" e2="shock" e2At={W('007', 'Оның да')} g={-0.7} /></Scene>},
  {s: '007', w: 'Өз телефонын', r: () => <Scene day={1}><Studio /><Phone notes={[{t: 'БӨЛІП ТӨЛЕУ', b: 'Тоңазытқыш: {{0 ₸}}', at: 8}]} /><Close w="dina" x={420} s={1.3} e="shock" g={0.6} /></Scene>},
  {s: '008', r: () => <Scene day={1}><Studio c="#13324A" /><Chat title="ТУЫСТАР ЧАТЫ · 07:00" msgs={[{who: 'Ағасы', t: 'Рас па?! Менікі де нөл!', at: 4}, {who: 'Әпкесі', t: 'дауыс хабарлама 0:47', at: W('008', 'видео')}, {who: 'Немересі', t: 'видео: «Қарыз жоқ!»', at: W('008', 'дауыс')}, {who: 'Ағасы', t: 'Той жасаймыз!!!', at: W('008', 'Ағасы'), me: true}]} /></Scene>},
  {s: '009', r: () => <Scene day={1} hud={false}><KzMap at={4} step={3} c={K.or} label="Несиесі барлар — [[миллиондаған]] адам" /><Tag kind="fact" x={960} y={1000} t="бірнеше миллион [?]" at={W('009', 'Қазақстанда')} /></Scene>},
  {s: '010', r: () => <Scene day={1}><Studio /><PayBar at={W('010', 'Енді')} /><Cap t="Әр ай сайын — {{+160 000 ₸}}" y={860} at={W('010', 'Әр ай')} /></Scene>},
  {s: '011', r: () => <Scene day={1}><Kitchen /><P w="dina" x={560} y={1040} s={0.85} pose="book" e="happy" /><Paper title="Жоспар" rows={['Жазда — теңіз', 'Балаларға — велосипед', 'Апаға — шипажай', 'Жаңа теледидар']} at={W('011', 'Жазда')} step={Math.max(10, Math.floor((W('011', 'Ерлан') - W('011', 'Жазда')) / 3))} /></Scene>},
  {s: '012', r: () => <Scene day={1}><Courtyard mood="party" /><Phone x={1300} s={0.9} time="09:30" notes={[{t: 'МЕЙРАМХАНА', b: 'Брондалды: [[сенбі]]', at: W('012', 'мейрамхана')}, {t: 'ШАҚЫРУ', b: '«Қарыздан құтылу тойы»', c: K.or, at: W('012', 'Қарыздан')}]} />
    <P w="friend" x={500} y={1060} s={0.85} pose="open" e="happy" /></Scene>},
  {s: '013', r: () => <Scene day={1} z={[1, 1.06]}><Courtyard mood="party" /><P w="nurlan" x={360} y={1000} s={0.62} pose="wave" e="happy" /><P w="aigerim" x={620} y={1000} s={0.6} pose="open" e="happy" /><P w="erlan" x={880} y={1000} s={0.64} pose="open" e="happy" />
    <P w="bauyrzhan" x={1560} y={1010} s={0.7} pose="fists" e="suspicious" g={-0.6} e2="worried" e2At={W('013', 'Тек')} /></Scene>},
  {s: '014', r: () => <Scene day={1}><Shop /><Close w="bauyrzhan" x={760} s={1.5} e="worried" /><Cap t="Менің ақшам — [[депозитте]]" x={1350} y={560} size={70} at={W('014', 'Оның')} /></Scene>},
  {s: '015', r: () => <Scene day={1} z={[1, 1.08]}><Shop /><rect width={1920} height={1080} fill="#2A1C10" opacity={0.45} /><P w="bauyrzhan" x={700} y={1040} s={0.85} pose="book" e="sad" />
    <Cap t="[[12]] ЖЫЛ" x={1380} y={330} size={140} at={4} /><Cap t="түнгі есеп · демалыссыз" x={1380} y={470} size={52} at={W('015', 'демалыссыз')} /><Cap t="ұлына [[үй]]" x={1380} y={600} size={70} at={W('015', 'Ұлына')} /></Scene>},
  {s: '016', r: () => <Scene day={1}><Studio /><P w="egerbek" x={520} y={1040} s={0.92} pose="point" e="suspicious" talk /><Cap t="Несиенің ақшасы" x={1270} y={430} size={80} at={W('016', 'сенің')} /><Cap t="[[ҚАЙДАН]] келген?" x={1270} y={570} size={96} at={W('016', 'қайдан')} /></Scene>},
  // ---------- 2-күн ----------
  {s: '017', r: () => <Scene day={2}><Studio /><Ledger /><Cap t="[[ДЕПОЗИТ]]" x={1340} y={150} size={70} at={W('017', 'депозит')} /></Scene>},
  {s: '018', r: () => <Scene day={2}><Studio /><P w="bauyrzhan" x={380} y={1000} s={0.7} pose="open" e="neutral" /><g transform="translate(1450,780) scale(1.4)"><Taxi /></g>
    <Mover from={[420, 520]} to={[1440, 640]} at={6} n={8}><Coin /></Mover><Mover from={[1440, 640]} to={[420, 520]} at={W('018', 'Ерлан ай')} n={4}><Coin /></Mover>
    <Cap t="Ерланның көлігі = Бауыржан ағаның [[жинағы]]" y={170} size={60} at={W('018', 'ішінара')} /></Scene>},
  {s: '019', r: () => <Scene day={2} shake={[W('019', 'Сол жақ')]}><Studio /><Ledger emptyAt={W('019', 'Ал енді')} tiltAt={W('019', 'Сол жақ')} /><Tag kind="fact" t="несие — банктің активі" x={960} y={170} at={4} /></Scene>},
  {s: '020', r: () => <Scene day={2}><BankHall /><P w="asel" x={1300} y={1000} s={0.78} pose="cross" e="worried" />
    <g transform="translate(560,560)"><rect x={-300} y={-200} width={600} height={380} rx={16} fill="#1C1E26" stroke={K.ink} strokeWidth={8} />
      {[...Array(5)].map((_, r) => [...Array(4)].map((_, c) => <g key={`${r}${c}`}><rect x={-270 + c * 140} y={-170 + r * 66} width={120} height={50} rx={6} fill="#2A3550" /><text x={-210 + c * 140} y={-134 + r * 66} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={28} fill={K.red}>—</text></g>))}</g></Scene>},
  {s: '021', r: () => <Scene day={2}><Studio /><Phone x={1320} notes={[{t: 'БАНК', b: 'Ипотекаңыз: {{0 ₸}}', at: W('021', 'ипотекасы')}, {t: 'БАСШЫ', b: '((Жиналыс 9:00. Барлығы.))', c: K.red, at: W('021', 'Таңғы')}]} />
    <Close w="asel" x={560} s={1.4} e="neutral" e2="worried" e2At={W('021', 'Бірақ')} /></Scene>},
  {s: '022', r: () => <Scene day={2} z={[1, 1.08]}><BankFront /><P w="worker" x={1460} y={1000} s={0.6} e="worried" /><P w="aigerim" x={1260} y={1000} s={0.58} e="worried" /><P w="nurlan" x={1660} y={1000} s={0.6} e="neutral" />
    <P w="bauyrzhan" x={1010} y={1010} s={0.68} pose="fists" e="worried" /><Cap t="08:00" x={560} y={360} size={110} at={4} /></Scene>},
  {s: '023', r: () => <Scene day={2}><Studio c="#20151A" /><g transform="translate(700,560) scale(2.4)"><Atm /></g><Tag kind="guess" x={1400} y={300} at={4} /><Cap t="Түске қарай — ((қолма-қол жоқ))" x={1400} y={500} size={58} at={8} /></Scene>},
  {s: '023', w: 'Себебі', r: () => <Scene day={2}><Studio /><Cap t="Ақша сейфте емес — [[біреудің...]]" y={170} size={66} at={4} />
    <Box x={420} y={560} t="көлігінде" c="#FFE2C4" /><Box x={960} y={560} t="пәтерінде" c="#CDEFE7" /><Box x={1500} y={560} t="тоңазытқышта" c="#E7E0FF" /></Scene>},
  {s: '024', r: () => <Scene day={2}><Studio /><P w="egerbek" x={440} y={1040} s={0.9} pose="count" e="neutral" talk /><Tag kind="fact" t="депозитке кепілдік бар [?]" x={1200} y={250} at={4} />
    <Cap t="— белгілі бір [[сомаға дейін]]" x={1200} y={480} size={62} at={W('024', 'Бірақ')} /><Cap t="1 банк құласа — {{иә}}" x={1200} y={640} size={62} at={W('024', 'Және')} /><Cap t="бәрі құласа — ((жоқ))" x={1200} y={780} size={62} at={W('024', 'Барлығы')} /></Scene>},
  {s: '025', r: () => <Scene day={2} z={[1, 1.12]} focus={[960, 640]}><BankFront night closed /><Stamp t="ЖАБЫҚ" x={960} y={360} at={W('025', 'жабады')} size={80} /></Scene>},
  // ---------- 3-күн ----------
  {s: '026', r: () => <Scene day={3} z={[1, 1.06]}><BankFront night closed />{[0, 1, 2, 3, 4, 5].map((i) => <P key={i} w={(['worker', 'granny', 'nurlan', 'aigerim', 'friend', 'bauyrzhan'] as const)[i]} x={1000 + i * 150 - (i > 2 ? 900 : 0)} y={1010 + (i % 2) * 20} s={0.5} e={i % 2 ? 'sad' : 'worried'} pose={i === 1 ? 'cup' : 'idle'} />)}
    <g transform="translate(1720,930) scale(0.6)"><ThermosCup /></g><Cap t="Түні [[бойы]] кезек" y={1000} size={60} at={4} /></Scene>},
  {s: '027', r: () => <Scene day={3}><Studio /><Stamp t="БАНК ДЕМАЛЫСЫ · 5 КҮН" x={960} y={330} c={K.or} at={4} size={64} /><Stamp t="АУДАРЫМДАР ТОҚТАДЫ" x={960} y={560} at={W('027', 'Аударымдар')} size={60} rot={4} /><Stamp t="КАРТАЛАР ІСТЕМЕЙДІ" x={960} y={790} at={W('027', 'Карталар')} size={60} /></Scene>},
  {s: '028', r: () => { const R: React.FC = () => { const f = useCurrentFrame(); return <Exchange rate={Math.round(lerp(f, 20, 200, 520, 790) / 5) * 5} />; };
    return <Scene day={3}><R /><Tag kind="guess" x={960} y={900} at={6} /><Cap t="$ бағамы [[секіреді]]" y={1000} size={56} at={W('028', 'Айырбастау')} /></Scene>; }},
  {s: '029', r: () => <Scene day={3}><Shop /><P w="bauyrzhan" x={1300} y={1000} s={0.72} pose="fists" e="worried" /><P w="nurlan" x={520} y={1040} s={0.8} pose="open" e="worried" g={0.5} />
    <Stamp t="ҚАТЕ" x={1600} y={540} at={W('029', 'өшеді')} size={48} /><Cap t="Қалтада — ((қолма-қол жоқ))" y={1010} size={60} at={W('029', 'Ал')} /></Scene>},
  {s: '030', r: () => <Scene day={3}><Studio /><Tag kind="fact" t="төлемдердің басым бөлігі — қолма-қол емес [?]" x={960} y={250} at={4} /><Cap t="Қосымша өшсе — ((базар да тоқтайды))" y={560} size={72} at={W('030', 'Сондықтан')} /></Scene>},
  {s: '031', r: () => <Scene day={3}><Shop /><P w="bauyrzhan" x={620} y={1040} s={0.85} pose="book" e="neutral" />
    <Paper title="Кейін береді" rows={['Ерлан — нан, сүт', '3 200 ₸', 'Сәуле — ет 1 кг', '4 800 ₸']} at={W('031', 'Дәптер')} step={18} x={1320} />
    <Cap t="Жаңа несие жүйесі: [[ДӘПТЕР]]" y={1010} size={62} at={W('031', 'Бір күнде')} /></Scene>},
  {s: '032', r: () => <Scene day={3}><ApaRoom /><P w="kulan" x={820} y={1000} s={0.8} e="worried" g={0.7} /><Cap t="Өмір бойы несие: [[0]]" x={960} y={170} size={70} at={W('032', 'Оның')} /></Scene>},
  {s: '033', r: () => <Scene day={3} z={[1, 1.06]}><Studio c="#2A1C14" /><g transform="translate(960,520) scale(2.8)"><BankBook /></g><Cap t="«Балаларға [[салмақ болмасын]]»" y={960} size={56} at={W('033', 'Балаларға')} /></Scene>},
  {s: '034', r: () => <Scene day={3}><ApaRoom /><P w="erlan" x={560} y={1000} s={0.8} pose="phoneUp" e="happy" inAt={0} e2="shock" e2At={W('034', 'Ал анасы')} g={0.5} /><P w="kulan" x={1240} y={1000} s={0.78} e="neutral" e2="sad" e2At={W('034', 'Ал анасы')} g={-0.6} talk />
    <Sub t="«Сенің қарызыңды кешті. Ал [[менің жинағымды]] кім береді?»" at={W('034', 'Сенің')} /></Scene>},
  {s: '035', r: () => <Scene day={3}><Studio /><ScalesAnim at={6} tilt={[-16, 0]} /><Cap t="Біреудің қарызы = біреудің [[ақшасы]]" y={170} size={64} at={W('035', 'Біреудің')} />
    <Cap t="бір қалтадан → ((екінші қалтаға))" y={1000} size={56} at={W('035', 'Ол тек')} /></Scene>},
];
export {Sandyq, pop, WR};
