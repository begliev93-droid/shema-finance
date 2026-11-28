import React from 'react';
import {useCurrentFrame} from 'remotion';
import {P, OUT, SW} from './pal';
import {hash} from '../lib/util';
import {useMouth} from '../lib/ctx';

// Современные персонажи-марионетки для «Схемы».
// Конечности — капсулы с обводкой в 2 прохода. «Жизнь» (моргание, покачивание) — от хэша ИМЕНИ, не от x.
export type Hair = 'short' | 'slick' | 'bald' | 'side' | 'bob' | 'long' | 'bun' | 'curly' | 'ponytail' | 'buzz' | 'wavy';
export type Top = 'suit' | 'blazer' | 'hoodie' | 'cardigan' | 'sweater' | 'shirt' | 'dress' | 'coat' | 'uniform' | 'tshirt';
export type HPose = 'stand' | 'walk' | 'run' | 'talk' | 'point' | 'think' | 'phone' | 'hold' | 'cross' | 'shrug' | 'facepalm' | 'armsUp' | 'count' | 'present' | 'sit' | 'mic' | 'wave' | 'handsUp' | 'reach' | 'slump';
export type HExpr = 'neutral' | 'happy' | 'smug' | 'shock' | 'sad' | 'angry' | 'worried' | 'greedy' | 'determined' | 'cry';
export type Item = 'phone' | 'envelope' | 'mic' | 'money' | 'paper' | 'coffee' | 'donut' | 'briefcase' | 'cane' | 'coupon' | 'pen' | 'tray' | 'bucket' | 'sign';
export type HLook = {
  skin?: string; hair: Hair; hairC?: string; top: Top; topC: string; top2?: string; tie?: string; pants?: string; shoes?: string; skirt?: string;
  glasses?: 'round' | 'square' | 'chain'; facial?: 'mustache' | 'stubble' | 'beard' | 'goatee'; hat?: 'boater' | 'fedora' | 'cap' | 'none'; hatC?: string;
  wide?: number; tall?: number; old?: boolean; lips?: string; earrings?: string; necklace?: string; badge?: boolean; scarf?: string;
};
export type HumanProps = {
  name: string; look: HLook; x: number; y: number; s?: number; facing?: 1 | -1; pose?: HPose; expr?: HExpr; talk?: boolean;
  gaze?: number; gazeY?: number; speed?: number; item?: Item; item2?: Item; sweat?: boolean; rot?: number; opacity?: number; shadow?: boolean; still?: boolean;
};

const Cap: React.FC<{a: number[]; b: number[]; w: number; c: string}> = ({a, b, w, c}) => (
  <g>
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={OUT} strokeWidth={w + SW * 2} strokeLinecap="round" />
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />
  </g>
);
const end = (x: number, y: number, a: number, L: number) => [x + Math.sin((a * Math.PI) / 180) * L, y + Math.cos((a * Math.PI) / 180) * L];

function angles(pose: HPose, t: number, h: number, speed: number) {
  const idle = Math.sin(t * 0.05 + h * 10) * 3;
  let lf = 4, lb = -4, af = 10 + idle, ab = -8 - idle, ef = 8, eb = 8, tilt = 0, bob = 0, sit = false;
  const g = Math.sin(t * 0.13 + h * 7);
  switch (pose) {
    case 'walk': case 'run': {
      const run = pose === 'run'; const ph = t * (run ? 0.4 : 0.22) * speed + h * 6; const s = Math.sin(ph); const A = run ? 40 : 22;
      lf = s * A; lb = -s * A; af = -s * (run ? 50 : 20); ab = s * (run ? 50 : 20); ef = run ? 70 : 15; eb = run ? 70 : 15;
      tilt = run ? 10 : 2; bob = -(1 - Math.cos(ph * 2)) * (run ? 6 : 3); break;
    }
    case 'talk': af = 40 + g * 14; ef = 55 + g * 10; ab = -6; break;
    case 'point': af = 92; ef = 0; break;
    case 'think': af = 30; ef = 125; ab = 20; eb = 70; break;
    case 'phone': af = 25; ef = 135; break;
    case 'hold': af = 32; ef = 78; ab = 30; eb = 80; break;
    case 'cross': af = 22; ef = 105; ab = 24; eb = 100; break;
    case 'shrug': af = 45; ef = 85; ab = -45; eb = -85; break;
    case 'facepalm': af = 12; ef = 158; ab = -6; tilt = 5; break;
    case 'armsUp': af = 150 + g * 8; ab = -150 - g * 8; ef = 10; eb = -10; bob = -Math.abs(Math.sin(t * 0.22)) * 10; break;
    case 'count': af = 52; ef = 42; ab = 48; eb = 46; break;
    case 'present': af = 70; ef = -15; break;
    case 'sit': lf = 85; lb = 88; af = 35; ef = 40; ab = 30; eb = 45; sit = true; break;
    case 'mic': af = 28; ef = 128; ab = -40 - g * 10; eb = -30; break;
    case 'wave': af = 155 + Math.sin(t * 0.4) * 18; ef = 10; break;
    case 'handsUp': af = 165; ab = -165; ef = 20; eb = -20; break;
    case 'reach': af = 80; ef = 10; ab = 70; eb = 10; tilt = 6; break;
    case 'slump': af = 4; ab = -4; tilt = 9; bob = 6; break;
  }
  return {lf, lb, af, ab, ef, eb, tilt, bob, sit};
}

