// medanatom — 3D-пилот 15 с: «What happens inside your kidneys when you don't drink water?»
// Вертикаль 1080×1920, 30 fps. Всё 3D строится процедурно (Three.js через @remotion/three).
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {K15_LINES, K15_TOTAL} from './k15_voice';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {loadFonts} from '../lib/fonts';
import {rnd} from '../lib/util';

export const K15_FRAMES = K15_TOTAL;
const W = 1080, H = 1920;
const NAVY = '#06122b';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.inOut(Easing.cubic);
const lin = (f: number, a: number, b: number, x: number, y: number, e = ease) => interpolate(f, [a, b], [x, y], {...clamp, easing: e});

// ---------- общие куски ----------
const Cam: React.FC<{pos: [number, number, number]; look: [number, number, number]; fov?: number}> = ({pos, look, fov = 35}) => {
  const {camera} = useThree();
  camera.position.set(...pos);
  (camera as THREE.PerspectiveCamera).fov = fov;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  camera.lookAt(...look);
  return null;
};

const Lights: React.FC<{warm?: string; rim?: string}> = ({warm = '#ffd9c9', rim = '#4fa8ff'}) => (
  <>
    <ambientLight intensity={0.35} color="#8fb0ff" />
    <directionalLight position={[3, 5, 6]} intensity={2.4} color={warm} />
    <directionalLight position={[-6, 2, -4]} intensity={3.2} color={rim} />
    <pointLight position={[0, -4, 3]} intensity={18} distance={20} color="#ff6a5a" />
  </>
);

// Пыль/частицы в объёме — глубина кадра
const Dust: React.FC<{n?: number; spread?: number; color?: string; f: number; seed?: number}> = ({n = 160, spread = 8, color = '#9cc8ff', f, seed = 1}) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      p[i * 3] = (rnd(i * 3 + seed) - 0.5) * spread;
      p[i * 3 + 1] = (rnd(i * 3 + 1 + seed) - 0.5) * spread * 1.6;
      p[i * 3 + 2] = (rnd(i * 3 + 2 + seed) - 0.5) * spread - 2;
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, [n, spread, seed]);
  return (
    <points geometry={geo} rotation={[0, f * 0.0015, 0]} position={[0, f * 0.004, 0]}>
      <pointsMaterial size={0.035} color={color} transparent opacity={0.55} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

// ---------- геометрия ----------
function kidneyGeo() {
  const g = new THREE.SphereGeometry(1, 160, 120);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let x = v.x * 0.68, y = v.y * 1.08, z = v.z * 0.46;
    x += 0.16 * v.y * v.y; // изгиб «фасоли»
    const hil = Math.exp(-(v.y * v.y) / 0.09) * Math.pow(Math.max(0, -v.x), 2.2);
    x += hil * 0.62; // ворота почки
    const bump = 0.004 * Math.sin(v.x * 17 + v.y * 11) * Math.sin(v.z * 13 - v.y * 7);
    p.setXYZ(i, x * (1 + bump), y * (1 + bump), z * (1 + bump));
  }
  g.computeVertexNormals();
  return g;
}
const tube = (pts: [number, number, number][], r: number) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 80, r, 24, false);

// Эритроцит: двояковогнутый диск (профиль Эванса–Фанга)
function rbcGeo() {
  const pts: THREE.Vector2[] = [];
  const h = (x: number) => Math.sqrt(Math.max(0, 1 - x * x)) * (0.207 + 2.0 * x * x - 1.12 * x ** 4) * 0.5;
  const N = 28;
  for (let i = 0; i <= N; i++) { const x = i / N; pts.push(new THREE.Vector2(x, -h(x) - 0.002)); }
  for (let i = N; i >= 0; i--) { const x = i / N; pts.push(new THREE.Vector2(x, h(x) + 0.002)); }
  const g = new THREE.LatheGeometry(pts, 48);
  g.computeVertexNormals();
  return g;
}

