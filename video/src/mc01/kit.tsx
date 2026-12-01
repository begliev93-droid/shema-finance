// mc01 «Торт»: общий 3D-набор — живые молекулы, двери-транспортёры, ферменты, клетки, окружения.
import React, {useMemo} from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Env, skin} from '../toon/Organs';
import {rnd} from '../lib/util';

export const io = Easing.inOut(Easing.cubic);
export const L = (f: number, a: number, b: number, x: number, y: number, e: (t: number) => number = io) =>
  interpolate(f, [a, Math.max(b, a + 1)], [x, y], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const back = Easing.out(Easing.back(1.7));

// ---------- кэш геометрий и материалов ----------
const GC = new Map<string, THREE.BufferGeometry>();
export const G = <T extends THREE.BufferGeometry>(k: string, make: () => T): T => { if (!GC.has(k)) GC.set(k, make()); return GC.get(k) as T; };
const MC = new Map<string, THREE.Material>();
export const M = (k: string, make: () => THREE.Material) => { if (!MC.has(k)) MC.set(k, make()); return MC.get(k)!; };
export const SPH = G('sph', () => new THREE.SphereGeometry(1, 40, 28));
export const sk = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => M('sk' + color + JSON.stringify(o), () => skin(color, o));
export const glow = (color: string, i = 2) => M('gl' + color + i, () => new THREE.MeshStandardMaterial({color, emissive: color, emissiveIntensity: i, toneMapped: false}));
export const gold = () => M('gold', () => new THREE.MeshPhysicalMaterial({color: '#ffc63a', metalness: 0.95, roughness: 0.22, clearcoat: 0.6}));
const mWhite = () => M('eyeW', () => new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.1, clearcoat: 1}));
const mBlack = () => M('eyeB', () => new THREE.MeshPhysicalMaterial({color: '#140b10', roughness: 0.15, clearcoat: 1}));
const mMouth = () => M('mouth', () => new THREE.MeshStandardMaterial({color: '#4a0e1c', roughness: 0.6}));

// ---------- холст ----------
export const Cam: React.FC<{pos: number[]; look: number[]; fov?: number; shake?: number; f?: number; orbit?: number; yaw?: number}> = ({pos, look, fov = 35, shake = 0, f, orbit = 0.22, yaw = 0.16}) => {
  const {camera} = useThree();
  const cf = useCurrentFrame();
  const fr = f ?? cf;
  const sx = shake ? (Math.sin(fr * 2.3) + Math.sin(fr * 3.7)) * 0.02 * shake : 0, sy = shake ? Math.sin(fr * 2.9) * 0.02 * shake : 0;
  // облёт: поворот точки камеры вокруг цели по Y (медленно, плавно) + приподнятый ракурс
  const a = yaw + orbit * Math.sin(fr * 0.012);
  const dx = pos[0] - look[0], dz = pos[2] - look[2];
  const px = look[0] + dx * Math.cos(a) + dz * Math.sin(a), pz = look[2] - dx * Math.sin(a) + dz * Math.cos(a);
  camera.position.set(px + sx, pos[1] + sy + 0.15 * Math.sin(fr * 0.009), pz);
  (camera as THREE.PerspectiveCamera).fov = fov; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  camera.lookAt(look[0], look[1], look[2]);
  return null;
};
export const C3: React.FC<{children: React.ReactNode; exposure?: number}> = ({children, exposure = 1.15}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas linear={false} width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposure}} dpr={1}>
      <Env />{children}
    </ThreeCanvas>
  );
};

