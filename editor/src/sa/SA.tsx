/**
 * AI Sales Assistant (HubSpot chat): two recordings merged into one story.
 * hook -> analogy -> flow map section by section -> build step by step (mini-map) -> live result -> human hand-off -> CTA.
 * Every scene is anchored to the speaker's own words: (video, source second). A cut keeps only scenes it has words for.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, GradText, FPS, Icon} from '../kit';
import {TL, Cut, V, LAYS, EnvCtx, useEnv, useL, F, clamp, easeOut, lerp, Pop, HL, Kin, PillTag, Box, Count, Sc, Enter, Caps, Rec, RecCfg} from './engine';
import {GridBg, GI, Net, GCard, Plain, Result, Phone, Alert, MapCol, MBox, Mini} from './viz';

type Times = Record<string, number>;
type GP = {a: number; b: number; k: Times};
type Def = {id: string; v: V; from: number; to: number; enter: Enter; times?: (T: TL) => Times; G?: React.FC<GP>; rec?: (T: TL) => RecCfg; look?: 'tilt'; exitZoom?: boolean; riser?: boolean};
const RED = '#ff4d5e';

/** [key, word, source second, video] -> on-cut times (with a pop) */
const pk = (T: TL, list: [string, string, number, V?][]) => {
  const o: Times = {};
  for (const [key, w, s, v] of list) o[key] = T.w(w, s, v ?? 'B');
  return o;
};

const Stamp: React.FC<{t: number; text: string; color?: string; rot?: number; size: number}> = ({t, text, color = RED, rot = -10, size}) => {
  const f = useCurrentFrame();
  if (f < F(t)) return null;
  const p = easeOut((f - F(t)) / 5);
  return <div style={{display: 'inline-block', border: `${size * 0.09}px solid ${color}`, color, fontWeight: 800, fontSize: size, letterSpacing: '0.05em', padding: `${size * 0.06}px ${size * 0.32}px`, borderRadius: size * 0.2, transform: `rotate(${rot}deg) scale(${2 - p})`, opacity: p, background: 'rgba(10,8,30,.6)', textShadow: `0 0 20px ${color}`, whiteSpace: 'nowrap'}}>{text}</div>;
};
/** a card that is on screen only between two times (swaps plain-English cards in place) */
const Win: React.FC<{t: number; until?: number; children: React.ReactNode; from?: 'l' | 'r' | 'u' | 's'}> = ({t, until, children, from = 'u'}) => <Pop t={t} until={until} from={from}>{children}</Pop>;

/* ================= HOOK ================= */
// H1: the pain in the speaker's opening line: a customer asks, a generic bot guesses
const H1: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  return (
    <Sc a={a} b={b} enter="none">
      <Box gap={30} justify="center">
        <Pop t={0}><PillTag text="Your website chatbot" dot={RED} /></Pop>
        <Kin size={86} align="left" breaks={[1]} words={[['Customers', k.customer], ['ask.', k.ask], ['Your', k.chatbots], ['bot', k.chatbots + 0.1], ['guesses.', k.guessed, true]]} />
        <div style={{display: 'flex', justifyContent: 'center', position: 'relative'}}>
          <Phone w={500 * l.k} h={(l.fmt === 'reel' ? 760 : 560) * l.k} title="Live chat" stampT={k.correct}
            bubs={[{who: 'me', text: 'How much is your Growth plan?', t: Math.min(k.customer, 0.25)}, {who: 'bot', text: "It's $49 a month, unlimited shipments!", t: k.guessed - 0.1, tone: 'bad', type: 0.7}]} />
          <Pop t={k.llm} from="r" style={{position: 'absolute', right: 0, top: 30 * l.k}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(16,12,44,.9)', border: '2px solid rgba(255,255,255,.2)', padding: '10px 18px', borderRadius: 20}}>
              <GI n="brain" c="p" size={58 * l.k} t={k.llm} /><div style={{fontWeight: 700, fontSize: 28 * l.k, lineHeight: 1.1}}>Generic<br />LLM</div>
            </div>
          </Pop>
        </div>
      </Box>
    </Sc>
  );
};

// H2: what the guess costs
const H2: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box justify="center" align="center" gap={40}>
        <Pop t={a}><PillTag text="In a sales conversation..." dot={RED} style={{alignSelf: 'center', fontSize: 36 * l.k}} /></Pop>
        <Kin size={98} words={[['A', k.wrong - 0.12], ['wrong', k.wrong, true], ['price...', k.price]]} />
        <div style={{display: 'flex', gap: 26 * l.k, alignItems: 'center'}}>
          <Pop t={k.deal}><Stamp t={k.deal} text="DEAL LOST" size={66 * l.k} rot={-7} /></Pop>
          <Pop t={k.trust}><Stamp t={k.trust} text="TRUST GONE" size={66 * l.k} rot={5} color="#ffb020" /></Pop>
        </div>
        <Pop t={k.deal} from="u"><HL size={66} align="center" text="costs you the *deal*|and the customer's *trust*" keys={[k.deal, k.trust]} /></Pop>
      </Box>
    </Sc>
  );
};

/* ================= THE BUSINESS ================= */
const CO: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const W = l.W - l.left - l.right;
  return (
    <Sc a={a} b={b} enter="l">
      <Box gap={26} justify="center">
        <Pop t={a}><PillTag text="The business" dot={C.y} /></Pop>
        <HL size={70} text="A *freight* visibility|& *dispatch* company" keys={[k.freight, k.dispatch]} />
        <Net w={W} h={300 * l.k} size={110 * l.k} nodes={[
          {n: 'user', c: 'b', x: 0.14, y: 0.36, label: 'Shippers', t: k.shippers},
          {n: 'truck', c: 'o', x: 0.5, y: 0.36, label: 'Book & track live', t: k.track},
          {n: 'bell', c: 'r', x: 0.86, y: 0.36, label: 'Instant alerts', t: k.alerted},
        ]} wires={[{a: 0, b: 1, t: k.track}, {a: 1, b: 2, t: k.alerted}]} />
        <Pop t={k.flooded} from="u">
          <div style={{display: 'flex', alignItems: 'center', gap: 26 * l.k, padding: `${22 * l.k}px ${28 * l.k}px`, borderRadius: 28, background: 'rgba(255,77,94,.13)', border: `3px solid ${RED}`, boxShadow: '0 0 40px rgba(255,77,94,.35)'}}>
            <GI n="inbox" c="r" size={100 * l.k} t={k.flooded} />
            <div>
              <div style={{fontWeight: 800, fontSize: 50 * l.k, lineHeight: 1}}><Count to={240} t={k.flooded} dur={1.4} />+ questions</div>
              <div style={{fontSize: 30 * l.k, color: 'rgba(255,255,255,.85)'}}>inbox flooded every week</div>
            </div>
          </div>
        </Pop>
        <div style={{display: 'flex', gap: 16, flexWrap: 'wrap'}}>
          {[['Pricing?', k.pricing], ['Contract limits?', k.limit], ['Which plan?', k.limit + 0.5]].map(([s, t], i) => (
            <Pop key={i} t={t as number} from="u" bob={i}><PillTag text={s as string} dot={RED} style={{fontSize: 32 * l.k, transform: `rotate(${(i - 1) * 3 + Math.sin(f / 9 + i) * 1.5}deg)`}} /></Pop>
          ))}
        </div>
      </Box>
    </Sc>
  );
};

