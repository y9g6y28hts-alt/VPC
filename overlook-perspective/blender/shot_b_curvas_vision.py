"""PLANO B — S03 CURVAS DE NIVEL + S04 VISION (anamorfosis).

S03 (0–89): dolly bajo entre paredes de papel que siguen las curvas de nivel
de la montaña de OVERLOOK. Luz rasante cálida, cielo tinta, el punto señal en
la cumbre.
S04 (90–179): la cámara asciende hasta un único punto de vista desde el que
fragmentos de tinta, dispersos en profundidad, componen la palabra VISION.
Nada se mueve salvo la cámara: es literalmente "otra perspectiva". Al final la
cámara empuja contra un fragmento y el cuadro se llena de tinta (entrada a S05).

uso: python shot_b_curvas_vision.py -- [fotogramas]
"""
import math
import random
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import bmesh
from mathutils import Matrix, Vector

import common as C

FRAMES = 180
sc = C.reset()
C.setup_render(sc, FRAMES, samples=12)
C.world(sc, C.INK, 1.0)

# ------------------------------------------------------------------ mundo de papel
paper = C.paper_mat("papel", translucency=0.2)
ground_mat = C.paper_mat("papel_base", color=C.PAPER, translucency=0.0, fibre=0.03)
levels = [0.05 + 0.058 * i for i in range(17)]
loops_all = C.contour_loops(levels)
walls = []
for L, loops in loops_all:
    if loops:
        walls.append((L, C.wall_level(f"cota_{L:.3f}", loops, 0.0, 0.08 + L * 1.55, paper)))
# la cota más alta lleva tapa: una meseta de papel donde se posa el punto
top_L, top_loops = [x for x in loops_all if x[1]][-1]
summit_h = 0.08 + top_L * 1.55
bm = bmesh.new()
for P, closed in top_loops:
    vs = [bm.verts.new((x, y, summit_h)) for x, y in P]
    bm.faces.new(vs)
cap = C.mesh_obj("meseta", bm, [paper])
cap.modifiers.new("grosor", "SOLIDIFY").thickness = 0.011
cap.parent = walls[-1][1]


# las cotas emergen a través del papel base, de fuera hacia dentro, con un
# rebote breve de papel (anticipación hacia abajo, sobrepaso, asentamiento)
def rise(i, h):
    start = -14 + 4.4 * i
    def fn(f):
        t = C.seg(f, start, start + 24)
        if t <= 0:
            return -h - 0.02
        return (-h - 0.02) * (1 - C.overshoot(t, 1.15))
    return fn


for i, (L, ob) in enumerate(walls):
    C.key(ob, "location", FRAMES, rise(i, 0.08 + L * 1.55), index=2)

bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=60)
ground = C.mesh_obj("base", bm, [ground_mat])

# el punto: "estás aquí", en la cumbre
sx, sy = C.SUMMIT
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=0.085, location=(sx, sy, summit_h + 0.3))
dot = bpy.context.active_object
dot.data.materials.append(C.signal_mat(emission=0.6))
C.smooth(dot)
dot_z = summit_h + 0.3
C.key(dot, "location", FRAMES, lambda f: dot_z - 0.42 * (1 - C.ENTRY(C.seg(f, 66, 96))), index=2)

# luz: sol rasante desde el oeste (contraluz lateral en el valle, luz de
# costado en la vista final) + cielo tinta + rebote frío muy bajo
C.sun("sol", 6.4, elev_deg=11.0, azim_deg=-62, angle_deg=1.0, color="#FFF7EE")
C.area("relleno", 70, (-8, -9, 6), (0, 0, 0), size=10, color="#E4E8EC")

# ------------------------------------------------------------------ cámara
cam = C.camera(lens=28, fstop=2.0)

CAM_F = Vector((-2.35, -4.55, 5.35))       # el punto de vista único
TGT_F = Vector((0.25, 0.15, 0.45))
LENS_F = 38.0


