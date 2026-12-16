/**
 * Main video → fast-paced reel. Same edit renders two formats:
 *   fmt="reel" 1080x1920 (9:16)  — text kept out of the bottom 20% and the right edge (app buttons)
 *   fmt="feed" 1080x1350 (4:5)   — same timeline, re-laid out for the shorter frame
 * Voice: public/media/main_reel_vo.wav (1.2x / 1.1x, built by scripts/make_main_reel_vo.py).
 * Every highlight is keyed to a word start in src/mreel/words.json (times on the sped-up audio):
 * it is hidden before that frame and fully visible on it.
 */
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, TILE, Icon, Bg, GradText, Glass, FPS} from '../kit';
import W from './words.json';
import TEMPO from './tempo.json';

type Word = {w: string; s: number; e: number};
const WORDS = W as Word[];
const VO_END = 67.36;
export const MREEL_DURATION = 72.6;

/* ---------------- timing ---------------- */
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9$,+'-]/g, '').replace(/^[-,]+|[-,.]+$/g, '').replace(/,/g, '');
/** start of the spoken `word` nearest to `near` (seconds on the reel timeline) */
export const wt = (word: string, near: number) => {
  const k = norm(word);
  let best: Word | null = null;
  for (const x of WORDS) if (norm(x.w) === k && (!best || Math.abs(x.s - near) < Math.abs(best.s - near))) best = x;
  if (!best || Math.abs(best.s - near) > 1.2) throw new Error(`word "${word}" not found near ${near}`);
  return best.s;
};
/** a highlight shows on exactly the frame that contains the word's start */
const F = (t: number) => Math.floor(t * FPS + 1e-6);
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** reel second → original (1x) second of main.mp4 */
const toOrig = (t: number) => {
  const segs = TEMPO as {a: number; out_a: number; out_b: number; tempo: number}[];
  const s = segs.find((x) => t >= x.out_a && t < x.out_b) ?? segs[segs.length - 1];
  return s.a + (t - s.out_a) * s.tempo;
};

/* every highlight time, for the punch-in and the pop SFX */
const HITS: number[] = [];
const hit = (t: number) => {
  HITS.push(t);
  return t;
};
const w = (word: string, near: number) => hit(wt(word, near));

/* ---------------- layout per format ---------------- */
type Lay = {fmt: 'reel' | 'feed'; W: number; H: number; top: number; bottom: number; left: number; right: number; badge: number; k: number; cap: number; rec: {left: number; top: number; w: number; h: number}};
const LAYS: Record<'reel' | 'feed', Lay> = {
  // bottom 20% (y > 1536) and right 140 px stay free of text
  reel: {fmt: 'reel', W: 1080, H: 1920, top: 250, bottom: 1500, left: 70, right: 140, badge: 120, k: 1.15, cap: 1290, rec: {left: 60, top: 330, w: 880, h: 920}},
  feed: {fmt: 'feed', W: 1080, H: 1350, top: 165, bottom: 1285, left: 70, right: 70, badge: 40, k: 0.86, cap: 1070, rec: {left: 70, top: 215, w: 940, h: 800}},
};
const L = createContext<Lay>(LAYS.reel);
const useL = () => useContext(L);
const useT = () => useCurrentFrame() / FPS;

/* ---------------- primitives ---------------- */
type Dir = 'l' | 'r' | 'u' | 'd' | 's';
/** hidden before word frame; on it: fully opaque, then settles (scale/slide) over 6 frames */
const Pop: React.FC<{t: number; from?: Dir; children: React.ReactNode; style?: React.CSSProperties; bob?: number}> = ({t, from = 's', children, style, bob = 0}) => {
  const f = useCurrentFrame();
  const vis = f >= F(t);
  const p = easeOut((f - F(t)) / 6);
  const d = 150 * (1 - p);
  const tr = {l: `translateX(${-d}px)`, r: `translateX(${d}px)`, u: `translateY(${d}px)`, d: `translateY(${-d}px)`, s: ''}[from];
  const sc = from === 's' ? 1.22 - 0.22 * p : 1.06 - 0.06 * p;
  const b = bob ? Math.sin(f / FPS * 2.1 + bob) * 5 : 0;
  return <div style={{...style, opacity: vis ? 1 : 0, transform: `${tr} translateY(${b}px) scale(${sc})`}}>{children}</div>;
};

/** keyword: dim before it is spoken, gradient + pop on the word's frame */
const K: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => {
  const f = useCurrentFrame();
  const on = f >= F(t);
  const p = easeOut((f - F(t)) / 6);
  return (
    <span style={{display: 'inline-block', transform: on ? `scale(${1.25 - 0.25 * p})` : undefined, color: on ? undefined : 'rgba(255,255,255,.4)'}}>
      {on ? <GradText>{children}</GradText> : children}
    </span>
  );
};

