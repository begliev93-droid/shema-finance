// mc01 «What happens inside your body when you eat a whole cake?» — Body Control, эпизод 1.
// Каждый кадр (ShotDef) стартует от начала предложения s (+t сек) из timeline.ts → анимация всегда совпадает с голосом.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {SENTENCES, TOTAL_FRAMES} from './timeline';
import {ControlShot, GlassShot, TongueShot, StarchShot, StomachShot} from './scenesA';
import {CoupleShot, DoorShot, PortalShot, IncretinShot} from './scenesB';
import {PancreasShot, BetaShot, MuscleShot, GlycogenShot, GuardShot, FructoseShot, HbShot, LockShot, TeaserShot} from './scenesC';
import {C, CTA, Callout, Meter, PhaseChart, Table, Term, Timer, Title} from './overlay';
import {loadFonts} from '../lib/fonts';

export const MC01_FRAMES = TOTAL_FRAMES;
const FPS = 30;
const st = (s: number, t = 0) => (s < 0 ? 0 : Math.round((SENTENCES[s].start + t) * FPS));
const en = (s: number) => Math.round(SENTENCES[s].end * FPS);

type Ctx = {d: number; at: (s: number, t?: number) => number; end: (s: number) => number};
type ShotDef = {s: number; t?: number; r: (c: Ctx) => React.ReactNode; timer?: string; meter?: boolean};

