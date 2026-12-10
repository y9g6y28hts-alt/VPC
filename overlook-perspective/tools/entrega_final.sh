#!/usr/bin/env bash
# Entrega: montaje fluido completo + sonido → máster y versión para Instagram, con control de calidad.
set -euo pipefail
cd "$(dirname "$0")/.."
PY=/home/user/VPC/.venvs/bpy53/bin/python
OUT=out/entrega; mkdir -p "$OUT"
$PY montaje/montaje.py --borrador --crf 14 --salida "$OUT/video.mp4"
M="$OUT/OVERLOOK_Una_Perspectiva_Distinta_1080p_master.mp4"
I="$OUT/OVERLOOK_Una_Perspectiva_Distinta_Instagram.mp4"
ffmpeg -v error -y -i "$OUT/video.mp4" -i sound/overlook_sonido.wav -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 320k -ar 48000 -ac 2 -shortest -movflags +faststart "$M"
# Instagram: H.264 High 4.1, 30 fps CFR, yuv420p BT.709, ~16 Mb/s con techo, AAC 48 kHz, faststart
ffmpeg -v error -y -i "$OUT/video.mp4" -i sound/overlook_sonido.wav -map 0:v -map 1:a \
  -c:v libx264 -profile:v high -level 4.1 -preset slow -crf 17 -maxrate 16M -bufsize 32M -g 60 -r 30 \
  -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest -movflags +faststart "$I"
for f in "$M" "$I"; do ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,sample_rate -show_entries format=duration,size,bit_rate -of compact "$f"; done
