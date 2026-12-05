import {sentences, FPS} from './sentences';
import {charTime} from '../lib/Episode';
const S = Object.fromEntries(sentences.map((x) => [x.id, x]));
export const D = (id: string) => Math.round((S[id].end - S[id].start) * FPS);
export const W = (id: string, word: string) => {
  const s = S[id]; const k = s.text.toLowerCase().indexOf(word.toLowerCase()); if (k < 0) throw new Error(`«${word}» сөзі ${id} ішінде жоқ`);
  return Math.round(charTime(s, k) * FPS);
};
/** w-ден басталған кадр ішіндегі сөз уақыты */
export const WR = (id: string, a: string, b: string) => W(id, b) - W(id, a);
export const G = (id: string, word?: string) => Math.round(S[id].start * FPS) + (word ? W(id, word) : 0);
