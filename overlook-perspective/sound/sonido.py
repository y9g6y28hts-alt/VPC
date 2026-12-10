#!/usr/bin/env python3
"""
OVERLOOK — A DIFFERENT PERSPECTIVE · diseño sonoro.

Sin música, sin melodías, sin muestras. La materia del sonido es la misma que la
de la imagen: papel (pliegues, roces, golpes secos), tinta (presión, graves),
aire (barridos, espacio), luz (la línea, la señal) y metal de precisión (el
instante en que una perspectiva encaja). Cada acontecimiento se coloca en el
fotograma exacto que lo genera en la imagen, leído de montaje/linea_tiempo.py y
de los tiempos de animación de cada plano.

salida: sound/overlook_sonido.wav (48 kHz, 24 bits, estéreo), -14 LUFS / -1 dBTP
"""
from __future__ import annotations

import math
import os
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "montaje"))

from dsp import (FPS, SR, Rand, apply_ir, bp, brown, dec, env, fade, hp, limiter, lp, lufs, norm,  # noqa: E402
                 ns, pink, place, reverb_ir, stereo_noise, true_peak, tt, tv_bandpass, widen)
from linea_tiempo import START, TOTAL, T_TRAMA  # noqa: E402


def gs(clave, local):
    """Segundo global de un fotograma local de un plano."""
    return (START[clave] + local) / FPS


# ================================================================ materia sonora
def linea_luz(r: Rand, dur):
    """La línea de luz que se dibuja: siseo fino y brillante que se abre en estéreo
    al extenderse hacia ambos lados, con una presión grave debajo."""
    k = ns(dur)
    t = tt(k) / dur
    # velocidad de la curva DRAW (.55,0,.15,1): lenta, rápida, lenta
    speed = np.exp(-0.5 * ((t - 0.42) / 0.2) ** 2) + 0.15 * (1 - t)
    a = speed * np.clip(t / 0.06, 0, 1) * np.clip((1 - t) / 0.18, 0, 1)
    air = tv_bandpass(r.n(k), lambda s: 6500 + 3500 * s / dur, lambda s: 0.9 + 0 * s)
    shimmer = tv_bandpass(r.n(k), lambda s: 11500 + 0 * s, lambda s: 0.5 + 0 * s)
    press = lp(brown(r, k), 70) * 0.9
    mono = (norm(air) * 0.55 + norm(shimmer) * 0.07) * a
    # anchura que crece con la línea: un lado decorrelado proporcional a su longitud
    side = norm(tv_bandpass(r.n(k), lambda s: 7000 + 0 * s, lambda s: 1.2 + 0 * s)) * a * 0.4 * t
    st = np.vstack([mono + side, mono - side])
    st += place(norm(press) * 0.35 * env(k, dur * 0.45, dur * 0.55), 0.0)
    return st


def ascenso(r: Rand, dur, f_from=240.0, f_to=1400.0, sub=0.4):
    """El punto que sube: un soplo que asciende con una corona inarmónica muy baja."""
    k = ns(dur)
    e = env(k, dur * 0.7, dur * 0.3, 2.0)
    body = tv_bandpass(pink(r, k), lambda s: f_from * (f_to / f_from) ** np.clip(s / dur, 0, 1), lambda s: 1.3 + 0 * s)
    crown = np.zeros(k)
    t = tt(k)
    for ratio, amp in ((1.0, 1.0), (1.583, 0.6), (2.318, 0.45), (3.127, 0.3)):     # inarmónicos: sin altura definida
        f = 980.0 * ratio * (1 + 0.012 * np.sin(2 * np.pi * (0.7 + ratio) * t))
        crown += amp * np.sin(2 * np.pi * np.cumsum(f) / SR + r.u(0, 6.28))
    crown *= lp(np.abs(r.n(k)), 8) * 6                                               # grano de arco, no tono
    swell = lp(brown(r, k), 55)
    mono = norm(body) * 0.6 + norm(crown) * 0.08 + norm(swell) * sub
    return mono * e