export const Human: React.FC<HumanProps> = (p) => {
  const fr = useCurrentFrame(); const frame = p.still ? 0 : fr;
  const mouth = useMouth();
  const h = hash(p.name);
  const L = p.look; const old = !!L.old;
  const sc = (p.s ?? 1) * (L.tall ?? 1);
  const pose = p.pose ?? 'stand';
  const a = angles(pose, frame, h, p.speed ?? 1);
  const skin = L.skin ?? P.skin2;
  const bw = 112 * (L.wide ?? 1);
  const leg = 150, torso = 158, arm1 = 72, arm2 = 66, limb = 26;
  const hipY = -leg + (a.sit ? leg * 0.82 : 0); const shY = hipY - torso + 18; const headY = shY - 62;
  const tilt = a.tilt + (old ? 5 : 0);
  const per = 100 + Math.floor(h * 80); const ph = (frame + Math.floor(h * 300)) % per;
  const blink = (!p.still && ph < 4) || p.expr === 'cry' && ph < 2;
  const open = p.talk ? Math.min(1, mouth * 1.7) : 0;
  const ex = p.expr ?? 'neutral';
  const sleeve = L.top === 'tshirt' ? skin : L.topC;
  const pants = L.pants ?? P.char; const shoes = L.shoes ?? '#1B1E26';
  const skirt = L.top === 'dress' ? (L.skirt ?? L.topC) : L.skirt;
  const legC = skirt ? (L.pants ?? skin) : pants;
  const shX = bw * 0.34;
  const armP = (ang: number, el: number, sx: number) => { const e1 = end(sx, shY + 10, ang, arm1); const e2 = end(e1[0], e1[1], ang + el, arm2); return {e1, e2}; };
  const AF = armP(a.af, a.ef, shX * 0.85); const AB = armP(a.ab, a.eb, -shX * 0.85);
  const ft = (ang: number) => end(0, hipY, ang, leg);
  const LF = ft(a.lf), LB = ft(a.lb);
  const gid = 'sh' + Math.floor(h * 1e9);
  const torsoPath = `M ${-bw * 0.38} ${shY + 4} Q ${-bw * 0.42} ${shY - 12} ${-bw * 0.2} ${shY - 14} L ${bw * 0.2} ${shY - 14} Q ${bw * 0.42} ${shY - 12} ${bw * 0.38} ${shY + 4} L ${bw * 0.44} ${hipY + 14} Q 0 ${hipY + 24} ${-bw * 0.44} ${hipY + 14} Z`;
  const coatLong = L.top === 'coat';
  return (
    <g transform={`translate(${p.x},${p.y + a.bob * sc}) scale(${sc * (p.facing ?? 1)},${sc}) rotate(${p.rot ?? 0})`} opacity={p.opacity ?? 1}>
      <defs>
        <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.22} /><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#fff" stopOpacity={0.08} /></linearGradient>
      </defs>
      {p.shadow !== false && <ellipse cx={0} cy={4} rx={bw * 0.65} ry={13} fill="rgba(10,12,20,0.22)" />}
      <g transform={`rotate(${tilt * 0.3},0,${hipY})`}>
        {/* задняя рука */}
        <Cap a={[-shX * 0.85, shY + 10]} b={AB.e1} w={limb} c={sleeve} />
        <Cap a={AB.e1} b={AB.e2} w={limb - 2} c={sleeve} />
        <circle cx={AB.e2[0]} cy={AB.e2[1]} r={13} fill={skin} stroke={OUT} strokeWidth={SW} />
        {p.item2 && <ItemDraw kind={p.item2} x={AB.e2[0]} y={AB.e2[1]} />}
        {/* ноги */}
        <Cap a={[-12, hipY]} b={[-12 + LB[0], LB[1]]} w={limb + 4} c={legC} />
        <Cap a={[12, hipY]} b={[12 + LF[0], LF[1]]} w={limb + 4} c={legC} />
        <Shoe x={-12 + LB[0]} y={LB[1]} c={shoes} />
        <Shoe x={12 + LF[0]} y={LF[1]} c={shoes} />
        <g transform={`rotate(${tilt},0,${hipY})`}>
          {/* юбка / полы пальто */}
          {skirt && <path d={`M ${-bw * 0.42} ${hipY - 8} L ${bw * 0.42} ${hipY - 8} L ${bw * 0.58} ${hipY + 92} Q 0 ${hipY + 104} ${-bw * 0.58} ${hipY + 92} Z`} fill={skirt} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />}
          {coatLong && <path d={`M ${-bw * 0.46} ${hipY - 10} L ${bw * 0.46} ${hipY - 10} L ${bw * 0.54} ${hipY + 70} L ${-bw * 0.54} ${hipY + 70} Z`} fill={L.topC} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />}
          {/* капюшон за шеей */}
          {L.top === 'hoodie' && <path d={`M ${-bw * 0.3} ${shY - 6} Q 0 ${shY - 46} ${bw * 0.3} ${shY - 6} Z`} fill={L.topC} stroke={OUT} strokeWidth={SW} />}
          {/* шея */}
          <rect x={-11} y={shY - 30} width={22} height={34} fill={skin} stroke={OUT} strokeWidth={SW} />
          {/* торс */}
          <path d={torsoPath} fill={L.topC} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <TopDetail L={L} bw={bw} shY={shY} hipY={hipY} />
          <path d={torsoPath} fill={`url(#${gid})`} />
          {/* голова */}
          <g transform={`translate(0,${headY}) rotate(${p.still ? 0 : Math.sin(frame * 0.04 + h * 20) * 2.5 + (ex === 'sad' || pose === 'slump' ? 7 : 0)})`}>
            <Head L={L} skin={skin} blink={blink} ex={ex} open={open} gx={(p.gaze ?? 0) * 5} gy={(p.gazeY ?? 0) * 4} old={old} frame={frame} />
            {p.sweat && <path d="M 50 -30 q 8 14 0 20 q -8 -6 0 -20 z" fill={P.ice} stroke={OUT} strokeWidth={3} transform={`translate(0,${(frame % 30) * 0.7})`} />}
          </g>
        </g>
        {/* передняя рука */}
        <Cap a={[shX * 0.85, shY + 10]} b={AF.e1} w={limb} c={sleeve} />
        <Cap a={AF.e1} b={AF.e2} w={limb - 2} c={sleeve} />
        {p.item && <ItemDraw kind={p.item} x={AF.e2[0]} y={AF.e2[1]} />}
        <circle cx={AF.e2[0]} cy={AF.e2[1]} r={13} fill={skin} stroke={OUT} strokeWidth={SW} />
      </g>
    </g>
  );
};

