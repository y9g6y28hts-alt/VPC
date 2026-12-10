#!/usr/bin/env python3
"""
OVERLOOK — A DIFFERENT PERSPECTIVE · montaje final.

Une los planos CGI (Blender/Cycles, PNG 16 bits, AgX) y las escenas
tipográficas (Remotion, PNG 8 bits) en coma flotante; aplica las transiciones
diseñadas una a una, el etalonaje de marca (el negro es tinta #0A0A0B, la
señal es #FF4D1C), grano y tramado, y entrega H.264 por tubería a ffmpeg.

uso:
  python montaje.py                         # película completa → out/overlook_video.mp4
  python montaje.py --borrador              # usa previsualizaciones donde falten finales
  python montaje.py --fotogramas 380,390    # sólo PNG de control en out/control/
  python montaje.py --desde 300 --hasta 420 --salida out/tramo.mp4
"""
import argparse
import math
import os
import subprocess
import sys
from functools import lru_cache

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from linea_tiempo import (CLIPS, FPS, H, LEN, START, TOTAL, T_D_S07, T_E_F, T_F_S10, T_FINAL,  # noqa: E402
                          T_LATIGO, T_S07_E, T_TINTA, T_TRAMA, W)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REN = os.path.join(ROOT, "renders")
OUT = os.path.join(ROOT, "out")
cv2.setNumThreads(2)


def hexf(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255.0


INK = hexf("#0A0A0B")
PAPER = hexf("#F3F2EE")
SIGNAL = hexf("#FF4D1C")
AGX_SIGNAL = np.array([229, 71, 26], np.float32) / 255.0   # SIGNAL_EMIT de common.py tras AgX
LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)


# ------------------------------------------------------------------ curvas (las mismas que en Blender y Remotion)
def bezier(x1, y1, x2, y2):
    def f(t):
        t = min(max(t, 0.0), 1.0)
        lo, hi = 0.0, 1.0
        for _ in range(40):
            m = (lo + hi) / 2
            x = 3 * (1 - m) ** 2 * m * x1 + 3 * (1 - m) * m * m * x2 + m ** 3
            lo, hi = (m, hi) if x < t else (lo, m)
        m = (lo + hi) / 2
        return 3 * (1 - m) ** 2 * m * y1 + 3 * (1 - m) * m * m * y2 + m ** 3
    return f


ENTRY = bezier(0.16, 1, 0.3, 1)        # expo.out de la web
MOVE = bezier(0.65, 0, 0.35, 1)        # power3.inOut
CINE = bezier(0.76, 0, 0.24, 1)        # power4.inOut


def seg(x, a, b):
    return min(max((x - a) / (b - a), 0.0), 1.0)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def lum(img):
    return img @ LUMA


# ------------------------------------------------------------------ etalonaje de los planos CGI
# ganancia por plano: el papel de todas las escenas claras llega al #F3F2EE de la marca
GAIN = {"A": 1.0, "B": 1.08, "C": 1.10, "D": 1.18, "E": 1.0, "F": 1.0}


def grade_cgi(a, gain=1.0):
    if gain != 1.0:
        a = a * gain
    # señal: el naranja de AgX (mismo tono y croma que #FF4D1C, al 90 % de valor)
    # se lleva exactamente al de la marca; sólo toca píxeles naranjas.
    mx = a.max(2)
    mn = a.min(2)
    ch = mx - mn
    r, gch, b = a[..., 0], a[..., 1], a[..., 2]
    hue = 60.0 * (gch - b) / (ch + 1e-6)
    w = (r >= mx - 1e-6) * smooth(-10.0, 0.0, hue) * (1.0 - smooth(30.0, 42.0, hue)) * smooth(0.08, 0.35, ch)
    a = a * (1.0 + w[..., None] * (SIGNAL / AGX_SIGNAL - 1.0))
    # el negro de la película es la tinta de la marca, nunca negro puro
    a = INK + (1.0 - INK) * a
    return np.clip(a, 0.0, 1.0)


