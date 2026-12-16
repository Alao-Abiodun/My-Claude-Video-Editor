import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {Scene, Pill, Headline, Card, Circle, GradText, Glass, Tile, useIn, useT, ease, C} from './kit';

export const Left: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 220}) => (
  <div style={{position: 'absolute', left: 150, right: 150, top}}>{children}</div>
);
export const Center: React.FC<{children: React.ReactNode; top?: number}> = ({children, top}) => (
  <div style={{position: 'absolute', left: 120, right: 120, top: top ?? 0, bottom: top === undefined ? 0 : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: top === undefined ? 'center' : 'flex-start', textAlign: 'center'}}>{children}</div>
);
export const Row: React.FC<{children: React.ReactNode; gap?: number; mt?: number; justify?: string}> = ({children, gap = 32, mt = 56, justify}) => (
  <div style={{display: 'flex', gap, marginTop: mt, justifyContent: justify}}>{children}</div>
);

/* 1 ─ Hook (0–3s, before the voice starts) */
export const S1: React.FC = () => (
  <Scene a={0} b={3}>
    <Center>
      <Pill text="Sound familiar?" at={0.1} />
      <Headline size={124} align="center" text="Your support team is|*drowning* in *manual* *work*" at={0.3} times={[0.3, 0.48, 0.66, 0.84, 1.3, 1.62, 1.9, 2.15]} />
    </Center>
  </Scene>
);

/* 2 ─ The build */
export const S2: React.FC = () => (
  <Scene a={3} b={8}>
    <Left top={230}>
      <Pill text="Real client build" at={3.1} dot={C.g} />
      <Headline size={96} text="An *n8n* *automation*|for a DTC store" at={3.3} times={[3.3, 4.3, 5.0, 5.9, 6.05, 6.3, 7.0]} />
      <Row mt={60}>
        <Card c="g" icon="flow" title="Built in n8n" sub="7 workflows, zero copy-paste" at={5.5} style={{maxWidth: 520}} />
        <Card c="o" icon="cart" title="DTC e-commerce" sub="Shopify brand" at={6.7} style={{maxWidth: 520}} />
      </Row>
    </Left>
  </Scene>
);

/* 3 ─ The client */
export const Count: React.FC<{to: number; at: number; dur: number; suffix?: string; comma?: boolean}> = ({to, at, dur, suffix = '', comma}) => {
  const t = useT();
  const v = Math.round(ease(t, at, at + dur, 0, to));
  return <>{comma ? v.toLocaleString('en-US') : v}{suffix}</>;
};
export const S3: React.FC = () => (
  <Scene a={8} b={14.8}>
    <Left top={230}>
      <Pill text="The client" at={8.1} dot="#8b5cf6" />
      <Headline size={100} text="*1,000+* *orders* every week" at={8.2} times={[9.4, 10.2, 10.6, 10.9]} />
      <Row mt={64}>
        <Card c="g" icon="cart" title="Shopify brand" sub="Direct-to-consumer" at={8.4} />
        <Card c="o" icon="box" title={<><Count to={1000} at={9.4} dur={1.2} comma />+ orders / week</>} sub="And growing" at={9.4} />
        <Card c="r" icon="users" title="CS team drowning" sub="In manual work" at={11.9} />
      </Row>
    </Left>
  </Scene>
);

/* 4 ─ Before automation */
export const S4: React.FC = () => (
  <Scene a={14.8} b={23.6}>
    <Center top={190}>
      <Pill text="Before automation" at={14.9} />
      <Headline size={96} align="center" text="Every order, *by* *hand*" at={15.0} times={[15.1, 15.3, 16.0, 16.15]} />
      <Row gap={70} mt={70} justify="center">
        <Circle c="g" icon="cart" label="Open Shopify" at={17.0} />
        <Circle c="o" icon="tag" label="Goshippo label" at={19.6} />
        <Circle c="p" icon="mail" label="Klaviyo email" at={22.6} />
      </Row>
    </Center>
  </Scene>
);

