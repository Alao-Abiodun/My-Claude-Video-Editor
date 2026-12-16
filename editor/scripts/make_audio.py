"""Synthesize an original lo-fi/tech music bed and UI sound effects.

Usage: python3 make_audio.py <out_dir> <music_seconds>
Writes music.wav and sfx/{pop,whoosh,thud,slap,tick,hit}.wav
"""
import sys, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
rng = np.random.default_rng(7)


def lp(x, hz, order=4):
    return sosfilt(butter(order, hz, "low", fs=SR, output="sos"), x)


def hp(x, hz, order=2):
    return sosfilt(butter(order, hz, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)


def env(n, a, d):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
    return e


def note_hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def save(path, x, peak=0.9):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    wavfile.write(path, SR, (x * 32767).astype(np.int16))


# ---------------- music ----------------
def music(seconds, bpm=84):
    beat = 60 / bpm
    n = int(seconds * SR)
    out = np.zeros(n)
    # Fmaj9 - Em7 - Dm9 - Cmaj7 (warm, mellow)
    chords = [[53, 57, 60, 64, 67], [52, 55, 59, 62], [50, 53, 57, 60, 64], [48, 52, 55, 59, 62]]
    bass = [41, 40, 38, 36]
    bar = 4 * beat
    t_all = np.arange(n) / SR
    # keys: electric-piano-ish (sine + soft 2nd harmonic, tremolo)
    keys = np.zeros(n)
    bars = int(seconds / bar) + 1
    for b in range(bars):
        ch = chords[b % 4]
        for hit, ln in [(0, 2.6 * beat), (2.5 * beat, 1.4 * beat)]:
            s = int((b * bar + hit) * SR)
            L = int(ln * SR)
            if s >= n:
                continue
            L = min(L, n - s)
            t = np.arange(L) / SR
            e = env(L, 0.02, 1.4)
            for i, m in enumerate(ch):
                f = note_hz(m) * (1 + 0.0015 * np.sin(2 * np.pi * 0.3 * t + i))
                tone = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
                keys[s:s + L] += tone * e * (0.18 if hit == 0 else 0.11) * (1 + 0.15 * np.sin(2 * np.pi * 4.5 * t))
        # bass
        s = int(b * bar * SR)
        L = min(int(bar * SR), n - s)
        if L > 0:
            t = np.arange(L) / SR
            f = note_hz(bass[b % 4])
            keys[s:s + L] += 0.55 * np.sin(2 * np.pi * f * t) * env(L, 0.01, 1.8)
    keys = lp(keys, 2200)
    # drums
    drums = np.zeros(n)
    kick_L = int(0.35 * SR)
    tk = np.arange(kick_L) / SR
    kick = np.sin(2 * np.pi * (45 + 90 * np.exp(-tk * 30)) * tk) * np.exp(-tk * 9)
    sn_L = int(0.25 * SR)
    snare = bp(rng.standard_normal(sn_L), 900, 5000) * np.exp(-np.arange(sn_L) / SR * 18) * 0.5
    hh_L = int(0.06 * SR)
    hat = hp(rng.standard_normal(hh_L), 7000) * np.exp(-np.arange(hh_L) / SR * 70) * 0.18
    eighth = beat / 2
    steps = int(seconds / eighth)
    for i in range(steps):
        swing = 0.06 * beat if i % 2 else 0
        s = int((i * eighth + swing) * SR)
        pos = i % 8
        def add(x, g=1.0):
            L = min(len(x), n - s)
            if L > 0:
                drums[s:s + L] += x[:L] * g
        if pos in (0, 5):
            add(kick, 0.9)
        if pos in (2, 6):
            add(snare, 0.8)
        add(hat, 0.9 if i % 2 == 0 else 0.55)
    drums = lp(drums, 6000)
    # vinyl crackle + hiss
    crackle = np.zeros(n)
    idx = rng.integers(0, n, int(seconds * 12))
    crackle[idx] = rng.uniform(-1, 1, len(idx))
    crackle = bp(crackle, 1500, 6000) * 0.25 + lp(rng.standard_normal(n), 3000) * 0.006
    mix = keys * 0.7 + drums * 0.55 + crackle
    # fade in/out
    fi = int(1.5 * SR); fo = int(3.5 * SR)
    mix[:fi] *= np.linspace(0, 1, fi)
    mix[-fo:] *= np.linspace(1, 0, fo)
    # soft saturation for warmth
    mix = np.tanh(mix * 1.4)
    return mix


# ---------------- sfx ----------------
def pop():
    L = int(0.12 * SR); t = np.arange(L) / SR
    f = 380 + 900 * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 32)


def whoosh(d=0.55):
    L = int(d * SR); t = np.arange(L) / SR
    x = rng.standard_normal(L)
    out = np.zeros(L)
    # sweep a band-pass upward by blending segments
    seg = 40
    for k in range(seg):
        a, b = k * L // seg, (k + 1) * L // seg
        c = 300 + 3500 * (k / seg) ** 1.5
        out[a:b] = bp(x, c * 0.7, min(c * 1.4, 18000))[a:b]
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return out * e


def thud():
    L = int(0.5 * SR); t = np.arange(L) / SR
    return np.sin(2 * np.pi * (40 + 60 * np.exp(-t * 20)) * t) * np.exp(-t * 7) + lp(rng.standard_normal(L), 400) * np.exp(-t * 25) * 0.4


def tick():
    L = int(0.03 * SR); t = np.arange(L) / SR
    return np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 200)


def slap():
    L = int(0.25 * SR); t = np.arange(L) / SR
    return bp(rng.standard_normal(L), 600, 4000) * np.exp(-t * 30) + 0.6 * np.sin(2 * np.pi * 120 * t) * np.exp(-t * 25)


def hit():
    L = int(1.2 * SR); t = np.arange(L) / SR
    sub = np.sin(2 * np.pi * (38 + 70 * np.exp(-t * 15)) * t) * np.exp(-t * 3.5)
    air = lp(rng.standard_normal(L), 1200) * np.exp(-t * 8) * 0.3
    return sub + air


if __name__ == "__main__":
    out = sys.argv[1]
    secs = float(sys.argv[2])
    os.makedirs(os.path.join(out, "sfx"), exist_ok=True)
    save(os.path.join(out, "music.wav"), music(secs, float(sys.argv[3]) if len(sys.argv) > 3 else 84), 0.8)
    for name, fn in dict(pop=pop, whoosh=whoosh, thud=thud, tick=tick, slap=slap, hit=hit).items():
        save(os.path.join(out, "sfx", name + ".wav"), fn(), 0.85)
    print("ok")
