/**
 * Property Staging Automation: five phase recordings merged into one end-to-end story.
 * hook -> whole system -> Lead -> Quote -> Book -> Monitor -> Close -> payoff -> CTA.
 * Every scene is anchored to the speaker's own words: (video, source second). Only tools that appear in the footage are shown.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, GradText, FPS, Icon} from '../kit';
import {TL, Cut, V, LAYS, EnvCtx, useL, F, clamp, easeOut, lerp, Pop, HL, Kin, PillTag, Box, Sc, Enter, Caps, Rec, RecCfg, VS, useEnv} from './engine';
import {GridBg, GI, Net, GCard, Plain, Result, Logo, ToolCard, MailPhone, PhaseBar, MiniFlow, PHASES, PICON} from './viz';

type Times = Record<string, number>;
type GP = {a: number; b: number; k: Times};
type Def = {id: string; v: V; from: number; to: number; enter: Enter; walk?: Walk; times?: (T: TL) => Times; G?: React.FC<GP>; rec?: (T: TL) => RecCfg; flow?: string[]; look?: 'tilt'; exitZoom?: boolean; riser?: boolean; phase?: number};
const RED = '#ff4d5e';

/** [key, word, source second, video] -> on-cut times (with a pop) */
const pk = (T: TL, v: V, list: [string, string, number][]) => {
  const o: Times = {};
  for (const [key, w, s] of list) o[key] = T.w(w, s, v);
  return o;
};
const Stamp: React.FC<{t: number; text: string; color?: string; rot?: number; size: number}> = ({t, text, color = RED, rot = -10, size}) => {
  const f = useCurrentFrame();
  if (f < F(t)) return null;
  const p = easeOut((f - F(t)) / 5);
  return <div style={{display: 'inline-block', border: `${size * 0.09}px solid ${color}`, color, fontWeight: 800, fontSize: size, letterSpacing: '0.05em', padding: `${size * 0.06}px ${size * 0.32}px`, borderRadius: size * 0.2, transform: `rotate(${rot}deg) scale(${2 - p})`, opacity: p, background: 'rgba(10,8,30,.6)', textShadow: `0 0 20px ${color}`, whiteSpace: 'nowrap'}}>{text}</div>;
};
const Row: React.FC<{children: React.ReactNode; gap?: number; style?: React.CSSProperties}> = ({children, gap = 22, style}) => {
  const l = useL();
  return <div style={{display: 'flex', alignItems: 'center', gap: gap * l.k, ...style}}>{children}</div>;
};
const Arrow: React.FC<{t: number; w?: number}> = ({t, w = 70}) => {
  const f = useCurrentFrame();
  const l = useL();
  const p = easeOut((f - F(t)) / 8);
  return <div style={{width: w * l.k, height: 6 * l.k, borderRadius: 3, background: f >= F(t) ? C.grad : 'rgba(255,255,255,.15)', transformOrigin: 'left', transform: `scaleX(${f >= F(t) ? p : 1})`, boxShadow: f >= F(t) ? '0 0 12px #ff6a1a' : undefined, flex: 'none'}} />;
};
/** status pill that flips from one value to another */
const Flip: React.FC<{t: number; from: string; to: string; size?: number; c?: string}> = ({t, from, to, size = 40, c = '#22c55e'}) => {
  const f = useCurrentFrame();
  const l = useL();
  const p = clamp((f - F(t)) / 8);
  const on = p >= 0.5;
  return (
    <div style={{display: 'inline-block', fontWeight: 800, fontSize: size * l.k, padding: `${10 * l.k}px ${30 * l.k}px`, borderRadius: 99, color: '#fff', background: on ? c : 'rgba(255,255,255,.12)', border: `3px solid ${on ? c : 'rgba(255,255,255,.3)'}`, boxShadow: on ? `0 0 34px ${c}` : undefined, transform: `rotateX(${Math.sin(p * Math.PI) * 80}deg)`, whiteSpace: 'nowrap'}}>{on ? to : from}</div>
  );
};

/* ================= HOOK ================= */
const HOOK: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const pains: [string, string][] = [['Typing every lead in by hand', 'user'], ['Chasing quotes & invoices', 'dollar'], ['Booking follow-ups manually', 'cal'], ['Pickups forgotten after a sale', 'truck']];
  return (
    <Sc a={a} b={b} enter="none">
      <Box gap={34} justify="center">
        <Pop t={0}><PillTag text="Property staging & styling business" dot={RED} /></Pop>
        <div style={{display: 'flex', flexDirection: 'column', gap: 18 * l.k}}>
          {pains.map(([s, n], i) => {
            const t0 = 0.12 + i * 0.32;
            const strike = k.auto + i * 0.2;
            const sp = easeOut((f - F(strike)) / 6);
            return (
              <Pop key={s} t={t0} from="l">
                <div style={{display: 'flex', alignItems: 'center', gap: 20 * l.k, position: 'relative', opacity: f >= F(strike) ? 0.55 : 1}}>
                  <GI n={n} c="r" size={70 * l.k} t={t0} />
                  <div style={{fontWeight: 700, fontSize: 44 * l.k, color: '#fff', position: 'relative'}}>
                    {s}
                    <div style={{position: 'absolute', left: 0, top: '52%', height: 6 * l.k, width: `${sp * 100}%`, background: RED, borderRadius: 3, boxShadow: `0 0 12px ${RED}`}} />
                  </div>
                </div>
              </Pop>
            );
          })}
        </div>
        <Kin size={84} align="left" breaks={[1]} words={[['Automating', k.auto, true], ['the', k.op - 0.15], ['whole', k.op], ['operation', k.sys], ['end-to-end.', k.end, true]]} />
      </Box>
    </Sc>
  );
};

/* ================= THE WHOLE SYSTEM ================= */
const MAP: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const W = l.W - l.left - l.right;
  const reel = l.fmt === 'reel';
  const ts = [k.p0, k.p0 + 0.3, k.p0 + 0.6, k.p0 + 0.9, k.p0 + 1.2];
  // the 5 phases stacked top-to-bottom (zig-zag) so labels stay readable in both formats
  const nodes = PHASES.map((ph, i) => ({n: PICON[i], c: ['b', 'o', 'g', 'p', 'r'][i], x: i % 2 ? 0.74 : 0.26, y: 0.08 + i * 0.21, label: ph, t: ts[i]}));
  const lead = k.p0 + 1.6;
  const dotK = f >= F(lead) ? clamp(((f - F(lead)) / FPS) / 2.2) : -1;
  const seg = Math.min(3, Math.floor(dotK * 4)), sp = dotK * 4 - seg;
  const A = nodes[Math.max(0, seg)], B = nodes[Math.min(4, seg + 1)];
  const H = (reel ? 900 : 560) * l.k;
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box gap={22} justify="center">
        <HL size={reel ? 66 : 52} text="Staging & styling,|from *lead* to *close-out*" keys={[k.staging, k.sale]} />
        <div style={{position: 'relative', alignSelf: 'center'}}>
          <Net w={W * (reel ? 0.92 : 0.78)} h={H} size={(reel ? 120 : 92) * l.k} nodes={nodes} wires={[0, 1, 2, 3].map((i) => ({a: i, b: i + 1, t: ts[i + 1]}))} />
          {dotK >= 0 && dotK < 1 && (
            <div style={{position: 'absolute', left: lerp(A.x, B.x, sp) * W * (reel ? 0.92 : 0.78) - 24 * l.k, top: lerp(A.y, B.y, sp) * H - 24 * l.k, width: 48 * l.k, height: 48 * l.k, borderRadius: 12 * l.k, background: C.grad, boxShadow: '0 0 30px #ff6a1a', display: 'grid', placeItems: 'center', fontSize: 24 * l.k, fontWeight: 800, color: '#1a1030'}}>✉</div>
          )}
          <Pop t={k.homeowners} from="l" style={{position: 'absolute', left: 0, top: H * 0.3}}><PillTag text="Homeowners" dot={C.y} style={{fontSize: 26 * l.k}} /></Pop>
          <Pop t={k.agents} from="r" style={{position: 'absolute', right: 0, top: H * 0.52}}><PillTag text="Real estate agents" dot={C.y} style={{fontSize: 26 * l.k}} /></Pop>
        </div>
        <Pop t={k.workflow} from="u" style={{alignSelf: 'center'}}><PillTag text="5 phases · 10 triggers · one n8n system" dot={C.g} style={{fontSize: 30 * l.k}} /></Pop>
      </Box>
    </Sc>
  );
};

