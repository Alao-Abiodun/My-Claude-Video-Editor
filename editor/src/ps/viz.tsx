/** Visual kit for the Property Staging video: dark grid + glowing line icons (new reference) on the purple/orange brand. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, GradText, FPS} from '../kit';
import {F, clamp, easeOut, lerp, useL} from './engine';

export const GC: Record<string, string> = {o: '#ffb020', g: '#4ade80', p: '#b794ff', b: '#60a5fa', r: '#f87171', w: '#ffffff', y: '#ffd23f'};
const P: Record<string, React.ReactNode> = {
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />,
  doc: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M8 13h8M8 17h5" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  chip: <><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /><path d="M10 14l1-4h2l1 4M10.5 12.5h3" /></>,
  db: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
  bell: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  truck: <><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  inbox: <><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  x: <><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6M15 9l-6 6" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></>,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  split: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  hash: <path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />,
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  book: <path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z" />,
  filter: <path d="M3 4h18l-7 8v6l-4 2v-8z" />,
  send: <><path d="m22 2-7 20-4-9-9-4z" /><path d="M22 2 11 13" /></>,
  brain: <path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z" />,
  cal: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  dollar: <path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />,
  link: <><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" /><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" /></>,
  loop: <><path d="m17 2 4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15" /><path d="m7 22-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" /></>,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  edit: <><path d="M4 20h4l10-10-4-4L4 16z" /><path d="m13 7 4 4" /></>,
  slack: <><rect x="3" y="10" width="8" height="3" rx="1.5" /><rect x="13" y="11" width="8" height="3" rx="1.5" /><rect x="10" y="3" width="3" height="8" rx="1.5" /><rect x="11" y="13" width="3" height="8" rx="1.5" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  calSchedule: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};
/** glowing line icon on a dark rounded tile (reference look) */
export const GI: React.FC<{n: string; c?: string; size: number; t?: number; dim?: boolean; style?: React.CSSProperties}> = ({n, c = 'o', size, t, dim, style}) => {
  const f = useCurrentFrame();
  const col = GC[c] ?? c;
  const on = t === undefined ? 1 : easeOut((f - F(t)) / 7);
  const glow = dim ? 0 : 0.35 + 0.65 * on;
  const pulse = t !== undefined && f >= F(t) && f < F(t) + 14 ? Math.sin(((f - F(t)) / 14) * Math.PI) : 0;
  return (
    <div style={{width: size, height: size, flex: 'none', borderRadius: size * 0.27, display: 'grid', placeItems: 'center', background: 'linear-gradient(160deg,#2b2950,#15132e)', border: '2px solid rgba(255,255,255,.14)',
      boxShadow: `0 0 ${size * 0.45 * glow}px ${col}${Math.round(glow * 110).toString(16).padStart(2, '0')}, inset 0 2px 0 rgba(255,255,255,.12), 0 ${size * 0.12}px ${size * 0.3}px rgba(0,0,0,.45)`,
      transform: `scale(${1 + 0.12 * pulse})`, opacity: dim ? 0.4 : 1, ...style}}>
      <svg viewBox="0 0 24 24" width={size * 0.56} height={size * 0.56} fill="none" stroke={dim ? 'rgba(255,255,255,.5)' : col} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{filter: dim ? undefined : `drop-shadow(0 0 ${size * 0.08}px ${col})`}}>{P[n]}</svg>
    </div>
  );
};

