import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFonts} from '../lib/fonts';
import {SetDefs} from '../kz/sets';
import {Defs} from '../kz/toon';
import {K, F} from '../kz/ui';
import {Pp, Burst, Latte, Headphones} from './world';

// kz02 превью (1280×720, ішкі координаттар 1920×1080): жарқын фон, үлкен эмоционал кейіпкер, 1–3 сөз, қалың жиек.
const T: React.FC<{t: string; x: number; y: number; size: number; c?: string; anchor?: 'start' | 'middle' | 'end'; rot?: number}> = ({t, x, y, size, c = '#FFFFFF', anchor = 'middle', rot = 0}) =>
  <text x={x} y={y} textAnchor={anchor} transform={`rotate(${rot},${x},${y})`} fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke={K.ink} strokeWidth={size * 0.16} paintOrder="stroke" strokeLinejoin="round">{t}</text>;
const Cross: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-110,-110 L110,110 M110,-110 L-110,110" stroke={K.ink} strokeWidth={46} strokeLinecap="round" /><path d="M-110,-110 L110,110 M110,-110 L-110,110" stroke={K.red} strokeWidth={28} strokeLinecap="round" /></g>;
const Badge: React.FC<{x: number; y: number; t: string; c: string; rot?: number; s?: number}> = ({x, y, t, c, rot = 0, s = 1}) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <rect x={-t.length * 30 - 40} y={-70} width={t.length * 60 + 80} height={140} rx={26} fill={c} stroke={K.ink} strokeWidth={10} />
  <text y={34} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={96} fill="#FFFFFF" stroke={K.ink} strokeWidth={12} paintOrder="stroke">{t}</text></g>;

export const Kz02Thumb: React.FC<{v: 'A' | 'B' | 'C'}> = ({v}) => {
  loadFonts();
  return <AbsoluteFill style={{backgroundColor: K.ink}}>
    <svg width={1280} height={720} viewBox="0 0 1920 1080"><SetDefs /><Defs />
      {v === 'A' && <g>
        <Burst c1="#FFD23F" c2="#FFE787" />
        <Latte x={1460} y={560} s={2.3} steam={false} /><Cross x={1460} y={460} s={1.6} />
        <Pp w="aidosH" x={600} y={560 + 836 * 1.5} s={1.5} e="shock" g={0.6} pose={{la: 75, le: 5, lg: 'point'}} />
        <T t="30 КҮН" x={70} y={900} size={180} anchor="start" rot={-3} c={K.yel} />
        <T t="0 ₸ ЖҰМСАМАДЫМ" x={80} y={1040} size={110} anchor="start" rot={-3} />
      </g>}
      {v === 'B' && <g>
        <rect width={960} height={1080} fill="#E5484D" /><rect x={960} width={960} height={1080} fill="#2BB673" />
        <path d="M930,0 L1000,180 L940,330 L1010,520 L930,700 L1000,880 L950,1080 L990,1080 L1040,880 L970,700 L1050,520 L980,330 L1040,180 L970,0Z" fill={K.ink} />
        <Latte x={250} y={760} s={1.1} steam={false} /><Latte x={720} y={800} s={0.9} steam={false} />
        <Pp w="aidos" x={480} y={560 + 836 * 1.35} s={1.35} e="cry" g={0.3} />
        <Pp w="aidosH" x={1440} y={560 + 836 * 1.35} s={1.35} e="happy" g={-0.3} pose={{la: 150, le: 20, lg: 'fist', ra: 150, re: 20, rg: 'fist'}} />
        <T t="−230 000 ₸" x={480} y={170} size={120} rot={-3} />
        <T t="+192 000 ₸" x={1440} y={170} size={120} c={K.yel} rot={3} />
        <T t="БІР АЙ — 0 ₸" x={960} y={1040} size={130} c={K.yel} />
      </g>}
      {v === 'C' && <g>
        <Burst c1="#E85D9E" c2="#F28DBC" />
        <Headphones x={1450} y={560} s={2.6} c="#3C7BD9" />
        <Badge x={1450} y={240} t="−70%" c={K.red} rot={6} />
        <Pp w="aidosH" x={600} y={560 + 836 * 1.5} s={1.5} e="worried" g={0.6} pose={{ra: 40, re: -100, rg: 'hold', rItem: 'phone'}} />
        <T t="ШЫДАЙМЫН" x={70} y={900} size={150} anchor="start" rot={-3} c={K.yel} />
        <T t="БА?" x={80} y={1040} size={130} anchor="start" rot={-3} />
      </g>}
    </svg>
  </AbsoluteFill>;
};
