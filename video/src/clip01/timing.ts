// Клип «Ауырады кеудем» (begliev_93, Suno): сетка тактов и тайминг строк.
// Анализ librosa: 116.6 BPM, первый бит 0.813 с. Границы секций — оценка (самоподобие + вокал mid/side + провал энергии на [Pause] ~169 с).
export const FPS = 30;
export const SONG_SEC = 240.6;
export const FRAMES = Math.round(SONG_SEC * FPS);
export const B0 = 0.813;
export const BEAT = 0.5146;
export const BAR = BEAT * 4;
export const barT = (k: number) => B0 + k * BAR;

export type Kind = 'hook' | 'verse' | 'chorus';
export type Line = {t0: number; t1: number; text: string; kind: Kind; tick?: number};

// [startBar, [[text, bars, tick?], ...], kind]
type Block = [number, [string, number, number?][], Kind];
const BLOCKS: Block[] = [
  [0, [['Hey!', 2]], 'hook'],
  [4, [['Орындаймын, ах, бәрін!', 3]], 'hook'],
  [7, [
    ['Шіркін, ғажап, мен өзіңді тапқаным,', 2], ['Үміт отын жүрегіме жаққаның.', 2],
    ['Маған айтшы, саған жету шарттарын,', 2], ['Орындаймын, ах, бәрін!', 2],
    ['Таңдарымның өзіңменен атқанын,', 2], ['Арман қылып жүрегіме сақтадым.', 2],
    ['Маған айтшы, саған жету шарттарын,', 2], ['Орындаймын, ах, бәрін!', 2],
  ], 'verse'],
  [23, [
    ['Орындаймын, ах, бәрін!', 2, 0], ['Бұл сұлудың шарттарын.', 2], ['Арман қылып мен сені,', 2], ['Жүрегімде сақтадым.', 2],
    ['Орындаймын, ах, бәрін!', 2, 1], ['Айтшы маған шарттарын!', 2], ['Арман қылып мен сені,', 2], ['Жүрегімде сақтадым!', 2],
  ], 'chorus'],
  [51, [
    ['Мың аралап қызыл гүлдер бақтарын,', 2, 3], ['Жүрегімде тек өзіңді сақтадым.', 2],
    ['Маған айтшы, саған жету шарттарын,', 2], ['Орындаймын, ах, бәрін!', 1], ['Орындаймын, ах, бәрін!', 1],
    ['Гүлдерімді мен ұсынған құшақтағын,', 2, 4], ['Теріп алып ішіндегі ақтарын.', 2],
    ['Маған айтшы, саған жету шарттарын,', 2], ['Орындаймын, ах, бәрін!', 1],
  ], 'verse'],
];
const CHORUS: [string, number, number?][] = [
  ['Орындаймын, ах, бәрін!', 2], ['Бұл сұлудың шарттарын.', 2], ['Арман қылып мен сені,', 2], ['Жүрегімде сақтадым.', 2],
  ['Орындаймын, ах, бәрін!', 2], ['Айтшы маған шарттарын!', 2], ['Арман қылып мен сені,', 2], ['Жүрегімде сақтадым!', 2],
];
BLOCKS.push([66, CHORUS.map((c, i) => (i === 0 ? [c[0], c[1], 5] : c)), 'chorus']);
BLOCKS.push([83, CHORUS, 'chorus']);
BLOCKS.push([99, [
  ['Орындаймын!', 1], ['Ах, бәрін!', 1], ['Ах, бәрін!', 1],
  ['Орындаймын!', 1], ['Ах, бәрін!', 1], ['Ах, бәрін!', 1],
  ['Бұл сұлудың шарттарын,', 2], ['Орындаймын, ах, бәрін!', 3],
], 'hook']);

export const LINES: Line[] = BLOCKS.flatMap(([b, ls, kind]) => {
  let k = b;
  return ls.map(([text, n, tick]) => { const l: Line = {t0: barT(k), t1: barT(k + n), text, kind, tick}; k += n; return l; });
});

export type Sec = 'intro' | 'verse1' | 'chorus1' | 'dance' | 'dombra' | 'verse2' | 'chorus2' | 'pause' | 'chorus3' | 'outro';
export const SECTIONS: {name: Sec; t0: number; t1: number}[] = [
  {name: 'intro', t0: 0, t1: barT(7)},
  {name: 'verse1', t0: barT(7), t1: barT(23)},
  {name: 'chorus1', t0: barT(23), t1: barT(39)},
  {name: 'dance', t0: barT(39), t1: barT(45)},
  {name: 'dombra', t0: barT(45), t1: barT(51)},
  {name: 'verse2', t0: barT(51), t1: barT(66)},
  {name: 'chorus2', t0: barT(66), t1: barT(82)},
  {name: 'pause', t0: barT(82), t1: barT(83)},
  {name: 'chorus3', t0: barT(83), t1: barT(99)},
  {name: 'outro', t0: barT(99), t1: SONG_SEC},
];

// Шарттар (условия-чеклист) и время, когда ставится галочка.
export const TASKS = ['Жүрегіңде сақта', 'Таңды бірге қарсы ал', 'Домбыра тарт', 'Мың бақты арала', 'Қызыл гүл әкел', 'Той жаса'];
export const TICK_AT: number[] = TASKS.map((_, i) => {
  const l = LINES.find((x) => x.tick === i);
  if (l) return l.t0 + BEAT * 2;
  if (i === 2) return barT(50); // конец соло домбры
  return 9999;
});

export const beatInfo = (t: number) => {
  const x = (t - B0) / BEAT;
  const n = Math.floor(x); const ph = x - n;
  return {x, n, ph, pulse: t < B0 ? 0 : Math.exp(-ph * 5)};
};
