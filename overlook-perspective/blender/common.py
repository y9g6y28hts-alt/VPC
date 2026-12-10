"""OVERLOOK — A DIFFERENT PERSPECTIVE · biblioteca común de Blender (bpy 5.3).

Todo es procedural y determinista: cada plano es un script que construye su
escena, escribe un fotograma clave por fotograma (curvas propias, interpolación
lineal entre fotogramas para que el desenfoque de movimiento de Cycles sea
correcto) y renderiza una secuencia PNG reanudable.
"""
import math
import os
import sys
import time

import bpy
import bmesh
import numpy as np
from mathutils import Vector, Euler

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, "assets", "fonts")
RENDERS = os.path.join(ROOT, "renders")

FPS = 30
W, H = 1920, 1080


# ------------------------------------------------------------------ paleta
def srgb(hexstr, a=1.0):
    """Hex sRGB de la marca -> RGBA lineal para Blender."""
    h = hexstr.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*lin, a)


PAPER = "#F3F2EE"
WHITE = "#FAFAF8"
MINERAL = "#E2E1DC"
STONE = "#B9B9B4"
GRAPHITE = "#5C5D5F"
CARBON = "#141416"
INK = "#0A0A0B"
SIGNAL = "#FF4D1C"


# ------------------------------------------------------------------ curvas
def clamp01(t):
    return 0.0 if t < 0 else 1.0 if t > 1 else t


def bezier(x1, y1, x2, y2):
    """cubic-bezier(x1,y1,x2,y2) como en CSS, resuelto por Newton + bisección."""
    def f(t):
        t = clamp01(t)
        if t in (0.0, 1.0):
            return t
        lo, hi, u = 0.0, 1.0, t
        for _ in range(24):
            x = 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u ** 2 * x2 + u ** 3
            if abs(x - t) < 1e-6:
                break
            if x < t:
                lo = u
            else:
                hi = u
            u = (lo + hi) / 2
        return 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3
    return f


# curvas de la identidad (DIRECTION.md) + curvas de cámara propias
ENTRY = bezier(0.16, 1, 0.3, 1)        # expo.out de marca
MOVE = bezier(0.65, 0, 0.35, 1)        # power3.inOut
CINE = bezier(0.76, 0, 0.24, 1)        # power4.inOut cinematográfica
CRANE = bezier(0.45, 0, 0.1, 1)        # arranque con peso, llegada larga
WHIP = bezier(0.9, 0, 0.1, 1)          # latigazo
DRIFT = bezier(0.3, 0.1, 0.7, 0.9)     # deriva casi lineal, sin arranque seco


def overshoot(t, s=1.25):
    """back.out controlado: pasa un poco y asienta."""
    t = clamp01(t) - 1
    return t * t * ((s + 1) * t + s) + 1


def settle(t, freq=2.2, damp=6.0):
    """muelle amortiguado normalizado (follow-through)."""
    t = clamp01(t)
    return 1 - math.exp(-damp * t) * math.cos(freq * math.pi * t) if t < 1 else 1.0


def seg(f, a, b):
    """progreso 0..1 del fotograma f dentro de [a, b]."""
    return clamp01((f - a) / float(b - a))


def lerp(a, b, t):
    return a + (b - a) * t


def vlerp(a, b, t):
    return Vector(a).lerp(Vector(b), t)


def path(f, keys):
    """Interpola una lista [(frame, valor, curva_de_llegada), ...] por tramos."""
    if f <= keys[0][0]:
        return keys[0][1]
    for (f0, v0, _), (f1, v1, ease) in zip(keys, keys[1:]):
        if f <= f1:
            t = ease(seg(f, f0, f1))
            if isinstance(v0, (tuple, list, Vector)):
                return vlerp(v0, v1, t)
            return lerp(v0, v1, t)
    return keys[-1][1]


# ------------------------------------------------------------------ escena
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    prefs = bpy.context.preferences
    prefs.edit.keyframe_new_interpolation_type = "LINEAR"
    sc = bpy.context.scene
    sc.render.fps = FPS
    return sc


