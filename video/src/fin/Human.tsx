import React from 'react';
import {useCurrentFrame} from 'remotion';
import {P} from './pal';
import {hash} from '../lib/util';
import {useMouth, useShot} from '../lib/ctx';
import {ItemDraw} from './items';
export {ItemDraw};

// Персонажи v2 «Схемы»: взрослые пропорции (голова ≈ 1/7 роста), суставы (локти, колени), кисти и обувь,
// двухтоновые тени на одежде, тонкая обводка тоном темнее (2 прохода: сначала контур, потом заливка).
// «Жизнь» (моргание, наклон головы) — от хэша ИМЕНИ, не от x.
export type Hair = 'short' | 'slick' | 'bald' | 'side' | 'bob' | 'long' | 'bun' | 'curly' | 'ponytail' | 'buzz' | 'wavy';
export type Top = 'suit' | 'blazer' | 'hoodie' | 'cardigan' | 'sweater' | 'shirt' | 'dress' | 'coat' | 'uniform' | 'tshirt';
export type HPose = 'stand' | 'walk' | 'run' | 'talk' | 'point' | 'think' | 'phone' | 'hold' | 'cross' | 'shrug' | 'facepalm' | 'armsUp' | 'count' | 'present' | 'sit' | 'mic' | 'wave' | 'handsUp' | 'reach' | 'slump';
export type HExpr = 'neutral' | 'happy' | 'smug' | 'shock' | 'sad' | 'angry' | 'worried' | 'greedy' | 'determined' | 'cry';
export type Item = 'phone' | 'envelope' | 'mic' | 'money' | 'paper' | 'coffee' | 'donut' | 'briefcase' | 'cane' | 'coupon' | 'pen' | 'tray' | 'bucket' | 'sign' | 'card' | 'cup' | 'cash';
export type HLook = {
  skin?: string; hair: Hair; hairC?: string; top: Top; topC: string; top2?: string; tie?: string; pants?: string; shoes?: string; skirt?: string;
  glasses?: 'round' | 'square' | 'chain'; facial?: 'mustache' | 'stubble' | 'beard' | 'goatee'; hat?: 'boater' | 'fedora' | 'cap' | 'none'; hatC?: string;
  wide?: number; tall?: number; old?: boolean; lips?: string; earrings?: string; necklace?: string; badge?: boolean; scarf?: string; headset?: boolean;
};
export type HumanProps = {
  name: string; look: HLook; x: number; y: number; s?: number; facing?: 1 | -1; pose?: HPose; expr?: HExpr; talk?: boolean;
  gaze?: number; gazeY?: number; speed?: number; item?: Item; item2?: Item; sweat?: boolean; rot?: number; opacity?: number; shadow?: boolean; still?: boolean;
  /** движение внутри кадра: идёт из x в x2 (кадры moveFrom..moveTo, по умолчанию весь кадр); во время движения поза = walk */
  x2?: number; y2?: number; moveFrom?: number; moveTo?: number; run?: boolean;
  /** смена позы/эмоции/взгляда/направления на нужном слове (кадр от начала шота) */
  pose2?: HPose; poseAt?: number; expr2?: HExpr; exprAt?: number; pose3?: HPose; pose3At?: number; expr3?: HExpr; expr3At?: number; turnAt?: number; item2At?: number;
  /** появление: из-за края / плавно */
  enterAt?: number;
};

