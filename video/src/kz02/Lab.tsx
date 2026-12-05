import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Defs} from '../kz/toon';
import {SetDefs} from '../kz/sets';
import {Street, Car, Bike, Bus, Pp, C2, Flat, Cafe, Office, Hills, Toi, Dentist, Library, Burst, Latte, Jar, Envelope, Headphones, Rules, Timer, Saved} from './world';
// қозғалыс пен локацияларды тексеру парағы
export const Kz02Lab: React.FC<{sheet?: number}> = ({sheet = 0}) => { const f = useCurrentFrame();
  return <AbsoluteFill style={{background: '#BFE8FF'}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080"><SetDefs /><Defs />
      {sheet === 0 && <g><Street sx={f * 13} /><Pp w="aidos" x={700} y={900} s={0.5} walk={22} /><Pp w="zhansaya" x={1000} y={900} s={0.5} walk={14} run e="happy" />
        <Car x={400} driver={C2.timur} speed={10} taxi c="#FFD23F" /><Bus x={1450} speed={6} /><Saved from={0} to={96000} /></g>}
      {sheet === 1 && <g><Street rain sx={0} /><Bike x={900} y={1040} rider={C2.aidosH} speed={10} /><Car x={300} driver={C2.boss} de="worried" /><Timer x={1500} y={200} from={899} /></g>}
      {sheet === 2 && <g><Flat fridgeOpen fill={0.3} cupOpen /><Pp w="aidos" x={600} y={980} s={0.6} e="shock" /><Pp w="gulnar" x={1500} y={980} s={0.6} e="suspicious" talk /></g>}
      {sheet === 3 && <g><Cafe /><Pp w="madina" x={1300} y={940} s={0.6} pose={{la: 150, le: 20, lg: 'wave'}} e="happy" /><Latte x={500} y={560} /></g>}
      {sheet === 4 && <g><Office /><Pp w="aidos" x={700} y={1000} s={0.6} /><Pp w="colleague" x={1300} y={1000} s={0.6} e="happy" /></g>}
      {sheet === 5 && <g><Hills /><Pp w="aidos" x={800} y={980} s={0.55} pose={{sit: true}} e="happy" /><Pp w="zhansaya" x={1100} y={980} s={0.55} pose={{sit: true}} e="happy" /></g>}
      {sheet === 6 && <g><Toi /><Pp w="aidos" x={800} y={1000} s={0.6} walk={18} e="happy" /><Pp w="zhansaya" x={1100} y={1000} s={0.6} walk={18} e="happy" /></g>}
      {sheet === 7 && <g><Dentist /><Pp w="doctor" x={700} y={1000} s={0.6} /></g>}
      {sheet === 8 && <g><Library /><Burst /><Jar x={500} y={800} label="ТӨТЕНШЕ ҚОР" k={0.4} /><Envelope x={1000} y={600} q /><Headphones x={1400} y={600} /><Rules x={1400} y={600} s={0.6} n={4} hl={3} /></g>}
    </svg>
  </AbsoluteFill>; };
