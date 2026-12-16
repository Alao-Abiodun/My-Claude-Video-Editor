"""Plan for the full-length Order-Placed Reel (nothing cut, original timeline).

Inputs : aligned.json (forced-aligned words), activity.json (screen activity, 5 fps)
Outputs: src/full/words.json  display words (spelling fixed) with aligned times
         src/full/plan.json   rings + camera keyframes, every ring keyed to a spoken word
usage  : python3 scripts/full_plan.py <aligned.json> <activity.json>
"""
import json, re, sys

aligned = json.load(open(sys.argv[1]))
activity = json.load(open(sys.argv[2]))

# ---------- display words: fix ASR spellings, merge split names; timing is untouched ----------
FIX = {'webook': 'webhook', 'webbook': 'webhook', 'mac': 'mark', 'clavio': 'Klaviyo', 'invent': 'event', 'goshippo': 'Goshippo',
       'other': 'order', 'gogosheet': 'Google Sheets', 'labor': 'label', 'face': 'phase', 'market': 'order', 'filled': 'fulfilled', 'yeah': 'here'}
MERGE = [(('go', 'shippo'), 'Goshippo'), (('go', 'ship', 'who'), 'Goshippo'), (('cloud', 'view'), 'Klaviyo'), (('gogol', 'sheet'), 'Google Sheets'), (('24', '.95'), '$24.95')]
DROP = {('else', 109.1)}  # matched within 0.1 s
FIELDS_AT = [64.60, 65.86, 71.82, 74.00, 78.14]


def core(w):
    return re.sub(r"[^a-z0-9.']", '', w.lower()).strip('.') if w != '.95' else '.95'


words, i = [], 0
while i < len(aligned):
    a = aligned[i]
    done = False
    for seq, rep in MERGE:
        if tuple(core(x['w']) for x in aligned[i:i + len(seq)]) == seq:
            lw = aligned[i + len(seq) - 1]['w']
            tail = lw[-1] if lw[-1] in ',?!' or (lw[-1] == '.' and len(lw) > 1 and lw[-2].isalpha()) else ''
            words.append({'w': rep + tail, 's': a['s'], 'e': aligned[i + len(seq) - 1]['e']})
            i += len(seq); done = True; break
    if done:
        continue
    if any(core(a['w']) == w and abs(a['s'] - t) < 0.1 for w, t in DROP):
        i += 1; continue
    c = core(a['w'])
    w = a['w']
    if c in FIX:
        w = re.sub(re.escape(re.sub(r'[.,?!]', '', a['w'])), FIX[c], a['w'], flags=re.I)
    if c == 'field' and any(abs(a['s'] - t) < 0.05 for t in FIELDS_AT):
        w = w.replace('field', 'fields')
    if c == 'field' and abs(a['s'] - 178.42) < 0.05:
        w = 'feed.'
    words.append({'w': w, 's': a['s'], 'e': a['e']})
    i += 1


def norm(w):
    return re.sub(r"[^a-z0-9$.' ]", '', w.lower()).strip('.')


def at(word, near):
    """aligned start of `word` nearest to `near` (must be within 1.5 s)"""
    c = [x for x in words if norm(x['w']) == word and abs(x['s'] - near) < 1.5]
    if not c:
        sys.exit(f'anchor not found: {word} near {near}')
    return min(c, key=lambda x: abs(x['s'] - near))['s']


# ---------- rings: (word, near, end, x, y, w, h)  end = seconds or ('word', near) ----------
NODE = {'webhook': 173, 'normalize': 295, 'respond': 429, 'goshippo': 563, 'klaviyo': 708, 'sheets': 842, 'if': 977}
def node(n, y=413):
    return (NODE[n] - 39, y - 38, 78, 76)