// ---------- сцена A: почка ----------
const SceneKidney: React.FC = () => {
  const f = useCurrentFrame();
  const kg = useMemo(kidneyGeo, []);
  const art = useMemo(() => tube([[-0.42, 0.14, 0], [-0.9, 0.3, 0.05], [-1.4, 0.75, -0.1], [-1.7, 1.6, -0.2], [-1.75, 3, -0.3]], 0.085), []);
  const vein = useMemo(() => tube([[-0.42, -0.02, 0.05], [-0.95, 0.05, 0.15], [-1.5, 0.45, 0.2], [-2.0, 1.3, 0.15], [-2.15, 3, 0.1]], 0.1), []);
  const ure = useMemo(() => tube([[-0.4, -0.16, -0.02], [-0.7, -0.5, 0], [-0.75, -1.2, 0.05], [-0.62, -2.2, 0.05], [-0.55, -3.2, 0]], 0.055), []);
  const dry = lin(f, 30, 100, 0, 1); // почка «сохнет»: темнеет, теряет блеск
  const col = new THREE.Color('#c23b44').lerp(new THREE.Color('#7a2a2e'), dry);
  const ry = lin(f, 0, 115, -0.9, 0.45, Easing.out(Easing.cubic));
  const z = lin(f, 0, 115, 11.5, 8.6);
  return (
    <>
      <color attach="background" args={[NAVY]} />
      <fog attach="fog" args={[NAVY, 6, 16]} />
      <Cam pos={[0.2, 0.1, z]} look={[-0.45, -0.1, 0]} />
      <Lights />
      <group rotation={[0.08, ry, -0.12]} position={[0.1, 0.1, 0]}>
        <mesh geometry={kg}>
          <meshPhysicalMaterial color={col} roughness={0.42 + dry * 0.2} clearcoat={0.7 - dry * 0.4} clearcoatRoughness={0.25} sheen={1} sheenColor="#ff9a8f" sheenRoughness={0.5} />
        </mesh>
        <mesh geometry={art}><meshPhysicalMaterial color="#e0303a" roughness={0.3} clearcoat={0.8} /></mesh>
        <mesh geometry={vein}><meshPhysicalMaterial color="#3a5fd8" roughness={0.3} clearcoat={0.8} /></mesh>
        <mesh geometry={ure}><meshPhysicalMaterial color="#e8c56a" roughness={0.35} clearcoat={0.6} /></mesh>
      </group>
      <Dust f={f} />
    </>
  );
};

