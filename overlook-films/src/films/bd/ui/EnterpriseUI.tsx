import React from 'react';
import {clamp, ease, mix} from '../../../lib/ease';
import {MONO, SANS} from '../../../lib/fonts';

/**
 * Modules of a CONCEPT enterprise operations platform, designed for the film.
 * All figures are illustrative. Each module takes `p` (0→1 build progress of
 * its content) and `t` (frames since it landed) for its own micro-motion.
 */
export const C = {
  paper: '#F3F2EE',
  dim: '#8E9093',
  faint: '#5C5D5F',
  line: 'rgba(243,242,238,.10)',
  card: '#131315',
  signal: '#FF4D1C',
};

type ModProps = {p: number; t: number};

const Head: React.FC<{title: string; tag: string; p: number; live?: boolean}> = ({title, tag, p, live}) => (
  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: clamp(p * 3)}}>
    <div style={{fontFamily: SANS, fontSize: 21, fontWeight: 600, letterSpacing: '-0.01em', color: C.paper, display: 'flex', alignItems: 'center', gap: 10}}>
      {live ? <span style={{width: 9, height: 9, borderRadius: 9, background: C.signal, display: 'inline-block'}} /> : null}
      {title}
    </div>
    <div style={{fontFamily: MONO, fontSize: 12, letterSpacing: '0.16em', color: C.faint}}>{tag}</div>
  </div>
);

const count = (v: number, p: number, dec = 0) =>
  (v * ease.expoOut(clamp(p))).toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec});

/* ── 01 Overview (the centre module, morphs from the website's button) ── */
export const Overview: React.FC<ModProps> = ({p, t}) => {
  const pts = Array.from({length: 48}, (_, i) => {
    const x = (i / 47) * 396;
    const y = 86 - (Math.sin(i * 0.33) * 14 + Math.sin(i * 0.11 + 1) * 18 + i * 0.9 + Math.sin(i * 1.7) * 4);
    return [x, y] as const;
  });
  const draw = ease.p3Out(clamp((p - 0.15) / 0.85));
  const n = Math.max(2, Math.round(draw * pts.length));
  const d = pts.slice(0, n).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const area = d + `L${pts[n - 1][0].toFixed(1)},120L0,120Z`;
  const kp = clamp((p - 0.1) / 0.6);
  return (
    <div style={{padding: '26px 30px', display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box'}}>
      <Head title="Operations overview" tag="LIVE" p={p} live />
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', marginTop: 26, gap: 14}}>
        {[
          ['ORDERS TODAY', count(12480, kp), ''],
          ['ON TIME', count(98.2, kp, 1), '%'],
          ['LEAD TIME', count(2.4, kp, 1), ' d'],
        ].map(([k, v, u]) => (
          <div key={k}>
            <div style={{fontFamily: MONO, fontSize: 11, letterSpacing: '0.16em', color: C.faint}}>{k}</div>
            <div style={{fontFamily: SANS, fontSize: 36, fontWeight: 500, letterSpacing: '-0.03em', color: C.paper, marginTop: 6, fontVariantNumeric: 'tabular-nums'}}>
              {v}
              <span style={{fontSize: 18, color: C.dim}}>{u}</span>
            </div>
          </div>
        ))}
      </div>
      <svg width={396} height={124} style={{marginTop: 'auto', overflow: 'visible'}}>
        {[30, 60, 90].map((y) => (
          <line key={y} x1={0} x2={396} y1={y} y2={y} stroke={C.line} strokeWidth={1} />
        ))}
        <path d={area} fill="rgba(243,242,238,.07)" />
        <path d={d} fill="none" stroke={C.paper} strokeWidth={2} strokeLinejoin="round" />
        <circle cx={pts[n - 1][0]} cy={pts[n - 1][1]} r={4.5} fill={C.paper} opacity={draw > 0.05 ? 1 : 0} />
        <circle cx={pts[n - 1][0]} cy={pts[n - 1][1]} r={4.5 + (t % 20) * 0.7} fill="none" stroke={C.paper} opacity={draw > 0.98 ? 0.5 * (1 - (t % 20) / 20) : 0} />
      </svg>
    </div>
  );
};

/* ── 02 Revenue ── */
export const Revenue: React.FC<ModProps> = ({p}) => {
  const vals = [42, 48, 45, 56, 61, 58, 66, 72, 69, 78, 84, 92];
  return (
    <div style={{padding: '26px 30px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column'}}>
      <Head title="Revenue" tag="FY · M" p={p} />
      <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 500, letterSpacing: '-0.03em', color: C.paper, marginTop: 14}}>
        +{count(18.4, clamp(p / 0.7), 1)}
        <span style={{fontSize: 20, color: C.dim}}>% YoY</span>
      </div>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 9, height: 150, marginTop: 'auto'}}>
        {vals.map((v, i) => {
          const g = ease.expoOut(clamp((p - 0.12 - i * 0.035) / 0.4));
          return <div key={i} style={{flex: 1, height: `${v * g}%`, background: i === 11 ? C.paper : 'rgba(243,242,238,.22)', borderRadius: 3}} />;
        })}
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 11, color: C.faint, marginTop: 10, letterSpacing: '0.1em'}}>
        <span>JAN</span>
        <span>JUN</span>
        <span>DEC</span>
      </div>
    </div>
  );
};

