// Мозг-рассказчик (medanatom): анатомически узнаваемый мозг (полушария, извилины, мозжечок, ствол)
// с лицом на лобных долях и гарнитурой оператора. Центр управления с медицинскими мониторами.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {EXPR, Expr} from './Rig';
import {Cam, Env, Face, skin} from './Organs';
import {loadFonts} from '../lib/fonts';

// ---------- геометрия мозга ----------
function brainGeo() {
  const g = new THREE.SphereGeometry(1, 200, 150);
  const p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    n.copy(v);
    // форма: длинный (z), чуть сплюснутый сверху; лобные доли спереди, затылок сзади
    let x = v.x * 0.86, y = v.y * 0.7, z = v.z * 1.05;
    if (v.y < 0) y *= 0.75;
    // височные доли — выпуклость снизу по бокам
    const temporal = Math.exp(-((v.y + 0.45) ** 2) / 0.05) * Math.exp(-((v.z - 0.1) ** 2) / 0.25) * Math.abs(v.x);
    x += Math.sign(v.x) * temporal * 0.12; y -= temporal * 0.08;
    // продольная щель между полушариями (сверху)
    const fiss = Math.exp(-(v.x * v.x) / 0.0025) * Math.max(0, v.y + 0.2);
    y -= fiss * 0.16; x *= 1 + 0.0 * fiss;
    // извилины: борозды по нулевой поверхности суммы синусов с искажением (лабиринт)
    const q = {x: v.x * 1.0, y: v.y * 1.0, z: v.z * 1.0};
    const u = 9.5 * (q.x + 0.28 * Math.sin(4.1 * q.y + 2.3 * q.z));
    const w = 9.5 * (q.z + 0.28 * Math.sin(3.7 * q.x + 1.3 * q.y));
    const t = 9.5 * (q.y + 0.28 * Math.sin(2.9 * q.z - 1.7 * q.x));
    const fsum = Math.sin(u) + Math.sin(w) + Math.sin(t);
    // лицо (спереди-по центру) — сглажено, чтобы читалось
    const face = Math.exp(-((v.x) ** 2) / 0.16) * Math.exp(-((v.y + 0.05) ** 2) / 0.12) * Math.max(0, v.z);
    const groove = Math.exp(-fsum * fsum * 3.2) * (1 - Math.min(1, face * 1.6));
    const r = 1 - 0.075 * groove + 0.008 * Math.sin(u * 0.5);
    p.setXYZ(i, x * r, y * r, z * r);
  }
  g.computeVertexNormals();
  return g;
}
function cerebellumGeo() {
  const g = new THREE.SphereGeometry(1, 160, 100);
  const p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const r = 1 - 0.04 * Math.exp(-Math.pow(Math.sin(v.y * 26), 2) * 3); // тонкие поперечные листки
    p.setXYZ(i, v.x * 0.62 * r, v.y * 0.32 * r, v.z * 0.4 * r);
  }
  g.computeVertexNormals();
  return g;
}

