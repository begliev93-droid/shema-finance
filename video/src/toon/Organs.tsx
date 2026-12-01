// Концепт «Город Тела»: братья Печень (старший, химик) и Селезёнка (младший, страж крови).
// Процедурный 3D (вариант А), ярче и «реалистичнее»: env-отражения, глянец, sheen, подповерхностный тон.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EXPR, Expr} from './Rig';
import {hash, rnd} from '../lib/util';
import {loadFonts} from '../lib/fonts';

const SPH = new THREE.SphereGeometry(1, 48, 32);
const CAPC = new Map<string, THREE.CapsuleGeometry>();
const cap = (r: number, l: number) => { const k = r + '_' + l; if (!CAPC.has(k)) CAPC.set(k, new THREE.CapsuleGeometry(r, l, 10, 20)); return CAPC.get(k)!; };
const LIDG = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);

export const Env: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
  }, [gl, scene]);
  return null;
};
export const Cam: React.FC<{pos: number[]; look: number[]; fov?: number}> = ({pos, look, fov = 30}) => {
  const {camera} = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  (camera as THREE.PerspectiveCamera).fov = fov; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  camera.lookAt(look[0], look[1], look[2]);
  return null;
};

let wetTex: THREE.CanvasTexture | null = null;
const wet = () => {
  if (wetTex || typeof document === 'undefined') return wetTex;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { const x = rnd(i) * 256, y = rnd(i * 2.1) * 256, r = 2 + rnd(i * 3.3) * 9, v = 100 + Math.floor(rnd(i * 4.7) * 80);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},${v},${v},0.9)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  wetTex = new THREE.CanvasTexture(c); wetTex.wrapS = wetTex.wrapT = THREE.RepeatWrapping; wetTex.repeat.set(3, 3);
  return wetTex;
};
export const skin = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({
  bumpMap: wet(), bumpScale: 0.35,
  color, roughness: 0.32, clearcoat: 0.55, clearcoatRoughness: 0.25, sheen: 0.8,
  sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffd6c8'), 0.55), sheenRoughness: 0.35, ...o});

// ---------- лицо (общий для всех органов) ----------
export const Face: React.FC<{e: Expr; lidColor: string; f: number; name: string; s?: number; eyeGap?: number; iris?: string}> = ({e, lidColor, f, name, s = 1, eyeGap = 0.2, iris = '#3b6fd8'}) => {
  const mW = useMemo(() => skin('#ffffff', {roughness: 0.1, clearcoat: 1, sheen: 0}), []);
  const mD = useMemo(() => skin('#140b10', {roughness: 0.15, clearcoat: 1, sheen: 0}), []);
  const mI = useMemo(() => skin(iris, {roughness: 0.15, clearcoat: 1, sheen: 0}), [iris]);
  const mL = useMemo(() => skin(lidColor), [lidColor]);
  const mM = useMemo(() => skin('#5a1020', {sheen: 0}), []), mT = useMemo(() => skin('#ff6f7d', {sheen: 0}), []);
  const h = hash(name), bp = (f + Math.floor(h * 300)) % (90 + Math.floor(h * 50));
  const lid = Math.max(e.lid * 0.55, bp < 3 ? 1 : bp < 5 ? 0.5 : 0);
  const w = 0.11 + 0.03 * Math.max(0, e.smile), y0 = -0.2;
  const mouth = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(-w, y0 + e.smile * 0.05, -0.03), new THREE.Vector3(0, y0 - e.smile * 0.025, 0.012), new THREE.Vector3(w, y0 + e.smile * 0.05, -0.03)]), 20, 0.014, 8, false),
  [Math.round(e.smile * 40), Math.round(w * 400)]);
  React.useEffect(() => () => mouth.dispose(), [mouth]);
  const eye = (sx: number) => (
    <group position={[sx * eyeGap, 0.05, 0]}>
      <mesh geometry={SPH} scale={[0.1, 0.125, 0.07]} material={mW} />
      <mesh geometry={SPH} position={[e.lookX * 0.035, e.lookY * 0.03, 0.05]} scale={[0.066, 0.078, 0.03]} material={mI} />
      <mesh geometry={SPH} position={[e.lookX * 0.035, e.lookY * 0.03, 0.062]} scale={[0.036, 0.044, 0.03]} material={mD} />
      <mesh geometry={SPH} position={[e.lookX * 0.035 + 0.022, e.lookY * 0.03 + 0.032, 0.085]} scale={0.017} material={mW} />
      <group rotation={[0, 0, sx * e.brow * -0.18]}>
        <mesh geometry={LIDG} scale={[0.108, 0.135, 0.08]} rotation={[-1.2 + lid * 2.75, 0, 0]} material={mL} />
      </group>
      <mesh geometry={cap(0.022, 0.11)} position={[0, 0.18 + e.browUp + e.brow * -0.015, 0.02]} rotation={[0, 0, Math.PI / 2 + sx * e.brow * 0.38]} material={mD} />
      {e.cry > 0.05 && [0, 1].map((k) => {
        const t = (f * 0.025 + k * 0.5 + (sx > 0 ? 0.27 : 0)) % 1;
        return <mesh key={k} geometry={SPH} position={[sx * 0.06, -0.08 - t * 0.3, 0.05]} scale={[0.024 * e.cry, 0.032 * e.cry, 0.02]}>
          <meshPhysicalMaterial color="#aee4ff" emissive="#3aa0ff" emissiveIntensity={0.5} roughness={0.02} clearcoat={1} transparent opacity={0.85} />
        </mesh>;
      })}
    </group>
  );
  return (
    <group scale={s}>
      {eye(-1)}{eye(1)}
      <mesh geometry={mouth} material={mD} />
      {e.open > 0.02 && <group position={[0, y0 - 0.03 * e.open, 0]} rotation={[-0.3, 0, 0]}>
        <mesh geometry={SPH} scale={[w * 0.85, 0.07 * e.open + 0.005, 0.03]} material={mM} />
        <mesh geometry={SPH} position={[0, -0.04 * e.open, 0.012]} scale={[w * 0.5, 0.03 * e.open, 0.02]} material={mT} />
      </group>}
      {[-1, 1].map((sx) => <mesh key={sx} geometry={SPH} position={[sx * (eyeGap + 0.11), -0.1, -0.02]} scale={[0.07, 0.04, 0.02]}><meshBasicMaterial color="#ff7a8a" transparent opacity={0.45} /></mesh>)}
    </group>
  );
};

