"""
OVERLOOK — procedural sound design engine (numpy only, no samples, no music).

Every sound is synthesised from noise, sine partials and filters, so the
whole soundtrack is original and reproducible from a seed. Sounds are placed
on the same frame marks that drive the picture (src/films/*/timeline.json),
which is what keeps picture and sound in sync.
"""
from __future__ import annotations

import numpy as np

SR = 48000
FPS = 30


def sec(frames: float) -> float:
    return frames / FPS


# ---------------------------------------------------------------- basics
class Rand:
    def __init__(self, seed: int):
        self.g = np.random.default_rng(seed)

    def noise(self, n: int) -> np.ndarray:
        return self.g.standard_normal(n)

    def uniform(self, a=0.0, b=1.0, size=None):
        return self.g.uniform(a, b, size)


def tt(n: int) -> np.ndarray:
    return np.arange(n) / SR


def ns(d: float) -> int:
    return max(1, int(round(d * SR)))


def fft_gain(x: np.ndarray, gain_fn) -> np.ndarray:
    """Zero-phase static filter: multiply the spectrum by gain_fn(freqs)."""
    n = len(x)
    m = 1 << int(np.ceil(np.log2(n + 1)))
    X = np.fft.rfft(x, m)
    f = np.fft.rfftfreq(m, 1 / SR)
    y = np.fft.irfft(X * gain_fn(np.maximum(f, 1e-3)), m)[:n]
    return y


def lowpass(x, fc, order=2):
    return fft_gain(x, lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * order)))


def highpass(x, fc, order=2):
    return fft_gain(x, lambda f: 1 / np.sqrt(1 + (fc / f) ** (2 * order)))


def bandpass(x, fc, octaves=1.0):
    return fft_gain(x, lambda f: np.exp(-0.5 * (np.log2(f / fc) / (octaves / 2.355)) ** 2))


def pink(r: Rand, n: int) -> np.ndarray:
    return fft_gain(r.noise(n), lambda f: 1 / np.sqrt(np.maximum(f, 20) / 20)) * 4


def brown(r: Rand, n: int) -> np.ndarray:
    return fft_gain(r.noise(n), lambda f: 20 / np.maximum(f, 20)) * 3


def norm(x, peak=1.0):
    m = np.max(np.abs(x)) + 1e-12
    return x / m * peak


def conv(x: np.ndarray, ir: np.ndarray) -> np.ndarray:
    n = len(x) + len(ir) - 1
    m = 1 << int(np.ceil(np.log2(n)))
    return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:n]


# ---------------------------------------------------------------- STFT tools
WIN = 2048
HOP = 256


def stft(x):
    w = np.hanning(WIN)
    pad = np.concatenate([np.zeros(WIN), x, np.zeros(WIN)])
    frames = 1 + (len(pad) - WIN) // HOP
    idx = np.arange(WIN)[None, :] + HOP * np.arange(frames)[:, None]
    return np.fft.rfft(pad[idx] * w, axis=1), len(x)


def istft(S, n):
    w = np.hanning(WIN)
    frames = S.shape[0]
    out = np.zeros(WIN + HOP * (frames - 1))
    wsum = np.zeros_like(out)
    y = np.fft.irfft(S, WIN, axis=1) * w
    for i in range(frames):
        out[i * HOP : i * HOP + WIN] += y[i]
        wsum[i * HOP : i * HOP + WIN] += w * w
    out /= np.maximum(wsum, 1e-6)
    return out[WIN : WIN + n]


def tv_bandpass(x, fc_fn, width_oct_fn):
    """Time-varying band-pass (moving centre frequency) — the core of whooshes."""
    S, n = stft(x)
    f = np.fft.rfftfreq(WIN, 1 / SR)
    f = np.maximum(f, 1)
    times = (np.arange(S.shape[0]) * HOP - WIN) / SR
    fc = np.asarray(fc_fn(np.clip(times, 0, None)))[:, None]
    bw = np.asarray(width_oct_fn(np.clip(times, 0, None)))[:, None]
    g = np.exp(-0.5 * (np.log2(f[None, :] / fc) / (bw / 2.355)) ** 2)
    return istft(S * g, n)


