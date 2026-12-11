import { CORE, CORRIDOR, PLATE, coreParts, typologyWalls, type Door, type Furniture, type Glazing, type Typology, type UnitSlot } from "@/concept/model";

/**
 * Dibujo arquitectónico en SVG del modelo conceptual (unidades: metros).
 * Componentes puros (sin estado): se renderizan en el servidor.
 */

const EXT_T = 0.2;
const INT_T = 0.1;

const roomFill: Record<string, string> = {
  living: "var(--plan-wood)",
  kitchen: "var(--plan-wood)",
  bedroom: "var(--plan-wood)",
  hall: "var(--plan-wood)",
  closet: "var(--plan-wood)",
  bath: "var(--plan-stone)",
  balcony: "var(--plan-deck)",
};

function DoorSymbol({ d }: { d: Door }) {
  const w = d.to - d.from;
  const hx = d.hinge === "from" ? d.from : d.to;
  const dir = d.hinge === "from" ? 1 : -1;
  // puntos en coordenadas de plano (x, y)
  const H = d.axis === "h" ? [hx, d.at] : [d.at, hx];
  const closed = d.axis === "h" ? [hx + dir * w, d.at] : [d.at, hx + dir * w];
  const open = d.axis === "h" ? [hx, d.at + d.swing * w] : [d.at + d.swing * w, hx];
  const cross = (closed[0]! - H[0]!) * (open[1]! - H[1]!) - (closed[1]! - H[1]!) * (open[0]! - H[0]!);
  const sweep = cross > 0 ? 1 : 0;
  if (d.entry) {
    return (
      <g className="plan__door plan__door--entry">
        <line x1={H[0]} y1={H[1]} x2={closed[0]} y2={closed[1]} />
      </g>
    );
  }
  return (
    <g className="plan__door">
      <line x1={H[0]} y1={H[1]} x2={open[0]} y2={open[1]} />
      <path d={`M${closed[0]} ${closed[1]} A${w} ${w} 0 0 ${sweep} ${open[0]} ${open[1]}`} />
    </g>
  );
}

function GlazingSymbol({ g }: { g: Glazing }) {
  const len = g.to - g.from;
  const n = Math.max(1, Math.round(len / 1.45));
  const ticks = Array.from({ length: n + 1 }, (_, i) => g.from + (len / n) * i);
  const t = 0.07;
  if (g.axis === "h")
    return (
      <g className="plan__glass" data-sill={g.sill > 0 || undefined}>
        <rect x={g.from} y={g.at - t} width={len} height={t * 2} />
        <line x1={g.from} y1={g.at} x2={g.to} y2={g.at} />
        {ticks.map((x) => (
          <line key={x} className="plan__mullion" x1={x} y1={g.at - t} x2={x} y2={g.at + t} />
        ))}
      </g>
    );
  return (
    <g className="plan__glass" data-sill={g.sill > 0 || undefined}>
      <rect x={g.at - t} y={g.from} width={t * 2} height={len} />
      <line x1={g.at} y1={g.from} x2={g.at} y2={g.to} />
      {ticks.map((y) => (
        <line key={y} className="plan__mullion" x1={g.at - t} y1={y} x2={g.at + t} y2={y} />
      ))}
    </g>
  );
}