/* the build, named: assistant inside HubSpot chat */
const SOL: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const reel = l.fmt === 'reel';
  return (
    <Sc a={a} b={b} enter="wipe">
      <Box gap={28} justify="center">
        <HL size={reel ? 72 : 62} text="An *AI Sales Assistant*|inside *HubSpot* live chat" keys={[k.sales, k.hubspot]} />
        <div style={{display: 'flex', gap: 26 * l.k, alignItems: 'flex-start'}}>
          <Pop t={k.sales} from="l">
            <Phone w={(reel ? 400 : 330) * l.k} h={(reel ? 690 : 520) * l.k} title="Sales Assistant"
              bubs={[{who: 'me', text: "What's in the Growth plan?", t: k.answering}, {who: 'bot', text: 'Up to 500 active shipments a month, plus priority email & chat support.', t: k.document, tone: 'good', type: 1.2}]} />
          </Pop>
          <div style={{display: 'flex', flexDirection: 'column', gap: 20 * l.k, flex: 1, paddingTop: 20 * l.k}}>
            <Pop t={k.hubspot} from="r"><GCard n="chat" c="o" t={k.hubspot} title="HubSpot" sub="your live chat on the website" size={0.82} /></Pop>
            <Pop t={k.document} from="r"><GCard n="doc" c="g" t={k.document} title="Real docs" sub="answers from your own documents" size={0.82} /></Pop>
            <Pop t={k.human} from="r"><GCard n="user" c="p" t={k.human} title="Knows its limits" sub="hands off to a human when unsure" size={0.82} /></Pop>
          </div>
        </div>
      </Box>
    </Sc>
  );
};

const PARTS: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const W = l.W - l.left - l.right;
  return (
    <Sc a={a} b={b} enter="u">
      <Box justify="center" align="center" gap={40}>
        <HL size={80} align="center" text="*3* parts. Each one *matters.*" keys={[k.parts, k.matters]} />
        <Net w={W} h={330 * l.k} size={140 * l.k} nodes={[
          {n: 'search', c: 'b', x: 0.15, y: 0.35, label: 'Retrieval', t: k.retrieval},
          {n: 'chip', c: 'o', x: 0.5, y: 0.35, label: 'AI agent', t: k.agent},
          {n: 'brain', c: 'p', x: 0.85, y: 0.35, label: 'Language model', t: k.language},
        ]} wires={[{a: 0, b: 1, t: k.agent}, {a: 1, b: 2, t: k.language}]} />
      </Box>
    </Sc>
  );
};

/* ================= WHY BOTS FAIL: before / after split ================= */
const WHY: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const reel = l.fmt === 'reel';
  const f = useCurrentFrame();
  const col = (bad: boolean, items: [string, number][], head: string, t0: number) => (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 18 * l.k, padding: `${24 * l.k}px ${22 * l.k}px`, borderRadius: 30, background: bad ? 'rgba(255,77,94,.1)' : 'rgba(34,197,94,.1)', border: `3px solid ${bad ? RED : '#22c55e'}`, opacity: f >= F(t0) ? 1 : 0.25}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}><GI n={bad ? 'x' : 'check'} c={bad ? 'r' : 'g'} size={64 * l.k} t={t0} /><div style={{fontWeight: 800, fontSize: 36 * l.k}}>{head}</div></div>
      {items.map(([s, t], i) => (
        <Pop key={i} t={t} from={bad ? 'l' : 'r'}><div style={{fontSize: 31 * l.k, fontWeight: 600, lineHeight: 1.2, display: 'flex', gap: 10}}><span style={{color: bad ? RED : '#4ade80'}}>{bad ? '✕' : '✓'}</span>{s}</div></Pop>
      ))}
    </div>
  );
  return (
    <Sc a={a} b={b} enter="tilt">
      <Box gap={28} justify="center">
        <HL size={reel ? 74 : 64} text="Why most chatbots *guess*" keys={[k.guess]} />
        <div style={{display: 'flex', flexDirection: reel ? 'column' : 'row', gap: 22 * l.k}}>
          {col(true, [['Wired straight to an LLM', k.connecting], ['Only knows its training data', k.training], ['Never seen your documents', k.never]], 'Generic chatbot', a)}
          {col(false, [['Reads your real documents', k.connecting + 0.4], ['Knows your actual pricing', k.training + 0.4], ['Asks a human when unsure', k.never + 0.4]], 'This assistant', k.connecting + 0.4)}
        </div>
        <div style={{alignSelf: 'center'}}><Stamp t={k.confidently} text="GUESSES CONFIDENTLY" size={56 * l.k} rot={-4} /></div>
      </Box>
    </Sc>
  );
};

/* ================= THE ANALOGY ================= */
const ANA: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const W = l.W - l.left - l.right;
  return (
    <Sc a={a} b={b} enter="zoom" exitZoom>
      <Box justify="center" align="center" gap={34}>
        <Pop t={a}><PillTag text="The idea in one line" dot={C.y} style={{alignSelf: 'center'}} /></Pop>
        <Net w={W} h={330 * l.k} size={150 * l.k} nodes={[
          {n: 'user', c: 'b', x: 0.15, y: 0.4, label: 'Sales rep', t: k.human},
          {n: 'book', c: 'y', x: 0.5, y: 0.4, label: 'Real docs', t: k.document},
          {n: 'chip', c: 'o', x: 0.85, y: 0.4, label: 'Your AI', t: k.ai},
        ]} wires={[{a: 2, b: 1, t: k.document}, {a: 0, b: 1, t: k.human}]} />
        <HL size={74} align="center" text="Check the *docs*|then give an *honest* answer" keys={[k.check, k.honest]} />
      </Box>
    </Sc>
  );
};

/* ================= THE FLOW MAP ================= */
const S1: (MBox & {k: string})[] = [
  {id: 'docs', title: 'Company documents', sub: 'Google Drive folder', tone: 'b', k: 'docs'},
  {id: 'chunks', title: 'Split into small chunks', sub: 'overlapping slices', tone: 'b', k: 'chunks'},
  {id: 'emb', title: 'OpenAI embeddings', sub: 'text → vector numbers', tone: 'p', k: 'emb'},
  {id: 'pc', title: 'Pinecone vector store', sub: 'indexed & searchable', tone: 'g', k: 'pc'},
];
const S2: (MBox & {k: string})[] = [
  {id: 'hs', title: 'HubSpot chat: new message', sub: 'webhook fires instantly', tone: 'r', k: 'hs'},
  {id: 'fetch', title: 'Fetch the real message', tone: 'b', k: 'fetch'},
  {id: 'embq', title: 'Embed the question', sub: 'same model', tone: 'p', k: 'embq'},
  {id: 'q', title: 'Query Pinecone: top 5', sub: 'closest chunks', tone: 'g', k: 'q'},
  {id: 'ctx', title: 'Combine labelled context', tone: 'b', k: 'ctx'},
];
const hotOf = (f: number, boxes: {id: string; t: number}[]) => [...boxes].reverse().find((x) => f >= F(x.t))?.id;

