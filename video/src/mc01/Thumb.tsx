// Превью mc01 (1280×720): шокированный Мозг + огромный торт + глюкозы; текст 1–3 слова, толстая обводка. 3 варианта для A/B.
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {BrainChar} from '../toon/Brain';
import {EXPR} from '../toon/Rig';
import {Env} from '../toon/Organs';
import {Cam, Glucose, SPH, glow, sk} from './kit';
import {loadFonts} from '../lib/fonts';

const Cake: React.FC = () => (
  <group position={[1.3, -0.9, 0]} rotation={[0.25, -0.5, 0]}>
    {[0, 1, 2].map((k) => <React.Fragment key={k}>
      <mesh position={[0, k * 0.55, 0]}><cylinderGeometry args={[1.25, 1.25, 0.42, 64]} /><meshPhysicalMaterial color="#5a2c18" roughness={0.6} sheen={1} sheenColor="#a06040" /></mesh>
      <mesh position={[0, k * 0.55 + 0.25, 0]}><cylinderGeometry args={[1.27, 1.27, 0.1, 64]} /><meshPhysicalMaterial color="#fff2e6" roughness={0.3} clearcoat={0.6} /></mesh>
    </React.Fragment>)}
    {Array.from({length: 10}, (_, i) => { const a = (i / 10) * Math.PI * 2; return <mesh key={i} geometry={SPH} position={[Math.cos(a) * 1.0, 1.45, Math.sin(a) * 1.0]} scale={0.16} material={sk('#fff2e6')} />; })}
    <mesh geometry={SPH} position={[0, 1.62, 0]} scale={0.24} material={sk('#e0102a', {clearcoat: 1, roughness: 0.1})} />
  </group>
);

const Scene: React.FC = () => (
  <>
    <color attach="background" args={['#0b1430']} />
    <Env />
    <Cam pos={[0, 0.3, 6.2]} look={[0, 0.1, 0]} fov={40} />
    <ambientLight intensity={0.45} />
    <directionalLight position={[3, 5, 6]} intensity={2.8} color="#fff0e0" />
    <directionalLight position={[-5, 2, -3]} intensity={3} color="#3fd8ff" />
    <pointLight position={[1.5, 1, 2]} intensity={15} distance={8} color="#ff9a60" />
    <pointLight position={[-1.5, 0.5, 3.5]} intensity={22} distance={7} color="#ffe6f0" />
    <BrainChar f={40} e={{...EXPR.shocked, lookX: 0.7, lookY: -0.2}} pos={[-2.0, -0.75, 1.0]} rotY={0.5} scale={1.3} sweat={1} />
    <Cake />
    {[[2.7, 1.9, 0.5], [3.3, 0.6, 1], [0.1, -1.6, 1.6], [2.9, -1.6, 1.4], [0.3, 0.9, 1.4]].map((p, i) => <Glucose key={i} p={p as [number, number, number]} f={10 + i * 7} seed={i} mood={i % 2 ? 'shock' : 'happy'} s={0.75} rot={(i - 2) * 0.2} />)}
    {Array.from({length: 30}, (_, i) => <mesh key={i} geometry={SPH} position={[Math.sin(i * 2.3) * 4.5, Math.cos(i * 1.7) * 2.6, -2 - (i % 5)]} scale={0.05 + (i % 4) * 0.03} material={glow(i % 2 ? '#5ff2ff' : '#ffd84a', 1.5)} />)}
  </>
);

export const Mc01Thumb: React.FC<{lines: string[]; accent?: number}> = ({lines, accent = 0}) => {
  loadFonts();
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#0b1430'}}>
      <ThreeCanvas linear={false} width={width} height={height} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2}} dpr={1}><Scene /></ThreeCanvas>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 70% 60%, rgba(0,0,0,0) 30%, rgba(0,0,20,0.55) 100%)'}} />
      <div style={{position: 'absolute', left: 40, top: 28, fontFamily: 'Rubik', fontWeight: 900, lineHeight: 0.98}}>
        {lines.map((l, i) => <div key={i} style={{fontSize: i === accent ? 128 : 92, color: i === accent ? '#ffd84a' : '#ffffff', WebkitTextStroke: '10px #0a0a14', paintOrder: 'stroke fill', textShadow: '0 8px 20px rgba(0,0,0,0.6)'}}>{l}</div>)}
      </div>
    </AbsoluteFill>
  );
};
