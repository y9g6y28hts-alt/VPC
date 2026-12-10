import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, ease, mix, prog, rng} from '../../../lib/ease';
import {MONO, SANS, SERIF} from '../../../lib/fonts';
import {M} from '../timeline';

/**
 * S02 · IDENTITY — glyphs, symbols, shapes and swatches float as a loose
 * cloud in depth. One by one they are pulled onto a 12-column Swiss grid and
 * lock into an identity system: hierarchy, rhythm, negative space. Then every
 * element flies past the lens except the central paper disc, which becomes
 * the object of S03.
 */
const ink = '#0A0A0B';
const paper = '#F3F2EE';
const graphite = '#5C5D5F';
const stone = '#B9B9B4';
const COL = (1080 - 128) / 12;
const gx = (c: number) => 64 + c * COL;

export const DISC = {x: 540, y: 960, r: 270};

type El = {x: number; y: number; w: number; h: number; node: React.ReactNode; fly?: boolean};

const ELS: El[] = [
  {x: gx(0), y: 262, w: 600, h: 30, node: <div style={{fontFamily: MONO, fontSize: 20, letterSpacing: '0.18em', color: ink}}>IDENTITY SYSTEM — STUDY</div>},
  {x: gx(8), y: 262, w: 320, h: 30, node: <div style={{fontFamily: MONO, fontSize: 20, letterSpacing: '0.18em', color: graphite, textAlign: 'right'}}>SHEET 02 / 07</div>},
  {x: gx(0), y: 300, w: 420, h: 240, node: <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 230, lineHeight: 1, color: ink, letterSpacing: '-0.02em'}}>Aa</div>},
  {x: gx(9), y: 300, w: 240, h: 240, node: <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 230, lineHeight: 1, color: ink, textAlign: 'right'}}>&amp;</div>},
  {x: gx(5), y: 330, w: 240, h: 200, node: <div style={{fontFamily: MONO, fontSize: 26, lineHeight: 1.5, color: graphite, letterSpacing: '0.08em'}}>{'WGHT 400—700\nWDTH 75—100\nRATIO 1 : 1.618'}</div>},
  {x: gx(0), y: 1330, w: 160, h: 160, node: <div style={{width: 160, height: 160, background: ink}} />},
  {x: gx(2), y: 1330, w: 160, h: 160, node: <div style={{width: 160, height: 80, borderRadius: '160px 160px 0 0', background: stone, marginTop: 80}} />},
  {x: gx(4), y: 1330, w: 160, h: 160, node: <div style={{width: 160, height: 160, borderRadius: '50%', border: `3px solid ${ink}`, boxSizing: 'border-box'}} />},
  {x: gx(6), y: 1330, w: 160, h: 160, node: <div style={{width: 0, height: 0, borderLeft: '80px solid transparent', borderRight: '80px solid transparent', borderBottom: `160px solid ${graphite}`}} />},
  {x: gx(8) + 8, y: 1330, w: 320, h: 160, node: <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 150, lineHeight: 1, color: ink, letterSpacing: '-0.04em'}}>→</div>},
  {x: gx(0), y: 1530, w: 952, h: 130, node: <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 150, lineHeight: 0.86, letterSpacing: '-0.055em', color: ink, fontVariationSettings: "'wdth' 75"}}>elevate</div>},
  ...[ink, graphite, stone, '#E2E1DC'].map((c, i) => ({
    x: gx(6) + i * 82 + 26,
    y: 1530,
    w: 70,
    h: 118,
    node: <div style={{width: 70, height: 118, background: c, border: c === '#E2E1DC' ? '1px solid rgba(10,10,11,.15)' : undefined}} />,
  })),
  ...[0, 1, 2, 3].map((i) => ({
    x: [gx(0) - 14, gx(12) - 14, gx(0) - 14, gx(12) - 14][i],
    y: [596, 596, 1286, 1286][i],
    w: 28,
    h: 28,
    node: <div style={{position: 'relative', width: 28, height: 28}}><div style={{position: 'absolute', left: 13, top: 0, width: 2, height: 28, background: ink}} /><div style={{position: 'absolute', top: 13, left: 0, height: 2, width: 28, background: ink}} /></div>,
  })),
];

const R = rng(42);
const CLOUD = ELS.map(() => ({
  dx: (R() - 0.5) * 1300,
  dy: (R() - 0.5) * 1700,
  z: -1800 + R() * 2000,
  rx: (R() - 0.5) * 140,
  ry: (R() - 0.5) * 140,
  rz: (R() - 0.5) * 90,
  delay: R() * 16,
  fly: R(),
}));