# ---------------------------------------------------------------- envelopes
def env_ar(n, attack, release, shape=3.0, peak_at=None):
    """Asymmetric swell: rises over `attack` s, falls over `release` s."""
    t = tt(n)
    a = np.clip(t / max(attack, 1e-4), 0, 1) ** shape
    r = np.clip(1 - (t - attack) / max(release, 1e-4), 0, 1) ** shape
    return np.where(t < attack, a, r)


def exp_dec(n, tau):
    return np.exp(-tt(n) / tau)


def fade(x, fin=0.003, fout=0.01):
    x = x.copy()
    a, b = ns(fin), ns(fout)
    x[:a] *= np.linspace(0, 1, a)
    x[-b:] *= np.linspace(1, 0, b)
    return x


# ---------------------------------------------------------------- stereo
def pan(x, p):
    """Equal-power pan. p in [-1, 1] (scalar or per-sample array)."""
    p = np.clip(p, -1, 1)
    a = (p + 1) * np.pi / 4
    return np.vstack([x * np.cos(a), x * np.sin(a)])


def widen(x, r: Rand, amount=0.6, ms=11):
    """Decorrelate a mono source into stereo (short opposite micro-delays)."""
    d = ns(ms / 1000)
    l = x.copy()
    rr = np.concatenate([np.zeros(d), x[:-d]]) if d < len(x) else x.copy()
    mid = (l + rr) / 2
    side = (l - rr) / 2 * amount * 2
    return np.vstack([mid + side, mid - side])


# ---------------------------------------------------------------- reverb
def reverb_ir(r: Rand, t60=2.4, damp=6000.0, pre=0.012, er=True):
    n = ns(t60 * 1.2)
    t = tt(n)
    out = []
    for ch in range(2):
        nz = r.noise(n)
        lo = lowpass(nz, 700)
        mid = bandpass(nz, 2200, 2.0)
        hi = highpass(nz, damp)
        tail = (
            lo * np.exp(-6.9 * t / t60)
            + mid * np.exp(-6.9 * t / (t60 * 0.75))
            + hi * 0.5 * np.exp(-6.9 * t / (t60 * 0.35))
        )
        tail *= 1 - np.exp(-t / 0.02)
        ir = np.zeros(n + ns(pre))
        ir[ns(pre) :] = tail * 0.12
        if er:
            for k in range(9):
                at = ns(pre + r.uniform(0.004, 0.06))
                ir[at] += r.uniform(-0.5, 0.5)
        out.append(ir)
    return np.vstack(out)


def apply_reverb(st, ir):
    return np.vstack([conv(st[0], ir[0]), conv(st[1], ir[1])])