/** background: navy -> purple gradient, faint grid (new reference), warm glow, slow drift */
export const GridBg: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const l = useL();
  const drift = Math.sin(t * 0.3) * 40;
  const g = 90;
  return (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(165deg,#0a0c2c 0%,#16114a 55%,#2c1666 100%)'}}>
      <div style={{position: 'absolute', inset: -g, transform: `translate(${(t * 6) % g}px, ${(t * 4) % g}px)`, backgroundImage: 'linear-gradient(rgba(255,255,255,.05) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.05) 2px,transparent 2px)', backgroundSize: `${g}px ${g}px`,
        WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 45%,#000 30%,transparent 100%)', maskImage: 'radial-gradient(ellipse 80% 70% at 50% 45%,#000 30%,transparent 100%)'}} />
      <div style={{position: 'absolute', left: -300 + drift, bottom: -l.H * 0.25, width: 1500, height: 1100, borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(255,122,40,.36),rgba(255,90,40,.1) 55%,transparent)'}} />
      <div style={{position: 'absolute', right: -360, top: -420, width: 1200, height: 1000, borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(139,92,246,.3),transparent)'}} />
    </div>
  );
};

/** icons joined by lines that draw themselves; a glowing dot travels along each line once it is drawn */
export type NNode = {n: string; c: string; x: number; y: number; label?: string; t: number};
export type NWire = {a: number; b: number; t: number; dur?: number};
export const Net: React.FC<{w: number; h: number; nodes: NNode[]; wires: NWire[]; size: number; elbow?: boolean}> = ({w, h, nodes, wires, size, elbow}) => {
  const f = useCurrentFrame();
  const l = useL();
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {wires.map((wr, i) => {
          const A = nodes[wr.a], B = nodes[wr.b];
          const p = easeOut((f - F(wr.t)) / ((wr.dur ?? 0.45) * FPS));
          if (f < F(wr.t)) return null;
          const x1 = A.x * w, y1 = A.y * h, x2 = B.x * w, y2 = B.y * h;
          const d = elbow ? `M${x1} ${y1} V${(y1 + y2) / 2} H${x2} V${y2}` : `M${x1} ${y1} L${x2} ${y2}`;
          const len = elbow ? Math.abs(y2 - y1) + Math.abs(x2 - x1) : Math.hypot(x2 - x1, y2 - y1);
          const k = ((f - F(wr.t)) / FPS / 1.1) % 1;
          // dot position along the path
          let dx = x1, dy = y1;
          if (elbow) {
            const segs = [[x1, y1, x1, (y1 + y2) / 2], [x1, (y1 + y2) / 2, x2, (y1 + y2) / 2], [x2, (y1 + y2) / 2, x2, y2]];
            let rem = k * len;
            for (const [a1, b1, a2, b2] of segs) { const sl = Math.hypot(a2 - a1, b2 - b1); if (rem <= sl) { dx = a1 + ((a2 - a1) * rem) / (sl || 1); dy = b1 + ((b2 - b1) * rem) / (sl || 1); break; } rem -= sl; dx = a2; dy = b2; }
          } else { dx = lerp(x1, x2, k); dy = lerp(y1, y2, k); }
          return (
            <g key={i}>
              <path d={d} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth={6 * l.k} strokeLinecap="round" />
              <path d={d} fill="none" stroke="url(#ng)" strokeWidth={6 * l.k} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} style={{filter: 'drop-shadow(0 0 8px #ff6a1a)'}} />
              {p >= 1 && <circle cx={dx} cy={dy} r={10 * l.k} fill="#ffd23f" style={{filter: 'drop-shadow(0 0 10px #ff6a1a)'}} />}
            </g>
          );
        })}
        <defs><linearGradient id="ng" x1="0" x2="1"><stop offset="0" stopColor="#ffd23f" /><stop offset="1" stopColor="#ff6a1a" /></linearGradient></defs>
      </svg>
      {nodes.map((nd, i) => {
        const p = easeOut((f - F(nd.t)) / 7);
        return (
          <div key={i} style={{position: 'absolute', left: nd.x * w - size / 2, top: nd.y * h - size / 2, width: size, opacity: f >= F(nd.t) ? 1 : 0, transform: `scale(${0.6 + 0.4 * p})`}}>
            <GI n={nd.n} c={nd.c} size={size} t={nd.t} />
            {nd.label && <div style={{position: 'absolute', top: size + 12 * l.k, left: -size, width: size * 3, textAlign: 'center', fontWeight: 600, fontSize: 30 * l.k, color: '#ecebff', lineHeight: 1.15}}>{nd.label}</div>}
          </div>
        );
      })}
    </div>
  );
};

/** frosted card with a glowing icon */
export const GCard: React.FC<{n: string; c: string; title: React.ReactNode; sub?: React.ReactNode; t?: number; style?: React.CSSProperties; size?: number}> = ({n, c, title, sub, t, style, size = 1}) => {
  const l = useL();
  const k = l.k * size;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 24 * k, padding: `${22 * k}px ${28 * k}px`, borderRadius: 28 * k, background: 'rgba(255,255,255,.075)', border: '2px solid rgba(255,255,255,.16)', boxShadow: '0 20px 50px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.1)', backdropFilter: 'blur(10px)', ...style}}>
      <GI n={n} c={c} size={84 * k} t={t} />
      <div>
        <div style={{fontWeight: 800, fontSize: 40 * k, color: '#fff', lineHeight: 1.12}}>{title}</div>
        {sub && <div style={{fontWeight: 400, fontSize: 28 * k, color: 'rgba(255,255,255,.8)', marginTop: 4, lineHeight: 1.25}}>{sub}</div>}
      </div>
    </div>
  );
};

