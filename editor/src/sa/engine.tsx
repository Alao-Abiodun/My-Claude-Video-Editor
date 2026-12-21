/**
 * Engine for the AI Sales Assistant video: one edit from two source videos (I = intro / flow map, B = build),
 * two cuts (full / short), two formats (reel 9:16, feed 4:5).
 * Scenes are anchored to the speaker's own words in SOURCE seconds of a given video; each cut maps them onto its own
 * cleaned, sped-up voiceover through its word list (words_<cut>.json: w, s = time on the cut's audio, src, v).
 */
import React, {createContext, useContext, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, TILE, Icon, GradText, Glass, FPS} from '../kit';
import WS from './words_short.json';
import WF from './words_full.json';
import PS from './pieces_short.json';
import PF from './pieces_full.json';

export type Cut = 'short' | 'full';
export type V = 'I' | 'B';
export type Word = {w: string; s: number; e: number; src: number; v: V};
export type Piece = {v: V; src_a: number; src_b: number; out_a: number; out_b: number; tempo: number};
const DATA: Record<Cut, {W: Word[]; P: Piece[]}> = {short: {W: WS as Word[], P: PS as Piece[]}, full: {W: WF as Word[], P: PF as Piece[]}};
export const VID: Record<V, string> = {I: 'media/sa_intro.mp4', B: 'media/sa_build.mp4'};

export const F = (t: number) => Math.floor(t * FPS + 1e-6);
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/* ---------------- timeline of one cut ---------------- */
export class TL {
  W: Word[]; P: Piece[]; hits: number[] = []; voEnd: number;
  constructor(public cut: Cut) {
    this.W = DATA[cut].W; this.P = DATA[cut].P; this.voEnd = this.P[this.P.length - 1].out_b;
  }
  kept(src: number, v: V) { return this.P.some((p) => p.v === v && src >= p.src_a + 0.05 && src <= p.src_b - 0.05); }
  find(word: string, src: number, v: V): Word | null {
    const k = norm(word);
    let best: Word | null = null;
    for (const x of this.W) if (x.v === v && norm(x.w) === k && Math.abs(x.src - src) < 1.2 && (!best || Math.abs(x.src - src) < Math.abs(best.src - src))) best = x;
    return best;
  }
  /** time (on this cut's audio) of the spoken word near source second `src` of video `v`, without a pop */
  q(word: string, src: number, v: V = 'B'): number {
    const best = this.find(word, src, v);
    if (best) return best.s;
    if (this.kept(src, v)) throw new Error(`[${this.cut}] word "${word}" not found near ${v}${src}`);
    return this.at(src, v);
  }
  /** same, and the element pops (punch + sound) */
  w(word: string, src: number, v: V = 'B') { const t = this.q(word, src, v); if (this.has(word, src, v)) this.hits.push(t); return t; }
  has(word: string, src: number, v: V = 'B') { return !!this.find(word, src, v); }
  /** source second of video v -> this cut's second (a cut part snaps to the next kept word of that video, in edit order) */
  at(src: number, v: V = 'B') {
    for (const p of this.P) if (p.v === v && src >= p.src_a && src <= p.src_b) return p.out_a + (src - p.src_a) / p.tempo;
    let best: Piece | null = null;
    for (const p of this.P) if (p.v === v && p.src_a > src && (!best || p.src_a < best.src_a)) best = p;
    return best ? best.out_a : this.voEnd;
  }
  /** first spoken word of video v inside [a, b) of the source, or null when this cut skips that stretch */
  first(v: V, a: number, b: number) { return this.W.find((x) => x.v === v && x.src >= a - 0.01 && x.src < b) ?? null; }
}

