import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

export const FPS = 30;
export const C = {
  navy: '#0d0f33',
  mid: '#1a1450',
  purple: '#3a1c7a',
  y: '#ffd23f',
  o: '#ff6a1a',
  g: '#22c55e',
  grad: 'linear-gradient(90deg,#ffd23f,#ff6a1a)',
};
export const TILE: Record<string, string> = {
  o: 'linear-gradient(135deg,#ffb020,#ff5a1a)',
  g: 'linear-gradient(135deg,#4ade80,#16a34a)',
  p: 'linear-gradient(135deg,#a78bfa,#6d28d9)',
  r: 'linear-gradient(135deg,#ff7a7a,#e0335a)',
};

/** absolute time in seconds */
export const useT = () => useCurrentFrame() / FPS;

/** 0→1 springy entrance starting at absolute second `at` */
export const useIn = (at: number, damping = 13) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - at * fps, fps, config: {damping, mass: 0.6, stiffness: 140}});
};

export const ease = (t: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(t, [a, b], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.45, 0, 0.2, 1),
  });

/* ---------------- icons ---------------- */
const P: Record<string, React.ReactNode> = {
  cart: <><path d="M3 4h2l2.4 11h10.2L20 7H6.2" /><circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></>,
  flow: <><rect x="3" y="4" width="6" height="5" rx="1.5" /><rect x="15" y="15" width="6" height="5" rx="1.5" /><path d="M9 6.5h3a2 2 0 0 1 2 2v7a2 2 0 0 0 2 2" /></>,
  box: <><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5 12 12l9-4.5M12 12v9" /></>,
  tag: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.3" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  sheet: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 9h16M4 15h16M10 3v18" /></>,
  back: <><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></>,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0" /><circle cx="17" cy="9" r="2.4" /><path d="M15.5 14.2A5 5 0 0 1 21 19" /></>,
  bolt: <path d="M13 3 4 14h7l-1 7 9-11h-7z" />,
  layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /></>,
  truck: <><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="1.6" /><circle cx="17" cy="18" r="1.6" /></>,
  bot: <><rect x="5" y="8" width="14" height="11" rx="3" /><path d="M12 4v4M9 13h.01M15 13h.01" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
  repeat: <><path d="m17 2 4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15" /><path d="m7 22-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z" />,
  check: <path d="m5 12 5 5 9-10" />,
  hook: <><circle cx="12" cy="7" r="3" /><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="m10.5 9.5-3 5M13.5 9.5l3 5M9 17h6" /></>,
  edit: <><path d="M4 20h4l10-10-4-4L4 16z" /><path d="m13 7 4 4" /></>,
  reply: <><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></>,
  print: <><path d="M6 9V3h12v6" /><rect x="3" y="9" width="18" height="8" rx="2" /><path d="M6 14h12v7H6z" /></>,
  hand: <><path d="M3 15h4l5 3 7-4-2-2-5 2" /><path d="M7 15V9h4l3 3" /></>,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  skip: <path d="m5 5 7 7-7 7M13 5l7 7-7 7" />,
  filter: <path d="M3 4h18l-7 9v6l-4 2v-8z" />,
  pick: <path d="M7 11V5a2 2 0 0 1 4 0v6M11 10V4a2 2 0 0 1 4 0v7M15 10a2 2 0 0 1 4 0v4a7 7 0 0 1-14 0v-3a2 2 0 0 1 2-2" />,
  dollar: <path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />,
  id: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 10h4M7 14h7" /><circle cx="16.5" cy="11" r="1.5" /></>,
};
export const Icon: React.FC<{n: string; size: number; stroke?: number}> = ({n, size, stroke = 2}) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="#fff" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    {P[n]}
  </svg>
);

