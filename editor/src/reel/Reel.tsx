import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Bg, Badge, C, FPS, ease, useT, useIn, Pill, Headline, GradText, Glass, Circle} from '../kit';
import {Count} from '../scenes';
import {Checklist, SlackCard} from '../order/parts';
import vo from './vo.json';

/* ---------- timing (all reel seconds, from scripts/make_reel_vo.py) ---------- */
type W = {w: string; s: number; e: number};
const WORDS = vo.words as W[];
const S = vo.starts as number[];
export const VO_END = vo.end;
const END = VO_END + 0.2; // CTA starts
export const REEL_DURATION = END + 4.6;
const clean = (w: string) => w.toLowerCase().replace(/[^a-z0-9' ]/g, '');
/** start time of the first spoken `word` at/after `after` */
const wt = (word: string, after = 0) => {
  const x = WORDS.find((w) => w.s >= after - 0.01 && clean(w.w) === word);
  if (!x) throw new Error(`word not found: ${word} after ${after}`);
  return x.s;
};

/* ---------- layout (1080×1920) ---------- */
const HEAD_TOP = 235;
const BOX = {left: 43, top: 500, w: 994, h: 795};
const CAP_TOP = 1385;
const SRC_W = 1280, SRC_H = 704;
const BASE = BOX.h / SRC_H;

/* ---------- beat wrapper: snappy punch-in entrance, hard cut out, keyword punches ---------- */
const bump = (x: number) => (x >= 0 && x <= 0.28 ? Math.sin((Math.PI * x) / 0.28) : 0);
const Beat: React.FC<{a: number; b: number; punch?: number[]; children: React.ReactNode}> = ({a, b, punch = [], children}) => {
  const t = useT();
  if (t < a || t >= b) return null;
  const p = ease(t, a, a + 0.16);
  const k = punch.reduce((s, x) => s + bump(t - x) * 0.035, 0);
  return <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, 0.3 + p), transform: `scale(${(1.06 - 0.06 * p) * (1 + k)})`}}>{children}</div>;
};

