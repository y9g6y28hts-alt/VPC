import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, ease, keys, mix, prog} from '../../../lib/ease';
import {MONO, SANS, SERIF} from '../../../lib/fonts';
import {Rise} from '../../../lib/type';
import {Access, Api, Automation, C, Inventory, Logistics, Overview, Pipeline, Revenue} from '../ui/EnterpriseUI';
import {M} from '../timeline';

/**
 * S03 · SYSTEMS — the website's button opens into the platform behind it.
 * The pill morphs into the first module (UI morphing), the camera tilts into
 * an isometric view while seven more modules drop onto a surveyed plane with
 * mechanical precision, orthogonal links are drawn in the gutters, packets
 * run, and the camera pulls back to reveal the architecture: interface,
 * services and data layers separated in depth.
 */

const PW = 1500;
const PH = 1180;
type Rect = [number, number, number, number];
type Mod = {id: string; at: number; r: Rect; C: React.FC<{p: number; t: number}>};

const MODS: Mod[] = [
  {id: 'overview', at: M.mod1, r: [520, 420, 460, 340], C: Overview},
  {id: 'revenue', at: M.mod2, r: [0, 420, 440, 340], C: Revenue},
  {id: 'inventory', at: M.mod3, r: [1060, 420, 440, 340], C: Inventory},
  {id: 'pipeline', at: M.mod4, r: [0, 0, 710, 340], C: Pipeline},
  {id: 'logistics', at: M.mod5, r: [790, 0, 710, 340], C: Logistics},
  {id: 'automation', at: M.mod6, r: [0, 840, 480, 340], C: Automation},
  {id: 'access', at: M.mod7, r: [560, 840, 380, 340], C: Access},
  {id: 'api', at: M.mod8, r: [1020, 840, 480, 340], C: Api},
];

// links run in the 80px gutters (plane coordinates)
const LINKS: Array<Array<[number, number]>> = [
  [[750, 420], [750, 170], [710, 170]],
  [[750, 300], [750, 170], [790, 170]],
  [[520, 590], [440, 590]],
  [[980, 590], [1060, 590]],
  [[750, 760], [750, 840]],
  [[650, 760], [650, 800], [240, 800], [240, 840]],
  [[850, 760], [850, 800], [1260, 800], [1260, 840]],
  [[220, 760], [220, 800], [240, 800]],
  [[1280, 760], [1280, 800], [1260, 800]],
];
const plen = (pts: Array<[number, number]>) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const pd = (pts: Array<[number, number]>) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join('');

const SERVICES = ['auth', 'orders', 'billing', 'inventory', 'search', 'events', 'notify', 'reports', 'files', 'payments', 'audit', 'ai-assist'];