const MAP0: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const W = l.W - l.left - l.right;
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box justify="center" align="center" gap={40}>
        <HL size={84} align="center" text="The system|*architecture*" keys={[k.arch]} />
        <Net w={W} h={420 * l.k} size={118 * l.k} nodes={[
          {n: 'folder', c: 'b', x: 0.12, y: 0.2, label: 'Drive', t: k.system},
          {n: 'brain', c: 'p', x: 0.5, y: 0.2, label: 'OpenAI', t: k.system + 0.15},
          {n: 'db', c: 'g', x: 0.88, y: 0.2, label: 'Pinecone', t: k.system + 0.3},
          {n: 'chat', c: 'o', x: 0.25, y: 0.78, label: 'HubSpot', t: k.arch},
          {n: 'chip', c: 'y', x: 0.75, y: 0.78, label: 'AI agent', t: k.arch + 0.15},
        ]} wires={[{a: 0, b: 1, t: k.system + 0.2}, {a: 1, b: 2, t: k.system + 0.35}, {a: 3, b: 4, t: k.arch + 0.2}, {a: 2, b: 4, t: k.arch + 0.3}]} />
      </Box>
    </Sc>
  );
};

const MAP1: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const W = l.W - l.left - l.right;
  const boxes = S1.map((x) => ({...x, t: k[x.k]}));
  return (
    <Sc a={a} b={b} enter="r">
      <Box gap={26} justify="center">
        <PillTag text="Map · part 1 of 3 · runs on a schedule" dot={C.g} />
        <MapCol w={W} head="① INDEXING THE DOCUMENTS" boxes={boxes} hot={hotOf(f, boxes)} dotT={k.store} size={l.fmt === 'reel' ? 1.05 : 0.9} />
        <div style={{position: 'relative', minHeight: 150 * l.k}}>
          <div style={{position: 'absolute', inset: 0}}><Win t={k.emb} until={k.pc}><Plain term="Embeddings" means="text turned into numbers, so meaning can be compared" n="brain" c="p" t={k.emb} /></Win></div>
          <div style={{position: 'absolute', inset: 0}}><Win t={k.pc}><Plain term="Vector store" means="a searchable library of meaning" n="db" c="g" t={k.pc} /></Win></div>
        </div>
      </Box>
    </Sc>
  );
};

const MAP2: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const W = l.W - l.left - l.right;
  const boxes = S2.map((x) => ({...x, t: k[x.k]}));
  return (
    <Sc a={a} b={b} enter="l">
      <Box gap={24} justify="center">
        <div style={{position: 'relative', minHeight: 175 * l.k}}>
          <div style={{position: 'absolute', inset: 0}}><Win t={k.listen} until={k.q} from="s"><Plain term="Webhook" means="HubSpot pings the workflow the second a message lands" n="link" c="o" t={k.listen} /></Win></div>
          <div style={{position: 'absolute', inset: 0}}><Win t={k.q} from="s"><Plain term="Top 5" means="the 5 passages closest in meaning to the question" n="filter" c="g" t={k.q} /></Win></div>
        </div>
        <MapCol w={W} head="② RETRIEVAL · FIRES INSTANTLY" boxes={boxes} hot={hotOf(f, boxes)} dotT={k.ai} size={l.fmt === 'reel' ? 0.98 : 0.78} />
      </Box>
    </Sc>
  );
};

const MAP3: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const W = l.W - l.left - l.right;
  const boxes = [{id: 'in', title: 'Retrieved context + question', tone: 'b' as const, t: k.ctx}, {id: 'ag', title: 'AI agent', sub: 'answers only from the context', tone: 'p' as const, t: k.agent}];
  return (
    <Sc a={a} b={b} enter="u">
      <Box gap={26} justify="center">
        <HL size={l.fmt === 'reel' ? 70 : 58} text="It *never* invents a fact" keys={[k.invent]} />
        <MapCol w={W} head="③ THE AGENT · A DECISION, NOT JUST A REPLY" boxes={boxes} hot={hotOf(f, boxes)} size={l.fmt === 'reel' ? 1.05 : 0.88}
          fork={{left: {id: 'ok', title: 'Confident', sub: 'reply in HubSpot chat', tone: 'g', t: k.fork}, right: {id: 'esc', title: 'Not sure', sub: 'alert a human in Slack', tone: 'r', t: k.fork + 0.35}}} />
      </Box>
    </Sc>
  );
};

/* the whole map, then a zoom straight into part 1: where the build starts */
const MAP4: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const reel = l.fmt === 'reel';
  const zoom = easeOut((f - F(k.live) + 6) / 16);
  const cw = reel ? 400 : 200;
  const s = reel ? 0.62 : 0.42;
  const cols = [
    <MapCol key={1} w={cw * l.k} head="① INDEXING" boxes={S1.map((x) => ({...x, t: a}))} hot="docs" size={s} />,
    <MapCol key={2} w={cw * l.k} head="② RETRIEVAL" boxes={S2.map((x) => ({...x, t: a + 0.2}))} size={s} />,
    <MapCol key={3} w={cw * l.k} head="③ AGENT" boxes={[{id: 'in', title: 'Context + question', tone: 'b', t: a + 0.4}, {id: 'ag', title: 'AI agent', tone: 'p', t: a + 0.4}]} size={s}
      fork={{left: {id: 'ok', title: 'Reply', tone: 'g', t: a + 0.5}, right: {id: 'esc', title: 'Human', tone: 'r', t: a + 0.5}}} />,
  ];
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box gap={30} justify="center" align="center">
        <HL size={68} align="center" text="The *entire* design" keys={[k.entire]} />
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 30 * l.k, justifyContent: 'center', width: l.W - l.left - l.right, transformOrigin: '12% 30%', transform: `scale(${1 + zoom * 3.2})`, opacity: 1 - clamp((f - F(k.live) - 8) / 6)}}>
          {cols}
        </div>
      </Box>
    </Sc>
  );
};

/* ================= BUILD: explained parts ================= */
const RAG: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const row = (L: string, word: string, t: number, c: string) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 26 * l.k}}>
      <div style={{width: 120 * l.k, height: 120 * l.k, borderRadius: 30, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 84 * l.k, background: f >= F(t) ? C.grad : 'rgba(255,255,255,.08)', color: f >= F(t) ? '#1a1030' : 'rgba(255,255,255,.4)', boxShadow: f >= F(t) ? '0 0 40px rgba(255,140,40,.6)' : undefined, transform: `scale(${f >= F(t) ? 1.12 - 0.12 * easeOut((f - F(t)) / 6) : 1})`}}>{L}</div>
      <Pop t={t} from="l"><div style={{fontWeight: 800, fontSize: 58 * l.k, color: c}}>{word}</div></Pop>
    </div>
  );
  return (
    <Sc a={a} b={b} enter="r">
      <Box gap={26} justify="center">
        <PillTag text="What is RAG?" dot={C.o} />
        {row('R', 'Retrieval', k.r, '#fff')}
        {row('A', 'Augmented', k.a2, '#fff')}
        {row('G', 'Generation', k.g, '#fff')}
        <div style={{display: 'flex', flexDirection: 'column', gap: 16 * l.k, marginTop: 10}}>
          <Pop t={k.p1} from="u"><GCard n="search" c="b" t={k.p1} title="1 · Look it up" sub="find the right info before the AI writes" size={0.85} /></Pop>
          <Pop t={k.p2} from="u"><GCard n="edit" c="o" t={k.p2} title="2 · Write from it" sub="answer using that context, not memory" size={0.85} /></Pop>
        </div>
      </Box>
    </Sc>
  );
};