const Shoe: React.FC<{x: number; y: number; c: string}> = ({x, y, c}) => (
  <path transform={`translate(${x},${y})`} d="M -16 -12 L 10 -12 Q 30 -9 30 4 L -16 4 Z" fill={c} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
);

const TopDetail: React.FC<{L: HLook; bw: number; shY: number; hipY: number}> = ({L, bw, shY, hipY}) => {
  const t2 = L.top2 ?? P.white; const yT = shY - 12;
  switch (L.top) {
    case 'suit': case 'blazer': return <g>
      <path d={`M ${-bw * 0.16} ${yT} L 0 ${shY + 62} L ${bw * 0.16} ${yT} Z`} fill={t2} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
      {L.tie && <path d={`M -7 ${yT + 4} L 7 ${yT + 4} L 10 ${shY + 50} L 0 ${shY + 62} L -10 ${shY + 50} Z`} fill={L.tie} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />}
      <path d={`M ${-bw * 0.2} ${yT} L ${-bw * 0.04} ${shY + 66} M ${bw * 0.2} ${yT} L ${bw * 0.04} ${shY + 66}`} stroke={OUT} strokeWidth={4} fill="none" />
      <path d={`M ${-bw * 0.22} ${yT} L ${-bw * 0.3} ${shY + 26} L ${-bw * 0.12} ${shY + 34} M ${bw * 0.22} ${yT} L ${bw * 0.3} ${shY + 26} L ${bw * 0.12} ${shY + 34}`} stroke={OUT} strokeWidth={3} fill="none" opacity={0.7} />
      <circle cx={bw * 0.02} cy={shY + 86} r={4} fill={OUT} /><circle cx={bw * 0.02} cy={shY + 110} r={4} fill={OUT} />
      <rect x={bw * 0.18} y={shY + 34} width={18} height={6} rx={2} fill={L.tie ?? P.white} opacity={0.9} />
      {L.badge && <circle cx={-bw * 0.22} cy={shY + 40} r={9} fill={P.gold} stroke={OUT} strokeWidth={3} />}
    </g>;
    case 'hoodie': return <g>
      <path d={`M -10 ${yT + 6} L -14 ${shY + 50} M 10 ${yT + 6} L 14 ${shY + 50}`} stroke={P.white} strokeWidth={4} strokeLinecap="round" />
      <path d={`M ${-bw * 0.26} ${hipY - 40} L ${bw * 0.26} ${hipY - 40} L ${bw * 0.2} ${hipY - 4} L ${-bw * 0.2} ${hipY - 4} Z`} fill="none" stroke={OUT} strokeWidth={3.5} opacity={0.7} />
      {L.top2 && <path d={`M ${-bw * 0.3} ${shY + 40} L ${bw * 0.3} ${shY + 40}`} stroke={L.top2} strokeWidth={10} opacity={0.8} />}
    </g>;
    case 'cardigan': return <g>
      <path d={`M ${-bw * 0.14} ${yT} L 0 ${shY + 40} L ${bw * 0.14} ${yT} Z`} fill={t2} stroke={OUT} strokeWidth={3} />
      <line x1={0} y1={shY + 40} x2={0} y2={hipY + 18} stroke={OUT} strokeWidth={3.5} />
      {[60, 88, 116].map((d) => <circle key={d} cx={6} cy={shY + d} r={4} fill={P.cream} stroke={OUT} strokeWidth={2} />)}
      {L.necklace && <path d={`M ${-bw * 0.13} ${yT + 2} Q 0 ${shY + 30} ${bw * 0.13} ${yT + 2}`} fill="none" stroke={L.necklace} strokeWidth={4} />}
    </g>;
    case 'sweater': return <g><path d={`M ${-bw * 0.18} ${yT} Q 0 ${yT + 20} ${bw * 0.18} ${yT}`} fill="none" stroke={OUT} strokeWidth={4} />
      <path d={`M ${-bw * 0.42} ${hipY + 2} L ${bw * 0.42} ${hipY + 2}`} stroke={OUT} strokeWidth={3} opacity={0.5} />
      {L.top2 && <path d={`M ${-bw * 0.36} ${shY + 50} L ${bw * 0.36} ${shY + 50} M ${-bw * 0.37} ${shY + 64} L ${bw * 0.37} ${shY + 64}`} stroke={L.top2} strokeWidth={7} />}</g>;
    case 'shirt': case 'uniform': return <g>
      <path d={`M ${-bw * 0.18} ${yT - 2} L -2 ${yT + 18} L ${-bw * 0.04} ${yT + 2} Z M ${bw * 0.18} ${yT - 2} L 2 ${yT + 18} L ${bw * 0.04} ${yT + 2} Z`} fill={L.top2 ?? L.topC} stroke={OUT} strokeWidth={3} />
      <line x1={0} y1={yT + 18} x2={0} y2={hipY + 18} stroke={OUT} strokeWidth={2.5} opacity={0.6} />
      {L.tie && <path d={`M -6 ${yT + 14} L 6 ${yT + 14} L 9 ${shY + 64} L 0 ${shY + 74} L -9 ${shY + 64} Z`} fill={L.tie} stroke={OUT} strokeWidth={3} />}
      {L.top === 'uniform' && <g><path d={`M ${-bw * 0.3} ${shY + 30} l 26 0 l 0 22 l -26 0 z`} fill="none" stroke={OUT} strokeWidth={3} /><path d={`M ${bw * 0.18} ${shY + 28} l 10 -6 l 10 6 l -2 14 l -8 6 l -8 -6 z`} fill={P.gold} stroke={OUT} strokeWidth={3} /></g>}
    </g>;
    case 'dress': return <g><path d={`M ${-bw * 0.16} ${yT} Q 0 ${yT + 26} ${bw * 0.16} ${yT}`} fill="none" stroke={OUT} strokeWidth={4} />
      <rect x={-bw * 0.42} y={hipY - 20} width={bw * 0.84} height={12} fill={L.top2 ?? P.ink} opacity={0.6} />
      {L.necklace && <path d={`M ${-bw * 0.15} ${yT + 2} Q 0 ${yT + 30} ${bw * 0.15} ${yT + 2}`} fill="none" stroke={L.necklace} strokeWidth={4} />}</g>;
    case 'coat': return <g>
      <path d={`M ${-bw * 0.22} ${yT} L 0 ${shY + 54} L ${bw * 0.22} ${yT} L ${bw * 0.1} ${yT - 6} L 0 ${shY + 26} L ${-bw * 0.1} ${yT - 6} Z`} fill={L.top2 ?? P.white} stroke={OUT} strokeWidth={3} />
      {L.tie && <path d={`M -5 ${yT + 4} L 5 ${yT + 4} L 7 ${shY + 40} L 0 ${shY + 48} L -7 ${shY + 40} Z`} fill={L.tie} stroke={OUT} strokeWidth={2.5} />}
      <path d={`M ${-bw * 0.26} ${yT} L ${-bw * 0.34} ${shY + 40} L ${-bw * 0.06} ${shY + 60} M ${bw * 0.26} ${yT} L ${bw * 0.34} ${shY + 40} L ${bw * 0.06} ${shY + 60}`} stroke={OUT} strokeWidth={4} fill="none" />
      <rect x={-bw * 0.44} y={hipY - 30} width={bw * 0.88} height={12} fill={OUT} opacity={0.35} />
      {[80, 110].map((d) => <circle key={d} cx={bw * 0.1} cy={shY + d} r={4.5} fill={OUT} />)}
    </g>;
    case 'tshirt': return <g><path d={`M ${-bw * 0.16} ${yT} Q 0 ${yT + 18} ${bw * 0.16} ${yT}`} fill="none" stroke={OUT} strokeWidth={4} />
      {L.top2 && <circle cx={0} cy={shY + 60} r={18} fill={L.top2} stroke={OUT} strokeWidth={3} />}</g>;
  }
  return null;
};

