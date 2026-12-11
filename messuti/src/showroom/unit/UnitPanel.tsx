"use client";

import { useState, type ReactNode } from "react";

/** Panel lateral de la ficha (V2): se puede plegar para ver el visor a pantalla completa. */
export function UnitPanel({ children, collapseLabel, expandLabel }: { children: ReactNode; collapseLabel: string; expandLabel: string }) {
  const [open, setOpen] = useState(true);
  return (
    <aside className="unit-panel" data-open={open || undefined}>
      <div className="unit-panel__scroll" hidden={!open}>
        {children}
      </div>
      <button type="button" className="unit-panel__toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? collapseLabel : expandLabel}>
        <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <path d={open ? "M12 4 6 10l6 6" : "m8 4 6 6-6 6"} />
        </svg>
      </button>
    </aside>
  );
}
