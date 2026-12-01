// mc01 сцены, часть 3: поджелудочная и бета-клетка, ключи, мышца, гликоген, глюкагон/жир, фруктоза, HbA1c, финал.
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Liver, Face} from '../toon/Organs';
import {EXPR, mixE} from '../toon/Rig';
import {rnd} from '../lib/util';
import {ATP, C3, Calcium, Cam, Cell, Door, Eyes, Fructose, G, Glucose, Key, L, SPH, Stage, back, glow, gold, sk} from './kit';
import type {SceneP} from './scenesA';

// ---------- Поджелудочная: островки-огоньки ----------
export const PancreasShot: React.FC<SceneP> = ({d, v = {}}) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([[-3.2, -0.3, 0], [-1.6, 0.1, 0], [0, 0.0, 0], [1.6, 0.25, 0], [3.0, 0.55, 0]].map((q) => new THREE.Vector3(...q)));
    const g = new THREE.TubeGeometry(curve, 140, 1, 40, false); const p = g.attributes.position as THREE.BufferAttribute; const vv = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 41) / 140; vv.fromBufferAttribute(p, i); const c = curve.getPoint(t);
      const r = (0.75 - 0.4 * t); vv.sub(c).multiplyScalar(r).add(c); p.setXYZ(i, vv.x, vv.y, vv.z); }
    g.computeVertexNormals(); return g;
  }, []);
  const isl = useMemo(() => Array.from({length: 26}, (_, i) => ({t: rnd(i), a: rnd(i * 3) * Math.PI * 2})), []);
  const zoom = v.zoom ?? 0;
  const puff = v.puff ?? false;
  return (
    <C3>
      <Stage w="cell" f={f} />
      <Cam pos={[L(f, 0, d, 0, zoom * 1.2), 0.5, L(f, 0, d, 7.2, 7.2 - zoom * 3.5)]} look={[zoom * 1.2, 0.1, 0]} fov={36} />
      <mesh geometry={geo}><meshPhysicalMaterial color="#f2b48a" roughness={0.38} clearcoat={0.5} sheen={1} sheenColor="#fff0d0" /></mesh>
      {isl.map((s, i) => { const curve = -3.2 + s.t * 6.2; return <mesh key={i} geometry={SPH} position={[curve, 0.15 * s.t + Math.cos(s.a) * 0.35 - 0.05, Math.sin(s.a) * 0.4 + 0.25]} scale={0.1 + 0.04 * Math.sin(f * 0.1 + i)} material={glow('#ffd84a', 1.5 + Math.sin(f * 0.12 + i))} />; })}
      <group position={[-1.4, 0.15, 0.78]} scale={1.8}><Eyes mood={puff ? 'happy' : 'neutral'} f={f} seed={6} /></group>
      {puff && [0, 1, 2].map((k) => <Key key={k} p={[0.5 + k * 0.4, 0.7 + L(f, 20 + k * 6, 60 + k * 6, 0, 1.2), 0.6]} f={f} seed={k} s={0.45} face={false} />)}
    </C3>
  );
};

