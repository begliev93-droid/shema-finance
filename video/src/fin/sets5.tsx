import React from 'react';
import {useCurrentFrame, Easing} from 'remotion';
import {P, FONT, OUT, SW} from './pal';
import {rnd, lerp} from '../lib/util';
import {Sky, Skyline, Glow} from './sets';
import {fitT, Bill} from './props';

// ======================= ep04 FTX: локации, интерфейсы и схемы (стиль v3) =======================
const mixC = (a: string, b: string, k: number) => { const h = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }; const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const Ln = (c: string) => mixC(c, '#1A1C26', 0.5);
const T: React.FC<{x: number; y: number; t: string; s?: number; c?: string; a?: 'start' | 'middle' | 'end'; w?: number; wt?: number}> = ({x, y, t, s = 28, c = P.cream, a = 'middle', w = 900, wt = 900}) => <text x={x} y={y} textAnchor={a} fontFamily={FONT} fontWeight={wt} fontSize={fitT(t, w, s)} fill={c}>{t}</text>;
const ease = (f: number, a: number, b: number) => lerp(f, a, b, 0, 1, Easing.inOut(Easing.cubic));

// мини-график свечей для мониторов
export const Candles: React.FC<{x: number; y: number; w: number; h: number; n?: number; seed?: number; down?: boolean}> = ({x, y, w, h, n = 24, seed = 1, down}) => {
  let v = 0.5; const cs = Array.from({length: n}).map((_, i) => { const d = (rnd(seed * 31 + i) - (down ? 0.62 : 0.42)) * 0.16; const o = v; v = Math.max(0.05, Math.min(0.95, v + d)); return [o, v]; });
  const cw = w / n;
  return <g transform={`translate(${x},${y})`}>{cs.map(([o, c], i) => { const up = c >= o; const col = up ? '#3DDC84' : '#FF5A4E'; const y1 = h - Math.max(o, c) * h, y2 = h - Math.min(o, c) * h;
    return <g key={i}><line x1={i * cw + cw / 2} x2={i * cw + cw / 2} y1={y1 - 6} y2={y2 + 6} stroke={col} strokeWidth={1.5} /><rect x={i * cw + cw * 0.2} y={y1} width={cw * 0.6} height={Math.max(2, y2 - y1)} fill={col} /></g>; })}</g>;
};

