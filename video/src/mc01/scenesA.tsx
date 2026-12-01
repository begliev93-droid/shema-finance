// mc01 сцены, часть 1: центр управления, стакан крови, язык, слюна/амилаза, желудок.
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {BrainChar, ControlRoom, RoomLights} from '../toon/Brain';
import {EXPR, Expr, mixE} from '../toon/Rig';
import {rnd} from '../lib/util';
import {C3, Cam, G, Glucose, L, SPH, Stage, glow, sk, back, Enzyme, Eyes, Mood} from './kit';

export type SceneP = {d: number; v?: Record<string, any>};

// ---------- Центр управления ----------
// v: {mood: 'calm'|'panic'|'happy'|'dopamine'|'relief'|'worried'|'think'|'vip', g0, g1 (глюкоза), alert, close (крупный план)}
export const ControlShot: React.FC<SceneP> = ({d, v = {}}) => {
  const f = useCurrentFrame();
  const mood = v.mood ?? 'calm';
  const E: Record<string, Expr> = {
    calm: EXPR.neutral, panic: {...EXPR.shocked}, happy: {...EXPR.happy, open: 0.45}, dopamine: {...EXPR.happy, open: 0.6, lid: 0.35},
    relief: mixE(EXPR.worried, EXPR.happy, L(f, 10, 40, 0, 1)), worried: EXPR.worried, think: {...EXPR.worried, lookX: 0.6, lookY: 0.5}, vip: {...EXPR.happy, smile: 0.7, lid: 0.4},
  };
  const e = {...E[mood]};
  if (mood === 'panic') { e.lookX = Math.sin(f * 0.3) * 0.6; }
  const g = L(f, 0, d * 0.8, v.g0 ?? 5.0, v.g1 ?? v.g0 ?? 5.0);
  const close = v.close ?? 0;
  const cz = L(f, 0, d, 6.4 - close * 2.2, 5.8 - close * 2.4), cy = 0.9 - close * 0.4;
  const pulse = mood === 'dopamine' ? 1 : 0;
  const hearts = useMemo(() => Array.from({length: 18}, (_, i) => ({a: rnd(i) * Math.PI * 2, r: 1.1 + rnd(i * 3) * 0.6, sp: 0.5 + rnd(i * 5), ph: rnd(i * 7) * 60})), []);
  return (
    <C3 exposure={1.2}>
      <color attach="background" args={['#060c1c']} />
      <fog attach="fog" args={['#060c1c', 8, 18]} />
      <Cam pos={[0.9 - close * 0.7, cy, cz]} look={[0, 0.5, 0]} fov={36} shake={mood === 'panic' ? 1 : 0} f={f} />
      <RoomLights />
      <ControlRoom f={f} glucose={g} alert={v.alert} />
      <BrainChar f={f} e={e} pos={[0, 0.35 + (mood === 'panic' ? Math.abs(Math.sin(f * 0.4)) * 0.06 : 0), 0.4]} rotY={0.18 - close * 0.1} sweat={mood === 'panic' ? 1 : mood === 'relief' ? L(f, 0, 30, 1, 0) : 0} />
      {/* дофамин: розовые искры вокруг мозга */}
      {pulse > 0 && hearts.map((h, i) => {
        const t = ((f + h.ph) * 0.02 * h.sp) % 1;
        return <mesh key={i} geometry={SPH} position={[Math.cos(h.a + f * 0.02) * h.r, 0.3 + t * 2, 0.4 + Math.sin(h.a + f * 0.02) * h.r]} scale={0.06 * (1 - t)} material={glow(i % 2 ? '#ff6ad0' : '#ffd84a', 2.5)} />;
      })}
      {/* VIP: золотые двери-кольца вокруг (GLUT1/3 всегда открыты) */}
      {mood === 'vip' && [-1, 1].map((sx) => <mesh key={sx} position={[sx * 1.45, 0.35, 0.4]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.45, 0.06, 12, 40]} /><meshStandardMaterial color="#ffd84a" emissive="#ffb000" emissiveIntensity={1.2} /></mesh>)}
    </C3>
  );
};

