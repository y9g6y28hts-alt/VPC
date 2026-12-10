"""PLANO E — S08 IDENTITY (cinta impresa).

Tinta. Una cinta de papel vista exactamente de canto es una línea horizontal
(raccord con la regla en la que termina S07). Una ola de torsión la recorre
de izquierda a derecha y la abre: estaba impresa, es una banda tipográfica de
identidad. La cinta ondula viva; la cámara la acompaña y empuja hasta el
ejemplar marcado con el punto señal, hasta que el papel llena el cuadro
(raccord con el papel cenital de S09).

La malla (sección rectangular, papel de 5 mm a escala) se deforma en un
manejador de cambio de fotograma, también en subfotogramas.

uso: python shot_e_identidad.py -- [fotogramas]
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import bmesh
import numpy as np
from mathutils import Vector

import common as C

FRAMES = 78
sc = C.reset()
C.setup_render(sc, FRAMES, samples=12)
C.world(sc, C.INK, 1.0)

L, WID, TH = 12.0, 12.0 * 432 / 12288, 0.006
S0 = -6.4                                  # x del extremo izquierdo
NS = 900
s = np.linspace(0.0, L, NS)
U_DOT, V_DOT = 0.7781, 0.669               # posición del punto en la impresión

printed, img = C.image_mat("impreso", os.path.join(C.ROOT, "assets", "textures", "cinta.png"), translucency=0.26, glow=True)
plain = C.paper_mat("dorso", translucency=0.26)

# ------------------------------------------------------------------ malla base
bm = bmesh.new()
uv = bm.loops.layers.uv.new("UVMap")
rows = []
for i in range(NS):
    rows.append([bm.verts.new((0, 0, 0)) for _ in range(4)])   # 0 arriba-izq, 1 arriba-der, 2 abajo-der, 3 abajo-izq
for i in range(NS - 1):
    a, b = rows[i], rows[i + 1]
    u0, u1 = s[i] / L, s[i + 1] / L
    # cara impresa (+n): 0-1
    f = bm.faces.new((a[0], a[1], b[1], b[0]))
    f.material_index = 0
    for lp, (uu, vv) in zip(f.loops, ((u0, 1), (u0, 0), (u1, 0), (u1, 1))):
        lp[uv].uv = (uu, vv)
    # dorso (-n): 3-2
    f = bm.faces.new((a[3], a[2], b[2], b[3]))
    f.material_index = 1
    # cantos
    bm.faces.new((a[1], b[1], b[2], a[2])).material_index = 1
    bm.faces.new((a[3], b[3], b[0], a[0])).material_index = 1
bm.faces.new(rows[0][::-1]).material_index = 1
bm.faces.new(rows[-1]).material_index = 1
ribbon = C.mesh_obj("cinta", bm, [printed, plain])


def centre(ss, t):
    x = S0 + ss
    y = 0.16 * np.sin(0.55 * x + 0.9 * t) * C.clamp01(t * 2.0)
    z = 0.12 * np.sin(0.42 * x + 1.3 + 0.6 * t) * C.clamp01(t * 2.0)
    return np.stack([x, y, z], 1)


def twist(ss, f):
    """0 = de canto (ancho hacia la cámara-fondo), pi/2 = cara a cámara."""
    x = S0 + ss
    out = np.zeros_like(ss)
    for i, xi in enumerate(x):
        start = 6 + (xi - S0) * 2.6
        a = C.ENTRY(C.seg(f, start, start + 26))
        out[i] = (math.pi / 2) * a * 1.0 + 0.18 * math.sin(0.7 * xi + 0.05 * f) * a
    return out


def build(f):
    t = f / FRAMES
    P = centre(s, t)
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    th = twist(s, f)
    # marco: ancho = cos(th)*Y' + sin(th)*Z', con Y'/Z' perpendiculares a T
    up = np.array([0.0, 0.0, 1.0])
    Yp = np.cross(up, T)
    Yp /= np.linalg.norm(Yp, axis=1)[:, None]
    Zp = np.cross(T, Yp)
    Wd = np.cos(th)[:, None] * (-Yp) + np.sin(th)[:, None] * Zp      # dirección del ancho
    N = np.cross(T, Wd)                                               # normal (cara impresa)
    hw, ht = WID / 2, TH / 2
    co = np.empty((NS, 4, 3))
    co[:, 0] = P + Wd * hw + N * ht
    co[:, 1] = P - Wd * hw + N * ht
    co[:, 2] = P - Wd * hw - N * ht
    co[:, 3] = P + Wd * hw - N * ht
    ribbon.data.vertices.foreach_set("co", co.ravel())
    ribbon.data.update()
    return P, Wd, N


def handler(scene, depsgraph=None):
    build(scene.frame_current + scene.frame_subframe)


bpy.app.handlers.frame_change_pre.append(handler)

# ------------------------------------------------------------------ luz
C.area("contraluz", 300, (0.5, 4.0, 1.2), (0, 0, 0), size=8, size_y=2.5, color="#FFF2E2")
C.area("clave", 900, (-3.0, -4.0, 3.2), (0, 0, 0), size=3.5, color="#FFFFFF")
C.area("cenital", 180, (0, 0, 5), (0, 0, 0), size=10, color="#E8EEF4")

# ------------------------------------------------------------------ cámara
cam = C.camera(lens=35, fstop=2.8)


def dot_world(f):
    P, Wd, N = build(f)
    ss = U_DOT * L
    i = int(round(ss / L * (NS - 1)))
    # v=1 es el canto 0 (+Wd)
    return Vector(P[i] + Wd[i] * (V_DOT - 0.5) * WID + N[i] * TH), Vector(N[i])


def cam_state(f):
    p0 = Vector((0.0, -5.4, 0.0))
    d, n = dot_world(min(f, FRAMES - 1))
    b = C.MOVE(C.seg(f, 10, 50))                 # acompaña la ola
    a = C.CINE(C.seg(f, 34, 77))                 # empuje hasta el punto
    mid = Vector((1.3, -3.4, 0.22))
    pos = p0.lerp(mid, b).lerp(d + n * 0.05, a)
    tgt = Vector((0, 0, 0)).lerp(d, C.MOVE(C.seg(f, 16, 66)))
    lens = C.lerp(35.0, 45.0, b)
    return dict(pos=pos, target=tgt, lens=lens, focus=max(0.05, (d - pos).length), fstop=C.lerp(2.8, 2.2, a))


C.key_camera(cam, FRAMES, cam_state)
C.render("e_identidad", FRAMES, C.cli_frames())