// Комната Олега: ночь, два монитора (график + код), окно с городом, полка, растение
export const OlegRoom: React.FC<{err?: boolean; glowC?: string}> = ({err, glowC = '#6FB0FF'}) => {
  const f = useCurrentFrame();
  return <g>
    <defs><linearGradient id="orW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#232A3A" /><stop offset="1" stopColor="#2E3546" /></linearGradient></defs>
    <rect x={-400} y={-400} width={2720} height={1880} fill="url(#orW)" />
    {/* окно */}
    <g><clipPath id="orWin"><rect x={160} y={120} width={520} height={480} /></clipPath><g clipPath="url(#orWin)"><Sky mood="night" id="ors" /><g transform="translate(0,-260)"><Skyline night y={820} seed={77} lit={0.5} /></g></g>
      <rect x={160} y={120} width={520} height={480} fill="none" stroke="#C9CED8" strokeWidth={12} /><line x1={420} y1={120} x2={420} y2={600} stroke="#C9CED8" strokeWidth={7} />
      <rect x={140} y={600} width={560} height={18} fill="#C9CED8" /></g>
    {/* полка */}
    <rect x={820} y={260} width={360} height={12} fill="#4A3A2E" />{Array.from({length: 9}).map((_, b) => <rect key={b} x={830 + b * 30} y={190 + (b % 3) * 6} width={24} height={70 - (b % 3) * 6} fill={['#3A5A7A', '#7A3A3A', '#3A6A4A', '#8A7A3A'][b % 4]} />)}
    <g transform="translate(1100,250)"><path d="M -24 0 L 24 0 L 18 40 L -18 40 Z" fill="#B9A98A" />{[-30, -10, 10, 30].map((a, i) => <path key={i} d={`M 0 0 Q ${a} -40 ${a * 1.6} -70`} stroke="#4E7A4A" strokeWidth={8} fill="none" strokeLinecap="round" />)}</g>
    {/* пол */}
    <rect x={-400} y={880} width={2720} height={600} fill="#2A2522" /><line x1={-400} y1={880} x2={2320} y2={880} stroke="#14161F" strokeWidth={2} />
    {/* стол и мониторы */}
    <g transform="translate(1280,760)">
      <rect x={-470} y={0} width={940} height={26} fill="#5A4636" stroke="#2A1E16" strokeWidth={2} /><rect x={-450} y={26} width={22} height={100} fill="#3E3026" /><rect x={428} y={26} width={22} height={100} fill="#3E3026" />
      {[-220, 220].map((mx, i) => <g key={i} transform={`translate(${mx},-180)`}>
        <rect x={-200} y={-130} width={400} height={250} rx={8} fill="#14161F" stroke="#3A3E48" strokeWidth={3} />
        <rect x={-188} y={-118} width={376} height={226} fill={i === 0 ? '#0D1626' : '#121826'} />
        {i === 0 ? (err ? <g><rect x={-188} y={-118} width={376} height={226} fill="#2A0E16" /><T x={0} y={-10} t="Вывод временно недоступен" s={22} c="#FF8A7A" w={340} /><rect x={-80} y={20} width={160} height={36} rx={8} fill="#FF5A4E" opacity={0.6 + 0.4 * Math.abs(Math.sin(f * 0.15))} /></g>
          : <Candles x={-176} y={-100} w={352} h={190} seed={5} />)
          : <g>{Array.from({length: 11}).map((_, k) => <rect key={k} x={-176 + (k % 3) * 18} y={-104 + k * 19} width={60 + rnd(k * 7) * 230} height={8} rx={3} fill={['#5AA0FF', '#3DDC84', '#C9A3FF', '#E8E4D8'][k % 4]} opacity={0.75} />)}</g>}
        <rect x={-20} y={120} width={40} height={48} fill="#2A2E38" /><rect x={-70} y={164} width={140} height={14} rx={5} fill="#2A2E38" />
      </g>)}
      <rect x={-140} y={-14} width={280} height={14} rx={4} fill="#2A2E38" /><ellipse cx={230} cy={-6} rx={22} ry={8} fill="#2A2E38" />
      <g transform="translate(-380,-30)"><path d="M -18 -36 L 18 -36 L 15 0 L -15 0 Z" fill="#E8E4D8" stroke="#9A8E7A" strokeWidth={2} /><path d="M 18 -26 q 14 4 0 18" stroke="#E8E4D8" strokeWidth={5} fill="none" /></g>
      <Glow x={0} y={-180} r={620} c={err ? '#FF5A4E' : glowC} o={0.22} id="orGl" />
    </g>
  </g>;
};

