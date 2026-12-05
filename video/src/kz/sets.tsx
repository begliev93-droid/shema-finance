import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Sandyq} from './props';
// kz01 локациялары. 1920×1080, еден y≈900–1000. Жарық жоғарғы сол жақтан.
const INK = '#1B1D29'; const S = 4;
const Grain: React.FC<{o?: number}> = ({o = 0.06}) => <rect width={1920} height={1080} fill="url(#kzGrain)" opacity={o} />;
export const SetDefs: React.FC = () => <defs>
  <filter id="kzBlur"><feGaussianBlur stdDeviation="3" /></filter>
  <pattern id="kzGrain" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#000" /><rect x="3" y="4" width="1" height="1" fill="#fff" /></pattern>
  <radialGradient id="kzVig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></radialGradient>
  <linearGradient id="kzFloor" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.3} /></linearGradient>
</defs>;
export const Vig: React.FC = () => <rect width={1920} height={1080} fill="url(#kzVig)" />;
const Win: React.FC<{x: number; y: number; w: number; h: number; sky: string; moon?: boolean; frame?: string}> = ({x, y, w, h, sky, moon, frame = '#E9E2D2'}) => <g>
  <rect x={x} y={y} width={w} height={h} fill={sky} stroke={frame} strokeWidth={16} />
  {moon && <circle cx={x + w * 0.7} cy={y + h * 0.3} r={34} fill="#F6E7B4" opacity={0.9} />}
  <path d={`M${x + w / 2},${y} v${h} M${x},${y + h * 0.42} h${w}`} stroke={frame} strokeWidth={10} />
  <rect x={x - 26} y={y + h + 6} width={w + 52} height={18} rx={4} fill={frame} stroke={INK} strokeWidth={2} />
</g>;

// Ерланның ас үйі (Шымкент). night: таңғы 6:00 қараңғы, иначе күндіз
export const Kitchen: React.FC<{night?: boolean}> = ({night}) => <g>
  <rect width={1920} height={1080} fill={night ? '#26324F' : '#E8D8B8'} />
  <rect y={0} width={1920} height={560} fill={night ? '#2B385A' : '#EBDDBE'} />
  {[...Array(14)].map((_, i) => <rect key={i} x={i * 140} y={560} width={140} height={60} fill={night ? '#33416A' : '#F4EBD6'} stroke={night ? '#28345A' : '#D9CBAA'} strokeWidth={2} />)}
  <Win x={1240} y={130} w={440} h={330} sky={night ? '#141E3A' : '#9FD0F0'} moon={night} frame={night ? '#5A6690' : '#F3EEE2'} />
  {/* шкафтар */}
  <rect x={120} y={120} width={800} height={240} rx={6} fill={night ? '#3B4C74' : '#5FA79A'} stroke={INK} strokeWidth={S} />
  {[0, 1, 2, 3].map((i) => <g key={i}><rect x={136 + i * 196} y={136} width={180} height={208} rx={4} fill={night ? '#435683' : '#6DB5A8'} stroke={INK} strokeWidth={2} /><rect x={210 + i * 196} y={320} width={30} height={8} rx={3} fill="#D9C89A" /></g>)}
  <rect x={0} y={620} width={1920} height={460} fill={night ? '#2A2630' : '#B98E62'} /><rect x={0} y={620} width={1920} height={460} fill="url(#kzFloor)" />
  <rect x={100} y={580} width={860} height={40} fill={night ? '#5A5260' : '#D8CDB8'} stroke={INK} strokeWidth={S} />
  <rect x={100} y={620} width={860} height={230} fill={night ? '#3B4C74' : '#5FA79A'} stroke={INK} strokeWidth={S} />
  <g transform="translate(300,560)"><ellipse cx={0} cy={0} rx={60} ry={14} fill="#C8C2B8" /><path d="M-50,0 Q-50,-60 0,-60 Q50,-60 50,0Z" fill="#D9D4CA" stroke={INK} strokeWidth={3} /><path d="M50,-30 q30,0 34,-24" stroke={INK} strokeWidth={6} fill="none" /></g>
  {/* дастархан үстел */}
  <rect x={1140} y={720} width={620} height={26} rx={6} fill="#8A5A36" stroke={INK} strokeWidth={S} /><rect x={1170} y={746} width={20} height={190} fill="#6A4428" /><rect x={1710} y={746} width={20} height={190} fill="#6A4428" />
  <path d="M1150,720 l20,60 h580 l20,-60" fill="#D7423A" opacity={0.85} />
  {night && <rect width={1920} height={1080} fill="#0A1030" opacity={0.25} />}
  <Grain />
