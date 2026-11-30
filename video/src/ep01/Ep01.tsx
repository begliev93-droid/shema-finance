import React from 'react';
import {Sequence, AbsoluteFill, useCurrentFrame} from 'remotion';
import {Episode, ShotDef} from '../lib/Episode';
import {Soundtrack, Seg, Fx} from '../lib/soundtrack';
import {sentences, FPS, TOTAL_FRAMES} from './sentences';
import env from './env.json';
import {shotsA} from './shotsA';
import {shotsB} from './shotsB';
import {shotsC} from './shotsC';
import {G} from './h';
import {NaiveHUD, Title, Plate, Vig} from '../fin/info';
import {Studio} from '../fin/sets';
import {P, FONT} from '../fin/pal';
import {lerp} from '../lib/util';

export const shots: ShotDef[] = [...shotsA, ...shotsB, ...shotsC];
export const END_SEC = 20;
export const EP01_FRAMES = TOTAL_FRAMES + END_SEC * FPS;
const CHAPTERS: Record<string, string> = Object.fromEntries(sentences.filter((x) => x.chapter && x.id !== '001').map((x) => [x.id, x.chapter!]));

// ---------- музыка: трек на главу, приглушение под голосом (lib/soundtrack) ----------
const M = (track: string, a: string, b: string | null, start = 0, vol = 1): Seg => ({track, from: G(a), to: b ? G(b) : EP01_FRAMES, start, vol});
const MUSIC: Seg[] = [
  M('anticipation_brotheration_164204', '001', '016'),
  M('documentary_verclub_577328', '016', '048'),
  M('documentary_verclub_577328', '048', '077'),
  M('anticipation_brotheration_164204', '077', '098', 20),
  M('anticipation_brotheration_164204', '098', '111'),
  M('corporate_tension_mfc_293059', '111', '134'),
  M('anticipation_brotheration_164204', '134', '150', 50),
  M('documentary_verclub_577328', '150', '178', 60),
  M('corporate_tension_mfc_293059', '178', '206', 40),
  M('anticipation_brotheration_164204', '206', null),
];
// ---------- SFX ----------
const SFXN: Record<string, [number, number]> = { // [длительность кадров, громкость]
  boom_universfield_294435: [80, 0.7], whoosh_dragon_382724: [16, 0.5], cash_register_open_universfield_567194: [60, 0.45], cash_register_fsc_80144: [150, 0.4],
  coins_dihumichi_410677: [120, 0.45], money_counter_fsc_95830: [140, 0.4], notification_universfield_494255: [50, 0.4], keyboard_dragon_356116: [150, 0.35],
  safe_open_fsc_87536: [200, 0.4], stamp_hit1: [24, 0.6], stamp_hit2: [24, 0.6],
};
const X = (src: string, f: number, vol?: number, dur?: number): Fx => ({src, from: Math.max(0, f), dur: dur ?? SFXN[src][0], vol: vol ?? SFXN[src][1]});
const B = 'boom_universfield_294435', WH = 'whoosh_dragon_382724', N = 'notification_universfield_494255', ST = 'stamp_hit1', ST2 = 'stamp_hit2', DING = 'cash_register_open_universfield_567194';
const BUMPS = [G('015'), G('056', 'фокус'), G('085'), G('094', 'избирается'), G('105'), G('121'), G('140'), G('175', 'Её продают люди')];
const SFX: Fx[] = [
  X(DING, G('003') + 4), X(B, G('004', 'В месяц')), X(N, G('005') + 6), X(N, G('005', 'Второй')), X(WH, G('007')), X(B, G('008'), 0.5),
  X(WH, G('013')), X(B, G('013') + 18, 0.6), X(WH, G('020')), X('coins_dihumichi_410677', G('021')), X(B, G('027', 'рухнуть')), X(B, G('031', 'больше')), X(B, G('033')),
  X(B, G('043', 'А денег')), X(WH, G('045')), X(N, G('045') + 6), X(N, G('046')), X(N, G('046') + 14), X(N, G('046', 'Под какой')),
  {src: 'city_ambience_km007_9272', from: G('048'), dur: G('064') - G('048'), vol: 0.18, fadeOut: 30},
  X('cash_register_fsc_80144', G('057')), X('money_counter_fsc_95830', G('060', 'сотни')), X(WH, G('062')), X(B, G('063', 'злопамятная')),
  X('keyboard_dragon_356116', G('064')), X(B, G('067', 'Математика')), X(WH, G('068')), X(ST, G('072', 'судимость')), X(ST2, G('072', 'дыру')), X(B, G('074') + 6),
  X(WH, G('077')), X(B, G('088', 'Больше')), X(ST, G('089', 'становятся')), X(B, G('106') + 18, 0.5), X(ST, G('117', 'Ни один')), X('money_counter_fsc_95830', G('120', 'И выплачивались')),
  X('coins_dihumichi_410677', G('121')), X('keyboard_dragon_356116', G('123')), X(ST, G('124') + 6), X(ST2, G('124', 'Один')), X(B, G('126', 'Мировой')), X(B, G('128')),
  {src: 'city_ambience_km007_9272', from: G('112'), dur: G('117') - G('112'), vol: 0.12, fadeOut: 30},
  X(WH, G('135')), X('keyboard_dragon_356116', G('143')), X('money_counter_fsc_95830', G('145', 'около')), X(WH, G('146')), X(ST, G('147', 'ФБР')),
  ...['152', '155', '158', '161', '163', '165'].map((id) => X(WH, G(id))),
  X(N, G('156', 'Обязательно')), X(N, G('156', 'Вовремя')), X(N, G('156', 'С процентами')), X(WH, G('166')), X(N, G('168', 'Как выглядит')),
  X(N, G('169') + 2), X(N, G('169', 'Нашла')), X(N, G('169', 'пятнадцать')), X(N, G('170', 'Скриншоты')), X(ST, G('182', 'Это обещание')), X('keyboard_dragon_356116', G('190')),
  X(N, G('203', 'Деньги')), X('coins_dihumichi_410677', G('204', 'И человек')), X(ST, G('207', 'Ни под')), X(N, G('207', 'разморозки')), X(ST, G('210', 'интернет')), X(ST2, G('210', 'Чем больше')),
  X(N, G('212', 'вернуть')), X(ST, G('212', 'вторая')), X(ST2, G('216', 'показались')), X(B, G('217'), 0.5), X(B, G('223'), 0.4),
  ...BUMPS.map((f) => X(DING, f, 0.3)),
];

