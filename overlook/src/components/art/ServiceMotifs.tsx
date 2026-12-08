"use client";

import { useI18n } from "@/lib/i18n";

/**
 * Dibujos técnicos de las cinco disciplinas.
 * Convenciones: [data-draw] se traza, [data-pop] aparece, [data-rise] sube, .live-* se anima en bucle
 * solo mientras la composición está en pantalla (clase .is-live en un ancestro).
 */

/** Redondeo fijo: servidor y cliente deben producir exactamente los mismos atributos. */
const r2 = (n: number) => Math.round(n * 100) / 100;

const mono = { fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em" } as const;

function Cross({ x, y, size = 5 }: { x: number; y: number; size?: number }) {
  return <path d={`M${x - size} ${y}H${x + size}M${x} ${y - size}V${y + size}`} />;
}

/** 01 — Estrategia: del punto actual al objetivo, eligiendo el camino entre varios posibles. */
export function RouteMotif() {
  const { t } = useI18n();
  const [today, diagnosis, positioning, roadmap] = t.art.route;
  const nodes = [
    { x: 168, y: 318, label: diagnosis },
    { x: 262, y: 236, label: positioning },
    { x: 340, y: 152, label: roadmap },
  ];
  return (
    <svg viewBox="0 0 480 480" className="h-full w-full" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth="1" fill="none" opacity="0.13">
        {Array.from({ length: 11 }, (_, i) => (
          <path key={`v${i}`} d={`M${i * 48} 0V480`} />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <path key={`h${i}`} d={`M0 ${i * 48}H480`} />
        ))}
      </g>
      <g stroke="currentColor" strokeWidth="1" fill="none" opacity="0.45">
        {[96, 192, 288, 384].flatMap((x) => [96, 192, 288, 384].map((y) => <Cross key={`${x}-${y}`} x={x} y={y} />))}
      </g>
      <g stroke="currentColor" strokeWidth="1" fill="none" strokeDasharray="3 5" opacity="0.35">
        <path data-draw d="M64 392C110 300 90 210 150 150S260 70 300 50" />
        <path data-draw d="M64 392C170 410 280 380 330 320S420 200 412 84" />
      </g>
      <path data-draw d="M64 392C104 362 136 340 168 318S228 262 262 236S312 182 340 152S388 104 412 84" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <g data-pop>
        <circle cx="64" cy="392" r="5" fill="currentColor" />
        <text x="76" y="410" style={mono} fill="currentColor">
          {today}
        </text>
      </g>
      {nodes.map((node) => (
        <g key={node.label} data-pop>
          <circle cx={node.x} cy={node.y} r="4.5" fill="var(--color-paper)" stroke="currentColor" strokeWidth="1.4" />
          <text x={node.x + 12} y={node.y + 16} style={mono} fill="currentColor">
            {node.label.toUpperCase()}
          </text>
        </g>
      ))}
      <g data-pop stroke="var(--color-signal)" fill="none" strokeWidth="1.4">
        <circle cx="412" cy="84" r="16" />
        <circle cx="412" cy="84" r="4" fill="var(--color-signal)" />
        <path d="M412 58V70M412 98V110M386 84H398M426 84H438" />
      </g>
    </svg>
  );
}

/** 02 — Marketing: lectura del mercado; un punto entre muchos es el elegido. */
export function SignalMotif() {
  const { t } = useI18n();
  const [content, video, social, reports] = t.art.signal;
  const blips = Array.from({ length: 34 }, (_, i) => {
    const a = (i * 137.5 * Math.PI) / 180;
    const r = 40 + ((i * 53) % 170);
    return { x: r2(240 + Math.cos(a) * r), y: r2(240 + Math.sin(a) * r) };
  });
  const labels = [
    { x: 240, y: 22, text: content, anchor: "middle" },
    { x: 466, y: 244, text: video, anchor: "end" },
    { x: 240, y: 470, text: social, anchor: "middle" },
    { x: 14, y: 244, text: reports, anchor: "start" },
  ] as const;
  return (
    <svg viewBox="0 0 480 480" className="h-full w-full" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="0" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      <g stroke="currentColor" fill="none" strokeWidth="1">
        {[56, 112, 168].map((r) => (
          <circle key={r} data-draw cx="240" cy="240" r={r} opacity="0.22" />
        ))}
        <circle data-draw cx="240" cy="240" r="206" opacity="0.5" />
        <path d="M240 34V446M34 240H446" opacity="0.14" />
        {Array.from({ length: 72 }, (_, i) => {
          const a = (i * 5 * Math.PI) / 180;
          const long = i % 6 === 0;
          const r1 = 206;
          const rr = long ? 192 : 200;
          return (
            <path
              key={i}
              d={`M${r2(240 + Math.cos(a) * r1)} ${r2(240 + Math.sin(a) * r1)}L${r2(240 + Math.cos(a) * rr)} ${r2(240 + Math.sin(a) * rr)}`}
              opacity={long ? 0.6 : 0.3}
            />
          );
        })}
      </g>
      <g className="live-spin" style={{ transformOrigin: "240px 240px" }}>
        <path d="M240 240L446 240A206 206 0 0 0 418 136Z" fill="url(#sweep)" />
        <path d="M240 240L446 240" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      </g>
      <g fill="currentColor">
        {blips.map((b, i) => (
          <circle key={i} data-pop cx={b.x} cy={b.y} r={i % 5 === 0 ? 2.6 : 1.8} opacity={0.55} />
        ))}
      </g>
      <g data-pop>
        <circle className="live-ping" cx="338" cy="168" r="18" fill="none" stroke="var(--color-signal)" strokeWidth="1.2" style={{ transformOrigin: "338px 168px" }} />
        <circle cx="338" cy="168" r="5" fill="var(--color-signal)" />
      </g>
      <circle cx="240" cy="240" r="3" fill="currentColor" />
      {labels.map((label) => (
        <text key={label.text} x={label.x} y={label.y} textAnchor={label.anchor} style={mono} fill="currentColor" opacity="0.7">
          {label.text}
        </text>
      ))}
    </svg>
  );
}

/** 03 — Branding: la construcción geométrica de una marca (la propia: el punto sobre el horizonte). */
export function ConstructionMotif() {
  return (
    <svg viewBox="0 0 480 480" className="h-full w-full" aria-hidden="true" focusable="false">
      <g stroke="currentColor" fill="none" strokeWidth="1">
        <rect data-draw x="80" y="80" width="320" height="320" opacity="0.3" />
        <path data-draw d="M80 80L400 400M400 80L80 400" opacity="0.18" />
        <path data-draw d="M240 30V450M30 240H450" opacity="0.18" strokeDasharray="2 6" />
        <circle data-draw cx="240" cy="240" r="160" opacity="0.32" />
        <circle data-draw cx="240" cy="240" r="98.9" opacity="0.26" />
        <circle data-draw cx="240" cy="190" r="61.1" opacity="0.26" />
        <circle data-draw cx="240" cy="190" r="37.8" opacity="0.4" />
        <path data-draw d="M80 296H400" opacity="0.34" />
      </g>
      <g style={mono} fill="currentColor" opacity="0.65">
        <text x="406" y="300">h</text>
        <text x="300" y="138">φ</text>
        <text x="84" y="74">1 : 1,618</text>
        <text x="330" y="420">r = 160</text>
      </g>
      <g data-mark>
        <path d="M112 296H368" stroke="currentColor" strokeWidth="9" />
        <circle cx="240" cy="190" r="37.8" fill="var(--color-signal)" />
      </g>
    </svg>
  );
}

/** 04 — Web: una retícula que se ensambla y convierte. */
export function WireframeMotif() {
  return (
    <svg viewBox="0 0 640 400" className="h-full w-full" aria-hidden="true" focusable="false">
      <g stroke="currentColor" fill="none" strokeWidth="1">
        <rect data-draw x="1" y="1" width="638" height="398" rx="6" opacity="0.5" />
        <path data-draw d="M1 30H639" opacity="0.35" />
      </g>
      <g fill="currentColor" opacity="0.4">
        <circle cx="18" cy="15.5" r="3.5" />
        <circle cx="31" cy="15.5" r="3.5" />
        <circle cx="44" cy="15.5" r="3.5" />
      </g>
      <g fill="currentColor">
        <g data-rise>
          <rect x="28" y="50" width="62" height="8" opacity="0.85" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={392 + i * 46} y="52" width="34" height="4" opacity="0.35" />
          ))}
        </g>
        <rect data-rise x="28" y="92" width="300" height="26" opacity="0.9" />
        <rect data-rise x="28" y="126" width="240" height="26" opacity="0.9" />
        <rect data-rise x="28" y="168" width="200" height="5" opacity="0.3" />
        <rect data-rise x="28" y="180" width="170" height="5" opacity="0.3" />
        <g data-rise>
          <rect data-cta x="28" y="204" width="116" height="30" rx="15" className="wire-cta" />
        </g>
        <g data-rise opacity="0.9">
          <rect x="356" y="88" width="256" height="148" fill="none" stroke="currentColor" opacity="0.4" />
          <path d="M356 88L612 236M612 88L356 236" stroke="currentColor" opacity="0.18" />
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i} data-rise>
            <rect x={28 + i * 200} y="268" width="184" height="104" fill="none" stroke="currentColor" opacity="0.35" />
            <rect x={44 + i * 200} y="286" width="70" height="6" opacity="0.6" />
            <rect x={44 + i * 200} y="302" width="140" height="4" opacity="0.25" />
            <rect x={44 + i * 200} y="312" width="120" height="4" opacity="0.25" />
          </g>
        ))}
      </g>
      <g data-cursor>
        <path d="M0 0L0 19L5 14.5L8.6 22L11.6 20.6L8 13.3L14.5 13.3Z" fill="var(--color-ink)" stroke="var(--color-paper)" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/** 05 — Sistemas: cinco áreas de la operación conectadas a un solo núcleo. */
