import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, ease, keys, mix, prog} from '../../../lib/ease';
import {MONO} from '../../../lib/fonts';
import {BUTTON_RECT, ConceptSite, SITE_H} from '../ui/ConceptSite';
import {M} from '../timeline';

/**
 * S02 · WEBSITES — the website is the object (no device). It arrives from
 * depth, edge-on, and turns to a three-quarter view; the camera travels down
 * its sections while each block performs its own scroll animation; then the
 * page flattens to the lens and we push into the reservation button, which is
 * pressed and becomes the first module of S03 (UI morph).
 */
export const Websites: React.FC = () => {
  const f = useCurrentFrame() + M.site;
  const k = (pts: Array<[number, number]>, e = ease.p4InOut) => keys(f, pts, e);
  const rx = k([[M.site, 74], [M.siteLand, 30], [M.scroll + 20, 24], [M.sec4, 14], [M.flat, 0]]);
  const ry = k([[M.site, -34], [M.siteLand, -24], [M.sec3, -12], [M.flat, 0]]);
  const rz = k([[M.site, -18], [M.siteLand, 9], [M.sec3, 5], [M.flat, 0]]);
  const sc0 = k([[M.site, 0.2], [M.siteLand, 0.6], [M.sec4, 0.66], [M.flat, 1.0], [M.button, 1.14], [M.press, 1.9]]);
  const sc = sc0 * (1 + 22 * ease.expoIn(clamp((f - M.press - 1) / 8)));
  const tz = k([[M.site, -1400], [M.siteLand, 0]], ease.expoOut);
  // scroll: page y offset in page px
  const scrollY = k([[M.siteLand - 4, 0], [M.sec2, 900], [M.sec3, 2000], [M.sec4, 3100], [M.flat, 3330]], ease.p3InOut);
  // anchor = point of the page held at the screen centre
  const anchorY = scrollY + k([[M.site, 760], [M.flat, 700], [M.button, 700]]) ;
  const pressed = prog(f, M.press, 6, ease.p2Out);
  const out = 0;
  const v = Math.abs(scrollY - keys(f - 1, [[M.siteLand - 4, 0], [M.sec2, 900], [M.sec3, 2000], [M.sec4, 3100], [M.flat, 3330]], ease.p3InOut));
  const blur = Math.min(10, v * 0.06);
  // light sweep across the page surface
  const sweep = k([[M.siteLand - 6, -60], [M.siteLand + 22, 160]], ease.p3InOut);
  const btnY = BUTTON_RECT.y + BUTTON_RECT.h / 2;
  const focusY = mix(anchorY, btnY, prog(f, M.button, 10, ease.p3InOut));

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 55% at 50% 45%, #1a1a1d 0%, #08080a 70%)', perspective: 2200, perspectiveOrigin: '50% 45%'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: SITE_H,
          transformOrigin: `540px ${focusY}px`,
          transform: `translateY(${960 - focusY}px) translateZ(${tz}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`,
          boxShadow: '0 80px 160px rgba(0,0,0,.6)',
          opacity: 1 - out,
          filter: blur > 0.4 ? `blur(${blur * 0.25}px)` : undefined,
        }}
      >
        <ConceptSite scrollY={scrollY} frame={f - M.site} pressed={pressed} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep - 18}%, rgba(255,255,255,.22) ${sweep}%, rgba(255,255,255,0) ${sweep + 18}%)`,
            mixBlendMode: 'screen',
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 214,
          fontFamily: MONO,
          fontSize: 19,
          letterSpacing: '0.14em',
          color: 'rgba(243,242,238,.75)',
          opacity: prog(f, M.siteLand, 8) * (1 - prog(f, M.flat - 6, 6)),
          border: '1px solid rgba(243,242,238,.35)',
          padding: '8px 12px',
        }}
      >
        CONCEPT · DEMONSTRATIVE WEBSITE — NOT A CLIENT PROJECT
      </div>
      <div style={{position: 'absolute', inset: 0, background: '#08080a', opacity: clamp(out * 1.2) * 0}} />
    </AbsoluteFill>
  );
};