/* ================= PHASE 1: LEAD ================= */
const TALLY: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  return (
    <Sc a={a} b={b} enter="wipe">
      <Box gap={36} justify="center" align="center">
        <PillTag text="Phase 1 · Lead capture" dot={C.y} style={{alignSelf: 'center'}} />
        <Row gap={18}>
          <Pop t={k.tally}><Logo id="tally" size={150 * l.k} t={k.tally} /></Pop>
          <Arrow t={k.sub} w={110} />
          <Pop t={k.sub}><Logo id="n8n" size={150 * l.k} t={k.sub} /></Pop>
        </Row>
        <HL size={62} align="center" text="A *form* is submitted...|and *everything* starts" keys={[k.form, k.sub]} />
        <Pop t={k.sub + 0.2} from="u"><Plain term="Trigger" means="the moment a form is sent, the workflow starts by itself" n="bolt" c="o" t={k.sub + 0.2} /></Pop>
      </Box>
    </Sc>
  );
};

const MAIL1: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const reel = l.fmt === 'reel';
  return (
    <Sc a={a} b={b} enter="l">
      <Box gap={26} justify="center">
        <HL size={reel ? 64 : 52} text="*Office* alerted.|*Instant reply* sent" keys={[k.office, k.reply]} />
        <Row gap={24} style={{alignItems: 'flex-start'}}>
          <MailPhone w={(reel ? 440 : 340) * l.k} h={(reel ? 600 : 420) * l.k} mails={[
            {from: 'Office', subj: 'New styling lead', body: 'Property, agent & client details', t: k.office, tag: 'internal', tc: '#6d28d9'},
            {from: 'Client', subj: 'Thanks, we got your request!', body: "We'll be in touch shortly.", t: k.reply, tag: 'auto-reply', tc: '#16a34a'},
          ]} />
          <div style={{display: 'flex', flexDirection: 'column', gap: 16 * l.k, flex: 1}}>
            <Pop t={k.office} from="r"><ToolCard id="gmail" t={k.office} size={0.78} /></Pop>
            <div style={{fontWeight: 700, fontSize: 28 * l.k, color: '#b9b2ff', marginTop: 8 * l.k, opacity: f >= F(k.styling - 0.4) ? 1 : 0}}>ROUTED TO THE RIGHT TEAM</div>
            {[['Styling team', k.styling], ['Renovation team', k.styling + 0.15], ['Both teams', k.styling + 0.3]].map(([s, t], i) => (
              <Pop key={i} t={t as number} from="r">
                <div style={{padding: `${14 * l.k}px ${22 * l.k}px`, borderRadius: 18 * l.k, fontWeight: 700, fontSize: 30 * l.k, border: `3px solid ${i === 0 ? '#ffb020' : 'rgba(255,255,255,.2)'}`, background: i === 0 ? 'rgba(255,160,40,.18)' : 'rgba(255,255,255,.05)', boxShadow: i === 0 ? '0 0 30px rgba(255,150,40,.55)' : undefined, opacity: i === 0 ? 1 : 0.55}}>{i === 0 ? '✓ ' : ''}{s as string}</div>
              </Pop>
            ))}
          </div>
        </Row>
      </Box>
    </Sc>
  );
};

/* ================= PHASE 2: QUOTE ================= */
const VISIT: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const W = l.W - l.left - l.right;
  return (
    <Sc a={a} b={b} enter="r">
      <Box gap={34} justify="center">
        <PillTag text="Phase 2 · Quoting" dot={C.y} />
        <HL size={70} text="The team visits,|the *quote* builds *itself*" keys={[k.team, k.apartment]} />
        <Net w={W} h={300 * l.k} size={120 * l.k} nodes={[
          {n: 'truck', c: 'o', x: 0.14, y: 0.36, label: 'Styling team', t: k.team},
          {n: 'pin', c: 'b', x: 0.5, y: 0.36, label: 'Visits the property', t: k.apartment},
          {n: 'list', c: 'g', x: 0.86, y: 0.36, label: 'Fills the quote form', t: k.bedroom},
        ]} wires={[{a: 0, b: 1, t: k.apartment}, {a: 1, b: 2, t: k.bedroom}]} />
      </Box>
    </Sc>
  );
};

const PDF: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const reel = l.fmt === 'reel';
  return (
    <Sc a={a} b={b} enter="tilt">
      <Box gap={28} justify="center">
        <HL size={reel ? 70 : 56} text="Quote *PDF* made and|*emailed* in seconds" keys={[k.pdf, k.email]} />
        <div style={{display: 'flex', flexDirection: 'column', gap: 18 * l.k}}>
          <Pop t={k.pdf} from="l"><GCard n="doc" c="o" t={k.pdf} title="PDF Generator API" sub="turns the form into a branded quote" size={0.85} /></Pop>
          <Pop t={k.email} from="l"><ToolCard id="gmail" t={k.email} line="emails the quote to the client" size={0.85} /></Pop>
          <Pop t={k.status} from="l"><ToolCard id="monday" t={k.status} line="lead status updated automatically" size={0.85} /></Pop>
        </div>
        <Row gap={20} style={{justifyContent: 'center'}}>
          <Pop t={k.status}><Flip t={k.sent} from="New lead" to="Quote Sent ✓" size={reel ? 46 : 40} /></Pop>
        </Row>
        <Pop t={k.sent + 0.3} from="u" style={{alignSelf: 'center'}}><Result text="Quote sent in seconds" /></Pop>
      </Box>
    </Sc>
  );
};

const FOLLOW: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const reel = l.fmt === 'reel';
  const Cal: React.FC<{t: number; h: string; label: string}> = ({t, h, label}) => (
    <Pop t={t} from="u">
      <div style={{width: (reel ? 330 : 300) * l.k, borderRadius: 26 * l.k, overflow: 'hidden', background: '#fff', boxShadow: '0 30px 60px rgba(0,0,0,.45), 0 0 40px rgba(96,165,250,.45)'}}>
        <div style={{background: '#1a73e8', color: '#fff', fontWeight: 800, fontSize: 30 * l.k, padding: `${12 * l.k}px ${20 * l.k}px`}}>Follow up</div>
        <div style={{padding: `${18 * l.k}px ${20 * l.k}px`, color: '#1a1030'}}>
          <div style={{fontWeight: 800, fontSize: 64 * l.k, lineHeight: 1}}>{h}</div>
          <div style={{fontSize: 26 * l.k, color: '#555'}}>{label}</div>
        </div>
      </div>
    </Pop>
  );
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box gap={34} justify="center" align="center">
        <Pop t={k.event}><Logo id="gcal" size={130 * l.k} t={k.event} /></Pop>
        <HL size={reel ? 68 : 56} align="center" text="Follow-ups land in|the *calendar* by themselves" keys={[k.calendar]} />
        <Row gap={28}>
          <Cal t={k.h24} h="+24h" label="after the quote is sent" />
          <Cal t={k.h48} h="+48h" label="if the client is still quiet" />
        </Row>
        <Pop t={k.calendar} from="u"><Result text="Nothing slips through" /></Pop>
      </Box>
    </Sc>
  );
};

/* ================= PHASE 3: BOOK ================= */
const ACCEPT: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const reel = l.fmt === 'reel';
  return (
    <Sc a={a} b={b} enter="u">
      <Box gap={26} justify="center">
        <PillTag text="Phase 3 · Acceptance & booking" dot={C.y} />
        <HL size={reel ? 66 : 54} text="One tap to *accept*.|Counted *only once*." keys={[k.accept, k.twice]} />
        <Row gap={26} style={{alignItems: 'flex-start'}}>
          <MailPhone w={(reel ? 430 : 330) * l.k} h={(reel ? 520 : 380) * l.k} mails={[{from: 'Client', subj: 'Your property styling quote', body: 'Quote PDF attached', t: a, buttons: ['Accept', 'Decline', k.accepted]}]} />
          <div style={{display: 'flex', flexDirection: 'column', gap: 18 * l.k, flex: 1}}>
            <Pop t={k.accepted} from="r"><GCard n="filter" c="b" t={k.accepted} title="Accepted before?" sub="checked first, every time" size={0.78} /></Pop>
            <Pop t={k.twice} from="r"><Stamp t={k.twice} text="NO DOUBLE BOOKING" size={40 * l.k} rot={-5} color="#22c55e" /></Pop>
          </div>
        </Row>
        <div style={{position: 'relative', minHeight: 10, opacity: f >= F(k.button) ? 1 : 0}} />
      </Box>
    </Sc>
  );
};

