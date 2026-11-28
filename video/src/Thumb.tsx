import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFonts} from './lib/fonts';
// Превью 1280x720: картинка из Nano Banana (без текста) + 1–3 слова, жирно, толстая тёмная обводка.
// Текст прижат к низу-слева (поверх однотонной одежды/фона), строки снизу вверх.
export const Thumb: React.FC<{img: string; lines: string[]; accent?: number; accentC?: string; x?: number; bottom?: number; maxW?: number; size?: number; clock?: {text: string; x: number; y: number; size: number}}> =
  ({img, lines, accent = -1, accentC = '#FFB020', x = 36, bottom = 696, maxW = 660, size = 150, clock}) => {
    loadFonts();
    const fs = Math.min(size, ...lines.map((l) => (maxW / Math.max(1, l.length)) * 1.62));
    const n = lines.length;
    return <AbsoluteFill style={{backgroundColor: '#0E1726'}}>
      <Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(8,10,20,0.75) 0%, rgba(8,10,20,0.0) 45%)'}} />
      <svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute'}}>
        {clock && <g><text x={clock.x} y={clock.y} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={clock.size} fill="#FF4D4D" opacity={0.35} style={{filter: 'blur(6px)'}}>{clock.text}</text><text x={clock.x} y={clock.y} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={clock.size} fill="#FF5A5A" letterSpacing={4}>{clock.text}</text></g>}
        {lines.map((l, i) => { const y = bottom - (n - 1 - i) * fs * 0.98;
          return <text key={i} x={x} y={y} fontFamily="Rubik" fontWeight={900} fontSize={fs} fill={i === accent ? accentC : '#FFFFFF'} stroke="#0B0D16" strokeWidth={fs * 0.2} paintOrder="stroke" strokeLinejoin="round" transform={`rotate(-3 ${x} ${y})`}>{l}</text>; })}
      </svg>
    </AbsoluteFill>;
  };
