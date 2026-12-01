// Стилизованный «игрушечный» 3D-персонаж: жёсткая иерархия костей + процедурная мимика.
// Всё задаётся углами суставов (Pose) и параметрами лица (Expr) — анимация = функции от кадра.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {hash} from '../lib/util';

// ---------- мимика ----------
export type Expr = {smile: number; open: number; brow: number; browUp: number; lid: number; cry: number; lookX: number; lookY: number};
const base: Expr = {smile: 0.15, open: 0, brow: 0, browUp: 0, lid: 0.1, cry: 0, lookX: 0, lookY: 0};
export const EXPR = {
  neutral: base,
  happy: {...base, smile: 1, open: 0.45, browUp: 0.03, lid: 0.22},
  sad: {...base, smile: -0.8, open: 0.08, brow: -1, browUp: 0.02, lid: 0.42, cry: 1, lookY: -0.3},
  shocked: {...base, smile: 0, open: 1, browUp: 0.07, lid: 0},
  angry: {...base, smile: -0.6, open: 0.25, brow: 1, browUp: -0.02, lid: 0.35},
  worried: {...base, smile: -0.45, open: 0.12, brow: -0.75, browUp: 0.035, lid: 0.12},
  love: {...base, smile: 0.8, open: 0.1, brow: -0.3, browUp: 0.02, lid: 0.5},
} satisfies Record<string, Expr>;
export const mixE = (a: Expr, b: Expr, t: number): Expr => {
  const o = {} as Expr;
  (Object.keys(a) as (keyof Expr)[]).forEach((k) => (o[k] = a[k] + (b[k] - a[k]) * t));
  return o;
};

// ---------- поза ----------
export type Pose = {
  x: number; z: number; rotY: number; sitY?: number;
  torsoX: number; torsoZ: number; headX: number; headY: number; headZ: number;
  lShX: number; lShZ: number; lEl: number; rShX: number; rShZ: number; rEl: number;
  lHip: number; lKnee: number; rHip: number; rKnee: number;
};
export const P0: Pose = {x: 0, z: 0, rotY: 0, torsoX: 0, torsoZ: 0, headX: 0, headY: 0, headZ: 0,
  lShX: 0, lShZ: 0.15, lEl: -0.15, rShX: 0, rShZ: 0.15, rEl: -0.15, lHip: 0, lKnee: 0, rHip: 0, rKnee: 0};
export const mixP = (a: Pose, b: Pose, t: number): Pose => {
  const o = {...a};
  (Object.keys(b) as (keyof Pose)[]).forEach((k) => { const av = (a[k] ?? 0) as number, bv = (b[k] ?? 0) as number; (o as any)[k] = av + (bv - av) * t; });
  return o;
};
// Цикл ходьбы: плавный косинус, фаза от кадра
export const walk = (ph: number, amt = 1): Partial<Pose> => ({
  lHip: -Math.sin(ph) * 0.5 * amt, rHip: Math.sin(ph) * 0.5 * amt,
  lKnee: Math.max(0, Math.sin(ph + 1.2)) * 0.9 * amt, rKnee: Math.max(0, -Math.sin(ph + 1.2)) * 0.9 * amt,
  lShX: Math.sin(ph) * 0.45 * amt, rShX: -Math.sin(ph) * 0.45 * amt, lEl: -0.35, rEl: -0.35,
  torsoZ: Math.sin(ph) * 0.05 * amt, torsoX: 0.06 * amt,
});

// ---------- пропорции ----------
type Build = {headR: number; torso: [number, number, number]; arm: [number, number]; armR: number; leg: [number, number]; legR: number};
const ADULT: Build = {headR: 0.5, torso: [0.62, 0.72, 0.52], arm: [0.46, 0.4], armR: 0.14, leg: [0.36, 0.3], legR: 0.17};
// Ребёнок: голова ~1/3 роста, короткие конечности, круглый торс
const CHILD: Build = {headR: 0.4, torso: [0.36, 0.38, 0.32], arm: [0.2, 0.17], armR: 0.085, leg: [0.15, 0.13], legR: 0.1};

const SPH = new THREE.SphereGeometry(1, 48, 32);
const HEMI = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
const capCache = new Map<string, THREE.CapsuleGeometry>();
const cap = (r: number, len: number) => {
  const k = `${r}_${len}`;
  if (!capCache.has(k)) capCache.set(k, new THREE.CapsuleGeometry(r, len, 10, 20));
  return capCache.get(k)!;
};