// ---------- Бета-клетка: гранулы, цепочка-домино, выброс ключей ----------
// v.stage: 'granules' | 'domino' | 'burst' | 'decay' | 'sulfonyl'
export const BetaShot: React.FC<SceneP> = ({d, v = {}}) => {
  const f = useCurrentFrame();
  const st = v.stage ?? 'granules';
  const gran = useMemo(() => Array.from({length: 70}, (_, i) => ({x: (rnd(i) - 0.5) * 2.6, y: (rnd(i * 3) - 0.5) * 2.6, z: (rnd(i * 5) - 0.5) * 1.6})).filter((g) => g.x * g.x + g.y * g.y < 1.6), []);
  // домино: 0 глюкоза входит → 1 АТФ растёт → 2 калиевая дверь хлопает → 3 кальций врывается → 4 колокол
  const dom = (k: number) => L(f, v.t?.[k] ?? 9999, (v.t?.[k] ?? 9999) + 14, 0, 1, back);
  const bell = st === 'domino' ? dom(4) : 0;
  const burst = st === 'burst' ? L(f, 0, 25, 0, 1) : 0;
  const steady = st === 'burst' ? L(f, d * 0.45, d * 0.6, 0, 1) : 0;
  return (
    <C3>
      <Stage w="cell" f={f} />
      <Cam pos={[0.3, 0.3, L(f, 0, d, 6.8, 5.9)]} look={[0.3, 0, 0]} fov={36} shake={bell > 0.5 && bell < 1 ? 2 : 0} f={f} />
      <Cell p={[0, 0, 0]} r={2.0} color="#ffd2a8" f={f} nucleus="#a066d0" opacity={0.35}>
        {/* гранулы инсулина */}
        {gran.map((g, i) => {
          const out = (st === 'burst' && i % 2 === 0) ? L(f, 4 + i * 0.4, 30 + i * 0.4, 0, 1) : 0;
          return <mesh key={i} geometry={SPH} position={[g.x * (1 + out * 1.2), g.y * (1 + out * 1.2), g.z + out * 1.5]} scale={0.09 * (1 - out)} material={gold()} />;
        })}
        <group position={[-1.0, 1.0, 1.75]} scale={2.0}><Eyes mood={st === 'domino' && bell > 0.3 ? 'shock' : 'happy'} f={f} seed={12} /></group>
      </Cell>
      {st === 'domino' && <>
        {/* 0: глюкоза входит через GLUT2 */}
        <Door p={[-2.0, -0.2, 0.4]} open={0.8} color="#5fd0ff" s={0.6} rot={0.5} />
        <Glucose p={[L(f, v.t[0], v.t[0] + 30, -3.4, -0.9), -0.3, 0.9]} f={f} seed={1} walk={1} s={0.8} />
        {/* 1: АТФ-батарейки появляются */}
        {[0, 1, 2].map((k) => <ATP key={k} p={[-0.6 + k * 0.5, 0.9, 1.0]} f={f} seed={k} s={0.8 * dom(1)} />)}
        {/* 2: калиевый канал захлопывается */}
        <group position={[1.6, 0.4, 0.8]} rotation={[0, -0.5, 0]}>
          <Door p={[0, 0, 0]} open={1 - dom(2)} color="#ff5a6a" s={0.7} />
        </group>
        {/* 3: кальций врывается */}
        {[0, 1, 2, 3, 4].map((k) => <Calcium key={k} p={[2.6 - dom(3) * (1.6 + k * 0.2), -0.6 + k * 0.25, 1.0]} f={f} seed={k} mood="shock" s={1.3 * Math.min(1, dom(3) * 3)} />)}
        {/* 4: колокол */}
        <group position={[0.2, 1.75, 0.8]} rotation={[0, 0, Math.sin(f * 0.6) * 0.35 * bell]} scale={bell}>
          <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[0.12, 0.38, 0.5, 32, 1, true]} /><meshPhysicalMaterial color="#ffd84a" metalness={0.9} roughness={0.25} side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, -0.5, 0]} geometry={SPH} scale={0.08} material={gold()} />
        </group>
      </>}
      {st === 'burst' && <>
        {Array.from({length: 14}, (_, k) => { const a = (k / 14) * Math.PI * 2; const t = burst * L(f, k * 1.5, 30 + k * 1.5, 0, 1);
          return <Key key={k} p={[Math.cos(a) * (2.1 + t * 2.5), Math.sin(a) * (1.6 + t * 1.6), 1.2]} f={f} seed={k} s={0.6 * Math.min(1, t * 3)} spin={1} />; })}
        {steady > 0 && [0, 1, 2, 3].map((k) => { const t = ((f * 0.02 + k / 4) % 1); return <Key key={'s' + k} p={[2.0 + t * 3, -0.6 + k * 0.25, 1.2]} f={f} seed={k + 20} s={0.55 * steady} />; })}
      </>}
      {st === 'decay' && <>
        {Array.from({length: 8}, (_, k) => { const t = ((f * 0.012 + k / 8) % 1); const fade = 1 - t;
          return <Key key={k} p={[-2.6 + t * 6.5, 1.2 - (k % 3) * 0.6, 1.5]} f={f} seed={k} s={0.6 * fade + 0.05} mood={t > 0.6 ? 'sleep' : 'happy'} />; })}
        <Liver f={f} e={{...EXPR.happy, open: 0.4}} limbs={{armR: 2.5, armL: 2.5}} pos={[4.0, -1.6, -1.2]} rotY={-0.6} />
      </>}
      {st === 'sulfonyl' && <>
        <group position={[1.4, 0.3, 0.8]} rotation={[0, -0.4, 0]}><Door p={[0, 0, 0]} open={L(f, 30, 60, 1, 0)} color="#ff5a6a" s={0.8} /></group>
        {/* таблетка толкает дверь */}
        <group position={[L(f, 0, 55, 4.2, 2.3), 0.3, 1.0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh><capsuleGeometry args={[0.22, 0.5, 8, 20]} /><meshPhysicalMaterial color="#ffffff" roughness={0.3} clearcoat={0.8} /></mesh>
          <mesh position={[0, 0.25, 0]}><capsuleGeometry args={[0.225, 0.02, 8, 20]} /><meshPhysicalMaterial color="#3a7bff" roughness={0.3} /></mesh>
          <group position={[0.23, 0, 0]} rotation={[0, Math.PI / 2, -Math.PI / 2]} scale={1.6}><Eyes mood="angry" f={f} seed={3} /></group>
        </group>
      </>}
    </C3>
  );
};