/* ---------------- layout per format ---------------- */
export type Lay = {fmt: 'reel' | 'feed'; W: number; H: number; top: number; bottom: number; left: number; right: number; badge: number; k: number; cap: number; capSize: number; rec: {left: number; top: number; w: number; h: number}};
// all text stays above the bottom 20% and left of the right-edge app buttons
export const LAYS: Record<'reel' | 'feed', Lay> = {
  reel: {fmt: 'reel', W: 1080, H: 1920, top: 250, bottom: 1500, left: 70, right: 150, badge: 110, k: 1.12, cap: 1290, capSize: 74, rec: {left: 56, top: 330, w: 880, h: 880}},
  feed: {fmt: 'feed', W: 1080, H: 1350, top: 140, bottom: 1060, left: 70, right: 150, badge: 34, k: 0.9, cap: 880, capSize: 56, rec: {left: 56, top: 245, w: 880, h: 565}},
};
export type Env = {T: TL; lay: Lay; caps: boolean};
export const EnvCtx = createContext<Env>(null as unknown as Env);
export const useEnv = () => useContext(EnvCtx);
export const useL = () => useContext(EnvCtx).lay;

/* ---------------- primitives ---------------- */
type Dir = 'l' | 'r' | 'u' | 'd' | 's';
export const Pop: React.FC<{t: number; from?: Dir; children: React.ReactNode; style?: React.CSSProperties; bob?: number; until?: number}> = ({t, from = 's', children, style, bob = 0, until}) => {
  const f = useCurrentFrame();
  const vis = f >= F(t) && (until === undefined || f < F(until) + 6);
  const p = easeOut((f - F(t)) / 6);
  const out = until !== undefined ? clamp((f - F(until)) / 6) : 0;
  const d = 150 * (1 - p);
  const tr = {l: `translateX(${-d}px)`, r: `translateX(${d}px)`, u: `translateY(${d}px)`, d: `translateY(${-d}px)`, s: ''}[from];
  const sc = from === 's' ? 1.22 - 0.22 * p : 1.06 - 0.06 * p;
  const b = bob ? Math.sin((f / FPS) * 2.1 + bob) * 6 : 0;
  return <div style={{...style, opacity: vis ? 1 - out : 0, transform: `${tr} translateY(${b}px) scale(${sc * (1 - out * 0.2)})`}}>{children}</div>;
};

/** keyword: dim before it is spoken, gradient + pop on the word's frame */
export const K: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => {
  const f = useCurrentFrame();
  const on = f >= F(t);
  const p = easeOut((f - F(t)) / 6);
  return <span style={{display: 'inline-block', transform: on ? `scale(${1.25 - 0.25 * p})` : undefined, color: on ? undefined : 'rgba(255,255,255,.4)'}}>{on ? <GradText>{children}</GradText> : children}</span>;
};

