"""Cleaned, sped-up voiceover for one cut of the Inventory Forecaster reel.
Keeps the words of src/inv/plan.json[cut]; every pause over 0.55 s and every cut becomes a short gap.
Each phrase plays at 1.2x, or 1.1x when it would pass 6.8 syllables/s (Rubber Band, pitch + formants kept).
usage: python3 scripts/inv_vo.py <cut> <aligned.json>
 -> public/media/inv_vo_<cut>.wav, src/inv/pieces_<cut>.json, src/inv/est_<cut>.json (word guesses for re-alignment)"""
import json, re, subprocess, sys, os, tempfile
import numpy as np
cut, aj = sys.argv[1:3]
A = json.load(open(aj)); P = json.load(open('src/inv/plan.json'))
SR, FAST, SAFE, LIMIT = 48000, 1.2, 1.1, 6.8
# phrases that re-transcribed unclearly at 1.2x (source seconds of a word inside them) -> 1.1x
SAFE_AT = [28.4, 440.5, 195.3, 241.5, 408.5]
src_wav = 'public/media/inv_src48.wav'
if not os.path.exists(src_wav):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/media/inv_src.mp4', '-vn', '-ac', '2', '-ar', str(SR), src_wav], check=True)
def syl(t):
    t = re.sub(r'[^a-z]', '', t.lower()); n = len(re.findall(r'[aeiouy]+', t))
    if t.endswith('e') and n > 1: n -= 1
    return max(1, n)
keep = [i for i, w in enumerate(A) if any(a <= w['s'] < b for a, b in P[cut])]
# phrases: runs of source-consecutive kept words with gaps <= 0.55 s
ph = [[keep[0]]]
for i in keep[1:]:
    j = ph[-1][-1]
    if i == j + 1 and A[i]['s'] - A[j]['e'] <= 0.55: ph[-1].append(i)
    else: ph.append([i])
def end_of(j):
    nxt = A[j + 1]['s'] if j + 1 < len(A) else A[j]['e'] + 0.3
    return min(A[j]['e'] + 0.16, nxt - 0.03)
def start_of(i):
    prv = A[i - 1]['e'] if i > 0 else 0
    return max(A[i]['s'] - 0.07, prv + 0.02)
tmp = tempfile.mkdtemp(); parts = []; pieces = []; est = []; t = 0.0
for n, p in enumerate(ph):
    a, b = start_of(p[0]), end_of(p[-1])
    rate = sum(syl(A[i]['w']) for i in p) / max(0.3, A[p[-1]]['e'] - A[p[0]]['s'])
    tempo = FAST if rate * FAST <= LIMIT else SAFE
    if any(A[p[0]]['s'] - 0.01 <= x <= A[p[-1]]['e'] + 0.01 for x in SAFE_AT): tempo = SAFE
    f = f'{tmp}/{n:04d}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.4f}', '-to', f'{b:.4f}', '-i', src_wav,
                    '-af', f'rubberband=tempo={tempo}:pitchq=quality:formant=preserved:window=standard,afade=t=in:d=0.012,areverse,afade=t=in:d=0.02,areverse', f], check=True)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    pieces.append({'src_a': round(a, 4), 'src_b': round(b, 4), 'out_a': round(t, 4), 'out_b': round(t + dur, 4), 'tempo': tempo,
                   'rate_out': round(rate * tempo, 2), 'text': ' '.join(A[i]['w'] for i in p)})
    for i in p: est.append({'w': A[i]['w'], 's': round(t + (A[i]['s'] - a) / tempo, 3), 'e': round(t + (A[i]['e'] - a) / tempo, 3), 'src': A[i]['s']})
    parts.append(f); t += dur
    if n + 1 < len(ph):  # gap to next phrase
        nxt = ph[n + 1][0]
        contiguous = nxt == p[-1] + 1
        g = (0.30 if A[p[-1]]['w'].endswith('.') else 0.2) if contiguous else (0.26 if A[p[-1]]['w'].endswith('.') else 0.14)
        s = f'{tmp}/{n:04d}g.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'anullsrc=r={SR}:cl=stereo', '-t', f'{g:.3f}', s], check=True)
        parts.append(s); t += g
open(f'{tmp}/l.txt', 'w').write(''.join(f"file '{x}'\n" for x in parts))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/l.txt', '-c:a', 'pcm_s16le', f'public/media/inv_vo_{cut}.wav'], check=True)
json.dump(pieces, open(f'src/inv/pieces_{cut}.json', 'w'), indent=0)
json.dump(est, open(f'src/inv/est_{cut}.json', 'w'))
slow = [x for x in pieces if x['tempo'] == SAFE]
print(f'{cut}: {len(pieces)} phrases, {len(slow)} at 1.1x, voice length {t:.2f}s')