export const BrainChar: React.FC<{f: number; e: Expr; pos?: [number, number, number]; rotY?: number; scale?: number; headset?: boolean; sweat?: number}> =
({f, e, pos = [0, 0, 0], rotY = 0, scale = 1, headset = true, sweat = 0}) => {
  const g = useMemo(brainGeo, []), cg = useMemo(cerebellumGeo, []);
  const m = useMemo(() => skin('#f2a0ac', {roughness: 0.3, clearcoat: 0.6, sheenColor: new THREE.Color('#ffe0e6')}), []);
  const mc = useMemo(() => skin('#e88c9a', {roughness: 0.35}), []);
  const ms = useMemo(() => skin('#e7a3a8', {roughness: 0.4}), []);
  const hs = useMemo(() => skin('#262b3a', {roughness: 0.35, clearcoat: 0.6, sheen: 0}), []);
  const glow = useMemo(() => new THREE.MeshStandardMaterial({color: '#5ff2ff', emissive: '#22c8ff', emissiveIntensity: 2}), []);
  const bob = Math.sin(f * 0.06) * 0.03;
  // штанга микрофона от правого уха ко рту
  const mic = useMemo(() => {
    const a = new THREE.Vector3(0.9, -0.12, 0.25), b = new THREE.Vector3(0.32, -0.42, 1.0);
    const d = b.clone().sub(a);
    return {mid: a.clone().add(b).multiplyScalar(0.5).toArray() as [number, number, number], len: d.length(), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())};
  }, []);
  return (
    <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[0, rotY, 0]} scale={scale}>
      <mesh geometry={g} material={m} castShadow receiveShadow />
      <mesh geometry={cg} material={mc} position={[0, -0.42, -0.72]} rotation={[0.35, 0, 0]} castShadow />
      <mesh material={ms} position={[0, -0.72, -0.35]} rotation={[0.3, 0, 0]} castShadow><cylinderGeometry args={[0.15, 0.11, 0.6, 32]} /></mesh>
      {/* лицо на лобных долях */}
      <group position={[0, -0.05, 0.98]} rotation={[0.05, 0, 0]}><Face e={e} lidColor="#ec95a2" f={f} name="brain" s={1.25} eyeGap={0.22} iris="#20a8d8" /></group>
      {/* капли пота при панике */}
      {sweat > 0 && [0, 1].map((k) => {
        const t = (f * 0.03 + k * 0.5) % 1;
        return <mesh key={k} position={[0.55 + k * 0.1, 0.35 - t * 0.5, 0.7]} scale={[0.05 * sweat, 0.07 * sweat, 0.05]}><sphereGeometry args={[1, 16, 12]} /><meshPhysicalMaterial color="#bfe8ff" roughness={0.02} clearcoat={1} transparent opacity={0.85} emissive="#4ab0ff" emissiveIntensity={0.3} /></mesh>;
      })}
      {headset && <group>
        {/* дуга по продольной щели, амбушюры на височных долях, микрофон к рту */}
        <mesh material={hs} position={[0, -0.05, 0.08]} rotation={[0.25, 0, 0]}><torusGeometry args={[0.93, 0.04, 12, 60, Math.PI]} /></mesh>
        {[-1, 1].map((s) => <group key={s} position={[s * 0.88, -0.05, 0.05]} rotation={[0, 0, s * Math.PI / 2]}>
          <mesh material={hs}><cylinderGeometry args={[0.2, 0.2, 0.1, 32]} /></mesh>
          <mesh material={glow} position={[0, s * 0.055, 0]}><torusGeometry args={[0.13, 0.015, 8, 32]} /></mesh>
        </group>)}
        <mesh material={hs} position={mic.mid} quaternion={mic.q}><capsuleGeometry args={[0.02, mic.len, 6, 12]} /></mesh>
        <mesh material={hs} position={[0.3, -0.42, 1.02]}><sphereGeometry args={[0.065, 20, 16]} /></mesh>
        <mesh material={glow} position={[0.3, -0.42, 1.08]}><sphereGeometry args={[0.02, 12, 8]} /></mesh>
      </group>}
    </group>
  );
};