# ------------------------------------------------------------------ lectura de planos
class Clip:
    def __init__(self, key, folder, n, start, cgi, borrador):
        self.key, self.n, self.start, self.cgi = key, n, start, cgi
        self.dir = os.path.join(REN, folder)
        self.pdir = os.path.join(REN, "preview_" + folder)
        self.borrador = borrador
        self.files = self._index(self.dir)
        self.pfiles = self._index(self.pdir) if borrador else {}

    @staticmethod
    def _index(d):
        out = {}
        if os.path.isdir(d):
            for f in os.listdir(d):
                if f.endswith(".png"):
                    num = int("".join(ch for ch in f if ch.isdigit()))
                    out[num] = os.path.join(d, f)
        return out

    def path(self, i):
        i = min(max(i, 0), self.n - 1)
        if i in self.files:
            return self.files[i]
        if self.borrador:
            pool = {**self.pfiles, **self.files}
            if pool:
                k = min(pool, key=lambda k: abs(k - i))
                return pool[k]
        raise FileNotFoundError(f"{self.key}: falta el fotograma {i} en {self.dir}")

    def local(self, gf):
        return gf - self.start

    def at(self, gf):
        return load(self.path(self.local(gf)), self.cgi, GAIN.get(self.key, 1.0))


@lru_cache(maxsize=24)
def load(path, cgi, gain):
    a = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if a is None:
        raise IOError(path)
    scale = 65535.0 if a.dtype == np.uint16 else 255.0
    a = a[..., :3][..., ::-1].astype(np.float32) / scale
    if a.shape[:2] != (H, W):
        a = cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC)
    a = np.ascontiguousarray(a)
    return grade_cgi(a, gain) if cgi else a


# ------------------------------------------------------------------ transiciones
def mix(a, b, t):
    return a + (b - a) * np.float32(t)


def latigo(gf, A, B):
    """A→B: el barrido de A y el aterrizaje de B se encadenan con una estela
    horizontal que crece hasta el corte y se disuelve en el aterrizaje."""
    cut = START["B"] + 1.5
    s = smooth(START["B"] - 0.5, START["B"] + 2.5, gf)
    img = A.at(gf) if s <= 0 else (B.at(gf) if s >= 1 else mix(A.at(gf), B.at(gf), s))
    L = int(round(190.0 * math.exp(-((gf - cut) / 2.6) ** 2)))
    if L >= 3:
        k = np.bartlett(L + 2)[1:-1].astype(np.float32)
        k /= k.sum()
        img = cv2.filter2D(img, -1, k[None, :], borderType=cv2.BORDER_REFLECT)
    return img


YY = np.arange(H, dtype=np.float32)[:, None]
XX = np.arange(W, dtype=np.float32)[None, :]


def tinta(gf, B, Cc):
    """B→C: B termina en tinta plena; esa tinta se levanta hacia arriba como una
    hoja (todo sube), con canto iluminado y sombra de contacto sobre C."""
    t0, t1 = T_TINTA
    p = ENTRY(seg(gf, t0 + 2, t1 - 1))
    pp = ENTRY(seg(gf - 1, t0 + 2, t1 - 1))
    under = Cc.at(gf)
    sheet = B.at(min(gf, START["B"] + LEN["B"] - 1))
    edge0 = 1080 + 30 + (-90 - 1110) * p
    speed = abs((-90 - 1110) * (p - pp))
    theta = math.radians(2.2) * math.sin(math.pi * p)
    edge = edge0 + (XX - 960.0) * math.tan(theta)
    soft = max(1.0, 0.45 * speed)
    m_sheet = np.clip((edge - YY) / soft + 0.5, 0.0, 1.0)            # 1 = tinta encima
    # la hoja se desplaza con su canto
    dy = int(round(edge0 - 1110))
    sheet = np.roll(sheet, dy, axis=0)
    # sombra de contacto sobre C, más larga y suave al alejarse la hoja
    d = np.maximum(YY - edge, 0.0)
    sig = 18.0 + 70.0 * p
    shadow = (0.38 * (1 - 0.55 * p)) * np.exp(-d / sig) * (YY > edge)
    under = under * (1.0 - shadow[..., None])
    # canto de la hoja: filo de 1,5 px apenas más claro
    rim = np.exp(-((YY - (edge - 1.0)) / 0.9) ** 2) * 0.10 * (1 - p * 0.5)
    sheet = sheet + rim[..., None]
    return mix(under, sheet, m_sheet[..., None])


