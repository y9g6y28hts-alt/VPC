# OVERLOOK — A DIFFERENT PERSPECTIVE

Película de identidad audiovisual de OVERLOOK. Horizontal 16:9, 1920 × 1080,
30 fps, 27,6 s. CGI real (Blender/Cycles), tipografía vectorial (Remotion),
compositor propio en coma flotante y diseño sonoro sintetizado sin música.

La dirección de arte completa, el análisis de la referencia, el storyboard
técnico escena por escena y la evaluación de herramientas están en
[`storyboard/STORYBOARD.md`](storyboard/STORYBOARD.md).

## Estructura

| Carpeta | Contenido |
|---|---|
| `assets/fonts/` | Instrument Sans y Geist Mono (OFL), instancias estáticas sin solapes para el CGI |
| `assets/textures/` | `cinta.png`, banda tipográfica de IDENTITY (generada por `tools/textura_cinta.py`) |
| `blender/` | `common.py` (paleta, curvas, materiales, luces, cámara, terreno, render) y un script por plano |
| `comp/` | Proyecto Remotion: `S07-Estrategia` y `S10-Marca` |
| `montaje/` | `linea_tiempo.py` (fuente única de tiempos) y `montaje.py` (compositor, etalonaje, H.264) |
| `sound/` | `dsp.py`, `sonido.py` y el resultado `overlook_sonido.wav` |
| `storyboard/` | Storyboard técnico y hoja de fotogramas clave |
| `tools/` | Cola de render, hojas de contacto, espectrograma y `entrega.sh` |

## Planos

| Escena | Plano | Herramienta | Fotogramas |
|---|---|---|---|
| S01–S02 Horizonte / Estratos | `blender/shot_a_horizonte_estratos.py` | Cycles | 138 |
| S03–S04 Curvas de nivel / VISION | `blender/shot_b_curvas_vision.py` | Cycles | 180 |
| S05 PERSPECTIVE | `blender/shot_c_perspective.py` | Cycles | 78 |
| S06 Campo de puntos | `blender/shot_d_puntos.py` | Cycles | 84 |
| S07 STRATEGY | `comp/src/escenas/S07Estrategia.tsx` | Remotion | 66 |
| S08 IDENTITY | `blender/shot_e_identidad.py` | Cycles | 78 |
| S09 El mirador | `blender/shot_f_mirador.py` | Cycles | 84 |
| S10 OVERLOOK | `comp/src/escenas/S10Marca.tsx` | Remotion | 135 |

## Reproducir

Requisitos:
- Python 3.13 con `bpy` 5.3, numpy, scipy, opencv-python-headless, scikit-image, fonttools y pillow.
- Node 22.
- FFmpeg.

```bash
PY=/home/user/VPC/.venvs/bpy53/bin/python

# CGI: un script por plano. Admite PREVIEW=1 (50 %, 8 spp), SPP=, STRIDE=, FORCE=1
# y una lista de fotogramas tras "--". Se reanuda donde quedó.
tools/cola.sh shot_a_horizonte_estratos shot_b_curvas_vision shot_c_perspective \
              shot_d_puntos shot_e_identidad shot_f_mirador

# Tipografía
cd comp && npm install
npx remotion render src/index.ts S07-Estrategia ../renders/s07_estrategia --sequence --image-format=png
npx remotion render src/index.ts S10-Marca ../renders/s10_marca --sequence --image-format=png
cd ..

# Sonido, montaje, multiplexado y control de calidad
tools/entrega.sh v1
```

`montaje.py --borrador` permite montar la película antes de que existan
todos los fotogramas finales: usa las previsualizaciones como sustituto.
`--fotogramas 383,390,398` exporta PNG de control.
