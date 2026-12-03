import React from 'react';
import {Sequence, AbsoluteFill, useCurrentFrame} from 'remotion';
import {Episode, ShotDef} from '../lib/Episode';
import {Soundtrack, Seg, Fx} from '../lib/soundtrack';
import {sentences, FPS, TOTAL_FRAMES} from './sentences';
import env from './env.json';
import {shotsA} from './shotsA';
import {shotsB} from './shotsB';
import {G} from './h5';
import {NaiveHUD, Title, Vig} from '../fin/info';
import {Studio} from '../fin/sets';
import {P, FONT} from '../fin/pal';
import {lerp} from '../lib/util';

export const shots: ShotDef[] = [...shotsA, ...shotsB];
export const END_SEC = 20;
export const EP05_FRAMES = TOTAL_FRAMES + END_SEC * FPS;
const CHAPTERS: Record<string, string> = Object.fromEntries(sentences.filter((x) => x.chapter && x.id !== '001').map((x) => [x.id, x.chapter!]));

const M = (track: string, a: string, b: string | null, start = 0, vol = 1): Seg => ({track, from: G(a), to: b ? G(b) : EP05_FRAMES, start, vol});
const MUSIC: Seg[] = [
  M('anticipation_brotheration_164204', '001', '009'),
  M('documentary_verclub_577328', '009', '026'),
  M('corporate_tension_mfc_293059', '026', '044'),
  M('anticipation_brotheration_164204', '044', '061', 30),
  M('corporate_tension_mfc_293059', '061', '080', 40),
  M('documentary_verclub_577328', '080', '094', 30),
  M('anticipation_brotheration_164204', '094', '112', 60),
  M('documentary_verclub_577328', '112', null, 50),
];
const SFXN: Record<string, [number, number]> = {
  boom_universfield_294435: [80, 0.7], whoosh_dragon_382724: [16, 0.5], cash_register_open_universfield_567194: [60, 0.45], coins_dihumichi_410677: [120, 0.45],
  money_counter_fsc_95830: [140, 0.4], notification_universfield_494255: [50, 0.4], keyboard_dragon_356116: [150, 0.3], stamp_hit1: [24, 0.6], stamp_hit2: [24, 0.6],
  atm_cash_alexjauk_481755: [200, 0.45], door_knock_tanweraman_505136: [30, 0.7], police_siren_dragon_397963: [150, 0.25], message_sent_chisper_638351: [25, 0.5], city_ambience_km007_9272: [300, 0.15], phone_vibration_fsc_77849: [90, 0.4],
};
const X = (src: string, f: number, vol?: number, dur?: number): Fx => ({src, from: Math.max(0, f), dur: dur ?? SFXN[src][0], vol: vol ?? SFXN[src][1]});
const B = 'boom_universfield_294435', WH = 'whoosh_dragon_382724', N = 'notification_universfield_494255', ST = 'stamp_hit1', ST2 = 'stamp_hit2', ATM = 'atm_cash_alexjauk_481755', KNOCK = 'door_knock_tanweraman_505136', SIREN = 'police_siren_dragon_397963', MSG = 'message_sent_chisper_638351', DING = 'cash_register_open_universfield_567194', VIB = 'phone_vibration_fsc_77849';
const BUMPS = [G('033', 'тревожный'), G('042', 'видела'), G('052', 'сестры'), G('057', 'надежду'), G('091', 'второй')];
const KEY = 'keyboard_dragon_356116', CASH = 'cash_register_fsc_80144', COINS = 'coins_dihumichi_410677';
const STOPS = ['008', '025', '030', '043', '048', '058'];
const SFX: Fx[] = [
  X(VIB, G('001', 'Она'), 0.35, 60), X(N, G('002', 'Здравствуйте')), X(MSG, G('003', 'вы ошиблись')), X(N, G('004') + 4), X(B, G('004', 'потеряет'), 0.5), X(B, G('005', 'колючей'), 0.4), X(WH, G('006')), X(ST, G('006', 'свиной')), X(WH, G('007')), X(B, G('007') + 18, 0.6),
  ...STOPS.map((id) => X(ST2, G(id, id === '008' ? 'останавливать' : undefined), 0.5)),
  X(WH, G('009')), X(ST, G('011', 'Это и есть')), X('city_ambience_km007_9272', G('013'), 0.1, 200), X(WH, G('015', 'ряды столов')),
  X(WH, G('016')), ...['Не тот', 'Лайк', 'Комментарий'].map((w) => X(N, G('016', w), 0.3)), X(MSG, G('017') + 6), X(ST, G('019', 'украдены')),
  X(N, G('020', 'Каждое утро'), 0.3), X(N, G('020', 'Каждый вечер'), 0.3), X(N, G('020', 'кошки'), 0.3), X(WH, G('023', 'лав-бомбинг')),
  X(WH, G('026')), X('phone_ringing_dragon_382734', G('026'), 0.2, 50), X(N, G('027')), X(MSG, G('028', 'Пишет')), X(N, G('028', 'обижается')), X(WH, G('032', 'дипфейк')),
  X(WH, G('034')), X(N, G('034') + 2), X(KEY, G('037'), 0.2, 120), X(WH, G('038', 'Все графики')), X(DING, G('040', 'приходят'), 0.4), X(COINS, G('044'), 0.35),
  X(N, G('045') + 2), X(ST, G('046', 'берёт')), X(MSG, G('049', 'перевести')), X(ST, G('051', 'А перевод') + 4), X(WH, G('053')), X(N, G('053', 'ответ')), X(B, G('053', 'ответ'), 0.4),
  ...['платит', 'комиссия', 'залог', 'штраф'].map((w) => X(ST, G('055', w), 0.45)), X(B, G('059', 'заблокирован'), 0.7),
  X(WH, G('061')), X(KEY, G('061', 'Однажды'), 0.2, 90), X('city_ambience_km007_9272', G('063'), 0.15, 180), X(WH, G('063', 'Едут')), X(B, G('064', 'другая'), 0.5), X(KNOCK, G('065'), 0.5), X(ST, G('065', 'должен')),
  X(WH, G('067')), X(VIB, G('069', 'Ночью'), 0.3, 60), X(WH, G('073')), X(KEY, G('073', 'У каждого'), 0.25, 150), X(N, G('076', 'Тысяча'), 0.3), X(DING, G('076', 'Одна'), 0.35), X(B, G('078'), 0.5), X(MSG, G('079', 'доброе')),
  X(WH, G('080')), X('money_counter_fsc_95830', G('080', 'Дальше')), X(B, G('082', 'В две тысячи') + 4, 0.5), X(COINS, G('082', 'Изъяли'), 0.4), X(ST2, G('083') + 2),
  X(WH, G('085')), X(B, G('086', 'Сорок'), 0.4), X(ST2, G('087', 'лопнул')), X(B, G('087', 'двадцати'), 0.6),
  X(WH, G('089')), X(N, G('089') + 2), ...['предоплата', 'пошлина', 'налог'].map((w) => X(ST, G('090', w), 0.4)), X(WH, G('094')),
  ...['095', '096', '097', '098', '099'].map((id) => X(WH, G(id))), X(WH, G('101')), ...['102', '103', '104'].map((id) => X(WH, G(id))), X(ST, G('105', 'перевод')),
  X(WH, G('106')), X(N, G('107', 'включить')), X(N, G('108', 'Если бы')), X(WH, G('110')), X(WH, G('112')), X(SIREN, G('114'), 0.2), X(MSG, G('117', 'Напишите')),
  X('phone_ringing_dragon_382734', G('118'), 0.2, 60),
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
    <text x={960} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Марина, Тимур, «Алекс» — собирательные образы. Реальные события и люди — по открытым источникам, показаны стилизованно.</text>
    <text x={960} y={945} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Видео носит образовательный характер. Озвучка создана с помощью ИИ.</text>
    <Vig k={0.5} />
  </svg></AbsoluteFill>;
};

export const Ep05: React.FC<{lang: string}> = ({lang}) => (
  <>
    <Episode shots={shots} sentences={sentences} fps={FPS} total={TOTAL_FRAMES} audio="ep05/voice.mp3" chapters={CHAPTERS} lang={lang} env={env as number[]} />
    <Sequence from={TOTAL_FRAMES} durationInFrames={END_SEC * FPS} name="Конечная заставка"><EndScreen /></Sequence>
    <NaiveHUD bumps={BUMPS} showFrom={G('009')} hideRanges={[[TOTAL_FRAMES, EP05_FRAMES]]} />
    <Soundtrack music={MUSIC} sfx={SFX} env={env as number[]} fps={FPS} />
  </>
);
