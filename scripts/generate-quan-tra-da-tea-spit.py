"""Procedural "tea spit" SFX for Quán Trà Đá (EP05 S43, Lực spits his tea forward).

Layers: lip burst ("phụt" plosive thump), wet spray hiss with sputter flutter, droplet splatter ticks.
Stdlib only, deterministic (fixed seed). Output: src/quan-tra-da/assets/sfx/tea_spit.wav, 48 kHz stereo 16-bit,
peak-normalized to -1 dBFS. Run: python scripts/generate-quan-tra-da-tea-spit.py
"""
import math
import random
import struct
import wave
from pathlib import Path

SR = 48000
DUR = 0.85
N = int(SR * DUR)
rng = random.Random(4305)
OUT = Path(__file__).resolve().parent.parent / 'src' / 'quan-tra-da' / 'assets' / 'sfx' / 'tea_spit.wav'


def one_pole_lp(x, cutoff):
    a = math.exp(-2 * math.pi * cutoff / SR)
    y, prev = [0.0] * len(x), 0.0
    for i, v in enumerate(x):
        prev = (1 - a) * v + a * prev
        y[i] = prev
    return y


def one_pole_hp(x, cutoff):
    lp = one_pole_lp(x, cutoff)
    return [v - l for v, l in zip(x, lp)]


def band(x, lo, hi, order=2):
    y = x
    for _ in range(order):
        y = one_pole_hp(y, lo)
        y = one_pole_lp(y, hi)
    return y


noise = [rng.uniform(-1, 1) for _ in range(N)]
out = [0.0] * N

# 1) Lip burst: low thump (pitch drop 140→55 Hz) + lowpassed noise puff, ~60 ms.
burst_noise = one_pole_lp(one_pole_lp(noise, 900), 900)
phase = 0.0
for i in range(int(0.09 * SR)):
    t = i / SR
    f = 55 + 85 * math.exp(-t / 0.012)
    phase += 2 * math.pi * f / SR
    env = (1 - math.exp(-t / 0.0015)) * math.exp(-t / 0.022)
    out[i] += 0.9 * env * math.sin(phase) + 1.6 * env * burst_noise[i]

# 2) Wet spray hiss "pshhh": band noise 1.2–7 kHz, fast attack, sputter flutter, ~0.5 s tail.
hiss = band(noise, 1200, 7000)
flutter_rate = 38.0
fphase = 0.0
for i in range(N):
    t = i / SR - 0.008
    if t < 0:
        continue
    env = (1 - math.exp(-t / 0.012)) * (0.75 * math.exp(-t / 0.16) + 0.25 * math.exp(-t / 0.42))
    fphase += 2 * math.pi * (flutter_rate + 14 * math.sin(2 * math.pi * 3.1 * t)) / SR
    sputter = 0.62 + 0.38 * (0.5 + 0.5 * math.sin(fphase)) ** 2
    out[i] += 2.4 * env * sputter * hiss[i]

# 3) Mid "spray body" (gives weight on phone speakers): 350–1500 Hz noise, short.
body = band(noise[::-1], 350, 1500)
for i in range(N):
    t = i / SR - 0.005
    if t < 0:
        continue
    env = (1 - math.exp(-t / 0.008)) * math.exp(-t / 0.09)
    out[i] += 1.5 * env * body[i]

# 4) Droplet splatter: short decaying clicks/drips landing 0.14–0.62 s.
for _ in range(22):
    start = rng.uniform(0.14, 0.62)
    freq = rng.uniform(1400, 3800)
    amp = rng.uniform(0.12, 0.32) * (1.0 if start < 0.4 else 0.6)
    decay = rng.uniform(0.004, 0.012)
    s0 = int(start * SR)
    for k in range(int(0.05 * SR)):
        if s0 + k >= N:
            break
        t = k / SR
        env = math.exp(-t / decay)
        chirp = freq * (1 + 0.6 * math.exp(-t / 0.003))
        out[s0 + k] += amp * env * (0.7 * math.sin(2 * math.pi * chirp * t) + 0.5 * noise[(s0 + k * 7) % N])

# Fade-out and normalize to -1 dBFS.
fade = int(0.08 * SR)
for i in range(fade):
    out[N - 1 - i] *= i / fade
peak = max(abs(v) for v in out) or 1.0
gain = 10 ** (-1 / 20) / peak
OUT.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(OUT), 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    frames = bytearray()
    for i, v in enumerate(out):
        left = v * gain
        right = (v * 0.92 + 0.08 * out[max(0, i - 24)]) * gain  # tiny stereo width
        frames += struct.pack('<hh', int(max(-1, min(1, left)) * 32767), int(max(-1, min(1, right)) * 32767))
    w.writeframes(bytes(frames))
print(f'wrote {OUT} ({DUR}s)')