/** Símbolos de mobiliario en el marco local del mueble (frente hacia −y). */
function FurnitureSymbol({ f }: { f: Furniture }) {
  const tf = `translate(${f.x} ${f.y}) rotate(${f.rot})`;
  const R = (w: number, d: number, rx = 0.04, cls = "") => <rect className={cls} x={-w / 2} y={-d / 2} width={w} height={d} rx={rx} />;
  let body: React.ReactNode = null;
  switch (f.type) {
    case "sofa": {
      const w = f.w ?? 2.3;
      body = (
        <>
          {R(w, 0.95, 0.08)}
          <rect x={-w / 2 + 0.2} y={0.2} width={w - 0.4} height={0.24} rx={0.05} />
          <rect x={-w / 2} y={-0.47} width={0.2} height={0.95} rx={0.05} />
          <rect x={w / 2 - 0.2} y={-0.47} width={0.2} height={0.95} rx={0.05} />
        </>
      );
      break;
    }
    case "armchair":
      body = (
        <>
          {R(0.82, 0.82, 0.16)}
          <rect x={-0.39} y={0.21} width={0.78} height={0.18} rx={0.08} />
        </>
      );
      break;
    case "coffeeTable":
      body = <circle r={0.55} />;
      break;
    case "sideTable":
      body = <circle r={0.24} />;
      break;
    case "floorLamp":
      body = (
        <>
          <circle r={0.2} />
          <circle r={0.05} />
        </>
      );
      break;
    case "plant":
      body = (
        <>
          <circle r={0.32} className="plan__leaf" />
          <circle r={0.18} />
        </>
      );
      break;
    case "rug":
      body = R(f.w ?? 2.6, f.d ?? 1.8, 0.02, "plan__rug");
      break;
    case "dining": {
      const w = f.w ?? 1.9;
      const per = w >= 1.8 ? 3 : 2;
      body = (
        <>
          {Array.from({ length: per }, (_, i) => {
            const x = -w / 2 + (w / per) * (i + 0.5);
            return (
              <g key={i}>
                <rect x={x - 0.23} y={-0.475 - 0.35} width={0.46} height={0.46} rx={0.05} />
                <rect x={x - 0.23} y={0.475 - 0.11} width={0.46} height={0.46} rx={0.05} />
              </g>
            );
          })}
          {R(w, 0.95, 0.03, "plan__solid")}
        </>
      );
      break;
    }
    case "kitchenLine": {
      const w = f.w ?? 2;
      body = (
        <>
          {R(w, 0.62, 0.01)}
          <rect x={-w * 0.22 - 0.24} y={-0.2} width={0.48} height={0.36} rx={0.04} />
          {[-0.12, 0.12].map((dx) => [-0.08, 0.1].map((dy) => <circle key={`${dx}${dy}`} cx={w * 0.18 + dx} cy={dy} r={0.08} />))}
        </>
      );
      break;
    }
    case "island": {
      const w = f.w ?? 1.8;
      const d = f.d ?? 0.9;
      const n = Math.max(2, Math.floor(w / 0.6));
      body = (
        <>
          {R(w, d, 0.02, "plan__solid")}
          {Array.from({ length: n }, (_, i) => (
            <circle key={i} cx={-w / 2 + (w / n) * (i + 0.5)} cy={-d / 2 - 0.36} r={0.19} />
          ))}
        </>
      );
      break;
    }
    case "bed": {
      const w = f.w ?? 1.6;
      const L = 2.1;
      body = (
        <>
          {R(w, L, 0.04)}
          <rect x={-w / 2} y={-L / 2} width={w} height={L * 0.62} rx={0.03} />
          {(w > 1.5 ? [-w / 4, w / 4] : [0]).map((x) => (
            <rect key={x} x={x - (w > 1.5 ? w / 4 - 0.08 : w / 2 - 0.1)} y={L / 2 - 0.5} width={w > 1.5 ? w / 2 - 0.16 : w - 0.2} height={0.38} rx={0.08} />
          ))}
          <rect x={-w / 2 - 0.25} y={L / 2} width={w + 0.5} height={0.1} rx={0.02} className="plan__solid" />
        </>
      );
      break;
    }
    case "nightstand":
      body = R(0.5, 0.4, 0.02);
      break;
    case "wardrobe": {
      const w = f.w ?? 1.8;
      body = (
        <>
          {R(w, 0.6, 0.01)}
          <line x1={-w / 2} y1={-0.3} x2={w / 2} y2={0.3} className="plan__thin" />
        </>
      );
      break;
    }
    case "desk": {
      const w = f.w ?? 1.2;
      body = (
        <>
          {R(w, 0.55, 0.02)}
          <circle cx={0} cy={-0.55} r={0.22} />
        </>
      );
      break;
    }
    case "console":
      body = R(f.w ?? 1.1, 0.35, 0.02);
      break;
    case "toilet":
      body = (
        <>
          <rect x={-0.22} y={0.18} width={0.44} height={0.12} rx={0.02} />
          <ellipse cx={0} cy={-0.04} rx={0.18} ry={0.26} />
        </>
      );
      break;
    case "vanity": {
      const w = f.w ?? 1;
      body = (
        <>
          {R(w, 0.5, 0.02)}
          <ellipse cx={-w / 2 + 0.32} cy={-0.02} rx={0.17} ry={0.13} />
        </>
      );
      break;
    }
    case "shower": {
      const w = f.w ?? 1.1;
      const d = f.d ?? 1;
      body = (
        <>
          {R(w, d, 0.01)}
          <line x1={-w / 2} y1={-d / 2} x2={w / 2} y2={d / 2} className="plan__thin" />
          <line x1={w / 2} y1={-d / 2} x2={-w / 2} y2={d / 2} className="plan__thin" />
        </>
      );
      break;
    }
    case "bathtub": {
      const w = f.w ?? 1.7;
      const d = f.d ?? 0.75;
      body = (
        <>
          {R(w, d, 0.12)}
          {R(w - 0.16, d - 0.16, 0.1)}
        </>
      );
      break;
    }
    case "lounger":
      body = (
        <>
          {R(0.66, 0.72, 0.05)}
          <rect x={-0.31} y={0.2} width={0.62} height={0.12} rx={0.04} />
        </>
      );
      break;
    case "planter":
      body = (
        <>
          {R(f.w ?? 1, 0.42, 0.02)}
          <circle cx={-0.2} cy={0} r={0.16} className="plan__leaf" />
          <circle cx={0.18} cy={0} r={0.14} className="plan__leaf" />
        </>
      );
      break;
    case "art":
      body = null;
      break;
  }
  if (!body) return null;
  return (
    <g className="plan__furniture" transform={tf}>
      {body}
    </g>
  );
}