// ---------- цвет ----------
const INK = '#1A1C26';
const hex = (c: string) => { const m = /^#([0-9a-f]{6})$/i.exec(c); const n = m ? parseInt(m[1], 16) : 0x808080; return [n >> 16, (n >> 8) & 255, n & 255]; };
const mix = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const line = (c: string) => mix(c, INK, 0.55); // контур — тон темнее
const dark = (c: string, k = 0.22) => mix(c, INK, k); // тень
const lite = (c: string, k = 0.18) => mix(c, '#FFFFFF', k);
const LW = 2.6; // толщина контура

// ---------- геометрия ----------
const rad = (d: number) => (d * Math.PI) / 180;
const end = (x: number, y: number, a: number, L: number): [number, number] => [x + Math.sin(rad(a)) * L, y + Math.cos(rad(a)) * L];
type Pt = [number, number];
// сужающийся сегмент: трапеция + круги на концах
const segShapes = (a: Pt, b: Pt, w1: number, w2: number, key: string, fill: string, stroke?: string, sw = 0) => {
  const dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; const nx = -dy / L, ny = dx / L;
  const pts = `${a[0] + nx * w1 / 2},${a[1] + ny * w1 / 2} ${b[0] + nx * w2 / 2},${b[1] + ny * w2 / 2} ${b[0] - nx * w2 / 2},${b[1] - ny * w2 / 2} ${a[0] - nx * w1 / 2},${a[1] - ny * w1 / 2}`;
  const st = stroke ? {stroke, strokeWidth: sw} : {};
  return [<polygon key={key + 'p'} points={pts} fill={fill} {...st} strokeLinejoin="round" />, <circle key={key + 'a'} cx={a[0]} cy={a[1]} r={w1 / 2} fill={fill} {...st} />, <circle key={key + 'b'} cx={b[0]} cy={b[1]} r={w2 / 2} fill={fill} {...st} />];
};
// конечность из нескольких сегментов: проход 1 — контур, проход 2 — заливка
const Limb: React.FC<{segs: [Pt, Pt, number, number, string][]; id: string}> = ({segs, id}) => <g>
  {segs.map(([a, b, w1, w2, c], i) => segShapes(a, b, w1, w2, 'o' + i, line(c), line(c), LW * 2))}
  {segs.map(([a, b, w1, w2, c], i) => segShapes(a, b, w1, w2, 'f' + i, c))}
  {/* v3: объём — тень с одной стороны и блик с другой, обрезано по форме конечности */}
  <clipPath id={id}>{segs.map(([a, b, w1, w2], i) => segShapes(a, b, w1, w2, 'c' + i, '#000'))}</clipPath>
  <g clipPath={`url(#${id})`}>
    {segs.map(([a, b, w1, w2], i) => <g key={'s' + i} transform={`translate(${-w1 * 0.38},0)`} opacity={0.15}>{segShapes(a, b, w1 * 0.7, w2 * 0.7, 'sh' + i, '#0A0C14')}</g>)}
    {segs.map(([a, b, w1, w2], i) => <g key={'l' + i} transform={`translate(${w1 * 0.3},0)`} opacity={0.1}>{segShapes(a, b, w1 * 0.25, w2 * 0.25, 'li' + i, '#FFFFFF')}</g>)}
  </g>
</g>;

function angles(pose: HPose, t: number, h: number, speed: number) {
  const idle = Math.sin(t * 0.05 + h * 10) * 2.5;
  let lf = 3, lb = -3, kf = 3, kb = 3, af = 8 + idle, ab = -6 - idle, ef = 10, eb = 8, tilt = 0, bob = 0, sit = false;
  const g = Math.sin(t * 0.13 + h * 7);
  switch (pose) {
    case 'walk': case 'run': {
      const run = pose === 'run'; const ph = t * (run ? 0.38 : 0.2) * speed + h * 6; const s = Math.sin(ph), c = Math.cos(ph); const A = run ? 38 : 24;
      lf = s * A; lb = -s * A;
      kf = 4 + Math.max(0, c) * (run ? 85 : 42); kb = 4 + Math.max(0, -c) * (run ? 85 : 42);
      af = -s * (run ? 45 : 22); ab = s * (run ? 45 : 22); ef = run ? 85 : 18 + Math.max(0, -s) * 12; eb = run ? 85 : 18 + Math.max(0, s) * 12;
      tilt = run ? 9 : 2; bob = -Math.abs(Math.cos(ph)) * (run ? 10 : 5) + (run ? 5 : 2.5); break;
    }
    case 'talk': af = 32 + g * 12; ef = 62 + g * 10; ab = -4; eb = 14; break;
    case 'point': af = 88; ef = 4; break;
    case 'think': af = 22; ef = 140; ab = 18; eb = 78; break;
    case 'phone': af = 20; ef = 140; break;
    case 'hold': af = 26; ef = 72; ab = 24; eb = 74; break;
    case 'cross': af = 18; ef = 108; ab = 20; eb = 104; break;
    case 'shrug': af = 40; ef = 88; ab = -40; eb = -88; break;
    case 'facepalm': af = 8; ef = 160; ab = -4; tilt = 4; break;
    case 'armsUp': af = 158 + g * 6; ab = -158 - g * 6; ef = 12; eb = -12; bob = -Math.abs(Math.sin(t * 0.2)) * 8; break;
    case 'count': af = 48; ef = 48; ab = 44; eb = 50; break;
    case 'present': af = 66; ef = -10; break;
    case 'sit': lf = 88; lb = 84; kf = 88; kb = 84; af = 30; ef = 46; ab = 26; eb = 50; sit = true; break;
    case 'mic': af = 22; ef = 132; ab = -32 - g * 8; eb = -28; break;
    case 'wave': af = 160 + Math.sin(t * 0.35) * 14; ef = 14; break;
    case 'handsUp': af = 168; ab = -168; ef = 16; eb = -16; break;
    case 'reach': af = 78; ef = 8; ab = 68; eb = 10; tilt = 6; break;
    case 'slump': af = 2; ab = -2; tilt = 8; bob = 4; kf = 8; kb = 8; break;
  }
  return {lf, lb, kf, kb, af, ab, ef, eb, tilt, bob, sit};
}

export const Human: React.FC<HumanProps> = (p) => {
  const fr = useCurrentFrame(); const frame = p.still ? 0 : fr;
  const mouth = useMouth(); const {dur} = useShot();
  // движение и смены состояний
  const mf = p.moveFrom ?? 0, mt = Math.max((p.moveTo ?? dur), mf + 1);
  const mk = p.x2 === undefined && p.y2 === undefined ? 0 : Math.max(0, Math.min(1, (fr - mf) / (mt - mf)));
  const moving = mk > 0 && mk < 1;
  const px = p.x + ((p.x2 ?? p.x) - p.x) * (0.5 - 0.5 * Math.cos(Math.PI * mk));
  const py = p.y + ((p.y2 ?? p.y) - p.y) * (0.5 - 0.5 * Math.cos(Math.PI * mk));
  const dirMove = (p.x2 ?? p.x) >= p.x ? 1 : -1;
  const facing0 = p.facing ?? (p.x2 !== undefined ? dirMove : 1);
  const facing = p.turnAt !== undefined && fr >= p.turnAt ? (-facing0 as 1 | -1) : facing0;
  const poseNow: HPose = moving ? (p.run ? 'run' : 'walk') : (p.pose3 && fr >= (p.pose3At ?? 0)) ? p.pose3 : (p.pose2 && fr >= (p.poseAt ?? 0)) ? p.pose2 : (p.pose ?? 'stand');
  const exprNow: HExpr = (p.expr3 && fr >= (p.expr3At ?? 0)) ? p.expr3 : (p.expr2 && fr >= (p.exprAt ?? 0)) ? p.expr2 : (p.expr ?? 'neutral');
  const enterOp = p.enterAt === undefined ? 1 : Math.max(0, Math.min(1, (fr - p.enterAt) / 8));
  if (p.enterAt !== undefined && fr < p.enterAt) return null;
  const h = hash(p.name);
  const L = p.look; const old = !!L.old;
  const sc = (p.s ?? 1) * (L.tall ?? 1);
  const pose = poseNow;
  const a = angles(pose, frame, h, p.speed ?? 1);
  const skin = L.skin ?? P.skin2;
  const W = L.wide ?? 1; const bw = 94 * W;
  const TH = 100, SH = 96, UA = 80, FA = 72;
  const hipY = a.sit ? -SH - 8 : -(TH + SH + 6);
  const shY = hipY - 150; const headY = shY - 44; const HS = 1.3;
  const tilt = a.tilt + (old ? 5 : 0);
  const per = 100 + Math.floor(h * 80); const ph = (frame + Math.floor(h * 300)) % per;
  const blink = !p.still && ph < 4;
  const open = p.talk ? Math.min(1, mouth * 1.7) : 0;
  const ex = exprNow;
  const tee = L.top === 'tshirt';
  const sleeve = L.topC; const sleeveBack = dark(L.topC, 0.14);
  const pants = L.pants ?? P.char; const shoes = L.shoes ?? '#1B1E26';
  const skirt = L.top === 'dress' ? (L.skirt ?? L.topC) : L.skirt;
  const legC = skirt ? (L.pants && L.pants !== skin ? L.pants : skin) : pants;
  const shX = bw * 0.47;
  // руки
  const arm = (ang: number, el: number, sx: number) => { const s0: Pt = [sx, shY + 14]; const e1 = end(s0[0], s0[1], ang, UA); const e2 = end(e1[0], e1[1], ang + el, FA); return {s0, e1, e2, dir: ang + el}; };
  const AF = arm(a.af, a.ef, shX * 0.78); const AB = arm(a.ab, a.eb, -shX * 0.78);
  // ноги: бедро вперёд, голень назад (колено)
  const leg = (ang: number, knee: number, hx: number) => { const h0: Pt = [hx, hipY]; const k = end(h0[0], h0[1], ang, TH); const an = end(k[0], k[1], ang - knee, SH); return {h0, k, an, sh: ang - knee}; };
  const LF = leg(a.lf, a.kf, 9), LB = leg(a.lb, a.kb, -9);
  const gid = 'sh' + Math.floor(h * 1e9);
  const coatLong = L.top === 'coat';
  const torso = `M ${-12} ${shY - 8} L ${12} ${shY - 8} C ${bw * 0.34} ${shY - 6} ${bw * 0.48} ${shY} ${bw * 0.49} ${shY + 22} C ${bw * 0.48} ${shY + 60} ${bw * 0.37} ${shY + 90} ${bw * 0.38} ${shY + 112} L ${bw * 0.4} ${hipY + 8} L ${-bw * 0.4} ${hipY + 8} L ${-bw * 0.38} ${shY + 112} C ${-bw * 0.37} ${shY + 90} ${-bw * 0.48} ${shY + 60} ${-bw * 0.49} ${shY + 22} C ${-bw * 0.48} ${shY} ${-bw * 0.34} ${shY - 6} ${-12} ${shY - 8} Z`;
  const armSeg = (A: typeof AF, back: boolean): [Pt, Pt, number, number, string][] => {
    const c = back ? sleeveBack : sleeve; const fore = tee ? (back ? dark(skin, 0.1) : skin) : c;
    return [[A.s0, A.e1, 21, 17, c], [A.e1, A.e2, 17, 13, fore]];
  };
  const legSeg = (G: typeof LF, back: boolean): [Pt, Pt, number, number, string][] => {
    const c = back ? dark(legC, 0.12) : legC; return [[G.h0, G.k, 30, 23, c], [G.k, G.an, 23, 16, c]];
  };
  return (
    <g transform={`translate(${px},${py + a.bob * sc}) scale(${sc * facing},${sc}) rotate(${p.rot ?? 0})`} opacity={(p.opacity ?? 1) * enterOp}>
      <defs>
        <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.3} /><stop offset="0.4" stopColor="#000" stopOpacity={0.05} /><stop offset="0.82" stopColor="#fff" stopOpacity={0.1} /><stop offset="1" stopColor="#000" stopOpacity={0.08} /></linearGradient>
        <linearGradient id={gid + 'v'} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.08} /><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.22} /></linearGradient>
        <radialGradient id={gid + 'g'}><stop offset="0" stopColor="#0A0C14" stopOpacity={0.38} /><stop offset="0.6" stopColor="#0A0C14" stopOpacity={0.16} /><stop offset="1" stopColor="#0A0C14" stopOpacity={0} /></radialGradient>
      </defs>
      {p.shadow !== false && <ellipse cx={0} cy={3} rx={bw * 0.85} ry={14} fill={`url(#${gid}g)`} />}
      <g transform={`rotate(${tilt * 0.3},0,${hipY})`}>
        {/* задняя рука */}
        <Limb segs={armSeg(AB, true)} id={gid + "ab"} />
        <Hand x={AB.e2[0]} y={AB.e2[1]} dir={AB.dir} skin={dark(skin, 0.08)} />
        {p.item2 && (p.item2At === undefined || fr >= p.item2At) && <g transform={`translate(${AB.e2[0]},${AB.e2[1]}) scale(0.78)`}><ItemDraw kind={p.item2} x={0} y={0} /></g>}
        {/* задняя нога */}
        <Limb segs={legSeg(LB, true)} id={gid + "lb"} />
        <Shoe x={LB.an[0]} y={LB.an[1]} c={dark(shoes, 0.1)} rot={a.sit ? 0 : LB.sh * 0.35} />
        {/* таз */}
        <path d={`M ${-bw * 0.4} ${hipY - 16} L ${bw * 0.4} ${hipY - 16} L ${bw * 0.38} ${hipY + 18} Q 0 ${hipY + 26} ${-bw * 0.38} ${hipY + 18} Z`} fill={skirt ? skirt : pants} stroke={line(skirt ?? pants)} strokeWidth={LW} />
        {/* передняя нога */}
        <Limb segs={legSeg(LF, false)} id={gid + "lf"} />
        <Shoe x={LF.an[0]} y={LF.an[1]} c={shoes} rot={a.sit ? 0 : LF.sh * 0.35} />
        <g transform={`rotate(${tilt},0,${hipY})`}>
          {skirt && <path d={`M ${-bw * 0.42} ${hipY - 12} L ${bw * 0.42} ${hipY - 12} L ${bw * 0.56} ${hipY + (a.sit ? 40 : 96)} Q 0 ${hipY + (a.sit ? 50 : 104)} ${-bw * 0.56} ${hipY + (a.sit ? 40 : 96)} Z`} fill={skirt} stroke={line(skirt)} strokeWidth={LW} strokeLinejoin="round" />}
          {skirt && <path d={`M ${-bw * 0.1} ${hipY} L ${-bw * 0.16} ${hipY + 90} M ${bw * 0.18} ${hipY} L ${bw * 0.26} ${hipY + 86}`} stroke={dark(skirt, 0.2)} strokeWidth={2.5} opacity={0.6} />}
          {coatLong && <path d={`M ${-bw * 0.44} ${hipY - 10} L ${bw * 0.44} ${hipY - 10} L ${bw * 0.5} ${hipY + 84} L ${-bw * 0.5} ${hipY + 84} Z`} fill={L.topC} stroke={line(L.topC)} strokeWidth={LW} strokeLinejoin="round" />}
          {coatLong && <path d={`M ${bw * 0.05} ${hipY - 10} L ${bw * 0.08} ${hipY + 84}`} stroke={line(L.topC)} strokeWidth={2} />}
          {L.top === 'hoodie' && <path d={`M ${-bw * 0.3} ${shY + 2} Q 0 ${shY - 30} ${bw * 0.3} ${shY + 2} Z`} fill={dark(L.topC, 0.15)} stroke={line(L.topC)} strokeWidth={LW} />}
          {/* шея */}
          <rect x={-10} y={shY - 20} width={20} height={24} fill={skin} stroke={line(skin)} strokeWidth={LW} />
          <rect x={-10} y={shY - 16} width={20} height={8} fill={dark(skin, 0.16)} />
          {/* торс */}
          <path d={torso} fill={L.topC} stroke={line(L.topC)} strokeWidth={LW} strokeLinejoin="round" />
          <TopDetail L={L} bw={bw} shY={shY} hipY={hipY} skin={skin} />
          <path d={torso} fill={`url(#${gid})`} /><path d={torso} fill={`url(#${gid}v)`} />
          {/* складки у подмышек */}
          <path d={`M ${-bw * 0.42} ${shY + 40} q 8 10 4 22 M ${bw * 0.42} ${shY + 40} q -8 10 -4 22`} stroke={dark(L.topC, 0.3)} strokeWidth={2} fill="none" opacity={0.6} />
          {/* голова */}
          <g transform={`translate(0,${headY}) scale(${HS}) rotate(${p.still ? 0 : Math.sin(frame * 0.04 + h * 20) * 2 + (ex === 'sad' || pose === 'slump' ? 8 : 0)})`}>
            <Head L={L} skin={skin} blink={blink} ex={ex} open={open} gx={(p.gaze ?? 0) * 1.6} gy={(p.gazeY ?? 0) * 1.2} old={old} frame={frame} h={h} id={gid} />
            {p.sweat && <path d="M 26 -18 q 4 7 0 10 q -4 -3 0 -10 z" fill={P.ice} stroke={line(P.ice)} strokeWidth={1.5} transform={`translate(0,${(frame % 30) * 0.4})`} />}
          </g>
        </g>
        {/* передняя рука */}
        <Limb segs={armSeg(AF, false)} id={gid + "af"} />
        {p.item && <g transform={`translate(${AF.e2[0]},${AF.e2[1]}) scale(0.78)`}><ItemDraw kind={p.item} x={0} y={0} /></g>}
        <Hand x={AF.e2[0]} y={AF.e2[1]} dir={AF.dir} skin={skin} />
      </g>
    </g>
  );
};

