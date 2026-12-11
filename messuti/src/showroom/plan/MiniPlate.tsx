import { CORE, PLATE, slotFor, slotOutline } from "@/concept/model";
import type { UnitLetter, UnitStatus } from "@/data/types";

/** Planta mínima del nivel: contorno, núcleo y unidades coloreadas por estado. */
export function MiniPlate({ units, ground = false }: { units: { code: string; letter: UnitLetter; status: UnitStatus | null }[]; ground?: boolean }) {
  return (
    <svg className="mini-plate" viewBox="-14 -11.4 28 22.8" aria-hidden="true">
      <rect className="mini-plate__slab" x={PLATE.x0 - 0.6} y={PLATE.y0 - 0.6} width={PLATE.x1 - PLATE.x0 + 1.2} height={PLATE.y1 - PLATE.y0 + 1.2} />
      {!ground &&
        units.map((u) => {
          const pts = slotOutline(slotFor(u.letter));
          return <polygon key={u.code} data-status={u.status ?? "pendiente"} points={pts.map((p) => `${p.x},${p.y}`).join(" ")} />;
        })}
      {ground && <rect className="mini-plate__hall" x={PLATE.x0 + 1.6} y={PLATE.y0 + 1.6} width={PLATE.x1 - PLATE.x0 - 3.2} height={PLATE.y1 - PLATE.y0 - 3.2} />}
      <rect className="mini-plate__core" x={CORE.x0} y={CORE.y0} width={CORE.x1 - CORE.x0} height={CORE.y1 - CORE.y0} />
    </svg>
  );
}