// ---------- Стакан крови и ложки сахара ----------
// v: {n0, n1: число ложек, thick: 0..1 (густеет), normal: 0..1 (возврат к норме)}
export const GlassShot: React.FC<SceneP> = ({d, v = {}}) => {
  const f = useCurrentFrame();
  const n = Math.round(L(f, 6, Math.max(20, d * 0.75), v.n0 ?? 0, v.n1 ?? 1));
  const thick = L(f, 0, d * 0.5, v.thick0 ?? 0, v.thick ?? 0) * L(f, d * 0.55, d * 0.9, 1, 1 - (v.normal ?? 0));
  const fill = Math.min(1.25, 0.62 + n * 0.0115);
  const cubes = useMemo(() => Array.from({length: 60}, (_, i) => ({x: (rnd(i) - 0.5) * 0.9, z: (rnd(i * 3) - 0.5) * 0.9, r: rnd(i * 5) * 6, y: rnd(i * 7)})), []);
  const blood = new THREE.Color('#c0162a').lerp(new THREE.Color('#5a0612'), thick);
  return (
    <C3>
      <Stage w="blood" f={f} floor floorColor="#2a0710" />
      <Cam pos={[0, 1.3, L(f, 0, d, 6.9, 6.2)]} look={[0, 0.95, 0]} fov={36} />
      {/* стакан */}
      <mesh position={[0, 0.65, 0]}><cylinderGeometry args={[1.05, 0.95, 2.6, 64, 1, true]} /><meshPhysicalMaterial color="#dfefff" transparent opacity={0.22} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh position={[0, -0.64, 0]}><cylinderGeometry args={[0.95, 0.95, 0.06, 64]} /><meshPhysicalMaterial color="#dfefff" transparent opacity={0.35} /></mesh>
      {/* кровь — уровень растёт, при переполнении стекает */}
      <mesh position={[0, -0.62 + Math.min(1.25, fill) * 1.04, 0]} scale={[1, Math.min(1.25, fill), 1]}>
        <cylinderGeometry args={[1.0, 0.93, 2.08, 64]} /><meshPhysicalMaterial color={blood} roughness={0.15 + thick * 0.4} clearcoat={1 - thick * 0.6} transmission={0.15} />
      </mesh>
      {fill > 1.1 && [-0.7, 0.2, 0.8].map((x, i) => <mesh key={i} position={[x, 1.6 - ((f * 0.03 + i * 0.3) % 1) * 2.2, 0.95]} geometry={SPH} scale={[0.09, 0.18, 0.09]} material={sk('#a8101e')} />)}
      {/* кубики сахара тонут; последний — падает сверху */}
      {cubes.slice(0, Math.min(60, n)).map((c, i) => {
        const surf = -0.62 + Math.min(1.25, fill) * 2.08;            // уровень крови
        const pile = surf + 0.08 + Math.floor(i / 9) * 0.15 * (1 - Math.hypot(c.x, c.z) * 0.6);
        const last = i === n - 1; const drop = last ? L(f % 14, 0, 12, 2.4, pile) : pile;
        return <mesh key={i} position={[c.x, drop, c.z]} rotation={[c.r, c.r * 1.3, 0]}><boxGeometry args={[0.16, 0.16, 0.16]} /><meshPhysicalMaterial color="#ffffff" roughness={0.6} sheen={1} transparent opacity={0.9} /></mesh>;
      })}
      {/* ложка */}
      <group position={[1.25, 1.95 + Math.sin(f * 0.2) * 0.05, 0.4]} rotation={[0, 0, 0.9 + Math.sin(f * 0.45) * 0.25]}>
        <mesh geometry={SPH} scale={[0.22, 0.06, 0.15]}><meshPhysicalMaterial color="#d8dde8" metalness={0.9} roughness={0.2} /></mesh>
        <mesh position={[0.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.04, 1.2, 12]} /><meshPhysicalMaterial color="#d8dde8" metalness={0.9} roughness={0.2} /></mesh>
      </group>
      {/* эритроциты-зрители у стакана переживают */}
      {[-2.1, 2.2].map((x, i) => <group key={i} position={[x, 0.2, 0.8]} rotation={[Math.PI / 2, 0, 0]} scale={0.7}>
        <mesh geometry={G('rbcFace', () => new THREE.CylinderGeometry(0.5, 0.5, 0.18, 40))} material={sk('#ff3b48')} />
        <group position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={2.4}><Eyes mood={thick > 0.4 ? 'shock' : n > 20 ? 'worried' : 'happy'} f={f} seed={i * 9} look={[i ? -0.8 : 0.8, 0.3]} /></group>
      </group>)}
    </C3>
  );
};