def setup_render(sc, frames, samples=48, mblur=0.5, look="AgX - Medium High Contrast"):
    preview = os.environ.get("PREVIEW") == "1"
    sc.frame_start, sc.frame_end = 0, frames - 1
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.render.resolution_percentage = 50 if preview else 100
    samples = int(os.environ.get("SPP", samples))
    sc.cycles.samples = 8 if preview else samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = float(os.environ.get("THRESH", "0.04"))
    sc.cycles.use_denoising = os.environ.get("DENOISE", "1") == "1"
    sc.cycles.denoiser = "OPENIMAGEDENOISE"
    sc.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    sc.cycles.denoising_prefilter = "ACCURATE"
    sc.cycles.max_bounces = 5
    sc.cycles.diffuse_bounces = int(os.environ.get("DIFF", "2"))
    sc.cycles.glossy_bounces = 2
    sc.cycles.transmission_bounces = 4
    sc.cycles.transparent_max_bounces = 4
    sc.cycles.sample_clamp_indirect = 6.0
    sc.render.use_persistent_data = True
    mblur = float(os.environ.get("MBLUR", mblur))
    sc.render.use_motion_blur = mblur > 0
    sc.render.motion_blur_shutter = mblur
    sc.render.film_transparent = False
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_depth = "16"
    sc.render.image_settings.compression = 10
    try:
        sc.cycles.denoising_quality = os.environ.get("DNQ", "BALANCED")
    except (AttributeError, TypeError):
        pass
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = look
    except TypeError:
        pass
    sc.render.dither_intensity = 1.0


def world(sc, color=INK, strength=1.0):
    w = bpy.data.worlds.new("world")
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = srgb(color)
    bg.inputs[1].default_value = strength
    sc.world = w
    return bg


def link(obj, sc=None):
    (sc or bpy.context.scene).collection.objects.link(obj)
    return obj


def mesh_obj(name, bm, mats=()):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    for m in mats:
        me.materials.append(m)
    link(ob)
    return ob


def bake(ob):
    """Aplica los modificadores: geometría estática, sin reevaluación por fotograma."""
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    old = ob.data
    ob.modifiers.clear()
    ob.data = me
    bpy.data.meshes.remove(old)
    return ob


def bake_all():
    bpy.context.view_layer.update()
    for ob in bpy.data.objects:
        if ob.type == "MESH" and ob.modifiers:
            bake(ob)


def smooth(ob):
    for p in ob.data.polygons:
        p.use_smooth = True


