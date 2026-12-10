"""PLANO F — S09 EL MIRADOR (todo el mundo se vuelve la marca).

Empieza pegado al punto señal de la cumbre (raccord con el naranja que llena
el cuadro al final de S08) y asciende en vertical: el punto, la meseta, las
curvas de nivel, la maqueta entera flotando en tinta. Entonces las cotas se
hunden en el papel en ondas desde la cumbre, la cámara baja en arco hasta ver
la hoja exactamente de canto con un teleobjetivo largo (casi ortográfico) y
el papel queda reducido a una línea. El punto se despega de la cumbre, crece
y sube hasta la proporción exacta del LogoMark de OVERLOOK:
línea de 20 u, círculo r = 2,9 u con el centro 7,5 u sobre la línea.

uso: python shot_f_mirador.py -- [fotogramas]
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import bmesh
from mathutils import Vector

import common as C

FRAMES = 84
sc = C.reset()
C.setup_render(sc, FRAMES, samples=12)
C.world(sc, C.INK, 1.0)

paper = C.paper_mat("papel", translucency=0.2)
base_mat = C.paper_mat("papel_base", color=C.PAPER, translucency=0.0, fibre=0.03)

# ------------------------------------------------------------------ maqueta (idéntica a S03)
levels = [0.05 + 0.058 * i for i in range(17)]
loops_all = C.contour_loops(levels)
walls = []
for L, loops in loops_all:
    if loops:
        walls.append((L, C.wall_level(f"cota_{L:.3f}", loops, 0.0, 0.08 + L * 1.55, paper)))
top_L, top_loops = [x for x in loops_all if x[1]][-1]
summit_h = 0.08 + top_L * 1.55
bm = bmesh.new()
for P, closed in top_loops:
    bm.faces.new([bm.verts.new((x, y, summit_h)) for x, y in P])
cap = C.mesh_obj("meseta", bm, [paper])
cap.modifiers.new("grosor", "SOLIDIFY").thickness = 0.011
cap.parent = walls[-1][1]

# la hoja base: finita, con grosor (de canto es la línea del logo)
SHEET = 8.6
TH = 0.02
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1.0)
for v in bm.verts:
    v.co.x *= SHEET
    v.co.y *= SHEET
    v.co.z = (v.co.z - 0.5) * TH
sheet = C.mesh_obj("hoja", bm, [base_mat])


# las cotas se aplastan contra el papel en ondas desde la cumbre hacia fuera
def flatten(i, n):
    start = 34 + 2.0 * (n - 1 - i)
    def fn(f):
        return max(0.002, 1 - C.MOVE(C.seg(f, start, start + 16)))
    return fn


for i, (L, ob) in enumerate(walls):
    C.key(ob, "scale", FRAMES, flatten(i, len(walls)), index=2)
    for f in (0, 69):
        ob.hide_render = f >= 69
        ob.keyframe_insert("hide_render", frame=f)

# ------------------------------------------------------------------ el punto
sx, sy = C.SUMMIT
R0 = 0.085
R1 = SHEET * 2.9 / 20.0
Z1 = SHEET * 7.5 / 20.0 - TH / 2
bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=1.0, location=(sx, sy, summit_h + 0.3))
dot = bpy.context.active_object
dmat = C.signal_mat(emission=0.6)
dot.data.materials.append(dmat)
C.smooth(dot)
emis = dmat.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
glow = C.add_signal_glow(dmat).inputs[0]
for f in range(FRAMES):
    emis.default_value = C.lerp(0.6, 1.1, C.MOVE(C.seg(f, 52, 78)))
    emis.keyframe_insert("default_value", frame=f)
    # entra plano (viene del punto impreso de E), se vuelve esfera al alejarse la cámara
    # y termina plano: el objeto se convierte en el símbolo
    glow.default_value = min(1.0, 0.85 * (1 - C.MOVE(C.seg(f, 0, 18))) + C.MOVE(C.seg(f, 50, 76)))
    glow.keyframe_insert("default_value", frame=f)
p_dot0 = Vector((sx, sy, summit_h + 0.3))
p_dot1 = Vector((0.0, -SHEET / 2, Z1))       # en el plano del canto: misma escala que la línea


def dot_pos(f):
    a = C.CINE(C.seg(f, 40, 74))
    p = p_dot0.lerp(p_dot1, a)
    p.z += 0.5 * math.sin(math.pi * a) * C.seg(f, 40, 74) ** 0.5   # arco ascendente
    return p


C.key(dot, "location", FRAMES, dot_pos)
C.key(dot, "scale", FRAMES, lambda f: (lambda r: (r, r, r))(R0 * (R1 / R0) ** C.CINE(C.seg(f, 44, 76))))

# ------------------------------------------------------------------ luz
C.sun("sol", 6.4, elev_deg=11.0, azim_deg=-62, angle_deg=1.0, color="#FFF7EE")
C.area("relleno", 70, (-8, -9, 6), (0, 0, 0), size=10, color="#E4E8EC")
# luz frontal lejana: ilumina el canto de la hoja cuando se ve de perfil
C.area("canto", 9000, (0, -60, 3), (0, 0, 0), size=12, color="#FFFFFF")

# ------------------------------------------------------------------ cámara
cam = C.camera(lens=35, fstop=0)
D_END = SHEET * (135.0 / 36.0 * 1920) / 640.0      # la línea mide 640 px
TGT_END = Vector((0.0, -SHEET / 2, SHEET * 4.8 / 20.0))  # la marca queda centrada en cuadro


def cam_state(f):
    rise = C.CRANE(C.seg(f, 0, 40))
    tilt = C.CINE(C.seg(f, 38, 76))
    top0 = p_dot0 + Vector((0, 0, R0 + 0.05))
    top1 = Vector((0.15, 0.25, 15.0))
    above = top0.lerp(top1, rise)
    lens = C.lerp(35.0, 135.0, tilt)
    el = math.radians(C.lerp(90.0, 0.0, tilt))
    dist = math.exp(C.lerp(math.log(above.z), math.log(D_END), tilt))
    tgt0 = Vector((above.x, above.y, 0.0))
    tgt = tgt0.lerp(TGT_END, tilt)
    if tilt <= 0:
        pos = above
    else:
        centre = Vector((tgt.x, tgt.y, -TH / 2))
        pos = centre + dist * Vector((0.0, -math.cos(el), math.sin(el)))
    up = Vector((0, 1, 0)).lerp(Vector((0, 0, 1)), C.clamp01(tilt * 1.2)).normalized()
    return dict(pos=pos, target=tgt, lens=lens, up=up)


C.key_camera(cam, FRAMES, cam_state)
C.render("f_mirador", FRAMES, C.cli_frames())