// ---------- окружения ----------
export type World = 'blood' | 'gut' | 'cell' | 'liver' | 'lab' | 'mouth' | 'void';
const WORLD: Record<World, {bg: string; fog: string; key: string; rim: string; bokeh: string[]}> = {
  blood: {bg: '#4a0814', fog: '#6a1020', key: '#ffd6c8', rim: '#ff8a7a', bokeh: ['#ff5a6a', '#ffb0a0']},
  gut: {bg: '#5a1a30', fog: '#7a2a40', key: '#fff0e6', rim: '#ffb0c8', bokeh: ['#ffc0d0', '#ffe0b0']},
  cell: {bg: '#5a2030', fog: '#8a3a40', key: '#fff2ea', rim: '#ffc0a0', bokeh: ['#ffd2a0', '#ff9a8a']},
  liver: {bg: '#6a2a1a', fog: '#8a3a24', key: '#ffe6d0', rim: '#ffb060', bokeh: ['#ffb060', '#ffe0a0']},
  lab: {bg: '#060c1c', fog: '#060c1c', key: '#fff0e4', rim: '#3fd8ff', bokeh: ['#5ff2ff', '#46ff9a']},
  mouth: {bg: '#4a0a20', fog: '#6a1430', key: '#fff0f0', rim: '#c080ff', bokeh: ['#ff9ad0', '#c8a0ff']},
  void: {bg: '#0d1630', fog: '#0d1630', key: '#ffffff', rim: '#7fd0ff', bokeh: ['#9fe0ff', '#ffffff']},
};
export const Stage: React.FC<{w: World; f: number; floor?: boolean; floorColor?: string; bokeh?: number; fogNear?: number; fogFar?: number}> =
({w, f, floor = false, floorColor, bokeh = 40, fogNear = 7, fogFar = 22}) => {
  const W = WORLD[w];
  const pts = useMemo(() => Array.from({length: bokeh}, (_, i) => ({x: (rnd(i * 1.3 + w.length) - 0.5) * 24, y: (rnd(i * 2.7) - 0.3) * 10, z: -5 - rnd(i * 4.4) * 9, s: 0.04 + rnd(i * 9) * 0.12, c: i % 2})), [bokeh, w]);
  return (
    <>
      <color attach="background" args={[W.bg]} />
      <fog attach="fog" args={[W.fog, fogNear, fogFar]} />
      <ambientLight intensity={0.4} color={W.key} />
      <hemisphereLight args={[W.key, W.bg, 0.6]} />
      <directionalLight position={[4, 7, 6]} intensity={2.3} color={W.key} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
      <directionalLight position={[-6, 3, -4]} intensity={2.2} color={W.rim} />
      {floor && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshPhysicalMaterial color={floorColor ?? W.fog} roughness={0.6} clearcoat={0.15} /></mesh>}
      <Tissue w={w} f={f} />
      {pts.slice(0, w === 'gut' || w === 'mouth' ? bokeh : 14).map((b, i) => <mesh key={i} geometry={SPH} position={[b.x + Math.sin(f * 0.01 + i) * 0.3, b.y + Math.sin(f * 0.02 + i * 2) * 0.2, b.z]} scale={b.s} material={glow(W.bokeh[b.c], 1.2)} />)}
    </>
  );
};