const SHOTS: ShotDef[] = [
  {s: -1, r: ({d}) => <ControlShot d={d} v={{mood: 'calm'}} />},
  {s: 0, r: ({d, at}) => <><GlassShot d={d} v={{n0: 0, n1: 1}} /><Term at={at(2)} text="Blood ≈ 5 L · glucose ≈ 4–5 g ≈ 1 teaspoon" color={C.red} /></>},
  {s: 3, r: ({d, at}) => <><GlassShot d={d} v={{n0: 1, n1: 56}} /><Term at={at(3)} text="1 slice ≈ 35 g sugar ≈ 7 tsp" color={C.gold} pos="tl" /><Term at={at(4)} text="Whole cake ≈ 280 g ≈ 56 tsp" color={C.red} pos="tr" /></>},
  {s: 6, r: ({d, at}) => <><GlassShot d={d} v={{n0: 56, n1: 56, thick0: 0.2, thick: 1, normal: 1}} /><Term at={at(7)} text="2 hours later → almost normal" sub="(in a healthy person)" color={C.green} /></>},
  {s: 8, r: ({d, at}) => <><ControlShot d={d} v={{mood: 'panic', g0: 5.0, g1: 9.4}} /><Term at={at(10, 1.4)} text="Ozempic?" color={C.cyan} pos="top" size={64} /></>},
  {s: 11, r: ({d, at}) => <><ControlShot d={d} v={{mood: 'happy', close: 1}} /><Title at={at(13)} dur={118} /></>},
  {s: 14, meter: true, timer: 'T+00:01', r: ({d, at}) => <><TongueShot d={d} /><Term at={at(15, 1.0)} text="Sweet taste receptor = T1R2 + T1R3" color={C.violet} /></>},
  {s: 16, meter: true, r: ({d, at}) => <><ControlShot d={d} v={{mood: 'dopamine', g0: 5.0, g1: 5.1}} /><Term at={at(17)} text="Nucleus accumbens · dopamine ↑" color="#ff6ad0" /></>},
  {s: 20, meter: true, r: ({d, at}) => <><PancreasShot d={d} v={{puff: true}} /><Term at={at(21)} text="Cephalic-phase insulin release" sub="small · within minutes" color={C.gold} /></>},
  {s: 23, meter: true, r: ({d, at}) => <><StarchShot d={d} /><Term at={at(24)} text="Starch → (salivary amylase) → maltose → glucose" color={C.green} /></>},
  {s: 27, meter: true, r: ({d, at}) => <><StomachShot d={d} /><Term at={at(28)} text="Fat + protein → slower stomach emptying" color={C.gold} /></>},
  {s: 29, meter: true, timer: 'T+00:15', r: ({d, at}) => <><CoupleShot d={d} /><Term at={at(30)} text="Sucrose = Glucose + Fructose" color="#ff8ad0" /></>},
  {s: 31, meter: true, timer: 'T+00:15', r: ({d, at}) => <><CoupleShot d={d} v={{split: true}} /><Callout at={at(31, 0.6)} x={1180} y={470} tx={1420} ty={300} text="Sucrase" color="#ff8ad0" /></>},
  {s: 34, meter: true, r: ({d, at}) => <><DoorShot d={d} v={{kind: 'sglt1'}} /><Term at={at(35)} text="SGLT1: glucose + 2 Na⁺ → into the cell" color={C.violet} /></>},
  {s: 36, meter: true, r: ({d, at}) => <><DoorShot d={d} v={{kind: 'glut5'}} /><Term at={at(36, 0.6)} text="GLUT5: fructose · no sodium needed" color={C.orange} /></>},
  {s: 38, meter: true, r: ({d, at}) => <><DoorShot d={d} v={{kind: 'glut2'}} /><Term at={at(38, 1.5)} text="GLUT2 → portal vein" color={C.cyan} /></>},
  {s: 39, meter: true, r: ({d, at}) => <><PortalShot d={d} /><Term at={at(40)} text="Portal vein → liver first" color={C.cyan} /></>},
  {s: 41, meter: true, r: ({d, at}) => <><IncretinShot d={d} /><Term at={at(42, 1.2)} text="Incretins: GIP (K-cells) · GLP-1 (L-cells)" color={C.green} /></>},
  {s: 44, meter: true, r: ({d, at}) => <><IncretinShot d={d} /><Table at={at(45)} title="Same glucose — different insulin" head={['Glucose route', 'Insulin response']} rows={[['Swallowed (oral)', '≈ 2–3× higher'], ['Into a vein (IV)', 'baseline']]} colors={['#9fb4d8', C.gold]} width={1100} /><Term at={at(46)} text="Incretin effect ≈ 50–70% of insulin after a meal" color={C.gold} /></>},
  {s: 47, meter: true, r: ({d, at}) => <><ControlShot d={d} v={{mood: 'happy', g0: 6.0, g1: 6.4}} /><Term at={at(47, 1.0)} text="GLP-1: slows the stomach · signals fullness" color={C.green} /></>},
  {s: 48, meter: true, r: ({d, at}) => <><IncretinShot d={d} v={{hero: true}} /><Term at={at(49, 1.5)} text="Natural GLP-1: half-life ~2 min · semaglutide: ~1 week" color={C.cyan} /></>},
  {s: 50, meter: true, timer: 'T+00:20', r: ({d, at}) => <><PancreasShot d={d} v={{zoom: 1}} /><Term at={at(51, 1.5)} text="Islets of Langerhans ≈ 1–2% of pancreas · ~1 million" color={C.gold} /></>},
  {s: 53, meter: true, timer: 'T+00:20', r: ({d, at}) => <><BetaShot d={d} v={{stage: 'granules'}} /><Term at={at(53, 1.0)} text="~10,000 insulin granules per beta cell" sub="stored as zinc–insulin crystals" color={C.gold} /></>},
  {s: 55, meter: true, timer: 'T+00:20', r: ({d, at}) => <><BetaShot d={d} v={{stage: 'domino', t: [at(56), at(57), at(58, 1.2), at(59, 0.6), at(59, 1.4)]}} /><Term at={at(59, 2.4)} text="Glucose → ATP ↑ → K_ATP closes → depolarization → Ca²⁺ in → insulin out" color={C.green} size={40} /></>},
  {s: 60, meter: true, timer: 'T+00:20', r: ({d, at}) => <><BetaShot d={d} v={{stage: 'burst'}} /><PhaseChart at={at(61)} /></>},
  {s: 63, meter: true, r: ({d, at}) => <><BetaShot d={d} v={{stage: 'decay'}} /><Term at={at(64, 1.0)} text="Insulin half-life ≈ 4–6 min · liver removes ~50% on first pass" color={C.gold} size={40} /></>},
  {s: 66, meter: true, r: ({d, at}) => <><BetaShot d={d} v={{stage: 'sulfonyl'}} /><Term at={at(66, 3.0)} text="Sulfonylureas: force K_ATP channels shut → more insulin" color={C.cyan} /></>},
  {s: 67, meter: true, timer: 'T+00:30', r: ({d, at}) => <><MuscleShot d={d} v={{stage: 'locked'}} /><Term at={at(69, 1.0)} text="GLUT4 — insulin-dependent glucose door (muscle, fat)" color={C.green} /></>},
  {s: 70, meter: true, timer: 'T+00:30', r: ({d}) => <MuscleShot d={d} v={{stage: 'key'}} />},
  {s: 73, meter: true, timer: 'T+00:30', r: ({d, at}) => <><MuscleShot d={d} v={{stage: 'open'}} /><Term at={at(73, 2.0)} text="Muscle ≈ up to ~80% of insulin-stimulated glucose uptake" sub="clamp studies" color={C.gold} /></>},
  {s: 74, meter: true, r: ({d, at}) => <><MuscleShot d={d} v={{stage: 'exercise'}} /><Term at={at(75, 1.5)} text="Exercise → GLUT4 to the surface without insulin" color={C.green} /></>},
  {s: 76, meter: true, r: ({d, at}) => <><GlycogenShot d={d} /><Table at={at(77, 0.4)} title="Glycogen storage (adult)" head={['Store', 'Capacity']} rows={[['Liver', '~100 g'], ['Muscles', '~400 g']]} colors={['#9fb4d8', C.gold]} width={900} /></>},
  {s: 78, meter: true, r: ({d, at}) => <><GuardShot d={d} /><Term at={at(78, 2.0)} text="Insulin ↑ → glucagon ↓" color={C.cyan} /></>},
  {s: 79, meter: true, r: ({d, at}) => <><GuardShot d={d} v={{fat: true}} /><Term at={at(79, 2.5)} text="Insulin ↑ → lipolysis ↓ (fat burning pauses)" color={C.gold} /></>},
  {s: 80, meter: true, r: ({d, at}) => <><ControlShot d={d} v={{mood: 'vip', g0: 7.4, g1: 7.2}} /><Term at={at(82)} text="Neurons: GLUT1 / GLUT3 — always open" color={C.gold} pos="tl" /><Term at={at(83)} text="Brain: ~120 g glucose/day · ~20% of resting energy" color={C.cyan} /></>},
  {s: 85, meter: true, r: ({d, at}) => <><HbShot d={d} v={{plain: true}} /><Term at={at(85, 1.5)} text="Red blood cells: no mitochondria → glucose only" color={C.red} /></>},
  {s: 86, meter: true, r: ({d}) => <FructoseShot d={d} v={{stage: 'skip'}} />},
  {s: 89, meter: true, r: ({d, at}) => <><FructoseShot d={d} v={{stage: 'shield'}} /><Term at={at(89, 1.0)} text="Small dose → cleared by the intestine" color={C.green} pos="tl" /><Term at={at(90, 1.0)} text="Large dose → spills to the liver" color={C.orange} pos="tr" /></>},
  {s: 91, meter: true, r: ({d, at}) => <><FructoseShot d={d} v={{stage: 'dnl'}} /><Term at={at(91, 2.0)} text="De novo lipogenesis (DNL): new fat made from sugar" color={C.gold} /></>},
  {s: 94, meter: true, timer: 'T+02:00', r: ({d}) => <ControlShot d={d} v={{mood: 'relief', g0: 6.6, g1: 5.4}} />},
  {s: 98, meter: true, timer: 'T+02:00', r: ({d, at, end}) => <><HbShot d={d} /><Term at={at(100, 1.0)} text="HbA1c = glycated hemoglobin · reflects ~2–3 months" color={C.red} />
    <Table at={end(100) + 6} title="Blood glucose — what's normal (ADA)" head={['', 'Normal', 'Prediabetes', 'Diabetes']}
      rows={[['Fasting', '< 5.6 mmol/L (< 100 mg/dL)', '5.6–6.9 (100–125)', '≥ 7.0 (≥ 126)'], ['2 h after glucose load', '< 7.8 (< 140)', '7.8–11.0 (140–199)', '≥ 11.1 (≥ 200)'], ['HbA1c', '< 5.7 %', '5.7–6.4 %', '≥ 6.5 %']]}
      colors={['#9fb4d8', C.green, C.gold, C.red]} width={1700} size={34} /></>},
  {s: 101, r: ({d, at}) => <><LockShot d={d} /><Term at={at(103)} text="Insulin resistance?" color={C.red} pos="top" size={64} /></>},
  {s: 104, r: ({d, at}) => <><ControlShot d={d} v={{mood: 'think', close: 1}} /><CTA at={at(105)} text="Sugar or bread? Tell me below" /></>},
  {s: 106, r: ({d, at}) => <><TeaserShot d={d} /><Term at={at(107)} text="Next: What happens inside your liver when you drink alcohol?" color={C.red} /></>},
  {s: 109, r: ({d, at}) => <><ControlShot d={d} v={{mood: 'happy'}} /><EndCard at={at(109)} /></>},
];