</g>;

// аула: Шымкент көпқабатты үйлері
export const Courtyard: React.FC<{mood?: 'day' | 'party' | 'grey'}> = ({mood = 'day'}) => <g>
  <rect width={1920} height={1080} fill={mood === 'grey' ? '#B7BCC6' : '#A8DCF5'} />
  {[[40, 150, 520, '#E2C9A0'], [620, 90, 640, '#D9B8A0'], [1320, 170, 560, '#E5D3B0']].map(([x, y, w, c], k) => <g key={k}>
    <rect x={x as number} y={y as number} width={w as number} height={800} fill={c as string} stroke={INK} strokeWidth={S} />
    {[...Array(6)].map((_, r) => [...Array(Math.floor((w as number) / 110))].map((_, i) => <g key={`${r}${i}`}>
      <rect x={(x as number) + 30 + i * 110} y={(y as number) + 40 + r * 120} width={64} height={78} fill={(r * 7 + i * 3 + k) % 5 === 0 ? '#F6D77A' : '#7FA6C8'} stroke={INK} strokeWidth={2} />
      {(r + i + k) % 3 === 0 && <rect x={(x as number) + 18 + i * 110} y={(y as number) + 110 + r * 120} width={88} height={30} fill="#CFC5B2" stroke={INK} strokeWidth={2} />}
    </g>))}
  </g>)}
  <rect x={0} y={860} width={1920} height={220} fill="#8E8A80" /><rect x={0} y={850} width={1920} height={14} fill="#6E6A62" />
  {[220, 980, 1700].map((x) => <g key={x}><rect x={x - 10} y={640} width={20} height={230} fill="#6A4A30" /><circle cx={x} cy={620} r={90} fill="#5CA04E" stroke={INK} strokeWidth={S} /><circle cx={x - 40} cy={600} r={50} fill="#6FB65E" /></g>)}
  {mood === 'party' && [...Array(30)].map((_, i) => <rect key={i} x={(i * 97) % 1920} y={(i * 53) % 600} width={14} height={8} fill={['#FF7A1A', '#14B8A6', '#F6D77A', '#E5484D'][i % 4]} transform={`rotate(${i * 37} ${(i * 97) % 1920} ${(i * 53) % 600})`} />)}
  <Grain />
</g>;

// дүкен (Бауыржан аға)
export const Shop: React.FC<{empty?: number}> = ({empty = 0}) => <g>
  <rect width={1920} height={1080} fill="#EFE2C6" />
  {[0, 1, 2, 3].map((r) => <g key={r}><rect x={80} y={160 + r * 170} width={1760} height={16} fill="#8A5A36" stroke={INK} strokeWidth={3} />
    {[...Array(26)].map((_, i) => (i * 7 + r * 3) % 26 < 26 * (1 - empty) && <rect key={i} x={100 + i * 66} y={160 + r * 170 - 70 - ((i + r) % 3) * 12} width={52} height={70 + ((i + r) % 3) * 12} rx={6}
      fill={['#E5484D', '#2F6FD1', '#F6D77A', '#14B8A6', '#FF7A1A', '#7B5CFF'][(i + r) % 6]} stroke={INK} strokeWidth={2} />)}</g>)}
  <rect x={0} y={780} width={1920} height={300} fill="#A47A50" />
  <rect x={980} y={640} width={900} height={300} fill="#C49A68" stroke={INK} strokeWidth={S} /><rect x={970} y={620} width={920} height={30} fill="#8A5A36" stroke={INK} strokeWidth={S} />
  <g transform="translate(1600,560)"><rect x={-60} y={-10} width={120} height={70} rx={8} fill="#2A2D38" stroke={INK} strokeWidth={3} /><rect x={-50} y={0} width={100} height={36} fill="#2BB673" /></g>
  <Grain />
</g>;

