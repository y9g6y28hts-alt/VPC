// Curvas de la identidad (mismas que en blender/common.py).
export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
export const seg = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const bezier = (x1: number, y1: number, x2: number, y2: number) => (t: number) => {
  t = clamp01(t);
  if (t === 0 || t === 1) return t;
  let lo = 0, hi = 1, u = t;
  for (let i = 0; i < 28; i++) {
    const x = 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u ** 2 * x2 + u ** 3;
    if (Math.abs(x - t) < 1e-6) break;
    if (x < t) lo = u; else hi = u;
    u = (lo + hi) / 2;
  }
  return 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3;
};

export const ENTRY = bezier(0.16, 1, 0.3, 1);   // expo.out de marca
export const MOVE = bezier(0.65, 0, 0.35, 1);   // power3.inOut
export const CINE = bezier(0.76, 0, 0.24, 1);   // power4.inOut
export const MICRO = bezier(0.33, 1, 0.68, 1);  // power2.out

export const overshoot = (t: number, s = 1.25) => {
  const u = clamp01(t) - 1;
  return u * u * ((s + 1) * u + s) + 1;
};
