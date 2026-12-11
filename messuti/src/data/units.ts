import { hasValue, type CatalogUnit, type TypologyId, type UnitLetter, type UnitStatus } from "./types";

export interface UnitFilters {
  levels: number[];
  typologies: TypologyId[];
  letters: UnitLetter[];
  statuses: UnitStatus[];
}

export const emptyFilters = (): UnitFilters => ({ levels: [], typologies: [], letters: [], statuses: [] });

/** Un dato sirve para filtrar y contar si existe (confirmado o, en modo demostración, demo/ilustrativo). Nunca si está pendiente. */
const usable = hasValue;

export function filterUnits(units: CatalogUnit[], f: UnitFilters): CatalogUnit[] {
  return units.filter((u) => {
    if (f.levels.length && !f.levels.includes(u.level)) return false;
    if (f.typologies.length && (!usable(u.typologyName) || !f.typologies.includes(u.typology))) return false;
    if (f.letters.length && !f.letters.includes(u.letter)) return false;
    if (f.statuses.length && (!usable(u.status) || !f.statuses.includes(u.status.value))) return false;
    return true;
  });
}

/** Contadores por tipología y estado, calculados solo con datos existentes. */
export function countByTypology(units: CatalogUnit[]) {
  const out = new Map<TypologyId, { total: number; available: number }>();
  for (const u of units) {
    if (!usable(u.typologyName)) continue;
    const c = out.get(u.typology) ?? { total: 0, available: 0 };
    c.total++;
    if (usable(u.status) && u.status.value === "disponible") c.available++;
    out.set(u.typology, c);
  }
  return [...out].map(([typology, c]) => ({ typology, ...c })).sort((a, b) => a.typology.localeCompare(b.typology));
}

export function countByStatus(units: CatalogUnit[]) {
  const out: Record<UnitStatus, number> = { disponible: 0, reservada: 0, vendida: 0 };
  for (const u of units) if (usable(u.status)) out[u.status.value]++;
  return out;
}

/** Opciones de filtro: derivadas de los datos, nunca fijas. */
export function filterOptions(units: CatalogUnit[]) {
  const uniq = <T,>(xs: T[]) => [...new Set(xs)];
  return {
    levels: uniq(units.map((u) => u.level)).sort((a, b) => a - b),
    typologies: uniq(units.filter((u) => usable(u.typologyName)).map((u) => u.typology)).sort(),
    letters: uniq(units.map((u) => u.letter)).sort(),
    statuses: (["disponible", "reservada", "vendida"] as UnitStatus[]).filter((s) => units.some((u) => usable(u.status) && u.status.value === s)),
  };
}

const SEP = ",";
export function filtersFromSearch(sp: Record<string, string | string[] | undefined>): UnitFilters {
  const read = (k: string) => {
    const v = sp[k];
    const s = Array.isArray(v) ? v.join(SEP) : (v ?? "");
    return s.split(SEP).map((x) => x.trim()).filter(Boolean);
  };
  return {
    levels: read("nivel").map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < 200),
    typologies: read("tipologia").filter((s): s is TypologyId => s === "A" || s === "C"),
    letters: read("posicion").filter((s): s is UnitLetter => ["A", "B", "C", "D"].includes(s)),
    statuses: read("estado").filter((s): s is UnitStatus => ["disponible", "reservada", "vendida"].includes(s)),
  };
}

export function filtersToSearch(f: UnitFilters): string {
  const p = new URLSearchParams();
  if (f.levels.length) p.set("nivel", f.levels.join(SEP));
  if (f.typologies.length) p.set("tipologia", f.typologies.join(SEP));
  if (f.letters.length) p.set("posicion", f.letters.join(SEP));
  if (f.statuses.length) p.set("estado", f.statuses.join(SEP));
  const s = p.toString();
  return s ? `?${s}` : "";
}
