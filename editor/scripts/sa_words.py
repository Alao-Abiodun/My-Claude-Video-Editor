"""Final word timings for one Sales Assistant cut (times on that cut's sped-up voiceover), with display spelling fixed.
Same method as inv_words.py: onset snap out of silence, else -30 ms. Each word keeps 'src' and 'v' (I=intro, B=build).
usage: python3 scripts/sa_words.py <cut> <aligned_on_vo.json>  -> src/sa/words_<cut>.json"""
import json, re, subprocess, sys
import numpy as np
cut, aj = sys.argv[1:3]
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'public/media/sa_vo_{cut}.wav', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
n = len(a) // 160
db = 20 * np.log10(np.sqrt(np.mean(a[:n * 160].reshape(n, 160) ** 2, axis=1)) + 1e-6)
floor = np.percentile(db, 10)
est = json.load(open(f'src/sa/est_{cut}.json'))
FIX = {'upspot': 'HubSpot', 'upspots': "HubSpot's", 'hubspiote': 'HubSpot', 'usbot': 'HubSpot', 'hubspot': 'HubSpot',
       'pycon': 'Pinecone', 'python': 'Pinecone', 'convector': 'Pinecone', 'goku': 'Google', 'escalade': 'escalate', 'escalet': 'escalate',
       'gloss': 'growth', 'chart': 'chat', "woman's": "human's", 'inboutes': 'inboxes', 'forced': 'false', 'grandeur': 'grounded',
       'chocks': 'chunks', 'module': 'model', 'trade': 'thread', 'invents': 'events', 'stutter': 'Starter', 'locked': 'logged',
       'llmv': 'LLM', 'labor': 'labelled', 'chance': 'chat', 'height': 'freight', 'speeds': 'splits', 'die': '', 'granted': 'grounded', 'rag': 'RAG',
       'ai': 'AI', 'llm': 'LLM', 'api': 'API', 'slack': 'Slack', 'openai': 'OpenAI', 'b2b': 'B2B'}
# (video, source time, heard, shown) for words that need context
AT = [('B', 594.9, 'test,', 'the text,'), ('I', 117.7, 'anything', 'entire'), ('B', 380.0, 'world', 'whole'), ('B', 425.0, 'by', ''),
      ('I', 13.6, 'you', 'it'), ('B', 9.58, 'height,', ''), ('B', 153.5, 'brand', 'plan')]
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
w = json.load(open(aj)); w = w['words'] if isinstance(w, dict) else w
out, snapped, j = [], 0, 0
for q in w:
    k = j
    while k < len(est) and norm(est[k]['w']) != norm(q['w']): k += 1
    if k < len(est): j = k + 1; srct, v = est[k]['src'], est[k]['v']
    else: srct, v = (out[-1]['src'], out[-1]['v']) if out else (0, 'I')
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
        if v == vv and raw.lower() == heard and abs(srct - tt) < 0.9: txt = shown
    if not txt: continue
    out.append({'w': txt, 's': round(max(0, s), 3), 'e': round(max(q['e'], s + 0.05), 3), 'src': round(srct, 2), 'v': v})
glued = []
for x in out:
    if glued and (x['w'].startswith('-') or x['w'].startswith('.')):
        glued[-1]['w'] += x['w'].lstrip('-'); glued[-1]['e'] = x['e']; continue
    glued.append(x)
for p, q in zip(glued, glued[1:]):
    if q['s'] < p['s']: q['s'] = p['s']
json.dump(glued, open(f'src/sa/words_{cut}.json', 'w'))
print(cut, len(glued), 'words,', snapped, 'snapped to onsets')
