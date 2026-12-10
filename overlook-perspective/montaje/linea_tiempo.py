"""
OVERLOOK — A DIFFERENT PERSPECTIVE · línea de tiempo maestra.

Fuente única de verdad para el montaje (montaje.py) y el diseño sonoro
(sound/sonido.py): dónde empieza cada plano en el tiempo global y en qué
fotograma ocurre cada acontecimiento visual al que el sonido se sincroniza.

Todos los tiempos en fotogramas a 30 fps.
"""

W, H, FPS = 1920, 1080, 30

# (clave, carpeta en renders/, fotogramas, inicio global, ¿CGI?)
CLIPS = [
    ("A",   "a_horizonte_estratos", 138,   0, True),    # S01–S02  horizonte / estratos
    ("B",   "b_curvas_vision",      180, 135, True),    # S03–S04  curvas de nivel / VISION
    ("C",   "c_perspective",         78, 311, True),    # S05      PERSPECTIVE en sombra
    ("D",   "d_puntos",              84, 397, True),    # S06      campo de puntos
    ("S07", "s07_estrategia",        66, 477, False),   # S07      STRATEGY (Remotion)
    ("E",   "e_identidad",           78, 541, True),    # S08      IDENTITY (cinta)
    ("F",   "f_mirador",             84, 615, True),    # S09      el mirador
    ("S10", "s10_marca",            135, 693, False),   # S10      OVERLOOK (Remotion)
]
START = {k: s for k, _, _, s, _ in CLIPS}
LEN = {k: n for k, _, n, _, _ in CLIPS}
TOTAL = 828                                            # 27,6 s


def g(clave, local):
    """Fotograma local de un plano → fotograma global."""
    return START[clave] + local


# ventanas de transición (global, [inicio, fin))
T_LATIGO = (START["B"] - 6, START["B"] + 9)            # A→B  barrido con estela direccional
T_TINTA = (START["C"], START["C"] + 16)                # B→C  la tinta se levanta como una hoja
T_TRAMA = (START["D"] - 14, START["D"] + 4)            # C→D  la sombra se convierte en trama
T_D_S07 = (START["S07"], START["D"] + LEN["D"])        # D→S07  relevo exacto de la retícula
T_S07_E = (START["E"], START["S07"] + LEN["S07"])      # S07→E  la línea central
T_E_F = (START["F"], START["E"] + LEN["E"])            # E→F  naranja → naranja
T_F_S10 = (START["S10"], START["F"] + LEN["F"])        # F→S10  la marca exacta
T_FINAL = (TOTAL - 8, TOTAL)                           # fundido a tinta