// ---------- сцена B: полёт внутри сосуда ----------
const SceneVessel: React.FC = () => {
  const f = useCurrentFrame();
  const g = useMemo(rbcGeo, []);
  const wall = useMemo(() => new THREE.CylinderGeometry(2.2, 2.2, 60, 64, 60, true), []);
  const N = 260, M = 120;
  const cells = useMemo(() => Array.from({length: N}, (_, i) => ({
    a: rnd(i * 7.1) * Math.PI * 2, r: 0.25 + Math.sqrt(rnd(i * 3.3)) * 1.65, z: -rnd(i * 1.7) * 40,
    rx: rnd(i * 2.9) * 6, ry: rnd(i * 5.1) * 6, sp: 0.7 + rnd(i * 9.7) * 0.5, s: 0.36 + rnd(i * 4.4) * 0.08,
  })), []);
  const water = useMemo(() => Array.from({length: M}, (_, i) => ({
    a: rnd(i * 11.3) * Math.PI * 2, r: Math.sqrt(rnd(i * 6.1)) * 1.8, z: -rnd(i * 8.2) * 40, sp: 1 + rnd(i * 3.9) * 0.6,
  })), []);
  const dens = lin(f, 10, 95, 0.45, 1); // плотность клеток растёт
  const wet = lin(f, 10, 95, 1, 0.12); // воды всё меньше
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const cellRef = (im: THREE.InstancedMesh | null) => {
    if (!im) return;
    cells.forEach((c, i) => {
      const zz = ((c.z + f * 0.16 * c.sp) % 40 + 40) % 40 - 38;
      const vis = (i / N < dens ? 1 : 0) * (zz > 0.2 ? 0 : zz > -0.8 ? (0.2 - zz) : 1);
      p.set(Math.cos(c.a + f * 0.004) * c.r, Math.sin(c.a + f * 0.004) * c.r, zz);
      e.set(c.rx + f * 0.02 * c.sp, c.ry + f * 0.015, 0); q.setFromEuler(e);
      s.setScalar(c.s * vis); m.compose(p, q, s); im.setMatrixAt(i, m);
    });
    im.instanceMatrix.needsUpdate = true;
  };
  const waterRef = (im: THREE.InstancedMesh | null) => {
    if (!im) return;
    water.forEach((w, i) => {
      const vis = i / M < wet ? 1 : 0;
      const zz = ((w.z + f * 0.2 * w.sp) % 40 + 40) % 40 - 38;
      p.set(Math.cos(w.a) * w.r, Math.sin(w.a) * w.r, zz); q.identity();
      s.setScalar(0.07 * vis); m.compose(p, q, s); im.setMatrixAt(i, m);
    });
    im.instanceMatrix.needsUpdate = true;
  };
  return (
    <>
      <color attach="background" args={['#1a0306']} />
      <fog attach="fog" args={['#2a0508', 2, 22]} />
      <Cam pos={[0.15 * Math.sin(f * 0.03), 0.1 * Math.cos(f * 0.025), 2]} look={[0, 0, -10]} fov={62} />
      <ambientLight intensity={0.5} color="#ff9a8a" />
      <pointLight position={[0, 0, 1.5]} intensity={30} distance={14} color="#ffd0c0" />
      <directionalLight position={[2, 3, 4]} intensity={1.6} color="#fff1e8" />
      <mesh geometry={wall} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -20]}>
        <meshStandardMaterial color="#8e1d24" side={THREE.BackSide} roughness={0.6} emissive="#3a0508" />
      </mesh>
      <instancedMesh ref={cellRef} args={[g, undefined, N]}>
        <meshPhysicalMaterial color="#d3242c" roughness={0.38} clearcoat={0.6} sheen={1} sheenColor="#ff7a6a" />
      </instancedMesh>
      <instancedMesh ref={waterRef} args={[undefined, undefined, M]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshPhysicalMaterial color="#7fd4ff" emissive="#2a8fd0" emissiveIntensity={0.9} roughness={0.05} transparent opacity={0.85} />
      </instancedMesh>
    </>
  );
};

