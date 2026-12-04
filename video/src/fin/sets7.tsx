import React from 'react';
import {useCurrentFrame, Easing} from 'remotion';
import {P, FONT} from './pal';
import {rnd, lerp} from '../lib/util';
import {Sky, Skyline, Glow} from './sets';
import {fitT} from './props';
import {wrap} from './sets6';

// ======================= ep06 «Личный брокер»: локации, интерфейсы и схемы (стиль v3) =======================
const T: React.FC<{x: number; y: number; t: string; s?: number; c?: string; a?: 'start' | 'middle' | 'end'; w?: number; wt?: number; o?: number}> = ({x, y, t, s = 28, c = P.cream, a = 'middle', w = 900, wt = 900, o = 1}) =>
  <text x={x} y={y} textAnchor={a} fontFamily={FONT} fontWeight={wt} fontSize={fitT(t, w, s)} fill={c} opacity={o}>{t}</text>;
const ease = (f: number, a: number, b: number) => lerp(f, a, b, 0, 1, Easing.inOut(Easing.cubic));
const appear = (f: number, a: number) => lerp(f, a, a + 10, 0, 1);
export const BROKER = 'ARVENTA CAPITAL';

// ---------- кабинет-угол Сергея ----------
export const SergeyRoom: React.FC<{night?: boolean; dark?: boolean}> = ({night = true, dark}) => {
  const wallT = dark ? '#2A2C34' : night ? '#4A4E5A' : '#C9CDBF', wallB = dark ? '#1E2028' : night ? '#3A3E48' : '#B4B8A8';
  return <g>
    <defs><linearGradient id="srW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wallT} /><stop offset="1" stopColor={wallB} /></linearGradient></defs>
    <rect x={-400} y={-400} width={2720} height={1880} fill="url(#srW)" />
    {Array.from({length: 18}).map((_, i) => <rect key={i} x={-400 + i * 160} y={-400} width={2} height={1280} fill="#000" opacity={0.05} />)}
    {/* окно */}
    <g><clipPath id="srWin"><rect x={1340} y={150} width={460} height={480} /></clipPath>
      <g clipPath="url(#srWin)"><Sky mood={night ? 'night' : 'cold'} id="srs" /><g transform="translate(900,-260)"><Skyline night={night} y={860} seed={33} lit={0.55} /></g></g>
      <rect x={1340} y={150} width={460} height={480} fill="none" stroke="#E8E4DA" strokeWidth={14} /><line x1={1570} y1={150} x2={1570} y2={630} stroke="#E8E4DA" strokeWidth={9} /><rect x={1310} y={630} width={520} height={22} fill="#E8E4DA" />
      <path d="M 1300 120 L 1340 120 L 1340 720 L 1290 720 Z" fill="#5A5E6A" /><path d="M 1840 120 L 1800 120 L 1800 720 L 1850 720 Z" fill="#5A5E6A" /></g>
    {/* чертежи и календарь */}
    {[[160, 170, 300, 210], [500, 190, 200, 150]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#2C5A8A" stroke="#E8E4DA" strokeWidth={8} />
      {Array.from({length: 6}).map((_, k) => <line key={k} x1={x + 14} y1={y + 20 + k * (h - 30) / 6} x2={x + w - 14} y2={y + 20 + k * (h - 30) / 6} stroke="#9AC4E8" strokeWidth={1.5} opacity={0.6} />)}
      <rect x={x + w * 0.2} y={y + h * 0.25} width={w * 0.5} height={h * 0.45} fill="none" stroke="#DDEEFF" strokeWidth={3} /><line x1={x + w * 0.2} y1={y + h * 0.48} x2={x + w * 0.7} y2={y + h * 0.48} stroke="#DDEEFF" strokeWidth={2} /></g>)}
    <g transform="translate(800,170)"><rect x={0} y={0} width={150} height={190} fill="#F4F0E6" stroke="#8A7A66" strokeWidth={3} /><rect x={0} y={0} width={150} height={40} fill="#C8463A" />{Array.from({length: 20}).map((_, k) => <rect key={k} x={12 + (k % 5) * 26} y={56 + Math.floor(k / 5) * 30} width={18} height={18} fill={k === 13 ? '#C8463A' : '#C8C0B0'} />)}</g>
    {/* стеллаж с папками */}
    <g transform="translate(980,160)"><rect x={0} y={0} width={300} height={560} fill="#6A4E38" /><rect x={14} y={14} width={272} height={532} fill="#4A3424" />
      {[0, 1, 2, 3].map((r) => <g key={r}><rect x={14} y={140 + r * 133} width={272} height={10} fill="#6A4E38" />{Array.from({length: 7}).map((_, k) => <rect key={k} x={22 + k * 37} y={30 + r * 133} width={32} height={108} rx={2} fill={['#2F5E8A', '#3A6A4A', '#8A3A2E', '#C8A04A'][(k + r) % 4]} />)}
        {Array.from({length: 7}).map((_, k) => <rect key={'l' + k} x={28 + k * 37} y={60 + r * 133} width={20} height={14} fill="#F4F0E6" opacity={0.85} />)}</g>)}</g>
    {/* пол */}
    <rect x={-400} y={880} width={2720} height={600} fill={night ? '#3A2E26' : '#7A5A40'} />{Array.from({length: 16}).map((_, i) => <line key={i} x1={-400 + i * 180} y1={880} x2={-460 + i * 180} y2={1480} stroke="#000" strokeOpacity={0.1} strokeWidth={2} />)}
    {/* лампа-торшер */}
    <g transform="translate(260,880)"><rect x={-3} y={-500} width={6} height={500} fill="#2A2A30" /><ellipse cx={0} cy={0} rx={46} ry={10} fill="#2A2A30" /><path d="M -64 -500 L 64 -500 L 44 -590 L -44 -590 Z" fill="#F0DEB8" stroke="#B8A078" strokeWidth={3} />
      <Glow x={0} y={-520} r={night ? 520 : 300} c="#FFC870" o={night ? 0.32 : 0.12} id="srLamp" /></g>
    {dark && <rect x={-400} y={-400} width={2720} height={1880} fill="#05070F" opacity={0.4} />}
  </g>;
};
/** стол Сергея с ноутбуком и фото дочери (поверх персонажа) */
export const SergeyDesk: React.FC<{x?: number; screen?: React.ReactNode; photo?: boolean}> = ({x = 1060, screen, photo = true}) => (
  <g transform={`translate(${x},0)`}>
    <rect x={-380} y={780} width={760} height={28} fill="#7A5A40" stroke="#4A3424" strokeWidth={3} /><rect x={-360} y={808} width={24} height={272} fill="#5A4232" /><rect x={336} y={808} width={24} height={272} fill="#5A4232" />
    <g transform="translate(40,780)"><path d="M -150 0 L 150 0 L 168 12 L -168 12 Z" fill="#9AA4B4" /><rect x={-140} y={-200} width={280} height={200} rx={8} fill="#22262E" /><rect x={-130} y={-190} width={260} height={180} fill="#0E1726" />
      {screen && <g transform="translate(-130,-190) scale(0.1354)">{screen}</g>}</g>
    {photo && <g transform="translate(250,780)"><rect x={-44} y={-110} width={88} height={110} fill="#E8E0D0" stroke="#6A4E38" strokeWidth={5} /><rect x={-34} y={-100} width={68} height={86} fill="#9AC0D8" />
      <circle cx={0} cy={-66} r={14} fill={P.skin1} /><path d="M -16 -70 Q 0 -96 16 -70 L 18 -50 L 12 -62 L -12 -62 L -18 -50 Z" fill="#8A5A3A" /><path d="M -22 -14 Q 0 -50 22 -14 Z" fill="#D86A7A" /></g>}
    <g transform="translate(-280,780)"><rect x={-26} y={-50} width={52} height={50} rx={6} fill="#E8E4D8" /><path d="M 26 -40 q 18 8 0 26" stroke="#E8E4D8" strokeWidth={6} fill="none" /></g>
  </g>
);

