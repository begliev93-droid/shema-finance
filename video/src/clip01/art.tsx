// 2D-графика клипа: фоны (ночная степь, рассвет, орнамент, сад тюльпанов, той, шаңырақ), персонажи, домбра, свиток-чеклист.
import React from 'react';
import {TASKS} from './timing';

export const W = 1920, H = 1080;
export const C = {night: '#1a1035', plum: '#3b1d5a', rose: '#7a3a6a', gold: '#f2b632', gold2: '#ffd86b', red: '#c8203a', red2: '#8e1027', teal: '#1fb5b0', teal2: '#0d6f7a', milk: '#fff3e0', ink: '#160a1e', skin: '#f1c7a0'};
export const rnd = (i: number) => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const back = (x: number) => { const c = clamp(x); const k = 1.70158; return 1 + (k + 1) * Math.pow(c - 1, 3) + k * Math.pow(c - 1, 2); };
const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };

// ---------- орнамент «қошқар мүйіз» (свой рисунок) ----------
const HORN = 'M0 0 C 0 -34, 30 -58, 58 -48 C 82 -40, 84 -10, 64 -4 C 48 1, 40 -14, 50 -22 C 56 -27, 64 -22, 62 -16';
export const Rosette: React.FC<{r?: number; color?: string; sw?: number; rot?: number; fill?: string}> = ({r = 1, color = C.gold, sw = 7, rot = 0, fill}) => (
  <g transform={`rotate(${rot}) scale(${r})`}>
    {fill && <circle r={40} fill={fill} />}
    {[0, 90, 180, 270].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <path d={HORN} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" />
        <path d={HORN} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" transform="scale(-1,1)" />
      </g>
    ))}
    <rect x={-12} y={-12} width={24} height={24} transform="rotate(45)" fill={color} />
  </g>
);

export const OrnamentBg: React.FC<{t: number; p: number; bg: string; bg2: string; c: string; speed?: number}> = ({t, p, bg, bg2, c, speed = 1}) => {
  const cells: React.ReactNode[] = [];
  for (let y = -1; y < 6; y++) for (let x = -1; x < 10; x++) {
    const cx = x * 230 + (y % 2 ? 115 : 0) + ((t * 20 * speed) % 230), cy = y * 200 + 60;
    cells.push(<g key={`${x}_${y}`} transform={`translate(${cx},${cy})`} opacity={0.22}><Rosette r={0.85} color={c} sw={6} rot={t * 15 * speed * (y % 2 ? 1 : -1)} /></g>);
  }
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs><radialGradient id="obg" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor={bg2} /><stop offset="1" stopColor={bg} /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#obg)" />
      {cells}
      <g transform={`translate(${W / 2},${H * 0.45}) scale(${4.2 + p * 0.25})`} opacity={0.16}><Rosette color={c} sw={4} rot={t * 8 * speed} /></g>
      {Array.from({length: 16}, (_, i) => <rect key={i} x={W / 2 - 3} y={-200} width={6} height={1400} fill={c} opacity={0.05 + 0.05 * p} transform={`rotate(${i * 22.5 + t * 6 * speed} ${W / 2} ${H * 0.45})`} />)}
    </svg>
  );
};

