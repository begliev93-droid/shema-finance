import React from 'react';
import {Sequence, AbsoluteFill} from 'remotion';
import {Episode, ShotDef} from '../lib/Episode';
import {Soundtrack, Seg, Fx} from '../lib/soundtrack';
import {sentences, FPS, TOTAL_FRAMES} from './sentences';
import env from './env.json';
import {shotsA} from './shotsA';
import {shotsB} from './shotsB';
import {G} from './h';
import {DayCard} from '../kz/ui';

export const shots: ShotDef[] = [...shotsA, ...shotsB];
export const END_SEC = 6;
export const KZ01_FRAMES = TOTAL_FRAMES + END_SEC * FPS;
const CH = sentences.filter((x) => x.chapter && x.id !== '001').map((x) => ({id: x.id, title: x.chapter!}));
const M = (track: string, a: string, b: string | null, start = 0, vol = 1): Seg => ({track, from: G(a), to: b ? G(b) : KZ01_FRAMES, start, vol});
const MUSIC: Seg[] = [
  M('anticipation_brotheration_164204', '001', '007'), M('documentary_verclub_577328', '007', '017'), M('corporate_tension_mfc_293059', '017', '036'),
  M('anticipation_brotheration_164204', '036', '053', 30), M('corporate_tension_mfc_293059', '053', '063', 40), M('documentary_verclub_577328', '063', null, 30),
];
const X = (src: string, f: number, vol = 0.5, dur = 40): Fx => ({src, from: Math.max(0, f), dur, vol});
const WH = 'whoosh_dragon_382724', ST = 'stamp_hit1', N = 'notification_universfield_494255', B = 'boom_universfield_294435', VIB = 'phone_vibration_fsc_77849';
const SFX: Fx[] = [
  X(VIB, G('001'), 0.45, 80), X(N, G('001', 'Банктен'), 0.45), X(ST, G('002', 'Бүгін'), 0.5), X(B, G('004'), 0.5, 80), X(WH, G('005')),
  ...CH.map((c) => X(WH, G(c.id) - 30, 0.4)), X(N, G('007', 'Оның да')), X(N, G('012', 'мейрамхана')), X(ST, G('025', 'жабады')), X(ST, G('027'), 0.5),
  X(ST, G('027', 'Аударымдар'), 0.5), X(ST, G('027', 'Карталар'), 0.5), X(ST, G('029', 'өшеді')), X(B, G('034', 'Ал анасы'), 0.4, 80), X(ST, G('045', 'Енді')),
  X(N, G('047')), X(B, G('051', 'Жөндеу'), 0.4, 80), X(ST, G('057', 'келіспейді')), X(B, G('062', 'Бұл барлық'), 0.4, 80), X(ST, G('074', 'дабыл')),
];
export const Kz01: React.FC = () => <AbsoluteFill>
  <Episode shots={shots} sentences={sentences} fps={FPS} total={KZ01_FRAMES} audio="kz01/voice.mp3" chapters={{}} lang="kk" env={env as number[]} />
  {CH.map((c) => <Sequence key={c.id} from={Math.max(0, G(c.id) - 30)} durationInFrames={60} name={'бөлім ' + c.title}><DayCard title={c.title} /></Sequence>)}
  <Soundtrack music={MUSIC} sfx={SFX} env={env as number[]} fps={FPS} />
</AbsoluteFill>;