const INV: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const reel = l.fmt === 'reel';
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box gap={32} justify="center" align="center">
        <Pop t={k.ninja}><Logo id="ninja" size={150 * l.k} t={k.ninja} /></Pop>
        <HL size={reel ? 70 : 58} align="center" text="Client + *invoice*|created for you" keys={[k.invoice]} />
        <Row gap={20}>
          <Pop t={k.client} from="l"><GCard n="user" c="b" t={k.client} title="New client" sub="added if they don't exist" size={0.78} /></Pop>
          <Pop t={k.invoice} from="r"><GCard n="dollar" c="g" t={k.invoice} title="Invoice" sub="ready to send" size={0.78} /></Pop>
        </Row>
        <Pop t={k.invoice + 0.3} from="u"><Result text="Invoice created automatically" /></Pop>
      </Box>
    </Sc>
  );
};

const CLOSE: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const items: [string, string, number, string?][] = [['Quote follow-up closed', 'check', k.delete - 0.5], ['Reminder event deleted', 'cal', k.event, 'gcal'], ['Access & logistics form sent', 'send', k.form, 'gmail'], ['...to the client and the agent', 'user', k.agent]];
  return (
    <Sc a={a} b={b} enter="l">
      <Box gap={30} justify="center">
        <HL size={l.fmt === 'reel' ? 68 : 56} text="Then it *tidies up*|after itself" keys={[k.delete]} />
        <div style={{display: 'flex', flexDirection: 'column', gap: 18 * l.k}}>
          {items.map(([s, n, t, lg], i) => (
            <Pop key={i} t={t} from="l">
              <div style={{display: 'flex', alignItems: 'center', gap: 20 * l.k, padding: `${16 * l.k}px ${22 * l.k}px`, borderRadius: 22 * l.k, background: 'rgba(255,255,255,.07)', border: '2px solid rgba(255,255,255,.14)'}}>
                {lg ? <Logo id={lg} size={64 * l.k} t={t} /> : <GI n={n} c="g" size={64 * l.k} t={t} />}
                <div style={{fontWeight: 700, fontSize: 36 * l.k, flex: 1}}>{s}</div>
                <div style={{fontSize: 40 * l.k, color: '#4ade80', opacity: f >= F(t + 0.25) ? 1 : 0}}>✓</div>
              </div>
            </Pop>
          ))}
        </div>
      </Box>
    </Sc>
  );
};

const PACK: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const reel = l.fmt === 'reel';
  return (
    <Sc a={a} b={b} enter="r">
      <Box gap={26} justify="center">
        <HL size={reel ? 66 : 54} text="Packing list sent.|*Install day* booked." keys={[k.install]} />
        <Row gap={24} style={{alignItems: 'flex-start'}}>
          <MailPhone w={(reel ? 430 : 330) * l.k} h={(reel ? 560 : 400) * l.k} mails={[{from: 'Operations', subj: 'Packing list · install job', body: 'Master bedroom: bed, glass cabinet · Dining room: coffee table, mirror · Add-on: storage', t: k.packing, tag: 'auto', tc: '#d97706'}]} />
          <div style={{display: 'flex', flexDirection: 'column', gap: 18 * l.k, flex: 1}}>
            <Pop t={k.packing} from="r"><ToolCard id="gmail" t={k.packing} line="sends the packing list" size={0.74} /></Pop>
            <Pop t={k.event} from="r"><ToolCard id="gcal" t={k.event} line="books the installation date" size={0.74} /></Pop>
          </div>
        </Row>
      </Box>
    </Sc>
  );
};

/* ================= PHASE 4: MONITOR ================= */
const CRON: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const reel = l.fmt === 'reel';
  const hh = Math.min(9, Math.floor(lerp(6, 9.99, clamp((f - F(k.trigger)) / (0.9 * FPS)))));
  return (
    <Sc a={a} b={b} enter="tilt">
      <Box gap={30} justify="center">
        <PillTag text="Phase 4 · Install & campaign monitoring" dot={C.y} />
        <Row gap={30}>
          <Pop t={k.trigger}><GI n="clock" c="y" size={(reel ? 170 : 140) * l.k} t={k.trigger} /></Pop>
          <div>
            <div style={{fontWeight: 800, fontSize: (reel ? 120 : 100) * l.k, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}><GradText>{String(hh).padStart(2, '0')}:00</GradText></div>
            <div style={{fontSize: 32 * l.k, color: 'rgba(255,255,255,.85)'}}>every morning, by itself</div>
          </div>
        </Row>
        <div style={{display: 'flex', flexDirection: 'column', gap: 16 * l.k}}>
          <Pop t={k.h24} from="l"><ToolCard id="airtable" t={k.h24} line="finds jobs installed 24 hours ago" size={0.82} /></Pop>
          <Pop t={k.congrats} from="l"><ToolCard id="gmail" t={k.congrats} line="congratulates the client" size={0.82} /></Pop>
          <Pop t={k.campaign} from="l"><GCard n="star" c="o" t={k.campaign} title="Upsell offer" sub="mid-campaign clean · touch-up · add-ons" size={0.82} /></Pop>
        </div>
      </Box>
    </Sc>
  );
};

const ONCE: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const reel = l.fmt === 'reel';
  return (
    <Sc a={a} b={b} enter="zoom">
      <Box gap={34} justify="center" align="center">
        <HL size={reel ? 70 : 58} align="center" text="No client gets|the same email *twice*" keys={[k.again]} />
        <Row gap={30}>
          <Pop t={k.keep} from="l"><GCard n="send" c="g" t={k.keep} title="Email 1" sub="sent · flagged ✓" size={0.8} /></Pop>
          <Pop t={k.again - 0.4} from="r"><div style={{opacity: f >= F(k.again) ? 0.45 : 1}}><GCard n="send" c="r" t={k.again - 0.4} title="Email 2" sub="same offer again?" size={0.8} /></div></Pop>
        </Row>
        <Pop t={k.again}><Stamp t={k.again} text="BLOCKED" size={74 * l.k} rot={-8} /></Pop>
        <Pop t={k.again + 0.3} from="u"><PillTag text="'Upsell sent' is tracked on every job" dot={C.g} style={{fontSize: 30 * l.k}} /></Pop>
      </Box>
    </Sc>
  );
};

/* ================= PHASE 5: CLOSE ================= */
const SCAN: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const reel = l.fmt === 'reel';
  const st = f >= F(k.sold) ? 2 : f >= F(k.sold - 0.6) ? 1 : 0;
  const lab = ['Listed', 'Under offer', 'SOLD'];
  const col = ['#60a5fa', '#ffb020', '#22c55e'];
  return (
    <Sc a={a} b={b} enter="wipe">
      <Box gap={30} justify="center">
        <PillTag text="Phase 5 · Pickup & close-out" dot={C.y} />
        <HL size={reel ? 68 : 56} text="A *listing scanner*|watches for the sale" keys={[k.scanner]} />
        <Pop t={k.listing} from="u" style={{alignSelf: 'center'}}>
          <div style={{width: (reel ? 760 : 640) * l.k, borderRadius: 30 * l.k, overflow: 'hidden', background: '#fff', color: '#1a1030', boxShadow: `0 30px 70px rgba(0,0,0,.5), 0 0 50px ${col[st]}88`}}>
            <div style={{height: (reel ? 220 : 160) * l.k, background: 'linear-gradient(135deg,#c7d2fe,#fde68a)', display: 'grid', placeItems: 'center', position: 'relative'}}>
              <Icon n="pin" size={110 * l.k} />
              <div style={{position: 'absolute', right: 20 * l.k, top: 20 * l.k, fontWeight: 900, fontSize: (st === 2 ? 52 : 36) * l.k, color: '#fff', background: col[st], padding: `${6 * l.k}px ${24 * l.k}px`, borderRadius: 14, transform: st === 2 ? `rotate(-6deg) scale(${1.4 - 0.4 * easeOut((f - F(k.sold)) / 6)})` : undefined}}>{lab[st]}</div>
            </div>
            <div style={{padding: `${18 * l.k}px ${26 * l.k}px`}}>
              <div style={{fontWeight: 800, fontSize: 36 * l.k}}>Staged property · 3 bed</div>
              <div style={{fontSize: 26 * l.k, color: '#666'}}>checked every hour from the listing URL</div>
            </div>
          </div>
        </Pop>
        <Pop t={k.update} from="u" style={{alignSelf: 'center'}}><Result text="Sold → pickup starts automatically" /></Pop>
      </Box>
    </Sc>
  );
};

