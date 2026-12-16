import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Bg, Badge, C, FPS, ease, useT, Scene, Pill, Headline, Card, Circle, GradText, useIn, Glass} from '../kit';
import {Center, Row, Count, Node, Wire} from '../scenes';
import {Rec, Shot, Ring, Chip, Word, Cam} from '../rec';
import {o, MiniMap, Chapter, Checklist, SlackCard, FieldWall, FieldChip} from './parts';
import wordsJson from './words.json';
import speech from './speech.json';

const WORDS = wordsJson as Word[];
export const END = o(296.95) + 0.5; // end card starts after the last word
export const ORDER_DURATION = END + 6;

/* ---------- recording helpers: everything given in SOURCE seconds ---------- */
const cam = (cx: number, cy: number, z: number): Cam => ({cx, cy, z});
const sh = (a: number, b: number, from: Cam, to: Cam): Shot => ({a: o(a), b: o(b), from, to});
const rg = (a: number, b: number, x: number, y: number, w: number, h: number): Ring => ({a: o(a), b: o(b), x, y, w, h});
const ch = (a: number, b: number, text: string, x: number, y: number, bg?: string): Chip => ({a: o(a), b: o(b), text, x, y, bg});
const KEYS = new Set(['shopify', 'webhook', 'paid', '200', 'retry', 'goshippo', 'label', 'klaviyo', 'event', 'sheets', 'vip', '250', 'slack', 'threshold', 'normalize', 'normalizing', 'fields', '12', 'api', 'execute', 'trigger', 'currency', 'total', 'id']);
const R: React.FC<{a: number; b: number; shots: Shot[]; rings?: Ring[]; chips?: Chip[]}> = (p) => (
  <Rec {...p} a={o(p.a)} b={o(p.b)} src="media/order_edit.mp4" videoAt={3} words={WORDS} keys={KEYS} />
);
/* node centres on the n8n canvas (source px) */
const N = {webhook: [172, 416], normalize: [296, 416], respond: [420, 416], goshippo: [564, 416], klaviyo: [708, 416], sheets: [842, 416], vip: [976, 416], slack: [1132, 304], noop: [1144, 494]} as const;
const nodeRing = (a: number, b: number, n: keyof typeof N) => rg(a, b, N[n][0] - 38, N[n][1] - 38, 76, 76);

const Fade: React.FC<{at: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, style, children}) => {
  const p = ease(useT(), at, at + 0.4);
  return <div style={{...style, opacity: p, transform: `translateY(${(1 - p) * 24}px)`}}>{children}</div>;
};

/* ---------- slides (times in SOURCE seconds via o()) ---------- */
const Hook: React.FC = () => (
  <Scene a={0} b={3}>
    <Center>
      <Pill text="Phase 1 of 5" at={0.1} />
      <Headline size={118} align="center" text="What happens the second|an *order* *is* *placed?*" at={0.3} times={[0.3, 0.45, 0.6, 0.75, 0.9, 1.3, 1.6, 1.9]} />
    </Center>
  </Scene>
);

const Phase1: React.FC = () => (
  <Scene a={o(0)} b={o(6.9)}>
    <div style={{position: 'absolute', left: 150, right: 150, top: 230}}>
      <Pill text="Phase 1" at={o(0.1)} dot={C.g} />
      <Headline size={112} text="Order *placed*" at={o(0.3)} times={[o(3.9), o(4.9)]} />
      <Fade at={o(1.5)} style={{fontSize: 34, color: 'rgba(255,255,255,.75)', marginTop: 10}}>The customer completes checkout on Shopify</Fade>
      <Row mt={56}>
        <Card c="g" icon="cart" title="Checkout complete" sub="Shopify store" at={o(6.0)} style={{maxWidth: 520}} />
        <Card c="o" icon="bolt" title="Workflow fires" sub="Automatically" at={o(6.6)} style={{maxWidth: 520}} />
      </Row>
    </div>
  </Scene>
);

