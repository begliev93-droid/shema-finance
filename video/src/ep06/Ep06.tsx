import React from 'react';
import {Sequence, AbsoluteFill, useCurrentFrame} from 'remotion';
import {Episode, ShotDef} from '../lib/Episode';
import {Soundtrack, Seg, Fx} from '../lib/soundtrack';
import {sentences, FPS, TOTAL_FRAMES} from './sentences';
import env from './env.json';
import {shotsA} from './shotsA';
import {shotsB} from './shotsB';
import {G} from './h6';
import {NaiveHUD, Title, Vig} from '../fin/info';
import {Studio} from '../fin/sets';
import {P, FONT} from '../fin/pal';
import {lerp} from '../lib/util';

export const shots: ShotDef[] = [...shotsA, ...shotsB];
export const END_SEC = 20;
export const EP06_FRAMES = TOTAL_FRAMES + END_SEC * FPS;
const CHAPTERS: Record<string, string> = Object.fromEntries(sentences.filter((x) => x.chapter && x.id !== '001').map((x) => [x.id, x.chapter!]));

const M = (track: string, a: string, b: string | null, start = 0, vol = 1): Seg => ({track, from: G(a), to: b ? G(b) : EP06_FRAMES, start, vol});
const MUSIC: Seg[] = [
  M('anticipation_brotheration_164204', '001', '009'),
  M('documentary_verclub_577328', '009', '024'),
  M('corporate_tension_mfc_293059', '024', '038'),
  M('anticipation_brotheration_164204', '038', '052', 30),
  M('corporate_tension_mfc_293059', '052', '068', 40),
  M('documentary_verclub_577328', '068', '083', 30),
  M('anticipation_brotheration_164204', '083', '096', 60),
  M('corporate_tension_mfc_293059', '096', '116', 80),
  M('documentary_verclub_577328', '116', null, 50),
];
const SFXN: Record<string, [number, number]> = {
  boom_universfield_294435: [80, 0.7], whoosh_dragon_382724: [16, 0.5], cash_register_open_universfield_567194: [60, 0.45], coins_dihumichi_410677: [120, 0.45],
  money_counter_fsc_95830: [140, 0.4], notification_universfield_494255: [50, 0.4], keyboard_dragon_356116: [150, 0.3], stamp_hit1: [24, 0.6], stamp_hit2: [24, 0.6],
  police_siren_dragon_397963: [150, 0.25], message_sent_chisper_638351: [25, 0.5], city_ambience_km007_9272: [300, 0.15], phone_vibration_fsc_77849: [90, 0.4],
  phone_ringing_dragon_382734: [60, 0.25], hangup_fsc_104402: [40, 0.5],
};
const X = (src: string, f: number, vol?: number, dur?: number): Fx => ({src, from: Math.max(0, f), dur: dur ?? SFXN[src][0], vol: vol ?? SFXN[src][1]});
const B = 'boom_universfield_294435', WH = 'whoosh_dragon_382724', N = 'notification_universfield_494255', ST = 'stamp_hit1', ST2 = 'stamp_hit2', MSG = 'message_sent_chisper_638351', DING = 'cash_register_open_universfield_567194', VIB = 'phone_vibration_fsc_77849', RING = 'phone_ringing_dragon_382734', HANG = 'hangup_fsc_104402', KEY = 'keyboard_dragon_356116', COINS = 'coins_dihumichi_410677';
const BUMPS = [G('036', 'верит'), G('043', 'установил'), G('059', 'ремонт'), G('066', 'блокируют')];
const STOPS = ['008', '021', '041', '056', '064', '086'];
/** гонг: низкий «бум» + звон кассы */
const GONG = (f: number) => [X(B, f, 0.35), X(DING, f + 2, 0.3)];
const SFX: Fx[] = [
  X(RING, G('002') - 10), X(KEY, G('001') + 10, 0.15, 90), X(B, G('004', 'потеряет'), 0.5), ...GONG(G('005', 'гонгом')), X(WH, G('006')), X(ST, G('006', 'Схема')), X(WH, G('007')), X(B, G('007') + 18, 0.6),
  ...STOPS.map((id) => X(ST2, G(id, id === '008' ? 'останавливать' : undefined), 0.5)),
  X(WH, G('009')), X(N, G('009', 'фальшивая'), 0.3), X(ST, G('010', 'Это дипфейк')), X(KEY, G('011', 'имя'), 0.2, 60), X(MSG, G('011', 'Человек')), X(WH, G('012', 'лидом')), X(COINS, G('012', 'один номер'), 0.3), X(WH, G('013')), X(WH, G('014', 'Лжеброкер')),
  X(WH, G('016')), X(RING, G('016'), 0.2, 50), X(KEY, G('018', 'строчки'), 0.2, 120), X(ST, G('019', 'давить')), X(DING, G('020', 'двести'), 0.3), X(ST, G('020', 'Именно')),
  X(WH, G('024')), X(WH, G('027')), X(ST, G('028', 'это не')), X(WH, G('029')), X(DING, G('029', 'переводит'), 0.3), X(ST, G('030', 'картинка')), X(RING, G('031') - 6, 0.2, 40), X(DING, G('031', 'превращаются'), 0.35),
  X(WH, G('032')), X(B, G('032', 'убытках'), 0.4), X(WH, G('033')), X(KEY, G('034'), 0.2, 60), X(N, G('034', 'кнопкой'), 0.3), X(N, G('036', 'приходят')), X(ST, G('037', 'наживка')),
  X(WH, G('038')), X(RING, G('038'), 0.2, 40), X(WH, G('039')), X(KEY, G('040', 'заполняет'), 0.25, 60), X(WH, G('044')), ...['Сто', 'четыреста'].map((w) => X(DING, G('044', w), 0.3)),
  X(WH, G('045', 'старшему')), X(WH, G('046')), X(WH, G('048')), X(N, G('049', 'Баланс'), 0.3), X(ST, G('051', 'скрывать')),
  X(VIB, G('052') - 6, 0.4, 60), X(B, G('052', 'обвалился'), 0.6), X(WH, G('053')), X(ST, G('055', 'это не')), X(ST, G('059', 'Девятьсот'), 0.45), X(ST, G('059', 'шестьсот'), 0.45),
  X(WH, G('060')), X(N, G('060', 'Статус')), X(RING, G('061') - 6, 0.2, 40), ...['налог', 'страховку', 'верификацию'].map((w) => X(ST, G('062', w), 0.45)), X(B, G('066', 'блокируют'), 0.7), X(HANG, G('066', 'Телефон')), X(B, G('067', 'Итог'), 0.5),
  X(WH, G('068')), X('city_ambience_km007_9272', G('068'), 0.12, 300), X(WH, G('070')), X(WH, G('071')), ...GONG(G('073', 'бьют')), X(WH, G('074')), X(ST2, G('076', 'соучастие')), X(ST, G('076', 'за рубеж')),
  X(WH, G('077')), X(KEY, G('077', 'внутренние'), 0.2, 90), X(B, G('078', 'тридцати'), 0.4), X(WH, G('080')), X(ST, G('081', 'Одинокий'), 0.4), X(ST, G('081', 'Боится'), 0.4), X(ST, G('081', 'кредитная'), 0.4), X(ST2, G('082', 'арестовали')),
  X(RING, G('083') - 10, 0.25), X(WH, G('084')), ...['предоплата', 'госпошлина', 'комиссия'].map((w) => X(ST, G('085', w), 0.4)), X(HANG, G('088') + 4),
  X(WH, G('089')), X(WH, G('090')), X(WH, G('091')), X(WH, G('092')), X(WH, G('093')), X(WH, G('094')), X(WH, G('096')), X(KEY, G('097', 'введите'), 0.25, 40), X(B, G('097', 'Если её'), 0.35), X(KEY, G('098', 'список'), 0.2, 40), X(ST, G('098', 'Если компания')), X(KEY, G('099', 'Наберите'), 0.25, 50), X(ST, G('101', 'ни рубля')),
  ...['102', '103', '104', '105', '106', '107'].map((id) => X(WH, G(id))), X(N, G('108', 'самозапрет')), X(WH, G('109')), ...['110', '111', '112', '113', '114'].map((id) => X(WH, G(id))),
  X(WH, G('116')), X(N, G('118', 'самозапрет')), ...GONG(G('119', 'гонг')), X(MSG, G('121', 'Напишите')), X(N, G('122') + 6),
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
    <text x={960} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Сергей, Кирилл, Ника и ARVENTA CAPITAL — собирательные и вымышленные. Данные ЦБ и OCCRP — по открытым источникам.</text>
    <text x={960} y={945} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Видео носит образовательный характер, не является финансовой консультацией. Озвучка создана с помощью ИИ.</text>
    <Vig k={0.5} />
  </svg></AbsoluteFill>;
};

export const Ep06: React.FC<{lang: string}> = ({lang}) => (
  <>
    <Episode shots={shots} sentences={sentences} fps={FPS} total={TOTAL_FRAMES} audio="ep06/voice.mp3" chapters={CHAPTERS} lang={lang} env={env as number[]} />
    <Sequence from={TOTAL_FRAMES} durationInFrames={END_SEC * FPS} name="Конечная заставка"><EndScreen /></Sequence>
    <NaiveHUD bumps={BUMPS} showFrom={G('009')} hideRanges={[[TOTAL_FRAMES, EP06_FRAMES]]} />
    <Soundtrack music={MUSIC} sfx={SFX} env={env as number[]} fps={FPS} />
  </>
);