def pliegue(r: Rand, peso=1.0):
    """Una tira de papel que se pliega y golpea: chasquido, crujido y aire."""
    k = ns(0.32)
    t = tt(k)
    snap = bp(r.n(k), r.u(2400, 4200), 1.6) * np.exp(-t / r.u(0.012, 0.02))
    imp = (r.u(0, 1, k) < np.exp(-t / 0.05) * 0.05).astype(float) * r.n(k)
    crinkle = hp(imp, 2200) * 1.2
    flap = lp(r.n(k), r.u(260, 420)) * np.exp(-t / 0.045) * (1 - np.exp(-t / 0.004))
    thud = np.sin(2 * np.pi * r.u(95, 130) * t) * np.exp(-t / 0.05) * 0.5
    x = norm(snap) * 0.7 + crinkle * 0.25 + norm(flap) * 0.55 * peso + thud * 0.35 * peso
    return fade(x, 0.0005, 0.04)


def golpe(r: Rand, peso=1.0, f0=78.0, f1=33.0, cola=1.6, brillo=0.5):
    """Impacto profundo: sub con caída de tono, cuerpo, transitorio y cola grave."""
    dur = cola + 0.6
    k = ns(dur)
    t = tt(k)
    f = f1 + (f0 - f1) * np.exp(-t / 0.07)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.42 * peso + 0.15))
    body = bp(r.n(k), 130, 1.2) * np.exp(-t / 0.09)
    click = hp(r.n(k), 2500) * np.exp(-t / 0.0035) * brillo
    tail = lp(brown(r, k), 160) * np.exp(-t / (cola * 0.45)) * (1 - np.exp(-t / 0.03))
    x = norm(sub) * 1.0 + norm(body) * 0.35 + norm(click) * 0.3 * brillo + norm(tail) * 0.3 * peso
    return np.tanh(x * 1.3) / np.tanh(1.3)


def metal(r: Rand, f0=520.0, dur=2.2, tau=0.9, brillo=0.7, n=9):
    """Golpe metálico sutil: modos de barra libre (inarmónicos), sin altura musical."""
    k = ns(dur)
    t = tt(k)
    ratios = [1.0, 2.756, 5.404, 8.933, 13.34, 18.64, 24.8, 31.9, 39.9][:n]
    x = np.zeros(k)
    for i, q in enumerate(ratios):
        f = f0 * q * r.u(0.995, 1.005)
        if f > SR / 2.4:
            break
        beat = 1 + 0.25 * np.sin(2 * np.pi * r.u(0.3, 1.6) * t)
        x += (brillo ** i) * np.sin(2 * np.pi * f * t + r.u(0, 6.28)) * np.exp(-t / (tau / (1 + 0.55 * i))) * beat
    strike = hp(r.n(k), 3000) * np.exp(-t / 0.002)
    return norm(x) * 0.9 + norm(strike) * 0.25


def tension(r: Rand, dur, f0=380.0):
    """Textura metálica frotada que crece: la perspectiva que se acerca a su punto."""
    k = ns(dur)
    t = tt(k)
    ratios = [1.0, 1.414, 2.756, 3.31, 5.404]
    x = np.zeros(k)
    bow = lp(np.abs(r.n(k)), 30)
    for q in ratios:
        f = f0 * q * (1 + 0.003 * np.sin(2 * np.pi * 0.37 * q * t))
        x += np.sin(2 * np.pi * np.cumsum(f) / SR + r.u(0, 6.28)) / q
    grit = bp(r.n(k), 3200, 1.2) * 0.25
    e = (np.clip(t / dur, 0, 1) ** 2.2)
    return (norm(x * bow) * 0.8 + norm(grit) * 0.2) * e


def inverso(r: Rand, dur=1.1, f0=180.0, aire=0.6):
    """Golpe invertido: la reverberación de un impacto, al revés, que crece hasta el corte."""
    k = ns(dur)
    t = tt(k)
    hit = np.zeros(k)
    hit[: ns(0.08)] = (bp(r.n(ns(0.08)), 900, 3) * np.exp(-np.arange(ns(0.08)) / SR / 0.02))
    hit += np.sin(2 * np.pi * f0 * t) * np.exp(-t / 0.15) * 0.6
    ir = reverb_ir(r, t60=dur * 0.9, damp=4200)[0][:k]
    wet = np.convolve(hit, ir)[:k]
    air = hp(pink(r, k), 1500) * np.exp(-t / (dur * 0.3)) * aire
    x = (norm(wet) + norm(air) * 0.5)[::-1]
    return fade(x * np.clip(np.linspace(0, 1, k) * 1.2, 0, 1) ** 1.5, 0.01, 0.004)