const CREW: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const reel = l.fmt === 'reel';
  return (
    <Sc a={a} b={b} enter="l">
      <Box gap={28} justify="center">
        <HL size={reel ? 66 : 54} text="The truck crew *confirms*.|The job ID is *checked*." keys={[k.confirmed, k.validating]} />
        <Row gap={24} style={{alignItems: 'flex-start'}}>
          <Pop t={k.truck} from="l">
            <div style={{width: (reel ? 400 : 320) * l.k, borderRadius: 40 * l.k, background: '#fff', color: '#1a1030', padding: 26 * l.k, boxShadow: '0 30px 70px rgba(0,0,0,.5)', border: '10px solid #1f1f33'}}>
              <div style={{fontWeight: 800, fontSize: 32 * l.k, marginBottom: 14 * l.k}}>Confirm furniture pickup</div>
              {['Pickup completed', 'Key returned to the office', 'Crew notes'].map((s, i) => (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 25 * l.k, padding: `${10 * l.k}px 0`, borderBottom: '1px solid #eee'}}><span style={{color: '#16a34a', fontWeight: 900}}>✓</span>{s}</div>
              ))}
              <div style={{marginTop: 16 * l.k, background: '#1a1030', color: '#fff', fontWeight: 700, fontSize: 26 * l.k, textAlign: 'center', padding: 10 * l.k, borderRadius: 12}}>Submit</div>
            </div>
          </Pop>
          <div style={{display: 'flex', flexDirection: 'column', gap: 18 * l.k, flex: 1}}>
            <Pop t={k.furniture} from="r"><ToolCard id="tally" t={k.furniture} line="crew's pickup form" size={0.74} /></Pop>
            <Pop t={k.validating} from="r"><GCard n="filter" c="g" t={k.validating} title="Job ID verified" sub="wrong IDs are rejected" size={0.74} /></Pop>
          </div>
        </Row>
      </Box>
    </Sc>
  );
};

/* ================= PAYOFF ================= */
const DONE: React.FC<GP> = ({a, b, k}) => {
  const l = useL();
  const f = useCurrentFrame();
  const W = l.W - l.left - l.right;
  const reel = l.fmt === 'reel';
  const tools = ['tally', 'monday', 'gmail', 'gcal', 'ninja', 'airtable'];
  return (
    <Sc a={a} b={b} enter="zoom" exitZoom>
      <Box gap={30} justify="center" align="center">
        <Pop t={a}><Flip t={k.completed} from="Picked up" to="COMPLETED ✓" size={reel ? 64 : 54} /></Pop>
        <HL size={reel ? 64 : 52} align="center" text="Lead to close-out,|*officially* done" keys={[k.officially]} />
        <div style={{display: 'flex', gap: 10 * l.k, width: W, justifyContent: 'center'}}>
          {PHASES.map((ph, i) => (
            <Pop key={ph} t={a + 0.25 + i * 0.1} from="u">
              <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 * l.k}}>
                <GI n={PICON[i]} c="g" size={(reel ? 100 : 84) * l.k} t={a + 0.25 + i * 0.1} />
                <div style={{fontWeight: 700, fontSize: 24 * l.k}}>{ph} ✓</div>
              </div>
            </Pop>
          ))}
        </div>
        <Row gap={12} style={{flexWrap: 'wrap', justifyContent: 'center'}}>
          {tools.map((id, i) => <Pop key={id} t={a + 0.9 + i * 0.08}><Logo id={id} size={(reel ? 78 : 64) * l.k} t={a + 0.9 + i * 0.08} /></Pop>)}
        </Row>
        <div style={{display: 'flex', flexDirection: 'column', gap: 12 * l.k, alignItems: 'center', opacity: f >= F(k.completed) ? 1 : 0}}>
          {['No re-entering data', 'Nothing dropped', 'Every step logged'].map((s, i) => <Pop key={s} t={k.completed + 0.15 + i * 0.18} from="u"><Result text={s} /></Pop>)}
        </div>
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
        <Logo id="n8n" size={140 * l.k} t={a} />
        <HL size={70} align="center" text="Want your business running|on *autopilot* like this?" keys={[a + 0.3]} />
        <Pop t={k.dm}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, fontWeight: 800, fontSize: 52 * l.k, color: '#1a1030', background: C.grad, padding: `${26 * l.k}px ${54 * l.k}px`, borderRadius: 99, boxShadow: '0 0 60px rgba(255,140,40,.7)', transform: `scale(${pulse})`}}>
            <Icon n="phone" size={50 * l.k} /> Book a free call
          </div>
        </Pop>
        <Pop t={k.comment} from="u"><PillTag text="Comment or DM me to build yours" dot={C.g} style={{fontSize: 32 * l.k}} /></Pop>
        <Pop t={k.build} from="u">{useEnv().T.cut === 'ad' ? <PillTag text="Tap the button below to book ↓" dot={C.g} style={{fontSize: 32 * l.k}} /> : <PillTag text="Follow for more AI automations →" dot={C.o} style={{fontSize: 32 * l.k}} />}</Pop>
      </Box>
    </Sc>
  );
};

/* ================= recordings (cropped source pixels) ================= */
const at = (T: TL, s: number, v: V) => T.at(s, v);
/** end time: inside a kept piece maps directly; otherwise the end of the last kept piece before that source second */
const till = (T: TL, s: number, v: V) => {
  for (const p of T.P) if (p.v === v && s >= p.src_a && s <= p.src_b) return p.out_a + (s - p.src_a) / p.tempo;
  let best = null as null | (typeof T.P)[number];
  for (const p of T.P) if (p.v === v && p.src_b < s && (!best || p.src_b > best.src_b)) best = p;
  return best ? best.out_b + 0.4 : 0;
};
const bl = (T: TL, v: V, a: number, b: number, rects: [number, number, number, number][]) => rects.map(([x, y, w, h]) => ({a: at(T, a, v) - 0.1, b: till(T, b, v), x, y, w, h}));

