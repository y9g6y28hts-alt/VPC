"""
Primitivas DSP para el diseño sonoro (numpy + scipy). Sin muestras, sin música:
todo se sintetiza desde ruido, parciales inarmónicos y filtros, de forma
reproducible por semilla.
"""
from __future__ import annotations

import numpy as np
from scipy import signal as sps

SR = 48000
FPS = 30


def seg_s(frames: float) -> float:
    return frames / FPS


class Rand:
    def __init__(self, seed: int):
        self.g = np.random.default_rng(seed)

    def n(self, k: int) -> np.ndarray:
        return self.g.standard_normal(k)

    def u(self, a=0.0, b=1.0, size=None):
        return self.g.uniform(a, b, size)


def ns(d: float) -> int:
    return max(1, int(round(d * SR)))


def tt(k: int) -> np.ndarray:
    return np.arange(k) / SR


# ---------------------------------------------------------------- filtros
def sos_filter(x, kind, f, order=2):
    sos = sps.butter(order, f, btype=kind, fs=SR, output="sos")
    return sps.sosfiltfilt(sos, x) if len(x) > 30 else x


def lp(x, f, order=2):
    return sos_filter(x, "lowpass", min(f, SR / 2 - 100), order)


def hp(x, f, order=2):
    return sos_filter(x, "highpass", f, order)


def bp(x, fc, octaves=1.0, order=2):
    lo = fc / 2 ** (octaves / 2)
    hi = min(fc * 2 ** (octaves / 2), SR / 2 - 200)
    return sos_filter(x, "bandpass", [lo, hi], order)


def fft_gain(x, fn):
    k = len(x)
    m = 1 << int(np.ceil(np.log2(k + 1)))
    X = np.fft.rfft(x, m)
    f = np.maximum(np.fft.rfftfreq(m, 1 / SR), 1e-3)
    return np.fft.irfft(X * fn(f), m)[:k]


def pink(r: Rand, k):
    return fft_gain(r.n(k), lambda f: 1 / np.sqrt(np.maximum(f, 20) / 20)) * 4


def brown(r: Rand, k):
    return fft_gain(r.n(k), lambda f: 20 / np.maximum(f, 20)) * 3


def norm(x, peak=1.0):
    return x / (np.max(np.abs(x)) + 1e-12) * peak


def conv(x, ir):
    return sps.fftconvolve(x, ir)


# ---------------------------------------------------------------- STFT: filtros que se mueven
WIN, HOP = 2048, 256


def tv_bandpass(x, fc_fn, oct_fn, gain_fn=None):
    """Paso banda variable en el tiempo (centro y anchura en octavas)."""
    f, t, Z = sps.stft(x, fs=SR, nperseg=WIN, noverlap=WIN - HOP, boundary="even")
    f = np.maximum(f, 1.0)[:, None]
    tc = np.clip(t, 0, None)
    fc = np.asarray(fc_fn(tc))[None, :]
    bw = np.asarray(oct_fn(tc))[None, :]
    G = np.exp(-0.5 * (np.log2(f / fc) / (bw / 2.355)) ** 2)
    if gain_fn is not None:
        G = G * np.asarray(gain_fn(tc))[None, :]
    _, y = sps.istft(Z * G, fs=SR, nperseg=WIN, noverlap=WIN - HOP, boundary=True)
    return y[: len(x)] if len(y) >= len(x) else np.pad(y, (0, len(x) - len(y)))


# ---------------------------------------------------------------- envolventes
def env(k, attack, release, shape=2.5):
    t = tt(k)
    a = np.clip(t / max(attack, 1e-4), 0, 1) ** shape
    r = np.clip(1 - (t - attack) / max(release, 1e-4), 0, 1) ** shape
    return np.where(t < attack, a, r)


def dec(k, tau):
    return np.exp(-tt(k) / tau)


def fade(x, fin=0.002, fout=0.01):
    x = x.copy()
    a, b = min(ns(fin), len(x)), min(ns(fout), len(x))
    x[:a] *= np.linspace(0, 1, a)
    x[len(x) - b:] *= np.linspace(1, 0, b)
    return x


# ---------------------------------------------------------------- espacio
def place(x, p, width=0.0, dist=0.0):
    """Mono → estéreo: panorama de igual potencia + retardo interaural (≤0,4 ms)
    + distancia (filtro de aire). p en [-1, 1], escalar o por muestra."""
    p = np.clip(p, -1, 1)
    if dist > 0:
        x = lp(x, 16000 * (1 - 0.75 * dist) + 800)
    a = (p + 1) * np.pi / 4
    L, R = x * np.cos(a), x * np.sin(a)
    pm = float(np.mean(p)) if np.ndim(p) else float(p)
    d = int(abs(pm) * 0.00038 * SR)
    if d > 0:
        if pm > 0:
            L = np.concatenate([np.zeros(d), L[:-d]])
        else:
            R = np.concatenate([np.zeros(d), R[:-d]])
    st = np.vstack([L, R])
    if width > 0:
        st = widen(st, width)
    return st


