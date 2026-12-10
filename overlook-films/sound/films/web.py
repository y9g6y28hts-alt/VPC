"""WE ELEVATE BRANDS — sound design, placed on the picture's marks (no music)."""
import numpy as np

from engine import (Mix, air_bed, click, clunk, digital_sweep, drone, glass_ting, granular, impact, mech,
                    metal_hit, metal_partials, pan, paper, reverse_swell, riser, scrape, sec, shimmer, sub_hit,
                    ui_tick, whoosh, widen, norm, tt, ns, lowpass, bandpass, pink, env_ar)


def bed(sig, fin, fout):
    n = sig.shape[-1]
    t = np.arange(n) / 48000
    dur = n / 48000
    e = np.clip(t / fin, 0, 1) * np.clip((dur - t) / fout, 0, 1)
    return sig * e


def breath(r, dur=0.5, fc=1800.0):
    """A soft air puff, barely there — letters arriving on an empty page."""
    n = ns(dur)
    x = bandpass(pink(r, n), fc, 1.6) * env_ar(n, dur * 0.45, dur * 0.55, 2.0)
    return widen(norm(x), r, 0.4)


def design(M, dur_s):
    mx = Mix(dur_s, seed=303)
    r = mx.r
    S = lambda k: sec(M[k])
    F = lambda fr: sec(fr)

    # ------------------------------------------------------------------ beds
    mx.add(bed(air_bed(r, S("perception"), fc=4200), 0.8, 0.4), 0.0, -29, 0.5)
    mx.add(bed(drone(r, S("presence") - S("perception") + 0.3, f=39.0, air=0.15, rumble=0.6), 0.4, 0.5), S("perception"), -19, 0.2)
    mx.add(bed(drone(r, S("effect") - S("presence") + 0.3, f=35.0, air=0.2, rumble=0.8, move=0.06), 0.3, 0.4), S("presence"), -16, 0.2)
    mx.add(bed(drone(r, S("reveal") - S("effect") + 0.4, f=33.0, air=0.25, rumble=1.0), 0.6, 0.5), S("effect"), -14, 0.2)
    mx.add(bed(drone(r, S("end") - S("reveal"), f=36.0, air=0.1, rumble=0.5), 0.3, 1.2), S("reveal"), -20, 0.2)

    # ------------------------------------------------------------------ S01 the beginning
    for i in range(5):
        mx.add(breath(r, 0.45, 1400 + 260 * i), F(M["word"] + i * 3.2), -31, 0.5, p=-0.2 + 0.1 * i)
    mx.add(click(r, 5400, 0.03, ping=0.7), S("dot"), -15, 0.5, p=0.15)
    mx.add(sub_hit(r, 80, 44, tau=0.2, dur=0.8, click=0.1, body=0.3), S("dot"), -20, 0.3)
    rs = reverse_swell(r, F(M["wordLock"] - M["lift"]), f0=140, air=0.8)
    mx.add(rs, S("wordLock") - len(rs) / 48000, -17, 0.4)
    for i in range(5):
        mx.add(clunk(r, 160 + 22 * i, 0.3), F(M["lift"] + 3 + i * 2 + 10), -24, 0.3, p=-0.25 + 0.12 * i)
    mx.add(shimmer(r, 0.9, 3800, count=12, attack=0.5, release=0.4, spread=2), F(M["lift"]), -31, 0.5, p=0.15)
    mx.add(impact(r, 0.8, f0=74, f1=32, metal=0.1, mf=130), S("wordLock"), -9, 0.4)
    mx.add(whoosh(r, 1.0, 200, 3800, peak=0.7, width=2.2, p_from=0, p_to=0), S("tiltUp"), -13, 0.45)

    # ------------------------------------------------------------------ S02 identity
    mx.add(granular(r, F(M["snap"] - M["tiltUp"]), density=50, fmin=3000, fmax=9000, glen=(0.004, 0.02)), S("tiltUp") + 0.2, -29, 0.6)
    mx.add(shimmer(r, 1.0, 2200, count=10, attack=0.6, release=0.4, spread=4), F(M["tiltUp"] + 12), -32, 0.6)
    t = S("snap")
    k = 0
    rr = np.random.default_rng(5)
    while t < S("snap") + 1.05:
        p = float(rr.uniform(-0.7, 0.7))
        mx.add(click(r, 2600 + 900 * rr.random(), 0.02, ping=0.35), t, -21, 0.25, p=p)
        if k % 3 == 0:
            mx.add(paper(r, 0.12, density=300, fc=3400), t, -27, 0.2, p=p)
        t += 0.035 + 0.05 * rr.random()
        k += 1
    for i in range(3):
        mx.add(whoosh(r, 0.4, 3000, 8000, peak=0.6, width=1.0, p_from=-0.6 + 0.6 * i, p_to=-0.2 + 0.6 * i, color="white"), F(M["grid"] + i * 3), -29, 0.3)
    mx.add(sub_hit(r, 92, 46, tau=0.16, dur=0.7, click=0.3, body=0.5), S("snapEnd"), -14, 0.3)
    mx.add(mech(r, 2, 0.03, 3000, latch=True), S("snapEnd"), -22, 0.3)
    for p in (-0.8, 0.8):
        mx.add(whoosh(r, 0.55, 300, 4500, peak=0.75, width=1.8, p_from=p * 0.2, p_to=p), S("fly"), -16, 0.3)

    # ------------------------------------------------------------------ S03 perception (materials)
    mx.add(sub_hit(r, 70, 38, tau=0.3, dur=1.2, click=0.05, body=0.6), F(M["perception"] - 2), -14, 0.4)
    cer = metal_partials(r, 330, 1.6, tau=0.5, n=6, inharm=1.6, bright=0.4)
    mx.add(cer, F(M["perception"]), -26, 0.5)
    mx.add(whoosh(r, 0.9, 200, 1200, peak=0.5, width=2.0, p_from=-0.3, p_to=0.3), F(M["perception"] + 4), -24, 0.4)
    # ceramic → aluminium: a sizzling edge sweeping across, metal blooming behind it
    mx.add(granular(r, 0.75, density=900, fmin=3500, fmax=12000, env=lambda u: np.sin(np.pi * u) ** 1.5), S("toMetal"), -21, 0.3, p=-0.3)
    mx.add(whoosh(r, 0.8, 1200, 6000, peak=0.5, width=1.2, p_from=-0.6, p_to=0.6, color="white"), S("toMetal"), -24, 0.3)
    mx.add(metal_hit(r, 260, 2.2, tau=1.0, strike=0.5, bright=0.7), F(M["toMetal"] + 12), -18, 0.6)
    mx.add(scrape(r, 0.7, 3.1, 0.92, 2600, 0.5) * 0.6, F(M["metal"] - 4), -27, 0.4)
    # aluminium → glass: crystalline
    mx.add(granular(r, 0.75, density=1100, fmin=5000, fmax=14000, glen=(0.002, 0.006), env=lambda u: np.sin(np.pi * u) ** 1.5), S("toGlass"), -22, 0.4, p=0.3)
    mx.add(glass_ting(r, 2210, 2.0), F(M["toGlass"] + 8), -21, 0.7, p=-0.2)
    mx.add(glass_ting(r, 3130, 1.6), F(M["toGlass"] + 14), -26, 0.7, p=0.3)
    mx.add(shimmer(r, 1.2, 5200, count=14, attack=0.3, release=0.8, spread=2.5), S("glass"), -30, 0.7)
    rs = reverse_swell(r, F(M["presence"] - M["dive"]), f0=120, air=1.0)
    mx.add(rs, S("presence") - len(rs) / 48000, -13, 0.4)
    mx.add(whoosh(r, 0.6, 3500, 150, peak=0.8, width=2.0), S("dive"), -15, 0.4)

    # ------------------------------------------------------------------ S04 digital presence
    mx.add(impact(r, 0.75, f0=66, f1=30, metal=0.08), S("presence"), -10, 0.5)
    for i in range(10):
        mx.add(digital_sweep(r, 0.08, 1500, 6000, bits=4, hold=6), F(M["presence"] - 2 + i * 1.2), -29, 0.2, p=0.7 - 0.14 * i)
        mx.add(ui_tick(r, 2400 + 180 * i, 0.03), F(M["presence"] + 4 + i * 1.2), -28, 0.2, p=0.7 - 0.14 * i)
    # carousel: panels sweeping past the lens, left to right
    for i in range(7):
        mx.add(whoosh(r, 0.42, 500, 3000, peak=0.5, width=1.4, p_from=0.8, p_to=-0.8), F(M["pan"] + 6 + i * 6), -24 + (2 if i % 2 else 0), 0.3)
    mx.add(riser(r, F(22) + 0.1, 150, 3000, metal=0.15, f0=300), S("rise"), -16, 0.35)
    mx.add(whoosh(r, 0.5, 700, 3400, peak=0.4, width=1.4, p_from=-0.5, p_to=-0.1), F(M["rise"] + 4), -22, 0.3)
    rs = reverse_swell(r, F(10), f0=150, air=0.9)
    mx.add(rs, F(M["collapse"] + 6) - len(rs) / 48000, -14, 0.4)
    mx.add(click(r, 5800, 0.03, ping=0.9), F(M["collapse"] + 6), -14, 0.4)

    # ------------------------------------------------------------------ S05 evolution
    mx.add(impact(r, 0.9, f0=72, f1=30, metal=0.15, mf=150), S("evolution"), -8, 0.5)
    mx.add(granular(r, 0.7, density=1400, fmin=2000, fmax=12000, env=lambda u: (1 - u) ** 2), S("evolution"), -18, 0.4)
    states = [("sphere", 1600, -0.3), ("organic", 900, 0.3), ("helix", 2300, -0.2), ("contour", 1200, 0.2), ("line", 4200, 0.0), ("word2", 700, 0.0)]
    for i, (key, fc, p) in enumerate(states):
        mx.add(digital_sweep(r, 0.22, fc * 0.4, fc * 3, bits=5, hold=5), S(key) - 0.04, -21, 0.25, p=p)
        mx.add(whoosh(r, 0.35, fc, fc * 0.25, peak=0.2, width=1.4, p_from=-p, p_to=p), S(key) - 0.06, -21, 0.3)
        mx.add(sub_hit(r, 96 - 6 * i, 42, tau=0.12, dur=0.5, click=0.3, body=0.5), S(key) + 0.1, -17, 0.3, p=p * 0.5)
    mx.add(shimmer(r, 0.8, 4400, count=16, attack=0.05, release=0.75, spread=2), S("line") + 0.12, -25, 0.5)
    mx.add(glass_ting(r, 1760, 1.4), F(M["word2"] + 9), -26, 0.6, p=0.25)
    mx.add(whoosh(r, 0.6, 4000, 120, peak=0.15, width=2.0), S("fall"), -15, 0.4)
    mx.add(granular(r, 0.5, density=500, fmin=3000, fmax=9000, env=lambda u: (1 - u)), S("fall"), -24, 0.3)

    # ------------------------------------------------------------------ S06 the overlook effect
    mx.add(sub_hit(r, 58, 30, tau=0.4, dur=1.4, click=0.0, body=0.8), F(M["effect"] - 2), -13, 0.4)
    n_layers = 14
    span = (M["summit"] - 6 - M["layers"]) / n_layers
    for i in range(n_layers):
        fr = M["layers"] + (i + 0.6) * span
        mx.add(clunk(r, 120 + 9 * i, 0.4), F(fr), -19 + min(4, i * 0.3), 0.3, p=0.4 * np.sin(i * 1.3))
        mx.add(paper(r, 0.18, density=260, fc=2600 + 90 * i), F(fr) - 0.02, -27, 0.25, p=0.4 * np.sin(i * 1.3))
    mx.add(riser(r, F(M["summit"] - 10 - M["layers"]), 70, 900, metal=0.05, f0=200), S("layers"), -18, 0.3)
    for i in range(24):
        mx.add(ui_tick(r, 4200 + 60 * (i % 5), 0.015), F(M["layers"] + 2 + i * 2.1), -34, 0.15, p=-0.7)
    rs = reverse_swell(r, 0.35, f0=200, air=0.6)
    mx.add(rs, S("summit") - 0.35, -18, 0.4)
    mx.add(impact(r, 0.9, f0=90, f1=40, metal=0.3, mf=240), S("summit"), -10, 0.5)
    mx.add(metal_hit(r, 740, 1.8, tau=0.8, strike=0.3, bright=0.5), S("summit"), -24, 0.7)
    mx.add(air_bed(r, 1.0, 6000), S("aerial") - 0.2, -28, 0.6)

    # ------------------------------------------------------------------ S07 final reveal
    for p in (-0.85, 0.85):
        mx.add(whoosh(r, 0.6, 600, 5000, peak=0.85, width=1.6, p_from=p, p_to=0), S("reveal"), -17, 0.35)
    mx.add(shimmer(r, 0.8, 3600, count=14, attack=0.1, release=0.6, spread=2), F(M["reveal"] + 12), -25, 0.5)
    rs = reverse_swell(r, 0.55, f0=100, air=0.8)
    mx.add(rs, S("dotRise") - 0.55, -13, 0.4)
    mx.add(impact(r, 1.35, f0=76, f1=29, metal=0.42, mf=196), S("dotRise"), -3.5, 0.55)
    mx.add(click(r, 6200, 0.04, ping=0.9), S("dotRise"), -12, 0.3)
    mx.add(metal_hit(r, 392 * 1.37, 2.4, tau=1.2, strike=0.3, bright=0.6), S("dotRise"), -22, 0.7)
    mx.add(whoosh(r, 0.8, 400, 2600, peak=0.6, width=1.8), S("wordmark"), -20, 0.4)
    for i in range(8):
        mx.add(click(r, 4300 + abs(i - 3.5) * 200, 0.02, ping=0.25), F(M["wordmark"] + abs(i - 3.5) * 1.6 + 3), -29, 0.3, p=-0.5 + i * 0.14)
    mx.add(granular(r, 0.5, density=120, fmin=2800, fmax=6500, glen=(0.003, 0.008)), S("tagline"), -26, 0.25)
    mx.add(sub_hit(r, 60, 34, tau=0.4, dur=1.4, click=0.0, body=0.5), S("tagline") + 0.2, -19, 0.5)
    return mx
