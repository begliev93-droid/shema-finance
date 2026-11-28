import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {ShotCtx} from '../lib/ctx';
import {loadFonts} from '../lib/fonts';
import {P} from './pal';
import {Who, Crowd} from './cast';
import {Meeting, MeetingTable, NewsStudio, BankHall, OpenOffice, Street, LivingRoom, DeskTop, Interrogation, InterTable, Courtroom, TradingFloor, Airport, Cafe, CafeTable, PonziOffice, MoneyBasket, Backdrop, OTS} from './sets2';
import {Chart, Doc, Envelope, Phone, Notif} from './props';
import {Studio} from './sets';
import {Shot, Title} from './info';
import {KitchenN, KitchenTable, CallCenter, FakeOffice, ATMNight, Stairwell, ViktorRoom, ViktorDesk, TellerWindow, PoliceStation, PoliceDesk, CallUI, SmsUI, TransferUI, AppInstallUI} from './sets3';
// Лаборатория локаций v2: 60 кадров на сцену
const SC: (() => React.ReactNode)[] = [
  () => <Shot><KitchenN /><Who who="nina" name="nina" x={700} y={1040} s={1.35} pose="phone" item="phone" expr="shock" /><KitchenTable phone /></Shot>,
  () => <Shot><CallCenter /><Who who="op1" name="op1" x={600} y={1060} s={1.3} pose="talk" expr="smug" /><Who who="op2" name="op2" x={1250} y={1060} s={1.25} pose="phone" facing={-1} /></Shot>,
  () => <Shot><FakeOffice /><Who who="fakeInv" name="fi" x={960} y={1100} s={1.6} pose="talk" expr="determined" /></Shot>,
  () => <Shot><FakeOffice reveal={1} /><Who who="fakeInv" name="fi" x={960} y={820} s={0.88} pose="talk" /></Shot>,
  () => <Shot><ATMNight /><Who who="viktor" name="v" x={1400} y={1000} s={1.2} pose="reach" item="cash" expr="worried" /></Shot>,
  () => <Shot><Stairwell open={0.6} /><Who who="courier" name="c" x={1150} y={1000} s={1.25} pose="hold" /><Who who="viktor" name="v" x={760} y={1000} s={1.25} pose="hold" item="envelope" facing={1} /></Shot>,
  () => <Shot><ViktorRoom /><Who who="viktor" name="v" x={700} y={1000} s={1.35} pose="phone" item="phone" expr="determined" /><ViktorDesk /></Shot>,
  () => <Shot><TellerWindow><Who who="clerk" name="cl" x={960} y={1000} s={1.5} pose="talk" expr="worried" /></TellerWindow></Shot>,
  () => <Shot><PoliceStation /><Who who="nina" name="n" x={600} y={1040} s={1.3} pose="hold" item="paper" /><Who who="cop" name="cop" x={1350} y={1040} s={1.3} pose="talk" facing={-1} /><PoliceDesk /></Shot>,
  () => <Shot><Studio /><Phone x={360} y={540} s={1.1} id="a"><CallUI name="Служба безопасности банка" /></Phone><Phone x={760} y={540} s={1.1} id="b"><SmsUI /></Phone><Phone x={1160} y={540} s={1.1} id="c"><TransferUI amount="640 000 ₽" to="Защищённый счёт ЦБ" /></Phone><Phone x={1560} y={540} s={1.1} id="d"><AppInstallUI p={0.6} /></Phone></Shot>,
];
export const LabFin: React.FC = () => { loadFonts(); return <AbsoluteFill style={{background: P.night}}>
  {SC.map((r, i) => <Sequence key={i} from={i * 60} durationInFrames={60}><ShotCtx.Provider value={{from: i * 60, dur: 60, lang: 'ru', env: []}}><AbsoluteFill><svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{overflow: 'hidden'}}>{r()}</svg></AbsoluteFill></ShotCtx.Provider></Sequence>)}
</AbsoluteFill>; };
export const LAB_N = SC.length;
