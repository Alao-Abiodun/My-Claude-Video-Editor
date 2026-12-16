import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Bg, Badge, C, FPS, TILE, Icon, Glass, GradText} from '../kit';
import wordsJson from './words.json';
import plan from './plan.json';

/**
 * Full-length vertical Reel of Order-Placed: the original timeline, nothing cut.
 * Every highlight is keyed to a forced-aligned word start (scripts/align_words.py) and
 * appears on exactly that frame: no fade-in, a pop from 1.22x scale.
 */
type W = {w: string; s: number; e: number};
const WORDS = wordsJson as W[];
const VO_END = 299.6;
export const FULL_DURATION = VO_END + 4.6;

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9$.' ]/g, '').replace(/^\.+|\.+$/g, '');
/** aligned start of `word` nearest `near` seconds */
export const wt = (word: string, near: number) => {
  let best: W | undefined;
  for (const x of WORDS) if (norm(x.w) === word && Math.abs(x.s - near) < 1.5 && (!best || Math.abs(x.s - near) < Math.abs(best.s - near))) best = x;
  if (!best) throw new Error(`anchor not found: ${word} @${near}`);
  return best.s;
};
/** frame on which a highlight keyed to time t appears */
// a highlight shows on the frame that contains the word's start (15 ms margin) -> never a frame late
const F = (t: number) => Math.floor((t - 0.015) * FPS);
const useF = () => useCurrentFrame();
/** pop factor: null before the anchor frame, then scale 1.22→1 over 6 frames */
const pop = (f: number, t: number) => {
  const k = f - F(t);
  if (k < 0) return null;
  const x = Math.min(1, k / 6);
  return 1 + 0.22 * (1 - x) * (1 - x);
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/* ---------------- layout (1080×1920) ---------------- */
const SRC_W = 1280, SRC_H = 704;
const FULL = {left: 43, top: 505, w: 994, h: 795};
const STRIP = {left: 43, top: 925, w: 994, h: 400};
const CAP_TOP = 1390;
const SPLIT: [number, number][] = [[66.2, 80.2], [101.6, 112.5], [151.6, 160.7], [252.4, 263.8], [263.8, VO_END]];
const splitAmt = (t: number) => {
  let v = 0;
  for (const [a, b] of SPLIT) v = Math.max(v, Math.min(easeOut((t - a) / 0.3), 1 - easeOut((t - b) / 0.3)));
  return t >= VO_END ? 0 : v;
};

/* ---------------- camera ---------------- */
type Cam = {t: number; cx: number; cy: number; z: number};
const CAMS = (plan.cams as Cam[]).filter((c) => c.t < VO_END);
const FIT = (FULL.w / SRC_W) / (FULL.h / SRC_H); // z that shows the whole frame in the card
const START: Cam = {t: 0, cx: 640, cy: 352, z: FIT};
const drift = (c: Cam, t: number) => (c === START ? c : {...c, z: c.z * (1 + 0.022 * Math.min(6, Math.max(0, t - c.t)))});
const camAt = (t: number): Cam => {
  let i = -1;
  for (let k = 0; k < CAMS.length; k++) if (CAMS[k].t <= t) i = k;
  if (i < 0) return START;
  const prev = drift(i > 0 ? CAMS[i - 1] : START, CAMS[i].t);
  const k = CAMS[i];
  const p = easeOut((t - k.t) / 0.32);
  const z = lerp(prev.z, k.z, p) * (1 + 0.022 * Math.min(6, Math.max(0, t - k.t - 0.32)));
  return {t, cx: lerp(prev.cx, k.cx, p), cy: lerp(prev.cy, k.cy, p), z};
};

type Ring = {a: number; b: number; x: number; y: number; w: number; h: number};
const RINGS = plan.rings as Ring[];

/* ---------------- headers ---------------- */
type Head = {a: number; b: number; pill: string; dot: string; title: string; keys: [string, number][]};
const HEADS: Head[] = [
  {a: 0, b: 11.0, pill: 'Phase 1 of 5', dot: C.y, title: 'Phase *1:* *Order* *placed*', keys: [['1', 1.70], ['order', 4.66], ['placed', 5.08]]},
  {a: 11.0, b: 19.3, pill: 'Live demo', dot: C.g, title: 'Watch it *execute*', keys: [['execute', 14.22]]},
  {a: 19.3, b: 29.5, pill: 'Shopify', dot: C.g, title: 'Simulate a *payment*', keys: [['payments', 25.66]]},
  {a: 29.5, b: 47.0, pill: 'n8n', dot: '#8b5cf6', title: '*Webhook* *triggers*', keys: [['webhook', 30.28], ['trigger', 31.86]]},
  {a: 47.0, b: 58.0, pill: 'Step 1 of 7', dot: '#8b5cf6', title: 'Shopify → *webhook*', keys: [['webhook', 49.06]]},
  {a: 58.0, b: 80.2, pill: 'Step 2 of 7', dot: C.o, title: '*Normalize* the data', keys: [['normalizing', 65.20]]},
  {a: 80.2, b: 101.6, pill: 'Step 3 of 7', dot: '#8b5cf6', title: '*Respond* to *Shopify*', keys: [['respond', 83.28], ['shopify', 86.06]]},
  {a: 101.6, b: 112.5, pill: 'Step 4 of 7', dot: C.g, title: 'Create a shipping *label*', keys: [['label', 108.06]]},
  {a: 112.5, b: 151.6, pill: 'Goshippo API', dot: C.g, title: 'Order created in *Goshippo*', keys: [['goshippo', 115.16]]},
  {a: 151.6, b: 160.7, pill: 'Step 5 of 7', dot: C.o, title: 'Fire a *Placed* *Order* *event*', keys: [['place', 156.90], ['order', 157.22], ['event', 158.10]]},
  {a: 160.7, b: 202.2, pill: 'Klaviyo', dot: C.o, title: 'See it in *Klaviyo*', keys: [['klaviyo', 170.34]]},
  {a: 202.2, b: 222.2, pill: 'Step 6 of 7', dot: C.g, title: 'Log to *Google* *Sheets*', keys: [['google sheets', 205.84], ['google sheets', 205.84]]},
  {a: 222.2, b: 252.4, pill: 'Step 7 of 7', dot: C.o, title: 'Check for *VIP* orders', keys: [['vip', 223.86]]},
  {a: 252.4, b: 263.8, pill: 'VIP alert', dot: C.o, title: 'VIP? *Alert* *Slack*', keys: [['alert', 255.08], ['slack', 255.86]]},
  {a: 263.8, b: 284.4, pill: 'Recap', dot: C.g, title: '*Phase* *1* recap', keys: [['phase', 269.10], ['one', 269.44]]},
  {a: 284.4, b: VO_END, pill: 'Up next', dot: C.y, title: 'Next: *Phase* *2*', keys: [['phase', 293.98], ['two', 294.88]]},
];
const HEAD_T = HEADS.map((h) => h.keys.map(([w, n]) => wt(w, n)));

const Header: React.FC = () => {
  const f = useF();
  const t = f / FPS;
  const hi = HEADS.findIndex((h) => t >= h.a && t < h.b);
  if (hi < 0) return null;
  const h = HEADS[hi];
  const enter = easeOut((t - h.a) / 0.22);
  const toks = h.title.split(' ');
  const plainLen = h.title.replace(/\*/g, '').length;
  const size = Math.min(84, Math.floor(1700 / plainLen));
  let ki = 0;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 238, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', opacity: hi === 0 ? 1 : enter, transform: `translateY(${hi === 0 ? 0 : (1 - enter) * -40}px)`}}>
      <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 600, color: '#fff', padding: '10px 26px', borderRadius: 99, background: 'rgba(255,255,255,.09)', border: '2px solid rgba(255,255,255,.16)'}}>
        <span style={{width: 15, height: 15, borderRadius: 8, background: h.dot, boxShadow: `0 0 14px ${h.dot}`}} />{h.pill}
      </div>
      <div style={{fontWeight: 800, fontSize: size, lineHeight: 1.1, letterSpacing: '-0.02em', color: '#fff', marginTop: 22, whiteSpace: 'nowrap'}}>
        {toks.map((tok, i) => {
          const key = tok.startsWith('*');
          const word = tok.replace(/\*/g, '');
          let style: React.CSSProperties = {};
          if (key) {
            const s = pop(f, HEAD_T[hi][ki++]);
            style = s === null ? {color: 'rgba(255,255,255,.28)'} : {transform: `scale(${s})`};
            return <span key={i} style={{display: 'inline-block', marginRight: size * 0.24, ...style}}>{s === null ? word : <GradText>{word}</GradText>}</span>;
          }
          return <span key={i} style={{display: 'inline-block', marginRight: size * 0.24}}>{word}</span>;
        })}
      </div>
    </div>
  );
};