// ---------- Мышечная клетка и двери GLUT4 ----------
// v.stage: 'locked' | 'key' | 'exercise'
export const MuscleShot: React.FC<SceneP> = ({d, v = {}}) => {
  const f = useCurrentFrame();
  const st = v.stage ?? 'locked';
  const rise = st === 'open' ? 1 : st === 'key' ? L(f, 50, 90, 0, 1, back) : st === 'exercise' ? L(f, 30, 70, 0, 1, back) : 0;
  const dock = st === 'key' ? L(f, 5, 45, 0, 1) : 0;
  const crowd = useMemo(() => Array.from({length: 16}, (_, i) => ({a: (i / 16) * Math.PI * 2 + rnd(i) * 0.2, r: 2.9 + rnd(i * 3) * 0.6, y: (rnd(i * 5) - 0.5) * 2.4})), []);
  const doors = [[-0.9, 1.1], [0.9, 1.1], [-1.5, -0.2], [1.5, -0.2], [0, -1.4]];
  return (
    <C3>
      <Stage w="blood" f={f} />
      <Cam pos={[0, 0.2, L(f, 0, d, 9.2, 8.2)]} look={[0, 0, 0]} fov={38} />
      {/* мышечная клетка: вытянутая, полосатая (саркомеры), с повязкой-спортсменом */}
      <group scale={[1.25 + (st === 'exercise' ? Math.sin(f * 0.3) * 0.05 : 0), 1, 1]}>
        <mesh geometry={SPH} scale={[2.0, 1.8, 1.5]}><meshPhysicalMaterial color="#e05060" roughness={0.3} clearcoat={0.7} sheen={1} sheenColor="#ffc0c8" transparent opacity={0.6} depthWrite={false} /></mesh>
        {Array.from({length: 9}, (_, i) => <mesh key={i} position={[-1.6 + i * 0.4, 0, 0]} rotation={[0, 0, 0]} scale={[0.04, 1.6 * Math.sqrt(1 - ((-1.6 + i * 0.4) / 2) ** 2), 1.3]} geometry={SPH} material={sk('#a02838')} />)}
      </group>
      <group position={[0, 0.35, 1.55]} scale={1.25}><Face e={st === 'locked' ? {...EXPR.worried, lookX: 0.5} : mixE(EXPR.worried, {...EXPR.happy, open: 0.5}, rise)} lidColor="#d04858" f={f} name="muscle" s={1.2} /></group>
      {/* двери GLUT4: прячутся внутри (пузырьки), всплывают на мембрану */}
      {doors.map(([x, y], i) => (
        <group key={i} position={[x * (0.5 + 0.55 * rise), y * (0.55 + 0.45 * rise), 0.3 + rise * 1.0]} scale={0.38}>
          {rise < 0.95 && <mesh geometry={SPH} scale={0.9} material={M_VES} />}
          <Door p={[0, 0, 0]} open={rise} color="#46ff9a" s={1} />
        </group>
      ))}
      {/* рецептор и ключ */}
      <group position={[2.6, 1.3, 0.7]}>
        <mesh rotation={[0, 0, -0.6]}><cylinderGeometry args={[0.06, 0.06, 0.6, 12]} /><meshStandardMaterial color="#5ff2ff" emissive="#22c8ff" emissiveIntensity={0.6 + dock} /></mesh>
        {st === 'key' && <Key p={[L(f, 5, 45, 2.2, 0.15), L(f, 5, 45, 1.6, 0.25), 0.1]} f={f} seed={2} s={0.9} rot={0} />}
      </group>
      {/* голодная толпа глюкоз вокруг; при открытых дверях — заходят */}
      {crowd.map((c, i) => {
        const inn = st === 'open' ? 0.6 + 0.4 * ((f * 0.01 + i / 16) % 1) : rise > 0.6 ? L(f, (st === 'key' ? 90 : 70) + i * 3, (st === 'key' ? 120 : 100) + i * 3, 0, 1) : 0;
        const r = c.r * (1 - inn * 0.75);
        return <Glucose key={i} p={[Math.cos(c.a) * r * 1.2, c.y * (1 - inn * 0.5), Math.sin(c.a) * r * 0.5 + 0.6]} f={f} seed={i} mood={rise > 0.5 ? 'happy' : 'sad'} s={0.5 * (1 - inn * 0.6)} />;
      })}
      {st === 'exercise' && [0, 1, 2].map((k) => <mesh key={k} geometry={SPH} position={[-2.8 + k * 0.3, 1.9 + Math.sin(f * 0.3 + k) * 0.1, 0.8]} scale={[0.06, 0.1, 0.06]}><meshPhysicalMaterial color="#bfe8ff" roughness={0.02} clearcoat={1} transparent opacity={0.8} /></mesh>)}
    </C3>
  );
};
const M_VES = new THREE.MeshPhysicalMaterial({color: '#c8ffe0', transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false});