// ---------- колл-центр в бизнес-центре (светлый, «продажи окон») ----------
export const GONG_BOARD: [string, string][] = [['Кирилл', '$41 200'], ['Ника', '$18 400'], ['Артём', '$12 900'], ['Влад', '$9 300'], ['Олеся', '$4 100']];
export const GlassFloor: React.FC<{board?: boolean; gong?: number; dim?: boolean; evening?: boolean; desks?: boolean}> = ({board = true, gong, dim, evening, desks = true}) => {
  const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={2720} height={1880} fill={evening ? '#2A3040' : '#DCE2E8'} />
    {/* панорамные окна */}
    <g><clipPath id="gfWin"><rect x={-400} y={60} width={2720} height={560} /></clipPath><g clipPath="url(#gfWin)"><Sky mood={evening ? 'night' : 'cold'} id="gfs" /><g transform="translate(0,-260)"><Skyline night={evening} y={880} seed={47} lit={0.45} /></g></g>
      {Array.from({length: 12}).map((_, i) => <rect key={i} x={-400 + i * 260} y={60} width={10} height={560} fill={evening ? '#3A4050' : '#9AA6B4'} />)}<rect x={-400} y={52} width={2720} height={14} fill={evening ? '#3A4050' : '#9AA6B4'} /><rect x={-400} y={612} width={2720} height={14} fill={evening ? '#3A4050' : '#9AA6B4'} /></g>
    {/* потолочные светильники */}
    {[300, 960, 1620].map((lx, i) => <g key={i}><rect x={lx - 160} y={20} width={320} height={12} rx={4} fill="#F4F8FC" /><Glow x={lx} y={80} r={460} c="#FFFFFF" o={evening ? 0.1 : 0.16} id={'gfl' + i} /></g>)}
    {/* доска плана */}
    {board && <g transform="translate(330,300)"><rect x={-250} y={-200} width={500} height={400} rx={8} fill="#FFFFFF" stroke="#2A2E38" strokeWidth={6} /><T x={0} y={-140} t="ПЛАН ДНЯ" s={46} c="#C8102E" w={440} />
      {GONG_BOARD.map(([a, b], k) => <g key={k}><T x={-210} y={-76 + k * 60} t={`${k + 1}. ${a}`} s={34} c="#1A1C26" a="start" wt={800} w={240} /><T x={210} y={-76 + k * 60} t={b} s={34} c={k < 2 ? '#1F7A4A' : '#5A6070'} a="end" wt={900} w={180} />
        {k < 2 && <text x={30} y={-76 + k * 60} fontSize={26} textAnchor="middle">⭐</text>}</g>)}</g>}
    {/* гонг */}
    {gong !== undefined && <Gong x={1700} y={420} hitAt={gong} />}
    {/* кофемашина */}
    <g transform="translate(1260,700)"><rect x={-60} y={-160} width={120} height={160} rx={10} fill="#2A2E38" /><rect x={-40} y={-140} width={80} height={40} fill="#4A90C8" opacity={0.7} /><rect x={-18} y={-60} width={36} height={30} fill="#E8E4D8" /><rect x={-110} y={0} width={220} height={20} fill="#8A9098" /></g>
    {/* пол */}
    <rect x={-400} y={700} width={2720} height={800} fill={evening ? '#3A3E48' : '#B8BEC6'} />{Array.from({length: 16}).map((_, i) => <line key={i} x1={-400 + i * 180} y1={700} x2={-500 + i * 190} y2={1480} stroke="#000" strokeOpacity={0.07} strokeWidth={2} />)}
    {desks && [0, 1].map((row) => <g key={row}>{[0, 1, 2, 3].map((k) => { const cx = 180 + k * 520 + (row ? 220 : 0); const y = row ? 960 : 800; const sc = row ? 1.1 : 0.85;
      return <g key={k} transform={`translate(${cx},${y}) scale(${sc})`}><rect x={-220} y={0} width={440} height={18} fill="#F4F6F8" stroke="#8A9098" strokeWidth={2} /><rect x={-210} y={18} width={10} height={110} fill="#8A9098" /><rect x={200} y={18} width={10} height={110} fill="#8A9098" />
        {[-100, 100].map((mx, j) => <g key={j}><rect x={mx - 70} y={-110} width={140} height={90} rx={4} fill="#22262E" /><rect x={mx - 64} y={-104} width={128} height={78} fill={rnd(k * 3 + j + row * 9 + Math.floor(f / 50)) < 0.5 ? '#E8EEF6' : '#DCF0E4'} />
          {[0, 1, 2].map((r) => <rect key={r} x={mx - 56} y={-96 + r * 22} width={60 + r * 14} height={10} rx={3} fill="#A8B4C4" />)}<rect x={mx - 8} y={-20} width={16} height={20} fill="#3A3E48" /></g>)}</g>; })}</g>)}
    {dim && <rect x={-400} y={-400} width={2720} height={1880} fill="#050812" opacity={0.45} />}
  </g>;
};
export const Gong: React.FC<{x: number; y: number; s?: number; hitAt?: number}> = ({x, y, s = 1, hitAt = 9999}) => {
  const f = useCurrentFrame(); const t = f - hitAt; const sw = t >= 0 ? Math.sin(t * 0.6) * 6 * Math.exp(-t / 25) : 0;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -170 230 L -150 -180 L 150 -180 L 170 230" stroke="#5A3A24" strokeWidth={18} fill="none" /><rect x={-180} y={-196} width={360} height={24} rx={6} fill="#6A4A30" />
    <g transform={`rotate(${sw} 0 -170)`}><line x1={-40} y1={-172} x2={-30} y2={-120} stroke="#2A2A2A" strokeWidth={4} /><line x1={40} y1={-172} x2={30} y2={-120} stroke="#2A2A2A" strokeWidth={4} />
      <circle cx={0} cy={0} r={130} fill="#C8963A" stroke="#8A6420" strokeWidth={8} /><circle cx={0} cy={0} r={90} fill="none" stroke="#E8C06A" strokeWidth={4} /><circle cx={0} cy={0} r={36} fill="#E8C06A" /></g>
    {t >= 0 && t < 30 && [1, 2, 3].map((k) => <circle key={k} cx={0} cy={0} r={140 + (t + k * 8) * 6} fill="none" stroke="#FFE3A0" strokeWidth={4} opacity={Math.max(0, 0.6 - (t + k * 8) / 50)} />)}
  </g>;
};

// ---------- кабинет «старшего» ----------
export const SeniorOffice: React.FC = () => <g>
  <rect x={-400} y={-400} width={2720} height={1880} fill="#2A2220" />
  {Array.from({length: 14}).map((_, i) => <rect key={i} x={-400 + i * 200} y={-400} width={190} height={1280} fill="#3A2C24" stroke="#22180F" strokeWidth={3} />)}
  <g><clipPath id="soWin"><rect x={1100} y={120} width={720} height={560} /></clipPath><g clipPath="url(#soWin)"><Sky mood="night" id="sos" /><g transform="translate(700,-240)"><Skyline night y={860} seed={61} lit={0.7} /></g></g>
    <rect x={1100} y={120} width={720} height={560} fill="none" stroke="#1A120E" strokeWidth={16} /><line x1={1460} y1={120} x2={1460} y2={680} stroke="#1A120E" strokeWidth={10} /></g>
  <g transform="translate(420,280)"><rect x={-160} y={-110} width={320} height={220} fill="#1A120E" stroke="#C8A04A" strokeWidth={6} /><rect x={-144} y={-94} width={288} height={188} fill="#5A3A28" /><path d="M -144 60 L -60 -20 L 0 30 L 70 -50 L 144 10 L 144 94 L -144 94 Z" fill="#8A6A3A" /><circle cx={80} cy={-50} r={18} fill="#E8C06A" /></g>
  <rect x={-400} y={880} width={2720} height={600} fill="#1E1612" />
  <g transform="translate(960,840)"><ellipse cx={0} cy={60} rx={520} ry={40} fill="#000" opacity={0.3} /></g>
  <Glow x={700} y={500} r={700} c="#FFB060" o={0.14} id="soG" />