// банк залы
export const BankHall: React.FC<{dim?: boolean}> = ({dim}) => <g>
  <rect width={1920} height={1080} fill="#DDE6EE" />
  <rect x={0} y={0} width={1920} height={120} fill="#14B8A6" /><text x={960} y={84} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={56} fill="#FFF">БАНК</text>
  {[0, 1, 2].map((i) => <g key={i}><rect x={180 + i * 560} y={360} width={460} height={260} fill="#BFD3E2" stroke={INK} strokeWidth={S} /><rect x={200 + i * 560} y={380} width={420} height={200} fill="#E9F3FA" opacity={0.7} />
    <text x={410 + i * 560} y={340} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={34} fill="#2A3A5A">{['КАССА', 'НЕСИЕ', 'ДЕПОЗИТ'][i]}</text></g>)}
  <rect x={0} y={620} width={1920} height={160} fill="#F4F1EA" stroke={INK} strokeWidth={S} /><rect x={0} y={780} width={1920} height={300} fill="#B7C2CC" />
  <rect x={0} y={780} width={1920} height={300} fill="url(#kzFloor)" />
  {dim && <rect width={1920} height={1080} fill="#0A1030" opacity={0.35} />}
  <Grain />
</g>;

// банк сырты: есік, кезек, банкомат
export const BankFront: React.FC<{night?: boolean; closed?: boolean}> = ({night, closed}) => <g>
  <rect width={1920} height={1080} fill={night ? '#1B2440' : '#A8DCF5'} />
  <rect x={300} y={140} width={1320} height={760} fill={night ? '#4A5570' : '#E8EDF2'} stroke={INK} strokeWidth={S} />
  <rect x={300} y={140} width={1320} height={130} fill="#14B8A6" stroke={INK} strokeWidth={S} /><text x={960} y={232} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={76} fill="#FFF">БАНК</text>
  <rect x={820} y={480} width={280} height={420} fill={closed ? '#3A3F4C' : '#9CC6E0'} stroke={INK} strokeWidth={S} /><path d="M960,480 v420" stroke={INK} strokeWidth={4} />
  {closed && <g transform="translate(960,620) rotate(-4)"><rect x={-110} y={-40} width={220} height={80} rx={6} fill="#FFF" stroke={INK} strokeWidth={4} /><text x={0} y={16} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={44} fill="#E5484D">ЖАБЫҚ</text></g>}
  {[380, 1240].map((x) => <rect key={x} x={x} y={360} width={300} height={260} fill={night ? '#2A3550' : '#BFD3E2'} stroke={INK} strokeWidth={S} />)}
  <rect x={0} y={900} width={1920} height={180} fill={night ? '#3A3F4C' : '#9A968C'} />
  <Grain />
</g>;