def cam_state(f):
    # S03: dolly bajo, ligero arco a la derecha, enfoque que viaja de las
    # paredes cercanas a la cumbre.
    if f < 90:
        t = C.DRIFT(C.seg(f, 0, 89))
        pos = C.vlerp((-2.75, -4.2, 1.05), (-0.15, -3.95, 1.5), t)
        tgt = C.vlerp((-1.95, -1.15, 0.12), (0.32, 0.3, 1.02), C.MOVE(C.seg(f, 0, 89)))
        focus = (C.vlerp((-1.9, -1.5, 0.2), (0.3, 0.0, 0.7), t) - pos).length
        # aterrizaje del barrido que viene del plano A (misma dirección)
        land = 1 - C.ENTRY(C.seg(f, 0, 14))
        pos = pos + Vector((-1.1, 0.0, 0.0)) * land
        tgt = tgt + Vector((-1.6, 0.0, 0.0)) * land
        return dict(pos=pos, target=tgt, lens=50.0, focus=focus, fstop=1.8, roll=C.lerp(-1.2, 0.4, t) - 3.0 * land)
    # S04: ascenso con peso hasta el punto de vista; ajuste fino; empuje final.
    p0, t0 = cam_state(89)["pos"], cam_state(89)["target"]
    a = C.CRANE(C.seg(f, 90, 150))
    # el ascenso describe un arco (no una recta): sube primero, gira después
    up = Vector((0, 0, 1)) * (math.sin(a * math.pi) * 0.9)
    pos = C.vlerp(p0, CAM_F, a) + up * (1 - a)
    tgt = C.vlerp(t0, TGT_F, C.MOVE(C.seg(f, 92, 150)))
    lens = C.lerp(50.0, LENS_F, C.MOVE(C.seg(f, 100, 150)))
    roll = C.lerp(0.5, 0.0, a)
    # deriva mínima mientras se lee la palabra (la imagen respira)
    drift = C.seg(f, 150, 166)
    pos = pos + Vector((0.012, -0.01, 0.0)) * drift
    # empuje: la cámara entra en el fragmento más cercano
    push = C.WHIP(C.seg(f, 166, 179))
    if push > 0:
        pos = pos.lerp(PUSH_TGT, push * 0.985)
    fstop = C.lerp(1.8, 5.6, a)
    return dict(pos=pos, target=tgt, lens=lens, fstop=fstop,
                focus=(PIECE_FOCUS - pos).length if f >= 120 else None, roll=roll)


# ------------------------------------------------------------------ VISION en fragmentos
ink = C.ink_mat("tinta", rough=0.62, spec=0.12)
txt = C.text_mesh("vision", "VISIÓN", "InstrumentSans-w700-wd100.ttf", size=1.0, extrude=0.06, spacing=1.06)
word = C.to_mesh(txt)
word.location = (0, 0, 0)
bpy.context.view_layer.update()
dims = word.dimensions.copy()

# encaje del plano de referencia: palabra = 58 % del ancho de cuadro a d0
d0 = (TGT_F - CAM_F).length
frame_w = 2 * d0 * (18.0 / LENS_F)
scale = 0.58 * frame_w / dims.x

# letras = islas de la malla de la palabra
src = word.data
bm = bmesh.new()
bm.from_mesh(src)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
bm.to_mesh(src)
bm.verts.ensure_lookup_table()
seen, islands = set(), []
for v in bm.verts:
    if v.index in seen:
        continue
    stack, isl = [v], set()
    seen.add(v.index)
    while stack:
        x = stack.pop()
        isl.add(x.index)
        for e in x.link_edges:
            o = e.other_vert(x)
            if o.index not in seen:
                seen.add(o.index)
                stack.append(o)
    islands.append(isl)
bm.free()
letters = []
for k, isl in enumerate(sorted(islands, key=lambda I: min(src.vertices[i].co.x for i in I))):
    b2 = bmesh.new()
    b2.from_mesh(src)
    bmesh.ops.delete(b2, geom=[v for v in b2.verts if v.index not in isl], context="VERTS")
    letters.append(C.mesh_obj(f"letra_{k}", b2))

