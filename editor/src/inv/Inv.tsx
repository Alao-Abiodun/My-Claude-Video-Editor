/**
 * Smart E-commerce Inventory Forecaster: one edit, three cuts.
 * Scenes are anchored to the speaker's own words in SOURCE seconds; each cut keeps only the scenes it has words for.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, Bg, GradText, Glass, Icon, FPS} from '../kit';
import {TL, Cut, LAYS, EnvCtx, useEnv, useL, F, clamp, easeOut, lerp, Pop, K, HL, Kin, PillTag, Tile, Card, Box, Count, Sc, Enter, Caps, Rec, RecCfg} from './engine';

type Times = Record<string, number>;
type GP = {a: number; b: number; k: Times};
type Def = {id: string; src: number; enter: Enter; times?: (T: TL) => Times; G?: React.FC<GP>; rec?: (T: TL) => RecCfg; look?: 'box' | 'tilt'; exitZoom?: boolean};

const RED = '#ff4d5e';

/* ---------------- small visuals ---------------- */
const SheetMock: React.FC<{rows: number; w: number; rowH: number; hi?: {i: number; t: number}[]; fillT?: number; messy?: boolean; dim?: boolean}> = ({rows, w, rowH, hi = [], fillT, messy, dim}) => {
  const f = useCurrentFrame();
  const cols = [0.34, 0.22, 0.22, 0.22];
  return (
    <div style={{width: w, borderRadius: 18, overflow: 'hidden', background: '#fff', boxShadow: '0 24px 60px rgba(0,0,0,.45)', opacity: dim ? 0.55 : 1}}>
      <div style={{height: rowH, background: '#1f7a45', display: 'flex', alignItems: 'center', padding: '0 16px', color: '#fff', fontWeight: 700, fontSize: rowH * 0.42, gap: 10}}>
        <Icon n="sheet" size={rowH * 0.6} /> sku_catalog
      </div>
      {Array.from({length: rows}).map((_, r) => {
        const h = hi.find((x) => x.i === r);
        const on = h && f >= F(h.t);
        const fill = fillT === undefined ? 1 : clamp((f - F(fillT) - r * 2) / 5);
        const jit = messy ? Math.sin(f * 0.9 + r * 2.3) * 3 : 0;
        return (
          <div key={r} style={{display: 'flex', height: rowH, borderTop: '1px solid #e3e6ea', background: on ? 'linear-gradient(90deg,#ffe48a,#ffc46b)' : r % 2 ? '#f7f8fa' : '#fff', transform: `translateX(${jit}px)`, transition: 'none'}}>
            {cols.map((c, ci) => (
              <div key={ci} style={{width: w * c, padding: '0 12px', display: 'flex', alignItems: 'center'}}>
                <div style={{height: rowH * 0.3, width: `${(ci === 0 ? 70 : 40 + ((r * 37 + ci * 23) % 45)) * fill}%`, borderRadius: 6, background: on ? 'rgba(120,60,0,.45)' : messy && (r + ci) % 3 === 0 ? 'rgba(220,60,80,.45)' : '#c9ced6'}} />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

const Stamp: React.FC<{t: number; text: string; color?: string; rot?: number; size: number}> = ({t, text, color = RED, rot = -10, size}) => {
  const f = useCurrentFrame();
  if (f < F(t)) return null;
  const p = easeOut((f - F(t)) / 5);
  return <div style={{display: 'inline-block', border: `${size * 0.09}px solid ${color}`, color, fontWeight: 800, fontSize: size, letterSpacing: '0.06em', padding: `${size * 0.08}px ${size * 0.35}px`, borderRadius: size * 0.2, transform: `rotate(${rot}deg) scale(${2 - p})`, opacity: p, background: 'rgba(10,8,30,.55)', textShadow: `0 0 20px ${color}`}}>{text}</div>;
};

/** jargon → plain English */
const Plain: React.FC<{t: number; term: string; means: string; c?: string; icon?: string; from?: 'l' | 'r' | 'u' | 's'}> = ({t, term, means, c = 'p', icon = 'bolt', from = 'u'}) => {
  const {k} = useL();
  return (
    <Pop t={t} from={from}>
      <div style={{...Glass, display: 'flex', alignItems: 'center', gap: 20 * k, padding: `${20 * k}px ${26 * k}px`, borderLeft: `6px solid ${C.o}`}}>
        <Tile c={c} icon={icon} size={70 * k} />
        <div>
          <div style={{fontSize: 26 * k, fontWeight: 600, color: 'rgba(255,255,255,.65)', textTransform: 'uppercase', letterSpacing: '0.08em'}}>{term} means</div>
          <div style={{fontSize: 38 * k, fontWeight: 800, color: '#fff', lineHeight: 1.12}}>{means}</div>
        </div>
      </div>
    </Pop>
  );
};

const Toast: React.FC<{title: string; body: string; w: number}> = ({title, body, w}) => {
  const {k} = useL();
  return (
    <div style={{width: w, background: 'rgba(255,255,255,.96)', borderRadius: 26 * k, padding: `${20 * k}px ${24 * k}px`, display: 'flex', gap: 18 * k, alignItems: 'flex-start', boxShadow: '0 24px 60px rgba(0,0,0,.5)'}}>
      <div style={{width: 64 * k, height: 64 * k, flex: 'none', borderRadius: 16 * k, background: 'linear-gradient(135deg,#4a154b,#7a2a7c)', display: 'grid', placeItems: 'center'}}><Icon n="chat" size={36 * k} /></div>
      <div style={{color: '#1d1c1d'}}>
        <div style={{fontWeight: 800, fontSize: 28 * k}}>{title}</div>
        <div style={{fontWeight: 400, fontSize: 30 * k, lineHeight: 1.25, marginTop: 4}}>{body}</div>
      </div>
    </div>
  );
};

/* ---------------- scenes ---------------- */
// H1: the pain, words snapping in as spoken; the payoff alert flashes first (open loop)
const H1: React.FC<GP> = ({a, b, k}) => {
  const {lay: l, caps, T} = useEnv();
  const f = useCurrentFrame();
  // the 'stay to the end' teaser is for organic posts; an ad goes straight to the pain
  const flash = f < F(2.7) && T.cut !== 'ad';
  return (
    <Sc a={a} b={b} enter="none">
      <Box gap={30} justify="flex-start">
        <Pop t={0}><PillTag text="Running out of your best-sellers?" dot={RED} /></Pop>
        <Kin size={92} align="left" breaks={[3]} words={[['Most', k.most], ['small', k.small], ['e-commerce', k.ecom], ['stores', k.stores], ['restock', k.restock, true], ['the', k.the], ['same', k.same], ['way:', k.way]]} />
        <div style={{position: 'relative', marginTop: 20 * l.k}}>
          <Pop t={k.sheet} from="u"><SheetMock rows={l.fmt === 'reel' ? 7 : 5} w={l.W - l.left - l.right} rowH={58 * l.k} messy /></Pop>
          <Pop t={k.glance} style={{position: 'absolute', left: 40, top: 40 * l.k}}>
            <div style={{width: 150 * l.k, height: 150 * l.k, borderRadius: '50%', border: `8px solid ${C.y}`, boxShadow: '0 0 30px rgba(255,210,63,.7)', transform: `translate(${Math.sin(f / 7) * 220 + 240}px, ${Math.cos(f / 11) * 60 + 60}px)`}} />
          </Pop>
          <div style={{position: 'absolute', right: 30, bottom: 40 * l.k}}><Stamp t={k.guess} text="GUESSING" size={84 * l.k} /></div>
        </div>
      </Box>
      {flash && (
        <Pop t={0.35} from="d" style={{position: 'absolute', left: l.left, top: l.fmt === 'reel' ? l.bottom - 330 : (caps ? l.cap - 260 : l.bottom - 250)}} until={2.45}>
          <div style={{fontWeight: 700, fontSize: 30 * l.k, color: C.y, marginBottom: 10}}>Stay to the end: the alert this system sends ↓</div>
          <Toast w={l.W - l.left - l.right} title="#inventory · Restock alert" body="3 SKUs entering the restock window" />
        </Pop>
      )}
    </Sc>
  );
};

// H2: the cost: a best-seller emptying off the shelf in the busiest week
const H2: React.FC<GP> = ({a, b, k}) => {
  const {k: s} = useL();
  const f = useCurrentFrame();
  const drain = clamp((f - F(k.out)) / 12);
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box justify="center" align="center" gap={46}>
        <HL align="center" size={84} text="Selling *out* of|your *best* product" keys={[k.out, k.best]} />
        <div style={{display: 'flex', gap: 22 * s, alignItems: 'flex-end', padding: `${30 * s}px ${30 * s}px 0`, borderBottom: `10px solid rgba(255,255,255,.35)`}}>
          {[0, 1, 2, 3, 4].map((i) => {
            const best = i === 2;
            const h = best ? 210 * (1 - drain) : 150 + ((i * 41) % 60);
            return (
              <div key={i} style={{width: 120 * s, height: 230 * s, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', position: 'relative'}}>
                {best && <div style={{position: 'absolute', top: -30 * s, fontSize: 24 * s, fontWeight: 800, color: C.y, whiteSpace: 'nowrap'}}>★ BEST-SELLER</div>}
                <div style={{width: '100%', height: h * s, borderRadius: 14, background: best ? 'linear-gradient(180deg,#ffd23f,#ff6a1a)' : 'linear-gradient(180deg,#8b7cf6,#4c2fb0)', border: best && drain > 0.95 ? `4px dashed ${RED}` : undefined, boxShadow: 'inset 0 2px 0 rgba(255,255,255,.3)'}} />
              </div>
            );
          })}
        </div>
        <div style={{display: 'flex', gap: 24 * s, alignItems: 'center'}}>
          <Stamp t={k.out + 0.25} text="SOLD OUT" size={70 * s} rot={-6} />
          <Pop t={k.busiest} from="r"><PillTag text={`Your busiest week 🔥`} dot={C.o} style={{fontSize: 36 * s}} /></Pop>
        </div>
      </Box>
    </Sc>
  );
};

// S2: what nobody checks, each term translated
const S2: React.FC<GP> = ({a, b, k}) => {
  const {k: s} = useL();
  return (
    <Sc a={a} b={b} enter="l">
      <Box gap={26}>
        <Kin size={74} align="left" breaks={[2]} words={[['If', k.if], ['any', k.any], ['store', k.store], ['has', k.has], ['nobody', k.nobody, true], ['to', k.to], ['check...', k.check]]} />
        <div style={{marginLeft: 0}}><Plain t={k.velocity} term="Sales velocity" means="how fast each product sells" c="o" icon="bolt" from="l" /></div>
        <div style={{marginLeft: 60 * s}}><Plain t={k.lead} term="Lead time" means="how long your supplier takes" c="g" icon="truck" from="r" /></div>
        <div style={{marginLeft: 0}}><Plain t={k.sku} term="Every SKU" means="every single product you sell" c="p" icon="box" from="l" /></div>
        <Pop t={k.day} style={{alignSelf: 'center'}}><HL size={80} align="center" text="*Every.* *Single.* *Day.*" keys={[k.day, k.day + 0.15, k.day + 0.3]} /></Pop>
      </Box>
    </Sc>
  );
};

// S3: the turn: full-screen glass type
const S3: React.FC<GP> = ({a, b, k}) => {
  const {k: s} = useL();
  const f = useCurrentFrame();
  const sweep = clamp((f - F(k.auto)) / 14);
  return (
    <Sc a={a} b={b} enter="wipe" exitZoom>
      <Box justify="center" align="center" gap={30}>
        <Kin size={80} words={[['So', k.so], ['I', k.i], ['built', k.built, true], ['a', k.a], ['system', k.system, true], ['that', k.that], ['does', k.does], ['it', k.it]]} breaks={[2]} />
        <Pop t={k.auto}>
          <div style={{position: 'relative', ...Glass, borderRadius: 40, padding: `${34 * s}px ${44 * s}px`, overflow: 'hidden'}}>
            <div style={{fontWeight: 800, fontSize: 84 * s, letterSpacing: '-0.03em'}}><GradText>AUTOMATICALLY</GradText></div>
            <div style={{position: 'absolute', top: 0, bottom: 0, width: 120, left: `${-20 + sweep * 130}%`, background: 'linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent)', transform: 'skewX(-18deg)'}} />
          </div>
        </Pop>
        <Pop t={k.them} from="u"><PillTag text="No spreadsheet checks. No guesswork." dot={C.g} /></Pop>
      </Box>
    </Sc>
  );
};

// S4: the forecast line draws itself
const S4: React.FC<GP> = ({a, b, k}) => {
  const {lay: l} = useEnv();
  const s = l.k;
  const f = useCurrentFrame();
  const W = l.W - l.left - l.right, H = 470 * s;
  const pts = [[0, 0.12], [0.12, 0.2], [0.24, 0.26], [0.36, 0.38], [0.48, 0.46]];
  const fc = [[0.48, 0.46], [0.6, 0.58], [0.72, 0.7], [0.84, 0.86], [0.92, 0.97]];
  const path = (p: number[][]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x * W},${y * H}`).join(' ');
  const d1 = clamp((f - F(a)) / 24), d2 = clamp((f - F(k.forecast)) / 22);
  const outX = 0.84 * W, reX = 0.62 * W;
  return (
    <Sc a={a} b={b} enter="u">
      <Box gap={30}>
        <Pop t={k.title}><PillTag text="AI Inventory Forecaster" dot={C.o} /></Pop>
        <HL size={80} text="It *predicts* what sells out|and *when* to reorder" keys={[k.forecast, k.reorder]} />
        <div style={{...Glass, padding: 24 * s, position: 'relative'}}>
          <div style={{fontSize: 24 * s, color: 'rgba(255,255,255,.6)', fontWeight: 600, marginBottom: 6}}>STOCK LEVEL</div>
          <svg width={W - 48 * s} height={H} viewBox={`0 0 ${W} ${H}`} style={{overflow: 'visible'}}>
            {[0.25, 0.5, 0.75].map((y) => <line key={y} x1={0} x2={W} y1={y * H} y2={y * H} stroke="rgba(255,255,255,.1)" strokeWidth={2} />)}
            <path d={path(pts)} fill="none" stroke="#a78bfa" strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d1} />
            <path d={path(fc)} fill="none" stroke={C.y} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d2} style={{filter: 'drop-shadow(0 0 10px rgba(255,210,63,.8))'}} />
            {f >= F(k.out) && <circle cx={outX} cy={0.86 * H} r={22 + 6 * Math.sin(f / 4)} fill={RED} opacity={0.9} />}
            {f >= F(k.reorder) && <line x1={reX} x2={reX} y1={0} y2={H} stroke={C.g} strokeWidth={6} strokeDasharray="14 10" />}
          </svg>
          <Pop t={k.forecast} style={{position: 'absolute', left: 0.5 * W, top: 30 * s}}><PillTag text="AI forecast" dot={C.y} style={{fontSize: 26 * s}} /></Pop>
          <Pop t={k.out} style={{position: 'absolute', right: 30 * s, bottom: 30 * s}}><PillTag text="Out of stock" dot={RED} style={{fontSize: 26 * s}} /></Pop>
          <Pop t={k.reorder} style={{position: 'absolute', left: 0.3 * W, top: 0.45 * H}}><PillTag text="Reorder here ✓" dot={C.g} style={{fontSize: 26 * s, background: 'rgba(22,163,74,.35)'}} /></Pop>
        </div>
      </Box>
    </Sc>
  );
};

// S5: the system builds itself node by node
const FlowStep: React.FC<{t: number; c: string; icon: string; title: string; sub: string; on: boolean}> = ({t, c, icon, title, sub}) => <Pop t={t} from="l"><Card c={c} icon={icon} title={title} sub={sub} /></Pop>;
const Wire: React.FC<{t: number; h: number}> = ({t, h}) => {
  const f = useCurrentFrame();
  const p = clamp((f - F(t)) / 8);
  const dot = ((f - F(t)) / 18) % 1;
  return (
    <div style={{marginLeft: 66, width: 8, height: h, position: 'relative'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 8, height: h * p, background: C.grad, borderRadius: 4}} />
      {p >= 1 && <div style={{position: 'absolute', left: -6, top: dot * h - 10, width: 20, height: 20, borderRadius: 10, background: C.y, boxShadow: '0 0 16px #ffd23f'}} />}
    </div>
  );
};
const S5: React.FC<GP> = ({a, b, k}) => {
  const {k: s} = useL();
  return (
    <Sc a={a} b={b} enter="r">
      <Box gap={0}>
        <HL size={74} text="Step 1: an *order* comes in" keys={[k.order]} style={{marginBottom: 30 * s}} />
        <FlowStep t={k.order} c="g" icon="cart" title="Shopify order" sub="a customer buys" on />
        <Wire t={k.shopify} h={60 * s} />
        <FlowStep t={k.shopify + 0.25} c="o" icon="flow" title="Workflow 1 (n8n)" sub="logs every product sold" on />
        <Wire t={k.shopify + 0.5} h={60 * s} />
        <FlowStep t={k.shopify + 0.75} c="p" icon="sheet" title="Google Sheet" sub="your live sales history" on />
        <div style={{height: 34 * s}} />
        <Plain t={k.auto} term="n8n workflow" means="runs automatically, no staff needed" c="o" icon="bot" from="r" />
      </Box>
    </Sc>
  );
};

// S9: every morning at 6 AM
const S9: React.FC<GP> = ({a, b, k}) => {
  const {k: s} = useL();
  const f = useCurrentFrame();
  const spin = easeOut((f - F(k.six) + 18) / 18);
  const R = 170 * s;
  const ang = lerp(-160, 180, spin);
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box justify="center" align="center" gap={34}>
        <Pop t={k.next}><PillTag text="Workflow 2 · the forecast engine" dot={C.y} /></Pop>
        <div style={{width: R * 2, height: R * 2, borderRadius: '50%', ...Glass, position: 'relative', boxShadow: '0 0 80px rgba(255,140,40,.35)'}}>
          {Array.from({length: 12}).map((_, i) => <div key={i} style={{position: 'absolute', left: R - 4, top: 14, width: 8, height: 24, background: 'rgba(255,255,255,.5)', borderRadius: 4, transformOrigin: `4px ${R - 14}px`, transform: `rotate(${i * 30}deg)`}} />)}
          <div style={{position: 'absolute', left: R - 6, top: R * 0.38, width: 12, height: R * 0.62, background: '#fff', borderRadius: 6, transformOrigin: '6px 100%', transform: `rotate(${ang * 2}deg)`}} />
          <div style={{position: 'absolute', left: R - 7, top: R * 0.5, width: 14, height: R * 0.5, background: C.o, borderRadius: 7, transformOrigin: '7px 100%', transform: `rotate(${ang}deg)`}} />
          <div style={{position: 'absolute', left: R - 16, top: R - 16, width: 32, height: 32, borderRadius: 16, background: C.y}} />
        </div>
        <HL align="center" size={110} text="Every *6 AM*" keys={[k.six]} />
        <Pop t={k.morning} from="u"><Plain t={k.morning} term="Scheduled trigger" means="checks your stock daily, nobody has to remember" c="g" icon="clock" /></Pop>
      </Box>
    </Sc>
  );
};

// S9b: 2x2 grid of what it looks at
const S9b: React.FC<GP & {has: Record<string, boolean>}> = ({a, b, k, has}) => {
  const {k: s} = useL();
  const items = [
    {id: 'days', t: k.days, c: 'o', icon: 'clock', title: '90 days', sub: 'of order history'},
    {id: 'velocity', t: k.velocity, c: 'g', icon: 'bolt', title: 'Sales speed', sub: 'per product'},
    {id: 'lead', t: k.lead, c: 'p', icon: 'truck', title: 'Lead time', sub: 'supplier delay'},
    {id: 'safety', t: k.safety, c: 'r', icon: 'layers', title: 'Safety stock', sub: 'your buffer'},
  ].filter((x) => has[x.id]);
  return (
    <Sc a={a} b={b} enter="tilt">
      <Box gap={30}>
        <HL size={80} text="It *pulls* the numbers|that matter" keys={[k.pull]} />
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 * s}}>
          {items.map((x, i) => (
            <Pop key={x.id} t={x.t} from={i % 2 ? 'r' : 'l'}>
              <div style={{...Glass, padding: 26 * s, display: 'flex', flexDirection: 'column', gap: 14 * s, height: 250 * s}}>
                <Tile c={x.c} icon={x.icon} size={80 * s} />
                <div style={{fontWeight: 800, fontSize: 46 * s, color: '#fff'}}>{x.title}</div>
                <div style={{fontSize: 30 * s, color: 'rgba(255,255,255,.75)'}}>{x.sub}</div>
              </div>
            </Pop>
          ))}
        </div>
        {has.groq && <Plain t={k.groq} term="Groq AI" means="a fast AI that does the thinking" c="p" icon="bot" from="u" />}
      </Box>
    </Sc>
  );
};

// S10: stock bars draining, one hits LOW STOCK
const S10: React.FC<GP> = ({a, b, k}) => {
  const {k: s} = useL();
  const f = useCurrentFrame();
  const prods = ['Candles', 'Mugs', 'Tote bags', 'Soap'];
  return (
    <Sc a={a} b={b} enter="l">
      <Box gap={30}>
        <HL size={78} text="The AI works out *exactly*|when each product *runs out*" keys={[k.exactly, k.run]} />
        <div style={{...Glass, padding: 30 * s, display: 'flex', flexDirection: 'column', gap: 24 * s}}>
          {prods.map((p, i) => {
            const target = [0.62, 0.48, 0.12, 0.7][i];
            const lvl = lerp(0.92, target, easeOut((f - F(a) - i * 3) / 40));
            const low = i === 2 && f >= F(k.run);
            const pulse = low ? 0.5 + 0.5 * Math.sin((f - F(k.run)) / 3) : 0;
            return (
              <div key={p} style={{display: 'flex', alignItems: 'center', gap: 20 * s}}>
                <div style={{width: 190 * s, fontWeight: 700, fontSize: 32 * s, color: '#fff'}}>{p}</div>
                <div style={{flex: 1, height: 42 * s, borderRadius: 21 * s, background: 'rgba(255,255,255,.1)', overflow: 'hidden'}}>
                  <div style={{width: `${lvl * 100}%`, height: '100%', borderRadius: 21 * s, background: low ? RED : i % 2 ? 'linear-gradient(90deg,#a78bfa,#6d28d9)' : 'linear-gradient(90deg,#4ade80,#16a34a)', boxShadow: low ? `0 0 ${20 + 20 * pulse}px ${RED}` : undefined}} />
                </div>
              </div>
            );
          })}
          <div style={{display: 'flex', gap: 18 * s, flexWrap: 'wrap'}}>
            <Pop t={k.run}><PillTag text="⚠ LOW STOCK · Tote bags" dot={RED} style={{background: 'rgba(255,77,94,.25)'}} /></Pop>
            <Pop t={k.reordered}><PillTag text="Reorder now ✓" dot={C.g} /></Pop>
          </div>
        </div>
      </Box>
    </Sc>
  );
};

// S11 (full): the business outcome
const S11: React.FC<GP> = ({a, b, k}) => {
  const {k: s} = useL();
  return (
    <Sc a={a} b={b} enter="r">
      <Box justify="center" gap={36}>
        <HL size={84} text="What this means|for *you*" keys={[k.act]} />
        <div style={{display: 'flex', gap: 24 * s}}>
          <Pop t={k.act} from="l" style={{flex: 1}}><Card col big c="o" icon="bolt" title="Act faster" sub="every single day" /></Pop>
          <Pop t={k.stock} from="r" style={{flex: 1}}><Card col big c="g" icon="check" title="Fewer stockouts" sub="no lost sales" /></Pop>
        </div>
      </Box>
    </Sc>
  );
};

// S13: trust, the answer is checked
const S13: React.FC<GP> = ({a, b, k}) => {
  const {k: s} = useL();
  const f = useCurrentFrame();
  const strike = clamp((f - F(k.halluc) - 8) / 8);
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box justify="center" align="center" gap={34}>
        <Pop t={k.validate}>
          <div style={{...Glass, borderRadius: 44, padding: `${44 * s}px ${48 * s}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 * s, boxShadow: '0 0 90px rgba(34,197,94,.3)'}}>
            <Tile c="g" icon="check" size={130 * s} />
            <div style={{fontWeight: 800, fontSize: 84 * s, color: '#fff'}}><GradText>Validated</GradText></div>
            <div style={{fontSize: 36 * s, color: 'rgba(255,255,255,.8)', textAlign: 'center'}}>every AI answer is checked</div>
          </div>
        </Pop>
        <Pop t={k.halluc}>
          <div style={{fontWeight: 800, fontSize: 58 * s, color: 'rgba(255,255,255,.85)', position: 'relative'}}>
            made-up numbers
            <div style={{position: 'absolute', left: 0, top: '52%', height: 8, width: `${strike * 100}%`, background: RED, borderRadius: 4}} />
          </div>
        </Pop>
      </Box>
    </Sc>
  );
};

// S15a (full): 7 products forecast
const S15a: React.FC<GP> = ({a, b, k}) => {
  const {k: s} = useL();
  return (
    <Sc a={a} b={b} enter="u">
      <Box justify="center" gap={20}>
        <div style={{fontWeight: 800, fontSize: 300 * s, lineHeight: 1, color: '#fff'}}><GradText><Count to={7} t={k.seven} /></GradText></div>
        <HL size={80} text="products *forecast*|in one run" keys={[k.seven]} />
        <Pop t={k.shopify} from="l"><PillTag text="incl. the one we just ordered on Shopify" dot={C.g} /></Pop>
      </Box>
    </Sc>
  );
};

// S15b: what the business owner sees per product
const S15b: React.FC<GP & {has: Record<string, boolean>}> = ({a, b, k, has}) => {
  const {k: s} = useL();
  const f = useCurrentFrame();
  const lv = f >= F(k.low) && has.low ? 2 : f >= F(k.medium) && has.medium ? 1 : 0;
  return (
    <Sc a={a} b={b} enter="tilt">
      <Box gap={28}>
        <HL size={76} text="For every product|you get *3 answers*" keys={[k.predicted]} />
        <div style={{...Glass, padding: 30 * s, display: 'flex', flexDirection: 'column', gap: 22 * s}}>
          <Pop t={k.predicted} from="l"><Card c="r" icon="clock" title="Stock-out date" sub="when it will run out" /></Pop>
          <Pop t={k.recommended} from="l"><Card c="g" icon="cart" title="Buy-by date" sub="when to reorder" /></Pop>
          <Pop t={k.confidence} from="l">
            <Card c="p" icon="star" title="Confidence" sub={
              <span style={{display: 'flex', gap: 10, marginTop: 8}}>
                {['High', 'Medium', 'Low'].map((x, i) => (
                  <span key={x} style={{padding: '4px 16px', borderRadius: 99, fontWeight: 700, background: (f >= F(k.high) ? (i === lv ? C.grad : 'rgba(255,255,255,.12)') : 'rgba(255,255,255,.12)'), color: f >= F(k.high) && i === lv ? '#1a1030' : '#fff'}}>{x}</span>
                ))}
              </span>
            } />
          </Pop>
        </div>
      </Box>
    </Sc>
  );
};

// S16: forecast written back, 7-day window highlighted
const S16: React.FC<GP> = ({a, b, k}) => {
  const {lay: l} = useEnv();
  const s = l.k;
  const f = useCurrentFrame();
  return (
    <Sc a={a} b={b} enter="r">
      <Box gap={26}>
        <Pop t={k.third}><PillTag text="Workflow 3 · alerts & updates" dot={C.g} /></Pop>
        <HL size={74} text="Anything due in *7 days*|gets *highlighted*" keys={[k.seven, k.highlighted]} />
        <div style={{position: 'relative'}}>
          <Pop t={k.written} from="u"><SheetMock rows={l.fmt === 'reel' ? 8 : 5} w={l.W - l.left - l.right} rowH={56 * s} fillT={k.written} hi={[{i: 1, t: k.highlighted}, {i: 2, t: k.highlighted + 0.1}, {i: l.fmt === 'reel' ? 5 : 4, t: k.highlighted + 0.2}]} /></Pop>
          {f >= F(k.window) && <Pop t={k.window} style={{position: 'absolute', right: -16, top: 30 * s}}><PillTag text="Restock window: 7 days" dot={C.o} style={{background: 'rgba(26,20,80,.92)', fontSize: 28 * s}} /></Pop>}
        </div>
      </Box>
    </Sc>
  );
};

// S17: before / after split
const S17: React.FC<GP> = ({a, b, k}) => {
  const {lay: l} = useEnv();
  const s = l.k;
  const f = useCurrentFrame();
  const w = (l.W - l.left - l.right - 24) / 2;
  const split = easeOut((f - F(k.visually)) / 10);
  return (
    <Sc a={a} b={b} enter="wipe">
      <Box gap={28}>
        <HL size={74} text="See what to *reorder*|at a glance" keys={[k.reorder]} />
        <div style={{display: 'flex', gap: 24, alignItems: 'flex-start'}}>
          <div style={{width: w, display: 'flex', flexDirection: 'column', gap: 16 * s}}>
            <PillTag text="Before" dot={RED} />
            <SheetMock rows={l.fmt === 'reel' ? 9 : 6} w={w} rowH={44 * s} messy dim={split > 0.5} />
            <div style={{fontWeight: 700, fontSize: 30 * s, color: 'rgba(255,255,255,.8)'}}>skim every row, guess</div>
          </div>
          <div style={{width: w, display: 'flex', flexDirection: 'column', gap: 16 * s, opacity: split, transform: `translateX(${(1 - split) * 120}px)`}}>
            <PillTag text="After" dot={C.g} />
            <SheetMock rows={l.fmt === 'reel' ? 9 : 6} w={w} rowH={44 * s} hi={[{i: 1, t: k.quickly}, {i: 4, t: k.quickly + 0.1}, {i: 6, t: k.quickly + 0.2}]} />
            <Pop t={k.out}><div style={{fontWeight: 700, fontSize: 30 * s, color: C.y}}>3 rows need action ✓</div></Pop>
          </div>
        </div>
      </Box>
    </Sc>
  );
};

// S18 (full): phone mockup with the Slack alert
const S18: React.FC<GP> = ({a, b, k}) => {
  const {lay: l} = useEnv();
  const s = l.k;
  const f = useCurrentFrame();
  const pw = 400 * s, ph = 760 * s;
  const tilt = 12 - 10 * easeOut((f - F(a)) / 30);
  return (
    <Sc a={a} b={b} enter="l">
      <Box gap={20}>
        <HL size={72} text="Then your team gets|an *alert* on *Slack*" keys={[k.alert, k.slack]} />
        <div style={{display: 'flex', gap: 30 * s, alignItems: 'center'}}>
          <div style={{width: pw, height: ph, flex: 'none', borderRadius: 56 * s, background: '#0b0b12', border: '10px solid #2b2b3a', padding: 16 * s, boxShadow: '0 40px 90px rgba(0,0,0,.6)', transform: `perspective(1400px) rotateY(${tilt}deg)`, display: 'flex', flexDirection: 'column', gap: 16 * s, paddingTop: 70 * s}}>
            <Pop t={k.urgent} from="d"><div style={{background: 'rgba(255,255,255,.1)', borderRadius: 18, padding: 14 * s, color: '#fff', fontSize: 24 * s}}>📊 Sheet updated · urgent rows highlighted</div></Pop>
            <Pop t={k.alert} from="d"><div style={{background: '#fff', borderRadius: 18, padding: 14 * s, color: '#1d1c1d', fontSize: 25 * s}}><b>#inventory · Restock alert</b><br />SKUs entering the restock window</div></Pop>
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 20 * s}}>
            <Pop t={k.urgent} from="r"><Card c="r" icon="filter" title="Urgent rows" sub="need action soon" /></Pop>
            <Pop t={k.slack} from="r"><Card c="p" icon="chat" title="Slack alert" sub="straight to the team" /></Pop>
          </div>
        </div>
      </Box>
    </Sc>
  );
};

// S20 (full): 7 checked → 3 need action now
const S20: React.FC<GP> = ({a, b, k}) => {
  const {k: s} = useL();
  const f = useCurrentFrame();
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box justify="center" gap={30}>
        <div style={{display: 'flex', alignItems: 'center', gap: 30 * s}}>
          <div style={{fontWeight: 800, fontSize: 220 * s, color: 'rgba(255,255,255,.35)'}}>7</div>
          <div style={{fontSize: 90 * s, color: '#fff'}}>→</div>
          <div style={{fontWeight: 800, fontSize: 260 * s}}>{f >= F(k.three) ? <GradText>3</GradText> : <span style={{color: 'rgba(255,255,255,.2)'}}>?</span>}</div>
        </div>
        <HL size={78} text="need action|*immediately*" keys={[k.immediately]} />
        <div style={{display: 'flex', gap: 14 * s, flexWrap: 'wrap'}}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const hot = i < 3 && f >= F(k.high);
            return <div key={i} style={{width: 86 * s, height: 86 * s, borderRadius: 20, background: hot ? TILEO : 'rgba(255,255,255,.1)', display: 'grid', placeItems: 'center', boxShadow: hot ? '0 0 30px rgba(255,106,26,.7)' : undefined}}><Icon n="box" size={44 * s} /></div>;
          })}
        </div>
      </Box>
    </Sc>
  );
};
const TILEO = 'linear-gradient(135deg,#ffb020,#ff5a1a)';

// S23: results grid
const S23: React.FC<GP & {has: Record<string, boolean>}> = ({a, b, k, has}) => {
  const {k: s} = useL();
  const items = [
    {id: 'manual', t: k.manual, c: 'o', icon: 'clock', title: 'Less manual work', sub: 'hours back every week'},
    {id: 'guess', t: k.guess, c: 'p', icon: 'bot', title: 'No guesswork', sub: 'the AI does the maths'},
    {id: 'team', t: k.team, c: 'g', icon: 'users', title: 'Team works smarter', sub: 'only acts on what matters'},
    {id: 'revenue', t: k.revenue, c: 'r', icon: 'dollar', title: 'More revenue', sub: 'best-sellers stay in stock'},
  ].filter((x) => has[x.id]);
  return (
    <Sc a={a} b={b} enter="u">
      <Box gap={30}>
        <HL size={86} text="The *result*" keys={[k.manual]} />
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 * s}}>
          {items.map((x, i) => (
            <Pop key={x.id} t={x.t} from={i % 2 ? 'r' : 'l'}>
              <div style={{...Glass, padding: 26 * s, height: 300 * s, display: 'flex', flexDirection: 'column', gap: 16 * s}}>
                <Tile c={x.c} icon={x.icon} size={84 * s} />
                <div style={{fontWeight: 800, fontSize: 44 * s, color: '#fff', lineHeight: 1.1}}>{x.title}</div>
                <div style={{fontSize: 28 * s, color: 'rgba(255,255,255,.75)'}}>{x.sub}</div>
              </div>
            </Pop>
          ))}
        </div>
        {has.faster && <Pop t={k.faster}><PillTag text="Fast-sellers never run dry" dot={C.y} /></Pop>}
      </Box>
    </Sc>
  );
};

