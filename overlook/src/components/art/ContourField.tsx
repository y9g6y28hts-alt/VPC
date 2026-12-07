import { contourPaths, type ContourOptions } from "./contours";

type Props = Partial<ContourOptions> & {
  className?: string;
  viewBox?: string;
  strokeWidth?: number;
  accent?: boolean;
};

/** Mapa topográfico estático (fallback del terreno y fondos de lámina). */
export function ContourField({
  className,
  viewBox = "0 0 1200 800",
  strokeWidth = 1,
  accent = true,
  cx = 600,
  cy = 420,
  count = 16,
  base = 22,
  step = 26,
  ...rest
}: Props) {
  const paths = contourPaths({ cx, cy, count, base, step, ...rest });
  return (
    <svg className={className} viewBox={viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke">
        {paths.map((d, i) => (
          <path key={i} d={d} opacity={i % 4 === 0 ? 0.9 : 0.42} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      {accent && <circle cx={cx} cy={cy} r={4} fill="var(--color-signal)" />}
    </svg>
  );
}