export function UnitDrawing({ typology, furniture = true }: { typology: Typology; furniture?: boolean }) {
  const walls = typologyWalls(typology, { subtractDoors: true, subtractGlazing: true });
  return (
    <g className="plan__unit">
      {typology.rooms.map((r) => (
        <rect key={r.id} className={`plan__room plan__room--${r.kind}`} x={r.rect.x0} y={r.rect.y0} width={r.rect.x1 - r.rect.x0} height={r.rect.y1 - r.rect.y0} fill={roomFill[r.kind]} />
      ))}
      {furniture && typology.furniture.map((f, i) => <FurnitureSymbol key={i} f={f} />)}
      {walls.map((w, i) => {
        const t = w.exterior ? EXT_T : INT_T;
        return w.axis === "h" ? (
          <rect key={i} className="plan__wall" x={w.from - t / 2} y={w.at - t / 2} width={w.to - w.from + t} height={t} />
        ) : (
          <rect key={i} className="plan__wall" x={w.at - t / 2} y={w.from - t / 2} width={t} height={w.to - w.from + t} />
        );
      })}
      {typology.glazing.map((g, i) => (
        <GlazingSymbol key={i} g={g} />
      ))}
      {typology.doors.map((d, i) => (
        <DoorSymbol key={i} d={d} />
      ))}
      <BalconyRail typology={typology} />
    </g>
  );
}

function BalconyRail({ typology }: { typology: Typology }) {
  const b = typology.rooms.find((r) => r.kind === "balcony");
  if (!b) return null;
  const { x0, y0, x1 } = b.rect;
  return <path className="plan__rail" d={`M${x0} 0 V${y0} H${x1} V0`} />;
}