export const Identity: React.FC = () => {
  const f = useCurrentFrame() + M.tiltUp;
  // camera arriving from below (continuation of the tilt up), orbiting slowly in the cloud
  const arrive = ease.p4InOut(clamp((f - M.tiltUp) / 22));
  const dolly = mix(-1100, 0, ease.p3Out(clamp((f - M.tiltUp) / (M.snapEnd - M.tiltUp))));
  const orbit = mix(-22, 0, ease.p3InOut(clamp((f - M.identity) / (M.snapEnd - M.identity))));
  const gridP = ease.p3Out(clamp((f - M.grid) / 22));
  const discP = ease.expoOut(clamp((f - M.snap - 10) / 18));
  // the hold is not a hold: the camera keeps pushing while the system is measured
  const hold = ease.sineInOut(clamp((f - M.snapEnd + 10) / (M.fly - M.snapEnd + 10)));
  const geoP = ease.p3Out(clamp((f - M.snapEnd + 8) / 20));
  return (
    <AbsoluteFill style={{background: paper, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 55% at 50% 48%, rgba(255,255,255,.8), rgba(255,255,255,0) 70%)'}} />
      <AbsoluteFill style={{transform: `translateY(${(1 - arrive) * -1500}px)`, perspective: 1300, perspectiveOrigin: '50% 50%'}}>
        <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `translateZ(${dolly + hold * 60}px) rotateY(${orbit + hold * 3}deg) rotateX(${orbit * -0.4 - hold * 1.5}deg) rotateZ(${hold * -0.8}deg)`}}>
          {/* 12-column grid */}
          {Array.from({length: 13}, (_, i) => (
            <div key={i} style={{position: 'absolute', left: gx(i), top: 200, width: 1, height: 1520 * clamp(gridP * 1.4 - i * 0.03), background: 'rgba(10,10,11,.09)'}} />
          ))}
          {[596, 1286, 1500].map((y, i) => (
            <div key={y} style={{position: 'absolute', top: y, left: 64, height: 1, width: 952 * clamp(gridP * 1.3 - i * 0.1), background: 'rgba(10,10,11,.12)'}} />
          ))}
          {/* the paper disc */}
          <div
            style={{
              position: 'absolute',
              left: DISC.x - DISC.r,
              top: DISC.y - DISC.r,
              width: DISC.r * 2,
              height: DISC.r * 2,
              borderRadius: '50%',
              border: `${DISC.r - 116}px solid ${ink}`,
              boxSizing: 'border-box',
              transform: `translateZ(${(1 - discP) * -1400}px) scale(${0.6 + 0.4 * discP})`,
              opacity: clamp(discP * 3),
            }}
          />
          {/* construction: golden-ratio circles and a measured diameter, drawn over the settled system */}
          <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            {[DISC.r * 1.618, DISC.r, DISC.r / 1.618].map((r, i) => {
              const c = 2 * Math.PI * r;
              const p = clamp(geoP * 1.25 - i * 0.12);
              return <circle key={i} cx={DISC.x} cy={DISC.y} r={r} fill="none" stroke="rgba(10,10,11,.42)" strokeWidth={1.5} strokeDasharray={`${c * p} ${c}`} transform={`rotate(${-90 + i * 40} ${DISC.x} ${DISC.y})`} />;
            })}
            <line x1={DISC.x - DISC.r * 1.618} x2={DISC.x - DISC.r * 1.618 + 2 * DISC.r * 1.618 * clamp(geoP * 1.4 - 0.2)} y1={DISC.y} y2={DISC.y} stroke="#FF4D1C" strokeWidth={1.5} />
            <circle cx={DISC.x - DISC.r * 1.618} cy={DISC.y} r={4} fill="#FF4D1C" opacity={clamp(geoP * 6)} />
          </svg>
          <div style={{position: 'absolute', left: DISC.x + DISC.r * 1.618 - 240, top: DISC.y + 14, width: 240, textAlign: 'right', fontFamily: MONO, fontSize: 17, letterSpacing: '0.16em', color: '#5C5D5F', opacity: clamp(geoP * 2 - 0.8)}}>1 : 1.618</div>
          {ELS.map((e, i) => {
            const c = CLOUD[i];
            const s = ease.p4InOut(clamp((f - M.snap - c.delay * 1.5) / 16));
            const drift = (f - M.tiltUp) * 1.4;
            const flyP = ease.expoIn(clamp((f - M.fly - c.fly * 8) / 12));
            const x = mix(e.x + c.dx, e.x, s);
            const y = mix(e.y + c.dy - drift, e.y, s);
            const z = mix(c.z, 0, s) + flyP * 2600;
            const o = clamp((f - M.tiltUp - c.delay * 0.3) / 8) * (1 - clamp((flyP - 0.7) / 0.3));
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: e.w,
                  height: e.h,
                  whiteSpace: 'pre',
                  opacity: o,
                  transform: `translateZ(${z}px) rotateX(${c.rx * (1 - s)}deg) rotateY(${c.ry * (1 - s)}deg) rotateZ(${c.rz * (1 - s)}deg)`,
                  filter: Math.abs(z) > 700 ? `blur(${Math.min(8, (Math.abs(z) - 700) / 140)}px)` : undefined,
                }}
              >
                {e.node}
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