const EndScreen: React.FC = () => {
  const f = useCurrentFrame(); const o = lerp(f, 0, 20, 0, 1);
  return <AbsoluteFill style={{opacity: o}}><svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <Studio mood="studio" />
    <Title text="СХЕМА" x={960} y={120} size={110} c={P.cream} />
    {/* места под элементы конечной заставки YouTube */}
    <rect x={160} y={300} width={800} height={450} rx={20} fill="none" stroke={P.amber} strokeWidth={6} strokeDasharray="20 14" />
    <text x={560} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={P.amber}>СМОТРИТЕ ДАЛЬШЕ</text>
    <circle cx={1440} cy={525} r={200} fill="none" stroke={P.amber} strokeWidth={6} strokeDasharray="20 14" />
    <text x={1440} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={P.amber}>ПОДПИСАТЬСЯ</text>
    <text x={960} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Нина Петровна — собирательный образ. События — по открытым источникам; спорные цифры — оценки.</text>
    <text x={960} y={945} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={P.mist}>Видео носит образовательный характер и не является финансовой рекомендацией.</text>
    <Vig k={0.5} />
  </svg></AbsoluteFill>;
};

export const Ep01: React.FC<{lang: string}> = ({lang}) => (
  <>
    <Episode shots={shots} sentences={sentences} fps={FPS} total={TOTAL_FRAMES} audio="ep01/voice.mp3" chapters={CHAPTERS} lang={lang} env={env as number[]} />
    <Sequence from={TOTAL_FRAMES} durationInFrames={END_SEC * FPS} name="Конечная заставка"><EndScreen /></Sequence>
    <NaiveHUD bumps={BUMPS} showFrom={G('014', 'В углу')} final={G('217')} hideRanges={[[G('218'), EP01_FRAMES]]} />
    <Soundtrack music={MUSIC} sfx={SFX} env={env as number[]} fps={FPS} />
  </>
);