const REC1 = (T: TL): RecCfg => {
  const A = (s: number) => at(T, s, '1'), B = (s: number) => till(T, s, '1');
  return {
    v: '1', pill: 'Phase 1 · saving the lead', dot: C.y, mini: 0,
    nodes: [{t: A(64.6), i: 2}, {t: A(83.0), i: 2}],
    cams: [{t: A(64.6), cx: 900, cy: 300, z: 1.0}, {t: A(83.95), cx: 760, cy: 470, z: 1.0}],
    rings: [{t: A(64.8), b: B(66.0), x: 575, y: 140, w: 660, h: 45}, {t: A(84.0), b: B(86.6), x: 925, y: 440, w: 130, h: 130}],
    chips: [{t: A(64.8), b: B(66.0), text: 'Monday.com = your CRM'}, {t: A(72.5), b: B(76.5), text: 'Duplicate check = no double entries', bg: '#d97706'}, {t: A(84.05), b: B(86.6), text: 'Created once, then updated ✓'}],
    blurs: [...bl(T, '1', 64, 83.95, [[0, 160, 570, 430], [1250, 300, 608, 488], [570, 545, 670, 105]]), ...bl(T, '1', 83.9, 86.68, [[262, 585, 140, 34]])],
  };
};
const DEMO1 = (T: TL): RecCfg => {
  const A = (s: number) => at(T, s, '1'), B = (s: number) => till(T, s, '1');
  return {
    v: '1', pill: 'Live test · form submitted', dot: C.g, mini: 0,
    nodes: [{t: A(270.65), i: 0}, {t: A(280.3), i: 2}, {t: A(281.8), i: 3}],
    cams: [{t: A(270.65), cx: 930, cy: 520, z: 1.0}, {t: A(280.25), cx: 1100, cy: 360, z: 1.0}, {t: A(281.8), cx: 1240, cy: 350, z: 2.5}],
    rings: [{t: A(280.5), b: B(281.7), x: 845, y: 312, w: 115, h: 115}, {t: A(281.8), b: B(284.25), x: 1175, y: 215, w: 120, h: 270}],
    chips: [{t: A(271.2), b: B(272.95), text: 'Form sent → workflow running'}, {t: A(280.5), b: B(281.7), text: 'Lead created in Monday.com'}, {t: A(281.9), b: B(284.25), text: 'Office + client emailed ✓'}],
  };
};
const FORM = (T: TL): RecCfg => {
  const A = (s: number) => at(T, s, '2'), B = (s: number) => till(T, s, '2');
  return {
    v: '2', pill: 'The quote form the team fills in', dot: C.y, mini: 1, nodes: [{t: A(153.9), i: 0}],
    cams: [{t: A(153.95), cx: 720, cy: 300, z: 2.3}],
    rings: [{t: A(154.6), b: B(156.7), x: 500, y: 70, w: 430, h: 270}],
    chips: [{t: A(154.6), b: B(156.7), text: 'Rooms appear as you pick them'}],
  };
};
const QDEMO = (T: TL): RecCfg => {
  const A = (s: number) => at(T, s, '2'), B = (s: number) => till(T, s, '2');
  return {
    v: '2', pill: 'Live test · the client\'s inbox', dot: C.g, mini: 1, nodes: [{t: A(483.1), i: 2}],
    cams: [{t: A(483.15), cx: 980, cy: 360, z: 1.0}, {t: A(500.45), cx: 1400, cy: 560, z: 2.7}],
    rings: [{t: A(500.9), b: B(501.75), x: 1500, y: 700, w: 230, h: 60}],
    chips: [{t: A(483.9), b: B(488.35), text: 'Quote PDF in the client\'s inbox'}, {t: A(500.9), b: B(501.75), text: 'Total worked out ✓'}],
    blurs: [...bl(T, '2', 483, 488.95, [[200, 0, 1100, 110], [560, 125, 560, 50], [140, 190, 330, 598], [560, 255, 220, 45], [560, 455, 200, 65]]), ...bl(T, '2', 500, 501.85, [[560, 0, 700, 110]])],
  };
};
const ADEMO = (T: TL): RecCfg => {
  const A = (s: number) => at(T, s, '3'), B = (s: number) => till(T, s, '3');
  return {
    v: '3', pill: 'Live test · client taps Accept', dot: C.g, mini: 2, nodes: [{t: A(261), i: 0}, {t: A(270.1), i: 3}],
    cams: [{t: A(261.05), cx: 640, cy: 300, z: 2.3}, {t: A(270.15), cx: 225, cy: 60, z: 4.0}],
    rings: [{t: A(261.3), b: B(261.95), x: 540, y: 375, w: 210, h: 70}, {t: A(270.4), b: B(272.85), x: 5, y: 15, w: 380, h: 45}],
    chips: [{t: A(261.3), b: B(261.95), text: 'Client taps Accept'}],
    blurs: bl(T, '3', 261, 261.9, [[240, 50, 600, 100], [550, 185, 500, 45], [160, 240, 360, 170], [530, 305, 160, 45], [530, 480, 140, 55]]),
  };
};
const UDEMO = (T: TL): RecCfg => {
  const A = (s: number) => at(T, s, '4'), B = (s: number) => till(T, s, '4');
  return {
    v: '4', pill: 'Live test · the upsell email', dot: C.g, mini: 3, nodes: [{t: A(282), i: 1}, {t: A(283.9), i: 0}],
    cams: [{t: A(282.05), cx: 1050, cy: 420, z: 1.15}, {t: A(283.95), cx: 900, cy: 380, z: 1.1}],
    rings: [{t: A(282.2), b: B(282.85), x: 595, y: 430, w: 520, h: 70}],
    chips: [{t: A(284.2), b: B(284.95), text: 'Pick a preferred date'}],
    blurs: bl(T, '4', 282, 282.9, [[250, 0, 850, 100], [580, 135, 520, 45], [190, 195, 200, 70], [580, 225, 180, 50]]),
  };
};
const UPS = (T: TL): RecCfg => {
  const A = (s: number) => at(T, s, '4'), B = (s: number) => till(T, s, '4');
  return {
    v: '4', pill: 'Upsell accepted · what runs next', dot: C.y, mini: 3, nodes: [{t: A(509.9), i: 3}, {t: A(515.3), i: 1}, {t: A(534.4), i: 2}],
    cams: [{t: A(509.95), cx: 1180, cy: 430, z: 1.0}, {t: A(513.0), cx: 1300, cy: 380, z: 2.8}, {t: A(534.45), cx: 1000, cy: 360, z: 1.05}],
    rings: [{t: A(513.3), b: B(514.45), x: 1203, y: 322, w: 120, h: 120}, {t: A(515.5), b: B(518.25), x: 1475, y: 322, w: 120, h: 120}, {t: A(535.2), b: B(536.55), x: 595, y: 515, w: 530, h: 48}],
    chips: [{t: A(513.3), b: B(514.45), text: 'Calendar event created ✓'}, {t: A(517.2), b: B(518.25), text: 'Ops team emailed ✓'}, {t: A(535.2), b: B(536.55), text: 'Upsell invoice sent ✓', bg: '#6d28d9'}],
    blurs: bl(T, '4', 534, 536.6, [[260, 0, 820, 100], [590, 135, 520, 50], [1190, 110, 160, 50], [740, 395, 400, 55], [190, 195, 200, 70]]),
  };
};
const PICK = (T: TL): RecCfg => {
  const A = (s: number) => at(T, s, '5'), B = (s: number) => till(T, s, '5');
  return {
    v: '5', pill: 'Phase 5 · the sale triggers the pickup', dot: C.y, mini: 4, nodes: [{t: A(134.2), i: 2}, {t: A(144.3), i: 2}],
    cams: [{t: A(134.25), cx: 1330, cy: 380, z: 1.0}, {t: A(144.35), cx: 1560, cy: 380, z: 1.0}],
    rings: [{t: A(134.6), b: B(137.25), x: 1145, y: 75, w: 365, h: 620}, {t: A(144.6), b: B(147.15), x: 1385, y: 85, w: 370, h: 620}],
    chips: [{t: A(134.6), b: B(137.25), text: 'Congrats to client + agent'}, {t: A(144.6), b: B(147.15), text: 'Pickup briefing to the truck team', bg: '#6d28d9'}],
  };
};
const FLOW = [['tally', 'n8n', 'monday', 'gmail'], ['tally', 'n8n', 'gmail', 'monday', 'gcal'], ['webhook', 'airtable', 'ninja', 'gmail', 'gcal'], ['airtable', 'gmail', 'ninja', 'gcal'], ['airtable', 'gmail', 'tally', 'airtable']];


/* ================= full walkthrough cut: canvas walks + explainer graphics ================= */
type WChip = [string, string, number, string?]; // [word, chip text, source second, colour]
type Walk = {pill: string; mini: number; chips: WChip[]; cy?: number; z?: number; from?: number; to?: number; blurs?: [number, number, number, number, number, number][]};
/** the n8n canvas, panned left to right while the step-by-step is explained */
const walkCfg = (T: TL, v: V, w: Walk, a: number, b: number): RecCfg => {
  const [SW] = VS[v];
  const cams: {t: number; cx: number; cy: number; z: number}[] = [];
  const n = Math.max(2, Math.ceil((b - a) / 0.3));
  const x0 = w.from ?? 0, x1 = w.to ?? SW;
  for (let i = 0; i <= n; i++) cams.push({t: a + ((b - a) * i) / n, cx: lerp(x0, x1, i / n), cy: w.cy ?? 394, z: w.z ?? 1});
  const chips = w.chips.filter(([wd, , src]) => T.has(wd, src, v)).map(([wd, text, src, bg], i, arr) => {
    const t = T.q(wd, src, v);
    const nx = arr[i + 1] ? T.q(arr[i + 1][0], arr[i + 1][2], v) - 0.2 : b;
    return {t, b: Math.min(nx, t + 4.5), text, bg};
  });
  const blurs = (w.blurs ?? []).map(([sa, sb, x, y, bw, bh]) => ({a: at(T, sa, v) - 0.1, b: till(T, sb, v), x, y, w: bw, h: bh}));
  return {v, pill: w.pill, dot: C.y, mini: w.mini, cams, chips, nodes: [], blurs};
};