// S24: CTA for business owners
const S24: React.FC<GP & {has: Record<string, boolean>}> = ({a, b, k, has}) => {
  const {k: s} = useL();
  const ad = useEnv().T.cut === 'ad';
  const f = useCurrentFrame();
  const glow = 0.5 + 0.5 * Math.sin(f / 6);
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box justify="center" align="center" gap={34}>
        {has.like && (
          <div style={{display: 'flex', gap: 20 * s}}>
            <Pop t={k.like}><PillTag text="❤ Like" dot={RED} /></Pop>
            <Pop t={k.share}><PillTag text="↗ Share" dot={C.y} /></Pop>
            <Pop t={k.comment}><PillTag text="💬 Comment" dot={C.g} /></Pop>
          </div>
        )}
        <HL align="center" size={100} text="Want this in|your *business?*" keys={[k.you]} />
        <Pop t={k.help}>
          <div style={{background: C.grad, color: '#1a1030', fontWeight: 800, fontSize: 60 * s, padding: `${26 * s}px ${56 * s}px`, borderRadius: 99, boxShadow: `0 0 ${40 + 30 * glow}px rgba(255,140,40,.8)`, display: 'flex', alignItems: 'center', gap: 18}}>
            <Icon n="phone" size={56 * s} /> Book a free call
          </div>
        </Pop>
        <Pop t={k.solution} from="u"><div style={{fontSize: 38 * s, color: 'rgba(255,255,255,.85)', textAlign: 'center'}}>We design it <b style={{color: '#fff'}}>and build it for you.</b></div></Pop>
        <Pop t={k.build} from="u"><PillTag text={ad ? 'Tap the button below to book ↓' : 'Follow for more AI automations →'} dot={ad ? C.g : C.o} style={{fontSize: 34 * s}} /></Pop>
      </Box>
    </Sc>
  );
};