// ---------- окружение «внутри тела»: полость ткани, соседние клетки, капилляры с эритроцитами, волокна ----------
const TISSUE: Partial<Record<World, {wall: string; cells: string[]; nuc: string; cap: string}>> = {
  cell: {wall: '#b85a58', cells: ['#f2b48a', '#eaa07a', '#f6c49a'], nuc: '#b06a9a', cap: '#d8303f'},   // ткань поджелудочной
  liver: {wall: '#b0583a', cells: ['#c8644a', '#d07454', '#b85a3e'], nuc: '#7a3a6a', cap: '#d8303f'},  // печёночные балки
  blood: {wall: '#8a1a2a', cells: ['#c8384a', '#b02a3a', '#d84a5a'], nuc: '#7a1a4a', cap: '#ff3b48'},  // стенка сосуда (эндотелий)
  gut: {wall: '#c86a80', cells: ['#f0a0b4', '#e88aa0', '#f4b0c0'], nuc: '#a05a8a', cap: '#d8303f'},
};
export const Tissue: React.FC<{w: World; f: number}> = ({w, f}) => {
  const T = TISSUE[w];
  const cells = useMemo(() => Array.from({length: 34}, (_, i) => {
    const a = -Math.PI * 0.95 + rnd(i * 2.1 + 3) * Math.PI * 0.9, el = (rnd(i * 4.3) - 0.35) * 1.1, R = 11 + rnd(i * 6.1) * 3;
    return {x: Math.cos(a) * R * Math.cos(el), y: Math.sin(el) * R * 0.8 + 1, z: Math.sin(a) * R * Math.cos(el), r: 1.6 + rnd(i * 7.7) * 1.4, c: i % 3, ph: rnd(i) * 6};
  }), []);
  const caps = useMemo(() => [0, 1].map((k) => new THREE.CatmullRomCurve3(Array.from({length: 6}, (_, i) => new THREE.Vector3(-16 + i * 6.4, (k ? 4 : -0.5) + Math.sin(i * 1.7 + k) * 1.6, -7.5 - k * 1.5 + Math.cos(i * 1.3 + k * 2) * 1.5)))), []);
  const capGeo = useMemo(() => caps.map((c) => new THREE.TubeGeometry(c, 100, 0.42, 16, false)), [caps]);
  const fibers = useMemo(() => Array.from({length: 10}, (_, i) => ({x: (rnd(i * 9.1) - 0.5) * 20, y: (rnd(i * 3.7) - 0.3) * 8, z: -5 - rnd(i * 5.3) * 4, r: rnd(i * 2.9) * 3})), []);
  if (!T) return null;
  return (
    <>
      {/* полость: стенка ткани вокруг */}
      <mesh geometry={SPH} scale={17} material={M('cav' + w, () => skin(T.wall, {side: THREE.BackSide, roughness: 0.5, clearcoat: 0.3}))} />
      {/* соседние клетки, слегка «дышат», с ядрами */}
      {cells.map((c, i) => {
        const k = 1 + Math.sin(f * 0.04 + c.ph) * 0.03;
        return <group key={i} position={[c.x, c.y, c.z]} scale={[c.r * k, c.r / k, c.r * k]}>
          <mesh geometry={SPH} material={sk(T.cells[c.c], {roughness: 0.35, clearcoat: 0.5})} />
          <mesh geometry={SPH} position={[0.25, 0.2, 0.55]} scale={0.38} material={sk(T.nuc)} />
        </group>;
      })}
      {/* капилляры с бегущими эритроцитами */}
      {capGeo.map((g, k) => <mesh key={k} geometry={g} material={M('capw' + w, () => new THREE.MeshPhysicalMaterial({color: T.cap, roughness: 0.25, clearcoat: 0.8, transparent: true, opacity: 0.75, sheen: 1, sheenColor: new THREE.Color('#ffb0b0')}))} />)}
      {caps.map((c, k) => Array.from({length: 7}, (_, i) => { const t = ((f * 0.0025 * (k ? 1.3 : 1) + i / 7) % 1); const p = c.getPoint(t);
        return <mesh key={k + '_' + i} geometry={rbcGeo()} position={p} rotation={[i, i * 2 + f * 0.02, 0]} scale={0.3} material={sk('#ff3b48')} />; }))}
      {/* волокна межклеточного матрикса */}
      {fibers.map((b, i) => <mesh key={i} position={[b.x, b.y, b.z]} rotation={[b.r, b.r * 1.7, b.r * 0.6]} geometry={G('fiber', () => new THREE.CapsuleGeometry(0.05, 5, 4, 8))} material={sk(T.cells[0], {roughness: 0.6})} />)}
    </>
  );
};

