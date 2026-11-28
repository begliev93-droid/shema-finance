import {sentences, FPS} from './sentences';
// тайминги ep02 (те же правила, что в ep01/h.tsx)
const S = Object.fromEntries(sentences.map((x) => [x.id, x]));
export const D = (id: string) => Math.round((S[id].end - S[id].start) * FPS);
export const W = (id: string, word: string) => {
  const s = S[id]; const k = s.text.toLowerCase().indexOf(word.toLowerCase()); if (k < 0) throw new Error(`нет слова «${word}» в ${id}`);
  return Math.round((k / s.text.length) * (s.end - s.start) * FPS);
};
/** смещение слова b относительно слова a внутри одной реплики (для под-кадров с w) */
export const WR = (id: string, a: string, b: string) => W(id, b) - W(id, a);
export const G = (id: string, word?: string) => Math.round(S[id].start * FPS) + (word ? W(id, word) : 0);