RINGS = [
    ('execute', 16.02, 17.9, (582, 658, 150, 30)),
    ('payments', 25.66, 27.9, (733, 470, 118, 28)),
    ('mark', 27.92, 28.4, (384, 322, 120, 26)),
    ('paid', 28.42, 29.5, (803, 430, 90, 28)),
    ('registered', 55.78, 57.9, (478, 158, 560, 40)),
    ('next', 63.06, 64.3, node('normalize')),
    ('respond', 83.28, 84.3, node('respond')),
    ('response', 90.58, 93.7, (452, 340, 135, 26)),
    ('api', 118.00, 118.7, (402, 248, 210, 30)),
    ('data', 120.34, 121.6, (400, 474, 445, 112)),
    ('created', 125.32, 126.95, (898, 189, 300, 22)),
    ('paid', 127.02, 128.0, (895, 222, 160, 22)),
    ('generate', 148.76, 151.0, node('goshippo')),
    ('event', 165.76, 169.8, node('klaviyo')),
    ('shows', 180.18, 183.0, (205, 250, 560, 40)),
    ('id', 195.10, 195.85, (335, 341, 230, 22)),
    ('currency', 195.88, 197.15, (335, 363, 150, 22)),
    ('total', 197.22, 198.9, (335, 384, 120, 22)),
    ('logged', 219.66, 221.4, (32, 157, 935, 20)),
    ('if', 229.68, 233.0, node('if')),
    ('250', 237.74, 239.5, (455, 221, 395, 24)),
    ('total', 239.60, 243.3, (60, 253, 135, 20)),
    ('anything', 248.48, 249.6, (985, 133, 110, 22)),
    ('move', 251.34, 252.4, (1106, 451, 78, 76)),
    # recap: the canvas node that matches each spoken item
    ('captured', 272.22, 274.55, node('webhook')),
    ('label', 274.60, 278.7, node('goshippo')),
    ('email', 278.78, 280.5, node('klaviyo')),
    ('flagged', 280.56, 283.25, (1095, 265, 78, 76)),
    ('logged', 283.30, 285.6, node('sheets')),
]
rings = []
for word, near, end, (x, y, w, h) in RINGS:
    rings.append({'a': at(word, near), 'b': end, 'x': x, 'y': y, 'w': w, 'h': h, 'word': word})

# ---------- camera keyframes ----------
VIEW_W = 880  # source px visible at z=1 in the full-height card
cams = []
def cam(t, cx, cy, z, why):
    cams.append({'t': round(t, 3), 'cx': round(cx), 'cy': round(cy), 'z': round(z, 2), 'why': why})

for r in rings:  # punch-in on the word
    z = max(1.35, min(2.4, 0.62 * VIEW_W / max(r['w'], 60)))
    cam(r['a'] - 0.3, r['x'] + r['w'] / 2, r['y'] + r['h'] / 2, z, 'ring:' + r['word'])

# activity-driven framing in between (every ~2.6 s where no ring is active)
def ring_active(t):
    return any(r['a'] - 0.4 <= t <= r['b'] for r in rings)

END = 299.5
t, last = 0.0, (640, 400)
flip = 0
while t < END:
    if ring_active(t):
        t += 0.2; continue
    win = [activity[k] for k in range(int(t * 5), min(len(activity), int((t + 2.6) * 5))) if activity[k]]
    big = [x for x in win if x[2] > 0.25]
    small = [x for x in win if x[2] <= 0.06]
    if big:
        cam(t, 640, 352, 1.0, 'page-change')
    elif small:
        cx = sorted(x[0] for x in small)[len(small) // 2]
        cy = sorted(x[1] for x in small)[len(small) // 2]
        last = (cx, cy)
        cam(t, cx, cy, 1.55 if flip else 1.35, 'activity')
    else:
        cam(t, last[0] + (60 if flip else -60), last[1], 1.25 if flip else 1.45, 'drift')
    flip ^= 1
    t += 2.6

# open exactly like the original: full frame until the first spoken keyword, then the first punch-in
cams = [c for c in cams if c['t'] >= 1.3]
cam(at('phase', 1.32), 520, 380, 1.3, 'word:phase')
cams.sort(key=lambda c: c['t'])
# drop activity keyframes that land within 0.8 s before a ring punch (keeps the punch clean)
clean = []
for c in cams:
    if not c['why'].startswith('ring') and any(0 <= r['a'] - c['t'] < 0.8 for r in rings):
        continue
    clean.append(c)

json.dump(words, open('src/full/words.json', 'w'), indent=0)
json.dump({'rings': rings, 'cams': clean}, open('src/full/plan.json', 'w'), indent=0)
print(len(words), 'words;', len(rings), 'rings;', len(clean), 'camera keyframes')
