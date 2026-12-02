import React from 'react';
import {Composition} from 'remotion';
import {Thumb} from './Thumb';
import {Banner} from './Banner';
import {LabFin, LAB_N} from './fin/Lab';
import {Ep01, EP01_FRAMES, shots as ep01shots} from './ep01/Ep01';
import {Ep01Stills} from './ep01/Stills';
import {Ep02, EP02_FRAMES} from './ep02/Ep02';
import {Ep03, EP03_FRAMES} from './ep03/Ep03';
import {CastSheet} from './fin/CastSheet';
import {Kidney15, K15_FRAMES} from './med/Kidney15';
import {ToonDemo, ToonSheet, ToonBones, TOON_FRAMES} from './toon/Demo';
import {ToonDemo2} from './toon/Demo2';
import {ToonDemo3} from './toon/Demo3';
import {OrganPoster, OrganSheet} from './toon/Organs';
import {BrainPoster, BrainSheet} from './toon/Brain';
import {Mc01, MC01_FRAMES, Mc01Stills, MC01_STILLS} from './mc01/Mc01';
import {Mc01Thumb} from './mc01/Thumb';
import {Clip01, CLIP01_FRAMES} from './clip01/Clip01';


export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ep01" component={Ep01} durationInFrames={EP01_FRAMES} fps={30} width={1920} height={1080} defaultProps={{lang: 'ru'}} />
    <Composition id="Ep02" component={Ep02} durationInFrames={EP02_FRAMES} fps={30} width={1920} height={1080} defaultProps={{lang: 'ru'}} />
    <Composition id="Ep03" component={Ep03} durationInFrames={EP03_FRAMES} fps={30} width={1920} height={1080} defaultProps={{lang: 'ru'}} />
    <Composition id="Ep01Stills" component={Ep01Stills} durationInFrames={ep01shots.length} fps={30} width={1920} height={1080} />
    <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={30} width={1280} height={720}
      defaultProps={{img: 'thumb/ep01.jpg', lines: ['30% В МЕСЯЦ?'], accent: 0}} />
    <Composition id="Cast" component={CastSheet} durationInFrames={30} fps={30} width={1920} height={1080} defaultProps={{sheet: 0}} />
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{guides: false}} />
    <Composition id="Lab" component={LabFin} durationInFrames={LAB_N * 60} fps={30} width={1920} height={1080} />
    <Composition id="MedKidney15" component={Kidney15} durationInFrames={K15_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ToonDemo" component={ToonDemo} durationInFrames={TOON_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="ToonDemo2" component={ToonDemo2} durationInFrames={TOON_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="ToonDemo3" component={ToonDemo3} durationInFrames={TOON_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="OrganPoster" component={OrganPoster} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="OrganSheet" component={OrganSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="BrainPoster" component={BrainPoster} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="BrainSheet" component={BrainSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Mc01" component={Mc01} durationInFrames={MC01_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Mc01Stills" component={Mc01Stills} durationInFrames={MC01_STILLS} fps={30} width={1920} height={1080} />
    <Composition id="Mc01Thumb" component={Mc01Thumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{lines: ['56 SPOONS?!'], accent: 0}} />
    <Composition id="Clip01" component={Clip01} durationInFrames={CLIP01_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="ToonSheet" component={ToonSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="ToonBones" component={ToonBones} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
