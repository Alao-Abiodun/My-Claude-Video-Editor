"""Sped-up voiceover for the main-video reel. Nothing is cut.

Every phrase plays at 1.2x; a phrase whose syllable rate would pass 7.0 syl/s at 1.2x
(rushed) plays at 1.1x. Pauses play at 1.2x. Pitch/formants are kept (Rubber Band).
Segments are split in the middle of pauses so the joins are silent.

usage: python3 scripts/make_main_reel_vo.py  -> public/media/main_reel_vo.wav, src/mreel/tempo.json
"""
import json, re, subprocess, os, tempfile

SRC = 'public/media/main.mp4'
FAST, SAFE, LIMIT = 1.2, 1.1, 6.8  # 6.8: "trigger the shipped email" lost the -ed at 1.2x
words = json.load(open('src/words.json'))
spans = json.load(open('src/speech.json'))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC], capture_output=True, text=True).stdout)

def syl(t):
    t = re.sub(r'[^a-z]', '', t.lower()); n = len(re.findall(r'[aeiouy]+', t))
    if t.endswith('e') and n > 1: n -= 1
    return max(1, n)

cuts = [0.0] + [(spans[i][1] + spans[i + 1][0]) / 2 for i in range(len(spans) - 1)] + [dur]
segs = []
for i, (a, b) in enumerate(spans):
    ws = [w for w in words if a - 0.05 <= w['s'] < b]
    rate = sum(syl(w['w']) for w in ws) / (b - a)
    tempo = FAST if rate * FAST <= LIMIT else SAFE
    segs.append({'a': cuts[i], 'b': cuts[i + 1], 'tempo': tempo, 'rate_out': round(rate * tempo, 2), 'text': ' '.join(w['w'] for w in ws)})

tmp = tempfile.mkdtemp()
parts, t_out = [], 0.0
for i, s in enumerate(segs):
    f = f'{tmp}/{i:02d}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f"{s['a']:.4f}", '-to', f"{s['b']:.4f}", '-i', SRC, '-vn', '-ac', '2', '-ar', '48000',
                    '-af', f"rubberband=tempo={s['tempo']}:pitchq=quality:formant=preserved:window=standard", f], check=True)
    real = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    s['out_a'] = round(t_out, 4); t_out += real; s['out_b'] = round(t_out, 4)
    parts.append(f)
open(f'{tmp}/list.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts))
os.makedirs('src/mreel', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/list.txt', '-c', 'pcm_s16le', 'public/media/main_reel_vo.wav'], check=True)
json.dump(segs, open('src/mreel/tempo.json', 'w'), indent=1)
for s in segs:
    print(f"{s['a']:6.2f}-{s['b']:6.2f} -> {s['out_a']:6.2f}-{s['out_b']:6.2f}  x{s['tempo']}  {s['rate_out']} syl/s  {s['text'][:50]}")
print('total', round(t_out, 2), 's (original', round(dur, 2), ')')
