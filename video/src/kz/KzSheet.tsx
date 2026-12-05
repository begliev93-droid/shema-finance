import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {loadFonts} from '../lib/fonts';
import {Defs, Toon, Head, Hand, Expr, Gesture} from './toon';
import {CAST, SKIN} from './cast';
import {Props} from './props';

const F = '"Rubik", sans-serif';
const BG = '#F5EEDC', INK = '#0F1B2D', TEAL = '#14B8A6', OR = '#FF7A1A';
const Title: React.FC<{t: string; sub?: string}> = ({t, sub}) => <g>
  <text x={60} y={84} fontFamily={F} fontWeight={900} fontSize={54} fill={INK}>{t}</text>
  {sub && <text x={62} y={126} fontFamily={F} fontWeight={800} fontSize={26} fill="#5A6478">{sub}</text>}
  <g transform="translate(1690,70)"><rect x={0} y={-40} width={180} height={64} rx={14} fill={INK} /><text x={90} y={6} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#FFF">ЕГЕР<tspan fill={OR}>?</tspan></text></g>
</g>;

// 0: кейіпкерлер тізімі
const Lineup: React.FC = () => {
  const ids = ['egerbek', 'erlan', 'dina', 'kulan', 'bauyrzhan', 'asel', 'nurlan', 'aigerim'];
  const ex: Expr[] = ['happy', 'neutral', 'neutral', 'neutral', 'suspicious', 'worried', 'neutral', 'happy'];
  return <g>
    <Title t="Кейіпкерлер · kz01 «Несиелер кешірілсе»" sub="Үлкен бас, қарапайым дене · шынайы бет-әлпет пен қол" />
    <rect x={0} y={930} width={1920} height={150} fill="#E6DCC4" />
    {ids.map((id, i) => [id, i] as const).reverse().map(([id, i]) => { const c = CAST[id]; const x = 130 + i * 237;
      return <g key={id}><Toon L={c.L} x={x} y={930} s={0.68} expr={ex[i]} pose={id === 'egerbek' ? {la: 150, le: 20, lg: 'wave'} : id === 'bauyrzhan' ? {ra: 20, re: 70, rg: 'fist', la: 20, le: 70, lg: 'fist'} : id === 'asel' ? {la: 10, le: 95, lg: 'hold', lItem: 'book'} : {}} />
        <text x={x} y={985} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={27} fill={INK}>{c.name}</text>
        <text x={x} y={1018} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={18} fill="#5A6478">{c.role}</text></g>; })}
  </g>;
};
// 1: мимика
const Faces: React.FC = () => {
  const rows = ['erlan', 'kulan', 'dina'];
  const ex: [Expr, string][] = [['neutral', 'бейтарап'], ['happy', 'қуаныш'], ['shock', 'шошу'], ['worried', 'алаңдау'], ['sad', 'мұң'], ['angry', 'ашу'], ['suspicious', 'күдік'], ['cry', 'жылау']];
  return <g><Title t="Бет мимикасы" sub="Қабақ, қас, ерін, әжім — нақты адамның эмоциясындай" />
    {rows.map((id, r) => ex.map(([e, t], i) => { const x = 140 + i * 230, y = 300 + r * 290;
      return <g key={id + e}><g transform={`translate(${x},${y}) scale(0.62)`}><Head L={CAST[id].L} expr={e} gaze={e === 'suspicious' ? -0.6 : 0} /></g>
        {r === 2 && <text x={x} y={y + 160} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={24} fill={INK}>{t}</text>}</g>; }))}
    {rows.map((id, r) => <text key={id} x={20} y={300 + r * 290 - 120} fontFamily={F} fontWeight={900} fontSize={20} fill={TEAL}>{CAST[id].name}</text>)}
  </g>;
};
// 2: қолдар
const Hands: React.FC = () => {
  const g: [Gesture, string, number][] = [['open', 'ашық алақан', 180], ['wave', 'сәлем', 160], ['point', 'нұсқау', 120], ['thumbsUp', 'бәрекелді', 0], ['fist', 'жұдырық', 180], ['count3', 'үш', 180], ['hold', 'телефон ұстау', 180], ['relaxed', 'еркін', 0]];
  return <g><Title t="Қолдар" sub="Бес саусақ, буындар, тырнақтар · әр ым-ишараның өз пішіні" />
    {g.map(([k, t, rot], i) => { const x = 170 + (i % 4) * 450, y = 300 + Math.floor(i / 4) * 390;
      return <g key={k}><circle cx={x} cy={y + 20} r={150} fill="#EADFC6" />
        <g transform={`translate(${x},${y + 20}) rotate(${rot}) translate(0,-60) scale(2.1)`}><Hand g={k} skin={i % 2 ? SKIN.warm : SKIN.light} item={k === 'hold' ? 'phone' : undefined} /></g>
        <text x={x} y={y + 210} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={28} fill={INK}>{t}</text></g>; })}
  </g>;
};
// 4: кадр үлгісі
const Sample: React.FC = () => <g>
  <rect width={1920} height={1080} fill="#1B2440" />
  <rect x={1180} y={120} width={420} height={360} rx={8} fill="#2E4A7A" stroke="#0F1B2D" strokeWidth={10} /><path d="M1390,120 v360 M1180,300 h420" stroke="#0F1B2D" strokeWidth={8} />
  <circle cx={1480} cy={200} r={40} fill="#F6E7B4" opacity={0.85} />
  <rect x={0} y={700} width={1920} height={380} fill="#3A3330" /><rect x={0} y={690} width={1920} height={24} fill="#5A4B44" />
  <rect x={200} y={560} width={760} height={30} rx={6} fill="#8A6A4E" /><rect x={240} y={590} width={24} height={200} fill="#6A503A" /><rect x={900} y={590} width={24} height={200} fill="#6A503A" />
  <radialGradient id="glow"><stop offset="0" stopColor="#7CFFC7" stopOpacity={0.5} /><stop offset="1" stopColor="#7CFFC7" stopOpacity={0} /></radialGradient>
  <Toon L={CAST.erlan.L} x={760} y={1060} s={0.95} expr="shock" pose={{ra: 40, re: -120, rg: 'hold', rItem: 'phone', la: 10, le: 12}} gaze={-0.6} />
  <Toon L={CAST.dina.L} x={1300} y={1060} s={0.9} expr="suspicious" pose={{la: 15, le: 100, lg: 'relaxed', ra: 14, re: 150, rg: 'relaxed'}} gaze={-0.8} />
  <g transform="translate(40,40)"><rect width={230} height={84} rx={14} fill={TEAL} /><text x={115} y={55} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={38} fill="#FFF">КҮН 1/7</text></g>
  <g transform="translate(1690,40)"><rect width={190} height={70} rx={14} fill={INK} stroke="#FFF" strokeWidth={3} /><text x={95} y={50} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={42} fill="#FFF">ЕГЕР<tspan fill={OR}>?</tspan></text></g>
  <g transform="translate(40,150)"><rect width={400} height={110} rx={14} fill="#0F1B2DCC" stroke="#2BB673" strokeWidth={4} /><text x={24} y={40} fontFamily={F} fontWeight={800} fontSize={22} fill="#A9B4C7">ЕРЛАННЫҢ ҚАРЫЗЫ</text>
    <text x={24} y={90} fontFamily={F} fontWeight={900} fontSize={44} fill="#FF6B6B" textDecoration="line-through">4 230 000 ₸</text><text x={330} y={92} fontFamily={F} fontWeight={900} fontSize={48} fill="#2BB673">0</text></g>
  <g transform="translate(960,980)"><rect x={-430} y={-44} width={860} height={72} rx={14} fill="#0F1B2DE6" /><text x={0} y={6} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#FFF">«Сіздің қарызыңыз — <tspan fill="#2BB673">0 ₸</tspan>»</text></g>
  <text x={1880} y={1060} textAnchor="end" fontFamily={F} fontWeight={800} fontSize={20} fill="#FFFFFF88">кадр үлгісі · 1-күн, таңғы 6:00</text>
</g>;

export const KzSheet: React.FC = () => { loadFonts(); const f = useCurrentFrame();
  return <AbsoluteFill style={{background: BG}}><svg width={1920} height={1080} viewBox="0 0 1920 1080"><Defs />
    {f === 0 && <Lineup />}{f === 1 && <Faces />}{f === 2 && <Hands />}{f === 3 && <g><Title t="Заттар мен белгілер" sub="Сюжеттегі негізгі объектілер · HUD · ФАКТ / БОЛЖАМ" /><Props /></g>}{f === 4 && <Sample />}
  </svg></AbsoluteFill>; };