/* 5 documents -> 4 blocks each -> 20 chunks */
const CHK: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const reel = l.fmt === 'reel';
  const sz = (reel ? 128 : 118) * l.k;
  return (
    <Sc a={a} b={b} enter="tilt">
      <Box gap={30} justify="center">
        <HL size={reel ? 72 : 60} text="Whole documents →|small *blocks*" keys={[k.block]} />
        <div style={{display: 'flex', gap: 18 * l.k, justifyContent: 'space-between'}}>
          {[0, 1, 2, 3, 4].map((d) => {
            const on = f >= F(k.five + d * 0.08);
            const split = easeOut((f - F(k.four + d * 0.08)) / 8);
            return (
              <div key={d} style={{width: sz, opacity: on ? 1 : 0.15, display: 'flex', flexDirection: 'column', gap: 10 * split}}>
                {[0, 1, 2, 3].map((c) => (
                  <div key={c} style={{height: sz * 0.42, borderRadius: 10, background: split > 0.05 ? ['#60a5fa', '#a78bfa', '#4ade80', '#ffb020'][c] : 'rgba(255,255,255,.85)', boxShadow: split > 0.05 ? '0 0 16px rgba(255,255,255,.2)' : undefined, display: 'flex', alignItems: 'center', padding: '0 10px'}}>
                    <div style={{height: 6, width: '70%', borderRadius: 3, background: 'rgba(20,10,50,.35)'}} />
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        <Pop t={k.twenty} from="u" style={{alignSelf: 'center'}}>
          <div style={{fontWeight: 800, fontSize: 84 * l.k}}>4 × 5 = <GradText><Count to={20} t={k.twenty} dur={0.5} /> chunks</GradText></div>
        </Pop>
        <div style={{position: 'relative', minHeight: 150 * l.k}}>
          <div style={{position: 'absolute', inset: 0}}><Win t={k.block} until={k.splitter}><Plain term="Chunk" means="a small slice of a document the AI can find fast" n="split" c="b" t={k.block} /></Win></div>
          <div style={{position: 'absolute', inset: 0}}><Win t={k.splitter}><Plain term="Text splitter" means="cuts each document into overlapping chunks" n="split" c="o" t={k.splitter} /></Win></div>
        </div>
      </Box>
    </Sc>
  );
};

/* the question becomes a point in "meaning space"; the 5 nearest chunks light up */
const PTS = Array.from({length: 46}, (_, i) => [((i * 73) % 97) / 97, ((i * 41 + 13) % 89) / 89]);
const VEC: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const reel = l.fmt === 'reel';
  const S = (reel ? 800 : 560) * l.k / (reel ? 1.12 : 0.9) * (reel ? 1 : 0.95);
  const q = [0.56, 0.46];
  const near = PTS.map((p, i) => [Math.hypot(p[0] - q[0], p[1] - q[1]), i]).sort((x, y) => x[0] - y[0]).slice(0, 5).map((x) => x[1]);
  const qp = easeOut((f - F(k.embedded)) / 10);
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box gap={24} justify="center">
        <HL size={reel ? 70 : 56} text="Find the *closest* meaning" keys={[k.meaning]} />
        <div style={{display: 'flex', gap: 24 * l.k, alignItems: 'center', flexDirection: reel ? 'column' : 'row'}}>
          <div style={{position: 'relative', width: S, height: S * (reel ? 0.8 : 0.82), borderRadius: 30, background: 'rgba(10,8,34,.6)', border: '2px solid rgba(255,255,255,.14)', overflow: 'hidden', flex: 'none'}}>
            <svg width="100%" height="100%" viewBox="0 0 100 82" preserveAspectRatio="none" style={{position: 'absolute', inset: 0}}>
              {f >= F(k.meaning) && near.map((i, n) => {
                const p = easeOut((f - F(k.meaning) - n * 2) / 6);
                const [x, y] = PTS[i];
                return <line key={n} x1={q[0] * 100} y1={q[1] * 82} x2={lerp(q[0], x, p) * 100} y2={lerp(q[1], y, p) * 82} stroke="#ffd23f" strokeWidth={0.6} />;
              })}
            </svg>
            {PTS.map(([x, y], i) => {
              const hot = f >= F(k.meaning) && near.includes(i);
              return <div key={i} style={{position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: hot ? 26 : 16, height: hot ? 26 : 16, marginLeft: hot ? -13 : -8, marginTop: hot ? -13 : -8, borderRadius: '50%', background: hot ? '#4ade80' : ['#60a5fa', '#a78bfa', '#7dd3fc'][i % 3], opacity: hot ? 1 : 0.55, boxShadow: hot ? '0 0 18px #4ade80' : undefined, transform: `translate(${Math.sin(f / 20 + i) * 3}px, ${Math.cos(f / 24 + i) * 3}px)`}} />;
            })}
            {f >= F(k.embedded) && <div style={{position: 'absolute', left: `${q[0] * 100}%`, top: `${q[1] * 100}%`, width: 40, height: 40, margin: -20, borderRadius: '50%', background: '#ffd23f', boxShadow: '0 0 0 10px rgba(255,210,63,.25), 0 0 40px #ff6a1a', transform: `scale(${2 - qp})`}} />}
            {f >= F(k.embedded) && <div style={{position: 'absolute', left: `${q[0] * 100}%`, top: `calc(${q[1] * 100}% + 34px)`, transform: 'translateX(-50%)', fontWeight: 700, fontSize: 24 * l.k, color: '#ffd23f', whiteSpace: 'nowrap'}}>“What's in the Growth plan?”</div>}
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 16 * l.k, flex: 1}}>
            <Win t={k.embedded}><GCard n="brain" c="p" t={k.embedded} title="OpenAI" sub="turns the question into numbers" size={0.78} /></Win>
            <Win t={k.compare}><GCard n="db" c="g" t={k.compare} title="Pinecone" sub="finds the closest chunks" size={0.78} /></Win>
          </div>
        </div>
      </Box>
    </Sc>
  );
};

/* why it is an agent */
const AGX: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  return (
    <Sc a={a} b={b} enter="wipe">
      <Box gap={24} justify="center">
        <HL size={l.fmt === 'reel' ? 76 : 62} text="Why it's *agentic* AI" keys={[k.agentic]} />
        <div style={{alignSelf: 'flex-start'}}><Pop t={k.role} from="l"><GCard n="user" c="b" t={k.role} title="A specific role" sub="a sales assistant for this company" size={0.9} /></Pop></div>
        <div style={{alignSelf: 'flex-end'}}><Pop t={k.instr} from="r"><GCard n="list" c="p" t={k.instr} title="Clear instructions" sub="use only the retrieved context" size={0.9} /></Pop></div>
        <div style={{alignSelf: 'flex-start'}}><Pop t={k.decision} from="l"><GCard n="bolt" c="o" t={k.decision} title="It makes a decision" sub="answer, or hand off to a human" size={0.9} /></Pop></div>
        <Pop t={k.only} from="u" style={{alignSelf: 'center'}}><Result text="Only answers from your documents" /></Pop>
      </Box>
    </Sc>
  );
};

/* the structured output: {answer, escalate} */
const ESC: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const fs = 34 * l.k;
  const val = f >= F(k.falseT) ? 'false' : f >= F(k.trueT) ? 'true' : '…';
  const vc = val === 'false' ? '#4ade80' : val === 'true' ? RED : '#fff';
  return (
    <Sc a={a} b={b} enter="l">
      <Box gap={28} justify="center">
        <PillTag text="The AI fills in a form" dot={C.y} />
        <HL size={l.fmt === 'reel' ? 66 : 56} text="One property: *escalate*" keys={[k.escalate]} />
        <div style={{fontFamily: 'ui-monospace, Menlo, monospace', fontSize: fs, lineHeight: 1.5, padding: `${26 * l.k}px ${32 * l.k}px`, borderRadius: 26, background: '#0b0a1f', border: '2px solid rgba(255,255,255,.16)', boxShadow: '0 24px 60px rgba(0,0,0,.5)'}}>
          <div>{'{'}</div>
          <div style={{paddingLeft: fs}}><span style={{color: '#7dd3fc'}}>"answer"</span>: <span style={{color: '#fde68a'}}>"The Growth plan includes…"</span>,</div>
          <div style={{paddingLeft: fs}}><span style={{color: '#7dd3fc'}}>"escalate"</span>: <span style={{color: vc, fontWeight: 800, padding: '0 10px', borderRadius: 8, background: val === '…' ? undefined : `${vc}22`, boxShadow: val === '…' ? undefined : `0 0 20px ${vc}66`}}>{val}</span></div>
          <div>{'}'}</div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 16 * l.k}}>
          <Pop t={k.trueT} from="r"><GCard n="user" c="r" t={k.trueT} title="true → not grounded" sub="a human should answer" size={0.8} style={{opacity: f >= F(k.falseT) ? 0.45 : 1}} /></Pop>
          <Pop t={k.falseT} from="r"><GCard n="send" c="g" t={k.falseT} title="false → grounded" sub="send the reply, then log it" size={0.8} /></Pop>
        </div>
        <div style={{position: 'relative', minHeight: 140 * l.k}}>
          <Win t={k.respond}><Plain term="Structured output" means="the AI answers in a fixed shape the workflow can read" n="list" c="p" t={k.respond} /></Win>
        </div>
      </Box>
    </Sc>
  );
};