// ---------- небо / степь ----------
const Stars: React.FC<{t: number; n?: number; o?: number}> = ({t, n = 140, o = 1}) => (
  <g opacity={o}>{Array.from({length: n}, (_, i) => { const tw = 0.5 + 0.5 * Math.sin(t * (1 + rnd(i) * 3) + i); return <circle key={i} cx={rnd(i) * W} cy={rnd(i + 99) * H * 0.62} r={0.8 + rnd(i + 7) * 2.2} fill="#fff" opacity={0.3 + 0.7 * tw} />; })}</g>
);
const hill = (y: number, amp: number, f: number, off: number) => {
  let d = `M0 ${H} L0 ${y}`;
  for (let x = 0; x <= W; x += 40) d += ` L${x} ${y - amp * Math.sin((x + off) * f) - amp * 0.4 * Math.sin((x + off) * f * 2.3)}`;
  return d + ` L${W} ${H} Z`;
};
export const Yurt: React.FC<{x: number; y: number; s: number; light?: number; col?: string}> = ({x, y, s, light = 1, col = '#120820'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-90 0 L-90 -55 Q0 -120 90 -55 L90 0 Z" fill={col} />
    <path d="M-20 0 L-20 -45 L20 -45 L20 0 Z" fill={C.gold2} opacity={0.85 * light} />
    <circle cx={0} cy={-104} r={12} fill={col} />
  </g>
);

export const Steppe: React.FC<{t: number; dawn?: number}> = ({t, dawn = 0}) => {
  const mix = (a: string, b: string) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const ch = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - dawn) + ((pb >> sh) & 255) * dawn); return `rgb(${ch(16)},${ch(8)},${ch(0)})`; };
  const sunY = 760 - dawn * 330;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix('#120a2e', '#3a6fc4')} /><stop offset="0.55" stopColor={mix('#3b1d5a', '#f29a5a')} /><stop offset="0.8" stopColor={mix('#7a3a6a', '#ffd27a')} /></linearGradient>
        <radialGradient id="sun"><stop offset="0" stopColor="#fff6d0" /><stop offset="0.35" stopColor="#ffd86b" /><stop offset="1" stopColor="#ffd86b" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sky)" />
      <Stars t={t} o={1 - dawn} />
      {dawn < 0.5 && <g opacity={1 - dawn * 2}><circle cx={1500} cy={230} r={130} fill="#fff3c4" opacity={0.12} /><circle cx={1500} cy={230} r={70} fill="#fff6dc" /><circle cx={1530} cy={215} r={60} fill={mix('#120a2e', '#3a6fc4')} opacity={0.0} /></g>}
      {dawn > 0 && <g opacity={dawn}>
        <circle cx={W / 2} cy={sunY} r={420} fill="url(#sun)" />
        {Array.from({length: 18}, (_, i) => <rect key={i} x={W / 2 - 4} y={sunY - 900} width={8} height={900} fill="#fff1b0" opacity={0.18} transform={`rotate(${i * 20 + t * 5} ${W / 2} ${sunY})`} />)}
        <circle cx={W / 2} cy={sunY} r={120} fill="#fff0b8" />
      </g>}
      <path d={hill(720, 40, 0.004, t * 8)} fill={mix('#2a1446', '#c86a5a')} />
      <path d={hill(800, 35, 0.006, t * 20 + 300)} fill={mix('#1e0f36', '#8e3a4a')} />
      <Yurt x={420 - ((t * 20) % 2400) + 1200} y={800} s={0.9} light={1 - dawn} col={mix('#140a26', '#5a1e36')} />
      <Yurt x={1560} y={790} s={0.6} light={1 - dawn} col={mix('#140a26', '#5a1e36')} />
      <path d={hill(900, 25, 0.008, t * 45 + 700)} fill={mix('#120822', '#5a1e36')} />
    </svg>
  );
};

// ---------- сад тюльпанов ----------
export const Garden: React.FC<{t: number; p: number}> = ({t, p}) => {
  const row = (y: number, s: number, n: number, speed: number, seed: number, o: number) => Array.from({length: n}, (_, i) => {
    const span = W + 400; const x = (((i / n) * span - t * speed) % span + span) % span - 200;
    const sw = Math.sin(t * 2 + i * 1.3) * 6 + p * 3;
    const col = rnd(i + seed) < 0.82 ? C.red : '#fff7ec';
    return (
      <g key={i} transform={`translate(${x},${y + rnd(i + seed) * 30}) scale(${s * (0.85 + rnd(i * 3 + seed) * 0.3)}) rotate(${sw})`} opacity={o}>
        <path d="M0 0 Q6 -60 0 -120" stroke="#2f8a3a" strokeWidth={7} fill="none" />
        <path d="M0 -40 Q-40 -70 -30 -100 Q-10 -70 0 -50" fill="#3aa048" />
        <path d="M0 -120 C-34 -126 -34 -176 -18 -186 L0 -160 L18 -186 C34 -176 34 -126 0 -120 Z" fill={col} />
        <path d="M0 -120 C-12 -140 -10 -176 0 -190 C10 -176 12 -140 0 -120 Z" fill={col === C.red ? C.red2 : '#f1dcc8'} />
      </g>
    );
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffcfa8" /><stop offset="0.6" stopColor="#ffe9c2" /><stop offset="1" stopColor="#f6c48a" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#gsky)" />
      <circle cx={1550} cy={260} r={110} fill="#fff2c8" />
      <path d={hill(640, 30, 0.004, t * 10)} fill="#b4d48a" />
      {row(700, 0.55, 34, 25, 1, 0.75)}
      <path d={hill(760, 20, 0.006, t * 30)} fill="#86bd62" />
      {row(820, 0.8, 24, 60, 50, 1)}
      <path d={hill(930, 15, 0.008, t * 80)} fill="#5aa04a" />
      {row(1080, 1.25, 14, 120, 90, 1)}
    </svg>
  );
};

// ---------- той: гирлянды, конфетти, толпа ----------
export const Confetti: React.FC<{t: number; n?: number; o?: number}> = ({t, n = 90, o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}} opacity={o}>{Array.from({length: n}, (_, i) => {
    const sp = 90 + rnd(i) * 140; const y = ((rnd(i + 3) * H + t * sp) % (H + 60)) - 30; const x = rnd(i + 5) * W + Math.sin(t * 2 + i) * 30;
    const cols = [C.gold, C.red, C.teal, '#fff', '#ff7aa8'];
    return <rect key={i} x={x} y={y} width={14} height={8} fill={cols[i % 5]} transform={`rotate(${t * 200 * (rnd(i + 9) - 0.5) + i * 40} ${x} ${y})`} />;
  })}</svg>
);