</g>;
export const SeniorDesk: React.FC = () => <g>
  <rect x={300} y={800} width={1000} height={36} fill="#4A2E1E" stroke="#22140C" strokeWidth={3} /><rect x={320} y={836} width={960} height={260} fill="#3A2416" />
  <g transform="translate(1080,800)"><rect x={-22} y={-60} width={44} height={60} rx={4} fill="#C88A3A" opacity={0.75} /><rect x={-22} y={-26} width={44} height={26} fill="#8A4A1A" opacity={0.8} /></g>
  <g transform="translate(560,800)"><rect x={-120} y={-150} width={240} height={140} rx={6} fill="#1A1C22" /><rect x={-112} y={-142} width={224} height={124} fill="#0E1726" /><path d="M -100 -40 L -60 -70 L -20 -60 L 20 -100 L 60 -90 L 100 -130" stroke="#3DDC84" strokeWidth={4} fill="none" /><rect x={-10} y={-10} width={20} height={10} fill="#1A1C22" /></g>
</g>;

// ---------- рекламная «новость» ----------
export const NewsAd: React.FC<{at?: number; fake?: number; video?: boolean}> = ({at = 0, fake, video}) => {
  const f = useCurrentFrame(); const k = appear(f, at);
  return <g opacity={k} transform={`translate(960,${560 + (1 - k) * 40})`}>
    <rect x={-560} y={-440} width={1120} height={880} rx={18} fill="#FFFFFF" stroke="#C8CED8" strokeWidth={3} />
    <rect x={-560} y={-440} width={1120} height={70} rx={18} fill="#1E3A6A" /><T x={-520} y={-393} t="НОВОСТИ ДНЯ · Экономика" s={30} c="#fff" a="start" w={600} />
    <T x={-520} y={-310} t="Он рассказал в эфире, как" s={48} c="#14161F" a="start" w={1040} /><T x={-520} y={-250} t="зарабатывает на новой платформе…" s={48} c="#14161F" a="start" w={1040} />
    <g transform="translate(0,20)"><rect x={-520} y={-200} width={1040} height={380} fill="#2A3448" />
      <rect x={-520} y={-200} width={1040} height={380} fill="url(#naStudio)" /><defs><linearGradient id="naStudio" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3A5A8A" /><stop offset="1" stopColor="#1A2238" /></linearGradient></defs>
      {/* силуэт «знаменитости» без лица */}
      <circle cx={0} cy={-60} r={64} fill="#0E1420" /><path d="M -140 180 Q -130 20 0 20 Q 130 20 140 180 Z" fill="#0E1420" />
      <T x={0} y={-50} t="?" s={70} c="#5A6A8A" />
      {video && <g><circle cx={0} cy={60} r={52} fill="#fff" opacity={0.85} /><path d="M -16 34 L 28 60 L -16 86 Z" fill="#1E3A6A" /><rect x={-520} y={160} width={1040} height={20} fill="#000" opacity={0.5} /><rect x={-520} y={160} width={380} height={20} fill="#FF3B3B" /></g>}</g>
    <rect x={-520} y={220} width={680} height={14} rx={7} fill="#C8CED8" /><rect x={-520} y={250} width={900} height={14} rx={7} fill="#C8CED8" /><rect x={-520} y={280} width={540} height={14} rx={7} fill="#C8CED8" />
    <rect x={-200} y={330} width={400} height={70} rx={35} fill="#1FA37A" /><T x={0} y={377} t="Узнать как →" s={32} c="#fff" w={360} />
    {fake !== undefined && f >= fake && <g transform={`rotate(-10) scale(${lerp(f, fake, fake + 8, 1.6, 1)})`} opacity={appear(f, fake)}><rect x={-330} y={-80} width={660} height={140} rx={14} fill="none" stroke="#D7263D" strokeWidth={12} /><T x={0} y={30} t="ПОДДЕЛКА" s={110} c="#D7263D" w={620} /></g>}
  </g>;
};

// ---------- форма заявки ----------
export const LeadForm: React.FC<{at?: number; typeAt?: number; sendAt?: number}> = ({at = 0, typeAt = 20, sendAt = 9999}) => {
  const f = useCurrentFrame(); const k = appear(f, at); const nm = 'Сергей'; const ph = '+7 916 •• •• 52';
  const n1 = Math.floor(lerp(f, typeAt, typeAt + 20, 0, nm.length)), n2 = Math.floor(lerp(f, typeAt + 24, typeAt + 54, 0, ph.length));
  const sent = f >= sendAt;
  return <g opacity={k} transform="translate(960,540)">
    <rect x={-460} y={-360} width={920} height={720} rx={24} fill="#FFFFFF" stroke="#C8CED8" strokeWidth={3} />
    <T x={0} y={-270} t="Бесплатный урок по инвестициям" s={44} c="#14161F" w={820} /><T x={0} y={-215} t="узнайте, как зарабатывать на бирже" s={30} c="#5A6070" w={820} wt={700} />
    {[['Имя', nm.slice(0, n1)], ['Телефон', ph.slice(0, n2)]].map(([l, v], i) => <g key={i}><T x={-380} y={-130 + i * 160} t={l} s={30} c="#5A6070" a="start" wt={700} w={300} />
      <rect x={-380} y={-110 + i * 160} width={760} height={84} rx={12} fill="#F4F6FA" stroke="#9AA6B4" strokeWidth={3} /><T x={-350} y={-55 + i * 160} t={v || ' '} s={40} c="#14161F" a="start" w={700} wt={800} /></g>)}
    <rect x={-300} y={220} width={600} height={96} rx={48} fill={sent ? '#1FA37A' : '#2F80ED'} /><T x={0} y={282} t={sent ? 'Заявка отправлена ✓' : 'Получить урок'} s={40} c="#fff" w={540} />
  </g>;
};

// ---------- лид: строка → таблица → папка → колл-центры ----------
export const LeadsFlow: React.FC<{at?: number; sellAt?: number}> = ({at = 0, sellAt = 60}) => {
  const f = useCurrentFrame(); const k = appear(f, at); const fly = ease(f, at + 10, at + 40);
  return <g opacity={k}>
    <g transform="translate(560,540)"><rect x={-360} y={-300} width={720} height={600} rx={14} fill="#F4F6FA" stroke="#9AA6B4" strokeWidth={3} /><rect x={-360} y={-300} width={720} height={70} rx={14} fill="#2A3448" /><T x={0} y={-252} t="ЛИДЫ · ноябрь" s={34} c="#fff" w={600} />
      {Array.from({length: 7}).map((_, i) => <g key={i}><rect x={-340} y={-210 + i * 70} width={680} height={60} fill={i === 3 ? '#FFE8A8' : i % 2 ? '#FFFFFF' : '#EEF2F6'} />
        <T x={-320} y={-170 + i * 70} t={i === 3 ? 'Сергей · 52 · Москва · +7 916…' : ['Анна · 61 · Казань', 'Игорь · 47 · Пермь', 'Ольга · 39 · Самара', '', 'Павел · 58 · Омск', 'Лидия · 66 · Тула', 'Денис · 44 · Уфа'][i]} s={28} c="#14161F" a="start" wt={i === 3 ? 900 : 700} w={640} /></g>)}
      <g opacity={fly}><rect x={-370} y={-5} width={740} height={70} fill="none" stroke="#FF5A4E" strokeWidth={5} /></g></g>
    {f >= sellAt && [0, 1, 2].map((i) => { const kk = ease(f, sellAt + i * 6, sellAt + 20 + i * 6); return <g key={i} opacity={kk}>
      <path d={`M 940 540 C 1100 540, 1150 ${260 + i * 280}, ${1180 + kk * 120} ${260 + i * 280}`} stroke={P.amber} strokeWidth={8} fill="none" strokeDasharray="18 12" />
      <g transform={`translate(1460,${260 + i * 280})`}><rect x={-160} y={-90} width={320} height={180} rx={14} fill="#1E2A3E" stroke={P.amber} strokeWidth={4} /><T x={0} y={-30} t={`колл-центр ${i + 1}`} s={34} c={P.amber} w={290} />
        {[-60, 0, 60].map((hx, j) => <g key={j} transform={`translate(${hx},40)`}><circle r={18} fill={P.skin2} /><path d="M -20 -4 Q -22 -26 0 -26 Q 22 -26 20 -4" stroke="#14161F" strokeWidth={5} fill="none" /></g>)}</g></g>; })}
  </g>;
};

