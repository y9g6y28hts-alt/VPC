import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, ease, mix, prog} from '../../../lib/ease';
import {MONO, SANS} from '../../../lib/fonts';
import {Decode} from '../../../lib/type';
import {M} from '../timeline';

/**
 * S01 · THE BEGINNING — an almost empty sheet. The word "brand" arrives
 * slowly, grey and default. Its full stop is the signal point. When the
 * point lifts off it draws a hairline of elevation, and the word transforms
 * under it — weight, width, tracking and colour — letter by letter. The
 * camera follows the point upward out of the scene.
 */
const ink = '#0A0A0B';

export const Beginning: React.FC = () => {
  const f = useCurrentFrame();
  const chars = Array.from('brand');
  const push = mix(1, 1.14, ease.sineInOut(clamp(f / M.tiltUp)));
  // one camera move shared with S02: the scene leaves downward as the next arrives from above
  const tilt = ease.p4InOut(clamp((f - M.tiltUp) / 22));
  const dotIn = ease.backOut(clamp((f - M.dot) / 7));
  const liftP = ease.p4InOut(clamp((f - M.lift) / 22));
  const escape = ease.expoIn(clamp((f - M.wordLock + 2) / 16));
  return (
    <AbsoluteFill style={{background: '#F3F2EE', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 50% 46%, rgba(255,255,255,.75), rgba(255,255,255,0) 70%)'}} />
      <AbsoluteFill style={{transform: `translateY(${tilt * 1500}px) scale(${push})`, transformOrigin: '50% 50%'}}>
        <div style={{position: 'absolute', left: 0, width: 1080, top: 860, display: 'flex', justifyContent: 'center', alignItems: 'baseline', height: 240}}>
          <div style={{display: 'flex', alignItems: 'baseline', fontFamily: SANS, lineHeight: 1}}>
            {chars.map((c, i) => {
              const appear = ease.p3Out(clamp((f - M.word - i * 3.2) / 16));
              const m = ease.p4InOut(clamp((f - M.lift - 3 - i * 2) / 16));
              const g = Math.round(mix(142, 10, m));
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    fontSize: mix(96, 220, ease.p4InOut(clamp((f - M.lift) / 24))),
                    fontVariationSettings: `'wght' ${mix(400, 700, m)}, 'wdth' ${mix(75, 100, m)}`,
                    letterSpacing: `${mix(0.01, -0.05, m)}em`,
                    color: `rgb(${g},${g},${g + 1})`,
                    opacity: appear,
                    filter: appear < 1 ? `blur(${(1 - appear) * 10}px)` : undefined,
                    transform: `translateY(${(1 - appear) * 18}px)`,
                  }}
                >
                  {c}
                </span>
              );
            })}
            {/* the full stop is the signal point */}
            <span
              style={{
                display: 'inline-block',
                position: 'relative',
                width: '0.2em',
                fontSize: mix(96, 220, ease.p4InOut(clamp((f - M.lift) / 24))),
                marginLeft: '0.02em',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  bottom: '0.02em',
                  width: '0.17em',
                  height: '0.17em',
                  borderRadius: '50%',
                  background: '#FF4D1C',
                  transform: `translateY(${-liftP * 2.4 - escape * 9}em) scale(${dotIn})`,
                }}
              />
              {/* elevation hairline drawn by the lift */}
              <span
                style={{
                  position: 'absolute',
                  left: '0.08em',
                  bottom: '0.1em',
                  width: 1.5,
                  height: `${liftP * 2.4 + escape * 9}em`,
                  background: ink,
                  opacity: 0.55 * (liftP > 0 ? 1 : 0),
                  transformOrigin: 'bottom',
                }}
              />
            </span>
          </div>
        </div>
        {/* baseline rule */}
        <div style={{position: 'absolute', left: 540 - 380 * prog(f, M.word + 6, 24), width: 760 * prog(f, M.word + 6, 24), top: 1112, height: 1, background: 'rgba(10,10,11,.18)'}} />
        <div style={{opacity: 1 - prog(f, M.lift + 4, 6)}}>
          <Decode text="v0.1 — as it is" start={M.word + 14} x={540} y={1140} size={21} family={MONO} align="center" color="#8E9093" tracking={0.24} />
        </div>
        <Decode text="v1.0 — elevated" start={M.lift + 12} x={540} y={1140} size={21} family={MONO} align="center" color={ink} tracking={0.24} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
