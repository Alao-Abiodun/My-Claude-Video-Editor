"""Build the fast Reel voiceover from the Order-Placed edit.

Picks phrases by text, drops words marked with ~, removes every gap > GAP inside a
phrase, butts phrases together, then speeds up 1.25x with pitch kept (ffmpeg atempo).
Writes public/media/reel_vo.wav and src/reel/vo.json (word timings + phrase starts in
reel seconds).

usage: python3 scripts/make_reel_vo.py   (run from editor/)
"""
import json, subprocess, sys
import numpy as np
from scipy.io import wavfile

SPEED = 1.25
GAP = 0.15        # keep gaps up to this, cut longer ones
PRE, POST = 0.02, 0.10
BETWEEN = 0.16    # silence between phrases (before speed-up)
SR = 48000

PHRASES = [  # (text, search-after output-second); ~word = drop it
    ("once the customer make payment ~say mark as paid", 20),
    ("then our webhook workflow is going to trigger", 20),
    ("an output that consists of 200 plus fields", 60),
    ("clean it up to just 12 fields that i actually cared about", 60),
    ("respond back to the shopify webhook", 70),
    ("they don't have to retry again", 80),
    ("this goshippo is to create a shipping label", 95),
    ("the order has been created on goshippo shows as paid", 110),
    ("fire a place order event", 145),
    ("once an order is placed on shopify this particular event is going to fire", 150),
    ("log it to our google_sheets", 190),
    ("if it's 250 is going to send an alert to the slack channel", 240),
    ("the order captured the goshippo has label already", 260),
    ("the customer got the post purchase email", 262),
    ("and vip got flagged in the slack", 265),
    ("everything is logged in the sheets", 268),
    ("the warehouse just ~pick ~the picks and pack the box", 270),
    ("that would be the next phase which is phase two", 280),
]

words = json.load(open('src/order/words.json'))
norm = [w['w'].lower().strip('.,?!').replace(' ', '_') for w in words]


def find(spec, after):
    toks = spec.split()
    plain = [t.lstrip('~') for t in toks]
    for i in range(len(words)):
        if words[i]['s'] >= after and norm[i:i + len(plain)] == plain:
            return [i + k for k, t in enumerate(toks) if not t.startswith('~')]
    sys.exit(f'phrase not found: {spec}')


subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/media/order_edit.mp4', '-vn', '-ac', '1', '-ar', str(SR), '/tmp/reel_src.wav'], check=True)
sr, audio = wavfile.read('/tmp/reel_src.wav')
audio = audio.astype(np.float32)
OFF = 3.0  # words.json is on the long video's timeline (3 s hook in front)

out, pos, out_words, starts = [], 0.0, [], []
fade = int(0.008 * SR)


def clip(a, b):
    seg = audio[int(a * SR):int(b * SR)].copy()
    n = min(fade, len(seg) // 2)
    if n:
        seg[:n] *= np.linspace(0, 1, n)
        seg[-n:] *= np.linspace(1, 0, n)
    return seg


for spec, after in PHRASES:
    idx = find(spec, after)
    starts.append(pos)
    # group into runs of words with small gaps (and consecutive indices)
    runs, cur = [], [idx[0]]
    for j in idx[1:]:
        if j == cur[-1] + 1 and words[j]['s'] - words[cur[-1]]['e'] <= GAP:
            cur.append(j)
        else:
            runs.append(cur); cur = [j]
    runs.append(cur)
    for r in runs:
        a = words[r[0]]['s'] - OFF - PRE
        b = words[r[-1]]['e'] - OFF + POST
        nxt = r[-1] + 1
        if nxt < len(words):
            b = min(b, words[nxt]['s'] - OFF - 0.01)
        seg = clip(a, b)
        for j in r:
            out_words.append({'w': words[j]['w'], 's': pos + words[j]['s'] - OFF - a, 'e': pos + words[j]['e'] - OFF - a})
        out.append(seg)
        pos += len(seg) / SR
    out.append(np.zeros(int(BETWEEN * SR), np.float32))
    pos += BETWEEN

vo = np.concatenate(out)

# second pass: shrink every silent stretch longer than MAXSIL (Whisper word times hide some)
MAXSIL, KEEPSIL, HOP = 0.16, 0.09, int(0.01 * SR)
rms = np.array([np.sqrt(np.mean(vo[i:i + HOP] ** 2)) for i in range(0, len(vo) - HOP, HOP)])
thr = max(rms) * 10 ** (-42 / 20)
silent = rms < thr
cuts, i = [], 0  # (start_sample, end_sample) to remove
while i < len(silent):
    if silent[i]:
        j = i
        while j < len(silent) and silent[j]:
            j += 1
        if (j - i) * HOP / SR > MAXSIL:
            keep = int(KEEPSIL * SR / 2)
            cuts.append((i * HOP + keep, j * HOP - keep))
        i = j
    else:
        i += 1
pieces, last = [], 0
for a, b in cuts:
    pieces.append(vo[last:a]); last = b
pieces.append(vo[last:])
removed = sum(b - a for a, b in cuts) / SR


def remap(t):
    x = t * SR
    sh = 0
    for a, b in cuts:
        if x >= b: sh += b - a
        elif x > a: sh += x - a
    return (x - sh) / SR


vo = np.concatenate(pieces)
out_words = [{'w': w['w'], 's': remap(w['s']), 'e': remap(w['e'])} for w in out_words]
starts = [remap(x) for x in starts]
pos = len(vo) / SR
print('internal silence removed: %.2f s in %d cuts' % (removed, len(cuts)))
wavfile.write('/tmp/reel_vo_1x.wav', SR, vo.astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/reel_vo_1x.wav', '-af', f'atempo={SPEED}', 'public/media/reel_vo.wav'], check=True)

sc = lambda x: round(x / SPEED, 3)
json.dump({'words': [{'w': w['w'], 's': sc(w['s']), 'e': sc(w['e'])} for w in out_words],
           'starts': [sc(s) for s in starts], 'end': sc(pos)},
          open('src/reel/vo.json', 'w'), indent=0)
print('phrase starts:', [sc(s) for s in starts])
print('VO length @%.2fx: %.2f s' % (SPEED, pos / SPEED))