// ---------- карточка клиента (CRM) ----------
export const CrmCard: React.FC<{x?: number; y?: number; s?: number; rows: [string, string, number][]; note?: [string, number]}> = ({x = 960, y = 540, s = 1, rows, note}) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-380} y={-320} width={760} height={640} rx={16} fill="#F4F6FA" stroke="#2A3448" strokeWidth={4} /><rect x={-380} y={-320} width={760} height={80} rx={16} fill="#2A3448" />
    <circle cx={-320} cy={-280} r={26} fill="#C8D2E0" /><T x={-280} y={-268} t="Клиент: Сергей Н., 52" s={34} c="#fff" a="start" w={620} />
    {rows.map(([a, b, at], i) => f >= at && <g key={i} opacity={appear(f, at)}><T x={-340} y={-180 + i * 76} t={a} s={28} c="#5A6070" a="start" wt={700} w={250} /><T x={-80} y={-180 + i * 76} t={b} s={32} c="#14161F" a="start" w={420} /><line x1={-340} y1={-160 + i * 76} x2={340} y2={-160 + i * 76} stroke="#D8DEE6" strokeWidth={2} /></g>)}
    {note && f >= note[1] && <g transform={`rotate(-4) translate(0,240)`} opacity={appear(f, note[1])}><rect x={-300} y={-44} width={600} height={88} fill="#FFE36A" /><T x={0} y={14} t={note[0]} s={42} c="#C8102E" w={560} /></g>}
  </g>;
};

// ---------- сайт лжеброкера ----------
export const BrokerSite: React.FC<{balance?: string; delta?: string; state?: 'ok' | 'check' | 'blocked'; license?: number; chart?: boolean}> = ({balance = '25 000 ₽', delta = '+0 %', state = 'ok', license, chart = true}) => {
  const f = useCurrentFrame();
  const pts = Array.from({length: 40}).map((_, i) => 600 - i * 6 - Math.sin(i * 0.7 + f * 0.02) * 30 - rnd(i) * 40);
  return <g>
    <rect width={1920} height={1080} fill="#0B1222" />
    <rect width={1920} height={110} fill="#111B30" /><circle cx={90} cy={55} r={30} fill="none" stroke="#C9A33A" strokeWidth={6} /><path d="M 74 66 L 90 38 L 106 66" stroke="#C9A33A" strokeWidth={6} fill="none" />
    <T x={140} y={72} t={BROKER} s={46} c="#E8C46A" a="start" w={560} />
    {['Рынки', 'Аналитика', 'Обучение'].map((t, i) => <T key={i} x={820 + i * 210} y={70} t={t} s={30} c="#A9B4C7" w={200} wt={700} />)}
    {/* график */}
    {chart && <g><rect x={60} y={160} width={1180} height={620} rx={16} fill="#111B30" /><T x={100} y={220} t="BRENT · нефть" s={34} c="#E8EEF6" a="start" w={400} />
      <path d={'M ' + pts.map((p, i) => `${100 + i * 28} ${p + 120}`).join(' L ')} stroke="#3DDC84" strokeWidth={6} fill="none" />
      {Array.from({length: 18}).map((_, i) => { const up = rnd(i * 3) < 0.65; const cx = 120 + i * 62; const h = 30 + rnd(i) * 60; const cy = 650 - i * 14 - rnd(i + 9) * 60; return <g key={i}><line x1={cx} y1={cy - h} x2={cx} y2={cy + h} stroke={up ? '#3DDC84' : '#FF5A4E'} strokeWidth={3} opacity={0.5} /><rect x={cx - 12} y={cy - h / 2} width={24} height={h} fill={up ? '#3DDC84' : '#FF5A4E'} opacity={0.5} /></g>; })}</g>}
    {/* баланс */}
    <g transform="translate(1300,160)"><rect x={0} y={0} width={560} height={300} rx={16} fill="#162440" /><T x={36} y={66} t="Ваш баланс" s={32} c="#A9B4C7" a="start" wt={700} w={400} />
      <T x={36} y={170} t={balance} s={84} c="#FFFFFF" a="start" w={500} /><T x={36} y={240} t={delta} s={40} c="#3DDC84" a="start" w={400} /></g>
    <g transform="translate(1300,490)">
      {state === 'ok' && <g><rect x={0} y={0} width={270} height={90} rx={14} fill="#1FA37A" /><T x={135} y={58} t="Пополнить" s={34} c="#fff" w={240} /><rect x={290} y={0} width={270} height={90} rx={14} fill="#2F80ED" /><T x={425} y={58} t="Вывести" s={34} c="#fff" w={240} /></g>}
      {state === 'check' && <g><rect x={0} y={0} width={560} height={90} rx={14} fill="#C98410" /><T x={280} y={58} t="⏳ Вывод на проверке" s={36} c="#fff" w={520} /></g>}
      {state === 'blocked' && <g><rect x={0} y={0} width={560} height={140} rx={14} fill="#8C1C2A" /><T x={280} y={56} t="Счёт заблокирован" s={40} c="#fff" w={520} /><T x={280} y={108} t="нарушение правил платформы" s={28} c="#FFD0D0" w={520} wt={700} /></g>}
    </g>
    {/* лицензия и награды */}
    <g transform="translate(1300,650)"><rect x={0} y={0} width={270} height={180} rx={10} fill="#F4EEDC" /><circle cx={135} cy={70} r={44} fill="none" stroke="#C9A33A" strokeWidth={5} /><T x={135} y={80} t="LICENSE" s={22} c="#8A6A2A" w={80} /><T x={135} y={150} t="«лицензия»" s={26} c="#5A4A2A" w={240} wt={700} />
      <rect x={290} y={0} width={270} height={180} rx={10} fill="#1E2A44" /><T x={425} y={80} t="🏆" s={60} w={100} /><T x={425} y={150} t="«Брокер года»" s={26} c="#E8C46A" w={240} wt={700} /></g>
    {license !== undefined && f >= license && <g opacity={appear(f, license)}><rect x={1290} y={640} width={290} height={200} rx={12} fill="none" stroke="#FF3B3B" strokeWidth={8} /><g transform="translate(1435,880)"><rect x={-200} y={-36} width={400} height={64} rx={10} fill="#FF3B3B" /><T x={0} y={10} t="просто картинка" s={34} c="#fff" w={380} /></g></g>}
    <rect x={60} y={830} width={1180} height={190} rx={16} fill="#111B30" />{['Нефть растёт пятый день', 'Аналитики: время входить', 'Наш клиент заработал 300 %'].map((t, i) => <T key={i} x={100} y={890 + i * 52} t={'• ' + t} s={30} c="#C8D2E8" a="start" w={1100} wt={700} />)}
  </g>;
};

