import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp, ease, Ease, mix} from './ease';
import {SANS} from './fonts';

type RiseProps = {
  text: string;
  start: number;
  x: number;
  y: number;
  size: number;
  color?: string;
  weight?: number;
  /** width axis animated from → to while the word rises (typography morphing) */
  wdth?: [number, number];
  stagger?: number;
  dur?: number;
  tracking?: number;
  family?: string;
  italic?: boolean;
  align?: 'left' | 'center' | 'right';
  e?: Ease;
  /** exit: letters continue upward out of their mask */
  exit?: number;
  exitDur?: number;
  style?: React.CSSProperties;
  lineHeight?: number;
  blur?: boolean;
};

/**
 * Letters rise from their own baseline through a mask (the brand's motion
 * rule: everything rises). Width axis morphs during the move, and vertical
 * motion blur is proportional to each letter's speed.
 */
export const Rise: React.FC<RiseProps> = ({
  text,
  start,
  x,
  y,
  size,
  color = '#0A0A0B',
  weight = 700,
  wdth = [100, 100],
  stagger = 1.6,
  dur = 16,
  tracking = -0.045,
  family = SANS,
  italic = false,
  align = 'left',
  e = ease.expoOut,
  exit,
  exitDur = 12,
  style,
  lineHeight = 1.0,
  blur = true,
}) => {
  const f = useCurrentFrame();
  const chars = Array.from(text);
  const wordP = e(clamp((f - start) / (dur + stagger * chars.length)));
  const w = mix(wdth[0], wdth[1], wordP);
  const translateX = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translateX(${translateX})`,
        fontFamily: family,
        fontSize: size,
        fontWeight: weight,
        fontStyle: italic ? 'italic' : 'normal',
        fontVariationSettings: `'wdth' ${w}`,
        fontStretch: `${w}%`,
        letterSpacing: `${tracking}em`,
        lineHeight,
        color,
        whiteSpace: 'pre',
        display: 'flex',
        ...style,
      }}
    >
      {chars.map((c, i) => {
        const t0 = start + i * stagger;
        const p = e(clamp((f - t0) / dur));
        const pPrev = e(clamp((f - 1 - t0) / dur));
        let ty = (1 - p) * 108;
        let v = (p - pPrev) * 108;
        if (exit !== undefined) {
          const q = ease.expoIn(clamp((f - exit - i * stagger * 0.6) / exitDur));
          const qPrev = ease.expoIn(clamp((f - 1 - exit - i * stagger * 0.6) / exitDur));
          ty -= q * 112;
          v += (q - qPrev) * 112;
        }
        const by = blur ? Math.min(14, Math.abs(v) * size * 0.0042) : 0;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              paddingTop: '0.06em',
              paddingBottom: '0.12em',
              marginTop: '-0.06em',
              marginBottom: '-0.12em',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${ty}%)`,
                filter: by > 0.3 ? `blur(${by * 0.35}px)` : undefined,
              }}
            >
              {c === ' ' ? ' ' : c}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Mono label that decodes from scrambled glyphs into its final text. */
export const Decode: React.FC<{
  text: string;
  start: number;
  x: number;
  y: number;
  size?: number;
  color?: string;
  family: string;
  speed?: number;
  align?: 'left' | 'center' | 'right';
  tracking?: number;
  style?: React.CSSProperties;
}> = ({text, start, x, y, size = 24, color = '#fff', family, speed = 1.2, align = 'left', tracking = 0.12, style}) => {
  const f = useCurrentFrame();
  const glyphs = '#+/\\<>=*:.0123456789ABCDEFXYZ';
  const n = Math.floor((f - start) * speed);
  if (f < start) return null;
  const out = Array.from(text).map((c, i) => {
    if (c === ' ') return <span key={i}>{' '}</span>;
    if (i < n - 3) return <span key={i}>{c}</span>;
    if (i < n) return <span key={i}>{glyphs[(i * 7 + f * 3) % glyphs.length]}</span>;
    return (
      <span key={i} style={{opacity: 0}}>
        {c}
      </span>
    );
  });
  const translateX = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translateX(${translateX})`,
        fontFamily: family,
        fontSize: size,
        letterSpacing: `${tracking}em`,
        textTransform: 'uppercase',
        color,
        whiteSpace: 'pre',
        ...style,
      }}
    >
      {out}
    </div>
  );
};
