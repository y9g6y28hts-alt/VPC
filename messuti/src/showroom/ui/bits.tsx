import type { Sourced, UnitStatus } from "@/data/types";
import type { Dictionary } from "@/i18n/types";

type T = Dictionary["showroom"];

/** Sello de procedencia: todo lo que no es oficial se rotula. */
export function Seal({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "dark" }) {
  return (
    <span className="seal" data-tone={tone}>
      <span className="seal__dot" aria-hidden="true" />
      {children}
    </span>
  );
}

export function StatusChip({ status, t, demo }: { status: UnitStatus; t: T; demo: boolean }) {
  return (
    <span className="status-chip" data-status={status}>
      <span className="status-chip__dot" aria-hidden="true" />
      {t.unit.statuses[status]}
      {demo && <span className="status-chip__demo">Demo</span>}
    </span>
  );
}

/** Valor con su procedencia: "A confirmar" cuando falta; marca si es ilustrativo o de demostración. */
export function SourcedValue<V>({ s, t, format }: { s: Sourced<V>; t: T; format?: (v: V) => string }) {
  if (s.provenance === "pendiente" || s.value === null) return <span className="sourced sourced--pending">{t.provenance.pendiente}</span>;
  const text = format ? format(s.value) : String(s.value);
  return (
    <span className="sourced" data-provenance={s.provenance} title={t.provenance[s.provenance]}>
      {text}
      {s.provenance !== "confirmado" && <span className="sourced__tag">{t.provenance[s.provenance]}</span>}
    </span>
  );
}

export function Arrow() {
  return (
    <svg className="arrow-icon" viewBox="0 0 20 20" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
      <path d="M3 10h14M12 5l5 5-5 5" />
    </svg>
  );
}