/* escalation: the human hand-off (illustration: no live escalation was recorded) */
const HUM: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const W = l.W - l.left - l.right;
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box gap={30} justify="center">
        <HL size={l.fmt === 'reel' ? 74 : 60} text="Not sure? It asks|a *human*" keys={[k.human]} />
        <MapCol w={W} head="THE DECISION" boxes={[{id: 'ag', title: 'AI agent', sub: 'escalate = true or false?', tone: 'p', t: a}]} size={l.fmt === 'reel' ? 0.95 : 0.8}
          fork={{left: {id: 'ok', title: 'false', sub: 'grounded reply → HubSpot', tone: 'g', t: k.f1}, right: {id: 'esc', title: 'true', sub: 'alert a human → Slack', tone: 'r', t: k.t1}, hot: f >= F(k.t1) ? 'r' : 'l'}} />
        <Alert t={k.alert} w={W} title="#sales-escalation · Needs a human" body="“Can you do custom pricing for 3,000 shipments a month?” Full question attached. Reply in HubSpot." />
        <Pop t={k.reply} from="u" style={{alignSelf: 'center'}}><Result text="No guessing. A human closes it." /></Pop>
      </Box>
    </Sc>
  );
};

const CTA: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const pulse = 1 + 0.03 * Math.sin((f / FPS) * 6);
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box justify="center" align="center" gap={40}>
        <GI n="chip" c="o" size={150 * l.k} t={a} />
        <HL size={74} align="center" text="Want an *AI assistant*|like this in your *business?*" keys={[k.want, k.want + 0.3]} />
        <Pop t={k.want + 0.5}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, fontWeight: 800, fontSize: 52 * l.k, color: '#1a1030', background: C.grad, padding: `${26 * l.k}px ${54 * l.k}px`, borderRadius: 99, boxShadow: '0 0 60px rgba(255,140,40,.7)', transform: `scale(${pulse})`}}>
            <Icon n="phone" size={50 * l.k} /> Book a free call
          </div>
        </Pop>
        <Pop t={k.comments} from="u"><PillTag text="Questions? Drop them in the comments" dot={C.g} style={{fontSize: 32 * l.k}} /></Pop>
        <Pop t={k.comments + 0.5} from="u"><PillTag text="Follow for more AI automations →" dot={C.o} style={{fontSize: 32 * l.k}} /></Pop>
      </Box>
    </Sc>
  );
};

