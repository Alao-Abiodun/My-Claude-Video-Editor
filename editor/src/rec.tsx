import React from 'react';
import {OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Scene, useT, ease, useIn, C} from './kit';
import wordsJson from './words.json';

export type Cam = {cx: number; cy: number; z: number};
export type Shot = {a: number; b: number; from: Cam; to: Cam; tA?: number; tB?: number};
export type Ring = {a: number; b: number; x: number; y: number; w: number; h: number};
export type Chip = {a: number; b: number; text: string; bg?: string; x: number; y: number};
export type Word = {w: string; s: number; e: number};

const SRC_W = 1280, SRC_H = 704;
const BOX = {left: 160, top: 56, w: 1600, h: 880};
const BASE = BOX.w / SRC_W; // 1.25

const clampCam = ({cx, cy, z}: Cam): Cam => {
  const hw = SRC_W / 2 / z, hh = SRC_H / 2 / z;
  return {z, cx: Math.min(SRC_W - hw, Math.max(hw, cx)), cy: Math.min(SRC_H - hh, Math.max(hh, cy))};
};

const camAt = (shots: Shot[], t: number): Cam => {
  const s = shots.find((x) => t >= x.a && t < x.b) ?? shots[shots.length - 1];
  const p = ease(t, s.tA ?? s.a, s.tB ?? s.b);
  return clampCam({
    cx: s.from.cx + (s.to.cx - s.from.cx) * p,
    cy: s.from.cy + (s.to.cy - s.from.cy) * p,
    z: s.from.z + (s.to.z - s.from.z) * p,
  });
};

const RingBox: React.FC<{r: Ring; cam: Cam}> = ({r, cam}) => {
  const p = useIn(r.a, 11);
  const t = useT();
  const out = ease(t, r.b - 0.25, r.b);
  if (t < r.a || t > r.b) return null;
  const s = BASE * cam.z;
  const x = BOX.w / 2 + (r.x - cam.cx) * s;
  const y = BOX.h / 2 + (r.y - cam.cy) * s;
  const pad = 14;
  return (
    <div style={{position: 'absolute', left: x - pad, top: y - pad, width: r.w * s + pad * 2, height: r.h * s + pad * 2, border: `6px solid ${C.o}`, borderRadius: 26, boxShadow: '0 0 40px rgba(255,106,26,.7), inset 0 0 30px rgba(255,106,26,.25)', opacity: p * (1 - out), transform: `scale(${1.25 - 0.25 * p})`}} />
  );
};

/** label chip pinned to the frame (box pixels) */
const ChipBox: React.FC<{c: Chip}> = ({c}) => {
  const p = useIn(c.a, 9);
  const t = useT();
  if (t < c.a || t > c.b) return null;
  const out = ease(t, c.b - 0.25, c.b);
  return (
    <div style={{position: 'absolute', left: c.x, top: c.y, padding: '14px 28px', borderRadius: 99, background: c.bg ?? C.g, color: '#fff', fontWeight: 800, fontSize: 40, boxShadow: '0 12px 30px rgba(0,0,0,.35)', opacity: p * (1 - out), transform: `scale(${p})`}}>{c.text}</div>
  );
};

