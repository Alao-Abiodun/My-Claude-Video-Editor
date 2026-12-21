"""Cleaned, sped-up voiceover for one cut of the AI Sales Assistant video (two source videos).
Keeps the words of sa_plan.keep(cut) in that order; pauses over 0.55 s and every cut become short gaps.
Each phrase plays at 1.2x, or 1.1x when it would pass 6.8 syllables/s or is listed in SAFE_AT (Rubber Band, pitch + formants kept).
usage: python3 scripts/sa_vo.py <full|short>
 -> public/media/sa_vo_<cut>.wav, src/sa/pieces_<cut>.json, src/sa/est_<cut>.json"""
import json, re, subprocess, sys, os, tempfile
sys.path.insert(0, os.path.dirname(__file__))
import sa_plan as PL
cut = sys.argv[1]
SR, FAST, SAFE, LIMIT = 48000, 1.2, 1.1, 6.8
SAFE_AT = [tuple(x) for x in json.load(open('src/sa/safe_at.json'))] if os.path.exists('src/sa/safe_at.json') else []
SRC = {'I': 'public/media/sa_intro.mp4', 'B': 'public/media/sa_build.mp4'}
WAV = {}
for v, f in SRC.items():
    WAV[v] = f'public/media/sa_{v}48.wav'
    if not os.path.exists(WAV[v]):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vn', '-ac', '2', '-ar', str(SR), WAV[v]], check=True)
A = {v: PL.words(v) for v in 'IB'}
def syl(t):
    t = re.sub(r'[^a-z]', '', t.lower()); n = len(re.findall(r'[aeiouy]+', t))
    if t.endswith('e') and n > 1: n -= 1
    return max(1, n)
# phrases: (video, [word indices]) — runs inside one keep piece with gaps <= 0.55 s
ph = []
for v, a, b in PL.keep(cut):
    idx = [i for i, w in enumerate(A[v]) if a - 0.05 <= w['s'] < b - 0.02]
    first = True
    for i in idx:
        if not first and i == ph[-1][1][-1] + 1 and A[v][i]['s'] - A[v][i - 1]['e'] <= 0.55: ph[-1][1].append(i)
        else: ph.append((v, [i], first))
        first = False
def end_of(v, j):
    W = A[v]; nxt = W[j + 1]['s'] if j + 1 < len(W) else W[j]['e'] + 0.3
    return min(W[j]['e'] + 0.16, nxt - 0.03)
def start_of(v, i):
    W = A[v]; prv = W[i - 1]['e'] if i > 0 else 0
    return max(W[i]['s'] - 0.07, prv + 0.02)
tmp = tempfile.mkdtemp(); parts = []; pieces = []; est = []; t = 0.0
for n, (v, p, newpiece) in enumerate(ph):
    W = A[v]; a, b = start_of(v, p[0]), end_of(v, p[-1])
    rate = sum(syl(W[i]['w']) for i in p) / max(0.3, W[p[-1]]['e'] - W[p[0]]['s'])
    tempo = FAST if rate * FAST <= LIMIT else SAFE
    if any(vv == v and W[p[0]]['s'] - 0.01 <= x <= W[p[-1]]['e'] + 0.01 for vv, x in SAFE_AT): tempo = SAFE
    f = f'{tmp}/{n:04d}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.4f}', '-to', f'{b:.4f}', '-i', WAV[v],
                    '-af', f'rubberband=tempo={tempo}:pitchq=quality:formant=preserved:window=standard,afade=t=in:d=0.012,areverse,afade=t=in:d=0.02,areverse', f], check=True)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    pieces.append({'v': v, 'src_a': round(a, 4), 'src_b': round(b, 4), 'out_a': round(t, 4), 'out_b': round(t + dur, 4), 'tempo': tempo,
                   'rate_out': round(rate * tempo, 2), 'text': ' '.join(W[i]['w'] for i in p)})
    for i in p: est.append({'w': W[i]['w'], 's': round(t + (W[i]['s'] - a) / tempo, 3), 'e': round(t + (W[i]['e'] - a) / tempo, 3), 'src': W[i]['s'], 'v': v})
    parts.append(f); t += dur
    if n + 1 < len(ph):
        nv, nxt, nnew = ph[n + 1]
        stop = W[p[-1]]['w'][-1:] in '.?!'
        g = (0.30 if stop else 0.2) if not nnew else (0.30 if stop else 0.16)
        s = f'{tmp}/{n:04d}g.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'anullsrc=r={SR}:cl=stereo', '-t', f'{g:.3f}', s], check=True)
        parts.append(s); t += g
open(f'{tmp}/l.txt', 'w').write(''.join(f"file '{x}'\n" for x in parts))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/l.txt', '-c:a', 'pcm_s16le', f'public/media/sa_vo_{cut}.wav'], check=True)
os.makedirs('src/sa', exist_ok=True)
json.dump(pieces, open(f'src/sa/pieces_{cut}.json', 'w'), indent=0)
json.dump(est, open(f'src/sa/est_{cut}.json', 'w'))
print(f'{cut}: {len(pieces)} phrases, {sum(x["tempo"] == SAFE for x in pieces)} at 1.1x, voice length {t:.2f}s')
