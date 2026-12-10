import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, ease, keys, mix, prog} from '../../../lib/ease';
import {MONO, SANS, SERIF} from '../../../lib/fonts';
import {Decode, Rise} from '../../../lib/type';
import {M} from '../timeline';

/**
 * S04 · BRANDING — a paper sheet rises over the architecture and an identity
 * system is constructed on it: compass circle → hexagon (point morph) →
 * isometric cube mark; then the wordmark, type specimen, palette and
 * applications assemble into a guidelines board. Everything is labelled as a
 * concept. At the end the board falls away and the mark returns to centre,
 * on ink, at the exact silhouette of the 3D cube that opens S05.
 */

const ink = '#0A0A0B';
const paper = '#F3F2EE';
const graphite = '#5C5D5F';

// match geometry with S05 (cube silhouette circumradius in px, centre)
export const MARK_MATCH = {x: 540, y: 960, R: 300};
export const MARK_TONES = {top: '#C9C7C0', left: '#4A4B4E', right: '#16161A'};

const hexR = (theta: number, R: number) => {
  // pointy-top hexagon: edge normals at -60° + k·60°
  const a = R * Math.cos(Math.PI / 6);
  let phi = ((theta + Math.PI / 3) % (Math.PI / 3) + Math.PI / 3) % (Math.PI / 3);
  phi -= Math.PI / 6;
  return a / Math.cos(phi);
};

const Mark: React.FC<{cx: number; cy: number; R: number; hex: number; ylines: number; fill: number; stroke: string; tones?: typeof MARK_TONES; sw?: number}> = ({
  cx,
  cy,
  R,
  hex,
  ylines,
  fill,
  stroke,
  tones = {top: '#B9B9B4', left: graphite, right: ink},
  sw = 3,
}) => {
  const N = 120;
  const pts = Array.from({length: N}, (_, i) => {
    const th = -Math.PI / 2 + (i / N) * Math.PI * 2;
    const r = mix(R, hexR(th, R), hex);
    return `${(cx + Math.cos(th) * r).toFixed(2)},${(cy + Math.sin(th) * r).toFixed(2)}`;
  });
  const V = (k: number) => [cx + R * Math.cos(-Math.PI / 2 + (k * Math.PI) / 3), cy + R * Math.sin(-Math.PI / 2 + (k * Math.PI) / 3)];
  const [v0, v1, v2, v3, v4, v5] = [0, 1, 2, 3, 4, 5].map(V);
  const P = (a: number[][]) => a.map((p) => p.join(',')).join(' ');
  const yl = [v1, v3, v5];
  return (
    <g>
      <polygon points={P([[cx, cy], v5, v0, v1])} fill={tones.top} opacity={fill} />
      <polygon points={P([[cx, cy], v1, v2, v3])} fill={tones.right} opacity={fill} />
      <polygon points={P([[cx, cy], v3, v4, v5])} fill={tones.left} opacity={fill} />
      <polygon points={pts.join(' ')} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={1 - fill} />
      {yl.map(([x, y], i) => {
        const q = clamp(ylines * 3 - i);
        return <line key={i} x1={cx} y1={cy} x2={mix(cx, x, q)} y2={mix(cy, y, q)} stroke={stroke} strokeWidth={sw} opacity={1 - fill} />;
      })}
    </g>
  );
};