// ---------- админка колл-центра: «баланс клиента» ----------
export const AdminPanel: React.FC<{from?: string; to?: string; at?: number; pressAt?: number}> = ({from = '25 000', to = '31 400', at = 0, pressAt = 30}) => {
  const f = useCurrentFrame(); const pressed = f >= pressAt; const press = f >= pressAt && f < pressAt + 6;
  return <g opacity={appear(f, at)}>
    <rect width={1920} height={1080} fill="#E8ECF0" /><rect width={1920} height={90} fill="#3A3E48" /><T x={60} y={60} t="CRM · панель отдела удержания" s={36} c="#fff" a="start" w={900} />
    <g transform="translate(160,170)"><rect x={0} y={0} width={1600} height={760} rx={12} fill="#FFFFFF" stroke="#9AA6B4" strokeWidth={3} />
      {['Клиент', 'Менеджер', 'Депозит', 'Баланс на экране', ''].map((t, i) => <T key={i} x={40 + [0, 380, 700, 1000, 1400][i]} y={70} t={t} s={30} c="#5A6070" a="start" wt={800} w={360} />)}
      {[['Анна К.', 'Ника', '60 000', '74 200'], ['Сергей Н.', 'Кирилл', '25 000', pressed ? to : from], ['Игорь П.', 'Влад', '150 000', '161 000']].map((r, i) => <g key={i}>
        <rect x={20} y={110 + i * 130} width={1560} height={110} rx={8} fill={i === 1 ? '#FFF4CC' : '#F4F6FA'} />
        {r.map((t, j) => <T key={j} x={40 + [0, 380, 700, 1000][j]} y={180 + i * 130} t={t + (j >= 2 ? ' ₽' : '')} s={38} c={j === 3 && i === 1 && pressed ? '#1F7A4A' : '#14161F'} a="start" w={340} />)}
        <g transform={`translate(1420,${125 + i * 130})`}><rect x={0} y={0} width={70} height={80} rx={10} fill={i === 1 && press ? '#14704A' : '#1FA37A'} /><T x={35} y={58} t="+" s={56} c="#fff" w={60} /><rect x={86} y={0} width={70} height={80} rx={10} fill="#D7263D" /><T x={121} y={58} t="−" s={56} c="#fff" w={60} /></g></g>)}
      {pressed && <g transform={`translate(1455,${165 + 130})`}><path d="M 0 0 L 0 52 L 14 40 L 26 64 L 36 58 L 24 36 L 42 36 Z" fill="#fff" stroke="#14161F" strokeWidth={3} /></g>}
    </g>
  </g>;
};

// ---------- онлайн-банк + чужой курсор ----------
export const BankPage: React.FC<{cursor?: [number, number, number][]; fill?: number}> = ({cursor = [], fill}) => {
  const f = useCurrentFrame();
  let cx = 1500, cy = 900; for (let i = 0; i < cursor.length; i++) { const [x, y, t] = cursor[i]; const [px, py, pt] = i ? cursor[i - 1] : [1500, 900, 0]; if (f >= pt) { const k = ease(f, pt, t); cx = px + (x - px) * k; cy = py + (y - py) * k; } }
  const typed = fill !== undefined ? '1 200 000'.slice(0, Math.floor(lerp(f, fill, fill + 30, 0, 9))) : '';
  return <g>
    <rect width={1920} height={1080} fill="#F4F6F8" /><rect width={1920} height={110} fill="#1F7A4A" /><T x={60} y={72} t="Мой банк · онлайн" s={44} c="#fff" a="start" w={700} />
    <g transform="translate(100,170)"><rect x={0} y={0} width={820} height={360} rx={18} fill="#FFFFFF" stroke="#C8D2DA" strokeWidth={3} /><T x={40} y={70} t="Накопительный вклад" s={34} c="#5A6070" a="start" wt={700} w={700} /><T x={40} y={200} t="1 200 000 ₽" s={100} c="#14161F" a="start" w={740} /><T x={40} y={290} t="Кредитная карта · лимит 300 000 ₽" s={30} c="#5A6070" a="start" wt={700} w={740} /></g>
    <g transform="translate(1000,170)"><rect x={0} y={0} width={820} height={560} rx={18} fill="#FFFFFF" stroke="#C8D2DA" strokeWidth={3} /><T x={40} y={70} t="Перевод" s={40} c="#14161F" a="start" w={700} />
      {[['Получатель', fill !== undefined ? 'Карта •••• 7731' : ''], ['Сумма', typed]].map(([l, v], i) => <g key={i}><T x={40} y={150 + i * 160} t={l} s={30} c="#5A6070" a="start" wt={700} w={400} /><rect x={40} y={170 + i * 160} width={740} height={84} rx={12} fill="#F4F6FA" stroke="#9AA6B4" strokeWidth={3} /><T x={70} y={226 + i * 160} t={v || ' '} s={40} c="#14161F" a="start" w={680} /></g>)}
      <rect x={40} y={460} width={740} height={76} rx={38} fill="#1F7A4A" /><T x={410} y={512} t="Перевести" s={36} c="#fff" w={600} /></g>
    {cursor.length > 0 && <g transform={`translate(${cx},${cy})`}><path d="M 0 0 L 0 64 L 17 50 L 32 80 L 44 73 L 29 44 L 52 44 Z" fill="#FF3B3B" stroke="#fff" strokeWidth={4} /><rect x={50} y={60} width={240} height={50} rx={10} fill="#FF3B3B" /><T x={170} y={95} t="«аналитик»" s={30} c="#fff" w={220} /></g>}
  </g>;
};
/** окно программы удалённого доступа (без логотипа реальных продуктов) */
export const RemoteUI: React.FC<{at?: number; p?: number}> = ({at = 0, p = 1}) => {
  const f = useCurrentFrame();
  return <g opacity={appear(f, at)} transform="translate(960,540)"><rect x={-480} y={-300} width={960} height={600} rx={18} fill="#FFFFFF" stroke="#2A3448" strokeWidth={4} />
    <rect x={-480} y={-300} width={960} height={80} rx={18} fill="#2A3448" /><T x={0} y={-248} t="Удалённый помощник" s={36} c="#fff" w={800} />
    <g transform="translate(0,-90)"><rect x={-90} y={-60} width={180} height={120} rx={10} fill="#2F80ED" /><rect x={-70} y={-44} width={140} height={84} fill="#DCEBFF" /><path d="M 120 0 L 200 0 M 180 -16 L 200 0 L 180 16" stroke="#2A3448" strokeWidth={8} fill="none" /><path d="M -120 0 L -200 0 M -180 -16 L -200 0 L -180 16" stroke="#2A3448" strokeWidth={8} fill="none" /></g>
    <T x={0} y={60} t="Ваш ID: 482 917 335" s={44} c="#14161F" w={860} /><T x={0} y={120} t="Сообщите ID специалисту" s={30} c="#5A6070" w={860} wt={700} />
    <rect x={-380} y={180} width={760} height={30} rx={15} fill="#E8ECF0" /><rect x={-380} y={180} width={760 * p} height={30} rx={15} fill="#1FA37A" /></g>;
};

