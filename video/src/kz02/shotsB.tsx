import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ShotDef} from '../lib/Episode';
import {Scene} from './common';
import {W} from './h';
import {Walk} from './shotsA';
import {Street, Pp, Cl, C2, Flat, Cafe, Hills, Dentist, Library, Burst, Latte, Jar, Saved, Headphones, Timer, Bike} from './world';
import {Cap, Sub, Tag, Stamp, Phone, Domino, ScalesAnim, CardsRow, Comments, K, F} from '../kz/ui';
import {Studio, Shop} from '../kz/sets';
import {lerp, pop} from '../lib/util';

const SubRow: React.FC<{name: string; p: string; y: number; at: number; off?: number; keep?: boolean}> = ({name, p, y, at, off = 9999, keep}) => { const f = useCurrentFrame(); const k = pop(f, at, 10); const gone = !keep && f > off;
  const ko = gone ? lerp(f, off, off + 10, 1, 0) : 1;
  return <g transform={`translate(960,${y}) scale(${k})`} opacity={ko}><rect x={-520} y={-56} width={1040} height={112} rx={22} fill="#FFFFFF" stroke={keep ? K.green : K.red} strokeWidth={6} />
    <text x={-480} y={16} fontFamily={F} fontWeight={900} fontSize={46} fill={K.ink}>{name}</text><text x={480} y={16} textAnchor="end" fontFamily={F} fontWeight={900} fontSize={46} fill={keep ? K.green : K.red}>{p}</text>
    {gone && <path d="M-500,0 h1000" stroke={K.red} strokeWidth={8} />}</g>; };
const Brain: React.FC<{at: number}> = ({at}) => { const f = useCurrentFrame(); const g = 0.5 + 0.5 * Math.sin(f * 0.3);
  return <g transform="translate(600,540)"><path d="M-260,40 C-300,-120 -160,-240 0,-220 C160,-240 300,-120 260,40 C240,160 120,200 0,180 C-120,200 -240,160 -260,40Z" fill="#F6B8C8" stroke={K.ink} strokeWidth={8} />
    <path d="M0,-210 C-20,-100 20,0 0,170 M-200,-80 q60,30 120,-10 M80,-60 q60,40 140,0 M-180,80 q60,-20 120,20 M60,90 q80,-30 160,10" stroke="#D98AA2" strokeWidth={8} fill="none" />
    {f > at && <g><circle cx={90} cy={-40} r={50 + 20 * g} fill="#FFD23F" opacity={0.6} /><circle cx={90} cy={-40} r={24} fill="#FFE27A" stroke={K.ink} strokeWidth={4} /></g>}</g>; };
const Xray: React.FC<{at: number}> = ({at}) => { const f = useCurrentFrame(); const k = pop(f, at, 10);
  return <g transform={`translate(1350,420) scale(${k})`}><rect x={-300} y={-200} width={600} height={400} rx={20} fill="#1E2230" stroke={K.ink} strokeWidth={8} />
    {[...Array(7)].map((_, i) => <path key={i} d={`M${-220 + i * 70},-60 q20,-60 40,0 l-6,150 q-14,20 -28,0Z`} fill="#E8F2FF" opacity={0.85} />)}
    <circle cx={-10} cy={-20} r={34} fill={K.red} opacity={0.75} /><text y={170} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill="#FFF">РЕНТГЕН</text></g>; };
const Bills: React.FC<{at: number; x: number; v: string; c: string; h: number; label: string}> = ({at, x, v, c, h, label}) => { const f = useCurrentFrame(); const k = lerp(f, at, at + 24, 0, 1);
  return <g transform={`translate(${x},880)`}><rect x={-150} y={-h * k} width={300} height={h * k} rx={14} fill={c} stroke={K.ink} strokeWidth={6} />
    <text y={-h * k - 30} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill={K.ink} opacity={k}>{v}</text><text y={70} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill={K.ink}>{label}</text></g>; };