// ---------- Склад гликогена в печени ----------
const GlycoTree: React.FC<{p: [number, number, number]; grow: number; s?: number}> = ({p, grow, s = 1}) => {
  const nodes = useMemo(() => { const out: [number, number, number, number][] = []; // x,y,z,depth
    const rec = (x: number, y: number, a: number, dpt: number) => { if (dpt > 4) return; for (let k = 0; k < 3; k++) { const nx = x + Math.cos(a) * 0.18 * k, ny = y + Math.sin(a) * 0.18 * k + 0.12 * k; out.push([nx, ny, 0, dpt]); } rec(x + Math.cos(a - 0.6) * 0.5, y + 0.45, a - 0.5, dpt + 1); rec(x + Math.cos(a + 0.6) * 0.5, y + 0.45, a + 0.5, dpt + 1); };
    rec(0, 0, Math.PI / 2, 0); return out; }, []);
  return <group position={p} scale={s}>{nodes.map(([x, y, z, dd], i) => { const g = Math.min(1, Math.max(0, grow * 6 - dd - (i % 3) * 0.2)); return g > 0 ? <mesh key={i} position={[x * 0.5, y * 0.5, z]} geometry={G('hexs', () => new THREE.CylinderGeometry(0.07, 0.07, 0.05, 6).rotateX(Math.PI / 2))} scale={g} material={sk('#e3f2ff')} /> : null; })}</group>;
};
export const GlycogenShot: React.FC<SceneP> = ({d}) => {
  const f = useCurrentFrame();
  const grow = L(f, 10, d * 0.7, 0, 1);
  return (
    <C3>
      <Stage w="liver" f={f} floor floorColor="#5a2a18" />
      <Cam pos={[0.6, 0.8, L(f, 0, d, 7.6, 6.6)]} look={[0.6, 0.4, 0]} fov={36} />
      {/* стеллажи */}
      {[0, 1].map((r) => <mesh key={r} position={[1.6, -0.2 + r * 1.3, -0.6]}><boxGeometry args={[4.2, 0.08, 0.9]} /><meshPhysicalMaterial color="#7a4a2a" roughness={0.6} /></mesh>)}
      {[0, 1, 2, 3].map((k) => <GlycoTree key={k} p={[0.2 + (k % 2) * 1.6 + (k > 1 ? 0.8 : 0), -0.15 + (k > 1 ? 1.3 : 0), -0.5]} grow={L(f, 10 + k * 25, 60 + k * 25, 0, 1)} s={1.1} />)}
      {/* полки полны → табличка FULL */}
      <mesh position={[3.3, 2.3, -0.5]}><boxGeometry args={[0.9, 0.35, 0.05]} /><meshStandardMaterial color={grow > 0.9 ? '#ff5a6a' : '#3a4a6a'} emissive={grow > 0.9 ? '#ff2a3a' : '#000000'} emissiveIntensity={1} /></mesh>
      <Liver f={f} e={{...EXPR.happy, open: 0.3, lookX: 0.7}} limbs={{armR: 0.6, armL: 2.0, elL: -1.0}} pos={[-2.4, -1.2, 0.3]} rotY={0.5} />
      {[0, 1, 2].map((k) => { const t = ((f * 0.015 + k / 3) % 1); return <Glucose key={k} p={[-1.0 + t * 2.2, -0.6 + t * 0.6, 0.8]} f={f} seed={k} walk={1} s={0.45} />; })}
    </C3>
  );
};