export const Systems: React.FC = () => {
  const f = useCurrentFrame() + M.sys;
  const k = (pts: Array<[number, number]>, e = ease.p4InOut) => keys(f, pts, e);

  // camera
  const s = k([[M.sys, 1.9], [M.mod1 + 6, 1.9], [M.mod3, 1.18], [M.links, 1.0], [M.zoomOut, 0.9], [M.zoomOut + 26, 0.58], [M.brand + 4, 0.54]]);
  const rx = k([[M.sys, 0], [M.mod1 + 6, 0], [M.mod3, 50], [M.zoomOut, 54], [M.zoomOut + 26, 60], [M.brand + 4, 61]]);
  const rz = k([[M.sys, 0], [M.mod1 + 6, 0], [M.mod3, -28], [M.zoomOut, -42], [M.zoomOut + 26, -45], [M.brand + 4, -46]]);
  const ty = k([[M.sys, 0], [M.mod3, 40], [M.zoomOut, 60], [M.zoomOut + 26, -110], [M.brand + 4, -120]]);
  // lateral camera track across the plane while modules land
  const tx = k([[M.sys, 0], [M.mod3, 120], [M.zoomOut, -110], [M.zoomOut + 26, 0]], ease.sineInOut);

  // pill → card morph for module 1
  const morph = ease.p4InOut(clamp((f - M.sys - 3) / 12));
  const pillDraw = ease.p3Out(clamp((f - M.sys) / 7));
  const layerSep = ease.p4InOut(clamp((f - M.zoomOut - 2) / 22));

  return (
    <AbsoluteFill style={{background: '#0A0A0B', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, perspective: 2600, perspectiveOrigin: '50% 42%'}}>
        <div
          style={{
            position: 'absolute',
            left: 540 - PW / 2,
            top: 960 - PH / 2,
            width: PW,
            height: PH,
            transformStyle: 'preserve-3d',
            transformOrigin: `${PW / 2}px ${PH / 2}px`,
            transform: `translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${s})`,
          }}
        >
          {/* data layer */}
          <Layer z={-640 * layerSep} o={layerSep} label="L3 — DATA">
            <DataPlane f={f} />
          </Layer>
          {/* services layer */}
          <Layer z={-320 * layerSep} o={layerSep} label="L2 — SERVICES">
            <div style={{position: 'absolute', inset: 60, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 36}}>
              {SERVICES.map((n, i) => {
                const on = (f + i * 5) % 30 < 4 && layerSep > 0.8;
                return (
                  <div
                    key={n}
                    style={{
                      border: `2px solid rgba(243,242,238,${on ? 0.9 : 0.4})`,
                      borderRadius: 14,
                      background: on ? 'rgba(243,242,238,.16)' : 'rgba(30,30,33,.95)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0 26px',
                      fontFamily: MONO,
                      fontSize: 30,
                      color: C.paper,
                      letterSpacing: '0.04em',
                    }}
                  >
                    {n}
                    <span style={{width: 12, height: 12, borderRadius: 12, background: on ? C.paper : 'rgba(243,242,238,.3)'}} />
                  </div>
                );
              })}
            </div>
          </Layer>
          {/* vertical connectors between layers */}
          {layerSep > 0.02 &&
            [
              [250, 590], [750, 590], [1280, 590], [355, 170], [1145, 170], [240, 1010], [750, 1010], [1260, 1010],
            ].map(([x, y], i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: x - 1,
                  top: y,
                  width: 2,
                  height: 640 * layerSep,
                  transformOrigin: '1px 0px',
                  transform: 'rotateX(-90deg)',
                  background: `linear-gradient(180deg, rgba(243,242,238,.8), rgba(243,242,238,.15))`,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: -2,
                    width: 6,
                    height: 40,
                    top: `${(((f - M.zoomOut) * 3.2 + i * 37) % 100 + 100) % 100}%`,
                    background: C.paper,
                    borderRadius: 3,
                    opacity: layerSep > 0.9 ? 1 : 0,
                  }}
                />
              </div>
            ))}
          {/* interface layer surface: survey grid */}
          <div
            style={{
              position: 'absolute',
              left: -500,
              top: -500,
              width: PW + 1000,
              height: PH + 1000,
              backgroundImage: 'radial-gradient(rgba(243,242,238,.22) 1.4px, transparent 1.6px)',
              backgroundSize: '40px 40px',
              backgroundPosition: '20px 20px',
              WebkitMaskImage: 'radial-gradient(closest-side, #000 55%, transparent 100%)',
              opacity: prog(f, M.mod1, 14) * (1 - 0.5 * layerSep),
            }}
          />
          {/* key light pool + travelling specular across the plane */}
          <div
            style={{
              position: 'absolute',
              left: -300,
              top: -300,
              width: PW + 600,
              height: PH + 600,
              background: 'radial-gradient(closest-side at 46% 50%, rgba(243,242,238,.10), rgba(243,242,238,.03) 60%, transparent 100%)',
              opacity: prog(f, M.mod1, 12),
            }}
          />
          {/* links */}
          <svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            {LINKS.map((pts, i) => {
              const L = plen(pts);
              const r = ease.p3Out(clamp((f - M.links - i * 1.5) / 10));
              return (
                <g key={i}>
                  <path d={pd(pts)} fill="none" stroke="rgba(243,242,238,.42)" strokeWidth={2} strokeDasharray={L} strokeDashoffset={L * (1 - r)} />
                  {[0, 1, 2].map((j) => {
                    const q = (f - M.pulse - i * 2 - j * 9) / 16;
                    if (q < 0 || q > 1.4) return null;
                    return (
                      <path
                        key={j}
                        d={pd(pts)}
                        fill="none"
                        stroke={C.paper}
                        strokeWidth={6}
                        strokeLinecap="round"
                        strokeDasharray={`${Math.min(46, L * 0.5)} ${L + 60}`}
                        strokeDashoffset={-mix(-46, L, q)}
                      />
                    );
                  })}
                  {pts.map(([x, y], j) => (
                    <rect key={j} x={x - 5} y={y - 5} width={10} height={10} fill="#0A0A0B" stroke={C.paper} strokeWidth={1.5} opacity={r > 0.9 ? 1 : 0} />
                  ))}
                </g>
              );
            })}
          </svg>
          {/* modules */}
          {MODS.map((m, i) => {
            const [x, y, w, h] = m.r;
            const first = i === 0;
            const land = first ? 1 : ease.expoOut(clamp((f - m.at) / 11));
            const z = first ? 0 : (1 - land) * 420;
            const op = first ? 1 : clamp((f - m.at) / 3);
            const p = clamp((f - (first ? M.mod1 + 6 : m.at + 3)) / 22);
            const t = f - m.at;
            // morph geometry for the first module
            const mw = first ? mix(484, w, morph) : w;
            const mh = first ? mix(59, h, morph) : h;
            const rad = first ? mix(30, 18, morph) : 18;
            const spec = mix(-40, 140, clamp((f - M.mod2 - (x + y) / 60) / 70));
            const pulseHit = !first ? clamp(1 - Math.abs(f - M.pulse - 16 - i * 2) / 6) : clamp(1 - Math.abs(f - M.pulse) / 8);
            return (
              <React.Fragment key={m.id}>
                {!first && (
                  <div
                    style={{
                      position: 'absolute',
                      left: x + 10,
                      top: y + 16,
                      width: w - 20,
                      height: h - 20,
                      borderRadius: 18,
                      background: 'rgba(0,0,0,.75)',
                      filter: `blur(${8 + z * 0.08}px)`,
                      opacity: op * (0.5 + 0.5 * land),
                    }}
                  />
                )}
                <div
                  style={{
                    position: 'absolute',
                    left: x + (w - mw) / 2,
                    top: y + (h - mh) / 2,
                    width: mw,
                    height: mh,
                    borderRadius: rad,
                    overflow: 'hidden',
                    background: `linear-gradient(170deg, #26262a 0%, #1a1a1d 55%, #141416 100%)`,
                    border: `1.5px solid rgba(243,242,238,${(first ? mix(0.6, 0.17, morph) : 0.17) + 0.6 * pulseHit})`,
                    boxShadow: first ? `0 40px 90px rgba(0,0,0,${0.6 * morph})` : undefined,
                    transform: `translateZ(${z}px)`,
                    opacity: op * (first ? pillDraw : 1),
                    clipPath: first ? `inset(0 ${(1 - pillDraw) * 50}% 0 ${(1 - pillDraw) * 50}% round ${rad}px)` : undefined,
                  }}
                >
                  {first && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0 24px',
                        fontFamily: SANS,
                        fontSize: 19,
                        fontWeight: 500,
                        color: C.paper,
                        opacity: 1 - clamp(morph * 3),
                      }}
                    >
                      <span>Check availability</span>
                      <span style={{fontFamily: MONO}}>→</span>
                    </div>
                  )}
                  <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, opacity: first ? clamp((morph - 0.6) / 0.4) : 1}}>
                    <m.C p={p} t={t} />
                  </div>
                  {/* moving specular: a softbox sliding across the glass as the camera tracks */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: `linear-gradient(115deg, transparent ${spec - 30}%, rgba(255,255,255,.07) ${spec}%, transparent ${spec + 30}%)`,
                    }}
                  />
                  {/* top-edge specular */}
                  <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1.5, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent)'}} />
                </div>
              </React.Fragment>
            );
          })}
          <div style={{position: 'absolute', left: 0, top: -64, fontFamily: MONO, fontSize: 30, letterSpacing: '0.2em', color: 'rgba(243,242,238,.8)', opacity: layerSep}}>L1 — INTERFACE</div>
        </div>
      </div>

      {/* editorial headline once the architecture is revealed */}
      <div style={{position: 'absolute', left: 64, top: 300, fontFamily: MONO, fontSize: 19, letterSpacing: '0.18em', color: 'rgba(243,242,238,.6)', opacity: prog(f, M.zoomOut + 2, 8)}}>
        03 — ARCHITECTURE
      </div>
      <Rise text="Built to run" start={M.zoomOut + 4 - M.sys} x={60} y={346} size={112} color={C.paper} weight={600} wdth={[75, 100]} tracking={-0.045} />
      <Rise text="the business." start={M.zoomOut + 9 - M.sys} x={60} y={458} size={112} color={C.paper} weight={400} family={SERIF} italic tracking={-0.02} />

      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 1560,
          fontFamily: MONO,
          fontSize: 18,
          letterSpacing: '0.14em',
          color: 'rgba(243,242,238,.72)',
          border: '1px solid rgba(243,242,238,.3)',
          padding: '8px 12px',
          opacity: prog(f, M.mod3, 8),
        }}
      >
        CONCEPT — ENTERPRISE OPERATIONS PLATFORM · ILLUSTRATIVE DATA
      </div>
    </AbsoluteFill>
  );
};

