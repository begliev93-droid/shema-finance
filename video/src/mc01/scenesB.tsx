// mc01 сцены, часть 2: кишечник (сахароза, сахараза, SGLT1, GLUT5, GLUT2), воротная вена, инкретины.
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Liver} from '../toon/Organs';
import {EXPR} from '../toon/Rig';
import {rnd} from '../lib/util';
import {C3, Cam, Door, Enzyme, Eyes, Fructose, G, Glucose, L, RBC, SPH, Sodium, Stage, Turnstile, Villi, back, glow, sk} from './kit';
import type {SceneP} from './scenesA';

// ---------- Бульвар кишки: парочки сахарозы; v.split — сахараза разводит пары ----------
export const CoupleShot: React.FC<SceneP> = ({d, v = {}}) => {
  const f = useCurrentFrame();
  const split = v.split ?? false;
  const pairs = useMemo(() => Array.from({length: 5}, (_, i) => ({x: -4.5 + i * 2.2, z: -0.4 - (i % 2) * 1.2})), []);
  return (
    <C3>
      <Stage w="gut" f={f} floor floorColor="#d86a80" />
      <Villi f={f} />
      <Cam pos={[split ? 1.2 : 0, 1.0, L(f, 0, d, split ? 6.2 : 7.5, split ? 5.4 : 6.6)]} look={[split ? 1.2 : 0, 0.2, -0.5]} fov={36} />
      {pairs.map((p, i) => {
        const sep = split ? L(f, 24 + i * 7, 34 + i * 7, 0, 1, back) : 0;
        const walkX = p.x + (split ? 0 : f * 0.012);
        return <group key={i}>
          <Glucose p={[walkX - 0.34 - sep * 0.6, -0.65, p.z]} f={f} seed={i} mood={sep > 0.5 ? 'shock' : 'happy'} walk={1} s={0.9} look={[0.6, 0]} />
          <Fructose p={[walkX + 0.34 + sep * 0.6, -0.65, p.z]} f={f} seed={i} mood={sep > 0.5 ? 'smirk' : 'happy'} walk={1} s={0.9} look={[-0.6, 0]} />
          {sep < 0.3 && <mesh position={[walkX, -0.68, p.z + 0.05]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.03, 0.26, 4, 8]} /><meshStandardMaterial color="#ff7aa0" /></mesh>}
          {sep < 0.3 && <mesh position={[walkX, -0.32 + Math.sin(f * 0.1 + i) * 0.03, p.z]} geometry={SPH} scale={0.05} material={glow('#ff4a8a', 2)} />}
        </group>;
      })}
      {split && <Enzyme p={[1.6, 0.6, 0.6]} f={f} color="#ff8ad0" snip={Math.max(0, Math.sin(f * 0.55))} mood="happy" s={0.95} hat="#2a2f4a" />}
    </C3>
  );
};

