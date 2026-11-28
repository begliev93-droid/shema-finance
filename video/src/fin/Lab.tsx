import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {ShotCtx} from '../lib/ctx';
import {loadFonts} from '../lib/fonts';
import {P} from './pal';
import {Who, Crowd} from './cast';
import {OfficeFront, Boston, Room90, ManhattanOffice, Desk, Stage, Audience, Studio, Kitchen, Town} from './sets';
import {Bucket, Chart, PeoplePyramid, Phone, Notif, Envelope, Stack, Flow} from './props';
import {Shot, Title, Plate, NamePlate, CountUp, Motes} from './info';

// Лаборатория: каждая сцена — 60 кадров. Стиллы: кадр 40, 100, 160…
const SC: (() => React.ReactNode)[] = [
  () => <Shot z={[1, 1.05]}><OfficeFront mood="warm" /><Who who="nina" name="nina" x={700} y={960} s={1.05} pose="walk" item="envelope" /><Motes /></Shot>,
  () => <Shot><Studio /><Bucket x={960} y={560} s={1.1} level={0.55} /><Crowd n={6} x={960} y={1000} w={1500} s={0.55} pose="hold" />{/* */}<Title text="ВЕДРО С ДЫРКОЙ" y={130} size={90} c={P.amber} /></Shot>,
  () => <Shot><Boston tram /><Crowd n={9} x={1250} y={940} w={1100} s={0.62} era="1920" rows={2} /><Who who="ponzi" name="ponzi" x={520} y={960} s={1.15} pose="talk" item="cane" expr="smug" /><NamePlate name="Чарльз Понци" role="Бостон, 1920" at={0} /></Shot>,
  () => <Shot><Room90><Studio mood="nineties" /><Chart x={-700} y={-350} w={1400} h={700} pts={[1, 2, 3, 5, 8, 13, 20]} c={'#E8E05A'} /></Room90><Who who="worker90" name="w90" x={1300} y={1000} s={1.1} pose="point" expr="greedy" /></Shot>,
  () => <Shot><ManhattanOffice /><Who who="madoff" name="madoff" x={1100} y={1010} s={1.2} pose="talk" expr="smug" /><Desk x={760} y={1000} w={760} lamp papers monitor={<Chart x={-120} y={-70} w={240} h={130} pts={[10, 11, 12, 13, 14, 15, 16, 17]} axis={false} width={5} />} /><NamePlate name="Бернард Мэдофф" role="экс-председатель NASDAQ" at={0} /></Shot>,
  () => <Shot><Stage flash screen={<Title text="ONECOIN" x={0} y={-40} size={140} c={P.lav} />} /><Who who="ignatova" name="ign" x={960} y={700} s={1.0} pose="mic" item="mic" expr="happy" /><Audience y={1040} /></Shot>,
  () => <Shot><Studio /><PeoplePyramid x={960} y={250} levels={8} step={78} topGold bottomSad /><CountUp to={13060694016} x={960} y={140} size={110} at={0} dur={1} /></Shot>,
  () => <Shot><Kitchen /><Who who="nina" name="nina" x={1250} y={1000} s={1.4} pose="phone" item="phone" expr="happy" /><Phone x={620} y={520} s={1.05}><Notif y={-200} text="+60 000 ₽" sub="Выплата по договору" /><Notif y={-90} text="+60 000 ₽" sub="Выплата по договору" /></Phone></Shot>,
  () => <Shot><Town /><Crowd n={8} x={960} y={950} w={1600} s={0.6} era="alb" rows={2} pose="hold" /><Flow from={[300, 800]} to={[1600, 400]} n={10} /><Plate text="≈ ½ ВВП страны" x={960} y={160} c={P.terracotta} fg={P.white} /></Shot>,
  () => <Shot><Studio mood="money" /><Envelope x={700} y={560} s={1.4} /><Stack x={1250} y={700} n={9} s={1.3} /><Title text="200 000 ₽" y={180} c={P.gold} /></Shot>,
];
export const LabFin: React.FC = () => { loadFonts(); return <AbsoluteFill style={{background: P.night}}>
  {SC.map((r, i) => <Sequence key={i} from={i * 60} durationInFrames={60}><ShotCtx.Provider value={{from: i * 60, dur: 60, lang: 'ru', env: []}}><AbsoluteFill><svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{overflow: 'hidden'}}>{r()}</svg></AbsoluteFill></ShotCtx.Provider></Sequence>)}
</AbsoluteFill>; };
export const LAB_N = SC.length;