// Плюшевый режим: матовый ворс (bump-текстура из коротких волосков) + сильный sheen по краю
export const PlushCtx = React.createContext(false);
let furTex: THREE.CanvasTexture | null = null, knitTex: THREE.CanvasTexture | null = null;
const makeTex = (kind: 'fur' | 'knit') => {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  let seed = kind === 'fur' ? 7 : 3;
  const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  if (kind === 'fur') {
    for (let i = 0; i < 26000; i++) {
      const x = r() * 512, y = r() * 512, a = -Math.PI / 2 + (r() - 0.5) * 0.9, l = 4 + r() * 9, v = Math.floor(60 + r() * 150);
      g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 0.6 + r() * 0.9;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
  } else {
    for (let y = 0; y < 512; y += 16) for (let x = 0; x < 512; x += 12) {
      const gr = g.createLinearGradient(x, y, x + 6, y + 16); gr.addColorStop(0, '#d0d0d0'); gr.addColorStop(1, '#404040');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x + 3, y + 8, 3.5, 8, 0.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(x + 9, y + 8, 3.5, 8, -0.5, 0, Math.PI * 2); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(kind === 'fur' ? 7 : 10, kind === 'fur' ? 7 : 3);
  return t;
};
const useMat = (color: string, xray: boolean, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}, kind: 'fur' | 'knit' | 'plain' = 'plain') => {
  const plush = React.useContext(PlushCtx);
  return useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({color, roughness: 0.62, sheen: 1, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.45), sheenRoughness: 0.45,
      clearcoat: 0.15, transparent: xray, opacity: xray ? 0.22 : 1, depthWrite: !xray, ...opts});
    if (plush && kind !== 'plain' && typeof document !== 'undefined') {
      if (kind === 'fur') { furTex = furTex ?? makeTex('fur'); m.bumpMap = furTex; m.bumpScale = 0.9; m.roughness = 0.93; m.clearcoat = 0; m.sheenRoughness = 0.32; m.sheenColor = new THREE.Color(color).lerp(new THREE.Color('#fff4e6'), 0.6); }
      else { knitTex = knitTex ?? makeTex('knit'); m.bumpMap = knitTex; m.bumpScale = 3; m.roughness = 0.9; m.clearcoat = 0; m.sheen = 0.5; }
    }
    return m;
  }, [color, xray, plush, kind]);
};

// Кость в рентген-режиме: сустав (шар) + стержень до следующего сустава
const Bone: React.FC<{len: number; show: boolean}> = ({len, show}) => !show ? null : (
  <>
    <mesh renderOrder={10}><sphereGeometry args={[0.045, 16, 12]} /><meshBasicMaterial color="#ffd23f" depthTest={false} /></mesh>
    <mesh position={[0, -len / 2, 0]} renderOrder={10}><cylinderGeometry args={[0.014, 0.014, len, 8]} /><meshBasicMaterial color="#5ff2ff" depthTest={false} /></mesh>
  </>
);

