// Тест марионетки из картинок Nano Banana на фоне деревни: подходит к камере вразвалку,
// оглядывается, машет, смеётся. Моргание, дыхание, тень, дождь, свечение фонарей.
import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BearPuppet, PuppetState} from './Puppet2D';
import {rnd} from '../lib/util';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.inOut(Easing.cubic);
const L = (f: number, a: number, b: number, x: number, y: number, e = io) => interpolate(f, [a, Math.max(b, a + 1)], [x, y], {...cl, easing: e});
const BG_W = 1376, BG_H = 768;

const Rain2D: React.FC<{f: number; n?: number; op?: number; len?: number}> = ({f, n = 260, op = 0.35, len = 38}) => {
  const {width, height} = useVideoConfig();
  const drops = useMemo(() => Array.from({length: n}, (_, i) => [rnd(i) * (width + 200) - 100, rnd(i * 3.1) * height, 0.7 + rnd(i * 5.3) * 0.6]), [n, width, height]);
  return (
    <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
      {drops.map(([x, y0, sp], i) => {
        const y = (y0 + f * 38 * sp) % (height + 80) - 40;
        const xx = x - y * 0.08;
        return <line key={i} x1={xx} y1={y} x2={xx - len * 0.08} y2={y + len * sp} stroke="#b9d0ff" strokeWidth={1.4} opacity={op * (0.6 + 0.4 * sp)} />;
      })}
    </svg>
  );
};

export const ToonDemo3: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const s = 1.46 + L(f, 0, 240, 0, 0.06, Easing.inOut(Easing.sin));
  const bx = (width - BG_W * s) / 2 + Math.sin(f * 0.02) * 3, by = (height - BG_H * s) / 2 - 40 + Math.sin(f * 0.031) * 2;
  const pt = (x: number, y: number) => ({left: bx + x * s, top: by + y * s});
  const fl = (k: number) => 0.85 + 0.15 * Math.sin(f * 0.37 + k) * Math.sin(f * 0.13 + k * 2);
  const glows = [[1090, 308, 120], [296, 370, 90], [205, 380, 70], [1283, 388, 60], [935, 268, 60], [520, 285, 50]];

  // ---- игра персонажа ----
  const walkAmt = L(f, 100, 118, 1, 0);
  const p = f * 0.24;
  const st: PuppetState = {
    x: L(f, 0, 110, 905, 900) + Math.sin(p) * 6 * walkAmt,
    y: L(f, 0, 110, 690, 1045, Easing.out(Easing.quad)),
    scale: L(f, 0, 110, 0.36, 1.02, Easing.out(Easing.quad)),
    lean: Math.sin(p) * 3.2 * walkAmt,
    bob: Math.abs(Math.sin(p)) * 10 * walkAmt,
    footR: Math.max(0, Math.sin(p)) * 22 * walkAmt,
    footL: Math.max(0, -Math.sin(p)) * 22 * walkAmt,
    armR: Math.sin(p) * 12 * walkAmt,
    armL: -Math.sin(p) * 12 * walkAmt,
    face: {neutral: 1, happy: 0},
  };
  // оглядывается
  st.headTilt = L(f, 112, 126, 0, -9) + L(f, 128, 146, 0, 17) + L(f, 148, 158, 0, -8);
  st.headTurn = L(f, 112, 126, 0, -8) + L(f, 128, 146, 0, 16) + L(f, 148, 158, 0, -8);
  // машет левой лапой
  const wave = L(f, 150, 162, 0, 1, Easing.out(Easing.back(1.6))) * L(f, 186, 198, 1, 0);
  st.armL = (st.armL ?? 0) + wave * (138 + Math.sin((f - 150) * 0.55) * 16);
  st.headTilt += wave * 6;
  // смеётся: лицо, подпрыгивание живота, лапы на живот
  const joy = L(f, 186, 194, 0, 1);
  st.face = {neutral: 1 - joy, happy: joy};
  const laugh = joy * L(f, 230, 240, 1, 0.4);
  st.squash = Math.sin(f * 0.95) * 0.022 * laugh;
  st.bob = (st.bob ?? 0) + Math.abs(Math.sin(f * 0.95)) * 6 * laugh;
  st.headTilt += Math.sin(f * 0.47) * 4 * laugh;
  st.armR = (st.armR ?? 0) + joy * 28;
  st.armL = (st.armL ?? 0) + joy * 28;

  return (
    <AbsoluteFill style={{background: '#0b1226', overflow: 'hidden', filter: 'contrast(1.05) saturate(1.06)'}}>
      <Img src={staticFile('toon/bg_village.jpg')} style={{position: 'absolute', width: BG_W * s, height: BG_H * s, left: bx, top: by, filter: 'blur(1.4px) brightness(0.92)'}} />
      {glows.map(([x, y, r], i) => {
        const q = pt(x, y);
        return <div key={i} style={{position: 'absolute', left: q.left - r * s / 2, top: q.top - r * s / 2, width: r * s, height: r * s, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,190,100,0.55) 0%, rgba(255,150,60,0.18) 40%, rgba(255,140,60,0) 70%)', mixBlendMode: 'screen', opacity: fl(i)}} />;
      })}
      <Rain2D f={f} n={160} op={0.22} len={26} />
      <BearPuppet st={st} f={f} name="dad" />
      <Rain2D f={f + 500} n={140} op={0.4} len={48} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(40,70,160,0.18) 0%, rgba(0,0,0,0) 45%, rgba(255,150,70,0.08) 100%)', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 280px rgba(0,0,10,0.7)'}} />
      <svg width={width} height={height} style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay'}}>
        <filter id="g3"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 50} /></filter>
        <rect width="100%" height="100%" filter="url(#g3)" />
      </svg>
    </AbsoluteFill>
  );
};
