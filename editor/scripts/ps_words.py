"""Final word timings for the Property Staging cut (times on that cut's sped-up voiceover), with display spelling fixed.
Same method as inv_words.py: onset snap out of silence, else -30 ms. Each word keeps 'src' and 'v' (source video 1-5).
usage: python3 scripts/ps_words.py <cut> <aligned_on_vo.json>  -> src/ps/words_<cut>.json"""
import json, re, subprocess, sys
import numpy as np
cut, aj = sys.argv[1:3]
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'public/media/ps_vo_{cut}.wav', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
n = len(a) // 160
db = 20 * np.log10(np.sqrt(np.mean(a[:n * 160].reshape(n, 160) ** 2, axis=1)) + 1e-6)
floor = np.percentile(db, 10)
est = json.load(open(f'src/ps/est_{cut}.json'))
FIX = {'code': 'quote', 'codes': 'quotes', 'coach': 'quote', 'tally': 'Tally', 'crm': 'CRM', 'monday': 'Monday', 'pdf': 'PDF', 'id': 'ID', 'dm': 'DM', 'url': 'URL', 'ninja': 'Ninja', 'n8n': 'n8n', 'api': 'API'}
# (video, source time, heard, shown) for words that need context
AT = [('2', 484.98, 'to', 'as a'), ('2', 485.04, 'pdf.', 'PDF')]
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
w = json.load(open(aj)); w = w['words'] if isinstance(w, dict) else w
out, snapped, j = [], 0, 0
for q in w:
    k = j
    while k < len(est) and norm(est[k]['w']) != norm(q['w']): k += 1
    if k < len(est): j = k + 1; srct, v = est[k]['src'], est[k]['v']
    else: srct, v = (out[-1]['src'], out[-1]['v']) if out else (0, '1')
    i = int(round(q['s'] * 100)); lo = max(0, i - 15)
    m = lo + int(np.argmin(db[lo:i + 5])); s = q['s'] - 0.03
    if db[m] <= floor + 12:
        up = np.where(db[m:i + 30] > floor + 18)[0]
        prev = out[-1]['s'] if out else -1
        if len(up) and (m + up[0]) / 100 < q['s'] and (m + up[0]) / 100 >= prev + 0.1:
            s = (m + up[0]) / 100; snapped += 1
    raw = q['w']; core = raw.lower().strip('.,?!'); tail = raw[len(raw.rstrip('.,?!')):]
    txt = FIX[core] + tail if core in FIX else raw
    for vv, tt, heard, shown in AT:
        if v == vv and raw.lower() == heard and abs(srct - tt) < 0.03: txt = shown
    if not txt: continue
    out.append({'w': txt, 's': round(max(0, s), 3), 'e': round(max(q['e'], s + 0.05), 3), 'src': round(srct, 2), 'v': v})
glued = []
for x in out:
    if glued and (x['w'].startswith('-') or x['w'].startswith('.')):
        glued[-1]['w'] += x['w']; glued[-1]['e'] = x['e']; continue
    glued.append(x)
for p, q in zip(glued, glued[1:]):
    if q['s'] < p['s']: q['s'] = p['s']
json.dump(glued, open(f'src/ps/words_{cut}.json', 'w'))
print(cut, len(glued), 'words,', snapped, 'snapped to onsets')
