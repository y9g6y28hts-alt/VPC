"use client";

import { useId } from "react";
import type { SectorKey } from "@/content/site";
import { useI18n } from "@/lib/i18n";
import type { Dictionary } from "@/content/i18n";

/**
 * Plantas aéreas esquemáticas: cada industria vista desde arriba.
 * Los trazos con [data-d] y pathLength=1 se dibujan al activarse la planta (CSS).
 */

const mono = { fontFamily: "var(--font-mono)", fontSize: 8.5, letterSpacing: "0.08em" } as const;
const D = { pathLength: 1, "data-d": "" } as const;
const ROUTE = "M36 350C120 350 150 320 230 266S330 214 360 214";

type PlanProps = { uid: string; animate: boolean; l: Dictionary["art"]["plans"] };

function Car({ x, y, rotate = 0, accent = false }: { x: number; y: number; rotate?: number; accent?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x="-10" y="-20" width="20" height="40" rx="5" fill={accent ? "var(--color-signal)" : "currentColor"} opacity={accent ? 1 : 0.82} />
      <rect x="-7" y="-9" width="14" height="9" rx="2" fill="var(--plan-bg)" opacity="0.55" />
    </g>
  );
}

function Automotor({ l }: PlanProps) {
  const bays = Array.from({ length: 10 }, (_, i) => 48 + i * 32);
  const parked = [0, 1, 3, 4, 6, 8, 9];
  const parkedB = [1, 2, 5, 6, 7];
  return (
    <>
      <rect {...D} x="24" y="24" width="352" height="352" />
      <rect {...D} x="44" y="44" width="312" height="104" strokeWidth="2" />
      <path {...D} d="M44 148H356" strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} {...D} d={`M${60 + i * 37} 148V140`} />
      ))}
      <Car x={110} y={96} rotate={90} />
      <Car x={200} y={96} rotate={90} />
      <Car x={290} y={96} rotate={90} />
      <path {...D} d="M48 196H352M48 336H352" />
      {bays.map((x) => (
        <g key={x}>
          <path {...D} d={`M${x} 196V244M${x} 288V336`} />
        </g>
      ))}
      <path {...D} d={`M${48 + 10 * 32} 196V244M${48 + 10 * 32} 288V336`} />
      {parked.map((i) => (
        <Car key={`a${i}`} x={64 + i * 32} y={220} />
      ))}
      {parkedB.map((i) => (
        <Car key={`b${i}`} x={64 + i * 32} y={312} accent={i === 5} />
      ))}
      <path d="M36 266H364" strokeDasharray="6 6" opacity="0.5" />
      <path d="M352 266l-8-5v10z" fill="currentColor" stroke="none" />
      <text x="48" y="40" style={mono} fill="currentColor">{l.showroom}</text>
      <text x="48" y="190" style={mono} fill="currentColor">{l.stock}</text>
    </>
  );
}