const Head: React.FC<{L: HLook; skin: string; blink: boolean; ex: HExpr; open: number; gx: number; gy: number; old: boolean; frame: number}> = ({L, skin, blink, ex, open, gx, gy, old, frame}) => {
  const hc = L.hairC ?? '#2B1D14'; const fx = 5; // 3/4-поворот: черты лица смещены вперёд
  const brow = {neutral: 0, happy: -4, smug: 6, shock: -12, sad: -12, angry: 14, worried: -10, greedy: 4, determined: 10, cry: -14}[ex];
  const greedy = ex === 'greedy';
  return <g>
    {/* волосы сзади */}
    {(L.hair === 'long' || L.hair === 'wavy') && <path d={`M -46 -30 Q -60 40 -40 70 L 40 70 Q 56 40 44 -30 Z`} fill={hc} stroke={OUT} strokeWidth={SW} />}
    {L.hair === 'bob' && <path d="M -50 -26 Q -58 30 -40 44 L 42 44 Q 58 30 50 -26 Z" fill={hc} stroke={OUT} strokeWidth={SW} />}
    {L.hair === 'ponytail' && <path d={`M -40 -30 Q -86 ${-10 + Math.sin(frame * 0.1) * 4} -70 40 Q -60 10 -36 -6 Z`} fill={hc} stroke={OUT} strokeWidth={SW} />}
    {L.hair === 'bun' && <circle cx={-6} cy={-58} r={22} fill={hc} stroke={OUT} strokeWidth={SW} />}
    {/* уши */}
    <ellipse cx={-36} cy={2} rx={9} ry={13} fill={skin} stroke={OUT} strokeWidth={SW} />
    {L.earrings && <circle cx={-36} cy={18} r={5} fill={L.earrings} stroke={OUT} strokeWidth={2} />}
    {/* лицо */}
    <ellipse cx={2} cy={0} rx={40} ry={48} fill={skin} stroke={OUT} strokeWidth={SW} />
    <ellipse cx={-14} cy={6} rx={22} ry={34} fill="#000" opacity={0.06} />
    {/* волосы спереди */}
    <HairFront kind={L.hair} c={hc} />
    {old && <g stroke={OUT} strokeWidth={2} fill="none" opacity={0.45}><path d="M 22 4 q 6 4 10 0" /><path d={`M -2 -30 q 10 -4 22 0`} /><path d="M 6 26 q 4 6 0 12" /></g>}
    {/* брови */}
    <g stroke={L.hair === 'bald' ? '#8A7A6A' : hc} strokeWidth={5} strokeLinecap="round">
      <line x1={-12 + fx} y1={-20 - (brow < 0 ? -brow * 0.3 : 0)} x2={2 + fx} y2={-20 + brow * 0.4} />
      <line x1={14 + fx} y1={-20 + brow * 0.4} x2={28 + fx} y2={-20 - (brow < 0 ? -brow * 0.3 : 0)} />
    </g>
    {/* глаза */}
    {[-5 + fx, 21 + fx].map((x, i) => blink ? <path key={i} d={`M ${x - 8} -6 Q ${x} 0 ${x + 8} -6`} stroke={OUT} strokeWidth={3.5} fill="none" strokeLinecap="round" /> :
      <g key={i}>
        <ellipse cx={x} cy={-6} rx={8} ry={ex === 'shock' ? 10 : 8.5} fill={P.white} stroke={OUT} strokeWidth={3} />
        {greedy ? <text x={x + gx * 0.5} y={-1} textAnchor="middle" fontSize={15} fontWeight={900} fill={P.moneyDark} fontFamily="Arial">$</text> :
          <circle cx={x + 1.5 + gx} cy={-5 + gy} r={ex === 'shock' ? 3 : 4} fill={OUT} />}
        {(ex === 'sad' || ex === 'cry' || ex === 'worried') && <line x1={x - 8} y1={-12} x2={x + 8} y2={-13} stroke={skin} strokeWidth={4} />}
      </g>)}
    {L.glasses && <g fill="none" stroke={OUT} strokeWidth={3.5}>
      {L.glasses === 'square' ? <><rect x={-17 + fx} y={-17} width={24} height={20} rx={4} /><rect x={9 + fx} y={-17} width={24} height={20} rx={4} /></> :
        <><circle cx={-5 + fx} cy={-6} r={12} /><circle cx={21 + fx} cy={-6} r={12} /></>}
      <line x1={7 + fx} y1={-7} x2={9 + fx} y2={-7} /><line x1={-17 + fx} y1={-8} x2={-34} y2={-4} />
      {L.glasses === 'chain' && <path d="M -34 -4 Q -50 40 -30 64" stroke={P.gold} strokeWidth={2.5} />}
    </g>}
    {/* нос */}
    <path d={`M ${10 + fx} -2 Q ${18 + fx} 12 ${10 + fx} 14`} fill="none" stroke={OUT} strokeWidth={3.5} strokeLinecap="round" />
    {/* рот */}
    <Mouth ex={ex} open={open} x={8 + fx} lips={L.lips} />
    {/* лицевая растительность */}
    {L.facial === 'mustache' && <path d={`M ${-6 + fx} 20 Q ${8 + fx} 12 ${22 + fx} 20 Q ${8 + fx} 16 ${-6 + fx} 20 Z`} fill={hc} stroke={OUT} strokeWidth={3} />}
    {L.facial === 'stubble' && <path d="M -30 16 Q 2 56 34 16 Q 30 40 2 48 Q -24 40 -30 16 Z" fill={hc} opacity={0.22} />}
    {L.facial === 'beard' && <path d="M -36 6 Q -30 62 4 64 Q 38 62 42 6 Q 34 36 26 30 Q 8 24 -12 30 Q -26 36 -36 6 Z" fill={hc} stroke={OUT} strokeWidth={SW} />}
    {L.facial === 'goatee' && <path d={`M ${0 + fx} 34 Q ${8 + fx} 50 ${16 + fx} 34 Z`} fill={hc} stroke={OUT} strokeWidth={3} />}
    {(ex === 'happy' || ex === 'greedy') && <><circle cx={-16} cy={14} r={7} fill={P.coral} opacity={0.25} /><circle cx={34} cy={12} r={6} fill={P.coral} opacity={0.25} /></>}
    {ex === 'cry' && <path d={`M ${-6 + fx} 4 q -4 ${10 + (frame % 20)} 0 ${16 + (frame % 20)}`} stroke={P.sky} strokeWidth={4} fill="none" />}
    {/* шляпы */}
    {L.hat === 'boater' && <g><ellipse cx={2} cy={-40} rx={62} ry={11} fill={L.hatC ?? '#E8D39A'} stroke={OUT} strokeWidth={SW} /><path d="M -32 -42 L -30 -70 Q 2 -78 34 -70 L 36 -42 Z" fill={L.hatC ?? '#E8D39A'} stroke={OUT} strokeWidth={SW} /><rect x={-31} y={-52} width={66} height={9} fill={P.ink} /></g>}
    {L.hat === 'fedora' && <g><ellipse cx={2} cy={-38} rx={64} ry={12} fill={L.hatC ?? P.char} stroke={OUT} strokeWidth={SW} /><path d="M -34 -40 Q -36 -82 2 -84 Q 40 -82 38 -40 Z" fill={L.hatC ?? P.char} stroke={OUT} strokeWidth={SW} /><path d="M -10 -84 Q 2 -72 14 -84" fill="none" stroke={OUT} strokeWidth={3} /><rect x={-34} y={-52} width={72} height={8} fill={P.ink} opacity={0.7} /></g>}
    {L.hat === 'cap' && <g><path d="M -38 -30 Q -36 -74 4 -74 Q 42 -72 40 -30 Z" fill={L.hatC ?? P.navy} stroke={OUT} strokeWidth={SW} /><path d="M 30 -32 Q 70 -34 74 -24 L 36 -22 Z" fill={L.hatC ?? P.navy} stroke={OUT} strokeWidth={SW} /></g>}
  </g>;
};

