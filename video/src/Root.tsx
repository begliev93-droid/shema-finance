import React from 'react';
import {Composition, AbsoluteFill} from 'remotion';
import {Thumb} from './Thumb';

// Лаборатория: сюда кладём персонажей/локации для проверки стиллами
const Lab: React.FC = () => <AbsoluteFill style={{background: '#0E1726'}} />;

export const RemotionRoot: React.FC = () => (
  <>
    {/* Эпизоды добавляются сюда: <Composition id="Ep01" ... /> */}
    <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={30} width={1280} height={720}
      defaultProps={{img: 'thumb/ep01.jpg', lines: ['СХЕМА', 'ВСКРЫТА'], accent: 1}} />
    <Composition id="Lab" component={Lab} durationInFrames={30} fps={30} width={1920} height={1080} />
  </>
);
