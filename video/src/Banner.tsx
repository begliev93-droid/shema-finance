import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFonts} from './lib/fonts';
// Шапка канала 2560×1440. Безопасная зона для всех устройств: 1546×423 по центру (x 507–2053, y 508–931).
export const Banner: React.FC<{guides?: boolean}> = ({guides}) => { loadFonts();
  return <AbsoluteFill style={{background: '#0E1726'}}>
    <Img src={staticFile('thumb/banner_bg.png')} style={{width: '100%', height: '100%'}} />
    <svg width={2560} height={1440} viewBox="0 0 2560 1440" style={{position: 'absolute'}}>
      <defs><radialGradient id="bn" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#0E1726" stopOpacity={0.75} /><stop offset="1" stopColor="#0E1726" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={1290} cy={720} rx={560} ry={260} fill="url(#bn)" />
      <text x={1290} y={735} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={210} letterSpacing={34} fill="#F3EBDD" stroke="#0B0D16" strokeWidth={10} paintOrder="stroke">СХЕМА</text>
      <rect x={1290 - 300} y={772} width={600} height={6} rx={3} fill="#FFB020" />
      <text x={1290} y={845} textAnchor="middle" fontFamily="Rubik" fontWeight={800} fontSize={46} fill="#FFB020">Истории о деньгах, аферах и людях,</text>
      <text x={1290} y={903} textAnchor="middle" fontFamily="Rubik" fontWeight={800} fontSize={46} fill="#FFB020">которые им поверили</text>
      {guides && <rect x={507} y={508} width={1546} height={423} fill="none" stroke="#FF0" strokeWidth={4} strokeDasharray="20 10" />}
    </svg>
  </AbsoluteFill>; };