export const Branding: React.FC = () => {
  const f = useCurrentFrame() + M.brand - 8;
  const k = (pts: Array<[number, number]>, e = ease.p4InOut) => keys(f, pts, e);

  // sheet rising over S03
  const rise = ease.expoOut(clamp((f - (M.brand - 8)) / 16));
  // construction
  const cons = ease.p3Out(clamp((f - M.brand + 2) / 14));
  const circ = ease.p3InOut(clamp((f - M.brand) / 10));
  const hex = ease.p4InOut(clamp((f - M.shape2) / 9));
  const ylines = ease.p3Out(clamp((f - M.mark) / 8));
  const fill = ease.p3Out(clamp((f - M.mark - 6) / 6));
  // mark travels to the board corner, then back to the centre for the match
  const toBoard = ease.p4InOut(clamp((f - M.type) / 12));
  const toMatch = ease.p4InOut(clamp((f - M.isoMatch + 4) / 10));
  const cx = mix(mix(540, 236, toBoard), MARK_MATCH.x, toMatch);
  const cy = mix(mix(900, 548, toBoard), MARK_MATCH.y, toMatch);
  const R = mix(mix(250, 118, toBoard), MARK_MATCH.R, toMatch);
  // board leaves (falls, staggered) before the match
  const fall = (i: number) => ease.expoIn(clamp((f - M.isoMatch + 12 - i * 1.5) / 10));
  const inkBg = ease.p3InOut(clamp((f - M.isoMatch + 2) / 8));
  const circumference = 2 * Math.PI * 250;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: '50% 100%',
          transform: `perspective(1800px) translateY(${(1 - rise) * 1500}px) rotateX(${(1 - rise) * 62}deg)`,
          background: paper,
          boxShadow: '0 -40px 120px rgba(0,0,0,.7)',
          overflow: 'hidden',
        }}
      >
        {/* paper tooth */}
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 90% 70% at 50% 35%, rgba(255,255,255,.65), rgba(0,0,0,.05) 90%)'}} />
        {/* ink world for the match, opened from the mark */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: ink,
            clipPath: `circle(${inkBg * 1300}px at ${MARK_MATCH.x}px ${MARK_MATCH.y}px)`,
          }}
        />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {/* construction drawing */}
          <g stroke={graphite} strokeWidth={1.2} fill="none" opacity={(1 - toBoard) * 0.9}>
            <line x1={540 - 480 * cons} x2={540 + 480 * cons} y1={900} y2={900} />
            <line x1={540} x2={540} y1={900 - 520 * cons} y2={900 + 520 * cons} />
            {[30, 150].map((a) => {
              const r = 420 * cons;
              const t = (a * Math.PI) / 180;
              return <line key={a} x1={540 - Math.cos(t) * r} y1={900 + Math.sin(t) * r} x2={540 + Math.cos(t) * r} y2={900 - Math.sin(t) * r} />;
            })}
            <circle cx={540} cy={900} r={125} strokeDasharray="4 6" opacity={cons} />
            <circle cx={540} cy={900} r={330} strokeDasharray="2 8" opacity={cons} />
          </g>
          {/* compass draws the circle, then the circle becomes the mark */}
          {f < M.shape2 + 1 ? (
            <circle
              cx={540}
              cy={900}
              r={250}
              fill="none"
              stroke={ink}
              strokeWidth={3}
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - circ)}
              transform="rotate(-90 540 900)"
            />
          ) : (
            <Mark cx={cx} cy={cy} R={R} hex={hex} ylines={ylines} fill={fill} stroke={inkBg > 0.5 ? paper : ink} tones={toMatch > 0 ? mixTones(toMatch) : undefined} />
          )}
          {/* compass needle point */}
          {f < M.shape2 + 1 && circ > 0 && circ < 1 && (
            <circle cx={540 + 250 * Math.cos(-Math.PI / 2 + circ * Math.PI * 2)} cy={900 + 250 * Math.sin(-Math.PI / 2 + circ * Math.PI * 2)} r={6} fill={ink} />
          )}
        </svg>
        {/* construction annotations */}
        <div style={{opacity: (1 - toBoard) * prog(f, M.brand + 4, 6)}}>
          <Decode text="Ø 500 — 60°" start={M.brand + 6 - (M.brand - 8)} x={572} y={560} size={20} color={graphite} family={MONO} />
          <Decode text="R = a·√(2/3)" start={M.shape2 + 2 - (M.brand - 8)} x={600} y={1250} size={20} color={graphite} family={MONO} />
          <Decode text="Concept — identity system" start={M.brand - (M.brand - 8)} x={64} y={250} size={20} color={ink} family={MONO} />
        </div>

        {/* guidelines board */}
        <div style={{position: 'absolute', inset: 0, opacity: toBoard > 0 ? 1 : 0}}>
          {/* header */}
          <div style={{position: 'absolute', left: 64, right: 64, top: 250, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 19, letterSpacing: '0.16em', color: ink, borderBottom: `1.5px solid ${ink}`, paddingBottom: 14, opacity: 1 - fall(0), transform: `translateY(${fall(0) * 900}px)`}}>
            <span>CONCEPT — IDENTITY SYSTEM</span>
            <span>N°02 / GUIDELINES</span>
          </div>
          {/* wordmark */}
          <div style={{opacity: 1 - fall(1), transform: `translateY(${fall(1) * 900}px)`}}>
            <Rise text="N°02" start={M.type - (M.brand - 8)} x={392} y={440} size={190} color={ink} weight={700} wdth={[75, 92]} tracking={-0.05} />
            <div style={{position: 'absolute', left: 400, top: 650, fontFamily: MONO, fontSize: 18, letterSpacing: '0.18em', color: graphite, opacity: prog(f, M.type + 8, 6)}}>CONCEPT BRAND · NOT A CLIENT</div>
          </div>
          {/* type specimen */}
          <div style={{position: 'absolute', left: 56, top: 740, width: 968, height: 420, borderTop: `1.5px solid ${ink}`, opacity: (1 - fall(2)) * prog(f, M.type + 2, 6), transform: `translateY(${fall(2) * 900}px)`}}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: -10,
                fontFamily: SANS,
                fontSize: 360,
                lineHeight: 1,
                letterSpacing: '-0.06em',
                color: ink,
                fontVariationSettings: `'wght' ${mix(400, 700, ease.p4InOut(clamp((f - M.type - 4) / 16)))}, 'wdth' ${mix(75, 100, ease.p4InOut(clamp((f - M.type - 4) / 16)))}`,
              }}
            >
              Aa
            </div>
            <div style={{position: 'absolute', left: 520, top: 28, fontFamily: SANS, fontSize: 40, fontWeight: 600, letterSpacing: '-0.02em', color: ink}}>Instrument Sans</div>
            <div style={{position: 'absolute', left: 520, top: 82, fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: graphite}}>with Instrument Serif</div>
            <Decode text={'ABCDEFGHIJKLM\nNOPQRSTUVWXYZ\n0123456789 →'} start={M.type + 6 - (M.brand - 8)} x={522} y={170} size={30} color={ink} family={MONO} speed={3} tracking={0.08} style={{lineHeight: 1.5}} />
            <div style={{position: 'absolute', left: 522, top: 340, fontFamily: MONO, fontSize: 16, letterSpacing: '0.16em', color: graphite}}>DISPLAY 700 · TEXT 400 · WDTH 75–100</div>
          </div>
          {/* palette */}
          <div style={{position: 'absolute', left: 56, top: 1190, width: 968, height: 300, display: 'flex', gap: 16}}>
            {[
              ['INK', '#0A0A0B', paper],
              ['BONE', '#E6E1D6', ink],
              ['CLAY', '#A65E3F', paper],
              ['MOSS', '#5B6153', paper],
            ].map(([n, c, tc], i) => {
              const r = ease.expoOut(clamp((f - M.palette - i * 2) / 12));
              return (
                <div key={n} style={{flex: 1, position: 'relative', overflow: 'hidden', opacity: 1 - fall(3 + i * 0.4), transform: `translateY(${fall(3 + i * 0.4) * 900}px)`}}>
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: c,
                      border: n === 'BONE' ? `1px solid rgba(10,10,11,.15)` : undefined,
                      transform: `translateY(${(1 - r) * 100}%)`,
                      padding: 18,
                      boxSizing: 'border-box',
                      color: tc,
                      fontFamily: MONO,
                      fontSize: 15,
                      letterSpacing: '0.14em',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{n}</span>
                    <span>{c.toUpperCase()}</span>
                  </div>
                </div>
              );
            })}
          </div>
          {/* applications */}
          <Apps f={f} fall={fall(5)} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const mixTones = (t: number) => {
  const lerp = (a: string, b: string) => {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return `rgb(${pa.map((v, i) => Math.round(mix(v, pb[i], t))).join(',')})`;
  };
  return {top: lerp('#B9B9B4', MARK_TONES.top), left: lerp(graphite, MARK_TONES.left), right: lerp(ink, MARK_TONES.right)};
};

