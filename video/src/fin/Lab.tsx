import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {ShotCtx} from '../lib/ctx';
import {loadFonts} from '../lib/fonts';
import {P} from './pal';
import {Who, Crowd} from './cast';
import {Meeting, MeetingTable, NewsStudio, BankHall, OpenOffice, Street, LivingRoom, DeskTop, Interrogation, InterTable, Courtroom, TradingFloor, Airport, Cafe, CafeTable, PonziOffice, MoneyBasket, Backdrop, OTS} from './sets2';
import {Chart, Doc, Envelope, Phone, Notif} from './props';
import {Studio} from './sets';
import {OlegRoom} from './sets5';
import {Dorm, UniHall, Underpass, CarNight, CryptoBasement, InvestigatorOffice, InvDesk, MaxFlat, MoneyRiver, DropNet, Bars, RiskMeter, Week, WorldMap, CamFeed, ChatUI, AdPost} from './sets4';
import {Shot, Title} from './info';
import {KitchenN, KitchenTable, CallCenter, FakeOffice, ATMNight, Stairwell, ViktorRoom, ViktorDesk, TellerWindow, PoliceStation, PoliceDesk, CallUI, SmsUI, TransferUI, AppInstallUI} from './sets3';
// Лаборатория локаций v2: 60 кадров на сцену
const SC: (() => React.ReactNode)[] = [
  () => <Shot><CallCenter /><Who who="op1" name="a" x={900} y={1000} s={1.3} pose="sit" /></Shot>,
  () => <Shot><OpenOffice /></Shot>,
  () => <Shot><BankHall /></Shot>,
  () => <Shot><TellerWindow /></Shot>,
  () => <Shot><KitchenN /><KitchenTable /></Shot>,
  () => <Shot><LivingRoom night /></Shot>,
  () => <Shot><ViktorRoom /><ViktorDesk /></Shot>,
  () => <Shot><OlegRoom /></Shot>,
  () => <Shot><DeskTop /></Shot>,
  () => <Shot><Meeting /><MeetingTable /></Shot>,
  () => <Shot><TradingFloor /></Shot>,
  () => <Shot><FakeOffice /></Shot>,
];
export const LabFin: React.FC = () => { loadFonts(); return <AbsoluteFill style={{background: P.night}}>
  {SC.map((r, i) => <Sequence key={i} from={i * 60} durationInFrames={60}><ShotCtx.Provider value={{from: i * 60, dur: 60, lang: 'ru', env: []}}><AbsoluteFill><svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{overflow: 'hidden'}}>{r()}</svg></AbsoluteFill></ShotCtx.Provider></Sequence>)}
</AbsoluteFill>; };
export const LAB_N = SC.length;