// ---------- лицо для толпы (дешёвое) ----------
export type Mood = 'neutral' | 'happy' | 'sad' | 'shock' | 'angry' | 'smirk' | 'sleep' | 'worried';
const ARC = () => G('arc', () => new THREE.TorusGeometry(0.06, 0.013, 8, 24, Math.PI));
const BROW = () => G('brow', () => new THREE.CapsuleGeometry(0.012, 0.06, 4, 8));
export const Eyes: React.FC<{mood?: Mood; f: number; seed?: number; look?: [number, number]; s?: number; gap?: number}> = ({mood = 'happy', f, seed = 0, look = [0, 0], s = 1, gap = 0.085}) => {
  const per = 90 + Math.floor(rnd(seed * 7.7) * 60), ph = (f + Math.floor(rnd(seed) * 200)) % per;
  const bl = mood === 'sleep' ? 0.08 : ph < 3 ? 0.12 : 1;
  const eyeY = mood === 'happy' ? 0.85 : mood === 'shock' ? 1.2 : 1;
  return (
    <group scale={s}>
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * gap, 0.035, 0]}>
          <mesh geometry={SPH} scale={[0.055, 0.068 * bl * eyeY, 0.035]} material={mWhite()} />
          {bl > 0.5 && <mesh geometry={SPH} position={[look[0] * 0.02, look[1] * 0.02 - 0.005, 0.03]} scale={[0.03, 0.038 * eyeY, 0.02]} material={mBlack()} />}
          {bl > 0.5 && <mesh geometry={SPH} position={[look[0] * 0.02 + 0.012, look[1] * 0.02 + 0.015, 0.045]} scale={0.009} material={mWhite()} />}
          {(mood === 'angry' || mood === 'sad' || mood === 'worried' || mood === 'shock' || mood === 'smirk') && (
            <mesh geometry={BROW()} position={[0, 0.1 + (mood === 'shock' ? 0.03 : 0), 0.02]} material={mBlack()}
              rotation={[0, 0, Math.PI / 2 + sx * (mood === 'angry' ? 0.45 : mood === 'sad' || mood === 'worried' ? -0.4 : mood === 'smirk' ? (sx > 0 ? -0.35 : 0) : 0)]} />
          )}
        </group>
      ))}
      {mood === 'shock' ? <mesh geometry={SPH} position={[0, -0.085, 0.01]} scale={[0.03, 0.04, 0.02]} material={mMouth()} />
        : mood === 'angry' || mood === 'neutral' || mood === 'sleep' ? <mesh geometry={BROW()} position={[0, -0.075, 0.01]} rotation={[0, 0, Math.PI / 2]} scale={[1, mood === 'angry' ? 0.9 : 0.7, 1]} material={mBlack()} />
          : <mesh geometry={ARC()} position={[mood === 'smirk' ? 0.015 : 0, mood === 'sad' || mood === 'worried' ? -0.105 : -0.055, 0.01]}
              rotation={[0, 0, mood === 'sad' || mood === 'worried' ? 0 : Math.PI + (mood === 'smirk' ? 0.35 : 0)]} scale={mood === 'happy' ? 1 : 0.8} material={mBlack()} />}
      {mood === 'happy' && [-1, 1].map((sx) => <mesh key={sx} geometry={SPH} position={[sx * (gap + 0.05), -0.04, -0.01]} scale={[0.03, 0.018, 0.01]} material={M('blush', () => new THREE.MeshBasicMaterial({color: '#ff7a8a', transparent: true, opacity: 0.5}))} />)}
    </group>
  );
};

