// Клип «Ауырады кеудем» — 2D motion design, 16:9. Секции и строки — timing.ts.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../lib/fonts';
import {C, W, H, Confetti, Dombra, Garden, Heart, OrnamentBg, Person, Rosette, Scroll, Shanyrak, Steppe, Toi, back, clamp, ease, rnd} from './art';
import {BEAT, FPS, LINES, Line, SECTIONS, SONG_SEC, TICK_AT, barT, beatInfo} from './timing';

export const CLIP01_FRAMES = Math.round(SONG_SEC * FPS);
const TITLE = 'АУЫРАДЫ КЕУДЕМ';

const fitSize = (text: string, base: number, maxW: number) => Math.min(base, maxW / (text.length * 0.6));

const Lyric: React.FC<{l: Line; t: number}> = ({l, t}) => {
  const words = l.text.split(' ');
  const dur = l.t1 - l.t0; const span = Math.min(dur * 0.6, words.length * BEAT * 0.9);
  const out = clamp((l.t1 - t) / 0.25);
  const big = l.kind !== 'verse';
  const fs = fitSize(l.text, big ? 118 : 72, big ? 1700 : 1650);
  const {pulse} = beatInfo(t);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: big ? 70 : undefined, bottom: big ? undefined : 70, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: `0 ${fs * 0.28}px`, opacity: out, transform: big ? `scale(${1 + pulse * 0.03})` : undefined}}>
      {words.map((w, i) => {
        const k = clamp((t - l.t0 - (i / words.length) * span) / 0.18);
        const hot = /Орындаймын|бәрін/.test(w);
        return (
          <span key={i} style={{display: 'inline-block', fontFamily: 'Rubik', fontWeight: 900, fontSize: fs, lineHeight: 1.1,
            color: big ? (hot ? C.gold2 : '#fff') : (hot ? C.gold2 : C.milk), WebkitTextStroke: `${big ? 12 : 9}px ${C.ink}`, paintOrder: 'stroke fill',
            textShadow: '0 8px 24px rgba(0,0,0,0.55)', opacity: k, transform: `translateY(${(1 - back(k)) * 40}px) scale(${0.6 + 0.4 * back(k)})`}}>{w}</span>
        );
      })}
    </div>
  );
};

const secAt = (t: number) => SECTIONS.find((s) => t >= s.t0 && t < s.t1) ?? SECTIONS[SECTIONS.length - 1];