const WorkflowMap: React.FC = () => (
  <Scene a={o(6.9)} b={o(14.6)}>
    <Center>
      <Pill text="The workflow" at={o(7.0)} dot="#8b5cf6" />
      <Headline size={96} align="center" text="8 nodes, *one* *order*" at={o(7.2)} />
      <MiniMap lit={7} big drawAt={[10.6, 11.1, 11.6, 12.1, 12.6, 13.1, 13.5, 13.9].map(o)} />
    </Center>
  </Scene>
);

const Fields200: React.FC = () => (
  <Scene a={o(69.3)} b={o(74.3)}>
    <FieldWall />
    <Center>
      <Pill text="Shopify payload" at={o(69.4)} />
      <Fade at={o(70.3)} style={{fontWeight: 800, fontSize: 300, lineHeight: 1, marginTop: 20, letterSpacing: '-0.03em'}}>
        <GradText><Count to={200} at={o(70.5)} dur={0.9} />+</GradText>
      </Fade>
      <div style={{fontSize: 44, color: 'rgba(255,255,255,.8)', marginTop: 10}}>fields in every order</div>
    </Center>
  </Scene>
);

const Fields12: React.FC = () => (
  <Scene a={o(74.3)} b={o(79.8)}>
    <Center>
      <Pill text="After the Set node" at={o(74.4)} dot={C.g} />
      <Headline size={130} align="center" text="200+ → *12* *fields*" at={o(74.5)} times={[o(74.5), o(74.7), o(77.2), o(77.6)]} />
      <div style={{fontSize: 36, color: 'rgba(255,255,255,.78)', marginTop: 10}}>only the ones that matter</div>
      <div style={{marginTop: 50}}>
        <FieldChip text="order_id" at={o(78.3)} />
        <FieldChip text="customer_email" at={o(78.8)} />
        <FieldChip text="total_price" at={o(79.1)} />
      </div>
    </Center>
  </Scene>
);

const WhyGoshippo: React.FC = () => (
  <Scene a={o(106.4)} b={o(112.1)}>
    <Center top={190}>
      <Pill text="Shipping label" at={o(106.5)} dot={C.g} />
      <Headline size={96} align="center" text="From order to *label*" at={o(106.6)} times={[o(106.6), o(106.8), o(107.0), o(107.7)]} />
      <Row gap={80} mt={70} justify="center">
        <Circle c="g" icon="tag" label="Create label" at={o(107.2)} />
        <Circle c="o" icon="print" label="Print it" at={o(109.4)} />
        <Circle c="p" icon="hand" label="Hand to customer" at={o(111.1)} />
      </Row>
    </Center>
  </Scene>
);

const VipPath: React.FC = () => (
  <Scene a={o(251.9)} b={o(257)}>
    <Center top={220}>
      <Pill text="If total ≥ $250" at={o(252.0)} dot={C.o} />
      <Headline size={96} align="center" text="VIP? *Alert* *Slack*" at={o(252.2)} times={[o(252.5), o(255.0), o(255.8)]} />
      <div style={{display: 'flex', alignItems: 'center', marginTop: 70}}>
        <Node c="p" icon="filter" label="VIP check" at={o(252.9)} />
        <Wire a={o(254.4)} b={o(255.0)} />
        <Node c="o" icon="chat" label="Slack alert" at={o(255.0)} />
      </div>
      <div style={{display: 'flex', alignItems: 'center', marginTop: 34, opacity: 0.35}}>
        <Node c="p" icon="filter" label="Under $250" at={o(253.3)} />
        <div style={{width: 170, margin: '0 6px', borderTop: '6px dashed rgba(255,255,255,.4)'}} />
        <Node c="g" icon="skip" label="Do nothing" at={o(253.6)} />
      </div>
    </Center>
  </Scene>
);

const VipAlert: React.FC = () => (
  <Scene a={o(257)} b={o(263.4)}>
    <Center top={190}>
      <Pill text="#check-vip" at={o(257.1)} dot={C.g} />
      <Headline size={88} align="center" text="The team sees *every* *VIP* *order*" at={o(257.2)} times={[o(257.2), o(257.4), o(257.6), o(259.2), o(261.2), o(261.4)]} />
      <SlackCard at={o(258.2)} />
    </Center>
  </Scene>
);