/* ================= recordings (source pixels, 1280×728) ================= */
const at = (T: TL, s: number) => T.at(s, 'B');
/** end time: inside a kept piece maps directly; otherwise the end of the last kept piece before that source second */
const till = (T: TL, s: number) => {
  for (const p of T.P) if (p.v === 'B' && s >= p.src_a && s <= p.src_b) return p.out_a + (s - p.src_a) / p.tempo;
  let best = null as null | (typeof T.P)[number];
  for (const p of T.P) if (p.v === 'B' && p.src_b < s && (!best || p.src_b > best.src_b)) best = p;
  return best ? best.out_b + 0.4 : 0;
};
const NAME_BLURS = (T: TL, a: number, b: number) => [{a: at(T, a), b: till(T, b), x: 940, y: 88, w: 180, h: 46}, {a: at(T, a), b: till(T, b), x: 948, y: 145, w: 80, h: 26}];
const B1 = (T: TL): RecCfg => ({
  pill: 'Workflow 1 · indexing (n8n)', dot: C.g, mini: 1,
  cams: [{t: at(T, 270.2), cx: 640, cy: 330, z: 1.0}, {t: at(T, 283.9), cx: 640, cy: 260, z: 1.35}],
  chips: [{t: at(T, 284.58), b: till(T, 291.2), text: 'RAG = look it up, then answer'}],
});
const IDX = (T: TL): RecCfg => ({
  pill: 'Workflow 1 · indexing (n8n)', dot: C.g, mini: 1,
  cams: [{t: at(T, 340.9), cx: 640, cy: 330, z: 1.05}, {t: at(T, 343.4), cx: 160, cy: 230, z: 2.1}, {t: at(T, 346.4), cx: 380, cy: 230, z: 2.1}, {t: at(T, 352.4), cx: 640, cy: 330, z: 1.05},
    {t: at(T, 358.9), cx: 820, cy: 230, z: 1.9}, {t: at(T, 362.2), cx: 980, cy: 430, z: 1.7}, {t: at(T, 374.2), cx: 700, cy: 330, z: 1.8}],
  rings: [{t: at(T, 343.5), b: till(T, 346.2), x: 112, y: 175, w: 85, h: 85}, {t: at(T, 346.5), b: till(T, 349.5), x: 333, y: 175, w: 85, h: 85}, {t: at(T, 362.3), b: till(T, 365), x: 960, y: 445, w: 90, h: 90}, {t: at(T, 374.3), b: till(T, 376.2), x: 640, y: 312, w: 85, h: 85}],
  chips: [{t: at(T, 343.5), b: till(T, 346.3), text: 'Schedule = runs by itself'}, {t: at(T, 346.5), b: till(T, 352.3), text: 'Google Drive = your company docs'}, {t: at(T, 354.6), b: till(T, 358.2), text: 'Extract = PDF → plain text'},
    {t: at(T, 362.3), b: till(T, 372.4), text: 'Splitter = cuts docs into chunks', bg: '#d97706'}, {t: at(T, 374.3), b: till(T, 376.3), text: 'OpenAI = text → numbers', bg: '#6d28d9'}],
  blurs: [{a: at(T, 349.3), b: till(T, 356.2), x: 25, y: 115, w: 390, h: 410}, {a: at(T, 349.3), b: till(T, 356.2), x: 415, y: 350, w: 240, h: 30}],
});
const PC = (T: TL): RecCfg => ({
  pill: 'Pinecone · the AI\'s searchable memory', dot: C.g, mini: 1, minDone: [],
  cams: [{t: at(T, 421.4), cx: 845, cy: 180, z: 1.9}, {t: at(T, 426.6), cx: 640, cy: 364, z: 1.0}, {t: at(T, 429.6), cx: 860, cy: 260, z: 1.5}, {t: at(T, 440.4), cx: 860, cy: 420, z: 1.4}, {t: at(T, 446.9), cx: 640, cy: 330, z: 1.0}],
  rings: [{t: at(T, 421.6), b: till(T, 426.4), x: 755, y: 110, w: 185, h: 85}],
  chips: [{t: at(T, 428.8), b: till(T, 440.3), text: 'Every chunk stored & searchable'}, {t: at(T, 440.5), b: till(T, 446.8), text: '20 chunks indexed ✓'}],
  blurs: [{a: at(T, 426.4), b: till(T, 449), x: 118, y: 10, w: 160, h: 36}, {a: at(T, 426.4), b: till(T, 449), x: 1205, y: 6, w: 70, h: 46}],
});
const RET = (T: TL): RecCfg => ({
  pill: 'Workflow 2 · live retrieval (n8n)', dot: C.o, mini: 2, minDone: [1],
  cams: [{t: at(T, 455.7), cx: 640, cy: 330, z: 1.0}, {t: at(T, 475.2), cx: 700, cy: 300, z: 1.2}, {t: at(T, 481.8), cx: 400, cy: 290, z: 1.7}, {t: at(T, 487.8), cx: 640, cy: 300, z: 1.25}, {t: at(T, 488.7), cx: 600, cy: 290, z: 1.8}, {t: at(T, 504.2), cx: 640, cy: 300, z: 1.3}],
  rings: [{t: at(T, 482.1), b: till(T, 487.6), x: 330, y: 200, w: 115, h: 115}, {t: at(T, 488.8), b: till(T, 503.1), x: 545, y: 200, w: 115, h: 115}],
  chips: [{t: at(T, 459.5), b: till(T, 475), text: 'Fires on every new HubSpot message'}, {t: at(T, 475.3), b: till(T, 481.7), text: 'Webhook = HubSpot pings n8n'}, {t: at(T, 488.8), b: till(T, 503.1), text: 'Skips the bot\'s own replies'}, {t: at(T, 509.3), b: till(T, 512.5), text: 'No reply loops ✓'}],
  blurs: [{a: at(T, 469), b: till(T, 477.6), x: 38, y: 150, w: 385, h: 46}, {a: at(T, 469), b: till(T, 477.6), x: 490, y: 135, w: 770, h: 580}, {a: at(T, 478.5), b: till(T, 490.6), x: 420, y: 45, w: 850, h: 480}],
});
const RET2 = (T: TL): RecCfg => ({
  pill: 'Workflow 2 · reading the conversation', dot: C.o, mini: 2, minDone: [1],
  cams: [{t: at(T, 512.6), cx: 815, cy: 280, z: 1.8}, {t: at(T, 522.3), cx: 980, cy: 280, z: 1.6}],
  rings: [{t: at(T, 514.2), b: till(T, 522.2), x: 757, y: 200, w: 115, h: 115}],
  chips: [{t: at(T, 515.2), b: till(T, 523.4), text: 'Gets the full chat thread'}],
});
const TOP5 = (T: TL): RecCfg => ({
  pill: 'Pinecone returns the best matches', dot: C.g, mini: 2, minDone: [1],
  cams: [{t: at(T, 550.1), cx: 735, cy: 270, z: 1.9}, {t: at(T, 557.7), cx: 860, cy: 240, z: 2.0}, {t: at(T, 560.7), cx: 1000, cy: 240, z: 1.8}],
  rings: [{t: at(T, 551.4), b: till(T, 556.3), x: 640, y: 318, w: 150, h: 34}, {t: at(T, 558.0), b: till(T, 560.6), x: 875, y: 196, w: 95, h: 32}],
  chips: [{t: at(T, 552.7), b: till(T, 556.3), text: '1,536 numbers per text'}, {t: at(T, 558.1), b: till(T, 562.7), text: 'Top 5 closest chunks ✓'}],
});
const AG = (T: TL): RecCfg => ({
  pill: 'Workflow 2 · the AI agent', dot: C.y, mini: 3, minDone: [1, 2],
  cams: [{t: at(T, 563.9), cx: 500, cy: 240, z: 1.6}, {t: at(T, 576.1), cx: 785, cy: 240, z: 1.8}],
  rings: [{t: at(T, 576.2), b: till(T, 586.6), x: 650, y: 152, w: 272, h: 118}],
  chips: [{t: at(T, 565.8), b: till(T, 572.9), text: 'Retrieved context, formatted'}, {t: at(T, 581.5), b: till(T, 586.6), text: 'Decides, not just replies', bg: '#6d28d9'}],
});
const AGR = (T: TL): RecCfg => ({
  pill: 'Inside the agent', dot: C.y, mini: 3, minDone: [1, 2],
  cams: [{t: at(T, 622.3), cx: 600, cy: 300, z: 1.7}, {t: at(T, 633.8), cx: 1030, cy: 250, z: 1.8}, {t: at(T, 640.2), cx: 833, cy: 250, z: 1.6}, {t: at(T, 646.3), cx: 1045, cy: 250, z: 1.9}],
  rings: [{t: at(T, 625.0), b: till(T, 633.6), x: 440, y: 236, w: 352, h: 94}, {t: at(T, 637.2), b: till(T, 640), x: 830, y: 140, w: 425, h: 185}, {t: at(T, 646.3), b: till(T, 649), x: 990, y: 175, w: 115, h: 115}],
  chips: [{t: at(T, 625.0), b: till(T, 633.6), text: 'Customer message + retrieved context'}, {t: at(T, 637.2), b: till(T, 640.1), text: 'A grounded answer ✓'}, {t: at(T, 646.3), b: till(T, 649), text: 'Check: does it need a human?', bg: '#e0335a'}],
});
const DEMO = (T: TL): RecCfg => ({
  pill: 'Live test · HubSpot chat', dot: C.g,
  cams: [{t: at(T, 89.2), cx: 640, cy: 364, z: 1.0}, {t: at(T, 99.0), cx: 640, cy: 340, z: 1.0}, {t: at(T, 102.1), cx: 930, cy: 400, z: 1.7}, {t: at(T, 120.7), cx: 1058, cy: 300, z: 2.0}, {t: at(T, 131.2), cx: 1058, cy: 420, z: 2.2}, {t: at(T, 150.8), cx: 1058, cy: 300, z: 2.0}],
  rings: [{t: at(T, 131.3), b: till(T, 145), x: 920, y: 440, w: 280, h: 42}, {t: at(T, 153.1), b: till(T, 160.1), x: 955, y: 170, w: 245, h: 270}],
  chips: [{t: at(T, 99.5), b: till(T, 105.3), text: 'HubSpot chatflow = your website chat'}, {t: at(T, 122.6), b: till(T, 145.2), text: 'A real customer question'}, {t: at(T, 153.2), b: till(T, 160.2), text: 'Correct plan details ✓'}],
  blurs: [{a: at(T, 92.8), b: till(T, 118), x: 40, y: 268, w: 145, h: 36}, ...NAME_BLURS(T, 118, 160.5)],
});
const ONB = (T: TL): RecCfg => ({
  pill: 'Second question · straight from the docs', dot: C.g,
  cams: [{t: at(T, 678.9), cx: 1058, cy: 420, z: 2.1}, {t: at(T, 696.5), cx: 1058, cy: 300, z: 2.0}],
  rings: [{t: at(T, 681.2), b: till(T, 692.9), x: 920, y: 440, w: 280, h: 42}],
  chips: [{t: at(T, 699.7), b: till(T, 705.7), text: 'Onboarding answer from the docs ✓'}],
  blurs: NAME_BLURS(T, 676, 707.2),
});
const SLK = (T: TL): RecCfg => ({
  pill: 'Slack · every answer logged', dot: C.o,
  cams: [{t: at(T, 706.2), cx: 640, cy: 364, z: 1.0}, {t: at(T, 709.6), cx: 760, cy: 520, z: 1.5}],
  rings: [{t: at(T, 711.0), b: till(T, 716.5), x: 255, y: 505, w: 1000, h: 120}],
  chips: [{t: at(T, 711.7), b: till(T, 716.6), text: 'Your team sees every answer'}],
  blurs: [{a: at(T, 707), b: till(T, 722.3), x: 252, y: 286, w: 340, h: 36}, {a: at(T, 707), b: till(T, 722.3), x: 0, y: 0, w: 78, h: 728}, {a: at(T, 707), b: till(T, 722.3), x: 254, y: 335, w: 50, h: 300}],
});

