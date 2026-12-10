import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {clamp, ease, mix, prog, rng} from '../../../lib/ease';
import {MONO, SANS, SERIF} from '../../../lib/fonts';
import {Rise} from '../../../lib/type';
import {M} from '../timeline';

/**
 * S06 · THE EXPERIENCE — four micro-productions, each in its own language,
 * chained by transitions that are themselves the idea:
 *   SEEN.   a liquid blob (meniscus edge) opens onto a sea plate · serif
 *   FELT.   a 6×10 tile field flips in 3D, front image → ink type · grotesk
 *   USED.   the centre tile morphs into a concept app; tiles collapse · paper
 *   SHARED. the app's map circle expands into a dot globe from 25°30′S
 *   →       halftone bloom/dissolve leaves a single signal point for S07
 */

const W = 1080;
const H = 1920;
const COLS = 6;
const ROWS = 10;
const TW = W / COLS;
const TH = H / ROWS;

const blobPath = (cx: number, cy: number, r: number, t: number) => {
  const n = 72;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.1 * Math.sin(3 * a + t * 1.3) + 0.06 * Math.sin(5 * a - t * 2.1) + 0.035 * Math.sin(9 * a + t * 3.3));
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`;
  }
  return d + 'Z';
};

export const Experience: React.FC = () => {
  const f = useCurrentFrame() + M.exp - 6;
  return (
    <AbsoluteFill>
      {f < M.e2 + 18 && <Seen f={f} />}
      {f >= M.e2 - 3 && f < M.e4 + 2 && <FeltUsed f={f} />}
      {f >= M.e4 - 2 && f < M.e5 + 12 && <Shared f={f} />}
      {f >= M.e5 && <Halftone f={f} />}
    </AbsoluteFill>
  );
};

/* ── SEEN. ─────────────────────────────────────────────── */
const Seen: React.FC<{f: number}> = ({f}) => {
  const g = ease.p4InOut(clamp((f - (M.exp - 6)) / 14));
  const g2 = ease.p4InOut(clamp((f - (M.exp - 4)) / 14));
  const cx = mix(360, 540, g);
  const cy = mix(1240, 960, g);
  const t = f / 30;
  const rim = blobPath(cx, cy, g * 1500, t);
  const inner = blobPath(cx, cy, g2 * 1480, t + 0.4);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#F3F2EE', clipPath: `path('${rim}')`}} />
      <AbsoluteFill style={{clipPath: `path('${inner}')`, overflow: 'hidden'}}>
        <Img
          src={staticFile('plates/sea.jpg')}
          style={{position: 'absolute', left: -380, top: 0, width: 1840, height: 1920, objectFit: 'cover', transform: `scale(${1.35 - 0.2 * ease.p3Out(clamp((f - M.exp + 4) / 30))})`}}
        />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,10,11,.15), rgba(10,10,11,0) 40%, rgba(10,10,11,.35))'}} />
        <Rise text="Seen." start={M.exp + 2 - (M.exp - 6)} x={540} y={1180} size={330} color="#F3F2EE" weight={400} family={SERIF} italic align="center" tracking={-0.03} stagger={2} dur={16} />
        <div style={{position: 'absolute', left: 64, top: 1560, fontFamily: MONO, fontSize: 19, letterSpacing: '0.18em', color: 'rgba(243,242,238,.8)', opacity: prog(f, M.exp + 4, 6)}}>06 — THE EXPERIENCE · 1/4</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ── FELT. → USED. ─────────────────────────────────────── */
const APP = {w: 640, h: 1180, x: 220, y: 470};
const FeltUsed: React.FC<{f: number}> = ({f}) => {
  // tiles flip
  const flip = (c: number, r: number) => ease.p4InOut(clamp((f - M.e2 + 3 - (c + r) * 0.6) / 9));
  // collapse (tiles shrink away from the centre), app morphs from the centre tile
  const centre = [2.5, 4.5];
  const coll = (c: number, r: number) => ease.expoIn(clamp((f - M.e3 + 2 - (6 - Math.hypot(c - centre[0], r - centre[1])) * 0.5) / 8));
  const morph = ease.p4InOut(clamp((f - M.e3 + 1) / 12));
  const paperIn = clamp((f - M.e3 + 2) / 2);
  const appTilt = mix(-16, 10, ease.sineInOut(clamp((f - M.e3) / 16)));
  return (
    <AbsoluteFill style={{background: paperIn > 0 ? '#E9E7E1' : '#0A0A0B', perspective: 1800}}>
      {/* USED. headline on paper */}
      {paperIn > 0 && (
        <>
          <Rise text="Used." start={M.e3 + 3 - (M.exp - 6)} x={60} y={160} size={250} color="#0A0A0B" weight={700} wdth={[75, 100]} tracking={-0.055} stagger={1.5} dur={14} />
          <div style={{position: 'absolute', left: 64, top: 1700, fontFamily: MONO, fontSize: 19, letterSpacing: '0.18em', color: '#5C5D5F', opacity: prog(f, M.e3 + 4, 6)}}>CONCEPT APP UI · 3/4</div>
        </>
      )}
      {Array.from({length: COLS * ROWS}, (_, i) => {
        const c = i % COLS;
        const r = Math.floor(i / COLS);
        const isC = c === 2 && r === 4;
        const p = flip(c, r);
        const k = isC ? 0 : coll(c, r);
        if (k >= 1) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: c * TW,
              top: r * TH,
              width: TW,
              height: TH,
              transformStyle: 'preserve-3d',
              transform: `rotateX(${p * 180}deg) scale(${1 - k})`,
              opacity: isC && morph > 0 ? 0 : 1,
            }}
          >
            {/* front: the sea plate, continuing SEEN. */}
            <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backfaceVisibility: 'hidden'}}>
              <Img src={staticFile('plates/sea.jpg')} style={{position: 'absolute', left: -380 - c * TW, top: -r * TH, width: 1840, height: 1920, objectFit: 'cover', transform: 'scale(1.15)'}} />
            </div>
            {/* back: ink with its slice of FELT. */}
            <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backfaceVisibility: 'hidden', transform: 'rotateX(180deg)', background: '#0A0A0B', outline: '1px solid rgba(243,242,238,.06)'}}>
              <div style={{position: 'absolute', left: -c * TW, top: -r * TH, width: W, height: H}}>
                <div style={{position: 'absolute', left: 0, width: W, top: 700, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 400, letterSpacing: '-0.06em', color: '#F3F2EE', fontVariationSettings: "'wdth' 75", lineHeight: 1}}>
                  Felt.
                </div>
                <div style={{position: 'absolute', left: 64, top: 1560, fontFamily: MONO, fontSize: 19, letterSpacing: '0.18em', color: 'rgba(243,242,238,.6)'}}>2/4 · PERSPECTIVE TILES</div>
              </div>
            </div>
          </div>
        );
      })}
      {/* the centre tile becomes the app */}
      {morph > 0 && (
        <div
          style={{
            position: 'absolute',
            left: mix(2 * TW, APP.x, morph),
            top: mix(4 * TH, APP.y, morph),
            width: mix(TW, APP.w, morph),
            height: mix(TH, APP.h, morph),
            borderRadius: mix(0, 56, morph),
            background: '#0A0A0B',
            overflow: 'hidden',
            boxShadow: `0 ${60 * morph}px ${120 * morph}px rgba(0,0,0,${0.35 * morph})`,
            transform: `rotateY(${appTilt * morph}deg) rotateX(${4 * morph}deg)`,
          }}
        >
          <div style={{position: 'absolute', left: -2 * TW, top: -4 * TH, width: W, height: H, opacity: 1 - clamp(morph * 2.5), transform: `translate(${(mix(2 * TW, APP.x, morph) - 2 * TW) * -1}px, ${(mix(4 * TH, APP.y, morph) - 4 * TH) * -1}px)`}}>
            <div style={{position: 'absolute', left: 0, width: W, top: 700, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 400, letterSpacing: '-0.06em', color: '#F3F2EE', fontVariationSettings: "'wdth' 75", lineHeight: 1}}>Felt.</div>
          </div>
          <AppUI f={f} p={clamp((morph - 0.5) / 0.5)} />
        </div>
      )}
    </AbsoluteFill>
  );
};

const AppUI: React.FC<{f: number; p: number}> = ({f, p}) => {
  const t = f - M.e3;
  const route = 'M120,330 C180,250 250,300 300,220 S420,140 470,190';
  const L = 420;
  const draw = ease.p3Out(clamp((t - 4) / 12));
  const ripple = clamp((t - 10) / 10);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: APP.w, height: APP.h, opacity: p, color: '#F3F2EE', fontFamily: SANS}}>
      <div style={{display: 'flex', justifyContent: 'space-between', padding: '30px 44px 0', fontFamily: MONO, fontSize: 18, color: 'rgba(243,242,238,.6)'}}>
        <span>CONCEPT N°03</span>
        <span>● ● ●</span>
      </div>
      <div style={{padding: '40px 44px 0'}}>
        <div style={{fontSize: 28, color: 'rgba(243,242,238,.6)'}}>Good evening</div>
        <div style={{fontSize: 54, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.05, marginTop: 8}}>
          Your ride is <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400}}>4 min</span> away
        </div>
      </div>
      {/* map circle — becomes the globe in SHARED. */}
      <div style={{position: 'absolute', left: 320 - 230, top: 330, width: 460, height: 460, borderRadius: '50%', background: '#161618', overflow: 'hidden', border: '1.5px solid rgba(243,242,238,.12)'}}>
        <svg width={460} height={460} viewBox="60 0 460 460">
          {Array.from({length: 9}, (_, i) => (
            <path key={i} d={`M40,${60 + i * 48} C200,${30 + i * 50} 300,${90 + i * 40} 560,${40 + i * 48}`} fill="none" stroke="rgba(243,242,238,.08)" strokeWidth={2} />
          ))}
          <path d={route} fill="none" stroke="#F3F2EE" strokeWidth={6} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - draw)} />
          <circle cx={120} cy={330} r={12} fill="#F3F2EE" />
          <circle cx={470} cy={190} r={14} fill="#FF4D1C" />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 44, right: 44, top: 830, borderTop: '1px solid rgba(243,242,238,.12)', paddingTop: 26, display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{width: 64, height: 64, borderRadius: 64, background: 'rgba(243,242,238,.16)', fontFamily: MONO, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>DR</div>
        <div style={{flex: 1}}>
          <div style={{fontSize: 28, fontWeight: 500}}>Driver · 4.9</div>
          <div style={{fontFamily: MONO, fontSize: 18, color: 'rgba(243,242,238,.55)', marginTop: 4, letterSpacing: '0.08em'}}>ETA 4 MIN · 1.2 KM</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 44, right: 44, top: 1010, height: 104, borderRadius: 56, background: '#F3F2EE', color: '#0A0A0B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 600, overflow: 'hidden', transform: `scale(${1 - 0.04 * Math.sin(ripple * Math.PI)})`}}>
        Track live
        <div style={{position: 'absolute', left: '50%', top: '50%', width: 600 * ripple, height: 600 * ripple, marginLeft: -300 * ripple, marginTop: -300 * ripple, borderRadius: '50%', background: 'rgba(10,10,11,.12)', opacity: 1 - ripple}} />
      </div>
    </div>
  );
};

/* ── SHARED. ───────────────────────────────────────────── */
const HOME = {lat: -25.5, lon: -54.6};
const GLOBE_R = 420;
const R0 = rng(3);
const DEST = Array.from({length: 9}, () => ({lat: (R0() - 0.4) * 120, lon: (R0() - 0.5) * 300}));
const PTS = (() => {
  const n = 2200;
  const out: Array<[number, number, number]> = [];
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    out.push([Math.cos(ga * i) * r, y, Math.sin(ga * i) * r]);
  }
  return out;
})();
const ll = (lat: number, lon: number): [number, number, number] => {
  const a = (lat * Math.PI) / 180;
  const b = (lon * Math.PI) / 180;
  return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
};

/** screen position of a unit-sphere point for the globe's pose at frame f */
const globePose = (f: number) => {
  const q = ease.p3Out(clamp((f - M.e4 + 2) / 22));
  const yaw = mix(-1.9, 0, q) - (HOME.lon * Math.PI) / 180;
  const pitch = mix(0.2, 0, q) + (HOME.lat * Math.PI) / 180;
  return (v: [number, number, number]) => {
    let [x, y, z] = v;
    // yaw around y
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    [x, z] = [x * cy + z * sy, -x * sy + z * cy];
    // pitch around x
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    [y, z] = [y * cp - z * sp, y * sp + z * cp];
    return [540 + x * GLOBE_R, 960 - y * GLOBE_R, z] as const;
  };
};

const Shared: React.FC<{f: number}> = ({f}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  // the app's map circle (screen space at the end of USED.) expands to full frame
  const open = ease.p4InOut(clamp((f - M.e4 + 2) / 12));
  const cx = mix(APP.x + 320, 540, open);
  const cy = mix(APP.y + 560, 960, open);
  const cr = mix(230, 1200, open);
  const grow = mix(0.45, 1, ease.p3Out(clamp((f - M.e4 + 2) / 18)));
  useLayoutEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext('2d')!;
    g.clearRect(0, 0, W, H);
    const P = globePose(f);
    g.save();
    g.translate(540, 960);
    g.scale(grow, grow);
    g.translate(-540, -960);
    // dots
    for (const v of PTS) {
      const [x, y, z] = P(v);
      if (z < -0.05) continue;
      const s = 1.5 + 2.9 * z;
      g.fillStyle = `rgba(243,242,238,${0.28 + 0.72 * z})`;
      g.beginPath();
      g.arc(x, y, s, 0, Math.PI * 2);
      g.fill();
    }
    // arcs from home
    const home = ll(HOME.lat, HOME.lon);
    DEST.forEach((d, i) => {
      const b = ll(d.lat, d.lon);
      const prog0 = clamp((f - M.e4 - i * 1.2) / 10);
      if (prog0 <= 0) return;
      const dot = home[0] * b[0] + home[1] * b[1] + home[2] * b[2];
      const om = Math.acos(Math.max(-1, Math.min(1, dot)));
      const steps = 40;
      g.beginPath();
      let started = false;
      for (let k = 0; k <= steps * prog0; k++) {
        const t = k / steps;
        const s0 = Math.sin((1 - t) * om) / Math.sin(om);
        const s1 = Math.sin(t * om) / Math.sin(om);
        const lift = 1 + 0.1 * Math.sin(t * Math.PI) * Math.min(1, om / 1.2);
        const v: [number, number, number] = [(home[0] * s0 + b[0] * s1) * lift, (home[1] * s0 + b[1] * s1) * lift, (home[2] * s0 + b[2] * s1) * lift];
        const [x, y, z] = P(v);
        if (z < -0.1) {
          started = false;
          continue;
        }
        if (!started) {
          g.moveTo(x, y);
          started = true;
        } else g.lineTo(x, y);
      }
      g.strokeStyle = 'rgba(243,242,238,.8)';
      g.lineWidth = 2;
      g.stroke();
    });
    // home point
    const [hx, hy, hz] = P(home);
    if (hz > 0) {
      g.fillStyle = '#FF4D1C';
      g.beginPath();
      g.arc(hx, hy, 9, 0, Math.PI * 2);
      g.fill();
      const pr = ((f - M.e4) % 12) / 12;
      g.strokeStyle = `rgba(255,77,28,${0.8 * (1 - pr)})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(hx, hy, 9 + pr * 40, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  });
  return (
    <AbsoluteFill style={{clipPath: `circle(${cr}px at ${cx}px ${cy}px)`, background: '#0A0A0B'}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(243,242,238,.06), transparent 45%)'}} />
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: W,
          top: 1440,
          textAlign: 'center',
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 190,
          letterSpacing: '-0.04em',
          color: 'transparent',
          WebkitTextStroke: '2.5px #F3F2EE',
          opacity: prog(f, M.e4 + 3, 5),
          transform: `translateY(${(1 - ease.expoOut(clamp((f - M.e4 - 3) / 14))) * 120}px)`,
        }}
      >
        Shared.
      </div>
      <div style={{position: 'absolute', left: 64, top: 300, fontFamily: MONO, fontSize: 19, letterSpacing: '0.18em', color: 'rgba(243,242,238,.65)', opacity: prog(f, M.e4 + 4, 6)}}>
        4/4 · FROM 25°30′S 54°36′W
      </div>
    </AbsoluteFill>
  );
};

