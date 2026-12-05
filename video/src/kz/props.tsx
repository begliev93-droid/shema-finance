import React from 'react';
// kz01 реквизиті. Әр зат (0,0) ортасында, ~300×240 аймақта.
const F = '"Rubik", sans-serif'; const INK = '#1B1D29'; const S = 5;
const Hand = {fontFamily: '"Comic Sans MS", "Rubik", cursive', fontWeight: 800} as const;

export const Sandyq: React.FC = () => <g>
  <path d="M-150,-40 Q0,-130 150,-40 L150,-20 L-150,-20Z" fill="#8A4A24" stroke={INK} strokeWidth={S} />
  <rect x={-150} y={-20} width={300} height={140} rx={6} fill="#A0582C" stroke={INK} strokeWidth={S} />
  {[-110, 110].map((x) => <rect key={x} x={x - 12} y={-84} width={24} height={204} fill="#D8B45A" stroke={INK} strokeWidth={3} />)}
  <path d="M-80,40 q20,-30 40,0 q20,30 40,0 q20,-30 40,0 q20,30 40,0" stroke="#E9C86A" strokeWidth={6} fill="none" />
  <path d="M-60,80 c-20,-20 0,-36 14,-20 c14,-16 34,0 14,20 M60,80 c-20,-20 0,-36 14,-20 c14,-16 34,0 14,20" stroke="#E9C86A" strokeWidth={5} fill="none" />
  <rect x={-18} y={-10} width={36} height={40} rx={4} fill="#D8B45A" stroke={INK} strokeWidth={3} /><circle cx={0} cy={6} r={5} fill={INK} />
  <rect x={-150} y={-20} width={300} height={140} fill="url(#kzShade)" />
</g>;
export const Notebook: React.FC = () => <g transform="rotate(-4)">
  <rect x={-160} y={-110} width={320} height={220} rx={8} fill="#2F5DA8" stroke={INK} strokeWidth={S} />
  <rect x={-150} y={-102} width={146} height={204} fill="#F6F0DF" /><rect x={4} y={-102} width={146} height={204} fill="#FBF6E8" />
  <path d="M0,-102 v204" stroke="#8A8270" strokeWidth={3} />
  {[...Array(8)].map((_, i) => <path key={i} d={`M-146,${-72 + i * 22} h292`} stroke="#B8C8E6" strokeWidth={1.5} />)}
  <text x={-140} y={-80} fontSize={18} fill="#2A3A7A" {...Hand}>1996</text>
  {['Бауыржан әкесі — 3 қап ұн', 'Нұрғали — 20 000', 'Сәуле — 2 кг ет', 'Мұрат — 5 000'].map((t, i) => <g key={i}>
    <text x={-142} y={-56 + i * 44} fontSize={12} fill="#2A3A7A" {...Hand}>{t}</text>
    <text x={30} y={-56 + i * 44} fontSize={14} fill="#2A3A7A" {...Hand}>қайтарды</text>
    <path d={`M122,${-64 + i * 44} l8,9 l16,-18`} stroke="#C0392B" strokeWidth={4} fill="none" /></g>)}
</g>;
export const PhoneNote: React.FC = () => <g>
  <rect x={-95} y={-160} width={190} height={320} rx={28} fill="#1E2230" stroke={INK} strokeWidth={S} />
  <rect x={-82} y={-146} width={164} height={292} rx={18} fill="#22324F" /><rect x={-26} y={-140} width={52} height={12} rx={6} fill="#1E2230" />
  <text x={0} y={-92} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={36} fill="#FFF">06:00</text>
  <rect x={-74} y={-60} width={148} height={84} rx={12} fill="#FFFFFFEE" /><rect x={-66} y={-52} width={22} height={22} rx={5} fill="#14B8A6" />
  <text x={-38} y={-35} fontFamily={F} fontWeight={800} fontSize={13} fill="#555">БАНК · қазір</text>
  <text x={-64} y={-8} fontFamily={F} fontWeight={800} fontSize={14} fill={INK}>Сіздің қарызыңыз:</text>
  <text x={-64} y={16} fontFamily={F} fontWeight={900} fontSize={22} fill="#1E9E5A">0 ₸</text>
