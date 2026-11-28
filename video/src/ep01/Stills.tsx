import React from 'react';
import {Freeze, useCurrentFrame} from 'remotion';
import {Ep01, shots} from './Ep01';
import {sentences, FPS, TOTAL_FRAMES} from './sentences';
// Проверка стиллов: кадр N = середина (70%) N-го кадра эпизода
const S = Object.fromEntries(sentences.map((x) => [x.id, x]));
const starts = shots.map((s, i) => (i === 0 ? 0 : Math.round(S[s.s].start * FPS)));
export const MIDS = starts.map((a, i) => Math.round(a + ((i + 1 < starts.length ? starts[i + 1] : TOTAL_FRAMES) - a) * 0.7));
export const Ep01Stills: React.FC = () => { const f = useCurrentFrame(); return <Freeze frame={MIDS[Math.min(f, MIDS.length - 1)]}><Ep01 lang="ru" /></Freeze>; };
