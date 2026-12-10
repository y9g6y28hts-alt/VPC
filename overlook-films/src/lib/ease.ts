/**
 * Motion vocabulary, shared with the OVERLOOK website (DIRECTION.md §6):
 * reveal = expo.out, transition = power3.inOut, cinematic = power4.inOut.
 * Everything is a pure function of the frame, so a render is reproducible.
 */
const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      const d = dx(t);
      if (Math.abs(e) < 1e-6) break;
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    t = Math.min(1, Math.max(0, t));
    return sy(t);
  };
};

export const ease = {
  linear: (x: number) => x,
  expoOut: bezier(0.16, 1, 0.3, 1),
  expoIn: bezier(0.7, 0, 0.84, 0),
  expoInOut: bezier(0.87, 0, 0.13, 1),
  p2Out: bezier(0.33, 1, 0.68, 1),
  p3Out: bezier(0.22, 1, 0.36, 1),
  p3In: bezier(0.32, 0, 0.67, 0),
  p3InOut: bezier(0.65, 0, 0.35, 1),
  p4InOut: bezier(0.76, 0, 0.24, 1),
  p4In: bezier(0.5, 0, 0.75, 0),
  circOut: bezier(0, 0.55, 0.45, 1),
  sineInOut: bezier(0.37, 0, 0.63, 1),
  backOut: bezier(0.34, 1.36, 0.64, 1),
};

export type Ease = (x: number) => number;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Eased progress of an animation that starts at `start` and lasts `dur` frames. */
export const prog = (frame: number, start: number, dur: number, e: Ease = ease.p3InOut) =>
  e(clamp((frame - start) / Math.max(1e-6, dur)));

/** Interpolate through keyframes [frame, value] with an ease per segment. */
export const keys = (frame: number, k: Array<[number, number]>, e: Ease = ease.p3InOut) => {
  if (frame <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    const [f0, v0] = k[i];
    const [f1, v1] = k[i + 1];
    if (frame <= f1) return mix(v0, v1, e(clamp((frame - f0) / (f1 - f0))));
  }
  return k[k.length - 1][1];
};

/** Seeded PRNG (mulberry32): procedural layouts are identical on every render. */
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
