"""Espectrograma de control con las fronteras de plano y los acontecimientos clave.
uso: python espectro.py audio.wav salida.png"""
import os, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import signal as sps
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "montaje"))
from linea_tiempo import START, TOTAL, FPS

w = wave.open(sys.argv[1]); n = w.getnframes(); sr = w.getframerate()
raw = np.frombuffer(w.readframes(n), np.uint8).reshape(-1, 2, 3).astype(np.int32)
x = ((raw[..., 0] | (raw[..., 1] << 8) | (raw[..., 2] << 16)) << 8 >> 8) / 2 ** 23
m = x.mean(1)
f, t, Z = sps.stft(m, fs=sr, nperseg=4096, noverlap=4096 - 480)
S = 20 * np.log10(np.abs(Z) + 1e-9)
W, Hs, Hw = 2400, 420, 140
fl = np.geomspace(25, 20000, Hs)
cols = np.interp(np.linspace(0, len(t) - 1, W), np.arange(len(t)), np.arange(len(t))).astype(int)
img = np.zeros((Hs, W))
for i, fr in enumerate(fl[::-1]):
    img[i] = S[np.searchsorted(f, fr), cols]
img = np.clip((img + 110) / 80, 0, 1)
rgb = (np.stack([img ** 1.2, img ** 1.6, img ** 3], -1) * 255).astype(np.uint8)
wav = np.full((Hw, W, 3), 12, np.uint8)
env = np.abs(x).max(1)
for c in range(W):
    a, b = int(c / W * len(env)), int((c + 1) / W * len(env))
    v = env[a:b].max() if b > a else 0
    h = int(v * (Hw / 2 - 4))
    wav[Hw // 2 - h:Hw // 2 + h, c] = (200, 200, 195)
out = Image.fromarray(np.vstack([rgb, wav]))
d = ImageDraw.Draw(out)
font = ImageFont.load_default()
for k, s in START.items():
    X = int(s / TOTAL * W); d.line([(X, 0), (X, Hs + Hw)], fill=(255, 77, 28), width=1); d.text((X + 3, 3), k, fill=(255, 255, 255), font=font)
for s in range(0, int(TOTAL / FPS) + 1):
    X = int(s * FPS / TOTAL * W); d.text((X + 2, Hs + Hw - 12), f"{s}s", fill=(140, 140, 140), font=font)
out.save(sys.argv[2])