const Recap: React.FC = () => (
  <Scene a={o(263.4)} b={o(271.3)}>
    <Center>
      <Pill text="Recap" at={o(263.5)} dot={C.y} />
      <Headline size={110} align="center" text="That's *Phase* *1*" at={o(263.6)} times={[o(264.0), o(266.2), o(267.6)]} />
      <MiniMap lit={7} big drawAt={[0, 1, 2, 3, 4, 5, 6, 7].map((i) => o(265.0) + i * 0.35)} />
    </Center>
  </Scene>
);

const CHECK = (labels: string[], times: number[]) => labels.map((l, i) => [l, times[i]] as [string, number]);
const LABELS = ['Order captured', 'Goshippo label ready', 'Post-purchase email sent', 'VIP flagged in Slack', 'Logged in Sheets'];
const Recap2: React.FC = () => (
  <Scene a={o(271.3)} b={o(277.6)}>
    <Center top={150}>
      <Pill text="In seconds, not hours" at={o(271.4)} dot={C.g} />
      <Headline size={80} align="center" text="What just *happened*" at={o(271.5)} />
      <Checklist items={CHECK(LABELS, [272.2, 274.4, 999, 999, 999].map(o))} />
    </Center>
  </Scene>
);
const Recap3: React.FC = () => (
  <Scene a={o(277.6)} b={o(284.6)}>
    <Center top={150}>
      <Pill text="In seconds, not hours" at={o(277.6)} dot={C.g} />
      <Headline size={80} align="center" text="Everything *logged*" at={o(277.7)} times={[o(277.7), o(283.2)]} />
      <Checklist items={CHECK(LABELS, [0, 0, 278.2, 280.5, 283.2].map(o))} />
    </Center>
  </Scene>
);

const Warehouse: React.FC = () => (
  <Scene a={o(284.6)} b={o(292.1)}>
    <Center top={190}>
      <Pill text="The only manual part" at={o(284.7)} dot={C.o} />
      <Headline size={92} align="center" text="The warehouse just *picks* *&* *packs*" at={o(284.8)} times={[o(284.8), o(285.0), o(285.2), o(285.6), o(287.9), o(288.1)]} />
      <Row gap={80} mt={70} justify="center">
        <Circle c="o" icon="pick" label="Pick" at={o(285.6)} />
        <Circle c="g" icon="box" label="Pack" at={o(288.1)} />
        <Circle c="p" icon="truck" label="Mark fulfilled" at={o(291.2)} />
      </Row>
    </Center>
  </Scene>
);

const NextPhase: React.FC = () => (
  <Scene a={o(292.1)} b={END} exitZoom>
    <Center>
      <Pill text="Up next" at={o(292.2)} dot={C.y} />
      <Headline size={150} align="center" text="Phase 2: *Fulfilment*" at={o(294.0)} times={[o(294.4), o(294.6), o(295.3)]} />
      <Fade at={o(295.6)} style={{fontSize: 38, color: 'rgba(255,255,255,.75)', marginTop: 20}}>Order marked fulfilled → tracking → delivery</Fade>
    </Center>
  </Scene>
);