# ------------------------------------------------------------------ materiales
def _nodes(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree


def paper_mat(name="paper", color=PAPER, translucency=0.16, fibre=0.06, rough=0.82):
    """Papel de algodón: difuso con sheen, fibra en bump y transluminiscencia."""
    m, nt = _nodes(name)
    n = nt.nodes
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Sheen Weight"].default_value = 0.35
    b.inputs["Sheen Roughness"].default_value = 0.6
    tex = n.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = 260.0
    tex.inputs["Detail"].default_value = 6.0
    tex.inputs["Roughness"].default_value = 0.62
    stretch = n.new("ShaderNodeMapping")
    stretch.inputs["Scale"].default_value = (1.0, 3.5, 1.0)   # fibra con dirección
    coord = n.new("ShaderNodeTexCoord")
    nt.links.new(coord.outputs["Object"], stretch.inputs["Vector"])
    nt.links.new(stretch.outputs["Vector"], tex.inputs["Vector"])
    bump = n.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = fibre
    bump.inputs["Distance"].default_value = 0.002
    nt.links.new(tex.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    if translucency > 0:
        tr = n.new("ShaderNodeBsdfTranslucent")
        tr.inputs["Color"].default_value = srgb("#F6E9D6")
        nt.links.new(bump.outputs["Normal"], tr.inputs["Normal"])
        mix = n.new("ShaderNodeMixShader")
        mix.inputs[0].default_value = translucency
        nt.links.new(b.outputs[0], mix.inputs[1])
        nt.links.new(tr.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], n["Material Output"].inputs[0])
    return m


def ink_mat(name="ink", color=INK, rough=0.55, spec=0.35):
    """Tinta / cartulina negra satinada: negro profundo con reflejo rasante."""
    m, nt = _nodes(name)
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = spec
    return m


# Emisión que AgX (Medium High Contrast) devuelve como (229, 71, 26): mismo tono
# y saturación que #FF4D1C al 90 % de valor. El montaje lleva ese 90 % al 100 %.
SIGNAL_EMIT = (1.0, 0.04, 0.0, 1.0)


def add_signal_glow(m, fac=0.0, mask=None):
    """Mezcla el sombreado del material con una emisión plana de señal.
    fac: mezcla fija (animable desde el nodo devuelto). mask: socket que la gobierna."""
    nt = m.node_tree
    out = nt.nodes["Material Output"]
    prev = out.inputs[0].links[0].from_socket
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = SIGNAL_EMIT
    em.inputs["Strength"].default_value = 1.0
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = fac
    if mask is not None:
        nt.links.new(mask, mix.inputs[0])
    nt.links.new(prev, mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    return mix


def signal_mat(name="signal", emission=0.0):
    """El punto: naranja señal mate, apenas autoiluminado para no perder croma."""
    m, nt = _nodes(name)
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(SIGNAL)
    b.inputs["Roughness"].default_value = 0.42
    b.inputs["Specular IOR Level"].default_value = 0.3
    if emission > 0:
        b.inputs["Emission Color"].default_value = srgb(SIGNAL)
        b.inputs["Emission Strength"].default_value = emission
    return m


def image_mat(name, path, translucency=0.2, alpha_ink=False, glow=False):
    """Papel impreso: la imagen (tinta sobre papel) se multiplica sobre el papel."""
    m = paper_mat(name, translucency=translucency)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    img = nt.nodes.new("ShaderNodeTexImage")
    img.image = bpy.data.images.load(path)
    img.interpolation = "Cubic"
    uv = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(uv.outputs["UV"], img.inputs["Vector"])
    nt.links.new(img.outputs["Color"], b.inputs["Base Color"])
    if glow:
        # máscara de señal: sólo el naranja impreso (R muy por encima de B) se autoilumina
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(img.outputs["Color"], sep.inputs[0])
        d = nt.nodes.new("ShaderNodeMath"); d.operation = "SUBTRACT"
        nt.links.new(sep.outputs[0], d.inputs[0]); nt.links.new(sep.outputs[2], d.inputs[1])
        k = nt.nodes.new("ShaderNodeMapRange")
        k.inputs["From Min"].default_value = 0.35
        k.inputs["From Max"].default_value = 0.8
        nt.links.new(d.outputs[0], k.inputs["Value"])
        add_signal_glow(m, mask=k.outputs[0])
    return m, img


# ------------------------------------------------------------------ luces y cámara
def sun(name, energy, elev_deg, azim_deg, angle_deg=1.2, color="#FFF6EA"):
    l = bpy.data.lights.new(name, "SUN")
    l.energy = energy
    l.angle = math.radians(angle_deg)
    l.color = srgb(color)[:3]
    o = bpy.data.objects.new(name, l)
    o.rotation_euler = Euler((math.radians(90 - elev_deg), 0, math.radians(azim_deg)))
    return link(o)


def area(name, energy, loc, target, size=4.0, size_y=None, color="#FFFFFF"):
    l = bpy.data.lights.new(name, "AREA")
    l.energy = energy
    l.shape = "RECTANGLE"
    l.size = size
    l.size_y = size_y or size
    l.color = srgb(color)[:3]
    o = bpy.data.objects.new(name, l)
    o.location = loc
    look_at(o, Vector(target))
    return link(o)


def camera(name="cam", lens=35.0, fstop=2.8, sensor=36.0):
    c = bpy.data.cameras.new(name)
    c.lens = lens
    c.sensor_width = sensor
    c.dof.use_dof = fstop > 0
    c.dof.aperture_fstop = fstop if fstop > 0 else 8
    c.dof.aperture_blades = 9
    c.clip_start = 0.01
    c.clip_end = 400
    o = bpy.data.objects.new(name, c)
    link(o)
    bpy.context.scene.camera = o
    return o


def look_at(ob, target, roll=0.0, up=None):
    d = Vector(target) - ob.location
    if up is not None:
        from mathutils import Matrix
        f = d.normalized()
        r = f.cross(Vector(up)).normalized()
        u = r.cross(f)
        m = Matrix((r, u, -f)).transposed()
        e = m.to_euler()
        if roll:
            e.rotate_axis("Z", math.radians(roll))
        ob.rotation_euler = e
        return
    q = d.to_track_quat("-Z", "Y")
    e = q.to_euler()
    if roll:
        e.rotate_axis("Z", math.radians(roll))
    ob.rotation_euler = e


def key_camera(cam, frames, fn):
    """fn(f) -> dict(pos, target, lens, focus, roll). Clave por fotograma."""
    prev = None
    for f in range(frames):
        st = fn(f)
        cam.location = Vector(st["pos"])
        look_at(cam, st["target"], st.get("roll", 0.0), st.get("up"))
        if prev is not None:
            cam.rotation_euler.make_compatible(prev)
        prev = cam.rotation_euler.copy()
        cam.data.lens = st.get("lens", cam.data.lens)
        foc = st.get("focus")
        cam.data.dof.focus_distance = foc if foc is not None else (Vector(st["target"]) - cam.location).length
        if "fstop" in st:
            cam.data.dof.aperture_fstop = st["fstop"]
            cam.data.dof.keyframe_insert("aperture_fstop", frame=f)
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
        cam.data.keyframe_insert("lens", frame=f)
        cam.data.dof.keyframe_insert("focus_distance", frame=f)


def key(ob, prop, frames, fn, index=-1):
    """Escribe fn(f) en ob.prop para cada fotograma con clave lineal."""
    for f in range(frames):
        v = fn(f)
        if index >= 0:
            getattr(ob, prop)[index] = v
            ob.keyframe_insert(prop, index=index, frame=f)
        else:
            setattr(ob, prop, v)
            ob.keyframe_insert(prop, frame=f)


# ------------------------------------------------------------------ terreno de marca
# La "montaña" de OVERLOOK: un relieve con una cumbre principal (el mirador) y
# dos estribaciones. Se usa en S01–S04 y S09, siempre el mismo.
TERRAIN_HALF = 4.2
SUMMIT = (0.35, 0.55)


def terrain_at(X, Y):
    """Altura del relieve de marca en coordenadas de mundo (arrays numpy)."""
    sx, sy = SUMMIT
    Hh = 1.0 * np.exp(-((X - sx) ** 2 / 2.6 + (Y - sy) ** 2 / 1.7)) \
        + 0.48 * np.exp(-((X + 2.0) ** 2 + (Y + 1.1) ** 2) / 1.0) \
        + 0.34 * np.exp(-((X - 2.35) ** 2 + (Y + 1.75) ** 2) / 0.7) \
        + 0.22 * np.exp(-((X + 0.9) ** 2 + (Y - 2.4) ** 2) / 0.6) \
        + 0.035 * np.sin(X * 2.3 + 0.4) * np.cos(Y * 1.9)
    fall = np.clip((TERRAIN_HALF - 0.35 - np.maximum(abs(X), abs(Y))) / 0.9, 0, 1)
    return Hh * fall ** 1.5


def terrain_field(n=320):
    xs = np.linspace(-TERRAIN_HALF, TERRAIN_HALF, n)
    X, Y = np.meshgrid(xs, xs)
    return xs, terrain_at(X, Y)


def contour_loops(levels, n=320, spacing=0.022):
    """Curvas de nivel cerradas, remuestreadas a paso constante y suavizadas."""
    from skimage import measure
    xs, F = terrain_field(n)
    step = xs[1] - xs[0]
    out = []
    for L in levels:
        loops = []
        for c in measure.find_contours(F, L):
            pts = np.stack([xs[0] + c[:, 1] * step, xs[0] + c[:, 0] * step], 1)
            closed = np.allclose(pts[0], pts[-1], atol=1e-6)
            if closed:
                pts = pts[:-1]
            seglen = np.linalg.norm(np.diff(np.vstack([pts, pts[:1]]) if closed else pts, axis=0), axis=1)
            total = seglen.sum()
            if total < 0.25:
                continue
            s = np.concatenate([[0], np.cumsum(seglen)])
            k = max(8, int(total / spacing))
            u = np.linspace(0, total, k, endpoint=not closed)
            ring = np.vstack([pts, pts[:1]]) if closed else pts
            rx = np.interp(u, s, ring[:, 0])
            ry = np.interp(u, s, ring[:, 1])
            P = np.stack([rx, ry], 1)
            for _ in range(3):  # suavizado laplaciano suave
                if closed:
                    P = 0.25 * np.roll(P, 1, 0) + 0.5 * P + 0.25 * np.roll(P, -1, 0)
                else:
                    P[1:-1] = 0.25 * P[:-2] + 0.5 * P[1:-1] + 0.25 * P[2:]
            loops.append((P, closed))
        out.append((L, loops))
    return out


def wall_level(name, loops, z0, z1, mat, thick=0.011):
    """Una cota: tiras de papel de pie siguiendo cada curva cerrada."""
    bm = bmesh.new()
    for P, closed in loops:
        bot = [bm.verts.new((x, y, z0)) for x, y in P]
        top = [bm.verts.new((x, y, z1)) for x, y in P]
        n = len(P)
        rng = range(n) if closed else range(n - 1)
        for i in rng:
            j = (i + 1) % n
            bm.faces.new((bot[i], bot[j], top[j], top[i]))
    ob = mesh_obj(name, bm, [mat])
    smooth(ob)
    sol = ob.modifiers.new("grosor", "SOLIDIFY")
    sol.thickness = thick
    sol.offset = 0
    sol.use_even_offset = True
    return ob


# ------------------------------------------------------------------ texto 3D
def text_mesh(name, body, font_file, size=1.0, extrude=0.05, bevel=0.0, spacing=1.0, align="CENTER"):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.font = bpy.data.fonts.load(os.path.join(FONTS, font_file))
    cu.size = size
    cu.extrude = extrude
    cu.bevel_depth = bevel
    cu.bevel_resolution = 2
    cu.space_character = spacing
    cu.align_x = align
    cu.align_y = "CENTER"
    cu.resolution_u = 10
    ob = bpy.data.objects.new(name, cu)
    link(ob)
    return ob


def to_mesh(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    new = bpy.data.objects.new(ob.name + "_m", me)
    new.matrix_world = ob.matrix_world
    link(new)
    bpy.data.objects.remove(ob)
    return new


# ------------------------------------------------------------------ render
def render(shot, frames, only=None):
    """Render reanudable: salta los PNG ya escritos. only=lista de fotogramas."""
    sc = bpy.context.scene
    bake_all()
    preview = os.environ.get("PREVIEW") == "1"
    outdir = os.path.join(RENDERS, ("preview_" if preview else "") + shot)
    os.makedirs(outdir, exist_ok=True)
    todo = only if only is not None else range(frames)
    stride = int(os.environ.get("STRIDE", "1"))
    todo = [f for f in todo if f % stride == 0]
    t0 = time.time()
    for k, f in enumerate(todo):
        path_png = os.path.join(outdir, f"{f:04d}.png")
        if os.path.exists(path_png) and os.environ.get("FORCE") != "1":
            continue
        sc.frame_set(f)
        sc.render.filepath = path_png
        t1 = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"[{shot}] {f:04d}  {time.time() - t1:5.1f}s  ({k + 1}/{len(todo)})", flush=True)
    print(f"[{shot}] listo en {time.time() - t0:.0f}s", flush=True)


def cli_frames():
    """Lee '-- 0,12,40' o '-- 10-20' de la línea de comandos."""
    if "--" not in sys.argv:
        return None
    a = sys.argv[sys.argv.index("--") + 1:]
    if not a:
        return None
    spec = a[0]
    if "-" in spec:
        x, y = spec.split("-")
        return list(range(int(x), int(y) + 1))
    return [int(v) for v in spec.split(",")]