/* ── 03 Inventory ── */
export const Inventory: React.FC<ModProps> = ({p}) => {
  const rows: Array<[string, string, string, number]> = [
    ['SKU-1042', 'Linen throw', '1,204', 0],
    ['SKU-2210', 'Stone tray', '86', 1],
    ['SKU-0318', 'Oak stool', '412', 0],
    ['SKU-7781', 'Clay vessel', '12', 2],
    ['SKU-5506', 'Wool rug', '233', 0],
  ];
  const st = ['IN STOCK', 'LOW', 'REORDER'];
  return (
    <div style={{padding: '26px 30px', height: '100%', boxSizing: 'border-box'}}>
      <Head title="Inventory" tag="5 / 2,318" p={p} />
      <div style={{marginTop: 18}}>
        {rows.map(([sku, name, qty, s], i) => {
          const r = ease.expoOut(clamp((p - 0.15 - i * 0.08) / 0.4));
          return (
            <div
              key={sku}
              style={{
                display: 'grid',
                gridTemplateColumns: '92px 1fr 56px 84px',
                alignItems: 'center',
                height: 49,
                borderTop: `1px solid ${C.line}`,
                opacity: r,
                transform: `translateY(${(1 - r) * 16}px)`,
              }}
            >
              <span style={{fontFamily: MONO, fontSize: 12, color: C.faint}}>{sku}</span>
              <span style={{fontFamily: SANS, fontSize: 17, color: C.paper}}>{name}</span>
              <span style={{fontFamily: MONO, fontSize: 14, color: C.dim, textAlign: 'right', paddingRight: 10}}>{qty}</span>
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 10,
                  letterSpacing: '0.12em',
                  textAlign: 'center',
                  padding: '5px 0',
                  borderRadius: 20,
                  color: s === 0 ? C.dim : C.paper,
                  border: `1px solid ${s === 2 ? C.paper : 'rgba(243,242,238,.2)'}`,
                  background: s === 2 ? 'rgba(243,242,238,.1)' : 'transparent',
                }}
              >
                {st[s]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ── 04 Pipeline (kanban) ── */
export const Pipeline: React.FC<ModProps> = ({p, t}) => {
  const cols: Array<[string, number[]]> = [
    ['LEAD', [0.8, 0.55, 0.7]],
    ['QUALIFIED', [0.65, 0.9]],
    ['PROPOSAL', [0.75, 0.5]],
    ['WON', [0.6]],
  ];
  // one card travels from PROPOSAL to WON
  const mv = ease.p4InOut(clamp((t - 26) / 16));
  return (
    <div style={{padding: '26px 30px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column'}}>
      <Head title="Pipeline" tag="Q3 · 24 OPEN" p={p} />
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 18, flex: 1, position: 'relative'}}>
        {cols.map(([name, cards], ci) => (
          <div key={name} style={{borderTop: `1px solid ${C.line}`, paddingTop: 12}}>
            <div style={{fontFamily: MONO, fontSize: 11, letterSpacing: '0.16em', color: C.faint, display: 'flex', justifyContent: 'space-between'}}>
              <span>{name}</span>
              <span>{cards.length + (ci === 3 ? Math.round(mv) : ci === 2 ? -Math.round(mv) : 0)}</span>
            </div>
            {cards.map((w, i) => {
              const r = ease.expoOut(clamp((p - 0.15 - (ci * 3 + i) * 0.04) / 0.4));
              return (
                <div key={i} style={{marginTop: 10, background: 'rgba(243,242,238,.05)', border: `1px solid ${C.line}`, borderRadius: 8, padding: '11px 12px', opacity: r, transform: `translateY(${(1 - r) * 14}px)`}}>
                  <div style={{height: 7, width: `${w * 100}%`, background: 'rgba(243,242,238,.55)', borderRadius: 4}} />
                  <div style={{height: 6, width: `${w * 60}%`, background: 'rgba(243,242,238,.18)', borderRadius: 4, marginTop: 7}} />
                </div>
              );
            })}
          </div>
        ))}
        {/* travelling card */}
        <div
          style={{
            position: 'absolute',
            top: 30 + 2 * 46 + mix(0, -46 + 46, mv),
            left: `calc(${mix(50, 75, mv)}% + ${mix(4, 11, mv)}px)`,
            width: 'calc(25% - 11px)',
            background: '#26262a',
            border: `1px solid rgba(243,242,238,${0.15 + 0.4 * Math.sin(mv * Math.PI)})`,
            borderRadius: 8,
            padding: '11px 12px',
            boxSizing: 'border-box',
            opacity: clamp((t - 18) / 6),
            transform: `translateY(${-10 * Math.sin(mv * Math.PI)}px) rotate(${-2 * Math.sin(mv * Math.PI)}deg)`,
            boxShadow: `0 ${16 * Math.sin(mv * Math.PI)}px 30px rgba(0,0,0,.45)`,
          }}
        >
          <div style={{height: 7, width: '72%', background: C.paper, borderRadius: 4}} />
          <div style={{height: 6, width: '40%', background: 'rgba(243,242,238,.3)', borderRadius: 4, marginTop: 7}} />
        </div>
      </div>
    </div>
  );
};

/* ── 05 Logistics (route network over contour ground) ── */
const NODES: Array<[number, number]> = [
  [40, 150], [150, 60], [250, 170], [360, 90], [470, 190], [560, 70], [610, 160],
];
const ROUTES: Array<[number, number]> = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [1, 3], [2, 4], [4, 6]];
export const Logistics: React.FC<ModProps> = ({p, t}) => (
  <div style={{padding: '26px 30px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column'}}>
    <Head title="Logistics" tag="38 ROUTES ACTIVE" p={p} />
    <svg width={650} height={230} style={{marginTop: 'auto', overflow: 'visible'}}>
      {Array.from({length: 7}, (_, i) => (
        <path
          key={i}
          d={`M-10,${40 + i * 30} C150,${10 + i * 32} 300,${80 + i * 22} 660,${30 + i * 30}`}
          fill="none"
          stroke="rgba(243,242,238,.06)"
          strokeWidth={1}
        />
      ))}
      {ROUTES.map(([a, b], i) => {
        const [x1, y1] = NODES[a];
        const [x2, y2] = NODES[b];
        const len = Math.hypot(x2 - x1, y2 - y1);
        const r = clamp((p - 0.2 - i * 0.04) / 0.35);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(243,242,238,.35)" strokeWidth={1.5} strokeDasharray={len} strokeDashoffset={len * (1 - r)} />;
      })}
      {ROUTES.slice(0, 6).map(([a, b], i) => {
        const q = ((t * 0.035 + i * 0.37) % 1 + 1) % 1;
        const [x1, y1] = NODES[a];
        const [x2, y2] = NODES[b];
        return <circle key={i} cx={mix(x1, x2, q)} cy={mix(y1, y2, q)} r={3} fill={C.paper} opacity={p > 0.7 ? 1 : 0} />;
      })}
      {NODES.map(([x, y], i) => {
        const r = ease.backOut(clamp((p - 0.1 - i * 0.05) / 0.3));
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${r})`}>
            <circle r={9} fill={C.card} stroke={C.paper} strokeWidth={1.5} />
            <circle r={3} fill={C.paper} />
          </g>
        );
      })}
    </svg>
  </div>
);

/* ── 06 Automation (workflow) ── */
export const Automation: React.FC<ModProps> = ({p, t}) => {
  const steps = ['Order placed', 'Validate', 'Sync ERP', 'Notify'];
  return (
    <div style={{padding: '26px 30px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column'}}>
      <Head title="Automation" tag="FLOW 07" p={p} />
      <div style={{display: 'flex', flexDirection: 'column', gap: 11, marginTop: 20}}>
        {steps.map((s, i) => {
          const r = ease.expoOut(clamp((p - 0.15 - i * 0.1) / 0.35));
          const done = t > 14 + i * 7;
          return (
            <div key={s} style={{display: 'flex', alignItems: 'center', gap: 14, opacity: r, transform: `translateX(${(1 - r) * -18}px)`}}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  border: `1.5px solid ${done ? C.paper : 'rgba(243,242,238,.25)'}`,
                  background: done ? C.paper : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: C.card,
                  fontFamily: MONO,
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                {done ? '✓' : ''}
              </div>
              <div style={{fontFamily: SANS, fontSize: 19, color: done ? C.paper : C.dim, flex: 1}}>{s}</div>
              <div style={{fontFamily: MONO, fontSize: 11, color: C.faint, letterSpacing: '0.1em'}}>{done ? `${(0.12 + i * 0.07).toFixed(2)} s` : '—'}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ── 07 Access ── */
export const Access: React.FC<ModProps> = ({p}) => {
  const people: Array<[string, string]> = [
    ['OP', 'Operations'],
    ['FN', 'Finance'],
    ['SL', 'Sales'],
    ['IT', 'Admin'],
  ];
  return (
    <div style={{padding: '26px 30px', height: '100%', boxSizing: 'border-box'}}>
      <Head title="Access & roles" tag="RBAC" p={p} />
      <div style={{marginTop: 16}}>
        {people.map(([ini, role], i) => {
          const r = ease.expoOut(clamp((p - 0.15 - i * 0.08) / 0.4));
          return (
            <div key={ini} style={{display: 'flex', alignItems: 'center', gap: 14, height: 56, borderTop: `1px solid ${C.line}`, opacity: r}}>
              <div style={{width: 34, height: 34, borderRadius: 34, background: `rgba(243,242,238,${0.12 + i * 0.05})`, fontFamily: MONO, fontSize: 12, color: C.paper, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{ini}</div>
              <div style={{fontFamily: SANS, fontSize: 18, color: C.paper, flex: 1}}>{role}</div>
              <div style={{width: 40, height: 22, borderRadius: 22, background: i === 3 ? C.paper : 'rgba(243,242,238,.15)', position: 'relative'}}>
                <div style={{position: 'absolute', top: 3, left: i === 3 ? 21 : 3, width: 16, height: 16, borderRadius: 16, background: i === 3 ? C.card : C.dim}} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ── 08 Integrations / API ── */
export const Api: React.FC<ModProps> = ({p, t}) => {
  const eps: Array<[string, string, number]> = [
    ['GET', '/orders', 42],
    ['POST', '/invoices', 61],
    ['GET', '/stock', 38],
    ['HOOK', 'erp.sync', 120],
  ];
  return (
    <div style={{padding: '26px 30px', height: '100%', boxSizing: 'border-box'}}>
      <Head title="Integrations" tag="99.98% UP" p={p} />
      <div style={{marginTop: 16}}>
        {eps.map(([m, path, ms], i) => {
          const r = ease.expoOut(clamp((p - 0.15 - i * 0.08) / 0.4));
          const jitter = ms + Math.round(6 * Math.sin(t * 0.7 + i * 2));
          return (
            <div key={path} style={{display: 'grid', gridTemplateColumns: '58px 1fr 120px 54px', alignItems: 'center', height: 56, borderTop: `1px solid ${C.line}`, opacity: r}}>
              <span style={{fontFamily: MONO, fontSize: 11, letterSpacing: '0.1em', color: C.faint}}>{m}</span>
              <span style={{fontFamily: MONO, fontSize: 15, color: C.paper}}>{path}</span>
              <div style={{height: 4, background: 'rgba(243,242,238,.1)', borderRadius: 4, marginRight: 12}}>
                <div style={{height: 4, width: `${(jitter / 140) * 100 * r}%`, background: C.paper, borderRadius: 4}} />
              </div>
              <span style={{fontFamily: MONO, fontSize: 12, color: C.dim, textAlign: 'right'}}>{p > 0.5 ? `${jitter}ms` : ''}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
