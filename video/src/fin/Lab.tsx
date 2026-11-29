import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {ShotCtx} from '../lib/ctx';
import {loadFonts} from '../lib/fonts';
import {P} from './pal';
import {Who, Crowd} from './cast';
import {Meeting, MeetingTable, NewsStudio, BankHall, OpenOffice, Street, LivingRoom, DeskTop, Interrogation, InterTable, Courtroom, TradingFloor, Airport, Cafe, CafeTable, PonziOffice, MoneyBasket, Backdrop, OTS} from './sets2';
import {Chart, Doc, Envelope, Phone, Notif} from './props';
import {Studio} from './sets';
import {Dorm, UniHall, Underpass, CarNight, CryptoBasement, InvestigatorOffice, InvDesk, MaxFlat, MoneyRiver, DropNet, Bars, RiskMeter, Week, WorldMap, CamFeed, ChatUI, AdPost} from './sets4';
import {Shot, Title} from './info';
import {KitchenN, KitchenTable, CallCenter, FakeOffice, ATMNight, Stairwell, ViktorRoom, ViktorDesk, TellerWindow, PoliceStation, PoliceDesk, CallUI, SmsUI, TransferUI, AppInstallUI} from './sets3';
// Лаборатория локаций v2: 60 кадров на сцену
const SC: (() => React.ReactNode)[] = [
  () => <Shot><Dorm /><Who who="artyom" name="a" x={1250} y={980} s={1.3} pose="phone" item="phone" expr="neutral" /></Shot>,
  () => <Shot><UniHall /><Who who="artyom" name="a" x={1000} y={1000} s={1.3} pose="point" expr="greedy" /></Shot>,
  () => <Shot><Underpass /><Who who="artyom" name="a" x={900} y={1000} s={1.25} pose="reach" item="cash" /><Who who="kirill" name="k" x={1300} y={1000} s={1.25} pose="cross" facing={-1} /></Shot>,
  () => <Shot><CarNight /></Shot>,
  () => <Shot><CryptoBasement /><Who who="max" name="m" x={700} y={1060} s={1.3} pose="count" item="money" /></Shot>,
  () => <Shot><InvestigatorOffice /><Who who="artyom" name="a" x={560} y={1040} s={1.3} pose="slump" expr="sad" /><Who who="investigator" name="i" x={1300} y={1040} s={1.3} pose="talk" facing={-1} /><InvDesk /></Shot>,
  () => <Shot><MaxFlat /><Who who="max" name="m" x={1000} y={1000} s={1.35} pose="phone" item="phone" item2="phone" expr="smug" /></Shot>,
  () => <Shot><Studio /><MoneyRiver stages={[{label: 'Нина', items: [{t: '640 000', v: 640, c: '#FF5A4E'}]}, {label: '10 карт', items: Array.from({length: 10}).map((_, i) => ({t: '64 000', v: 64}))}, {label: 'банкоматы', items: [{t: '₽', v: 300}, {t: '₽', v: 340}]}, {label: 'курьер', items: [{t: 'пакет', v: 640, c: '#FFB020'}]}, {label: 'обменник', items: [{t: 'USDT', v: 640, c: '#22C3C9'}]}, {label: 'кошелёк', items: [{t: '?', v: 640, c: '#7B5CFF'}]}]} /></Shot>,
  () => <Shot><Studio /><DropNet burn /></Shot>,
  () => <Shot><Studio /><Bars data={[{t: 'колл-центр', v: 55, c: '#FF5A4E'}, {t: 'обнальщик', v: 20, c: '#22C3C9'}, {t: 'дроповод', v: 15, c: '#FFB020'}, {t: 'дроп', v: 4, c: '#7B5CFF'}]} note="условный пример" /></Shot>,
  () => <Shot><Studio /><Week active={4} /><RiskMeter v={0.8} /></Shot>,
  () => <Shot><WorldMap /></Shot>,
  () => <Shot><CamFeed><Underpass /><Who who="artyom" name="a" x={900} y={1000} s={1.25} pose="reach" item="cash" /></CamFeed></Shot>,
  () => <Shot><Studio /><Phone x={600} y={540} s={1.1} id="cA"><ChatUI msgs={[{t: 'Привет! Работа ещё актуальна?', me: true}, {t: 'Да. Нужна только карта. 5 000 в день', at: 0}, {t: 'Это законно?', me: true}, {t: 'Конечно, мы платёжный агент', at: 0}]} /></Phone><Phone x={1300} y={540} s={1.1} id="cB"><AdPost t="5 000 ₽ в день" /></Phone></Shot>,
];
export const LabFin: React.FC = () => { loadFonts(); return <AbsoluteFill style={{background: P.night}}>
  {SC.map((r, i) => <Sequence key={i} from={i * 60} durationInFrames={60}><ShotCtx.Provider value={{from: i * 60, dur: 60, lang: 'ru', env: []}}><AbsoluteFill><svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{overflow: 'hidden'}}>{r()}</svg></AbsoluteFill></ShotCtx.Provider></Sequence>)}
</AbsoluteFill>; };
export const LAB_N = SC.length;