const HairFront: React.FC<{kind: Hair; c: string}> = ({kind, c}) => {
  const S = {fill: c, stroke: OUT, strokeWidth: SW, strokeLinejoin: 'round' as const};
  switch (kind) {
    case 'short': return <path d="M -40 -6 Q -46 -52 0 -52 Q 44 -54 44 -12 Q 30 -36 10 -34 Q -16 -40 -30 -20 Z" {...S} />;
    case 'buzz': return <path d="M -38 -14 Q -40 -50 2 -50 Q 42 -50 42 -14 Q 20 -38 2 -38 Q -20 -38 -38 -14 Z" {...S} opacity={0.9} />;
    case 'slick': return <g><path d="M -40 -4 Q -48 -56 4 -54 Q 48 -52 44 -10 Q 36 -40 -6 -38 Q -28 -36 -40 -4 Z" {...S} /><path d="M -14 -46 Q 10 -50 30 -40" stroke="#fff" strokeOpacity={0.35} strokeWidth={4} fill="none" /></g>;
    case 'bald': return <g><path d="M -40 -2 Q -42 -20 -34 -24 L -30 4 Z" {...S} /><path d="M -16 -40 Q 6 -48 24 -40" stroke="#fff" strokeOpacity={0.4} strokeWidth={5} fill="none" /></g>;
    case 'side': return <path d="M -40 -2 Q -48 -56 6 -54 Q 46 -52 44 -14 Q 40 -28 20 -36 Q 4 -30 -14 -40 Q -26 -22 -40 -2 Z" {...S} />;
    case 'bob': return <path d="M -46 20 Q -54 -56 4 -54 Q 56 -52 48 18 Q 46 -20 30 -34 Q 4 -22 -20 -38 Q -40 -20 -46 20 Z" {...S} />;
    case 'long': case 'wavy': return <path d="M -44 30 Q -54 -58 4 -56 Q 58 -54 46 30 Q 44 -16 32 -32 Q 10 -40 -14 -30 Q -36 -16 -44 30 Z" {...S} />;
    case 'bun': case 'ponytail': return <path d="M -40 0 Q -46 -54 4 -52 Q 50 -50 44 -6 Q 34 -36 6 -38 Q -26 -38 -40 0 Z" {...S} />;
    case 'curly': return <g>{[[-34, -20], [-26, -42], [-6, -52], [16, -52], [34, -40], [42, -18], [-40, 0]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={16} {...S} />)}</g>;
  }
  return null;
};

