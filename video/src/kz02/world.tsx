import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Toon, Head, Look, Pose, Expr, pedal, mix} from '../kz/toon';
import {SKIN, CAST} from '../kz/cast';
import {F, K} from '../kz/ui';
// kz02 әлемі: ашық түсті Алматы (DDD сияқты жарқын фондар), қозғалатын көліктер, жүретін кейіпкерлер.
const INK = '#1B1D29'; const S = 4;
const Grain: React.FC = () => <rect width={1920} height={1080} fill="url(#kzGrain)" opacity={0.04} />;
const wrap = (x: number, W: number) => ((x % W) + W) % W;

// ---------- кейіпкерлер ----------
export const C2: Record<string, Look> = {
  aidos: {sex: 'm', skin: SKIN.mid, hair: 'side', hairC: '#1B1714', top: '#3C7BD9', topKind: 'shirt', bottom: '#2B3448', bottomKind: 'trousers', shoes: '#3A2A22'},
  aidosH: {sex: 'm', skin: SKIN.mid, hair: 'side', hairC: '#1B1714', top: '#F2A93B', topKind: 'hoodie', bottom: '#2E3F63', bottomKind: 'jeans', shoes: '#F0EEE8'},
  zhansaya: {sex: 'f', skin: SKIN.light, hair: 'long', hairC: '#2A1A14', earrings: true, top: '#F0B8C8', topKind: 'blouse', bottom: '#F4EFE6', bottomKind: 'trousers', shoes: '#C9705A'},
  gulnar: {sex: 'f', skin: SKIN.warm, hair: 'scarf', hairC: '#6A5A50', scarfC: '#E85D75', old: true, build: 1.1, tall: 0.95, top: '#7A3B6E', topKind: 'dress', bottom: '#7A3B6E', bottomKind: 'dressLong', vest: '#2A2430', shoes: '#2A2626'},
  timur: {sex: 'm', skin: SKIN.warm, hair: 'messy', hairC: '#231A15', stubble: true, top: '#E5484D', topKind: 'tee', bottom: '#3A4A6A', bottomKind: 'jeans', shoes: '#F4F1EA'},
  madina: {sex: 'f', skin: SKIN.light, hair: 'bun', hairC: '#3A2418', earrings: true, top: '#F5EEDC', topKind: 'shirt', apron: '#6B4A32', bottom: '#2C2C34', bottomKind: 'trousers', shoes: '#1E1E24'},
  dauren: {...CAST.bauyrzhan.L, top: '#B9D7A8', apron: '#2F6E5A'},
  boss: {sex: 'm', skin: SKIN.light, hair: 'short', hairC: '#55504C', glasses: true, build: 1.1, belly: 0.6, top: '#2E3550', top2: '#FFFFFF', topKind: 'blazer', bottom: '#2E3550', bottomKind: 'trousers', shoes: '#15161C'},
  colleague: {sex: 'f', skin: SKIN.mid, hair: 'pony', hairC: '#1E1612', top: '#7FC8A9', topKind: 'blouse', bottom: '#33363F', bottomKind: 'skirt', shoes: '#1E1E24'},
  doctor: {sex: 'f', skin: SKIN.light, hair: 'bun', hairC: '#2A1C16', glasses: true, top: '#F7FBFF', topKind: 'blazer', top2: '#5AC8C8', bottom: '#5AC8C8', bottomKind: 'trousers', shoes: '#F4F1EA', badge: true},
  egerbek: CAST.egerbek.L,
};
export type W2 = keyof typeof C2;
/** кейіпкер: walk — қадам циклі (кадр), from→to — x бойынша жүру (кадрлар at..at+dur) */
export const Pp: React.FC<{w: W2; x: number; y?: number; s?: number; pose?: Pose; e?: Expr; g?: number; flip?: boolean; talk?: boolean; walk?: number; run?: boolean; to?: number; at?: number; dur?: number; e2?: Expr; e2At?: number}> =
  ({w, x, y = 960, s = 0.62, pose, e = 'neutral', g = 0, flip, talk, walk, run, to, at = 0, dur = 90, e2, e2At = 0}) => {
    const f = useCurrentFrame();
    const k = to === undefined ? 0 : Math.max(0, Math.min(1, (f - at) / dur));
    const moving = to !== undefined && f >= at && f <= at + dur;
    const X = to === undefined ? x : x + (to - x) * k;
    const fl = flip ?? (to !== undefined && to < x);
    return <Toon L={C2[w]} x={X} y={y} s={s} pose={pose} expr={e2 && f >= e2At ? e2 : e} gaze={g} flip={fl} talk={talk} seed={Math.round(x)} walk={moving || (walk && to === undefined) ? (walk ?? (run ? 14 : 22)) : undefined} run={run} />;
  };
/** ірі план */
export const Cl: React.FC<{w: W2; x?: number; e?: Expr; g?: number; s?: number; talk?: boolean; pose?: Pose; e2?: Expr; e2At?: number}> = ({w, x = 960, e = 'neutral', g = 0, s = 1.9, talk, pose, e2, e2At}) =>
  <Pp w={w} x={x} y={560 + 836 * s} s={s} e={e} g={g} talk={talk} pose={pose} e2={e2} e2At={e2At} />;

// ---------- фон элементтері ----------
const Mountains: React.FC<{sx?: number; y?: number; c?: string}> = ({sx = 0, y = 520, c = '#7FA7D8'}) => { const W = 1400, o = wrap(sx * 0.08, W);
  return <g>{[-1, 0, 1, 2].map((i) => { const x = i * W - o; return <g key={i}>
    <path d={`M${x},${y} L${x + 260},${y - 300} L${x + 420},${y - 180} L${x + 640},${y - 360} L${x + 900},${y - 140} L${x + 1100},${y - 290} L${x + 1400},${y}Z`} fill={c} />
    <path d={`M${x + 200},${y - 230} L${x + 260},${y - 300} L${x + 320},${y - 236} L${x + 290},${y - 214} L${x + 260},${y - 240}Z M${x + 560},${y - 270} L${x + 640},${y - 360} L${x + 720},${y - 276} L${x + 680},${y - 252} L${x + 640},${y - 280} L${x + 600},${y - 250}Z M${x + 1040},${y - 220} L${x + 1100},${y - 290} L${x + 1160},${y - 226} L${x + 1100},${y - 236}Z`} fill="#FFFFFF" />
  </g>; })}</g>; };