/** headline: "*word*" = keyword (times in order), "|" = line break; words without a key show from the start */
export const HL: React.FC<{text: string; keys?: number[]; size: number; align?: 'left' | 'center'; style?: React.CSSProperties}> = ({text, keys = [], size, align = 'left', style}) => {
  const {k} = useL();
  let i = 0;
  return (
    <div style={{fontWeight: 800, fontSize: size * k, lineHeight: 1.08, letterSpacing: '-0.02em', color: '#fff', textAlign: align, ...style}}>
      {text.split('|').map((ln, li) => (
        <div key={li}>
          {ln.trim().split(' ').map((wd, wi) => {
            const key = wd.includes('*');
            const word = wd.replace(/\*/g, '');
            return <span key={wi} style={{marginRight: size * k * 0.22, display: 'inline-block'}}>{key ? <K t={keys[i++]}>{word}</K> : word}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

/** headline whose words appear one by one on their spoken frames (kinetic type) */
export const Kin: React.FC<{words: [string, number, boolean?][]; size: number; align?: 'left' | 'center'; breaks?: number[]}> = ({words, size, align = 'center', breaks = []}) => {
  const {k} = useL();
  const f = useCurrentFrame();
  return (
    <div style={{fontWeight: 800, fontSize: size * k, lineHeight: 1.08, letterSpacing: '-0.02em', color: '#fff', textAlign: align}}>
      {words.map(([wd, t, key], i) => {
        const p = easeOut((f - F(t)) / 6);
        return (
          <React.Fragment key={i}>
            <span style={{display: 'inline-block', marginRight: size * k * 0.22, opacity: f >= F(t) ? 1 : 0, transform: `translateY(${(1 - p) * 46}px) scale(${1.18 - 0.18 * p})`}}>{key ? <GradText>{wd}</GradText> : wd}</span>
            {breaks.includes(i) && <br />}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const PillTag: React.FC<{text: string; dot?: string; style?: React.CSSProperties}> = ({text, dot = '#ff5a5a', style}) => {
  const {k} = useL();
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 30 * k, fontWeight: 600, color: '#fff', padding: '10px 26px', borderRadius: 99, background: 'rgba(255,255,255,.09)', border: '2px solid rgba(255,255,255,.16)', alignSelf: 'flex-start', whiteSpace: 'nowrap', ...style}}>
      <span style={{width: 14, height: 14, borderRadius: 7, background: dot, boxShadow: `0 0 12px ${dot}`}} />
      {text}
    </div>
  );
};

export const Tile: React.FC<{c: string; icon: string; size: number}> = ({c, icon, size}) => (
  <div style={{width: size, height: size, flex: 'none', borderRadius: size * 0.26, background: TILE[c], display: 'grid', placeItems: 'center', boxShadow: '0 8px 20px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.35)'}}>
    <Icon n={icon} size={size * 0.52} />
  </div>
);

export const Card: React.FC<{c: string; icon: string; title: React.ReactNode; sub?: React.ReactNode; col?: boolean; big?: boolean; style?: React.CSSProperties}> = ({c, icon, title, sub, col, big, style}) => {
  const {k} = useL();
  const ts = (big ? 46 : 38) * k;
  return (
    <div style={{...Glass, display: 'flex', flexDirection: col ? 'column' : 'row', alignItems: col ? 'flex-start' : 'center', gap: 22 * k, padding: `${24 * k}px ${30 * k}px`, ...style}}>
      <Tile c={c} icon={icon} size={(big ? 92 : 76) * k} />
      <div>
        <div style={{fontWeight: 800, fontSize: ts, color: '#fff', lineHeight: 1.12}}>{title}</div>
        {sub && <div style={{fontWeight: 400, fontSize: ts * 0.66, color: 'rgba(255,255,255,.78)', marginTop: 4}}>{sub}</div>}
      </div>
    </div>
  );
};

/** content area of the format (shrinks above the captions when they are on); content that would not fit is scaled down to fit */
export const Box: React.FC<{children: React.ReactNode; justify?: string; align?: string; gap?: number; style?: React.CSSProperties}> = ({children, justify = 'center', align = 'stretch', gap = 34, style}) => {
  const {lay: l, caps} = useEnv();
  const bottom = caps ? l.cap - 30 : l.bottom;
  const avail = bottom - l.top;
  const ref = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  useLayoutEffect(() => {
    const h = ref.current?.offsetHeight ?? 0;
    const want = h > avail ? avail / h : 1;
    if (Math.abs(want - fit) > 0.005) setFit(want);
  });
  const top = justify === 'flex-start';
  return (
    <div style={{position: 'absolute', left: l.left, right: l.right, top: l.top, bottom: l.H - bottom, display: 'flex', flexDirection: 'column', justifyContent: top ? 'flex-start' : 'center'}}>
      <div ref={ref} style={{display: 'flex', flexDirection: 'column', justifyContent: justify, alignItems: align, gap: gap * l.k, transform: fit < 1 ? `scale(${fit})` : undefined, transformOrigin: top ? 'top left' : 'center center', ...style}}>{children}</div>
    </div>
  );
};

export const Count: React.FC<{to: number; t: number; from?: number; dur?: number}> = ({to, t, from = 0, dur = 0.5}) => {
  const tt = useCurrentFrame() / FPS;
  return <>{Math.round(from + easeOut((tt - t) / dur) * (to - from))}</>;
};

/* ---------------- scene wrapper ---------------- */
export type Enter = 'l' | 'r' | 'u' | 'zoom' | 'tilt' | 'wipe' | 'none';
export const Sc: React.FC<{a: number; b: number; enter: Enter; children: React.ReactNode; exitZoom?: boolean}> = ({a, b, enter, children, exitZoom}) => {
  const {T} = useEnv();
  const f = useCurrentFrame();
  const t = f / FPS;
  if (f < F(a) || f >= F(b) + 8) return null;
  const pin = easeOut((f - F(a)) / 8);
  const pout = clamp((f - F(b)) / 7);
  const d = (1 - pin) * 240;
  const tin = {l: `translateX(${d}px)`, r: `translateX(${-d}px)`, u: `translateY(${d}px)`, zoom: `scale(${1 + (1 - pin) * 0.35})`, tilt: `perspective(1600px) rotateY(${(1 - pin) * 28}deg) scale(${1 - (1 - pin) * 0.1})`, wipe: '', none: ''}[enter];
  const blurIn = enter === 'none' || enter === 'wipe' ? 0 : (1 - pin) * 10;
  let punch = 0;
  for (const h of T.hits) if (h >= a && h < b) {
    const x = (f - F(h)) / 8;
    if (x >= 0 && x < 1) punch = Math.max(punch, Math.sin(x * Math.PI));
  }
  const push = 1 + 0.01 * Math.max(0, t - a) / (1 + 0.05 * Math.max(0, t - a)) + 0.02 * punch;
  const out = exitZoom ? `scale(${1 + pout * 1.4})` : `translateX(${-pout * 170}px) scale(${1 - pout * 0.05})`;
  const clip = enter === 'wipe' ? `inset(0 ${(1 - pin) * 100}% 0 0 round 0px)` : undefined;
  return (
    <AbsoluteFill style={{opacity: 1 - pout, transform: `${tin} ${out} scale(${push})`, filter: blurIn + pout * 8 > 0.3 ? `blur(${blurIn + pout * 8}px)` : undefined, clipPath: clip}}>
      {enter === 'wipe' && pin < 1 && <div style={{position: 'absolute', top: 0, bottom: 0, left: `${pin * 100}%`, width: 90, marginLeft: -45, background: 'linear-gradient(90deg,transparent,rgba(255,210,63,.9),transparent)', zIndex: 60}} />}
      {children}
    </AbsoluteFill>
  );
};

/* ---------------- captions (word by word, key word in orange) ---------------- */
const KEYS = new Set(['hubspot', 'pinecone', 'rag', 'retrieval', 'generation', 'agent', 'agentic', 'chunks', 'chunk', 'documents', 'document', 'embedded', 'embedding', 'embeddings', 'escalate', 'grounded', 'slack', 'context', 'webhook', 'human', 'deal', 'trust', 'wrong', 'guess', 'price', 'n8n', 'drive', 'twenty', 'five', 'incoming', 'outgoing', 'decision', 'instructions', 'role', 'onboarding', 'growth', 'shipments', 'vector', 'index', 'indexing', 'llm', 'openai', 'schedule', 'invent', 'honest', 'correct', 'flooded', 'chatflow', 'reply', 'log', 'alert', 'similar', 'meaning', 'closest', 'memory', 'training', 'confidently', 'sales', 'assistant', 'architecture', 'questions', 'question', 'top', 'comments', 'shippers', 'brokers', 'freight', 'dispatch']); const _OLD = new Set(['n8n', 'groq', 'shopify', 'slack', 'sku', 'skus', 'restock', 'forecast', 'forecaster', 'automatically', 'stock', 'reorder', 'reordered', 'highlighted', 'highlight', 'seven', 'three', '90', '6', 'revenue', 'manual', 'guesswork', 'effectively', 'alert', 'velocity', 'window', 'order', 'sheet', 'sheets', 'paid', 'split', 'validate', 'hallucinate', 'high', 'medium', 'low', 'execute', 'catalog', 'trigger', 'merge', 'confidence', 'predicted', 'recommended', 'urgent', 'quickly', 'immediately', 'lead', 'safety', 'daily', 'review', 'true', 'done', 'running', 'stockout']);
export const Caps: React.FC<{a: number; b: number; keys?: string[]; top?: number}> = ({a, b, keys, top}) => {
  const {T, lay: l} = useEnv();
  const f = useCurrentFrame();
  const ks = keys ? new Set(keys) : KEYS;
  const ws = T.W.filter((x) => x.s >= a - 0.01 && x.s < b);
  const chunks: Word[][] = [];
  let cc: Word[] = [];
  ws.forEach((x, n) => {
    cc.push(x);
    const nx = ws[n + 1];
    if (cc.length >= 3 || /[.,!?]$/.test(x.w) || (nx && nx.s - x.e > 0.3)) { chunks.push(cc); cc = []; }
  });
  if (cc.length) chunks.push(cc);
  const live = [...chunks].reverse().find((c) => f >= F(c[0].s));
  if (!live) return null;
  const last = live[live.length - 1];
  if (f > F(last.e + 0.9)) return null; // nothing hangs on screen through a long pause
  let keyed = false;
  return (
    <div style={{position: 'absolute', left: l.left - 20, right: l.right - 20, top: top ?? l.cap, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px 18px', fontWeight: 800, fontSize: l.capSize, lineHeight: 1.15, color: '#fff', textShadow: '0 6px 24px rgba(0,0,0,.7)', zIndex: 45}}>
      {live.map((x, n) => {
        const clean = norm(x.w);
        const on = f >= F(x.s);
        const q = easeOut((f - F(x.s)) / 5);
        const key = !keyed && ks.has(clean);
        if (key) keyed = true;
        return (
          <span key={n} style={{display: 'inline-block', opacity: on ? 1 : 0, transform: `scale(${1.2 - 0.2 * q})`, ...(key ? {background: C.grad, color: '#1a1030', padding: '0 16px', borderRadius: 14, textShadow: 'none'} : {})}}>{x.w.replace(/[.,]$/, '')}</span>
        );
      })}
    </div>
  );
};

/* ---------------- screen recording: cropped, zoomed and ringed in sync with the voice ---------------- */
export const SRC_W = 1280, SRC_H = 728;
export type Cam = {t: number; cx: number; cy: number; z: number};
export type Ring = {t: number; b: number; x: number; y: number; w: number; h: number};
export type RChip = {t: number; b: number; text: string; bg?: string};
export type Blur = {a: number; b: number; x: number; y: number; w: number; h: number};
export type RecCfg = {cams: Cam[]; rings?: Ring[]; chips?: RChip[]; blurs?: Blur[]; pill: string; dot?: string; v?: V; mini?: number; minDone?: number[]};
export const Rec: React.FC<{a: number; b: number; enter: Enter; cfg: RecCfg}> = ({a, b, enter, cfg}) => {
  const {T, lay: l} = useEnv();
  const f = useCurrentFrame();
  const t = f / FPS;
  const R = l.rec;
  // camera moves the cut skipped collapse into the scene's opening framing
  const before = cfg.cams.filter((c) => c.t <= a + 0.01);
  const start = before.length ? before[before.length - 1] : cfg.cams[0];
  const cams = [{...start, t: a}, ...cfg.cams.filter((c) => c.t > a + 0.01)];
  let i = 0;
  for (let j = 0; j < cams.length; j++) if (cams[j].t <= t) i = j;
  const prev = cams[Math.max(0, i - 1)], cur = cams[i];
  const p = i === 0 ? 1 : easeOut((t - cur.t) / 0.32);
  const zfill = Math.max(1, (R.h / SRC_H) / (R.w / SRC_W));
  const z = Math.max(zfill, lerp(prev.z, cur.z, p) * (1 + 0.018 * Math.min(2.5, Math.max(0, t - cur.t - 0.32))));
  const s = (R.w / SRC_W) * z;
  const hw = R.w / 2 / s, hh = R.h / 2 / s;
  const cx = Math.min(SRC_W - hw, Math.max(hw, lerp(prev.cx, cur.cx, p)));
  const cy = Math.min(SRC_H - hh, Math.max(hh, lerp(prev.cy, cur.cy, p)));
  // the recording follows the voice piece by piece, so what is on screen matches what is said
  const ps = T.P.filter((x) => x.out_b > a && x.out_a < b + 0.4 && x.v === (cfg.v ?? 'B'));
  return (
    <Sc a={a} b={b} enter={enter}>
      <div style={{position: 'absolute', left: R.left, top: R.top - 80 * l.k}}><PillTag text={cfg.pill} dot={cfg.dot ?? C.g} /></div>
      <div style={{position: 'absolute', left: R.left, top: R.top, width: R.w, height: R.h, borderRadius: 34, overflow: 'hidden', border: `8px solid ${C.g}`, background: '#1c1c1c', boxShadow: '0 30px 80px rgba(0,0,0,.55)'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: SRC_W, height: SRC_H, transformOrigin: '0 0', transform: `translate(${R.w / 2 - cx * s}px, ${R.h / 2 - cy * s}px) scale(${s})`}}>
          {ps.map((pc, n) => {
            const nxt = ps[n + 1];
            const from = Math.max(F(pc.out_a), F(a) - 2);
            const to = nxt ? F(nxt.out_a) : F(b) + 10;
            const skip = (from / FPS - pc.out_a) * pc.tempo;
            return (
              <Sequence key={n} from={from} durationInFrames={Math.max(1, to - from)} layout="none">
                <OffthreadVideo src={staticFile(VID[pc.v])} muted trimBefore={Math.max(0, Math.round((pc.src_a + skip) * FPS))} playbackRate={pc.tempo} style={{width: SRC_W, height: SRC_H, position: 'absolute', left: 0, top: 0}} />
              </Sequence>
            );
          })}
          {(cfg.blurs ?? []).map((bl, n) => (t >= bl.a && t < bl.b ? <div key={n} style={{position: 'absolute', left: bl.x, top: bl.y, width: bl.w, height: bl.h, backdropFilter: 'blur(14px)', background: 'rgba(40,40,52,.72)', borderRadius: 8}} /> : null))}
        </div>
        {(cfg.rings ?? []).map((r, n) => {
          if (f < F(r.t) || t > r.b) return null;
          const q = easeOut((f - F(r.t)) / 6);
          const pad = 10;
          return <div key={n} style={{position: 'absolute', left: R.w / 2 + (r.x - cx) * s - pad, top: R.h / 2 + (r.y - cy) * s - pad, width: r.w * s + pad * 2, height: r.h * s + pad * 2, border: `7px solid ${C.o}`, borderRadius: 22, boxShadow: '0 0 0 2000px rgba(8,6,26,.38), 0 0 40px rgba(255,106,26,.8)', transform: `scale(${1.2 - 0.2 * q})`}} />;
        })}
        {(cfg.chips ?? []).map((c, n) => (f >= F(c.t) && t < c.b ? (
          <Pop key={n} t={c.t} style={{position: 'absolute', left: 24, top: 24}}>
            <div style={{background: c.bg ?? '#16a34a', color: '#fff', fontWeight: 800, fontSize: 38 * l.k, padding: '12px 28px', borderRadius: 99, boxShadow: '0 12px 30px rgba(0,0,0,.4)'}}>{c.text}</div>
          </Pop>
        ) : null))}
      </div>
      <Caps a={a} b={b} />
    </Sc>
  );
};
