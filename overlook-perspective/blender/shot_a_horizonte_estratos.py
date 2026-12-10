"""PLANO A — S01 HORIZONTE + S02 ESTRATOS.

S01 (0–65): vacío tinta. Una hoja de papel vista exactamente de canto se
dibuja desde el centro: es una línea de horizonte. El punto señal sube a
través del papel y queda flotando encima: la marca de OVERLOOK a escala de
paisaje, antes de que nadie la reconozca. La cámara sube (grúa) y la línea
se abre: era una superficie.
S02 (66–137): la hoja está hecha de tiras. Se pliegan hacia arriba en una ola
que viaja de izquierda a derecha, cada una con rebote de papel, y la luz
rasante recorre sus caras al girar. La cámara acompaña la ola y sale en un
barrido lateral que continúa en el plano B.

uso: python shot_a_horizonte_estratos.py -- [fotogramas]
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import bmesh
from mathutils import Vector

import common as C

FRAMES = 138
sc = C.reset()
C.setup_render(sc, FRAMES, samples=12)
C.world(sc, C.INK, 1.0)

paper = C.paper_mat("papel", translucency=0.24)

# ------------------------------------------------------------------ la hoja = tiras
N, SW, GAP = 46, 0.36, 0.0025
Y0, Y1 = 3.0, 24.0
sheet = bpy.data.objects.new("hoja", None)
C.link(sheet)
strips = []
for i in range(N):
    x = (i - N / 2) * SW
    bm = bmesh.new()
    # origen en la bisagra (canto izquierdo); la tira se extiende hacia +x
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x = (v.co.x + 0.5) * (SW - GAP)
        v.co.y = Y0 + (v.co.y + 0.5) * (Y1 - Y0)
        v.co.z = (v.co.z - 0.5) * 0.006
    ob = C.mesh_obj(f"tira_{i:02d}", bm, [paper])
    ob.location = (x, 0, 0)
    ob.parent = sheet
    bev = ob.modifiers.new("canto", "BEVEL")
    bev.width = 0.0012
    bev.segments = 2
    strips.append(ob)

# S01: la línea se dibuja desde el centro (escala x de la hoja)
DRAW = C.bezier(0.55, 0.0, 0.15, 1.0)
C.key(sheet, "scale", FRAMES, lambda f: max(0.0005, DRAW(C.seg(f, 3, 44))), index=0)

# mate de tinta bajo la hoja: emite exactamente el color del mundo, así que es
# invisible, pero oculta el punto mientras está por debajo del papel
mm = bpy.data.materials.new("mate")
mm.use_nodes = True
nt = mm.node_tree
em = nt.nodes.new("ShaderNodeEmission")
em.inputs["Color"].default_value = C.srgb(C.INK)
em.inputs["Strength"].default_value = 1.0
nt.links.new(em.outputs[0], nt.nodes["Material Output"].inputs[0])
nt.nodes.remove(nt.nodes["Principled BSDF"])
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1.0)
for v in bm.verts:
    v.co.x *= 16.0
    v.co.y = (Y0 + 0.2) + (v.co.y + 0.5) * (Y1 - Y0 - 0.4)
    v.co.z = -0.0045 + (v.co.z - 0.5) * 3.0
C.mesh_obj("mate", bm, [mm])


# S02: ola de pliegue izquierda -> derecha con sobrepaso de papel
def fold(i):
    u = i / (N - 1)
    start = 90 + 30 * u + 2.0 * math.sin(i * 1.7)
    def fn(f):
        t = C.seg(f, start, start + 19)
        return math.radians(-90) * C.overshoot(t, 1.55)
    return fn


for i, ob in enumerate(strips):
    C.key(ob, "rotation_euler", FRAMES, fold(i), index=1)

# ------------------------------------------------------------------ el punto
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=0.12, location=(0.0, 11.0, 0.0))
dot = bpy.context.active_object
dot.data.materials.append(C.signal_mat(emission=0.6))
C.smooth(dot)


def dot_z(f):
    a = C.ENTRY(C.seg(f, 18, 52))            # atraviesa el papel
    b = C.ENTRY(C.seg(f, 100, 134))          # sube sobre las paredes
    return C.lerp(-0.16, 0.34, a) + 0.62 * b


C.key(dot, "location", FRAMES, dot_z, index=2)

# ------------------------------------------------------------------ luz
# contraluz alto detrás de la hoja: la cara superior brilla de canto (la línea)
C.area("contraluz", 900, (0, 22, 3.2), (0, 9, 0), size=9, size_y=2, color="#FFF8F0")
# sol rasante desde la izquierda: las tiras al girar lo atrapan
C.sun("sol", 4.6, elev_deg=13, azim_deg=-88, angle_deg=1.0, color="#FFF6EA")
C.area("relleno", 40, (6, -4, 5), (0, 8, 0), size=8, color="#DDE4EA")

# ------------------------------------------------------------------ cámara
cam = C.camera(lens=35, fstop=2.4)
H0 = 0.022


def cam_state(f):
    # S01: de canto, casi inmóvil; empuje muy lento
    push = C.DRIFT(C.seg(f, 0, 62))
    pos = Vector((0.0, -2.0 + 0.9 * push, H0))
    tgt = Vector((0.0, 11.0, H0))
    # grúa: sube e inclina; la línea se abre en plano
    g = C.CRANE(C.seg(f, 56, 104))
    pos = pos.lerp(Vector((-1.6, 1.2, 3.1)), g)
    tgt = tgt.lerp(Vector((-0.4, 10.0, 0.0)), g)
    # S02: acompaña la ola hacia la derecha
    tr = C.MOVE(C.seg(f, 96, 128))
    pos.x += 3.2 * tr
    tgt.x += 3.8 * tr
    # salida en barrido: acelera (continúa en el plano B)
    w = C.seg(f, 124, 137) ** 3
    pos.x += 1.1 * w
    tgt.x += 2.6 * w
    lens = C.lerp(35.0, 42.0, g)
    focus = (Vector((pos.x * 0.8, 11.0, 0.3)) - pos).length
    return dict(pos=pos, target=tgt, lens=lens, focus=focus, fstop=C.lerp(2.4, 2.0, g),
                roll=C.lerp(0.0, -3.0, tr) + 4.0 * w)


C.key_camera(cam, FRAMES, cam_state)
C.render("a_horizonte_estratos", FRAMES, C.cli_frames())