// ---------- сцена C+D: стенка канальца, ADH и аквапорины ----------
// Сверху — просвет канальца (будущая моча), посередине ряд клеток, снизу — капилляр.
const SceneTubule: React.FC = () => {
  const f = useCurrentFrame();
  const NC = 7;
  const cellGeo = useMemo(() => { const g = new THREE.SphereGeometry(1, 64, 48); g.scale(0.5, 0.62, 0.55); return g; }, []);
  const adh = useMemo(() => Array.from({length: 7}, (_, i) => ({x: (i - 3) * 0.95 + (rnd(i * 3.1) - 0.5) * 0.3, d: i * 5 + rnd(i) * 6})), []);
  const drops = useMemo(() => Array.from({length: 90}, (_, i) => ({ch: i % NC, ph: rnd(i * 4.7), jx: (rnd(i * 2.2) - 0.5) * 0.12, z: (rnd(i * 6.6) - 0.5) * 0.4})), []);
  const open = (i: number) => lin(f, 62 + i * 3, 82 + i * 3, 0, 1, Easing.out(Easing.back(1.6))); // ворота появляются
  const flow = lin(f, 80, 110, 0, 1);
  const cz = lin(f, 0, 180, 8.6, 7.2);
  const cy = lin(f, 0, 70, -0.6, 0.15);
  return (
    <>
      <color attach="background" args={[NAVY]} />
      <fog attach="fog" args={[NAVY, 9, 20]} />
      <Cam pos={[0.25, cy, cz]} look={[0, cy * 0.6, 0]} fov={42} />
      <Lights warm="#ffe6d6" rim="#59b6ff" />
      {/* просвет канальца — полупрозрачная жёлтая жидкость */}
      <mesh position={[0, 2.25, -0.6]}>
        <boxGeometry args={[12, 2.6, 0.2]} />
        <meshStandardMaterial color="#ffd75a" emissive="#e0a820" emissiveIntensity={0.7} transparent opacity={0.62} />
      </mesh>
      {/* капилляр снизу */}
      <mesh position={[0, -2.35, -0.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.75, 0.75, 12, 48, 1, true]} />
        <meshPhysicalMaterial color="#b3262f" roughness={0.4} clearcoat={0.5} transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* клетки стенки */}
      {Array.from({length: NC}, (_, i) => {
        const x = (i - 3) * 0.98;
        const o = open(i);
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh geometry={cellGeo}>
              <meshPhysicalMaterial color="#e48a8f" roughness={0.45} clearcoat={0.5} sheen={1} sheenColor="#ffd0d0" transparent opacity={0.92} />
            </mesh>
            <mesh position={[0, 0.05, 0.3]}><sphereGeometry args={[0.16, 32, 24]} /><meshStandardMaterial color="#7a3a8f" roughness={0.5} /></mesh>
            {/* аквапорин: тетрамер из 4 трубок на верхней мембране */}
            <group position={[0, 0.6, 0.12]} scale={[o, o, o]}>
              {[0, 1, 2, 3].map((k) => (
                <mesh key={k} position={[Math.cos(k * Math.PI / 2) * 0.07, 0, Math.sin(k * Math.PI / 2) * 0.07]}>
                  <cylinderGeometry args={[0.05, 0.05, 0.28, 16]} />
                  <meshStandardMaterial color="#38d1ff" emissive="#0c87c0" emissiveIntensity={0.9} />
                </mesh>
              ))}
            </group>
            {/* рецептор снизу, куда садится ADH */}
            <mesh position={[0, -0.6, 0.12]}><torusGeometry args={[0.09, 0.03, 12, 24]} /><meshStandardMaterial color="#ffcc44" emissive="#8a5a00" /></mesh>
          </group>
        );
      })}
      {/* молекулы ADH поднимаются из крови к рецепторам */}
      {adh.map((a, i) => {
        const t = lin(f, a.d, a.d + 45, 0, 1, Easing.out(Easing.cubic));
        const y = -2.3 + t * 1.65;
        const glow = 0.6 + 0.4 * Math.sin(f * 0.3 + i);
        return (
          <group key={i} position={[a.x * (1 - t) + ((Math.round(a.x / 0.98)) * 0.98) * t, y, 0.18]} rotation={[f * 0.05, f * 0.07 + i, 0]}>
            {[0, 1, 2, 3, 4].map((k) => (
              <mesh key={k} position={[Math.cos(k * 1.26) * 0.07, Math.sin(k * 1.26) * 0.07, (k % 2) * 0.05]}>
                <sphereGeometry args={[0.05, 16, 12]} />
                <meshStandardMaterial color="#ffd257" emissive="#ffae00" emissiveIntensity={glow} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* вода идёт из просвета через ворота в кровь */}
      {drops.map((d, i) => {
        const T = 70;
        const ph = ((f * 1 + d.ph * T) % T) / T;
        const x = (d.ch - 3) * 0.98 + d.jx * (1 - Math.abs(ph - 0.5) * 2);
        const y = 1.6 - ph * 3.6;
        const sc = flow * (ph < 0.05 ? ph / 0.05 : ph > 0.92 ? (1 - ph) / 0.08 : 1) * 0.06;
        return (
          <mesh key={i} position={[x, y, 0.25 + d.z * 0.3]} scale={[sc, sc, sc]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshPhysicalMaterial color="#9fe2ff" emissive="#2fa8e8" emissiveIntensity={1.1} roughness={0.05} />
          </mesh>
        );
      })}
      <Dust f={f} color="#ffe3a0" n={90} seed={7} />
    </>
  );
};

// ---------- сцена E: цвет мочи ----------
const SceneDrop: React.FC = () => {
  const f = useCurrentFrame();
  const t = lin(f, 5, 45, 0, 1);
  const col = new THREE.Color('#f4ea9a').lerp(new THREE.Color('#b8650e'), t);
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 96, 72);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const k = y > 0 ? Math.pow(1 - y, 1.6 * y) : 1; // капля: острый носик, без шва
      p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
      if (y > 0) p.setY(i, y * 1.7);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <>
      <color attach="background" args={[NAVY]} />
      <Cam pos={[0, 0.2, lin(f, 0, 70, 10.5, 9.2)]} look={[0, -0.6, 0]} />
      <Lights warm="#fff2e0" />
      <mesh geometry={geo} rotation={[0, f * 0.02, 0]} position={[0, 0.2 + Math.sin(f * 0.1) * 0.05, 0]}>
        <meshPhysicalMaterial color={col} roughness={0.04} clearcoat={1} transmission={0.35} thickness={1.2} emissive={col} emissiveIntensity={0.18} />
      </mesh>
      <Dust f={f} color="#ffe3a0" n={110} seed={3} />
    </>
  );
};

// ---------- 2D-слой: подписи, субтитры ----------
const Callout: React.FC<{x: number; y: number; tx: number; ty: number; text: string; at: number; color?: string}> = ({x, y, tx, ty, text, at, color = '#ffffff'}) => {
  const f = useCurrentFrame();
  const a = lin(f, at, at + 12, 0, 1);
  const len = Math.hypot(tx - x, ty - y);
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <circle cx={x} cy={y} r={7 * a} fill={color} />
        <line x1={x} y1={y} x2={x + (tx - x) * a} y2={y + (ty - y) * a} stroke={color} strokeWidth={3} strokeDasharray={len} opacity={0.9} />
      </svg>
      <div style={{position: 'absolute', left: tx, top: ty, transform: 'translate(0, -50%)', opacity: a,
        padding: '10px 22px', background: 'rgba(6,18,43,0.72)', border: `2px solid ${color}`, borderRadius: 14,
        color, fontFamily: 'Rubik', fontWeight: 800, fontSize: 38, whiteSpace: 'nowrap', backdropFilter: 'blur(6px)'}}>{text}</div>
    </>
  );
};

type Cap = {from: number; to: number; text: string};
// реплика висит до начала следующей, чтобы не мигать в паузах
const CAPS: Cap[] = K15_LINES.map((l, i) => ({...l, to: K15_LINES[i + 1]?.from ?? K15_TOTAL}));
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const c = CAPS.find((k) => f >= k.from && f < k.to);
  if (!c) return null;
  const words = c.text.split(' ');
  // слово подсвечивается пропорционально его длине внутри реальной реплики
  const spoken = K15_LINES.find((l) => l.from === c.from)!;
  const wts = words.map((w) => w.length + 2), tot = wts.reduce((a, b) => a + b, 0);
  const starts = wts.map((_, i) => spoken.from + ((spoken.to - spoken.from) * wts.slice(0, i).reduce((a, b) => a + b, 0)) / tot);
  let cur = 0; starts.forEach((st, i) => { if (f >= st) cur = i; });
  const per = 0;
  const chunk = 4, start = Math.floor(cur / chunk) * chunk;
  const shown = words.slice(start, start + chunk);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1290, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 30, textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, fontSize: 82, lineHeight: 1.1,
      color: '#fff', textShadow: '0 0 6px #000, 0 6px 0 #000, 0 0 24px rgba(0,0,0,0.8)', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill'}}>
      {shown.map((w, i) => {
        const idx = start + i;
        const on = idx === cur;
        const s = on ? lin(f, starts[idx] + per, starts[idx] + 5, 1.08, 1) : 1;
        return <span key={idx} style={{display: 'inline-block', color: on ? '#ffd84a' : '#fff', transform: `scale(${s})`}}>{w}</span>;
      })}
    </div>
  );
};

