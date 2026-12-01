// Демо стиля: ночь, дождь, медвежонок плачет — папа приходит и раскрывает над ним зонт.
// + лист эмоций и рентген-кадр со скелетом.
import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Bear, EXPR, Head, mixE, mixP, P0, Pose, walk} from './Rig';
import {rnd} from '../lib/util';
import {loadFonts} from '../lib/fonts';

export const TOON_FRAMES = 240;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.inOut(Easing.cubic);
const L = (f: number, a: number, b: number, x: number, y: number, e = io) => interpolate(f, [a, Math.max(b, a + 1)], [x, y], {...cl, easing: e});

export const Cam: React.FC<{pos: number[]; look: number[]; fov?: number}> = ({pos, look, fov = 32}) => {
  const {camera} = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  (camera as THREE.PerspectiveCamera).fov = fov;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  camera.lookAt(look[0], look[1], look[2]);
  return null;
};

const DAD = {fur: '#8a5a3c', belly: '#e9c79a', scarf: '#d8343f'};
const CUB = {fur: '#c98a55', belly: '#f6dcb2', scarf: '#2f8fd8'};

// ---------- окружение: деревня под дождём (в проде — фон из Nano Banana с параллаксом) ----------
const Village: React.FC = () => {
  const houses = useMemo(() => Array.from({length: 7}, (_, i) => ({x: -9 + i * 3 + rnd(i) * 0.8, z: -7 - rnd(i * 3) * 4, w: 2 + rnd(i * 5), hh: 1.8 + rnd(i * 7) * 1.4, c: ['#5b4a63', '#4a5670', '#6b5148', '#4f5f5a'][i % 4]})), []);
  return (
    <>
      {houses.map((hs, i) => (
        <group key={i} position={[hs.x, 0, hs.z]}>
          <mesh position={[0, hs.hh / 2, 0]} castShadow receiveShadow><boxGeometry args={[hs.w, hs.hh, 2]} /><meshStandardMaterial color={hs.c} roughness={0.8} /></mesh>
          <mesh position={[0, hs.hh + 0.55, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[hs.w * 0.78, 1.1, 4]} /><meshStandardMaterial color="#3a2630" roughness={0.7} /></mesh>
          {[-0.45, 0.45].map((wx) => (
            <mesh key={wx} position={[wx * hs.w * 0.6, hs.hh * 0.55, 1.01]}><planeGeometry args={[0.42, 0.5]} /><meshBasicMaterial color={rnd(i * 11 + wx) > 0.3 ? '#ffc566' : '#2a3350'} toneMapped={false} fog={false} /></mesh>
          ))}
        </group>
      ))}
      {/* мокрая земля и лужи */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#2b3140" roughness={0.42} metalness={0.15} /></mesh>
      {[[-2.2, 1.2, 0.9], [2.6, 0.4, 0.7], [0.3, 2.2, 0.6], [-4, -2, 1.1]].map(([x, z, r], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, z]} scale={[r * 1.6, r, 1]}><circleGeometry args={[1, 40]} /><meshStandardMaterial color="#33405e" roughness={0.08} metalness={0} /></mesh>
      ))}
    </>
  );
};

export const Rain: React.FC<{f: number; shelter?: {x: number; z: number; r: number; y: number}}> = ({f, shelter}) => {
  const N = 1600;
  const seeds = useMemo(() => Array.from({length: N}, (_, i) => [(rnd(i) - 0.5) * 22, rnd(i * 2.3) * 9, (rnd(i * 4.1) - 0.5) * 14 - 1, 0.8 + rnd(i * 7.7) * 0.5]), []);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const arr = new Float32Array(N * 6);
  seeds.forEach(([x, y0, z, sp], i) => {
    const y = (((y0 - f * 0.32 * sp) % 9) + 9) % 9;
    let hide = false;
    if (shelter && Math.hypot(x - shelter.x, z - shelter.z) < shelter.r && y < shelter.y) hide = true;
    const yy = hide ? -10 : y;
    arr.set([x, yy, z, x + 0.03, yy + 0.32, z], i * 6);
  });
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  return <lineSegments geometry={geo}><lineBasicMaterial color="#a9c6ff" transparent opacity={0.45} /></lineSegments>;
};