const Sky: React.FC<{c1?: string; c2?: string; sun?: boolean}> = ({c1 = '#7CCBFF', c2 = '#DDF3FF', sun = true}) => <g>
  <defs><linearGradient id="k2sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
  <rect width={1920} height={1080} fill="url(#k2sky)" />
  {sun && <g><circle cx={1640} cy={150} r={90} fill="#FFE27A" /><circle cx={1640} cy={150} r={130} fill="#FFE27A" opacity={0.25} /></g>}
  {[[300, 140], [900, 90], [1300, 210]].map(([x, y], i) => <g key={i} opacity={0.95}><ellipse cx={x} cy={y} rx={110} ry={34} fill="#FFF" /><ellipse cx={x - 50} cy={y - 18} rx={60} ry={34} fill="#FFF" /><ellipse cx={x + 40} cy={y - 24} rx={70} ry={40} fill="#FFF" /></g>)}
</g>;
const Tree: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#4FB05A'}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-12} y={-200} width={24} height={200} fill="#7A5236" stroke={INK} strokeWidth={3} />
  <circle cx={0} cy={-240} r={100} fill={c} stroke={INK} strokeWidth={S} /><circle cx={-50} cy={-270} r={50} fill={mix(c, '#FFFFFF', 0.2)} /><circle cx={40} cy={-200} r={36} fill={mix(c, INK, 0.15)} />
</g>;
const SHOPS: {t: string; c: string; w: string}[] = [
  {t: 'КОФЕХАНА', c: '#C8743A', w: '#FFE2B0'}, {t: 'ФАСТФУД', c: '#E5484D', w: '#FFF1B8'}, {t: 'НАУБАЙХАНА', c: '#E9A23B', w: '#FFF3D6'},
  {t: 'ДҮКЕН', c: '#2BB673', w: '#E8FFF2'}, {t: 'ГҮЛДЕР', c: '#E85D9E', w: '#FFE6F2'}, {t: 'ДӘРІХАНА', c: '#14B8A6', w: '#E6FFFB'},
];
const Shopfront: React.FC<{x: number; i: number; glow?: boolean}> = ({x, i, glow}) => { const sh = SHOPS[i % SHOPS.length]; const bc = ['#F3D9B1', '#E9C8C8', '#CFE3F2', '#F2E6A8', '#D7EBCF', '#EBD3F0'][i % 6];
  return <g transform={`translate(${x},0)`}>
    <rect x={0} y={260} width={460} height={600} fill={bc} stroke={INK} strokeWidth={S} />
    {[0, 1, 2].map((k) => <rect key={k} x={40 + k * 140} y={300} width={100} height={120} fill="#9FD4F2" stroke={INK} strokeWidth={3} />)}
    <rect x={20} y={470} width={420} height={70} rx={8} fill={sh.c} stroke={INK} strokeWidth={S} />
    <text x={230} y={520} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={42} fill="#FFF">{sh.t}</text>
    <path d={`M10,540 L450,540 L430,590 L30,590Z`} fill={mix(sh.c, '#FFFFFF', 0.25)} stroke={INK} strokeWidth={3} />
    {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${30 + k * 70},540 l0,50`} stroke="#FFFFFF" strokeWidth={10} opacity={0.6} />)}
    <rect x={40} y={610} width={240} height={250} fill={sh.w} stroke={INK} strokeWidth={S} />
    {glow && <rect x={40} y={610} width={240} height={250} fill="#FFD27A" opacity={0.5} />}
    <rect x={310} y={620} width={120} height={240} fill={mix(bc, INK, 0.25)} stroke={INK} strokeWidth={S} /><circle cx={330} cy={740} r={6} fill="#E9C86A" />
  </g>; };
/** Алматы көшесі. sx — камера жылжуы (px, параллакс), rain, traffic — кептеліс */
export const Street: React.FC<{sx?: number; rain?: boolean; glow?: boolean; evening?: boolean; noRoad?: boolean}> = ({sx = 0, rain, glow, evening}) => {
  const f = useCurrentFrame(); const W = 2760; const o = wrap(sx, W); const o2 = wrap(sx * 0.4, 1600);
  return <g>
    <Sky c1={rain ? '#8EA2B8' : evening ? '#F59E6B' : '#7CCBFF'} c2={rain ? '#C9D3DE' : evening ? '#FFE0B0' : '#DDF3FF'} sun={!rain} />
    <Mountains sx={sx} y={560} c={rain ? '#8C9BB0' : '#86ACDD'} />
    {[-1, 0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 1600 - o2},0)`}>
      {[[0, 220, '#B9C8E8'], [300, 150, '#C9D6EE'], [620, 260, '#AFC0E2'], [920, 180, '#C4D2EC'], [1240, 230, '#B5C5E6']].map(([x, h, c], k) =>
        <g key={k}><rect x={x as number} y={560 - (h as number) * 1.4} width={260} height={(h as number) * 1.4 + 300} fill={c as string} />
          {[...Array(5)].map((_, r) => [0, 1, 2].map((q) => <rect key={`${r}${q}`} x={(x as number) + 30 + q * 76} y={600 - (h as number) * 1.4 + r * 70} width={40} height={40} fill="#FFFFFF" opacity={0.55} />))}</g>)}
    </g>)}
    {[-1, 0, 1, 2].map((i) => <g key={'s' + i} transform={`translate(${i * W - o},0)`}>
      {[0, 1, 2, 3, 4, 5].map((k) => <Shopfront key={k} x={k * 460} i={k} glow={glow || evening} />)}
      {[230, 1150, 2070].map((x) => <Tree key={x} x={x + 230} y={880} s={0.9} />)}
      {[700, 1600, 2500].map((x) => <g key={'l' + x}><rect x={x - 6} y={520} width={12} height={360} fill="#3A4256" /><path d={`M${x},530 q40,-10 60,10`} stroke="#3A4256" strokeWidth={10} fill="none" /><ellipse cx={x + 62} cy={546} rx={20} ry={10} fill={evening ? '#FFE27A' : '#DDE3EC'} /></g>)}
    </g>)}
    <rect x={0} y={860} width={1920} height={70} fill="#D9D4CB" stroke={INK} strokeWidth={3} />
    {[...Array(14)].map((_, i) => <path key={i} d={`M${i * 160 - wrap(sx, 160)},860 v70`} stroke="#BDB7AC" strokeWidth={3} />)}
    <rect x={0} y={930} width={1920} height={16} fill="#9A958C" />
    <rect x={0} y={946} width={1920} height={134} fill="#5B5F6B" />
    {[...Array(9)].map((_, i) => <rect key={'d' + i} x={i * 260 - wrap(sx * 1.0, 260)} y={1008} width={130} height={12} fill="#F4F1EA" />)}
    {rain && [...Array(90)].map((_, i) => { const x = (i * 211) % 1920, y = ((i * 97) + f * 38) % 1150 - 60; return <path key={'r' + i} d={`M${x},${y} l-10,40`} stroke="#E8F2FF" strokeWidth={3} opacity={0.7} />; })}
    {rain && <rect width={1920} height={1080} fill="#40506A" opacity={0.12} />}
    {evening && <rect width={1920} height={1080} fill="#FF8A3D" opacity={0.08} />}
    <Grain />
  </g>;
};

