import React from 'react';
import {Sequence, AbsoluteFill, useCurrentFrame} from 'remotion';
import {Episode, ShotDef} from '../lib/Episode';
import {Soundtrack, Seg, Fx} from '../lib/soundtrack';
import {sentences, FPS, TOTAL_FRAMES} from './sentences';
import env from './env.json';
import {shotsA} from './shotsA';
import {shotsB} from './shotsB';
import {G} from './h3';
import {NaiveHUD, Title, Vig} from '../fin/info';
import {Studio} from '../fin/sets';
import {P, FONT} from '../fin/pal';
import {lerp} from '../lib/util';

export const shots: ShotDef[] = [...shotsA, ...shotsB];
export const END_SEC = 20;
export const EP03_FRAMES = TOTAL_FRAMES + END_SEC * FPS;
const CHAPTERS: Record<string, string> = Object.fromEntries(sentences.filter((x) => x.chapter && x.id !== '001').map((x) => [x.id, x.chapter!]));

const M = (track: string, a: string, b: string | null, start = 0, vol = 1): Seg => ({track, from: G(a), to: b ? G(b) : EP03_FRAMES, start, vol});
const MUSIC: Seg[] = [
  M('anticipation_brotheration_164204', '001', '010'),
  M('documentary_verclub_577328', '010', '031'),
  M('corporate_tension_mfc_293059', '031', '045'),
  M('documentary_verclub_577328', '045', '058'),
  M('anticipation_brotheration_164204', '058', '066'),
  M('anticipation_brotheration_164204', '066', '078', 60),
  M('corporate_tension_mfc_293059', '078', '091', 60),
  M('documentary_verclub_577328', '091', '113'),
  M('anticipation_brotheration_164204', '113', null, 40),
];
const SFXN: Record<string, [number, number]> = {
  boom_universfield_294435: [80, 0.7], whoosh_dragon_382724: [16, 0.5], cash_register_open_universfield_567194: [60, 0.45], coins_dihumichi_410677: [120, 0.45],
  money_counter_fsc_95830: [140, 0.4], notification_universfield_494255: [50, 0.4], keyboard_dragon_356116: [150, 0.3], stamp_hit1: [24, 0.6], stamp_hit2: [24, 0.6],
  atm_cash_alexjauk_481755: [200, 0.45], door_knock_tanweraman_505136: [30, 0.7], police_siren_dragon_397963: [150, 0.25], message_sent_chisper_638351: [25, 0.5], city_ambience_km007_9272: [300, 0.15], phone_vibration_fsc_77849: [90, 0.4],
};
const X = (src: string, f: number, vol?: number, dur?: number): Fx => ({src, from: Math.max(0, f), dur: dur ?? SFXN[src][0], vol: vol ?? SFXN[src][1]});
const B = 'boom_universfield_294435', WH = 'whoosh_dragon_382724', N = 'notification_universfield_494255', ST = 'stamp_hit1', ST2 = 'stamp_hit2', ATM = 'atm_cash_alexjauk_481755', KNOCK = 'door_knock_tanweraman_505136', SIREN = 'police_siren_dragon_397963', MSG = 'message_sent_chisper_638351', DING = 'cash_register_open_universfield_567194', VIB = 'phone_vibration_fsc_77849';
const BUMPS = [G('024'), G('037', 'рычаг'), G('051', 'миллион'), G('071', 'Найти'), G('077', 'Остальные'), G('084', 'живой')];
const SFX: Fx[] = [
  X(MSG, G('002', 'Нужна')), X(ATM, G('003', 'Сорок'), 0.4, 150), X(N, G('004') + 4), X(N, G('005') + 4), X(KNOCK, G('005', 'стучат')), X(KNOCK, G('005', 'стучат') + 22), X(ST, G('007', 'единственный')),
  X(WH, G('008', 'И увидим')), X(WH, G('009')), X(B, G('009') + 18, 0.6), X(B, G('012', 'Банк видит'), 0.4), X('coins_dihumichi_410677', G('014')), X(WH, G('018')),
  X(MSG, G('022', 'Он вежлив') + 8), X(ST2, G('023', 'печатью')), X(ST, G('024') + 6), X(MSG, G('028', 'У нас')), X(MSG, G('028', 'Мы знаем')), X(B, G('028', 'Хочешь'), 0.5),
  X(ATM, G('032'), 0.4, 150), X(B, G('033', 'А камера'), 0.4), X(N, G('035')), X(MSG, G('036', 'Артём отправляет')), X(N, G('040', 'Сто')), X(N, G('040', 'потом')), X(MSG, G('041')), X(MSG, G('041') + 20), X(MSG, G('041') + 50),
  X(B, G('042', 'В приложении'), 0.5), X(N, G('042', 'В приложении')), X(ST, G('050', 'И суды')), X(B, G('051', 'миллион')), X(SIREN, G('052'), 0.2), X(ST2, G('053'), 0.5),
  X(VIB, G('059', 'плюс'), 0.4, 60), X(N, G('059', 'плюс')), X(ST, G('062', 'нашли')), X(WH, G('066')), X('city_ambience_km007_9272', G('066'), 0.12, 400), X('money_counter_fsc_95830', G('068')), X('keyboard_dragon_356116', G('069'), 0.25),
  X(WH, G('070', 'улетают')), X(MSG, G('075') + 4), X(MSG, G('075') + 24), X(MSG, G('075') + 44), X(B, G('078'), 0.4), X('coins_dihumichi_410677', G('079', 'Большая')),
  X(WH, G('085')), X(MSG, G('087')), X(ST, G('089', 'это не подработка') + 4), X(WH, G('091')), X(N, G('092')), X(ST, G('099', 'И с каждым') + 10),
  ...['101', '102', '103', '104'].map((id) => X(ST, G(id, 'Неправда'))), X(MSG, G('106', 'даже если')), X(MSG, G('114') + 4), X(MSG, G('114', 'Норм')), X(MSG, G('116') + 6), X(B, G('121', 'тридцать'), 0.5), X(B, G('122'), 0.4),
  ...BUMPS.map((f) => X(DING, f, 0.3)),
];

