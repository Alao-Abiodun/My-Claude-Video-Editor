"""Final word timings for the main-video reel (times are on the sped-up voiceover).
Aligned starts are refined against the audio: a word that comes out of silence snaps to its
energy onset; every other word moves 30 ms earlier (the aligner's measured median lag).
usage: python3 scripts/mreel_words.py <audio> <aligned.json>  -> src/mreel/words.json"""
import json, re, subprocess, sys
import numpy as np
src, aj = sys.argv[1:3]
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
n = len(a) // 160
db = 20 * np.log10(np.sqrt(np.mean(a[:n * 160].reshape(n, 160) ** 2, axis=1)) + 1e-6)
floor = np.percentile(db, 10)
FIX = {'n10': 'n8n', 'faces': 'phases', 'faces,': 'phases,', 'clavio': 'Klaviyo', 'clavio,': 'Klaviyo,', 'note': 'node',
       'seal.': 'see.', 'face': 'phase', 'webbook.': 'webhook.', 'webbook': 'webhook', 'ship': 'shipped', 'definitely,': 'definitely',
       'liberal': 'label', 'gorgu': 'Google', 'sheet,': 'Sheets,', 'flag': 'flags', 'exception': 'exceptions', 'beauty': 'AI',
       'anything': 'n8n', '-workflow': 'workflows', 'workflow': 'workflows', 'handles,': 'handles', '-ship,': 'ship,', 'after': 'After'}
# word-specific fixes by approximate time (ambiguous words)
AT = [('or', 29.7, 'all'), ('or', 30.2, 'and')]
w = json.load(open(aj)); w = w['words'] if isinstance(w, dict) else w
out, snapped = [], 0
for q in w:
    i = int(round(q['s'] * 100)); lo = max(0, i - 15)
    m = lo + int(np.argmin(db[lo:i + 5])); s = q['s'] - 0.03
    if db[m] <= floor + 12:
        up = np.where(db[m:i + 30] > floor + 18)[0]
        prev = out[-1]['s'] if out else -1
        if len(up) and (m + up[0]) / 100 < q['s'] and (m + up[0]) / 100 >= prev + 0.1:
            s = (m + up[0]) / 100; snapped += 1
    txt = FIX.get(q['w'].lower(), q['w'])
    for ww, tt, rep in AT:
        if q['w'].lower() == ww and abs(q['s'] - tt) < 0.15: txt = rep
    out.append({'w': txt, 's': round(max(0, s), 3), 'e': round(max(q['e'], s + 0.05), 3)})
for p, q in zip(out, out[1:]):
    if q['s'] < p['s']: q['s'] = p['s']
json.dump(out, open('src/mreel/words.json', 'w'))
print(len(out), 'words,', snapped, 'snapped to onsets')
print(' '.join(f"{x['w']}@{x['s']:.2f}" for x in out))