def barrido(r: Rand, dur, pico=0.5, f_from=300.0, f_to=2600.0, oct_=1.6, p_from=-0.6, p_to=0.6, cuerpo=0.4, rugoso=0.0):
    """Barrido espacial de aire: filtro que se mueve, desplazamiento estéreo y
    un cuerpo grave para los grandes movimientos de cámara."""
    k = ns(dur)
    t = tt(k)
    a_t = dur * pico
    e = env(k, a_t, dur - a_t, 2.2)

    def fc(s):
        u = np.clip(s / dur, 0, 1)
        # sube hasta el pico y cae (efecto de paso: Doppler sugerido)
        return np.where(u < pico, f_from * (f_to / f_from) ** (u / pico),
                        f_to * (f_from * 1.3 / f_to) ** ((u - pico) / (1 - pico)))
    air = tv_bandpass(pink(r, k), fc, lambda s: oct_ + 0 * s)
    if rugoso > 0:
        air += tv_bandpass(r.n(k) * (r.u(0, 1, k) < 0.02), fc, lambda s: 2.0 + 0 * s) * rugoso * 4
    low = lp(brown(r, k), 120) * cuerpo
    mono = norm(air) + norm(low) * cuerpo
    p = p_from + (p_to - p_from) * (np.clip(t / dur, 0, 1))
    return place(mono * e, p)


def muro(r: Rand, brillo=0.0):
    """Una cota que emerge del suelo: roce ascendente y un toque seco de madera/papel."""
    k = ns(0.5)
    t = tt(k)
    rub = tv_bandpass(r.n(k), lambda s: 380 * (1 + 2.2 * brillo) * (1 + 2.0 * np.clip(s / 0.18, 0, 1)), lambda s: 1.1 + 0 * s)
    rub *= env(k, 0.07, 0.2, 1.8)
    # golpe sin altura: ruido filtrado de banda ancha (madera/cartón), centro aleatorio
    knock = bp(r.n(k), r.u(160, 340) * (1 + 0.35 * brillo), 1.3) * np.exp(-t / r.u(0.028, 0.045))
    knock += hp(r.n(k), 1800) * np.exp(-t / 0.004) * 0.25
    sh = np.roll(knock, ns(0.075))
    sh[: ns(0.075)] = 0
    return norm(rub) * 0.5 + norm(sh) * 0.6


def clic(r: Rand, f=4200.0, peso=1.0, cierre=True):
    """Clic mecánico de precisión: golpe de pestillo con resonancia metálica corta
    y, opcionalmente, el segundo contacto del cierre."""
    k = ns(0.09)
    t = tt(k)
    x = np.zeros(k)
    for q, a, d in ((1.0, 1.0, 0.009), (2.756, 0.5, 0.005), (5.404, 0.3, 0.0028)):
        x += a * np.sin(2 * np.pi * f * q * r.u(0.99, 1.01) * t) * np.exp(-t / d)
    x += hp(r.n(k), 5000) * np.exp(-t / 0.0012) * 0.8
    body = np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.012) * 0.6 * peso
    x = norm(x) + body
    if cierre:
        d = ns(r.u(0.014, 0.022))
        x2 = np.zeros(k)
        x2[d:] = x[: k - d] * 0.35
        x = x + lp(x2, 3500)
    return fade(x, 0.0, 0.01)


def trama_digital(r: Rand, dur, dens, spread):
    """La imagen se convierte en trama: granos digitales (micro-tonos y clics
    con poca resolución) que se abren en estéreo desde la cima."""
    k = ns(dur)
    st = np.zeros((2, k))
    t = 0.0
    while t < dur:
        u = t / dur
        rate = 40 + 900 * dens(u)
        t += r.g.exponential(1 / rate)
        if t >= dur:
            break
        gl = ns(r.u(0.0015, 0.006))
        tg = np.arange(gl) / SR
        f = r.u(1800, 9000)
        g = np.sin(2 * np.pi * f * tg) * np.hanning(gl)
        if r.u() < 0.35:
            g = np.round(g * 3) / 3                       # cuantización: grano "digital"
        i0 = ns(t)
        p = r.u(-1, 1) * spread(u)
        a = (p + 1) * np.pi / 4
        e = min(k, i0 + gl) - i0
        st[0, i0:i0 + e] += g[:e] * math.cos(a) * r.u(0.3, 1.0)
        st[1, i0:i0 + e] += g[:e] * math.sin(a) * r.u(0.3, 1.0)
    return st