// Пентхаус на Багамах: панорамное остекление, океан, пальмы, кресло-мешок, столы с мониторами
export const Penthouse: React.FC<{sunset?: boolean; police?: boolean; night?: boolean}> = ({sunset, police, night}) => {
  const f = useCurrentFrame();
  const skyT = night ? '#0B1222' : sunset ? '#F2A65A' : '#7EC8E8', skyB = night ? '#1E3050' : sunset ? '#F6D8A8' : '#CFEFF8';
  const sea = night ? '#14304A' : sunset ? '#3A7A9A' : '#1E9CC0';
  return <g>
    <defs><linearGradient id="phS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyT} /><stop offset="1" stopColor={skyB} /></linearGradient>
      <linearGradient id="phSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sea} /><stop offset="1" stopColor={mixC(sea, '#0A1A2A', 0.4)} /></linearGradient></defs>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#EDE6DA" />
    <rect x={-400} y={40} width={2720} height={620} fill="url(#phS)" />
    {!night && <circle cx={sunset ? 1500 : 1650} cy={sunset ? 420 : 170} r={sunset ? 90 : 60} fill={sunset ? '#FFE0A0' : '#FFF8E0'} opacity={0.9} />}
    <rect x={-400} y={470} width={2720} height={190} fill="url(#phSea)" />
    {Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${-300 + ((i * 190 + f * 0.6) % 2600)} ${500 + (i % 5) * 30} q 30 -5 60 0`} stroke="#fff" strokeOpacity={0.35} strokeWidth={2} fill="none" />)}
    {/* пальмы */}
    {[[120, 660, 1], [1780, 660, -1]].map(([x, y, d], i) => <g key={i} transform={`translate(${x},${y}) scale(${d},1)`}>
      <path d="M 0 0 Q 20 -160 60 -300" stroke="#3A2E22" strokeWidth={16} fill="none" />
      {[-60, -20, 20, 60, 100].map((a, k) => <path key={k} d={`M 60 -300 Q ${60 + a} ${-360 + Math.abs(a) * 0.3} ${60 + a * 2.4} ${-290 + Math.abs(a) * 0.9 + Math.sin(f * 0.05 + k) * 4}`} stroke="#1F4A2E" strokeWidth={14} fill="none" strokeLinecap="round" />)}
    </g>)}
    {/* рамы остекления */}
    {Array.from({length: 7}).map((_, i) => <rect key={i} x={-120 + i * 340} y={40} width={14} height={640} fill="#D8D2C6" />)}
    <rect x={-400} y={30} width={2720} height={20} fill="#D8D2C6" /><rect x={-400} y={660} width={2720} height={30} fill="#CFC8BA" />
    <rect x={-400} y={40} width={2720} height={620} fill="#fff" opacity={0.06} />
    {/* пол */}
    <rect x={-400} y={880} width={2720} height={600} fill="#CDBFA8" />{Array.from({length: 12}).map((_, i) => <line key={i} x1={-400 + i * 260} y1={880} x2={-1000 + i * 340} y2={1480} stroke="#B9AA90" strokeWidth={2} />)}
    <rect x={-400} y={690} width={2720} height={190} fill="#E6DED0" />
    {/* столы с мониторами */}
    {[400, 1450].map((x, i) => <g key={i} transform={`translate(${x},800)`}><rect x={-180} y={0} width={360} height={18} fill="#F4F0E8" stroke="#B9B0A0" strokeWidth={2} /><rect x={-170} y={18} width={10} height={80} fill="#9A9488" /><rect x={160} y={18} width={10} height={80} fill="#9A9488" />
      {[-80, 80].map((mx, k) => <g key={k} transform={`translate(${mx},-80)`}><rect x={-70} y={-46} width={140} height={90} rx={4} fill="#14161F" /><rect x={-64} y={-40} width={128} height={78} fill="#0D1626" /><Candles x={-60} y={-34} w={120} h={66} n={12} seed={i * 3 + k + 2} /><rect x={-6} y={44} width={12} height={36} fill="#2A2E38" /></g>)}</g>)}
    {/* кресло-мешок */}
    <g transform="translate(980,870)"><ellipse cx={0} cy={4} rx={150} ry={18} fill="rgba(0,0,0,0.18)" /><path d="M -140 0 Q -160 -110 -40 -130 Q 60 -150 130 -90 Q 170 -40 140 0 Z" fill="#3E5A7A" stroke={Ln('#3E5A7A')} strokeWidth={2.5} /><path d="M -90 -60 Q -20 -100 60 -80" stroke="#fff" strokeOpacity={0.15} strokeWidth={10} fill="none" strokeLinecap="round" /></g>
    {police && <g style={{mixBlendMode: 'screen'}}><rect x={-400} y={40} width={2720} height={640} fill={Math.floor(f / 8) % 2 ? '#FF2A3A' : '#2A6AFF'} opacity={0.28} /></g>}
  </g>;
};

// Арена: трибуны, табло-куб с названием, паркет
export const Arena: React.FC<{name?: string; flash?: boolean}> = ({name = 'FTX', flash}) => {
  const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#0E1220" />
    {/* трибуны */}
    {Array.from({length: 9}).map((_, r) => <g key={r}>{Array.from({length: 60}).map((_, c) => { const x = -300 + c * 42 + (r % 2) * 21; const y = 300 + r * 52; return <circle key={c} cx={x} cy={y} r={11} fill={['#3A4458', '#4A3A44', '#3A4A44', '#5A4A3A'][(r * 7 + c) % 4]} opacity={0.85} />; })}</g>)}
    {flash && Array.from({length: 16}).map((_, i) => (f + i * 7) % 23 < 2 ? <circle key={i} cx={rnd(i) * 1920} cy={300 + rnd(i * 3) * 400} r={14} fill="#fff" opacity={0.9} /> : null)}
    {/* табло-куб */}
    <g transform="translate(960,150)"><line x1={-120} y1={-200} x2={-90} y2={-60} stroke="#3A3E48" strokeWidth={4} /><line x1={120} y1={-200} x2={90} y2={-60} stroke="#3A3E48" strokeWidth={4} />
      <rect x={-260} y={-60} width={520} height={190} rx={10} fill="#14161F" stroke="#5A6070" strokeWidth={4} /><rect x={-244} y={-46} width={488} height={162} fill="#0A1A30" />
      <T x={0} y={58} t={name} s={96} c="#5AC8FF" w={440} /><rect x={-244} y={-46} width={488} height={162} fill="#5AC8FF" opacity={0.06 + 0.04 * Math.sin(f * 0.2)} /></g>
    <Glow x={960} y={160} r={600} c="#5AC8FF" o={0.18} id="arG" />
    {/* паркет */}
    <path d="M -400 760 L 2320 760 L 2320 1480 L -400 1480 Z" fill="#C89A5E" />{Array.from({length: 40}).map((_, i) => <line key={i} x1={-400 + i * 70} y1={760} x2={-1400 + i * 120} y2={1480} stroke="#B0844A" strokeWidth={2} />)}
    <ellipse cx={960} cy={980} rx={420} ry={110} fill="none" stroke="#F4F0E6" strokeWidth={6} /><line x1={960} y1={760} x2={960} y2={1480} stroke="#F4F0E6" strokeWidth={6} />
    <T x={960} y={1000} t={name} s={70} c="#1E3A5A" w={380} />
    <rect x={-400} y={700} width={2720} height={60} fill="#1A1E2A" /><T x={960} y={742} t={`${name} ARENA`} s={34} c="#5AC8FF" w={600} />
  </g>;
};

// Приложение биржи: баланс и кнопки; state: ok | loading | error
export const ExchangeApp: React.FC<{balance?: string; state?: 'ok' | 'loading' | 'error'; at?: number; dark?: boolean}> = ({balance = '$ 48 200', state = 'ok', at = 0, dark = true}) => {
  const f = useCurrentFrame() - at; const bg = dark ? '#0F1626' : '#F4F6FA'; const fg = dark ? '#E8EEF6' : '#14161F';
  const st = f < 0 ? 'ok' : state;
  return <g>
    <rect x={-148} y={-316} width={296} height={632} fill={bg} />
    <rect x={-148} y={-316} width={296} height={110} fill={dark ? '#14203A' : '#E4ECF6'} /><T x={-120} y={-240} t="CRYPTO·EX" s={22} c="#5AC8FF" a="start" w={200} />
    <T x={-120} y={-160} t="Баланс" s={20} c={dark ? '#8A98B0' : '#5A6478'} a="start" wt={700} />
    <T x={-120} y={-108} t={balance} s={46} c={fg} a="start" w={250} />
    <Candles x={-128} y={-70} w={256} h={150} n={16} seed={9} />
    <rect x={-128} y={110} width={120} height={56} rx={14} fill="#3DDC84" /><T x={-68} y={146} t="Купить" s={20} c="#0F1626" w={100} />
    <rect x={8} y={110} width={120} height={56} rx={14} fill={st === 'error' ? '#5A2A30' : '#2F80ED'} stroke={st === 'ok' && f > 5 && f < 25 ? '#fff' : 'none'} strokeWidth={3} /><T x={68} y={146} t="Вывести" s={20} c="#fff" w={100} />
    {st === 'loading' && <g transform="translate(0,230)">{Array.from({length: 8}).map((_, i) => <circle key={i} cx={Math.sin((i / 8) * Math.PI * 2) * 22} cy={-Math.cos((i / 8) * Math.PI * 2) * 22} r={5} fill={fg} opacity={((i + Math.floor(f / 3)) % 8) / 8} />)}</g>}
    {st === 'error' && <g transform={`translate(0,${230 + Math.max(0, 20 - f) * 3})`} opacity={Math.min(1, f / 6)}><rect x={-132} y={-44} width={264} height={88} rx={14} fill="#FF5A4E" /><T x={0} y={-8} t="Вывод временно" s={22} c="#fff" w={240} /><T x={0} y={22} t="недоступен" s={22} c="#fff" w={240} /></g>}
  </g>;
};

// Монета-токен с символом
export const CoinX: React.FC<{x: number; y: number; s?: number; sym?: string; c?: string; spin?: number; o?: number}> = ({x, y, s = 1, sym = 'FTT', c = '#5AC8FF', spin = 0, o = 1}) => {
  const f = useCurrentFrame(); const k = spin ? Math.max(0.15, Math.abs(Math.cos(f * spin))) : 1; const id = 'cx' + sym.length + c.slice(1);
  return <g transform={`translate(${x},${y}) scale(${s * k},${s})`} opacity={o}>
    <defs><radialGradient id={id} cx="0.35" cy="0.3" r="0.85"><stop offset="0" stopColor={mixC(c, '#FFFFFF', 0.55)} /><stop offset="0.6" stopColor={c} /><stop offset="1" stopColor={mixC(c, '#0A0C14', 0.45)} /></radialGradient></defs>
    <circle r={40} fill="rgba(0,0,0,0.25)" transform="translate(3,5)" />
    <circle r={40} fill={`url(#${id})`} stroke={mixC(c, '#0A0C14', 0.5)} strokeWidth={2} />
    <circle r={32} fill="none" stroke={mixC(c, '#0A0C14', 0.4)} strokeWidth={1.4} opacity={0.7} />
    <text y={sym.length > 2 ? 9 : 13} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={sym.length > 2 ? 24 : 36} fill={mixC(c, '#0A0C14', 0.6)}>{sym}</text>
    <path d="M -24 -22 Q -8 -34 12 -29" stroke="#fff" strokeOpacity={0.55} strokeWidth={3.5} fill="none" strokeLinecap="round" />
  </g>;
};

// Сейф биржи с ячейками клиентов; empty — доля пустых ячеек (0..1, анимируется извне)
export const Vault: React.FC<{x?: number; y?: number; s?: number; empty?: number; hiName?: string; names?: string[]}> = ({x = 960, y = 560, s = 1, empty = 0, hiName = 'Олег', names = ['Олег', 'Анна', 'Марк', 'Ли', 'Сара', 'Иван', 'Том', 'Ким', 'Ник', 'Ева', 'Дан', 'Юки']}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-380} y={-300} width={760} height={600} rx={24} fill="#5A6272" stroke={OUT} strokeWidth={SW} />
    <rect x={-350} y={-270} width={700} height={540} rx={14} fill="#3A404C" />
    {names.map((n, i) => { const c = i % 4, r = Math.floor(i / 4); const cx = -260 + c * 174, cy = -170 + r * 170; const isE = rnd(i * 13 + 2) < empty || (empty >= 0.99);
      return <g key={i} transform={`translate(${cx},${cy})`}>
        <rect x={-74} y={-70} width={148} height={140} rx={8} fill="#7A8292" stroke={n === hiName ? P.amber : OUT} strokeWidth={n === hiName ? 5 : 2} />
        <rect x={-62} y={-58} width={124} height={92} rx={4} fill={isE ? '#1A1C26' : '#22303A'} />
        {!isE && <g>{[0, 1, 2].map((k) => <rect key={k} x={-46 + k * 6} y={-38 + k * 8} width={84} height={34} rx={3} fill="#7DBE8A" stroke="#2F7D4A" strokeWidth={1.2} />)}</g>}
        <rect x={-46} y={42} width={92} height={20} rx={4} fill="#E8E4D8" /><text x={0} y={57} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={14} fill="#2A2E38">{n}</text>
      </g>; })}
    <circle cx={0} cy={-300} r={0} />
  </g>
);

// Труба «чёрного хода»: из точки a в точку b, толщина w, с потоком купюр
export const Pipe: React.FC<{a: [number, number]; b: [number, number]; w?: number; at?: number; flow?: boolean; c?: string}> = ({a, b, w = 40, at = 0, flow = true, c = '#4A5262'}) => {
  const f = useCurrentFrame() - at; const k = Math.max(0, Math.min(1, f / 18)); if (k <= 0) return null;
  const mx = (a[0] + b[0]) / 2; const d = `M ${a[0]} ${a[1]} C ${mx} ${a[1]} ${mx} ${b[1]} ${b[0]} ${b[1]}`;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.3;
  return <g>
    <path d={d} stroke={OUT} strokeWidth={w + 8} fill="none" strokeDasharray={`${L * k} ${L}`} strokeLinecap="round" />
    <path d={d} stroke={c} strokeWidth={w} fill="none" strokeDasharray={`${L * k} ${L}`} strokeLinecap="round" />
    <path d={d} stroke="#fff" strokeOpacity={0.15} strokeWidth={w * 0.25} fill="none" strokeDasharray={`${L * k} ${L}`} transform={`translate(0,${-w * 0.2})`} />
    {flow && k >= 1 && Array.from({length: 7}).map((_, i) => { const t = ((f * 0.012 + i / 7) % 1); const p = (u: number) => { const x1 = a[0], y1 = a[1], x4 = b[0], y4 = b[1]; const xs = [x1, mx, mx, x4], ys = [y1, y1, y4, y4]; const B = (q: number[]) => (1 - u) ** 3 * q[0] + 3 * (1 - u) ** 2 * u * q[1] + 3 * (1 - u) * u ** 2 * q[2] + u ** 3 * q[3]; return [B(xs), B(ys)]; }; const [px, py] = p(t);
      return <Bill key={i} x={px} y={py} s={w / 120} rot={t * 40} c="#7DBE8A" sym="$" />; })}
  </g>;
};

// Здание-подпись (Alameda и т.п.)
export const Building: React.FC<{x: number; y: number; label: string; s?: number; c?: string}> = ({x, y, label, s = 1, c = '#2A3448'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-170} y={-360} width={340} height={360} fill={c} stroke={OUT} strokeWidth={SW} />
    {Array.from({length: 15}).map((_, i) => <rect key={i} x={-140 + (i % 5) * 58} y={-330 + Math.floor(i / 5) * 80} width={36} height={50} fill="#FFD27A" opacity={rnd(i + 3) > 0.4 ? 0.75 : 0.2} />)}
    <rect x={-40} y={-80} width={80} height={80} fill="#14161F" />
    <rect x={-170} y={-420} width={340} height={56} rx={6} fill="#14161F" stroke={P.amber} strokeWidth={3} /><T x={0} y={-382} t={label} s={30} c={P.amber} w={310} />
  </g>
);

// Отрывной календарь: при смене day верхний лист улетает
export const TearCal: React.FC<{x?: number; y?: number; s?: number; day: number; prev?: number; at?: number; month?: string; c?: string}> = ({x = 960, y = 520, s = 1, day, prev, at = 0, month = 'НОЯБРЬ 2022', c = P.coral}) => {
  const f = useCurrentFrame() - at; const k = prev === undefined ? 1 : Math.max(0, Math.min(1, f / 14));
  const Page = ({d, o = 1, tr = ''}: {d: number; o?: number; tr?: string}) => <g opacity={o} transform={tr}>
    <rect x={-210} y={-200} width={420} height={420} rx={16} fill="#FBF6EC" stroke={OUT} strokeWidth={SW} />
    <rect x={-210} y={-200} width={420} height={96} rx={16} fill={c} /><rect x={-210} y={-130} width={420} height={26} fill={c} />
    <T x={0} y={-138} t={month} s={40} c="#fff" w={380} />
    <text x={0} y={130} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={230} fill="#14161F">{d}</text>
  </g>;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-200} y={-188} width={420} height={420} rx={16} fill="#D8D0C0" transform="translate(10,12)" />
    <Page d={day} />
    {prev !== undefined && k < 1 && <Page d={prev} o={1 - k} tr={`translate(${k * 300},${-k * 260}) rotate(${k * 35})`} />}
    {[-120, 0, 120].map((rx) => <rect key={rx} x={rx - 10} y={-222} width={20} height={44} rx={8} fill="#5A6070" />)}
  </g>;
};

