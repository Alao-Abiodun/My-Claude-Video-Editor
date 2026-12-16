import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Bg, Badge, C, FPS, ease} from './kit';
import {S1, S2, S3, S4, S5, S6, S7, S9, S10, S11, S13} from './scenes';
import {Rec1, Rec2} from './rec';
import speech from './speech.json';

export const DURATION = 85.5;

const REC: [number, number][] = [[48.6, 57], [74.1, 79.5]];

const BadgeLayer: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  // hide during screen recordings, fade around their edges
  let o = 1;
  for (const [a, b] of REC) o = Math.min(o, 1 - ease(t, a - 0.1, a + 0.2) + ease(t, b, b + 0.3));
  return <div style={{opacity: o}}><Badge /></div>;
};

const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 0, bottom: 0, height: 9, width: `${(f / (DURATION * FPS)) * 100}%`, background: C.grad, boxShadow: '0 0 14px rgba(255,140,40,.7)', zIndex: 50}} />
  );
};

/* music ducking: loud in gaps, low under the voice */
const SPANS = speech as [number, number][];
const musicVol = (f: number) => {
  const t = f / FPS;
  const LOW = 0.055, HIGH = 0.17, RAMP = 0.35;
  if (t < 2.7) return 0.26;
  if (t > 79.3) return 0.3;
  let d = Infinity;
  for (const [a, b] of SPANS) {
    if (t >= a - 0.1 && t <= b) return LOW;
    d = Math.min(d, Math.abs(t - (a - 0.1)), Math.abs(t - b));
  }
  return LOW + (HIGH - LOW) * Math.min(1, d / RAMP);
};

/* [time, sound, volume] */
const SFX: [number, string, number][] = [
  [0.3, 'hit', 0.55],
  [3.0, 'whoosh', 0.3], [5.5, 'pop', 0.35], [6.7, 'pop', 0.35],
  [8.0, 'whoosh', 0.28], [8.4, 'pop', 0.35], [9.4, 'pop', 0.35], [11.9, 'pop', 0.35],
  ...Array.from({length: 8}, (_, i) => [9.45 + i * 0.14, 'tick', 0.12] as [number, string, number]),
  [14.8, 'whoosh', 0.3], [17.0, 'pop', 0.4], [19.6, 'pop', 0.4], [22.6, 'pop', 0.4],
  [23.6, 'whoosh', 0.28], [23.9, 'pop', 0.4], [25.9, 'pop', 0.4], [28.1, 'pop', 0.4], [30.8, 'pop', 0.4],
  [32.8, 'whoosh', 0.28], ...Array.from({length: 6}, (_, i) => [33.2 + i * 0.15, 'tick', 0.14] as [number, string, number]),
  [34.9, 'pop', 0.3], [35.3, 'pop', 0.3], [35.7, 'pop', 0.3], [40.2, 'thud', 0.6],
  [41.9, 'whoosh', 0.32], [47.0, 'pop', 0.38], [47.9, 'pop', 0.38], [48.3, 'pop', 0.38],
  [48.5, 'whoosh', 0.3], [50.45, 'whoosh', 0.22], [52.95, 'whoosh', 0.22],
  [57.0, 'whoosh', 0.3], ...[0, 1, 2, 3, 4].map((i) => [58.8 + i * 0.5, 'pop', 0.3] as [number, string, number]),
  [62.0, 'whoosh', 0.28], [65.6, 'pop', 0.38], [65.9, 'whoosh', 0.16], [66.4, 'pop', 0.38], [66.6, 'whoosh', 0.16], [67.2, 'pop', 0.38],
  [68.6, 'whoosh', 0.28], [69.3, 'pop', 0.38], [70.3, 'pop', 0.38], [71.0, 'pop', 0.38],
  [73.8, 'whoosh', 0.5], [75.9, 'whoosh', 0.25],
  [79.5, 'whoosh', 0.32], [80.6, 'pop', 0.4], [81.6, 'slap', 0.5],
];

export const Main: React.FC = () => (
  <AbsoluteFill style={{fontFamily: 'Poppins, sans-serif', background: C.navy}}>
    <Bg />
    <S1 /><S2 /><S3 /><S4 /><S5 /><S6 /><S7 />
    <Rec1 />
    <S9 /><S10 /><S11 />
    <Rec2 />
    <S13 />
    <BadgeLayer />
    <Progress />

    <Audio src={staticFile('media/main.mp4')} volume={1} />
    <Audio src={staticFile('music.wav')} volume={musicVol} />
    {SFX.map(([t, n, v], i) => (
      <Sequence key={i} from={Math.round(t * FPS)} durationInFrames={45}>
        <Audio src={staticFile(`sfx/${n}.wav`)} volume={v} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