# --- trama: la sombra de PERSPECTIVE se vuelve la trama de puntos de D
PITCH = 24
NXc, NYc = W // PITCH, H // PITCH                               # 80 × 45
_ly = (np.arange(H) % PITCH - (PITCH - 1) / 2).astype(np.float32)[:, None]
_lx = (np.arange(W) % PITCH - (PITCH - 1) / 2).astype(np.float32)[None, :]
DIST = np.sqrt(_lx * _lx + _ly * _ly)
SUMMIT = (42, 19)                                               # celda del punto de la cima en D
_cy, _cx = np.mgrid[0:NYc, 0:NXc]
_rng = np.random.default_rng(7)
ORDER = np.hypot(_cx - SUMMIT[0], (_cy - SUMMIT[1]) * 1.1)
ORDER = 0.82 * ORDER / ORDER.max() + 0.18 * _rng.random(ORDER.shape)


def cell_mean(img2d):
    return cv2.resize(img2d, (NXc, NYc), interpolation=cv2.INTER_AREA)


def up(cells):
    return np.repeat(np.repeat(cells, PITCH, 0), PITCH, 1)


def paper_of(img):
    return np.percentile(img.reshape(-1, 3), 92, axis=0).astype(np.float32)


@lru_cache(maxsize=4)
def trama_d():
    """Radios y colores de la trama del primer fotograma de D, medidos del render."""
    D = CLIPS_BY["D"]
    d0 = D.at(START["D"])
    pap = paper_of(d0)
    ink_l = float(lum(INK[None, None, :])[0, 0])
    cov = cell_mean(np.clip((float(lum(pap[None, None, :])[0, 0]) - lum(d0)) / (float(lum(pap[None, None, :])[0, 0]) - ink_l), 0, 1))
    chroma = d0.max(2) - d0.min(2)
    org = cell_mean((chroma > 0.25).astype(np.float32))
    return cov, org, pap


def halftone(cov, paper, ink, org=None):
    r = up(PITCH * np.sqrt(np.clip(cov, 0, 0.97) / math.pi)).astype(np.float32)
    a = np.clip(r - DIST + 0.5, 0.0, 1.0)[..., None]
    dot = np.broadcast_to(ink, (H, W, 3))
    if org is not None:
        dot = mix(dot, np.broadcast_to(SIGNAL, (H, W, 3)), up(org)[..., None])
    return paper[None, None, :] * (1 - a) + dot * a


def trama(gf, Cc, D):
    t0, t1 = T_TRAMA
    u = gf - t0
    covD, orgD, papD = trama_d()
    ink_l = float(lum(INK[None, None, :])[0, 0])
    c_img = Cc.at(min(gf, START["C"] + LEN["C"] - 1))
    papC = paper_of(c_img)
    pl = float(lum(papC[None, None, :])[0, 0])
    covC = cell_mean(np.clip((pl - lum(c_img)) / (pl - ink_l), 0, 1))
    if u < 6:                                   # fase 1: la imagen se convierte en trama desde la cima
        p = (u + 1) / 6.0
        local = smooth(ORDER * 0.75, ORDER * 0.75 + 0.25, p)
        ht = halftone(covC, papC, INK)
        return mix(c_img, ht, up(local)[..., None])
    if u < 14:                                  # fase 2: los radios migran a los de D
        q = CINE((u - 6 + 1) / 8.0)
        cov = covC + (covD - covC) * q
        pap = papC + (papD - papC) * q
        return halftone(cov, pap, INK, orgD * q)
    ht = halftone(covD, papD, INK, orgD)        # fase 3: la trama sintética cede al render
    return mix(ht, D.at(gf), smooth(t1 - 4.5, t1 - 0.5, gf))


