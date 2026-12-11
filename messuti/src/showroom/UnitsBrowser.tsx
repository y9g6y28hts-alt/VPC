"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Unit, UnitStatus } from "@/data/types";
import { countByTypology, filterOptions, filterUnits, filtersFromSearch, filtersToSearch, type UnitFilters } from "@/data/units";
import type { Dictionary } from "@/i18n/types";

/** Listado y filtros de unidades (F35, F36). Opera solo con unidades confirmadas; filtros en la URL. */
export function UnitsBrowser({ base, units, t, levelNames }: { base: string; units: Unit[]; t: Dictionary["showroom"]; levelNames: Record<string, string> }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const filters = filtersFromSearch(Object.fromEntries(sp.entries()));
  const options = filterOptions(units);
  const results = filterUnits(units, filters);
  const counts = countByTypology(units);

  const set = (next: UnitFilters) => router.replace(`${pathname}${filtersToSearch(next)}`, { scroll: false });
  const toggle = <K extends keyof UnitFilters>(key: K, value: UnitFilters[K][number]) => {
    const list = filters[key] as string[];
    const nextList = list.includes(value as string) ? list.filter((v) => v !== value) : [...list, value as string];
    set({ ...filters, [key]: nextList });
  };

  return (
    <div className="ub">
      <ul className="ub__counts">
        {counts.map((c) => (
          <li key={c.typology}>
            <span className="display ub__count">{c.count}</span>
            <span className="eyebrow">{c.typology}</span>
          </li>
        ))}
      </ul>
      <div className="ub__filters" role="group" aria-label={t.units.filters}>
        <fieldset>
          <legend className="eyebrow">{t.units.level}</legend>
          {options.levels.map((l) => (
            <button key={l} className="ub__chip" aria-pressed={filters.levels.includes(l)} onClick={() => toggle("levels", l)}>
              {levelNames[l] ?? l}
            </button>
          ))}
        </fieldset>
        {options.typologies.length > 0 && (
          <fieldset>
            <legend className="eyebrow">{t.units.typology}</legend>
            {options.typologies.map((ty) => (
              <button key={ty} className="ub__chip" aria-pressed={filters.typologies.includes(ty)} onClick={() => toggle("typologies", ty)}>
                {ty}
              </button>
            ))}
          </fieldset>
        )}
        {options.statuses.length > 0 && (
          <fieldset>
            <legend className="eyebrow">{t.units.status}</legend>
            {options.statuses.map((s) => (
              <button key={s} className="ub__chip" aria-pressed={filters.statuses.includes(s as UnitStatus)} onClick={() => toggle("statuses", s as UnitStatus)}>
                {t.unit.statuses[s as UnitStatus]}
              </button>
            ))}
          </fieldset>
        )}
        <button className="ub__clear" onClick={() => set({ levels: [], typologies: [], statuses: [] })}>
          {t.units.clear}
        </button>
      </div>
      <p className="eyebrow" aria-live="polite">
        {results.length} {t.units.count}
      </p>
      {results.length === 0 ? (
        <p className="muted">{t.units.noResults}</p>
      ) : (
        <ul className="ub__grid">
          {results.map((u) => (
            <li key={`${u.levelId}-${u.code}`}>
              <Link href={`${base}/pisos/${u.levelId}?unidad=${encodeURIComponent(u.code)}`} className="ub__card">
                <span className="eyebrow">{levelNames[u.levelId] ?? u.levelId}</span>
                <span className="display ub__code">{u.code}</span>
                {u.typology.provenance === "confirmado" && <span className="muted">{u.typology.value}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