// Күлән апаның бөлмесі: қабырғада кілем, сандық, теледидар
export const ApaRoom: React.FC<{warm?: boolean}> = ({warm = true}) => <g>
  <rect width={1920} height={1080} fill="#E9D7B8" />
  <g transform="translate(260,110)"><rect width={760} height={480} rx={10} fill="#9E2B2B" stroke={INK} strokeWidth={S} /><rect x={30} y={30} width={700} height={420} fill="none" stroke="#E2B44A" strokeWidth={10} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${130 + i * 250},240 l70,-90 l70,90 l-70,90Z`} fill="#1F3A6B" stroke="#E2B44A" strokeWidth={6} />)}
    {[0, 1, 2].map((i) => <circle key={'c' + i} cx={200 + i * 250} cy={240} r={22} fill="#E2B44A" />)}</g>
  <g transform="translate(1340,330)"><rect x={-180} y={-120} width={360} height={230} rx={10} fill="#1C1E26" stroke={INK} strokeWidth={S} /><rect x={-160} y={-102} width={320} height={190} fill="#3C6E9A" /><rect x={-60} y={110} width={120} height={60} fill="#5A4030" /></g>
  <rect x={0} y={760} width={1920} height={320} fill="#8E5E3A" /><rect x={0} y={760} width={1920} height={320} fill="url(#kzFloor)" />
  <ellipse cx={960} cy={940} rx={700} ry={90} fill="#B23A3A" opacity={0.85} />
  <g transform="translate(1560,790) scale(0.95)"><Sandyq /></g>
  {warm && <rect width={1920} height={1080} fill="#FFB060" opacity={0.08} />}
  <Grain />
</g>;

// электроника дүкені
export const Store: React.FC = () => <g>
  <rect width={1920} height={1080} fill="#E5ECF2" />
  {[0, 1, 2].map((r) => [...Array(6)].map((_, i) => <g key={`${r}${i}`}><rect x={120 + i * 290} y={110 + r * 200} width={240} height={150} rx={8} fill="#1C1E26" stroke={INK} strokeWidth={3} />
    <rect x={130 + i * 290} y={120 + r * 200} width={220} height={124} fill={['#2F6FD1', '#14B8A6', '#7B5CFF', '#FF7A1A'][(i + r) % 4]} opacity={0.8} />
    <rect x={160 + i * 290} y={265 + r * 200} width={160} height={24} rx={4} fill="#FFE27A" stroke={INK} strokeWidth={2} /></g>))}
  <rect x={0} y={760} width={1920} height={320} fill="#B7C2CC" /><Grain />
</g>;

// құрылыс алаңы
export const Site: React.FC<{stopped?: boolean}> = ({stopped}) => { const f = useCurrentFrame(); const sw = stopped ? 0 : Math.sin(f * 0.03) * 6;
  return <g>
    <rect width={1920} height={1080} fill="#C9D9E6" />
    <rect x={500} y={300} width={700} height={600} fill="#B8B2A6" stroke={INK} strokeWidth={S} />
    {[...Array(5)].map((_, r) => [...Array(6)].map((_, i) => <rect key={`${r}${i}`} x={530 + i * 112} y={330 + r * 110} width={80} height={70} fill="#5A5A62" />))}
    <g transform={`translate(1450,900)`}><rect x={-20} y={-760} width={40} height={760} fill="#F2B84B" stroke={INK} strokeWidth={4} />
      <g transform={`translate(0,-740) rotate(${sw})`}><rect x={-560} y={-20} width={760} height={36} fill="#F2B84B" stroke={INK} strokeWidth={4} /><path d="M-420,16 v200" stroke={INK} strokeWidth={4} /><rect x={-450} y={216} width={60} height={40} fill="#5A5A62" /></g></g>
    <rect x={0} y={900} width={1920} height={180} fill="#A8865A" />
    {stopped && <g transform="translate(330,820) rotate(-3)"><rect x={-200} y={-50} width={400} height={100} rx={8} fill="#FFF" stroke={INK} strokeWidth={4} /><text x={0} y={-6} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={30} fill="#E5484D">ЖҰМЫС</text><text x={0} y={30} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={26} fill="#E5484D">УАҚЫТША ТОҚТАТЫЛДЫ</text></g>}
    <Grain />
  </g>; };

// шеберхана
export const Garage: React.FC = () => <g>
  <rect width={1920} height={1080} fill="#4A4F5C" /><rect x={0} y={0} width={1920} height={140} fill="#3A3E4A" />
  {[...Array(6)].map((_, i) => <rect key={i} x={140 + i * 300} y={240} width={180} height={18} fill="#9AA0AC" />)}
  {[...Array(10)].map((_, i) => <circle key={i} cx={180 + i * 60} cy={330} r={14} fill="none" stroke="#B8BEC8" strokeWidth={5} />)}
  <rect x={0} y={780} width={1920} height={300} fill="#2E3038" /><Grain o={0.1} />
</g>;

// жалдамалы бөлме
export const Rental: React.FC = () => <g>
  <rect width={1920} height={1080} fill="#D8CBE0" />
  <Win x={1300} y={160} w={360} h={300} sky="#9FD0F0" frame="#F3EEE2" />
  <rect x={0} y={760} width={1920} height={320} fill="#9A7A5E" />
  <rect x={300} y={600} width={700} height={24} fill="#7A5A3E" stroke={INK} strokeWidth={S} /><rect x={330} y={624} width={18} height={150} fill="#5A3E28" /><rect x={950} y={624} width={18} height={150} fill="#5A3E28" />
  <g transform="translate(650,520)"><rect x={-150} y={-90} width={300} height={190} rx={8} fill="#2A2D38" stroke={INK} strokeWidth={4} /><rect x={-138} y={-78} width={276} height={160} fill="#F4F1EA" />
    <text x={0} y={-20} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={22} fill="#E5484D">Ипотека</text><text x={0} y={14} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={22} fill="#E5484D">бағдарламалары</text><text x={0} y={48} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={22} fill="#E5484D">тоқтатылды</text>
    <path d="M-180,100 h360 l30,20 h-420Z" fill="#3A3D48" /></g>
  <Grain />
</g>;

// Егербектің студиясы (түсіндіру кадрлары)
export const Studio: React.FC<{c?: string}> = ({c = '#0F1B2D'}) => <g>
  <rect width={1920} height={1080} fill={c} />
  {[...Array(25)].map((_, i) => <path key={i} d={`M${i * 80},0 v1080`} stroke="#14B8A6" strokeWidth={1} opacity={0.12} />)}
  {[...Array(14)].map((_, i) => <path key={'h' + i} d={`M0,${i * 80} h1920`} stroke="#14B8A6" strokeWidth={1} opacity={0.12} />)}
  <circle cx={1500} cy={300} r={420} fill="#14B8A6" opacity={0.08} />
</g>;

// тарих: сепия
export const History: React.FC<{kind: 'babylon' | 'athens' | 'kz2019'}> = ({kind}) => <g>
  <rect width={1920} height={1080} fill="#E9D2A8" />
  {kind === 'babylon' && <g>
    <rect x={0} y={700} width={1920} height={380} fill="#C9A06A" />
    {[...Array(9)].map((_, i) => <rect key={i} x={i * 220 - 40} y={300 + (i % 2) * 20} width={200} height={400} fill="#B88A50" stroke="#7A5A30" strokeWidth={4} />)}
    <g transform="translate(960,560) rotate(-4)"><rect x={-230} y={-280} width={460} height={540} rx={40} fill="#C7A27A" stroke="#6A4A2A" strokeWidth={8} />
      {[...Array(12)].map((_, r) => [...Array(9)].map((_, i) => <path key={`${r}${i}`} d={`M${-190 + i * 44},${-240 + r * 42} l14,-8 l-4,18 m10,-6 l12,6`} stroke="#6A4A2A" strokeWidth={4} fill="none" />))}</g>
  </g>}
  {kind === 'athens' && <g>
    <rect x={0} y={760} width={1920} height={320} fill="#CDB892" />
    <path d="M400,300 L960,120 L1520,300Z" fill="#F1E6CE" stroke="#8A7350" strokeWidth={6} /><rect x={400} y={300} width={1120} height={50} fill="#F1E6CE" stroke="#8A7350" strokeWidth={6} />
    {[...Array(8)].map((_, i) => <g key={i}><rect x={440 + i * 140} y={350} width={70} height={410} fill="#F4EBD8" stroke="#8A7350" strokeWidth={4} />{[0, 1, 2].map((k) => <path key={k} d={`M${455 + i * 140 + k * 20},360 v390`} stroke="#D8CBB0" strokeWidth={3} />)}</g>)}
  </g>}
  {kind === 'kz2019' && <g><rect x={0} y={760} width={1920} height={320} fill="#B9A27A" />
    <g transform="translate(960,480)"><rect x={-330} y={-300} width={660} height={600} fill="#FBF6E8" stroke="#6A5A40" strokeWidth={6} /><circle cx={0} cy={-200} r={50} fill="#E2B44A" opacity={0.6} />
      {[...Array(8)].map((_, i) => <rect key={i} x={-260} y={-110 + i * 44} width={i % 3 === 2 ? 340 : 520} height={14} rx={6} fill="#C8B898" />)}
      <g transform="translate(150,200) rotate(-12)"><rect x={-130} y={-40} width={260} height={80} rx={8} fill="none" stroke="#2BB673" strokeWidth={6} /><text x={0} y={16} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={40} fill="#2BB673">ӨТЕЛДІ</text></g></g></g>}
  <rect width={1920} height={1080} fill="#8A6A4A" opacity={0.12} /><Grain o={0.1} />
</g>;

// айырбастау пункті
export const Exchange: React.FC<{rate: number}> = ({rate}) => <g>
  <rect width={1920} height={1080} fill="#2A2F3E" />
  <rect x={460} y={140} width={1000} height={560} rx={16} fill="#11141C" stroke="#5A6070" strokeWidth={8} />
  <text x={960} y={250} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={56} fill="#A9B4C7">ВАЛЮТА АЙЫРБАСТАУ</text>
  <text x={600} y={430} fontFamily="Rubik" fontWeight={900} fontSize={110} fill="#FFFFFF">$</text>
  <text x={1320} y={430} textAnchor="end" fontFamily="Rubik" fontWeight={900} fontSize={110} fill="#FF6B4A">{rate}</text>
  <text x={600} y={600} fontFamily="Rubik" fontWeight={900} fontSize={90} fill="#FFFFFF">€</text>
  <text x={1320} y={600} textAnchor="end" fontFamily="Rubik" fontWeight={900} fontSize={90} fill="#FF6B4A">{Math.round(rate * 1.08)}</text>
  <rect x={0} y={760} width={1920} height={320} fill="#1E222C" /><Grain o={0.1} />
</g>;
