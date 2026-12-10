import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, ease, prog, mix} from '../../../lib/ease';
import {MONO, SANS} from '../../../lib/fonts';
import {DirBlur} from '../../../lib/Finish';
import {Decode} from '../../../lib/type';
import {M} from '../timeline';
import {CREATE_CIRCLE} from './Create';

/**
 * S06 · WE DESIGN — a Swiss construction drawing. The sphere from the previous
 * shot survives as a compass circle, and inside it the geometry of the
 * OVERLOOK mark itself (horizon + point) is constructed and measured.
 */
const CX = 540;
const CY = CREATE_CIRCLE.y;
const R = CREATE_CIRCLE.r;
const S = 720 / 64; // icon units → px
const LINE_Y = CY + (40 - 32) * S;
const DOT_Y = CY + (26 - 32) * S;
const DOT_R = 6 * S;

const W = 'rgba(243,242,238,';

const Draw: React.FC<{d: string; p: number; w?: number; o?: number; len?: number; dash?: string}> = ({d, p, w = 1.5, o = 0.9, len = 3000, dash}) =>
  p <= 0 ? null : (
    <path
      d={d}
      fill="none"
      stroke={`${W}${o})`}
      strokeWidth={w}
      strokeDasharray={dash ?? `${len} ${len}`}
      strokeDashoffset={dash ? 0 : len * (1 - p)}
      opacity={dash ? p : 1}
      strokeLinecap="square"
    />
  );

const circlePath = (cx: number, cy: number, r: number, start = -Math.PI / 2) => {
  const p = (a: number) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
  return `M ${p(start)} A ${r} ${r} 0 1 1 ${p(start + Math.PI)} A ${r} ${r} 0 1 1 ${p(start + 2 * Math.PI - 0.0001)}`;
};