def widen(st, amount):
    m = (st[0] + st[1]) / 2
    s = (st[0] - st[1]) / 2
    # lado sintético decorrelado (paso todo de fase aleatoria)
    k = len(m)
    mm = 1 << int(np.ceil(np.log2(k + 1)))
    X = np.fft.rfft(m, mm)
    ph = np.exp(1j * np.random.default_rng(k % 9973).uniform(0, 2 * np.pi, X.shape))
    deco = np.fft.irfft(X * ph, mm)[:k]
    s = s + deco * amount * 0.5
    return np.vstack([m + s, m - s])


def stereo_noise(r: Rand, k, color="pink"):
    gen = pink if color == "pink" else brown
    return np.vstack([gen(r, k), gen(r, k)])


# ---------------------------------------------------------------- reverberación
def reverb_ir(r: Rand, t60=1.8, damp=5200.0, pre=0.014, size=1.0):
    k = ns(t60 * 1.3)
    t = tt(k)
    out = []
    for ch in range(2):
        nz = r.n(k)
        low = lp(nz, 600) * np.exp(-6.9 * t / (t60 * 1.1))
        mid = bp(nz, 2000, 2.5) * np.exp(-6.9 * t / (t60 * 0.8))
        high = hp(nz, damp) * 0.4 * np.exp(-6.9 * t / (t60 * 0.32))
        tail = (low + mid + high) * (1 - np.exp(-t / (0.018 * size)))
        ir = np.zeros(k + ns(pre))
        ir[ns(pre):] = tail * 0.1
        for _ in range(11):                                 # primeras reflexiones
            at = ns(pre + r.u(0.003, 0.05) * size)
            ir[at] += r.u(-0.45, 0.45)
        out.append(ir)
    return np.vstack(out)


def apply_ir(st, ir):
    return np.vstack([conv(st[0], ir[0]), conv(st[1], ir[1])])


# ---------------------------------------------------------------- dinámica y medida
def k_weight(x):
    """Ponderación K de ITU-R BS.1770 a 48 kHz."""
    b1 = [1.53512485958697, -2.69169618940638, 1.19839281085285]
    a1 = [1.0, -1.69065929318241, 0.73248077421585]
    b2 = [1.0, -2.0, 1.0]
    a2 = [1.0, -1.99004745483398, 0.99007225036621]
    return sps.lfilter(b2, a2, sps.lfilter(b1, a1, x))


def lufs(st):
    """Sonoridad integrada (BS.1770-4: bloques de 400 ms, compuertas -70 / -10)."""
    y = np.vstack([k_weight(st[0]), k_weight(st[1])])
    blk, hop = ns(0.4), ns(0.1)
    ms = []
    for i in range(0, y.shape[1] - blk, hop):
        ms.append(np.mean(y[:, i:i + blk] ** 2, axis=1).sum())
    ms = np.array(ms)
    L = -0.691 + 10 * np.log10(ms + 1e-12)
    g1 = ms[L > -70]
    rel = -0.691 + 10 * np.log10(g1.mean()) - 10
    g2 = ms[(L > -70) & (L > rel)]
    return -0.691 + 10 * np.log10(g2.mean())


def true_peak(st):
    up = sps.resample_poly(st, 4, 1, axis=1)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


def limiter(st, ceiling_db=-1.0, release=0.12, look=0.005):
    """Limitador con anticipación sobre picos sobremuestreados ×4."""
    ceil = 10 ** (ceiling_db / 20)
    up = sps.resample_poly(st, 4, 1, axis=1)
    pk = np.max(np.abs(up), axis=0).reshape(-1, 4).max(axis=1)[: st.shape[1]]
    blk = 16
    nb = int(np.ceil(len(pk) / blk))
    p = np.pad(pk, (0, nb * blk - len(pk))).reshape(nb, blk).max(axis=1)
    la = max(1, int(look * SR / blk))
    p = np.maximum.reduce([np.roll(p, -k) for k in range(la + 1)])
    need = np.minimum(1.0, ceil / np.maximum(p, 1e-9))
    g = np.ones(nb)
    cur = 1.0
    coef = np.exp(-blk / (release * SR))
    for i in range(nb):
        cur = need[i] if need[i] < cur else need[i] + (cur - need[i]) * coef
        g[i] = cur
    # suavizado de ataque para no generar clics
    g = np.convolve(np.pad(g, (la, la), mode="edge"), np.hanning(2 * la + 1) / np.hanning(2 * la + 1).sum(), "valid")
    g = np.minimum(g, np.minimum(1.0, ceil / np.maximum(p, 1e-9)))
    gs = np.interp(np.arange(st.shape[1]), np.arange(nb) * blk + blk / 2, g)
    return st * gs, 20 * np.log10(g.min())
