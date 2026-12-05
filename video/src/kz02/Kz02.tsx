import React from 'react';
import {Sequence, AbsoluteFill, Audio, staticFile, interpolate} from 'remotion';
import {Episode, ShotDef} from '../lib/Episode';
import {Soundtrack, Seg} from '../lib/soundtrack';
import {sentences, FPS, TOTAL_FRAMES} from './sentences';
import env from './env.json';
import {shotsA} from './shotsA';
import {shotsB} from './shotsB';
import {G} from './h';
import {DayCard} from '../kz/ui';

export const shots: ShotDef[] = [...shotsA, ...shotsB];
export const END_SEC = 6;
export const KZ02_FRAMES = TOTAL_FRAMES + END_SEC * FPS;
const CH = sentences.filter((x) => x.chapter && x.id !== '001').map((x) => ({id: x.id, title: x.chapter!}));
const M = (track: string, a: string, b: string | null, start = 0, vol = 1): Seg => ({track, from: G(a), to: b ? G(b) : KZ02_FRAMES, start, vol});
const MUSIC: Seg[] = [
  M('anticipation_brotheration_164204', '001', '009'), M('documentary_verclub_577328', '009', '031'), M('corporate_tension_mfc_293059', '031', '049', 20, 0.8),
  M('anticipation_brotheration_164204', '049', '061', 30), M('documentary_verclub_577328', '061', '072', 40), M('corporate_tension_mfc_293059', '072', '084', 60, 0.8), M('documentary_verclub_577328', '084', null, 10),
];
// ---------- фон дыбыстары (өзіміз синтездеген: public/lib/kz) ----------
const AV: Record<string, number> = {amb_city: 0.24, amb_rain: 0.22, amb_room_night: 0.1, amb_cafe: 0.2, amb_office: 0.16, amb_birds: 0.3, amb_party: 0.2, amb_shop: 0.14, amb_studio: 0.1, amb_wind: 0.18};
const AMB: [string, string | null, string | null][] = [
  ['001', null, 'amb_city'], ['004', null, 'amb_room_night'], ['006', null, null], ['007', null, 'amb_room_night'], ['008', null, null],
  ['010', null, 'amb_city'], ['010', 'Мадина', 'amb_cafe'], ['011', null, 'amb_city'], ['012', null, null], ['014', null, 'amb_office'], ['015', null, 'amb_city'], ['016', null, 'amb_room_night'],
  ['017', null, 'amb_rain'], ['019', null, 'amb_office'], ['020', null, 'amb_room_night'], ['021', null, 'amb_city'], ['022', null, null], ['023', null, 'amb_room_night'],
  ['024', null, 'amb_room_night'], ['031', null, null], ['032', null, 'amb_room_night'], ['033', null, null], ['035', null, 'amb_party'], ['036', null, null],
  ['037', null, 'amb_room_night'], ['038', null, null], ['040', null, 'amb_room_night'], ['041', null, null], ['042', null, 'amb_party'],
  ['043', null, 'amb_room_night'], ['044', null, null], ['049', null, 'amb_room_night'], ['050', null, null], ['052', null, 'amb_room_night'],
  ['054', null, 'amb_room_night'], ['057', null, 'amb_office'], ['059', null, null], ['060', null, 'amb_room_night'], ['061', null, 'amb_birds'], ['062', 'Саябақ', 'amb_city'], ['062', 'Кітапхана', 'amb_office'],
  ['062', 'Ауладағы', 'amb_birds'], ['062', 'Қаланың', null], ['064', null, 'amb_shop'], ['066', null, 'amb_room_night'], ['067', null, null], ['071', null, 'amb_room_night'], ['072', null, 'amb_studio'],
  ['084', null, 'amb_city'], ['084', 'Бір латте', 'amb_cafe'], ['085', null, null],
];
const AMBS = AMB.map(([id, w, src], i) => ({src, from: G(id, w ?? undefined), to: i + 1 < AMB.length ? G(AMB[i + 1][0], AMB[i + 1][1] ?? undefined) : KZ02_FRAMES})).filter((x) => x.src) as {src: string; from: number; to: number}[];
const Amb: React.FC<{a: {src: string; from: number; to: number}}> = ({a}) => { const d = a.to - a.from;
  return <Sequence from={a.from} durationInFrames={Math.max(1, d)} name={'фон ' + a.src}><Audio src={staticFile(`lib/kz/${a.src}.mp3`)} loop volume={(f) => (AV[a.src] ?? 0.15) * interpolate(f, [0, 15, Math.max(16, d - 15), Math.max(17, d)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>; };
// ---------- эффектілер ----------
type Fx = {src: string; from: number; dur: number; vol: number};
const SV: Record<string, number> = {whoosh: 0.35, whoosh_down: 0.35, pop: 0.45, ding: 0.4, chime: 0.5, vibrate: 0.45, coin: 0.5, coins_pour: 0.45, stamp: 0.6, thud: 0.55, riser: 0.35, tick: 0.4, clock: 0.35,
  heartbeat: 0.5, typing: 0.5, footsteps: 0.45, paper: 0.5, buzz_error: 0.18, door_lock: 0.5, cash_register: 0.45, tension: 0.35, glitch: 0.18, bubble_pop: 0.4, tea_pour: 0.3,
  car_pass: 0.4, horn: 0.25, bike_bell: 0.4, doorbell: 0.5, fridge_open: 0.5, coffee_machine: 0.3, drill: 0.22, sizzle: 0.35, cheer: 0.4};
const SD: Record<string, number> = {clock: 180, heartbeat: 120, typing: 90, footsteps: 90, tension: 240, tea_pour: 90, riser: 60, thud: 66, coins_pour: 55, cash_register: 64, ding: 48,
  car_pass: 78, coffee_machine: 105, drill: 76, sizzle: 90, cheer: 105, doorbell: 50, fridge_open: 48, bike_bell: 36};
const X = (src: string, f: number, vol?: number): Fx => ({src, from: Math.max(0, f), dur: SD[src] ?? 30, vol: vol ?? SV[src] ?? 0.4});
const g = (id: string, w?: string) => G(id, w);
const steps = (id: string, w?: string, n = 3) => Array.from({length: n}, (_, i) => X('footsteps', g(id, w) + i * 90, 0.3));
const SFX: Fx[] = [
  ...shots.slice(1).map((sh) => X('whoosh', G(sh.s, sh.w) - 6, 0.12)), ...CH.map((c) => X('whoosh_down', G(c.id) - 30, 0.4)), ...CH.map((c) => X('pop', G(c.id) - 26, 0.35)),
  // кіріспе
  ...steps('001'), X('chime', g('001', 'хабарлама')), X('coin', g('001', 'жалақы')), X('car_pass', g('001') + 20), X('coins_pour', g('002') + 6), X('thud', g('002', 'Қайда')),
  X('pop', g('003') + 6), X('pop', g('003') + 16), X('pop', g('003') + 26), X('car_pass', g('003', 'Бірақ')), X('stamp', g('004', 'отыз')), X('bubble_pop', g('005', 'Үш')),
  ...[0, 1, 2, 3, 4, 5].map((i) => X('stamp', g('006') + 6 + i * 6, 0.3)), X('riser', g('007') - 20), X('thud', g('007') + 4), X('stamp', g('007') + 4), ...['жеті', 'Оқиға', 'Есеп'].map((w, i) => X('pop', g('008', i === 0 ? 'отыз' : w))),
  // 1-күн
  ...[0, 1, 2].map((i) => X('pop', g('009') + 4 + i * 12)), X('stamp', g('009', 'қалғанына')), ...steps('010'), X('car_pass', g('010') + 30), X('doorbell', g('010', 'Мадина'), 0.3), X('coffee_machine', g('010', 'Мадина') + 10),
  X('cash_register', g('011', 'мың')), ...steps('011', 'Айдос', 2), X('coins_pour', g('012', 'Яғни')), X('cash_register', g('012', 'Жылына')), X('pop', g('013', 'ұсақ')), X('thud', g('013', 'ірі')),
  X('typing', g('014')), X('chime', g('014') + 6), X('paper', g('014', 'контейнерін')), ...steps('015', undefined, 4), ...[0, 1, 2].map((i) => X('stamp', g('015', 'Жолда') + i * 10, 0.35)), X('clock', g('016')), X('thud', g('016', 'Ең қиыны — әдет')),
  // 3-күн
  X('vibrate', g('017')), X('chime', g('017', 'Такси')), X('horn', g('017') + 40), ...steps('018', undefined, 4), X('car_pass', g('018') + 20), X('typing', g('019')), X('pop', g('019', 'ұйқышыл')),
  X('door_lock', g('020')), X('thud', g('020', 'Үш')), X('bike_bell', g('021')), X('horn', g('021') + 30), X('horn', g('021') + 50, 0.18), X('bike_bell', g('021', 'күліп')), X('car_pass', g('022')), X('stamp', g('022', 'Бұл')),
  X('chime', g('023') + 6), X('pop', g('023', 'жабады')),
  // 6-күн
  X('fridge_open', g('024')), X('tension', g('024'), 0.2), X('door_lock', g('025'), 0.3), ...[0, 1, 2].map((i) => X('pop', g('025', 'Күріш') + i * 10)), X('sizzle', g('026')),
  ...steps('027', undefined, 1), X('stamp', g('027', 'Сосын')), X('sizzle', g('027', 'Сол кеші')), X('doorbell', g('028')), ...[0, 1, 2, 3].map((i) => X('pop', g('028', 'Қолында') + i * 8)), X('heartbeat', g('029', 'балам'), 0.3),
  X('stamp', g('030', 'Жоқ')), X('pop', g('030', 'ақша жұмсамау')),
  // 9-күн
  X('chime', g('031') + 4), X('chime', g('031') + 20), X('chime', g('031', 'Бүкіл')), X('cash_register', g('032', 'Бір кеш')), X('thud', g('033', 'Сараң')), X('chime', g('034', 'бізге')), X('chime', g('034', 'плов')),
  X('doorbell', g('035')), X('cheer', g('035', 'Тимур'), 0.3), X('ding', g('036', 'біреумен')),
  // 12-күн
  X('paper', g('037')), X('stamp', g('037', 'ұзату')), X('pop', g('038', 'Конверт')), X('thud', g('038', 'бір теңге')), X('tension', g('039'), 0.25), X('stamp', g('040', 'жоспарланған')),
  X('paper', g('041')), X('ding', g('041', 'Жоспарланған')), X('cheer', g('042')), X('cheer', g('042', 'Бәрі'), 0.3),
  // 15-күн
  X('chime', g('043') + 6), X('buzz_error', g('043', 'Бірақ')), X('buzz_error', g('043', 'Бірақ') + 14), ...['Стриминг', 'Музыка', 'Бұлттағы', 'ойын', 'фитнес'].map((w) => X('pop', g('044', w))), X('thud', g('044', 'Барлығы')),
  ...[0, 2, 3, 4].map((i) => X('glitch', g('045') + 6 + i * 10, 0.25)), X('ding', g('045', 'Тек')), X('coins_pour', g('046')), X('heartbeat', g('047'), 0.3), X('stamp', g('047', 'Көрінбейтін')), X('coins_pour', g('048')), X('ding', g('048', 'тоқсан')),
  // 19-күн
  X('vibrate', g('049')), X('chime', g('049', 'минус')), X('chime', g('049', 'Тек бүгін')), X('chime', g('049', 'Сіз үшін')), X('clock', g('050', 'Таймер')), X('riser', g('051', 'күткенде')),
  ...[0, 1, 2].map((i) => X('stamp', g('051', 'Таймер') + i * 10, 0.35)), X('pop', g('052', 'Ертеңге')), X('ding', g('053', 'Ескі')),
  // 23-күн
  X('thud', g('054', 'Қатты')), X('heartbeat', g('054')), X('clock', g('055')), X('typing', g('056')), X('paper', g('057')), X('stamp', g('057', 'жоспарсыз')), X('drill', g('058')), X('thud', g('058', 'Тағы')),
  X('ding', g('059', 'Мақсат')), X('chime', g('060', 'Атын')), X('coin', g('060', 'бірінші')),
  // 27-күн
  ...steps('061', undefined, 2), X('bike_bell', g('062', 'Саябақ')), X('paper', g('062', 'Кітапхана')), X('pop', g('062', 'Ауладағы')), X('pop', g('062', 'Ауладағы') + 18), X('ding', g('062', 'Қаланың')),
  X('stamp', g('063', 'миф')), X('pop', g('063', 'алпыс')), X('door_lock', g('064'), 0.3), ...steps('065', undefined, 1), X('bubble_pop', g('065', 'Отыз')), X('thud', g('065', 'Бірақ')),
  // 30-күн
  X('paper', g('066')), X('cash_register', g('067')), X('cash_register', g('067', 'Бұл айда')), X('coins_pour', g('068')), X('cheer', g('068', 'жүз тоқсан')), X('coins_pour', g('069')), X('pop', g('070', 'не жоғалтқанын')), X('pop', g('070', 'не тапқанын')), X('bubble_pop', g('071', 'Үш')),
  // егер бәрі
  X('riser', g('072') - 20), X('thud', g('072', 'бүкіл')), X('stamp', g('073'), 0.3), ...[0, 1, 2, 3, 4].map((i) => X('thud', g('073') + 20 + i * Math.max(10, Math.floor((g('073', 'Тізбек') - g('073')) / 5)), 0.3)),
  X('pop', g('074', 'Бір адам')), X('buzz_error', g('074', 'бәрі бірден')), X('tension', g('075'), 0.3), X('thud', g('075', 'құлдырау')), X('ding', g('076', 'Сабақ')), X('coin', g('076', 'Сенің')),
  // шын өмірде
  X('pop', g('077', 'төрт')), ...['Бірінші', 'Екінші', 'Үшінші', 'Төртінші'].map((w, i) => X('pop', g(['079', '080', '081', '082'][i]))), X('clock', g('081')), X('coin', g('082', 'он пайызын')), X('ding', g('083', 'ақшаның қайда')),
  // финал
  ...steps('084'), X('doorbell', g('084', 'Бір латте'), 0.3), X('coffee_machine', g('084', 'Бір латте') + 10), X('ding', g('084', 'ойланып')), X('riser', g('085', 'Және') - 20),
  ...[0, 1, 2, 3].map((i) => X('pop', g('086') + 6 + i * 12, 0.3)), X('chime', g('086', 'Ең көп')), X('ding', g('087')), X('pop', g('087') + 10),
];
export const Kz02: React.FC = () => <AbsoluteFill>
  <Episode shots={shots} sentences={sentences} fps={FPS} total={KZ02_FRAMES} audio="kz02/voice.mp3" chapters={{}} lang="kk" env={env as number[]} />
  {CH.map((c) => <Sequence key={c.id} from={Math.max(0, G(c.id) - 30)} durationInFrames={60} name={'бөлім ' + c.title}><DayCard title={c.title} /></Sequence>)}
  <Soundtrack music={MUSIC} sfx={[]} env={env as number[]} fps={FPS} />
  {AMBS.map((a, i) => <Amb key={i} a={a} />)}
  {SFX.map((x, i) => <Sequence key={'k' + i} from={x.from} durationInFrames={Math.max(1, x.dur)} name={'fx ' + x.src}><Audio src={staticFile(`lib/kz/${x.src}.mp3`)} volume={(f) => x.vol * interpolate(f, [0, 3, Math.max(4, x.dur - 6), Math.max(5, x.dur)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>)}
</AbsoluteFill>;