// ---------- мониторы с медицинскими данными (CanvasTexture) ----------
type Mon = {title: string; value: string; unit: string; color: string; kind: 'ecg' | 'trend' | 'bars'; alarm?: boolean};
const MONS: Mon[] = [
  {title: 'HEART · ECG', value: '72', unit: 'bpm', color: '#46ff9a', kind: 'ecg'},
  {title: 'PLASMA GLUCOSE', value: '9.4', unit: 'mmol/L ↑', color: '#ffcf3a', kind: 'trend', alarm: true},
  {title: 'KIDNEYS · GFR', value: '112', unit: 'mL/min/1.73m²', color: '#5fd0ff', kind: 'bars'},
  {title: 'LIVER · ALT', value: '24', unit: 'U/L', color: '#ff8a5f', kind: 'bars'},
  {title: 'LUNGS · SpO₂', value: '98', unit: '%', color: '#9f8aff', kind: 'trend'},
];
const monTex = (m: Mon, f: number) => {
  const c = document.createElement('canvas'); c.width = 640; c.height = 400; const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 400); gr.addColorStop(0, '#07162e'); gr.addColorStop(1, '#030a18'); g.fillStyle = gr; g.fillRect(0, 0, 640, 400);
  g.strokeStyle = 'rgba(95,242,255,0.12)'; g.lineWidth = 1;
  for (let x = 0; x < 640; x += 40) { g.beginPath(); g.moveTo(x, 90); g.lineTo(x, 400); g.stroke(); }
  for (let y = 90; y < 400; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); }
  g.fillStyle = m.alarm && Math.floor(f / 10) % 2 ? '#ff4a5a' : 'rgba(255,255,255,0.75)'; g.font = 'bold 30px sans-serif'; g.fillText(m.title, 24, 46);
  g.fillStyle = m.color; g.font = 'bold 76px sans-serif'; g.fillText(m.value, 380, 80 + 10);
  g.font = 'bold 22px sans-serif'; g.fillText(m.unit, 382, 118);
  g.strokeStyle = m.color; g.lineWidth = 5; g.shadowColor = m.color; g.shadowBlur = 14; g.beginPath();
  for (let x = 0; x <= 640; x += 4) {
    let y = 290;
    if (m.kind === 'ecg') { const ph = ((x + f * 6) % 220) / 220; y = 290 - (ph > 0.45 && ph < 0.48 ? -40 : ph > 0.48 && ph < 0.52 ? 130 : ph > 0.52 && ph < 0.55 ? -30 : ph > 0.7 && ph < 0.8 ? 22 * Math.sin((ph - 0.7) * Math.PI / 0.1) : 0); }
    else if (m.kind === 'trend') y = 330 - (m.alarm ? x * 0.22 : 0) - 26 * Math.sin((x + f * 3) * 0.02);
    else y = 300 - 40 * Math.sin(x * 0.015 + f * 0.05) - 10 * Math.sin(x * 0.07);
    x ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const Monitor: React.FC<{m: Mon; f: number; pos: [number, number, number]; rotY: number}> = ({m, f, pos, rotY}) => {
  const tex = useMemo(() => (typeof document === 'undefined' ? null : monTex(m, f)), [m.title, m.value, m.alarm, m.color, f]);
  React.useEffect(() => () => { tex?.dispose(); }, [tex]); // без утечки текстур на длинном рендере
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh><boxGeometry args={[2.05, 1.32, 0.08]} /><meshPhysicalMaterial color="#1a2236" metalness={0.6} roughness={0.35} /></mesh>
      <mesh position={[0, 0, 0.045]}><planeGeometry args={[1.92, 1.2]} /><meshBasicMaterial map={tex ?? undefined} toneMapped={false} /></mesh>
      <pointLight position={[0, 0, 0.6]} intensity={2.5} distance={3} color={m.color} />
    </group>
  );
};

// стена «внутри черепа»: складчатая кора + сеть нейронов с бегущими импульсами
const cortexGeo = () => {
  const g = new THREE.PlaneGeometry(34, 16, 220, 110); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i);
    const u = 1.3 * (x + 0.8 * Math.sin(0.55 * y + 0.3 * x)), v = 1.3 * (y + 0.8 * Math.sin(0.5 * x - 0.2 * y));
    const fsum = Math.sin(u) + Math.sin(v) + 0.6 * Math.sin(0.7 * (u + v));
    p.setZ(i, 0.55 * (1 - Math.exp(-fsum * fsum * 1.5)) + 0.6 * Math.sin(x * 0.25) * Math.cos(y * 0.3)); }
  g.computeVertexNormals(); return g;
};
const CortexWall: React.FC<{f: number}> = ({f}) => {
  const g = useMemo(cortexGeo, []);
  const nodes = useMemo(() => Array.from({length: 26}, (_, i) => new THREE.Vector3((Math.sin(i * 12.9898) * 43758.5453 % 1) * 13, 0.5 + (Math.sin(i * 78.233) * 12543.1 % 1) * 3.2, -4.6)), []);
  const links = useMemo(() => { const out: [number, number][] = []; nodes.forEach((a, i) => nodes.forEach((b, j) => { if (j > i && a.distanceTo(b) < 3.2) out.push([i, j]); })); return out.slice(0, 40); }, [nodes]);
  return (
    <group>
      <mesh geometry={g} position={[0, 2, -5.6]}><meshPhysicalMaterial color="#b0506a" roughness={0.4} clearcoat={0.5} sheen={1} sheenColor="#ffb0c8" /></mesh>
      {links.map(([i, j], k) => { const a = nodes[i], b = nodes[j]; const mid = a.clone().add(b).multiplyScalar(0.5); const len = a.distanceTo(b);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        const t = ((f * 0.02 + k * 0.37) % 1); const pulse = a.clone().lerp(b, t);
        return <group key={k}>
          <mesh position={mid} quaternion={q}><cylinderGeometry args={[0.02, 0.02, len, 6]} /><meshStandardMaterial color="#ffd0e0" emissive="#ff7ab0" emissiveIntensity={0.6} /></mesh>
          <mesh position={pulse}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#ffffff" emissive="#7ff0ff" emissiveIntensity={3} toneMapped={false} /></mesh>
        </group>; })}
      {nodes.map((n, i) => <mesh key={i} position={n}><sphereGeometry args={[0.16, 16, 12]} /><meshStandardMaterial color="#ffe0ec" emissive="#ff6aa8" emissiveIntensity={0.9 + 0.6 * Math.sin(f * 0.1 + i)} /></mesh>)}
    </group>
  );
};

