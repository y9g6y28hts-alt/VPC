"""BEYOND DIGITAL — sound design, placed on the picture's marks (no music)."""
import numpy as np

from engine import (Mix, air_bed, click, clunk, digital_sweep, drone, glass_ting, granular, impact, mech,
                    metal_hit, metal_partials, pan, paper, reverse_swell, riser, scrape, sec, shimmer, sub_hit,
                    ui_tick, whoosh, widen, norm, tt, ns, lowpass, bandpass, brown, env_ar, tv_bandpass, pink)


def bed(sig, fin, fout):
    n = sig.shape[-1]
    t = np.arange(n) / 48000
    dur = n / 48000
    e = np.clip(t / fin, 0, 1) * np.clip((dur - t) / fout, 0, 1)
    return sig * e


def liquid(r, dur=0.6, f_from=1400.0, f_to=180.0):
    """A viscous 'gloop': resonant band sweeping down with a slow wobble."""
    n = ns(dur)
    x = pink(r, n)
    u = np.linspace(0, 1, n)
    fc = f_from * (f_to / f_from) ** (u ** 0.6) * (1 + 0.18 * np.sin(2 * np.pi * 7 * u * dur))
    y = tv_bandpass(x, lambda ts: np.interp(ts, u * dur, fc), lambda ts: 0.35 + 0 * ts)
    y *= env_ar(n, 0.02, dur - 0.02, 2.5)
    return widen(norm(y), r, 0.5)