// ---------- конечности: мультяшные руки-ноги с перчатками и кедами ----------
type Limbs = {armL: number; armR: number; armLx?: number; armRx?: number; elL?: number; elR?: number};
const Arm: React.FC<{side: 1 | -1; ang: number; angX: number; el: number; m: THREE.Material; glove: THREE.Material; r: number; len: number}> = ({side, ang, angX, el, m, glove, r, len}) => (
  <group rotation={[angX, 0, side * ang]}>
    <mesh geometry={cap(r, len)} position={[0, -len / 2, 0]} material={m} castShadow />
    <group position={[0, -len, 0]} rotation={[el, 0, 0]}>
      <mesh geometry={cap(r * 0.9, len * 0.85)} position={[0, -len * 0.42, 0]} material={m} castShadow />
      <mesh geometry={SPH} position={[0, -len * 0.9, 0]} scale={[r * 1.9, r * 2.1, r * 1.7]} material={glove} castShadow />
      <mesh geometry={SPH} position={[side * r * 1.5, -len * 0.82, r * 0.4]} scale={[r * 0.8, r * 1.1, r * 0.8]} material={glove} />
    </group>
  </group>
);
const Leg: React.FC<{m: THREE.Material; shoe: THREE.Material; sole: THREE.Material; r: number; len: number; lift?: number}> = ({m, shoe, sole, r, len, lift = 0}) => (
  <group position={[0, lift, 0]}>
    <mesh geometry={cap(r, len)} position={[0, -len / 2, 0]} material={m} castShadow />
    <mesh geometry={SPH} position={[0, -len - r * 0.4, r * 0.9]} scale={[r * 2.0, r * 1.25, r * 2.9]} material={shoe} castShadow />
    <mesh geometry={SPH} position={[0, -len - r * 1.1, r * 0.9]} scale={[r * 2.05, r * 0.45, r * 2.95]} material={sole} />
  </group>
);

