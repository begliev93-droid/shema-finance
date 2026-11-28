import React from 'react';
import {P, OUT} from './pal';
import type {Item} from './Human';
// предметы в руке
export const ItemDraw: React.FC<{kind: Item; x: number; y: number}> = ({kind, x, y}) => {
  const s = {stroke: OUT, strokeWidth: 4, strokeLinejoin: 'round' as const};
  return <g transform={`translate(${x},${y})`}>{(() => {
    switch (kind) {
      case 'phone': return <g transform="rotate(-10)"><rect x={-14} y={-48} width={30} height={56} rx={6} fill={P.ink} {...s} /><rect x={-10} y={-43} width={22} height={42} rx={3} fill={P.teal} /></g>;
      case 'envelope': return <g transform="rotate(-8)"><rect x={-10} y={-34} width={70} height={46} rx={3} fill={P.paper} {...s} /><path d="M -10 -34 L 25 -6 L 60 -34" fill="none" {...s} /></g>;
      case 'mic': return <g><rect x={-5} y={-10} width={10} height={36} rx={4} fill={P.char} {...s} /><circle cx={0} cy={-16} r={11} fill={P.slate} {...s} /></g>;
      case 'money': return <g transform="rotate(-12)"><rect x={-8} y={-28} width={70} height={34} rx={3} fill={P.money} {...s} /><circle cx={27} cy={-11} r={9} fill="none" stroke={P.moneyDark} strokeWidth={1.7} /><rect x={-4} y={-36} width={70} height={34} rx={3} fill={P.moneyLight} {...s} opacity={0.0} /></g>;
      case 'paper': return <g transform="rotate(6)"><rect x={-6} y={-60} width={52} height={68} rx={3} fill={P.paper} {...s} />{[0, 1, 2, 3].map((i) => <line key={i} x1={2} y1={-48 + i * 12} x2={38} y2={-48 + i * 12} stroke={P.mist} strokeWidth={1.7} />)}</g>;
      case 'coffee': return <g><path d="M -12 -30 L 14 -30 L 10 6 L -8 6 Z" fill={P.paper} {...s} /><rect x={-13} y={-36} width={28} height={8} rx={2} fill={P.brick} {...s} /></g>;
      case 'donut': return <g><circle cx={0} cy={-12} r={18} fill="#D9A45C" {...s} /><circle cx={0} cy={-12} r={12} fill={P.magenta} opacity={0.85} /><circle cx={0} cy={-12} r={5} fill={P.cream} {...s} strokeWidth={2.5} /></g>;
      case 'tray': return <g><ellipse cx={20} cy={-6} rx={56} ry={10} fill={P.mist} {...s} />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${-12 + i * 30},-22)`}><circle r={13} fill="#D9A45C" {...s} strokeWidth={1.7} /><circle r={5} fill={P.cream} /></g>)}</g>;
      case 'briefcase': return <g><rect x={-30} y={0} width={60} height={42} rx={5} fill={'#6B3F23'} {...s} /><path d="M -10 0 L -10 -8 L 10 -8 L 10 0" fill="none" {...s} /></g>;
      case 'cane': return <g><line x1={0} y1={-6} x2={6} y2={150} stroke={OUT} strokeWidth={12} strokeLinecap="round" /><line x1={0} y1={-6} x2={6} y2={150} stroke={'#3B2A1E'} strokeWidth={3.3} strokeLinecap="round" /><path d="M 0 -6 Q -2 -24 -18 -20" fill="none" stroke={P.gold} strokeWidth={3.3} /></g>;
      case 'coupon': return <g transform="rotate(-6)"><rect x={-6} y={-30} width={56} height={36} fill={P.sepiaLight} {...s} /><rect x={0} y={-24} width={44} height={24} fill="none" stroke={P.brick} strokeWidth={2.5} strokeDasharray="4 3" /></g>;
      case 'pen': return <g transform="rotate(30)"><rect x={-3} y={-36} width={7} height={40} rx={2} fill={P.ink} {...s} strokeWidth={2} /></g>;
      case 'bucket': return <g><path d="M -26 -6 L 26 -6 L 20 46 L -20 46 Z" fill={P.mist} {...s} /><path d="M -26 -6 Q 0 -40 26 -6" fill="none" {...s} /></g>;
      case 'card': return <g transform="rotate(-14)"><rect x={-6} y={-30} width={58} height={36} rx={4} fill="#2F5E8A" stroke="#1A2A40" strokeWidth={2} /><rect x={2} y={-22} width={12} height={9} rx={2} fill="#E0C060" /><rect x={-6} y={-12} width={58} height={5} fill="#1A2A40" opacity={0.5} /></g>;
      case 'cup': return <g><path d="M -14 -30 L 14 -30 L 11 2 L -11 2 Z" fill="#F4F0E6" stroke="#9A8E7A" strokeWidth={2} /><path d="M 13 -24 q 10 0 10 8 q 0 8 -11 8" fill="none" stroke="#9A8E7A" strokeWidth={3} /><path d="M -4 -36 q 3 -6 0 -12 M 4 -36 q 3 -6 0 -12" fill="none" stroke="#C8C8C8" strokeWidth={1.6} opacity={0.7} /></g>;
      case 'cash': return <g transform="rotate(-10)">{[0, 1, 2].map((i) => <rect key={i} x={-6 + i * 3} y={-30 - i * 4} width={64} height={30} rx={2} fill="#7DBE8A" stroke="#3A6E48" strokeWidth={1.4} />)}<rect x={18} y={-42} width={10} height={34} fill="#E9E2CF" /></g>;
      case 'sign': return <g><line x1={0} y1={0} x2={0} y2={-120} stroke={'#6B3F23'} strokeWidth={10} /><rect x={-70} y={-200} width={140} height={84} rx={6} fill={P.paper} {...s} /></g>;
    }
    return null;
  })()}</g>;
};