# ---------------------------------------------------------------- dynamics
def softclip(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


def limiter(st, ceiling=0.89, release=0.08, look=0.004):
    """Look-ahead peak limiter (block-wise gain computer, linear interpolation)."""
    peak = np.max(np.abs(st), axis=0)
    blk = 32
    nb = int(np.ceil(len(peak) / blk))
    pk = np.pad(peak, (0, nb * blk - len(peak))).reshape(nb, blk).max(axis=1)
    la = max(1, int(look * SR / blk))
    pk = np.maximum.reduce([np.roll(pk, -k) for k in range(la + 1)])
    need = np.minimum(1.0, ceiling / np.maximum(pk, 1e-9))
    g = np.ones(nb)
    cur = 1.0
    coef = np.exp(-blk / (release * SR))
    for i in range(nb):
        cur = need[i] if need[i] < cur else need[i] + (cur - need[i]) * coef
        g[i] = cur
    gs = np.interp(np.arange(len(peak)), np.arange(nb) * blk + blk / 2, g)
    return st * gs


# ---------------------------------------------------------------- the mix
class Mix:
    def __init__(self, dur_s: float, seed: int = 7):
        self.n = ns(dur_s) + ns(4)
        self.dry = np.zeros((2, self.n))
        self.send = np.zeros((2, self.n))
        self.r = Rand(seed)
        self.dur = dur_s

    def add(self, sig, at_s, gain_db=0.0, verb=0.25, p=0.0):
        """Place a mono or stereo signal so that its sample 0 lands at at_s."""
        if sig.ndim == 1:
            sig = pan(sig, p)
        g = 10 ** (gain_db / 20)
        i0 = int(round(at_s * SR))
        a = max(0, i0)
        b = min(self.n, i0 + sig.shape[1])
        if b <= a:
            return
        seg = sig[:, a - i0 : b - i0] * g
        self.dry[:, a:b] += seg
        self.send[:, a:b] += seg * verb

    def render(self, ir, out_db=-1.0):
        wet = apply_reverb(self.send, ir)[:, : self.n]
        st = self.dry + wet
        st = np.vstack([highpass(st[0], 24, 3), highpass(st[1], 24, 3)])
        st = st / (np.max(np.abs(st)) + 1e-9) * 0.98
        st = softclip(st * 1.25, 1.1)
        st = limiter(st, ceiling=10 ** (out_db / 20))
        return st[:, : ns(self.dur)]


# ---------------------------------------------------------------- generators
def sub_hit(r: Rand, f0=92.0, f1=36.0, tau=0.42, drop=0.07, dur=2.2, click=0.5, body=0.6):
    n = ns(dur)
    t = tt(n)
    f = f1 + (f0 - f1) * np.exp(-t / drop)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t / tau) * (1 - np.exp(-t / 0.002))
    s = softclip(s * 1.6, 1.4)
    th = lowpass(r.noise(n), 260) * np.exp(-t / 0.045) * body
    ck = highpass(r.noise(n), 2500) * np.exp(-t / 0.0025) * click * 0.6
    return s + th * 2.5 + ck


def impact(r: Rand, weight=1.0, dur=3.0, f0=88.0, f1=34.0, metal=0.25, mf=140.0):
    n = ns(dur)
    t = tt(n)
    base = sub_hit(r, f0, f1, tau=0.38 + 0.25 * weight, dur=dur, click=0.6, body=0.8)
    thud = bandpass(r.noise(n), 220, 2.0) * np.exp(-t / 0.12) * 1.2
    ring = metal_partials(r, mf, dur, tau=1.1, n=7, inharm=1.0) * metal
    return base * weight + thud + ring


def metal_partials(r: Rand, f0, dur, tau=1.6, n=9, inharm=1.0, ratios=None, bright=1.0):
    nn = ns(dur)
    t = tt(nn)
    if ratios is None:
        ratios = [1.0, 2.756, 5.404, 8.933, 13.345, 3.17, 4.41, 6.83, 10.2, 1.53, 2.05][:n]
    out = np.zeros(nn)
    for i, k in enumerate(ratios):
        f = f0 * (1 + (k - 1) * inharm)
        if f > SR / 2.2:
            continue
        det = 1 + r.uniform(-0.0025, 0.0025)
        a = (1 / (1 + i * 0.55)) * (0.5 + r.uniform(0, 0.5)) * (bright ** i)
        dec = tau / (1 + 0.45 * i)
        out += a * np.sin(2 * np.pi * f * det * t + r.uniform(0, 6.28)) * np.exp(-t / dec)
        out += a * 0.35 * np.sin(2 * np.pi * f * det * 1.0031 * t) * np.exp(-t / (dec * 0.8))
    return out * (1 - np.exp(-t / 0.0015))


def metal_hit(r: Rand, f0=180.0, dur=2.5, tau=1.4, strike=0.6, bright=0.85):
    n = ns(dur)
    t = tt(n)
    m = metal_partials(r, f0, dur, tau=tau, bright=bright)
    s = bandpass(r.noise(n), 3500, 2.5) * np.exp(-t / 0.004) * strike
    return m + s


