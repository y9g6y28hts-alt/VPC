import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, ease, prog} from '../../../lib/ease';
import {MONO, SANS} from '../../../lib/fonts';
import {DirBlur} from '../../../lib/Finish';
import {GLLayer} from '../../../lib/GLLayer';
import {Decode} from '../../../lib/type';
import {M} from '../timeline';

/**
 * S08 · WE ELEVATE — the climb continues as an altimeter: level lines rush
 * past (we are rising) and decelerate; the letters of ELEVATE arrive from far
 * below at different speeds and lock onto one baseline as the climb stops.
 */
const LETTERS = Array.from('ELEVATE.');

/** Topographic map seen from above; zooming out = gaining altitude. */
const CONTOURS = /* glsl */ `
uniform float uZoom, uRot, uIn, uSummit;
float height(vec2 p){
  float m = 1.25*exp(-dot(p,p)*.22) + .55*exp(-dot(p-vec2(1.9,-1.2),p-vec2(1.9,-1.2))*.5);
  return m + .30*fbm3(p*.5 + 3.7);
}
void main(){
  vec2 c = vec2(.5*uRes.x, .655*uRes.y);
  vec2 p = rot(uRot)*((gl_FragCoord.xy - vec2(c.x, uRes.y - c.y))/uRes.y)*uZoom;
  float h = height(p);
  float v = h*11.;
  float d = abs(fract(v - .5) - .5)/fwidth(v);
  float line = 1. - smoothstep(.35, 1.25, d);
  float vi = h*11./5.;
  float di = abs(fract(vi - .5) - .5)/fwidth(vi);
  float idx = 1. - smoothstep(.9, 2.4, di);
  float a = line*.50 + idx*.70;
  // fade under the headline and at the frame edges
  float y = gl_FragCoord.y/uRes.y;
  float mask = smoothstep(.80, .58, y)*smoothstep(.0, .10, y);
  // the summit: survey cross
  vec2 q = gl_FragCoord.xy - vec2(c.x, uRes.y - c.y);
  float cross = (step(abs(q.x), 1.) + step(abs(q.y), 1.))*step(max(abs(q.x),abs(q.y)), 26.)*uSummit;
  float ring = smoothstep(1.6, .2, abs(length(q) - 40.))*uSummit;
  float o = sat(a*mask*uIn + (cross + ring)*.9);
  outColor = vec4(vec3(.953,.949,.933)*o, o);
}`;

export const Elevate: React.FC = () => {
  const lf = useCurrentFrame();
  const f = lf + M.elevate;
  // altitude in px of scroll; fast at first (inherits the camera tilt) then settles
  const climbT = clamp((f - M.elevate + 4) / 40);
  const climb = ease.expoOut(climbT) * 5200;
  const climbPrev = ease.expoOut(clamp((f - 1 - M.elevate + 4) / 40)) * 5200;
  const v = climb - climbPrev;
  const spacing = 132;
  const baseY = 1760;
  const kMin = Math.floor((climb + baseY - 1990) / spacing);
  const lines = Array.from({length: 17}, (_, k) => kMin + k);
  const fadeIn = prog(f, M.elevate - 2, 6);

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #17171a 0%, #0c0c0e 45%, #0A0A0B 100%)', opacity: fadeIn}}>
      <DirBlur y={Math.min(30, v * 0.22)}>
        {lines.map((k) => {
          const screenY = baseY + climb - k * spacing;
          const alt = k * 20;
          const major = k % 5 === 0;
          return (
            <div key={k} style={{position: 'absolute', left: 0, top: screenY, width: 1080, height: 1}}>
              <div
                style={{
                  position: 'absolute',
                  left: major ? 760 : 940,
                  width: major ? 280 : 100,
                  height: major ? 1.5 : 1,
                  background: `rgba(243,242,238,${major ? 0.4 : 0.22})`,
                }}
              />
              {major && (
                <div style={{position: 'absolute', right: 40, top: 10, fontFamily: MONO, fontSize: 20, letterSpacing: '0.12em', color: 'rgba(243,242,238,.55)'}}>
                  {`+${String(Math.max(0, alt)).padStart(4, '0')} M`}
                </div>
              )}
            </div>
          );
        })}
      </DirBlur>
      <GLLayer
        frag={CONTOURS}
        transparent
        uniforms={() => ({
          uZoom: 0.06 + 3.6 * ease.expoOut(climbT) ** 1.4,
          uRot: 0.5 - 0.5 * ease.expoOut(climbT),
          uIn: prog(f, M.elevate, 8),
          uSummit: prog(f, M.ascend + 14, 8, ease.backOut),
        })}
      />
      <Decode text="SUMMIT  +2480 M" start={M.ascend + 18 - M.elevate} x={590} y={1258 - 60} size={20} family={MONO} color="rgba(243,242,238,.75)" />
      <div style={{position: 'absolute', left: 72, top: 318, fontFamily: MONO, fontSize: 26, letterSpacing: '0.14em', color: '#F3F2EE', opacity: prog(f, M.elevate, 6)}}>
        WE —
      </div>
      <div style={{position: 'absolute', left: 60, top: 352, display: 'flex', fontFamily: SANS, fontWeight: 700, fontSize: 214, letterSpacing: '-0.045em', color: '#F3F2EE', lineHeight: 1}}>
        {LETTERS.map((c, i) => {
          const order = [3, 0, 5, 2, 6, 1, 4, 7][i];
          const start = M.elevateWord + order * 1.6 - 6;
          const p = ease.expoOut(clamp((f - start) / 20));
          const pp = ease.expoOut(clamp((f - 1 - start) / 20));
          const y = (1 - p) * 1500;
          const vy = (p - pp) * 1500;
          const w = 76 + 24 * p;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                transform: `translateY(${y}px)`,
                fontVariationSettings: `'wdth' ${w}`,
                filter: vy > 2 ? `blur(${Math.min(10, vy * 0.03)}px)` : undefined,
                opacity: f < start ? 0 : 1,
              }}
            >
              {c}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