const EndCard: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(); const a = interpolate(f, [at, at + 15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 140, opacity: a}}>
    <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 96, color: '#fff', letterSpacing: 6, textShadow: `0 0 40px ${C.cyan}`}}>BODY CONTROL</div>
    <div style={{fontFamily: 'Rubik', fontWeight: 800, fontSize: 44, color: C.gold}}>Stay curious · medanatom</div>
  </AbsoluteFill>;
};

// глюкоза в крови по ходу эпизода (для HUD)
const glucoseAt = (sec: number) => interpolate(sec, [0, 44, 206, 285, 395, 412, 480], [5.0, 5.0, 7.2, 7.8, 7.0, 5.4, 5.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Fade: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame(); const o = interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const Mc01: React.FC<{audio?: boolean}> = ({audio = true}) => {
  loadFonts();
  const f = useCurrentFrame();
  const starts = SHOTS.map((sh) => st(sh.s, sh.t ?? 0));
  const cur = Math.max(0, starts.findIndex((s0, i) => f >= s0 && (i === starts.length - 1 || f < starts[i + 1])));
  const curShot = SHOTS[cur];
  return (
    <AbsoluteFill style={{background: '#060c1c'}}>
      {SHOTS.map((sh, i) => {
        const from = starts[i], to = i < SHOTS.length - 1 ? starts[i + 1] : TOTAL_FRAMES;
        const d = to - from;
        if (d < 20) console.warn(`mc01: кадр ${i} (s=${sh.s}) короче 20 кадров: ${d}`);
        const ctx: Ctx = {d, at: (s, t = 0) => st(s, t) - from, end: (s) => en(s) - from};
        return <Sequence key={i} from={from} durationInFrames={Math.max(1, d)}><Fade>{sh.r(ctx)}</Fade></Sequence>;
      })}
      {curShot?.meter && <Meter v={glucoseAt(f / FPS)} />}
      {curShot?.timer && <Timer label={curShot.timer} />}
      {audio && <Audio src={staticFile('med/mc01/voice_timeline.wav')} />}
    </AbsoluteFill>
  );
};

// Проверка перед рендером: 1 кадр из каждой сцены (середина + 70 %), рендерится одной командой --sequence
import {Freeze} from 'remotion';
export const MC01_STILLS = SHOTS.length;
export const Mc01Stills: React.FC = () => {
  const i = useCurrentFrame();
  const starts = SHOTS.map((sh) => st(sh.s, sh.t ?? 0));
  const to = i < SHOTS.length - 1 ? starts[i + 1] : TOTAL_FRAMES;
  const target = Math.round(starts[i] + (to - starts[i]) * 0.7);
  return <Freeze frame={target}><Mc01 audio={false} /></Freeze>;
};