type ExCard = {logo?: string; n?: string; c?: string; title: string; sub?: string; w: [string, number]; tag?: string};
type Ex = {pill?: string; head: string; keys: [string, number][]; cards: ExCard[]; plain?: {term: string; means: string; n: string; w: [string, number]}; result?: {text: string; w: [string, number]}; row?: boolean; flip?: {from: string; to: string; w: [string, number]}};
/** a short explainer: headline, the steps as cards (logo or icon), an optional plain-English card and result */
const mkEx = (v: V, ex: Ex) => {
  const G: React.FC<GP> = ({a, b, k}) => {
    const l = useL();
    const reel = l.fmt === 'reel';
    const row = ex.row && ex.cards.length <= 2;
    return (
      <Sc a={a} b={b} enter="none">
        <Box gap={28} justify="center">
          {ex.pill && <Pop t={a}><PillTag text={ex.pill} dot={C.y} /></Pop>}
          <HL size={reel ? 66 : 54} text={ex.head} keys={ex.keys.map((_, i) => k[`h${i}`])} />
          {ex.flip && <Row style={{justifyContent: 'center'}}><Pop t={a + 0.2}><Flip t={k.flip} from={ex.flip.from} to={ex.flip.to} size={reel ? 50 : 42} /></Pop></Row>}
          <div style={{display: 'flex', flexDirection: row ? 'row' : 'column', gap: 18 * l.k, alignItems: row ? 'flex-start' : 'stretch'}}>
            {ex.cards.map((c, i) => {
              const t = k[`c${i}`];
              return (
                <Pop key={i} t={t} from={row ? 'u' : 'l'} style={row ? {flex: 1} : undefined}>
                  <div style={{position: 'relative'}}>
                    {c.tag && <div style={{position: 'absolute', right: 14 * l.k, top: -14 * l.k, zIndex: 2, fontWeight: 800, fontSize: 22 * l.k, padding: `${3 * l.k}px ${14 * l.k}px`, borderRadius: 99, background: c.tag === 'NO' ? RED : '#22c55e'}}>{c.tag}</div>}
                    {c.logo ? <ToolCard id={c.logo} t={t} line={c.sub} size={0.82} /> : <GCard n={c.n ?? 'bolt'} c={c.c ?? 'o'} t={t} title={c.title} sub={c.sub} size={0.82} />}
                  </div>
                </Pop>
              );
            })}
          </div>
          {ex.plain && <Pop t={k.plain} from="u"><Plain term={ex.plain.term} means={ex.plain.means} n={ex.plain.n} c="o" t={k.plain} /></Pop>}
          {ex.result && <Pop t={k.result} from="u" style={{alignSelf: 'center'}}><Result text={ex.result.text} /></Pop>}
        </Box>
      </Sc>
    );
  };
  const times = (T: TL) => {
    const o: Times = {};
    ex.keys.forEach(([w, s], i) => (o[`h${i}`] = T.w(w, s, v)));
    ex.cards.forEach((c, i) => (o[`c${i}`] = T.w(c.w[0], c.w[1], v)));
    if (ex.plain) o.plain = T.w(ex.plain.w[0], ex.plain.w[1], v);
    if (ex.result) o.result = T.w(ex.result.w[0], ex.result.w[1], v);
    if (ex.flip) o.flip = T.w(ex.flip.w[0], ex.flip.w[1], v);
    return o;
  };
  return {G, times};
};
const EX = (id: string, v: V, from: number, to: number, enter: Enter, ex: Ex, extra: Partial<Def> = {}): Def => {
  const {G, times} = mkEx(v, ex);
  return {id, v, from, to, enter, G, times, ...extra};
};
const WK = (id: string, v: V, from: number, to: number, enter: Enter, w: Walk, extra: Partial<Def> = {}): Def => ({id, v, from, to, enter, walk: w, ...extra});

const FORM_L = (T: TL): RecCfg => {
  const base = FORM(T);
  if (T.cut !== 'long') return base;
  const A = (s: number) => at(T, s, '2');
  return {
    ...base,
    nodes: [{t: A(144.4), i: 0}],
    cams: [{t: A(144.4), cx: 720, cy: 300, z: 2.3}, {t: A(153.95), cx: 720, cy: 300, z: 2.3}, {t: A(179.4), cx: 720, cy: 330, z: 2.3}],
    chips: [{t: A(145.2), b: A(150.4), text: 'Stairs? How many rooms?'}, ...(base.chips ?? []), {t: A(184.4), b: A(188.3), text: 'Items, bespoke pieces + add-ons'}],
    blurs: [[144.0, 145.0, 365], [145.0, 146.6, 445], [146.6, 149.2, 290], [149.2, 151.2, 185], [151.2, 154.2, 60]].map(([sa, sb, h]) => ({a: A(sa) - 0.1, b: A(sb), x: 410, y: 0, w: 480, h})),
  };
};
const PICK_L = (T: TL): RecCfg => {
  const base = PICK(T);
  if (!T.has('scheduled.', 166.98, '5')) return base;
  const A = (s: number) => at(T, s, '5');
  return {...base, chips: [...(base.chips ?? []), {t: A(161.0), b: A(167.3) + 0.6, text: 'Marked: pickup scheduled ✓'}], cams: [...base.cams, {t: A(160.7), cx: 1700, cy: 394, z: 1.0}]};
};