/* ---------------- chips over the recording (keyed to words) ---------------- */
type ChipDef = {t: number; b: number; text: string; icon?: string; bg?: string; fg?: string};
const ch = (w: string, n: number, b: number, text: string, icon?: string, bg: string = C.g, fg = '#05230f'): ChipDef => ({t: wt(w, n), b, text, icon, bg, fg});
const CHIPS: ChipDef[] = [
  ch('places', 6.90, 9.3, 'Order placed', 'cart', C.o, '#2a1200'),
  ch('checkout', 9.36, 11.0, 'Checkout complete', 'check'),
  ch('paid', 28.42, 29.5, 'PAID', 'check'),
  ch('webhook', 30.28, 32.4, 'n8n webhook', 'hook', '#8b5cf6', '#fff'),
  ch('executed', 45.60, 47.0, 'Workflow executed', 'check'),
  ch('set', 64.34, 66.2, 'Set node', 'edit', C.o, '#2a1200'),
  ch('retry', 92.64, 95.3, 'No retry', 'check'),
  ch('code', 95.38, 101.6, '200 OK', 'check'),
  ch('paid', 127.02, 128.1, 'PAID', 'check'),
  ch('live', 140.52, 142.5, 'Live dashboard', 'layers', C.o, '#2a1200'),
  ch('label', 149.98, 151.6, 'Label ready', 'tag'),
  ch('activity', 177.88, 180.1, 'Activity feed', 'layers', C.o, '#2a1200'),
  ch('id', 209.58, 211.5, 'order_id', 'id', C.y, '#2a1f00'),
  ch('number', 211.54, 213.3, 'order_number', 'id', C.y, '#2a1f00'),
  ch('$24.95', 244.56, 248.4, '$24.95 < $250', 'dollar', '#e0335a', '#fff'),
  ch('thank', 296.48, VO_END, 'Thanks for watching', 'star'),
];
const Chips: React.FC<{box: {left: number; top: number; w: number; h: number}}> = ({box}) => {
  const f = useF();
  const t = f / FPS;
  const live = CHIPS.filter((c) => f >= F(c.t) && t < c.b);
  // the "running" status while the workflow executes and nobody speaks (no word to key to)
  const running = t >= 32.6 && t < wt('okay', 40.18);
  return (
    <div style={{position: 'absolute', left: box.left, top: box.top, width: box.w, height: box.h, pointerEvents: 'none', zIndex: 12}}>
      <div style={{position: 'absolute', right: 26, top: 26, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14}}>
        {running && (
          <div style={{display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(20,16,50,.88)', border: `3px solid ${C.o}`, color: '#fff', fontWeight: 800, fontSize: 40, padding: '12px 28px', borderRadius: 99}}>
            <span style={{width: 18, height: 18, borderRadius: 9, background: C.o, opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 5))}} />Workflow running{'.'.repeat(1 + (Math.floor(t * 3) % 3))}
          </div>
        )}
        {live.map((c, i) => {
          const s = pop(f, c.t)!;
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, background: c.bg, color: c.fg, fontWeight: 800, fontSize: 44, padding: '12px 30px 12px 18px', borderRadius: 99, boxShadow: '0 12px 30px rgba(0,0,0,.45)', transform: `scale(${s})`, transformOrigin: 'right center'}}>
              {c.icon && <span style={{display: 'grid', placeItems: 'center', width: 48, height: 48, borderRadius: 24, background: 'rgba(0,0,0,.18)'}}><Icon n={c.icon} size={30} stroke={2.6} /></span>}
              {c.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- recording card ---------------- */
const RecCard: React.FC<{punch: number}> = ({punch}) => {
  const f = useF();
  const t = f / FPS;
  const m = splitAmt(t);
  const box = {left: FULL.left, top: lerp(FULL.top, STRIP.top, m), w: FULL.w, h: lerp(FULL.h, STRIP.h, m)};
  const base = Math.max(box.w / SRC_W, box.h / SRC_H);
  const c = camAt(t);
  const z = Math.max(Math.min(1, c.z), lerp(c.z, c.z * 0.8, m));
  const s = base * z;
  const hw = box.w / 2 / s, hh = box.h / 2 / s;
  const cx = hw * 2 >= SRC_W ? SRC_W / 2 : Math.min(SRC_W - hw, Math.max(hw, c.cx));
  const cy = hh * 2 >= SRC_H ? SRC_H / 2 : Math.min(SRC_H - hh, Math.max(hh, c.cy));
  if (t >= VO_END) return null;
  return (
    <>
      <div style={{position: 'absolute', left: box.left, top: box.top, width: box.w, height: box.h, borderRadius: 36, overflow: 'hidden', border: `9px solid ${C.g}`, background: '#1c1c1c', boxShadow: '0 30px 80px rgba(0,0,0,.55)', transform: `scale(${punch})`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: SRC_W, height: SRC_H, transformOrigin: '0 0', transform: `translate(${box.w / 2 - cx * s}px, ${box.h / 2 - cy * s}px) scale(${s})`}}>
          <OffthreadVideo src={staticFile('media/order_full.mp4')} muted style={{width: SRC_W, height: SRC_H}} />
        </div>
        {RINGS.filter((r) => f >= F(r.a) && t < r.b).map((r, i) => {
          const p = pop(f, r.a)!;
          const pad = 12;
          return <div key={i} style={{position: 'absolute', left: box.w / 2 + (r.x - cx) * s - pad, top: box.h / 2 + (r.y - cy) * s - pad, width: r.w * s + pad * 2, height: r.h * s + pad * 2, border: `7px solid ${C.o}`, borderRadius: 22, boxShadow: '0 0 40px rgba(255,106,26,.8), inset 0 0 24px rgba(255,106,26,.25)', transform: `scale(${p})`}} />;
        })}
      </div>
      <Chips box={box} />
    </>
  );
};

/* ---------------- split-zone graphics (between header and strip) ---------------- */
const Zone: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const t = useF() / FPS;
  if (t < a || t >= b) return null;
  const e = easeOut((t - a) / 0.25);
  return <div style={{position: 'absolute', left: 40, right: 40, top: 470, height: 440, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: e, transform: `scale(${0.94 + 0.06 * e})`}}>{children}</div>;
};
const Pop: React.FC<{t: number; until?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({t, until, children, style}) => {
  const f = useF();
  const s = pop(f, t);
  if (s === null || (until !== undefined && f >= F(until))) return null;
  return <div style={{transform: `scale(${s})`, ...style}}>{children}</div>;
};
const Bubble: React.FC<{c: string; icon: string; label: string; t: number; size?: number}> = ({c, icon, label, t, size = 160}) => {
  const f = useF();
  const s = pop(f, t);
  return (
    <div style={{width: size + 80, textAlign: 'center', opacity: s === null ? 0.22 : 1, transform: `scale(${s ?? 0.9})`}}>
      <div style={{width: size, height: size, margin: '0 auto', borderRadius: '50%', background: s === null ? 'rgba(255,255,255,.12)' : TILE[c], display: 'grid', placeItems: 'center', boxShadow: s === null ? 'none' : '0 16px 36px rgba(0,0,0,.35), inset 0 6px 12px rgba(255,255,255,.3)'}}>
        <Icon n={icon} size={size * 0.46} stroke={1.9} />
      </div>
      <div style={{marginTop: 16, fontWeight: 700, fontSize: 32, color: '#fff'}}>{label}</div>
    </div>
  );
};
const PillTag: React.FC<{t: number; text: string}> = ({t, text}) => (
  <Pop t={t} style={{display: 'inline-block', margin: 8}}>
    <span style={{...Glass, display: 'inline-block', padding: '12px 26px', borderRadius: 99, fontWeight: 700, fontSize: 36, color: '#fff'}}><span style={{color: C.y}}>●</span> {text}</span>
  </Pop>
);
const Tick: React.FC<{label: string; t: number}> = ({label, t}) => {
  const f = useF();
  const s = pop(f, t);
  return (
    <div style={{...Glass, display: 'flex', alignItems: 'center', gap: 20, padding: '13px 24px', borderRadius: 18, width: 820, opacity: s === null ? 0.4 : 1, border: s === null ? Glass.border : `2px solid ${C.g}`}}>
      <div style={{width: 46, height: 46, borderRadius: 23, flex: 'none', display: 'grid', placeItems: 'center', background: s === null ? 'rgba(255,255,255,.14)' : 'linear-gradient(135deg,#4ade80,#16a34a)', transform: `scale(${s ?? 1})`}}>
        {s !== null && <Icon n="check" size={28} stroke={3} />}
      </div>
      <div style={{fontWeight: 700, fontSize: 34, color: '#fff'}}>{label}</div>
    </div>
  );
};

const Graphics: React.FC = () => {
  const f = useF();
  const t = f / FPS;
  const t200 = wt('200', 70.54), t12 = wt('12', 77.44), tFields = wt('fields', 78.14);
  const tTwo = wt('two', 294.88);
  return (
    <>
      {/* 200+ fields → 12 */}
      <Zone a={66.2} b={80.2}>
        <div style={{display: 'flex', alignItems: 'center', gap: 34, fontWeight: 800, letterSpacing: '-0.03em'}}>
          <Pop t={t200}><div style={{fontSize: 190, lineHeight: 1, opacity: f >= F(t12) ? 0.45 : 1}}><GradText>200+</GradText></div></Pop>
          <Pop t={t12}><div style={{fontSize: 120, color: '#fff'}}>→</div></Pop>
          <Pop t={t12}><div style={{fontSize: 190, lineHeight: 1}}><GradText>12</GradText></div></Pop>
        </div>
        <div style={{fontSize: 40, color: 'rgba(255,255,255,.85)', marginTop: 6, opacity: f >= F(t200) ? 1 : 0}}>fields</div>
        <div style={{marginTop: 18, display: 'flex', flexWrap: 'wrap', justifyContent: 'center'}}>
          <PillTag t={tFields} text="order_id" /><PillTag t={tFields} text="customer_email" /><PillTag t={tFields} text="total_price" />
        </div>
      </Zone>
      {/* Goshippo label */}
      <Zone a={101.6} b={112.5}>
        <Pop t={wt('goshippo', 104.52)}><div style={{...Glass, padding: '12px 36px', borderRadius: 99, fontWeight: 800, fontSize: 54, color: '#fff'}}><GradText>Goshippo</GradText></div></Pop>
        <div style={{display: 'flex', gap: 10, marginTop: 26, minHeight: 230}}>
          <Bubble c="g" icon="tag" label="Create label" t={wt('create', 106.52)} />
          <Bubble c="o" icon="print" label="Print it" t={wt('print', 109.48)} />
          <Bubble c="p" icon="hand" label="Give to customer" t={wt('give', 111.32)} />
        </div>
      </Zone>
      {/* Klaviyo event */}
      <Zone a={151.6} b={160.7}>
        <Pop t={wt('klaviyo', 153.78)}><div style={{...Glass, padding: '12px 36px', borderRadius: 99, fontWeight: 800, fontSize: 54, color: '#fff'}}><GradText>Klaviyo</GradText></div></Pop>
        <div style={{marginTop: 30, minHeight: 190}}>
          <Pop t={wt('place', 156.90)}>
            <div style={{...Glass, display: 'flex', alignItems: 'center', gap: 26, padding: '30px 44px', borderRadius: 30, transform: `scale(${pop(f, wt('place', 160.02)) ?? 1})`}}>
              <div style={{width: 96, height: 96, borderRadius: 26, background: TILE.o, display: 'grid', placeItems: 'center'}}><Icon n="mail" size={54} /></div>
              <div style={{textAlign: 'left'}}><div style={{fontSize: 30, color: 'rgba(255,255,255,.7)'}}>Event</div><div style={{fontWeight: 800, fontSize: 60, color: '#fff'}}>Placed Order</div></div>
            </div>
          </Pop>
        </div>
      </Zone>
      {/* VIP → Slack */}
      <Zone a={252.4} b={263.8}>
        <Pop t={wt('250', 252.88)}><div style={{fontWeight: 800, fontSize: 92, color: '#fff'}}>Order ≥ <GradText>$250</GradText></div></Pop>
        <div style={{minHeight: 250, marginTop: 20}}>
          <Pop t={wt('slack', 255.86)}>
            <div style={{position: 'relative', width: 760, background: '#fff', borderRadius: 24, padding: '26px 32px', textAlign: 'left', color: '#1d1c1d', boxShadow: '0 24px 50px rgba(0,0,0,.4)'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10}}>
                <div style={{width: 50, height: 50, borderRadius: 12, background: 'linear-gradient(135deg,#4ade80,#16a34a)', display: 'grid', placeItems: 'center'}}><Icon n="flow" size={28} /></div>
                <div style={{fontWeight: 800, fontSize: 28}}>n8n bot <span style={{fontWeight: 400, fontSize: 22, color: '#616061'}}>#check-vip</span></div>
              </div>
              <div style={{fontSize: 30, lineHeight: 1.45}}><b>New VIP order #1006</b><br />Total: <b>$312.00 USD</b></div>
              <div style={{fontSize: 18, color: '#9a999a', marginTop: 8}}>Example values</div>
              <Pop t={wt('vip', 261.16)} style={{position: 'absolute', right: 24, top: 22}}><div style={{background: C.grad, color: '#1a1030', fontWeight: 800, fontSize: 34, padding: '8px 22px', borderRadius: 99}}>VIP</div></Pop>
            </div>
          </Pop>
        </div>
      </Zone>
      {/* recap */}
      <Zone a={263.8} b={284.4}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 12, transform: 'scale(.9)'}}>
          <Tick label="Order captured" t={wt('captured', 272.22)} />
          <Tick label="Shipping label ready" t={wt('label', 274.60)} />
          <Tick label="Post-purchase email sent" t={wt('email', 278.78)} />
          <Tick label="VIP flagged in Slack" t={wt('flagged', 280.56)} />
          <Tick label="Logged in Google Sheets" t={wt('logged', 283.30)} />
        </div>
      </Zone>
      {/* warehouse → phase 2 */}
      <Zone a={284.4} b={VO_END}>
        {f < F(tTwo) ? (
          <div style={{display: 'flex', gap: 10}}>
            <Bubble c="o" icon="pick" label="Pick" t={wt('pick', 285.74)} />
            <Bubble c="g" icon="box" label="Pack" t={wt('pack', 288.14)} />
            <Bubble c="p" icon="truck" label="Fulfilled" t={wt('fulfilled', 291.34)} />
          </div>
        ) : (
          <Pop t={tTwo}><div style={{fontWeight: 800, fontSize: 130, lineHeight: 1.05, textAlign: 'center', color: '#fff'}}>Phase 2:<br /><GradText>Fulfilment</GradText></div></Pop>
        )}
      </Zone>
      {t >= VO_END && null}
    </>
  );
};

/* ---------------- captions: words appear on their own start frame ---------------- */
const KEYS = new Set(['webhook', 'shopify', 'execute', 'payments', 'paid', 'mark', 'trigger', 'executed', 'registered', 'normalizing', 'normalize', '200', '12', 'respond', 'response', 'retry', 'code', 'goshippo', 'label', 'print', 'api', 'data', 'created', 'dashboard', 'klaviyo', 'event', 'fire', 'activity', 'currency', 'total', 'google sheets', 'logged', 'vip', 'threshold', '250', '$24.95', 'slack', 'alert', 'email', 'flagged', 'captured', 'picks', 'pick', 'pack', 'fulfilled', 'phase', 'two', '1', 'order']);
const CHUNKS: W[][] = (() => {
  const out: W[][] = [];
  let cur: W[] = [];
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    if (cur.length && (cur.length >= 3 || /[.,?!]$/.test(prev.w) || w.s - prev.e > 0.3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Captions: React.FC = () => {
  const f = useF();
  const t = f / FPS;
  let i = -1;
  for (let k = 0; k < CHUNKS.length; k++) if (f >= F(CHUNKS[k][0].s)) i = k;
  if (i < 0) return null;
  const c = CHUNKS[i];
  if (t > c[c.length - 1].e + 0.6) return null;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: CAP_TOP, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px 22px', fontWeight: 800, fontSize: 84, lineHeight: 1.15, color: '#fff', textShadow: '0 6px 24px rgba(0,0,0,.6)', zIndex: 30}}>
      {c.map((w, k) => {
        const s = pop(f, w.s);
        if (s === null) return null;
        const key = KEYS.has(norm(w.w));
        const txt = w.w.replace(/[.,]$/, '');
        return (
          <span key={k} style={{display: 'inline-block', transform: `scale(${s})`, ...(key ? {background: C.grad, color: '#1a1030', textShadow: 'none', padding: '0 20px', borderRadius: 22} : {})}}>{txt}</span>
        );
      })}
    </div>
  );
};

/* ---------------- end card ---------------- */
const CTA: React.FC = () => {
  const f = useF();
  const t = f / FPS;
  if (t < VO_END) return null;
  const e = easeOut((t - VO_END) / 0.25);
  const card = easeOut((t - VO_END - 0.4) / 0.3);
  const st = pop(f, VO_END + 1.2);
  const pulse = 1 + Math.sin((t - VO_END) * 5) * 0.035;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: e}}>
      <div style={{position: 'absolute', left: 40, right: 40, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 600, color: '#fff', padding: '10px 26px', borderRadius: 99, background: 'rgba(255,255,255,.09)', border: '2px solid rgba(255,255,255,.16)'}}><span style={{width: 15, height: 15, borderRadius: 8, background: C.g}} />Want this for your store?</div>
        <div style={{fontWeight: 800, fontSize: 112, lineHeight: 1.08, color: '#fff', marginTop: 24}}>Automate<br /><GradText>your orders</GradText></div>
        <div style={{...Glass, marginTop: 70, width: 860, padding: '50px 50px 54px', borderRadius: 44, opacity: card, transform: `translateY(${(1 - card) * 80}px)`}}>
          <div style={{fontSize: 38, color: 'rgba(255,255,255,.8)'}}>Free 20-minute strategy call</div>
          <div style={{display: 'inline-block', marginTop: 30, background: C.grad, color: '#1a1030', fontWeight: 800, fontSize: 66, padding: '26px 76px', borderRadius: 99, transform: `scale(${pulse})`, boxShadow: '0 14px 44px rgba(255,120,40,.5)'}}>Book a call →</div>
          <div style={{fontSize: 34, color: 'rgba(255,255,255,.7)', marginTop: 26}}>Link in bio</div>
        </div>
      </div>
      {st !== null && <div style={{position: 'absolute', right: 90, top: 1300, transform: `rotate(-7deg) scale(${st})`, background: '#ff2d55', color: '#fff', fontWeight: 800, fontSize: 58, padding: '22px 46px', borderRadius: 28, boxShadow: '0 14px 0 #a1102e, 0 24px 44px rgba(0,0,0,.4)'}}>+ FOLLOW</div>}
    </div>
  );
};

/* ---------------- highlight list → punch-ins and sound ---------------- */
const HIGHLIGHTS: number[] = (() => {
  const g = [wt('200', 70.54), wt('12', 77.44), wt('goshippo', 104.52), wt('create', 106.52), wt('print', 109.48), wt('give', 111.32), wt('klaviyo', 153.78), wt('place', 156.90), wt('place', 160.02),
    wt('250', 252.88), wt('slack', 255.86), wt('vip', 261.16), wt('captured', 272.22), wt('label', 274.60), wt('email', 278.78), wt('flagged', 280.56), wt('logged', 283.30), wt('pick', 285.74), wt('pack', 288.14), wt('fulfilled', 291.34), wt('two', 294.88)];
  const all = [...RINGS.map((r) => r.a), ...CHIPS.map((c) => c.t), ...HEAD_T.flat(), ...g];
  return [...new Set(all.map((x) => F(x)))].sort((a, b) => a - b).map((x) => x / FPS);
})();
const punchAt = (f: number) => {
  let v = 0;
  for (const h of HIGHLIGHTS) {
    const k = f - F(h);
    if (k >= 0 && k <= 8) v = Math.max(v, Math.sin((Math.PI * k) / 8) * 0.025);
  }
  return 1 + v;
};

const Progress: React.FC = () => {
  const f = useF();
  return <div style={{position: 'absolute', left: 0, top: 0, height: 12, width: `${(f / (FULL_DURATION * FPS)) * 100}%`, background: C.grad, boxShadow: '0 0 16px rgba(255,140,40,.8)', zIndex: 50}} />;
};

const SPEECH: [number, number][] = (() => {
  const out: [number, number][] = [];
  WORDS.forEach((w) => {
    const l = out[out.length - 1];
    if (l && w.s - l[1] < 0.6) l[1] = w.e; else out.push([w.s, w.e]);
  });
  return out;
})();
const musicVol = (f: number) => {
  const t = f / FPS;
  if (t >= VO_END) return 0.26;
  const speaking = SPEECH.some(([a, b]) => t >= a - 0.15 && t <= b + 0.2);
  return speaking ? 0.065 : 0.16;
};

export const Full: React.FC = () => {
  const f = useCurrentFrame();
  const sections = HEADS.map((h) => h.a).filter((a) => a > 0);
  return (
    <AbsoluteFill style={{fontFamily: 'Poppins, sans-serif', background: C.navy}}>
      <Bg />
      <Header />
      <Graphics />
      <RecCard punch={punchAt(f)} />
      <Captions />
      <CTA />
      <div style={{position: 'absolute', left: 0, top: 70, width: 1080, whiteSpace: 'nowrap', zIndex: 40}}><Badge /></div>
      <Progress />

      <Audio src={staticFile('media/order_full.mp4')} />
      <Audio src={staticFile('music_full.wav')} volume={musicVol} />
      {HIGHLIGHTS.map((h, i) => (
        <Sequence key={`p${i}`} from={F(h)} durationInFrames={20}><Audio src={staticFile('sfx/pop.wav')} volume={0.13} /></Sequence>
      ))}
      {[...sections, VO_END].map((a, i) => (
        <Sequence key={`w${i}`} from={Math.max(0, F(a) - 4)} durationInFrames={30}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.16} /></Sequence>
      ))}
      <Sequence from={F(VO_END + 1.2)} durationInFrames={30}><Audio src={staticFile('sfx/slap.wav')} volume={0.45} /></Sequence>
    </AbsoluteFill>
  );
};