const Head: React.FC<{pill: string; dot?: string; text: string; at: number; times?: number[]; size?: number; top?: number}> = ({pill, dot, text, at, times, size = 84, top = HEAD_TOP}) => (
  <div style={{position: 'absolute', left: 50, right: 50, top, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
    <div style={{transform: 'scale(1.3)', transformOrigin: 'center bottom'}}><Pill text={pill} at={at} dot={dot} /></div>
    <Headline size={size} align="center" text={text} at={at + 0.05} stagger={0.07} times={times} />
  </div>
);

/* ---------- vertical screen-recording card ---------- */
type Cam = {cx: number; cy: number; z: number};
type Ring = {a: number; b: number; x: number; y: number; w: number; h: number};
type Clip = {a: number; b: number; at: number; rate?: number; from: Cam; to: Cam; rings?: Ring[]};
const clampCam = ({cx, cy, z}: Cam): Cam => {
  const s = BASE * z;
  const hw = BOX.w / 2 / s, hh = BOX.h / 2 / s;
  return {z, cx: Math.min(SRC_W - hw, Math.max(hw, cx)), cy: Math.min(SRC_H - hh, Math.max(hh, cy))};
};
const RingBox: React.FC<{r: Ring; cam: Cam}> = ({r, cam}) => {
  const t = useT();
  const p = useIn(r.a, 11);
  if (t < r.a || t > r.b) return null;
  const s = BASE * cam.z;
  const pad = 12;
  return <div style={{position: 'absolute', left: BOX.w / 2 + (r.x - cam.cx) * s - pad, top: BOX.h / 2 + (r.y - cam.cy) * s - pad, width: r.w * s + pad * 2, height: r.h * s + pad * 2, border: `7px solid ${C.o}`, borderRadius: 24, boxShadow: '0 0 40px rgba(255,106,26,.75), inset 0 0 24px rgba(255,106,26,.25)', transform: `scale(${1.3 - 0.3 * p})`, opacity: Math.min(1, p * 1.5)}} />;
};
const Chip: React.FC<{at: number; text: string; bg?: string; color?: string}> = ({at, text, bg = C.g, color = '#06210f'}) => {
  const t = useT();
  const p = useIn(at, 9);
  if (t < at) return null;
  return <div style={{position: 'absolute', right: 28, bottom: 28, background: bg, color, fontWeight: 800, fontSize: 46, padding: '14px 32px', borderRadius: 99, boxShadow: '0 12px 30px rgba(0,0,0,.4)', transform: `scale(${p})`, transformOrigin: 'right bottom'}}>{text}</div>;
};
const VRec: React.FC<{a: number; b: number; clips: Clip[]; chips?: React.ReactNode}> = ({a, b, clips, chips}) => {
  const t = useT();
  const c = clips.find((x) => t >= x.a && t < x.b) ?? clips[clips.length - 1];
  const p = ease(t, c.a, c.b);
  const cam = clampCam({cx: c.from.cx + (c.to.cx - c.from.cx) * p, cy: c.from.cy + (c.to.cy - c.from.cy) * p, z: c.from.z + (c.to.z - c.from.z) * p});
  const s = BASE * cam.z;
  if (t < a || t >= b) return null;
  return (
    <div style={{position: 'absolute', left: BOX.left, top: BOX.top, width: BOX.w, height: BOX.h, borderRadius: 36, overflow: 'hidden', border: `9px solid ${C.g}`, background: '#1c1c1c', boxShadow: '0 30px 80px rgba(0,0,0,.55)'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: SRC_W, height: SRC_H, transformOrigin: '0 0', transform: `translate(${BOX.w / 2 - cam.cx * s}px, ${BOX.h / 2 - cam.cy * s}px) scale(${s})`}}>
        {clips.map((k, i) => (
          <Sequence key={i} from={Math.round(k.a * FPS)} durationInFrames={Math.max(1, Math.round((k.b - k.a) * FPS))} layout="none">
            <OffthreadVideo src={staticFile('media/order_edit.mp4')} muted playbackRate={k.rate ?? 1} trimBefore={Math.round(k.at * FPS)} style={{width: SRC_W, height: SRC_H}} />
          </Sequence>
        ))}
      </div>
      {(c.rings ?? []).map((r, i) => <RingBox key={i} r={r} cam={cam} />)}
      {chips}
    </div>
  );
};

/* ---------- captions: 1–3 words at a time, key word in a gradient box ---------- */
const KEYS = new Set(['paid', 'webhook', 'trigger', '200', '12', 'shopify', 'retry', 'label', 'goshippo', 'event', 'fire', 'google sheets', '250', 'slack', 'captured', 'email', 'vip', 'logged', 'picks', 'pack', 'two']);
const CHUNKS: W[][] = (() => {
  const out: W[][] = [];
  let cur: W[] = [];
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const newPhrase = S.some((x) => Math.abs(x - w.s) < 0.12 && i > 0) || (prev && w.s - prev.e > 0.22);
    if (cur.length && (cur.length >= 3 || newPhrase || KEYS.has(clean(cur[cur.length - 1].w)) && cur.length >= 2)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Captions: React.FC = () => {
  const t = useT();
  if (t > VO_END + 0.15) return null;
  const i = CHUNKS.findIndex((c, k) => t >= c[0].s - 0.03 && (k === CHUNKS.length - 1 || t < CHUNKS[k + 1][0].s - 0.03));
  if (i < 0) return null;
  const c = CHUNKS[i];
  const p = Math.min(1, (t - c[0].s + 0.03) / 0.1);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: CAP_TOP, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px 22px', fontWeight: 800, fontSize: 88, lineHeight: 1.15, color: '#fff', textShadow: '0 6px 24px rgba(0,0,0,.6)', transform: `scale(${0.82 + 0.18 * p})`, zIndex: 30}}>
      {c.map((w, k) => {
        const key = KEYS.has(clean(w.w));
        const said = t >= w.s - 0.03;
        return (
          <span key={k} style={{display: 'inline-block', opacity: said ? 1 : 0.35, ...(key ? {background: C.grad, color: '#1a1030', textShadow: 'none', padding: '0 22px', borderRadius: 22, transform: 'rotate(-2deg)'} : {})}}>
            {w.w.replace(/[.,]$/, '')}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- slides ---------- */
const FIELDS = 'id order_number total_price currency customer_email tags note shipping_lines discount_codes line_items tax_lines source_name payment_gateway_names created_at updated_at processed_at buyer_accepts_marketing checkout_id cart_token landing_site referring_site browser_ip billing_address shipping_address fulfillments refunds financial_status fulfillment_status subtotal_price total_tax total_weight order_status_url presentment_currency confirmation_number device_id'.split(' ');
const FieldWall: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top: 380, height: 900, overflow: 'hidden', columnCount: 3, columnGap: 30, font: '500 30px/1.75 ui-monospace,Menlo,monospace', color: 'rgba(255,255,255,.11)', transform: `translateY(${-(t - a) * 60}px)`}}>
      {[...FIELDS, ...FIELDS].map((f, i) => <div key={i}>"{f}"</div>)}
    </div>
  );
};
const FieldPill: React.FC<{text: string; at: number}> = ({text, at}) => {
  const p = useIn(at, 9);
  return <span style={{...Glass, display: 'inline-block', margin: 10, padding: '14px 28px', borderRadius: 99, fontWeight: 600, fontSize: 38, color: '#fff', transform: `scale(${p})`, opacity: Math.min(1, p * 2)}}><span style={{color: C.y}}>●</span> {text}</span>;
};
const Center: React.FC<{top: number; children: React.ReactNode}> = ({top, children}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>{children}</div>
);
const Stamp: React.FC<{at: number; children: React.ReactNode; size?: number}> = ({at, children, size = 96}) => {
  const p = useIn(at, 10);
  return <div style={{fontWeight: 800, fontSize: size, lineHeight: 1.05, color: '#fff', opacity: Math.min(1, p * 2), transform: `scale(${2 - p})`}}>{children}</div>;
};

const Recap: React.FC<{a: number; b: number}> = ({a, b}) => {
  const ticks = [wt('captured', S[12]), wt('label', S[12]), wt('email', S[13]), wt('flagged', S[14]), wt('logged', S[15])];
  const labels = ['Order captured', 'Shipping label ready', 'Post-purchase email', 'VIP flagged in Slack', 'Logged in Sheets'];
  return (
    <Beat a={a} b={b} punch={ticks}>
      <Head pill="In seconds" dot={C.g} text="What just *happened*" at={a} />
      <Center top={520}><div style={{transform: 'scale(1.0)'}}><Checklist items={labels.map((l, i) => [l, ticks[i]] as [string, number])} /></div></Center>
    </Beat>
  );
};

const CTA: React.FC = () => {
  const t = useT();
  const card = useIn(END + 0.5, 11);
  const st = useIn(END + 1.3, 7);
  const pulse = t > END + 1 ? 1 + Math.sin((t - END) * 5) * 0.035 : 1;
  if (t < END) return null;
  return (
    <Beat a={END} b={REEL_DURATION + 1}>
      <Center top={330}>
        <div style={{transform: 'scale(1.3)'}}><Pill text="Want this for your store?" at={END + 0.05} dot={C.g} /></div>
        <Headline size={112} align="center" text="Automate|*your* *orders*" at={END + 0.15} stagger={0.12} />
        <div style={{...Glass, marginTop: 70, width: 860, padding: '50px 50px 54px', borderRadius: 44, opacity: card, transform: `translateY(${(1 - card) * 80}px)`}}>
          <div style={{fontSize: 38, color: 'rgba(255,255,255,.8)'}}>Free 20-minute strategy call</div>
          <div style={{display: 'inline-block', marginTop: 30, background: C.grad, color: '#1a1030', fontWeight: 800, fontSize: 66, padding: '26px 76px', borderRadius: 99, transform: `scale(${pulse})`, boxShadow: '0 14px 44px rgba(255,120,40,.5)'}}>Book a call →</div>
          <div style={{fontSize: 34, color: 'rgba(255,255,255,.7)', marginTop: 26}}>Link in bio</div>
        </div>
      </Center>
      <div style={{position: 'absolute', right: 90, top: 1300, transform: `rotate(-7deg) scale(${st > 0.01 ? 2 - st : 0})`, opacity: st, background: '#ff2d55', color: '#fff', fontWeight: 800, fontSize: 58, padding: '22px 46px', borderRadius: 28, boxShadow: '0 14px 0 #a1102e, 0 24px 44px rgba(0,0,0,.4)'}}>+ FOLLOW</div>
    </Beat>
  );
};

/* ---------- layers ---------- */
const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, top: 0, height: 12, width: `${(f / (REEL_DURATION * FPS)) * 100}%`, background: C.grad, boxShadow: '0 0 16px rgba(255,140,40,.8)', zIndex: 50}} />;
};
const musicVol = (f: number) => {
  const t = f / FPS;
  if (t < 0.15) return 0.3;
  if (t < VO_END) return 0.085;
  return 0.085 + ease(t, VO_END, VO_END + 0.6) * 0.2;
};

export const Reel: React.FC = () => {
  const S1 = S[1], S2 = S[2], S3 = S[3], S4 = S[4], S6 = S[6], S7 = S[7], S8 = S[8], S9 = S[9], S10 = S[10], S11 = S[11], S12 = S[12], S16 = S[16], S17 = S[17];
  const sfx: [number, string, number][] = [
    [0, 'hit', 0.55],
    ...S.slice(1).map((x) => [x, 'whoosh', 0.22] as [number, string, number]),
    [END, 'whoosh', 0.35], [END + 0.5, 'pop', 0.4], [END + 1.3, 'slap', 0.5],
    [wt('mark'), 'pop', 0.35], [wt('200'), 'tick', 0.2], [wt('12', S3), 'pop', 0.4], [wt('retry'), 'pop', 0.38],
    [wt('create', S6), 'pop', 0.35], [wt('label', S6), 'pop', 0.35], [wt('paid', S7), 'pop', 0.38],
    [S8 + 1.5, 'whoosh', 0.16], [S9 + 1.4, 'whoosh', 0.16], [wt('250'), 'thud', 0.35], [wt('alert'), 'pop', 0.4],
    [wt('captured', S12), 'pop', 0.3], [wt('label', S12), 'pop', 0.3], [wt('email', S[13]), 'pop', 0.3], [wt('flagged', S[14]), 'pop', 0.3], [wt('logged', S[15]), 'pop', 0.3],
    [wt('picks'), 'pop', 0.35], [wt('pack', S16), 'pop', 0.35], [wt('phase', S17), 'hit', 0.3],
  ];
  const kl = S8 + 1.5, k2 = S9 + 1.4;
  return (
    <AbsoluteFill style={{fontFamily: 'Poppins, sans-serif', background: C.navy}}>
      <Bg />

      {/* 1 hook */}
      <Beat a={0} b={S1} punch={[wt('mark')]}>
        <Head pill="Shopify × n8n" text="1 order → *5* *automations*" at={-1} size={74} />
        <VRec a={0} b={S1} clips={[{a: 0, b: S1, at: 27.65 - wt('paid'), from: {cx: 760, cy: 500, z: 1.7}, to: {cx: 775, cy: 515, z: 2.1}, rings: [{a: wt('mark') - 0.1, b: wt('paid') + 0.15, x: 745, y: 532, w: 85, h: 33}]}]} />
      </Beat>
      {/* 2 workflow fires */}
      <Beat a={S1} b={S2} punch={[wt('trigger')]}>
        <Head pill="Live run" dot={C.g} text="Watch it *fire*" at={S1} />
        <VRec a={S1} b={S2} clips={[{a: S1, b: S2, at: 34.0, rate: 1.6, from: {cx: 180, cy: 416, z: 1.9}, to: {cx: 780, cy: 416, z: 1.55}, rings: [{a: S1 + 0.1, b: S1 + 1.0, x: 134, y: 378, w: 76, h: 76}]}]} />
      </Beat>
      {/* 3 200+ fields */}
      <Beat a={S2} b={S3}>
        <FieldWall a={S2} />
        <Center top={560}>
          <div style={{transform: 'scale(1.3)'}}><Pill text="Shopify payload" at={S2} /></div>
          <div style={{fontWeight: 800, fontSize: 330, lineHeight: 1, letterSpacing: '-0.04em', marginTop: 30}}><GradText><Count to={200} at={wt('200') - 0.35} dur={0.5} />+</GradText></div>
          <div style={{fontSize: 52, color: 'rgba(255,255,255,.85)'}}>fields per order</div>
        </Center>
      </Beat>
      {/* 4 down to 12 */}
      <Beat a={S3} b={S4} punch={[wt('12', S3)]}>
        <Center top={600}>
          <div style={{transform: 'scale(1.3)'}}><Pill text="Normalize" at={S3} dot={C.g} /></div>
          <div style={{display: 'flex', alignItems: 'center', gap: 36, marginTop: 40, fontWeight: 800, fontSize: 170, letterSpacing: '-0.03em'}}>
            <span style={{opacity: 0.7, fontSize: 130}}>200+</span><span style={{fontSize: 110}}>→</span><Stamp at={wt('12', S3)} size={190}><GradText>12</GradText></Stamp>
          </div>
          <div style={{marginTop: 40}}>
            <FieldPill text="order_id" at={wt('12', S3) + 0.3} /><FieldPill text="customer_email" at={wt('12', S3) + 0.5} /><FieldPill text="total_price" at={wt('12', S3) + 0.7} />
          </div>
        </Center>
      </Beat>
      {/* 5 reply 200 OK */}
      <Beat a={S4} b={S6} punch={[wt('retry')]}>
        <Head pill="Step 3" dot="#8b5cf6" text="Reply *200* *OK*" at={S4} />
        <VRec a={S4} b={S6} clips={[{a: S4, b: S6, at: 84.0, from: {cx: 520, cy: 355, z: 2.0}, to: {cx: 525, cy: 355, z: 2.35}, rings: [{a: S4 + 0.25, b: S6, x: 455, y: 340, w: 130, h: 26}]}]}
          chips={<Chip at={wt('retry')} text="200 OK ✓" />} />
      </Beat>
      {/* 6 goshippo label */}
      <Beat a={S6} b={S7} punch={[wt('label', S6)]}>
        <Head pill="Step 4" dot={C.g} text="*Goshippo* label" at={S6} />
        <Center top={640}><div style={{display: 'flex', gap: 40}}><Circle c="g" icon="tag" label="Create" at={wt('create', S6)} size={230} /><Circle c="o" icon="print" label="Print" at={wt('label', S6)} size={230} /></div></Center>
      </Beat>
      {/* 7 order shows PAID */}
      <Beat a={S7} b={S8} punch={[wt('paid', S7)]}>
        <Head pill="Goshippo API" dot={C.g} text="Order *created*" at={S7} />
        <VRec a={S7} b={S8} clips={[{a: S7, b: S8, at: 116.5, from: {cx: 1060, cy: 215, z: 2.0}, to: {cx: 1010, cy: 235, z: 2.3}, rings: [{a: S7 + 0.1, b: wt('paid', S7) - 0.2, x: 895, y: 190, w: 360, h: 24}, {a: wt('paid', S7) - 0.2, b: S8, x: 895, y: 222, w: 170, h: 24}]}]}
          chips={<Chip at={wt('paid', S7)} text="PAID ✓" />} />
      </Beat>
      {/* 8 klaviyo event: three quick cuts */}
      <Beat a={S8} b={S10} punch={[kl, k2]}>
        <Head pill="Step 5" dot={C.o} text="*Placed* *Order* event" at={S8} />
        <VRec a={S8} b={S10} clips={[
          {a: S8, b: kl, at: 160.5, from: {cx: 708, cy: 416, z: 2.0}, to: {cx: 708, cy: 416, z: 2.3}, rings: [{a: S8 + 0.15, b: kl, x: 670, y: 378, w: 76, h: 76}]},
          {a: kl, b: k2, at: 172.0, from: {cx: 560, cy: 262, z: 1.2}, to: {cx: 540, cy: 262, z: 1.4}, rings: [{a: kl + 0.2, b: k2, x: 215, y: 252, w: 560, h: 40}]},
          {a: k2, b: S10, at: 183.3, from: {cx: 470, cy: 370, z: 2.1}, to: {cx: 470, cy: 372, z: 2.3}, rings: [{a: k2 + 0.3, b: k2 + 0.9, x: 330, y: 342, w: 250, h: 24}, {a: k2 + 0.9, b: k2 + 1.5, x: 330, y: 363, w: 180, h: 24}, {a: k2 + 1.5, b: S10, x: 330, y: 385, w: 150, h: 24}]},
        ]} />
      </Beat>
      {/* 9 sheets */}
      <Beat a={S10} b={S11}>
        <Head pill="Step 6" dot={C.g} text="Logged in *Sheets*" at={S10} />
        <VRec a={S10} b={S11} clips={[{a: S10, b: S11, at: 207.7, from: {cx: 560, cy: 175, z: 1.8}, to: {cx: 560, cy: 175, z: 2.05}, rings: [{a: S10 + 0.15, b: S11, x: 40, y: 156, w: 960, h: 26}]}]} />
      </Beat>
      {/* 10 vip → slack */}
      <Beat a={S11} b={S12} punch={[wt('250'), wt('alert')]}>
        <Head pill="Step 7" dot={C.o} text="VIP? *Ping* *Slack*" at={S11} />
        <Center top={600}>
          <Stamp at={wt('250')} size={100}>Order ≥ <GradText>$250</GradText></Stamp>
          <div style={{transform: 'scale(1.1)', marginTop: 20}}><SlackCard at={wt('alert')} /></div>
        </Center>
      </Beat>
      {/* 11 recap */}
      <Recap a={S12} b={S16} />
      {/* 12 warehouse */}
      <Beat a={S16} b={S17} punch={[wt('picks')]}>
        <Head pill="Only manual step" dot={C.o} text="Just *pick* *&* *pack*" at={S16} />
        <Center top={640}><div style={{display: 'flex', gap: 40}}><Circle c="o" icon="pick" label="Pick" at={wt('picks')} size={230} /><Circle c="g" icon="box" label="Pack" at={wt('pack', S16)} size={230} /></div></Center>
      </Beat>
      {/* 13 phase 2 */}
      <Beat a={S17} b={END} punch={[wt('two', S17)]}>
        <Center top={640}>
          <div style={{transform: 'scale(1.3)'}}><Pill text="Up next" at={S17} dot={C.y} /></div>
          <Headline size={150} align="center" text="Phase 2:|*Fulfilment*" at={S17} times={[wt('next', S17), wt('phase', S17), wt('two', S17)]} />
        </Center>
      </Beat>
      {/* 14 CTA */}
      <CTA />

      <Captions />
      <div style={{position: 'absolute', left: 0, top: 70, width: 1080, whiteSpace: 'nowrap', zIndex: 40}}><Badge /></div>
      <Progress />

      <Audio src={staticFile('media/reel_vo.wav')} />
      <Audio src={staticFile('music_reel.wav')} volume={musicVol} />
      {sfx.map(([t, n, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(t * FPS))} durationInFrames={45}>
          <Audio src={staticFile(`sfx/${n}.wav`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