// ---------- көліктер ----------
const Wheel: React.FC<{x: number; y: number; r: number; a: number}> = ({x, y, r, a}) => <g transform={`translate(${x},${y}) rotate(${a})`}>
  <circle r={r} fill="#22232B" stroke={INK} strokeWidth={S} /><circle r={r * 0.55} fill="#C9CED8" stroke={INK} strokeWidth={3} />
  {[0, 72, 144, 216, 288].map((k) => <path key={k} d={`M0,0 L${Math.cos(k * Math.PI / 180) * r * 0.5},${Math.sin(k * Math.PI / 180) * r * 0.5}`} stroke="#8A909C" strokeWidth={5} />)}<circle r={6} fill="#555" />
</g>;
/** көлік (бүйірінен). y — дөңгелектің астыңғы нүктесі. driver — терезедегі бас. speed — дөңгелек айналу (px/кадр) */
export const Car: React.FC<{x: number; y?: number; c?: string; s?: number; driver?: Look; de?: Expr; speed?: number; taxi?: boolean; flip?: boolean; bounce?: boolean}> = ({x, y = 1040, c = '#E5484D', s = 1, driver, de = 'neutral', speed = 0, taxi, flip, bounce}) => {
  const f = useCurrentFrame(); const a = (f * speed / 46) * 57.3; const bz = bounce || speed ? Math.sin(f * 0.6) * 2 : 0;
  return <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <ellipse cx={0} cy={4} rx={260} ry={14} fill="#000" opacity={0.2} />
    <g transform={`translate(0,${bz})`}>
      <path d="M-250,-50 L-250,-110 Q-246,-130 -220,-134 L-140,-140 L-80,-210 Q-70,-220 -50,-220 L90,-220 Q110,-220 124,-206 L190,-140 L236,-132 Q256,-126 258,-104 L260,-50 Q256,-36 240,-36 L-236,-36 Q-250,-36 -250,-50Z" fill={c} stroke={INK} strokeWidth={S} />
      <path d="M-124,-140 L-74,-200 L0,-200 L0,-140Z" fill="#BFE6FF" stroke={INK} strokeWidth={3} />
      <path d="M14,-140 L14,-200 L94,-200 Q104,-200 112,-192 L162,-140Z" fill="#BFE6FF" stroke={INK} strokeWidth={3} />
      {driver && <g><clipPath id={`win${Math.round(x)}`}><path d="M14,-140 L14,-200 L94,-200 Q104,-200 112,-192 L162,-140Z" /></clipPath>
        <g clipPath={`url(#win${Math.round(x)})`}><g transform="translate(78,-158) scale(0.2)"><Head L={driver} expr={de} gaze={0.6} /></g></g></g>}
      <path d="M-124,-140 L-74,-200 L0,-200 L0,-140Z M14,-140 L14,-200 L94,-200 Q104,-200 112,-192 L162,-140Z" fill="#FFFFFF" opacity={0.18} />
      <path d="M0,-140 L0,-40 M-230,-100 h470" stroke={mix(c, INK, 0.4)} strokeWidth={3} />
      <rect x={236} y={-112} width={22} height={16} rx={4} fill="#FFF3B0" stroke={INK} strokeWidth={2} /><rect x={-252} y={-110} width={14} height={18} rx={3} fill="#FF6B6B" stroke={INK} strokeWidth={2} />
      {taxi && <g><rect x={-30} y={-252} width={90} height={32} rx={6} fill="#FFD23F" stroke={INK} strokeWidth={3} /><text x={15} y={-228} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={20} fill={INK}>TAXI</text>
        {[...Array(8)].map((_, i) => <rect key={i} x={-200 + i * 50} y={-86} width={25} height={14} fill={INK} opacity={i % 2 ? 0 : 0.8} />)}</g>}
    </g>
    <Wheel x={-150} y={-46} r={46} a={a} /><Wheel x={160} y={-46} r={46} a={a} />
  </g>;
};
/** автобус */
export const Bus: React.FC<{x: number; y?: number; c?: string; speed?: number; n?: string}> = ({x, y = 1040, c = '#2BB673', speed = 0, n = '92'}) => {
  const f = useCurrentFrame(); const a = (f * speed / 50) * 57.3;
  return <g transform={`translate(${x},${y})`}>
    <ellipse cx={0} cy={4} rx={420} ry={16} fill="#000" opacity={0.2} />
    <rect x={-420} y={-330} width={840} height={290} rx={30} fill={c} stroke={INK} strokeWidth={S} />
    {[...Array(6)].map((_, i) => <rect key={i} x={-390 + i * 126} y={-300} width={104} height={110} rx={10} fill="#BFE6FF" stroke={INK} strokeWidth={3} />)}
    <rect x={-420} y={-170} width={840} height={20} fill="#FFFFFF" opacity={0.7} /><rect x={330} y={-372} width={80} height={44} rx={6} fill={INK} /><text x={370} y={-338} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={32} fill="#FFD23F">{n}</text>
    <Wheel x={-260} y={-50} r={52} a={a} /><Wheel x={260} y={-50} r={52} a={a} />
  </g>;
};
/** велосипед + шабандоз (бүйірінен, шабандоз алдыңғы ракурста — мультфильм тәсілі) */
export const Bike: React.FC<{x: number; y?: number; s?: number; rider?: Look; e?: Expr; speed?: number; flip?: boolean}> = ({x, y = 1000, s = 1, rider, e = 'happy', speed = 8, flip}) => {
  const f = useCurrentFrame(); const a = (f * speed / 70) * 57.3; const t = (f * speed / 70) / (Math.PI * 2);
  const fr = '#1E88E5';
  return <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <ellipse cx={0} cy={4} rx={200} ry={12} fill="#000" opacity={0.18} />
    {[-130, 130].map((wx) => <g key={wx} transform={`translate(${wx},-74) rotate(${a})`}><circle r={74} fill="none" stroke={INK} strokeWidth={10} /><circle r={70} fill="none" stroke="#3A3A44" strokeWidth={4} />
      {[0, 30, 60, 90, 120, 150].map((k) => <path key={k} d={`M${Math.cos(k * Math.PI / 180) * 68},${Math.sin(k * Math.PI / 180) * 68} L${-Math.cos(k * Math.PI / 180) * 68},${-Math.sin(k * Math.PI / 180) * 68}`} stroke="#9AA0AC" strokeWidth={2} />)}</g>)}
    {rider && <g transform="translate(-10,-60) scale(0.36)"><Toon L={rider} x={0} y={0} s={1} pose={pedal(t)} expr={e} gaze={0.5} /></g>}
    <path d="M-130,-74 L-20,-74 L60,-190 L-40,-190 Z M-20,-74 L-60,-210 M60,-190 L130,-74 M60,-190 L74,-240" stroke={fr} strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M74,-240 l36,-10" stroke={INK} strokeWidth={12} strokeLinecap="round" /><path d="M-90,-216 l60,0" stroke={INK} strokeWidth={16} strokeLinecap="round" />
    <circle cx={-20} cy={-74} r={18} fill="#3A3A44" />
  </g>;
};