// ---------- Глюкагон уходит, жировая клетка запирается ----------
export const GuardShot: React.FC<SceneP> = ({d, v = {}}) => {
  const f = useCurrentFrame();
  const fat = v.fat ?? false;
  return (
    <C3>
      <Stage w="liver" f={f} floor floorColor="#5a2a18" />
      <Cam pos={[0, 0.6, L(f, 0, d, 7.2, 6.4)]} look={[0, 0.2, 0]} fov={36} />
      {!fat && <>
        {/* Глюкагон — ночной сторож в фуражке, уходит обиженный */}
        <group position={[L(f, 30, d, -0.6, 4.2), -0.3, 0.4]} rotation={[0, L(f, 20, 40, 0, -1.2), 0]}>
          <mesh geometry={SPH} scale={[0.6, 0.85, 0.55]} material={sk('#3a4ad8')} castShadow />
          <group position={[0, 0.25, 0.52]} scale={2.4}><Eyes mood="sad" f={f} seed={4} /></group>
          <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.42, 0.42, 0.12, 32]} /><meshStandardMaterial color="#141c40" /></mesh>
          <mesh position={[0, 0.83, 0.32]} rotation={[0.4, 0, 0]} scale={[1, 0.25, 0.7]}><sphereGeometry args={[0.32, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#0a1028" /></mesh>
          <mesh position={[0.5, 0.0, 0.2]} rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.03, 0.03, 0.5, 8]} /><meshStandardMaterial color="#ffd84a" emissive="#ffb000" emissiveIntensity={1} /></mesh>
        </group>
        {/* записка от инсулина */}
        <Key p={[-2.2, 0.2, 0.6]} f={f} seed={7} s={0.9} mood="happy" />
        <mesh position={[-1.6, 0.25, 0.7]} rotation={[0, 0, 0.2]}><planeGeometry args={[0.5, 0.35]} /><meshStandardMaterial color="#fffbe6" side={THREE.DoubleSide} /></mesh>
      </>}
      {fat && <>
        <mesh geometry={SPH} position={[0, 0.2, 0]} scale={[1.6, 1.4, 1.3]}><meshPhysicalMaterial color="#ffe08a" roughness={0.25} clearcoat={0.8} sheen={1} sheenColor="#fff6d0" /></mesh>
        <group position={[0, 0.5, 1.3]} scale={2.8}><Eyes mood="happy" f={f} seed={14} /></group>
        {/* навесной замок */}
        <group position={[0.9, -0.6, 1.25]} scale={L(f, 20, 40, 0, 1, back)}>
          <mesh><boxGeometry args={[0.55, 0.45, 0.2]} /><meshPhysicalMaterial color="#ffc63a" metalness={0.9} roughness={0.25} /></mesh>
          <mesh position={[0, 0.3, 0]}><torusGeometry args={[0.18, 0.05, 12, 24, Math.PI]} /><meshPhysicalMaterial color="#d8dde8" metalness={0.9} roughness={0.2} /></mesh>
        </group>
        {/* капли жира пытаются выйти — замок не пускает */}
        {[0, 1].map((k) => <mesh key={k} geometry={SPH} position={[1.7 + Math.sin(f * 0.2 + k) * 0.08, -0.3 + k * 0.5, 0.6]} scale={0.18} material={sk('#ffd060')} />)}
      </>}
    </C3>
  );
};

