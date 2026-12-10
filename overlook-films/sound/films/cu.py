"""THE CREATIVE UNIVERSE — sound design, placed on the picture's marks."""
import numpy as np

from engine import (Mix, Rand, air_bed, clunk, digital_sweep, drone, glass_ting, granular, impact, mech,
                    metal_hit, metal_partials, pan, reverse_swell, riser, scrape, sec, shimmer, sub_hit,
                    ui_tick, whoosh, click, widen, norm, tt, ns, lowpass, brown, bandpass, env_ar)


def design(M, dur_s):
    mx = Mix(dur_s, seed=101)
    r = mx.r
    S = lambda k: sec(M[k])

    # ---------------------------------------------------------- beds (ambience)
    mx.add(drone(r, sec(M["create"]) + 0.6, f=38.5, air=0.15, rumble=0.9) * env_bed(sec(M["create"]) + 0.6, 0.4, 0.6), 0.0, -13, 0.1)
    mx.add(air_bed(r, sec(M["design"] - M["create"]) + 0.4, fc=6500) * 0.5, S("create"), -24, 0.4)
    mx.add(drone(r, sec(M["stripes"] - M["design"]) + 0.6, f=34.0, air=0.1, rumble=1.0) * env_bed(sec(M["stripes"] - M["design"]) + 0.6, 0.15, 0.5), S("design"), -15, 0.1)
    mx.add(air_bed(r, sec(M["lensFill"] - M["stripes"]) + 0.5, fc=4200) * 0.6, S("stripes"), -23, 0.4)
    mx.add(drone(r, sec(M["logo"] - M["lensFill"]) + 1.0, f=32.0, air=0.35, rumble=0.7, move=0.07) * env_bed(sec(M["logo"] - M["lensFill"]) + 1.0, 0.5, 0.8), S("lensFill"), -12, 0.25)
    mx.add(drone(r, sec(M["end"] - M["logo"]) + 0.2, f=36.0, air=0.1, rumble=0.6) * env_bed(sec(M["end"] - M["logo"]) + 0.2, 0.3, 1.8), S("logo"), -19, 0.2)

    # ---------------------------------------------------------- S01 point & horizon
    mx.add(click(r, 5200, 0.03, ping=0.5), S("dot"), -14, 0.4)
    mx.add(sub_hit(r, 70, 40, tau=0.3, dur=1.0, click=0.1, body=0.2), S("dot"), -16, 0.2)
    # the line of light: a metallic "shing" spreading to both sides
    sh = shimmer(r, 0.9, 2600, count=16, attack=0.03, release=0.85, spread=3)
    mx.add(pan(sh, -0.6), S("line"), -21, 0.5)
    mx.add(pan(shimmer(r, 0.9, 2700, count=16, attack=0.03, release=0.85, spread=3), 0.6), S("line"), -21, 0.5)
    mx.add(whoosh(r, 0.55, 2500, 9000, peak=0.15, width=1.4, p_from=0, p_to=-0.9), S("line"), -20, 0.3)
    mx.add(whoosh(r, 0.55, 2500, 9000, peak=0.15, width=1.4, p_from=0, p_to=0.9), S("line"), -20, 0.3)
    for k, d in enumerate([0, 2, 4, 5]):
        mx.add(ui_tick(r, 3100 + 400 * k, 0.03), sec(M["hud"] + d), -27, 0.2, p=-0.7 + 0.45 * k)
    # suck-in and the aperture impact
    rs = reverse_swell(r, sec(M["aperture"] - M["line"]) + 0.05, f0=150, air=0.8)
    mx.add(rs, S("aperture") - len(rs) / 48000, -15, 0.3)
    mx.add(impact(r, 1.15, f0=84, f1=31, metal=0.18, mf=110), S("aperture"), -6, 0.35)
    mx.add(whoosh(r, 1.3, 120, 1400, peak=0.12, width=2.2), S("aperture"), -12, 0.4)
    mx.add(air_bed(r, 1.4, 2600) * env_bed(1.4, 0.05, 1.2), S("aperture"), -18, 0.5)

    # ---------------------------------------------------------- S03 words pressing up through silk
    for key, f0, p in (("beyond", 62, -0.25), ("the", 74, 0.2), ("ordinary", 58, 0.05)):
        mx.add(sub_hit(r, f0, 30, tau=0.3, dur=1.2, click=0.05, body=0.9), S(key), -11, 0.25, p=p)
        mx.add(whoosh(r, 0.45, 180, 900, peak=0.25, width=1.8, p_from=p, p_to=p), S(key) - 0.03, -19, 0.3)
        mx.add(metal_partials(r, f0 * 3.1, 1.4, tau=0.7, n=7) * 0.5, S(key), -24, 0.5, p=p)
    mx.add(whoosh(r, 0.9, 1400, 7000, peak=0.5, width=1.0, p_from=-0.8, p_to=0.8), S("sweep") - 0.1, -17, 0.4)
    mx.add(shimmer(r, 0.9, 3200, attack=0.4, release=0.5, spread=2.5), S("sweep"), -27, 0.5)

    # ---------------------------------------------------------- S04 halftone → paper
    mx.add(granular(r, 0.95, density=520, fmin=2500, fmax=11000, env=lambda u: 0.25 + 0.75 * u), S("halftone"), -17, 0.2)
    mx.add(digital_sweep(r, 0.35, 300, 5200, bits=4, hold=8), S("halftone"), -21, 0.2)
    mx.add(whoosh(r, 0.75, 500, 9000, peak=0.9, width=1.6), S("fill"), -16, 0.4)

    # ---------------------------------------------------------- S05 create (liquid chrome)
    mx.add(whoosh(r, 0.8, 90, 700, peak=0.35, width=2.0), S("create") - 0.05, -13, 0.3)
    mx.add(sub_hit(r, 75, 38, tau=0.35, dur=1.5, click=0.1, body=0.5), S("create") + 0.25, -15, 0.3)
    wob = shimmer(r, 1.4, 420, count=12, attack=0.5, release=0.9, spread=2.2)
    mx.add(pan(wob * (1 + 0.5 * np.sin(2 * np.pi * 3.1 * tt(len(wob)))), 0), S("create") + 0.2, -26, 0.6)
    mx.add(whoosh(r, 0.4, 600, 3500, peak=0.3, width=1.4, p_from=-0.5, p_to=0.1), S("createWord") - 0.05, -21, 0.3)
    mx.add(sub_hit(r, 64, 30, tau=0.18, dur=0.8, click=0.3, body=0.7), sec(M["toCircle"] + 6), -13, 0.3)
    mx.add(whoosh(r, 0.45, 2200, 140, peak=0.75, width=1.8), sec(M["iris"] - 2), -12, 0.3)

    # ---------------------------------------------------------- S06 design (construction)
    mx.add(impact(r, 0.55, f0=70, f1=30, metal=0.05), S("design"), -14, 0.3)
    for k in range(4):
        mx.add(mech(r, 2, 0.02, 3600 + k * 300, latch=False), sec(M["design"] + 12 + k), -21, 0.25, p=[-0.6, 0.6, 0, 0][k])
    for k, d in enumerate([0, 4, 6, 10, 14, 20]):
        mx.add(whoosh(r, 0.35, 3000, 7000, peak=0.6, width=1.0, p_from=-0.3 + 0.12 * k, p_to=0.3 - 0.1 * k, color="white"), sec(M["design"] + d), -31, 0.2)
    for d in (10, 12, 14, 22, 24):
        mx.add(granular(r, 0.25, density=180, fmin=3000, fmax=8000), sec(M["design"] + d), -27, 0.1)
    mx.add(click(r, 2600, 0.04, ping=0.8), sec(M["design"] + 28), -12, 0.35)
    mx.add(sub_hit(r, 110, 55, tau=0.12, dur=0.6, click=0.2), sec(M["design"] + 28), -15, 0.3)
    mx.add(riser(r, sec(M["build"] - M["rush"]) + 0.05, 200, 5000, metal=0.2, f0=500), S("rush"), -13, 0.3)

    # ---------------------------------------------------------- S07 build (aluminium slabs)
    for i, key in enumerate(("slab1", "slab2", "slab3", "slab4", "slab5")):
        mx.add(clunk(r, 96 * (1.09 ** i), 1.0 - 0.08 * i), S(key), -7.5, 0.3, p=(-1) ** i * 0.12)
        mx.add(whoosh(r, 0.33, 150, 900, peak=0.9, width=1.6), S(key) - 0.31, -22, 0.2)
    mx.add(whoosh(r, 0.4, 700, 4000, peak=0.3, width=1.2, p_from=-0.4, p_to=0.2), S("buildWord") - 0.04, -22, 0.3)
    mx.add(riser(r, 0.55, 300, 3800, metal=0.1), S("tilt"), -13, 0.3)

    # ---------------------------------------------------------- S08 elevate (altimeter)
    mx.add(whoosh(r, 1.2, 4200, 300, peak=0.08, width=2.0), S("elevate") - 0.04, -12, 0.35)
    t0 = S("elevate")
    k, tk = 0, 0.0
    while tk < 1.3:
        mx.add(click(r, 3800 + (k % 3) * 400, 0.02, ping=0.3), t0 + tk, -25 - min(8, k * 0.3), 0.15, p=0.55)
        tk += 0.018 * (1.12 ** k)
        k += 1
    mx.add(whoosh(r, 0.7, 2200, 500, peak=0.2, width=1.8, p_from=-0.3, p_to=0.3), S("elevateWord") - 0.1, -18, 0.3)
    mx.add(metal_hit(r, 960, 1.8, tau=0.8, strike=0.4, bright=0.6), sec(M["ascend"] + 14), -20, 0.5, p=0.1)
    mx.add(ui_tick(r, 2900, 0.04), sec(M["ascend"] + 18), -24, 0.2, p=0.1)

    # ---------------------------------------------------------- S09 slit scan
    for i in range(6):
        mx.add(whoosh(r, 0.32, 900, 6000, peak=0.7, width=1.2, p_from=-0.9 + 0.36 * i, p_to=-0.9 + 0.36 * i, color="white"), sec(M["stripes"] + 2 + i * 1.6), -21, 0.2)
    mx.add(scrape(r, 0.5, 2.3, 0.9, 4200, 0.7) * 0.7, sec(M["stripes"] + 3), -24, 0.3)
    mx.add(sub_hit(r, 80, 40, tau=0.2, dur=0.8, click=0.4, body=0.5), sec(M["stripes"] + 17), -14, 0.3)

    # ---------------------------------------------------------- S10 glass sphere on paper
    n = ns(sec(M["lensFill"] - M["lens"]))
    roll = lowpass(brown(r, n), 300, 2) * env_ar(n, 0.4, n / 48000 - 0.4, 1.5)
    mx.add(widen(norm(roll), r, 0.3), S("lens"), -20, 0.15)
    mx.add(glass_ting(r, 1720), S("lensPass"), -19, 0.6, p=0.2)
    mx.add(glass_ting(r, 2390, 1.6), sec(M["lensPass"] + 9), -24, 0.6, p=-0.1)
    rs = reverse_swell(r, 0.45, f0=240, air=1.0)
    mx.add(rs, S("lensFill") - 0.45, -15, 0.4)
    mx.add(whoosh(r, 1.0, 2600, 90, peak=0.35, width=2.2), S("lensFill"), -9, 0.4)

    # ---------------------------------------------------------- S11 universe
    mx.add(impact(r, 0.9, f0=60, f1=26, metal=0.06), S("universe"), -9, 0.6)
    mx.add(granular(r, sec(M["montage"] - M["universe"]), density=140, fmin=4000, fmax=12000, glen=(0.002, 0.01)), S("universe"), -22, 0.6)
    mx.add(whoosh(r, 1.6, 300, 2400, peak=0.5, width=2.4, p_from=-0.7, p_to=0.7), S("flythrough"), -16, 0.5)

    # ---------------------------------------------------------- S12 velocity words
    for i, key in enumerate(("m1", "m2", "m3", "m4", "m5")):
        mx.add(click(r, [2400, 3600, 5200, 2900, 2100][i], 0.04, ping=0.7), S(key), -10, 0.25, p=[0, -0.2, 0.2, -0.1, 0][i])
        mx.add(sub_hit(r, 90 - i * 6, 40, tau=0.09, dur=0.4, click=0.5, body=0.4), S(key), -12, 0.2)
        mx.add(digital_sweep(r, 0.07, 800, 6000 - i * 600, bits=3, hold=10), S(key), -22, 0.1)

    # ---------------------------------------------------------- S13 convergence
    rs = reverse_swell(r, sec(M["flatten"] - M["converge"]), f0=120, air=1.0)
    mx.add(rs, S("converge"), -12, 0.5)
    mx.add(whoosh(r, 0.9, 5000, 160, peak=0.85, width=2.0, p_from=-0.6, p_to=0.0), S("flatten") - 0.2, -11, 0.4)
    mx.add(whoosh(r, 0.9, 5000, 160, peak=0.85, width=2.0, p_from=0.6, p_to=0.0), S("flatten") - 0.2, -11, 0.4)
    mx.add(sub_hit(r, 70, 32, tau=0.25, dur=1.0, click=0.1, body=0.6), sec(M["flatten"] + 10), -12, 0.3)
    line = shimmer(r, 1.2, 3800, count=22, attack=0.25, release=0.9, spread=2.0)
    mx.add(widen(line, r, 1.0), sec(M["flatten"] + 10), -25, 0.5)

    # ---------------------------------------------------------- S14 OVERLOOK
    mx.add(scrape(r, 0.5, 1.6, 0.92, 3000, 0.4) * 0.8, sec(M["logo"] + 2), -22, 0.3)
    rs = reverse_swell(r, 0.7, f0=110, air=0.9)
    mx.add(rs, S("dotLand") - 0.7, -13, 0.4)
    mx.add(impact(r, 1.35, f0=78, f1=29, metal=0.42, mf=196), S("dotLand"), -3.5, 0.55)
    mx.add(click(r, 6200, 0.04, ping=0.9), S("dotLand"), -12, 0.3)
    mx.add(metal_hit(r, 392 * 1.37, 2.5, tau=1.2, strike=0.3, bright=0.6), S("dotLand"), -21, 0.7)
    mx.add(whoosh(r, 1.1, 700, 5000, peak=0.05, width=2.0), S("dotLand"), -18, 0.6)
    for i in range(8):
        mx.add(click(r, 4400 + i * 120, 0.02, ping=0.25), sec(M["wordmark"] + 3 + i * 1.5), -28, 0.3, p=-0.5 + i * 0.14)
    mx.add(whoosh(r, 0.9, 500, 2500, peak=0.5, width=1.8), S("wordmark"), -20, 0.4)
    mx.add(whoosh(r, 0.9, 3000, 9000, peak=0.5, width=1.1, p_from=-0.7, p_to=0.7), S("sheen"), -22, 0.5)
    mx.add(shimmer(r, 1.0, 4200, attack=0.45, release=0.55, spread=2), S("sheen"), -30, 0.6)
    mx.add(granular(r, 0.7, density=110, fmin=2800, fmax=6500, glen=(0.003, 0.008)), S("tagline"), -26, 0.2)
    return mx


def env_bed(dur, fin, fout):
    n = int(dur * 48000)
    t = np.arange(n) / 48000
    e = np.clip(t / fin, 0, 1) * np.clip((dur - t) / fout, 0, 1)
    return np.vstack([e, e])