const LONG_PLAN = (): Def[] => [
  {...SCENES_REF('HOOK'), from: 1.5},
  SCENES_REF('MAP'),
  WK('W1A', '1', 15.0, 26.0, 'zoom', {pill: 'Phase 1 · Lead capture', mini: 0, chips: [['capture.', 'Lead capture = every enquiry saved, automatically', 18.4], ['interested', 'Homeowners & agents fill one form', 21.6]]}, {phase: 0}),
  {...SCENES_REF('TALLY'), phase: undefined},
  EX('STRUCT', '1', 43.5, 52.0, 'r', {head: 'Raw form answers,|*cleaned up* first', keys: [['structure', 46.1]], cards: [
    {logo: 'tally', title: 'Tally', sub: 'raw answers come in', w: ['so', 43.78]},
    {n: 'edit', c: 'b', title: 'Set Field node', sub: 'renames & tidies every field', w: ['structure', 46.1]},
    {n: 'list', c: 'g', title: 'Clean record', sub: 'ready to save in the CRM', w: ['data', 45.5]},
  ]}),
  SCENES_REF('REC1'),
  WK('W1B', '1', 86.5, 93.0, 'r', {pill: 'New lead or existing?', mini: 0, chips: [['if', 'IF node = a yes / no check', 87.6], ['create', 'Not found → create it', 91.6]], blurs: [[88.3, 91.0, 0, 0, 610, 788], [88.3, 91.0, 1230, 0, 628, 788]]}),
  EX('UPD', '1', 102.0, 120.5, 'tilt', {head: 'Already saved?|*Update* it, then stop', keys: [['update', 102.8], ['stop', 117.82]], cards: [
    {logo: 'monday', title: 'Monday.com', sub: 'finds the lead by its item ID', w: ['ID', 103.9]},
    {logo: 'gmail', title: 'Gmail', sub: 'office gets the update', w: ['office.', 114.0]},
    {n: 'x', c: 'r', title: 'No Operation', sub: 'nothing else to do, so it stops', w: ['stop', 117.82]},
  ], result: {text: 'No duplicate leads', w: ['nothing.', 119.4]}}),
  {...SCENES_REF('MAIL1'), from: 131.0, times: (T) => ({...pk(T, '1', [['office', 'office', 137.7], ['reply', 'reply', 140.0]]), styling: T.q('client.', 140.7, '1') + 0.6})},
  WK('W1D', '1', 174.0, 181.0, 'l', {pill: 'Sent to the right team', mini: 0, chips: [['styling', 'Styling · Renovation · Both', 174.6]], from: 700}),
  SCENES_REF('DEMO1'),
  EX('ERR', '1', 392.0, 396.5, 'zoom', {head: 'Errors get *logged*,|never lost', keys: [['logger', 393.7]], row: true, cards: [{n: 'bell', c: 'r', title: 'Error logger', sub: 'catches any step that fails', w: ['error', 393.5]}]}),
  {...SCENES_REF('VISIT'), from: 51.0},
  EX('IDURL', '2', 77.5, 122.0, 'l', {head: 'Every job keeps|its own *ID*', keys: [['ID', 87.7]], cards: [
    {logo: 'gmail', title: 'Gmail', sub: 'quote form link sent to the styling team', w: ['email', 81.9]},
    {n: 'link', c: 'b', title: 'Link + item ID', sub: 'the lead\'s ID rides along in the URL', w: ['ID', 87.7]},
    {n: 'hash', c: 'g', title: 'Hidden field', sub: 'the team never sees it, the system tracks it', w: ['hidden', 117.3]},
  ], plain: {term: 'Hidden field', means: 'a form answer filled in for you, used to track the job', n: 'link', w: ['hidden', 117.3]}}),
  {...SCENES_REF('FORM'), from: 144.0, rec: FORM_L},
  EX('FMT', '2', 195.0, 210.0, 'u', {head: 'Answers *formatted*|for the quote PDF', keys: [['formatting', 197.9]], cards: [
    {logo: 'tally', title: 'Tally', sub: 'quote form submitted', w: ['tally', 195.6]},
    {n: 'chip', c: 'b', title: 'Format data', sub: 'messy answers into clean rows', w: ['formatting', 197.9]},
    {n: 'doc', c: 'o', title: 'Prepare PDF data', sub: 'rooms, items, prices, totals', w: ['PDF', 209.0]},
  ]}),
  EX('JWT', '2', 218.0, 234.0, 'zoom', {head: 'A fresh *token*|for every run', keys: [['token', 230.12]], row: true, cards: [
    {n: 'doc', c: 'o', title: 'PDF Generator API', sub: 'builds the branded quote', w: ['API.', 222.6]},
  ], plain: {term: 'JWT token', means: 'a short-lived pass that lets n8n use the PDF API safely', n: 'bolt', w: ['token', 230.12]}}),
  {...SCENES_REF('PDF'), from: 272.0},
  EX('ATTACH', '2', 307.0, 320.15, 'r', {head: 'The PDF gets *attached*|to the lead', keys: [['column.', 319.8]], cards: [
    {logo: 'monday', title: 'Monday.com', sub: 'no ready-made n8n node for files', w: ['native', 310.34]},
    {n: 'gear', c: 'b', title: 'API + GraphQL', sub: 'n8n talks to Monday.com directly', w: ['API', 311.9]},
    {n: 'doc', c: 'g', title: 'Quote PDF on the lead', sub: 'in the file column', w: ['column.', 319.8]},
  ], plain: {term: 'API', means: 'a direct line between two apps, no clicking needed', n: 'gear', w: ['API', 311.9]}}),
  EX('TASK', '2', 320.2, 330.0, 'tilt', {head: 'A *follow-up task*|for the team', keys: [['followup', 324.72]], row: true, cards: [
    {logo: 'monday', title: 'Monday.com', sub: 'follow-up task created', w: ['task.', 325.0]},
  ]}),
  SCENES_REF('FOLLOW'),
  SCENES_REF('QDEMO'),
  {...SCENES_REF('ACCEPT'), from: 93.5, times: (T) => ({...pk(T, '3', [['button', 'button', 106.8], ['accept', 'accept', 108.2]]), accepted: 9999, twice: 9999})},
  WK('W3A', '3', 119.4, 139.0, 'zoom', {pill: 'The accept flow', mini: 2, chips: [['trigger', 'Webhook = the Accept click starts the flow', 121.9], ['record.', 'Finds the job record', 125.5], ['twice', 'Accepted before? Then stop', 138.4, '#d97706']]}),
  SCENES_REF('INV'),
  EX('REC3', '3', 170.4, 180.0, 'l', {head: 'The record now says|*Accepted*', keys: [['accept', 179.5]], flip: {from: 'Quote Sent', to: 'Accepted ✓', w: ['accept', 179.5]}, cards: [
    {logo: 'airtable', title: 'Airtable', sub: 'date accepted + quote total saved', w: ['date', 175.96]},
  ]}),
  SCENES_REF('CLOSE'),
  SCENES_REF('ADEMO'),
  WK('W3B', '3', 273.9, 294.0, 'r', {pill: 'The live run, step by step', mini: 2, chips: [['invoice.', 'Client exists → invoice created', 285.1], ['event.', 'Follow-up closed · reminder deleted', 287.9], ['form', 'Access form sent ✓', 290.2]], from: 300}),
  SCENES_REF('PACK'),
  SCENES_REF('CRON'),
  SCENES_REF('ONCE'),
  SCENES_REF('UDEMO'),
  WK('W4A', '4', 322.5, 335.0, 'zoom', {pill: 'The upsell workflow', mini: 3, chips: [['trigger.', 'Form sent → this workflow starts', 325.9], ['picked', 'The chosen service is picked up', 333.9]]}),
  EX('PREF', '4', 398.5, 417.5, 'u', {head: 'Picked a date?|It\'s *booked*', keys: [['preferred', 399.3]], row: true, cards: [
    {logo: 'gcal', title: 'Google Calendar', sub: 'date chosen: event + ops email', w: ['calendar', 403.9], tag: 'YES'},
    {logo: 'gmail', title: 'Gmail', sub: 'no date: ops team calls the client', w: ['no', 410.6], tag: 'NO'},
  ]}),
  SCENES_REF('UPS'),
  WK('W5A', '5', 23.8, 30.0, 'wipe', {pill: 'Phase 5 · Pickup & close-out', mini: 4, chips: [['scanner', 'Listing scanner = checks if the house has sold', 24.9]]}, {phase: 4}),
  {...SCENES_REF('SCAN'), phase: undefined},
  WK('W5B', '5', 74.0, 118.5, 'r', {pill: 'Workflow 1 · pickup initiated', mini: 4, chips: [['three', '3 workflows close the job', 91.6], ['hour', 'Runs every hour', 100.0], ['initiated', 'Sold + pickup not started yet', 117.4]], cy: 300}),
  {...SCENES_REF('PICK'), rec: PICK_L},
  WK('W5C', '5', 181.0, 188.0, 'l', {pill: 'Workflow 2 · the crew confirms', mini: 4, chips: [['received', 'Crew gets the job details', 186.0]], from: 0, to: 1400}),
  SCENES_REF('CREW'),
  EX('VALID', '5', 231.5, 266.5, 'tilt', {head: 'Wrong job ID?|*Blocked.*', keys: [['validating', 241.4]], cards: [
    {logo: 'airtable', title: 'Airtable', sub: 'job details fetched by job ID', w: ['fetch', 232.0]},
    {n: 'filter', c: 'g', title: 'IDs match?', sub: 'only real jobs get updated', w: ['validating', 241.4], tag: 'YES'},
    {n: 'bell', c: 'r', title: 'Error alert', sub: '"the job ID does not match"', w: ['error', 262.5], tag: 'NO'},
  ]}),
  WK('W5D', '5', 268.0, 295.5, 'zoom', {pill: 'Workflow 3 · close-out', mini: 4, chips: [['third', 'Pickup confirmed → close the job', 268.8], ['completed.', 'Status → Completed ✓', 294.5]], from: 1000}),
  SCENES_REF('DONE'),
  SCENES_REF('CTA'),
];