/* ── halftone bloom → dissolve → one point ─────────────── */
const PITCH = 40;
const Halftone: React.FC<{f: number}> = ({f}) => {
  const cols = Math.ceil(W / PITCH) + 1;
  const rows = Math.ceil(H / PITCH) + 1;
  const bloom = (f - M.e5) / 8; // front radius in units of the diagonal
  const fade = (f - M.e5 - 8) / 10;
  const dots: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * PITCH + (r % 2 ? PITCH / 2 : 0);
      const y = r * PITCH;
      const d = Math.hypot(x - 540, y - 960) / 1100;
      const a = ease.p3Out(clamp((bloom - d) * 2.2));
      const b = ease.p3In(clamp((fade - (1 - d)) * 2.0));
      const rad = PITCH * 0.5 * a * (1 - b);
      if (rad < 0.4) continue;
      dots.push(<circle key={`${r}-${c}`} cx={x} cy={y} r={rad} fill="#F3F2EE" />);
    }
  }
  const coverBg = clamp((f - M.e5 - 7) / 2);
  const dotR = mix(9, 14, prog(f, M.e5 + 8, 10));
  return (
    <AbsoluteFill style={{background: coverBg > 0 ? `rgba(10,10,11,${coverBg})` : undefined}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {dots}
      </svg>
      <div style={{position: 'absolute', left: 540 - dotR, top: 960 - dotR, width: dotR * 2, height: dotR * 2, borderRadius: '50%', background: '#FF4D1C'}} />
    </AbsoluteFill>
  );
};