// ---------- ПЕЧЕНЬ: широкий двухдольный клин, тёмно-вишнёвый, очки химика ----------
function liverGeo() {
  const g = new THREE.SphereGeometry(1, 160, 110);
  const p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const t = (v.x + 1) / 2;                // 0 = большая правая доля (слева в кадре), 1 = тонкая левая доля
    let x = v.x * 1.35, y = v.y * (0.92 - 0.5 * t), z = v.z * (0.62 - 0.3 * t);
    if (v.y < 0) y *= 0.62;                 // низ площе
    y += 0.12 * (1 - t) * (v.y > 0 ? 1 : 0); // купол большой доли
    const notch = Math.exp(-((v.x - 0.18) ** 2) / 0.012) * (v.y < 0 ? 0.16 : 0); // вырезка между долями
    y += 0 * notch;
    x += -0.12 * v.y * v.y;
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}
// ---------- СЕЛЕЗЁНКА: вытянутая «фасолина» с выемкой, сливово-фиолетовая, фуражка стража ----------
function spleenGeo() {
  const g = new THREE.SphereGeometry(1, 140, 100);
  const p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let x = v.x * 0.62, y = v.y * 0.95, z = v.z * 0.5;
    x += 0.14 * v.y * v.y;
    x += Math.exp(-(v.y * v.y) / 0.08) * Math.pow(Math.max(0, -v.x), 2) * 0.28;
    const n = 0.012 * Math.sin(v.y * 9 + v.x * 4);
    p.setXYZ(i, x * (1 + n), y, z * (1 + n));
  }
  g.computeVertexNormals();
  return g;
}

type CharProps = {f: number; e: Expr; limbs: Limbs; pos: [number, number, number]; rotY?: number; bob?: number};

export const Liver: React.FC<CharProps> = ({f, e, limbs, pos, rotY = 0, bob = 0}) => {
  const g = useMemo(liverGeo, []);
  const body = useMemo(() => skin('#b0392f', {roughness: 0.28}), []);
  const limb = useMemo(() => skin('#8f2c26'), []);
  const glove = useMemo(() => skin('#fff6ee', {roughness: 0.5, clearcoat: 0.2}), []);
  const shoe = useMemo(() => skin('#2f7de0', {roughness: 0.4}), []), sole = useMemo(() => skin('#ffffff', {roughness: 0.6}), []);
  const gall = useMemo(() => skin('#5fbf4a', {roughness: 0.2, clearcoat: 0.9}), []);
  const breathe = 1 + Math.sin(f * 0.07) * 0.015;
  return (
    <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[0, rotY, 0]}>
      <group position={[0.15, 0.62, 0]}>
        {[-1, 1].map((s) => <group key={s} position={[s * 0.38 - 0.15, 0.05, 0]}><Leg m={limb} shoe={shoe} sole={sole} r={0.075} len={0.46} /></group>)}
      </group>
      <group position={[0, 1.02, 0]} scale={[1, breathe, 1]}>
        <mesh geometry={g} material={body} castShadow receiveShadow />
        {/* лицо на большой доле */}
        <group position={[-0.35, 0.18, 0.6]} rotation={[-0.08, 0.12, 0]}><Face e={e} lidColor="#a8352c" f={f} name="liver" s={1.05} iris="#3a7be0" /></group>
        {/* очки химика на лбу */}
        <group position={[-0.4, 0.74, 0.2]} rotation={[-1.05, 0.1, 0]} scale={0.8}>
          {[-1, 1].map((s) => <group key={s} position={[s * 0.17, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.12, 0.12, 0.08, 32]} /><meshPhysicalMaterial color="#3a3f4e" metalness={0.7} roughness={0.3} /></mesh>
            <mesh position={[0, 0.042, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.1, 32]} /><meshPhysicalMaterial color="#ffb21f" roughness={0.05} metalness={0.3} emissive="#7a4200" /></mesh>
          </group>)}
        </group>
        {/* желчный пузырь — малыш-помощник Желчик */}
        <group position={[0.12, -0.36, 0.42]} rotation={[0, 0, 0.25 + Math.sin(f * 0.1) * 0.05]}>
          <mesh geometry={SPH} scale={[0.15, 0.22, 0.14]} material={gall} castShadow />
          <group position={[0, 0.02, 0.13]} scale={0.38}><Face e={{...EXPR.happy, open: 0.3}} lidColor="#55ad42" f={f + 17} name="gall" eyeGap={0.17} iris="#2a8a3a" /></group>
        </group>
        <group position={[-1.05, -0.05, 0.12]}><Arm side={-1} ang={limbs.armR} angX={limbs.armRx ?? 0} el={limbs.elR ?? -0.2} m={limb} glove={glove} r={0.07} len={0.42} /></group>
        <group position={[0.72, -0.12, 0.2]}><Arm side={1} ang={limbs.armL} angX={limbs.armLx ?? 0} el={limbs.elL ?? -0.2} m={limb} glove={glove} r={0.065} len={0.4} /></group>
      </group>
    </group>
  );
};