</g>;
export const BankBook: React.FC = () => <g transform="rotate(5)">
  <rect x={-120} y={-80} width={240} height={160} rx={6} fill="#7A2430" stroke={INK} strokeWidth={S} />
  <rect x={-112} y={-72} width={224} height={144} rx={4} fill="#F4EEDC" />
  <text x={-100} y={-44} fontFamily={F} fontWeight={800} fontSize={15} fill="#555">ДЕПОЗИТ · Күлән Ж.</text>
  <path d="M-100,-30 h200 M-100,0 h200 M-100,30 h200" stroke="#D8CDB2" strokeWidth={2} />
  <text x={100} y={56} textAnchor="end" fontFamily={F} fontWeight={900} fontSize={30} fill="#1B3A6B">1 850 000 ₸</text>
  <g transform="translate(70,-40) rotate(-14)"><rect x={-44} y={-16} width={88} height={30} rx={4} fill="none" stroke="#C0392B" strokeWidth={3} /><text x={0} y={6} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={15} fill="#C0392B">өлімдік</text></g>
</g>;
export const Atm: React.FC = () => <g>
  <rect x={-110} y={-140} width={220} height={280} rx={14} fill="#C9CFD8" stroke={INK} strokeWidth={S} />
  <rect x={-86} y={-116} width={172} height={110} rx={6} fill="#0F1B2D" />
  <text x={0} y={-70} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={17} fill="#FF6B6B">Уақытша</text>
  <text x={0} y={-46} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={17} fill="#FF6B6B">қолжетімсіз</text>
  {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-60 + c * 40} y={12 + r * 30} width={30} height={22} rx={4} fill="#8C95A3" />))}
  <rect x={-70} y={110} width={140} height={10} rx={4} fill="#1B1D29" />
</g>;
export const ThermosCup: React.FC = () => <g>
  <rect x={-110} y={-130} width={80} height={240} rx={22} fill="#C0392B" stroke={INK} strokeWidth={S} /><rect x={-116} y={-150} width={92} height={34} rx={10} fill="#8E2A20" stroke={INK} strokeWidth={S} />
  <path d="M-106,-60 h72 M-106,40 h72" stroke="#E2B44A" strokeWidth={8} />
  <path d="M10,40 Q10,110 70,110 Q130,110 130,40Z" fill="#FFFFFF" stroke={INK} strokeWidth={S} /><path d="M14,58 Q70,70 126,58" stroke="#2F6FD1" strokeWidth={7} fill="none" />
  {[30, 60, 90, 110].map((x) => <circle key={x} cx={x} cy={84} r={4} fill="#2F6FD1" />)}
  <ellipse cx={70} cy={40} rx={60} ry={10} fill="#8A4A1E" stroke={INK} strokeWidth={3} />
  <path d="M50,20 q-12,-24 4,-46 M80,20 q-12,-24 4,-46" stroke="#C8C2B8" strokeWidth={5} fill="none" strokeLinecap="round" />
</g>;
export const Taxi: React.FC = () => <g>
  <path d="M-170,40 L-160,-10 Q-150,-30 -110,-34 L-70,-80 Q-60,-90 -40,-90 L60,-90 Q80,-90 92,-76 L130,-34 Q166,-30 172,0 L176,40Z" fill="#F4F2EC" stroke={INK} strokeWidth={S} />
  <path d="M-60,-76 L-10,-76 L-10,-38 L-94,-38Z M4,-76 L58,-76 Q70,-76 78,-66 L104,-38 L4,-38Z" fill="#7FB3E0" stroke={INK} strokeWidth={3} />
  <rect x={-30} y={-122} width={70} height={28} rx={6} fill="#FFC21A" stroke={INK} strokeWidth={4} /><text x={5} y={-102} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={16} fill={INK}>TAXI</text>
  <path d="M-170,8 h346" stroke="#E5B820" strokeWidth={10} />
  {[-105, 110].map((x) => <g key={x}><circle cx={x} cy={44} r={34} fill="#22242C" stroke={INK} strokeWidth={S} /><circle cx={x} cy={44} r={14} fill="#A9B0BC" /></g>)}