// ---------- молекулы-жители ----------
// выдавленный многоугольник со скруглённой фаской (объёмная «конфета»)
const polyGeo = (n: number, r: number, depth: number) => {
  const sh = new THREE.Shape();
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + (i * 2 * Math.PI) / n; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const g = new THREE.ExtrudeGeometry(sh, {depth, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 6, curveSegments: 8});
  g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g;
};
type MolP = {p: [number, number, number]; f: number; seed?: number; mood?: Mood; s?: number; rot?: number; walk?: number; look?: [number, number]; glowI?: number};
const Feet: React.FC<{f: number; walk: number; seed: number; y: number; c: string}> = ({f, walk, seed, y, c}) => {
  const ph = f * 0.35 + seed * 3;
  return <>{[-1, 1].map((sx) => <mesh key={sx} geometry={SPH} position={[sx * 0.09, y + Math.max(0, Math.sin(ph + (sx > 0 ? Math.PI : 0))) * 0.06 * walk, 0.02]} scale={[0.06, 0.04, 0.08]} material={sk(c)} />)}</>;
};
const bobY = (f: number, walk: number, seed: number) => Math.abs(Math.sin(f * 0.35 + seed * 3)) * 0.05 * walk + Math.sin(f * 0.05 + seed) * 0.02;
export const Glucose: React.FC<MolP & {color?: string}> = ({p, f, seed = 0, mood = 'happy', s = 1, rot = 0, walk = 0, look, color = '#e3f2ff', glowI = 0}) => (
  <group position={[p[0], p[1] + bobY(f, walk, seed) * s, p[2]]} rotation={[0.08, rot + 0.35 * Math.sin(seed * 1.7 + 0.5) + 0.12 * Math.sin(f * 0.03 + seed), walk ? Math.sin(f * 0.35 + seed * 3) * 0.08 : 0]} scale={s}>
    <mesh geometry={G('hex3', () => polyGeo(6, 0.27, 0.2))} material={sk(color, {emissive: new THREE.Color('#4aa8ff'), emissiveIntensity: glowI})} castShadow />
    <group position={[0, 0.0, 0.175]}><Eyes mood={mood} f={f} seed={seed} look={look} s={1.15} /></group>
    {walk > 0 && <Feet f={f} walk={walk} seed={seed} y={-0.3} c="#a8c8f0" />}
  </group>
);
export const Fructose: React.FC<MolP> = ({p, f, seed = 0, mood = 'smirk', s = 1, rot = 0, walk = 0, look}) => (
  <group position={[p[0], p[1] + bobY(f, walk, seed) * s, p[2]]} rotation={[0.08, rot - 0.3 * Math.sin(seed * 1.3 + 0.8) + 0.12 * Math.sin(f * 0.03 + seed), walk ? Math.sin(f * 0.35 + seed * 3) * 0.1 : 0]} scale={s}>
    <mesh geometry={G('pent3', () => polyGeo(5, 0.26, 0.2))} material={sk('#ffa53a')} castShadow />
    <group position={[0, 0.0, 0.175]}><Eyes mood={mood} f={f} seed={seed + 5} look={look} s={1.1} /></group>
    {walk > 0 && <Feet f={f} walk={walk} seed={seed + 1} y={-0.28} c="#d0782a" />}
  </group>
);
export const Ion: React.FC<MolP & {color: string; r?: number}> = ({p, f, seed = 0, mood = 'happy', s = 1, color, r = 0.13, look}) => (
  <group position={[p[0], p[1] + Math.sin(f * 0.08 + seed) * 0.03, p[2]]} scale={s}>
    <mesh geometry={SPH} scale={r} material={sk(color, {emissive: new THREE.Color(color), emissiveIntensity: 0.35})} />
    <group position={[0, 0, r * 0.85]} scale={r / 0.2}><Eyes mood={mood} f={f} seed={seed + 11} look={look} /></group>
  </group>
);
export const Sodium = (pp: MolP) => <Ion {...pp} color="#b98cff" />;
export const Calcium = (pp: MolP) => <Ion {...pp} color="#4dff9a" r={0.11} />;
export const ATP: React.FC<MolP> = ({p, f, seed = 0, mood = 'happy', s = 1}) => (
  <group position={[p[0], p[1] + Math.sin(f * 0.1 + seed) * 0.04, p[2]]} scale={s}>
    <mesh geometry={G('batt', () => new THREE.CapsuleGeometry(0.14, 0.3, 8, 20))} material={sk('#ffd54a', {emissive: new THREE.Color('#ffb000'), emissiveIntensity: 0.25})} />
    <mesh position={[0, 0.3, 0]} geometry={G('battcap', () => new THREE.CylinderGeometry(0.06, 0.06, 0.06, 16))} material={sk('#7a6a50')} />
    <mesh position={[0, -0.1, 0]} geometry={G('battband', () => new THREE.CylinderGeometry(0.145, 0.145, 0.12, 24))} material={sk('#2a2a38')} />
    <group position={[0, 0.07, 0.14]}><Eyes mood={mood} f={f} seed={seed + 3} s={0.9} /></group>
  </group>
);
// инсулин = золотой ключ (с глазками на кольце)
export const Key: React.FC<MolP & {face?: boolean; spin?: number}> = ({p, f, seed = 0, s = 1, rot = 0, face = true, spin = 0, mood = 'happy'}) => (
  <group position={p} rotation={[0, rot + spin * f * 0.1, Math.sin(f * 0.1 + seed) * 0.1]} scale={s}>
    <mesh geometry={G('keybow', () => new THREE.TorusGeometry(0.14, 0.05, 16, 32))} material={gold()} position={[0, 0.2, 0]} />
    <mesh geometry={G('keyshaft', () => new THREE.CylinderGeometry(0.035, 0.035, 0.42, 16))} material={gold()} position={[0, -0.1, 0]} />
    <mesh geometry={G('keyt1', () => new THREE.BoxGeometry(0.1, 0.05, 0.05))} material={gold()} position={[0.06, -0.24, 0]} />
    <mesh geometry={G('keyt2', () => new THREE.BoxGeometry(0.07, 0.05, 0.05))} material={gold()} position={[0.05, -0.15, 0]} />
    {face && <group position={[0, 0.2, 0.05]} scale={0.75}><Eyes mood={mood} f={f} seed={seed + 21} /></group>}
  </group>
);

