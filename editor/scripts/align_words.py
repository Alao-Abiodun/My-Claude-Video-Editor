"""Frame-accurate word timings for a voiceover.

1. faster-whisper gives the words (its own timestamps are only rough: up to ±0.4 s).
2. wav2vec2 (ONNX, run with onnxruntime) gives per-20 ms character probabilities.
3. A CTC Viterbi forced alignment places every character of the transcript on the audio;
   a word starts at the first frame of its first letter.

usage: python3 scripts/align_words.py <video-or-audio> <whisper.json> <model_dir> <out.json>
whisper.json: [{"w": word, "s": start, "e": end}, ...]
"""
import json, re, subprocess, sys
import numpy as np
import onnxruntime as ort

src, wjson, mdir, out = sys.argv[1:5]
SR = 16000
audio = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
words = json.load(open(wjson))
vocab = json.load(open(f'{mdir}/vocab.json'))

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def num(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('' if n % 10 == 0 else ' ' + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' ' + num(n % 100))
    if n % 1000 == 0 and n < 20000: return ONES[n // 1000] + ' thousand'
    return ' '.join(ONES[int(d)] for d in str(n))
def spoken(w):
    w = w.lower()
    w = re.sub(r'\d+', lambda m: ' ' + num(int(m.group())) + ' ', w)
    w = re.sub(r"[^a-z' ]", ' ', w)
    return w.split()

# ---- emissions: 20 s chunks with 2 s of context on each side ----
sess = ort.InferenceSession(f'{mdir}/model.onnx', providers=['CPUExecutionProvider'])
iname = sess.get_inputs()[0].name
STRIDE = 320
CH, CTX = 20 * SR, 2 * SR
T = len(audio) // STRIDE
em = np.zeros((T, len(vocab)), np.float32)
for c0 in range(0, len(audio), CH):
    a0, a1 = max(0, c0 - CTX), min(len(audio), c0 + CH + CTX)
    x = audio[a0:a1]
    x = (x - x.mean()) / np.sqrt(x.var() + 1e-7)
    logits = sess.run(None, {iname: x[None, :]})[0][0]
    lp = logits - np.log(np.exp(logits - logits.max(1, keepdims=True)).sum(1, keepdims=True)) - logits.max(1, keepdims=True)
    f0 = (c0 - a0) // STRIDE
    n = min(CH // STRIDE, T - c0 // STRIDE, len(lp) - f0)
    em[c0 // STRIDE: c0 // STRIDE + n] = lp[f0:f0 + n]
    print(f'emissions {c0 / SR:6.1f}s', end='\r', file=sys.stderr)

# ---- target token sequence, remembering which word each token belongs to ----
toks, owner = [], []
for i, w in enumerate(words):
    for part in spoken(w['w']):
        if toks:
            toks.append(vocab['|']); owner.append(-1)
        for ch in part.upper():
            toks.append(vocab[ch]); owner.append(i)
L = len(toks)
S = 2 * L + 1
ext = np.zeros(S, np.int64); ext[1::2] = toks
can_skip = np.zeros(S, bool)
can_skip[3::2] = ext[3::2] != ext[1:-2:2]
print(f'\naligning {L} tokens over {T} frames', file=sys.stderr)

NEG = -1e30
prev = np.full(S, NEG, np.float32); prev[0] = em[0, 0]; prev[1] = em[0, ext[1]]
bp = np.zeros((T, S), np.int8)
for t in range(1, T):
    stay = prev
    step = np.concatenate([[NEG], prev[:-1]])
    skip = np.where(can_skip, np.concatenate([[NEG, NEG], prev[:-2]]), NEG)
    best = np.stack([stay, step, skip])
    arg = best.argmax(0)
    prev = best[arg, np.arange(S)] + em[t, ext]
    bp[t] = arg
s = int(S - 1 if prev[S - 1] > prev[S - 2] else S - 2)
path = np.zeros(T, np.int64)
for t in range(T - 1, -1, -1):
    path[t] = s
    s -= int(bp[t, s])

# ---- word start = first frame on its first letter; end = last frame on its last letter ----
sec = STRIDE / SR
first, last = {}, {}
for t, st in enumerate(path):
    if st % 2 == 1:
        i = owner[st // 2]
        if i >= 0:
            first.setdefault(i, t); last[i] = t
res = []
for i, w in enumerate(words):
    if i in first:
        res.append({'w': w['w'], 's': round(first[i] * sec, 3), 'e': round((last[i] + 1) * sec, 3)})
    else:
        res.append({'w': w['w'], 's': w['s'], 'e': w['e'], 'unaligned': True})
json.dump(res, open(out, 'w'), indent=0)
d = np.array([r['s'] - w['s'] for r, w in zip(res, words)])
print(f'aligned {len(res)} words; whisper→aligned start shift: median {np.median(d):+.3f}s, max |{np.abs(d).max():.2f}|s', file=sys.stderr)
