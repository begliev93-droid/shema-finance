import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ShotCtx} from '../lib/ctx';
import {loadFonts} from '../lib/fonts';
import {Who} from './cast';
import {HPose, HExpr} from './Human';
import {P, FONT} from './pal';
// Лист персонажей: 3 героя × (крупно + 6 поз). Кадр 0 — лист 1, кадр 1 — лист 2.
const SHEETS: [string, string][][] = [
  [['nina', 'Нина Петровна'], ['ponzi', 'Чарльз Понци'], ['madoff', 'Бернард Мэдофф']],
  [['ignatova', 'Ружа Игнатова'], ['friend', 'Друг'], ['markopolos', 'Гарри Маркополос']],
];
const POSES: [HPose, HExpr][] = [['wave', 'happy'], ['armsUp', 'happy'], ['think', 'worried'], ['present', 'smug'], ['walk', 'neutral'], ['sit', 'sad']];
export const CastSheet: React.FC<{sheet?: number}> = ({sheet = 0}) => { loadFonts();
  const rows = SHEETS[sheet];
  return <AbsoluteFill style={{background: '#F2D46B'}}><ShotCtx.Provider value={{from: 0, dur: 30, lang: 'ru', env: []}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <rect x={30} y={30} width={500} height={1020} fill="#FBF3DC" />
      {rows.map(([who, title], r) => { const y = 330 + r * 345; return <g key={who}>
        <Who who={who as any} name={who} x={150 + r * 150} y={1040} s={1.85 - r * 0.0} pose="stand" still expr="neutral" />
        {POSES.map(([pose, expr], i) => <Who key={i} who={who as any} name={who + i} x={700 + i * 200} y={y} s={0.68} pose={pose} expr={expr} still={false} />)}
        <text x={620} y={y - 290} fontFamily={FONT} fontWeight={900} fontSize={30} fill={P.ink}>{title}</text>
        <line x1={600} y1={y + 18} x2={1880} y2={y + 18} stroke="#C9A93E" strokeWidth={3} />
      </g>; })}
    </svg></ShotCtx.Provider></AbsoluteFill>; };
