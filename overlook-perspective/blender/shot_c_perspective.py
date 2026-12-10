"""PLANO C — S05 PERSPECTIVE (tipografía de sombra).

Papel sobre papel, monocromo. Once tarjetas de cartulina (las letras de
PERSPECTIVE, Instrument Sans 700) emergen del papel base, de pie, con un sol
que sube. La cámara empieza a ras de suelo, contra la cara en sombra de una
letra (empalma con la tinta del final de S04), y asciende en arco hasta la
vista cenital: desde arriba las letras son sólo cantos finos y la palabra
existe únicamente en su sombra. Las letras están modeladas en espejo para que
la sombra se lea al derecho.

uso: python shot_c_perspective.py -- [fotogramas]
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import bmesh
from mathutils import Vector

import common as C

FRAMES = 78
MIRROR = os.environ.get("MIRROR", "1") == "1"
sc = C.reset()
C.setup_render(sc, FRAMES, samples=12)
C.world(sc, C.MINERAL, 0.32)

card = C.paper_mat("cartulina", color=C.PAPER, translucency=0.12, fibre=0.05)
ground_mat = C.paper_mat("papel", color=C.PAPER, translucency=0.0, fibre=0.035)

# ------------------------------------------------------------------ letras
txt = C.text_mesh("perspective", "PERSPECTIVA", "InstrumentSans-w700-wd100.ttf", size=1.0, extrude=0.045,
                  spacing=1.02)
word = C.to_mesh(txt)
bm = bmesh.new()
bm.from_mesh(word.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-5)
bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-5)
for v in bm.verts:
    x, y, z = v.co
    # de pie: el plano del texto pasa a XZ; espejo en X si hace falta
    v.co = Vector((-x if MIRROR else x, z, y))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bm.normal_update()
bm.to_mesh(word.data)
bm.free()
word.data.materials.append(card)
bpy.ops.object.select_all(action="DESELECT")
word.select_set(True)
bpy.context.view_layer.objects.active = word
bpy.ops.mesh.separate(type="LOOSE")
letters = sorted([o for o in bpy.data.objects if o.name.startswith("perspective")],
                 key=lambda o: sum(v.co.x for v in o.data.vertices) / len(o.data.vertices))
zmin = min(v.co.z for o in letters for v in o.data.vertices)
for o in letters:
    for v in o.data.vertices:
        v.co.z -= zmin
HMAX = max(v.co.z for o in letters for v in o.data.vertices)
XMIN = min(v.co.x for o in letters for v in o.data.vertices)
XMAX = max(v.co.x for o in letters for v in o.data.vertices)
print("letras", len(letters), "alto", round(HMAX, 3), "ancho", round(XMAX - XMIN, 3))


# emergen del papel en cascada desde el extremo donde empieza la cámara
def rise(i, n):
    start = 2 + 2.2 * (n - 1 - i)
    def fn(f):
        t = C.seg(f, start, start + 22)
        return -HMAX * 1.03 * (1 - C.ENTRY(t))
    return fn


for i, o in enumerate(letters):
    C.key(o, "location", FRAMES, rise(i, len(letters)), index=2)

bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=60)
C.mesh_obj("papel", bm, [ground_mat])

# ------------------------------------------------------------------ luz
# sol detrás de las letras (+y): la sombra cae hacia -y y se alarga en el suelo
sol = C.sun("sol", 6.2, elev_deg=24, azim_deg=180, angle_deg=0.5, color="#FFF7EE")
C.key(sol, "rotation_euler", FRAMES,
      lambda f: math.radians(90 - C.lerp(22.0, 33.0, C.MOVE(C.seg(f, 0, 64)))), index=0)

# ------------------------------------------------------------------ cámara
cam = C.camera(lens=30, fstop=2.0)
SH = HMAX / math.tan(math.radians(33.0))   # largo final de la sombra
TOP = Vector((0.0, -SH * 0.44, 0.0))         # centro de la palabra-sombra


def cam_state(f):
    a = C.CRANE(C.seg(f, 4, 60))
    # inicio: a ras de suelo, pegada a la cara en sombra del último glifo
    p0 = Vector((XMAX + 0.55, -0.42, 0.16))
    t0 = Vector((XMIN, 0.25, 0.32))
    # final: cenital, centrada sobre la sombra
    p1 = TOP + Vector((0.0, 0.0, 9.4))
    t1 = TOP
    # el ascenso es un arco: primero retrocede y sube, luego gira hacia abajo
    mid = Vector((XMAX * 0.6, -3.2, 3.2))
    pos = (1 - a) ** 2 * p0 + 2 * (1 - a) * a * mid + a ** 2 * p1
    tgt = t0.lerp(t1, C.MOVE(C.seg(f, 4, 58)))
    # pegada a la cara en sombra en los primeros fotogramas (tinta -> papel)
    hug = 1 - C.ENTRY(C.seg(f, 0, 16))
    pos = pos + Vector((-0.38, 0.36, 0.0)) * hug
    d = C.DRIFT(C.seg(f, 56, 77))
    pos = pos + Vector((0.0, 0.0, 0.55)) * d
    lens = C.lerp(30.0, 50.0, C.MOVE(C.seg(f, 10, 58)))
    roll = C.lerp(-6.0, 180.0, C.MOVE(C.seg(f, 18, 60)))
    focus = (tgt - pos).length
    return dict(pos=pos, target=tgt, lens=lens, focus=focus, fstop=C.lerp(1.8, 6.0, a), roll=roll)


C.key_camera(cam, FRAMES, cam_state)
C.render("c_perspective", FRAMES, C.cli_frames())
