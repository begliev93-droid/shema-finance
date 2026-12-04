import React from 'react';
import {Human, HumanProps, HLook} from './Human';
import {P} from './pal';
import {rnd} from '../lib/util';

// Стабильная внешность героев между сценами — только отсюда.
export const LOOK: Record<string, HLook> = {
  nina: {skin: P.skin1, hair: 'bun', hairC: '#B7B2AC', top: 'cardigan', topC: '#8E5B7A', top2: '#F1E4D3', glasses: 'chain', pants: '#4A4256', old: true, lips: '#B8576A', necklace: P.gold, wide: 1.05},
  sister: {skin: P.skin1, hair: 'bob', hairC: '#C9C3BC', top: 'sweater', topC: '#4F7C8A', top2: '#E8D7B8', pants: '#3A3F4E', old: true, lips: '#A85A63'},
  neighbor: {skin: P.skin2, hair: 'short', hairC: '#6B5240', top: 'shirt', topC: '#6C8C5A', top2: '#5A7A4A', pants: '#3F3A34', old: true, wide: 1.15},
  manager: {skin: P.skin2, hair: 'slick', hairC: '#1F1712', top: 'suit', topC: '#1E2A44', tie: P.coral, pants: '#1E2A44', shoes: '#2A1A10'},
  ponzi: {skin: P.skin2, hair: 'slick', hairC: '#1A1210', top: 'suit', topC: '#6B5A48', top2: '#F5EEDD', tie: '#7A2E2E', pants: '#6B5A48', facial: 'mustache', hat: 'boater', shoes: '#2A1A10', tall: 0.94},
  barron: {skin: P.skin1, hair: 'bald', hairC: '#DAD4CC', top: 'suit', topC: '#3B3A44', tie: '#2C3E6B', facial: 'beard', glasses: 'round', old: true, wide: 1.35, pants: '#3B3A44'},
  reporter: {skin: P.skin2, hair: 'short', hairC: '#3A2A1E', top: 'shirt', topC: '#EFE6D2', top2: '#EFE6D2', tie: '#4A5A7A', pants: '#5A4A3A', hat: 'fedora', hatC: '#5A4A3A'},
  mavrodi: {skin: P.skin1, hair: 'side', hairC: '#3A2E26', top: 'suit', topC: '#3A4152', tie: '#5A6B8A', glasses: 'square', facial: 'mustache', pants: '#3A4152'},
  worker90: {skin: P.skin2, hair: 'short', hairC: '#5A4232', top: 'sweater', topC: '#B6563E', top2: '#E8C46A', pants: '#2F3B55', facial: 'stubble'},
  madoff: {skin: P.skin1, hair: 'side', hairC: '#C9C6C2', top: 'suit', topC: '#20283A', top2: '#DCE6F2', tie: '#3E5C8A', old: true, pants: '#20283A', shoes: '#111'},
  markopolos: {skin: P.skin2, hair: 'short', hairC: '#2A221C', top: 'shirt', topC: '#E8EEF6', top2: '#E8EEF6', tie: '#8A2E3A', glasses: 'square', pants: '#3A4050'},
  son1: {skin: P.skin1, hair: 'short', hairC: '#6E5A48', top: 'suit', topC: '#2C3444', tie: '#5A6B7A'},
  son2: {skin: P.skin1, hair: 'buzz', hairC: '#3A2E26', top: 'suit', topC: '#3A3F4A', tie: '#7A6A4A', tall: 1.04},
  ignatova: {skin: P.skin1, hair: 'long', hairC: '#1A1414', top: 'dress', topC: '#B0162E', skirt: '#B0162E', lips: '#C8102E', earrings: P.gold, necklace: P.gold, pants: P.skin1, shoes: '#111'},
  friend: {skin: P.skin3, hair: 'curly', hairC: '#1E1510', top: 'hoodie', topC: '#3E7CB1', top2: '#F2B84B', pants: '#2E3440', shoes: '#E8E8E8'},
  cop: {skin: P.skin3, hair: 'buzz', hairC: '#1E1510', top: 'uniform', topC: '#22325A', top2: '#22325A', pants: '#1A2440', hat: 'cap', hatC: '#1A2440'},
  albFarmer: {skin: P.skin3, hair: 'short', hairC: '#3A2A20', top: 'sweater', topC: '#7A6A42', pants: '#4A3F33', facial: 'mustache', old: true},
  albTeacher: {skin: P.skin2, hair: 'bun', hairC: '#3A2418', top: 'cardigan', topC: '#4A6A7A', top2: '#EDE3D2', pants: '#3A3A44', glasses: 'round'},
  albSoldier: {skin: P.skin3, hair: 'buzz', hairC: '#2A1E16', top: 'shirt', topC: '#5A6B3A', top2: '#5A6B3A', pants: '#4A5A30', hat: 'cap', hatC: '#4A5A30'},
  host: {skin: P.skin2, hair: 'bob', hairC: '#2A1E16', top: 'blazer', topC: '#2F4A6A', top2: '#F4F0E6', lips: '#B04A5A', earrings: P.gold, pants: '#1E2A3A', shoes: '#1A1A1A'},
  analyst: {skin: P.skin3, hair: 'short', hairC: '#1E1510', top: 'shirt', topC: '#DCE6F2', top2: '#DCE6F2', tie: '#2F5E8A', glasses: 'square', pants: '#2E3440', facial: 'stubble'},
  judge: {skin: P.skin1, hair: 'bald', hairC: '#DAD4CC', top: 'coat', topC: '#1A1A1E', top2: '#F4F0E6', old: true, glasses: 'round'},
  viktor: {skin: P.skin1, hair: 'side', hairC: '#C9C3BC', top: 'sweater', topC: '#5E6E5A', top2: '#C9B88A', facial: 'mustache', glasses: 'square', old: true, pants: '#3A3E48', wide: 1.05},
  son: {skin: P.skin1, hair: 'short', hairC: '#5A4232', top: 'shirt', topC: '#3E6A8A', top2: '#3E6A8A', facial: 'stubble', pants: '#2E3440'},
  clerk: {skin: P.skin2, hair: 'ponytail', hairC: '#3A2418', top: 'blazer', topC: '#2F5E8A', top2: '#F4F0E6', lips: '#B04A5A', earrings: P.gold, pants: '#1E2A3A'},
  op1: {skin: P.skin2, hair: 'slick', hairC: '#1A1210', top: 'shirt', topC: '#E8EEF6', top2: '#E8EEF6', headset: true, pants: '#2E3440', facial: 'stubble'},
  op2: {skin: P.skin3, hair: 'bob', hairC: '#2A1E16', top: 'sweater', topC: '#3A4252', headset: true, lips: '#A85A63', pants: '#2E3440'},
  op3: {skin: P.skin1, hair: 'buzz', hairC: '#3A2E26', top: 'hoodie', topC: '#2E3440', headset: true, pants: '#1E2230'},
  fakeInv: {skin: P.skin2, hair: 'short', hairC: '#2A1E16', top: 'uniform', topC: '#2A3A5A', top2: '#2A3A5A', tie: '#1A2440', badge: true, pants: '#1A2440'},
  courier: {skin: P.skin3, hair: 'buzz', hairC: '#1E1510', top: 'hoodie', topC: '#6A7A3A', hat: 'cap', hatC: '#2E3440', pants: '#2E3440', shoes: '#E8E8E8'},
  student: {skin: P.skin2, hair: 'curly', hairC: '#3A2A1E', top: 'hoodie', topC: '#8A4A8A', top2: '#F2B84B', pants: '#2F3B55', shoes: '#E8E8E8'},
  director: {skin: P.skin1, hair: 'side', hairC: '#3A2E26', top: 'suit', topC: '#2A2E38', tie: '#8A2E3A', pants: '#2A2E38'},
  accountant: {skin: P.skin2, hair: 'bun', hairC: '#5A3A28', top: 'cardigan', topC: '#6A8A9A', top2: '#F4F0E6', glasses: 'round', pants: '#3A3A44'},
  artyom: {skin: P.skin1, hair: 'side', hairC: '#5A4232', top: 'hoodie', topC: '#5E6A5A', top2: '#C9B88A', pants: '#2F3B55', shoes: '#E8E8E8', tall: 1.02},
  kirill: {skin: P.skin2, hair: 'buzz', hairC: '#2A1E16', top: 'coat', topC: '#2A2E38', top2: '#3A3E48', pants: '#1E2230', shoes: '#1A1A1A', hat: 'cap', hatC: '#1A1C26'},
  lesha: {skin: P.skin1, hair: 'curly', hairC: '#6B5240', top: 'tshirt', topC: '#E0644A', top2: '#F3EBDD', pants: '#2F3B55', shoes: '#E8E8E8', tall: 0.93},
  max: {skin: P.skin2, hair: 'slick', hairC: '#1A1210', top: 'hoodie', topC: '#16161C', top2: '#C9A33A', pants: '#16161C', necklace: P.gold, facial: 'stubble', shoes: '#E8E8E8'},
  artMom: {skin: P.skin1, hair: 'bob', hairC: '#8A5A3A', top: 'cardigan', topC: '#4A6A8A', top2: '#F4F0E6', lips: '#A85A63', pants: '#3A3A44'},
  investigator: {skin: P.skin1, hair: 'short', hairC: '#4A3A2E', top: 'shirt', topC: '#DCE6F2', top2: '#DCE6F2', tie: '#2A3A5A', glasses: 'square', pants: '#2E3440', old: false},
  lawyer: {skin: P.skin2, hair: 'long', hairC: '#3A2418', top: 'blazer', topC: '#2A2E38', top2: '#F4F0E6', lips: '#9A4A5A', pants: '#2A2E38'},
  victim: {skin: P.skin2, hair: 'side', hairC: '#4A3A2E', top: 'shirt', topC: '#C7D3E0', top2: '#C7D3E0', pants: '#3A4152', facial: 'stubble'},
  // ep04 FTX (реальные люди — стилизованные образы)
  oleg: {skin: P.skin2, hair: 'short', hairC: '#4A3424', top: 'tshirt', topC: '#34465A', pants: '#2A3040', shoes: '#3A3E48', glasses: 'square', facial: 'stubble'},
  sbf: {skin: P.skin1, hair: 'curly', hairC: '#2A1E16', top: 'tshirt', topC: '#5E6A7A', pants: '#8A7A55', shoes: '#5A5A60', wide: 1.12},
  ellison: {skin: P.skin1, hair: 'wavy', hairC: '#7A5232', top: 'sweater', topC: '#7A8A9A', glasses: 'round', lips: '#A85A63', pants: '#2E3440'},
  cz: {skin: P.skin1, hair: 'short', hairC: '#151212', top: 'shirt', topC: '#2A2E38', top2: '#2A2E38', pants: '#2A2E38'},
  ray: {skin: P.skin1, hair: 'side', hairC: '#E2DED8', top: 'suit', topC: '#2E3440', tie: '#7A2E3A', glasses: 'square', old: true, pants: '#2E3440'},
  prosecutor: {skin: P.skin3, hair: 'bun', hairC: '#1E1510', top: 'blazer', topC: '#22325A', top2: '#F4F0E6', lips: '#9A4A5A', pants: '#22325A'},
  skeptic: {skin: P.skin1, hair: 'bald', hairC: '#CFC9C0', top: 'sweater', topC: '#B9A98A', glasses: 'square', old: true, pants: '#5A5246'},
  journo: {skin: P.skin2, hair: 'long', hairC: '#2A1E16', top: 'shirt', topC: '#E8EEF6', top2: '#E8EEF6', glasses: 'square', lips: '#9A4A5A', pants: '#3A4050'},
  dima: {skin: P.skin3, hair: 'short', hairC: '#1E1510', top: 'hoodie', topC: '#3E5A7A', pants: '#2E3440', shoes: '#E8E8E8'},
  // ep05 «Свиной забой» (собирательные образы; Хейнс — стилизованный образ)
  marina: {skin: P.skin1, hair: 'bob', hairC: '#6B4A32', top: 'cardigan', topC: '#9A6A7A', top2: '#F1E4D3', pants: '#3A3F4E', lips: '#B0606A', earrings: P.gold},
  olga: {skin: P.skin1, hair: 'ponytail', hairC: '#8A5A3A', top: 'sweater', topC: '#4F7C8A', pants: '#2F3B55', lips: '#A85A63'},
  timur: {skin: P.skin3, hair: 'short', hairC: '#1A1210', top: 'tshirt', topC: '#5A6A7A', pants: '#2E3440', shoes: '#E8E8E8', tall: 1.02},
  alex: {skin: P.skin2, hair: 'side', hairC: '#3A2A1E', top: 'shirt', topC: '#F4F6FA', top2: '#F4F6FA', pants: '#C8B898', facial: 'stubble', wide: 1.08},
  timMom: {skin: P.skin3, hair: 'bun', hairC: '#3A2A20', top: 'cardigan', topC: '#7A5A8A', top2: '#EDE3D2', pants: '#3A3A44', old: true, lips: '#9A5A5A'},
  guard: {skin: P.skin3, hair: 'buzz', hairC: '#14100C', top: 'uniform', topC: '#2E3A2A', top2: '#2E3A2A', pants: '#2A3226', hat: 'cap', hatC: '#22281E', wide: 1.15},
  boss: {skin: P.skin2, hair: 'slick', hairC: '#14100C', top: 'shirt', topC: '#1E1E24', top2: '#1E1E24', pants: '#1E1E24', necklace: P.gold, glasses: 'square'},
  hr: {skin: P.skin2, hair: 'long', hairC: '#1E1510', top: 'blazer', topC: '#E8E2D6', top2: '#F4F0E6', lips: '#C0505A', earrings: P.gold, pants: '#3A3A44'},
  model: {skin: P.skin2, hair: 'ponytail', hairC: '#2A1E16', top: 'tshirt', topC: '#2A2E38', pants: '#2E3440', lips: '#A85A63'},
  hanes: {skin: P.skin1, hair: 'side', hairC: '#B8B2AA', top: 'suit', topC: '#2A3040', tie: '#3E5C8A', glasses: 'square', old: true, wide: 1.1, pants: '#2A3040'},
  soldier: {skin: P.skin3, hair: 'buzz', hairC: '#14100C', top: 'uniform', topC: '#4A5A30', top2: '#4A5A30', pants: '#3A4A26', hat: 'cap', hatC: '#3A4A26'},
  lawyerX: {skin: P.skin1, hair: 'slick', hairC: '#2A1E16', top: 'suit', topC: '#1E2A44', tie: '#C9A33A', pants: '#1E2A44', glasses: 'square'},
  // ep06 «Личный брокер» (собирательные образы)
  sergey: {skin: P.skin1, hair: 'side', hairC: '#8A8078', top: 'sweater', topC: '#4A5A6A', top2: '#C9D2DA', glasses: 'square', pants: '#3A3E48', facial: 'stubble', wide: 1.08},
  lena: {skin: P.skin1, hair: 'bob', hairC: '#7A4A2E', top: 'cardigan', topC: '#7A8A6A', top2: '#F1E4D3', pants: '#3A3F4E', lips: '#A85A63'},
  dasha: {skin: P.skin1, hair: 'ponytail', hairC: '#8A5A3A', top: 'sweater', topC: '#D86A7A', pants: '#2F3B55', lips: '#B0606A'},
  kirillB: {skin: P.skin2, hair: 'slick', hairC: '#2A1E16', top: 'shirt', topC: '#E8EEF6', top2: '#E8EEF6', headset: true, pants: '#2E3440', tall: 1.02},
  senior: {skin: P.skin2, hair: 'side', hairC: '#5A5048', top: 'suit', topC: '#2A2A32', tie: '#7A1E2E', pants: '#2A2A32', shoes: '#1A1A1A', facial: 'stubble', wide: 1.1},
  findept: {skin: P.skin1, hair: 'bun', hairC: '#1E1510', top: 'blazer', topC: '#1E2A44', top2: '#F4F0E6', glasses: 'square', lips: '#8A3A4A', pants: '#1E2A44', headset: true},
  nika: {skin: P.skin2, hair: 'long', hairC: '#3A2418', top: 'blazer', topC: '#8A9AB0', top2: '#F4F0E6', headset: true, lips: '#B0505A', pants: '#2E3440'},
  analystB: {skin: P.skin3, hair: 'short', hairC: '#1E1510', top: 'shirt', topC: '#2A3A5A', top2: '#2A3A5A', headset: true, pants: '#1E2230', glasses: 'square'},
  lawyerR: {skin: P.skin1, hair: 'short', hairC: '#3A2A1E', top: 'suit', topC: '#3A3A44', tie: '#2C3E6B', pants: '#3A3A44', headset: true},
};