const Layer: React.FC<{z: number; o: number; label: string; children: React.ReactNode}> = ({z, o, label, children}) =>
  o < 0.01 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: PW, height: PH, transform: `translateZ(${z}px)`, opacity: o, transformStyle: 'preserve-3d'}}>
      <div style={{position: 'absolute', inset: 0, border: '2px solid rgba(243,242,238,.42)', borderRadius: 26, background: 'linear-gradient(160deg, rgba(40,40,44,.85), rgba(20,20,22,.85))'}} />
      {children}
      <div style={{position: 'absolute', left: 0, top: -64, fontFamily: MONO, fontSize: 30, letterSpacing: '0.2em', color: 'rgba(243,242,238,.8)'}}>{label}</div>
    </div>
  );

const DataPlane: React.FC<{f: number}> = ({f}) => (
  <svg width={PW} height={PH} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: 6}, (_, i) => {
      const cx = 250 + (i % 3) * 500;
      const cy = 330 + Math.floor(i / 3) * 520;
      return (
        <g key={i}>
          {[150, 112, 74, 36].map((r, j) => (
            <circle key={j} cx={cx} cy={cy} r={r} fill="none" stroke={`rgba(243,242,238,${0.25 + j * 0.12})`} strokeWidth={j === 3 ? 4 : 2.5} />
          ))}
          <circle cx={cx} cy={cy} r={150} fill="none" stroke="rgba(243,242,238,.8)" strokeWidth={3} strokeDasharray={`60 ${2 * Math.PI * 150}`} strokeDashoffset={-((f * 9 + i * 80) % (2 * Math.PI * 150))} />
          <text x={cx} y={cy + 196} textAnchor="middle" fill="rgba(243,242,238,.75)" style={{fontFamily: MONO, fontSize: 28, letterSpacing: '0.14em'}}>
            {['ORDERS', 'LEDGER', 'CATALOG', 'EVENTS', 'USERS', 'ANALYTICS'][i]}
          </text>
        </g>
      );
    })}
  </svg>
);