export const Lantern: React.FC<{x: number; z: number; f: number}> = ({x, z, f}) => {
  const fl = 1 + 0.08 * Math.sin(f * 0.6) + 0.05 * Math.sin(f * 1.7);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.22, 0]} castShadow><boxGeometry args={[0.26, 0.36, 0.26]} /><meshStandardMaterial color="#2b2b30" metalness={0.6} roughness={0.4} transparent opacity={0.18} depthWrite={false} /></mesh>
      <mesh position={[0, 0.22, 0]}><sphereGeometry args={[0.1, 20, 16]} /><meshBasicMaterial color="#ffd27a" toneMapped={false} /></mesh>
      <mesh position={[0, 0.44, 0]}><torusGeometry args={[0.08, 0.015, 8, 20]} /><meshStandardMaterial color="#2b2b30" /></mesh>
      <pointLight position={[0, 0.35, 0]} intensity={26 * fl} distance={9} decay={1.5} color="#ffad55" />
    </group>
  );
};

export const Umbrella: React.FC<{open: number}> = ({open}) => (
  <group>
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.025, 0.025, 0.75, 8]} /><meshStandardMaterial color="#3a2a22" /></mesh>
    <group position={[0, 0.66, 0]} scale={[0.25 + 0.75 * open, 0.35 + 0.65 * open, 0.25 + 0.75 * open]}>
      <mesh castShadow><sphereGeometry args={[0.95, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.6]} /><meshPhysicalMaterial color="#e23a45" emissive="#5a0a10" roughness={0.45} side={THREE.DoubleSide} sheen={0.5} /></mesh>
    </group>
  </group>
);