export const Who: React.FC<Omit<HumanProps, 'look'> & {who: keyof typeof LOOK}> = ({who, ...p}) => <Human look={LOOK[who]} {...p} />;

// разнообразная толпа: стабильная внешность по индексу
const SK = [P.skin1, P.skin2, P.skin3, P.skin4, P.skin5];
const HC = ['#1A1210', '#3A2A1E', '#6B5240', '#B7B2AC', '#8A4A2A', '#D9B26A', '#2A1E16'];
const HAIRS = ['short', 'bob', 'side', 'long', 'curly', 'buzz', 'bun', 'ponytail', 'bald', 'wavy'] as const;
export type Era = 'modern' | '1920' | '1990' | 'alb' | 'elite';
export const crowdLook = (i: number, era: Era = 'modern'): HLook => {
  const r = (k: number) => rnd(i * 7.13 + k);
  const pal1920 = ['#6B5A48', '#3B3A44', '#5A4A3A', '#7A6A55', '#4A4038'];
  const pal90 = ['#B6563E', '#2F6E7A', '#7A3E6B', '#C9A33A', '#3E5A8A', '#5A7A3A'];
  const palM = ['#3E7CB1', '#D9644A', '#4A9A7A', '#8E5B7A', '#E0B04A', '#5A6B8A', '#2E3440', '#C7D3E0'];
  const palE = ['#1E2A44', '#2A2A32', '#3A2E40', '#20283A'];
  const pal = era === '1920' ? pal1920 : era === '1990' ? pal90 : era === 'elite' ? palE : era === 'alb' ? ['#7A6A42', '#4A6A7A', '#8A5A3A', '#5A6B3A', '#6A4A5A'] : palM;
  const hair = HAIRS[Math.floor(r(1) * HAIRS.length)];
  const female = ['bob', 'long', 'bun', 'ponytail', 'wavy'].includes(hair);
  const tops = era === '1920' || era === 'elite' ? (female ? ['dress', 'coat'] : ['suit', 'coat']) : era === '1990' ? ['sweater', 'coat', 'shirt', 'cardigan'] : era === 'alb' ? ['sweater', 'shirt', 'cardigan'] : ['hoodie', 'shirt', 'tshirt', 'blazer', 'sweater', 'cardigan'];
  const top = (female && r(4) < 0.35 ? 'dress' : tops[Math.floor(r(2) * tops.length)]) as HLook['top'];
  const old = r(5) < 0.25;
  return {
    skin: SK[Math.floor(r(3) * (era === 'alb' || era === '1990' || era === '1920' ? 3 : 5))], hair, hairC: old ? '#C9C3BC' : HC[Math.floor(r(6) * HC.length)],
    top, topC: pal[Math.floor(r(7) * pal.length)], top2: r(8) < 0.5 ? P.white : P.cream, tie: !female && (top === 'suit') ? ['#7A2E2E', '#2C3E6B', '#5A5A2A'][Math.floor(r(9) * 3)] : undefined,
    pants: ['#2E3440', '#3A3F4E', '#4A3F33', '#2F3B55'][Math.floor(r(10) * 4)], hat: era === '1920' && !female && r(11) < 0.7 ? (r(12) < 0.5 ? 'fedora' : 'boater') : undefined,
    glasses: r(13) < 0.2 ? 'round' : undefined, facial: !female && r(14) < 0.3 ? (['mustache', 'stubble', 'beard'] as const)[Math.floor(r(15) * 3)] : undefined,
    old, wide: 0.9 + r(16) * 0.3, tall: 0.92 + r(17) * 0.14, lips: female ? '#A85A63' : undefined,
  };
};
export const Crowd: React.FC<{n: number; x: number; y: number; w: number; s?: number; era?: Era; rows?: number; seed?: number; pose?: HumanProps['pose']; expr?: HumanProps['expr']; facing?: 1 | -1; mixFacing?: boolean; still?: boolean}> =
  ({n, x, y, w, s = 0.5, era = 'modern', rows = 1, seed = 0, pose = 'stand', expr = 'neutral', facing = 1, mixFacing, still}) => {
    const items = Array.from({length: n}).map((_, i) => {
      const row = i % rows; const k = Math.floor(i / rows); const per = Math.ceil(n / rows);
      const xx = x - w / 2 + (k + 0.5 + (row % 2) * 0.5) * (w / per) + (rnd(i + seed) - 0.5) * 20;
      const yy = y - row * 36 * s * 2; const sc = s * (1 - row * 0.08);
      return {i, xx, yy, sc, row};
    }).sort((a, b) => b.row - a.row);
    return <g>{items.map(({i, xx, yy, sc}) => <Human key={i} name={`crowd${seed}-${i}`} look={crowdLook(i + seed * 31, era)} x={xx} y={yy} s={sc} pose={pose} expr={expr} still={still}
      facing={mixFacing ? (rnd(i + seed + 3) < 0.5 ? 1 : -1) : facing} />)}</g>;
  };