/* 5 ─ More manual jobs */
export const S5: React.FC = () => (
  <Scene a={23.6} b={32.8}>
    <Center top={190}>
      <Pill text="Still by hand" at={23.7} />
      <Headline size={96} align="center" text="Then *four* *more* manual jobs" at={23.8} />
      <Row gap={40} mt={70} justify="center">
        <Circle c="o" icon="pin" label="AfterShip tracking" at={23.9} size={170} />
        <Circle c="g" icon="sheet" label="Sheets logging" at={25.9} size={170} />
        <Circle c="p" icon="back" label="Manual returns" at={28.1} size={170} />
        <Circle c="r" icon="star" label="Chasing bad reviews" at={30.8} size={170} />
      </Row>
    </Center>
  </Scene>
);

/* 6 ─ The cost */
export const S6: React.FC = () => {
  const t = useT();
  const shake = t > 40.2 && t < 40.7 ? Math.sin(t * 90) * 10 * (40.7 - t) * 2 : 0;
  const p = useIn(33.2, 10);
  const stamp = useIn(40.2, 8);
  return (
    <Scene a={32.8} b={41.9}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${shake}px)`}}>
        <Center top={170}>
          <Pill text="The real cost" at={32.9} />
          <div style={{fontWeight: 800, fontSize: 230, lineHeight: 1, marginTop: 20, letterSpacing: '-0.03em', transform: `scale(${0.6 + 0.4 * p})`, opacity: p}}>
            <GradText><Count to={15} at={33.2} dur={0.9} />+ hours</GradText>
          </div>
          <div style={{fontWeight: 400, fontSize: 40, color: 'rgba(255,255,255,.78)', marginTop: 14, opacity: useIn(34.3)}}>every week, all copy and paste</div>
          <Row gap={28} mt={48} justify="center">
            <Card c="r" icon="copy" title="Copy" sub="Order → tool" at={34.9} style={{width: 300, flex: 'none'}} />
            <Card c="o" icon="copy" title="Paste" sub="Tool → sheet" at={35.3} style={{width: 300, flex: 'none'}} />
            <Card c="p" icon="repeat" title="Repeat" sub="×1,000 a week" at={35.7} style={{width: 300, flex: 'none'}} />
          </Row>
        </Center>
        <div style={{position: 'absolute', right: 130, bottom: 120, transform: `rotate(-9deg) scale(${stamp > 0.01 ? 2.2 - 1.2 * stamp : 0})`, opacity: stamp, border: '6px solid #ff4d5e', color: '#ff4d5e', borderRadius: 18, padding: '10px 26px', fontWeight: 800, fontSize: 46, background: 'rgba(20,10,40,.55)'}}>
          HUGE WORKLOAD
        </div>
      </div>
    </Scene>
  );
};

/* 7 ─ The solution */
export const S7: React.FC = () => (
  <Scene a={41.9} b={48.6}>
    <Left top={230}>
      <Pill text="The solution" at={42.0} dot={C.g} />
      <Headline size={96} text="I built an *n8n*|*automation* *system*" at={42.2} times={[42.2, 42.35, 42.5, 43.4, 44.5, 44.8]} />
      <Row mt={60}>
        <Card c="o" icon="flow" title="7 workflows" sub="Each does one job well" at={47.0} />
        <Card c="g" icon="layers" title="5 phases" sub="Checkout → review" at={47.9} />
        <Card c="p" icon="bolt" title="1 trigger" sub="Shopify webhook" at={48.3} />
      </Row>
    </Left>
  </Scene>
);

/* 9 ─ What you will see */
export const S9: React.FC = () => (
  <Scene a={57} b={62}>
    <Left top={260}>
      <Pill text="In this video" at={57.1} dot={C.y} />
      <Headline size={100} text="Every phase, *every* *node*" at={57.3} times={[58.8, 59.1, 60.6, 61.1]} />
      <Row mt={70} gap={26}>
        {[0, 1, 2, 3, 4].map((i) => (
          <PhaseCard key={i} i={i} at={58.8 + i * 0.5} />
        ))}
      </Row>
    </Left>
  </Scene>
);
const PhaseCard: React.FC<{i: number; at: number}> = ({i, at}) => {
  const p = useIn(at, 11);
  return (
    <div style={{...Glass, flex: 1, padding: '34px 20px', textAlign: 'center', opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 70}px)`}}>
      <div style={{display: 'flex', justifyContent: 'center'}}><Tile c={['o', 'g', 'p', 'o', 'g'][i]} icon="flow" size={74} /></div>
      <div style={{fontWeight: 800, fontSize: 34, color: '#fff', marginTop: 20}}>Phase {i + 1}</div>
    </div>
  );
};