export const Crowd: React.FC<{t: number; n: number; y: number; s: number; col: string; bt: number}> = ({t, n, y, s, col, bt}) => (
  <g>{Array.from({length: n}, (_, i) => {
    const x = (i + 0.5) * (W / n) + (rnd(i) - 0.5) * 40; const k = Math.floor(bt) + (i % 3); const up = (Math.sin(Math.PI * (bt + i * 0.37)) + 1) / 2;
    const jump = Math.abs(Math.sin(Math.PI * (bt + i * 0.21))) * 18;
    return (
      <g key={i} transform={`translate(${x},${y - jump}) scale(${s * (0.85 + rnd(i + 4) * 0.3)})`}>
        <circle cy={-180} r={34} fill={col} />
        <path d="M-50 0 L-40 -130 Q0 -150 40 -130 L50 0 Z" fill={col} />
        <rect x={-14} y={-150} width={22} height={120} rx={11} fill={col} transform={`rotate(${120 + up * 50 + (k % 2) * 10} -38 -128)`} />
        <rect x={-8} y={-150} width={22} height={120} rx={11} fill={col} transform={`rotate(${-120 - (1 - up) * 50} 38 -128)`} />
      </g>
    );
  })}</g>
);

export const Toi: React.FC<{t: number; p: number; bt: number; beams?: boolean}> = ({t, p, bt, beams}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><radialGradient id="toi" cx="50%" cy="40%" r="80%"><stop offset="0" stopColor="#5a1a4a" /><stop offset="1" stopColor="#14061c" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#toi)" />
    {beams && Array.from({length: 6}, (_, i) => { const a = Math.sin(t * 1.2 + i * 1.7) * 35; const cols = [C.teal, C.gold, '#ff4d8a']; return <path key={i} d={`M${200 + i * 300} -20 L${80 + i * 300} 1100 L${320 + i * 300} 1100 Z`} fill={cols[i % 3]} opacity={0.12 + 0.12 * p} transform={`rotate(${a} ${200 + i * 300} -20)`} />; })}
    {[0, 1, 2].map((g) => {
      const y0 = 60 + g * 70; const pts = Array.from({length: 22}, (_, i) => { const x = (i / 21) * W; const y = y0 + Math.sin((i / 21) * Math.PI) * 90; return [x, y] as const; });
      return <g key={g}><path d={'M' + pts.map((q) => q.join(' ')).join(' L')} stroke="#2a1430" strokeWidth={3} fill="none" />
        {pts.map(([x, y], i) => { const on = (Math.floor(bt) + i + g) % 3 === 0; const col = [C.gold2, '#ff6fa0', C.teal][(i + g) % 3]; return <g key={i}><circle cx={x} cy={y + 10} r={on ? 26 : 16} fill={col} opacity={on ? 0.25 : 0.1} /><circle cx={x} cy={y + 10} r={8} fill={col} /></g>; })}</g>;
    })}
    <Crowd t={t} n={14} y={1130} s={1.0} col="#0c0412" bt={bt} />
  </svg>
);