const Stage: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const sec = secAt(t); const u = (t - sec.t0) / (sec.t1 - sec.t0);
  const {x: bt, pulse: p} = beatInfo(t);
  const svg = (ch: React.ReactNode) => <svg width={W} height={H} style={{position: 'absolute'}}>{ch}</svg>;
  const scroll = (open: number, x: number, y: number, s: number) => svg(<g transform={`translate(${x},${y}) rotate(-3)`}><Scroll open={open} ticks={TICK_AT} t={t} s={s} /></g>);

  switch (sec.name) {
    case 'intro': {
      const ti = ease((t - 0.6) / 1.2), to = 1 - ease((t - 12.5) / 1.5);
      const hey = clamp((t - B(0)) / 0.3) * (1 - clamp((t - 3) / 0.6));
      return <>
        <Steppe t={t} />
        {svg(<g transform={`translate(${W / 2},${H * 0.42})`} opacity={ti * to}>
          <g transform={`scale(${1.3 + p * 0.06}) rotate(${t * 10})`}><circle r={150} fill="none" stroke={C.gold} strokeWidth={4} strokeDasharray={942} strokeDashoffset={942 * (1 - ti)} /><Rosette r={1.6} color={C.gold} sw={5} /></g>
        </g>)}
        <div style={{position: 'absolute', top: H * 0.42 + 190, width: W, textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, fontSize: 96, color: C.gold2, WebkitTextStroke: `10px ${C.ink}`, paintOrder: 'stroke fill', opacity: ti * to, letterSpacing: 6}}>{TITLE}</div>
        {hey > 0 && svg(<g transform={`translate(${W / 2},${H * 0.42}) scale(${0.5 + hey * 2.5})`} opacity={1 - hey * 0.7}>{Array.from({length: 12}, (_, i) => <rect key={i} x={-4} y={-200} width={8} height={80} fill={C.gold2} transform={`rotate(${i * 30})`} />)}</g>)}
      </>;
    }
    case 'verse1': {
      const li = Math.floor(u * 8);
      const dawn = ease((t - barT(15)) / (BEAT * 6));
      const meet = ease((t - sec.t0) / 2.5);
      const fire = ease((t - barT(9)) / 1.5);
      const scr = li >= 2 && li < 4 ? clamp((t - barT(11)) / 1.6) : 0;
      return <>
        <Steppe t={t} dawn={dawn} />
        {svg(<>
          <Person x={W / 2 - 520 + (1 - meet) * -500} y={940} s={0.95} kind="boy" bt={bt} frame={frame} look={1} arms={li >= 6 ? 'hold' : 'down'} />
          <Person x={W / 2 + 520 + (1 - meet) * 500} y={940} s={0.9} kind="girl" bt={bt} frame={frame} look={-1} arms={li >= 2 && li < 4 ? 'offer' : 'down'} />
          {li < 2 || li >= 4 ? <g transform={`translate(${W / 2},${430 - Math.sin(t * 2) * 10}) scale(${(1.6 + p * 0.12) * ease((t - barT(7) - 1) / 1)})`}><Heart t={t} fire={li >= 1 ? fire : 0} /></g> : null}
        </>)}
        {scr > 0 && scroll(scr, W / 2 + 40, 470, 0.95)}
      </>;
    }
    case 'chorus1': case 'chorus3': {
      const c3 = sec.name === 'chorus3';
      return <>
        <OrnamentBg t={t} p={p} bg={c3 ? '#063a44' : '#3a0614'} bg2={c3 ? C.teal2 : C.red2} c={C.gold} speed={c3 ? 1.6 : 1} />
        {c3 && <Confetti t={t} n={60} />}
        {svg(<>
          <Person x={c3 ? 520 : 600} y={1010} s={1.05} kind="boy" bt={bt} frame={frame} dance={1} />
          {c3 && <Person x={980} y={1010} s={0.98} kind="girl" bt={bt + 0.5} frame={frame} dance={1} />}
        </>)}
        {scroll(1, c3 ? 1520 : 1360, 640, 0.78)}
      </>;
    }
    case 'dance':
      return <><Toi t={t} p={p} bt={bt} beams />
        {svg(<><Person x={W / 2 - 230} y={990} s={1} kind="boy" bt={bt} frame={frame} dance={1} /><Person x={W / 2 + 230} y={990} s={0.95} kind="girl" bt={bt + 0.5} frame={frame} dance={1} /></>)}
      </>;
    case 'dombra': {
      const tk = TICK_AT[2]; const show = clamp((t - tk + 1.2) / 0.5);
      return <>
        <OrnamentBg t={t} p={p} bg="#2a0a08" bg2="#7a3a14" c={C.gold2} speed={0.6} />
        {svg(<>
          <circle cx={W / 2 - 40} cy={H / 2 + 60} r={430} fill="#ffd86b" opacity={0.12 + p * 0.08} />
          <g transform={`translate(${W / 2 + 60},${H / 2 + 120}) rotate(${-58 + Math.sin(t) * 2}) scale(${1.02 + p * 0.03})`}><Dombra t={t} p={p} /></g>
          {Array.from({length: 10}, (_, i) => { const a = ((t * 0.6 + rnd(i)) % 1); return <text key={i} x={W / 2 + 160 + rnd(i + 2) * 600 - 200} y={700 - a * 600} fontSize={60 + rnd(i) * 40} fill={C.gold2} opacity={(1 - a) * 0.9} fontFamily="serif">♪</text>; })}
        </>)}
        {show > 0 && scroll(1, 1500, 560, 0.7 * ease(show))}
      </>;
    }
    case 'verse2': {
      const li = LINES.filter((l) => l.t0 < t && l.t0 >= sec.t0).length - 1;
      const bouquet = li >= 5;
      const tickNear = TICK_AT.some((k) => t > k - 1.5 && t < k + 2.5);
      return <>
        <Garden t={t} p={p} />
        {svg(<>
          <Person x={720 + Math.sin(t * 0.5) * 40} y={1000} s={0.95} kind="boy" bt={bt * 0.5} frame={frame} dance={0.25} arms={bouquet ? 'offer' : 'down'} look={1} />
          {bouquet && <g transform={`translate(${720 + Math.sin(t * 0.5) * 40 + 160},${640 - Math.abs(Math.sin(Math.PI * bt * 0.5)) * 11})`}>
            {Array.from({length: 7}, (_, i) => <g key={i} transform={`rotate(${(i - 3) * 14}) translate(0,-70)`}><path d="M0 70 L0 0" stroke="#2f8a3a" strokeWidth={6} /><path d="M0 0 C-22 -4 -22 -38 -12 -46 L0 -30 L12 -46 C22 -38 22 -4 0 0 Z" fill={i % 3 === 1 ? '#fff7ec' : C.red} /></g>)}
          </g>}
          {li >= 6 && <Person x={1300} y={1000} s={0.9} kind="girl" bt={bt * 0.5} frame={frame} dance={0.2} look={-1} arms="hold" />}
        </>)}
        {tickNear && scroll(1, 1580, 420, 0.55)}
      </>;
    }
    case 'chorus2':
      return <><Toi t={t} p={p} bt={bt} />
        <Confetti t={t} n={50} o={0.8} />
        {svg(<><Person x={W / 2 - 220} y={980} s={1} kind="boy" bt={bt} frame={frame} dance={1} /><Person x={W / 2 + 220} y={980} s={0.95} kind="girl" bt={bt + 0.5} frame={frame} dance={1} /></>)}
        {TICK_AT[5] + 2.5 > t && scroll(1, 1620, 420, 0.5)}
      </>;
    case 'pause':
      return <><AbsoluteFill style={{background: '#fff3e0'}} />
        {svg(<g transform={`translate(${W / 2},${H / 2}) scale(${3 + u * 0.6})`}><Heart t={t} fire={1} /></g>)}
      </>;
    case 'outro': {
      const end = ease((t - barT(110)) / 2);
      return <>
        <Shanyrak t={t} p={p} glow={end} />
        {svg(<g transform={`translate(${W / 2},${H / 2 + 300})`}>
          <Person x={-120} y={0} s={0.75} kind="boy" bt={bt} frame={frame} dance={1 - end} arms={end > 0.5 ? 'hold' : 'down'} look={end} />
          <Person x={120} y={0} s={0.7} kind="girl" bt={bt + 0.5} frame={frame} dance={1 - end} arms={end > 0.5 ? 'hold' : 'down'} look={-end} />
          {end > 0 && <g transform={`translate(0,-400) scale(${end})`}><Heart t={t} fire={1} s={0.9} /></g>}
        </g>)}
        {end > 0 && <div style={{position: 'absolute', top: 70, width: W, textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, fontSize: 110, color: C.gold2, WebkitTextStroke: `12px ${C.ink}`, paintOrder: 'stroke fill', opacity: end * (1 - ease((t - SONG_SEC + 2.5) / 2)), letterSpacing: 6}}>{TITLE}</div>}
      </>;
    }
  }
  return null;
};
const B = (k: number) => barT(k);