/** headline: "*word*" = keyword (times in order), "|" = line break */
const HL: React.FC<{text: string; keys?: number[]; size: number; align?: 'left' | 'center'}> = ({text, keys = [], size, align = 'left'}) => {
  const {k} = useL();
  let i = 0;
  return (
    <div style={{fontWeight: 800, fontSize: size * k, lineHeight: 1.08, letterSpacing: '-0.02em', color: '#fff', textAlign: align}}>
      {text.split('|').map((ln, li) => (
        <div key={li}>
          {ln.trim().split(' ').map((wd, wi) => {
            const key = wd.includes('*');
            const word = wd.replace(/\*/g, '');
            const sp = <span key={wi} style={{marginRight: size * k * 0.22, display: 'inline-block'}}>{key ? <K t={keys[i++]}>{word}</K> : word}</span>;
            return sp;
          })}
        </div>
      ))}
    </div>
  );
};

const PillTag: React.FC<{text: string; dot?: string}> = ({text, dot = '#ff5a5a'}) => {
  const {k} = useL();
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 30 * k, fontWeight: 600, color: '#fff', padding: '10px 26px', borderRadius: 99, background: 'rgba(255,255,255,.09)', border: '2px solid rgba(255,255,255,.16)', alignSelf: 'flex-start'}}>
      <span style={{width: 14, height: 14, borderRadius: 7, background: dot, boxShadow: `0 0 12px ${dot}`}} />
      {text}
    </div>
  );
};

const Tile: React.FC<{c: string; icon: string; size: number}> = ({c, icon, size}) => (
  <div style={{width: size, height: size, flex: 'none', borderRadius: size * 0.26, background: TILE[c], display: 'grid', placeItems: 'center', boxShadow: '0 8px 20px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.35)'}}>
    <Icon n={icon} size={size * 0.52} />
  </div>
);

/** frosted card: row (icon left) or col (icon on top) */
const Card: React.FC<{c: string; icon: string; title: React.ReactNode; sub?: React.ReactNode; col?: boolean; big?: boolean; style?: React.CSSProperties}> = ({c, icon, title, sub, col, big, style}) => {
  const {k} = useL();
  const ts = (big ? 46 : 38) * k;
  return (
    <div style={{...Glass, display: 'flex', flexDirection: col ? 'column' : 'row', alignItems: col ? 'flex-start' : 'center', gap: 22 * k, padding: `${26 * k}px ${30 * k}px`, ...style}}>
      <Tile c={c} icon={icon} size={(big ? 92 : 78) * k} />
      <div>
        <div style={{fontWeight: 800, fontSize: ts, color: '#fff', lineHeight: 1.12}}>{title}</div>
        {sub && <div style={{fontWeight: 400, fontSize: ts * 0.66, color: 'rgba(255,255,255,.75)', marginTop: 4}}>{sub}</div>}
      </div>
    </div>
  );
};

/** content area of the format; flex column */
const Box: React.FC<{children: React.ReactNode; justify?: string; align?: string; gap?: number; style?: React.CSSProperties}> = ({children, justify = 'flex-start', align = 'stretch', gap = 34, style}) => {
  const l = useL();
  return (
    <div style={{position: 'absolute', left: l.left, right: l.right, top: l.top, bottom: l.H - l.bottom, display: 'flex', flexDirection: 'column', justifyContent: justify, alignItems: align, gap: gap * l.k, ...style}}>{children}</div>
  );
};

/* ---------------- scenes ---------------- */
type Enter = 'l' | 'r' | 'u' | 'zoom' | 'none';
const Sc: React.FC<{a: number; b: number; enter: Enter; children: React.ReactNode; exitZoom?: boolean}> = ({a, b, enter, children, exitZoom}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (f < F(a) || f >= F(b) + 8) return null;
  const pin = easeOut((f - F(a)) / 7);
  const pout = clamp((f - F(b)) / 7);
  const d = (1 - pin) * 220;
  const tin = {l: `translateX(${d}px)`, r: `translateX(${-d}px)`, u: `translateY(${d}px)`, zoom: `scale(${1 + (1 - pin) * 0.35})`, none: ''}[enter];
  const blurIn = enter === 'none' ? 0 : (1 - pin) * 10;
  // constant slow push-in + a short punch on every highlight inside the scene
  let punch = 0;
  for (const h of HITS) if (h >= a && h < b) {
    const x = (f - F(h)) / 8;
    if (x >= 0 && x < 1) punch = Math.max(punch, Math.sin(x * Math.PI));
  }
  const push = 1 + 0.012 * Math.max(0, t - a) + 0.022 * punch;
  const out = exitZoom ? `scale(${1 + pout * 1.4})` : `translateX(${-pout * 160}px) scale(${1 - pout * 0.05})`;
  return (
    <AbsoluteFill style={{opacity: 1 - pout, transform: `${tin} ${out} scale(${push})`, filter: blurIn + pout * 8 > 0.3 ? `blur(${blurIn + pout * 8}px)` : undefined}}>
      {children}
    </AbsoluteFill>
  );
};

const Count: React.FC<{to: number; t: number; dur?: number; comma?: boolean}> = ({to, t, dur = 0.55, comma}) => {
  const tt = useT();
  const v = Math.round(easeOut((tt - t) / dur) * to);
  return <>{comma ? v.toLocaleString('en-US') : v}</>;
};

