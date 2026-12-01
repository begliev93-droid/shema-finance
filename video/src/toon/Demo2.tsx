// Доработанный вариант А: фон из Nano Banana + 3D-герои (плюш) + параллакс, тени на мостовой, пост-обработка.
import React from 'react';
import {AbsoluteFill, Img, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {PlushCtx} from './Rig';
import {RainScene} from './Demo';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const BG_W = 1376, BG_H = 768;

export const ToonDemo2: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  // фон наезжает медленнее героев → глубина; сдвиг против движения камеры → параллакс
  const s0 = 1.46, s = s0 + interpolate(f, [0, 240], [0, 0.05], {...cl, easing: Easing.inOut(Easing.sin)});
  const camX = interpolate(f, [0, 240], [-0.7, -0.05], cl);
  const bx = (width - BG_W * s) / 2 + camX * -28 + Math.sin(f * 0.02) * 3;
  const by = (height - BG_H * s) / 2 - 40 + Math.sin(f * 0.031) * 2;
  const pt = (x: number, y: number) => ({left: bx + x * s, top: by + y * s});
  const fl = (k: number) => 0.85 + 0.15 * Math.sin(f * 0.37 + k) * Math.sin(f * 0.13 + k * 2);
  const glows = [[1090, 308, 120], [296, 370, 90], [205, 380, 70], [1283, 388, 60], [935, 268, 60], [520, 285, 50]];
  return (
    <AbsoluteFill style={{background: '#0b1226', overflow: 'hidden', filter: 'contrast(1.06) saturate(1.08)'}}>
      {/* фон: лёгкое размытие = глубина резкости */}
      <Img src={staticFile('toon/bg_village.jpg')} style={{position: 'absolute', width: BG_W * s, height: BG_H * s, left: bx, top: by, filter: 'blur(1.6px) brightness(0.92)'}} />
      {/* свечение фонарей и окон, мерцает */}
      {glows.map(([x, y, r], i) => {
        const p = pt(x, y);
        return <div key={i} style={{position: 'absolute', left: p.left - r * s / 2, top: p.top - r * s / 2, width: r * s, height: r * s, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,190,100,0.55) 0%, rgba(255,150,60,0.18) 40%, rgba(255,140,60,0) 70%)', mixBlendMode: 'screen', opacity: fl(i)}} />;
      })}
      <PlushCtx.Provider value={true}>
        <ThreeCanvas linear={false} width={width} height={height} shadows="soft" gl={{antialias: true, alpha: true}} dpr={1} style={{position: 'absolute', inset: 0}}>
          <RainScene v2 />
        </ThreeCanvas>
      </PlushCtx.Provider>
      {/* тёплая цветокоррекция снизу, холодная сверху */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(40,70,160,0.18) 0%, rgba(0,0,0,0) 45%, rgba(255,150,70,0.08) 100%)', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 280px rgba(0,0,10,0.7)'}} />
      {/* плёночное зерно: новое зерно каждый кадр */}
      <svg width={width} height={height} style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay'}}>
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 50} /></filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};
