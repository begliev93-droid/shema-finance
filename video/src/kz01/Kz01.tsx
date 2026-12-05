import React from 'react';
import {Sequence, AbsoluteFill, Audio, staticFile, interpolate} from 'remotion';
import {Episode, ShotDef} from '../lib/Episode';
import {Soundtrack, Seg, Fx} from '../lib/soundtrack';
import {sentences, FPS, TOTAL_FRAMES} from './sentences';
import env from './env.json';
import {shotsA} from './shotsA';
import {shotsB} from './shotsB';
import {G} from './h';
import {DayCard} from '../kz/ui';

export const shots: ShotDef[] = [...shotsA, ...shotsB];
export const END_SEC = 6;
export const KZ01_FRAMES = TOTAL_FRAMES + END_SEC * FPS;
const CH = sentences.filter((x) => x.chapter && x.id !== '001').map((x) => ({id: x.id, title: x.chapter!}));
const M = (track: string, a: string, b: string | null, start = 0, vol = 1): Seg => ({track, from: G(a), to: b ? G(b) : KZ01_FRAMES, start, vol});
const MUSIC: Seg[] = [
  M('anticipation_brotheration_164204', '001', '007'), M('documentary_verclub_577328', '007', '017'), M('corporate_tension_mfc_293059', '017', '036'),
  M('anticipation_brotheration_164204', '036', '053', 30), M('corporate_tension_mfc_293059', '053', '063', 40), M('documentary_verclub_577328', '063', null, 30),
];
// ---------- дыбыс: өзіміз синтездеген кітапхана (public/lib/kz, tools/sfx_synth.py) ----------
const AV: Record<string, number> = {amb_room_night: 0.1, amb_city: 0.22, amb_tv_room: 0.3, amb_birds: 0.3, amb_crowd: 0.16, amb_shop: 0.14, amb_bank: 0.12, amb_wind: 0.22,
  amb_construction: 0.16, amb_garage: 0.1, amb_history: 0.2, amb_water: 0.15, amb_rain: 0.15};