const Mouth: React.FC<{ex: HExpr; open: number; x: number; lips?: string}> = ({ex, open, x, lips}) => {
  const st = {stroke: OUT, strokeWidth: 3.5, strokeLinecap: 'round' as const};
  if (open > 0.12) return <ellipse cx={x} cy={28} rx={10} ry={3 + open * 9} fill="#5A1E24" stroke={OUT} strokeWidth={3} />;
  const lc = lips ?? 'none';
  switch (ex) {
    case 'happy': case 'greedy': return <path d={`M ${x - 14} 24 Q ${x} 40 ${x + 14} 24 Z`} fill={P.white} {...st} />;
    case 'smug': return <path d={`M ${x - 12} 28 Q ${x + 4} 32 ${x + 14} 22`} fill="none" {...st} />;
    case 'shock': return <ellipse cx={x} cy={30} rx={8} ry={11} fill="#5A1E24" stroke={OUT} strokeWidth={3} />;
    case 'sad': case 'cry': return <path d={`M ${x - 12} 32 Q ${x} 22 ${x + 12} 32`} fill="none" {...st} />;
    case 'angry': return <path d={`M ${x - 12} 30 L ${x + 12} 28`} fill="none" {...st} strokeWidth={5} />;
    case 'worried': return <path d={`M ${x - 12} 29 Q ${x - 6} 25 ${x} 29 Q ${x + 6} 33 ${x + 12} 28`} fill="none" {...st} />;
    case 'determined': return <path d={`M ${x - 10} 28 L ${x + 12} 27`} fill="none" {...st} />;
  }
  return <path d={`M ${x - 10} 27 Q ${x} 31 ${x + 11} 26`} fill={lc} {...st} />;
};