// ---------- Язык и рецепторы сладкого ----------
export const TongueShot: React.FC<SceneP> = ({d}) => {
  const f = useCurrentFrame();
  const pap = useMemo(() => Array.from({length: 140}, (_, i) => ({x: (rnd(i) - 0.5) * 14, z: -rnd(i * 2) * 10 + 2, s: 0.12 + rnd(i * 3) * 0.12})), []);
  const rec = useMemo(() => Array.from({length: 9}, (_, i) => ({x: (i % 3 - 1) * 1.4 + (rnd(i) - 0.5) * 0.5, z: -Math.floor(i / 3) * 1.6 + 0.5})), []);
  const lit = (i: number) => L(f, 20 + i * 8, 32 + i * 8, 0, 1);
  return (
    <C3>
      <Stage w="mouth" f={f} />
      <Cam pos={[0, 2.4, L(f, 0, d, 7, 5.2)]} look={[0, 0, -1]} fov={38} />
      {/* язык: розовая волнистая поверхность */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -3]} receiveShadow><planeGeometry args={[18, 16, 60, 60]} /><meshPhysicalMaterial color="#f07a90" roughness={0.45} clearcoat={0.5} sheen={1} sheenColor="#ffc0d0" /></mesh>
      {pap.map((p, i) => <mesh key={i} geometry={SPH} position={[p.x, 0, p.z]} scale={[p.s, p.s * 0.7, p.s]} material={sk('#f598aa')} />)}
      {/* рецепторы T1R2/T1R3 — антенны-сдвоенные столбики, загораются фиолетовым */}
      {rec.map((r, i) => (
        <group key={i} position={[r.x, 0, r.z]}>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.09, 0.45, 0]}><capsuleGeometry args={[0.07, 0.7, 6, 12]} /><meshStandardMaterial color={s < 0 ? '#6a2aff' : '#a02aff'} emissive={s < 0 ? '#6a2aff' : '#b03aff'} emissiveIntensity={0.15 + lit(i) * 1.6} toneMapped={false} /></mesh>)}
          <mesh position={[0, 1.0, 0]} geometry={SPH} scale={0.12 + lit(i) * 0.06} material={glow(lit(i) > 0.3 ? '#c050ff' : '#8a6aa0', 0.5 + lit(i) * 2)} />
          {/* импульс вверх к мозгу */}
          {lit(i) > 0.5 && <mesh position={[0, 1.2 + ((f * 0.06 + i * 0.13) % 1) * 3, 0]} geometry={SPH} scale={0.07} material={glow('#ff9aff', 3)} />}
        </group>
      ))}
      {/* крошки торта падают, на них — глюкозы-туристы */}
      {[0, 1, 2, 3].map((k) => <Glucose key={k} p={[-2 + k * 1.3, L(f, k * 6, k * 6 + 18, 4, 0.35, back), 1.2 - k * 0.3]} f={f} seed={k} mood="happy" s={0.9} />)}
    </C3>
  );
};