/* 1 ─ Hook: same opening as the original (before the voice starts) */
const HOOK_T = [0.28, 0.45, 0.62, 0.78, 1.21, 1.5, 1.77, 2.0];
const Hook: React.FC = () => {
  const {k} = useL();
  const f = useCurrentFrame();
  const words = ['Your', 'support', '|', 'team', 'is', '|', '*drowning*', 'in', '|', '*manual*', '*work*'];
  let i = 0;
  return (
    <Sc a={0} b={wt('hi', 2.67)} enter="none">
      <Box justify="center" align="center" gap={30}>
        <Pop t={0.1}><PillTag text="Sound familiar?" /></Pop>
        <div style={{fontWeight: 800, fontSize: 100 * k, lineHeight: 1.08, letterSpacing: '-0.02em', color: '#fff', textAlign: 'center'}}>
          {words.map((wd, wi) => {
            if (wd === '|') return <br key={wi} />;
            const st = HOOK_T[i++];
            const p = easeOut((f - F(st)) / 6);
            const word = wd.replace(/\*/g, '');
            return (
              <span key={wi} style={{display: 'inline-block', marginRight: 24 * k, opacity: f >= F(st) ? 1 : 0, transform: `translateY(${(1 - p) * 40}px) scale(${1.15 - 0.15 * p})`}}>
                {wd.includes('*') ? <GradText>{word}</GradText> : word}
              </span>
            );
          })}
        </div>
      </Box>
    </Sc>
  );
};

/* 2 ─ The build: left headline at top, two staggered cards */
const tB = {a: wt('hi', 2.67), auto: w('automation', 4.11), dtc: w('dtc', 5.23), store: w('store', 6.05)};
const S2: React.FC = () => (
  <Sc a={tB.a} b={wt('a', 6.56)} enter="l">
    <Box gap={40} justify="center">
      <PillTag text="Real client build" dot={C.g} />
      <HL size={100} text="An *n8n* *automation*|for a *DTC* *store*" keys={[tB.auto, tB.auto, tB.dtc, tB.store]} />
      <div style={{height: 30}} />
      <Pop t={tB.auto} from="l" bob={0.5} style={{marginRight: 170}}><Card c="g" icon="flow" title="Built in n8n" sub="7 workflows, zero copy-paste" big /></Pop>
      <Pop t={tB.dtc} from="r" bob={2} style={{marginLeft: 170}}><Card c="o" icon="cart" title="DTC e-commerce" sub="Shopify brand" big /></Pop>
    </Box>
  </Sc>
);

/* 3 ─ The client: one big centred card */
const tC = {a: wt('a', 6.56), shop: w('shopify', 6.91), k: w('1000', 7.91), orders: w('orders', 8.68), week: w('week', 9.13), cs: w('customer', 9.85), drown: w('drowning', 11.05), manual: w('manual', 11.59)};
const S3: React.FC = () => {
  const {k} = useL();
  return (
    <Sc a={tC.a} b={wt('before', 12.39)} enter="u">
      <Box justify="center" align="center" gap={34}>
        <PillTag text="The client" dot="#8b5cf6" />
        <HL size={96} align="center" text="*1,000+* *orders*|every *week*" keys={[tC.k, tC.orders, tC.week]} />
        <Pop t={tC.shop} from="l" style={{alignSelf: 'flex-start'}}><Card c="g" icon="cart" title="Shopify brand" sub="Direct-to-consumer" /></Pop>
        <Pop t={tC.k} bob={1}>
          <div style={{...Glass, padding: `${30 * k}px ${70 * k}px`, borderRadius: 36, textAlign: 'center', border: '2px solid rgba(255,190,80,.45)'}}>
            <div style={{fontWeight: 800, fontSize: 150 * k, lineHeight: 1, letterSpacing: '-0.03em'}}><GradText><Count to={1000} t={tC.k} comma />+</GradText></div>
            <div style={{fontWeight: 600, fontSize: 36 * k, color: '#fff', marginTop: 8}}>orders / week · and growing</div>
          </div>
        </Pop>
        <Pop t={tC.cs} from="r" style={{alignSelf: 'flex-end'}}><Card c="r" icon="users" title={<>CS team <K t={tC.drown}>drowning</K></>} sub={<>in <K t={tC.manual}>manual work</K></>} /></Pop>
      </Box>
    </Sc>
  );
};

/* 4 ─ Before automation: headline top-left, stacked rows sliding in from alternate sides */
const tD = {a: wt('before', 12.39), hand: w('someone', 13.41), shop: w('shopify', 14.31), every: w('every', 15.07), gos: w('goshippo', 16.57), label: w('label', 17.15), email: w('email', 19.03), kla: w('klaviyo', 19.51)};
const S4: React.FC = () => (
  <Sc a={tD.a} b={wt('register', 20.28)} enter="zoom">
    <Box gap={30} justify="center">
      <PillTag text="Before automation" />
      <HL size={104} text="Every order,|*by* *hand*" keys={[tD.hand, tD.hand]} />
      <div style={{height: 24}} />
      <Pop t={tD.shop} from="l" bob={0}><Card c="g" icon="cart" title="Open Shopify" sub={<>for <K t={tD.every}>every new order</K></>} /></Pop>
      <Pop t={tD.gos} from="r" bob={1.5} style={{marginLeft: 60}}><Card c="o" icon="tag" title="Push to Goshippo" sub={<>for <K t={tD.label}>label</K> generation</>} /></Pop>
      <Pop t={tD.email} from="l" bob={3} style={{marginLeft: 120}}><Card c="p" icon="mail" title="Shipped email" sub={<>trigger it in <K t={tD.kla}>Klaviyo</K></>} /></Pop>
    </Box>
  </Sc>
);