// Печатный станок токенов: из прорези вылетают монеты FTT
export const TokenPrinter: React.FC<{x?: number; y?: number; s?: number; at?: number}> = ({x = 960, y = 640, s = 1, at = 0}) => {
  const f = useCurrentFrame() - at;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    {Array.from({length: 8}).map((_, i) => { const t = ((f + i * 9) % 72) / 72; if (f < i * 9) return null; return <CoinX key={i} x={260 + t * 520} y={-40 - Math.sin(t * Math.PI) * 220 + t * 260} s={0.9} spin={0.1} />; })}
    <rect x={-260} y={-220} width={520} height={300} rx={22} fill="#5A6272" stroke={OUT} strokeWidth={SW} />
    <rect x={-230} y={-190} width={300} height={90} rx={8} fill="#0D1626" /><T x={-80} y={-130} t="ПЕЧАТЬ: FTT" s={34} c="#5AC8FF" w={260} />
    <rect x={180} y={-60} width={90} height={24} rx={6} fill="#14161F" />
    {[0, 1, 2].map((i) => <circle key={i} cx={130 + i * 40} cy={-150} r={12} fill={['#3DDC84', P.amber, P.coral][i]} opacity={0.6 + 0.4 * Math.abs(Math.sin(f * 0.2 + i))} />)}
    <rect x={-240} y={80} width={480} height={30} rx={6} fill="#3A404C" />
  </g>;
};