def clunk(r: Rand, f0=110.0, weight=1.0):
    """Heavy aluminium slab landing: thud + inharmonic metal body + latch click."""
    n = ns(2.2)
    t = tt(n)
    th = sub_hit(r, f0 * 0.9, f0 * 0.42, tau=0.22, drop=0.03, dur=2.2, click=0.2, body=1.0)
    body = metal_partials(r, f0 * 2.1, 2.2, tau=0.9, n=9, bright=0.8) * 0.55
    rattle = bandpass(r.noise(n), 1600, 1.5) * np.exp(-t / 0.03) * 0.5
    ck = click(r, 4200, 0.02)
    out = th * weight + body + rattle
    out[: len(ck)] += ck * 0.8
    return out


def click(r: Rand, f=3500.0, dur=0.03, ping=0.6):
    n = ns(dur)
    t = tt(n)
    nz = highpass(r.noise(n), 1800) * np.exp(-t / 0.0012)
    pg = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) * ping
    lo = np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.004) * 0.4
    return fade(nz + pg + lo, 0.0003, 0.003)


def ui_tick(r: Rand, f=2400.0, dur=0.05, fm=0.0):
    n = ns(dur)
    t = tt(n)
    ph = 2 * np.pi * f * t + fm * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t / 0.01)
    return fade(np.sin(ph) * np.exp(-t / 0.012), 0.0005, 0.005)


def mech(r: Rand, count=4, spacing=0.032, f=3000.0, latch=True):
    n = ns(spacing * count + 0.35)
    out = np.zeros(n)
    for i in range(count):
        c = click(r, f * r.uniform(0.85, 1.2), 0.03, ping=0.4)
        a = ns(i * spacing * r.uniform(0.9, 1.1))
        out[a : a + len(c)] += c * (0.6 + 0.4 * r.uniform())
    if latch:
        l = sub_hit(r, 160, 70, tau=0.05, drop=0.01, dur=0.25, click=0.4, body=0.6) * 0.5
        a = ns(count * spacing)
        out[a : a + len(l)] += l[: n - a]
    return out


def whoosh(r: Rand, dur=0.8, f_from=300.0, f_to=3000.0, peak=0.6, width=1.6, p_from=0.0, p_to=0.0, color="pink", rough=0.0):
    n = ns(dur)
    src = pink(r, n) if color == "pink" else r.noise(n)
    if rough > 0:
        src *= 1 + rough * (r.noise(n) > 1.6)
    fc = lambda tm: f_from * (f_to / f_from) ** np.clip(tm / dur, 0, 1)
    y = tv_bandpass(src, fc, lambda tm: np.full_like(tm, width))
    e = env_ar(n, dur * peak, dur * (1 - peak), shape=2.2)
    y = norm(y * e)
    pp = np.linspace(p_from, p_to, n)
    return pan(y, pp)


def riser(r: Rand, dur=1.2, f_from=200.0, f_to=6000.0, metal=0.3, f0=420.0):
    n = ns(dur)
    t = tt(n)
    w = whoosh(r, dur, f_from, f_to, peak=0.97, width=1.2)
    sh = shimmer(r, dur, f0, attack=dur * 0.95, release=0.02) * metal
    e = (t / dur) ** 2.5
    return w + pan(sh * e, 0)


def shimmer(r: Rand, dur=1.5, f0=1200.0, count=18, attack=0.4, release=0.8, spread=6.0):
    """Metallic texture: many inharmonic partials with slow beating."""
    n = ns(dur)
    t = tt(n)
    out = np.zeros(n)
    for i in range(count):
        f = f0 * 2 ** r.uniform(0, np.log2(spread))
        trem = 1 + 0.35 * np.sin(2 * np.pi * r.uniform(2, 9) * t + r.uniform(0, 6))
        out += np.sin(2 * np.pi * f * t + r.uniform(0, 6.28)) * trem / (1 + i * 0.12)
    return norm(out) * env_ar(n, attack, max(0.01, dur - attack), 2.0)


def scrape(r: Rand, dur=0.6, delay_ms=4.1, fb=0.93, band=2600.0, peak=0.4):
    """Metal scrape/zip: noise through a comb resonator (impulse-train IR)."""
    n = ns(dur)
    exc = bandpass(r.noise(n), band, 2.5) * env_ar(n, dur * peak, dur * (1 - peak), 2.0)
    d = ns(delay_ms / 1000)
    k = 60
    ir = np.zeros(d * k + 1)
    ir[:: d] = fb ** np.arange(k + 1)
    return norm(conv(exc, ir)[:n])