/* 5 ─ Four more jobs: centred headline + 2x2 grid */
const tE = {a: wt('register', 20.28), track: w('tracking', 20.55), logs: w('logs', 22.06), goo: w('google', 22.89), ret: w('returns', 24.34), man: w('manually', 24.92), chase: w('chase', 25.93), bad: w('bad', 26.57), pub: w('public', 27.61)};
const Sq: React.FC<{c: string; icon: string; title: React.ReactNode; sub: React.ReactNode}> = ({c, icon, title, sub}) => {
  const {k} = useL();
  return (
    <div style={{...Glass, padding: `${30 * k}px ${26 * k}px`, height: '100%', boxSizing: 'border-box'}}>
      <Tile c={c} icon={icon} size={84 * k} />
      <div style={{fontWeight: 800, fontSize: 38 * k, color: '#fff', marginTop: 20 * k, lineHeight: 1.12}}>{title}</div>
      <div style={{fontSize: 26 * k, color: 'rgba(255,255,255,.75)', marginTop: 6}}>{sub}</div>
    </div>
  );
};
const S5: React.FC = () => {
  const {k} = useL();
  return (
    <Sc a={tE.a} b={wt('over', 28.25)} enter="r">
      <Box justify="center" align="center" gap={36}>
        <PillTag text="Still by hand" />
        <HL size={92} align="center" text="Then *four* *more*|manual jobs" keys={[tE.a, tE.a]} />
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 * k, width: '100%', marginTop: 10}}>
          <Pop t={tE.track} from="l"><Sq c="o" icon="pin" title="AfterShip" sub="register tracking" /></Pop>
          <Pop t={tE.logs} from="r"><Sq c="g" icon="sheet" title="Log everything" sub={<>to <K t={tE.goo}>Google Sheets</K></>} /></Pop>
          <Pop t={tE.ret} from="l"><Sq c="p" icon="back" title="Returns" sub={<>handled <K t={tE.man}>manually</K></>} /></Pop>
          <Pop t={tE.chase} from="r"><Sq c="r" icon="star" title={<>Chase <K t={tE.bad}>bad reviews</K></>} sub={<Pop t={tE.pub}>before they go public</Pop>} /></Pop>
        </div>
      </Box>
    </Sc>
  );
};