// ---------- схема настоящего брокера ----------
export const RealBroker: React.FC<{at?: number[]; acc?: number; dep?: number}> = ({at = [0, 10, 20], acc, dep}) => {
  const f = useCurrentFrame();
  const box = (x: number, t: string, sub: string, c: string, a: number) => f >= a && <g opacity={appear(f, a)} transform={`translate(${x},460)`}><rect x={-230} y={-130} width={460} height={260} rx={20} fill="#1E2A44" stroke={c} strokeWidth={6} /><T x={0} y={-20} t={t} s={56} c={c} w={420} /><T x={0} y={50} t={sub} s={30} c={P.cream} w={420} wt={700} /></g>;
  return <g>
    {box(330, 'ВЫ', 'решаете сами', P.cream, at[0])}
    {box(960, 'БРОКЕР', 'лицензия Банка России', P.amber, at[1])}
    {box(1590, 'БИРЖА', 'например, Мосбиржа', P.teal, at[2])}
    {[[560, 730, at[1]], [1190, 1360, at[2]]].map(([a, b, t], i) => f >= t && <g key={i} opacity={appear(f, t)}><line x1={a} y1={440} x2={b} y2={440} stroke={P.cream} strokeWidth={8} /><path d={`M ${b} 440 l -22 -16 l 0 32 Z`} fill={P.cream} /><line x1={b} y1={490} x2={a} y2={490} stroke={P.money} strokeWidth={8} /><path d={`M ${a} 490 l 22 -16 l 0 32 Z`} fill={P.money} /></g>)}
    {acc !== undefined && f >= acc && <g opacity={appear(f, acc)} transform="translate(960,760)"><path d="M 0 -70 L 60 -46 Q 60 30 0 70 Q -60 30 -60 -46 Z" fill={P.money} /><path d="M -24 0 l 16 18 l 32 -36" stroke="#fff" strokeWidth={9} fill="none" /><T x={0} y={130} t="ваши деньги — на отдельном счёте" s={36} c={P.cream} w={800} /></g>}
    {dep !== undefined && f >= dep && <g opacity={appear(f, dep)} transform="translate(1590,760)"><rect x={-150} y={-70} width={300} height={140} rx={10} fill="#F4F0E6" />{[0, 1, 2].map((k) => <rect key={k} x={-120} y={-44 + k * 34} width={240} height={14} rx={6} fill="#9AA6B4" />)}<rect x={-120} y={-44 + 34} width={240} height={14} rx={6} fill={P.amber} /><T x={0} y={130} t="депозитарий: акции на ваше имя" s={32} c={P.cream} w={600} /></g>}
  </g>;
};
/** сравнение: настоящий / лжеброкер */
export const Compare: React.FC<{rows: [string, string][]; at?: number[]}> = ({rows, at = []}) => {
  const f = useCurrentFrame();
  return <g><g transform="translate(500,190)"><rect x={-400} y={-60} width={800} height={110} rx={14} fill={P.money} /><T x={0} y={18} t="НАСТОЯЩИЙ БРОКЕР" s={50} c="#fff" w={740} /></g>
    <g transform="translate(1420,190)"><rect x={-400} y={-60} width={800} height={110} rx={14} fill={P.red} /><T x={0} y={18} t="ЛЖЕБРОКЕР" s={50} c="#fff" w={740} /></g>
    {rows.map(([a, b], i) => f >= (at[i] ?? 0) && <g key={i} opacity={appear(f, at[i] ?? 0)}>
      <rect x={110} y={300 + i * 170} width={780} height={140} rx={14} fill="#1E2A44" /><T x={500} y={386 + i * 170} t={'✓  ' + a} s={42} c={P.cream} w={720} />
      <rect x={1030} y={300 + i * 170} width={780} height={140} rx={14} fill="#3A1A22" /><T x={1420} y={386 + i * 170} t={'✗  ' + b} s={42} c="#FFD0D0" w={720} /></g>)}</g>;
};

// ---------- рычаг 1:100 ----------
export const Leverage: React.FC<{at?: number; loss?: number}> = ({at = 0, loss}) => {
  const f = useCurrentFrame(); const g = ease(f, at + 10, at + 40); const l = loss !== undefined ? ease(f, loss, loss + 25) : 0;
  return <g opacity={appear(f, at)}>
    <g transform="translate(480,560)"><circle r={110} fill={P.gold} stroke="#8A6A2A" strokeWidth={8} /><T x={0} y={34} t="1 ₽" s={90} c="#5A3A10" w={180} /><T x={0} y={200} t="вы ставите" s={40} c={P.cream} w={400} /></g>
    <T x={880} y={580} t="×100" s={120} c={P.amber} w={300} />
    <g transform="translate(1420,780)"><rect x={-180} y={-430 * g} width={360} height={430 * g} rx={10} fill={l > 0.5 ? P.coral : P.money} opacity={0.9} /><T x={0} y={-430 * g - 30} t="100 ₽" s={70} c={P.cream} w={300} /><T x={0} y={80} t="сделка идёт как на" s={36} c={P.cream} w={500} /></g>
    {loss !== undefined && f >= loss && <g opacity={l}><T x={960} y={170} t="убыток тоже ×100" s={70} c={P.coral} w={1200} /></g>}
  </g>;
};
/** CFD: спор с компанией, которая сама рисует цену */
export const CfdBet: React.FC<{at?: number; rig?: number}> = ({at = 0, rig}) => {
  const f = useCurrentFrame(); const r = rig !== undefined ? ease(f, rig, rig + 40) : 0;
  const pts = Array.from({length: 30}).map((_, i) => 500 - Math.sin(i * 0.5) * 60 - i * 4 + (i > 15 ? r * (i - 15) * 22 : 0));
  return <g opacity={appear(f, at)}>
    <rect x={460} y={200} width={1000} height={560} rx={16} fill="#111B30" stroke={P.mist} strokeWidth={3} />
    <path d={'M ' + pts.map((p, i) => `${500 + i * 31} ${p}`).join(' L ')} stroke={r > 0.3 ? P.coral : P.money} strokeWidth={7} fill="none" />
    {r > 0 && <g transform={`translate(${500 + 29 * 31},${pts[29]})`}><path d="M 0 0 L 40 -70 L 56 -60 L 16 10 Z" fill={P.amber} /><path d="M 0 0 L 16 10 L -4 18 Z" fill="#14161F" /><T x={140} y={-80} t="компания" s={34} c={P.amber} w={260} /></g>}
    <T x={960} y={850} t="вы не покупаете нефть — вы спорите с компанией о цене" s={42} c={P.cream} w={1500} />
  </g>;
};

// ---------- лестница сумм ----------
export const Ladder: React.FC<{items: [string, string][]; at?: number[]; x?: number; base?: number}> = ({items, at = [], x = 360, base = 900}) => {
  const f = useCurrentFrame();
  return <g>{items.map(([v, t], i) => { const a = at[i] ?? 0; if (f < a) return null; const k = ease(f, a, a + 14); const h = 140 + i * 150; const xx = x + i * 330;
    return <g key={i} opacity={k}><rect x={xx - 130} y={base - h * k} width={260} height={h * k} rx={10} fill={i === items.length - 1 ? P.coral : P.navy2} stroke={P.cream} strokeWidth={3} />
      <T x={xx} y={base - h * k - 30} t={v} s={48} c={i === items.length - 1 ? P.coral : P.amber} w={300} /><T x={xx} y={base + 56} t={t} s={30} c={P.cream} w={300} wt={700} /></g>; })}</g>;
};

// ---------- конвейер ролей ----------
export const ROLES: [string, string][] = [['реклама', '📣'], ['оператор', '🎧'], ['«аналитик»', '📈'], ['«старший»', '👔'], ['«финотдел»', '🧾'], ['«юристы»', '⚖️']];
export const Conveyor: React.FC<{hi?: number; at?: number[]; y?: number}> = ({hi = -1, at = [], y = 540}) => {
  const f = useCurrentFrame(); const belt = (f * 3) % 60;
  return <g transform={`translate(0,${y})`}>
    <rect x={80} y={110} width={1760} height={40} rx={20} fill="#2A3040" />{Array.from({length: 32}).map((_, i) => <rect key={i} x={80 + ((i * 60 + belt) % 1760)} y={118} width={30} height={24} rx={4} fill="#3A4258" />)}
    {ROLES.map(([t, e], i) => { const a = at[i] ?? 0; if (f < a) return null; const x = 230 + i * 292; const on = i === hi;
      return <g key={i} opacity={appear(f, a)} transform={`translate(${x},0)`}><rect x={-130} y={-120} width={260} height={210} rx={18} fill={on ? P.coral : '#1E2A44'} stroke={on ? '#fff' : P.amber} strokeWidth={on ? 6 : 3} />
        <text x={0} y={-20} textAnchor="middle" fontSize={70}>{e}</text><T x={0} y={60} t={t} s={36} c={on ? '#fff' : P.cream} w={230} />
        {i < ROLES.length - 1 && <path d="M 140 -10 l 22 0 m -10 -12 l 12 12 l -12 12" stroke={P.amber} strokeWidth={6} fill="none" />}</g>; })}
  </g>;
};