// Ключ (для «не ваши ключи — не ваши монеты»)
export const Key: React.FC<{x: number; y: number; s?: number; rot?: number; c?: string}> = ({x, y, s = 1, rot = 0, c = P.gold}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <circle cx={-60} cy={0} r={44} fill={c} stroke={OUT} strokeWidth={SW} /><circle cx={-60} cy={0} r={18} fill="#14161F" />
    <rect x={-20} y={-12} width={140} height={24} fill={c} stroke={OUT} strokeWidth={SW} /><rect x={80} y={12} width={16} height={28} fill={c} stroke={OUT} strokeWidth={2} /><rect x={104} y={12} width={16} height={20} fill={c} stroke={OUT} strokeWidth={2} />
  </g>
);

// Телевизор с «эпохами» рекламы: колесо → лампочка → телефон → криптобиржа (скептик отказывается)
export const EraAd: React.FC<{i: number; cx?: number}> = ({i, cx = 560}) => {
  const items = [
    <g key="w"><circle r={110} fill="none" stroke="#8A6A4A" strokeWidth={22} /><circle r={18} fill="#8A6A4A" />{Array.from({length: 8}).map((_, k) => <line key={k} x1={0} y1={0} x2={Math.sin(k * 0.785) * 100} y2={Math.cos(k * 0.785) * 100} stroke="#8A6A4A" strokeWidth={10} />)}</g>,
    <g key="b"><circle cy={-30} r={90} fill="#FFE7A3" stroke={OUT} strokeWidth={4} /><rect x={-40} y={50} width={80} height={60} fill="#9AA0A8" stroke={OUT} strokeWidth={4} /><Glow x={0} y={-30} r={220} c="#FFE7A3" o={0.35} id="eaB" /></g>,
    <g key="p"><rect x={-90} y={-40} width={180} height={110} rx={12} fill="#2A2A30" /><path d="M -110 -40 Q 0 -120 110 -40" stroke="#2A2A30" strokeWidth={30} fill="none" strokeLinecap="round" /><circle cy={20} r={34} fill="#E8E4D8" /></g>,
    <g key="c"><CoinX x={0} y={0} s={2.6} sym="₿" c="#F2A33A" /></g>,
  ];
  const lbl = ['колесо', 'лампочка', 'телефон', 'криптобиржа'][i];
  return <g><rect x={-400} y={-300} width={2720} height={1680} fill={['#C9A27A', '#B9A98A', '#9AA8B8', '#14203A'][i]} />
    <g transform={`translate(${cx},480)`}>{items[i]}</g>
    <T x={cx} y={760} t={lbl} s={60} c={i === 3 ? '#F2A33A' : '#2A2E38'} w={600} />
  </g>;
};

