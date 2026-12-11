import { rectArea, rectCenter, type RoomName, type Typology } from "@/concept/model";
import { UnitDrawing } from "./PlanDrawing";

/**
 * Planta de una unidad aislada (ficha, listado, vista previa).
 * Las unidades simétricas se dibujan espejadas; los textos se ubican fuera del grupo espejado.
 * Sin cotas ni superficies: el modelo conceptual no tiene medidas publicables.
 */
export function UnitPlan({
  typology,
  mirrored,
  roomNames,
  labels = true,
  furniture = true,
  className = "",
  children,
}: {
  typology: Typology;
  mirrored: boolean;
  roomNames?: Record<RoomName, string>;
  labels?: boolean;
  furniture?: boolean;
  className?: string;
  /** Capas extra en coordenadas de la unidad ya espejada (posición del recorrido, etc.). */
  children?: React.ReactNode;
}) {
  const pad = 0.6;
  const x0 = -pad;
  const y0 = -1.7 - pad;
  const w = typology.width + pad * 2;
  const h = typology.depth + 1.7 + pad * 2;
  const mx = (x: number) => (mirrored ? typology.width - x : x);
  const seen = new Set<string>();
  const rooms = typology.rooms
    .filter((r) => r.kind !== "hall" && rectArea(r.rect) > 2)
    .filter((r) => (seen.has(r.name) ? false : (seen.add(r.name), true)));
  return (
    <svg className={`plan plan--unit ${className}`} viewBox={`${x0} ${y0} ${w} ${h}`} aria-hidden="true">
      <g transform={mirrored ? `matrix(-1 0 0 1 ${typology.width} 0)` : undefined}>
        <UnitDrawing typology={typology} furniture={furniture} />
      </g>
      {labels &&
        roomNames &&
        rooms.map((r) => {
          const c = rectCenter(r.rect);
          const fit = fitLabel(roomNames[r.name] ?? "", r.rect.x1 - r.rect.x0, r.rect.y1 - r.rect.y0);
          const cy = r.kind === "balcony" ? c.y + 0.1 : c.y;
          const lh = fit.size * 1.25;
          return (
            <text key={r.id} className="plan__label" style={{ fontSize: `${fit.size}px` }} x={mx(c.x)} y={cy - ((fit.lines.length - 1) * lh) / 2} textAnchor="middle" dominantBaseline="middle">
              {fit.lines.map((line, i) => (
                <tspan key={i} x={mx(c.x)} dy={i === 0 ? 0 : lh}>
                  {line}
                </tspan>
              ))}
            </text>
          );
        })}
      {children}
    </svg>
  );
}

/** Ajusta un rótulo al ambiente: parte en dos líneas y reduce el cuerpo si no entra (ancho estimado de la mono). */
function fitLabel(text: string, w: number, h: number): { lines: string[]; size: number } {
  const CH = 0.64; // ancho medio de un carácter mono en em (con tracking)
  const max = w * 0.84;
  const width = (t: string, size: number) => t.length * size * CH;
  let lines = [text];
  const words = text.split(" ");
  if (words.length > 1 && width(text, 0.3) > max) {
    let best = [text];
    let bestW = Infinity;
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
      const wmax = Math.max(...pair.map((l) => l.length));
      if (wmax < bestW) { bestW = wmax; best = pair; }
    }
    lines = best;
  }
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.max(0.17, Math.min(0.3, max / (longest * CH), (h * 0.7) / (lines.length * 1.25)));
  return { lines, size };
}