const EndCard: React.FC = () => {
  const card = useIn(END + 1.1, 11);
  const st = useIn(END + 2.1, 7);
  const t = useCurrentFrame() / FPS;
  const pulse = t > END + 1.5 ? 1 + Math.sin((t - END) * 5) * 0.035 : 1;
  return (
    <Scene a={END} b={ORDER_DURATION + 1}>
      <Center top={210}>
        <Pill text="Want this for your store?" at={END + 0.1} dot={C.g} />
        <Headline size={104} align="center" text="Let's *automate* *your* *ops*" at={END + 0.3} stagger={0.18} />
        <div style={{...Glass, marginTop: 56, padding: '40px 70px 44px', borderRadius: 34, opacity: card, transform: `translateY(${(1 - card) * 80}px)`}}>
          <div style={{fontSize: 30, color: 'rgba(255,255,255,.78)'}}>Free 20-minute strategy call</div>
          <div style={{display: 'inline-block', marginTop: 22, background: C.grad, color: '#1a1030', fontWeight: 800, fontSize: 46, padding: '20px 64px', borderRadius: 99, transform: `scale(${pulse})`, boxShadow: '0 12px 40px rgba(255,120,40,.45)'}}>Book a call →</div>
          <div style={{fontSize: 24, color: 'rgba(255,255,255,.6)', marginTop: 20}}>Link in the description</div>
        </div>
      </Center>
      <div style={{position: 'absolute', right: 150, bottom: 150, transform: `rotate(-8deg) scale(${st > 0.01 ? 2 - st : 0})`, opacity: st, background: '#ff2d2d', color: '#fff', fontWeight: 800, fontSize: 44, padding: '20px 40px', borderRadius: 22, boxShadow: '0 12px 0 #a10f0f, 0 20px 40px rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{width: 0, height: 0, borderLeft: '28px solid #fff', borderTop: '17px solid transparent', borderBottom: '17px solid transparent'}} />
        SUBSCRIBE
      </div>
    </Scene>
  );
};

/* ---------- recordings ---------- */
const Recs: React.FC = () => (
  <>
    {/* run it from Shopify */}
    <R a={14.6} b={29.7}
      shots={[sh(14.6, 16.0, cam(640, 380, 1.0), cam(640, 400, 1.1)), sh(16.0, 19.6, cam(656, 620, 2.2), cam(656, 640, 2.5)), sh(19.6, 22.0, cam(640, 352, 1.0), cam(640, 352, 1.06)), sh(22.0, 26.2, cam(740, 370, 1.6), cam(740, 380, 1.7)), sh(26.2, 29.8, cam(760, 500, 2.3), cam(770, 510, 2.5))]}
      rings={[rg(16.3, 19.5, 580, 660, 150, 26), rg(26.8, 29.7, 745, 532, 85, 33)]} />
    {/* the workflow fires */}
    <R a={29.7} b={47.6}
      shots={[sh(29.7, 32.5, cam(172, 416, 2.2), cam(190, 416, 2.4)), sh(34.2, 35.7, cam(300, 416, 1.9), cam(360, 416, 1.9)), sh(39.8, 43.5, cam(480, 416, 1.7), cam(860, 416, 1.7)), sh(44.7, 47.8, cam(640, 380, 1.0), cam(640, 380, 1.08))]}
      rings={[nodeRing(30.0, 32.5, 'webhook')]} />
    {/* webhook set up in Shopify */}
    <R a={54.9} b={62.1}
      shots={[sh(54.9, 58.2, cam(800, 200, 2.0), cam(820, 205, 2.1)), sh(58.2, 62.3, cam(172, 416, 2.0), cam(240, 416, 2.2))]}
      rings={[rg(55.4, 58.1, 482, 160, 580, 40), nodeRing(58.5, 62.0, 'webhook')]} />
    {/* respond 200 */}
    <R a={86.7} b={101.5}
      shots={[sh(86.7, 90.5, cam(640, 352, 1.0), cam(620, 352, 1.1)), sh(90.5, 95.2, cam(520, 355, 2.4), cam(520, 355, 2.6)), sh(95.2, 98.5, cam(560, 340, 2.0), cam(580, 340, 2.1)), sh(98.5, 101.7, cam(640, 352, 1.1), cam(640, 352, 1.0))]}
      rings={[rg(90.8, 98.4, 455, 340, 130, 26)]}
      chips={[ch(95.3, 98.4, '200 OK ✓', 1120, 640)]} />
    {/* Goshippo */}
    <R a={112.1} b={151.3}
      shots={[
        sh(112.1, 115.0, cam(640, 352, 1.0), cam(640, 352, 1.08)), sh(115.0, 118.8, cam(560, 280, 2.3), cam(560, 280, 2.45)),
        sh(118.8, 123.0, cam(620, 540, 1.9), cam(620, 540, 2.05)), sh(123.0, 126.5, cam(1060, 230, 2.2), cam(1060, 230, 2.35)),
        sh(126.5, 128.4, cam(1000, 240, 2.5), cam(1000, 240, 2.6)), sh(128.4, 130.8, cam(564, 416, 2.0), cam(564, 416, 2.2)),
        sh(130.8, 136.0, cam(640, 352, 1.0), cam(640, 380, 1.1)), sh(136.0, 140.5, cam(640, 380, 1.7), cam(640, 390, 1.8)),
        sh(140.5, 143.4, cam(640, 352, 1.05), cam(640, 352, 1.0)), sh(143.4, 148.1, cam(640, 352, 1.0), cam(640, 352, 1.1)),
        sh(148.1, 151.5, cam(564, 416, 2.2), cam(564, 416, 2.4)),
      ]}
      rings={[rg(115.6, 118.7, 395, 248, 205, 30), rg(120.3, 122.9, 400, 476, 440, 120), rg(123.5, 126.4, 895, 190, 360, 24), rg(126.8, 128.3, 895, 222, 170, 24), nodeRing(128.6, 130.7, 'goshippo'), nodeRing(148.4, 151.3, 'goshippo')]}
      chips={[ch(126.9, 128.3, 'PAID ✓', 1100, 640)]} />
    {/* Klaviyo */}
    <R a={160.6} b={202.4}
      shots={[
        sh(160.6, 163.5, cam(640, 352, 1.0), cam(640, 352, 1.08)), sh(163.5, 166.0, cam(560, 270, 2.3), cam(560, 270, 2.4)),
        sh(166.0, 170.0, cam(708, 416, 2.2), cam(708, 416, 2.4)), sh(170.0, 175.0, cam(640, 352, 1.0), cam(640, 352, 1.08)),
        sh(175.0, 180.0, cam(640, 300, 1.3), cam(640, 330, 1.4)), sh(180.0, 185.0, cam(720, 400, 1.8), cam(720, 400, 1.9)),
        sh(189.3, 193.4, cam(640, 352, 1.0), cam(640, 352, 1.1)), sh(193.4, 197.6, cam(470, 375, 2.4), cam(470, 375, 2.5)),
        sh(197.6, 202.6, cam(470, 375, 2.5), cam(640, 352, 1.2)),
      ]}
      rings={[rg(163.8, 166.0, 405, 250, 210, 28), nodeRing(166.3, 170.0, 'klaviyo'), rg(180.2, 184.9, 210, 364, 1030, 40), rg(195.0, 195.8, 330, 342, 250, 24), rg(195.8, 197.1, 330, 363, 180, 24), rg(197.2, 199.5, 330, 385, 150, 24)]} />
    {/* Google Sheets */}
    <R a={212.6} b={222.3}
      shots={[sh(212.6, 215.5, cam(842, 416, 2.2), cam(842, 416, 2.4)), sh(215.5, 219.0, cam(640, 352, 1.0), cam(560, 250, 1.4)), sh(219.0, 222.5, cam(560, 180, 2.0), cam(560, 180, 2.15))]}
      rings={[nodeRing(212.9, 215.4, 'sheets'), rg(219.2, 222.2, 40, 156, 960, 26)]} />
    {/* VIP IF node */}
    <R a={228.6} b={251.9}
      shots={[
        sh(228.6, 233.2, cam(976, 416, 2.2), cam(976, 416, 2.35)), sh(233.2, 238.0, cam(640, 352, 1.0), cam(640, 352, 1.08)),
        sh(238.0, 243.4, cam(620, 250, 2.4), cam(640, 250, 2.5)), sh(243.4, 247.6, cam(300, 262, 2.4), cam(300, 262, 2.5)),
        sh(247.6, 249.6, cam(1040, 200, 2.4), cam(1040, 200, 2.5)), sh(249.6, 252.1, cam(1060, 460, 2.0), cam(1080, 470, 2.1)),
      ]}
      rings={[nodeRing(229.0, 233.0, 'vip'), rg(238.2, 243.3, 455, 244, 180, 24), rg(243.6, 247.5, 70, 252, 170, 22), rg(247.8, 249.6, 980, 106, 150, 26), nodeRing(249.8, 251.9, 'noop')]}
      chips={[ch(244.0, 247.5, '24.95 < 250', 1080, 640, '#e0335a')]} />
  </>
);

/* ---------- layers ---------- */
const REC_SPANS: [number, number][] = [[14.6, 29.7], [29.7, 47.6], [54.9, 62.1], [86.7, 101.5], [112.1, 151.3], [160.6, 202.4], [212.6, 222.3], [228.6, 251.9]].map(([a, b]) => [o(a), o(b)]);
const BadgeLayer: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let v = 1;
  for (const [a, b] of REC_SPANS) v = Math.min(v, 1 - ease(t, a - 0.1, a + 0.2) + ease(t, b, b + 0.3));
  return <div style={{opacity: v}}><Badge /></div>;
};
const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, bottom: 0, height: 9, width: `${(f / (ORDER_DURATION * FPS)) * 100}%`, background: C.grad, boxShadow: '0 0 14px rgba(255,140,40,.7)', zIndex: 50}} />;
};

