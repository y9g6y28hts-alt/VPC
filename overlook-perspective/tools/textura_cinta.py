"""Impresión de la cinta de S08 (banda tipográfica, tinta sobre papel).

Composición suiza en una banda de 28,4:1: la palabra IDENTITY repetida en
Instrument Sans 640 con interletra cerrado, filetes de 1 px a ambos cantos y
microtipografía en Geist Mono en los márgenes. Un único punto señal marca el
ejemplar en el que termina la cámara ("estás aquí").
uso: python textura_cinta.py salida.png
"""
import sys
from PIL import Image, ImageDraw, ImageFont

FONTS = "/home/user/VPC/overlook-perspective/assets/fonts/"
W, H = 12288, 432
PAPER, INK, GRAPHITE, SIGNAL = (243, 242, 238), (10, 10, 11), (92, 93, 95), (255, 77, 28)
img = Image.new("RGB", (W, H), PAPER)
d = ImageDraw.Draw(img)

big = ImageFont.truetype(FONTS + "InstrumentSans-w640-wd100.ttf", 250)
mono = ImageFont.truetype(FONTS + "GeistMono-w500.ttf", 22)

# filetes a ambos cantos
for y in (34, H - 35):
    d.line([(0, y), (W, y)], fill=INK, width=2)


def tracked(x, y, text, font, track, fill):
    for ch in text:
        d.text((x, y), ch, font=font, fill=fill, anchor="ls")
        x += font.getlength(ch) + track
    return x


# palabra repetida; el interletra cerrado se aplica a mano (−0,04 em)
x, n = 120, 0
base = 318
marks = []
while x < W - 400:
    x0 = x
    x = tracked(x, base, "IDENTIDAD", big, -10, INK)
    marks.append((x0, x))
    # separador: microtipo vertical en dos líneas
    d.text((x + 70, base - 150), f"{n + 1:02d}", font=mono, fill=GRAPHITE, anchor="ls")
    d.text((x + 70, base - 118), "SISTEMA", font=mono, fill=GRAPHITE, anchor="ls")
    d.line([(x + 70, base - 100), (x + 210, base - 100)], fill=GRAPHITE, width=1)
    x += 330
    n += 1

# microtipografía de margen (arriba y abajo)
label = "OVERLOOK   —   UNA PERSPECTIVA DISTINTA   —   25°30′S 54°36′W   —   IDENTIDAD VISUAL   —   "
lw = mono.getlength(label)
x = 0
while x < W:
    d.text((x, 24), label, font=mono, fill=GRAPHITE, anchor="ls")
    d.text((x + lw / 3, H - 13), label, font=mono, fill=GRAPHITE, anchor="ls")
    x += lw

# el punto: en el ejemplar central (donde termina la cámara)
k = len(marks) // 2 + 1
x0, x1 = marks[k]
r = 26
cx, cy = x1 + 18 + r, base - 175
d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=SIGNAL)
img.save(sys.argv[1], optimize=True)
print("ejemplares", len(marks), "punto en", k, "u=", round(cx / W, 4), "v=", round(1 - cy / H, 4))