// ---------- шаңырақ (вид снизу вверх) ----------
export const Shanyrak: React.FC<{t: number; p: number; glow?: number}> = ({t, p, glow = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><radialGradient id="shsky"><stop offset="0" stopColor="#9fd8ff" /><stop offset="1" stopColor="#3a6fc4" /></radialGradient>
      <radialGradient id="shbg" cx="50%" cy="50%" r="70%"><stop offset="0" stopColor="#6a2a3a" /><stop offset="1" stopColor="#1a0a14" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#shbg)" />
    <g transform={`translate(${W / 2},${H / 2}) rotate(${t * 4}) scale(${1 + p * 0.02})`}>
      {Array.from({length: 48}, (_, i) => <rect key={i} x={-5} y={250} width={10} height={700} fill="#c98a4a" transform={`rotate(${i * 7.5})`} />)}
      <circle r={260} fill="url(#shsky)" />
      <circle r={260} fill="none" stroke="#a8642c" strokeWidth={36} />
      <circle r={240} fill="none" stroke={C.gold} strokeWidth={6} />
      {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><rect x={-8} y={-250} width={16} height={500} fill="#a8642c" /><rect x={-250} y={-8} width={500} height={16} fill="#a8642c" opacity={0} /></g>)}
      {[-1, 1].map((k) => <path key={k} d={`M-230 ${k * 60} Q0 ${k * 140} 230 ${k * 60}`} stroke="#a8642c" strokeWidth={14} fill="none" />)}
      {[-1, 1].map((k) => <path key={'v' + k} d={`M${k * 60} -230 Q${k * 140} 0 ${k * 60} 230`} stroke="#a8642c" strokeWidth={14} fill="none" />)}
    </g>
    <circle cx={W / 2} cy={H / 2} r={300} fill="#fff6d0" opacity={0.1 + glow * 0.4} />
  </svg>
);

// ---------- сердце и пламя ----------
export const HEART = 'M0 34 C -70 -16, -48 -78, 0 -42 C 48 -78, 70 -16, 0 34 Z';
export const Heart: React.FC<{s?: number; col?: string; fire?: number; t: number}> = ({s = 1, col = C.red, fire = 0, t}) => (
  <g transform={`scale(${s})`}>
    <path d={HEART} fill={col} stroke="#fff3e0" strokeWidth={4} />
    <path d="M-30 -40 Q-40 -20 -30 -8" stroke="#fff" strokeOpacity={0.5} strokeWidth={6} fill="none" strokeLinecap="round" />
    {fire > 0 && <g transform={`translate(0,-6) scale(${fire * (1 + 0.08 * Math.sin(t * 20))},${fire * (1 + 0.12 * Math.sin(t * 17 + 1))})`}>
      <path d="M0 18 C -22 6, -18 -22, 0 -46 C 4 -30, 18 -24, 14 -4 C 12 10, 6 16, 0 18 Z" fill="#ffb02e" />
      <path d="M0 14 C -10 6, -8 -10, 0 -24 C 4 -12, 10 -8, 6 2 C 4 10, 2 12, 0 14 Z" fill="#fff1a0" />
    </g>}
  </g>
);