const SPANS = speech as [number, number][];
const musicVol = (f: number) => {
  const t = f / FPS;
  const LOW = 0.055, HIGH = 0.17, RAMP = 0.35;
  if (t < 2.8) return 0.26;
  if (t > END - 0.2) return 0.3;
  let d = Infinity;
  for (const [a, b] of SPANS) {
    if (t >= a - 0.1 && t <= b) return LOW;
    d = Math.min(d, Math.abs(t - (a - 0.1)), Math.abs(t - b));
  }
  return LOW + (HIGH - LOW) * Math.min(1, d / RAMP);
};

/* sound effects: [source-second (or output if out=true), sound, volume] */
const S = (t: number, n: string, v: number): [number, string, number] => [o(t), n, v];
const SFX: [number, string, number][] = [
  [0.3, 'hit', 0.55],
  S(0, 'whoosh', 0.3), S(6.0, 'pop', 0.35), S(6.6, 'pop', 0.35),
  S(6.9, 'whoosh', 0.28), ...[10.6, 11.1, 11.6, 12.1, 12.6, 13.1, 13.5, 13.9].map((t) => S(t, 'pop', 0.22)),
  S(14.6, 'whoosh', 0.28), S(16.0, 'whoosh', 0.2), S(19.6, 'whoosh', 0.2), S(22.0, 'whoosh', 0.16), S(26.2, 'whoosh', 0.2), S(28.3, 'pop', 0.3),
  S(29.7, 'whoosh', 0.2), ...[34.4, 35.0, 40.1, 40.6, 41.1, 41.6, 42.1].map((t) => S(t, 'tick', 0.14)),
  S(47.6, 'whoosh', 0.3), S(49.0, 'pop', 0.3), S(54.9, 'whoosh', 0.28), S(58.2, 'whoosh', 0.18),
  S(62.1, 'whoosh', 0.3), S(65.2, 'pop', 0.3), S(69.3, 'whoosh', 0.28), ...Array.from({length: 7}, (_, i) => S(70.5 + i * 0.13, 'tick', 0.13)),
  S(74.3, 'whoosh', 0.28), S(77.2, 'pop', 0.38), S(78.3, 'pop', 0.3), S(78.8, 'pop', 0.3), S(79.1, 'pop', 0.3),
  S(79.8, 'whoosh', 0.3), S(82.7, 'pop', 0.3), S(86.7, 'whoosh', 0.28), S(90.5, 'whoosh', 0.16), S(95.3, 'pop', 0.35), S(98.5, 'whoosh', 0.16),
  S(101.5, 'whoosh', 0.3), S(104.4, 'pop', 0.3), S(106.4, 'whoosh', 0.26), S(107.2, 'pop', 0.38), S(109.4, 'pop', 0.38), S(111.1, 'pop', 0.38),
  S(112.1, 'whoosh', 0.28), ...[115.0, 118.8, 123.0, 126.5, 128.4, 130.8, 136.0, 140.5, 143.4, 148.1].map((t) => S(t, 'whoosh', 0.15)), S(126.9, 'pop', 0.32),
  S(151.3, 'whoosh', 0.3), S(153.3, 'pop', 0.3), S(160.6, 'whoosh', 0.28), ...[163.5, 166.0, 170.0, 175.0, 180.0, 189.3, 193.4].map((t) => S(t, 'whoosh', 0.15)), ...[195.0, 195.8, 197.2].map((t) => S(t, 'tick', 0.16)),
  S(202.4, 'whoosh', 0.3), S(205.7, 'pop', 0.3), S(212.6, 'whoosh', 0.28), S(215.5, 'whoosh', 0.15), S(219.0, 'whoosh', 0.15),
  S(222.3, 'whoosh', 0.3), S(223.8, 'pop', 0.3), S(228.6, 'whoosh', 0.28), ...[233.2, 238.0, 243.4, 247.6, 249.6].map((t) => S(t, 'whoosh', 0.15)), S(244.0, 'thud', 0.4),
  S(251.9, 'whoosh', 0.3), S(252.9, 'pop', 0.3), S(255.0, 'pop', 0.35), S(257.0, 'whoosh', 0.28), S(258.2, 'slap', 0.3),
  S(263.4, 'whoosh', 0.3), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [o(265.0) + i * 0.35, 'pop', 0.2] as [number, string, number]),
  S(271.3, 'whoosh', 0.28), S(272.2, 'pop', 0.35), S(274.4, 'pop', 0.35), S(277.6, 'whoosh', 0.2), S(278.2, 'pop', 0.35), S(280.5, 'pop', 0.35), S(283.2, 'pop', 0.35),
  S(284.6, 'whoosh', 0.28), S(285.6, 'pop', 0.38), S(288.1, 'pop', 0.38), S(291.2, 'pop', 0.38),
  S(292.1, 'whoosh', 0.3), S(294.6, 'hit', 0.35),
  [END, 'whoosh', 0.4], [END + 1.1, 'pop', 0.4], [END + 2.1, 'slap', 0.5],
];