export const Clip01: React.FC<{audio?: boolean}> = ({audio = true}) => {
  loadFonts();
  const frame = useCurrentFrame(); const t = frame / FPS;
  const {pulse} = beatInfo(t);
  const line = LINES.find((l) => t >= l.t0 - 0.05 && t < l.t1);
  // вспышка на стыках секций
  const edge = Math.min(...SECTIONS.map((s) => Math.abs(t - s.t0)));
  const flash = 1 - clamp(edge / 0.25);
  const zoom = 1.02 + pulse * 0.012;
  const fadeOut = 1 - ease((t - SONG_SEC + 1.2) / 1.2);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <AbsoluteFill style={{transform: `scale(${zoom}) translate(${Math.sin(t * 0.3) * 8}px, ${Math.cos(t * 0.23) * 6}px)`}}>
        <Stage t={t} frame={frame} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 55%, rgba(10,0,20,0.5) 100%)'}} />
      {line && t > 0.3 && <Lyric l={line} t={t} />}
      {flash > 0 && t > 1 && <AbsoluteFill style={{background: '#fff6e0', opacity: flash * 0.75}} />}
      <AbsoluteFill style={{background: '#000', opacity: 1 - fadeOut}} />
      {audio && <Audio src={staticFile('clip01/song.mp3')} />}
    </AbsoluteFill>
  );
};