/** Núcleo, corredor y losa de la planta tipo conceptual. */
export function PlateDrawing() {
  const stairs = coreParts.stair;
  const steps = Array.from({ length: 15 }, (_, i) => stairs.y0 + 0.3 + i * 0.3);
  const midX = (stairs.x0 + stairs.x1) / 2;
  return (
    <g className="plan__plate">
      <rect className="plan__ledge" x={PLATE.x0 - 0.7} y={PLATE.y0 - 0.7} width={PLATE.x1 - PLATE.x0 + 1.4} height={PLATE.y1 - PLATE.y0 + 1.4} />
      <rect className="plan__corridor" x={CORRIDOR.x0} y={CORRIDOR.y0} width={CORRIDOR.x1 - CORRIDOR.x0} height={CORRIDOR.y1 - CORRIDOR.y0} />
      <rect className="plan__core" x={CORE.x0} y={CORE.y0} width={CORE.x1 - CORE.x0} height={CORE.y1 - CORE.y0} />
      <rect className="plan__core-room" x={coreParts.lobby.x0} y={coreParts.lobby.y0} width={coreParts.lobby.x1 - coreParts.lobby.x0} height={coreParts.lobby.y1 - coreParts.lobby.y0} />
      <g className="plan__stairs">
        <rect x={stairs.x0 + 0.15} y={stairs.y0 + 0.15} width={stairs.x1 - stairs.x0 - 0.3} height={stairs.y1 - stairs.y0 - 0.3} />
        {steps.map((y) => (
          <line key={y} x1={stairs.x0 + 0.15} y1={y} x2={stairs.x1 - 0.15} y2={y} />
        ))}
        <line x1={midX} y1={stairs.y0 + 0.15} x2={midX} y2={stairs.y1 - 0.15} />
      </g>
      {coreParts.lifts.map((l, i) => (
        <g key={i} className="plan__lift">
          <rect x={l.x0 + 0.08} y={l.y0 + 0.08} width={l.x1 - l.x0 - 0.16} height={l.y1 - l.y0 - 0.16} />
          <line x1={l.x0 + 0.08} y1={l.y0 + 0.08} x2={l.x1 - 0.08} y2={l.y1 - 0.08} />
          <line x1={l.x1 - 0.08} y1={l.y0 + 0.08} x2={l.x0 + 0.08} y2={l.y1 - 0.08} />
        </g>
      ))}
      <rect className="plan__shaft" x={coreParts.shaft.x0} y={coreParts.shaft.y0} width={coreParts.shaft.x1 - coreParts.shaft.x0} height={coreParts.shaft.y1 - coreParts.shaft.y0} />
      <rect className="plan__wall-outline" x={CORE.x0} y={CORE.y0} width={CORE.x1 - CORE.x0} height={CORE.y1 - CORE.y0} />
      {/* remates vidriados del corredor */}
      <GlazingSymbol g={{ axis: "v", at: PLATE.x0, from: -0.9, to: 0.9, sill: 0 }} />
      <GlazingSymbol g={{ axis: "v", at: PLATE.x1, from: -0.9, to: 0.9, sill: 0 }} />
    </g>
  );
}

export const slotMatrix = (s: UnitSlot) => `matrix(${s.transform.a} ${s.transform.b} ${s.transform.c} ${s.transform.d} ${s.transform.e} ${s.transform.f})`;

/**
 * Planta baja conceptual: hall vidriado retirado, columnas en el borde de losa, núcleo y proyección de la
 * marquesina, igual que la torre 3D. Sin programa comercial (no confirmado).
 */
