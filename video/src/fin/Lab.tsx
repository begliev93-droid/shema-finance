import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {ShotCtx} from '../lib/ctx';
import {loadFonts} from '../lib/fonts';
import {P} from './pal';
import {Who, Crowd} from './cast';
import {Meeting, MeetingTable, NewsStudio, BankHall, OpenOffice, Street, LivingRoom, DeskTop, Interrogation, InterTable, Courtroom, TradingFloor, Airport, Cafe, CafeTable, PonziOffice, MoneyBasket, Backdrop, OTS} from './sets2';
import {Chart, Doc, Envelope, Phone, Notif} from './props';
import {Shot, Title} from './info';
// Лаборатория локаций v2: 60 кадров на сцену
const SC: (() => React.ReactNode)[] = [
  () => <Shot><Meeting content={<g><rect width={1920} height={1080} fill="#0F1A2E" /><Chart x={200} y={200} w={1500} h={600} pts={[1, 2, 3, 5, 8, 12]} /></g>} /><Who who="markopolos" name="m" x={420} y={1000} s={1.25} pose="point" expr="determined" /><MeetingTable /></Shot>,
  () => <Shot><NewsStudio content={<Title text="ПИРАМИДА РУХНУЛА" x={960} y={540} size={140} c={P.coral} />} /><Who who="reporter" name="r" x={960} y={1000} s={1.0} pose="talk" /></Shot>,
  () => <Shot><BankHall /><Crowd n={6} x={900} y={1010} w={1400} s={0.85} /></Shot>,
  () => <Shot><OpenOffice /><Who who="manager" name="mg" x={700} y={1060} s={1.2} pose="phone" item="phone" expr="smug" /></Shot>,
  () => <Shot><Street /><Who who="nina" name="nina" x={300} x2={1500} y={980} s={1.1} item="envelope" /></Shot>,
  () => <Shot><LivingRoom night /><Who who="nina" name="nina" x={330} y={900} s={1.1} pose="sit" expr="worried" item="phone" /></Shot>,
  () => <Shot><DeskTop><Doc x={800} y={520} s={1.2} title="ДОГОВОР" sign /><Envelope x={1300} y={700} s={1} /></DeskTop></Shot>,
  () => <Shot><Interrogation /><Who who="ponzi" name="p" x={760} y={1000} s={1.25} pose="slump" expr="sad" /><Who who="cop" name="c" x={1250} y={1000} s={1.25} pose="cross" /><InterTable /></Shot>,
  () => <Shot><Courtroom /><Who who="madoff" name="md" x={960} y={1060} s={1.3} pose="stand" expr="sad" /></Shot>,
  () => <Shot><TradingFloor crash /><Crowd n={6} x={960} y={1060} w={1600} s={0.9} era="elite" pose="facepalm" expr="shock" /></Shot>,
  () => <Shot><Airport /><Who who="ignatova" name="i" x={600} x2={1400} y={1000} s={1.15} item="briefcase" /></Shot>,
  () => <Shot><Cafe /><Who who="friend" name="f" x={600} y={1060} s={1.25} pose="talk" expr="happy" /><Who who="sister" name="s" x={1320} y={1060} s={1.25} pose="think" facing={-1} expr="worried" /><CafeTable /></Shot>,
  () => <Shot><PonziOffice /><MoneyBasket x={600} y={900} /><MoneyBasket x={900} y={920} s={1.1} /><Who who="ponzi" name="p" x={1300} y={1000} s={1.3} pose="count" item="money" expr="greedy" /></Shot>,
  () => <Shot><Backdrop><Street night /></Backdrop><Title text="13 060 694 016" y={500} size={150} c={P.coral} /><OTS /></Shot>,
];
export const LabFin: React.FC = () => { loadFonts(); return <AbsoluteFill style={{background: P.night}}>
  {SC.map((r, i) => <Sequence key={i} from={i * 60} durationInFrames={60}><ShotCtx.Provider value={{from: i * 60, dur: 60, lang: 'ru', env: []}}><AbsoluteFill><svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{overflow: 'hidden'}}>{r()}</svg></AbsoluteFill></ShotCtx.Provider></Sequence>)}
</AbsoluteFill>; };
export const LAB_N = SC.length;