export const Order: React.FC = () => (
  <AbsoluteFill style={{fontFamily: 'Poppins, sans-serif', background: C.navy}}>
    <Bg />
    <Hook />
    <Phase1 />
    <WorkflowMap />
    <Chapter a={o(47.6)} b={o(54.9)} n={1} title="Shopify calls the *n8n* *webhook*" times={[o(47.8), o(48.0), o(48.2), o(48.4), o(49.0)]} />
    <Chapter a={o(62.1)} b={o(69.3)} n={2} title="*Normalize* the order data" times={[o(65.2), o(65.6), o(65.8), o(66.0)]} dot={C.o} />
    <Fields200 />
    <Fields12 />
    <Chapter a={o(79.8)} b={o(86.7)} n={3} title="Reply *200* *OK* to Shopify" times={[o(82.7), o(83.6), o(83.8), o(84.9), o(85.4)]} />
    <Chapter a={o(101.5)} b={o(106.4)} n={4} title="Create the order in *Goshippo*" times={[o(101.7), o(101.9), o(102.1), o(102.3), o(102.5), o(104.4)]} dot={C.g} />
    <WhyGoshippo />
    <Chapter a={o(151.3)} b={o(160.6)} n={5} title="Fire a *Placed* *Order* event" times={[o(155.9), o(156.5), o(156.9), o(157.1), o(157.4)]} dot={C.o}
      extra={<Fade at={o(153.3)} style={{marginTop: 40, fontSize: 34, color: 'rgba(255,255,255,.78)'}}>Next stop: <b style={{color: C.o}}>Klaviyo</b></Fade>} />
    <Chapter a={o(202.4)} b={o(212.6)} n={6} title="Log it to the *order* *master*" times={[o(204.9), o(205.1), o(205.3), o(205.5), o(207.4), o(207.6)]} dot={C.g}
      extra={<div style={{marginTop: 40}}><FieldChip text="order_id" at={o(210.5)} /><FieldChip text="order_number" at={o(211.4)} /></div>} />
    <Chapter a={o(222.3)} b={o(228.6)} n={7} title="Is this a *VIP* *order*?" times={[o(222.5), o(222.7), o(222.9), o(223.8), o(228.1)]} />
    <VipPath />
    <VipAlert />
    <Recap />
    <Recap2 />
    <Recap3 />
    <Warehouse />
    <NextPhase />
    <EndCard />
    <Recs />
    <BadgeLayer />
    <Progress />

    <Sequence from={3 * FPS}>
      <Audio src={staticFile('media/order_edit.mp4')} volume={1} />
    </Sequence>
    <Audio src={staticFile('music_order.wav')} volume={musicVol} />
    {SFX.map(([t, n, v], i) => (
      <Sequence key={i} from={Math.round(t * FPS)} durationInFrames={45}>
        <Audio src={staticFile(`sfx/${n}.wav`)} volume={v} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