def pines(r: Rand, tiempos, pans, dur):
    """Columnas que se elevan: un tic diminuto por columna, en la ola real del plano."""
    k = ns(dur)
    st = np.zeros((2, k))
    for t0, p in zip(tiempos, pans):
        i0 = ns(t0)
        if i0 >= k - 400:
            continue
        g = clic(r, f=r.u(5200, 8200), peso=0.0, cierre=False)[:ns(0.02)] * r.u(0.25, 0.7)
        a = (np.clip(p, -1, 1) + 1) * np.pi / 4
        e = min(k, i0 + len(g)) - i0
        st[0, i0:i0 + e] += g[:e] * math.cos(a)
        st[1, i0:i0 + e] += g[:e] * math.sin(a)
    return st


def seda(r: Rand, dur, p_from=-0.8, p_to=0.8):
    """La cinta que se tuerce: roce de tejido/papel satinado con un peine que se mueve."""
    k = ns(dur)
    t = tt(k)
    x = bp(pink(r, k), 2600, 2.4)
    d = (0.0008 + 0.0024 * (0.5 + 0.5 * np.sin(2 * np.pi * t / dur * 1.3))) * SR
    idx = np.clip(np.arange(k) - d, 0, k - 1)
    comb = x + np.interp(idx, np.arange(k), x) * 0.8
    e = env(k, dur * 0.35, dur * 0.65, 1.8) * (0.7 + 0.3 * lp(np.abs(r.n(k)), 12) * 5)
    p = p_from + (p_to - p_from) * t / dur
    return place(norm(comb) * e, p, width=0.4)


def pelar(r: Rand, dur):
    """La tinta se levanta como una hoja: despegue pegajoso y aire que sube."""
    k = ns(dur)
    t = tt(k)
    dens = np.exp(-t / (dur * 0.22))
    imp = (r.u(0, 1, k) < dens * 0.08).astype(float) * r.n(k)
    stick = lp(hp(imp, 900), 5000)
    up = tv_bandpass(pink(r, k), lambda s: 180 * (12.0) ** np.clip(s / dur, 0, 1), lambda s: 1.4 + 0 * s)
    up *= env(k, dur * 0.45, dur * 0.55, 2.0)
    low = lp(brown(r, k), 90) * env(k, 0.05, dur * 0.6, 1.5)
    return place(norm(stick) * 0.35 + norm(up) * 0.75 + norm(low) * 0.4, 0.0, width=0.5)


def cama(r: Rand, dur, aire_env, grave_env):
    """Tono de sala: grave oscuro (tinta) y aire fino (papel), siempre decorrelados."""
    k = ns(dur)
    t = tt(k)
    lo = np.vstack([bp(brown(r, k), 62, 1.6), bp(brown(r, k), 62, 1.6)])
    lo += np.vstack([bp(r.n(k), 210, 0.8), bp(r.n(k), 210, 0.8)]) * 0.15
    air = np.vstack([bp(pink(r, k), 3800, 2.2), bp(pink(r, k), 3800, 2.2)])
    lo /= np.max(np.abs(lo)) + 1e-9
    air /= np.max(np.abs(air)) + 1e-9
    mov = 1 + 0.25 * np.sin(2 * np.pi * 0.071 * t + 1.0)
    return lo * grave_env(t)[None, :] * mov + air * aire_env(t)[None, :]


# ================================================================ mezcla
class Mezcla:
    def __init__(self, dur):
        self.dur = dur
        self.k = ns(dur + 3.0)
        self.dry = np.zeros((2, self.k))
        self.sala = np.zeros((2, self.k))      # reverberación corta: el estudio de papel
        self.nave = np.zeros((2, self.k))      # reverberación larga: los momentos grandes

    def add(self, sig, at, db=0.0, p=0.0, sala=0.15, nave=0.0, ancla=0.0):
        """Coloca la señal para que su muestra `ancla` (s) caiga en `at` (s)."""
        if sig.ndim == 1:
            sig = place(sig, p)
        g = 10 ** (db / 20)
        i0 = int(round((at - ancla) * SR))
        a, b = max(0, i0), min(self.k, i0 + sig.shape[1])
        if b <= a:
            return
        s = sig[:, a - i0:b - i0] * g
        self.dry[:, a:b] += s
        self.sala[:, a:b] += s * sala
        self.nave[:, a:b] += s * nave