export const Spleen: React.FC<CharProps> = ({f, e, limbs, pos, rotY = 0, bob = 0}) => {
  const g = useMemo(spleenGeo, []);
  const body = useMemo(() => skin('#8d3f9c', {roughness: 0.27}), []);
  const limb = useMemo(() => skin('#73307f'), []);
  const glove = useMemo(() => skin('#fff6ee', {roughness: 0.5, clearcoat: 0.2}), []);
  const shoe = useMemo(() => skin('#f2b51c', {roughness: 0.4}), []), sole = useMemo(() => skin('#ffffff', {roughness: 0.6}), []);
  const capM = useMemo(() => skin('#1f3a78', {roughness: 0.45, sheen: 0.3}), []), gold = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#ffc83a', metalness: 0.9, roughness: 0.25}), []);
  const breathe = 1 + Math.sin(f * 0.08 + 2) * 0.018;
  return (
    <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[0, rotY, 0]}>
      {[-1, 1].map((s) => <group key={s} position={[s * 0.17, 0.5, 0]}><Leg m={limb} shoe={shoe} sole={sole} r={0.06} len={0.36} /></group>)}
      <group position={[0, 1.33, 0]} scale={[1, breathe, 1]}>
        <mesh geometry={g} material={body} castShadow receiveShadow />
        <group position={[0.08, 0.16, 0.53]} rotation={[-0.05, 0.05, 0]}><Face e={e} lidColor="#7f3590" f={f} name="spleen" s={0.95} eyeGap={0.17} iris="#e0a020" /></group>
        {/* фуражка стража с золотой кокардой */}
        <group position={[0.1, 0.86, 0.02]} rotation={[-0.12, 0, -0.08]}>
          <mesh material={capM} castShadow><sphereGeometry args={[0.36, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh material={capM} position={[0, 0, 0.0]}><cylinderGeometry args={[0.37, 0.37, 0.09, 40]} /></mesh>
          <mesh position={[0, -0.03, 0.3]} rotation={[0.35, 0, 0]} scale={[1, 0.25, 0.7]}><sphereGeometry args={[0.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshPhysicalMaterial color="#14254d" roughness={0.3} clearcoat={0.8} /></mesh>
          <mesh position={[0, 0.05, 0.37]} material={gold}><octahedronGeometry args={[0.065]} /></mesh>
        </group>
        <group position={[-0.55, 0.0, 0.05]}><Arm side={-1} ang={limbs.armR} angX={limbs.armRx ?? 0} el={limbs.elR ?? -0.2} m={limb} glove={glove} r={0.055} len={0.34} /></group>
        <group position={[0.7, 0.0, 0.05]}><Arm side={1} ang={limbs.armL} angX={limbs.armLx ?? 0} el={limbs.elL ?? -0.2} m={limb} glove={glove} r={0.055} len={0.34} /></group>
      </group>
    </group>
  );
};

// ---------- окружение «Город Тела»: тёплая пещера, сосуды-реки, эритроциты-машинки ----------
function rbcGeo() {
  const pts: THREE.Vector2[] = [];
  const hh = (x: number) => Math.sqrt(Math.max(0, 1 - x * x)) * (0.207 + 2.0 * x * x - 1.12 * x ** 4) * 0.5;
  for (let i = 0; i <= 24; i++) pts.push(new THREE.Vector2(i / 24, -hh(i / 24) - 0.002));
  for (let i = 24; i >= 0; i--) pts.push(new THREE.Vector2(i / 24, hh(i / 24) + 0.002));
  return new THREE.LatheGeometry(pts, 40);
}
const BodyCity: React.FC<{f: number}> = ({f}) => {
  const rbc = useMemo(rbcGeo, []);
  const art = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-12, 5, -9], [-5, 2.2, -7], [0, 3.6, -8], [6, 1.6, -6.5], [13, 4.5, -9]].map((q) => new THREE.Vector3(...q))), 120, 0.75, 32), []);
  const vein = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-12, 1, -11], [-6, 5.5, -12], [1, 6.5, -12], [7, 4, -11], [13, 7, -12]].map((q) => new THREE.Vector3(...q))), 120, 0.9, 32), []);
  const cells = useMemo(() => Array.from({length: 26}, (_, i) => ({x: (rnd(i) - 0.5) * 18, y: 1.5 + rnd(i * 3) * 5, z: -4 - rnd(i * 7) * 7, s: 0.25 + rnd(i * 2) * 0.25, r: rnd(i * 5) * 6})), []);
  const bokeh = useMemo(() => Array.from({length: 40}, (_, i) => ({x: (rnd(i * 1.3) - 0.5) * 22, y: rnd(i * 2.7) * 9, z: -6 - rnd(i * 4.4) * 8, s: 0.05 + rnd(i * 9) * 0.12})), []);
  return (
    <>
      {/* пол — гладкая розовая ткань */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshPhysicalMaterial color="#e2717a" roughness={0.35} clearcoat={0.6} sheen={1} sheenColor="#ffc2c8" /></mesh>
      {/* холмики-складки ткани */}
      {[[-6, -5, 2.6], [5.5, -6, 3], [-1, -9, 3.5], [9, -3, 2]].map(([x, z, r], i) => (
        <mesh key={i} position={[x, -r * 0.55, z]} geometry={SPH} scale={[r * 1.4, r, r]} receiveShadow><meshPhysicalMaterial color="#d4606c" roughness={0.4} clearcoat={0.5} sheen={1} sheenColor="#ffb0b8" /></mesh>
      ))}
      <mesh geometry={art}><meshPhysicalMaterial color="#e3293a" roughness={0.25} clearcoat={0.8} transmission={0.15} emissive="#5a0010" /></mesh>
      <mesh geometry={vein}><meshPhysicalMaterial color="#4a62e0" roughness={0.25} clearcoat={0.8} emissive="#0a1450" /></mesh>
      {cells.map((c, i) => (
        <mesh key={i} geometry={rbc} position={[c.x + ((f * 0.02 * (1 + c.s)) % 4), c.y + Math.sin(f * 0.03 + i) * 0.1, c.z]} rotation={[c.r + f * 0.01, c.r * 1.3, 0]} scale={c.s}>
          <meshPhysicalMaterial color="#ff3b48" roughness={0.3} clearcoat={0.7} sheen={1} sheenColor="#ff9a9a" />
        </mesh>
      ))}
      {bokeh.map((b, i) => <mesh key={i} position={[b.x, b.y, b.z]} geometry={SPH} scale={b.s}><meshBasicMaterial color={i % 3 ? '#ffd2a0' : '#9fe0ff'} transparent opacity={0.6} /></mesh>)}
    </>
  );
};