// ---------- двери-транспортёры ----------
export const Door: React.FC<{p: [number, number, number]; open: number; color: string; s?: number; rot?: number; light?: boolean}> = ({p, open, color, s = 1, rot = 0, light = true}) => (
  <group position={p} scale={s} rotation={[0, rot, 0]}>
    {[[-0.55, 0, 0.12, 1.5], [0.55, 0, 0.12, 1.5]].map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 0]} castShadow><boxGeometry args={[w, h, 0.25]} /><meshPhysicalMaterial color={color} roughness={0.3} clearcoat={0.8} /></mesh>)}
    <mesh position={[0, 0.78, 0]} castShadow><boxGeometry args={[1.22, 0.14, 0.27]} /><meshPhysicalMaterial color={color} roughness={0.3} clearcoat={0.8} /></mesh>
    {[-1, 1].map((sx) => <mesh key={sx} position={[sx * (0.25 + open * 0.42), 0, 0]}><boxGeometry args={[0.48, 1.42, 0.06]} /><meshPhysicalMaterial color={color} transparent opacity={0.55} roughness={0.1} /></mesh>)}
    {light && <mesh position={[0, 0.78, 0.15]} geometry={SPH} scale={0.06} material={glow(open > 0.5 ? '#46ff9a' : '#ff4a5a', 3)} />}
  </group>
);
export const Turnstile: React.FC<{p: [number, number, number]; spin: number; s?: number}> = ({p, spin, s = 1}) => (
  <group position={p} scale={s}>
    <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.08, 0.1, 1.2, 20]} /><meshPhysicalMaterial color="#c8cfe0" metalness={0.8} roughness={0.25} /></mesh>
    <group position={[0, 0.25, 0]} rotation={[0, spin, 0]}>
      {[0, 1, 2].map((k) => <mesh key={k} rotation={[0, (k * Math.PI * 2) / 3, Math.PI / 2]} position={[Math.cos((k * Math.PI * 2) / 3) * 0.3, 0, -Math.sin((k * Math.PI * 2) / 3) * 0.3]}><cylinderGeometry args={[0.035, 0.035, 0.6, 12]} /><meshPhysicalMaterial color="#7fd0ff" metalness={0.6} roughness={0.2} /></mesh>)}
    </group>
    <mesh position={[0, 0.25, 0]} geometry={SPH} scale={0.1} material={glow('#7fd0ff', 1.5)} />
  </group>
);

// ---------- фермент-персонаж (сахараза, амилаза) с ножницами ----------
export const Enzyme: React.FC<{p: [number, number, number]; f: number; color: string; snip: number; mood?: Mood; s?: number; rot?: number; hat?: string}> = ({p, f, color, snip, mood = 'happy', s = 1, rot = 0, hat}) => (
  <group position={[p[0], p[1] + Math.sin(f * 0.07) * 0.04, p[2]]} scale={s} rotation={[0, rot, 0]}>
    <mesh geometry={SPH} scale={[0.5, 0.58, 0.45]} material={sk(color)} castShadow />
    <group position={[0, 0.12, 0.43]} scale={2.2}><Eyes mood={mood} f={f} seed={33} /></group>
    {hat && <mesh position={[0, 0.58, 0]} geometry={G('hat', () => new THREE.CylinderGeometry(0.22, 0.28, 0.18, 24))} material={sk(hat)} />}
    {/* ножницы */}
    <group position={[0.55, -0.05, 0.25]} rotation={[0, 0, -0.4]}>
      {[-1, 1].map((sx) => <group key={sx} rotation={[0, 0, sx * (0.08 + snip * 0.45)]}>
        <mesh position={[0, 0.32, 0]}><boxGeometry args={[0.05, 0.55, 0.03]} /><meshPhysicalMaterial color="#e8eef8" metalness={0.95} roughness={0.15} /></mesh>
        <mesh position={[sx * 0.1, -0.08, 0]}><torusGeometry args={[0.08, 0.025, 8, 20]} /><meshPhysicalMaterial color="#ff5a7a" roughness={0.4} /></mesh>
      </group>)}
    </group>
  </group>
);

