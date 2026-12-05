import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFonts} from '../lib/fonts';
import {SetDefs} from '../kz/sets';
import {Defs} from '../kz/toon';
import {Sandyq} from '../kz/props';
import {BankFront} from '../kz/sets';
import {K, F} from '../kz/ui';
import {P} from './common';

// kz01 превью (1280×720, ішкі координаттар 1920×1080). DDD форматы: ашық фон, үлкен эмоционал кейіпкер, 1–3 сөз, қалың жиек.
const T: React.FC<{t: string; x: number; y: number; size: number; c?: string; anchor?: 'start' | 'middle' | 'end'; rot?: number}> = ({t, x, y, size, c = '#FFFFFF', anchor = 'middle', rot = 0}) =>
  <text x={x} y={y} textAnchor={anchor} transform={`rotate(${rot},${x},${y})`} fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke={K.ink} strokeWidth={size * 0.16} paintOrder="stroke" strokeLinejoin="round">{t}</text>;
const Rays: React.FC<{c1: string; c2: string; cx?: number; cy?: number}> = ({c1, c2, cx = 960, cy = 540}) => <g>
  <rect width={1920} height={1080} fill={c1} />
  {[...Array(18)].map((_, i) => { const a = (i * 20) * Math.PI / 180, b = (i * 20 + 10) * Math.PI / 180, R = 2400;
    return <path key={i} d={`M${cx},${cy} L${cx + R * Math.cos(a)},${cy + R * Math.sin(a)} L${cx + R * Math.cos(b)},${cy + R * Math.sin(b)}Z`} fill={c2} opacity={0.5} />; })}
  <radialGradient id="thV" cx="50%" cy="50%" r="75%"><stop offset="55%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.45} /></radialGradient>
</g>;
const Vg = () => <rect width={1920} height={1080} fill="url(#thV)" />;
const BigPhone: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = 8}) => <g transform={`translate(${x},${y}) rotate(${rot})`}>
  <rect x={-230} y={-400} width={460} height={800} rx={60} fill="#1E2230" stroke={K.ink} strokeWidth={12} />
  <rect x={-200} y={-370} width={400} height={740} rx={40} fill="#E9FBF6" />
  <text x={0} y={-250} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={44} fill="#3A4660">ҚАРЫЗЫҢЫЗ</text>
  <text x={0} y={-40} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={230} fill={K.green} stroke={K.ink} strokeWidth={8} paintOrder="stroke">0 ₸</text>
  <circle cx={0} cy={170} r={95} fill={K.green} stroke={K.ink} strokeWidth={8} /><path d="M-45,170 l32,34 l60,-70" stroke="#FFF" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
</g>;

export const Kz01Thumb: React.FC<{v: 'A' | 'B' | 'C'}> = ({v}) => {
  loadFonts();
  return <AbsoluteFill style={{backgroundColor: K.ink}}>
    <svg width={1280} height={720} viewBox="0 0 1920 1080"><SetDefs /><Defs />
      {v === 'A' && <g>
        <Rays c1="#0E8F82" c2={K.teal} cx={1350} cy={480} />
        <BigPhone x={1420} y={560} />
        <P w="erlan" x={540} y={1700} s={1.5} pose={{la: 75, le: 5, lg: 'point', ra: 20, re: 40, rg: 'open'}} e="happy" g={0.6} />
        <Vg />
        <T t="БАРЛЫҚ НЕСИЕ" x={60} y={880} size={120} anchor="start" rot={-3} />
        <T t="КЕШІРІЛДІ!" x={70} y={1030} size={150} c={K.yel} anchor="start" rot={-3} />
      </g>}
      {v === 'B' && <g>
        <rect width={960} height={1080} fill="#2BB673" /><rect x={960} width={960} height={1080} fill="#C93C41" />
        <path d="M930,0 L1000,180 L940,330 L1010,520 L930,700 L1000,880 L950,1080 L990,1080 L1040,880 L970,700 L1050,520 L980,330 L1040,180 L970,0Z" fill={K.ink} />
        <P w="erlan" x={470} y={1800} s={1.55} pose={{la: 150, le: 20, lg: 'fist', ra: 150, re: 20, rg: 'fist'}} e="happy" g={0.4} />
        <g transform="translate(1690,900) scale(1.3)"><Sandyq /></g>
        <P w="kulan" x={1430} y={1800} s={1.55} pose={{la: 20, le: 120, lg: 'relaxed', ra: 20, re: 120, rg: 'relaxed'}} e="cry" g={-0.4} />
        <T t="0 ₸" x={480} y={175} size={150} c={K.yel} rot={-4} />
        <T t="−1,85 млн" x={1440} y={150} size={120} c="#FFFFFF" rot={3} />
        <T t="КІМ ТӨЛЕЙДІ?" x={960} y={1030} size={150} c={K.yel} />
      </g>}
      {v === 'C' && <g>
        <BankFront closed />
        {[['asel', 180, 'shock'], ['nurlan', 470, 'angry'], ['bauyrzhan', 1440, 'worried'], ['aigerim', 1730, 'angry']].map(([w, x, e]) =>
          <P key={w as string} w={w as 'asel'} x={x as number} y={1290} s={0.95} pose={w === 'nurlan' ? 'fists' : w === 'aigerim' ? 'phoneUp' : 'idle'} e={e as 'shock'} g={(x as number) < 960 ? 0.5 : -0.5} />)}
        <rect width={1920} height={1080} fill="#0F1B2D" opacity={0.25} />
        <T t="7 КҮН" x={960} y={420} size={260} c={K.yel} rot={-3} />
        <T t="БАНК ЖАБЫҚ" x={960} y={1010} size={150} c="#FFFFFF" />
      </g>}
    </svg>
  </AbsoluteFill>;
};