</g>;
export const PriceTag: React.FC = () => <g transform="rotate(-8)">
  <path d="M-130,-60 L90,-60 L140,0 L90,60 L-130,60Z" fill="#FFE27A" stroke={INK} strokeWidth={S} /><circle cx={96} cy={0} r={10} fill="#F5EEDC" stroke={INK} strokeWidth={3} />
  <text x={-110} y={-24} fontFamily={F} fontWeight={800} fontSize={18} fill="#5A4A10">Ұн, 1 қап</text>
  <text x={-110} y={8} fontFamily={F} fontWeight={900} fontSize={24} fill="#888" textDecoration="line-through">4 500 ₸</text>
  <text x={-110} y={46} fontFamily={F} fontWeight={900} fontSize={34} fill="#C0392B">6 000 ₸</text>
</g>;
export const Scales: React.FC = () => <g>
  <rect x={-8} y={-110} width={16} height={200} fill="#B8913A" stroke={INK} strokeWidth={3} /><rect x={-60} y={86} width={120} height={20} rx={6} fill="#8A6A22" stroke={INK} strokeWidth={3} />
  <path d="M-140,-96 L140,-96" stroke="#B8913A" strokeWidth={10} strokeLinecap="round" />
  {[-1, 1].map((s) => <g key={s}><path d={`M${s * 140},-96 l-40,80 M${s * 140},-96 l40,80`} stroke="#8A6A22" strokeWidth={3} />
    <path d={`M${s * 140 - 56},-16 Q${s * 140},26 ${s * 140 + 56},-16Z`} fill="#D9B85A" stroke={INK} strokeWidth={4} />
    <text x={s * 140} y={-30} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={15} fill={INK}>{s < 0 ? 'қарыз кешірілді' : 'жинақ жанды'}</text></g>)}
</g>;
export const Tags: React.FC = () => <g>
  <g transform="translate(-80,-60)"><rect x={-90} y={-30} width={180} height={56} rx={12} fill="#0F1B2D" stroke="#2BB673" strokeWidth={5} /><text x={0} y={10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={28} fill="#2BB673">✓ ФАКТ</text></g>
  <g transform="translate(80,20)"><rect x={-110} y={-30} width={220} height={56} rx={12} fill="#0F1B2D" stroke="#FF7A1A" strokeWidth={5} /><text x={0} y={10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={28} fill="#FF7A1A">? БОЛЖАМ</text></g>
  <g transform="translate(-60,90)"><rect x={-90} y={-30} width={180} height={56} rx={12} fill="#14B8A6" /><text x={0} y={10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={28} fill="#FFF">КҮН 3/7</text></g>
</g>;
export const Domino: React.FC = () => <g>
  {['несие', 'пәтер', 'құрылыс', 'жалақы', 'дүкен'].map((t, i) => <g key={t} transform={`translate(${-150 + i * 72},${20}) rotate(${i < 2 ? -30 + i * 8 : 0})`}>
    <rect x={-24} y={-90} width={48} height={120} rx={6} fill={i < 2 ? '#FF7A1A' : '#F4F1EA'} stroke={INK} strokeWidth={4} />
    <text transform="rotate(-90)" x={30} y={8} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={17} fill={INK}>{t}</text></g>)}
  <path d="M-200,40 h400" stroke={INK} strokeWidth={4} />
</g>;

const ITEMS: [React.FC, string][] = [[Sandyq, 'Апаның сандығы'], [Notebook, 'Қарыз дәптері · 1996'], [PhoneNote, 'Банк хабарламасы'], [BankBook, 'Депозит кітапшасы'],
  [Atm, 'Банкомат'], [ThermosCup, 'Термос пен кесе'], [Taxi, 'Ерланның таксиі'], [PriceTag, 'Баға жапсырмасы'],
  [Scales, 'Таразы (метафора)'], [Domino, 'Домино-тізбек'], [Tags, 'HUD · белгілер']];
export const Props: React.FC = () => <g>
  {ITEMS.map(([C, t], i) => { const x = 220 + (i % 4) * 490, y = 290 + Math.floor(i / 4) * 290;
    return <g key={t}><g transform={`translate(${x},${y - (C === PhoneNote ? 20 : 0)}) scale(${C === PhoneNote ? 0.62 : 0.78})`}><C /></g>
      <text x={x} y={y + 128} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={24} fill="#0F1B2D">{t}</text></g>; })}
</g>;
