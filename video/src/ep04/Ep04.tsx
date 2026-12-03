import React from 'react';
import {Sequence, AbsoluteFill, useCurrentFrame} from 'remotion';
import {Episode, ShotDef} from '../lib/Episode';
import {Soundtrack, Seg, Fx} from '../lib/soundtrack';
import {sentences, FPS, TOTAL_FRAMES} from './sentences';
import env from './env.json';
import {shotsA} from './shotsA';
import {shotsB} from './shotsB';
import {G} from './h4';
import {NaiveHUD, Title, Vig} from '../fin/info';
import {Studio} from '../fin/sets';
import {P, FONT} from '../fin/pal';
import {lerp} from '../lib/util';

export const shots: ShotDef[] = [...shotsA, ...shotsB];
export const END_SEC = 20;
export const EP04_FRAMES = TOTAL_FRAMES + END_SEC * FPS;
const CHAPTERS: Record<string, string> = Object.fromEntries(sentences.filter((x) => x.chapter && x.id !== '001').map((x) => [x.id, x.chapter!]));

const M = (track: string, a: string, b: string | null, start = 0, vol = 1): Seg => ({track, from: G(a), to: b ? G(b) : EP04_FRAMES, start, vol});
const MUSIC: Seg[] = [
  M('anticipation_brotheration_164204', '001', '008'),
  M('documentary_verclub_577328', '008', '024'),
  M('corporate_tension_mfc_293059', '024', '045'),
  M('anticipation_brotheration_164204', '045', '056', 30),
  M('corporate_tension_mfc_293059', '056', '072', 40),
  M('documentary_verclub_577328', '072', '090', 30),
  M('anticipation_brotheration_164204', '090', '105', 60),
  M('documentary_verclub_577328', '105', null, 50),
];
const SFXN: Record<string, [number, number]> = {
  boom_universfield_294435: [80, 0.7], whoosh_dragon_382724: [16, 0.5], cash_register_open_universfield_567194: [60, 0.45], coins_dihumichi_410677: [120, 0.45],
  money_counter_fsc_95830: [140, 0.4], notification_universfield_494255: [50, 0.4], keyboard_dragon_356116: [150, 0.3], stamp_hit1: [24, 0.6], stamp_hit2: [24, 0.6],
  atm_cash_alexjauk_481755: [200, 0.45], door_knock_tanweraman_505136: [30, 0.7], police_siren_dragon_397963: [150, 0.25], message_sent_chisper_638351: [25, 0.5], city_ambience_km007_9272: [300, 0.15], phone_vibration_fsc_77849: [90, 0.4],
};
const X = (src: string, f: number, vol?: number, dur?: number): Fx => ({src, from: Math.max(0, f), dur: dur ?? SFXN[src][0], vol: vol ?? SFXN[src][1]});
const B = 'boom_universfield_294435', WH = 'whoosh_dragon_382724', N = 'notification_universfield_494255', ST = 'stamp_hit1', ST2 = 'stamp_hit2', ATM = 'atm_cash_alexjauk_481755', KNOCK = 'door_knock_tanweraman_505136', SIREN = 'police_siren_dragon_397963', MSG = 'message_sent_chisper_638351', DING = 'cash_register_open_universfield_567194', VIB = 'phone_vibration_fsc_77849';
const BUMPS = [G('016', 'Гений'), G('031', 'Знаменитость'), G('042', 'соглашается'), G('055', 'отшутился'), G('071', 'Ноль'), G('104', 'не успел')];
const KEY = 'keyboard_dragon_356116', CASH = 'cash_register_fsc_80144', COINS = 'coins_dihumichi_410677';
const SFX: Fx[] = [
  X(KEY, G('001'), 0.2, 120), X(N, G('003', 'видит')), X(B, G('003', 'видит'), 0.5), X(B, G('004', 'тридцать'), 0.5), X(WH, G('005', 'Сегодня')), X(ST, G('006')), X(WH, G('007')), X(B, G('007') + 18, 0.6),
  X(WH, G('008')), X(COINS, G('013', 'разнице')), X(WH, G('017')), X(N, G('018', 'видите')), X(ST, G('022', 'Никогда')),
  X(WH, G('024')), X(DING, G('025', 'тридцать'), 0.35), X('city_ambience_km007_9272', G('026'), 0.1, 240), X(WH, G('027')), X(WH, G('029', 'от колеса')), X(WH, G('029', 'И в конце')),
  X(B, G('034', 'обваливается'), 0.5), X(COINS, G('036'), 0.35), X(MSG, G('037')), X(ST2, G('042', 'соглашается')),
  X(B, G('046', 'чёрный'), 0.5), X(KEY, G('047'), 0.25, 150), X(DING, G('048', 'шестьдесят'), 0.3), X(B, G('051', 'рухнул'), 0.5), X('money_counter_fsc_95830', G('052')),
  X(N, G('053', 'Цифра')), X(WH, G('056')), X(KEY, G('057'), 0.2, 120), X(MSG, G('060', 'пишет')), X(B, G('061', 'пожар'), 0.6), X(MSG, G('062', 'выкупить')),
  X(B, G('064'), 0.4), X(N, G('066', 'останавливает')), X(ST, G('068', 'отказался')), X(ST2, G('069', 'банкротство')), X(B, G('069', 'банкротство'), 0.7), X(KEY, G('070'), 0.25, 120), X(B, G('071', 'Ноль'), 0.7),
  X(WH, G('074')), X(N, G('075')), X(ST, G('080', 'Ими')), X(SIREN, G('081'), 0.25), X('phone_ringing_dragon_382734', G('082', 'Он раздаёт'), 0.25, 60), X(ST2, G('087', 'виновным')), X(B, G('088'), 0.7),
  X(DING, G('090', 'Сто'), 0.35), X(ST, G('092', 'подвох')), X(B, G('097', 'испарились'), 0.5), X(WH, G('100')), X(WH, G('105')),
  ...['106', '107', '108', '109', '110'].map((id) => X(WH, G(id))), X(N, G('111')), X(MSG, G('115', 'Напишите')),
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
    <text x={960} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Олег — собирательный образ. Реальные люди показаны стилизованно; события — по материалам суда и открытым источникам.</text>
    <text x={960} y={945} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Видео не является инвестиционной рекомендацией.</text>
    <Vig k={0.5} />
  </svg></AbsoluteFill>;
};

export const Ep04: React.FC<{lang: string}> = ({lang}) => (
  <>
    <Episode shots={shots} sentences={sentences} fps={FPS} total={TOTAL_FRAMES} audio="ep04/voice.mp3" chapters={CHAPTERS} lang={lang} env={env as number[]} />
    <Sequence from={TOTAL_FRAMES} durationInFrames={END_SEC * FPS} name="Конечная заставка"><EndScreen /></Sequence>
    <NaiveHUD bumps={BUMPS} showFrom={G('009')} hideRanges={[[TOTAL_FRAMES, EP04_FRAMES]]} />
    <Soundtrack music={MUSIC} sfx={SFX} env={env as number[]} fps={FPS} />
  </>
);