/* ================= the scene list: (video, source range) ================= */
const SCENES: Def[] = [
  {id: 'HOOK', v: '1', from: 6.5, to: 12.0, enter: 'none', G: HOOK, times: (T) => pk(T, '1', [['auto', 'automating', 7.8], ['op', 'operational', 10.0], ['sys', 'system', 10.6], ['end', 'end-to-end', 11.2]])},
  {id: 'MAP', v: '5', from: 501.0, to: 508.0, enter: 'zoom', riser: true, G: MAP, times: (T) => ({...pk(T, '5', [['staging', 'staging', 501.7], ['homeowners', 'homeowners', 505.5], ['agents', 'agents', 506.4], ['sale', 'sale', 507.6]]), p0: T.q('property', 501.4, '5'), ...pk(T, '1', [['workflow', 'workflow', 13.3]])})},
  {id: 'TALLY', v: '1', from: 33.0, to: 42.2, enter: 'wipe', phase: 0, G: TALLY, times: (T) => pk(T, '1', [['tally', 'tally', 34.1], ['form', 'form', 41.5], ['sub', 'submitted', 41.8]])},
  {id: 'REC1', v: '1', from: 64.0, to: 86.5, enter: 'zoom', rec: REC1},
  {id: 'MAIL1', v: '1', from: 136.0, to: 159.0, enter: 'l', G: MAIL1, times: (T) => pk(T, '1', [['office', 'office', 137.7], ['reply', 'reply', 140.0], ['styling', 'styling', 157.9]])},
  {id: 'DEMO1', v: '1', from: 270.0, to: 285.0, enter: 'r', rec: DEMO1, look: 'tilt'},
  {id: 'VISIT', v: '2', from: 55.0, to: 59.0, enter: 'r', phase: 1, riser: true, G: VISIT, times: (T) => pk(T, '2', [['team', 'team', 56.1], ['apartment', 'apartment', 57.3], ['bedroom', 'bedroom,', 58.2]])},
  {id: 'FORM', v: '2', from: 153.5, to: 157.5, enter: 'zoom', rec: FORM},
  {id: 'PDF', v: '2', from: 215.0, to: 297.0, enter: 'tilt', G: PDF, times: (T) => pk(T, '2', [['pdf', 'PDF.', 217.3], ['email', 'email', 273.3], ['status', 'status', 295.4], ['sent', 'sent.', 295.8]])},
  {id: 'FOLLOW', v: '2', from: 343.0, to: 367.0, enter: 'zoom', G: FOLLOW, times: (T) => pk(T, '2', [['event', 'event', 345.0], ['h24', '24', 347.1], ['h48', '48', 348.1], ['calendar', 'calendar.', 366.0]])},
  {id: 'QDEMO', v: '2', from: 482.5, to: 502.5, enter: 'l', rec: QDEMO},
  {id: 'ACCEPT', v: '3', from: 105.5, to: 139.0, enter: 'u', phase: 2, riser: true, G: ACCEPT, times: (T) => pk(T, '3', [['button', 'button', 106.8], ['accept', 'accept', 108.2], ['accepted', 'accepted', 136.8], ['twice', 'twice', 138.2]])},
  {id: 'INV', v: '3', from: 163.5, to: 167.0, enter: 'zoom', G: INV, times: (T) => pk(T, '3', [['ninja', 'Ninja', 164.2], ['client', 'client', 165.4], ['invoice', 'invoice', 165.9]])},
  {id: 'CLOSE', v: '3', from: 193.0, to: 199.5, enter: 'l', G: CLOSE, times: (T) => pk(T, '3', [['delete', 'delete', 193.9], ['event', 'event', 194.3], ['form', 'form', 197.8], ['agent', 'agent.', 198.7]])},
  {id: 'ADEMO', v: '3', from: 260.5, to: 273.5, enter: 'r', rec: ADEMO, look: 'tilt'},
  {id: 'PACK', v: '3', from: 428.0, to: 451.5, enter: 'r', G: PACK, times: (T) => pk(T, '3', [['packing', 'packing', 429.7], ['event', 'event', 447.7], ['install', 'installation', 450.6]])},
  {id: 'CRON', v: '4', from: 97.5, to: 118.5, enter: 'tilt', phase: 3, riser: true, G: CRON, times: (T) => pk(T, '4', [['trigger', 'trigger', 98.2], ['h24', '24', 106.7], ['congrats', 'congratulate', 109.7], ['campaign', 'campaign', 117.8]])},
  {id: 'ONCE', v: '4', from: 165.3, to: 185.3, enter: 'zoom', G: ONCE, times: (T) => pk(T, '4', [['keep', 'keep', 166.4], ['again', 'again.', 184.7]])},
  {id: 'UDEMO', v: '4', from: 281.5, to: 285.5, enter: 'l', rec: UDEMO},
  {id: 'UPS', v: '4', from: 509.5, to: 537.0, enter: 'r', rec: UPS, look: 'tilt'},
  {id: 'SCAN', v: '5', from: 38.0, to: 63.5, enter: 'wipe', phase: 4, riser: true, G: SCAN, times: (T) => pk(T, '5', [['scanner', 'scanner,', 38.8], ['listing', 'listing', 41.4], ['sold', 'sold.', 58.1], ['update', 'update', 61.7]])},
  {id: 'PICK', v: '5', from: 134.0, to: 147.5, enter: 'zoom', rec: PICK},
  {id: 'CREW', v: '5', from: 199.5, to: 242.5, enter: 'l', G: CREW, times: (T) => pk(T, '5', [['truck', 'truck', 200.2], ['confirmed', 'confirmed', 200.4], ['furniture', 'furniture', 201.6], ['validating', 'validating', 241.4]])},
  {id: 'DONE', v: '5', from: 455.0, to: 472.0, enter: 'zoom', riser: true, G: DONE, times: (T) => pk(T, '5', [['officially', 'officially', 456.1], ['status', 'status', 470.5], ['completed', 'completed.', 471.2]])},
  {id: 'CTA', v: '5', from: 516.5, to: 525.5, enter: 'zoom', G: CTA, times: (T) => pk(T, '5', [['comment', 'comment', 520.0], ['dm', 'DM', 520.8], ['build', 'build', 524.0]])},
];

const SCENES_REF = (id: string) => SCENES.find((d) => d.id === id)!;
let LONG: Def[] | null = null;
const AD_PLAN = (): Def[] => ['HOOK', 'MAP', 'MAIL1', 'PDF', 'ACCEPT', 'INV', 'PACK', 'CRON', 'SCAN', 'PICK', 'DONE', 'CTA'].map((id) => {
  const d = SCENES_REF(id);
  if (id === 'MAIL1') return {...d, phase: 0};
  if (id === 'PDF') return {...d, phase: 1};
  if (id === 'ACCEPT') return {...d, times: (T: TL) => ({...d.times!(T), accepted: 9999, twice: 9999})};
  return d;
});
let AD: Def[] | null = null;
export const TAIL = 2.6;
type Built = {T: TL; scenes: {d: Def; a: number; b: number; k: Times}[]; dur: number; starts: number[]; done: number; barFrom: number};
const cache: Partial<Record<Cut, Built>> = {};
export const build = (cut: Cut): Built => {
  if (cache[cut]) return cache[cut]!;
  const T = new TL(cut);
  const list = cut === 'long' ? (LONG ??= LONG_PLAN()) : cut === 'ad' ? (AD ??= AD_PLAN()) : SCENES;
  const inc = list.map((d) => {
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
  const starts = [0, 1, 2, 3, 4].map((p) => scenes.find((s) => s.d.phase === p)!.a);
  const done = scenes.find((s) => s.d.id === 'DONE')!.a;
  cache[cut] = {T, scenes, dur, starts, done, barFrom: starts[0]};
  return cache[cut]!;
};
export const psDuration = (cut: Cut) => build(cut).dur;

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
  const t = f / FPS;
  const cfg = d.walk ? walkCfg(T, d.v, d.walk, a, b) : d.rec!(T);
  let lit = 0;
  for (const n of cfg.nodes ?? []) if (t >= n.t) lit = n.i;
  const mini = cfg.mini !== undefined && f >= F(a) && f < F(b) + 6 ? <MiniFlow nodes={FLOW[cfg.mini]} lit={lit} /> : null;
  if (d.look === 'tilt') {
    const p = easeOut((f - F(a)) / 24);
    return <><AbsoluteFill style={{transform: `perspective(2000px) rotateY(${lerp(-12, -3, p)}deg) rotateX(${lerp(5, 1.5, p)}deg)`}}><Rec a={a} b={b} enter={d.enter} cfg={cfg} /></AbsoluteFill>{mini}</>;
  }
  return <><Rec a={a} b={b} enter={d.enter} cfg={cfg} />{mini}</>;
};

const EnvG: React.FC<{G: React.FC<GP>; a: number; b: number; k: Times; caps: boolean; noCaps?: boolean}> = ({G, a, b, k, caps, noCaps}) => {
  const f = useCurrentFrame();
  if (f < F(a) - 1 || f > F(b) + 9) return null;
  return (
    <>
      <G a={a} b={b} k={k} />
      {caps && !noCaps && f < F(b) && <Caps a={a} b={b} />}
    </>
  );
};

export const PS: React.FC<{cut: Cut; fmt: 'reel' | 'feed'; capsAll: boolean}> = ({cut, fmt, capsAll}) => {
  const {T, scenes, dur, starts, done, barFrom} = build(cut);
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
            {d.rec || d.walk ? <RecScene a={a} b={b} d={d} T={T} /> : d.G ? <EnvG G={d.G} a={a} b={b} k={k} caps={capsAll} noCaps={d.id === 'CTA'} /> : null}
          </React.Fragment>
        ))}
        <BadgeL />
        <PhaseBar starts={starts} end={done} from={barFrom} />
        <Progress dur={dur} />
        <Audio src={staticFile(`media/ps_vo_${cut}.wav`)} />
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
        {cta && <Sequence from={F(cta.k.dm)} durationInFrames={40}><Audio src={staticFile('sfx/slap.wav')} volume={0.4} /></Sequence>}
      </AbsoluteFill>
    </EnvCtx.Provider>
  );
};
