// 2.5D-марионетка из картинок Nano Banana: части на суставах + смена лиц + моргание + слёзы.
// Координаты частей — в системе исходной картинки 1376×768 (как сгенерирована основа).
import React from 'react';
import {Img, staticFile} from 'remotion';
import {hash} from '../lib/util';

const S = (n: string) => staticFile(`toon/bear/${n}.png`);

export type PuppetState = {
  x: number; y: number; scale: number;    // позиция ступней на экране, масштаб
  lean?: number;                           // наклон всего тела, град
  bob?: number;                            // подпрыгивание тела, px (в системе картинки)
  squash?: number;                         // сжатие/растяжение (дыхание, смех), 0 = норма
  armR?: number; armL?: number;            // поворот рук в плече, град (0 = опущены)
  headTilt?: number; headTurn?: number;    // наклон головы, град; сдвиг головы вбок (px)
  footR?: number; footL?: number;          // подъём ступней, px
  face?: {neutral: number; happy: number}; // веса лиц (кроссфейд)
  cry?: number;                            // слёзы 0..1
  flip?: boolean;
};

// где глаза на каждом лице (для век) — координаты внутри спрайта головы
const EYES = {
  neutral: {pos: [[71, 62], [116, 62]], w: 22, h: 15, top: 36},
  happy: {pos: [[70, 57], [116, 57]], w: 19, h: 14, top: 36},
};

const Lids: React.FC<{k: keyof typeof EYES; closed: number}> = ({k, closed}) => {
  if (closed <= 0.01) return null;
  const e = EYES[k];
  return <>{e.pos.map(([x, y], i) => (
    <div key={i} style={{position: 'absolute', left: x - e.w / 2, top: y - e.h / 2, width: e.w, height: e.h, overflow: 'hidden', borderRadius: '50%'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: `${closed * 100}%`,
        background: 'linear-gradient(180deg, #7b4a2b 0%, #8d5b36 80%, #3a2010 100%)', borderBottom: closed > 0.6 ? '1.5px solid #2a160a' : 'none'}} />
    </div>
  ))}</>;
};

const Tears: React.FC<{k: keyof typeof EYES; amt: number; f: number}> = ({k, amt, f}) => {
  if (amt <= 0.02) return null;
  const e = EYES[k];
  return <>{e.pos.flatMap(([x, y], i) => [0, 1].map((j) => {
    const t = ((f * 0.03 + j * 0.5 + i * 0.23) % 1);
    return <div key={`${i}${j}`} style={{position: 'absolute', left: x + (i ? 6 : -10), top: y + 6 + t * 70, width: 7 * amt, height: 10 * amt, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
      background: 'radial-gradient(circle at 35% 30%, #ffffff 0%, #9fdcff 35%, #3a8fe0 100%)', opacity: (1 - t) * 0.95, boxShadow: '0 0 6px rgba(120,190,255,0.8)'}} />;
  }))}</>;
};

export const BearPuppet: React.FC<{st: PuppetState; f: number; name?: string; light?: string}> = ({st, f, name = 'dad', light = 'rgba(255,170,90,0.0)'}) => {
  const h = hash(name);
  // моргание — от хэша имени и кадра (не от координат)
  const per = 95 + Math.floor(h * 50), ph = (f + Math.floor(h * 300)) % per;
  const blink = ph < 3 ? 1 : ph < 5 ? 0.45 : 0;
  const breathe = Math.sin(f * 0.08 + h * 6) * 0.012;
  const sq = (st.squash ?? 0) + breathe;
  const face = st.face ?? {neutral: 1, happy: 0};
  const part = (src: string, x: number, y: number, extra: React.CSSProperties = {}) => (
    <Img src={S(src)} style={{position: 'absolute', left: x, top: y, ...extra}} />
  );
  const bob = st.bob ?? 0;
  return (
    // корень: точка (688, 745) картинки = ступни; ставим её в (x, y) экрана
    <div style={{position: 'absolute', left: st.x - 688 * st.scale, top: st.y - 745 * st.scale, width: 1376, height: 768,
      transform: `scale(${st.scale}) ${st.flip ? 'scaleX(-1)' : ''}`, transformOrigin: '0 0'}}>
      {/* тень на земле */}
      <div style={{position: 'absolute', left: 688 - 210, top: 722, width: 420, height: 56, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,10,0.55), rgba(0,0,10,0))'}} />
      <div style={{position: 'absolute', inset: 0, transformOrigin: '688px 745px', transform: `rotate(${st.lean ?? 0}deg)`,
        filter: 'brightness(0.86) contrast(1.06) saturate(0.95) drop-shadow(-3px -2px 2px rgba(110,150,255,0.35)) drop-shadow(4px 0 3px rgba(255,170,90,0.25))'}}>
        {part('footR', 515, 697 - (st.footR ?? 0))}
        {part('footL', 715, 697 - (st.footL ?? 0))}
        {/* тело: дыхание и смех = растяжение от ступней */}
        <div style={{position: 'absolute', inset: 0, transformOrigin: '688px 700px', transform: `translateY(${-bob}px) scale(${1 - sq * 0.5}, ${1 + sq})`}}>
          {/* руки за туловищем: плечевой сустав скрыт телом */}
          <div style={{position: 'absolute', left: 566 - 51, top: 262, width: 103, height: 290, transformOrigin: '51px 22px', transform: `rotate(${14 + (st.armR ?? 0)}deg)`}}>{part('armR', 0, 0)}</div>
          <div style={{position: 'absolute', left: 810 - 51, top: 262, width: 101, height: 295, transformOrigin: '51px 22px', transform: `rotate(${-14 - (st.armL ?? 0)}deg)`}}>{part('armL', 0, 0)}</div>
          {part('torso', 505, 243)}
          {/* голова: шея — сустав */}
          <div style={{position: 'absolute', left: 588 + (st.headTurn ?? 0), top: 36, width: 199, height: 201, transformOrigin: '100px 190px', transform: `rotate(${st.headTilt ?? 0}deg)`}}>
            <div style={{position: 'absolute', inset: 0, opacity: face.neutral}}>
              {part('head', 0, 0)}<Lids k="neutral" closed={blink} /><Tears k="neutral" amt={st.cry ?? 0} f={f} />
            </div>
            {face.happy > 0.01 && <div style={{position: 'absolute', left: 6, top: 4, width: 187, height: 190, opacity: face.happy}}>
              {part('head_happy', 0, 0)}<Lids k="happy" closed={blink * 0.6} />
            </div>}
          </div>
          {part('scarf', 557, 168)}
        </div>
      </div>
      {light !== 'rgba(255,170,90,0.0)' && null}
    </div>
  );
};
