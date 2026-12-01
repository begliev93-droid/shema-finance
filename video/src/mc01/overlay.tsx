// mc01: экранные элементы (HTML поверх 3D): термины, таблицы, таймер, глюкометр, титулы.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const L = (f: number, a: number, b: number, x: number, y: number, e = Easing.out(Easing.cubic)) => interpolate(f, [a, Math.max(b, a + 1)], [x, y], {...cl, easing: e});
const FONT = 'Rubik';
export const C = {cyan: '#5ff2ff', gold: '#ffd84a', red: '#ff5a6a', green: '#46ff9a', ink: 'rgba(6,14,34,0.82)', orange: '#ffa53a', violet: '#b98cff'};

// авто-подгонка размера шрифта по длине строки (не вылезает за экран)
const fit = (text: string, base: number, maxW: number) => Math.min(base, Math.floor(maxW / Math.max(1, text.length * 0.56)));

// Термин / формула: карточка с цветной полосой. pos: 'tl' | 'tr' | 'bl' | 'br' | 'top' | 'bottom'
export const Term: React.FC<{text: string; sub?: string; at?: number; color?: string; pos?: 'tl' | 'tr' | 'bl' | 'br' | 'top' | 'bottom'; size?: number}> =
({text, sub, at = 0, color = C.cyan, pos = 'bottom', size = 46}) => {
  const f = useCurrentFrame();
  const a = L(f, at, at + 10, 0, 1);
  const fs = fit(text, size, 1500);
  const place: React.CSSProperties = pos === 'top' ? {top: 70, left: '50%', transform: `translateX(-50%) translateY(${(1 - a) * -30}px)`}
    : pos === 'bottom' ? {bottom: 80, left: '50%', transform: `translateX(-50%) translateY(${(1 - a) * 30}px)`}
      : {[pos[0] === 't' ? 'top' : 'bottom']: pos[0] === 't' ? 150 : 80, [pos[1] === 'l' ? 'left' : 'right']: 70, transform: `translateX(${(1 - a) * (pos[1] === 'l' ? -40 : 40)}px)`};
  return (
    <div style={{position: 'absolute', ...place, opacity: a, maxWidth: 1600, padding: '18px 34px 18px 30px', background: C.ink, borderLeft: `8px solid ${color}`, borderRadius: 16,
      boxShadow: `0 0 30px ${color}55, 0 10px 30px rgba(0,0,0,0.5)`, backdropFilter: 'blur(6px)'}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: fs, color: '#fff', whiteSpace: 'nowrap', letterSpacing: 0.3}}>{text}</div>
      {sub && <div style={{fontFamily: FONT, fontWeight: 800, fontSize: Math.round(fs * 0.55), color, marginTop: 6, whiteSpace: 'nowrap'}}>{sub}</div>}
    </div>
  );
};

// Подпись-указатель на объект в кадре
export const Callout: React.FC<{x: number; y: number; tx: number; ty: number; text: string; at?: number; color?: string}> = ({x, y, tx, ty, text, at = 0, color = C.cyan}) => {
  const f = useCurrentFrame(); const a = L(f, at, at + 12, 0, 1);
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <circle cx={x} cy={y} r={8 * a} fill={color} />
        <line x1={x} y1={y} x2={x + (tx - x) * a} y2={y + (ty - y) * a} stroke={color} strokeWidth={3} />
      </svg>
      <div style={{position: 'absolute', left: tx, top: ty, transform: `translate(${tx < x ? '-100%' : '0'}, -50%)`, opacity: a, padding: '8px 20px', background: C.ink, border: `2px solid ${color}`,
        borderRadius: 12, fontFamily: FONT, fontWeight: 800, fontSize: fit(text, 36, 700), color, whiteSpace: 'nowrap'}}>{text}</div>
    </>
  );
};

// Таблица: строки появляются по очереди
export const Table: React.FC<{title?: string; head?: string[]; rows: string[][]; at?: number; colors?: string[]; width?: number; size?: number}> = ({title, head, rows, at = 0, colors, width = 1280, size = 38}) => {
  const f = useCurrentFrame(); const a = L(f, at, at + 12, 0, 1);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: `rgba(3,8,22,${0.55 * a})`}}>
      <div style={{width, opacity: a, transform: `scale(${0.94 + 0.06 * a})`, background: 'rgba(8,18,42,0.92)', border: `2px solid ${C.cyan}66`, borderRadius: 22, padding: '28px 36px', boxShadow: `0 0 60px ${C.cyan}33`}}>
        {title && <div style={{fontFamily: FONT, fontWeight: 900, fontSize: size * 1.05, color: C.cyan, marginBottom: 18}}>{title}</div>}
        <table style={{width: '100%', borderCollapse: 'collapse', fontFamily: FONT}}>
          {head && <thead><tr>{head.map((h, i) => <th key={i} style={{textAlign: i ? 'center' : 'left', fontSize: size * 0.8, color: colors?.[i] ?? '#9fb4d8', fontWeight: 800, padding: '10px 14px', borderBottom: '2px solid #2a3d6a'}}>{h}</th>)}</tr></thead>}
          <tbody>{rows.map((r, j) => {
            const ra = L(f, at + 8 + j * 9, at + 18 + j * 9, 0, 1);
            return <tr key={j} style={{opacity: ra, transform: `translateX(${(1 - ra) * -30}px)`}}>{r.map((c, i) => <td key={i} style={{textAlign: i ? 'center' : 'left', fontSize: size, color: i ? (colors?.[i] ?? '#fff') : '#fff', fontWeight: i ? 700 : 800, padding: '12px 14px', borderBottom: '1px solid #1f2d52'}}>{c}</td>)}</tr>;
          })}</tbody>
        </table>
      </div>
    </AbsoluteFill>
  );
};