// ---------- Фруктоза: идёт в печень, превращается в жир ----------
// v.stage: 'skip' | 'shield' | 'dnl'
export const FructoseShot: React.FC<SceneP> = ({d, v = {}}) => {
  const f = useCurrentFrame();
  const st = v.stage ?? 'skip';
  return (
    <C3>
      <Stage w={st === 'dnl' ? 'liver' : 'gut'} f={f} floor floorColor={st === 'dnl' ? '#5a2a18' : '#d86a80'} />
      <Cam pos={[0.4, 0.8, L(f, 0, d, 7.4, 6.6)]} look={[0.4, 0.2, 0]} fov={36} />
      {st === 'skip' && <>
        {/* двери с замками для ключей — фруктоза проходит мимо */}
        {[-1.6, 0].map((x, i) => <Door key={i} p={[x, 0.05, -0.6]} open={0} color="#46ff9a" s={0.8} />)}
        <Fructose p={[L(f, 0, d, -3.4, 2.6), -0.55, 0.6]} f={f} seed={1} walk={1} mood="smirk" s={1.1} />
        <Liver f={f} e={{...EXPR.worried, lookX: -0.6}} limbs={{armR: 0.4, armL: 0.4}} pos={[3.6, -1.2, -0.6]} rotY={-0.5} />
      </>}
      {st === 'shield' && <>
        {/* кишечный щит (стена из клеток) задерживает часть фруктозы, остальное перелетает */}
        {Array.from({length: 7}, (_, i) => <mesh key={i} geometry={SPH} position={[-0.2, -0.6 + i * 0.42, (i % 2) * 0.1]} scale={[0.25, 0.22, 0.3]} material={sk('#f2a0b4')} />)}
        {Array.from({length: 10}, (_, k) => { const t = ((f * 0.01 + k / 10) % 1); const over = k % 3 === 0 && L(f, d * 0.45, d * 0.6, 0, 1) > 0.5;
          const x = -3 + t * 6, stop = !over && x > -0.5 ? -0.5 : x;
          return <Fructose key={k} p={[stop, -0.4 + (k % 4) * 0.5 + (over && x > -0.6 ? Math.sin(Math.min(1, (x + 0.6) / 1.2) * Math.PI) * 1.4 : 0), 0.4]} f={f} seed={k} s={0.55} mood={over ? 'smirk' : 'sad'} />; })}
      </>}
      {st === 'dnl' && <>
        <Liver f={f} e={{...EXPR.worried, open: 0.2}} limbs={{armR: 1.2, armL: 1.2, elL: -0.8, elR: -0.8}} pos={[-1.2, -1.2, 0]} rotY={0.3} />
        {Array.from({length: 6}, (_, k) => { const t = L(f, 10 + k * 18, 50 + k * 18, 0, 1); return <React.Fragment key={k}>
          {t < 0.6 && <Fructose p={[1.2 - t * 1.6, 0.6 + (k % 2) * 0.3, 0.6]} f={f} seed={k} s={0.5} />}
          {t >= 0.6 && <mesh geometry={SPH} position={[0.6 + (k % 3) * 0.5, -0.6 + Math.floor(k / 3) * 0.45, 1.0]} scale={0.2 * L(t, 0.6, 1, 0, 1)} material={sk('#ffd060')} />}
        </React.Fragment>; })}
      </>}
    </C3>
  );
};

// ---------- Эритроцит с прилипшей глюкозой (HbA1c) ----------
export const HbShot: React.FC<SceneP> = ({d, v = {}}) => {
  const f = useCurrentFrame();
  const plain = v.plain ?? false;
  return (
    <C3>
      <Stage w="blood" f={f} />
      <Cam pos={[0, 0.5, L(f, 0, d, plain ? 10 : 8.4, plain ? 9 : 7.4)]} look={[0, 0.1, 0]} fov={36} />
      {plain && [[-3.2, 1.2, -1], [3.4, -0.8, -1.5], [-2.6, -1.6, 0.5], [2.8, 1.8, -0.5]].map((q, i) => <group key={i} position={q as [number, number, number]} rotation={[Math.PI / 2 + Math.sin(f * 0.02 + i) * 0.3, 0, 0]} scale={0.9}><mesh geometry={G('rbcBig2', () => new THREE.CylinderGeometry(0.6, 0.6, 0.2, 40))} material={sk('#ff3b48')} /></group>)}
      <group position={[L(f, 0, d, -0.8, 0.8), 0, 0]} rotation={[0.2, -0.3, 0]}>
        <group rotation={[Math.PI / 2, 0, 0]} scale={2.2}>
          <mesh geometry={G('rbcBig', () => { const pts: THREE.Vector2[] = []; const hh = (x: number) => Math.sqrt(Math.max(0, 1 - x * x)) * (0.207 + 2.0 * x * x - 1.12 * x ** 4) * 0.5; for (let i = 0; i <= 24; i++) pts.push(new THREE.Vector2(i / 24, -hh(i / 24) - 0.002)); for (let i = 24; i >= 0; i--) pts.push(new THREE.Vector2(i / 24, hh(i / 24) + 0.002)); return new THREE.LatheGeometry(pts, 48); })} material={sk('#ff3b48')} castShadow />
          <group position={[0, 0.14, -0.15]} rotation={[-Math.PI / 2, 0, 0]} scale={0.9}><Eyes mood="happy" f={f} seed={2} /></group>
        </group>
        {/* прилипшие глюкозы */}
        {!plain && [0, 1, 2, 3].map((k) => { const a = 0.4 + k * 1.2; const stick = L(f, 20 + k * 25, 35 + k * 25, 0, 1, back);
          return <Glucose key={k} p={[Math.cos(a) * (1.35 + (1 - stick) * 1.6), Math.sin(a) * (1.35 + (1 - stick) * 1.6) * 0.9, 0.95]} f={f} seed={k} s={0.55} mood={stick > 0.9 ? 'happy' : 'neutral'} />; })}
      </group>
      {/* календарь 120 дней */}
      {!plain && <group position={[2.9, 1.3, -0.5]}>
        <mesh><boxGeometry args={[1.3, 1.1, 0.06]} /><meshStandardMaterial color="#f8f8ff" /></mesh>
        <mesh position={[0, 0.45, 0.04]}><boxGeometry args={[1.3, 0.22, 0.02]} /><meshStandardMaterial color="#ff5a6a" /></mesh>
      </group>}
    </C3>
  );
};

