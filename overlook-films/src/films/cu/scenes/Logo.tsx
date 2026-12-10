import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, ease, keys, mix, prog, rng} from '../../../lib/ease';
import {MONO, SANS} from '../../../lib/fonts';
import {Decode} from '../../../lib/type';
import {M} from '../timeline';

/**
 * S14–S15 · OVERLOOK — the horizon born from the universe contracts into the
 * mark; the point rises from behind it and locks with the impact; the
 * wordmark climbs out of the horizon, opening its width; a light passes
 * across the metal letters; the signature line decodes.
 */
const LINE_W = 210;
const LINE_T = 16;
const DOT_R = 30;
const GAP = 78;
const R = rng(660);
const MOTES = Array.from({length: 46}, () => ({x: (R() - 0.5) * 900, d: R(), s: 1.2 + R() * 2.2, v: 0.5 + R() * 1.4, a: 0.12 + R() * 0.38, w: R() * 6.28}));

export const Logo: React.FC<{safe?: boolean}> = () => {
  const f = useCurrentFrame() + M.logo;
  const contract = prog(f, M.logo + 2, 16, ease.p4InOut);
  const lw = mix(1080, LINE_W, contract);
  const lt = mix(2, LINE_T, prog(f, M.logo + 8, 12, ease.p3InOut));
  // the whole lockup settles upward while it forms
  const settle = prog(f, M.logo, 60, ease.p3Out);
  const lineY = mix(960, 860, settle);
  const dotP = ease.expoOut(clamp((f - M.dotRise) / 9));
  const dotR = mix(12.6, DOT_R, dotP);
  const dotY = mix(lineY, lineY - lt / 2 - GAP, dotP);
  const push = 1 + 0.03 * prog(f, M.wordmark, 110, ease.sineInOut);
  const sheen = keys(f, [[M.sheen, -40], [M.sheen + 26, 140]], ease.p3InOut);
  const fadeOut = prog(f, M.end - 10, 10, ease.p2Out);
  const chars = Array.from('OVERLOOK');
  return (
    <AbsoluteFill style={{background: '#0A0A0B'}}>
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 48%'}}>
        <div style={{position: 'absolute', left: 0, width: 1080, top: lineY, height: 1, background: 'rgba(243,242,238,.10)', opacity: contract}} />
        {/* glow of the horizon while it is still light */}
        <div
          style={{
            position: 'absolute',
            left: 540 - lw / 2,
            top: lineY - lt / 2,
            width: lw,
            height: lt,
            background: '#F3F2EE',
            boxShadow: `0 0 ${24 * (1 - contract)}px rgba(255,255,255,${0.5 * (1 - contract)})`,
          }}
        />
        {/* the point: inherited from the universe, it grows and lifts off the horizon */}
        <div
          style={{
            position: 'absolute',
            left: 540 - dotR,
            top: dotY - dotR,
            width: dotR * 2,
            height: dotR * 2,
            borderRadius: '50%',
            background: '#FF4D1C',
            boxShadow: `0 0 ${18 * (1 - dotP)}px rgba(255,77,28,.45)`,
          }}
        />
        {/* wordmark climbs out of a slot under the horizon */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: 1080,
            top: lineY + 70,
            height: 190,
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div style={{display: 'flex', fontFamily: SANS, fontWeight: 640, fontSize: 158, letterSpacing: '0.06em', lineHeight: 1.1, paddingLeft: '0.06em'}}>
            {chars.map((c, i) => {
              const p = ease.expoOut(clamp((f - M.wordmark - i * 1.5) / 18));
              const w = 75 + 25 * ease.p3InOut(clamp((f - M.wordmark - 4) / 26));
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    transform: `translateY(${(1 - p) * 110}%)`,
                    fontVariationSettings: `'wdth' ${w}`,
                    backgroundImage: `linear-gradient(100deg, #F3F2EE ${sheen - 30}%, #ffffff ${sheen - 6}%, #9C9EA2 ${sheen}%, #ffffff ${sheen + 6}%, #E9EAEB ${sheen + 30}%)`,
                    backgroundSize: '820px 100%',
                    backgroundPosition: `${-i * 102}px 0`,
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }}
                >
                  {c}
                </span>
              );
            })}
          </div>
        </div>
        <Decode
          text="A DIFFERENT PERSPECTIVE."
          start={M.tagline - M.logo}
          x={540}
          y={lineY + 300}
          size={25}
          family={MONO}
          align="center"
          tracking={0.32}
          color="rgba(185,185,180,.95)"
        />
      </AbsoluteFill>
      {/* impact light: a ring leaves the point and the horizon flares once */}
      {(() => {
        const ip = clamp((f - M.dotLand) / 22);
        if (ip <= 0 || ip >= 1) return null;
        const rr = DOT_R + ease.expoOut(ip) * 260;
        return (
          <>
            <div style={{position: 'absolute', left: 540 - rr, top: dotY - rr, width: rr * 2, height: rr * 2, borderRadius: '50%', border: '1.5px solid rgba(255,77,28,.9)', opacity: (1 - ip) ** 2, transform: `scale(${push})`}} />
            <div style={{position: 'absolute', left: 540 - 420, top: lineY - 160, width: 840, height: 320, background: 'radial-gradient(closest-side, rgba(255,240,230,.22), transparent)', opacity: (1 - ip) ** 3, mixBlendMode: 'screen'}} />
          </>
        );
      })()}
      {/* residual particles: everything keeps rising */}
      {MOTES.map((m, i) => {
        const age = f - M.wordmark - m.d * 40;
        if (age < 0) return null;
        const y = lineY + 40 - age * m.v * 2.2;
        const o = m.a * clamp(age / 14) * clamp((y - 200) / 500);
        return <div key={i} style={{position: 'absolute', left: 540 + m.x + Math.sin(age * 0.04 + m.w) * 10, top: y, width: m.s, height: m.s, borderRadius: '50%', background: '#F3F2EE', opacity: o}} />;
      })}
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