// ---------- сюжетный клип 8 с ----------
export const RainScene: React.FC<{v2?: boolean}> = ({v2 = false}) => {
  const f = useCurrentFrame();
  // папа идёт слева (кадры 0–105), останавливается, приседает, раскрывает зонт
  const wk = L(f, 95, 115, 1, 0);
  const dx = L(f, 0, 110, -6.2, -1.15, Easing.out(Easing.quad));
  const turn = L(f, 100, 130, Math.PI / 2, 1.05);
  const crouch = L(f, 115, 150, 0, 1);
  const raise = L(f, 140, 175, 0, 1, Easing.out(Easing.back(1.4)));
  const dadPose: Partial<Pose> = mixP(
    {...P0, x: dx, z: 0.25, rotY: turn, ...walk(f * 0.2, wk)},
    {...P0, x: dx, z: 0.25, rotY: turn, lHip: -1.05, rHip: -0.55, lKnee: 1.9, rKnee: 1.2, torsoX: 0.28, headX: 0.25, rShX: -0.7, rEl: -0.6, rShZ: 0.2},
    crouch) as Pose;
  dadPose.lShX = (dadPose.lShX ?? 0) * (1 - raise) - raise * 1.2; dadPose.lShZ = 0.15 + raise * 0.1; dadPose.lEl = -0.35 * (1 - raise) - raise * 0.75;
  // зонт держится вертикально: обратный поворот всей цепочки костей до лапы, плюс наклон к медвежонку
  const P = {...P0, ...dadPose};
  const chain = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, P.rotY, 0))
    .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(P.torsoX, 0, P.torsoZ)))
    .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(P.lShX, 0, P.lShZ)))
    .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(P.lEl, 0, 0)));
  const upright = chain.clone().invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15, 0, -0.42)));
  dadPose.headY = L(f, 105, 140, 0, 0.15);
  const dadExpr = f < 150 ? mixE(EXPR.neutral, EXPR.worried, L(f, 30, 90, 0, 1)) : mixE(EXPR.worried, EXPR.happy, L(f, 160, 190, 0, 1));
  // медвежонок сидит у фонаря, плачет; поднимает голову на папу
  const look = L(f, 120, 150, 0, 1);
  const cubPose: Partial<Pose> = {x: 0.55, z: 0.4, rotY: -0.45 - look * 0.25, sitY: 0.12, lHip: -1.45, rHip: -1.35, lKnee: 0.15, rKnee: 0.25,
    torsoX: 0.25 - look * 0.25, headX: 0.35 - look * 0.62, headY: -look * 0.35, headZ: 0.12 - look * 0.12 + Math.sin(f * 0.25) * 0.02 * (1 - look),
    lShX: -0.9 + look * 0.5, lEl: -1.4 + look * 0.8, rShX: -0.9 + look * 0.5, rEl: -1.4 + look * 0.8, lShZ: 0.3, rShZ: 0.3};
  const sob = (1 - look) * Math.max(0, Math.sin(f * 0.5)) * 0.04;
  cubPose.torsoX = (cubPose.torsoX ?? 0) + sob;
  const cubExpr = f < 130 ? EXPR.sad : f < 170 ? mixE(EXPR.sad, {...EXPR.shocked, open: 0.4, cry: 0.5}, L(f, 130, 145, 0, 1)) : mixE({...EXPR.shocked, open: 0.4, cry: 0.5}, {...EXPR.happy, cry: 0}, L(f, 175, 200, 0, 1));
  cubExpr.lookX = -look * 0.9; cubExpr.lookY = look * 0.8 - (1 - look) * 0.4;
  dadExpr.lookX = L(f, 110, 140, 0, 0.6);
  dadExpr.lookY = -0.5 * L(f, 110, 140, 0, 1);
  // камера: медленный наезд + лёгкое парение
  const cz = L(f, 0, 240, 10.8, 7.4, Easing.inOut(Easing.sin));
  const cx = L(f, 0, 240, -1.4, -0.1);
  const cy = L(f, 0, 240, 2.3, 1.85);
  const umbX = 0.45, umbZ = 0.45;
  return (
    <>
      {!v2 && <color attach="background" args={['#0d1530']} />}
      <fog attach="fog" args={v2 ? ['#3a4a70', 16, 40] : ['#18213f', 12, 34]} />
      {v2
        ? <Cam pos={[cx * 0.5 + Math.sin(f * 0.02) * 0.06, 1.45 + Math.sin(f * 0.031) * 0.04, cz + 2.4]} look={[-0.15, 1.15, 0]} fov={30} />
        : <Cam pos={[cx + Math.sin(f * 0.02) * 0.08, cy + Math.sin(f * 0.031) * 0.05, cz]} look={[-0.1, 1.25, 0]} />}
      <ambientLight intensity={v2 ? 0.45 : 0.35} color="#7088c8" />
      <hemisphereLight args={['#6f8fd8', '#1a1420', 0.5]} />
      <directionalLight position={v2 ? [1, 9, -3] : [-6, 9, 5]} intensity={1.3} color="#9fb7ff" castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} />
      {/* контровой лунный свет сзади — как на фоне */}
      <directionalLight position={[4, 3, -6]} intensity={v2 ? 2.6 : 1.6} color="#5a7dff" />
      {v2 && <>
        {/* тёплые фонари с картинки: справа и слева */}
        <pointLight position={[4.2, 3.2, -1.5]} intensity={30} distance={14} decay={1.4} color="#ffb060" />
        <pointLight position={[-4.5, 2.8, -2.5]} intensity={18} distance={12} decay={1.4} color="#ffb060" />
        {/* ловец теней: невидимая мостовая */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><shadowMaterial opacity={0.38} /></mesh>
      </>}
      {!v2 && <Village />}
      {!v2 && <Lantern x={1.45} z={0.9} f={f} />}{v2 && <pointLight position={[1.4, 0.6, 1.2]} intensity={10} distance={5} decay={1.5} color="#ffb060" />}
      <Bear name="dad" f={f} pose={dadPose} expr={dadExpr} {...DAD} handSide={1}
        hand={raise > 0.01 ? <group quaternion={upright}><Umbrella open={raise} /></group> : null} />
      <Bear name="cub" f={f} pose={cubPose} expr={cubExpr} child {...CUB} />
      {!v2 || true ? <Rain f={f} shelter={raise > 0.6 ? {x: umbX, z: umbZ, r: 1.15, y: 2.7} : undefined} /> : null}
    </>
  );
};

const C3: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {width, height} = useVideoConfig();
  return <ThreeCanvas linear={false} width={width} height={height} shadows gl={{antialias: true}} dpr={1}>{children}</ThreeCanvas>;
};

