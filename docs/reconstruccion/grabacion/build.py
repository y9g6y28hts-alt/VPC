# Monta el video final 1920x1080 a 30 cps: escala los tramos de escritorio, agrega fundidos
# al color de la marca (#0c0c0b) donde hay corte y concatena sin recomprimir.
import json, subprocess, sys, os
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/seg'; T = D + '/tmp'; os.makedirs(T, exist_ok=True)
F = 0.45
# (archivo, fundido de entrada, fundido de salida)
ORDER = [('c-open', 0, 0), ('01-corporativo', 0.5, 0), ('02-portada', 0, F), ('03-edificio', F, 0), ('04-planta', 0, F),
         ('05-ficha', F, F), ('06-unidad-modelo', F, F), ('07-unidades', F, F), ('08-ubicacion', F, F), ('10-consulta', F, F),
         ('11a-idiomas', F, F), ('11b-idiomas', F, F), ('c-mobile', 0, 0), ('m1-portada', 0.4, 0.35), ('m2-edificio', 0.35, 0.35),
         ('m3-planta', 0.35, 0.35), ('m4-ficha', 0.35, 0.5), ('c-end', 0, 0)]
# Cuadros en los que la captura tomó el lienzo 3D vacío (entre el cambio de estado y el siguiente dibujo):
# se reemplazan por el cuadro anterior para que no parpadee.
FIX = {}
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())
parts = []; missing = False
for name, fi, fo in ORDER:
    src = f'{S}/{name}.mp4'
    out = f'{T}/{name}.mp4'
    if not os.path.exists(src) or (len(sys.argv) > 1 and name in sys.argv[1:]): print('FALTA', name); missing = True; continue
    parts.append(out)
    if os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(src) and os.path.getmtime(out) > os.path.getmtime(__file__): print('listo', name); continue
    d = dur(src); vf = ['scale=1920:1080:flags=lanczos', 'setsar=1']
    if fi: vf.append(f'fade=t=in:st=0:d={fi}:color=0x0c0c0b')
    if fo: vf.append(f'fade=t=out:st={d - fo:.3f}:d={fo}:color=0x0c0c0b')
    out = f'{T}/{name}.mp4'
    chain, cur = [], '0:v'
    for i, n in enumerate(FIX.get(name, [])):
        chain.append(f'[{cur}]split[m{i}][s{i}];[m{i}][s{i}]freezeframes=first={n}:last={n}:replace={n-1}[f{i}]'); cur = f'f{i}'
    fc = ';'.join(chain + [f'[{cur}]' + ','.join(vf) + '[out]'])
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', fc, '-map', '[out]', '-r', '30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-threads', '3', out])
    print(f'{name:18s} {d:6.1f} s')
if missing: sys.exit(0)
open(T + '/list.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts))
final = D + '/recorrido-entrega-2b.mp4'
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T + '/list.txt', '-c', 'copy', '-movflags', '+faststart', final])
print('final', final, round(dur(final), 1), 's', os.path.getsize(final) // 1024 // 1024, 'MB')