// ---------- голова (лицо в единицах R=0.5) ----------
export const Head: React.FC<{expr: Expr; fur: string; belly: string; blink: number; xray?: boolean; f: number}> = ({expr, fur, belly, blink, xray = false, f}) => {
  const mFur = useMat(fur, xray, {}, 'fur'), mBelly = useMat(belly, xray, {}, 'fur');
  const mDark = useMat('#1b1012', xray, {roughness: 0.3, sheen: 0, clearcoat: 0.8});
  const mWhite = useMat('#fbfbf6', xray, {roughness: 0.15, sheen: 0, clearcoat: 1});
  const mIris = useMat('#5a3418', xray, {roughness: 0.2, sheen: 0, clearcoat: 1});
  const mMouth = useMat('#4a1418', xray, {sheen: 0}), mTongue = useMat('#e0606a', xray, {sheen: 0});
  const e = expr;
  const lid = Math.max(e.lid, blink);
  // рот: кривая по улыбке, утоплена в мордочку по бокам
  const w = 0.1 + 0.025 * Math.max(0, e.smile);
  const y0 = -0.235;
  const mouthGeo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(-w, y0 + e.smile * 0.045, 0.548), new THREE.Vector3(-w * 0.5, y0 - e.smile * 0.005, 0.585),
    new THREE.Vector3(0, y0 - e.smile * 0.02, 0.596), new THREE.Vector3(w * 0.5, y0 - e.smile * 0.005, 0.585), new THREE.Vector3(w, y0 + e.smile * 0.045, 0.548),
  ]), 24, 0.012, 8, false), [Math.round(e.smile * 50), Math.round(w * 500)]);
  const eye = (sx: number) => {
    const px = sx * 0.17;
    const lx = e.lookX * 0.035, ly = e.lookY * 0.03;
    return (
      <group position={[px, 0.07, 0.39]}>
        <mesh geometry={SPH} scale={[0.095, 0.11, 0.07]} material={mWhite} />
        <mesh geometry={SPH} position={[lx, ly - 0.005, 0.05]} scale={[0.064, 0.074, 0.03]} material={mIris} />
        <mesh geometry={SPH} position={[lx, ly - 0.005, 0.058]} scale={[0.04, 0.048, 0.03]} material={mDark} />
        <mesh geometry={SPH} position={[lx + 0.02, ly + 0.03, 0.08]} scale={0.016} material={mWhite} />
        {/* верхнее веко: полусфера, поворотом закрывает глаз; при грусти наклонено внутрь */}
        <group rotation={[0, 0, sx * e.brow * -0.18]}>
          <mesh geometry={HEMI} scale={[0.104, 0.12, 0.08]} rotation={[-0.75 + lid * 2.25, 0, 0]} material={mFur} />
        </group>
        {/* бровь */}
        <mesh geometry={cap(0.022, 0.1)} position={[sx * 0.005, 0.15 + e.browUp + e.brow * -0.012, -0.005]} rotation={[0, 0, Math.PI / 2 + sx * e.brow * 0.38]} material={mDark} />
        {/* слеза */}
        {e.cry > 0.05 && [0, 1].map((k) => {
          const t = ((f * 0.025 + k * 0.5 + (sx > 0 ? 0.27 : 0)) % 1);
          return <mesh key={k} geometry={SPH} position={[sx * 0.06, -0.07 - t * 0.32, 0.06 - t * 0.03]} scale={[0.022 * e.cry, 0.03 * e.cry, 0.02 * e.cry]}>
            <meshPhysicalMaterial color="#9fdcff" emissive="#3aa0ff" emissiveIntensity={0.6} roughness={0.05} transmission={0.4} transparent opacity={xray ? 0.3 : 0.9} />
          </mesh>;
        })}
      </group>
    );
  };
  return (
    <group>
      <mesh geometry={SPH} scale={[0.5, 0.47, 0.46]} material={mFur} castShadow />
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 0.33, 0.34, -0.02]} rotation={[0, 0, sx * -0.35]}>
          <mesh geometry={SPH} scale={[0.15, 0.15, 0.09]} material={mFur} castShadow />
          <mesh geometry={SPH} position={[0, 0, 0.05]} scale={[0.09, 0.09, 0.05]} material={mBelly} />
        </group>
      ))}
      <mesh geometry={SPH} position={[0, -0.13, 0.38]} scale={[0.25, 0.18, 0.22]} material={mBelly} />
      <mesh geometry={SPH} position={[0, -0.05, 0.585]} scale={[0.085, 0.06, 0.05]} material={mDark} />
      <mesh geometry={mouthGeo} material={mDark} />
      {e.open > 0.02 && (
        <group position={[0, y0 - 0.03 * e.open, 0.578]} rotation={[-0.35, 0, 0]}>
          <mesh geometry={SPH} scale={[w * 0.85, 0.07 * e.open + 0.005, 0.02]} material={mMouth} />
          <mesh geometry={SPH} position={[0, -0.04 * e.open, 0.008]} scale={[w * 0.5, 0.03 * e.open, 0.015]} material={mTongue} />
        </group>
      )}
      {/* румянец */}
      {[-1, 1].map((sx) => <mesh key={sx} geometry={SPH} position={[sx * 0.28, -0.08, 0.36]} scale={[0.07, 0.04, 0.02]}><meshBasicMaterial color="#ff8a8a" transparent opacity={0.35 + 0.3 * Math.max(0, e.smile)} /></mesh>)}
      {eye(-1)}{eye(1)}
    </group>
  );
};