const Captions: React.FC<{a: number; b: number; words: Word[]; keys: Set<string>}> = ({a, b, words, keys}) => {
  const t = useT();
  const ws = words.filter((w) => w.s >= a - 0.05 && w.s < b);
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  ws.forEach((w) => {
    cur.push(w);
    if (cur.length >= 5 || /[.,!?]$/.test(w.w)) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  const live = [...chunks].reverse().find((c) => c[0].s <= t + 0.02);
  if (!live) return null;
  const last = live[live.length - 1];
  if (t > last.e + 0.7) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 966, display: 'flex', justifyContent: 'center', gap: 28, fontWeight: 800, fontSize: 58, letterSpacing: '-0.01em', color: '#15122e'}}>
      {live.map((w, i) => {
        const p = Math.min(1, Math.max(0, (t - w.s) / 0.12));
        if (t < w.s) return null;
        const clean = w.w.replace(/[^a-zA-Z0-9'-]/g, '');
        const key = keys.has(clean.toLowerCase());
        const speaking = t >= w.s && t <= w.e + 0.05;
        return (
          <span key={i} style={{display: 'inline-block', color: key ? C.o : '#15122e', transform: `translateY(${(1 - p) * 18}px) scale(${speaking ? 1.08 : 1})`, opacity: p}}>
            {w.w.replace(/[.,]$/, '')}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Screen recording in the green frame.
 * a/b: output seconds. videoAt: output second at which the source video's t=0 plays.
 */
export const Rec: React.FC<{
  a: number; b: number; shots: Shot[]; rings?: Ring[]; chips?: Chip[];
  src: string; videoAt: number; words: Word[]; keys: Set<string>;
}> = ({a, b, shots, rings = [], chips = [], src, videoAt, words, keys}) => {
  const t = useT();
  const {fps} = useVideoConfig();
  const cam = camAt(shots, t);
  const s = BASE * cam.z;
  const enter = useIn(a, 14);
  const from = Math.round(a * fps);
  return (
    <Scene a={a} b={b}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#f6f7fb,#e9ecf4)'}}>
        <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(30,30,80,.07) 1.6px,transparent 2px)', backgroundSize: '42px 42px'}} />
      </div>
      <div style={{position: 'absolute', left: BOX.left, top: BOX.top, width: BOX.w, height: BOX.h, borderRadius: 30, overflow: 'hidden', border: `7px solid ${C.g}`, boxShadow: '0 30px 70px rgba(30,40,90,.22)', transform: `scale(${0.92 + 0.08 * enter})`, background: '#1c1c1c'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: SRC_W, height: SRC_H, transformOrigin: '0 0', transform: `translate(${BOX.w / 2 - cam.cx * s}px, ${BOX.h / 2 - cam.cy * s}px) scale(${s})`}}>
          <Sequence from={from} durationInFrames={Math.round((b - a + 0.4) * fps)} layout="none">
            <OffthreadVideo src={staticFile(src)} muted trimBefore={Math.max(0, Math.round((a - videoAt) * fps))} style={{width: SRC_W, height: SRC_H}} />
          </Sequence>
        </div>
        {rings.map((r, i) => <RingBox key={i} r={r} cam={cam} />)}
        {chips.map((c, i) => <ChipBox key={i} c={c} />)}
      </div>
      <Captions a={a} b={b} words={words} keys={keys} />
    </Scene>
  );
};

/* ---------------- video 1 (main.mp4) ---------------- */
const V1 = {src: 'media/main.mp4', videoAt: 0, words: wordsJson as Word[], keys: new Set(['webhook', 'exceptions', 'automatically', 'phase', 'one', 'flags'])};

export const Rec1: React.FC = () => (
  <Rec
    {...V1}
    a={48.6}
    b={57}
    shots={[
      {a: 48.6, b: 50.5, from: {cx: 640, cy: 380, z: 1.0}, to: {cx: 560, cy: 380, z: 1.18}},
      {a: 50.5, b: 53.0, from: {cx: 200, cy: 380, z: 2.6}, to: {cx: 185, cy: 380, z: 2.85}},
      {a: 53.0, b: 57.2, from: {cx: 1000, cy: 365, z: 2.0}, to: {cx: 1030, cy: 365, z: 2.2}},
    ]}
    rings={[
      {a: 50.8, b: 53.0, x: 94, y: 338, w: 70, h: 92},
      {a: 53.4, b: 55.2, x: 897, y: 338, w: 70, h: 92},
      {a: 55.3, b: 57.0, x: 1054, y: 226, w: 70, h: 120},
    ]}
  />
);

export const Rec2: React.FC = () => (
  <Rec
    {...V1}
    a={74.1}
    b={79.5}
    shots={[
      {a: 74.1, b: 75.9, from: {cx: 640, cy: 380, z: 1.0}, to: {cx: 610, cy: 380, z: 1.08}},
      {a: 75.9, b: 80, tA: 75.9, tB: 77.2, from: {cx: 610, cy: 380, z: 1.08}, to: {cx: 262, cy: 388, z: 2.2}},
    ]}
    rings={[{a: 76.8, b: 79.6, x: 92, y: 335, w: 330, h: 112}]}
  />
);