def design(M, dur_s):
    mx = Mix(dur_s, seed=202)
    r = mx.r
    S = lambda k: sec(M[k])
    F = lambda fr: sec(fr)

    # ------------------------------------------------------------------ beds
    mx.add(bed(drone(r, S("site") + 0.4, f=37.0, air=0.2, rumble=0.9), 0.6, 0.4), 0.0, -14, 0.1)
    hum = granular(r, S("brand") - S("sys"), density=60, fmin=5000, fmax=11000, glen=(0.002, 0.006))
    mx.add(hum, S("sys"), -30, 0.3)
    mx.add(bed(drone(r, S("brand") - S("sys") + 0.3, f=41.0, air=0.1, rumble=0.7, move=0.05), 0.3, 0.4), S("sys"), -17, 0.15)
    mx.add(bed(air_bed(r, S("tech") - F(M["brand"] - 8), fc=5200), 0.2, 0.3), F(M["brand"] - 8), -25, 0.4)
    mx.add(bed(drone(r, S("exp") - S("tech") + 0.3, f=34.0, air=0.15, rumble=1.0), 0.2, 0.4), S("tech"), -14, 0.15)
    mx.add(bed(air_bed(r, S("logo") - F(M["exp"] - 6), fc=3800), 0.2, 0.3), F(M["exp"] - 6), -27, 0.4)
    mx.add(bed(drone(r, S("end") - S("logo") + 0.2, f=36.0, air=0.1, rumble=0.6), 0.3, 1.4), S("logo"), -19, 0.2)

    # ------------------------------------------------------------------ S01 digital awakening
    mx.add(click(r, 5600, 0.03, ping=0.6), S("dot"), -14, 0.4)
    mx.add(sub_hit(r, 72, 40, tau=0.28, dur=1.0, click=0.1, body=0.25), S("dot"), -17, 0.2)
    for p in (-0.7, 0.7):
        mx.add(pan(shimmer(r, 0.8, 2900, count=14, attack=0.02, release=0.8, spread=3), p), S("line"), -22, 0.5)
        mx.add(whoosh(r, 0.5, 2500, 9000, peak=0.15, width=1.3, p_from=0, p_to=p), S("line"), -21, 0.3)
    for k in range(5):
        mx.add(ui_tick(r, 2600 + 350 * k, 0.03), F(M["grid"] + k * 1.5), -27, 0.2, p=-0.8 + 0.4 * k)
    # flight through the corridor: rising pressure + frames passing left/right
    mx.add(riser(r, F(M["flyPeak"] - M["fly"]) + 0.2, 120, 2600, metal=0.12, f0=330), S("fly"), -14, 0.3)
    for i, fr in enumerate(range(M["fly"] + 6, M["title"] - 2, 3)):
        p = -0.85 if i % 2 else 0.85
        mx.add(whoosh(r, 0.28, 400, 4200, peak=0.5, width=1.3, p_from=p * 0.3, p_to=p, color="white"), F(fr), -24 + min(6, i * 0.5), 0.2)
    mx.add(whoosh(r, 0.9, 3000, 150, peak=0.75, width=2.0), F(M["title"] - 18), -14, 0.35)
    # title assembled from sliding bands: a ratchet of digital latches
    for k in range(8):
        mx.add(digital_sweep(r, 0.06, 900 + 300 * k, 5200, bits=4, hold=7), F(M["title"] + k * 1.6), -26, 0.15, p=-0.5 + k * 0.14)
        mx.add(click(r, 3000 + 220 * k, 0.025, ping=0.35), F(M["title"] + 2 + k * 1.6), -22, 0.2, p=-0.5 + k * 0.14)
    mx.add(impact(r, 0.9, f0=80, f1=32, metal=0.22, mf=150), S("titleLock"), -7, 0.4)
    mx.add(mech(r, 3, 0.028, 3400, latch=True), S("titleLock"), -16, 0.25)

    # ------------------------------------------------------------------ S02 websites
    mx.add(whoosh(r, 0.75, 180, 2200, peak=0.8, width=2.0, p_from=-0.4, p_to=0.1), S("site") - 0.05, -13, 0.4)
    mx.add(sub_hit(r, 82, 40, tau=0.2, dur=0.9, click=0.25, body=0.5), S("siteLand"), -13, 0.3)
    mx.add(shimmer(r, 0.8, 3600, attack=0.3, release=0.5, spread=2), S("siteLand") - 0.1, -30, 0.5)
    # scrolling: fine wheel detents accelerate and settle per section
    t = S("scroll")
    while t < S("flat"):
        u = (t - S("scroll")) / (S("flat") - S("scroll"))
        mx.add(click(r, 4200 + 600 * np.sin(u * 9), 0.012, ping=0.15), t, -31, 0.12, p=0.25)
        t += 0.045 + 0.03 * np.cos(u * np.pi * 6) ** 2
    for key, p in (("sec2", -0.3), ("sec3", 0.3), ("sec4", -0.2)):
        mx.add(whoosh(r, 0.42, 700, 3400, peak=0.45, width=1.4, p_from=p, p_to=-p), S(key) - 0.12, -21, 0.25)
    mx.add(ui_tick(r, 2400, 0.05), S("button"), -21, 0.2)
    mx.add(click(r, 2100, 0.05, ping=0.8), S("press"), -10, 0.3)
    mx.add(sub_hit(r, 120, 60, tau=0.08, dur=0.4, click=0.4, body=0.4), S("press"), -16, 0.2)
    rs = reverse_swell(r, F(M["sys"] - M["press"]), f0=140, air=0.9)
    mx.add(rs, S("sys") - len(rs) / 48000, -14, 0.3)

    # ------------------------------------------------------------------ S03 systems
    mx.add(impact(r, 0.8, f0=64, f1=30, metal=0.08), S("sys"), -10, 0.4)
    mx.add(shimmer(r, 0.35, 5200, count=10, attack=0.02, release=0.3, spread=2), S("sys"), -26, 0.4)
    mx.add(digital_sweep(r, 0.38, 400, 3800, bits=5, hold=5), F(M["sys"] + 3), -22, 0.2)
    mx.add(ui_tick(r, 3100, 0.04), F(M["mod1"] + 6), -22, 0.2)
    for i, key in enumerate(("mod2", "mod3", "mod4", "mod5", "mod6", "mod7", "mod8")):
        p = [-0.6, 0.6, -0.4, 0.45, -0.5, 0.0, 0.5][i]
        mx.add(whoosh(r, 0.2, 2500, 600, peak=0.7, width=1.2, p_from=p, p_to=p), S(key) - 0.12, -27, 0.15)
        mx.add(clunk(r, 150 + 14 * i, 0.45), S(key) + 0.06, -15, 0.25, p=p)
        mx.add(mech(r, 2, 0.018, 3800 + 120 * i, latch=False), S(key) + 0.08, -22, 0.2, p=p)
    for i in range(9):
        mx.add(digital_sweep(r, 0.12, 1800, 7000, bits=3, hold=6), F(M["links"] + i * 1.5), -28, 0.15, p=-0.6 + i * 0.15)
    for i in range(9):
        for j in range(3):
            fr = M["pulse"] + i * 2 + j * 9
            mx.add(ui_tick(r, 5200 + 300 * (i % 4), 0.02), F(fr), -31, 0.15, p=-0.6 + i * 0.15)
        mx.add(click(r, 2800, 0.02, ping=0.4), F(M["pulse"] + 16 + i * 2), -29, 0.15, p=-0.6 + i * 0.15)
    mx.add(whoosh(r, 1.1, 2400, 90, peak=0.45, width=2.2), F(M["zoomOut"] - 2), -13, 0.45)
    mx.add(sub_hit(r, 58, 28, tau=0.5, dur=1.6, click=0.0, body=0.9), F(M["zoomOut"] + 8), -14, 0.4)
    for k in range(3):
        mx.add(mech(r, 3, 0.03, 2400 + 300 * k, latch=True), F(M["zoomOut"] + 6 + k * 6), -24, 0.3, p=-0.3 + 0.3 * k)
    mx.add(whoosh(r, 0.5, 600, 3000, peak=0.3, width=1.4), F(M["zoomOut"] + 3), -24, 0.3)

    # ------------------------------------------------------------------ S04 branding (paper)
    mx.add(whoosh(r, 0.6, 3500, 300, peak=0.6, width=1.8), F(M["brand"] - 9), -14, 0.3)
    mx.add(paper(r, 0.45, density=220, fc=3600), F(M["brand"] - 6), -18, 0.2)
    mx.add(sub_hit(r, 90, 45, tau=0.12, dur=0.6, click=0.2, body=0.4), F(M["brand"] + 4), -16, 0.2)
    # the compass: a graphite scrape travelling round
    n = ns(F(10))
    g = bandpass(pink(r, n), 3800, 1.2) * env_ar(n, 0.02, F(10) - 0.02, 1.5)
    mx.add(pan(norm(g), 0) * (1 + 0.4 * np.sin(2 * np.pi * 3 * tt(n))), S("brand"), -24, 0.2)
    mx.add(metal_partials(r, 820, 0.9, tau=0.4, n=6) * 0.6, S("shape2"), -27, 0.45)
    mx.add(whoosh(r, 0.35, 600, 2800, peak=0.4, width=1.2), S("shape2") - 0.02, -24, 0.2)
    for k in range(3):
        mx.add(click(r, 3300 + 500 * k, 0.025, ping=0.5), F(M["mark"] + k * 2.7), -20, 0.25, p=[0.4, 0.0, -0.4][k])
    mx.add(sub_hit(r, 100, 48, tau=0.18, dur=0.8, click=0.3, body=0.6), F(M["mark"] + 7), -12, 0.3)
    mx.add(whoosh(r, 0.5, 1800, 600, peak=0.4, width=1.6, p_from=0.2, p_to=-0.5), S("type") - 0.05, -19, 0.3)
    for k in range(4):
        mx.add(ui_tick(r, 2900 + 260 * k, 0.03), F(M["type"] + 2 + k * 2), -26, 0.2, p=0.3)
    mx.add(granular(r, 0.5, density=240, fmin=3000, fmax=8000), F(M["type"] + 6), -29, 0.15, p=0.3)
    for k in range(4):
        mx.add(clunk(r, 210 + 30 * k, 0.25), F(M["palette"] + 2 * k + 3), -21, 0.2, p=-0.6 + 0.4 * k)
    mx.add(whoosh(r, 0.5, 300, 2600, peak=0.7, width=1.8, p_from=-0.5, p_to=0), S("apps") - 0.05, -17, 0.3)
    mx.add(whoosh(r, 0.5, 400, 2200, peak=0.7, width=1.8, p_from=0.5, p_to=0.2), F(M["apps"] + 4), -20, 0.3)
    mx.add(paper(r, 0.3, density=180, fc=4200), F(M["apps"] + 8), -24, 0.2, p=0.3)
    mx.add(ui_tick(r, 1900, 0.06, fm=0.3), F(M["apps"] + 10), -18, 0.25, p=0.6)
    for k in range(5):
        mx.add(whoosh(r, 0.3, 2400, 300, peak=0.6, width=1.3, p_from=0, p_to=-0.3 + 0.15 * k), F(M["isoMatch"] - 12 + k * 1.5), -24, 0.2)
    rs = reverse_swell(r, 0.5, f0=110, air=0.7)
    mx.add(rs, S("tech") - 0.5, -12, 0.35)

    # ------------------------------------------------------------------ S05 technology
    mx.add(impact(r, 1.1, f0=70, f1=30, metal=0.35, mf=170), S("tech") - 0.05, -6.5, 0.45)
    mx.add(metal_hit(r, 610, 1.6, tau=0.7, strike=0.4, bright=0.55), S("tech"), -22, 0.5)
    # dolly-zoom: a long rotating ratchet over a pressure riser
    mx.add(riser(r, F(M["split"] - M["tech"]), 90, 1400, metal=0.2, f0=260), F(M["tech"] + 2), -17, 0.3)
    t = F(M["tech"] + 4)
    k = 0
    while t < S("split") - 0.05:
        mx.add(click(r, 2600 + (k % 4) * 180, 0.018, ping=0.35), t, -27 + min(5, k * 0.25), 0.15, p=0.4 * np.sin(k * 0.6))
        t += max(0.03, 0.11 - k * 0.004)
        k += 1
    mx.add(sub_hit(r, 66, 30, tau=0.3, dur=1.2, click=0.4, body=0.7), S("split"), -9, 0.35)
    for j in range(4):
        mx.add(clunk(r, 120 + 25 * j, 0.6), F(M["split"] + j * 1.2 + 1), -17, 0.3, p=-0.3 + 0.2 * j)
        mx.add(scrape(r, 0.3, 1.8 + 0.4 * j, 0.9, 2400 + 400 * j, 0.5) * 0.5, F(M["split"] + j * 1.2 + 1), -28, 0.3)
    mx.add(granular(r, 1.0, density=160, fmin=3500, fmax=10000), F(M["split"] + 6), -26, 0.5)
    for i in range(4):
        mx.add(ui_tick(r, 3600 + 300 * i, 0.04), F(M["labels"] + i * 3), -22, 0.2, p=[0.5, -0.5, -0.6, 0.6][i])
        mx.add(digital_sweep(r, 0.1, 2000, 6000, bits=3, hold=8), F(M["labels"] + i * 3 + 1), -30, 0.1, p=[0.5, -0.5, -0.6, 0.6][i])
    mx.add(whoosh(r, 0.7, 200, 2000, peak=0.5, width=2.0, p_from=-0.4, p_to=0.4), F(M["wave"] - 6), -15, 0.35)
    for i in range(16):
        mx.add(clunk(r, 180 + 9 * (i % 5), 0.22), F(M["wave"] + 6 + i * 0.75), -26, 0.25, p=-0.7 + i * 0.09)
    mx.add(granular(r, 0.9, density=90, fmin=1500, fmax=5000, glen=(0.006, 0.02)), F(M["wave"] + 14), -27, 0.4)
    mx.add(whoosh(r, 1.0, 3000, 300, peak=0.2, width=2.0), S("rack") - 0.2, -20, 0.5)
    mx.add(sub_hit(r, 54, 30, tau=0.5, dur=1.2, click=0.0, body=0.6), S("rack"), -18, 0.5)
    mx.add(whoosh(r, 0.45, 600, 3000, peak=0.3, width=1.4, p_from=-0.4, p_to=0.1), F(M["rack"] - 6), -22, 0.3)

    # ------------------------------------------------------------------ S06 the experience
    mx.add(liquid(r, 0.7, 1600, 170), F(M["exp"] - 5), -12, 0.35)
    mx.add(sub_hit(r, 60, 34, tau=0.3, dur=1.0, click=0.0, body=0.8), F(M["exp"] - 1), -14, 0.3)
    mx.add(bed(air_bed(r, 0.9, 1800), 0.05, 0.8), F(M["exp"] + 2), -18, 0.5)
    mx.add(whoosh(r, 0.6, 400, 2200, peak=0.4, width=2.0), F(M["exp"] + 2), -22, 0.4)
    # tile field flipping: a diagonal cascade of flaps
    for c in range(6):
        for rr in range(10):
            fr = M["e2"] - 3 + (c + rr) * 0.6 + 4
            if (c + rr) % 2 == 0:
                mx.add(click(r, 2200 + 180 * ((c * 3 + rr) % 7), 0.02, ping=0.25), F(fr), -27, 0.15, p=-0.8 + c * 0.32)
    mx.add(whoosh(r, 0.55, 800, 5000, peak=0.6, width=1.2, p_from=-0.7, p_to=0.7, color="white"), F(M["e2"] - 2), -19, 0.25)
    mx.add(sub_hit(r, 96, 45, tau=0.14, dur=0.6, click=0.3, body=0.5), F(M["e2"] + 8), -14, 0.3)
    mx.add(digital_sweep(r, 0.3, 300, 4800, bits=5, hold=5), F(M["e3"] - 1), -20, 0.2)
    mx.add(whoosh(r, 0.45, 2800, 500, peak=0.5, width=1.4), F(M["e3"]), -21, 0.25)
    mx.add(ui_tick(r, 2000, 0.06, fm=0.2), F(M["e3"] + 10), -19, 0.25)
    mx.add(click(r, 1800, 0.04, ping=0.6), F(M["e3"] + 10), -20, 0.2)
    mx.add(whoosh(r, 0.65, 200, 3500, peak=0.7, width=2.0), F(M["e4"] - 3), -14, 0.4)
    for i in range(9):
        mx.add(digital_sweep(r, 0.16, 1400 + 200 * i, 7000, bits=4, hold=6), F(M["e4"] + i * 1.2), -28, 0.3, p=-0.6 + 0.15 * i)
    mx.add(glass_ting(r, 2480, 1.4), F(M["e4"] + 2), -27, 0.6)
    mx.add(granular(r, 0.55, density=700, fmin=2500, fmax=12000, env=lambda u: u ** 1.5), S("e5"), -18, 0.25)
    mx.add(whoosh(r, 0.4, 600, 7000, peak=0.85, width=1.4), S("e5"), -19, 0.3)
    mx.add(granular(r, 0.5, density=500, fmin=2500, fmax=9000, env=lambda u: (1 - u) ** 2), F(M["e5"] + 8), -21, 0.3)
    mx.add(sub_hit(r, 70, 35, tau=0.2, dur=0.8, click=0.1, body=0.5), F(M["e5"] + 8), -16, 0.3)

    # ------------------------------------------------------------------ S07 OVERLOOK
    for p in (-0.6, 0.6):
        mx.add(pan(shimmer(r, 0.7, 3300, count=14, attack=0.02, release=0.65, spread=2.5), p), S("logo"), -23, 0.5)
    mx.add(click(r, 5000, 0.03, ping=0.5), S("logo"), -18, 0.3)
    # the scan: an air band climbing with a fine digital grain
    n = ns(F(M["scanEnd"] - M["scan"]) + 0.15)
    u = np.linspace(0, 1, n)
    dsc = n / 48000
    sc = tv_bandpass(pink(r, n), lambda ts: 700 * (9000 / 700) ** (np.clip(ts / dsc, 0, 1) ** 1.3), lambda ts: 0.6 + 0 * ts) * env_ar(n, 0.15, 0.25, 1.5)
    mx.add(widen(norm(sc), r, 0.8), S("scan"), -20, 0.35)
    mx.add(granular(r, F(M["scanEnd"] - M["scan"]), density=140, fmin=4000, fmax=9000, glen=(0.002, 0.005)), S("scan"), -30, 0.3)
    mx.add(whoosh(r, 0.55, 3000, 300, peak=0.8, width=1.8), F(M["icon"] - 4), -17, 0.35)
    rs = reverse_swell(r, 0.6, f0=105, air=0.8)
    mx.add(rs, S("dotLand") - 0.6, -13, 0.4)
    mx.add(impact(r, 1.35, f0=76, f1=29, metal=0.4, mf=196), S("dotLand"), -3.5, 0.55)
    mx.add(click(r, 6200, 0.04, ping=0.9), S("dotLand"), -12, 0.3)
    mx.add(metal_hit(r, 392 * 1.37, 2.2, tau=1.1, strike=0.3, bright=0.6), S("dotLand"), -22, 0.7)
    mx.add(granular(r, 0.6, density=110, fmin=2800, fmax=6500, glen=(0.003, 0.008)), S("tagline"), -26, 0.2)
    return mx