def componer():
    r = Rand(1729)
    dur = TOTAL / FPS
    M = Mezcla(dur)

    # ---------------------------------------------------- cama de sala (toda la película)
    def aire_env(t):
        # el papel respira (B, C, D, S07, E), la tinta calla (A al inicio, F, S10)
        pts = [(0, 0.0), (gs("A", 30), 0.02), (gs("B", 10), 0.06), (gs("D", 70), 0.06), (gs("E", 70), 0.05),
               (gs("F", 30), 0.03), (gs("S10", 20), 0.015), (dur, 0.0)]
        return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])

    def grave_env(t):
        pts = [(0, 0.0), (0.4, 0.05), (gs("B", 0), 0.06), (gs("C", 0), 0.04), (gs("S07", 50), 0.05),
               (gs("F", 40), 0.07), (gs("S10", 50), 0.06), (dur - 0.2, 0.0), (dur, 0.0)]
        return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])

    M.add(cama(r, dur, aire_env, grave_env), 0.0, db=-13, sala=0.0)

    # ---------------------------------------------------- A · S01 la línea de luz
    M.add(linea_luz(r, (44 - 3) / FPS), gs("A", 3), db=-5, sala=0.25)
    M.add(golpe(r, peso=0.35, f0=60, f1=38, cola=1.2, brillo=0.0), gs("A", 3), db=-17, sala=0.1, nave=0.1)
    # el punto atraviesa el papel y asoma sobre el horizonte
    M.add(place(ascenso(r, (52 - 18) / FPS, 200, 1100, 0.5), 0.0, width=0.3), gs("A", 18), db=-15, sala=0.3)
    # S02: la grúa descubre los estratos
    M.add(barrido(r, (104 - 56) / FPS, pico=0.55, f_from=160, f_to=900, oct_=1.8, p_from=-0.25, p_to=0.3, cuerpo=0.6),
          gs("A", 56), db=-16, sala=0.3)
    # la ola de pliegues: 46 tiras, izquierda → derecha, con su temblor real
    for i in range(46):
        u = i / 45
        start = 90 + 30 * u + 2.0 * math.sin(i * 1.7)
        M.add(pliegue(r, peso=0.8 + 0.4 * r.u()), gs("A", start + 8.2), db=-17 + r.u(-2.5, 1.5),
              p=-0.85 + 1.7 * u, sala=0.22)
    M.add(place(ascenso(r, (134 - 100) / FPS, 300, 1600, 0.2), 0.15), gs("A", 100), db=-20, sala=0.3)
    # látigo A→B
    M.add(barrido(r, 0.62, pico=0.72, f_from=400, f_to=5200, oct_=1.4, p_from=-0.7, p_to=0.9, cuerpo=0.5, rugoso=0.2),
          gs("A", 136.5) - 0.62 * 0.72, db=-6, sala=0.2)

    # ---------------------------------------------------- B · S03 curvas de nivel
    M.add(golpe(r, peso=0.55, f0=70, f1=40, cola=1.0, brillo=0.4), gs("B", 2.5), db=-12, sala=0.2)
    for i in range(17):
        hit = -14 + 4.4 * i + 9.0
        if hit < 0:
            continue
        M.add(muro(r, brillo=i / 16), gs("B", hit), db=-15 + 0.12 * i, p=0.35 * math.sin(i * 2.1), sala=0.3, ancla=0.075)
    M.add(place(ascenso(r, 1.0, 320, 1500, 0.15), 0.1), gs("B", 66), db=-21, sala=0.3)
    # S04: la grúa busca el único punto de vista desde el que VISION existe
    M.add(barrido(r, 2.0, pico=0.6, f_from=150, f_to=700, oct_=2.0, p_from=0.5, p_to=-0.4, cuerpo=0.7),
          gs("B", 90), db=-12, sala=0.3)
    M.add(place(tension(r, (150 - 108) / FPS, 410), 0.0, width=0.6), gs("B", 108), db=-21, sala=0.2, nave=0.15)
    M.add(place(inverso(r, 0.9, 150), 0.0, width=0.4), gs("B", 150), db=-15, ancla=0.9, nave=0.1)
    # el instante en que la perspectiva encaja
    M.add(golpe(r, peso=1.0, f0=82, f1=34, cola=2.0, brillo=0.7), gs("B", 150), db=-11, sala=0.15, nave=0.18)
    M.add(place(metal(r, 610, 2.4, 1.1, 0.6), 0.0, width=0.5), gs("B", 150), db=-24, nave=0.25)
    M.add(clic(r, 3600, 1.0), gs("B", 150), db=-15, sala=0.2)
    # empujón dentro del fragmento: la tinta lo llena todo
    M.add(barrido(r, (179 - 164) / FPS + 0.15, pico=0.85, f_from=250, f_to=2200, oct_=1.6, p_from=0.0, p_to=0.0,
                  cuerpo=0.8), gs("B", 164), db=-10, sala=0.2)

    # ---------------------------------------------------- C · S05 PERSPECTIVE en sombra
    M.add(pelar(r, 15 / FPS + 0.25), gs("C", 2), db=-9, sala=0.25)
    n = 11
    for i in range(n):
        start = 2 + 2.2 * (n - 1 - i)
        M.add(muro(r, brillo=0.35 + 0.03 * i), gs("C", start + 3), db=-22, p=0.55 - 1.1 * (n - 1 - i) / (n - 1),
              sala=0.25, ancla=0.075)
    # la cámara gira 180° sobre la palabra: el espacio rota alrededor del oyente
    k = ns((60 - 4) / FPS)
    tt_ = tt(k) / ((60 - 4) / FPS)
    rot = np.sin(np.pi * np.clip(tt_, 0, 1)) * 0.0 + (np.cos(np.pi * tt_) * 0.7)
    swirl = tv_bandpass(pink(r, k), lambda s: 300 + 1100 * np.sin(np.pi * np.clip(s / ((60 - 4) / FPS), 0, 1)),
                        lambda s: 1.6 + 0 * s) * env(k, 0.9, 0.97, 2.0)
    M.add(place(norm(swirl), rot), gs("C", 4), db=-17, sala=0.3)
    M.add(place(metal(r, 880, 2.0, 0.9, 0.45, n=6), 0.0, width=0.6), gs("C", 60), db=-21, nave=0.35)
    M.add(golpe(r, peso=0.4, f0=64, f1=42, cola=1.0, brillo=0.2), gs("C", 60), db=-17, sala=0.2)

    # ---------------------------------------------------- C→D · la sombra se vuelve trama
    t0, t1 = T_TRAMA
    tdur = (t1 - t0) / FPS
    td = trama_digital(r, tdur, lambda u: np.clip(1 - abs(u - 0.35) / 0.45, 0, 1), lambda u: 0.2 + 0.8 * min(1, u * 2))
    M.add(td, t0 / FPS, db=-15, sala=0.15)
    M.add(barrido(r, 8 / FPS + 0.2, pico=0.6, f_from=2500, f_to=7000, oct_=1.0, p_from=-0.3, p_to=0.3, cuerpo=0.0),
          (t0 + 6) / FPS, db=-21, sala=0.2)

    # ---------------------------------------------------- D · S06 campo de puntos
    rng = np.random.default_rng(11)
    gx, gy = np.meshgrid(np.arange(80), np.arange(45))
    dist = np.hypot(gx - 42, (gy - 19))
    delay = 12 + 20 * dist / dist.max()
    sel = rng.random(delay.shape) < 0.09                         # una columna de cada ~11
    tiempos = (delay[sel] + 6 + rng.uniform(0, 3, sel.sum())) / FPS
    pans = (gx[sel] - 39.5) / 40
    M.add(pines(r, tiempos, pans, 3.0), gs("D", 0), db=-15, sala=0.25)
    M.add(place(ascenso(r, (46 - 12) / FPS, 120, 700, 0.6), 0.0, width=0.5), gs("D", 12), db=-15, sala=0.3)
    M.add(place(metal(r, 1240, 1.4, 0.5, 0.4, n=5), 0.08), gs("D", 22), db=-24, nave=0.25)   # la cima: la señal
    # las columnas caen y la trama se iguala
    tiempos2 = (56 + 14 * (1 - dist[sel] / dist.max()) + rng.uniform(0, 4, sel.sum())) / FPS
    M.add(pines(r, tiempos2, pans, 3.2) * 0.7, gs("D", 0), db=-17, sala=0.2)
    M.add(barrido(r, (83 - 54) / FPS, pico=0.35, f_from=1400, f_to=260, oct_=1.6, p_from=0.2, p_to=-0.2, cuerpo=0.3),
          gs("D", 54), db=-19, sala=0.3)

    # ---------------------------------------------------- S07 STRATEGY · retícula suiza
    M.add(trama_digital(r, 0.95, lambda u: np.clip(1 - u, 0, 1) ** 1.5, lambda u: 0.9 - 0.5 * u) * 0.8,
          gs("S07", 2), db=-17, sala=0.2)
    for kx in range(12):                                         # guías verticales que suben
        M.add(clic(r, r.u(6800, 8600), 0.0, False) * 0.5, gs("S07", 6 + kx * 1.2 + 4), db=-22,
              p=-0.9 + 1.8 * kx / 11, sala=0.2)
    M.add(barrido(r, 0.7, pico=0.3, f_from=4200, f_to=9000, oct_=0.8, p_from=-0.8, p_to=0.8, cuerpo=0.0),
          gs("S07", 8), db=-25, sala=0.2)
    rng2 = np.random.default_rng(5)
    cruces = (18 + rng2.integers(0, 12, 26) + rng2.uniform(0, 4, 26)) / FPS
    M.add(pines(r, cruces, rng2.uniform(-0.9, 0.9, 26), 1.6), gs("S07", 0), db=-21, sala=0.2)
    for i in range(10):                                          # las letras de ESTRATEGIA emergen
        M.add(muro(r, brillo=0.15) * 0.8, gs("S07", 14 + i * 2 + 2), db=-22, p=-0.7 + 1.4 * i / 9, sala=0.2, ancla=0.075)
    for s, dt in enumerate((24, 30, 36, 42)):                    # el punto avanza por la retícula
        M.add(clic(r, r.u(3700, 4600), 0.6 + 0.2 * s), gs("S07", dt + 3.2), db=-13 + s, p=0.05 + 0.08 * s, sala=0.2)
    M.add(golpe(r, peso=0.35, f0=90, f1=55, cola=0.6, brillo=0.6), gs("S07", 45.2), db=-16, sala=0.2)
    # todo sube: letras, guías y el punto salen hacia arriba
    M.add(barrido(r, 0.55, pico=0.5, f_from=500, f_to=4200, oct_=1.4, p_from=0.0, p_to=0.0, cuerpo=0.2),
          gs("S07", 42), db=-14, sala=0.2)
    # la tinta inunda desde la línea central
    M.add(place(inverso(r, 0.6, 120, 0.3), 0.0, width=0.3), gs("S07", 65), db=-17, ancla=0.6, sala=0.2)
    M.add(golpe(r, peso=0.5, f0=58, f1=36, cola=1.0, brillo=0.0), gs("S07", 63), db=-14, sala=0.2)

    # ---------------------------------------------------- E · S08 IDENTITY · la cinta
    M.add(clic(r, 2600, 0.4, False) * 0.6, gs("E", 1), db=-24, sala=0.3)
    M.add(seda(r, (63 - 6) / FPS + 0.3, -0.85, 0.85), gs("E", 6), db=-14, sala=0.3)
    M.add(barrido(r, (77 - 34) / FPS, pico=0.95, f_from=180, f_to=1600, oct_=1.8, p_from=0.0, p_to=0.0, cuerpo=0.6),
          gs("E", 34), db=-15, sala=0.25)
    M.add(place(inverso(r, 1.0, 200, 0.5), 0.0, width=0.5), gs("E", 76), db=-14, ancla=1.0, sala=0.1)

    # ---------------------------------------------------- F · S09 el mirador
    M.add(golpe(r, peso=0.45, f0=66, f1=40, cola=1.4, brillo=0.3), gs("F", 0.5), db=-13, sala=0.2, nave=0.15)
    M.add(barrido(r, 40 / FPS + 0.3, pico=0.4, f_from=200, f_to=1800, oct_=2.2, p_from=-0.2, p_to=0.2, cuerpo=0.5),
          gs("F", 0), db=-15, sala=0.3)
    for i in range(17):                                          # las cotas se aplastan desde la cumbre
        start = 34 + 2.0 * (16 - i)
        hit = start + 12
        if hit > 70:
            continue
        x = pliegue(r, peso=0.5)
        M.add(lp(x, 2400), gs("F", hit), db=-23 + 0.2 * (16 - i), p=0.3 * math.sin(i * 1.3), sala=0.3)
    # el punto viaja y la cámara cae al horizonte: el gran movimiento final
    M.add(barrido(r, (76 - 38) / FPS, pico=0.62, f_from=140, f_to=1300, oct_=2.0, p_from=-0.5, p_to=0.0, cuerpo=0.8),
          gs("F", 38), db=-12, sala=0.25, nave=0.1)
    M.add(place(tension(r, (77 - 50) / FPS, 330), 0.0, width=0.6), gs("F", 50), db=-22, nave=0.2)
    # la marca se forma: línea y punto en su proporción exacta
    M.add(clic(r, 3100, 1.0), gs("F", 77), db=-12, sala=0.2, nave=0.1)

    # ---------------------------------------------------- S10 OVERLOOK
    # la línea gana su peso real
    k = ns((18 - 3) / FPS + 0.2)
    weight = lp(brown(r, k), 90) * env(k, 0.42, 0.25, 1.6)
    M.add(place(norm(weight) * 0.8 + norm(tension(r, (18 - 3) / FPS + 0.2, 280)) * 0.2, 0.0, width=0.4),
          gs("S10", 3), db=-14, sala=0.2)
    # la marca viaja a su sitio en el lockup
    M.add(barrido(r, (50 - 22) / FPS, pico=0.8, f_from=300, f_to=2400, oct_=1.5, p_from=0.25, p_to=-0.25, cuerpo=0.3),
          gs("S10", 22), db=-16, sala=0.2)
    M.add(place(inverso(r, 1.2, 160, 0.6), 0.0, width=0.6), gs("S10", 50), db=-12, ancla=1.2, nave=0.15)
    # IMPACTO DE MARCA: el instante en que la marca llega a su sitio
    M.add(golpe(r, peso=1.25, f0=86, f1=31, cola=3.0, brillo=0.8), gs("S10", 50), db=-8, sala=0.15, nave=0.22)
    M.add(place(metal(r, 470, 3.2, 1.6, 0.62), 0.0, width=0.7), gs("S10", 50), db=-22, nave=0.3)
    M.add(clic(r, 3300, 1.2), gs("S10", 50), db=-12, sala=0.2)
    # OVERLOOK emerge de su línea base: aire fino, letra a letra
    for i in range(8):
        x = hp(pliegue(r, peso=0.2), 1800)
        M.add(x, gs("S10", 41 + i * 1.8 + 5), db=-29, p=-0.5 + i / 7, sala=0.35)
    # la línea de firma
    M.add(clic(r, 6200, 0.0, False) * 0.6, gs("S10", 72), db=-24, sala=0.4, nave=0.2)
    M.add(place(ascenso(r, 1.0, 1800, 5200, 0.0), 0.0, width=0.6), gs("S10", 72), db=-31, sala=0.3)
    return M