// ---------- персонажи (свои: парень в қалпақ, девушка с косами и үкі) ----------
export const Person: React.FC<{x: number; y: number; s?: number; kind: 'boy' | 'girl'; bt: number; frame: number; dance?: number; arms?: 'down' | 'offer' | 'hold'; look?: number}> = ({x, y, s = 1, kind, bt, frame, dance = 0, arms = 'down', look = 0}) => {
  const boy = kind === 'boy';
  const coat = boy ? '#1d3f8a' : C.red, trim = C.gold;
  const ph = bt - Math.floor(bt);
  const jump = dance * Math.abs(Math.sin(Math.PI * bt)) * 22;
  const sway = dance * Math.sin(Math.PI * bt) * 5;
  const h = hash(kind); const blink = (frame + h * 37) % 113 < 4;
  let aL = 14, aR = -14;
  if (dance > 0) { const u = Math.sin(Math.PI * bt); aL = 14 + dance * (95 + 55 * u); aR = -(14 + dance * (95 - 55 * u)); }
  if (arms === 'offer') { aR = -70; aL = 20; }
  if (arms === 'hold') { aR = -40; aL = 40; }
  const braid = Math.sin(bt * Math.PI) * 6 * (dance + 0.3);
  return (
    <g transform={`translate(${x},${y - jump}) scale(${s}) rotate(${sway})`}>
      <ellipse cx={0} cy={jump / s + 4} rx={110} ry={16} fill="#000" opacity={0.18} />
      {!boy && <>
        <path d={`M-48 -380 Q-70 -260 ${-60 + braid} -150`} stroke="#1a0e14" strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={`M48 -380 Q70 -260 ${60 + braid} -150`} stroke="#1a0e14" strokeWidth={22} fill="none" strokeLinecap="round" />
        <circle cx={-60 + braid} cy={-150} r={9} fill={C.gold} /><circle cx={60 + braid} cy={-150} r={9} fill={C.gold} />
      </>}
      {/* руки (за телом) */}
      <g transform={`rotate(${aL} -62 -285)`}><rect x={-80} y={-290} width={36} height={150} rx={18} fill={coat} /><circle cx={-62} cy={-138} r={18} fill={C.skin} /></g>
      <g transform={`rotate(${aR} 62 -285)`}><rect x={44} y={-290} width={36} height={150} rx={18} fill={coat} /><circle cx={62} cy={-138} r={18} fill={C.skin} /></g>
      {/* тело */}
      <path d={boy ? 'M-72 -300 Q0 -320 72 -300 L95 0 L-95 0 Z' : 'M-62 -300 Q0 -318 62 -300 L120 0 L-120 0 Z'} fill={coat} />
      <path d={boy ? 'M-95 0 L95 0 L92 -26 L-92 -26 Z' : 'M-120 0 L120 0 L114 -30 L-114 -30 Z'} fill={trim} />
      <path d="M0 -304 L0 -26" stroke={trim} strokeWidth={8} />
      {boy ? <path d="M-30 -304 L0 -250 L30 -304" fill="none" stroke={trim} strokeWidth={8} /> : <><circle cx={0} cy={-250} r={10} fill={trim} /><circle cx={0} cy={-210} r={8} fill={trim} /></>}
      {/* голова */}
      <rect x={-16} y={-322} width={32} height={30} fill={C.skin} />
      <circle cx={0} cy={-372} r={64} fill={C.skin} />
      {!boy && <path d="M-64 -380 Q-60 -446 0 -446 Q60 -446 64 -380 Q40 -420 0 -418 Q-40 -420 -64 -380 Z" fill="#1a0e14" />}
      <g transform={`translate(${look * 8},0)`}>
        {[-22, 22].map((ex) => <g key={ex}><ellipse cx={ex} cy={-372} rx={8} ry={blink ? 1.6 : 11} fill={C.ink} />{!blink && <circle cx={ex + 3} cy={-376} r={3} fill="#fff" />}</g>)}
        <path d="M-30 -394 Q-22 -400 -14 -394 M14 -394 Q22 -400 30 -394" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M-16 -340 Q0 ${-326 - dance * 6} 16 -340`} stroke="#7a2020" strokeWidth={5} fill={dance > 0.3 ? '#7a2020' : 'none'} strokeLinecap="round" />
      </g>
      <circle cx={-38} cy={-350} r={10} fill="#ff7a8a" opacity={0.45} /><circle cx={38} cy={-350} r={10} fill="#ff7a8a" opacity={0.45} />
      {boy ? (
        <g>
          <path d="M-60 -414 Q-50 -500 0 -520 Q50 -500 60 -414 Z" fill="#fbf4e6" />
          <path d="M-70 -410 L-60 -440 L-6 -428 L-6 -410 Z M70 -410 L60 -440 L6 -428 L6 -410 Z" fill="#141414" />
          <path d="M-40 -470 Q0 -480 40 -470" stroke={C.gold} strokeWidth={4} fill="none" />
        </g>
      ) : (
        <g>
          <path d="M-46 -430 Q-40 -478 0 -482 Q40 -478 46 -430 Z" fill={C.red2} />
          <path d="M-46 -432 L46 -432" stroke={C.gold} strokeWidth={6} />
          <g transform={`rotate(${Math.sin(frame * 0.12) * 6} 0 -482)`}>{[-14, -5, 5, 14].map((dx, i) => <path key={i} d={`M0 -480 Q${dx * 1.4} -520 ${dx * 1.6} -548`} stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" />)}</g>
        </g>
      )}
    </g>
  );
};

// ---------- домбыра ----------
export const Dombra: React.FC<{t: number; p: number; s?: number}> = ({t, p, s = 1}) => {
  const amp = 4 + p * 14;
  const str = (x: number, k: number) => { let d = `M${x} -620`; for (let y = -620; y <= 160; y += 20) d += ` L${x + Math.sin(y * 0.05 + t * 60 + k) * amp * Math.sin(((y + 620) / 780) * Math.PI)} ${y}`; return d; };
  return (
    <g transform={`scale(${s})`}>
      <path d="M0 260 C -190 250, -200 40, -110 -40 C -70 -80, -40 -90, -30 -120 L30 -120 C 40 -90, 70 -80, 110 -40 C 200 40, 190 250, 0 260 Z" fill="#b8692e" stroke="#6a3410" strokeWidth={10} />
      <path d="M0 230 C -150 220, -160 60, -90 0 C -50 -40, -20 -60, 0 -70 C 20 -60, 50 -40, 90 0 C 160 60, 150 220, 0 230 Z" fill="#d68a46" />
      <g transform="translate(0,90)" opacity={0.9}><Rosette r={0.55} color="#6a3410" sw={8} /></g>
      <rect x={-26} y={-700} width={52} height={600} fill="#7a3e16" />
      {Array.from({length: 10}, (_, i) => <rect key={i} x={-28} y={-660 + i * 52 + i * i * 1.2} width={56} height={4} fill="#e8d4a8" />)}
      <path d="M-30 -700 L-40 -790 L40 -790 L30 -700 Z" fill="#5a2c0e" />
      <rect x={-34} y={150} width={68} height={10} fill="#3a1a08" />
      <path d={str(-9, 0)} stroke="#fff4d0" strokeWidth={3} fill="none" />
      <path d={str(9, 2)} stroke="#fff4d0" strokeWidth={3} fill="none" />
    </g>
  );
};

// ---------- свиток-чеклист ----------
export const Scroll: React.FC<{open: number; ticks: number[]; t: number; s?: number}> = ({open, ticks, t, s = 1}) => {
  const h = 560 * ease(open);
  return (
    <g transform={`scale(${s})`}>
      <rect x={-230} y={-h / 2} width={460} height={h} fill="#fff1d6" stroke="#c49a5a" strokeWidth={4} />
      <g opacity={ease((open - 0.6) / 0.4)}>
        <text x={0} y={-h / 2 + 70} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={50} fill={C.red2}>ШАРТТАР</text>
        <g transform={`translate(0,${-h / 2 + 100})`}><Rosette r={0.35} color={C.gold} sw={10} /></g>
        {TASKS.map((tk, i) => {
          const y = -h / 2 + 160 + i * 64; const k = clamp((t - ticks[i]) / 0.35);
          return (
            <g key={i} transform={`translate(-190,${y})`}>
              <rect x={0} y={-30} width={40} height={40} rx={8} fill="#fff" stroke="#8a5a2a" strokeWidth={4} />
              {k > 0 && <path d="M6 -12 L18 2 L46 -36" stroke="#1a9a4a" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - k)} />}
              <text x={60} y={0} fontFamily="Rubik" fontWeight={800} fontSize={31} fill={k >= 1 ? '#7a6a5a' : '#3a1a0a'} textDecoration={k >= 1 ? 'line-through' : undefined}>{tk}</text>
              {k > 0 && k < 1 && <circle cx={20} cy={-10} r={20 + k * 60} fill="none" stroke={C.gold} strokeWidth={6} opacity={1 - k} />}
            </g>
          );
        })}
      </g>
      <rect x={-250} y={-h / 2 - 22} width={500} height={44} rx={22} fill="#d9b07a" stroke="#8a5a2a" strokeWidth={4} />
      <rect x={-250} y={h / 2 - 22} width={500} height={44} rx={22} fill="#d9b07a" stroke="#8a5a2a" strokeWidth={4} />
    </g>
  );
};
