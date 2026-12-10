import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MONO, SANS, SERIF} from '../../../lib/fonts';
import {M} from '../timeline';

/**
 * S12 · VELOCITY — five words, seven frames each, five typographic voices.
 * Each lands on a hard click; its first two frames are sliced and offset
 * (an elegant, controlled glitch), then it locks perfectly still.
 */
type W = {at: number; text: string; style: React.CSSProperties};
const WORDS: W[] = [
  {at: M.m1, text: 'STRATEGY', style: {fontFamily: SANS, fontWeight: 700, fontSize: 196, fontVariationSettings: "'wdth' 75", letterSpacing: '-0.03em'}},
  {at: M.m2, text: 'identity', style: {fontFamily: SERIF, fontStyle: 'italic', fontSize: 250, letterSpacing: '-0.02em'}},
  {at: M.m3, text: 'DIGITAL', style: {fontFamily: MONO, fontWeight: 300, fontSize: 132, letterSpacing: '0.18em'}},
  {at: M.m4, text: 'SYSTEMS', style: {fontFamily: SANS, fontWeight: 700, fontSize: 200, letterSpacing: '-0.04em', color: 'transparent', WebkitTextStroke: '2px #F3F2EE'}},
  {at: M.m5, text: 'GROWTH', style: {fontFamily: SANS, fontWeight: 700, fontSize: 214, fontVariationSettings: "'wdth' 100", letterSpacing: '-0.05em'}},
];

const SLICES = 6;

export const Montage: React.FC = () => {
  const f = useCurrentFrame() + M.montage;
  const cur = [...WORDS].reverse().find((w) => f >= w.at);
  if (!cur || f >= M.converge) return null;
  const age = f - cur.at;
  const glitch = age < 2;
  const base: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    width: 1080,
    top: 960,
    transform: 'translateY(-50%)',
    textAlign: 'center',
    color: '#F3F2EE',
    lineHeight: 1,
    whiteSpace: 'pre',
    ...cur.style,
  };
  const idx = WORDS.indexOf(cur);
  return (
    <AbsoluteFill>
      {glitch
        ? Array.from({length: SLICES}, (_, i) => {
            const off = Math.sin(i * 12.9898 + idx * 78.233 + age * 3.1) * (age === 0 ? 46 : 14);
            const y0 = 820 + (i * 280) / SLICES;
            const y1 = 820 + ((i + 1) * 280) / SLICES;
            return (
              <AbsoluteFill key={i} style={{clipPath: `inset(${y0}px 0 ${1920 - y1}px 0)`, transform: `translateX(${off}px)`}}>
                <div style={base}>{cur.text}</div>
              </AbsoluteFill>
            );
          })
        : null}
      {!glitch && <div style={base}>{cur.text}</div>}
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: 1080,
          top: 1160,
          textAlign: 'center',
          fontFamily: MONO,
          fontSize: 21,
          letterSpacing: '0.3em',
          color: 'rgba(243,242,238,.55)',
        }}
      >
        {`0${idx + 1} — 05`}
      </div>
    </AbsoluteFill>
  );
};