/* ---------------- recordings (source-pixel coordinates) ---------------- */
const at = (T: TL, s: number) => T.at(s);
const DIAGRAM = (T: TL): RecCfg => ({
  pill: 'The plan: 3 workflows', dot: C.y,
  cams: [{t: at(T, 75.1), cx: 520, cy: 420, z: 1.1}, {t: at(T, 78), cx: 200, cy: 300, z: 2.0}, {t: at(T, 82), cx: 510, cy: 300, z: 2.0}, {t: at(T, 87), cx: 840, cy: 300, z: 2.0}, {t: at(T, 91), cx: 200, cy: 530, z: 2.0}, {t: at(T, 94), cx: 510, cy: 530, z: 2.0}, {t: at(T, 97), cx: 840, cy: 530, z: 2.0}],
  rings: [{t: at(T, 78), b: at(T, 82), x: 88, y: 246, w: 217, h: 98}, {t: at(T, 82), b: at(T, 87), x: 392, y: 251, w: 240, h: 98}, {t: at(T, 87), b: at(T, 91), x: 720, y: 246, w: 242, h: 98}, {t: at(T, 91), b: at(T, 94), x: 88, y: 485, w: 217, h: 99}, {t: at(T, 94), b: at(T, 97), x: 392, y: 485, w: 240, h: 99}, {t: at(T, 97), b: at(T, 104.8), x: 720, y: 485, w: 242, h: 99}],
  chips: [{t: at(T, 82), b: at(T, 91), text: 'Workflow = runs by itself'}, {t: at(T, 97), b: at(T, 104.8), text: 'Groq = the AI brain', bg: '#6d28d9'}],
});
const SHOPIFY = (T: TL): RecCfg => ({
  pill: 'Live demo · a real Shopify order', dot: C.g,
  cams: [{t: at(T, 104.8), cx: 640, cy: 383, z: 1.0}, {t: at(T, 121.5), cx: 640, cy: 200, z: 1.9}, {t: at(T, 127.5), cx: 600, cy: 210, z: 1.7}, {t: at(T, 137.5), cx: 760, cy: 520, z: 1.8}, {t: at(T, 151.3), cx: 640, cy: 383, z: 1.0}, {t: at(T, 171.3), cx: 430, cy: 140, z: 2.0}, {t: at(T, 173.45), cx: 1000, cy: 380, z: 1.4}, {t: at(T, 174.2), cx: 600, cy: 590, z: 1.5}],
  rings: [{t: at(T, 122), b: at(T, 127.5), x: 632, y: 145, w: 100, h: 28}, {t: at(T, 128), b: at(T, 131), x: 340, y: 185, w: 515, h: 42}, {t: at(T, 138), b: at(T, 139.8), x: 745, y: 540, w: 95, h: 28}, {t: at(T, 172), b: at(T, 173.4), x: 370, y: 98, w: 120, h: 26}],
  chips: [{t: at(T, 108.4), b: at(T, 112), text: 'A customer places an order'}, {t: at(T, 172), b: at(T, 173.4), text: 'Order #1008 · Paid ✓'}, {t: at(T, 175.2), b: at(T, 181.4), text: 'Workflow 1 fires by itself ✓'}],
  blurs: [{a: at(T, 128.5), b: at(T, 151.25), x: 880, y: 280, w: 360, h: 486}, {a: at(T, 128.5), b: at(T, 151.25), x: 370, y: 700, w: 500, h: 30}, {a: at(T, 167), b: at(T, 173.45), x: 860, y: 200, w: 380, h: 566}, {a: at(T, 167), b: at(T, 173.45), x: 370, y: 700, w: 500, h: 30}],
});
const WF1 = (T: TL): RecCfg => ({
  pill: 'Workflow 1 · logs each sale', dot: C.o,
  cams: [{t: at(T, 181.4), cx: 640, cy: 400, z: 1.05}, {t: at(T, 184.75), cx: 640, cy: 383, z: 1.0}, {t: at(T, 189.2), cx: 1050, cy: 200, z: 1.9}, {t: at(T, 197.5), cx: 900, cy: 300, z: 1.3}],
  rings: [{t: at(T, 189.4), b: at(T, 199.8), x: 877, y: 111, w: 341, h: 155}],
  chips: [{t: at(T, 195.3), b: at(T, 200.4), text: '1 order → 1 row per product'}],
  // customer details live in the order JSON: the input side always, the trigger's output side until the Flatten node opens
  blurs: [{a: at(T, 184.6), b: at(T, 200.5), x: 0, y: 90, w: 430, h: 676}, {a: at(T, 184.6), b: at(T, 187.6), x: 790, y: 90, w: 490, h: 676}],
});
const SHEET1 = (T: TL): RecCfg => ({
  pill: 'Google Sheet · sales history', dot: C.g,
  cams: [{t: at(T, 200.4), cx: 600, cy: 320, z: 1.6}, {t: at(T, 205), cx: 900, cy: 312, z: 2.2}, {t: at(T, 214), cx: 600, cy: 370, z: 1.6}],
  rings: [{t: at(T, 205), b: at(T, 214), x: 945, y: 300, w: 70, h: 24}, {t: at(T, 219), b: at(T, 224.7), x: 30, y: 362, w: 1100, h: 26}],
});
const WF2 = (T: TL): RecCfg => ({
  pill: 'Workflow 2 · the forecast engine', dot: C.y,
  cams: [{t: at(T, 299.9), cx: 640, cy: 383, z: 1.0}, {t: at(T, 309), cx: 160, cy: 345, z: 2.4}, {t: at(T, 315), cx: 400, cy: 356, z: 1.7}, {t: at(T, 321.5), cx: 400, cy: 400, z: 1.6}, {t: at(T, 325.5), cx: 560, cy: 387, z: 1.8}, {t: at(T, 332.5), cx: 970, cy: 600, z: 2.3}, {t: at(T, 340), cx: 600, cy: 380, z: 1.5}, {t: at(T, 343), cx: 676, cy: 380, z: 2.3}],
  rings: [{t: at(T, 309.2), b: at(T, 315), x: 45, y: 330, w: 160, h: 30}, {t: at(T, 325.9), b: at(T, 328), x: 430, y: 347, w: 80, h: 80}, {t: at(T, 335.9), b: at(T, 340), x: 898, y: 622, w: 144, h: 30}, {t: at(T, 343.5), b: at(T, 352.9), x: 636, y: 340, w: 80, h: 80}],
  chips: [{t: at(T, 309.2), b: at(T, 315), text: 'Daily trigger = runs at 6 AM'}, {t: at(T, 335.9), b: at(T, 340), text: 'Velocity = how fast it sells'}, {t: at(T, 343.5), b: at(T, 352.9), text: 'Groq AI predicts the dates', bg: '#6d28d9'}],
});
const RUN = (T: TL): RecCfg => ({
  pill: 'Running it live', dot: C.g,
  cams: [{t: at(T, 361.4), cx: 760, cy: 380, z: 1.3}, {t: at(T, 372.5), cx: 760, cy: 374, z: 1.9}, {t: at(T, 377.4), cx: 700, cy: 377, z: 1.4}, {t: at(T, 384), cx: 1000, cy: 370, z: 2.0}],
  rings: [{t: at(T, 377.6), b: at(T, 381), x: 1023, y: 337, w: 80, h: 80}],
  chips: [{t: at(T, 377.6), b: at(T, 387.5), text: 'Done ✓ forecast sent'}],
});
const REASON = (T: TL): RecCfg => ({
  pill: 'The AI explains its answer', dot: C.y,
  cams: [{t: at(T, 422.5), cx: 1060, cy: 270, z: 2.2}],
  rings: [{t: at(T, 425), b: at(T, 429.2), x: 898, y: 189, w: 320, h: 175}],
  chips: [{t: at(T, 425), b: at(T, 429.2), text: 'Every forecast comes with a reason'}],
});
const WF3 = (T: TL): RecCfg => ({
  pill: 'Workflow 3 · alerts & updates', dot: C.g,
  cams: [{t: at(T, 514.5), cx: 860, cy: 372, z: 1.8}, {t: at(T, 524.1), cx: 535, cy: 600, z: 2.4}, {t: at(T, 527.3), cx: 700, cy: 260, z: 1.6}, {t: at(T, 532.2), cx: 640, cy: 389, z: 1.8}, {t: at(T, 543.6), cx: 820, cy: 389, z: 2.1}],
  rings: [{t: at(T, 517), b: at(T, 523.5), x: 925, y: 332, w: 80, h: 80}, {t: at(T, 525.5), b: at(T, 527), x: 470, y: 634, w: 130, h: 28}, {t: at(T, 543.9), b: at(T, 554.2), x: 728, y: 349, w: 80, h: 80}],
  chips: [{t: at(T, 533.4), b: at(T, 541.7), text: 'One row per product'}, {t: at(T, 543.9), b: at(T, 554.2), text: 'Keeps only what needs restocking'}],
});
const SLACK = (T: TL): RecCfg => ({
  pill: 'The alert your team gets', dot: C.o,
  cams: [{t: at(T, 587.1), cx: 1080, cy: 330, z: 2.0}, {t: at(T, 599.6), cx: 819, cy: 560, z: 2.2}, {t: at(T, 601.5), cx: 485, cy: 460, z: 2.1}],
  rings: [{t: at(T, 588.7), b: at(T, 599.6), x: 1081, y: 270, w: 80, h: 80}, {t: at(T, 604.8), b: at(T, 611), x: 270, y: 440, w: 430, h: 60}],
  chips: [{t: at(T, 604.8), b: at(T, 611), text: '3 products to restock 🔔', bg: '#e0335a'}],
});
const SHEET2 = (T: TL): RecCfg => ({
  pill: 'The sheet does the pointing', dot: C.y,
  cams: [{t: at(T, 611), cx: 640, cy: 383, z: 1.0}, {t: at(T, 620.4), cx: 600, cy: 370, z: 1.6}, {t: at(T, 622.4), cx: 640, cy: 260, z: 1.6}],
  rings: [{t: at(T, 625.5), b: at(T, 639.7), x: 36, y: 195, w: 1204, h: 128}],
  chips: [{t: at(T, 633.1), b: at(T, 639.7), text: 'No more skimming every row'}],
});

