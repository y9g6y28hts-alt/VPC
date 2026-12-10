import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, ease, mix, prog} from '../../../lib/ease';
import {MONO, SANS} from '../../../lib/fonts';
import {Decode} from '../../../lib/type';
import {M} from '../timeline';

/**
 * S07 · OVERLOOK — the signal point left by the halftone draws the horizon;
 * a scan of light climbs through the dark and writes the wordmark behind it;
 * the horizon contracts into the mark and the point lands on it with the
 * impact; BEYOND DIGITAL. decodes underneath.
 */
const LINE_W = 210;
const LINE_T = 16;
const DOT_R = 30;
const GAP = 78;
const WORD_Y = 1010; // top of the wordmark box
const WORD_H = 180;

export const Logo: React.FC = () => {
  const f = useCurrentFrame() + M.logo;
  // horizon draws out of the point
  const draw = ease.expoOut(clamp((f - M.logo) / 10));
  const contract = ease.p4InOut(clamp((f - M.icon + 4) / 14));
  const lineY = mix(960, 850, ease.p4InOut(clamp((f - M.icon + 4) / 16)));
  const lw = mix(1080 * draw, LINE_W, contract);
  const lt = mix(2, LINE_T, ease.p3InOut(clamp((f - M.icon) / 10)));
  // point: sits on the horizon, then lifts and lands above it
  const lift = ease.p3Out(clamp((f - M.icon) / 8));
  const land = ease.backOut(clamp((f - M.dotLand + 4) / 8));
  const dotR = mix(14, DOT_R, lift);
  const dotY = mix(lineY, lineY - lt / 2 - GAP - 30, lift) + 30 * land * (f >= M.dotLand - 4 ? 1 : 0);
  // scan of light: climbs from below the wordmark to its top
  const scan = ease.p4InOut(clamp((f - M.scan) / (M.scanEnd - M.scan)));
  const scanY = mix(WORD_Y + WORD_H + 90, WORD_Y - 10, scan);
  const scanOn = f >= M.scan && f < M.scanEnd + 6 ? 1 - prog(f, M.scanEnd, 6) : 0;
  const ring = clamp((f - M.dotLand) / 14);
  const push = 1 + 0.035 * prog(f, M.icon, 40, ease.sineInOut);
  const fadeOut = prog(f, M.end - 8, 8, ease.p2Out);
  const wdth = mix(75, 100, ease.p3InOut(clamp((f - M.scan) / 26)));
  return (
    <AbsoluteFill style={{background: '#0A0A0B'}}>
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 50%'}}>
        {/* faint full-width horizon remains as a hairline */}
        <div style={{position: 'absolute', left: 0, width: 1080, top: lineY, height: 1, background: 'rgba(243,242,238,.10)', opacity: contract}} />
        <div
          style={{
            position: 'absolute',
            left: 540 - lw / 2,
            top: lineY - lt / 2,
            width: lw,
            height: lt,
            background: '#F3F2EE',
            boxShadow: `0 0 ${20 * (1 - contract)}px rgba(255,255,255,${0.45 * (1 - contract)})`,
          }}
        />
        {/* wordmark, written by the scan */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: 1080,
            top: WORD_Y,
            height: WORD_H,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            clipPath: `inset(${Math.max(0, scanY - WORD_Y)}px 0 0 0)`,
          }}
        >
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 640,
              fontSize: 158,
              letterSpacing: '0.06em',
              paddingLeft: '0.06em',
              lineHeight: 1,
              fontVariationSettings: `'wdth' ${wdth}`,
              backgroundImage: `linear-gradient(180deg, #ffffff ${Math.max(0, scanY - WORD_Y) - 4}px, #F3F2EE ${Math.max(0, scanY - WORD_Y) + 30}px, #C9CACC 100%)`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            OVERLOOK
          </div>
        </div>
        {/* the scan line */}
        {scanOn > 0 && (
          <>
            <div style={{position: 'absolute', left: 0, width: 1080, top: scanY - 1, height: 2, background: '#ffffff', opacity: scanOn}} />
            <div style={{position: 'absolute', left: 0, width: 1080, top: scanY - 60, height: 120, background: 'linear-gradient(180deg, transparent, rgba(243,242,238,.07) 50%, transparent)', opacity: scanOn}} />
          </>
        )}
        {/* the point */}
        <div
          style={{
            position: 'absolute',
            left: 540 - dotR,
            top: dotY - dotR,
            width: dotR * 2,
            height: dotR * 2,
            borderRadius: '50%',
            background: '#FF4D1C',
          }}
        />
        {ring > 0 && ring < 1 && (
          <div
            style={{
              position: 'absolute',
              left: 540 - DOT_R - ring * 60,
              top: dotY - DOT_R - ring * 60,
              width: (DOT_R + ring * 60) * 2,
              height: (DOT_R + ring * 60) * 2,
              borderRadius: '50%',
              border: '1.5px solid rgba(255,77,28,.6)',
              opacity: 1 - ring,
            }}
          />
        )}
        <Decode text="BEYOND DIGITAL." start={M.tagline - M.logo} x={540} y={WORD_Y + WORD_H + 70} size={26} family={MONO} align="center" tracking={0.34} color="rgba(185,185,180,.95)" />
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