def render():
    M = componer()
    r = Rand(99)
    sala = reverb_ir(r, t60=1.35, damp=5600, pre=0.011, size=0.8)
    nave = reverb_ir(r, t60=3.6, damp=4200, pre=0.028, size=1.6)
    # los graves no se reverberan: el sub queda seco, definido y en su sitio
    send_s = np.vstack([hp(M.sala[0], 160, 2), hp(M.sala[1], 160, 2)])
    send_n = np.vstack([hp(M.nave[0], 140, 2), hp(M.nave[1], 140, 2)])
    st = M.dry + apply_ir(send_s, sala)[:, :M.k] + apply_ir(send_n, nave)[:, :M.k] * 0.9
    st = np.vstack([hp(st[0], 22, 4), hp(st[1], 22, 4)])
    n = ns(M.dur)
    st = st[:, :n]
    # cola: el último segundo se apaga del todo con la imagen
    tail = ns(1.2)
    st[:, -tail:] *= np.linspace(1, 0, tail) ** 2
    # sonoridad: ganancia estática hacia -14 LUFS, limitador de picos reales a -1 dBTP
    target = float(os.environ.get("LUFS", "-15.0"))
    g = target - lufs(st)
    st = st * 10 ** (g / 20)
    st, gr = limiter(st, ceiling_db=-1.2)
    L, tp = lufs(st), true_peak(st)
    return st, L, tp, gr


def write_wav(path, st):
    st = np.clip(st, -1, 1)
    pcm = np.round(st.T * (2 ** 23 - 1)).astype(np.int32)
    b = np.zeros((pcm.shape[0], 2, 3), dtype=np.uint8)
    for c in range(2):
        v = pcm[:, c]
        b[:, c, 0] = v & 0xFF
        b[:, c, 1] = (v >> 8) & 0xFF
        b[:, c, 2] = (v >> 16) & 0xFF
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(b.tobytes())


if __name__ == "__main__":
    st, L, tp, gr = render()
    out = os.path.join(HERE, "overlook_sonido.wav")
    write_wav(out, st)
    print(f"{out}  {st.shape[1] / SR:.2f} s  {L:.1f} LUFS  {tp:.1f} dBTP  reducción máx {gr:.1f} dB")
