import React from 'react';
import {Scene, Pill, Headline, Glass, Tile, Icon, useIn, useT, ease, C, GradText} from '../kit';

/** source-seconds → output-seconds for the trimmed Order-Placed edit (3 s hook in front) */
export const KEEP: [number, number][] = [[0, 32.5], [34.2, 35.7], [39.8, 43.5], [44.7, 185.0], [189.3, 299.6]];
export const o = (t: number) => {
  let e = 0;
  for (const [a, b] of KEEP) {
    if (t >= b) e += b - a;
    else if (t > a) e += t - a;
  }
  return 3 + e;
};

export const MAP: [string, string, string][] = [
  ['p', 'hook', 'Webhook'], ['o', 'edit', 'Normalize'], ['p', 'reply', 'Respond'], ['g', 'tag', 'Goshippo'],
  ['o', 'mail', 'Klaviyo'], ['g', 'sheet', 'Sheets'], ['p', 'filter', 'VIP check'], ['o', 'chat', 'Slack'],
];

/** horizontal 8-node workflow map; nodes ≤ lit are bright, `focus` pulses, `drawAt` animates them in */
export const MiniMap: React.FC<{lit: number; focus?: number; drawAt?: number[]; big?: boolean; at?: number}> = ({lit, focus = -1, drawAt, big, at = 0}) => {
  const t = useT();
  const w = big ? 176 : 150;
  return (
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: big ? 70 : 60}}>
      {MAP.map(([c, icon, label], i) => {
        const start = drawAt ? drawAt[i] : at + i * 0.06;
        const p = ease(t, start, start + 0.35);
        const on = i <= lit;
        const pulse = i === focus ? 1 + Math.sin(t * 6) * 0.05 : 1;
        const wireP = drawAt && i < MAP.length - 1 ? ease(t, drawAt[i] + 0.15, drawAt[i + 1] + 0.1) : 1;
        return (
          <React.Fragment key={i}>
            <div style={{...Glass, width: w, padding: big ? '20px 10px 18px' : '16px 8px 14px', borderRadius: 20, textAlign: 'center', opacity: p * (on ? 1 : 0.32), transform: `scale(${(0.6 + 0.4 * p) * pulse})`, border: i === focus ? `3px solid ${C.o}` : Glass.border, boxShadow: i === focus ? '0 0 40px rgba(255,106,26,.55)' : Glass.boxShadow}}>
              <div style={{display: 'flex', justifyContent: 'center'}}><Tile c={c} icon={icon} size={big ? 62 : 52} /></div>
              <div style={{fontWeight: 600, fontSize: big ? 21 : 18, color: '#fff', marginTop: 10}}>{label}</div>
            </div>
            {i < MAP.length - 1 && (
              <div style={{width: big ? 34 : 30, height: 5, position: 'relative', opacity: p}}>
                <div style={{position: 'absolute', inset: 0, background: i < lit ? C.grad : 'rgba(255,255,255,.18)', width: `${wireP * 100}%`, borderRadius: 3}} />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** "Step n of 7" chapter slide */
export const Chapter: React.FC<{a: number; b: number; n: number; title: string; times?: number[]; dot?: string; extra?: React.ReactNode}> = ({a, b, n, title, times, dot = '#8b5cf6', extra}) => (
  <Scene a={a} b={b}>
    <div style={{position: 'absolute', left: 100, right: 100, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
      <Pill text={`Step ${n} of 7`} at={a + 0.1} dot={dot} />
      <Headline size={92} align="center" text={title} at={a + 0.25} times={times} />
      <MiniMap lit={n - 1} focus={n === 7 ? 6 : n - 1} at={a + 0.3} />
      {extra}
    </div>
  </Scene>
);

export const Checklist: React.FC<{items: [string, number][]}> = ({items}) => {
  const t = useT();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 18, marginTop: 40, width: 900}}>
      {items.map(([label, at], i) => {
        const p = useIn(at, 10);
        const done = t >= at;
        return (
          <div key={i} style={{...Glass, display: 'flex', alignItems: 'center', gap: 22, padding: '18px 26px', borderRadius: 20, opacity: done ? 1 : 0.38}}>
            <div style={{width: 50, height: 50, borderRadius: 25, flex: 'none', display: 'grid', placeItems: 'center', background: done ? 'linear-gradient(135deg,#4ade80,#16a34a)' : 'rgba(255,255,255,.12)', transform: `scale(${done ? 0.7 + 0.3 * p : 1})`}}>
              {done && <Icon n="check" size={30} stroke={3} />}
            </div>
            <div style={{fontWeight: 600, fontSize: 36, color: '#fff', textAlign: 'left'}}>{label}</div>
          </div>
        );
      })}
    </div>
  );
};

export const SlackCard: React.FC<{at: number}> = ({at}) => {
  const p = useIn(at, 11);
  return (
    <div style={{marginTop: 50, width: 820, background: '#fff', borderRadius: 22, padding: '30px 36px', textAlign: 'left', boxShadow: '0 30px 60px rgba(0,0,0,.4)', opacity: p, transform: `translateY(${(1 - p) * 90}px)`, color: '#1d1c1d'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14}}>
        <div style={{width: 54, height: 54, borderRadius: 12, background: 'linear-gradient(135deg,#4ade80,#16a34a)', display: 'grid', placeItems: 'center'}}><Icon n="flow" size={30} /></div>
        <div style={{fontWeight: 800, fontSize: 28}}>n8n bot <span style={{fontWeight: 400, fontSize: 20, color: '#616061'}}>#check-vip</span></div>
      </div>
      <div style={{fontSize: 28, lineHeight: 1.5}}>
        <b>New VIP order #1006</b><br />Customer: on file<br />Total: <b>$312.00 USD</b>
      </div>
      <div style={{fontSize: 18, color: '#9a999a', marginTop: 12}}>Example values</div>
    </div>
  );
};

/** faint scrolling wall of field names behind the 200+ counter */
const FIELDS = 'id admin_graphql_api_id app_id browser_ip buyer_accepts_marketing cancel_reason cart_token checkout_id checkout_token client_details closed_at confirmation_number confirmed contact_email created_at currency current_subtotal_price current_total_discounts current_total_price customer_locale device_id discount_codes email estimated_taxes financial_status fulfillment_status gateway landing_site line_items location_id name note note_attributes number order_number order_status_url payment_gateway_names phone presentment_currency processed_at reference referring_site shipping_lines source_name subtotal_price tags tax_lines taxes_included test token total_discounts total_line_items_price total_outstanding total_price total_tax total_weight updated_at user_id billing_address shipping_address fulfillments refunds'.split(' ');
export const FieldWall: React.FC = () => {
  const t = useT();
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity: 0.11, fontFamily: 'monospace', fontSize: 26, color: '#fff', lineHeight: 1.7, columnCount: 5, columnGap: 40, padding: 40, transform: `translateY(${-(t * 30) % 600}px)`}}>
      {[...FIELDS, ...FIELDS, ...FIELDS, ...FIELDS].map((f, i) => <div key={i}>"{f}":</div>)}
    </div>
  );
};

export const FieldChip: React.FC<{text: string; at: number}> = ({text, at}) => {
  const p = useIn(at, 10);
  return (
    <span style={{display: 'inline-block', margin: '0 10px', padding: '10px 24px', borderRadius: 14, background: 'rgba(255,255,255,.1)', border: '1.5px solid rgba(255,255,255,.2)', fontFamily: 'monospace', fontSize: 30, color: C.y, opacity: p, transform: `scale(${p})`}}>{text}</span>
  );
};

export const _g = GradText;
