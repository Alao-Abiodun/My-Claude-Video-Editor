"""Measure highlight-vs-voice sync in a rendered video.

usage: python3 scripts/sync_check.py <video.mp4> <aligned_render.json> <checks.json>

checks.json: [{"word": "order", "near": 4.66, "region": [y0, y1], "kind": "orange"|"change"}, ...]
  word/near   -> the spoken word; its start is looked up in aligned_render.json, which is
                 forced alignment run on THIS file's audio (so the voice side is measured, not assumed)
  region      -> vertical band of the 1080x1920 frame where the highlight lives
  kind        -> "orange": count gradient/orange pixels; "change": frame-to-frame pixel change

For each check it decodes the frames around the word, finds the first frame where the
highlight shows up, and prints the delta (highlight frame - word start) in ms.
Negative = highlight early, positive = late. Caption onset is measured the same way.
"""
import json, subprocess, sys
import numpy as np

FPS = 30
W, H = 540, 960  # frames decoded at half size (H set from the video in main)
CAP = (1380, 1700)


def frames(video, f0, n):
    # seek 2 s early, keep absolute timestamps, then pick frames by exact frame number
    cmd = ['ffmpeg', '-v', 'error', '-copyts', '-ss', f'{max(0, f0 / FPS - 2):.4f}', '-i', video,
           '-vf', f"select='between(round(t*{FPS}),{f0},{f0 + n - 1})',scale={W}:{H}",
           '-vsync', '0', '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.int16)


def band(a, y0, y1):
    return a[:, y0 // 2:y1 // 2]


def orange(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return ((r > 215) & (g > 70) & (g < 215) & (b < 110) & (r - b > 140)).sum(axis=(1, 2))


def white(a):
    return (a.min(axis=-1) > 235).sum(axis=(1, 2))


def onset(series, lo=4, hi=17):
    """frame index of the strongest upward step in the window around the word"""
    s = np.asarray(series, float)
    d = np.diff(s)
    i = int(np.argmax(d[lo - 1:hi])) + lo
    return i if d[i - 1] > max(150.0, 0.2 * (s.max() - s.min())) else None


def change_onset(a):
    d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2, 3))
    base = np.median(d[:6]) + 0.5
    for i, v in enumerate(d):
        if i >= 4 and v > max(3 * base, 1.5):
            return i + 1
    return None


def main():
    global H
    video, aligned, checks = sys.argv[1:4]
    wh = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout.split(',')
    H = int(int(wh[1]) * W / int(wh[0]))
    words = json.load(open(aligned))
    words = words['words'] if isinstance(words, dict) else words
    rows = []
    for c in json.load(open(checks)):
        keys = [k.lower() for k in [c['word']] + c.get('alias', [])]
        cand = [w for w in words if w['w'].lower().strip('.,!?:;') in keys]
        w = min(cand, key=lambda w: abs(w['s'] - c['near']))
        t = w['s']
        f_word = t * FPS
        f0 = int(round(f_word)) - 10
        a = frames(video, f0, 21)
        reg = band(a, *c['region'])
        idx = onset(orange(reg)) if c.get('kind', 'orange') == 'orange' else change_onset(reg)
        cap = onset(orange(band(a, *c.get('cap', CAP))))
        hl = None if idx is None else (f0 + idx) / FPS
        cp = None if cap is None else (f0 + cap) / FPS
        if c.get('nocap'): cp = None
        rows.append((c['word'], t, hl, cp))
        fmt = lambda x: '   n/a' if x is None else f'{(x - t) * 1000:+6.0f}'
        print(f"{c['word']:>10}  voice {t:7.2f}s  highlight {fmt(hl)} ms  caption {fmt(cp)} ms")
    json.dump(rows, open(checks.replace('.json', '_result.json'), 'w'))


if __name__ == '__main__':
    main()
