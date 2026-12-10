"""Hoja de contactos: python hoja.py salida.jpg columnas ancho img1 img2 ...
Cada miniatura lleva su nombre de archivo como etiqueta."""
import sys
from PIL import Image, ImageDraw
out, cols, tw = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
files = sys.argv[4:]
ims = [Image.open(f).convert("RGB") for f in files]
th = round(tw * ims[0].height / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw + (cols + 1) * 6, rows * th + (rows + 1) * 6), (40, 40, 40))
d = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(files, ims)):
    x, y = 6 + (i % cols) * (tw + 6), 6 + (i // cols) * (th + 6)
    sheet.paste(im.resize((tw, th), Image.LANCZOS), (x, y))
    lab = f.split("/")[-1].rsplit(".", 1)[0]
    d.rectangle([x, y, x + 8 * len(lab) + 8, y + 16], fill=(0, 0, 0))
    d.text((x + 4, y + 3), lab, fill=(255, 220, 0))
sheet.save(out, quality=88)