/* ---------------- the scene list (source-time anchors) ---------------- */
const pick = (T: TL, pairs: [string, string, number][]) => {
  const o: Times = {};
  for (const [key, w, s] of pairs) o[key] = T.w(w, s);
  return o;
};
const SCENES: Def[] = [
  {id: 'H1', src: 4.6, enter: 'none', G: H1, times: (T) => ({...pick(T, [['restock', 'restock', 6.64], ['glance', 'glances', 10.18], ['sheet', 'spreadsheets', 11.08], ['guess', 'guesses', 12.24]]), most: T.q('most', 4.74), small: T.q('small', 5.08), ecom: T.q('ecommerce', 5.46), stores: T.q('stores', 6.28), the: T.q('the', 7.34), same: T.q('same', 7.56), way: T.q('way,', 7.94)})},
  {id: 'H2', src: 13.6, enter: 'zoom', G: H2, times: (T) => pick(T, [['out', 'out', 18.78], ['best', 'best', 19.42], ['busiest', 'busiest', 20.8]])},
  {id: 'S2', src: 28.05, enter: 'l', G: S2, times: (T) => ({...pick(T, [['velocity', 'velocity', 33.38], ['lead', 'lead', 34.38], ['sku', 'SKU', 35.24], ['day', 'day.', 35.78], ['nobody', 'nobody', 31.04]]), if: T.q('if', 28.1), any: T.q('any', 28.26), store: T.q('store', 30.0), has: T.q('has', 30.7), to: T.q('to', 32.04), check: T.q('check', 32.24)})},
  {id: 'S3', src: 36.2, enter: 'wipe', G: S3, times: (T) => ({...pick(T, [['built', 'built', 36.72], ['system', 'system', 37.4], ['auto', 'automatically', 38.62]]), so: T.q('So', 36.3), i: T.q('I', 36.62), a: T.q('a', 37.32), that: T.q('that', 37.9), does: T.q('does', 38.08), it: T.q('it', 38.34), them: T.q('them.', 39.94)})},
  {id: 'S4', src: 44.2, enter: 'u', G: S4, times: (T) => ({...pick(T, [['forecast', 'forecast', 54.16], ['out', 'out', 57.72], ['reorder', 'reorder', 61.1]]), title: T.q('forecaster', 46.66)})},
  {id: 'S5', src: 64.2, enter: 'r', G: S5, times: (T) => ({...pick(T, [['order', 'order', 68.18], ['shopify', 'Shopify.', 69.0]]), auto: T.has('automatically', 72.58) ? T.w('automatically', 72.58) : T.q('Shopify.', 69.0) + 0.6})},
  {id: 'S5b', src: 75.0, enter: 'zoom', rec: DIAGRAM, look: 'tilt'},
  {id: 'S6', src: 104.8, enter: 'u', rec: SHOPIFY},
  {id: 'S7', src: 181.4, enter: 'r', rec: WF1, look: 'tilt'},
  {id: 'S8', src: 200.4, enter: 'l', rec: SHEET1},
  {id: 'S9', src: 224.7, enter: 'zoom', G: S9, times: (T) => ({...pick(T, [['six', '6', 234.9]]), next: T.q('next', 231.2), morning: T.q('morning.', 235.8)})},
  {id: 'S9b', src: 239.0, enter: 'tilt', G: S9b as React.FC<GP>, times: (T) => pick(T, [['pull', 'pull', 241.54], ['days', '90', 242.36], ['velocity', 'velocity', 246.5], ['lead', 'lead', 252.26], ['safety', 'safety', 253.48], ['groq', 'Groq', 258.1]])},
  {id: 'S10', src: 260.2, enter: 'l', G: S10, times: (T) => pick(T, [['exactly', 'exactly', 263.3], ['run', 'run', 266.3], ['reordered', 'reordered.', 269.2]])},
  {id: 'S11', src: 282.4, enter: 'r', G: S11, times: (T) => pick(T, [['act', 'act', 284.96], ['stock', 'stock.', 295.46]])},
  {id: 'S12', src: 299.9, enter: 'u', rec: WF2},
  {id: 'S13', src: 352.9, enter: 'zoom', G: S13, times: (T) => pick(T, [['validate', 'validate', 353.22], ['halluc', 'hallucinate', 356.22]])},
  {id: 'S14', src: 361.3, enter: 'l', rec: RUN, look: 'tilt'},
  {id: 'S15a', src: 387.4, enter: 'u', G: S15a, times: (T) => pick(T, [['seven', 'seven', 393.42], ['shopify', 'Shopify', 402.12]])},
  {id: 'S15b', src: 406.0, enter: 'tilt', G: S15b as React.FC<GP>, times: (T) => pick(T, [['predicted', 'predicted', 407.96], ['recommended', 'recommended', 409.92], ['confidence', 'confidence', 411.46], ['high', 'high.', 415.42], ['medium', 'medium', 417.3], ['low', 'low.', 418.92]])},
  {id: 'S15c', src: 422.4, enter: 'r', rec: REASON},
  {id: 'S16', src: 429.1, enter: 'r', G: S16, times: (T) => pick(T, [['third', 'third', 440.58], ['written', 'written', 442.48], ['window', 'window', 454.54], ['seven', 'seven', 455.72], ['highlighted', 'highlighted.', 457.7]])},
  {id: 'S17', src: 458.5, enter: 'wipe', G: S17, times: (T) => pick(T, [['visually', 'visually', 479.8], ['quickly', 'quickly', 482.7], ['reorder', 'reordered', 483.4], ['out', 'out', 485.9]])},
  {id: 'S18', src: 486.7, enter: 'l', G: S18, times: (T) => pick(T, [['urgent', 'urgent', 498.62], ['slack', 'slack', 509.2], ['alert', 'alert.', 511.0]])},
  {id: 'S19', src: 514.5, enter: 'zoom', rec: WF3},
  {id: 'S20', src: 554.1, enter: 'zoom', G: S20, times: (T) => pick(T, [['three', 'three', 556.62], ['high', 'high', 568.9], ['immediately', 'immediately', 578.32]])},
  {id: 'S21', src: 587.0, enter: 'u', rec: SLACK},
  {id: 'S22', src: 610.9, enter: 'r', rec: SHEET2, look: 'tilt'},
  {id: 'S23', src: 639.6, enter: 'u', G: S23 as React.FC<GP>, times: (T) => pick(T, [['manual', 'manual', 647.8], ['guess', 'guesswork', 650.12], ['team', 'team', 658.52], ['revenue', 'revenue', 664.2], ['faster', 'faster', 668.2]])},
  {id: 'S24', src: 681.1, enter: 'zoom', G: S24 as React.FC<GP>, times: (T) => pick(T, [['like', 'like,', 681.52], ['share', 'share', 682.24], ['comment', 'comment', 683.72], ['you', 'You', 691.0], ['help', 'help', 693.8], ['solution', 'solution', 694.8], ['build', 'build', 696.04]])},
];
// which keys each scene says out loud in a cut (for grids that only show what was said)
const HAS_KEYS: Record<string, [string, string, number][]> = {
  S9b: [['days', '90', 242.36], ['velocity', 'velocity', 246.5], ['lead', 'lead', 252.26], ['safety', 'safety', 253.48], ['groq', 'Groq', 258.1]],
  S15b: [['medium', 'medium', 417.3], ['low', 'low.', 418.92]],
  S23: [['manual', 'manual', 647.8], ['guess', 'guesswork', 650.12], ['team', 'team', 658.52], ['revenue', 'revenue', 664.2], ['faster', 'faster', 668.2]],
  S24: [['like', 'like,', 681.52]],
};