// ---------- интерьерлер ----------
const Window: React.FC<{x: number; y: number; w: number; h: number; mt?: boolean; night?: boolean}> = ({x, y, w, h, mt = true, night}) => <g>
  <rect x={x} y={y} width={w} height={h} fill={night ? '#1B2A52' : '#A8DEFF'} stroke="#FFFFFF" strokeWidth={18} />
  {mt && !night && <path d={`M${x},${y + h * 0.75} L${x + w * 0.25},${y + h * 0.35} L${x + w * 0.4},${y + h * 0.55} L${x + w * 0.62},${y + h * 0.25} L${x + w},${y + h * 0.7} L${x + w},${y + h} L${x},${y + h}Z`} fill="#8FB2E0" />}
  {mt && !night && <path d={`M${x + w * 0.56},${y + h * 0.33} L${x + w * 0.62},${y + h * 0.25} L${x + w * 0.68},${y + h * 0.34}Z`} fill="#FFF" />}
  {night && <circle cx={x + w * 0.72} cy={y + h * 0.3} r={30} fill="#F6E7B4" />}
  <path d={`M${x + w / 2},${y} v${h}`} stroke="#FFFFFF" strokeWidth={12} />
  <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={S} />
</g>;
/** тоңазытқыш: open, fill 0..1 */
export const Fridge: React.FC<{x: number; y?: number; open?: boolean; fill?: number; s?: number}> = ({x, y = 900, open, fill = 1, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-130} y={-620} width={260} height={620} rx={18} fill="#F4F7FA" stroke={INK} strokeWidth={S} />
  <path d="M-130,-400 h260" stroke={INK} strokeWidth={3} />
  {open ? <g>
    <rect x={-114} y={-604} width={228} height={590} fill="#EAF6FF" stroke={INK} strokeWidth={3} /><rect x={-114} y={-604} width={228} height={590} fill="#FFF7C8" opacity={0.5} />
    {[-480, -340, -200].map((sy) => <rect key={sy} x={-114} y={sy} width={228} height={8} fill="#BFD6E6" />)}
    {fill > 0.6 && <g><rect x={-90} y={-560} width={50} height={80} rx={8} fill="#F4F4F4" stroke={INK} strokeWidth={3} /><circle cx={20} cy={-512} r={30} fill="#E5484D" stroke={INK} strokeWidth={3} /><rect x={-90} y={-420} width={120} height={76} rx={10} fill="#E9A23B" stroke={INK} strokeWidth={3} /><circle cx={70} cy={-380} r={28} fill="#7BC043" stroke={INK} strokeWidth={3} /></g>}
    <rect x={-100} y={-270} width={70} height={60} rx={6} fill="#FFE27A" stroke={INK} strokeWidth={3} />
    {[0, 1].map((k) => <ellipse key={k} cx={20 + k * 40} cy={-226} rx={16} ry={20} fill="#FFF8EA" stroke={INK} strokeWidth={3} />)}
    <circle cx={-40} cy={-90} r={30} fill="#E8C66A" stroke={INK} strokeWidth={3} />
    <path d="M130,-620 L250,-580 L250,-40 L130,0Z" fill="#E4EAF0" stroke={INK} strokeWidth={S} />
  </g> : <g><rect x={90} y={-560} width={12} height={110} rx={5} fill="#B8C2CC" /><rect x={90} y={-360} width={12} height={140} rx={5} fill="#B8C2CC" />
    <rect x={-80} y={-560} width={60} height={46} fill="#FFD23F" stroke={INK} strokeWidth={2} transform="rotate(-6 -50 -540)" /></g>}
</g>;
/** шкаф: open болса — дәндер */
export const Cupboard: React.FC<{x: number; y: number; open?: boolean}> = ({x, y, open}) => <g transform={`translate(${x},${y})`}>
  <rect x={0} y={0} width={420} height={260} rx={8} fill="#F2C14E" stroke={INK} strokeWidth={S} />
  {open ? <g><rect x={14} y={14} width={392} height={232} fill="#FFF3D6" stroke={INK} strokeWidth={3} /><path d="M14,130 h392" stroke="#C9A86A" strokeWidth={6} />
    {[['КҮРІШ', '#FFFFFF'], ['МАКАРОН', '#F7D774'], ['ҚАРАҚҰМЫҚ', '#B57B4E']].map(([t, c], i) => <g key={i}><rect x={30 + i * 124} y={40} width={100} height={84} rx={10} fill={c} stroke={INK} strokeWidth={3} /><text x={80 + i * 124} y={92} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={i === 2 ? 13 : 17} fill={INK}>{t}</text></g>)}
    {[0, 1, 2, 3].map((i) => <g key={'c' + i}><rect x={34 + i * 92} y={160} width={66} height={76} rx={6} fill="#C9CED8" stroke={INK} strokeWidth={3} /><rect x={34 + i * 92} y={180} width={66} height={34} fill={['#E5484D', '#2BB673', '#3C7BD9', '#E9A23B'][i]} /></g>)}</g>
    : <g>{[0, 1].map((k) => <g key={k}><rect x={14 + k * 200} y={14} width={192} height={232} rx={4} fill="#F6CD62" stroke={INK} strokeWidth={3} /><rect x={k ? 230 : 180} y={110} width={10} height={44} rx={4} fill={INK} /></g>)}</g>}
</g>;
/** пәтер: kitchen | hall | bedroom (night) */
export const Flat: React.FC<{room?: 'kitchen' | 'hall' | 'bedroom'; fridgeOpen?: boolean; fill?: number; cupOpen?: boolean; night?: boolean; party?: boolean}> = ({room = 'kitchen', fridgeOpen, fill = 1, cupOpen, night, party}) => <g>
  <rect width={1920} height={1080} fill={night ? '#2C3560' : room === 'bedroom' ? '#CFE0F5' : '#BEE8DA'} />
  {room !== 'bedroom' && [...Array(24)].map((_, i) => <path key={i} d={`M${i * 80},0 v640`} stroke="#FFFFFF" strokeWidth={2} opacity={0.25} />)}
  <rect x={0} y={640} width={1920} height={440} fill={night ? '#3A3048' : '#E0B98A'} />
  {[...Array(12)].map((_, i) => <path key={'f' + i} d={`M${i * 170 + 40},640 l-120,440`} stroke="#C99A68" strokeWidth={3} opacity={night ? 0.2 : 0.6} />)}
  {room === 'kitchen' && <g>
    <Window x={1180} y={120} w={480} h={360} night={night} />
    <Cupboard x={160} y={110} open={cupOpen} />
    <rect x={120} y={560} width={760} height={34} fill="#F4EFE6" stroke={INK} strokeWidth={S} /><rect x={120} y={594} width={760} height={300} fill="#F2C14E" stroke={INK} strokeWidth={S} />
    {[0, 1, 2].map((k) => <rect key={k} x={140 + k * 250} y={614} width={230} height={260} rx={4} fill="#F6CD62" stroke={INK} strokeWidth={2} />)}
    <g transform="translate(330,560)"><rect x={-80} y={-14} width={160} height={14} rx={4} fill="#3A3A44" /><ellipse cx={40} cy={-20} rx={50} ry={10} fill="#555" /></g>
    <Fridge x={1000} y={900} open={fridgeOpen} fill={fill} s={0.95} />
    <rect x={1260} y={740} width={520} height={24} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={S} /><rect x={1290} y={764} width={16} height={170} fill="#B8C2CC" /><rect x={1730} y={764} width={16} height={170} fill="#B8C2CC" />
    <path d="M1250,740 l20,40 h500 l20,-40" fill="#FF7A1A" opacity={0.9} />
  </g>}
  {room === 'hall' && <g>
    <rect x={760} y={160} width={400} height={740} rx={8} fill="#B07A4E" stroke={INK} strokeWidth={S} /><circle cx={1110} cy={540} r={14} fill="#E9C86A" stroke={INK} strokeWidth={3} />
    <rect x={260} y={560} width={360} height={120} fill="#E9E2D2" stroke={INK} strokeWidth={S} />
    {[0, 1, 2].map((k) => <ellipse key={k} cx={320 + k * 120} cy={672} rx={44} ry={16} fill={['#3A2A22', '#F0EEE8', '#C9705A'][k]} stroke={INK} strokeWidth={3} />)}
    <rect x={1300} y={200} width={300} height={400} rx={150} fill="#DFF4FF" stroke={INK} strokeWidth={S} />
  </g>}
  {room === 'bedroom' && <g>
    <Window x={1300} y={140} w={420} h={340} night={night} mt={!night} />
    <rect x={180} y={600} width={1040} height={200} rx={20} fill="#F4EFE6" stroke={INK} strokeWidth={S} /><rect x={180} y={560} width={300} height={90} rx={30} fill="#FFFFFF" stroke={INK} strokeWidth={S} />
    <path d="M400,620 Q800,560 1220,620 L1220,800 L400,800Z" fill={night ? '#5866A8' : '#7FB3E8'} stroke={INK} strokeWidth={S} />
    <rect x={140} y={420} width={40} height={400} rx={10} fill="#B07A4E" stroke={INK} strokeWidth={S} />
  </g>}
  {party && [...Array(18)].map((_, i) => <circle key={i} cx={(i * 137) % 1920} cy={60 + (i % 3) * 30} r={14} fill={['#FF7A1A', '#14B8A6', '#FFD23F', '#E85D9E'][i % 4]} />)}
  {night && <rect width={1920} height={1080} fill="#0A1030" opacity={0.3} />}
  <Grain />
</g>;
/** кофехана ішінде */
export const Cafe: React.FC = () => <g>
  <rect width={1920} height={1080} fill="#F6D9B0" />
  {[...Array(10)].map((_, i) => <rect key={i} x={i * 200} y={0} width={100} height={620} fill="#F0CC9C" />)}
  <rect x={120} y={90} width={700} height={300} rx={12} fill="#2E2A28" stroke={INK} strokeWidth={S} />
  <text x={470} y={150} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={42} fill="#FFE2B0">МӘЗІР</text>
  {[['ЛАТТЕ', '1 200 ₸'], ['КАПУЧИНО', '1 100 ₸'], ['РАФ', '1 500 ₸'], ['КРУАССАН', '900 ₸']].map(([a, b], i) => <g key={i}><text x={170} y={210 + i * 46} fontFamily={F} fontWeight={800} fontSize={32} fill="#FFFFFF">{a}</text><text x={770} y={210 + i * 46} textAnchor="end" fontFamily={F} fontWeight={800} fontSize={32} fill="#FFD23F">{b}</text></g>)}
  {[1100, 1350, 1600].map((x) => <g key={x}><path d={`M${x},0 v160`} stroke={INK} strokeWidth={3} /><path d={`M${x - 50},200 Q${x},120 ${x + 50},200Z`} fill="#2E2A28" stroke={INK} strokeWidth={3} /><circle cx={x} cy={210} r={16} fill="#FFE27A" /><circle cx={x} cy={230} r={60} fill="#FFE27A" opacity={0.2} /></g>)}
  <rect x={0} y={640} width={1920} height={440} fill="#A86B42" />
  <rect x={0} y={600} width={1920} height={60} fill="#E9E2D2" stroke={INK} strokeWidth={S} /><rect x={0} y={660} width={1920} height={260} fill="#6B4A32" stroke={INK} strokeWidth={S} />
  {[...Array(10)].map((_, i) => <path key={'p' + i} d={`M${i * 200 + 100},660 v260`} stroke="#5A3C28" strokeWidth={4} />)}
  <g transform="translate(1300,600)"><rect x={-120} y={-200} width={240} height={200} rx={14} fill="#C9CED8" stroke={INK} strokeWidth={S} /><rect x={-90} y={-170} width={180} height={60} rx={8} fill="#2E2A28" /><rect x={-60} y={-90} width={30} height={50} fill="#555" /><rect x={30} y={-90} width={30} height={50} fill="#555" /></g>
  <Grain />
</g>;
/** кеңсе: ашық, терезеден тау */
export const Office: React.FC = () => <g>
  <rect width={1920} height={1080} fill="#EAF2FB" />
  {[0, 1, 2].map((k) => <Window key={k} x={120 + k * 600} y={90} w={480} h={360} />)}
  <rect x={0} y={640} width={1920} height={440} fill="#B8C4D4" />
  {[[200, 1], [900, 0], [1600, 1]].map(([x, p], i) => <g key={i}><rect x={(x as number) - 260} y={700} width={520} height={30} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={S} />
    <rect x={(x as number) - 250} y={730} width={14} height={200} fill="#8A93A3" /><rect x={(x as number) + 236} y={730} width={14} height={200} fill="#8A93A3" />
    <rect x={(x as number) - 120} y={540} width={240} height={150} rx={10} fill="#2E3550" stroke={INK} strokeWidth={S} /><rect x={(x as number) - 104} y={554} width={208} height={122} fill={p ? '#9FD4F2' : '#C7F0E0'} /><rect x={(x as number) - 20} y={690} width={40} height={14} fill="#2E3550" />
    {[0, 1, 2].map((r) => <rect key={r} x={(x as number) - 90} y={570 + r * 30} width={120 + r * 20} height={12} fill="#FFFFFF" opacity={0.7} />)}
    <circle cx={(x as number) + 190} cy={680} r={8} fill="#2BB673" /><path d={`M${(x as number) + 170},700 q20,-60 40,0`} fill="#7BC043" stroke={INK} strokeWidth={2} /></g>)}
  <Grain />
</g>;
/** тау бөктері / саябақ */
export const Hills: React.FC<{sx?: number; park?: boolean}> = ({sx = 0, park}) => <g>
  <Sky />
  <Mountains sx={sx} y={640} c="#7DA3DA" />
  <path d="M0,700 Q300,560 700,660 T1400,620 T1920,660 L1920,1080 L0,1080Z" fill="#8FD16A" stroke={INK} strokeWidth={S} />
  <path d="M0,820 Q500,720 1000,800 T1920,780 L1920,1080 L0,1080Z" fill="#6DBE52" />
  {park ? [200, 600, 1500, 1800].map((x) => <Tree key={x} x={x} y={860} s={0.9} />) : [180, 1720].map((x) => <g key={x}>{[0, 1, 2].map((k) => <path key={k} d={`M${x + k * 50},${830 - k * 10} l-50,0 l50,-180 l50,180Z`} fill="#2F7D4A" stroke={INK} strokeWidth={3} />)}</g>)}
  {/* алыстағы қала */}
  {!park && <g opacity={0.55}>{[...Array(14)].map((_, i) => <rect key={i} x={560 + i * 60} y={640 - (i * 37) % 70} width={46} height={40 + (i * 37) % 70} fill="#9AA8C8" />)}</g>}
  <Grain />
</g>;
/** той залы */
export const Toi: React.FC = () => { const f = useCurrentFrame();
  return <g>
    <rect width={1920} height={1080} fill="#4A2A5E" />
    {[...Array(9)].map((_, i) => <path key={i} d={`M${i * 240},0 Q${i * 240 + 120},120 ${i * 240 + 240},0`} fill="none" stroke="#FFD23F" strokeWidth={6} opacity={0.6} />)}
    {[260, 1660].map((x) => <g key={x}><path d={`M${x},0 v110`} stroke="#E9C86A" strokeWidth={4} /><path d={`M${x - 80},150 Q${x},90 ${x + 80},150 L${x + 40},180 L${x - 40},180Z`} fill="#FFE9A8" stroke={INK} strokeWidth={3} />
      {[...Array(7)].map((_, k) => <circle key={k} cx={x - 70 + k * 23} cy={190 + (k % 2) * 14} r={7} fill="#FFFFFF" opacity={0.9} />)}</g>)}
    {[...Array(8)].map((_, i) => <circle key={'l' + i} cx={(i * 263 + f * 6) % 1920} cy={300 + (i % 3) * 70} r={70} fill={['#FF7A1A', '#14B8A6', '#E85D9E', '#FFD23F'][i % 4]} opacity={0.12} />)}
    <rect x={600} y={60} width={720} height={170} rx={20} fill="#6A3E82" stroke="#FFD23F" strokeWidth={8} />
    <text x={960} y={175} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={80} fill="#FFD23F">ҰЗАТУ ТОЙЫ</text>
    <rect x={0} y={700} width={1920} height={380} fill="#8A5AA0" />
    {[200, 1720].map((x) => <g key={x}><ellipse cx={x} cy={800} rx={170} ry={40} fill="#FFFFFF" stroke={INK} strokeWidth={S} /><rect x={x - 170} y={800} width={340} height={110} fill="#FFFFFF" stroke={INK} strokeWidth={S} />
      {[0, 1, 2].map((k) => <circle key={k} cx={x - 80 + k * 80} cy={790} r={20} fill={['#E5484D', '#FFD23F', '#7BC043'][k]} />)}</g>)}
    <Grain />
  </g>; };
/** тіс дәрігері */
export const Dentist: React.FC = () => <g>
  <rect width={1920} height={1080} fill="#E3F6F6" />
  <rect x={160} y={140} width={420} height={300} rx={12} fill="#2E3550" stroke={INK} strokeWidth={S} /><rect x={180} y={160} width={380} height={260} fill="#BFE6F2" opacity={0.9} />
  {[...Array(8)].map((_, i) => <path key={i} d={`M${220 + i * 42},230 q14,-30 28,0 l-4,90 q-10,14 -20,0Z`} fill="#FFFFFF" stroke="#7AA0B8" strokeWidth={3} />)}
  <circle cx={346} cy={260} r={26} fill="#E5484D" opacity={0.7} />
  <rect x={0} y={680} width={1920} height={400} fill="#BFD9DE" />
  <g transform="translate(1250,880)"><path d="M-260,-40 L200,-40 Q260,-40 280,-120 L300,-200" stroke="#5AC8C8" strokeWidth={60} fill="none" strokeLinecap="round" /><rect x={-40} y={-30} width={80} height={110} fill="#8A93A3" /><circle cx={340} cy={-360} r={50} fill="#FFF7C8" stroke={INK} strokeWidth={S} /><path d="M330,-320 L300,-200" stroke="#8A93A3" strokeWidth={10} /></g>
  <Grain />
</g>;
/** кітапхана */
export const Library: React.FC = () => <g>
  <rect width={1920} height={1080} fill="#F3E6CC" />
  {[0, 1, 2, 3].map((r) => <g key={r}><rect x={60} y={120 + r * 140} width={1800} height={14} fill="#8A5A36" />
    {[...Array(56)].map((_, i) => { const h = 80 + ((i * 7 + r * 3) % 5) * 10; return <rect key={i} x={70 + i * 32} y={120 + r * 140 - h} width={26} height={h} fill={['#E5484D', '#14B8A6', '#FFD23F', '#3C7BD9', '#7BC043', '#E85D9E', '#FF7A1A'][(i + r) % 7]} stroke={INK} strokeWidth={2} />; })}</g>)}
  <rect x={0} y={700} width={1920} height={380} fill="#C99A68" />
  <rect x={560} y={760} width={800} height={30} rx={6} fill="#8A5A36" stroke={INK} strokeWidth={S} />
  <Grain />
</g>;
/** Егербектің жарқын студиясы: сәулелер */
export const Burst: React.FC<{c1?: string; c2?: string}> = ({c1 = '#FFD23F', c2 = '#FFE787'}) => { const f = useCurrentFrame();
  return <g><rect width={1920} height={1080} fill={c1} />
    <g transform={`rotate(${f * 0.15} 960 540)`}>{[...Array(18)].map((_, i) => { const a = i * 20 * Math.PI / 180, b = (i * 20 + 10) * Math.PI / 180, R = 2000;
      return <path key={i} d={`M960,540 L${960 + R * Math.cos(a)},${540 + R * Math.sin(a)} L${960 + R * Math.cos(b)},${540 + R * Math.sin(b)}Z`} fill={c2} opacity={0.7} />; })}</g>
    <Grain /></g>; };

// ---------- реквизит ----------
export const Latte: React.FC<{x: number; y: number; s?: number; steam?: boolean}> = ({x, y, s = 1, steam = true}) => { const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    {steam && [0, 1, 2].map((k) => <path key={k} d={`M${-30 + k * 30},-130 q-16,-30 0,-60 q16,-30 0,-60`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.5 + 0.3 * Math.sin(f * 0.2 + k)} strokeLinecap="round" />)}
    <path d="M-70,-120 L70,-120 L56,40 Q50,60 30,60 L-30,60 Q-50,60 -56,40Z" fill="#FFFFFF" stroke={INK} strokeWidth={S} />
    <rect x={-74} y={-140} width={148} height={26} rx={8} fill="#6B4A32" stroke={INK} strokeWidth={S} />
    <rect x={-62} y={-60} width={124} height={50} fill="#C8743A" /><text x={0} y={-26} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={24} fill="#FFF">LATTE</text>
  </g>; };
export const Envelope: React.FC<{x: number; y: number; s?: number; rot?: number; q?: boolean}> = ({x, y, s = 1, rot = 0, q}) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <rect x={-160} y={-100} width={320} height={200} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={S} /><path d="M-160,-100 L0,20 L160,-100" fill="none" stroke={INK} strokeWidth={S} />
  <path d="M-60,40 q60,-40 120,0" stroke="#E5484D" strokeWidth={6} fill="none" />
  {q && <text x={0} y={80} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={70} fill={K.or}>?</text>}
</g>;
export const Jar: React.FC<{x: number; y: number; s?: number; label: string; k?: number; c?: string}> = ({x, y, s = 1, label, k = 0.5, c = K.green}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-110} y={-260} width={220} height={260} rx={30} fill="#E6F6FF" stroke={INK} strokeWidth={S} opacity={0.95} />
  <rect x={-96} y={-246 + 232 * (1 - k)} width={192} height={232 * k} rx={20} fill={c} opacity={0.75} />
  {[...Array(Math.round(k * 8))].map((_, i) => <ellipse key={i} cx={-60 + (i % 3) * 60} cy={-30 - Math.floor(i / 3) * 40} rx={26} ry={10} fill="#FFD23F" stroke={INK} strokeWidth={2} />)}
  <rect x={-120} y={-290} width={240} height={36} rx={10} fill="#8A5A36" stroke={INK} strokeWidth={S} />
  <rect x={-100} y={20} width={200} height={50} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={3} /><text x={0} y={56} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={label.length > 10 ? 20 : 26} fill={INK}>{label}</text>
</g>;
export const Headphones: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#3C7BD9'}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-110,40 Q-110,-120 0,-120 Q110,-120 110,40" stroke={INK} strokeWidth={22} fill="none" /><path d="M-110,40 Q-110,-120 0,-120 Q110,-120 110,40" stroke={c} strokeWidth={12} fill="none" />
  {[-1, 1].map((sd) => <rect key={sd} x={sd * 110 - 36} y={10} width={72} height={100} rx={24} fill={c} stroke={INK} strokeWidth={S} />)}
</g>;
/** жеке есептегіш «ҮНЕМДЕЛДІ» — жасыл */
export const Saved: React.FC<{from: number; to: number; at?: number; label?: string}> = ({from, to, at = 8, label = 'ҮНЕМДЕЛДІ'}) => {
  const f = useCurrentFrame(); const k = Math.max(0, Math.min(1, (f - at) / 30)); const v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
  return <g transform="translate(40,136)"><rect width={400} height={110} rx={14} fill="#FFFFFFEE" stroke={K.green} strokeWidth={5} />
    <text x={22} y={38} fontFamily={F} fontWeight={800} fontSize={22} fill="#4A5670">{label}</text>
    <text x={22} y={90} fontFamily={F} fontWeight={900} fontSize={48} fill={K.green}>{v.toLocaleString('ru-RU').replace(/,/g, ' ')} ₸</text></g>;
};
/** кері санайтын таймер */
export const Timer: React.FC<{x: number; y: number; from: number; at?: number; s?: number}> = ({x, y, from, at = 0, s = 1}) => { const f = useCurrentFrame(); const sec = Math.max(0, from - Math.floor(Math.max(0, f - at) / 30));
  const t = `00:${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  return <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-200} y={-60} width={400} height={110} rx={20} fill="#E5484D" stroke={INK} strokeWidth={S} /><text x={0} y={22} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={66} fill="#FFFFFF">{t}</text></g>;
};
/** ереже карточкасы */
export const Rules: React.FC<{n?: number; at?: number; x?: number; y?: number; s?: number; hl?: number}> = ({n = 3, at = 6, x = 1380, y = 540, s = 1, hl = -1}) => { const f = useCurrentFrame();
  const R = ['Пәтер, коммуналдық, несие — автоматты', 'Қалғанына — 0 ₸', 'Тек төтенше жағдайда — ерекшелік', 'Жоспарланған міндеттеме — бөлек'];
  return <g transform={`translate(${x},${y}) scale(${s}) rotate(2)`}><rect x={-380} y={-300} width={760} height={600} rx={18} fill="#FFFDF4" stroke={INK} strokeWidth={6} />
    <text x={0} y={-220} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={54} fill={INK}>ЕРЕЖЕЛЕР</text>
    {R.slice(0, n).map((r, i) => { const o = Math.max(0, Math.min(1, (f - at - i * 12) / 8)); return <g key={i} opacity={o}>
      <circle cx={-310} cy={-120 + i * 120} r={34} fill={i === hl ? K.or : K.teal} /><text x={-310} y={-106 + i * 120} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={38} fill="#FFF">{i + 1}</text>
      <text x={-256} y={-106 + i * 120} fontFamily={F} fontWeight={800} fontSize={r.length > 30 ? 30 : 36} fill={i === hl ? K.or : INK}>{r}</text></g>; })}
  </g>; };
