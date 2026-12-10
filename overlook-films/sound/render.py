"""
Render a film's soundtrack from its timeline marks.

usage: python3 sound/render.py <film-key>   (cu | bd | web)
writes public/audio/<film-key>.wav (48 kHz, 24-bit, stereo), loudness
normalised to -14 LUFS integrated / -1 dBTP with FFmpeg's EBU R128 loudnorm.
"""
import importlib
import json
import os
import subprocess
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "films"))

from engine import SR, reverb_ir  # noqa: E402


def write_wav(path, st):
    st = np.clip(st, -1, 1)
    pcm = (st.T * (2**23 - 1)).astype(np.int32)
    b = np.zeros((pcm.shape[0], 2, 3), dtype=np.uint8)
    for c in range(2):
        v = pcm[:, c]
        b[:, c, 0] = v & 0xFF
        b[:, c, 1] = (v >> 8) & 0xFF
        b[:, c, 2] = (v >> 16) & 0xFF
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(b.tobytes())


def measure(src, target=-14.0, tp=-1.0):
    a = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", f"loudnorm=I={target}:TP={tp}:LRA=11:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    return json.loads(a[a.rindex("{") : a.rindex("}") + 1])


def loudnorm(src, dst, target=-14.0, tp=-1.0):
    # Linear normalisation keeps the mix's dynamics, but it cannot raise the level
    # past the true-peak ceiling. When the transients would clip, shave them first
    # with a transparent look-ahead limiter so the full gain fits.
    js = measure(src, target, tp)
    gain = target - float(js["input_i"])
    if float(js["input_tp"]) + gain > tp:
        ceiling = tp - gain - 0.4
        lim = src.replace(".wav", "-lim.wav")
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", src, "-af", f"alimiter=limit={10 ** (ceiling / 20):.5f}:level=false:attack=2:release=80:asc=1",
             "-c:a", "pcm_s24le", lim],
            check=True,
        )
        src = lim
    a = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", f"loudnorm=I={target}:TP={tp}:LRA=11:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    js = json.loads(a[a.rindex("{") : a.rindex("}") + 1])
    flt = (
        f"loudnorm=I={target}:TP={tp}:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
        f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
    )
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", flt, "-ar", str(SR), "-c:a", "pcm_s24le", dst], check=True)
    return js


def main():
    key = sys.argv[1]
    tl = json.load(open(os.path.join(ROOT, "src", "films", key, "timeline.json")))
    dur = tl["duration"] / tl["fps"]
    mod = importlib.import_module(key)
    mx = mod.design(tl["marks"], dur)
    ir = reverb_ir(mx.r, t60=getattr(mod, "T60", 2.6), damp=6500)
    st = mx.render(ir)
    os.makedirs(os.path.join(ROOT, "public", "audio"), exist_ok=True)
    raw = os.path.join(ROOT, "out", f"{key}-raw.wav")
    os.makedirs(os.path.dirname(raw), exist_ok=True)
    write_wav(raw, st)
    dst = os.path.join(ROOT, "public", "audio", f"{key}.wav")
    js = loudnorm(raw, dst)
    print(f"{key}: {dur:.2f}s  measured {js['input_i']} LUFS / {js['input_tp']} dBTP -> {dst}")


if __name__ == "__main__":
    main()
