"""Final word timings for one cut (times on that cut's sped-up voiceover), with display spelling fixed.
Starts are refined against the audio: a word coming out of silence snaps to its energy onset; others move
30 ms earlier (the aligner's measured lag). Each word keeps 'src' (its time in the original video).
usage: python3 scripts/inv_words.py <cut> <aligned_on_vo.json>  -> src/inv/words_<cut>.json"""
import json, re, subprocess, sys
import numpy as np
cut, aj = sys.argv[1:3]
src = f'public/media/inv_vo_{cut}.wav'
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
n = len(a) // 160
db = 20 * np.log10(np.sqrt(np.mean(a[:n * 160].reshape(n, 160) ** 2, axis=1)) + 1e-6)
floor = np.percentile(db, 10)
est = json.load(open(f'src/inv/est_{cut}.json'))
FIX = {'entity': 'n8n', 'entity.': 'n8n.', 'grog': 'Groq', 'rock': 'Groq', 'page': 'paid', 'page.': 'paid.', 'page,': 'paid,',
       'ska': 'SKU', 'leads': 'lead', 'audience': 'urgent', 'match': 'merge'}
# (source time, heard, shown) for words that need context
AT = [(21.24, 'work.', 'week.'), (28.40, 'real', 'Fernwood'), (28.66, 'goods', 'Goods'), (696.04, 'view', 'build'), (105.9, 'entity', 'Shopify')]
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
w = json.load(open(aj)); w = w['words'] if isinstance(w, dict) else w
out, snapped, j = [], 0, 0
for q in w:
    # source time: next estimate with the same text, in order
    k = j
    while k < len(est) and norm(est[k]['w']) != norm(q['w']): k += 1
    if k < len(est): j = k + 1; srct = est[k]['src']
    else: srct = out[-1]['src'] if out else 0
    i = int(round(q['s'] * 100)); lo = max(0, i - 15)
    m = lo + int(np.argmin(db[lo:i + 5])); s = q['s'] - 0.03
    if db[m] <= floor + 12:
        up = np.where(db[m:i + 30] > floor + 18)[0]
        prev = out[-1]['s'] if out else -1
        if len(up) and (m + up[0]) / 100 < q['s'] and (m + up[0]) / 100 >= prev + 0.1:
            s = (m + up[0]) / 100; snapped += 1
    txt = FIX.get(q['w'].lower(), q['w'])
    for tt, heard, shown in AT:
        if q['w'].lower() == heard and abs(srct - tt) < 0.6: txt = shown
    if txt.lower() == 'note' and 320 < srct < 330: txt = 'node'
    out.append({'w': txt, 's': round(max(0, s), 3), 'e': round(max(q['e'], s + 0.05), 3), 'src': round(srct, 2)})
# glue split tokens ("e" "-commerce", "a" ".m.") into one word
glued = []
for x in out:
    if glued and (x['w'].startswith('-') or x['w'].startswith('.')):
        glued[-1]['w'] += x['w']; glued[-1]['e'] = x['e']; continue
    glued.append(x)
for x in glued:
    x['w'] = x['w'].replace('a.m.', 'AM').replace('-commerce', 'commerce')
    if x['w'] == 'a.m.': x['w'] = 'AM'
for p, q in zip(glued, glued[1:]):
    if q['s'] < p['s']: q['s'] = p['s']
json.dump(glued, open(f'src/inv/words_{cut}.json', 'w'))
print(cut, len(glued), 'words,', snapped, 'snapped to onsets')