/* ================= the scene list: (video, source range) ================= */
const SCENES: Def[] = [
  {id: 'H1', v: 'I', from: 5.0, to: 16.6, enter: 'none', G: H1, times: (T) => ({...pk(T, [['ask', 'ask', 7.54, 'I'], ['guessed', 'guessed', 14.14, 'I'], ['correct', 'correct', 16.0, 'I'], ['llm', 'LLM', 11.42, 'I']]), customer: T.q('customer', 7.2, 'I'), chatbots: T.q('chatbots,', 8.5, 'I')})},
  {id: 'H2', v: 'B', from: 244.0, to: 254.6, enter: 'zoom', G: H2, times: (T) => pk(T, [['wrong', 'wrong', 246.32], ['price', 'price', 246.62], ['deal', 'deal', 250.0], ['trust', 'trust', 252.04]])},
  {id: 'CO', v: 'B', from: 4.0, to: 43.6, enter: 'l', G: CO, times: (T) => pk(T, [['freight', 'freight,', 8.66], ['dispatch', 'dispatch', 11.12], ['shippers', 'shippers', 12.98], ['track', 'track', 19.14], ['alerted', 'alerted', 22.14], ['flooded', 'flooded', 33.42], ['pricing', 'pricing', 37.7], ['limit', 'limit', 40.56]])},
  {id: 'SOL', v: 'B', from: 43.6, to: 76.5, enter: 'wipe', G: SOL, times: (T) => pk(T, [['sales', 'Sales', 50.44], ['hubspot', 'HubSpot', 58.62], ['answering', 'answering', 63.44], ['document', 'document', 67.54], ['human', 'human', 71.08]])},
  {id: 'PARTS', v: 'B', from: 76.5, to: 88.6, enter: 'u', G: PARTS, times: (T) => pk(T, [['parts', 'parts', 78.44], ['retrieval', 'retrieval', 80.72], ['agent', 'agent', 82.42], ['language', 'language', 84.18], ['matters', 'matters', 86.94]])},
  {id: 'WHY', v: 'B', from: 215.0, to: 244.0, enter: 'tilt', G: WHY, times: (T) => pk(T, [['connecting', 'connecting', 216.96], ['training', 'training', 226.02], ['never', 'never', 234.98], ['guess', 'guess', 241.92], ['confidently', 'confidently', 242.14]])},
  {id: 'ANA', v: 'B', from: 254.8, to: 269.6, enter: 'zoom', exitZoom: true, G: ANA, times: (T) => pk(T, [['ai', 'AI', 259.42], ['document', 'document', 261.04], ['human', "human's", 261.92], ['check', 'check', 264.56], ['honest', 'honest', 267.82]])},
  {id: 'MAP0', v: 'I', from: 2.0, to: 4.9, enter: 'zoom', riser: true, G: MAP0, times: (T) => pk(T, [['system', 'system', 3.34, 'I'], ['arch', 'architecture', 3.68, 'I']])},
  {id: 'MAP1', v: 'I', from: 17.0, to: 36.5, enter: 'r', G: MAP1, times: (T) => pk(T, [['docs', 'document', 24.6, 'I'], ['chunks', 'chunks', 27.36, 'I'], ['emb', 'embedding', 29.16, 'I'], ['pc', 'Pinecone', 31.68, 'I'], ['store', 'store', 35.48, 'I']])},
  {id: 'MAP2', v: 'I', from: 36.8, to: 90.5, enter: 'l', G: MAP2, times: (T) => pk(T, [['hs', 'HubSpot', 40.96, 'I'], ['listen', 'listening', 42.8, 'I'], ['fetch', 'fetch', 48.16, 'I'], ['embq', 'embed', 50.34, 'I'], ['q', 'query', 74.68, 'I'], ['ctx', 'combine', 84.3, 'I'], ['ai', 'AI', 89.72, 'I']])},
  {id: 'MAP3', v: 'I', from: 94.5, to: 113.0, enter: 'u', G: MAP3, times: (T) => pk(T, [['ctx', 'retrieve', 96.08, 'I'], ['agent', 'agent,', 101.8, 'I'], ['invent', 'invent', 109.0, 'I'], ['fork', 'context', 111.22, 'I']])},
  {id: 'MAP4', v: 'I', from: 113.5, to: 125.0, enter: 'zoom', G: MAP4, times: (T) => pk(T, [['entire', 'entire', 117.74, 'I'], ['live', 'live', 124.18, 'I']])},
  {id: 'B1', v: 'B', from: 270.0, to: 291.5, enter: 'zoom', rec: B1},
  {id: 'RAG', v: 'B', from: 292.0, to: 334.5, enter: 'r', G: RAG, times: (T) => pk(T, [['r', 'retrieval', 294.18], ['a2', 'augmented', 294.74], ['g', 'generation', 295.3], ['p1', 'before', 309.18], ['p2', 'generation', 326.4]])},
  {id: 'IDX', v: 'B', from: 340.0, to: 377.0, enter: 'u', rec: IDX, look: 'tilt'},
  {id: 'CHK', v: 'B', from: 379.0, to: 417.0, enter: 'tilt', G: CHK, times: (T) => pk(T, [['block', 'block', 382.46], ['splitter', 'recursive', 395.52], ['five', 'five', 407.6], ['four', 'four', 409.92], ['twenty', '20', 415.4]])},
  {id: 'PC', v: 'B', from: 420.0, to: 455.0, enter: 'l', rec: PC},
  {id: 'RET', v: 'B', from: 455.5, to: 512.0, enter: 'zoom', rec: RET},
  {id: 'RET2', v: 'B', from: 512.3, to: 523.8, enter: 'r', rec: RET2, look: 'tilt'},
  {id: 'VEC', v: 'B', from: 524.0, to: 549.8, enter: 'zoom', G: VEC, times: (T) => pk(T, [['embedded', 'embedded', 530.28], ['compare', 'compare', 538.28], ['meaning', 'meaning', 546.14]])},
  {id: 'TOP5', v: 'B', from: 550.0, to: 563.0, enter: 'u', rec: TOP5},
  {id: 'AG', v: 'B', from: 563.5, to: 587.0, enter: 'l', rec: AG, look: 'tilt'},
  {id: 'AGX', v: 'B', from: 588.0, to: 621.8, enter: 'wipe', G: AGX, times: (T) => pk(T, [['agentic', 'agentic', 590.44], ['role', 'role,', 600.76], ['instr', 'instruction,', 601.52], ['decision', 'decision', 608.28], ['only', 'retrieved', 618.66]])},
  {id: 'AGR', v: 'B', from: 622.0, to: 648.5, enter: 'r', rec: AGR},
  {id: 'ESC', v: 'B', from: 648.8, to: 674.0, enter: 'l', G: ESC, times: (T) => pk(T, [['escalate', 'escalate', 651.64], ['trueT', 'true', 657.42], ['falseT', 'false', 664.06], ['respond', 'respond', 669.46]])},
  {id: 'DEMO', v: 'B', from: 89.0, to: 161.0, enter: 'zoom', riser: true, rec: DEMO},
  {id: 'ONB', v: 'B', from: 678.0, to: 706.0, enter: 'r', rec: ONB, look: 'tilt'},
  {id: 'SLK', v: 'B', from: 706.0, to: 717.0, enter: 'u', rec: SLK},
  {id: 'HUM', v: 'B', from: 744.0, to: 766.5, enter: 'zoom', riser: true, G: HUM, times: (T) => ({...pk(T, [['f1', 'false,', 745.56], ['t1', 'true', 751.26], ['alert', 'alert', 758.46], ['human', 'human', 759.5]]), reply: T.q('reply', 765.46)})},
  {id: 'CTA', v: 'B', from: 776.5, to: 787.0, enter: 'zoom', G: CTA, times: (T) => pk(T, [['want', 'want', 779.02], ['comments', 'comments', 784.02]])},
];