def fundido(a_clip, b_clip, gf, win):
    t0, t1 = win
    t = smooth(t0 - 0.5, t1 - 0.5, gf)
    return mix(a_clip.at(gf), b_clip.at(gf), t)


# ------------------------------------------------------------------ fotograma
CLIPS_BY = {}


def composite(gf):
    c = CLIPS_BY
    if gf < T_LATIGO[1]:
        img = latigo(gf, c["A"], c["B"]) if gf >= T_LATIGO[0] else c["A"].at(gf)
    elif gf < T_TINTA[0]:
        img = c["B"].at(gf)
    elif gf < T_TINTA[1]:
        img = tinta(gf, c["B"], c["C"])
    elif gf < T_TRAMA[0]:
        img = c["C"].at(gf)
    elif gf < T_TRAMA[1]:
        img = trama(gf, c["C"], c["D"])
    elif gf < T_D_S07[0]:
        img = c["D"].at(gf)
    elif gf < T_D_S07[1]:
        img = fundido(c["D"], c["S07"], gf, T_D_S07)
    elif gf < T_S07_E[0]:
        img = c["S07"].at(gf)
    elif gf < T_S07_E[1]:
        img = fundido(c["S07"], c["E"], gf, T_S07_E)
    elif gf < T_E_F[0]:
        img = c["E"].at(gf)
    elif gf < T_E_F[1]:
        img = fundido(c["E"], c["F"], gf, T_E_F)
    elif gf < T_F_S10[0]:
        img = c["F"].at(gf)
    elif gf < T_F_S10[1]:
        img = fundido(c["F"], c["S10"], gf, T_F_S10)
    else:
        img = c["S10"].at(gf)
        if gf >= T_FINAL[0]:
            img = mix(img, np.broadcast_to(INK, img.shape), MOVE(seg(gf, T_FINAL[0] - 1, T_FINAL[1] - 1)))
    return img


def finish(img, gf):
    """Grano de película fino (más presente en medios tonos) y tramado a 8 bits."""
    rng = np.random.default_rng(1000 + gf)
    n = rng.standard_normal((H, W), dtype=np.float32)
    n = cv2.GaussianBlur(n, (0, 0), 0.7)
    n /= n.std() + 1e-6
    L = lum(img)
    amp = (0.9 + 2.6 * 4.0 * L * (1.0 - L)) / 255.0
    img = img + (n * amp)[..., None]
    img = img * 255.0 + rng.uniform(-0.5, 0.5, (H, W, 1)).astype(np.float32)
    return np.clip(np.rint(img), 0, 255).astype(np.uint8)


def frame8(gf):
    return finish(np.asarray(composite(gf), np.float32), gf)


# ------------------------------------------------------------------ salida
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--borrador", action="store_true")
    ap.add_argument("--fotogramas", default="")
    ap.add_argument("--desde", type=int, default=0)
    ap.add_argument("--hasta", type=int, default=TOTAL)
    ap.add_argument("--salida", default=os.path.join(OUT, "overlook_video.mp4"))
    ap.add_argument("--crf", default="12")
    args = ap.parse_args()

    for key, folder, n, start, cgi in CLIPS:
        CLIPS_BY[key] = Clip(key, folder, n, start, cgi, args.borrador)

    if args.fotogramas:
        d = os.path.join(OUT, "control")
        os.makedirs(d, exist_ok=True)
        for s in args.fotogramas.split(","):
            gf = int(s)
            cv2.imwrite(os.path.join(d, f"{gf:04d}.png"), frame8(gf)[..., ::-1])
            print("control", gf)
        return

    os.makedirs(os.path.dirname(args.salida), exist_ok=True)
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", args.crf,
           "-tune", "grain", "-x264-params", "aq-mode=3", "-pix_fmt", "yuv420p",
           "-vf", "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd",
           "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
           "-movflags", "+faststart", args.salida]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for gf in range(args.desde, args.hasta):
        ff.stdin.write(frame8(gf).tobytes())
        if gf % 30 == 0:
            print(f"montaje {gf}/{args.hasta}", flush=True)
    ff.stdin.close()
    ff.wait()
    print("listo", args.salida)


if __name__ == "__main__":
    main()