export const ControlRoom: React.FC<{f: number; glucose?: number; alert?: string}> = ({f, glucose = 5.0, alert}) => (
  <>
    {/* пол и задняя стена */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 0]} receiveShadow><planeGeometry args={[30, 30]} /><meshPhysicalMaterial color="#3a1028" roughness={0.75} clearcoat={0.1} /></mesh>
    <CortexWall f={f} />
    {/* дуга мониторов */}
    {MONS.map((m0, i) => {
      const m = m0.title === 'PLASMA GLUCOSE' ? {...m0, value: glucose.toFixed(1), unit: glucose >= 7 ? 'mmol/L ↑' : 'mmol/L', alarm: glucose >= 7, color: glucose >= 7.8 ? '#ff5a6a' : glucose >= 6.2 ? '#ffcf3a' : '#46ff9a'}
        : alert && m0.title.startsWith('LIVER') ? {...m0, title: alert, value: '!', unit: '', alarm: true, color: '#ff5a6a'} : m0;
      const a = (i - 2) * 0.43;
      return <Monitor key={m.title} m={m} f={f + i * 13} pos={[Math.sin(a) * 5.6, 1.45 + (i % 2) * 0.35, -Math.cos(a) * 5.6 + 1.5]} rotY={-a} />;
    })}
    {/* центральный большой экран: силуэт тела с отмеченным органом */}
    <group position={[0, 3.35, -4.2]}>
      <mesh><boxGeometry args={[3.2, 1.6, 0.08]} /><meshPhysicalMaterial color="#1a2236" metalness={0.6} roughness={0.35} /></mesh>
      <mesh position={[0, 0, 0.045]}><planeGeometry args={[3.05, 1.48]} /><meshBasicMaterial color="#06142c" toneMapped={false} /></mesh>
      <mesh position={[0, 0.25, 0.06]}><circleGeometry args={[0.2, 32]} /><meshBasicMaterial color="#5ff2ff" transparent opacity={0.35} toneMapped={false} /></mesh>
      <mesh position={[0, -0.25, 0.06]} scale={[0.32, 0.55, 1]}><circleGeometry args={[1, 32]} /><meshBasicMaterial color="#5ff2ff" transparent opacity={0.25} toneMapped={false} /></mesh>
      <mesh position={[0.08, -0.38, 0.07]}><circleGeometry args={[0.07 + 0.02 * Math.sin(f * 0.3), 24]} /><meshBasicMaterial color="#ffcf3a" toneMapped={false} /></mesh>
    </group>
    {/* пульт */}
    <mesh position={[0, -0.95, 1.15]} rotation={[-0.35, 0, 0]} castShadow receiveShadow><boxGeometry args={[4.2, 0.18, 1.0]} /><meshPhysicalMaterial color="#202a40" metalness={0.5} roughness={0.3} clearcoat={0.7} /></mesh>
    {Array.from({length: 18}, (_, i) => (
      <mesh key={i} position={[-1.7 + (i % 9) * 0.42, -0.83 + Math.floor(i / 9) * -0.12, 1.0 + Math.floor(i / 9) * 0.32]} rotation={[-0.35, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.04, 20]} />
        <meshStandardMaterial color={['#5ff2ff', '#ffcf3a', '#ff5a6a', '#46ff9a'][i % 4]} emissive={['#5ff2ff', '#ffcf3a', '#ff5a6a', '#46ff9a'][i % 4]} emissiveIntensity={(i + Math.floor(f / 8)) % 5 === 0 ? 3 : 0.8} />
      </mesh>
    ))}
  </>
);