// ---------- Двери в стенке кишки ----------
// v.kind: 'sglt1' | 'glut5' | 'glut2'
export const DoorShot: React.FC<SceneP> = ({d, v = {}}) => {
  const f = useCurrentFrame();
  const kind = v.kind ?? 'sglt1';
  const spin = kind === 'sglt1' ? f * 0.12 : 0;
  const q = (k: number, period = 70) => ((f + k * (period / 3)) % period) / period;
  return (
    <C3>
      <Stage w="gut" f={f} floor floorColor="#d86a80" />
      {/* стенка-мембрана клетки кишки */}
      <mesh position={[0, 0.6, -0.4]}><boxGeometry args={[16, 4, 0.4]} /><meshPhysicalMaterial color="#f2a0b4" roughness={0.35} clearcoat={0.5} sheen={1} /></mesh>
      <Cam pos={[0, 0.7, L(f, 0, d, 6.2, 5.4)]} look={[0, 0.3, 0]} fov={36} />
      {kind === 'sglt1' && <>
        <Turnstile p={[0, 0.25, 0.3]} spin={spin} s={1.3} />
        {[0, 1, 2].map((k) => { const t = q(k); const x = -3 + t * 6; const inDoor = Math.abs(x) < 0.6;
          return <group key={k}>
            <Glucose p={[x, -0.5, 0.6]} f={f} seed={k} walk={1} mood={inDoor ? 'shock' : 'happy'} s={0.85} />
            <Sodium p={[x - 0.45, -0.3, 0.75]} f={f} seed={k} mood="happy" s={1.1} />
            <Sodium p={[x - 0.45, 0.05, 0.75]} f={f} seed={k + 4} mood="happy" s={1.1} />
          </group>; })}
        {/* одинокая глюкоза без натрия — турникет не пускает */}
        <Glucose p={[-1.1, -0.5, 1.3]} f={f} seed={9} mood="angry" s={0.8} look={[0.8, 0]} />
      </>}
      {kind === 'glut5' && <>
        <Door p={[0, 0.25, 0.1]} open={0.5 + 0.5 * Math.sin(f * 0.08)} color="#ffa53a" s={1.1} />
        {[0, 1].map((k) => { const t = q(k, 90); return <Fructose key={k} p={[-3 + t * 6, -0.5, 0.5]} f={f} seed={k} walk={1} mood="smirk" s={0.9} />; })}
      </>}
      {kind === 'glut2' && <>
        <Door p={[0, 0.25, 0.1]} open={0.8} color="#5fd0ff" s={1.3} />
        {[0, 1, 2, 3].map((k) => { const t = q(k, 80); const m = k % 2 ? <Fructose p={[-0.2 + t * 0.4, -0.5, 0.4 + t * 3]} f={f} seed={k} walk={1} s={0.8} /> : <Glucose p={[-0.2 + t * 0.4, -0.5, 0.4 + t * 3]} f={f} seed={k} walk={1} s={0.8} />; return <React.Fragment key={k}>{m}</React.Fragment>; })}
      </>}
    </C3>
  );
};

// ---------- Воротная вена: шоссе к печени ----------
export const PortalShot: React.FC<SceneP> = ({d}) => {
  const f = useCurrentFrame();
  const curve = useMemo(() => new THREE.CatmullRomCurve3([[-9, -0.5, 2], [-4, 0, 0], [0, 0.4, -2], [4, 0.6, -5], [7, 1.0, -8]].map((q) => new THREE.Vector3(...q))), []);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 120, 1.1, 32, false), [curve]);
  const cars = useMemo(() => Array.from({length: 22}, (_, i) => ({o: rnd(i), k: i % 3, lane: (rnd(i * 3) - 0.5) * 0.9})), []);
  const camT = L(f, 0, d, 0.08, 0.38);
  const cp = curve.getPoint(camT), lk = curve.getPoint(Math.min(1, camT + 0.15));
  return (
    <C3>
      <Stage w="blood" f={f} />
      <Cam pos={[cp.x, cp.y + 0.5, cp.z + 0.2]} look={[lk.x, lk.y + 0.2, lk.z]} fov={50} orbit={0} yaw={0} />
      <mesh geometry={tube}><meshPhysicalMaterial color="#7a3a8a" roughness={0.35} clearcoat={0.6} side={THREE.BackSide} emissive="#2a0a30" /></mesh>
      {Array.from({length: 24}, (_, i) => { const p = curve.getPoint(i / 24), tg = curve.getTangent(i / 24); return <mesh key={i} position={p} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg)}><torusGeometry args={[1.08, 0.05, 8, 40]} /><meshStandardMaterial color="#b060c0" emissive="#5a1a6a" emissiveIntensity={0.6} /></mesh>; })}
      {cars.map((c, i) => {
        const t = Math.min(0.98, camT + 0.03 + ((c.o + f * 0.0015) % 1) * 0.3); const p = curve.getPoint(t);
        const pos: [number, number, number] = [p.x, p.y - 0.4, p.z + c.lane];
        return c.k === 0 ? <Glucose key={i} p={pos} f={f} seed={i} s={0.6} mood="happy" rot={-0.8} /> : c.k === 1 ? <Fructose key={i} p={pos} f={f} seed={i} s={0.6} rot={-0.8} /> : <RBC key={i} p={pos} f={f} s={0.35} seed={i} />;
      })}
      {/* Печень в конце дороги */}
      <Liver f={f} e={{...EXPR.happy, open: 0.3}} limbs={{armR: 2.2, armL: 0.4}} pos={[7.2, -0.6, -9.5]} rotY={-0.6} />
      <pointLight position={[6.5, 2, -7]} intensity={20} distance={10} color="#ffb080" />
    </C3>
  );
};