// ---------- персонаж ----------
export const Bear: React.FC<{name: string; f: number; pose: Partial<Pose>; expr: Expr; child?: boolean; fur: string; belly: string; scarf?: string; xray?: boolean; hand?: React.ReactNode; handSide?: 1 | -1}> =
({name, f, pose, expr, child = false, fur, belly, scarf, xray = false, hand, handSide = -1}) => {
  const B = child ? CHILD : ADULT;
  const p = {...P0, ...pose};
  // «жизнь» — от хэша имени и кадра, не от координат (иначе дрожит при ходьбе)
  const h = hash(name);
  const bp = (f + Math.floor(h * 400)) % (100 + Math.floor(h * 40));
  const blink = bp < 3 ? 1 : bp < 5 ? 0.5 : 0;
  const breathe = 1 + 0.018 * Math.sin(f * 0.07 + h * 10);
  const [L1, L2] = B.leg;
  const footH = B.legR * 0.6;
  // таз держит ступни на земле: высота от углов бедра и колена
  const legY = (hip: number, knee: number) => L1 * Math.cos(hip) + L2 * Math.cos(hip + knee) + footH;
  const hipY = p.sitY ?? Math.max(legY(p.lHip, p.lKnee), legY(p.rHip, p.rKnee));
  const mFur = useMat(fur, xray, {}, 'fur'), mBelly = useMat(belly, xray, {}, 'fur'), mScarf = useMat(scarf ?? '#c62f3a', xray, {sheen: 0.6}, 'knit');
  const [tw, th, td] = B.torso;
  const shoulderY = th * 1.25, shoulderX = tw * 0.92;
  const neckY = th * 1.5;
  const headS = B.headR / 0.5;
  const arm = (side: 1 | -1) => {
    const shX = side > 0 ? p.lShX : p.rShX, shZ = side > 0 ? p.lShZ : p.rShZ, el = side > 0 ? p.lEl : p.rEl;
    return (
      <group position={[side * shoulderX, shoulderY, 0]} rotation={[shX, 0, side * shZ]}>
        <Bone len={B.arm[0]} show={xray} />
        <mesh geometry={cap(B.armR, B.arm[0])} position={[0, -B.arm[0] / 2, 0]} material={mFur} castShadow />
        <group position={[0, -B.arm[0], 0]} rotation={[el, 0, 0]}>
          <Bone len={B.arm[1]} show={xray} />
          <mesh geometry={cap(B.armR * 0.92, B.arm[1])} position={[0, -B.arm[1] / 2, 0]} material={mFur} castShadow />
          <group position={[0, -B.arm[1] - B.armR * 0.4, 0]}>
            <mesh geometry={SPH} scale={B.armR * 1.15} material={mFur} castShadow />
            <mesh geometry={SPH} position={[0, -0.02, B.armR * 0.7]} scale={[B.armR * 0.7, B.armR * 0.6, B.armR * 0.4]} material={mBelly} />
            {side === handSide && hand}
          </group>
        </group>
      </group>
    );
  };
  const leg = (side: 1 | -1) => {
    const hip = side > 0 ? p.lHip : p.rHip, knee = side > 0 ? p.lKnee : p.rKnee;
    return (
      <group position={[side * tw * 0.42, 0, 0]} rotation={[hip, 0, 0]}>
        <Bone len={L1} show={xray} />
        <mesh geometry={cap(B.legR, L1)} position={[0, -L1 / 2, 0]} material={mFur} castShadow />
        <group position={[0, -L1, 0]} rotation={[knee, 0, 0]}>
          <Bone len={L2} show={xray} />
          <mesh geometry={cap(B.legR * 0.95, L2)} position={[0, -L2 / 2, 0]} material={mFur} castShadow />
          <group position={[0, -L2, 0]} rotation={[-hip - knee, 0, 0]}>
            <mesh geometry={SPH} position={[0, -footH * 0.4, B.legR * 0.45]} scale={[B.legR * 1.1, B.legR * 0.65, B.legR * 1.55]} material={mFur} castShadow />
            <mesh geometry={SPH} position={[0, -footH * 0.4, B.legR * 1.4]} scale={[B.legR * 0.7, B.legR * 0.45, B.legR * 0.35]} material={mBelly} />
          </group>
        </group>
      </group>
    );
  };
  return (
    <group position={[p.x, hipY, p.z]} rotation={[0, p.rotY, 0]}>
      {/* таз */}
      <Bone len={0.01} show={xray} />
      {leg(1)}{leg(-1)}
      <group rotation={[p.torsoX, 0, p.torsoZ]}>
        <group scale={[1, breathe, 1]}>
          <mesh geometry={SPH} position={[0, th * 0.62, 0]} scale={[tw, th, td]} material={mFur} castShadow receiveShadow />
          <mesh geometry={SPH} position={[0, th * 0.5, td * 0.42]} scale={[tw * 0.68, th * 0.72, td * 0.62]} material={mBelly} />
        </group>
        {xray && <group position={[0, neckY, 0]}><Bone len={neckY} show /></group>}
        {arm(1)}{arm(-1)}
        {scarf && <mesh position={[0, neckY - 0.04, 0]} rotation={[Math.PI / 2 + 0.12, 0, 0]} material={mScarf} castShadow><torusGeometry args={[tw * 0.5, B.armR * 0.75, 16, 40]} /></mesh>}
        <group position={[0, neckY, 0]} rotation={[p.headX, p.headY, p.headZ]}>
          {xray && <Bone len={0.01} show />}
          <group position={[0, B.headR * 0.88, 0]} scale={headS}>
            <Head expr={expr} fur={fur} belly={belly} blink={blink} xray={xray} f={f} />
          </group>
        </group>
      </group>
    </group>
  );
};