// Корзины с яйцами (диверсификация)
export const Baskets: React.FC<{x?: number; y?: number; n?: number; at?: number}> = ({x = 960, y = 700, n = 4, at = 0}) => {
  const f = useCurrentFrame() - at;
  return <g transform={`translate(${x},${y})`}>{Array.from({length: n}).map((_, i) => { const bx = (i - (n - 1) / 2) * 300; const k = Math.max(0, Math.min(1, (f - i * 8) / 12));
    return <g key={i} transform={`translate(${bx},0)`}>
      {[[-40, -70], [0, -84], [40, -70]].map(([ex, ey], j) => <ellipse key={j} cx={ex} cy={ey - (1 - k) * 300} rx={26} ry={34} fill="#F4EAD8" stroke={OUT} strokeWidth={2.5} opacity={k} />)}
      <path d="M -110 -60 L 110 -60 L 86 60 L -86 60 Z" fill="#B0844A" stroke={OUT} strokeWidth={SW} />
      {[-30, 0, 30].map((ly) => <line key={ly} x1={-100} y1={ly} x2={100} y2={ly} stroke="#8A6236" strokeWidth={3} />)}
      <path d="M -100 -60 Q 0 -190 100 -60" fill="none" stroke="#8A6236" strokeWidth={10} />
    </g>; })}</g>;
};