// [реплика, сөз|null, фон|null]
const AMB: [string, string | null, string | null][] = [
  ['001', null, 'amb_room_night'], ['001', 'Банктен', null], ['004', null, 'amb_city'], ['005', null, 'amb_tv_room'], ['006', null, null], ['007', null, 'amb_room_night'], ['007', 'Өз телефонын', null],
  ['011', null, 'amb_birds'], ['012', null, 'amb_crowd'], ['014', null, 'amb_shop'], ['016', null, null], ['020', null, 'amb_bank'], ['021', null, null], ['022', null, 'amb_city'], ['023', null, null],
  ['025', null, 'amb_wind'], ['027', null, null], ['028', null, 'amb_city'], ['029', null, 'amb_shop'], ['030', null, null], ['031', null, 'amb_shop'], ['032', null, 'amb_tv_room'], ['033', null, null],
  ['034', null, 'amb_tv_room'], ['035', null, null], ['036', null, 'amb_bank'], ['037', null, 'amb_crowd'], ['038', null, null], ['039', null, 'amb_crowd'], ['041', null, null], ['042', null, 'amb_city'],
  ['043', null, null], ['044', null, 'amb_shop'], ['045', null, null], ['046', null, 'amb_birds'], ['047', null, null], ['049', null, 'amb_construction'], ['050', null, null], ['051', null, 'amb_garage'],
  ['053', null, 'amb_bank'], ['055', null, null], ['056', null, 'amb_wind'], ['057', null, 'amb_tv_room'], ['058', null, 'amb_history'], ['061', null, null], ['063', null, 'amb_tv_room'], ['064', null, null],
  ['066', null, 'amb_tv_room'], ['067', null, null], ['068', null, 'amb_tv_room'], ['069', null, 'amb_wind'], ['070', null, 'amb_birds'], ['071', null, null], ['076', null, 'amb_birds'], ['077', null, null],
];
const AMBS = AMB.map(([id, w, src], i) => ({src, from: G(id, w ?? undefined), to: i + 1 < AMB.length ? G(AMB[i + 1][0], AMB[i + 1][1] ?? undefined) : KZ01_FRAMES})).filter((x) => x.src) as {src: string; from: number; to: number}[];
const Amb: React.FC<{a: {src: string; from: number; to: number}}> = ({a}) => { const d = a.to - a.from;
  return <Sequence from={a.from} durationInFrames={Math.max(1, d)} name={'фон ' + a.src}><Audio src={staticFile(`lib/kz/${a.src}.mp3`)} loop volume={(f) => (AV[a.src] ?? 0.15) * interpolate(f, [0, 15, Math.max(16, d - 15), Math.max(17, d)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>; };
const SV: Record<string, number> = {whoosh: 0.35, whoosh_down: 0.35, pop: 0.45, ding: 0.4, chime: 0.5, vibrate: 0.45, coin: 0.5, coins_pour: 0.45, stamp: 0.6, thud: 0.55, riser: 0.35, tick: 0.4, clock: 0.35,
  heartbeat: 0.5, typing: 0.5, footsteps: 0.45, paper: 0.5, buzz_error: 0.18, door_lock: 0.5, engine_fail: 0.6, cash_register: 0.45, crane_stop: 0.45, tension: 0.35, glitch: 0.18, bubble_pop: 0.4, tea_pour: 0.3};
const SD: Record<string, number> = {clock: 180, heartbeat: 120, typing: 90, footsteps: 90, tension: 240, engine_fail: 90, tea_pour: 90, riser: 60, thud: 66, crane_stop: 75, coins_pour: 55, cash_register: 64, ding: 48};
const X = (src: string, f: number, vol?: number): Fx => ({src, from: Math.max(0, f), dur: SD[src] ?? 30, vol: vol ?? SV[src] ?? 0.4});
const g = (id: string, w?: string) => G(id, w);
const map3 = Math.max(2, Math.floor((g('003', 'Барлық') - g('003')) / 16));
const SFX: Fx[] = [
  // әр кадр ауысқанда жеңіл whoosh, бөлім карточкасында — күштірек
  ...shots.slice(1).map((sh) => X('whoosh', G(sh.s, sh.w) - 6, 0.14)), ...CH.map((c) => X('whoosh_down', G(c.id) - 30, 0.4)), ...CH.map((c) => X('pop', G(c.id) - 26, 0.35)),
  X('vibrate', g('001')), X('vibrate', g('001') + 45), X('chime', g('001', 'Банктен') + 4), X('stamp', g('002', 'Бүгін')), X('coin', g('002', 'төрт')), X('coin', g('002', 'екі жүз')),
  ...Array.from({length: 15}, (_, i) => X('pop', g('003') + 4 + i * map3, 0.25)), ...[0, 1, 2].map((i) => X('stamp', g('003', 'Барлық несие') + 10 + i * 14, 0.45)),
  X('thud', g('004')), X('stamp', g('004') + 4), X('riser', g('005') - 10), X('door_lock', g('005', 'сандығындағы')), ...['жеті', 'Ойдан', 'Есеп'].map((w) => X('pop', g('006', w))),
  X('chime', g('007', 'Өз телефонын') + 8), X('chime', g('008') + 4), ...['видео', 'дауыс', 'Ағасы'].map((w) => X('chime', g('008', w), 0.4)),
  ...Array.from({length: 8}, (_, i) => X('pop', g('009') + 4 + i * 6, 0.2)), X('coins_pour', g('010', 'Енді')), X('paper', g('011', 'Жазда')), ...['теңізге', 'шипажай', 'теледидар'].map((w) => X('pop', g('011', w), 0.3)),
  X('chime', g('012', 'мейрамхана')), X('chime', g('012', 'Қарыздан')), X('tension', g('014')), X('clock', g('015')), X('riser', g('016', 'сенің')), X('pop', g('016', 'қайдан')),
  X('coins_pour', g('017', 'салады')), X('coins_pour', g('018') + 6), X('coin', g('018', 'Ерлан ай')), X('glitch', g('019', 'Ал енді')), X('thud', g('019', 'Сол жақ')),
  X('typing', g('020')), X('buzz_error', g('020', 'Жүйеде')), X('chime', g('021', 'ипотекасы')), X('heartbeat', g('021', 'Бірақ')), X('chime', g('021', 'Таңғы')), X('footsteps', g('022')),
  X('buzz_error', g('023') + 4), X('glitch', g('023') + 10), ...['Бірақ', 'Және', 'Барлығы'].map((w) => X('pop', g('024', w))), X('door_lock', g('025', 'жабады')), X('stamp', g('025', 'жабады') + 6),
  X('tea_pour', g('026', 'термос')), X('stamp', g('027') + 4), X('stamp', g('027', 'Аударымдар')), X('stamp', g('027', 'Карталар')), X('riser', g('028')), X('typing', g('028', 'Айырбастау')),
  X('buzz_error', g('029', 'өшеді')), X('stamp', g('029', 'өшеді') + 4), X('pop', g('030', 'Сондықтан')), X('paper', g('031', 'Дәптер')), X('pop', g('031', 'Бір күнде')), X('tension', g('032')),
  X('paper', g('033')), X('footsteps', g('034')), X('thud', g('034', 'Ал анасы')), X('heartbeat', g('034', 'Сенің')), X('coin', g('035')), X('crane_stop', g('035', 'Біреудің'), 0.25),
  X('door_lock', g('036')), X('chime', g('036', 'Жалақы')), ...['Жұмсайды', 'теледидар', 'телефон', 'көлік'].map((w) => X('cash_register', g('037', w), 0.35)),
  X('pop', g('038', 'он адам')), X('stamp', g('038', 'он адам') + 22, 0.4), X('stamp', g('038', 'он адам') + 44, 0.4), X('footsteps', g('039', 'Бірақ') - 10), X('thud', g('039', 'Бірақ')),
  X('whoosh_down', g('040')), X('pop', g('041', 'Қарапайым')), ...['бензин', 'ет те', 'аяқ'].map((w) => X('cash_register', g('042', w), 0.3)), X('glitch', g('043', 'дүкен')),
  X('tension', g('044')), X('chime', g('045') + 6), X('chime', g('045') + 30), X('stamp', g('045', 'Енді')), X('typing', g('046', 'Бүгін')), ...[6, 20, 34].map((d) => X('buzz_error', g('047') + d)),
  X('pop', g('048', 'Ипотека тоқтаса')), X('crane_stop', g('049')), ...Array.from({length: 6}, (_, i) => X('stamp', g('050') + 8 + i * Math.max(10, Math.floor((g('050', 'бүкіл') - g('050')) / 6)) + 12, 0.35)),
  X('engine_fail', g('051')), X('stamp', g('051', 'Жөндеу')), X('heartbeat', g('052')), X('paper', g('053')), X('tension', g('054')), X('bubble_pop', g('054', 'егер')), X('pop', g('055', 'Төлемесең')), X('pop', g('055', 'адамдар')),
  X('stamp', g('057', 'келіспейді')), X('thud', g('058')), X('pop', g('058', 'Болған')), X('thud', g('059'), 0.4), X('stamp', g('060', 'шағын')), ...[0, 1, 2].map((i) => X('pop', g('061', 'Біреулер') + i * Math.max(12, Math.floor((g('061', 'оның құнын') - g('061', 'Біреулер')) / 2)))),
  X('thud', g('062', 'Бұл барлық')), X('footsteps', g('063')), X('door_lock', g('063', 'Сандықты')), X('paper', g('064')), X('paper', g('065')), X('tea_pour', g('066'), 0.2), X('ding', g('067', 'Бұл ертең')),
  X('tension', g('068')), X('heartbeat', g('069', 'Бірақ')), X('riser', g('070') - 50), X('whoosh', g('070'), 0.5), X('pop', g('071', 'заңды жол')),
  ...[0, 1, 2].map((i) => X('pop', g('072', 'төлем') + i * Math.max(14, Math.floor((g('072', 'сот арқылы') - g('072', 'төлем')) / 2)))), X('paper', g('073', 'кімге')), X('buzz_error', g('074', 'дабыл'), 0.25), X('heartbeat', g('074')),
  ...['Бірінші', 'Екінші', 'Үшінші'].map((w) => X('pop', g('075', w))), X('ding', g('075', 'Үшеуіне')), X('riser', g('077', 'келісер') - 30), ...[0, 1, 2, 3].map((i) => X('pop', g('078', 'Және') + i * 12, 0.3)), X('chime', g('078', 'Ең көп')),
  X('ding', g('079')), X('pop', g('079') + 10),
];
// кітапхана жолын өзгерту: Soundtrack lib/sfx/ қарайды — біз lib/kz/ қолданамыз
const SFXK = SFX.map((x) => ({...x, src: '../kz/' + x.src}));
export const Kz01: React.FC = () => <AbsoluteFill>
  <Episode shots={shots} sentences={sentences} fps={FPS} total={KZ01_FRAMES} audio="kz01/voice.mp3" chapters={{}} lang="kk" env={env as number[]} />
  {CH.map((c) => <Sequence key={c.id} from={Math.max(0, G(c.id) - 30)} durationInFrames={60} name={'бөлім ' + c.title}><DayCard title={c.title} /></Sequence>)}
  <Soundtrack music={MUSIC} sfx={[]} env={env as number[]} fps={FPS} />
  {AMBS.map((a, i) => <Amb key={i} a={a} />)}
  {SFXK.map((x, i) => <Sequence key={'k' + i} from={x.from} durationInFrames={Math.max(1, x.dur)} name={'fx ' + x.src}><Audio src={staticFile(`lib/kz/${x.src.slice(6)}.mp3`)} volume={(f) => (x.vol ?? 1) * interpolate(f, [0, 3, Math.max(4, x.dur - 6), Math.max(5, x.dur)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>)}
</AbsoluteFill>;