export const RoomLights: React.FC = () => (
  <>
    <ambientLight intensity={0.25} color="#8fb0ff" />
    <spotLight position={[2.5, 5, 4]} angle={0.5} penumbra={0.6} intensity={60} color="#fff0e4" castShadow />
    <directionalLight position={[-4, 2, -3]} intensity={2.4} color="#3fd8ff" />
    <pointLight position={[0, 0.5, 2.5]} intensity={6} distance={6} color="#ffd0d8" />
  </>
);

const PosterScene: React.FC = () => {
  const f = useCurrentFrame() + 30;
  return (
    <>
      <color attach="background" args={['#2a0a20']} />
      <fog attach="fog" args={['#2a0a20', 9, 22]} />
      <Env />
      <Cam pos={[0.9, 0.9, 6.2]} look={[0, 0.55, 0]} fov={36} />
      <RoomLights />
      <ControlRoom f={f} />
      <BrainChar f={f} e={{...EXPR.happy, open: 0.35, lookX: -0.2, lookY: 0.1}} pos={[0, 0.35, 0.4]} rotY={0.18} />
    </>
  );
};
export const BrainPoster: React.FC = () => {
  loadFonts();
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#060c1c'}}>
      <ThreeCanvas linear={false} width={width} height={height} shadows="soft" gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2}} dpr={1}><PosterScene /></ThreeCanvas>
      <AbsoluteFill style={{boxShadow: 'inset 0 0 260px rgba(0,0,0,0.6)'}} />
    </AbsoluteFill>
  );
};

// ---------- эмоции Мозга + вид сбоку (анатомия) ----------
const SheetScene: React.FC = () => {
  const f = 50;
  const ex: [Expr, number][] = [[EXPR.neutral, 0], [{...EXPR.happy, open: 0.5}, 0], [{...EXPR.shocked}, 1], [EXPR.worried, 0.6], [EXPR.angry, 0]];
  return (
    <>
      <color attach="background" args={['#0d1630']} />
      <Env />
      <Cam pos={[0, 0.2, 13]} look={[0, -0.1, 0]} fov={30} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 6]} intensity={2.6} color="#fff2e8" />
      <directionalLight position={[-5, 2, -4]} intensity={2.2} color="#3fd8ff" />
      {ex.map(([e, sw], i) => <BrainChar key={i} f={f + i * 2} e={e} sweat={sw} pos={[(i - 2) * 2.5, 1.05, 0]} scale={0.95} />)}
      <BrainChar f={f} e={EXPR.neutral} headset={false} pos={[-2.6, -1.9, 0]} rotY={Math.PI / 2} scale={1.05} />
      <BrainChar f={f} e={EXPR.neutral} headset={false} pos={[2.6, -1.9, 0]} rotY={-0.55} scale={1.05} />
    </>
  );
};
export const BrainSheet: React.FC = () => {
  loadFonts();
  const {width, height} = useVideoConfig();
  const lab = ['NEUTRAL', 'HAPPY', 'PANIC', 'WORRIED', 'ANGRY'];
  return (
    <AbsoluteFill style={{background: '#0d1630'}}>
      <ThreeCanvas linear={false} width={width} height={height} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15}} dpr={1}><SheetScene /></ThreeCanvas>
      {lab.map((t, i) => <div key={t} style={{position: 'absolute', top: 545, left: 960 + (i - 2) * 352 - 150, width: 300, textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, fontSize: 32, color: '#ffd84a'}}>{t}</div>)}
      <div style={{position: 'absolute', bottom: 40, width: '100%', textAlign: 'center', fontFamily: 'Rubik', fontWeight: 800, fontSize: 30, color: '#5ff2ff'}}>Anatomy view: hemispheres · gyri & sulci · temporal lobes · cerebellum · brainstem</div>
    </AbsoluteFill>
  );
};