// Иконка «остров» (офшор): остров с пальмой и знаком вопроса
export const Island: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={40} rx={260} ry={40} fill="#1E7CA0" opacity={0.6} />
    <path d="M -180 40 Q 0 -60 180 40 Z" fill="#E8D39A" stroke={OUT} strokeWidth={SW} />
    <path d="M 20 0 Q 30 -100 60 -170" stroke="#5A4232" strokeWidth={12} fill="none" />
    {[-50, -15, 20, 55].map((a, k) => <path key={k} d={`M 60 -170 Q ${60 + a} -210 ${60 + a * 2.2} ${-150 + Math.abs(a)}`} stroke="#2E6A3A" strokeWidth={12} fill="none" strokeLinecap="round" />)}
    <text x={-80} y={-40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill={P.amber} stroke={OUT} strokeWidth={6} paintOrder="stroke">?</text>
  </g>
);

// Обложка журнала (заглушка, без реальных брендов)
export const Magazine: React.FC<{x: number; y: number; s?: number; title?: string; children?: React.ReactNode; rot?: number}> = ({x, y, s = 1, title = 'ГЕНИЙ ГОДА', children, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-200} y={-270} width={400} height={540} fill="rgba(0,0,0,0.3)" transform="translate(10,14)" />
    <rect x={-200} y={-270} width={400} height={540} fill="#E8E0D0" stroke={OUT} strokeWidth={SW} />
    <clipPath id="mgc"><rect x={-200} y={-270} width={400} height={540} /></clipPath><g clipPath="url(#mgc)">{children}</g>
    <rect x={-200} y={-270} width={400} height={80} fill="#B0162E" /><T x={0} y={-215} t="ЖУРНАЛ" s={44} c="#fff" w={360} />
    <T x={0} y={230} t={title} s={40} c="#B0162E" w={360} />
  </g>
);
