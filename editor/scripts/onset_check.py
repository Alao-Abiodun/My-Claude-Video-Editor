"""Compare aligned word starts with energy onsets after pauses.
usage: python3 scripts/onset_check.py <audio> <aligned.json>
Onset = first 10 ms frame above (silence floor + 18 dB) after the quietest point in the 0.15 s
before the aligned start. Only words preceded by a real dip (< floor + 12 dB) are measured."""
import json, subprocess, sys
import numpy as np
src, aj = sys.argv[1:3]
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
n = len(a) // 160
db = 20 * np.log10(np.sqrt(np.mean(a[:n * 160].reshape(n, 160) ** 2, axis=1)) + 1e-6)
floor = np.percentile(db, 10)
w = json.load(open(aj)); w = w['words'] if isinstance(w, dict) else w
res = []
for q in w:
    i = int(round(q['s'] * 100))
    lo = max(0, i - 15)
    m = lo + int(np.argmin(db[lo:i + 5]))
    if db[m] > floor + 12: continue
    up = np.where(db[m:i + 30] > floor + 18)[0]
    if not len(up): continue
    on = (m + up[0]) / 100
    res.append((q['w'], q['s'], on, round(q['s'] - on, 3)))
d = np.array([r[3] for r in res])
print(f'{len(res)} words after a dip; aligned - onset: median {np.median(d):+.3f}  p10 {np.percentile(d,10):+.3f}  p90 {np.percentile(d,90):+.3f}  max |{np.abs(d).max():.3f}|')
for r in res:
    if abs(r[3]) > 0.05: print('   ', r)