/* 6 ─ The cost: one giant number, cards on a diagonal, stamp */
const tF = {a: wt('over', 28.25), n: w('15', 28.45), week: w('week', 29.35), copy: w('copy', 29.95), paste: w('paste', 30.35), so: w('so', 31.76), act: w('actually', 33.01), huge: w('huge', 34.35)};
const S6: React.FC = () => {
  const {k} = useL();
  const f = useCurrentFrame();
  const t = f / FPS;
  const shake = t > tF.huge && t < tF.huge + 0.45 ? Math.sin(t * 90) * 12 * (tF.huge + 0.45 - t) * 2 : 0;
  const wob = f >= F(tF.act) ? Math.sin((t - tF.act) * 14) * 4 * Math.max(0, 1 - (t - tF.act) / 1.2) : 0;
  const l = useL();
  const big = l.fmt === 'feed' ? 168 : 240 * k;
  const cards: [string, string, string, string, number][] = [['r', 'copy', 'Copy', 'order → tool', tF.copy], ['o', 'copy', 'Paste', 'tool → sheet', tF.paste], ['p', 'repeat', 'Repeat', '×1,000 a week', tF.so]];
  return (
    <Sc a={tF.a} b={wt('so', 35.81)} enter="zoom">
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${shake}px)`}}>
        <Box justify="center" align="center" gap={20}>
          <PillTag text="The real cost" />
          <Pop t={tF.n}><div style={{fontWeight: 800, fontSize: big, lineHeight: 1, letterSpacing: '-0.04em', textAlign: 'center'}}><GradText><Count to={15} t={tF.n} dur={0.45} />+ hours</GradText></div></Pop>
          <Pop t={tF.week} from="u"><div style={{fontSize: 42 * k, color: 'rgba(255,255,255,.85)', textAlign: 'center'}}>every week, all <K t={tF.copy}>copy</K> and <K t={tF.paste}>paste</K></div></Pop>
          <div style={{position: 'relative', width: '100%', height: 3 * 138 * k, marginTop: 24}}>
            {cards.map(([c, ic, title, sub, at], i) => (
              <Pop key={i} t={at} from={i % 2 ? 'r' : 'l'} style={{position: 'absolute', width: '62%', left: `${i * 19}%`, top: i * 138 * k, rotate: `${wob * (i - 1)}deg`}}>
                <Card c={c} icon={ic} title={title} sub={sub} />
              </Pop>
            ))}
            <Pop t={tF.huge} style={{position: 'absolute', left: 0, right: 0, top: '30%', display: 'flex', justifyContent: 'center', zIndex: 5}}>
              <div style={{rotate: '-9deg', border: '7px solid #ff4d5e', color: '#ff4d5e', borderRadius: 18, padding: '10px 30px', fontWeight: 800, fontSize: 64 * k, background: 'rgba(20,10,40,.88)', whiteSpace: 'nowrap'}}>HUGE WORKLOAD</div>
            </Pop>
          </div>
        </Box>
      </div>
    </Sc>
  );
};

/* 7 ─ The solution: headline centred, slides up when the stacked cards arrive */
const tG = {a: wt('so', 35.81), n8n: w('n8n', 37.23), auto: w('automation', 37.85), sys: w('system', 38.35), seven: w('7', 39.83), five: w('5', 40.73), trig: w('triggered', 41.75)};
const S7: React.FC = () => {
  const l = useL();
  const f = useCurrentFrame();
  const up = easeOut((f - F(tG.seven)) / 9);
  const span = l.bottom - l.top;
  return (
    <Sc a={tG.a} b={wt('automatically', 42.03)} enter="u">
      <div style={{position: 'absolute', left: l.left, right: l.right, top: lerp(l.top + span * 0.34, l.top, up)}}>
        <PillTag text="The solution" dot={C.g} />
        <div style={{height: 26}} />
        <HL size={108} text="I built an *n8n*|*automation* *system*" keys={[tG.n8n, tG.auto, tG.sys]} />
      </div>
      <Box justify="flex-end" gap={22}>
        <Pop t={tG.seven} from="u"><Card c="o" icon="flow" title="7 workflows" sub="each does one job well" /></Pop>
        <Pop t={tG.five} from="u"><Card c="g" icon="layers" title="5 phases" sub="checkout → review" /></Pop>
        <Pop t={tG.trig} from="u"><Card c="p" icon="bolt" title="1 trigger" sub="the Shopify webhook" /></Pop>
      </Box>
    </Sc>
  );
};

/* ---------------- screen recording: cropped + zoomed to what is being said ---------------- */
const SRC_W = 1280, SRC_H = 704;
type Cam = {t: number; cx: number; cy: number; z: number};
type Ring = {t: number; b: number; x: number; y: number; w: number; h: number};
type RChip = {t: number; b: number; text: string; bg: string};
const Rec: React.FC<{a: number; b: number; cams: Cam[]; rings: Ring[]; chips: RChip[]; pill: string; keys: Set<string>; enter: Enter}> = ({a, b, cams, rings, chips, pill, keys, enter}) => {
  const l = useL();
  const f = useCurrentFrame();
  const t = f / FPS;
  const R = l.rec;
  // camera: 0.32 s ease-out to each keyframe, slow zoom drift in between
  let i = 0;
  for (let j = 0; j < cams.length; j++) if (cams[j].t <= t) i = j;
  const prev = cams[Math.max(0, i - 1)], cur = cams[i];
  const p = i === 0 ? 1 : easeOut((t - cur.t) / 0.32);
  const zfill = Math.max(1, (R.h / SRC_H) / (R.w / SRC_W)); // never show bars: the crop always fills the frame
  let z = Math.max(zfill, lerp(prev.z, cur.z, p) * (1 + 0.02 * Math.max(0, t - cur.t - 0.32)));
  const s = (R.w / SRC_W) * z;
  const hw = R.w / 2 / s, hh = R.h / 2 / s;
  const cx = Math.min(SRC_W - hw, Math.max(hw, lerp(prev.cx, cur.cx, p)));
  const cy = Math.min(SRC_H - hh, Math.max(hh, lerp(prev.cy, cur.cy, p)));
  // captions: ≤3 words, each word appears on its own start frame
  const ws = WORDS.filter((x) => x.s >= a - 0.01 && x.s < b);
  const chunks: Word[][] = [];
  let cc: Word[] = [];
  ws.forEach((x, n) => {
    cc.push(x);
    const nx = ws[n + 1];
    if (cc.length >= 3 || /[.,!?]$/.test(x.w) || (nx && nx.s - x.e > 0.3)) {
      chunks.push(cc);
      cc = [];
    }
  });
  if (cc.length) chunks.push(cc);
  const live = [...chunks].reverse().find((c) => f >= F(c[0].s));
  return (
    <Sc a={a} b={b} enter={enter}>
      <div style={{position: 'absolute', left: R.left, top: R.top - 86 * l.k}}><PillTag text={pill} dot={C.g} /></div>
      <div style={{position: 'absolute', left: R.left, top: R.top, width: R.w, height: R.h, borderRadius: 34, overflow: 'hidden', border: `8px solid ${C.g}`, background: '#1c1c1c', boxShadow: '0 30px 80px rgba(0,0,0,.55)'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: SRC_W, height: SRC_H, transformOrigin: '0 0', transform: `translate(${R.w / 2 - cx * s}px, ${R.h / 2 - cy * s}px) scale(${s})`}}>
          <Sequence from={F(a)} durationInFrames={F(b) - F(a) + 10} layout="none">
            <OffthreadVideo src={staticFile('media/main.mp4')} muted trimBefore={Math.round(toOrig(a) * FPS)} playbackRate={1.2} style={{width: SRC_W, height: SRC_H}} />
          </Sequence>
        </div>
        {rings.map((r, n) => {
          if (f < F(r.t) || t > r.b) return null;
          const q = easeOut((f - F(r.t)) / 6);
          const pad = 12;
          return <div key={n} style={{position: 'absolute', left: R.w / 2 + (r.x - cx) * s - pad, top: R.h / 2 + (r.y - cy) * s - pad, width: r.w * s + pad * 2, height: r.h * s + pad * 2, border: `7px solid ${C.o}`, borderRadius: 24, boxShadow: '0 0 40px rgba(255,106,26,.8), inset 0 0 24px rgba(255,106,26,.25)', transform: `scale(${1.22 - 0.22 * q})`}} />;
        })}
        {chips.map((c, n) => (f >= F(c.t) && t < c.b ? (
          <Pop key={n} t={c.t} style={{position: 'absolute', left: 26, top: 26}}>
            <div style={{background: c.bg, color: '#fff', fontWeight: 800, fontSize: 40 * l.k, padding: '12px 28px', borderRadius: 99, boxShadow: '0 12px 30px rgba(0,0,0,.4)'}}>{c.text}</div>
          </Pop>
        ) : null))}
      </div>
      {live && (
        <div style={{position: 'absolute', left: l.left, right: l.right, top: l.cap, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px 20px', fontWeight: 800, fontSize: 76 * l.k, lineHeight: 1.15, color: '#fff', textShadow: '0 6px 24px rgba(0,0,0,.6)'}}>
          {live.map((x, n) => {
            const clean = x.w.replace(/[^a-zA-Z0-9'-]/g, '').toLowerCase();
            const on = f >= F(x.s);
            const q = easeOut((f - F(x.s)) / 5);
            const key = keys.has(clean);
            return (
              <span key={n} style={{display: 'inline-block', opacity: on ? 1 : 0, transform: `scale(${1.2 - 0.2 * q})`, ...(key ? {background: C.grad, color: '#1a1030', padding: '0 16px', borderRadius: 14, textShadow: 'none'} : {})}}>{x.w.replace(/[.,]$/, '')}</span>
            );
          })}
        </div>
      )}
    </Sc>
  );
};

/* 8 ─ recording: trigger → exceptions flagged */
const tR1 = {a: wt('automatically', 42.03), shop: wt('shopify', 42.75), hook: w('webhook', 43.15), work: w('workload', 44.49), drop: w('dropped', 44.93), exc: w('exceptions', 46.23), flags: w('flags', 47.51)};
const Rec1: React.FC = () => (
  <Rec a={tR1.a} b={wt('in', 48.42)} enter="zoom" pill="One trigger runs it all"
    keys={new Set(['automatically', 'webhook', 'exceptions', 'flags', 'dropped'])}
    cams={[
      {t: tR1.a, cx: 330, cy: 372, z: 2.2},
      {t: tR1.hook - 0.3, cx: 140, cy: 385, z: 3.9},
      {t: tR1.work - 0.3, cx: 470, cy: 380, z: 2.0},
      {t: tR1.exc - 0.3, cx: 932, cy: 380, z: 3.6},
      {t: tR1.flags - 0.3, cx: 1075, cy: 300, z: 3.0},
    ]}
    rings={[
      {t: tR1.hook, b: tR1.work - 0.3, x: 97, y: 340, w: 66, h: 66},
      {t: tR1.exc, b: tR1.flags - 0.3, x: 899, y: 340, w: 66, h: 66},
      {t: tR1.flags, b: 49, x: 1054, y: 238, w: 70, h: 62},
    ]}
    chips={[{t: tR1.drop, b: tR1.exc - 0.3, text: 'CS workload ↓', bg: '#16a34a'}]}
  />
);

/* 9 ─ In this video: headline left, phase cards on a staircase */
const tH = {a: wt('in', 48.42), every: w('every', 49.91), ph: w('phases', 50.09), show: w('showing', 50.75), act: w('actual', 51.45), node: w('node', 51.83)};
const S9: React.FC = () => {
  const {k} = useL();
  const ts = [tH.every, tH.ph, tH.show, tH.act, tH.node];
  return (
    <Sc a={tH.a} b={wt('see', 52.67)} enter="l">
      <Box justify="center" gap={26}>
        <PillTag text="In this video" dot={C.y} />
        <HL size={100} text="*Every* *phase*,|*every* *node*" keys={[tH.every, tH.ph, tH.node, tH.node]} />
        <div style={{height: 16}} />
        {ts.map((at, i) => (
          <Pop key={i} t={at} from={i % 2 ? 'r' : 'l'} style={{marginLeft: `${[0, 22, 8, 30, 14][i]}%`, width: '58%'}}>
            <div style={{...Glass, display: 'flex', alignItems: 'center', gap: 20 * k, padding: `${16 * k}px ${24 * k}px`}}>
              <Tile c={['o', 'g', 'p', 'o', 'g'][i]} icon="flow" size={62 * k} />
              <div style={{fontWeight: 800, fontSize: 38 * k, color: '#fff'}}>Phase {i + 1}</div>
            </div>
          </Pop>
        ))}
      </Box>
    </Sc>
  );
};

/* 10 ─ Follow one order: vertical flow, nodes light on their word */
const tI = {a: wt('see', 52.67), order: w('order', 53.59), sys: w('system', 54.91), co: w('checkout', 55.69), del: w('delivered', 56.29), rev: w('reviewed', 56.91)};
const FlowNode: React.FC<{c: string; icon: string; label: string; t: number}> = ({c, icon, label, t}) => {
  const {k} = useL();
  const f = useCurrentFrame();
  const on = f >= F(t);
  const q = easeOut((f - F(t)) / 6);
  return (
    <div style={{...Glass, display: 'flex', alignItems: 'center', gap: 22 * k, padding: `${20 * k}px ${34 * k}px`, borderRadius: 28, width: 520 * k, border: on ? '3px solid rgba(255,170,60,.9)' : Glass.border, transform: on ? `scale(${1.15 - 0.15 * q})` : undefined, opacity: on ? 1 : 0.35}}>
      <Tile c={on ? c : 'p'} icon={icon} size={74 * k} />
      <div style={{fontWeight: 800, fontSize: 44 * k, color: '#fff'}}>{label}</div>
    </div>
  );
};
const VWire: React.FC<{a: number; b: number}> = ({a, b}) => {
  const {k} = useL();
  const t = useT();
  const p = clamp((t - a) / Math.max(0.1, b - a));
  return (
    <div style={{position: 'relative', width: 10, height: 70 * k, borderRadius: 5, background: 'rgba(255,255,255,.12)'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 10, height: `${p * 100}%`, borderRadius: 5, background: C.grad, boxShadow: '0 0 16px rgba(255,140,40,.6)'}} />
    </div>
  );
};
const S10: React.FC = () => {
  const {k} = useL();
  const t = useT();
  return (
    <Sc a={tI.a} b={wt('so', 58.02)} enter="r">
      <Box justify="flex-start" align="center" gap={18}>
        <PillTag text="Follow one order" dot={C.g} />
        <HL size={92} align="center" text="From *checkout*|to *reviewed*" keys={[tI.co, tI.rev]} />
        <div style={{height: 20}} />
        <Pop t={tI.order} style={{display: 'flex', justifyContent: 'center'}}>
          <div style={{background: C.grad, color: '#1a1030', fontWeight: 800, fontSize: 36 * k, padding: '10px 30px', borderRadius: 99, transform: `translateY(${Math.sin(t * 6) * 4}px)`}}>📦 Order #1042</div>
        </Pop>
        <Pop t={tI.sys} from="u" style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
          <FlowNode c="o" icon="cart" label="Checkout" t={tI.co} />
          <VWire a={tI.co} b={tI.del} />
          <FlowNode c="g" icon="truck" label="Delivered" t={tI.del} />
          <VWire a={tI.del} b={tI.rev} />
          <FlowNode c="p" icon="star" label="Reviewed" t={tI.rev} />
        </Pop>
      </Box>
    </Sc>
  );
};

/* 11 ─ Who it's for: cards slide in from the side, headline lands at the bottom */
const tJ = {a: wt('so', 58.02), learn: w('learning', 58.51), ai: w('ai', 59.41), ec: w('e', 60.31), hl: w('this', 60.95), see: w('see', 62.11)};
const S11: React.FC = () => (
  <Sc a={tJ.a} b={wt('dive', 62.55)} enter="zoom" exitZoom>
    <Box justify="space-between" gap={20}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
        <PillTag text="Who this is for" dot="#8b5cf6" />
        <div style={{height: 10}} />
        <Pop t={tJ.learn} from="r" style={{marginLeft: '18%'}}><Card c="o" icon="flow" title="Learning n8n" /></Pop>
        <Pop t={tJ.ai} from="r" style={{marginLeft: '6%', marginRight: '12%'}}><Card c="p" icon="bot" title="AI automation" /></Pop>
        <Pop t={tJ.ec} from="r" style={{marginLeft: '24%'}}><Card c="g" icon="cart" title="E-commerce" /></Pop>
      </div>
      <Pop t={tJ.hl} from="u"><HL size={104} text="This pattern|is a *must-see*" keys={[tJ.see]} /></Pop>
    </Box>
  </Sc>
);

/* 12 ─ recording: phase one */
const tR2 = {a: wt('dive', 62.55), here: wt('here', 63.73), ph: w('phase', 64.93), one: w('one', 65.17), start: w('start', 65.97)};
const Rec2: React.FC = () => (
  <Rec a={tR2.a} b={VO_END} enter="zoom" pill="Phase 1 · Order placed"
    keys={new Set(['phase', 'one', 'start'])}
    cams={[
      {t: tR2.a, cx: 640, cy: 372, z: 1.9},
      {t: tR2.here - 0.3, cx: 470, cy: 376, z: 2.0},
      {t: tR2.ph - 0.3, cx: 252, cy: 380, z: 2.5},
      {t: tR2.start - 0.3, cx: 140, cy: 378, z: 3.1},
    ]}
    rings={[
      {t: tR2.ph, b: tR2.start - 0.3, x: 95, y: 338, w: 315, h: 70},
      {t: tR2.start, b: 99, x: 97, y: 340, w: 66, h: 66},
    ]}
    chips={[{t: tR2.one, b: 99, text: 'Phase 1', bg: '#ff6a1a'}]}
  />
);

/* 13 ─ CTA (after the voice, like the original) */
const tK = {a: VO_END, k1: VO_END + 0.25, k2: VO_END + 0.45, k3: VO_END + 0.65, card: VO_END + 1.0, st: VO_END + 1.8};
const CTA: React.FC = () => {
  const l = useL();
  const t = useT();
  const pulse = t > tK.card + 0.5 ? 1 + Math.sin((t - tK.card) * 5) * 0.04 : 1;
  return (
    <Sc a={tK.a} b={MREEL_DURATION + 1} enter="u">
      <Box justify="center" align="center" gap={30}>
        <PillTag text="Want this for your store?" dot={C.g} />
        <HL size={108} align="center" text="Let's *automate*|*your* *ops*" keys={[tK.k1, tK.k2, tK.k3]} />
        <Pop t={tK.card} from="u">
          <div style={{...Glass, padding: `${36 * l.k}px ${60 * l.k}px`, borderRadius: 34, textAlign: 'center'}}>
            <div style={{fontSize: 32 * l.k, color: 'rgba(255,255,255,.8)'}}>Free 20-minute strategy call</div>
            <div style={{display: 'inline-block', marginTop: 22, background: C.grad, color: '#1a1030', fontWeight: 800, fontSize: 52 * l.k, padding: '20px 60px', borderRadius: 99, transform: `scale(${pulse})`, boxShadow: '0 12px 40px rgba(255,120,40,.45)'}}>Book a call →</div>
            <div style={{fontSize: 26 * l.k, color: 'rgba(255,255,255,.65)', marginTop: 18}}>Link in bio</div>
          </div>
        </Pop>
        <Pop t={tK.st} style={{alignSelf: 'flex-start', marginTop: 20}}>
          <div style={{rotate: '-7deg', background: '#ff2d2d', color: '#fff', fontWeight: 800, fontSize: 48 * l.k, padding: '18px 38px', borderRadius: 22, boxShadow: '0 12px 0 #a10f0f, 0 20px 40px rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', gap: 16}}>
            <div style={{width: 0, height: 0, borderLeft: '26px solid #fff', borderTop: '16px solid transparent', borderBottom: '16px solid transparent'}} />
            SUBSCRIBE
          </div>
        </Pop>
      </Box>
    </Sc>
  );
};
hit(tK.k1); hit(tK.k2); hit(tK.k3); hit(tK.card);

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
const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, bottom: 0, height: 12, width: `${(f / (MREEL_DURATION * FPS)) * 100}%`, background: C.grad, boxShadow: '0 0 16px rgba(255,140,40,.8)', zIndex: 50}} />;
};

const SCENE_STARTS = [tB.a, tC.a, tD.a, tE.a, tF.a, tG.a, tR1.a, tH.a, tI.a, tJ.a, tR2.a, tK.a];
const SPANS: [number, number][] = [];
{
  let s = WORDS[0].s, e = WORDS[0].e;
  for (const x of WORDS.slice(1)) {
    if (x.s - e > 0.5) { SPANS.push([s, e]); s = x.s; }
    e = Math.max(e, x.e);
  }
  SPANS.push([s, e]);
}
const musicVol = (f: number) => {
  const t = f / FPS;
  if (t < 2.5) return 0.24;
  if (t > VO_END) return 0.28;
  for (const [a, b] of SPANS) if (t >= a - 0.15 && t <= b + 0.15) return 0.065;
  return 0.15;
};

export const MReel: React.FC<{fmt: 'reel' | 'feed'}> = ({fmt}) => (
  <L.Provider value={LAYS[fmt]}>
    <AbsoluteFill style={{fontFamily: 'Poppins, sans-serif', background: C.navy, overflow: 'hidden'}}>
      <Bg />
      <Hook /><S2 /><S3 /><S4 /><S5 /><S6 /><S7 /><Rec1 /><S9 /><S10 /><S11 /><Rec2 /><CTA />
      <BadgeL />
      <Progress />
      <Audio src={staticFile('media/main_reel_vo.wav')} />
      <Audio src={staticFile('music_mreel.wav')} volume={musicVol} />
      <Sequence from={0} durationInFrames={40}><Audio src={staticFile('sfx/hit.wav')} volume={0.5} /></Sequence>
      {SCENE_STARTS.map((s, i) => (
        <Sequence key={`w${i}`} from={Math.max(0, F(s) - 4)} durationInFrames={40}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.22} /></Sequence>
      ))}
      {[...new Set(HITS.map(F))].map((fr) => (
        <Sequence key={`p${fr}`} from={fr} durationInFrames={30}><Audio src={staticFile('sfx/pop.wav')} volume={0.14} /></Sequence>
      ))}
      <Sequence from={F(tK.st)} durationInFrames={40}><Audio src={staticFile('sfx/slap.wav')} volume={0.45} /></Sequence>
    </AbsoluteFill>
  </L.Provider>
);
