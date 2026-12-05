import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Camera} from '../lib/Camera';
import {Defs, Toon, Look, Pose, Expr, Head} from '../kz/toon';
import {SetDefs, Vig} from '../kz/sets';
import {Day, Logo, F, K} from '../kz/ui';
import {CAST, SKIN} from '../kz/cast';
import {lerp} from '../lib/util';

export type Who = keyof typeof CAST | 'granny' | 'worker' | 'friend';
export const LOOK = (w: Who): Look => w === 'granny' ? {...CAST.kulan.L, scarfC: '#BFD3EA', skin: SKIN.warm, vest: '#4A2E2E'}
  : w === 'worker' ? {sex: 'm', skin: SKIN.tan, hair: 'short', hairC: '#222222', top: '#E08A2E', topKind: 'hoodie', bottom: '#3A3F4C', bottomKind: 'trousers', shoes: '#2A2626', stubble: true}
  : w === 'friend' ? {sex: 'm', skin: SKIN.warm, hair: 'side', hairC: '#1E1A18', top: '#2F2F3A', topKind: 'jacket', top2: '#C9705A', bottom: '#2E3F63', bottomKind: 'jeans', shoes: '#F0EEE8', stubble: true}
  : CAST[w].L;
export const POSE: Record<string, Pose> = {
  idle: {}, phoneUp: {ra: 40, re: -120, rg: 'hold', rItem: 'phone'}, point: {la: 75, le: 5, lg: 'point'}, think: {ra: 14, re: 150, rg: 'relaxed', la: 15, le: 100},
  wave: {la: 150, le: 20, lg: 'wave'}, open: {la: 40, le: 25, lg: 'open', ra: 40, re: 25, rg: 'open'}, fists: {ra: 20, re: 70, rg: 'fist', la: 20, le: 70, lg: 'fist'},
  book: {la: 10, le: 95, lg: 'hold', lItem: 'notebook'}, stop: {la: 70, le: -20, lg: 'open'}, cross: {la: 15, le: 100, lg: 'relaxed', ra: 15, re: 100, rg: 'relaxed'},
  count: {la: 30, le: -110, lg: 'count3'}, cup: {la: 12, le: 95, lg: 'hold', lItem: 'cup'},
};
/** кейіпкер: s — масштаб, y — еден */
export const P: React.FC<{w: Who; x: number; y?: number; s?: number; pose?: keyof typeof POSE | Pose; e?: Expr; g?: number; flip?: boolean; talk?: boolean; inAt?: number; e2?: Expr; e2At?: number}> = ({w, x, y = 1000, s = 0.75, pose = 'idle', e = 'neutral', g = 0, flip, talk, inAt, e2, e2At = 0}) => {
  const f = useCurrentFrame(); const dx = inAt !== undefined ? lerp(f, inAt, inAt + 16, (x < 960 ? -1 : 1) * 700, 0) : 0;
  return <Toon L={LOOK(w)} x={x + dx} y={y} s={s} pose={typeof pose === 'string' ? POSE[pose] : pose} expr={e2 && f >= e2At ? e2 : e} gaze={g} flip={flip} talk={talk} seed={x} />;
};
/** ірі план: тек бас пен иық */
export const Close: React.FC<{w: Who; x?: number; e?: Expr; g?: number; s?: number; talk?: boolean; e2?: Expr; e2At?: number}> = ({w, x = 960, e = 'neutral', g = 0, s = 1.9, talk, e2, e2At = 0}) =>
  <P w={w} x={x} y={560 + 836 * s} s={s} e={e} g={g} talk={talk} e2={e2} e2At={e2At} />;
export const Scene: React.FC<{day?: number; children: React.ReactNode; z?: [number, number]; focus?: [number, number]; focus2?: [number, number]; shake?: number[]; hud?: boolean}> = ({day, children, z = [1, 1.05], focus, focus2, shake, hud = true}) => <g>
  <SetDefs /><Defs />
  <Camera z={z} focus={focus} focus2={focus2} shake={shake}>{children}</Camera>
  <Vig />
  {hud && day !== undefined && day >= 0 && <Day n={day} />}{hud && <Logo />}
</g>;
export const Think: React.FC<{t: string; x: number; y: number; at?: number}> = ({t, x, y, at = 8}) => { const f = useCurrentFrame(); const k = lerp(f, at, at + 10, 0, 1); const w = t.length * 24 + 80;
  return <g opacity={k} transform={`translate(${x},${y})`}><ellipse cx={0} cy={0} rx={w / 2 + 30} ry={90} fill="#FFFFFF" stroke={K.ink} strokeWidth={5} />
    <circle cx={-w / 2 + 10} cy={110} r={20} fill="#FFF" stroke={K.ink} strokeWidth={4} /><circle cx={-w / 2 - 20} cy={150} r={12} fill="#FFF" stroke={K.ink} strokeWidth={4} />
    <text textAnchor="middle" y={14} fontFamily={F} fontWeight={900} fontSize={40} fill={K.ink}>{t}</text></g>; };
export const Paper: React.FC<{title: string; rows: string[]; at?: number; step?: number; x?: number; y?: number; rot?: number; s?: number}> = ({title, rows, at = 8, step = 14, x = 1300, y = 520, rot = 3, s = 1}) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}><rect x={-300} y={-360} width={600} height={720} rx={10} fill="#FBF6E8" stroke={K.ink} strokeWidth={6} />
    {[...Array(12)].map((_, i) => <path key={i} d={`M-270,${-250 + i * 52} h540`} stroke="#B8C8E6" strokeWidth={2} />)}
    <text x={0} y={-290} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill={K.ink}>{title}</text>
    {rows.map((r, i) => <text key={i} x={-260} y={-210 + i * 104} fontFamily={F} fontWeight={800} fontSize={38} fill="#2A3A7A" opacity={lerp(f, at + i * step, at + i * step + 8, 0, 1)}>{r}</text>)}
  </g>;
};
export {Head};