/** "jargon -> what it means for the business" card */
export const Plain: React.FC<{term: string; means: string; n: string; c?: string; t: number}> = ({term, means, n, c = 'g', t}) => {
  const l = useL();
  return (
    <GCard n={n} c={c} t={t} title={<span>{term} <span style={{opacity: 0.55, fontWeight: 600}}>=</span></span>} sub={<span style={{fontSize: 32 * l.k, fontWeight: 600, color: '#fff'}}>{means}</span>} style={{background: 'rgba(16,12,44,.86)', borderColor: GC[c]}} />
  );
};

/** business-result chips (green, tick) */
export const Result: React.FC<{text: string}> = ({text}) => {
  const l = useL();
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, fontWeight: 700, fontSize: 32 * l.k, color: '#eafff1', padding: `${12 * l.k}px ${26 * l.k}px`, borderRadius: 99, background: 'rgba(34,197,94,.22)', border: '2px solid #22c55e', boxShadow: '0 0 26px rgba(34,197,94,.45)', whiteSpace: 'nowrap'}}>
      <span style={{color: '#4ade80'}}>✓</span>{text}
    </div>
  );
};

/** phone mockup of the live chat; bubbles appear at their times; bot text types out */
export type Bub = {who: 'me' | 'bot'; text: string; t: number; tone?: 'bad' | 'good'; type?: number};
export const Phone: React.FC<{w: number; h: number; title: string; bubs: Bub[]; stampT?: number}> = ({w, h, title, bubs, stampT}) => {
  const f = useCurrentFrame();
  const l = useL();
  const fs = 30 * l.k * (w / (520 * l.k));
  const shown = bubs.filter((b) => f >= F(b.t));
  return (
    <div style={{width: w, height: h, borderRadius: w * 0.11, background: '#f5f5fa', border: `${w * 0.028}px solid #1f1f33`, boxShadow: '0 40px 90px rgba(0,0,0,.55), 0 0 0 2px rgba(255,255,255,.12)', position: 'relative', overflow: 'hidden'}}>
      <div style={{height: w * 0.17, background: '#2d3e50', color: '#fff', display: 'flex', alignItems: 'center', gap: 14, padding: `0 ${w * 0.06}px`, fontWeight: 700, fontSize: fs * 0.95}}>
        <div style={{width: w * 0.08, height: w * 0.08, borderRadius: '50%', background: 'linear-gradient(135deg,#ffd23f,#ff6a1a)'}} />{title}
        <span style={{marginLeft: 'auto', width: 12, height: 12, borderRadius: 6, background: '#4ade80'}} />
      </div>
      <div style={{position: 'absolute', left: w * 0.05, right: w * 0.05, bottom: w * 0.2, display: 'flex', flexDirection: 'column', gap: w * 0.03}}>
        {shown.map((b, i) => {
          const p = easeOut((f - F(b.t)) / 6);
          const chars = b.type ? Math.floor(clamp((f - F(b.t)) / (b.type * FPS)) * b.text.length) : b.text.length;
          const bg = b.tone === 'bad' ? '#fee2e2' : b.tone === 'good' ? '#dcfce7' : b.who === 'me' ? '#2d3e50' : '#e7e7f1';
          const col = b.tone === 'bad' ? '#991b1b' : b.tone === 'good' ? '#14532d' : b.who === 'me' ? '#fff' : '#1a1030';
          return (
            <div key={i} style={{alignSelf: b.who === 'me' ? 'flex-end' : 'flex-start', maxWidth: '86%', background: bg, color: col, fontSize: fs, lineHeight: 1.3, fontWeight: 500, padding: `${fs * 0.55}px ${fs * 0.75}px`, borderRadius: fs * 0.9,
              border: b.tone === 'bad' ? '3px solid #ef4444' : b.tone === 'good' ? '3px solid #22c55e' : undefined, opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${0.92 + 0.08 * p})`, transformOrigin: b.who === 'me' ? 'right bottom' : 'left bottom'}}>
              {b.text.slice(0, chars)}{chars < b.text.length && <span style={{opacity: 0.5}}>▍</span>}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: w * 0.05, right: w * 0.05, bottom: w * 0.05, height: w * 0.11, borderRadius: 99, border: '2px solid #c9c9da', color: '#9a98b0', fontSize: fs * 0.8, display: 'flex', alignItems: 'center', paddingLeft: w * 0.05}}>Write a message…</div>
      {stampT !== undefined && f >= F(stampT) && (
        <div style={{position: 'absolute', right: w * 0.06, top: h * 0.42, border: `${w * 0.016}px solid #ef4444`, color: '#ef4444', fontWeight: 900, fontSize: fs * 1.8, padding: `0 ${fs * 0.4}px`, borderRadius: 14, background: 'rgba(255,255,255,.92)',
          transform: `rotate(-12deg) scale(${1.8 - 0.8 * easeOut((f - F(stampT)) / 5)})`, opacity: easeOut((f - F(stampT)) / 3)}}>WRONG</div>
      )}
    </div>
  );
};

/** Slack-style alert card sliding in from the right */
export const Alert: React.FC<{t: number; title: string; body: string; c?: string; w: number}> = ({t, title, body, c = '#ef4444', w}) => {
  const f = useCurrentFrame();
  const l = useL();
  const p = easeOut((f - F(t)) / 8);
  if (f < F(t)) return null;
  return (
    <div style={{width: w, transform: `translateX(${(1 - p) * 260}px)`, opacity: p, background: '#1c1a34', border: '2px solid rgba(255,255,255,.16)', borderLeft: `14px solid ${c}`, borderRadius: 26 * l.k, padding: `${24 * l.k}px ${28 * l.k}px`, boxShadow: `0 30px 70px rgba(0,0,0,.5), 0 0 40px ${c}55`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8}}>
        <GI n="slack" c={c === '#ef4444' ? 'r' : 'g'} size={58 * l.k} />
        <div style={{fontWeight: 800, fontSize: 34 * l.k, color: '#fff'}}>{title}</div>
      </div>
      <div style={{fontSize: 29 * l.k, color: 'rgba(255,255,255,.85)', lineHeight: 1.3}}>{body}</div>
    </div>
  );
};

/* ---------------- the flow map, redrawn and stacked top-to-bottom ---------------- */
export type MBox = {id: string; title: string; sub?: string; tone?: 'r' | 'b' | 'g' | 'p' | 'w'};
export const TONE: Record<string, [string, string]> = {r: ['#f87171', 'rgba(248,113,113,.12)'], b: ['#60a5fa', 'rgba(96,165,250,.1)'], g: ['#4ade80', 'rgba(74,222,128,.1)'], p: ['#b794ff', 'rgba(183,148,255,.13)'], w: ['rgba(255,255,255,.5)', 'rgba(255,255,255,.06)']};
/** one map section: header + boxes in a vertical chain; each box draws in at its time, `hot` box glows, a data dot rides the arrows */
export const MapCol: React.FC<{head: string; boxes: (MBox & {t: number})[]; hot?: string; w: number; fork?: {left: MBox & {t: number}; right: MBox & {t: number}; hot?: 'l' | 'r'}; dotT?: number; size?: number}> = ({head, boxes, hot, w, fork, dotT, size = 1}) => {
  const f = useCurrentFrame();
  const l = useL();
  const k = l.k * size;
  const bh = 104 * k, gap = 56 * k;
  const vis = (t: number) => f >= F(t);
  const n = boxes.length;
  // the dot travels down the chain once all boxes are drawn
  const dotK = dotT !== undefined && f >= F(dotT) ? ((f - F(dotT)) / FPS / (0.55 * n)) % 1 : -1;
  return (
    <div style={{width: w}}>
      <div style={{fontWeight: 800, fontSize: 30 * k, color: '#b9b2ff', letterSpacing: '.02em', marginBottom: 18 * k, opacity: boxes.length && vis(boxes[0].t - 0.3) ? 1 : 0.4}}>{head}</div>
      <div style={{position: 'relative'}}>
        {boxes.map((b, i) => {
          const p = easeOut((f - F(b.t)) / 8);
          const [bc, bg] = TONE[b.tone ?? 'b'];
          const isHot = hot === b.id;
          return (
            <React.Fragment key={b.id}>
              {i > 0 && (
                <div style={{height: gap, display: 'flex', justifyContent: 'center'}}>
                  <div style={{width: 6 * k, height: `${100 * easeOut((f - F(b.t) + 4) / 8)}%`, background: vis(b.t) ? C.grad : 'transparent', borderRadius: 3, boxShadow: '0 0 12px #ff6a1a'}} />
                </div>
              )}
              <div style={{height: bh, borderRadius: 22 * k, border: `3px solid ${isHot ? '#ffb020' : bc}`, background: isHot ? 'rgba(255,160,40,.16)' : bg, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: `0 ${20 * k}px`,
                opacity: vis(b.t) ? p : 0.12, transform: `scale(${0.9 + 0.1 * (vis(b.t) ? p : 1)})`, boxShadow: isHot ? '0 0 50px rgba(255,150,40,.6)' : vis(b.t) ? `0 0 26px ${bc}44` : undefined}}>
                <div style={{fontWeight: 700, fontSize: 34 * k, color: '#fff', lineHeight: 1.12}}>{b.title}</div>
                {b.sub && <div style={{fontWeight: 400, fontSize: 25 * k, color: 'rgba(255,255,255,.75)', lineHeight: 1.15}}>{b.sub}</div>}
              </div>
            </React.Fragment>
          );
        })}
        {dotK >= 0 && (() => {
          const y = dotK * ((n - 1) * (bh + gap)) + bh / 2;
          return <div style={{position: 'absolute', left: w / 2 - 16 * k, top: y - 16 * k, width: 32 * k, height: 32 * k, borderRadius: '50%', background: '#ffd23f', boxShadow: '0 0 30px #ff6a1a, 0 0 8px #fff'}} />;
        })()}
        {fork && (
          <div style={{display: 'flex', gap: 24 * k, marginTop: gap}}>
            {(['left', 'right'] as const).map((side) => {
              const b = fork[side];
              const p = easeOut((f - F(b.t)) / 8);
              const [bc, bg] = TONE[b.tone ?? 'b'];
              const isHot = fork.hot === (side === 'left' ? 'l' : 'r');
              return (
                <div key={side} style={{flex: 1, minHeight: bh, borderRadius: 22 * k, border: `3px solid ${bc}`, background: bg, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: `${12 * k}px`,
                  opacity: vis(b.t) ? p : 0.12, boxShadow: isHot ? `0 0 60px ${bc}` : undefined, transform: `scale(${isHot ? 1.04 : 1})`}}>
                  <div style={{fontWeight: 700, fontSize: 31 * k, color: '#fff', lineHeight: 1.12}}>{b.title}</div>
                  {b.sub && <div style={{fontWeight: 400, fontSize: 24 * k, color: 'rgba(255,255,255,.78)'}}>{b.sub}</div>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/** small "you are here" map in the corner during the build */
export const Mini: React.FC<{on: number; done?: number[]}> = ({on, done = []}) => {
  const l = useL();
  const lab = ['Problem', 'Indexing', 'Retrieval', 'Agent'];
  const k = l.k;
  return (
    <div style={{position: 'absolute', left: l.rec.left + l.rec.w - 316 * k, top: l.rec.top + l.rec.h - 96 * k, width: 300 * k, padding: `${12 * k}px ${16 * k}px`, borderRadius: 18 * k, background: 'rgba(10,8,30,.78)', border: '2px solid rgba(255,255,255,.18)', zIndex: 41}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 20 * k, fontWeight: 700, color: '#ffd23f', marginBottom: 8 * k}}><span>You are here</span><span style={{color: '#fff'}}>{lab[on]}</span></div>
      <div style={{display: 'flex', gap: 8 * k}}>
        {lab.map((_, i) => (
          <div key={i} style={{flex: 1, height: 16 * k, borderRadius: 6, background: i === on ? C.grad : done.includes(i) ? '#4ade80' : 'rgba(255,255,255,.18)', boxShadow: i === on ? '0 0 16px #ff6a1a' : undefined}} />
        ))}
      </div>
    </div>
  );
};

export {GradText};

/* ---------------- Property Staging additions ---------------- */
import {Img, staticFile} from 'remotion';
export const LOGO: Record<string, string> = {n8n: 'logos/n8n.svg', tally: 'logos/tally.png', monday: 'logos/monday.svg', airtable: 'logos/airtable.svg', gmail: 'logos/gmail.svg', gcal: 'logos/gcal.svg', ninja: 'logos/invoiceninja.svg', webhook: 'logos/webhook.svg'};
export const TOOL: Record<string, [string, string]> = {n8n: ['n8n', 'runs every step'], tally: ['Tally', 'the form clients fill in'], monday: ['Monday.com', 'the CRM: every lead saved'], airtable: ['Airtable', 'the job database'], gmail: ['Gmail', 'sends every email'], gcal: ['Google Calendar', 'books the reminders'], ninja: ['Invoice Ninja', 'creates the invoice'], webhook: ['Webhook', 'a click starts the flow']};
/** official logo on a white app tile with a brand glow (logo itself untouched) */
export const Logo: React.FC<{id: string; size: number; t?: number; glow?: string; dim?: boolean}> = ({id, size, t, glow = '#ffb020', dim}) => {
  const f = useCurrentFrame();
  const on = t === undefined ? 1 : easeOut((f - F(t)) / 7);
  const pulse = t !== undefined && f >= F(t) && f < F(t) + 14 ? Math.sin(((f - F(t)) / 14) * Math.PI) : 0;
  const dark = id === 'tally';
  return (
    <div style={{width: size, height: size, flex: 'none', borderRadius: size * 0.26, background: dark ? '#232323' : '#fff', display: 'grid', placeItems: 'center', overflow: 'hidden',
      boxShadow: dim ? '0 8px 20px rgba(0,0,0,.4)' : `0 0 ${size * 0.5 * on}px ${glow}aa, 0 0 0 ${3 * on}px ${glow}, 0 ${size * 0.1}px ${size * 0.25}px rgba(0,0,0,.45)`, opacity: dim ? 0.35 : 1, transform: `scale(${1 + 0.12 * pulse})`}}>
      <Img src={staticFile(LOGO[id])} style={{width: dark ? '100%' : '64%', height: dark ? '100%' : '64%', objectFit: 'contain'}} />
    </div>
  );
};
/** tool logo + name + one line on what it does */
export const ToolCard: React.FC<{id: string; t?: number; size?: number; line?: string; style?: React.CSSProperties}> = ({id, t, size = 1, line, style}) => {
  const l = useL();
  const k = l.k * size;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 22 * k, padding: `${18 * k}px ${26 * k}px`, borderRadius: 26 * k, background: 'rgba(255,255,255,.075)', border: '2px solid rgba(255,255,255,.16)', boxShadow: '0 20px 50px rgba(0,0,0,.35)', backdropFilter: 'blur(10px)', ...style}}>
      <Logo id={id} size={84 * k} t={t} />
      <div>
        <div style={{fontWeight: 800, fontSize: 38 * k, color: '#fff', lineHeight: 1.1}}>{TOOL[id][0]}</div>
        <div style={{fontWeight: 400, fontSize: 27 * k, color: 'rgba(255,255,255,.82)', lineHeight: 1.2}}>{line ?? TOOL[id][1]}</div>
      </div>
    </div>
  );
};
/** phone with an inbox: emails slide in at their times */
export type Mail = {from: string; subj: string; body?: string; t: number; tag?: string; tc?: string; buttons?: [string, string, number?]};
export const MailPhone: React.FC<{w: number; h: number; mails: Mail[]; title?: string}> = ({w, h, mails, title = 'Inbox'}) => {
  const f = useCurrentFrame();
  const l = useL();
  const fs = 28 * l.k * (w / (480 * l.k));
  return (
    <div style={{width: w, height: h, borderRadius: w * 0.11, background: '#f4f4f9', border: `${w * 0.028}px solid #1f1f33`, boxShadow: '0 40px 90px rgba(0,0,0,.55), 0 0 0 2px rgba(255,255,255,.12)', position: 'relative', overflow: 'hidden'}}>
      <div style={{height: w * 0.16, background: '#fff', borderBottom: '2px solid #e5e5ef', display: 'flex', alignItems: 'center', gap: 14, padding: `0 ${w * 0.06}px`, fontWeight: 700, fontSize: fs, color: '#1a1030'}}>
        <Img src={staticFile(LOGO.gmail)} style={{width: w * 0.09}} />{title}
      </div>
      <div style={{padding: w * 0.04, display: 'flex', flexDirection: 'column', gap: w * 0.03}}>
        {[...mails].filter((m) => f >= F(m.t)).reverse().map((m, i) => {
          const p = easeOut((f - F(m.t)) / 7);
          return (
            <div key={m.subj} style={{background: '#fff', borderRadius: fs * 0.7, padding: `${fs * 0.55}px ${fs * 0.7}px`, boxShadow: i === 0 ? '0 10px 30px rgba(80,60,200,.25)' : '0 2px 8px rgba(0,0,0,.06)', border: i === 0 ? '2px solid #ffb020' : '2px solid transparent', opacity: p, transform: `translateY(${(1 - p) * -40}px)`}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8}}>
                <div style={{fontWeight: 800, fontSize: fs * 0.82, color: '#1a1030'}}>{m.from}</div>
                {m.tag && <div style={{fontSize: fs * 0.62, fontWeight: 700, color: '#fff', background: m.tc ?? '#6d28d9', padding: '2px 12px', borderRadius: 99, whiteSpace: 'nowrap'}}>{m.tag}</div>}
              </div>
              <div style={{fontWeight: 600, fontSize: fs * 0.78, color: '#2a2440', marginTop: 2}}>{m.subj}</div>
              {m.body && <div style={{fontSize: fs * 0.68, color: '#6b6880', marginTop: 2, lineHeight: 1.3}}>{m.body}</div>}
              {m.buttons && (
                <div style={{display: 'flex', gap: 10, marginTop: fs * 0.4}}>
                  <div style={{background: '#16a34a', color: '#fff', fontWeight: 800, fontSize: fs * 0.7, padding: `${fs * 0.25}px ${fs * 0.6}px`, borderRadius: 10, transform: m.buttons[2] !== undefined && f >= F(m.buttons[2]) ? `scale(${1 + 0.15 * Math.sin(clamp((f - F(m.buttons[2])) / 8) * Math.PI)})` : undefined, boxShadow: m.buttons[2] !== undefined && f >= F(m.buttons[2]) ? '0 0 0 4px #ffd23f, 0 0 26px #ffb020' : undefined}}>{m.buttons[0]}</div>
                  <div style={{background: '#dc2626', color: '#fff', fontWeight: 800, fontSize: fs * 0.7, padding: `${fs * 0.25}px ${fs * 0.6}px`, borderRadius: 10, opacity: m.buttons[2] !== undefined && f >= F(m.buttons[2]) ? 0.4 : 1}}>{m.buttons[1]}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
/** the 5 phases */
export const PHASES = ['Lead', 'Quote', 'Book', 'Monitor', 'Close'];
export const PICON = ['user', 'doc', 'check', 'clock', 'truck'];
/** "you are here": the 5-phase progress map under the badge */
export const PhaseBar: React.FC<{starts: number[]; end: number; from: number}> = ({starts, end, from}) => {
  const f = useCurrentFrame();
  const l = useL();
  const t = f / FPS;
  if (t < from) return null;
  const cur = starts.reduce((a, s, i) => (t >= s ? i : a), -1);
  const allDone = t >= end;
  const k = l.k;
  const p = easeOut((f - F(from)) / 8);
  return (
    <div style={{position: 'absolute', left: l.left - 10, right: l.right - 50, top: l.bar, display: 'flex', alignItems: 'center', gap: 8 * k, zIndex: 40, opacity: p, transform: `translateY(${(1 - p) * -20}px)`}}>
      {PHASES.map((ph, i) => {
        const on = i === cur && !allDone;
        const done = i < cur || allDone;
        const q = easeOut((f - F(starts[i])) / 8);
        return (
          <React.Fragment key={ph}>
            {i > 0 && <div style={{flex: 1, height: 4 * k, borderRadius: 2, background: done || on ? C.grad : 'rgba(255,255,255,.18)', boxShadow: done || on ? '0 0 10px #ff6a1a' : undefined}} />}
            <div style={{display: 'flex', alignItems: 'center', gap: 8 * k, padding: `${7 * k}px ${16 * k}px`, borderRadius: 99, fontWeight: 700, fontSize: 24 * k, whiteSpace: 'nowrap',
              background: on ? C.grad : done ? 'rgba(34,197,94,.2)' : 'rgba(255,255,255,.07)', color: on ? '#1a1030' : '#fff', border: `2px solid ${on ? 'transparent' : done ? '#22c55e' : 'rgba(255,255,255,.16)'}`,
              boxShadow: on ? '0 0 26px rgba(255,140,40,.75)' : undefined, transform: on ? `scale(${1.08 + 0.12 * (1 - q)})` : undefined}}>
              {done ? <span style={{color: '#4ade80'}}>✓</span> : <span style={{width: 10 * k, height: 10 * k, borderRadius: '50%', background: on ? '#1a1030' : 'rgba(255,255,255,.5)'}} />}
              {ph}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
/** small map of the phase's workflow in the corner of the recording; the node being shown lights up */
export const MiniFlow: React.FC<{nodes: string[]; lit: number}> = ({nodes, lit}) => {
  const l = useL();
  const k = l.k;
  const s = 50 * k;
  return (
    <div style={{position: 'absolute', right: l.W - (l.rec.left + l.rec.w) + 16, top: l.rec.top + l.rec.h - s - 44 * k, display: 'flex', alignItems: 'center', gap: 6 * k, padding: `${10 * k}px ${14 * k}px`, borderRadius: 18 * k, background: 'rgba(10,8,30,.82)', border: '2px solid rgba(255,255,255,.18)', zIndex: 41}}>
      {nodes.map((n, i) => (
        <React.Fragment key={i}>
          {i > 0 && <div style={{width: 14 * k, height: 3, background: i <= lit ? C.grad : 'rgba(255,255,255,.25)'}} />}
          <div style={{transform: i === lit ? 'scale(1.18)' : undefined}}><Logo id={n} size={s} glow={i === lit ? '#ffb020' : '#000000'} dim={i !== lit} /></div>
        </React.Fragment>
      ))}
    </div>
  );
};
