"""PLANO D — S06 PUNTOS (semitono -> columnas -> retícula).

Papel. Vista cenital: un campo de puntos de tinta cuyo tamaño codifica en
semitono la montaña de OVERLOOK (el mismo relieve de S03). La cámara se
inclina con un dolly-zoom (85 mm -> 30 mm) y cada punto crece en columna con
la altura del relieve, en ola desde la cumbre: el dato se vuelve volumen.
Después las columnas bajan, los puntos se igualan y la cámara vuelve a la
cenital: queda una retícula regular con un único punto naranja, la cumbre.
Empalma por raccord con la retícula suiza de S07 (24 px de paso).

La malla se deforma en un manejador de cambio de fotograma, también en los
subfotogramas del desenfoque de movimiento.

uso: python shot_d_puntos.py -- [fotogramas]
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

FRAMES = 84
sc = C.reset()
C.setup_render(sc, FRAMES, samples=12)
C.world(sc, C.MINERAL, 0.4)

ink = C.ink_mat("tinta", rough=0.7, spec=0.15)
sig = C.signal_mat(emission=0.5)
C.add_signal_glow(sig, fac=0.85)          # la cima es una señal, no un objeto iluminado
paper = C.paper_mat("papel", color=C.PAPER, translucency=0.0, fibre=0.03)

# ------------------------------------------------------------------ retícula
G = 0.16
NX, NY = 80, 45
gx = (np.arange(NX) - (NX - 1) / 2) * G
gy = (np.arange(NY) - (NY - 1) / 2) * G
CX, CY = [a.ravel() for a in np.meshgrid(gx, gy)]
Hv = C.terrain_at(CX, CY)
V = np.clip(Hv / Hv.max(), 0, 1)
R_HALF = G * 0.47 * np.sqrt(0.05 + 0.95 * V)
R_EQ = G * 0.13
H_FULL = Hv * 1.35
sx, sy = C.SUMMIT
iS = int(np.argmin((CX - sx) ** 2 + (CY - sy) ** 2))
R_SUM = G * 0.44
DIST = np.hypot(CX - CX[iS], CY - CY[iS])
DELAY = 12 + 20 * DIST / DIST.max()
ND = CX.size
K = 20
ang = np.linspace(0, 2 * np.pi, K, endpoint=False)
RX, RY = np.cos(ang), np.sin(ang)

bm = bmesh.new()
for i in range(ND):
    bot = [bm.verts.new((0, 0, 0)) for _ in range(K)]
    top = [bm.verts.new((0, 0, 0.004)) for _ in range(K)]
    for k in range(K):
        q = bm.faces.new((bot[k], bot[(k + 1) % K], top[(k + 1) % K], top[k]))
        q.smooth = True
        q.material_index = 1 if i == iS else 2
    cap = bm.faces.new(top)
    cap.material_index = 1 if i == iS else 0
side = C.paper_mat("canto", color=C.PAPER, translucency=0.0, fibre=0.0, rough=0.6)
dots = C.mesh_obj("puntos", bm, [ink, sig, side])


def state(f):
    rise = np.array([C.ENTRY(C.seg(f, d, d + 24)) for d in DELAY])
    fall = C.MOVE(C.seg(f, 56, 80))
    h = 0.004 + H_FULL * rise * (1 - fall)
    eq = C.MOVE(C.seg(f, 58, 82))
    r = R_HALF * (1 - 0.42 * rise) + (R_EQ - R_HALF * (1 - 0.42 * rise)) * eq
    r[iS] = R_HALF[iS] + (R_SUM - R_HALF[iS]) * C.ENTRY(C.seg(f, 8, 40))
    h[iS] = 0.004 + (H_FULL[iS] + 0.25) * rise[iS] * (1 - fall)
    return h, r


def build(f):
    h, r = state(f)
    co = np.empty((ND, 2, K, 3))
    co[:, :, :, 0] = CX[:, None, None] + r[:, None, None] * RX[None, None, :]
    co[:, :, :, 1] = CY[:, None, None] + r[:, None, None] * RY[None, None, :]
    co[:, 0, :, 2] = 0.0
    co[:, 1, :, 2] = h[:, None]
    dots.data.vertices.foreach_set("co", co.ravel())
    dots.data.update()


def handler(scene, depsgraph=None):
    build(scene.frame_current + scene.frame_subframe)


bpy.app.handlers.frame_change_pre.append(handler)

bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=60)
C.mesh_obj("papel", bm, [paper])

# ------------------------------------------------------------------ luz
C.sun("sol", 5.6, elev_deg=19, azim_deg=-70, angle_deg=0.8, color="#FFF7EE")

# ------------------------------------------------------------------ cámara
cam = C.camera(lens=85, fstop=0)
D_TOP = (NX * G) / (36.0 / 85.0)       # cenital: la retícula llena el ancho exacto
AZ = math.radians(-128)                 # la cámara se inclina hacia el suroeste


def cam_state(f):
    tilt = C.CINE(C.seg(f, 12, 46))
    back = C.CINE(C.seg(f, 56, 83))
    k = tilt * (1 - back)
    el = math.radians(C.lerp(90.0, 36.0, k))
    az = AZ + math.radians(8.0) * C.DRIFT(C.seg(f, 30, 70)) * (1 - back)
    lens = C.lerp(85.0, 30.0, k)
    dist = D_TOP * lens / 85.0 * C.lerp(1.0, 1.08, k)
    tgt = Vector((0, 0, 0)).lerp(Vector((sx * 0.6, sy * 0.6, 0.35)), k)
    pos = tgt + dist * Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)))
    # en cenital el "arriba" del cuadro es +y; al inclinar, el horizonte queda nivelado
    up = Vector((0, 1, 0)).lerp(Vector((0, 0, 1)), C.clamp01(k * 1.15)).normalized()
    return dict(pos=pos, target=tgt, lens=lens, focus=(tgt - pos).length, up=up)


C.key_camera(cam, FRAMES, cam_state)
C.render("d_puntos", FRAMES, C.cli_frames())