// Таймер «после торта»
export const Timer: React.FC<{label: string; color?: string}> = ({label, color = C.gold}) => (
  <div style={{position: 'absolute', top: 40, right: 50, padding: '10px 22px', background: C.ink, border: `2px solid ${color}`, borderRadius: 14, fontFamily: FONT, fontWeight: 900, fontSize: 40, color, letterSpacing: 2}}>
    <span style={{fontSize: 22, color: '#9fb4d8', marginRight: 12, letterSpacing: 0}}>AFTER CAKE</span>{label}
  </div>
);

// Глюкометр (постоянный HUD)
export const Meter: React.FC<{v: number}> = ({v}) => {
  const col = v >= 7.8 ? C.red : v >= 6.2 ? C.gold : C.green;
  return (
    <div style={{position: 'absolute', top: 40, left: 50, padding: '10px 22px', background: C.ink, border: `2px solid ${col}`, borderRadius: 14, fontFamily: FONT, display: 'flex', alignItems: 'baseline', gap: 12}}>
      <span style={{fontSize: 22, color: '#9fb4d8', fontWeight: 800}}>BLOOD GLUCOSE</span>
      <span style={{fontSize: 44, color: col, fontWeight: 900}}>{v.toFixed(1)}</span>
      <span style={{fontSize: 22, color: col, fontWeight: 800}}>mmol/L · {Math.round(v * 18)} mg/dL</span>
    </div>
  );
};

// Титульная карточка
export const Title: React.FC<{at?: number; dur?: number}> = ({at = 0, dur = 90}) => {
  const f = useCurrentFrame(); const a = L(f, at, at + 14, 0, 1) * L(f, at + dur - 12, at + dur, 1, 0);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: `rgba(3,8,22,${0.6 * a})`}}>
      <div style={{opacity: a, textAlign: 'center', transform: `scale(${0.9 + 0.1 * a})`}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 130, color: '#fff', letterSpacing: 8, textShadow: `0 0 40px ${C.cyan}`}}>BODY CONTROL</div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, color: C.gold, marginTop: 10}}>Episode 1 · The Cake</div>
      </div>
    </AbsoluteFill>
  );
};

// Мини-график двух фаз секреции инсулина
export const PhaseChart: React.FC<{at?: number}> = ({at = 0}) => {
  const f = useCurrentFrame(); const a = L(f, at, at + 12, 0, 1); const draw = L(f, at + 6, at + 70, 0, 1, Easing.inOut(Easing.cubic));
  const pts = Array.from({length: 101}, (_, i) => { const x = i / 100; const y = 0.85 * Math.exp(-((x - 0.12) ** 2) / 0.003) + 0.45 * (1 - Math.exp(-Math.max(0, x - 0.2) * 6)) * (x > 0.2 ? 1 : 0); return [40 + x * 520, 250 - y * 200]; });
  const n = Math.max(2, Math.floor(draw * pts.length));
  return (
    <div style={{position: 'absolute', right: 70, bottom: 90, opacity: a, background: C.ink, border: `2px solid ${C.gold}88`, borderRadius: 18, padding: 16}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.gold, marginLeft: 10}}>Insulin release</div>
      <svg width={600} height={290}>
        <line x1={40} y1={250} x2={580} y2={250} stroke="#5a6a90" strokeWidth={2} /><line x1={40} y1={250} x2={40} y2={30} stroke="#5a6a90" strokeWidth={2} />
        <polyline points={pts.slice(0, n).map((p) => p.join(',')).join(' ')} fill="none" stroke={C.gold} strokeWidth={6} strokeLinejoin="round" />
        <text x={70} y={60} fill="#fff" fontFamily={FONT} fontWeight={800} fontSize={22} opacity={L(f, at + 25, at + 35, 0, 1)}>1st phase</text>
        <text x={360} y={130} fill="#fff" fontFamily={FONT} fontWeight={800} fontSize={22} opacity={L(f, at + 55, at + 65, 0, 1)}>2nd phase</text>
        <text x={480} y={278} fill="#9fb4d8" fontFamily={FONT} fontSize={20}>time →</text>
      </svg>
    </div>
  );
};

// Плашка-кнопка призыва в комментарии
export const CTA: React.FC<{text: string; at?: number}> = ({text, at = 0}) => {
  const f = useCurrentFrame(); const a = L(f, at, at + 12, 0, 1, Easing.out(Easing.back(1.8)));
  return <div style={{position: 'absolute', bottom: 90, left: '50%', transform: `translateX(-50%) scale(${a})`, padding: '18px 40px', background: C.red, borderRadius: 50, fontFamily: FONT, fontWeight: 900, fontSize: 48, color: '#fff', boxShadow: '0 10px 40px rgba(255,60,80,0.5)'}}>💬 {text}</div>;
};