const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.35} color="#ffd8d0" />
    <hemisphereLight args={['#ffe6dc', '#7a2030', 0.7]} />
    <directionalLight position={[4, 8, 6]} intensity={2.4} color="#fff2e6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0004} />
    <directionalLight position={[-6, 3, -4]} intensity={2.2} color="#7fd0ff" />
    <pointLight position={[0, 2.5, 3]} intensity={12} distance={10} color="#ffb080" />
  </>
);

// ---------- постер-концепт ----------
const PosterScene: React.FC = () => {
  const f = useCurrentFrame() + 40;
  return (
    <>
      <color attach="background" args={['#5a1428']} />
      <fog attach="fog" args={['#7a2236', 9, 24]} />
      <Env />
      <Cam pos={[0.2, 1.9, 7.6]} look={[0.1, 1.25, 0]} fov={32} />
      <Lights />
      <BodyCity f={f} />
      <Liver f={f} e={{...EXPR.happy, lookX: 0.5}} limbs={{armR: 0.5, armL: 2.3, elL: -0.9, armLx: -0.3}} pos={[-0.85, 0, 0]} rotY={0.25} />
      <Spleen f={f} e={{...EXPR.happy, smile: 0.9, open: 0.25, lookX: -0.6, lookY: 0.4}} limbs={{armR: 2.6, armL: 0.35, elR: -0.3}} pos={[1.55, 0, 0.3]} rotY={-0.35} />
    </>
  );
};
export const OrganPoster: React.FC = () => {
  loadFonts();
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#5a1428'}}>
      <ThreeCanvas linear={false} width={width} height={height} shadows="soft" gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15}} dpr={1}><PosterScene /></ThreeCanvas>
      <AbsoluteFill style={{boxShadow: 'inset 0 0 240px rgba(40,0,10,0.55)'}} />
    </AbsoluteFill>
  );
};