function Agro({ uid, l }: PlanProps) {
  return (
    <>
      <defs>
        {[
          ["rowsA", 0],
          ["rowsB", 90],
          ["rowsC", 35],
          ["rowsD", -28],
        ].map(([id, angle]) => (
          <pattern key={id} id={`${uid}-${id}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
            <path d="M0 0V7" stroke="currentColor" strokeWidth="1" opacity="0.55" />
          </pattern>
        ))}
      </defs>
      <path {...D} d="M24 24H376V376H24Z" />
      <path {...D} d="M24 214C120 196 210 230 376 188" strokeWidth="5" opacity="0.25" />
      <path {...D} d="M24 214C120 196 210 230 376 188" />
      <path {...D} d="M30 30H196V196C150 190 90 196 30 205Z" fill={`url(#${uid}-rowsA)`} />
      <path {...D} d="M204 30H370V180C320 192 260 200 204 201Z" fill={`url(#${uid}-rowsB)`} />
      <path {...D} d="M30 222C90 214 150 212 196 222V370H30Z" fill={`url(#${uid}-rowsC)`} />
      <circle {...D} cx="300" cy="300" r="66" fill={`url(#${uid}-rowsD)`} />
      <circle {...D} cx="300" cy="300" r="44" />
      <circle {...D} cx="300" cy="300" r="22" />
      <path {...D} d="M300 300L352 260" strokeWidth="1.6" />
      <circle cx="224" cy="248" r="13" fill="var(--color-signal)" />
      <circle {...D} cx="252" cy="248" r="13" />
      <circle {...D} cx="238" cy="272" r="13" />
      <text x="214" y="228" style={mono} fill="currentColor">{l.storage}</text>
    </>
  );
}

function Logistica({ animate, l }: PlanProps) {
  const rows = [70, 110, 150];
  return (
    <>
      <rect {...D} x="24" y="24" width="352" height="352" />
      {rows.map((y, r) =>
        Array.from({ length: 6 }, (_, i) => (
          <rect key={`${r}-${i}`} {...D} x={48 + i * 44} y={y} width="38" height="28" fill="currentColor" fillOpacity={(i + r) % 3 === 0 ? 0.55 : 0.12} />
        )),
      )}
      <path {...D} d="M330 64V190" strokeWidth="2" />
      <path {...D} d="M330 64H362M330 190H362" />
      <rect {...D} x="44" y="230" width="140" height="70" />
      <path {...D} d="M44 250H184" />
      <text x="50" y="244" style={mono} fill="currentColor">{l.customs}</text>
      <path {...D} d="M184 266H230" strokeWidth="2.4" />
      <path {...D} d={ROUTE} />
      <path d={ROUTE} strokeDasharray="4 6" opacity="0.6" />
      <g transform={animate ? undefined : "translate(230 266) rotate(-34)"}>
        <rect x="-11" y="-6" width="22" height="12" rx="2" fill="var(--color-signal)" stroke="none" />
        {animate && <animateMotion dur="7s" repeatCount="indefinite" path={ROUTE} rotate="auto" />}
      </g>
      <text x="48" y="60" style={mono} fill="currentColor">{l.yard}</text>
      <text x="270" y="344" style={mono} fill="currentColor">{l.transit}</text>
    </>
  );
}

function RealEstate({ l }: PlanProps) {
  const lots: { d: string; n: string; accent?: boolean }[] = [];
  for (let i = 0; i < 6; i++) {
    const x = 44 + i * 52;
    lots.push({ d: `M${x} 44H${x + 48}V124H${x}Z`, n: String(i + 1).padStart(2, "0") });
    lots.push({ d: `M${x} 180H${x + 48}V246H${x}Z`, n: String(i + 7).padStart(2, "0"), accent: i === 3 });
  }
  return (
    <>
      <rect {...D} x="24" y="24" width="352" height="352" />
      <path {...D} d="M24 152H376" strokeWidth="18" opacity="0.08" />
      <path {...D} d="M24 143H376M24 161H376" />
      {lots.map((lot) => (
        <g key={lot.n}>
          <path {...D} d={lot.d} fill={lot.accent ? "var(--color-signal)" : "none"} fillOpacity={lot.accent ? 0.85 : 0} />
        </g>
      ))}
      {lots.map((lot) => {
        const match = /M(\d+) (\d+)/.exec(lot.d)!;
        return (
          <text key={`t${lot.n}`} x={+match[1] + 6} y={+match[2] + 14} style={mono} fill="currentColor" opacity="0.7">
            {lot.n}
          </text>
        );
      })}
      <path {...D} d="M24 300C120 280 200 330 376 290" />
      <path {...D} d="M24 318C120 298 200 348 376 308" />
      <circle {...D} cx="300" cy="350" r="20" />
      <circle cx="300" cy="350" r="12" fill="currentColor" opacity="0.15" />
      <text x="44" y="276" style={mono} fill="currentColor">{l.lots}</text>
    </>
  );
}

function Industria({ l }: PlanProps) {
  return (
    <>
      <rect {...D} x="24" y="24" width="352" height="352" strokeWidth="3" />
      <path {...D} d="M24 160H220M220 24V250M220 250H376M120 160V376M300 250V376" strokeWidth="2" />
      <path {...D} d="M60 60H190V74H60ZM60 74V130H74V74" />
      <path className="plan-flow" d="M67 70H186M67 70V128" stroke="var(--color-signal)" strokeWidth="2" strokeDasharray="3 9" />
      {[
        [270, 80],
        [330, 80],
        [270, 150],
        [330, 150],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle {...D} cx={x} cy={y} r="20" />
          <path {...D} d={`M${x - 13} ${y}H${x + 13}M${x} ${y - 13}V${y + 13}`} />
        </g>
      ))}
      <rect {...D} x="44" y="190" width="56" height="160" />
      <rect {...D} x="140" y="190" width="56" height="160" />
      <rect x="240" y="276" width="40" height="40" fill="currentColor" opacity="0.85" />
      <circle cx="338" cy="314" r="7" fill="var(--color-signal)" />
      <circle className="plan-ping" cx="338" cy="314" r="7" fill="none" stroke="var(--color-signal)" />
      <text x="232" y="44" style={mono} fill="currentColor">{l.hvac}</text>
      <text x="44" y="182" style={mono} fill="currentColor">{l.distribution}</text>
      <text x="232" y="268" style={mono} fill="currentColor">{l.control}</text>
    </>
  );
}

const PLANS: Record<SectorKey, (props: PlanProps) => React.JSX.Element> = {
  automotor: Automotor,
  agro: Agro,
  logistica: Logistica,
  realestate: RealEstate,
  industria: Industria,
};

export function AerialPlan({
  sector,
  active,
  motion = true,
  className = "",
}: {
  sector: SectorKey;
  active: boolean;
  motion?: boolean;
  className?: string;
}) {
  const Plan = PLANS[sector];
  const { t } = useI18n();
  const uid = `plan${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      viewBox="0 0 400 400"
      className={`plan ${active ? "is-active" : ""} ${className}`}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <Plan uid={uid} animate={active && motion} l={t.art.plans} />
      <g className="plan-scan">
        <rect x="24" y="0" width="352" height="1.5" fill="var(--color-signal)" stroke="none" opacity="0.7" />
      </g>
      <g stroke="none" fill="currentColor">
        <path d="M388 12l-5 12h10z" />
        <text x="388" y="36" textAnchor="middle" style={mono}>
          N
        </text>
      </g>
    </svg>
  );
}