// ---------- Слюна: крахмал рубит амилаза ----------
export const StarchShot: React.FC<SceneP> = ({d}) => {
  const f = useCurrentFrame();
  const N = 12;
  const cut = (i: number) => (i % 2 === 1 ? L(f, 40 + i * 6, 52 + i * 6, 0, 1, back) : 0);
  return (
    <C3>
      <Stage w="mouth" f={f} />
      <Cam pos={[0, 0.6, L(f, 0, d, 7.5, 6.3)]} look={[0, 0.3, 0]} fov={36} />
      {/* дождик слюны */}
      {Array.from({length: 40}, (_, i) => <mesh key={i} geometry={SPH} position={[(rnd(i) - 0.5) * 12, 4 - ((f * 0.05 + rnd(i * 3)) % 1) * 6, -1 - rnd(i * 5) * 4]} scale={[0.04, 0.09, 0.04]}><meshPhysicalMaterial color="#cfe8ff" transmission={0.6} roughness={0.05} transparent opacity={0.6} /></mesh>)}
      {/* цепочка крахмала: глюкозы держатся за руки, пары отделяются (мальтоза) */}
      {Array.from({length: N}, (_, i) => {
        const pair = Math.floor(i / 2), side = i % 2;
        const spread = Math.max(cut(pair * 2 + 1), 0);
        const x = (i - (N - 1) / 2) * 0.62 + (pair - (N / 2 - 1) / 2) * spread * 0.5;
        const y = 0.2 + Math.sin(i * 0.8 + f * 0.05) * 0.15 + spread * (pair % 2 ? 0.4 : -0.3);
        return <React.Fragment key={i}>
          <Glucose p={[x, y, 0]} f={f} seed={i} mood={spread > 0.5 ? 'happy' : 'neutral'} s={0.85} />
          {side === 0 && i < N - 1 && <mesh position={[x + 0.31, y, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.3, 8]} /><meshStandardMaterial color="#9fd0ff" /></mesh>}
          {side === 1 && i < N - 1 && spread < 0.3 && <mesh position={[x + 0.31, y, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.3, 8]} /><meshStandardMaterial color="#ffb0b0" /></mesh>}
        </React.Fragment>;
      })}
      <Enzyme p={[L(f, 30, d * 0.8, -4.6, 3.2), 1.4, 0.4]} f={f} color="#5fd0a0" snip={Math.max(0, Math.sin(f * 0.5))} mood="happy" s={0.8} />
    </C3>
  );
};

// ---------- Желудок ----------
export const StomachShot: React.FC<SceneP> = ({d}) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([[-1.6, 2.2, 0], [-1.3, 0.6, 0], [-0.4, -0.6, 0], [1.0, -0.7, 0], [1.9, 0.1, 0], [2.3, 0.6, 0]].map((q) => new THREE.Vector3(...q)));
    const g = new THREE.TubeGeometry(curve, 120, 1, 48, false); const p = g.attributes.position as THREE.BufferAttribute;
    // радиус: широкое дно, узкий вход и привратник
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const t = Math.floor(i / 49) / 120; v.fromBufferAttribute(p, i); const c = curve.getPoint(t);
      const r = 0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.8 - (t > 0.85 ? (t - 0.85) * 2.2 : 0);
      v.sub(c).multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals(); return g;
  }, []);
  const churn = 1 + Math.sin(f * 0.15) * 0.04;
  const gate = 0.5 + 0.5 * Math.sin(f * 0.12);
  return (
    <C3>
      <Stage w="gut" f={f} />
      <Cam pos={[0.2, 0.4, L(f, 0, d, 8.5, 7.4)]} look={[0.3, 0.3, 0]} fov={36} />
      <group scale={[churn, 1 / churn, 1]}>
        <mesh geometry={geo}><meshPhysicalMaterial color="#f08aa0" roughness={0.3} clearcoat={0.6} sheen={1} sheenColor="#ffd0dc" transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} /></mesh>
        {/* паста из торта внутри */}
        {Array.from({length: 26}, (_, i) => <mesh key={i} geometry={SPH} position={[-0.8 + rnd(i) * 2.0 + Math.sin(f * 0.1 + i) * 0.15, -0.5 + rnd(i * 3) * 0.7, (rnd(i * 5) - 0.5) * 0.8]} scale={0.18 + rnd(i * 7) * 0.12} material={sk(i % 4 === 0 ? '#ffe9b0' : '#7a4a2a')} />)}
      </group>
      <group position={[0.1, 0.2, 0.95]} scale={2.4}><Eyes mood="happy" f={f} seed={4} /></group>
      {/* привратник: глюкозы выходят по одной */}
      {[0, 1, 2].map((k) => { const t = ((f * 0.012 + k / 3) % 1); return <Glucose key={k} p={[2.3 + t * 2.2, 0.6 - t * 0.6, 0.3]} f={f} seed={k} s={0.55 * gate + 0.25} walk={1} rot={-0.4} />; })}
      {/* жир и белок крема «тормозят» */}
      <mesh geometry={SPH} position={[1.2, -0.2, 0.6]} scale={0.32} material={sk('#ffe08a')} />
      <group position={[1.2, -0.2, 0.92]} scale={1.3}><Eyes mood="sleep" f={f} seed={8} /></group>
    </C3>
  );
};