// предметы в руке
export const ItemDraw: React.FC<{kind: Item; x: number; y: number}> = ({kind, x, y}) => {
  const s = {stroke: OUT, strokeWidth: 4, strokeLinejoin: 'round' as const};
  return <g transform={`translate(${x},${y})`}>{(() => {
    switch (kind) {
      case 'phone': return <g transform="rotate(-10)"><rect x={-14} y={-48} width={30} height={56} rx={6} fill={P.ink} {...s} /><rect x={-10} y={-43} width={22} height={42} rx={3} fill={P.teal} /></g>;
      case 'envelope': return <g transform="rotate(-8)"><rect x={-10} y={-34} width={70} height={46} rx={3} fill={P.paper} {...s} /><path d="M -10 -34 L 25 -6 L 60 -34" fill="none" {...s} /></g>;
      case 'mic': return <g><rect x={-5} y={-10} width={10} height={36} rx={4} fill={P.char} {...s} /><circle cx={0} cy={-16} r={11} fill={P.slate} {...s} /></g>;
      case 'money': return <g transform="rotate(-12)"><rect x={-8} y={-28} width={70} height={34} rx={3} fill={P.money} {...s} /><circle cx={27} cy={-11} r={9} fill="none" stroke={P.moneyDark} strokeWidth={3} /><rect x={-4} y={-36} width={70} height={34} rx={3} fill={P.moneyLight} {...s} opacity={0.0} /></g>;
      case 'paper': return <g transform="rotate(6)"><rect x={-6} y={-60} width={52} height={68} rx={3} fill={P.paper} {...s} />{[0, 1, 2, 3].map((i) => <line key={i} x1={2} y1={-48 + i * 12} x2={38} y2={-48 + i * 12} stroke={P.mist} strokeWidth={3} />)}</g>;
      case 'coffee': return <g><path d="M -12 -30 L 14 -30 L 10 6 L -8 6 Z" fill={P.paper} {...s} /><rect x={-13} y={-36} width={28} height={8} rx={2} fill={P.brick} {...s} /></g>;
      case 'donut': return <g><circle cx={0} cy={-12} r={18} fill="#D9A45C" {...s} /><circle cx={0} cy={-12} r={12} fill={P.magenta} opacity={0.85} /><circle cx={0} cy={-12} r={5} fill={P.cream} {...s} strokeWidth={2.5} /></g>;
      case 'tray': return <g><ellipse cx={20} cy={-6} rx={56} ry={10} fill={P.mist} {...s} />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${-12 + i * 30},-22)`}><circle r={13} fill="#D9A45C" {...s} strokeWidth={3} /><circle r={5} fill={P.cream} /></g>)}</g>;
      case 'briefcase': return <g><rect x={-30} y={0} width={60} height={42} rx={5} fill={'#6B3F23'} {...s} /><path d="M -10 0 L -10 -8 L 10 -8 L 10 0" fill="none" {...s} /></g>;
      case 'cane': return <g><line x1={0} y1={-6} x2={6} y2={150} stroke={OUT} strokeWidth={12} strokeLinecap="round" /><line x1={0} y1={-6} x2={6} y2={150} stroke={'#3B2A1E'} strokeWidth={6} strokeLinecap="round" /><path d="M 0 -6 Q -2 -24 -18 -20" fill="none" stroke={P.gold} strokeWidth={6} /></g>;
      case 'coupon': return <g transform="rotate(-6)"><rect x={-6} y={-30} width={56} height={36} fill={P.sepiaLight} {...s} /><rect x={0} y={-24} width={44} height={24} fill="none" stroke={P.brick} strokeWidth={2.5} strokeDasharray="4 3" /></g>;
      case 'pen': return <g transform="rotate(30)"><rect x={-3} y={-36} width={7} height={40} rx={2} fill={P.ink} {...s} strokeWidth={2} /></g>;
      case 'bucket': return <g><path d="M -26 -6 L 26 -6 L 20 46 L -20 46 Z" fill={P.mist} {...s} /><path d="M -26 -6 Q 0 -40 26 -6" fill="none" {...s} /></g>;
      case 'sign': return <g><line x1={0} y1={0} x2={0} y2={-120} stroke={'#6B3F23'} strokeWidth={10} /><rect x={-70} y={-200} width={140} height={84} rx={6} fill={P.paper} {...s} /></g>;
    }
    return null;
  })()}</g>;
};