/* ---------------- background ---------------- */
export const Bg: React.FC = () => {
  const t = useT();
  const drift = Math.sin(t * 0.35) * 30;
  return (
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(135deg,${C.navy} 0%,${C.mid} 55%,${C.purple} 100%)`}}>
      <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.085) 1.6px,transparent 2px)', backgroundSize: '42px 42px'}} />
      <div style={{position: 'absolute', left: -360 + drift, bottom: -420, width: 1300, height: 1100, borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(255,122,40,.42),rgba(255,90,40,.12) 55%,transparent)'}} />
      <div style={{position: 'absolute', right: -300, top: -380, width: 1100, height: 900, borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(139,92,246,.28),transparent)'}} />
    </div>
  );
};

export const Badge: React.FC = () => (
  <div style={{position: 'absolute', left: 56, top: 50, display: 'flex', alignItems: 'center', gap: 16, zIndex: 20}}>
    <div style={{width: 62, height: 62, borderRadius: '50%', background: C.grad, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 24, color: '#1a1450', boxShadow: '0 0 0 4px rgba(255,255,255,.12)'}}>AD</div>
    <div>
      <div style={{fontWeight: 800, fontSize: 23, color: '#fff', lineHeight: 1.2}}>AfricanDev · AI Automation Engineer</div>
      <div style={{fontWeight: 400, fontSize: 17, color: 'rgba(255,255,255,.68)'}}>n8n · GHL · Voiceflow · APIs</div>
    </div>
  </div>
);

export const Pill: React.FC<{text: string; at: number; dot?: string}> = ({text, at, dot = '#ff5a5a'}) => {
  const p = useIn(at);
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 600, color: '#fff', padding: '9px 22px', borderRadius: 99, background: 'rgba(255,255,255,.08)', border: '1.5px solid rgba(255,255,255,.15)', opacity: p, transform: `translateY(${(1 - p) * 16}px) scale(${0.85 + 0.15 * p})`}}>
      <span style={{width: 12, height: 12, borderRadius: 6, background: dot, boxShadow: `0 0 12px ${dot}`}} />
      {text}
    </div>
  );
};

export const GradText: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span style={{background: C.grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', paddingRight: 4}}>{children}</span>
);

/**
 * Headline whose words animate in one at a time.
 * Words wrapped in *stars* get the gradient. "|" forces a line break.
 * `times` gives each word's absolute start, or a start+stagger is used.
 */
export const Headline: React.FC<{text: string; at: number; stagger?: number; times?: number[]; size: number; align?: 'left' | 'center'}> = ({text, at, stagger = 0.12, times, size, align = 'left'}) => {
  const f = useCurrentFrame();
  const lines = text.split('|');
  let i = 0;
  return (
    <div style={{fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.02em', color: '#fff', textAlign: align, margin: '22px 0 0'}}>
      {lines.map((ln, li) => (
        <div key={li}>
          {ln.trim().split(' ').map((w, wi) => {
            const k = i++;
            const start = times?.[k] ?? at + k * stagger;
            const p = spring({frame: f - start * FPS, fps: FPS, config: {damping: 14, mass: 0.5, stiffness: 160}});
            const key = w.startsWith('*');
            const word = w.replace(/\*/g, '');
            return (
              <span key={wi} style={{display: 'inline-block', marginRight: size * 0.24, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * size * 0.45}px) scale(${0.9 + 0.1 * p})`}}>
                {key ? <GradText>{word}</GradText> : word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Glass: React.CSSProperties = {
  background: 'linear-gradient(160deg,rgba(255,255,255,.11),rgba(255,255,255,.04))',
  border: '1.5px solid rgba(255,255,255,.14)',
  borderRadius: 24,
  boxShadow: '0 20px 50px rgba(5,4,30,.35), inset 0 1px 0 rgba(255,255,255,.12)',
  backdropFilter: 'blur(14px)',
};

export const Tile: React.FC<{c: string; icon: string; size?: number}> = ({c, icon, size = 68}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.26, background: TILE[c], display: 'grid', placeItems: 'center', boxShadow: '0 8px 20px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.35)'}}>
    <Icon n={icon} size={size * 0.52} />
  </div>
);

export const Card: React.FC<{c: string; icon: string; title: React.ReactNode; sub?: string; at: number; style?: React.CSSProperties}> = ({c, icon, title, sub, at, style}) => {
  const p = useIn(at, 12);
  return (
    <div style={{...Glass, flex: 1, padding: '30px 30px 32px', opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px) scale(${0.88 + 0.12 * p})`, ...style}}>
      <Tile c={c} icon={icon} />
      <div style={{fontWeight: 800, fontSize: 32, color: '#fff', marginTop: 22, lineHeight: 1.15}}>{title}</div>
      {sub && <div style={{fontWeight: 400, fontSize: 22, color: 'rgba(255,255,255,.7)', marginTop: 6}}>{sub}</div>}
    </div>
  );
};

/** Illustrated icon circle that pops in with a label */
export const Circle: React.FC<{c: string; icon: string; label: string; at: number; size?: number}> = ({c, icon, label, at, size = 190}) => {
  const p = useIn(at, 9);
  const t = useT();
  const bob = Math.sin((t - at) * 2.2) * 5 * Math.min(1, Math.max(0, t - at));
  return (
    <div style={{textAlign: 'center', width: size + 70, opacity: Math.min(1, p * 2), transform: `scale(${p}) translateY(${bob}px)`}}>
      <div style={{position: 'relative', width: size, height: size, margin: '0 auto'}}>
        <div style={{position: 'absolute', inset: -14, borderRadius: '50%', border: '2px dashed rgba(255,255,255,.18)', transform: `rotate(${t * 20}deg)`}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: TILE[c], boxShadow: '0 18px 40px rgba(0,0,0,.35), inset 0 -10px 24px rgba(0,0,0,.18), inset 0 6px 12px rgba(255,255,255,.35)', display: 'grid', placeItems: 'center'}}>
          <div style={{position: 'absolute', left: '16%', top: '10%', width: '40%', height: '22%', borderRadius: '50%', background: 'rgba(255,255,255,.28)', filter: 'blur(6px)'}} />
          <Icon n={icon} size={size * 0.44} stroke={1.8} />
        </div>
      </div>
      <div style={{marginTop: 26, fontWeight: 600, fontSize: 28, color: '#fff'}}>{label}</div>
    </div>
  );
};

/** scene wrapper: fades/slides in and out around [a,b] */
export const Scene: React.FC<{a: number; b: number; children: React.ReactNode; badge?: boolean; exitZoom?: boolean}> = ({a, b, children, badge = false, exitZoom}) => {
  const t = useT();
  if (t < a - 0.01 || t >= b + 0.3) return null;
  const inP = ease(t, a, a + 0.4);
  const outP = ease(t, b - 0.05, b + 0.3);
  const scale = exitZoom ? 1 + outP * 0.6 : 1 - outP * 0.04;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: inP * (1 - outP), transform: `translateX(${(1 - inP) * 60 - outP * 60}px) scale(${scale})`, filter: outP > 0 ? `blur(${outP * 8}px)` : undefined}}>
      {children}
      {badge && <Badge />}
    </div>
  );
};