# cada letra se corta en 2–3 piezas por planos ligeramente inclinados
rng = random.Random(11)
pieces = []
dg_objs = []
for k, let in enumerate(letters):
    bpy.context.view_layer.update()
    ys = [v.co.y for v in let.data.vertices]
    y0, y1 = min(ys), max(ys)
    n_cuts = 1 if (k % 3 == 1) else 2
    cuts = sorted(rng.uniform(0.25, 0.75) for _ in range(n_cuts))
    edges = [y0 - 0.5] + [y0 + c * (y1 - y0) for c in cuts] + [y1 + 0.5]
    ang = math.radians(rng.uniform(-11, 11))
    cx = sum(v.co.x for v in let.data.vertices) / len(let.data.vertices)
    lw = max(v.co.x for v in let.data.vertices) - min(v.co.x for v in let.data.vertices)
    cut_pieces, ok = [], True
    for lo, hi in zip(edges, edges[1:]):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(cx, (lo + hi) / 2, 0), rotation=(0, 0, ang))
        cut = bpy.context.active_object
        cut.scale = (6, hi - lo, 4)
        pc = let.copy()
        pc.data = let.data.copy()
        C.link(pc)
        m = pc.modifiers.new("corte", "BOOLEAN")
        m.operation = "INTERSECT"
        m.solver = "EXACT"
        m.object = cut
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(pc.evaluated_get(dg))
        if len(me.vertices) > 6:
            xs_ = [v.co.x for v in me.vertices]
            if max(xs_) - min(xs_) > lw * 1.05 + 1e-3:
                ok = False           # la booleana devolvió la caja: se descarta
            b3 = bmesh.new()
            b3.from_mesh(me)
            cut_pieces.append(b3)
        bpy.data.objects.remove(pc)
        bpy.data.objects.remove(cut)
    if ok:
        pieces.extend(cut_pieces)
    else:
        print("letra", k, "sin cortes (booleana inválida)")
        b3 = bmesh.new()
        b3.from_mesh(let.data)
        pieces.append(b3)
    bpy.data.objects.remove(let)
print("fragmentos", len(pieces))

cam_m = Matrix.Translation(CAM_F) @ (TGT_F - CAM_F).to_track_quat("-Z", "Y").to_matrix().to_4x4()
ref = cam_m @ Matrix.Translation((0, 0, -d0)) @ Matrix.Scale(scale, 4)
depths = []
for i, sub in enumerate(pieces):
    ob = C.mesh_obj(f"fragmento_{i:02d}", sub, [ink])
    s = rng.uniform(0.28, 0.62)
    depths.append(s)
    homo = Matrix.Translation(CAM_F) @ Matrix.Scale(s, 4) @ Matrix.Translation(-CAM_F)
    ob.matrix_world = homo @ ref
    bev = ob.modifiers.new("canto", "BEVEL")
    bev.width = 0.004
    bev.segments = 2
    bev.limit_method = "ANGLE"
bpy.data.objects.remove(word)

# el fragmento contra el que empuja la cámara: el más cercano al centro del cuadro
bpy.context.view_layer.update()
best = min((o for o in bpy.data.objects if o.name.startswith("fragmento_")),
           key=lambda o: (o.matrix_world @ o.data.vertices[0].co - (CAM_F + (TGT_F - CAM_F).normalized() * 2.4)).length)
centre = sum((best.matrix_world @ v.co for v in best.data.vertices), Vector()) / len(best.data.vertices)
PUSH_TGT = centre + (CAM_F - centre).normalized() * 0.02
PIECE_FOCUS = CAM_F + (TGT_F - CAM_F).normalized() * (d0 * 0.62)

C.key_camera(cam, FRAMES, cam_state)
C.render("b_curvas_vision", FRAMES, C.cli_frames())