// кисть: ладонь + большой палец, ориентирована по направлению предплечья
const Hand: React.FC<{x: number; y: number; dir: number; skin: string}> = ({x, y, dir, skin}) => (
  <g transform={`translate(${x},${y}) rotate(${-dir})`}>
    <path d="M -7 -2 Q -9 10 -6 17 Q -1 22 4 18 Q 8 12 7 -2 Z" fill={skin} stroke={line(skin)} strokeWidth={2.2} strokeLinejoin="round" />
    <path d="M 6 2 Q 13 6 11 12 Q 8 13 5 9" fill={skin} stroke={line(skin)} strokeWidth={2.2} strokeLinejoin="round" />
    <path d="M -3 12 L -3 17 M 1 12 L 1 18" stroke={line(skin)} strokeWidth={1.2} opacity={0.6} />
  </g>
);
const Shoe: React.FC<{x: number; y: number; c: string; rot?: number}> = ({x, y, c, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${-rot})`}>
    <path d="M -9 -8 Q -2 -12 8 -9 Q 26 -6 28 2 L 28 6 L -11 6 Q -12 -2 -9 -8 Z" fill={c} stroke={line(c)} strokeWidth={LW} strokeLinejoin="round" />
    <path d="M -11 4 L 28 4" stroke={lite(c, 0.3)} strokeWidth={2.5} />
  </g>
);

const TopDetail: React.FC<{L: HLook; bw: number; shY: number; hipY: number; skin: string}> = ({L, bw, shY, hipY, skin}) => {
  const t2 = L.top2 ?? P.white; const yT = shY - 6; const ln = line(L.topC); const dk = dark(L.topC, 0.25);
  switch (L.top) {
    case 'suit': case 'blazer': return <g>
      <path d={`M ${-bw * 0.13} ${yT} L 0 ${shY + 56} L ${bw * 0.13} ${yT} Z`} fill={L.top === 'blazer' && !L.tie ? L.top2 ?? skin : t2} stroke={line(t2)} strokeWidth={2} strokeLinejoin="round" />
      {L.tie && <path d={`M -5 ${yT + 4} L 5 ${yT + 4} L 7 ${shY + 46} L 0 ${shY + 56} L -7 ${shY + 46} Z`} fill={L.tie} stroke={line(L.tie)} strokeWidth={1.8} strokeLinejoin="round" />}
      <path d={`M ${-bw * 0.16} ${yT} L ${-bw * 0.27} ${shY + 30} L ${-bw * 0.09} ${shY + 40} L 0 ${shY + 62} M ${bw * 0.16} ${yT} L ${bw * 0.27} ${shY + 30} L ${bw * 0.09} ${shY + 40} L 0 ${shY + 62}`} stroke={ln} strokeWidth={2.2} fill="none" strokeLinejoin="round" />
      <path d={`M ${-bw * 0.16} ${yT} L ${-bw * 0.27} ${shY + 30} L ${-bw * 0.09} ${shY + 40} L 0 ${shY + 62} L ${-bw * 0.13} ${yT} Z`} fill={dk} opacity={0.5} />
      <line x1={0} y1={shY + 62} x2={0} y2={hipY + 8} stroke={ln} strokeWidth={1.8} />
      <circle cx={3} cy={shY + 80} r={2.6} fill={ln} /><circle cx={3} cy={shY + 104} r={2.6} fill={ln} />
      <path d={`M ${bw * 0.16} ${shY + 34} l 16 0`} stroke={L.tie ?? P.white} strokeWidth={4} />
      <path d={`M ${-bw * 0.36} ${hipY - 20} l 22 0 M ${bw * 0.14} ${hipY - 20} l 22 0`} stroke={ln} strokeWidth={1.8} opacity={0.7} />
      {L.badge && <circle cx={-bw * 0.22} cy={shY + 40} r={6} fill={P.gold} stroke={line(P.gold)} strokeWidth={1.5} />}
    </g>;
    case 'hoodie': return <g>
      <path d={`M -7 ${yT + 6} L -9 ${shY + 44} M 7 ${yT + 6} L 9 ${shY + 44}`} stroke={lite(L.topC, 0.6)} strokeWidth={2.5} strokeLinecap="round" />
      <path d={`M ${-bw * 0.24} ${hipY - 34} L ${bw * 0.24} ${hipY - 34} L ${bw * 0.2} ${hipY - 2} L ${-bw * 0.2} ${hipY - 2} Z`} fill={dk} opacity={0.35} stroke={ln} strokeWidth={1.8} />
      <rect x={-bw * 0.4} y={hipY - 4} width={bw * 0.8} height={12} fill={dk} opacity={0.4} />
      {L.top2 && <path d={`M ${-bw * 0.32} ${shY + 34} L ${bw * 0.32} ${shY + 34}`} stroke={L.top2} strokeWidth={6} opacity={0.85} />}
    </g>;
    case 'cardigan': return <g>
      <path d={`M ${-bw * 0.12} ${yT} L 0 ${shY + 40} L ${bw * 0.12} ${yT} Z`} fill={t2} stroke={line(t2)} strokeWidth={1.8} />
      <line x1={0} y1={shY + 40} x2={0} y2={hipY + 8} stroke={ln} strokeWidth={2} />
      {[56, 80, 104].map((d) => <circle key={d} cx={4} cy={shY + d} r={2.6} fill={P.cream} stroke={ln} strokeWidth={1} />)}
      <rect x={-bw * 0.4} y={hipY - 6} width={bw * 0.8} height={14} fill={dk} opacity={0.35} />
      {L.necklace && <path d={`M ${-bw * 0.1} ${yT + 2} Q 0 ${shY + 26} ${bw * 0.1} ${yT + 2}`} fill="none" stroke={L.necklace} strokeWidth={2.4} />}
    </g>;
    case 'sweater': return <g><path d={`M ${-bw * 0.14} ${yT} Q 0 ${yT + 14} ${bw * 0.14} ${yT}`} fill="none" stroke={ln} strokeWidth={3} />
      <rect x={-bw * 0.4} y={hipY - 6} width={bw * 0.8} height={14} fill={dk} opacity={0.4} />
      {L.top2 && <path d={`M ${-bw * 0.44} ${shY + 46} L ${bw * 0.44} ${shY + 46} M ${-bw * 0.43} ${shY + 58} L ${bw * 0.43} ${shY + 58}`} stroke={L.top2} strokeWidth={5} />}</g>;
    case 'shirt': case 'uniform': return <g>
      <path d={`M ${-bw * 0.15} ${yT - 2} L -2 ${yT + 14} L ${-bw * 0.03} ${yT + 2} Z M ${bw * 0.15} ${yT - 2} L 2 ${yT + 14} L ${bw * 0.03} ${yT + 2} Z`} fill={lite(L.top2 ?? L.topC, 0.1)} stroke={ln} strokeWidth={1.8} />
      <line x1={0} y1={yT + 14} x2={0} y2={hipY + 8} stroke={ln} strokeWidth={1.6} opacity={0.7} />
      {[40, 64, 88, 112].map((d) => <circle key={d} cx={0} cy={shY + d} r={1.8} fill={ln} />)}
      {L.tie && <path d={`M -4 ${yT + 12} L 4 ${yT + 12} L 6 ${shY + 62} L 0 ${shY + 70} L -6 ${shY + 62} Z`} fill={L.tie} stroke={line(L.tie)} strokeWidth={1.6} />}
      <path d={`M ${-bw * 0.3} ${shY + 28} l 18 0 l 0 16 l -18 0 z`} fill="none" stroke={ln} strokeWidth={1.6} opacity={0.7} />
      {L.top === 'uniform' && <path d={`M ${bw * 0.16} ${shY + 26} l 7 -4 l 7 4 l -1 10 l -6 4 l -6 -4 z`} fill={P.gold} stroke={line(P.gold)} strokeWidth={1.5} />}
    </g>;
    case 'dress': return <g><path d={`M ${-bw * 0.14} ${yT} Q 0 ${yT + 20} ${bw * 0.14} ${yT}`} fill={skin} stroke={ln} strokeWidth={2} />
      <rect x={-bw * 0.4} y={hipY - 18} width={bw * 0.8} height={8} fill={L.top2 ?? dk} opacity={0.7} />
      {L.necklace && <path d={`M ${-bw * 0.12} ${yT + 2} Q 0 ${yT + 22} ${bw * 0.12} ${yT + 2}`} fill="none" stroke={L.necklace} strokeWidth={2.4} />}</g>;
    case 'coat': return <g>
      <path d={`M ${-bw * 0.17} ${yT} L 0 ${shY + 48} L ${bw * 0.17} ${yT} Z`} fill={L.top2 ?? P.white} stroke={line(L.top2 ?? P.white)} strokeWidth={1.8} />
      {L.tie && <path d={`M -4 ${yT + 4} L 4 ${yT + 4} L 5 ${shY + 36} L 0 ${shY + 44} L -5 ${shY + 36} Z`} fill={L.tie} stroke={line(L.tie)} strokeWidth={1.5} />}
      <path d={`M ${-bw * 0.2} ${yT} L ${-bw * 0.32} ${shY + 36} L ${-bw * 0.05} ${shY + 54} M ${bw * 0.2} ${yT} L ${bw * 0.32} ${shY + 36} L ${bw * 0.05} ${shY + 54}`} stroke={ln} strokeWidth={2.4} fill="none" />
      <rect x={-bw * 0.42} y={hipY - 28} width={bw * 0.84} height={10} fill={dk} />
      {[76, 104].map((d) => <circle key={d} cx={bw * 0.08} cy={shY + d} r={3} fill={ln} />)}
    </g>;
    case 'tshirt': return <g><path d={`M ${-bw * 0.13} ${yT} Q 0 ${yT + 14} ${bw * 0.13} ${yT}`} fill="none" stroke={ln} strokeWidth={2.6} />
      {L.top2 && <circle cx={2} cy={shY + 54} r={13} fill={L.top2} stroke={line(L.top2)} strokeWidth={1.6} />}</g>;
  }
  return null;
};

const Head: React.FC<{L: HLook; skin: string; blink: boolean; ex: HExpr; open: number; gx: number; gy: number; old: boolean; frame: number; h: number; id: string}> = ({L, skin, blink, ex, open, gx, gy, old, frame, h, id}) => {
  const hc = L.hairC ?? '#2B1D14'; const hl = line(hc); const sl = line(skin); const fx = 3;
  const brow = {neutral: 0, happy: -2, smug: 3, shock: -5, sad: -5, angry: 6, worried: -4, greedy: 2, determined: 4, cry: -6}[ex];
  const face = `M -22 -6 Q -23 -30 1 -30 Q 25 -30 24 -6 Q 24 14 13 24 Q 6 29 1 29 Q -4 29 -11 24 Q -22 14 -22 -6 Z`;
  const eyeY = -3; const eyes = [-2 + fx, 13 + fx];
  const S = {fill: `url(#${id}hg)`, stroke: hl, strokeWidth: LW, strokeLinejoin: 'round' as const};
  const iris = ['#5A3A22', '#3E5F7A', '#4E6A3A', '#6B4A2A', '#2E2A26', '#4A5560'][Math.floor(h * 6) % 6];
  const lc = L.lips ?? mix(skin, '#A8453F', 0.38);
  const browC = L.hair === 'bald' ? dark(skin, 0.45) : dark(hc, 0.1);
  const bp = (x0: number, y0: number, xm: number, ym: number, x1: number, y1: number) => `M ${x0} ${y0 - 1.4} Q ${xm} ${ym - 1.2} ${x1} ${y1 - 0.3} L ${x1} ${y1 + 0.4} Q ${xm} ${ym + 1.1} ${x0} ${y0 + 1.4} Z`;
  return <g>
    <defs>
      <radialGradient id={id + 'fg'} cx="64%" cy="28%" r="80%"><stop offset="0" stopColor="#fff" stopOpacity={0.2} /><stop offset="0.45" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.2} /></radialGradient>
      <linearGradient id={id + 'hg'} x1="0.2" y1="0" x2="0.5" y2="1"><stop offset="0" stopColor={lite(hc, 0.08)} /><stop offset="1" stopColor={dark(hc, 0.22)} /></linearGradient>
      <radialGradient id={id + 'ir'} cx="45%" cy="40%" r="60%"><stop offset="0" stopColor={lite(iris, 0.35)} /><stop offset="1" stopColor={dark(iris, 0.25)} /></radialGradient>
    </defs>
    {/* волосы сзади */}
    {(L.hair === 'long' || L.hair === 'wavy') && <path d={`M -24 -14 Q -34 26 -30 52 Q -10 58 -16 30 Q -16 10 -18 -2 Z M 24 -14 Q 30 10 26 30 Q 24 44 30 50 Q 36 24 26 -14 Z`} {...S} />}
    {L.hair === 'bob' && <path d="M -26 -14 Q -31 18 -22 26 L 24 26 Q 31 18 26 -14 Z" {...S} />}
    {L.hair === 'ponytail' && <path d={`M -20 -22 Q -46 ${-8 + Math.sin(frame * 0.1) * 2} -36 30 Q -30 6 -18 -4 Z`} {...S} />}
    {L.hair === 'bun' && <ellipse cx={-14} cy={-28} rx={11} ry={10} {...S} />}
    {/* ухо */}
    <ellipse cx={-19} cy={0} rx={5} ry={8} fill={skin} stroke={sl} strokeWidth={LW} />
    <ellipse cx={-19.5} cy={0.5} rx={2.6} ry={5} fill={dark(skin, 0.2)} opacity={0.6} />
    <path d="M -20 -3 q 3 3 0 6" stroke={sl} strokeWidth={1.2} fill="none" />
    {L.earrings && <circle cx={-19} cy={10} r={2.6} fill={L.earrings} stroke={line(L.earrings)} strokeWidth={1} />}
    {/* лицо */}
    <path d={face} fill={skin} stroke={sl} strokeWidth={LW} />
    <path d="M -22 -6 Q -22 14 -11 24 Q -4 29 1 29 Q -8 22 -12 6 Q -14 -10 -22 -6 Z" fill={dark(skin, 0.12)} opacity={0.7} />
    <path d={face} fill={`url(#${id}fg)`} />
    <ellipse cx={18} cy={9} rx={5} ry={3.2} fill={P.coral} opacity={ex === 'happy' || ex === 'greedy' ? 0.16 : 0.07} />
    <path d={`M ${12 + fx} ${eyeY + 13} Q ${15 + fx} ${eyeY + 17} ${13 + fx} 20`} stroke={sl} strokeWidth={0.9} fill="none" opacity={0.28} />
    <path d="M -6 26 Q 1 30 9 26" stroke={dark(skin, 0.2)} strokeWidth={1.6} fill="none" opacity={0.35} />
    {/* волосы спереди */}
    <HairFront kind={L.hair} S={S} hc={hc} />
    {!['bald', 'buzz', 'curly'].includes(L.hair) && <g stroke={lite(hc, 0.32)} strokeWidth={0.9} fill="none" opacity={0.55} strokeLinecap="round"><path d="M -15 -25 Q -2 -32 13 -29" /><path d="M -9 -21 Q 4 -28 19 -23" /><path d="M -19 -14 Q -12 -24 -2 -27" /><path d="M 6 -31 Q 16 -30 22 -22" /></g>}
    {old && <g stroke={sl} strokeWidth={1.3} fill="none" opacity={0.55}><path d="M 9 8 q 2 5 6 7" /><path d="M -4 -18 q 9 -3 18 0" /><path d="M 22 -1 l 3 -1" /></g>}
    {/* брови: сужающиеся к краю */}
    <g fill={browC} opacity={0.92}>
      <path d={bp(eyes[0] - 6, eyeY - 7 - (brow < 0 ? -brow * 0.5 : 0), eyes[0], eyeY - 9 + brow * 0.2, eyes[0] + 5, eyeY - 7 + brow * 0.5)} />
      <path d={bp(eyes[1] - 4, eyeY - 7 + brow * 0.5, eyes[1] + 1, eyeY - 9 + brow * 0.2 - (ex === 'smug' ? 2 : 0), eyes[1] + 6.5, eyeY - 6.5 - (brow < 0 ? -brow * 0.5 : 0))} />
    </g>
    {/* глаза: миндалевидные, радужка с градиентом, линия ресниц, складка века */}
    {eyes.map((x, i) => { const eh = ex === 'shock' ? 4.8 : ex === 'happy' ? 2.6 : 3.7; const ew = 4.7;
      const al = `M ${x - ew} ${eyeY} Q ${x - 1} ${eyeY - eh * 1.25} ${x + ew} ${eyeY - 0.5} Q ${x + 0.5} ${eyeY + eh * 0.95} ${x - ew} ${eyeY} Z`;
      return blink ? <path key={i} d={`M ${x - ew} ${eyeY} Q ${x} ${eyeY + 1.8} ${x + ew} ${eyeY - 0.4}`} stroke="#2A1E1A" strokeWidth={1.7} fill="none" strokeLinecap="round" /> :
      <g key={i}>
        <clipPath id={id + 'e' + i}><path d={al} /></clipPath>
        <path d={al} fill="#F2ECE4" />
        <g clipPath={`url(#${id}e${i})`}>
          <circle cx={x + 0.8 + gx} cy={eyeY - 0.3 + gy} r={ex === 'shock' ? 2.1 : 2.75} fill={ex === 'greedy' ? '#C98410' : `url(#${id}ir)`} />
          <circle cx={x + 0.8 + gx} cy={eyeY - 0.3 + gy} r={1.15} fill="#0E0A08" />
          <circle cx={x + 1.7 + gx} cy={eyeY - 1.3 + gy} r={0.65} fill="#fff" opacity={0.9} />
          <path d={`M ${x - ew} ${eyeY - 4.5} L ${x + ew} ${eyeY - 4.5} L ${x + ew} ${eyeY - 3.1} Q ${x} ${eyeY - 3.6} ${x - ew} ${eyeY - 2.4} Z`} fill="#000" opacity={0.12} />
        </g>
        <path d={`M ${x - ew} ${eyeY} Q ${x - 1} ${eyeY - eh * 1.25} ${x + ew} ${eyeY - 0.5} l 1.2 -0.9`} stroke="#2A1E1A" strokeWidth={1.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${x - ew + 1} ${eyeY + 0.6} Q ${x + 0.5} ${eyeY + eh * 0.95 + 0.4} ${x + ew - 0.5} ${eyeY}`} stroke={sl} strokeWidth={0.8} fill="none" opacity={0.4} />
        <path d={`M ${x - ew + 0.6} ${eyeY - eh - 1.6} Q ${x} ${eyeY - eh - 3.4} ${x + ew - 0.4} ${eyeY - eh - 1.8}`} stroke={sl} strokeWidth={0.9} fill="none" opacity={0.45} />
        {(ex === 'sad' || ex === 'cry' || ex === 'smug') && <path d={`M ${x - ew} ${eyeY - 1.3} Q ${x - 1} ${eyeY - eh * 1.3} ${x + ew} ${eyeY - 1.6} L ${x + ew} ${eyeY - 0.6} Q ${x} ${eyeY - 1.6} ${x - ew} ${eyeY - 0.2} Z`} fill={dark(skin, 0.1)} />}
      </g>; })}
    {L.glasses && <g fill="none" stroke={L.glasses === 'chain' ? '#6B5A40' : '#2A2A30'} strokeWidth={1.8}>
      {L.glasses === 'square' ? <><rect x={eyes[0] - 7} y={eyeY - 6} width={13} height={10} rx={2} /><rect x={eyes[1] - 6} y={eyeY - 6} width={13} height={10} rx={2} /></> :
        <><circle cx={eyes[0]} cy={eyeY} r={6.5} /><circle cx={eyes[1]} cy={eyeY} r={6.5} /></>}
      <line x1={eyes[0] + 6} y1={eyeY - 1} x2={eyes[1] - 6} y2={eyeY - 1} /><line x1={eyes[0] - 7} y1={eyeY - 1} x2={-17} y2={-2} />
      {L.glasses === 'chain' && <path d="M -17 -2 Q -26 24 -14 40" stroke={P.gold} strokeWidth={1.4} />}
    </g>}
    {/* нос */}
    <path d={`M ${6 + fx} ${eyeY + 2} Q ${10 + fx} ${eyeY + 8} ${9.5 + fx} ${eyeY + 12} Q ${7 + fx} ${eyeY + 13.4} ${4.5 + fx} ${eyeY + 12} Q ${7 + fx} ${eyeY + 8} ${6 + fx} ${eyeY + 2} Z`} fill={dark(skin, 0.22)} opacity={0.45} />
    <path d={`M ${7 + fx} ${eyeY + 1} Q ${12 + fx} ${eyeY + 10} ${11 + fx} ${eyeY + 12} Q ${8 + fx} ${eyeY + 13} ${6 + fx} ${eyeY + 11}`} fill="none" stroke={sl} strokeWidth={1.35} strokeLinecap="round" opacity={0.85} />
    <ellipse cx={8 + fx} cy={eyeY + 11.6} rx={1.5} ry={0.8} fill={dark(skin, 0.5)} opacity={0.8} />
    <circle cx={10.6 + fx} cy={eyeY + 8.6} r={1.2} fill="#fff" opacity={0.22} />
    {/* рот */}
    <Mouth ex={ex} open={open} x={4 + fx} y={16} lips={L.lips} sl={sl} lc={lc} />
    {/* растительность */}
    {L.facial === 'mustache' && <path d={`M ${-3 + fx} 13 Q ${4 + fx} 9 ${12 + fx} 13 Q ${4 + fx} 11 ${-3 + fx} 13 Z`} fill={hc} stroke={hl} strokeWidth={1.4} />}
    {L.facial === 'stubble' && <path d="M -14 12 Q 1 34 22 10 Q 20 24 1 29 Q -10 26 -14 12 Z" fill={hc} opacity={0.2} />}
    {L.facial === 'beard' && <path d="M -20 0 Q -18 34 2 36 Q 22 34 24 2 Q 18 20 12 18 Q 3 14 -6 18 Q -14 20 -20 0 Z" {...S} />}
    {L.facial === 'goatee' && <path d={`M ${0 + fx} 22 Q ${4 + fx} 31 ${9 + fx} 22 Z`} fill={hc} stroke={hl} strokeWidth={1.4} />}
    {ex === 'cry' && <path d={`M ${eyes[0]} ${eyeY + 4} q -2 ${6 + (frame % 20) * 0.6} 0 ${10 + (frame % 20) * 0.6}`} stroke={P.sky} strokeWidth={2.2} fill="none" />}
    {L.headset && <g><path d="M -22 -6 Q -22 -40 1 -40 Q 25 -40 24 -6" fill="none" stroke="#1E1E24" strokeWidth={4} /><rect x={-25} y={-8} width={9} height={16} rx={3} fill="#2A2A30" /><path d="M -20 6 Q -10 26 12 20" fill="none" stroke="#1E1E24" strokeWidth={2.4} /><circle cx={13} cy={20} r={3} fill="#2A2A30" /></g>}
    {/* шляпы */}
    {L.hat === 'boater' && <g><ellipse cx={1} cy={-24} rx={36} ry={6} fill={L.hatC ?? '#E8D39A'} stroke={line(L.hatC ?? '#E8D39A')} strokeWidth={LW} /><path d="M -19 -25 L -18 -42 Q 1 -47 20 -42 L 21 -25 Z" fill={L.hatC ?? '#E8D39A'} stroke={line(L.hatC ?? '#E8D39A')} strokeWidth={LW} /><rect x={-18} y={-32} width={38} height={6} fill="#1E1E24" /></g>}
    {L.hat === 'fedora' && <g><ellipse cx={1} cy={-23} rx={38} ry={7} fill={L.hatC ?? P.char} stroke={line(L.hatC ?? P.char)} strokeWidth={LW} /><path d="M -21 -24 Q -22 -50 1 -51 Q 24 -50 23 -24 Z" fill={L.hatC ?? P.char} stroke={line(L.hatC ?? P.char)} strokeWidth={LW} /><path d="M -6 -51 Q 1 -44 8 -51" fill="none" stroke={line(L.hatC ?? P.char)} strokeWidth={2} /><rect x={-21} y={-31} width={44} height={5} fill="#141418" opacity={0.8} /></g>}
    {L.hat === 'cap' && <g><path d="M -23 -18 Q -22 -44 2 -44 Q 26 -43 24 -18 Z" fill={L.hatC ?? P.navy} stroke={line(L.hatC ?? P.navy)} strokeWidth={LW} /><path d="M 18 -19 Q 42 -21 44 -14 L 22 -13 Z" fill={L.hatC ?? P.navy} stroke={line(L.hatC ?? P.navy)} strokeWidth={LW} /><circle cx={4} cy={-34} r={4} fill={P.gold} /></g>}
  </g>;
};

const HairFront: React.FC<{kind: Hair; S: any; hc: string}> = ({kind, S, hc}) => {
  switch (kind) {
    case 'short': return <path d="M -23 -2 Q -27 -34 2 -34 Q 27 -34 25 -10 Q 18 -22 6 -22 Q -8 -24 -16 -14 Q -19 -8 -23 -2 Z" {...S} />;
    case 'buzz': return <path d="M -22 -10 Q -23 -32 2 -32 Q 25 -32 24 -12 Q 12 -24 2 -24 Q -12 -24 -22 -10 Z" {...S} opacity={0.85} />;
    case 'slick': return <g><path d="M -23 -2 Q -28 -36 3 -35 Q 28 -34 25 -8 Q 20 -24 0 -24 Q -14 -22 -23 -2 Z" {...S} /><path d="M -10 -29 Q 4 -32 18 -26" stroke="#fff" strokeOpacity={0.3} strokeWidth={2.5} fill="none" /></g>;
    case 'bald': return <g><path d="M -23 2 Q -24 -12 -18 -16 L -16 6 Z" {...S} /><path d="M -6 -26 Q 6 -30 16 -25" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} fill="none" /></g>;
    case 'side': return <path d="M -23 0 Q -28 -36 4 -35 Q 28 -33 25 -10 Q 22 -18 12 -23 Q 2 -18 -8 -25 Q -16 -14 -23 0 Z" {...S} />;
    case 'bob': return <path d="M -26 14 Q -31 -36 2 -35 Q 32 -34 27 12 Q 25 -8 22 -18 Q 6 -14 -8 -24 Q -20 -14 -22 4 Q -23 10 -26 14 Z" {...S} />;
    case 'long': case 'wavy': return <path d="M -25 18 Q -30 -37 2 -36 Q 33 -35 27 18 Q 26 -6 22 -18 Q 8 -26 -6 -24 Q -18 -18 -21 0 Q -22 10 -25 18 Z" {...S} />;
    case 'bun': case 'ponytail': return <path d="M -22 0 Q -26 -35 2 -34 Q 28 -33 25 -6 Q 19 -24 3 -25 Q -14 -25 -22 0 Z" {...S} />;
    case 'curly': return <g>{[[-20, -14], [-15, -27], [-3, -33], [10, -33], [20, -26], [24, -13], [-23, -1]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} {...S} />)}</g>;
  }
  return null;
};

const Mouth: React.FC<{ex: HExpr; open: number; x: number; y: number; lips?: string; sl: string; lc: string}> = ({ex, open, x, y, lips, sl, lc}) => {
  const st = {stroke: dark(lc, 0.35), strokeWidth: lips ? 2.4 : 1.7, strokeLinecap: 'round' as const, fill: 'none'};
  if (open > 0.12) return <ellipse cx={x} cy={y + 1} rx={5} ry={1.5 + open * 4.5} fill="#5A1E24" stroke={lips ?? sl} strokeWidth={1.6} />;
  switch (ex) {
    case 'happy': case 'greedy': return <g><path d={`M ${x - 7} ${y - 1} Q ${x} ${y + 7} ${x + 7} ${y - 1} Z`} fill="#fff" stroke={lips ?? sl} strokeWidth={1.8} strokeLinejoin="round" /></g>;
    case 'smug': return <path d={`M ${x - 6} ${y + 1} Q ${x + 2} ${y + 3} ${x + 7} ${y - 2}`} {...st} />;
    case 'shock': return <ellipse cx={x} cy={y + 2} rx={4} ry={5.5} fill="#5A1E24" stroke={lips ?? sl} strokeWidth={1.6} />;
    case 'sad': case 'cry': return <path d={`M ${x - 6} ${y + 3} Q ${x} ${y - 2} ${x + 6} ${y + 3}`} {...st} />;
    case 'angry': return <path d={`M ${x - 6} ${y + 2} L ${x + 6} ${y + 1}`} {...st} strokeWidth={2.6} />;
    case 'worried': return <path d={`M ${x - 6} ${y + 1} Q ${x - 3} ${y - 1} ${x} ${y + 1} Q ${x + 3} ${y + 3} ${x + 6} ${y}`} {...st} />;
    case 'determined': return <path d={`M ${x - 5} ${y + 1} L ${x + 6} ${y}`} {...st} />;
  }
  // нейтральный: верхняя и нижняя губа, тень под губой
  return <g>
    <path d={`M ${x - 6} ${y} Q ${x - 2} ${y - 1.9} ${x} ${y - 0.9} Q ${x + 2} ${y - 1.9} ${x + 6.5} ${y - 0.4} Q ${x} ${y + 0.7} ${x - 6} ${y} Z`} fill={dark(lc, 0.12)} />
    <path d={`M ${x - 5} ${y + 0.3} Q ${x} ${y + 0.9} ${x + 5.6} ${y} Q ${x + 0.6} ${y + 3.6} ${x - 5} ${y + 0.3} Z`} fill={lc} />
    <path d={`M ${x - 6} ${y} Q ${x} ${y + 1} ${x + 6.5} ${y - 0.4}`} stroke={dark(lc, 0.45)} strokeWidth={1.1} fill="none" strokeLinecap="round" />
    <path d={`M ${x - 2.5} ${y + 5} Q ${x + 0.5} ${y + 6} ${x + 3.5} ${y + 5}`} stroke={dark(lc, 0.3)} strokeWidth={1} fill="none" opacity={0.3} />
  </g>;
};