export const TAIL = 2.6;
type Built = {T: TL; scenes: {d: Def; a: number; b: number; k: Times; has: Record<string, boolean>}[]; dur: number};
const cache: Partial<Record<Cut, Built>> = {};
export const build = (cut: Cut): Built => {
  if (cache[cut]) return cache[cut]!;
  const T = new TL(cut);
  const inc = SCENES.map((d, i) => {
    const nx = SCENES[i + 1]?.src ?? 1e9;
    const first = T.W.find((x) => x.src >= d.src && x.src < nx);
    return first ? {d, first: first.s} : null;
  }).filter(Boolean) as {d: Def; first: number}[];
  const dur = T.voEnd + TAIL;
  const scenes = inc.map((x, i) => {
    const a = i === 0 ? 0 : x.first - 0.1;
    const b = i + 1 < inc.length ? inc[i + 1].first - 0.1 : dur + 0.5;
    const k = x.d.times ? x.d.times(T) : {};
    const has: Record<string, boolean> = {};
    for (const [key, w, s] of HAS_KEYS[x.d.id] ?? []) has[key] = T.has(w, s);
    return {d: x.d, a, b, k, has};
  });
  cache[cut] = {T, scenes, dur};
  return cache[cut]!;
};
export const invDuration = (cut: Cut) => build(cut).dur;