def digital_sweep(r: Rand, dur=0.5, f_from=200.0, f_to=4000.0, bits=5, hold=6):
    n = ns(dur)
    t = tt(n)
    f = f_from * (f_to / f_from) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sq = np.sign(np.sin(ph)) * 0.6 + 0.4 * np.sin(ph * 3)
    q = np.round(sq * (2 ** bits)) / (2 ** bits)
    q = np.repeat(q[::hold], hold)[:n]
    y = bandpass(q, 1800, 4) * env_ar(n, dur * 0.2, dur * 0.8, 1.5)
    return norm(y)


def granular(r: Rand, dur=1.0, density=80.0, fmin=1500.0, fmax=9000.0, glen=(0.004, 0.02), env=None):
    """Digital texture: sparse sine grains with random pitch and pan."""
    n = ns(dur)
    st = np.zeros((2, n))
    count = int(density * dur)
    for _ in range(count):
        at = r.uniform(0, dur)
        if env is not None and r.uniform() > env(at / dur):
            continue
        L = ns(r.uniform(*glen))
        t = tt(L)
        f = fmin * (fmax / fmin) ** r.uniform()
        g = np.sin(2 * np.pi * f * t) * np.hanning(L) * r.uniform(0.3, 1)
        p = pan(g, r.uniform(-0.9, 0.9))
        a = ns(at)
        b = min(n, a + L)
        st[:, a:b] += p[:, : b - a]
    return st


def reverse_swell(r: Rand, dur=1.2, f0=160.0, air=0.6):
    """A reversed metallic tail that sucks into the next hit."""
    n = ns(dur)
    t = tt(n)
    m = metal_partials(r, f0, dur, tau=dur * 0.45, n=9) * 0.7
    nz = bandpass(pink(r, n), 1800, 3) * np.exp(-t / (dur * 0.3)) * air
    y = (m + nz)[::-1]
    y *= (t / dur) ** 1.6
    return norm(y)


def drone(r: Rand, dur=10.0, f=41.0, air=0.25, rumble=0.8, move=0.1):
    n = ns(dur)
    t = tt(n)
    lo = lowpass(brown(r, n), 110, 3) * rumble
    s = (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.0137 * t + 1.3)) * 0.18
    s *= 1 + 0.25 * np.sin(2 * np.pi * move * t)
    a = highpass(pink(r, n), 3500) * air * 0.2
    m = norm(lo) * 0.7 + s + a
    return widen(m, r, 0.5, 17)


def air_bed(r: Rand, dur=4.0, fc=5000.0, move=0.13):
    n = ns(dur)
    t = tt(n)
    y = tv_bandpass(pink(r, n), lambda tm: fc * 2 ** (0.6 * np.sin(2 * np.pi * move * tm)), lambda tm: np.full_like(tm, 2.0))
    return widen(norm(y), r, 0.8, 9)


def glass_ting(r: Rand, f0=1850.0, dur=2.2):
    ratios = [1.0, 2.32, 4.25, 6.63, 9.38]
    n = ns(dur)
    t = tt(n)
    m = metal_partials(r, f0, dur, tau=0.9, ratios=ratios, bright=0.7)
    s = highpass(r.noise(n), 5000) * np.exp(-t / 0.0015) * 0.3
    return m + s


def paper(r: Rand, dur=0.6, density=160.0, fc=3200.0):
    """Paper / card handling: dense micro-crackle through a soft band."""
    n = ns(dur)
    x = np.zeros(n)
    for _ in range(int(density * dur)):
        a = ns(r.uniform(0, dur))
        L = ns(r.uniform(0.0006, 0.004))
        if a + L < n:
            x[a : a + L] += r.noise(L) * np.exp(-np.arange(L) / (L / 3)) * r.uniform(0.2, 1)
    y = bandpass(x, fc, 2.6) + highpass(x, 6000) * 0.3
    return norm(y) * env_ar(n, dur * 0.3, dur * 0.7, 1.4)