// ---------- Гонцы-инкретины: L-клетка с рацией, бегущие GLP-1; v.hero — семаглутид ----------
const Runner: React.FC<{p: [number, number, number]; f: number; seed: number; hero?: boolean; s?: number}> = ({p, f, seed, hero = false, s = 1}) => (
  <group position={[p[0], p[1] + Math.abs(Math.sin(f * 0.4 + seed)) * 0.08, p[2]]} scale={s} rotation={[0, 0, -0.15]}>
    {/* пептид = цепочка бусин */}
    {Array.from({length: 5}, (_, i) => <mesh key={i} geometry={SPH} position={[0, 0.28 - i * 0.14, 0]} scale={0.1 - i * 0.008} material={sk(hero ? '#3a7bff' : '#46d0a0')} />)}
    <group position={[0, 0.3, 0.09]} scale={0.9}><Eyes mood="happy" f={f} seed={seed} /></group>
    {[-1, 1].map((sx) => <mesh key={sx} geometry={SPH} position={[sx * 0.07, -0.42 + Math.max(0, Math.sin(f * 0.4 + seed + (sx > 0 ? Math.PI : 0))) * 0.07, 0.03]} scale={[0.05, 0.035, 0.07]} material={sk('#2a2f4a')} />)}
    {hero && <mesh position={[0, 0.1, -0.12]} rotation={[0.2 + Math.sin(f * 0.3) * 0.15, 0, 0]}><planeGeometry args={[0.35, 0.6]} /><meshStandardMaterial color="#ff3a5a" side={THREE.DoubleSide} /></mesh>}
    {hero && <mesh position={[0, 0.03, 0.1]} geometry={SPH} scale={[0.05, 0.05, 0.02]} material={glow('#ffd84a', 2)} />}
  </group>
);
export const IncretinShot: React.FC<SceneP> = ({d, v = {}}) => {
  const f = useCurrentFrame();
  const hero = v.hero ?? false;
  return (
    <C3>
      <Stage w="gut" f={f} floor floorColor="#d86a80" />
      <Villi f={f} n={70} />
      <Cam pos={[0.6, 0.9, L(f, 0, d, 7, 6.2)]} look={[0.6, 0.2, 0]} fov={36} />
      {/* L-клетка с рацией */}
      <group position={[-2.6, 0.1, 0.2]}>
        <mesh geometry={SPH} scale={[0.75, 1.0, 0.7]} material={sk('#9a7aff')} castShadow />
        <group position={[0, 0.3, 0.68]} scale={2.6}><Eyes mood={hero ? 'happy' : 'shock'} f={f} seed={2} look={[0.8, 0]} /></group>
        <group position={[0.7, 0.2, 0.3]} rotation={[0, 0, -0.3]}>
          <mesh><boxGeometry args={[0.22, 0.4, 0.12]} /><meshStandardMaterial color="#2a2f4a" /></mesh>
          <mesh position={[0.05, 0.35, 0]}><cylinderGeometry args={[0.015, 0.015, 0.35, 8]} /><meshStandardMaterial color="#2a2f4a" /></mesh>
          <mesh position={[0.05, 0.53, 0]} geometry={SPH} scale={0.04 + 0.02 * Math.abs(Math.sin(f * 0.4))} material={glow('#ff4a5a', 3)} />
        </group>
        {/* радиоволны */}
        {[0, 1, 2].map((k) => { const t = ((f * 0.03 + k / 3) % 1); return <mesh key={k} position={[1.0 + t * 0.6, 0.7, 0.3]} rotation={[0, Math.PI / 2, 0]} scale={0.2 + t * 0.6}><torusGeometry args={[1, 0.03, 6, 30, Math.PI]} /><meshBasicMaterial color="#ffd84a" transparent opacity={1 - t} /></mesh>; })}
      </group>
      {hero
        ? <Runner p={[L(f, 0, d, -0.5, 2.6), 0.2, 0.6]} f={f} seed={1} hero s={2.2} />
        : [0, 1, 2, 3, 4].map((k) => { const t = ((f * 0.008 + k / 5) % 1); return <Runner key={k} p={[-1.6 + t * 7, -0.6 + (k % 2) * 0.2, 0.3 + (k % 3) * 0.3]} f={f} seed={k} s={1.3} />; })}
      {hero && <Runner p={[L(f, 0, d, -1.6, 0.4), -0.5, -0.4]} f={f} seed={5} s={1.1} />}
    </C3>
  );
};