/* ---------------- chrome ---------------- */
const BadgeL: React.FC = () => {
  const l = useL();
  const s = l.k;
  return (
    <div style={{position: 'absolute', left: l.left - 10, top: l.badge, display: 'flex', alignItems: 'center', gap: 16, zIndex: 40, whiteSpace: 'nowrap'}}>
      <div style={{width: 64 * s, height: 64 * s, borderRadius: '50%', background: C.grad, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 25 * s, color: '#1a1450', boxShadow: '0 0 0 4px rgba(255,255,255,.12)'}}>AD</div>
      <div>
        <div style={{fontWeight: 800, fontSize: 27 * s, color: '#fff', lineHeight: 1.2}}>AfricanDev · AI Automation Engineer</div>
        <div style={{fontWeight: 400, fontSize: 21 * s, color: 'rgba(255,255,255,.7)'}}>n8n · GHL · Voiceflow · APIs</div>
      </div>
    </div>
  );
};
const Progress: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, bottom: 0, height: 12, width: `${(f / (dur * FPS)) * 100}%`, background: C.grad, boxShadow: '0 0 16px rgba(255,140,40,.8)', zIndex: 50}} />;
};

const RecScene: React.FC<{a: number; b: number; d: Def; T: TL}> = ({a, b, d, T}) => {
  const f = useCurrentFrame();
  const cfg = d.rec!(T);
  if (d.look === 'tilt') {
    const p = easeOut((f - F(a)) / 24);
    return <AbsoluteFill style={{transform: `perspective(2000px) rotateY(${lerp(-12, -3, p)}deg) rotateX(${lerp(5, 1.5, p)}deg)`}}><Rec a={a} b={b} enter={d.enter} cfg={cfg} /></AbsoluteFill>;
  }
  return <Rec a={a} b={b} enter={d.enter} cfg={cfg} />;
};

