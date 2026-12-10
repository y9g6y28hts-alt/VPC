#!/usr/bin/env bash
# Montaje final + sonido → MP4 de entrega, y control de calidad automático.
# uso: tools/entrega.sh [versión]      (p. ej. v1, v2)
set -euo pipefail
cd "$(dirname "$0")/.."
V=${1:-v1}
PY=/home/user/VPC/.venvs/bpy53/bin/python
OUT=out/$V
mkdir -p "$OUT"

$PY sound/sonido.py
$PY montaje/montaje.py --salida "$OUT/video.mp4"

FINAL="$OUT/OVERLOOK_A_Different_Perspective_${V}_1080p.mp4"
ffmpeg -v error -y -i "$OUT/video.mp4" -i sound/overlook_sonido.wav \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -ac 2 \
  -shortest -movflags +faststart -metadata title="OVERLOOK — A Different Perspective" "$FINAL"

echo "== flujos"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,color_space,sample_rate,channels,bit_rate \
  -show_entries format=duration,bit_rate -of compact "$FINAL"
echo "== negros (≥0,1 s)"
ffmpeg -v info -i "$FINAL" -vf "blackdetect=d=0.1:pix_th=0.06" -an -f null - 2>&1 | grep -o "black_start.*" || echo "ninguno"
echo "== congelados (≥0,5 s)"
ffmpeg -v info -i "$FINAL" -vf "freezedetect=n=0.002:d=0.5" -an -f null - 2>&1 | grep -o "freeze_[a-z]*: [0-9.]*" || echo "ninguno"
echo "== sonoridad"
ffmpeg -v info -i "$FINAL" -vn -af ebur128=peak=true -f null - 2>&1 | grep -A12 "Summary" | grep -E "I:|LRA:|Peak:"
echo "== hojas"
ffmpeg -v error -y -i "$FINAL" -vf "fps=2,scale=384:-1,tile=8x7" -frames:v 1 "$OUT/hoja_2fps.jpg"
echo "$FINAL"