export const ToonDemo: React.FC = () => {
  loadFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#0d1530'}}>
      <C3><RainScene /></C3>
      <AbsoluteFill style={{boxShadow: 'inset 0 0 260px rgba(0,0,0,0.65)'}} />
      <div style={{position: 'absolute', left: 60, top: 50, fontFamily: 'Rubik', fontWeight: 900, fontSize: 34, color: '#fff', opacity: 0.7}}>STYLE TEST · original characters</div>
    </AbsoluteFill>
  );
};

// ---------- лист эмоций (крупные головы) ----------
const SHEET: [keyof typeof EXPR, string][] = [['neutral', 'NEUTRAL'], ['happy', 'HAPPY'], ['sad', 'SAD'], ['shocked', 'SHOCKED'], ['angry', 'ANGRY'], ['worried', 'WORRIED']];
const SheetScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <color attach="background" args={['#1b2440']} />
      <Cam pos={[0, 0.05, 9.2]} look={[0, 0.05, 0]} fov={30} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 6]} intensity={2.2} color="#fff1e0" />
      <directionalLight position={[-5, 2, -3]} intensity={2} color="#7aa6ff" />
      {SHEET.map(([k], i) => {
        const x = (i - 2.5) * 1.45;
        return (
          <React.Fragment key={k}>
            <group position={[x, 0.85, 0]} rotation={[0, -x * 0.04, 0]} scale={1.15}><Head expr={EXPR[k]} {...DAD} blink={0} f={f} /></group>
            <group position={[x, -1.05, 0]} rotation={[0, -x * 0.04, 0]} scale={1.15 * 0.8}><Head expr={EXPR[k]} {...CUB} blink={0} f={f} /></group>
          </React.Fragment>
        );
      })}
    </>
  );
};
export const ToonSheet: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill style={{background: '#1b2440'}}>
      <C3><SheetScene /></C3>
      {SHEET.map(([, t], i) => (
        <div key={t} style={{position: 'absolute', top: 990, left: 960 + (i - 2.5) * 284 - 140, width: 280, textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, fontSize: 34, color: '#ffd84a'}}>{t}</div>
      ))}
      <div style={{position: 'absolute', top: 40, width: '100%', textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, fontSize: 44, color: '#fff'}}>Expressions: brows · eyelids · eyes · mouth · tears</div>
    </AbsoluteFill>
  );
};

// ---------- рентген: скелет ----------
const BonesScene: React.FC = () => {
  const f = 40;
  const pose: Partial<Pose> = {...P0, ...walk(1.1, 1), rShX: -1.2, rEl: -0.9};
  return (
    <>
      <color attach="background" args={['#0b1226']} />
      <Cam pos={[2.6, 1.7, 7.2]} look={[0.6, 1.25, 0]} fov={30} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 6]} intensity={2} />
      <gridHelper args={[12, 24, '#2a3d6a', '#1a2648']} />
      <group position={[-0.6, 0, 0]}><Bear name="dad" f={f} pose={{...pose, rotY: 0.5}} expr={EXPR.happy} {...DAD} xray /></group>
      <group position={[1.6, 0, 0.4]}><Bear name="cub" f={f + 3} pose={{...P0, rotY: -0.3, lShZ: 1.2, rShZ: 1.2, lEl: -0.6, rEl: -0.6}} expr={EXPR.happy} child {...CUB} xray /></group>
      <group position={[3.2, 0, -0.6]}><Bear name="cub2" f={f} pose={{...P0, rotY: -0.5, lShZ: 1.2, rShZ: 1.2, lEl: -0.6, rEl: -0.6}} expr={EXPR.happy} child {...CUB} /></group>
    </>
  );
};
export const ToonBones: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill style={{background: '#0b1226'}}>
      <C3><BonesScene /></C3>
      <div style={{position: 'absolute', top: 40, left: 60, fontFamily: 'Rubik', fontWeight: 900, fontSize: 44, color: '#fff'}}>Rig: pelvis → spine → neck → head · shoulder → elbow → paw · hip → knee → foot</div>
      <div style={{position: 'absolute', bottom: 50, left: 60, fontFamily: 'Rubik', fontWeight: 800, fontSize: 32, color: '#5ff2ff'}}>Adult vs child proportions (head ≈ 1/3 of height)</div>
    </AbsoluteFill>
  );
};
