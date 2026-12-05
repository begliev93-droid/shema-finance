import React from 'react';
import {Camera} from '../lib/Camera';
import {Defs} from '../kz/toon';
import {SetDefs} from '../kz/sets';
import {Day, Logo} from '../kz/ui';
// kz02 сахнасы: HUD «КҮН n/30», жарқын фондар үшін жеңіл виньетка
export const Scene: React.FC<{day?: number; children: React.ReactNode; z?: [number, number]; focus?: [number, number]; focus2?: [number, number]; shake?: number[]; hud?: boolean}> = ({day, children, z = [1, 1.05], focus, focus2, shake, hud = true}) => <g>
  <SetDefs /><Defs />
  <defs><radialGradient id="k2vig" cx="0.5" cy="0.5" r="0.8"><stop offset="0.7" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.22} /></radialGradient></defs>
  <Camera z={z} focus={focus} focus2={focus2} shake={shake}>{children}</Camera>
  <rect width={1920} height={1080} fill="url(#k2vig)" />
  {hud && day !== undefined && day >= 0 && <Day n={day} of={30} />}{hud && <Logo />}
</g>;
