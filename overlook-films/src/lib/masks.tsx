import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, ease, Ease} from './ease';

/** Encode an SVG fragment as a CSS mask (vector, so edges stay crisp at any scale). */
export const svgMask = (inner: string, w = 1080, h = 1920): React.CSSProperties => {
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${inner}</svg>`,
  )}")`;
  return {
    WebkitMaskImage: url,
    maskImage: url,
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
  };
};

/**
 * Slit-scan reveal: the incoming world climbs up in vertical slits with a
 * staggered, centre-out timing; each slit carries a hairline of light.
 */
export const SlitReveal: React.FC<{
  p: number;
  n?: number;
  children: React.ReactNode;
  e?: Ease;
  edge?: string;
  spread?: number;
}> = ({p, n = 12, children, e = ease.p4InOut, edge = 'rgba(255,255,255,0.9)', spread = 0.42}) => {
  const w = 1080 / n;
  const hs: number[] = [];
  for (let i = 0; i < n; i++) {
    const c = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
    const order = (i % 2 === 0 ? c : 1 - c * 0.6) * spread;
    hs.push(e(clamp((p - order) / (1 - spread))));
  }
  if (p <= 0) return null;
  const rects = hs
    .map((h, i) => `<rect x='${(i * w - 0.5).toFixed(2)}' y='${(1920 * (1 - h)).toFixed(2)}' width='${(w + 1).toFixed(2)}' height='${(1920 * h + 2).toFixed(2)}' fill='white'/>`)
    .join('');
  return (
    <AbsoluteFill>
      <AbsoluteFill style={p >= 1 ? undefined : svgMask(rects)}>{children}</AbsoluteFill>
      {p < 1 &&
        hs.map((h, i) =>
          h > 0.001 && h < 0.999 ? (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: i * w,
                top: 1920 * (1 - h) - 1,
                width: w,
                height: 2,
                background: edge,
                boxShadow: `0 0 14px ${edge}`,
              }}
            />
          ) : null,
        )}
    </AbsoluteFill>
  );
};
