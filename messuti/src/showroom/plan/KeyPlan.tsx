import { CORE, PLATE, slotOutline, unitSlots } from "@/concept/model";
import type { UnitLetter } from "@/data/types";

/** Plano clave: ubica la unidad dentro del nivel. */
export function KeyPlan({ letter }: { letter: UnitLetter }) {
  return (
    <svg className="key-plan" viewBox="-14 -11.4 28 22.8" aria-hidden="true">
      <rect className="key-plan__slab" x={PLATE.x0} y={PLATE.y0} width={PLATE.x1 - PLATE.x0} height={PLATE.y1 - PLATE.y0} />
      {unitSlots.map((s) => (
        <polygon key={s.letter} data-current={s.letter === letter || undefined} points={slotOutline(s).map((p) => `${p.x},${p.y}`).join(" ")} />
      ))}
      <rect className="key-plan__core" x={CORE.x0} y={CORE.y0} width={CORE.x1 - CORE.x0} height={CORE.y1 - CORE.y0} />
    </svg>
  );
}