export function GroundDrawing({ labels }: { labels?: { hall: string; core: string } }) {
  const inset = 1.6;
  const gx0 = PLATE.x0 + inset;
  const gy0 = PLATE.y0 + inset;
  const gx1 = PLATE.x1 - inset;
  const gy1 = PLATE.y1 - inset;
  // columnas: mismo reparto que exterior.ts (cada ~6,5 m, retiradas 0,3 m del borde)
  const columns: { x: number; y: number }[] = [];
  const along = (a: number, b: number) => {
    const n = Math.round((b - a) / 6.5);
    return Array.from({ length: n + 1 }, (_, i) => a + 0.3 + ((b - a - 0.6) / n) * i);
  };
  for (const x of along(PLATE.x0, PLATE.x1)) columns.push({ x, y: PLATE.y0 + 0.3 }, { x, y: PLATE.y1 - 0.3 });
  for (const y of along(PLATE.y0, PLATE.y1).slice(1, -1)) columns.push({ x: PLATE.x0 + 0.3, y }, { x: PLATE.x1 - 0.3, y });
  // parantes del vidriado (cada ~2,2 m, como los paños 3D)
  const mullions = (a: number, b: number) => {
    const n = Math.round((b - a) / 2.2);
    return Array.from({ length: n - 1 }, (_, i) => a + ((b - a) / n) * (i + 1));
  };
  const coreTop = CORE.y0 + inset;
  const stairs = { x0: coreParts.stair.x0, x1: coreParts.stair.x1, y0: coreTop, y1: coreParts.stair.y1 };
  const steps = Array.from({ length: Math.floor((stairs.y1 - stairs.y0 - 0.3) / 0.3) }, (_, i) => stairs.y0 + 0.3 + i * 0.3);
  const midX = (stairs.x0 + stairs.x1) / 2;
  const canopy = { x0: -6, x1: 6, y0: PLATE.y1 - 0.6, y1: PLATE.y1 + 5.4 };
  return (
    <g className="plan__plate">
      <rect className="plan__ledge" x={PLATE.x0 - 2} y={PLATE.y0 - 2} width={PLATE.x1 - PLATE.x0 + 4} height={PLATE.y1 - PLATE.y0 + 4} />
      <rect className="plan__slab-edge" x={PLATE.x0} y={PLATE.y0} width={PLATE.x1 - PLATE.x0} height={PLATE.y1 - PLATE.y0} />
      <rect className="plan__room plan__room--hall" x={gx0} y={gy0} width={gx1 - gx0} height={gy1 - gy0} fill="var(--plan-stone)" />
      <rect className="plan__glass-line" x={gx0} y={gy0} width={gx1 - gx0} height={gy1 - gy0} />
      <g className="plan__mullions">
        {mullions(gx0, gx1).map((x) => (
          <g key={`x${x}`}>
            <line x1={x} y1={gy0 - 0.12} x2={x} y2={gy0 + 0.12} />
            <line x1={x} y1={gy1 - 0.12} x2={x} y2={gy1 + 0.12} />
          </g>
        ))}
        {mullions(gy0, gy1).map((y) => (
          <g key={`y${y}`}>
            <line x1={gx0 - 0.12} y1={y} x2={gx0 + 0.12} y2={y} />
            <line x1={gx1 - 0.12} y1={y} x2={gx1 + 0.12} y2={y} />
          </g>
        ))}
      </g>
      {columns.map((c, i) => (
        <rect key={i} className="plan__column" x={c.x - 0.3} y={c.y - 0.3} width={0.6} height={0.6} />
      ))}
      <rect className="plan__core" x={CORE.x0} y={coreTop} width={CORE.x1 - CORE.x0} height={CORE.y1 - coreTop} />
      <rect className="plan__core-room" x={coreParts.lobby.x0} y={coreParts.lobby.y0} width={coreParts.lobby.x1 - coreParts.lobby.x0} height={coreParts.lobby.y1 - coreParts.lobby.y0} />
      <g className="plan__stairs">
        <rect x={stairs.x0 + 0.15} y={stairs.y0 + 0.15} width={stairs.x1 - stairs.x0 - 0.3} height={stairs.y1 - stairs.y0 - 0.3} />
        {steps.map((y) => (
          <line key={y} x1={stairs.x0 + 0.15} y1={y} x2={stairs.x1 - 0.15} y2={y} />
        ))}
        <line x1={midX} y1={stairs.y0 + 0.15} x2={midX} y2={stairs.y1 - 0.15} />
      </g>
      {coreParts.lifts.map((l, i) => (
        <g key={i} className="plan__lift">
          <rect x={l.x0 + 0.08} y={l.y0 + 0.08} width={l.x1 - l.x0 - 0.16} height={l.y1 - l.y0 - 0.16} />
          <line x1={l.x0 + 0.08} y1={l.y0 + 0.08} x2={l.x1 - 0.08} y2={l.y1 - 0.08} />
          <line x1={l.x1 - 0.08} y1={l.y0 + 0.08} x2={l.x0 + 0.08} y2={l.y1 - 0.08} />
        </g>
      ))}
      <rect className="plan__shaft" x={coreParts.shaft.x0} y={coreTop} width={coreParts.shaft.x1 - coreParts.shaft.x0} height={coreParts.shaft.y1 - coreTop} />
      <rect className="plan__wall-outline" x={CORE.x0} y={coreTop} width={CORE.x1 - CORE.x0} height={CORE.y1 - coreTop} />
      {/* proyección de la marquesina (línea de trazos, como en un plano) */}
      <rect className="plan__canopy" x={canopy.x0} y={canopy.y0} width={canopy.x1 - canopy.x0} height={canopy.y1 - canopy.y0} />
      {labels && (
        <>
          <text className="plan__label" x={0} y={3.6} textAnchor="middle" dominantBaseline="middle" style={{ fontSize: "0.5px" }}>
            {labels.hall}
          </text>
          <text className="plan__label plan__label--dark" x={(CORE.x0 + CORE.x1) / 2} y={CORE.y1 + 0.55} textAnchor="middle" dominantBaseline="middle" style={{ fontSize: "0.34px" }}>
            {labels.core}
          </text>
        </>
      )}
    </g>
  );
}