// ---------- клетка ----------
export const Cell: React.FC<{p: [number, number, number]; r: number; color: string; f: number; nucleus?: string; opacity?: number; children?: React.ReactNode; pulse?: number}> = ({p, r, color, f, nucleus = '#7a3a9f', opacity = 0.4, children, pulse = 0}) => {
  const k = 1 + pulse * Math.sin(f * 0.25) * 0.03;
  return (
    <group position={p} scale={[k, 1 / k, k]}>
      <mesh geometry={SPH} scale={r} renderOrder={2}><meshPhysicalMaterial color={color} transparent opacity={opacity} roughness={0.2} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} sheen={1} sheenColor="#ffffff" /></mesh>
      <mesh geometry={SPH} scale={r * 1.04} renderOrder={3}><shaderMaterial transparent depthWrite={false} side={THREE.BackSide} blending={THREE.AdditiveBlending} uniforms={{c: {value: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.5)}}}
        vertexShader={'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }'}
        fragmentShader={'uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(c * f * 1.4, f * 0.9); }'} /></mesh>
      <mesh geometry={SPH} scale={r * 0.28} position={[r * 0.2, r * 0.15, -r * 0.3]} material={sk(nucleus)} />
      {children}
    </group>
  );
};

// ---------- полоса ворсинок кишки ----------
export const Villi: React.FC<{f: number; n?: number; z0?: number; span?: number}> = ({f, n = 120, z0 = -2, span = 22}) => {
  const items = useMemo(() => Array.from({length: n}, (_, i) => ({x: (rnd(i * 3.3) - 0.5) * span, z: z0 - rnd(i * 5.1) * 9, h: 0.9 + rnd(i * 7.7) * 1.1, ph: rnd(i) * 6})), [n, z0, span]);
  return <>{items.map((v, i) => (
    <group key={i} position={[v.x, -1.2, v.z]} rotation={[Math.sin(f * 0.04 + v.ph) * 0.08, 0, Math.sin(f * 0.05 + v.ph) * 0.1]}>
      <mesh position={[0, v.h / 2, 0]} geometry={G('villus', () => new THREE.CapsuleGeometry(0.16, 1, 8, 16))} scale={[1, v.h, 1]} material={sk(i % 3 ? '#f08a9a' : '#e87890')} />
    </group>
  ))}</>;
};

// ---------- эритроцит ----------
export const rbcGeo = () => G('rbc', () => {
  const pts: THREE.Vector2[] = []; const hh = (x: number) => Math.sqrt(Math.max(0, 1 - x * x)) * (0.207 + 2.0 * x * x - 1.12 * x ** 4) * 0.5;
  for (let i = 0; i <= 24; i++) pts.push(new THREE.Vector2(i / 24, -hh(i / 24) - 0.002));
  for (let i = 24; i >= 0; i--) pts.push(new THREE.Vector2(i / 24, hh(i / 24) + 0.002));
  return new THREE.LatheGeometry(pts, 40);
});
export const RBC: React.FC<{p: [number, number, number]; f: number; s?: number; seed?: number; face?: boolean; mood?: Mood}> = ({p, f, s = 1, seed = 0, face = false, mood = 'happy'}) => (
  <group position={p} rotation={face ? [Math.PI / 2, 0, 0] : [seed + f * 0.01, seed * 2, 0]} scale={s}>
    <mesh geometry={rbcGeo()} material={sk('#ff3b48')} castShadow />
    {face && <group position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={1.6}><Eyes mood={mood} f={f} seed={seed} /></group>}
  </group>
);