const List: React.FC<{x: number; title: string; items: string[]; at: number; c: string; step?: number}> = ({x, title, items, at, c, step = 10}) => { const f = useCurrentFrame();
  return <g transform={`translate(${x},540) rotate(${x < 960 ? -2 : 2})`}><rect x={-330} y={-400} width={660} height={800} rx={16} fill="#FFFDF4" stroke={K.ink} strokeWidth={6} />
    <text y={-320} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={52} fill={c}>{title}</text>
    {items.map((t, i) => <text key={t} x={-280} y={-220 + i * 92} fontFamily={F} fontWeight={800} fontSize={44} fill={K.ink} opacity={pop(f, at + i * step, 8)}>• {t}</text>)}</g>; };
const Ball: React.FC = () => { const f = useCurrentFrame(); const x = 600 + Math.abs(((f * 14) % 1200) - 600); const y = 900 - Math.abs(Math.sin(f * 0.25)) * 160;
  return <g transform={`translate(${x},${y}) rotate(${f * 12})`}><circle r={34} fill="#FFFFFF" stroke={K.ink} strokeWidth={5} /><path d="M-12,-14 l12,-10 l12,10 l-5,14 h-14Z" fill={K.ink} /></g>; };

export const shotsB: ShotDef[] = [
  // ---------- 15-күн ----------
  {s: '043', r: () => <Scene day={15} z={[1.1, 1.2]} focus={[700, 520]}><Flat /><Cl w="aidosH" x={600} s={1.4} e="suspicious" g={0.6} />
    <Phone x={1380} y={560} s={0.78} time="21:00" notes={[{t: 'БАНК', b: 'Сатып алу: 0', at: 6}, {t: 'БАНК', b: 'Есептен шықты: ((−2 990))', c: K.red, at: W('043', 'Бірақ')}, {t: 'БАНК', b: 'Есептен шықты: ((−1 490))', c: K.red, at: W('043', 'Бірақ') + 14}]} /></Scene>},
  {s: '044', r: () => <Scene day={15}><Burst c1="#FFD9D9" c2="#FFE9E9" />{[['Стриминг', '2 990', 'Стриминг'], ['Музыка', '1 490', 'Музыка'], ['Бұлт', '990', 'Бұлттағы'], ['Ойын', '2 500', 'ойын'], ['Фитнес-қосымша', '3 200', 'фитнес']].map(([n, p, w], i) =>
    <SubRow key={n} name={n} p={p + ' ₸'} y={170 + i * 150} at={W('044', w)} />)}<Cap t="айына — ((11 000+ ₸))" y={1000} size={70} at={W('044', 'Барлығы')} /></Scene>},
  {s: '045', r: () => <Scene day={15}><Burst c1="#E6F7F4" c2="#F3FCFA" />{[['Стриминг', '2 990'], ['Музыка', '1 490'], ['Бұлт', '990'], ['Ойын', '2 500'], ['Фитнес-қосымша', '3 200']].map(([n, p], i) =>
    <SubRow key={n} name={n} p={p + ' ₸'} y={170 + i * 150} at={0} off={6 + i * 10} keep={i === 1} />)}<Stamp t="1 ҚАЛДЫ" x={1500} y={330} c={K.green} at={W('045', 'Тек')} /></Scene>},
  {s: '046', r: () => <Scene day={15}><Burst c1="#FFF1C4" c2="#FFE29A" /><Cap t="11 000 × 12 = [[132 000 ₸]]" y={420} size={100} at={4} /><Cap t="ұмытылған жазылымдарға" y={600} size={60} at={W('046', 'Ұмытылған')} /></Scene>},
  {s: '047', r: () => <Scene day={15}><Studio c="#0E5E57" /><Pp w="egerbek" x={480} y={1000} s={0.7} e="suspicious" talk pose={{la: 75, le: 5, lg: 'point'}} />
    <Cap t="1 рет [[иә]] → әр ай ((−₸))" x={1250} y={330} size={66} at={W('047', 'Сен')} /><Cap t="КӨРІНБЕЙТІН = [[ҚАУІПТІ]]" x={1250} y={620} size={70} at={W('047', 'Көрінбейтін')} /></Scene>},
  {s: '048', r: () => <Scene day={15}><Burst c1="#BEE8DA" c2="#D8F3EA" /><Saved from={0} to={96000} at={6} /><Jar x={960} y={760} s={1.5} label="15 КҮН" k={0.5} /><Cap t="жарты ай → {{96 000 ₸}}" y={200} size={90} at={W('048', 'тоқсан')} /></Scene>},
  // ---------- 19-күн ----------
  {s: '049', r: () => <Scene day={19} z={[1.1, 1.2]} focus={[700, 600]}><Flat room="bedroom" night /><Pp w="aidosH" x={700} y={980} s={0.62} pose={{sit: true, ra: 40, re: -100, rg: 'hold', rItem: 'phone'}} e="shock" g={0.6} />
    <Phone x={1380} y={540} s={0.8} time="23:40" notes={[{t: 'МАРКЕТПЛЕЙС', b: '((−70%!))', c: K.red, at: W('049', 'минус')}, {t: 'МАРКЕТПЛЕЙС', b: 'Тек бүгін!', c: K.red, at: W('049', 'Тек бүгін')}, {t: 'МАРКЕТПЛЕЙС', b: 'Сіз үшін арнайы', c: K.or, at: W('049', 'Сіз үшін')}]} /></Scene>},
  {s: '050', r: () => <Scene day={19}><Burst c1="#FFD9D9" c2="#FFE9E9" /><Headphones x={620} y={520} s={1.6} c="#E5484D" />
    <Cap t="((45 000)) → [[13 500 ₸]]" x={1360} y={360} size={78} at={W('050', 'Қырық')} /><Timer x={1360} y={620} from={899} at={W('050', 'Таймер')} s={1.2} /></Scene>},
  {s: '051', r: () => <Scene day={19}><Burst c1="#F3EBFF" c2="#E9D9FF" /><Brain at={W('051', 'күткенде')} /><Tag kind="fact" t="дофамин — күткенде [?]" x={1350} y={260} at={W('051', 'дофамин')} />
    {['ТАЙМЕР', '−70%', 'ТЕК БҮГІН'].map((t, i) => <Stamp key={t} t={t} x={1350} y={480 + i * 150} c={K.red} at={W('051', 'Таймер') + i * 10} size={52} rot={-6 + i * 5} />)}</Scene>},
  {s: '052', r: () => <Scene day={19} z={[1.1, 1.2]} focus={[960, 560]}><Flat room="bedroom" night /><Pp w="aidosH" x={760} y={1000} s={0.62} e="suspicious" pose={{ra: 60, re: 60, rg: 'hold', rItem: 'phone'}} />
    <Cap t="[[24 САҒАТ]] ЕРЕЖЕСІ" x={1300} y={300} size={80} at={W('052', 'Ертеңге')} /></Scene>},
  {s: '053', r: () => <Scene day={20} z={[1, 1.06]}><Flat room="bedroom" /><Pp w="aidosH" x={700} y={1000} s={0.62} e="neutral" e2="happy" e2At={W('053', 'Ескі')} pose={{ra: 40, re: -100, rg: 'hold', rItem: 'phone'}} />
    <Headphones x={1350} y={560} s={1.1} c="#3C7BD9" /><Stamp t="ЖҰМЫС ІСТЕЙДІ" x={1350} y={800} c={K.green} at={W('053', 'Ескі')} size={46} />
    <Sub t="−70% — [[0 ₸-ден қымбат]]" at={W('053', 'Минус')} /></Scene>},
  // ---------- 23-күн ----------
  {s: '054', r: () => <Scene day={23} z={[1.15, 1.3]} focus={[960, 500]} shake={[W('054', 'Қатты')]}><Flat room="hall" night /><Pp w="aidosH" x={960} y={1000} s={0.72} e="cry" pose={{ra: 50, re: 130, rg: 'open'}} />
    <Stamp t="АУ!" x={1350} y={300} c={K.red} at={W('054', 'Қатты')} /></Scene>},
  {s: '055', r: () => <Scene day={23} z={[1.1, 1.2]} focus={[700, 520]}><Flat room="bedroom" night /><Cl w="aidosH" x={640} s={1.4} e="worried" g={0.6} pose={{ra: 50, re: 130, rg: 'open'}} />
    <Phone x={1380} y={560} s={0.72} time="03:12" notes={[{t: 'ІЗДЕУ', b: 'тіс ауырса үйде...', at: 6}]} /><Cap t="7 күн қалды..." x={1380} y={140} size={60} at={W('055', 'Әйтеуір')} /></Scene>},
  {s: '056', r: () => <Scene day={23} z={[1, 1.08]}><Flat room="bedroom" /><Pp w="zhansaya" x={1150} y={1000} s={0.64} e="angry" talk pose={{ra: 40, re: -100, rg: 'hold', rItem: 'phone'}} /><Pp w="aidosH" x={640} y={1000} s={0.62} e="cry" pose={{ra: 50, re: 130, rg: 'open'}} />
    <Cap t="денсаулық > [[тәжірибе]]" y={200} size={80} at={W('056', 'Тәжірибе')} /></Scene>},
  {s: '057', r: () => <Scene day={23}><Dentist /><Pp w="doctor" x={600} y={1000} s={0.62} e="neutral" talk pose={{la: 60, le: 30, lg: 'hold', lItem: 'notebook'}} />
    <g transform="translate(1350,520) rotate(3)"><rect x={-240} y={-260} width={480} height={520} rx={14} fill="#FFFFFF" stroke={K.ink} strokeWidth={6} /><text y={-170} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={46} fill={K.ink}>ЕСЕПШОТ</text>
      <text y={60} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={96} fill={K.red}>38 000 ₸</text></g><Stamp t="ЖОСПАРСЫЗ" x={1350} y={860} c={K.red} at={W('057', 'жоспарсыз')} /></Scene>},
  {s: '058', r: () => <Scene day={23}><Dentist /><Pp w="doctor" x={600} y={1000} s={0.62} e="worried" talk pose={{la: 75, le: 5, lg: 'point'}} /><Xray at={4} />
    <Cap t="1 апта күтсе → [[×3]] қымбат" x={1350} y={800} size={60} at={W('058', 'Тағы')} /><Sub t="үнемдеймін деп — [[көбірек төлей жаздады]]" at={W('058', 'Үнемдеймін')} /></Scene>},
  {s: '059', r: () => <Scene day={23}><Burst /><Pp w="egerbek" x={480} y={1000} s={0.7} e="happy" talk pose={{la: 75, le: 5, lg: 'point'}} /><Jar x={1300} y={820} s={1.4} label="ТӨТЕНШЕ ҚОР" k={0.35} c={K.teal} />
    <Cap t="мақсат — [[дайын болу]]" x={1300} y={240} size={70} at={W('059', 'Мақсат')} /></Scene>},
  {s: '060', r: () => <Scene day={23} z={[1, 1.06]}><Flat night /><Pp w="aidosH" x={600} y={1000} s={0.62} e="happy" pose={{ra: 40, re: -100, rg: 'hold', rItem: 'phone'}} g={0.5} />
    <Phone x={1300} y={540} s={0.8} time="21:30" notes={[{t: 'БАНК', b: 'Жаңа шот: [[Төтенше қор]]', at: W('060', 'Атын')}, {t: 'БАНК', b: 'Аударым: {{+20 000 ₸}}', at: W('060', 'бірінші')}]} /></Scene>},
  // ---------- 27-күн ----------
  {s: '061', r: () => <Scene day={27}><Hills park /><Pp w="aidosH" x={-100} y={980} s={0.55} e="happy" to={760} at={0} dur={W('061', 'Демалыс')} /><Pp w="zhansaya" x={-300} y={980} s={0.53} e="happy" to={1060} at={0} dur={W('061', 'Демалыс') + 10} /></Scene>},
  {s: '062', r: () => <Scene day={27} z={[1, 1.06]}><Hills /><Pp w="aidosH" x={760} y={1000} s={0.55} pose={{sit: true, la: 30, le: 80, lg: 'hold', lItem: 'cup'}} e="happy" /><Pp w="zhansaya" x={1060} y={1000} s={0.53} pose={{sit: true}} e="happy" />
    <Sub t="тау бөктері · [[тегін]]" at={4} /></Scene>},
  {s: '062', w: 'Саябақ', r: () => <Scene day={27}><Walk v={16} cars={false}><Bike x={960} y={1040} rider={C2.aidosH} speed={16} /></Walk><Sub t="саябақ" at={2} /></Scene>},
  {s: '062', w: 'Кітапхана', r: () => <Scene day={27} z={[1, 1.05]}><Library /><Pp w="zhansaya" x={760} y={1000} s={0.6} pose={{la: 10, le: 95, lg: 'hold', lItem: 'book'}} e="happy" /><Pp w="aidosH" x={1150} y={1000} s={0.62} pose={{la: 10, le: 95, lg: 'hold', lItem: 'book'}} e="neutral" /></Scene>},
  {s: '062', w: 'Ауладағы', r: () => <Scene day={27}><Hills park /><Pp w="aidosH" x={600} y={1000} s={0.55} e="happy" run walk={14} /><Pp w="timur" x={1300} y={1000} s={0.55} e="happy" run walk={14} flip /><Ball /></Scene>},
  {s: '062', w: 'Қаланың', r: () => <Scene day={27}><Burst c1="#BEE8DA" c2="#D8F3EA" /><Cap t="Қаланың жартысы — {{ТЕГІН}}" y={500} size={100} at={2} /></Scene>},
  {s: '063', r: () => <Scene day={27}><Studio c="#0E5E57" /><Pp w="egerbek" x={420} y={1000} s={0.7} e="suspicious" talk pose={{la: 75, le: 5, lg: 'point'}} />
    <Stamp t="21 КҮН — МИФ" x={1250} y={300} c={K.red} at={W('063', 'миф')} /><Tag kind="fact" t="орта есеппен 66 күн [?]" x={1250} y={520} at={W('063', 'алпыс')} />
    <g transform="translate(850,760)"><rect width={800} height={50} rx={25} fill="#1E3050" stroke="#FFF" strokeWidth={4} /><rect width={800 * 30 / 66} height={50} rx={25} fill={K.or} /><text x={800 * 30 / 66} y={110} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill="#FFF">30</text><text x={800} y={110} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill="#FFF">66</text></g></Scene>},
  {s: '064', r: () => <Scene day={27} z={[1.05, 1.15]} focus={[1200, 600]}><Shop empty={0} /><Pp w="dauren" x={1250} y={1000} s={0.62} e="sad" g={-0.6} /><Sub t="«Айдос, сен де [[жоғалып кеттің]]»" at={W('064', 'Бұрын')} /></Scene>},
  {s: '065', r: () => <Scene day={27} z={[1, 1.08]}><Shop empty={0} /><Pp w="aidosH" x={-100} y={1000} s={0.62} e="worried" to={620} at={0} dur={40} /><Pp w="dauren" x={1250} y={1000} s={0.62} e="sad" e2="happy" e2At={W('065', 'Дәурен')} talk />
    <Sub t="«Отыз бірінші күні [[күтемін]]»" at={W('065', 'Отыз')} /><Cap t="?" x={960} y={300} size={160} at={W('065', 'Бірақ')} /></Scene>},
  // ---------- 30-күн ----------
  {s: '066', r: () => <Scene day={30} z={[1, 1.06]}><Flat /><Pp w="aidosH" x={1350} y={1000} s={0.6} pose={{sit: true, la: 10, le: 95, lg: 'hold', lItem: 'notebook'}} e="neutral" /><Pp w="zhansaya" x={1650} y={1000} s={0.58} pose={{sit: true}} e="happy" /></Scene>},
  {s: '067', r: () => <Scene day={30}><Burst c1="#FFF1C4" c2="#FFE29A" /><Bills at={4} x={640} v="230 000 ₸" c={K.red} h={560} label="бұрынғы ай" /><Bills at={W('067', 'Бұл айда')} x={1280} v="38 000 ₸" c={K.green} h={93} label="осы ай" />
    <Stamp t="барлығы — тіс" x={1300} y={500} c={K.or} at={W('067', 'Оның')} size={48} /></Scene>},
  {s: '068', r: () => <Scene day={30}><Burst c1="#2BB673" c2="#57CF91" /><Cap t="ҮНЕМДЕЛДІ" y={300} size={90} at={2} /><Cap t="[[192 000 ₸]]" y={540} size={190} at={W('068', 'жүз тоқсан')} />
    {[...Array(30)].map((_, i) => <rect key={i} x={(i * 97) % 1920} y={((i * 53) + useCurrentFrame() * 6) % 1080} width={18} height={10} fill={['#FF7A1A', '#14B8A6', '#FFD23F', '#E85D9E'][i % 4]} transform={`rotate(${i * 37})`} />)}</Scene>},
  {s: '069', r: () => <Scene day={30}><Burst c1="#7CCBFF" c2="#A9DDFF" /><Jar x={620} y={820} s={1.4} label="ТӨТЕНШЕ ҚОР" k={0.6} c={K.teal} /><Jar x={1300} y={820} s={1.4} label="ТЕҢІЗ" k={0.6} c={K.or} />
    <Cap t="½ + ½" y={180} size={110} at={4} /></Scene>},
  {s: '070', r: () => <Scene day={30}><Burst c1="#E6F7F4" c2="#F3FCFA" /><List x={520} title="Не жоғалтты" items={['кофе', 'такси', 'кафе', 'түнгі себет']} at={W('070', 'не жоғалтқанын')} c={K.red} />
    <List x={1400} title="Не тапты" items={['плов', 'велосипед', 'достар', 'тау', 'кітап', 'төтенше қор']} at={W('070', 'не тапқанын')} c={K.green} step={8} /></Scene>},
  {s: '071', r: () => <Scene day={30} z={[1.1, 1.2]} focus={[960, 520]}><Flat /><Cl w="zhansaya" x={1250} s={1.4} e="happy" talk /><Cl w="aidosH" x={600} s={1.35} e="happy" />
    <Cap t="«Үш күн дегенмін»" y={170} size={70} at={W('071', 'Үш')} /></Scene>},
  // ---------- Егер бәрі жұмсамаса? ----------
  {s: '072', r: () => <Scene day={-1}><Burst c1="#FFD23F" /><Pp w="egerbek" x={480} y={1000} s={0.7} e="suspicious" talk pose={{la: 150, le: 20, lg: 'open'}} /><Cap t="ЕГЕР [[БҮКІЛ ЕЛ]]" x={1250} y={330} size={90} at={W('072', 'бүкіл')} /><Cap t="30 күн [[0 ₸]] жұмсаса?" x={1250} y={500} size={70} at={W('072', 'отыз')} /></Scene>},
  {s: '073', r: () => <Scene day={-1}><Studio /><Domino items={['мен', 'дүкен', 'Дәурен', 'сатушы', 'тағы дүкен']} at={6} step={Math.max(10, Math.floor(W('073', 'Тізбек') / 5))} /><Cap t="тізбек [[айнала береді]]" y={200} size={70} at={W('073', 'Тізбек')} /></Scene>},
  {s: '074', r: () => <Scene day={-1}><Studio c="#3B2A5A" /><Tag kind="fact" t="үнемдеу парадоксы · Кейнс" x={960} y={170} at={4} /><Pp w="aidosH" x={500} y={900} s={0.55} e="happy" /><Cap t="1 адам — {{ақылды}}" x={500} y={980} size={50} at={W('074', 'Бір адам')} />
    {[0, 1, 2, 3, 4].map((i) => <Pp key={i} w={(['aidosH', 'zhansaya', 'timur', 'colleague', 'dauren'] as const)[i]} x={1100 + i * 150} y={900} s={0.4} e="worried" />)}<Cap t="бәрі бірден — ((табыс азаяды))" x={1400} y={980} size={50} at={W('074', 'бәрі бірден')} /></Scene>},
  {s: '075', r: () => <Scene day={-1}><Studio c="#3A3A44" /><Tag kind="fact" t="дағдарыс тарихы [?]" x={960} y={170} at={4} />
    <path d={`M200,400 L600,450 L900,${lerp(useCurrentFrame(), W('075', 'құлдырау'), W('075', 'құлдырау') + 30, 450, 750)} L1300,${lerp(useCurrentFrame(), W('075', 'құлдырау'), W('075', 'құлдырау') + 40, 450, 880)} L1700,${lerp(useCurrentFrame(), W('075', 'құлдырау'), W('075', 'құлдырау') + 40, 450, 900)}`} stroke={K.red} strokeWidth={14} fill="none" strokeLinejoin="round" />
    <Cap t="қорқыныш → [[бәрі қысқартады]] → ((тереңірек))" y={1000} size={50} at={W('075', 'адамдар')} /></Scene>},
  {s: '076', r: () => <Scene day={-1}><Burst c1="#BEE8DA" c2="#D8F3EA" /><ScalesAnim a="жұмсау" b="жинау" tilt={[0, 0]} at={4} /><Cap t="сабақ — [[саналы жұмса]]" y={180} size={80} at={W('076', 'Сабақ')} /><Sub t="сенің 1 теңгең — [[біреудің жалақысы]]" at={W('076', 'Сенің')} /></Scene>},
  // ---------- Шын өмірде ----------
  {s: '077', r: () => <Scene day={0}><Burst /><Pp w="egerbek" x={480} y={1000} s={0.7} e="happy" talk pose={{la: 75, le: 5, lg: 'point'}} /><Cap t="ШЫН ӨМІРДЕ" x={1250} y={300} size={110} at={4} /><Cap t="[[4]] пайдалы әдет" x={1250} y={500} size={80} at={W('077', 'төрт')} /></Scene>},
  {s: '078', r: () => <Scene day={0}><Burst c1="#E6F7F4" c2="#F3FCFA" />
    <g transform="translate(700,560)"><circle r={300} fill="#E5484D" stroke={K.ink} strokeWidth={6} /><path d="M0,0 L0,-300 A300,300 0 0 1 285,-93Z" fill="#7BC043" stroke={K.ink} strokeWidth={6} /><circle r={130} fill="#FFFDF4" stroke={K.ink} strokeWidth={6} /></g>
    <Cap t="ұсақ шығындар — [[ең көбі]]" x={1400} y={420} size={60} at={W('078', 'күнделікті')} /><Cap t="ірі сатып алу" x={1400} y={600} size={46} at={W('078', 'ірі')} /></Scene>},
  {s: '079', r: () => <Scene day={0}><Burst c1="#BEE8DA" c2="#D8F3EA" /><CardsRow items={['Әр шығынды жаз', 'Жазылымды тексер', '24 сағат ережесі', 'Алдымен — 10% өзіңе']} at={4} step={8} y={560} /></Scene>},
  {s: '080', r: () => <Scene day={0}><Burst c1="#E6F7F4" c2="#F3FCFA" />{[['Стриминг', '2 990'], ['Музыка', '1 490'], ['Ойын', '2 500']].map(([n, p], i) => <SubRow key={n} name={n} p={p + ' ₸'} y={300 + i * 160} at={4 + i * 6} off={W('080', 'өшір') + i * 8} keep={i === 1} />)}
    <Cap t="1 айда қолданбадың — [[өшір]]" y={880} size={70} at={W('080', 'Бір айда')} /></Scene>},
  {s: '081', r: () => <Scene day={0}><Burst c1="#FFD9D9" c2="#FFE9E9" /><g transform="translate(960,420) scale(1.6)"><rect x={-220} y={-60} width={440} height={110} rx={20} fill={K.red} stroke={K.ink} strokeWidth={4} /><text y={22} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={66} fill="#FFF">24:00:00</text></g><Cap t="[[24 САҒАТ]] күт" y={700} size={100} at={4} /><Cap t="таймер болса — ((одан да ұзақ))" y={860} size={60} at={W('081', 'Жеңілдік')} /></Scene>},
  {s: '082', r: () => <Scene day={0}><Burst c1="#7CCBFF" c2="#A9DDFF" /><Phone x={560} y={560} s={0.8} time="09:00" notes={[{t: 'БАНК', b: 'Жалақы: {{+420 000}}', at: 4}, {t: 'АВТО', b: 'Төтенше қор: [[−42 000]]', at: W('082', 'он пайызын')}]} />
    <Jar x={1350} y={820} s={1.4} label="3 АЙЛЫҚ ШЫҒЫН" k={0.25} c={K.teal} /><Cap t="кемінде [[3 ай]]" x={1350} y={260} size={70} at={W('082', 'Кемінде')} /></Scene>},
  {s: '083', r: () => <Scene day={0}><Burst /><Pp w="egerbek" x={480} y={1000} s={0.7} e="happy" talk pose={{la: 150, le: 20, lg: 'open'}} /><Cap t="мақсат — [[ТАҢДАУ]]" x={1250} y={460} size={100} at={W('083', 'ақшаның қайда')} /></Scene>},
  // ---------- Финал ----------
  {s: '084', r: () => <Scene day={-1} z={[1, 1.04]}><Walk v={13}><Pp w="aidos" x={760} y={960} s={0.6} walk={22} e="happy" /></Walk><Sub t="31-күн · таң" at={4} /></Scene>},
  {s: '084', w: 'Бір латте', r: () => <Scene day={-1} z={[1.05, 1.15]} focus={[960, 560]}><Cafe /><Pp w="madina" x={1300} y={940} s={0.62} e="shock" e2="happy" e2At={20} /><Pp w="aidos" x={650} y={1000} s={0.64} e="happy" pose={{la: 40, le: 90, lg: 'hold', lItem: 'cup'}} />
    <Stamp t="САНАЛЫ" x={960} y={220} c={K.green} at={W('084', 'ойланып') - W('084', 'Бір латте')} /></Scene>},
  {s: '085', r: () => <Scene day={-1}><Burst c1="#14B8A6" c2="#3FD1BF" /><Cap t="30 күн [[0 ₸]] — шыдайсың ба?" y={380} size={84} at={W('085', 'Сен')} /><Cap t="сенің «латте факторың» — [[?]]" y={600} size={70} at={W('085', 'Және')} /></Scene>},
  {s: '086', r: () => <Scene day={-1}><Studio c="#13324A" /><Comments at={6} /></Scene>},
  {s: '087', r: () => <Scene day={-1} hud={false}><Burst /><Pp w="egerbek" x={600} y={1000} s={0.72} e="happy" talk pose={{la: 150, le: 20, lg: 'wave'}} />
    <g transform={`translate(1300,480) scale(${pop(useCurrentFrame(), 8, 12)})`}><rect x={-260} y={-110} width={520} height={220} rx={40} fill={K.ink} stroke="#FFF" strokeWidth={8} /><text y={40} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={130} fill="#FFF">ЕГЕР<tspan fill={K.or}>?</tspan></text></g>
    <g transform={`translate(1300,700) scale(${pop(useCurrentFrame(), 20, 12)})`}><rect x={-200} y={-50} width={400} height={100} rx={50} fill={K.red} /><text y={18} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={48} fill="#FFF">ЖАЗЫЛУ</text></g></Scene>},
];