export const Inv: React.FC<{cut: Cut; fmt: 'reel' | 'feed'; capsAll: boolean}> = ({cut, fmt, capsAll}) => {
  const B = build(cut);
  const {T, scenes, dur} = B;
  const spans: [number, number][] = [];
  {
    let s = T.W[0].s, e = T.W[0].e;
    for (const x of T.W.slice(1)) {
      if (x.s - e > 0.5) { spans.push([s, e]); s = x.s; }
      e = Math.max(e, x.e);
    }
    spans.push([s, e]);
  }
  const musicVol = (fr: number) => {
    const t = fr / FPS;
    if (t > T.voEnd + 0.2) return 0.24;
    for (const [a, b] of spans) if (t >= a - 0.15 && t <= b + 0.15) return 0.06;
    return 0.13;
  };
  const hits = [...new Set(T.hits.map(F))];
  const cta = scenes.find((x) => x.d.id === 'S24');
  return (
    <EnvCtx.Provider value={{T, lay: LAYS[fmt], caps: capsAll}}>
      <AbsoluteFill style={{fontFamily: 'Poppins, sans-serif', background: C.navy, overflow: 'hidden'}}>
        <Bg />
        {scenes.map(({d, a, b, k, has}) => (
          <React.Fragment key={d.id}>
            {d.rec ? <RecScene a={a} b={b} d={d} T={T} /> : d.G ? <EnvG G={d.G} a={a} b={b} k={k} has={has} caps={capsAll} /> : null}
          </React.Fragment>
        ))}
        <BadgeL />
        <Progress dur={dur} />
        <Audio src={staticFile(`media/inv_vo_${cut}.wav`)} />
        <Audio src={staticFile('music_inv.wav')} volume={musicVol} />
        <Sequence from={0} durationInFrames={40}><Audio src={staticFile('sfx/hit.wav')} volume={0.45} /></Sequence>
        <Sequence from={F(0.35)} durationInFrames={30}><Audio src={staticFile('sfx/tick.wav')} volume={0.3} /></Sequence>
        {scenes.slice(1).map(({a}, i) => (
          <Sequence key={`w${i}`} from={Math.max(0, F(a) - 4)} durationInFrames={40}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.2} /></Sequence>
        ))}
        {hits.map((fr) => (
          <Sequence key={`p${fr}`} from={fr} durationInFrames={30}><Audio src={staticFile('sfx/pop.wav')} volume={0.13} /></Sequence>
        ))}
        {cta && <Sequence from={F(cta.k.help)} durationInFrames={40}><Audio src={staticFile('sfx/slap.wav')} volume={0.4} /></Sequence>}
      </AbsoluteFill>
    </EnvCtx.Provider>
  );
};

const EnvG: React.FC<{G: React.FC<GP & {has?: Record<string, boolean>}>; a: number; b: number; k: Times; has: Record<string, boolean>; caps: boolean}> = ({G, a, b, k, has, caps}) => {
  const f = useCurrentFrame();
  if (f < F(a) - 1 || f > F(b) + 9) return null;
  return (
    <>
      <G a={a} b={b} k={k} has={has} />
      {caps && f < F(b) && <Caps a={a} b={b} />}
    </>
  );
};
