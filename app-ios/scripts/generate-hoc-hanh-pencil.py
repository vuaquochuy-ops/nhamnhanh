#!/usr/bin/env python3
"""Tạo assets/sounds/pencil.wav cho Học Hành trên app native.

Bản web tổng hợp tiếng bút chì bằng Web Audio (src/hocHanh/audio.ts: nhiễu hồng ->
highpass 380 Hz -> bandpass 1250 Hz Q .55 -> lowpass 2600 Hz, gain .1, kéo 1,1 s).
expo-audio không có Web Audio nên app phát file WAV dựng lại đúng chuỗi lọc đó.
"""
import math, random, struct, wave, pathlib
SR, SECONDS, TAIL = 44100, 1.1, .25
random.seed(20261116)
n = int(SR * (SECONDS + TAIL))
b0 = b1 = b2 = 0.0
raw = []
for _ in range(n):
    w = random.random() * 2 - 1
    b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913
    raw.append((b0 + b1 + b2 + w * .1848) * .18)
def biquad(x, kind, f, q=.7071):
    w0 = 2 * math.pi * f / SR; a = math.sin(w0) / (2 * q); c = math.cos(w0)
    if kind == 'hp': b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]
    elif kind == 'lp': b = [(1 - c) / 2, 1 - c, (1 - c) / 2]
    else: b = [a, 0, -a]
    A = [1 + a, -2 * c, 1 - a]
    b = [v / A[0] for v in b]; A = [v / A[0] for v in A]
    y = []; x1 = x2 = y1 = y2 = 0.0
    for s in x:
        o = b[0] * s + b[1] * x1 + b[2] * x2 - A[1] * y1 - A[2] * y2
        x2, x1, y2, y1 = x1, s, y1, o; y.append(o)
    return y
sig = biquad(biquad(biquad(raw, 'hp', 380), 'bp', 1250, .55), 'lp', 2600)
out = []
for i, s in enumerate(sig):
    t = i / SR
    g = .1 * (1 - math.exp(-t / .03)) if t < SECONDS else .1 * (1 - math.exp(-SECONDS / .03)) * math.exp(-(t - SECONDS) / .05)
    out.append(s * g)
peak = max(abs(v) for v in out)
scale = min(1.0, .5 / peak) if peak else 1.0  # web không chuẩn hoá; chỉ chặn clip
path = pathlib.Path(__file__).resolve().parent.parent / 'assets/sounds/pencil.wav'
with wave.open(str(path), 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v * scale)) * 32767)) for v in out))
print(path, f'peak={peak:.3f}', f'{len(out)/SR:.2f}s')