export const Design: React.FC = () => {
  const lf = useCurrentFrame();
  const f = lf + M.design;
  const g = (s: number, d: number, e = ease.p3Out) => prog(f, M.design + s, d, e);
  const rush = ease.expoIn(clamp((f - M.rush) / 12));
  const rushPrev = ease.expoIn(clamp((f - 1 - M.rush) / 12));
  const dy = -rush * 2300;
  const vblur = Math.min(40, (rush - rushPrev) * 2300 * 0.12);

  const cols = Array.from({length: 7}, (_, i) => 72 + i * 156);
  const rows = Array.from({length: 10}, (_, i) => 300 + i * 156);
  const L = 450; // logo line length in px
  const dotFill = g(28, 5, ease.p2Out);

  return (
    <AbsoluteFill style={{background: '#0A0A0B'}}>
      <DirBlur y={vblur}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${dy}px)`}}>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {/* modular grid, drawn upward */}
            {cols.map((x, i) => (
              <Draw key={`c${i}`} d={`M ${x} 1780 L ${x} 220`} p={g(i * 0.6 - 5, 12)} w={1} o={0.13} len={1560} />
            ))}
            {rows.map((y, i) => (
              <Draw key={`r${i}`} d={`M 40 ${y} L 1040 ${y}`} p={g(i * 0.5 - 3, 12)} w={1} o={0.09} len={1000} />
            ))}
            {/* compass circle: the sphere's silhouette, now a line */}
            <Draw d={circlePath(CX, CY, R)} p={1} w={mix(5, 2, g(0, 10))} o={0.95} len={2 * Math.PI * R + 10} />
            <Draw d={circlePath(CX, CY, R * 0.618, Math.PI / 2)} p={g(0, 12)} w={1} o={0.45} len={2 * Math.PI * R} />
            {/* axes and diagonals */}
            <Draw d={`M ${CX - R - 60} ${CY} L ${CX + R + 60} ${CY}`} p={g(4, 12)} w={1} o={0.5} len={1000} />
            <Draw d={`M ${CX} ${CY + R + 60} L ${CX} ${CY - R - 60}`} p={g(5, 12)} w={1} o={0.5} len={1000} />
            <Draw d={`M ${CX - R * 0.707} ${CY + R * 0.707} L ${CX + R * 0.707} ${CY - R * 0.707}`} p={g(8, 12)} w={1} o={0.3} len={1100} />
            <Draw d={`M ${CX + R * 0.707} ${CY + R * 0.707} L ${CX - R * 0.707} ${CY - R * 0.707}`} p={g(9, 12)} w={1} o={0.3} len={1100} />
            <Draw
              d={`M ${CX - R * 0.707} ${CY - R * 0.707} h ${R * 1.414} v ${R * 1.414} h ${-R * 1.414} Z`}
              p={g(10, 14)}
              w={1}
              o={0.28}
              len={R * 5.7}
            />
            {/* the mark: horizon + point */}
            <Draw d={`M ${CX - L / 2} ${LINE_Y} L ${CX + L / 2} ${LINE_Y}`} p={g(14, 10, ease.expoOut)} w={9} o={1} len={L} />
            <Draw d={circlePath(CX, DOT_Y, DOT_R)} p={g(18, 10, ease.p3InOut)} w={2} o={1} len={2 * Math.PI * DOT_R + 5} />
            {/* dimensions */}
            <Draw d={`M ${CX + L / 2 + 40} ${LINE_Y} L ${CX + L / 2 + 40} ${DOT_Y}`} p={g(22, 8)} w={1} o={0.7} len={200} />
            <Draw d={`M ${CX + L / 2 + 28} ${DOT_Y} h 24 M ${CX + L / 2 + 28} ${LINE_Y} h 24`} p={g(22, 6)} w={1} o={0.7} len={120} />
            <Draw d={`M ${CX - L / 2} ${LINE_Y + 46} L ${CX + L / 2} ${LINE_Y + 46}`} p={g(20, 10)} w={1} o={0.7} len={L} />
            <Draw d={`M ${CX - L / 2} ${LINE_Y + 34} v 24 M ${CX + L / 2} ${LINE_Y + 34} v 24`} p={g(20, 6)} w={1} o={0.7} len={100} />
            <Draw d={`M ${CX} ${DOT_Y} L ${CX} ${LINE_Y}`} p={g(24, 8)} w={1} o={0.6} len={200} dash="6 6" />
            {/* the point takes its signal colour */}
            <circle cx={CX} cy={DOT_Y} r={DOT_R - 1} fill="#FF4D1C" opacity={dotFill} />
            {/* survey crosses */}
            {[
              [CX - R, CY],
              [CX + R, CY],
              [CX, CY - R],
              [CX, CY + R],
            ].map(([x, y], i) => {
              const p = g(12 + i, 6, ease.backOut);
              return (
                <path
                  key={i}
                  d={`M ${x - 14 * p} ${y} H ${x + 14 * p} M ${x} ${y - 14 * p} V ${y + 14 * p}`}
                  stroke={`${W}1)`}
                  strokeWidth={2}
                />
              );
            })}
          </svg>
          <Decode text="Ø 0.618" start={12} x={CX - R * 0.618 + 14} y={CY - 46} size={20} family={MONO} color="rgba(243,242,238,.6)" />
          <Decode text="R 360" start={10} x={CX + R + 24} y={CY - 34} size={20} family={MONO} color="rgba(243,242,238,.6)" />
          <Decode text="0.35 L" start={24} x={CX + L / 2 + 64} y={(LINE_Y + DOT_Y) / 2 - 12} size={20} family={MONO} color="rgba(243,242,238,.8)" />
          <Decode text="L" start={22} x={CX} y={LINE_Y + 58} size={20} family={MONO} align="center" color="rgba(243,242,238,.8)" />
          <Decode text="45°" start={14} x={CX + R * 0.5 + 18} y={CY - R * 0.5 - 30} size={20} family={MONO} color="rgba(243,242,238,.5)" />
          {/* the word is first a drawing, then a solid */}
          <div style={{position: 'absolute', left: 72, top: 318, fontFamily: MONO, fontSize: 26, letterSpacing: '0.14em', color: '#F3F2EE', opacity: g(0, 6)}}>
            WE —
          </div>
          <svg width={1080} height={420} style={{position: 'absolute', left: 0, top: 330}}>
            <text
              x={60}
              y={196}
              fontFamily={SANS}
              fontWeight={700}
              fontSize={214}
              letterSpacing="-0.045em"
              fill="#F3F2EE"
              fillOpacity={g(6, 5, ease.p2Out)}
              stroke="#F3F2EE"
              strokeWidth={1.6}
              strokeDasharray="900 900"
              strokeDashoffset={900 * (1 - g(0, 8, ease.p3Out))}
            >
              DESIGN.
            </text>
          </svg>
        </div>
      </DirBlur>
    </AbsoluteFill>
  );
};