const MiniMark: React.FC<{size: number; tones: {top: string; left: string; right: string}}> = ({size, tones}) => {
  const R = size / 2;
  const V = (k: number) => [R + R * Math.cos(-Math.PI / 2 + (k * Math.PI) / 3), R + R * Math.sin(-Math.PI / 2 + (k * Math.PI) / 3)];
  const [v0, v1, v2, v3, v4, v5] = [0, 1, 2, 3, 4, 5].map(V);
  const P = (a: number[][]) => a.map((p) => p.join(',')).join(' ');
  return (
    <svg width={size} height={size}>
      <polygon points={P([[R, R], v5, v0, v1])} fill={tones.top} />
      <polygon points={P([[R, R], v1, v2, v3])} fill={tones.right} />
      <polygon points={P([[R, R], v3, v4, v5])} fill={tones.left} />
    </svg>
  );
};

const Apps: React.FC<{f: number; fall: number}> = ({f, fall}) => {
  const a = ease.expoOut(clamp((f - M.apps) / 16));
  const b = ease.expoOut(clamp((f - M.apps - 4) / 16));
  const c = ease.backOut(clamp((f - M.apps - 8) / 12));
  return (
    <div style={{position: 'absolute', left: 0, top: 1520, width: 1080, height: 400, perspective: 1600, opacity: 1 - fall, transform: `translateY(${fall * 900}px)`}}>
      {/* letterhead */}
      <div
        style={{
          position: 'absolute',
          left: 520,
          top: 10,
          width: 420,
          height: 560,
          background: '#FAFAF8',
          boxShadow: '0 30px 60px rgba(0,0,0,.18)',
          transform: `translateY(${(1 - b) * 500}px) rotateX(${(1 - b) * 40 + 8}deg) rotateZ(${4 - 2 * b}deg)`,
          padding: 34,
          boxSizing: 'border-box',
        }}
      >
        <MiniMark size={44} tones={{top: '#B9B9B4', left: graphite, right: ink}} />
        <div style={{marginTop: 40, height: 8, width: '70%', background: '#d9d7d0'}} />
        {[0.9, 0.95, 0.8, 0.92, 0.6].map((w, i) => (
          <div key={i} style={{marginTop: 14, height: 6, width: `${w * 100}%`, background: '#e4e2dc'}} />
        ))}
      </div>
      {/* business card */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 40,
          width: 500,
          height: 290,
          background: ink,
          borderRadius: 6,
          boxShadow: '0 40px 70px rgba(0,0,0,.35)',
          transform: `translateY(${(1 - a) * 500}px) rotateX(${(1 - a) * 50 + 14}deg) rotateY(${-10 + 10 * a}deg) rotateZ(${-6 + 3 * a}deg)`,
          padding: 30,
          boxSizing: 'border-box',
          color: paper,
        }}
      >
        <MiniMark size={64} tones={{top: '#E6E1D6', left: '#8E9093', right: '#3a3b3e'}} />
        <div style={{position: 'absolute', left: 30, bottom: 28, fontFamily: SANS, fontWeight: 700, fontSize: 52, letterSpacing: '-0.05em', fontVariationSettings: "'wdth' 92"}}>N°02</div>
        <div style={{position: 'absolute', right: 30, bottom: 34, fontFamily: MONO, fontSize: 13, letterSpacing: '0.16em', textAlign: 'right', color: 'rgba(243,242,238,.6)'}}>
          CONCEPT
          <br />
          IDENTITY
        </div>
        <div style={{position: 'absolute', inset: 0, borderRadius: 6, background: `linear-gradient(120deg, transparent ${mix(-20, 120, a) - 20}%, rgba(255,255,255,.12) ${mix(-20, 120, a)}%, transparent ${mix(-20, 120, a) + 20}%)`}} />
      </div>
      {/* app icon */}
      <div
        style={{
          position: 'absolute',
          left: 860,
          top: 250,
          width: 150,
          height: 150,
          borderRadius: 36,
          background: '#A65E3F',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 20px 40px rgba(0,0,0,.25)',
          transform: `scale(${c})`,
        }}
      >
        <MiniMark size={80} tones={{top: '#F3F2EE', left: '#E6E1D6', right: '#C9C1B1'}} />
      </div>
    </div>
  );
};