const EndScreen: React.FC = () => {
  const f = useCurrentFrame(); const o = lerp(f, 0, 20, 0, 1);
  return <AbsoluteFill style={{opacity: o}}><svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <Studio mood="studio" />
    <Title text="СХЕМА" x={960} y={120} size={110} c={P.cream} />
    <rect x={160} y={300} width={800} height={450} rx={20} fill="none" stroke={P.amber} strokeWidth={6} strokeDasharray="20 14" />
    <text x={560} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={P.amber}>СМОТРИТЕ ДАЛЬШЕ</text>
    <circle cx={1440} cy={525} r={200} fill="none" stroke={P.amber} strokeWidth={6} strokeDasharray="20 14" />
    <text x={1440} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={P.amber}>ПОДПИСАТЬСЯ</text>
    <text x={960} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Артём, Кирилл, Макс, Лёша — собирательные образы. Законы — по открытым источникам на дату выпуска.</text>
    <text x={960} y={945} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Видео носит образовательный характер и не является юридической консультацией.</text>
    <Vig k={0.5} />
  </svg></AbsoluteFill>;
};

export const Ep03: React.FC<{lang: string}> = ({lang}) => (
  <>
    <Episode shots={shots} sentences={sentences} fps={FPS} total={TOTAL_FRAMES} audio="ep03/voice.mp3" chapters={CHAPTERS} lang={lang} env={env as number[]} />
    <Sequence from={TOTAL_FRAMES} durationInFrames={END_SEC * FPS} name="Конечная заставка"><EndScreen /></Sequence>
    <NaiveHUD bumps={BUMPS} showFrom={G('009')} hideRanges={[[TOTAL_FRAMES, EP03_FRAMES]]} />
    <Soundtrack music={MUSIC} sfx={SFX} env={env as number[]} fps={FPS} />
  </>
);
