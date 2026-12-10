#!/usr/bin/env bash
# Instagram Reels encode of a rendered Reels composition.
# usage: scripts/reels.sh <in.mp4> <out.mp4>
# H.264 High@4.2, 1080x1920, 30 fps, ~16 Mbps (VBV-capped), BT.709,
# AAC-LC 48 kHz 256 kb/s (the WAV is already mastered to -14 LUFS / -1 dBTP), moov atom at the front.
set -euo pipefail
in="$1"; out="$2"
ffmpeg -v error -y -i "$in" \
  -c:v libx264 -preset slow -profile:v high -level:v 4.2 -pix_fmt yuv420p \
  -b:v 16M -maxrate 20M -bufsize 32M -g 60 -keyint_min 30 -sc_threshold 0 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 256k -ar 48000 -ac 2 \
  -movflags +faststart "$out"
