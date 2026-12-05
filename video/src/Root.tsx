import React from 'react';
import {Composition} from 'remotion';
import {Thumb} from './Thumb';
import {Kz01Thumb} from './kz01/Thumb';
import {Kz02Lab} from './kz02/Lab';
import {Kz02, KZ02_FRAMES} from './kz02/Kz02';
import {Kz02Thumb} from './kz02/Thumb';
import {Banner} from './Banner';
import {LabFin, LAB_N} from './fin/Lab';
import {Ep01, EP01_FRAMES, shots as ep01shots} from './ep01/Ep01';
import {Ep01Stills} from './ep01/Stills';
import {Ep02, EP02_FRAMES} from './ep02/Ep02';
import {Ep03, EP03_FRAMES} from './ep03/Ep03';
import {Ep04, EP04_FRAMES} from './ep04/Ep04';
import {Ep05, EP05_FRAMES} from './ep05/Ep05';
import {Ep06, EP06_FRAMES} from './ep06/Ep06';
import {CastSheet} from './fin/CastSheet';
import {KzSheet} from './kz/KzSheet';
import {Kz01, KZ01_FRAMES} from './kz01/Kz01';


export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ep01" component={Ep01} durationInFrames={EP01_FRAMES} fps={30} width={1920} height={1080} defaultProps={{lang: 'ru'}} />
    <Composition id="Ep02" component={Ep02} durationInFrames={EP02_FRAMES} fps={30} width={1920} height={1080} defaultProps={{lang: 'ru'}} />
    <Composition id="Ep04" component={Ep04} durationInFrames={EP04_FRAMES} fps={30} width={1920} height={1080} defaultProps={{lang: 'ru'}} />
    <Composition id="Ep05" component={Ep05} durationInFrames={EP05_FRAMES} fps={30} width={1920} height={1080} defaultProps={{lang: 'ru'}} />

    <Composition id="Ep06" component={Ep06} durationInFrames={EP06_FRAMES} fps={30} width={1920} height={1080} defaultProps={{lang: 'ru'}} />
    <Composition id="Ep03" component={Ep03} durationInFrames={EP03_FRAMES} fps={30} width={1920} height={1080} defaultProps={{lang: 'ru'}} />
    <Composition id="Ep01Stills" component={Ep01Stills} durationInFrames={ep01shots.length} fps={30} width={1920} height={1080} />
    <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={30} width={1280} height={720}
      defaultProps={{img: 'thumb/ep01.jpg', lines: ['30% В МЕСЯЦ?'], accent: 0}} />
    <Composition id="Cast" component={CastSheet} durationInFrames={30} fps={30} width={1920} height={1080} defaultProps={{sheet: 0}} />
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{guides: false}} />
    <Composition id="Kz01" component={Kz01} durationInFrames={KZ01_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Kz01Thumb" component={Kz01Thumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{v: 'A' as const}} />
    <Composition id="Kz02" component={Kz02} durationInFrames={KZ02_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Kz02Thumb" component={Kz02Thumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{v: 'A' as const}} />
    <Composition id="Kz02Lab" component={Kz02Lab} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{sheet: 0}} />
    <Composition id="KzSheet" component={KzSheet} durationInFrames={5} fps={30} width={1920} height={1080} />
    <Composition id="Lab" component={LabFin} durationInFrames={LAB_N * 60} fps={30} width={1920} height={1080} />
  </>
);
