import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ShotDef} from '../lib/Episode';
import {Scene, P, Close, Think, Paper} from './common';
import {W} from './h';
import {Kitchen, Courtyard, Shop, BankHall, BankFront, ApaRoom, Studio, Store, Site, Garage, Rental, History} from '../kz/sets';
import {Cap, Sub, Tag, Stamp, Debt, Phone, ScalesAnim, Domino, CardsRow, PriceTicker, Comments, K, F} from '../kz/ui';
import {Notebook, Taxi, BankBook} from '../kz/props';
import {lerp, pop} from '../lib/util';

const TvBox: React.FC<{x: number; y: number}> = ({x, y}) => <g transform={`translate(${x},${y})`}><rect x={-190} y={-130} width={380} height={260} rx={10} fill="#D9B98A" stroke={K.ink} strokeWidth={6} />
  <rect x={-150} y={-90} width={300} height={170} rx={6} fill="#2A2D38" /><text y={10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#FFF">TV 65"</text>
  <rect x={-90} y={96} width={180} height={28} rx={4} fill="#FFE27A" stroke={K.ink} strokeWidth={3} /><text y={118} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={22} fill={K.ink}>289 000 ₸</text></g>;
const Smoke: React.FC<{x: number; y: number}> = ({x, y}) => { const f = useCurrentFrame();
  return <g>{[0, 1, 2, 3, 4].map((i) => { const k = ((f + i * 14) % 70) / 70; return <circle key={i} cx={x + Math.sin(k * 6 + i) * 30} cy={y - k * 260} r={30 + k * 50} fill="#8A8F9A" opacity={0.55 * (1 - k)} />; })}</g>; };
const Alarm: React.FC = () => { const f = useCurrentFrame(); const on = Math.floor(f / 10) % 2 === 0;
  return <g transform="translate(1500,520)"><circle r={140} fill={on ? K.red : '#5A1A20'} stroke={K.ink} strokeWidth={10} /><circle r={240} fill={K.red} opacity={on ? 0.15 : 0} /><text y={30} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={80} fill="#FFF">!</text></g>; };

export const shotsB: ShotDef[] = [
  // ---------- 4-күн ----------
  {s: '036', r: () => <Scene day={4}><BankHall /><Stamp t="ШЕКТЕУМЕН АШЫҚ" x={1100} y={240} c={K.or} at={4} size={60} /><Phone x={1450} y={620} s={0.7} time="10:00" notes={[{t: 'ЖАЛАҚЫ', b: '{{+350 000 ₸}}', at: W('036', 'Жалақы')}, {t: 'НЕСИЕ ТӨЛЕМІ', b: '((жоқ))', c: K.red, at: W('036', 'Ал несие')}]} />
    <P w="erlan" x={600} y={1040} s={0.82} pose="phoneUp" e="happy" g={0.5} /></Scene>},
  {s: '037', r: () => <Scene day={4} z={[1, 1.08]}><Store /><P w="nurlan" x={420} y={1040} s={0.78} pose="open" e="happy" /><P w="aigerim" x={760} y={1040} s={0.74} pose="phoneUp" e="happy" /><P w="friend" x={1460} y={1040} s={0.8} pose="open" e="happy" />
    <Cap t="[[ЖҰМСАЙДЫ]]" y={190} size={120} at={W('037', 'Жұмсайды')} /></Scene>},
  {s: '038', r: () => <Scene day={4}><Studio /><PriceTicker x={560} y={560} name="Ұн, 1 қап" vals={[4500, 5200, 6000]} at={W('038', 'он адам')} step={22} s={1.5} />
    <Cap t="Тауар — сол" x={1380} y={420} size={70} at={4} /><Cap t="Ақша — [[көп]]" x={1380} y={560} size={70} at={W('038', 'Ақшасы')} /><Cap t="→ баға ((өседі))" x={1380} y={700} size={70} at={W('038', 'баға')} /></Scene>},
  {s: '039', r: () => <Scene day={4}><Store /><P w="erlan" x={640} y={1040} s={0.82} pose={{la: 30, le: 110, lg: 'hold', ra: 30, re: 110, rg: 'hold'}} e="happy" e2="worried" e2At={W('039', 'Бірақ')} />
    <TvBox x={640} y={640} /><P w="dina" x={1320} y={1040} s={0.8} pose="stop" e="angry" g={-0.6} inAt={W('039', 'Бірақ') - 10} talk />
    <Sub t="«Апаңның ақшасы банкте қатып тұр. [[Қазір ақша шашатын уақыт емес]].»" at={W('039', 'Апаңның')} /></Scene>},
  {s: '040', r: () => <Scene day={4}><Store /><P w="erlan" x={880} y={1040} s={0.82} pose="cross" e="sad" /><Cap t="Ең [[дұрыс]] шешім?" y={1000} size={86} at={W('040', 'Бұл')} /></Scene>},
  {s: '041', r: () => <Scene day={4}><Studio /><Tag kind="fact" t="ИНФЛЯЦИЯ" x={960} y={260} at={4} /><Cap t="Ақша [[көп]]" y={520} size={110} at={W('041', 'Қарапайым')} /><Cap t="тауар — ((сол баяғы))" y={700} size={96} at={W('041', 'тауар')} /></Scene>},
  {s: '042', r: () => <Scene day={4}><Courtyard /><g transform="translate(560,860) scale(1.6)"><Taxi /></g><P w="erlan" x={1000} y={1000} s={0.7} e="worried" />
    <PriceTicker x={1420} y={260} name="Бензин" vals={[255, 330]} at={W('042', 'бензин')} s={0.85} /><PriceTicker x={1420} y={520} name="Ет, 1 кг" vals={[3800, 4900]} at={W('042', 'ет те')} s={0.85} /><PriceTicker x={1420} y={780} name="Аяқ киім" vals={[15000, 21000]} at={W('042', 'аяқ')} s={0.85} /></Scene>},
  {s: '043', r: () => <Scene day={4}><Studio /><Debt label="ЕРЛАН ҮНЕМДЕДІ" from={160000} to={70000} at={8} red /><Cap t="Үнемнің бір бөлігін — ((дүкен алды))" y={560} size={70} at={W('043', 'дүкен')} /></Scene>},
  {s: '044', r: () => { const R: React.FC = () => { const f = useCurrentFrame(); return <Shop empty={lerp(f, 20, 220, 0, 0.7)} />; };
    return <Scene day={4}><R /><P w="bauyrzhan" x={1300} y={1000} s={0.72} pose="fists" e="sad" /><Tag kind="guess" x={480} y={900} at={W('044', 'Банктер')} /><Cap t="Сөре [[босайды]]" y={1010} size={56} at={W('044', 'Сөре')} /></Scene>; }},
  {s: '045', r: () => <Scene day={4}><Studio /><Phone x={1340} s={0.9} time="16:20" notes={[{t: 'ЖЕТКІЗУШІ', b: 'Тек алдын ала төлем', c: K.or, at: 6}, {t: 'ЖЕТКІЗУШІ', b: '((Кейін беру жоқ))', c: K.red, at: 30}]} />
    <Close w="bauyrzhan" x={560} s={1.35} e="worried" /></Scene>},
  {s: '045', w: 'Бұрын', r: () => <Scene day={4}><Studio /><Cap t="«2 аптадан кейін төлеймін»" y={380} size={76} at={4} /><Cap t="бұл да — {{несие}}" y={540} size={90} at={30} /><Stamp t="ЕНДІ ЖОҚ" x={960} y={780} at={W('045', 'Енді') - W('045', 'Бұрын')} size={80} /></Scene>},
  // ---------- 5-күн ----------
  {s: '046', r: () => <Scene day={5}><Rental /><P w="nurlan" x={1100} y={1040} s={0.8} e="happy" g={-0.4} /><P w="aigerim" x={1500} y={1040} s={0.76} e="happy" g={-0.6} /><Cap t="Бастапқы жарна: [[3 жыл]] жинақ" y={170} size={60} at={4} /></Scene>},
  {s: '047', r: () => <Scene day={5}><Studio /><Phone x={1360} notes={[{t: 'БАНК', b: '((Жаңа несие берілмейді))', c: K.red, at: 6}, {t: 'БАНК 2', b: '((Жаңа несие берілмейді))', c: K.red, at: 20}, {t: 'БАНК 3', b: '((Жаңа несие берілмейді))', c: K.red, at: 34}]} />
    <Close w="aigerim" x={560} s={1.35} e="sad" /></Scene>},
  {s: '048', r: () => <Scene day={5}><Studio /><Tag kind="fact" t="пәтерлердің едәуір бөлігі — ипотекамен [?]" x={960} y={260} at={4} /><Cap t="Ипотека жоқ → ((сатып алушы жоқ))" y={560} size={76} at={W('048', 'Ипотека тоқтаса')} /></Scene>},
  {s: '049', r: () => <Scene day={5} z={[1, 1.06]}><Site stopped /><P w="worker" x={1180} y={1040} s={0.7} e="sad" /><P w="friend" x={1460} y={1040} s={0.68} e="worried" /><Cap t="Жүздеген адам — ((үйде))" y={170} size={70} at={W('049', 'Ал онда')} /></Scene>},
  {s: '050', r: () => <Scene day={5}><Studio /><Domino items={['несие', 'пәтер', 'құрылыс', 'жалақы', 'дүкен', 'Бауыржан']} at={8} step={Math.max(10, Math.floor(W('050', 'бүкіл') / 6))} /><Cap t="Несие — экономиканың [[қан айналымы]]" y={170} size={62} at={W('050', 'Несие')} /></Scene>},
  {s: '051', r: () => <Scene day={5}><Garage /><g transform="translate(700,800) scale(1.8)"><Taxi /></g><Smoke x={480} y={720} /><P w="erlan" x={1420} y={1040} s={0.8} pose="cross" e="worried" g={-0.6} e2="shock" e2At={W('051', 'Жөндеу')} />
    <Stamp t="380 000 ₸" x={1400} y={260} at={W('051', 'Жөндеу')} size={70} /><Cap t="Бөліп төлеу: ((ЖОҚ))" y={1010} size={60} at={W('051', 'Енді')} /></Scene>},
  {s: '052', r: () => <Scene day={5} z={[1, 1.1]}><Garage /><rect width={1920} height={1080} fill="#000" opacity={0.3} /><Close w="erlan" x={1100} s={1.45} e="sad" /><Debt at={0} from={0} to={0} /><Cap t="бай емес — [[қамалып қалған]]" x={1100} y={1000} size={60} at={W('052', 'Бірақ')} /></Scene>},
  // ---------- 6-күн ----------
  {s: '053', r: () => <Scene day={6}><BankHall /><P w="asel" x={1400} y={1000} s={0.78} pose="point" e="neutral" flip /><g transform="translate(640,500) rotate(-2)"><rect x={-320} y={-200} width={640} height={400} rx={16} fill="#FFF" stroke={K.ink} strokeWidth={6} />
    <text y={-110} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={46} fill={K.ink}>ЖАҢА НЕСИЕ</text><text y={0} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill={K.red}>кепіл: 100%</text>
    <text y={90} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill={K.red}>мөлшерлеме: 45%</text></g><Tag kind="guess" x={640} y={800} at={W('053', 'Бірақ')} /></Scene>},
  {s: '054', r: () => <Scene day={6}><BankHall dim /><Close w="asel" x={700} s={1.4} e="suspicious" g={0.5} /><Think t="Тағы кешіп жіберсе ше?" x={1380} y={300} at={W('054', 'егер')} /></Scene>},
  {s: '055', r: () => <Scene day={6}><Studio /><Tag kind="fact" t="МОРАЛЬДЫҚ ТӘУЕКЕЛ" x={960} y={240} at={4} /><Cap t="«Төлемесең де болады»" y={500} size={80} at={W('055', 'Төлемесең')} /><Cap t="→ көбірек ал, ((аз төле))" y={660} size={80} at={W('055', 'адамдар')} /></Scene>},
  {s: '056', r: () => <Scene day={6}><Courtyard mood="grey" /><P w="friend" x={600} y={1040} s={0.82} pose="open" e="happy" talk /><P w="erlan" x={1300} y={1040} s={0.82} pose="cross" e="suspicious" g={-0.6} />
    <Sub t="«Қазір ал, [[бәрібір тағы кешіреді]]!»" at={4} /></Scene>},
  {s: '057', r: () => <Scene day={6} z={[1, 1.08]}><ApaRoom /><P w="kulan" x={1350} y={1000} s={0.76} e="sad" /><P w="erlan" x={640} y={1000} s={0.8} e="sad" g={0.7} /><Stamp t="КЕЛІСПЕЙДІ" x={640} y={200} c={K.teal} at={W('057', 'келіспейді')} />
    <Sub t="«Менің жинағымды [[кім береді]]?»" at={W('057', 'Ол анасының')} /></Scene>},
  {s: '058', r: () => <Scene day={6}><History kind="babylon" /><Tag kind="fact" t="Месопотамия · патша жарлықтары" x={960} y={200} at={W('058', 'Ертедегі')} /><Cap t="Тарихта [[болған]]" y={1000} size={60} at={W('058', 'Болған')} /></Scene>},
  {s: '059', r: () => <Scene day={6}><History kind="athens" /><Tag kind="fact" t="б.з.д. 594 · Солон" x={960} y={200} at={4} /><Cap t="қарыз құлдарын [[босатты]]" y={1000} size={60} at={W('059', 'босатып')} /></Scene>},
  {s: '060', r: () => <Scene day={6}><History kind="kz2019" /><Tag kind="fact" t="2019 · Қазақстан [?]" x={960} y={140} at={4} /><Cap t="осал отбасылардың [[шағын]] несиелері" y={1000} size={56} at={W('060', 'шағын')} /></Scene>},
  {s: '061', r: () => <Scene day={6}><Studio /><Cap t="Бір айырмашылық" y={160} size={70} at={4} /><CardsRow items={['біреулерге ғана', 'белгілі сомаға', 'құнын біреу төледі']} at={W('061', 'Біреулерге')} step={Math.max(12, Math.floor((W('061', 'оның құнын') - W('061', 'Біреулерге')) / 2))} y={600} c={K.or} /></Scene>},
  {s: '062', r: () => <Scene day={6}><Studio /><ScalesAnim at={4} tilt={[0, -18]} a="бір жақ" b="екінші жақ" /><P w="egerbek" x={260} y={1060} s={0.72} pose="point" e="angry" talk /><Cap t="Кешірім емес — ((қайта бөлу))" y={170} size={70} at={W('062', 'Бұл барлық')} /></Scene>},
  // ---------- 7-күн ----------
  {s: '063', r: () => <Scene day={7}><ApaRoom /><P w="kulan" x={1240} y={1000} s={0.76} e="neutral" /><P w="erlan" x={560} y={1000} s={0.8} e="neutral" g={0.6} inAt={0} /><P w="dina" x={820} y={1000} s={0.76} e="neutral" g={0.6} inAt={6} /></Scene>},
  {s: '064', r: () => <Scene day={7} z={[1, 1.08]}><Studio c="#2A1C14" /><g transform="translate(960,560) scale(3)"><Notebook /></g><Cap t="[[1996]]" x={960} y={140} size={100} at={4} /></Scene>},
  {s: '065', r: () => <Scene day={7} z={[1.6, 1.6]} focus={[700, 410]} focus2={[700, 650]}><Studio c="#2A1C14" /><g transform="translate(960,560) scale(3)"><Notebook /></g></Scene>},
  {s: '065', w: 'Әр жолдың', r: () => <Scene day={7} z={[1.8, 2.1]} focus={[1330, 520]}><Studio c="#2A1C14" /><g transform="translate(960,560) scale(3)"><Notebook /></g></Scene>},
  {s: '066', r: () => <Scene day={7} z={[1, 1.06]}><ApaRoom /><Close w="kulan" x={960} s={1.6} e="neutral" g={0.3} talk /><Sub t="«Бізде тек [[сөз]] болған. [[Сөзге сенгенбіз]].»" at={W('066', 'Бізде')} /></Scene>},
  {s: '067', r: () => <Scene day={7}><Studio /><P w="egerbek" x={420} y={1040} s={0.9} pose="point" e="happy" talk /><Cap t="credere = [[сену]]" x={1250} y={360} size={110} at={W('067', 'латынның')} /><Cap t="НЕСИЕ = {{СЕНІМ}}" x={1250} y={620} size={110} at={W('067', 'Бұл ертең')} /></Scene>},
  {s: '068', r: () => <Scene day={7}><ApaRoom /><Close w="erlan" x={760} s={1.45} e="worried" g={0.4} /><Debt label="ЕЛДІҢ СЕНІМІ" from={100} to={0} at={W('068', 'сенімін')} red /><Cap t="жарлықпен [[қайтмайды]]" x={1300} y={900} size={64} at={W('068', 'Ал оны')} /></Scene>},
  {s: '069', r: () => <Scene day={7} z={[1, 1.1]} focus={[960, 640]}><BankFront /><P w="granny" x={960} y={1000} s={0.8} pose="book" e="cry" /><Cap t="Шығынды — ((жинағандар)) көтерді" y={1010} size={66} at={W('069', 'Бірақ')} /></Scene>},
  // ---------- Шын өмірде ----------
  {s: '070', r: () => { const R: React.FC = () => { const f = useCurrentFrame(); return <rect width={1920} height={1080} fill="#FFFFFF" opacity={lerp(f, 0, 14, 1, 0)} />; };
    return <Scene day={0}><Courtyard /><R /><Cap t="ШЫН [[ӨМІРДЕ]]" y={540} size={140} at={6} /></Scene>; }},
  {s: '071', r: () => <Scene day={0}><Studio /><P w="egerbek" x={420} y={1040} s={0.9} pose="count" e="neutral" talk /><Cap t="Бір түнде ешкім ((кешпейді))" x={1220} y={330} size={64} at={4} />
    <Tag kind="fact" t="2023 · банкроттық туралы заң" x={1220} y={560} at={W('071', 'Қазақстанда')} /><Cap t="Заңды {{жол}} бар" x={1220} y={760} size={80} at={W('071', 'заңды жол')} /></Scene>},
  {s: '072', r: () => <Scene day={0}><Studio /><CardsRow items={['Төлем қабілетін қалпына келтіру', 'Соттан тыс банкроттық', 'Сот арқылы банкроттық']} at={W('072', 'төлем')} step={Math.max(14, Math.floor((W('072', 'сот арқылы') - W('072', 'төлем')) / 2))} y={540} />
    <Cap t="шарттары — [[сипаттамада]]" y={960} size={52} at={W('072', 'Толығын')} /></Scene>},
  {s: '073', r: () => <Scene day={0}><Studio /><P w="egerbek" x={460} y={1040} s={0.9} pose="book" e="neutral" talk /><Paper title="МЕНІҢ ҚАРЫЗДАРЫМ" rows={['Кімге: ________', 'Қанша: ________', 'Айына: ________', 'ЖИЫНЫ: ?']} at={W('073', 'кімге')} step={18} x={1300} rot={-2} /></Scene>},
  {s: '074', r: () => <Scene day={0}><Studio /><Alarm /><Cap t="Төлем > жалақының [[50%]]" x={720} y={420} size={70} at={4} /><Cap t="= ((ДАБЫЛ))" x={720} y={580} size={110} at={W('074', 'дабыл')} />
    <Cap t="Жаңа несиемен ескісін ((жаппа))" x={720} y={800} size={50} at={W('074', 'Жаңа')} /></Scene>},
  {s: '075', r: () => <Scene day={0}><Studio /><Cap t="Несие алмас бұрын — [[3 сұрақ]]" y={160} size={66} at={4} /><CardsRow items={['Керек пе, әлде қалау ма?', 'Төлем — жалақының қанша %?', 'Жұмыссыз қалсам, 3 ай төлей аламын ба?']} at={W('075', 'Бірінші')} step={Math.max(20, Math.floor((W('075', 'Үшінші') - W('075', 'Бірінші')) / 2))} y={580} /></Scene>},
  {s: '075', w: 'Үшеуіне', r: () => <Scene day={0}><Studio /><P w="egerbek" x={960} y={1060} s={0.9} pose="stop" e="neutral" talk /><Cap t="Сенімің жоқ па? → [[КҮТЕ ТҰР]]" y={200} size={80} at={4} /></Scene>},
  {s: '076', r: () => <Scene day={0}><Kitchen /><P w="erlan" x={640} y={1040} s={0.82} e="happy" g={0.5} /><P w="kulan" x={1300} y={1040} s={0.78} pose="book" e="happy" g={-0.5} /><Debt at={0} from={4230000} to={4230000} red />
    <Cap t="Өлімдік — {{орнында}}" x={1300} y={300} size={60} at={W('076', 'Анасының')} /></Scene>},
  // ---------- Финал ----------
  {s: '077', r: () => <Scene day={-1}><Studio /><Close w="egerbek" x={960} s={1.5} e="suspicious" talk /><Cap t="Келісер ме едің?" y={170} size={86} at={W('077', 'келісер')} /></Scene>},
  {s: '078', r: () => <Scene day={-1}><Studio /><Comments at={W('078', 'Және')} /><Cap t="Келесі «ЕГЕР…» — [[сен таңда]]" y={130} size={60} at={4} /></Scene>},
  {s: '079', r: () => <Scene day={-1} hud={false}><Studio /><P w="egerbek" x={560} y={1060} s={0.95} pose="wave" e="happy" talk />
    <g transform="translate(1300,400)"><rect x={-260} y={-90} width={520} height={180} rx={36} fill={K.ink} stroke="#FFF" strokeWidth={6} /><text y={40} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={120} fill="#FFF">ЕГЕР<tspan fill={K.or}>?</tspan></text></g>
    <g transform="translate(1300,680)"><rect x={-210} y={-60} width={420} height={120} rx={60} fill={K.red} /><text y={20} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={52} fill="#FFF">ЖАЗЫЛУ</text></g></Scene>},
];
export {Kitchen, Shop, BankFront, Think, BankBook, pop, Paper};