export function NetworkMotif() {
  const { t } = useI18n();
  const modules = t.art.network;
  const nodes = modules.map((label, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return { label, x: r2(240 + Math.cos(a) * 172), y: r2(244 + Math.sin(a) * 166) };
  });
  return (
    <svg viewBox="0 0 480 480" className="h-full w-full" aria-hidden="true" focusable="false">
      <circle data-draw cx="240" cy="244" r="214" fill="none" stroke="currentColor" strokeDasharray="2 6" opacity="0.3" />
      <g stroke="currentColor" fill="none">
        {nodes.map((node) => (
          <g key={node.label}>
            <path data-draw d={`M${node.x.toFixed(1)} ${node.y.toFixed(1)}L240 244`} opacity="0.35" />
            <path className="live-flow" d={`M${node.x.toFixed(1)} ${node.y.toFixed(1)}L240 244`} stroke="var(--color-signal)" strokeWidth="2" strokeDasharray="3 60" />
          </g>
        ))}
      </g>
      {nodes.map((node) => (
        <g key={node.label} data-pop>
          <rect x={r2(node.x - 52)} y={r2(node.y - 16)} width="104" height="32" fill="var(--color-paper)" stroke="currentColor" />
          <text x={node.x} y={r2(node.y + 3.5)} textAnchor="middle" style={mono} fill="currentColor">
            {node.label.toUpperCase()}
          </text>
        </g>
      ))}
      <g data-pop>
        <rect x="196" y="200" width="88" height="88" fill="var(--color-ink)" />
        <rect x="204" y="208" width="72" height="72" fill="none" stroke="var(--color-paper)" opacity="0.3" />
        <circle cx="240" cy="244" r="5" fill="var(--color-signal)" />
      </g>
    </svg>
  );
}