// ---------- лист эмоций братьев ----------
const SheetScene: React.FC = () => {
  const f = 60;
  const ex: [keyof typeof EXPR][] = [['happy'], ['sad'], ['shocked'], ['angry']];
  return (
    <>
      <color attach="background" args={['#2a1030']} />
      <Env />
      <Cam pos={[0, 1.6, 15]} look={[0, 1.2, 0]} fov={30} />
      <Lights />
      {ex.map(([k], i) => (
        <React.Fragment key={k}>
          <Liver f={f + i * 7} e={EXPR[k]} limbs={k === 'shocked' ? {armR: 2.4, armL: 2.4} : k === 'angry' ? {armR: 0.9, armL: 0.9, elR: -1.6, elL: -1.6} : {armR: 0.35, armL: 0.35}} pos={[(i - 1.5) * 3.3 - 0.4, 2.4, 0]} rotY={0} />
          <Spleen f={f + i * 5} e={EXPR[k]} limbs={k === 'shocked' ? {armR: 2.4, armL: 2.4} : k === 'angry' ? {armR: 0.9, armL: 0.9, elR: -1.6, elL: -1.6} : {armR: 0.35, armL: 0.35}} pos={[(i - 1.5) * 3.3, -1.3, 0]} rotY={0} />
        </React.Fragment>
      ))}
    </>
  );
};
export const OrganSheet: React.FC = () => {
  loadFonts();
  const {width, height} = useVideoConfig();
  const lab = ['HAPPY', 'SAD', 'SHOCKED', 'ANGRY'];
  return (
    <AbsoluteFill style={{background: '#2a1030'}}>
      <ThreeCanvas linear={false} width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1}} dpr={1}><SheetScene /></ThreeCanvas>
      {lab.map((t, i) => <div key={t} style={{position: 'absolute', top: 1010, left: 960 + (i - 1.5) * 412 - 150, width: 300, textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, fontSize: 38, color: '#ffd84a'}}>{t}</div>)}
    </AbsoluteFill>
  );
};
