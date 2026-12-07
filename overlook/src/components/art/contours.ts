/**
 * Curvas de nivel generativas y deterministas (idénticas en servidor y cliente).
 */
export type ContourOptions = {
  cx: number;
  cy: number;
  count: number;
  base: number;
  step: number;
  seed?: number;
  wobble?: number;
  stretch?: number;
  resolution?: number;
};

export function contourPaths({
  cx,
  cy,
  count,
  base,
  step,
  seed = 1.3,
  wobble = 0.12,
  stretch = 1.25,
  resolution = 120,
}: ContourOptions): string[] {
  const paths: string[] = [];
  for (let k = 0; k < count; k++) {
    const r0 = base + k * step;
    let d = "";
    for (let i = 0; i <= resolution; i++) {
      const a = (i / resolution) * Math.PI * 2;
      const n =
        Math.sin(a * 3 + seed + k * 0.35) * 0.5 +
        Math.sin(a * 5 - seed * 1.7 + k * 0.22) * 0.28 +
        Math.sin(a * 2 + seed * 0.6 - k * 0.12) * 0.62;
      const r = r0 * (1 + n * wobble * (0.55 + k * 0.07));
      const x = cx + Math.cos(a) * r * stretch;
      const y = cy + Math.sin(a) * r;
      d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    paths.push(`${d}Z`);
  }
  return paths;
}