/* 10 ─ One order end to end (diagram draws left → right) */
export const Node: React.FC<{c: string; icon: string; label: string; at: number}> = ({c, icon, label, at}) => {
  const p = useIn(at, 10);
  return (
    <div style={{...Glass, display: 'flex', alignItems: 'center', gap: 20, padding: '24px 34px', borderRadius: 26, opacity: Math.min(1, p * 2), transform: `scale(${0.5 + 0.5 * p})`}}>
      <Tile c={c} icon={icon} size={72} />
      <div style={{fontWeight: 800, fontSize: 38, color: '#fff'}}>{label}</div>
    </div>
  );
};
export const Wire: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT();
  const p = ease(t, a, b);
  const dot = t > b ? ((t - b) * 0.9) % 1 : -1;
  return (
    <div style={{position: 'relative', width: 170, height: 8, margin: '0 6px'}}>
      <div style={{position: 'absolute', left: 0, top: 0, height: 8, width: `${p * 100}%`, borderRadius: 4, background: C.grad, boxShadow: '0 0 16px rgba(255,140,40,.6)'}} />
      {dot >= 0 && <div style={{position: 'absolute', top: -7, left: `calc(${dot * 100}% - 11px)`, width: 22, height: 22, borderRadius: 11, background: '#fff', boxShadow: '0 0 18px #ffb347'}} />}
    </div>
  );
};
export const S10: React.FC = () => (
  <Scene a={62} b={68.6}>
    <Center top={220}>
      <Pill text="Follow one order" at={62.1} dot={C.g} />
      <Headline size={96} align="center" text="From checkout to *reviewed*" at={62.3} times={[63.2, 63.5, 63.9, 67.3]} />
      <div style={{display: 'flex', alignItems: 'center', marginTop: 100}}>
        <Node c="o" icon="cart" label="Checkout" at={65.6} />
        <Wire a={65.9} b={66.5} />
        <Node c="g" icon="truck" label="Delivered" at={66.4} />
        <Wire a={66.6} b={67.3} />
        <Node c="p" icon="star" label="Reviewed" at={67.2} />
      </div>
    </Center>
  </Scene>
);

/* 11 ─ Who it's for, zooms through into the recording */
export const S11: React.FC = () => (
  <Scene a={68.6} b={74.1} exitZoom>
    <Center top={190}>
      <Pill text="Who this is for" at={68.7} dot="#8b5cf6" />
      <Headline size={96} align="center" text="This pattern is a *must-see*" at={68.8} times={[71.8, 72.0, 72.4, 72.6, 73.0]} />
      <Row gap={80} mt={70} justify="center">
        <Circle c="o" icon="flow" label="Learning n8n" at={69.3} />
        <Circle c="p" icon="bot" label="AI automation" at={70.3} />
        <Circle c="g" icon="cart" label="E-commerce" at={71.0} />
      </Row>
    </Center>
  </Scene>
);

/* 13 ─ Closing CTA */
export const S13: React.FC = () => {
  const card = useIn(80.6, 11);
  const st = useIn(81.6, 7);
  const t = useT();
  const pulse = t > 81 ? 1 + Math.sin((t - 81) * 5) * 0.035 : 1;
  return (
    <Scene a={79.5} b={86}>
      <Center top={210}>
        <Pill text="Want this for your store?" at={79.6} dot={C.g} />
        <Headline size={104} align="center" text="Let's *automate* *your* *ops*" at={79.8} stagger={0.18} />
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

export const _unused = {useCurrentFrame, interpolate};