// ---------- скрипт разговора ----------
export const Script: React.FC<{items: [string, string][]; at?: number[]; x?: number; y?: number; w?: number}> = ({items, at = [], x = 960, y = 200, w = 1500}) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y})`}><rect x={-w / 2} y={-110} width={w} height={items.length * 200 + 150} rx={14} fill="#FBF6EC" stroke="#8A7A66" strokeWidth={4} /><T x={0} y={-40} t="СКРИПТ · работа с возражениями" s={44} c="#14161F" w={w - 100} />
    {items.map(([q, a], i) => f >= (at[i] ?? 0) && <g key={i} opacity={appear(f, at[i] ?? 0)} transform={`translate(0,${40 + i * 200})`}>
      <rect x={-w / 2 + 40} y={0} width={w * 0.38} height={140} rx={12} fill="#E8EEF6" /><T x={-w / 2 + 40 + w * 0.19} y={60} t="Клиент:" s={28} c="#5A6070" w={w * 0.34} wt={700} /><T x={-w / 2 + 40 + w * 0.19} y={108} t={q} s={38} c="#14161F" w={w * 0.34} />
      <path d={`M ${-w / 2 + 60 + w * 0.38} 70 l 60 0 m -18 -16 l 18 16 l -18 16`} stroke="#C8102E" strokeWidth={6} fill="none" />
      <rect x={-w / 2 + 140 + w * 0.38} y={0} width={w * 0.62 - 180} height={140} rx={12} fill="#FFE8E4" /><T x={-w / 2 + 140 + w * 0.38 + (w * 0.62 - 180) / 2} y={60} t="Ответ:" s={28} c="#C8102E" w={w * 0.5} wt={700} /><T x={-w / 2 + 140 + w * 0.38 + (w * 0.62 - 180) / 2} y={108} t={a} s={38} c="#14161F" w={w * 0.6 - 220} /></g>)}</g>;
};

// ---------- утечка: папки и таблица ----------
export const Leak: React.FC<{at?: number}> = ({at = 0}) => {
  const f = useCurrentFrame();
  return <g><rect width={1920} height={1080} fill="#0B1222" />
    {Array.from({length: 24}).map((_, i) => { const a = at + i * 2; if (f < a) return null; const x = 160 + (i % 6) * 280, y = 220 + Math.floor(i / 6) * 190;
      return <g key={i} opacity={appear(f, a)} transform={`translate(${x},${y})`}><path d="M -90 -50 L -30 -50 L -16 -66 L 90 -66 L 90 60 L -90 60 Z" fill={['#E8B84A', '#4A90C8', '#5DBB63', '#E8B84A'][i % 4]} /><T x={0} y={110} t={['calls_2024', 'scripts', 'clients.xlsx', 'deposits', 'leads_RU', 'audio'][i % 6]} s={24} c={P.mist} w={180} wt={700} /></g>; })}
    <g transform="translate(960,1010)"><rect x={-260} y={-44} width={520} height={70} rx={10} fill="#FF3B3B" /><T x={0} y={6} t="≈ 1,9 ТБ данных" s={40} c="#fff" w={480} /></g></g>;
};
export const ClientTable: React.FC<{rows: [string, string, string][]; at?: number[]}> = ({rows, at = []}) => {
  const f = useCurrentFrame();
  return <g transform="translate(960,560)"><rect x={-800} y={-340} width={1600} height={680} rx={12} fill="#FFFFFF" stroke="#2A3448" strokeWidth={4} /><rect x={-800} y={-340} width={1600} height={80} rx={12} fill="#2A3448" />
    {['клиент', 'депозит', 'заметка менеджера'].map((t, i) => <T key={i} x={-760 + [0, 380, 700][i]} y={-286} t={t} s={30} c="#fff" a="start" w={500} wt={800} />)}
    {rows.map(([a, b, c], i) => f >= (at[i] ?? 0) && <g key={i} opacity={appear(f, at[i] ?? 0)}><rect x={-790} y={-250 + i * 140} width={1580} height={124} fill={i % 2 ? '#F4F6FA' : '#FFFFFF'} />
      <T x={-760} y={-174 + i * 140} t={a} s={36} c="#14161F" a="start" w={360} /><T x={-380} y={-174 + i * 140} t={b} s={36} c="#14161F" a="start" w={300} />
      <rect x={-70} y={-226 + i * 140} width={840} height={76} rx={6} fill="#FFE36A" transform={`rotate(-1 ${350} ${-188 + i * 140})`} /><T x={-50} y={-174 + i * 140} t={c} s={38} c="#C8102E" a="start" w={800} /></g>)}</g>;
};

// ---------- справочник ЦБ / предупредительный список / поиск ----------
export const CbrUI: React.FC<{mode: 'registry' | 'warn'; q?: string; at?: number; resAt?: number}> = ({mode, q = 'ARVENTA', at = 0, resAt = 40}) => {
  const f = useCurrentFrame(); const typed = q.slice(0, Math.floor(lerp(f, at, at + 24, 0, q.length))); const res = f >= resAt;
  return <g><rect width={1920} height={1080} fill="#F2F4F7" /><rect width={1920} height={120} fill="#1E3A6A" />
    <circle cx={90} cy={60} r={34} fill="none" stroke="#fff" strokeWidth={5} /><T x={90} y={72} t="ЦБ" s={30} c="#fff" w={60} /><T x={150} y={76} t="Банк России · cbr.ru" s={44} c="#fff" a="start" w={800} />
    <T x={120} y={230} t={mode === 'registry' ? 'Справочник участников финансового рынка' : 'Список компаний с признаками нелегальной деятельности'} s={50} c="#14161F" a="start" w={1680} />
    <rect x={120} y={290} width={1300} height={100} rx={12} fill="#fff" stroke="#9AA6B4" strokeWidth={3} /><T x={160} y={358} t={typed || ' '} s={48} c="#14161F" a="start" w={1200} />
    <rect x={1450} y={290} width={350} height={100} rx={12} fill="#1E3A6A" /><T x={1625} y={356} t="Найти" s={44} c="#fff" w={300} />
    {res && (mode === 'registry'
      ? <g opacity={appear(f, resAt)} transform="translate(960,640)"><rect x={-700} y={-150} width={1400} height={300} rx={16} fill="#fff" stroke="#D7263D" strokeWidth={5} /><T x={0} y={-20} t="По вашему запросу ничего не найдено" s={56} c="#D7263D" w={1300} /><T x={0} y={70} t="= у компании нет лицензии Банка России" s={44} c="#14161F" w={1300} /></g>
      : <g opacity={appear(f, resAt)} transform="translate(960,640)"><rect x={-700} y={-150} width={1400} height={300} rx={16} fill="#FFF0F0" stroke="#D7263D" strokeWidth={5} /><T x={0} y={-30} t={`${BROKER} · arventa-capital.com`} s={52} c="#14161F" w={1300} /><T x={0} y={60} t="признаки нелегального профучастника" s={44} c="#D7263D" w={1300} /></g>)}
  </g>;
};
export const SearchUI: React.FC<{at?: number; resAt?: number}> = ({at = 0, resAt = 40}) => {
  const f = useCurrentFrame(); const q = 'ARVENTA CAPITAL мошенники'; const typed = q.slice(0, Math.floor(lerp(f, at, at + 30, 0, q.length)));
  const R: [string, string][] = [['ARVENTA CAPITAL — отзывы: «не выводят деньги»', 'форум · 214 сообщений'], ['Развод от «личного менеджера» ARVENTA', 'отзывы · 4 дня назад'], ['ARVENTA CAPITAL: как вернуть? Осторожно, «юристы»', 'блог · 2 недели назад']];
  return <g><rect width={1920} height={1080} fill="#FFFFFF" /><rect x={200} y={120} width={1520} height={110} rx={55} fill="#fff" stroke="#C8CED8" strokeWidth={4} /><T x={270} y={194} t={typed || ' '} s={48} c="#14161F" a="start" w={1300} />
    <circle cx={1650} cy={175} r={26} fill="none" stroke="#2F80ED" strokeWidth={7} /><line x1={1668} y1={193} x2={1690} y2={215} stroke="#2F80ED" strokeWidth={7} />
    {f >= resAt && R.map(([a, b], i) => <g key={i} opacity={appear(f, resAt + i * 8)}><T x={220} y={340 + i * 200} t={a} s={46} c="#1A3EB8" a="start" w={1500} /><T x={220} y={396 + i * 200} t={b} s={32} c="#1F7A4A" a="start" w={1200} wt={700} /></g>)}</g>;
};

// ---------- реальный брокер: приложение (телефон) ----------
export const RealApp: React.FC<{at?: number}> = ({at = 0}) => {
  const f = useCurrentFrame();
  return <g opacity={appear(f, at)}><rect x={-148} y={-316} width={296} height={632} fill="#F4F6FA" /><rect x={-148} y={-316} width={296} height={86} fill="#2A3448" /><text x={-128} y={-250} fontFamily={FONT} fontWeight={900} fontSize={22} fill="#fff">Брокерский счёт</text>
    <text x={-128} y={-190} fontFamily={FONT} fontWeight={800} fontSize={15} fill="#5A6070">на ваше имя · лицензия ЦБ</text>
    {['Акции', 'Облигации', 'Фонды'].map((t, i) => <g key={i}><rect x={-128} y={-160 + i * 80} width={256} height={64} rx={10} fill="#fff" stroke="#D8DEE6" strokeWidth={2} /><text x={-110} y={-120 + i * 80} fontFamily={FONT} fontWeight={800} fontSize={20} fill="#14161F">{t}</text></g>)}
    <rect x={-128} y={120} width={120} height={60} rx={10} fill="#1FA37A" /><text x={-68} y={158} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill="#fff">Купить</text>
    <rect x={8} y={120} width={120} height={60} rx={10} fill="#D7263D" /><text x={68} y={158} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill="#fff">Продать</text>
    <text x={0} y={240} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={15} fill="#5A6070">никто не звонит и не торопит</text></g>;
};
/** входящий звонок с подписью роли */
export const CallerUI: React.FC<{name: string; role?: string; c?: string; timer?: boolean}> = ({name, role, c = '#1A2238', timer}) => {
  const f = useCurrentFrame(); const sec = Math.floor(f / 30);
  return <g><rect x={-148} y={-316} width={296} height={632} fill={c} /><circle cx={0} cy={-150} r={56} fill="#3A4560" /><circle cx={0} cy={-166} r={22} fill="#C8D2E8" /><path d="M -36 -110 Q 0 -150 36 -110" fill="#C8D2E8" />
    <text x={0} y={-50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fitT(name, 260, 26)} fill="#fff">{name}</text>
    {role && <text x={0} y={-18} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={fitT(role, 260, 17)} fill="#C8D2E8">{role}</text>}
    <text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={17} fill="#3DDC84">{timer ? `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}` : 'входящий вызов…'}</text>
    <circle cx={-70} cy={230} r={34} fill="#D7263D" /><circle cx={70} cy={230} r={34} fill="#1FA37A" /></g>;
};

// ---------- иконки для карточек правил ----------
const IC: Record<string, (c: string) => React.ReactNode> = {
  phone: (c) => <g><rect x={-34} y={-60} width={68} height={120} rx={12} fill="none" stroke={c} strokeWidth={8} /><circle cx={0} cy={44} r={6} fill={c} /><path d="M 50 -50 l 30 -20 M 54 -20 l 34 0" stroke={P.coral} strokeWidth={8} /></g>,
  screen: (c) => <g><rect x={-66} y={-50} width={132} height={88} rx={6} fill="none" stroke={c} strokeWidth={8} /><path d="M -20 60 L 20 60 M 0 38 L 0 60" stroke={c} strokeWidth={8} /><path d="M -16 -6 L -16 -20 Q -16 -36 0 -36 Q 16 -36 16 -20 L 16 -6" stroke={c} strokeWidth={6} fill="none" /><rect x={-22} y={-8} width={44} height={32} rx={4} fill={c} /></g>,
  bankx: (c) => <g><path d="M -64 -20 L 0 -60 L 64 -20 Z" fill={c} />{[-44, -14, 16, 46].map((x) => <rect key={x} x={x - 6} y={-14} width={12} height={56} fill={c} />)}<rect x={-66} y={44} width={132} height={12} fill={c} /><path d="M -70 -70 L 70 70 M 70 -70 L -70 70" stroke={P.coral} strokeWidth={10} /></g>,
  wallet: (c) => <g><rect x={-66} y={-40} width={132} height={90} rx={12} fill="none" stroke={c} strokeWidth={8} /><rect x={20} y={-6} width={46} height={30} rx={6} fill={c} /><path d="M -50 -40 L 30 -70 L 40 -40" stroke={c} strokeWidth={8} fill="none" /></g>,
  lens: (c) => <g><circle cx={-12} cy={-12} r={40} fill="none" stroke={c} strokeWidth={10} /><path d="M 18 18 L 60 60" stroke={c} strokeWidth={14} strokeLinecap="round" /></g>,
  stop: (c) => <g><path d="M -26 -62 L 26 -62 L 62 -26 L 62 26 L 26 62 L -26 62 L -62 26 L -62 -26 Z" fill={P.coral} /><rect x={-36} y={-10} width={72} height={20} fill="#fff" /></g>,
  police: (c) => <g><path d="M 0 -66 L 56 -44 Q 56 30 0 66 Q -56 30 -56 -44 Z" fill="none" stroke={c} strokeWidth={8} /><path d="M 0 -26 l 8 18 l 20 2 l -15 13 l 5 20 l -18 -10 l -18 10 l 5 -20 l -15 -13 l 20 -2 Z" fill={c} /></g>,
  key: (c) => <g><circle cx={-30} cy={0} r={30} fill="none" stroke={c} strokeWidth={10} /><path d="M 0 0 L 70 0 M 50 0 L 50 24 M 66 0 L 66 18" stroke={c} strokeWidth={10} /></g>,
  talk: (c) => <g><path d="M -60 -50 L 60 -50 L 60 20 L -10 20 L -40 50 L -36 20 L -60 20 Z" fill="none" stroke={c} strokeWidth={8} /><circle cx={-24} cy={-14} r={7} fill={c} /><circle cx={0} cy={-14} r={7} fill={c} /><circle cx={24} cy={-14} r={7} fill={c} /></g>,
};
export const Icon7: React.FC<{k: string; x?: number; y?: number; s?: number; c?: string}> = ({k, x = 0, y = 0, s = 1, c = P.cream}) => <g transform={`translate(${x},${y}) scale(${s})`}>{IC[k](c)}</g>;

// ---------- таймер «3 минуты» ----------
export const Timer3: React.FC<{x?: number; y?: number; at?: number; stopAt?: number; s?: number}> = ({x = 1700, y = 170, at = 0, stopAt, s = 1}) => {
  const f = useCurrentFrame(); const el = Math.max(0, Math.min((stopAt ?? 99999), f) - at); const left = Math.max(0, 180 - Math.floor(el / 30 * 6));
  return <g transform={`translate(${x},${y}) scale(${s})`}><circle r={100} fill="#14161F" stroke={P.amber} strokeWidth={8} /><path d={`M 0 0 L 0 -86 A 86 86 0 ${left < 90 ? 0 : 1} 1 ${Math.sin(left / 180 * Math.PI * 2) * 86} ${-Math.cos(left / 180 * Math.PI * 2) * 86} Z`} fill={P.amber} opacity={0.35} />
    <T x={0} y={18} t={`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`} s={54} c={P.cream} w={170} /></g>;
};

export {wrap};