// ---------- Финал: ключ поворачивается, дверь не открывается ----------
export const LockShot: React.FC<SceneP> = ({d}) => {
  const f = useCurrentFrame();
  const turn = L(f, 20, 50, 0, 1);
  const jiggle = f > 50 ? Math.sin(f * 0.9) * 0.08 * L(f, 50, 60, 1, 0.2) : 0;
  return (
    <C3>
      <Stage w="cell" f={f} />
      <Cam pos={[0, 0.3, L(f, 0, d, 5.6, 4.8)]} look={[0, 0.2, 0]} fov={36} />
      <Door p={[0, 0.25, 0]} open={jiggle * 0.5} color="#46ff9a" s={1.6} light />
      <group position={[0.75, 0.0, 0.35]} rotation={[0, 0, turn * Math.PI / 2 + jiggle]}><Key p={[0, 0, 0]} f={f} seed={3} s={1.1} mood={f > 55 ? 'shock' : 'happy'} /></group>
      {[0, 1, 2, 3].map((k) => <Glucose key={k} p={[-2.4 + k * 0.4, -0.7 + (k % 2) * 0.25, 1.0]} f={f} seed={k} s={0.55} mood={f > 55 ? 'sad' : 'happy'} />)}
      <mesh position={[0, 1.65, 0.2]} geometry={SPH} scale={0.12} material={glow(f > 55 && Math.floor(f / 8) % 2 ? '#ff4a5a' : '#552030', 3)} />
    </C3>
  );
};

// ---------- Тизер: тревога ETHANOL в печени ----------
export const TeaserShot: React.FC<SceneP> = ({d}) => {
  const f = useCurrentFrame();
  const alarm = Math.floor(f / 10) % 2;
  return (
    <C3>
      <Stage w="liver" f={f} floor floorColor="#5a2a18" />
      <Cam pos={[0, 0.8, L(f, 0, d, 7, 5.6)]} look={[0, 0.4, 0]} fov={36} />
      <pointLight position={[0, 3, 2]} intensity={alarm ? 30 : 8} distance={10} color="#ff3a4a" />
      <Liver f={f} e={L(f, 10, 25, 0, 1) > 0.5 ? {...EXPR.shocked, lookY: 0.6} : EXPR.neutral} limbs={{armR: 0.4, armL: 0.4}} pos={[-0.3, -1.2, 0]} rotY={0.1} />
      {/* молекула этанола (силуэт C-C-O) приближается */}
      <group position={[L(f, 20, d, 5, 2.4), 1.2, 0.5]}>
        {[[0, 0, '#3a3f4e', 0.22], [0.4, 0.1, '#3a3f4e', 0.22], [0.75, -0.1, '#ff4a4a', 0.2], [0.95, 0.05, '#ffffff', 0.1]].map(([x, y, c, r], i) => <mesh key={i} geometry={SPH} position={[x as number, y as number, 0]} scale={r as number} material={sk(c as string)} />)}
        <group position={[0.2, 0.05, 0.23]} scale={1.2}><Eyes mood="smirk" f={f} seed={5} /></group>
      </group>
    </C3>
  );
};
