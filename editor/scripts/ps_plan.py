"""Merged edit plan for "Property Staging Automation" (5 source videos, one per phase).
KEEP: ordered voice pieces (video '1'..'5', start, end) on the ORIGINAL clips. Everything not kept is a cut (see cuts())."""
import json, os
PS = '/tmp/claude-0/s/453725175505/scratchpad/ps'
KEEP = [
 # 1 Hook: the business pain
 ('1', 6.85, 11.85),
 # 2 The whole system
 ('5', 501.44, 507.75), ('1', 12.45, 15.2),
 # 3 Phase 1: lead capture
 ('1', 33.8, 35.15), ('1', 40.1, 41.95), ('1', 64.6, 66.0), ('1', 72.18, 76.5), ('1', 83.055, 86.6), ('1', 136.65, 140.8),
 ('1', 156.75, 158.25), ('1', 270.65, 272.95), ('1', 280.25, 284.25),
 # 4 Phase 2: quoting
 ('2', 55.75, 58.35), ('2', 153.95, 157.3), ('2', 215.47, 217.7), ('2', 272.45, 274.45), ('2', 294.0, 296.1),
 ('2', 343.75, 348.55), ('2', 363.85, 366.25), ('2', 483.15, 489.0), ('2', 500.45, 501.75),
 # 5 Phase 3: acceptance & booking
 ('3', 106.34, 109.3), ('3', 135.5, 138.6), ('3', 163.95, 166.55), ('3', 193.75, 196.15), ('3', 197.35, 198.85),
 ('3', 261.05, 261.95), ('3', 270.3, 273.1), ('3', 428.45, 430.4), ('3', 447.05, 451.07),
 # 6 Phase 4: install & campaign monitoring
 ('4', 97.95, 99.55), ('4', 105.35, 107.15), ('4', 107.3, 110.42), ('4', 116.15, 118.05), ('4', 165.8, 168.76), ('4', 182.65, 184.85),
 ('4', 282.05, 282.85), ('4', 283.95, 284.95), ('4', 509.95, 515.47), ('4', 515.5, 518.5), ('4', 534.45, 536.55),
 # 7 Phase 5: pickup & close-out
 ('5', 38.35, 41.75), ('5', 56.15, 58.25), ('5', 60.65, 63.15), ('5', 134.25, 137.76), ('5', 144.5, 147.2),
 ('5', 199.95, 202.12), ('5', 241.2, 241.95), ('5', 455.35, 456.45), ('5', 469.75, 471.35),
 # 8 CTA
 ('5', 516.85, 520.95), ('5', 523.3, 525.1),
]
LEN = {'1': 397.6, '2': 589.87, '3': 479.87, '4': 601.63, '5': 527.53}
NAME = {'1': 'Lead Capture - Phase 1', '2': 'Quoting - Phase 2', '3': 'Acceptance&Booking - Phase 3', '4': 'Install & Campaign Monitoring - Phase 4', '5': 'Pickup & Close-Out - Phase 5'}
def keep(cut='full'): return KEEP
def words(v):
    f = f'{PS}/p{v}_al.json'
    return json.load(open(f if os.path.exists(f) else f'{PS}/p{v}_whisper.json'))
WHY = {}
def cuts():
    W = {s: words(s) for s in LEN}; res = []
    for s in LEN:
        ks = sorted((a, b) for x, a, b in KEEP if x == s)
        t = 0.0; gaps = []
        for a, b in ks:
            if a - t >= 0.6: gaps.append((t, a))
            t = max(t, b)
        if LEN[s] - t >= 0.6: gaps.append((t, LEN[s]))
        for a, b in gaps:
            txt = ' '.join(w['w'] for w in W[s] if a <= w['s'] < b - 0.02)
            res.append((s, a, b, txt))
    return res
if __name__ == '__main__':
    W = {s: words(s) for s in LEN}; T = 0
    for v, a, b in KEEP:
        ws = [w for w in W[v] if a - 0.05 <= w['s'] < b - 0.02]
        T += (ws[-1]['e'] - ws[0]['s']) / 1.2 + 0.2
        print(v, a, b, '|', ' '.join(w['w'] for w in ws))
    print('est', round(T, 1))