export const TAIL = 2.6;
type Built = {T: TL; scenes: {d: Def; a: number; b: number; k: Times}[]; dur: number};
const cache: Partial<Record<Cut, Built>> = {};
export const build = (cut: Cut): Built => {
  if (cache[cut]) return cache[cut]!;
  const T = new TL(cut);
  const inc = SCENES.map((d) => {
    const first = T.first(d.v, d.from, d.to);
    return first ? {d, first: first.s} : null;
  }).filter(Boolean).sort((x, y) => x!.first - y!.first) as {d: Def; first: number}[];
  const dur = T.voEnd + TAIL;
  const scenes = inc.map((x, i) => {
    const a = i === 0 ? 0 : x.first - 0.1;
    const b = i + 1 < inc.length ? inc[i + 1].first - 0.1 : dur + 0.5;
    const k = x.d.times ? x.d.times(T) : {};
    return {d: x.d, a, b, k};
  });
  cache[cut] = {T, scenes, dur};
  return cache[cut]!;
};
export const saDuration = (cut: Cut) => build(cut).dur;

/* ================= chrome ================= */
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
  const mini = cfg.mini !== undefined && f >= F(a) && f < F(b) + 6 ? <Mini on={cfg.mini} done={cfg.minDone ?? []} /> : null;
  if (d.look === 'tilt') {
    const p = easeOut((f - F(a)) / 24);
    return <><AbsoluteFill style={{transform: `perspective(2000px) rotateY(${lerp(-12, -3, p)}deg) rotateX(${lerp(5, 1.5, p)}deg)`}}><Rec a={a} b={b} enter={d.enter} cfg={cfg} /></AbsoluteFill>{mini}</>;
  }
  return <><Rec a={a} b={b} enter={d.enter} cfg={cfg} />{mini}</>;
};

const EnvG: React.FC<{G: React.FC<GP>; a: number; b: number; k: Times; caps: boolean}> = ({G, a, b, k, caps}) => {
  const f = useCurrentFrame();
  if (f < F(a) - 1 || f > F(b) + 9) return null;
  return (
    <>
      <G a={a} b={b} k={k} />
      {caps && f < F(b) && <Caps a={a} b={b} />}
    </>
  );
};

export const SA: React.FC<{cut: Cut; fmt: 'reel' | 'feed'; capsAll: boolean}> = ({cut, fmt, capsAll}) => {
  const {T, scenes, dur} = build(cut);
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
    if (t > T.voEnd + 0.2) return 0.22;
    for (const [a, b] of spans) if (t >= a - 0.15 && t <= b + 0.15) return 0.055;
    return 0.12;
  };
  const hits = [...new Set(T.hits.map(F))];
  const clicks: number[] = [];
  for (const {d} of scenes) if (d.rec) for (const c of d.rec(T).chips ?? []) clicks.push(F(c.t));
  const cta = scenes.find((x) => x.d.id === 'CTA');
  return (
    <EnvCtx.Provider value={{T, lay: LAYS[fmt], caps: capsAll}}>
      <AbsoluteFill style={{fontFamily: 'Poppins, sans-serif', background: C.navy, overflow: 'hidden'}}>
        <GridBg />
        {scenes.map(({d, a, b, k}) => (
          <React.Fragment key={d.id}>
            {d.rec ? <RecScene a={a} b={b} d={d} T={T} /> : d.G ? <EnvG G={d.G} a={a} b={b} k={k} caps={capsAll} /> : null}
          </React.Fragment>
        ))}
        <BadgeL />
        <Progress dur={dur} />
        <Audio src={staticFile(`media/sa_vo_${cut}.wav`)} />
        <Audio src={staticFile('music_sa.wav')} volume={musicVol} />
        <Sequence from={0} durationInFrames={40}><Audio src={staticFile('sfx/hit.wav')} volume={0.45} /></Sequence>
        {scenes.slice(1).map(({a, d}, i) => (
          <React.Fragment key={`w${i}`}>
            {d.riser && <Sequence from={Math.max(0, F(a) - 40)} durationInFrames={50}><Audio src={staticFile('sfx/riser.wav')} volume={0.22} /></Sequence>}
            <Sequence from={Math.max(0, F(a) - 4)} durationInFrames={40}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.2} /></Sequence>
          </React.Fragment>
        ))}
        {hits.map((fr) => (
          <Sequence key={`p${fr}`} from={fr} durationInFrames={30}><Audio src={staticFile('sfx/pop.wav')} volume={0.13} /></Sequence>
        ))}
        {[...new Set(clicks)].map((fr) => (
          <Sequence key={`c${fr}`} from={fr} durationInFrames={20}><Audio src={staticFile('sfx/tick.wav')} volume={0.22} /></Sequence>
        ))}
        {cta && <Sequence from={F(cta.k.want + 0.5)} durationInFrames={40}><Audio src={staticFile('sfx/slap.wav')} volume={0.4} /></Sequence>}
      </AbsoluteFill>
    </EnvCtx.Provider>
  );
};
