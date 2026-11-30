import React from 'react';
import {Sequence, AbsoluteFill, useCurrentFrame} from 'remotion';
import {Episode, ShotDef} from '../lib/Episode';
import {Soundtrack, Seg, Fx} from '../lib/soundtrack';
import {sentences, FPS, TOTAL_FRAMES} from './sentences';
import env from './env.json';
import {shotsA} from './shotsA';
import {shotsB} from './shotsB';
import {G} from './h2';
import {NaiveHUD, Title, Vig} from '../fin/info';
import {Studio} from '../fin/sets';
import {Countdown} from '../fin/sets3';
import {P, FONT} from '../fin/pal';
import {lerp} from '../lib/util';

export const shots: ShotDef[] = [...shotsA, ...shotsB];
export const END_SEC = 20;
export const EP02_FRAMES = TOTAL_FRAMES + END_SEC * FPS;
const CHAPTERS: Record<string, string> = Object.fromEntries(sentences.filter((x) => x.chapter && x.id !== '001').map((x) => [x.id, x.chapter!]));

const M = (track: string, a: string, b: string | null, start = 0, vol = 1): Seg => ({track, from: G(a), to: b ? G(b) : EP02_FRAMES, start, vol});
const MUSIC: Seg[] = [
  M('anticipation_brotheration_164204', '001', '012'),
  M('corporate_tension_mfc_293059', '012', '030'),
  M('documentary_verclub_577328', '030', '047'),
  M('anticipation_brotheration_164204', '047', '068', 40),
  M('anticipation_brotheration_164204', '068', '081'),
  M('corporate_tension_mfc_293059', '081', '089', 60),
  M('documentary_verclub_577328', '089', '103'),
  M('documentary_verclub_577328', '103', '121', 40),
  M('anticipation_brotheration_164204', '121', null, 30),
];
const SFXN: Record<string, [number, number]> = {
  boom_universfield_294435: [80, 0.7], whoosh_dragon_382724: [16, 0.5], cash_register_open_universfield_567194: [60, 0.45], coins_dihumichi_410677: [120, 0.45],
  money_counter_fsc_95830: [140, 0.4], notification_universfield_494255: [50, 0.4], keyboard_dragon_356116: [150, 0.3], stamp_hit1: [24, 0.6], stamp_hit2: [24, 0.6],
  phone_ringing_dragon_382734: [200, 0.55], phone_vibration_fsc_77849: [120, 0.4], clock_ticking_11325622_240503: [270, 0.25], hangup_fsc_104402: [100, 0.5], city_ambience_km007_9272: [300, 0.15],
};
const X = (src: string, f: number, vol?: number, dur?: number): Fx => ({src, from: Math.max(0, f), dur: dur ?? SFXN[src][0], vol: vol ?? SFXN[src][1]});
const B = 'boom_universfield_294435', WH = 'whoosh_dragon_382724', N = 'notification_universfield_494255', ST = 'stamp_hit1', ST2 = 'stamp_hit2', RING = 'phone_ringing_dragon_382734', VIB = 'phone_vibration_fsc_77849', TICK = 'clock_ticking_11325622_240503', HANG = 'hangup_fsc_104402', KEY = 'keyboard_dragon_356116', DING = 'cash_register_open_universfield_567194';
const BUMPS = [G('016'), G('027', 'союзник'), G('038'), G('046'), G('050'), G('064'), G('073', 'льстит'), G('087', 'Только')];
const SFX: Fx[] = [
  X(VIB, G('002') - 6, 0.45, 110), X(RING, G('002') + 4, 0.5, 120), X(B, G('004'), 0.5), X(TICK, G('005'), 0.3), X(B, G('006', 'сама')), X(N, G('006', 'Своими')),
  X(WH, G('009')), X(B, G('009') + 18, 0.6), X(WH, G('012')), X(KEY, G('015')), X(ST, G('016', 'ничего')), X(KEY, G('017')), X(B, G('021', 'Списание'), 0.5), X(B, G('022', 'страх'), 0.6),
  X(WH, G('030')), X(KEY, G('031'), 0.3), X(KEY, G('032'), 0.25), X(WH, G('039')), X(B, G('041', 'уходят'), 0.6), X(TICK, G('042'), 0.35), X(ST, G('046', 'главный')),
  X(N, G('048', 'Сейчас')), X(N, G('050') + 6), X(KEY, G('052'), 0.3), X(N, G('056')), X(B, G('059', 'Безопасного')), X(B, G('059', 'не существует'), 0.6),
  X(N, G('061') + 6), X(N, G('061', 'Шестьсот')), X(TICK, G('063'), 0.3), X(B, G('067', 'Звонок'), 0.5), X(HANG, G('067', 'Звонок')),
  X(RING, G('070'), 0.35, 60), X(RING, G('072'), 0.35, 60), X(WH, G('074')), X(WH, G('076')), X(ST, G('079', 'пять')), X(B, G('080', 'А потому'), 0.4),
  X(RING, G('082'), 0.3, 60), X(RING, G('085'), 0.4, 90), X(N, G('087')), X(B, G('087', 'Только'), 0.5), X('coins_dihumichi_410677', G('090')), X(ST, G('092', 'соучастником')),
  X('money_counter_fsc_95830', G('093')), X(ST2, G('096', 'Помните')), X(WH, G('103')), X(HANG, G('104', 'Положите'), 0.4), X(ST, G('107'), 0.5), X(N, G('114')), X(N, G('119')),
  X(VIB, G('121') + 20, 0.45, 80), X(RING, G('122'), 0.45, 60), X(TICK, G('123'), 0.3, 90), X(HANG, G('124', 'кладёт')), X(DING, G('125', 'никаких'), 0.4), X(B, G('130'), 0.4),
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
    <text x={960} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Персонажи — собирательные образы. Данные — по открытым источникам Банка России.</text>
    <text x={960} y={945} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Видео носит образовательный характер и не является финансовой рекомендацией.</text>
    <Vig k={0.5} />
  </svg></AbsoluteFill>;
};

export const Ep02: React.FC<{lang: string}> = ({lang}) => (
  <>
    <Episode shots={shots} sentences={sentences} fps={FPS} total={TOTAL_FRAMES} audio="ep02/voice.mp3" chapters={CHAPTERS} lang={lang} env={env as number[]} />
    <Sequence from={TOTAL_FRAMES} durationInFrames={END_SEC * FPS} name="Конечная заставка"><EndScreen /></Sequence>
    <AbsoluteFill><Countdown from={G('005')} to={G('067', 'Звонок')} show={[[G('005'), G('007')], [G('012'), G('068')]]} /></AbsoluteFill>
    <AbsoluteFill><Countdown from={G('122')} to={G('122') + 900 * FPS} stopAt={G('124', 'кладёт')} show={[[G('122'), G('126')]]} /></AbsoluteFill>
    <NaiveHUD bumps={BUMPS} showFrom={G('011')} hideRanges={[[TOTAL_FRAMES, EP02_FRAMES]]} />
    <Soundtrack music={MUSIC} sfx={SFX} env={env as number[]} fps={FPS} />
  </>
);