const Fade: React.FC<{dur: number; children: React.ReactNode; inF?: number; outF?: number}> = ({dur, children, inF = 8, outF = 8}) => {
  const f = useCurrentFrame();
  const o = Math.min(inF ? lin(f, 0, inF, 0, 1) : 1, outF ? lin(f, dur - outF, dur, 1, 0) : 1);
  const z = lin(f, 0, dur, 1.0, 1.04, Easing.linear);
  return <AbsoluteFill style={{opacity: o, transform: `scale(${z})`}}>{children}</AbsoluteFill>;
};

const C3: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {width, height} = useVideoConfig();
  return <ThreeCanvas linear={false} width={width} height={height} gl={{antialias: true}} dpr={1}>{children}</ThreeCanvas>;
};

export const Kidney15: React.FC = () => {
  loadFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <Sequence from={0} durationInFrames={113}>
        <Fade dur={113} inF={0}><C3><SceneKidney /></C3>
          <Callout x={760} y={900} tx={640} ty={560} text="Kidney" at={50} />
          <Callout x={490} y={1110} tx={70} ty={1000} text="Urine out" at={68} color="#ffe08a" />
        </Fade>
      </Sequence>
      <Sequence from={105} durationInFrames={113}>
        <Fade dur={113}><C3><SceneVessel /></C3>
          <Callout x={560} y={900} tx={600} ty={640} text="Red blood cells" at={14} color="#ffb3b3" />
          <Callout x={420} y={1080} tx={120} ty={1160} text="Water ↓" at={40} color="#8fdcff" />
        </Fade>
      </Sequence>
      <Sequence from={210} durationInFrames={188}>
        <Fade dur={188}><C3><SceneTubule /></C3>
          <Callout x={540} y={1150} tx={760} ty={1230} text="ADH" at={20} color="#ffd257" />
          <Callout x={540} y={700} tx={760} ty={500} text="Water gates" at={80} color="#7fe0ff" />
          <Callout x={300} y={420} tx={120} ty={330} text="Urine" at={90} color="#ffe08a" />
        </Fade>
      </Sequence>
      <Sequence from={390} durationInFrames={K15_TOTAL - 390}>
        <Fade dur={K15_TOTAL - 390} outF={0}><C3><SceneDrop /></C3>
          <UrineScale />
        </Fade>
      </Sequence>
      {/* хук-заголовок первые 2 с */}
      <div style={{position: 'absolute', top: 210, left: 60, right: 60, textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, fontSize: 70, lineHeight: 1.08,
        color: '#fff', opacity: lin(f, 0, 6, 0, 1) * lin(f, 60, 72, 1, 0), WebkitTextStroke: '2px #000', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,.7)'}}>
        No water for a day.<br /><span style={{color: '#7fd4ff'}}>Inside your kidneys:</span>
      </div>
      <Captions />
      <Audio src={staticFile('med/k15_voice.mp3')} />
      {/* музыка Pixabay (docs/music-safe-list.md), под голосом −20 дБ */}
      <Audio src={staticFile('lib/music/cinematic_doc_leberch_628281.mp3')} volume={(fr) => 0.11 * lin(fr, 0, 10, 0, 1) * lin(fr, K15_TOTAL - 20, K15_TOTAL, 1, 0)} />
      {[100, 205, 385].map((at) => (
        <Sequence key={at} from={at} durationInFrames={30}><Audio src={staticFile('lib/sfx/whoosh_dragon_382724.mp3')} volume={0.22} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

const UrineScale: React.FC = () => {
  const f = useCurrentFrame();
  const cols = ['#f6f0b0', '#f1df70', '#e2b43c', '#c98318', '#9a5a10'];
  const t = lin(f, 5, 45, 0, 1);
  const idx = t * (cols.length - 1);
  return (
    <div style={{position: 'absolute', top: 1160, left: 190, right: 190, display: 'flex', gap: 10, opacity: lin(f, 0, 10, 0, 1)}}>
      {cols.map((c, i) => (
        <div key={i} style={{flex: 1, height: 44, borderRadius: 10, background: c, outline: Math.abs(i - idx) < 0.5 ? '5px solid #fff' : 'none', transform: `scale(${Math.abs(i - idx) < 0.5 ? 1.15 : 1})`}} />
      ))}
    </div>
  );
};
