import type { Unit, UnitStatus } from "./types";

export interface UnitFilters {
  levels: string[];
  typologies: string[];
  statuses: UnitStatus[];
}

export const emptyFilters = (): UnitFilters => ({ levels: [], typologies: [], statuses: [] });

/** Solo unidades confirmadas pueden listarse, filtrarse o contarse. */
export const publishableUnits = (units: Unit[]): Unit[] => units.filter((u) => u.provenance === "confirmado");

export function filterUnits(units: Unit[], f: UnitFilters): Unit[] {
  return publishableUnits(units).filter((u) => {
    if (f.levels.length && !f.levels.includes(u.levelId)) return false;
    if (f.typologies.length && (u.typology.provenance !== "confirmado" || !f.typologies.includes(u.typology.value ?? ""))) return false;
    if (f.statuses.length && (u.status.provenance !== "confirmado" || !f.statuses.includes(u.status.value as UnitStatus))) return false;
    return true;
  });
}

/** Contadores por tipología, calculados solo con datos confirmados. */
export function countByTypology(units: Unit[]): { typology: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const u of publishableUnits(units)) {
    if (u.typology.provenance !== "confirmado" || !u.typology.value) continue;
    counts.set(u.typology.value, (counts.get(u.typology.value) ?? 0) + 1);
  }
  return [...counts].map(([typology, count]) => ({ typology, count })).sort((a, b) => a.typology.localeCompare(b.typology));
}

/** Opciones de filtro disponibles: derivadas de los datos, nunca fijas. */
export function filterOptions(units: Unit[]) {
  const pub = publishableUnits(units);
  const uniq = <T,>(xs: (T | null | undefined)[]) => [...new Set(xs.filter((x): x is T => x != null))];
  return {
    levels: uniq(pub.map((u) => u.levelId)),
    typologies: uniq(pub.map((u) => (u.typology.provenance === "confirmado" ? u.typology.value : null))).sort(),
    statuses: uniq(pub.map((u) => (u.status.provenance === "confirmado" ? u.status.value : null))),
  };
}

const LIST_SEP = ",";
export function filtersFromSearch(sp: Record<string, string | string[] | undefined>): UnitFilters {
  const read = (k: string) => {
    const v = sp[k];
    const s = Array.isArray(v) ? v.join(LIST_SEP) : v ?? "";
    return s.split(LIST_SEP).map((x) => x.trim()).filter(Boolean);
  };
  const statuses = read("estado").filter((s): s is UnitStatus => ["disponible", "reservada", "vendida"].includes(s));
  return { levels: read("nivel"), typologies: read("tipologia"), statuses };
}

export function filtersToSearch(f: UnitFilters): string {
  const p = new URLSearchParams();
  if (f.levels.length) p.set("nivel", f.levels.join(LIST_SEP));
  if (f.typologies.length) p.set("tipologia", f.typologies.join(LIST_SEP));
  if (f.statuses.length) p.set("estado", f.statuses.join(LIST_SEP));
  const s = p.toString();
  return s ? `?${s}` : "";
}
