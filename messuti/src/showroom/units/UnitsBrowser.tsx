"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { slotFor, typologies } from "@/concept/model";
import { countByStatus, countByTypology, emptyFilters, filterOptions, filterUnits, filtersToSearch, type UnitFilters } from "@/data/units";
import type { CatalogUnit } from "@/data/types";
import type { Dictionary } from "@/i18n/types";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";
import { UnitPlan } from "../plan/UnitPlan";
import { Arrow, StatusChip } from "../ui/bits";

type T = Dictionary["showroom"];

/** Listado con filtros (V3): resumen por tipología, filtros combinables en la URL y tarjetas con planta. */
export function UnitsBrowser({ base, units, initial, t, demo }: { base: string; units: CatalogUnit[]; initial: UnitFilters; t: T; demo: boolean }) {
  const [f, setF] = useState<UnitFilters>(initial);
  const grid = useRef<HTMLUListElement>(null);
  const opts = useMemo(() => filterOptions(units), [units]);
  const list = useMemo(() => filterUnits(units, f), [units, f]);
  const byTyp = useMemo(() => countByTypology(units), [units]);
  const byStatus = useMemo(() => countByStatus(list), [list]);
  const active = f.levels.length + f.typologies.length + f.letters.length + f.statuses.length;

  useEffect(() => {
    const url = `${window.location.pathname}${filtersToSearch(f)}`;
    window.history.replaceState(window.history.state, "", url);
    const items = grid.current?.querySelectorAll("li");
    if (items && !prefersReducedMotion()) getGsap().gsap.fromTo([...items].slice(0, 12), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.025, ease: "expo.out" });
  }, [f]);

  const toggle = <K extends keyof UnitFilters>(k: K, v: UnitFilters[K][number]) =>
    setF((cur) => {
      const arr = cur[k] as UnitFilters[K][number][];
      return { ...cur, [k]: arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v] };
    });

  return (
    <div className="units">
      <section className="units__summary" aria-label={t.units.summary}>
        {byTyp.map((c) => {
          const typ = typologies[c.typology];
          const on = f.typologies.includes(c.typology);
          return (
            <button key={c.typology} type="button" className="typ-card" aria-pressed={on} onClick={() => toggle("typologies", c.typology)}>
              <span className="typ-card__plan">
                <UnitPlan typology={typ} mirrored={false} labels={false} />
              </span>
              <span className="typ-card__body">
                <span className="eyebrow">{t.units.typology}</span>
                <strong className="display">{`Tipo ${c.typology}`}</strong>
                <span className="typ-card__meta">
                  {typ.bedrooms} {t.unit.fields.bedrooms.toLowerCase()} · {typ.bathrooms} {t.unit.fields.bathrooms.toLowerCase()}
                </span>
                <span className="typ-card__count">
                  <b>{c.available}</b> / {c.total} {t.units.summaryAvailable}
                </span>
              </span>
            </button>
          );
        })}
      </section>

      <div className="units__body">
        <aside className="filters" aria-label={t.units.filters}>
          <div className="filters__head">
            <p className="eyebrow">{t.units.filters}</p>
            <button type="button" className="link-btn" onClick={() => setF(emptyFilters())} disabled={!active}>
              {t.units.clear}
            </button>
          </div>
          <fieldset>
            <legend>
              {t.units.level} <small>{t.units.levelsHint}</small>
            </legend>
            <div className="chips chips--grid">
              <button type="button" className="chip-btn" aria-pressed={!f.levels.length} onClick={() => setF((c) => ({ ...c, levels: [] }))}>
                {t.units.all}
              </button>
              {opts.levels.map((l) => (
                <button key={l} type="button" className="chip-btn" aria-pressed={f.levels.includes(l)} onClick={() => toggle("levels", l)}>
                  {String(l).padStart(2, "0")}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t.units.typology}</legend>
            <div className="chips">
              {opts.typologies.map((ty) => (
                <button key={ty} type="button" className="chip-btn" aria-pressed={f.typologies.includes(ty)} onClick={() => toggle("typologies", ty)}>
                  Tipo {ty}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t.units.position}</legend>
            <div className="chips">
              {opts.letters.map((l) => (
                <button key={l} type="button" className="chip-btn" aria-pressed={f.letters.includes(l)} onClick={() => toggle("letters", l)}>
                  {l}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t.units.status}</legend>
            <div className="chips">
              {opts.statuses.map((s) => (
                <button key={s} type="button" className="chip-btn" data-status={s} aria-pressed={f.statuses.includes(s)} onClick={() => toggle("statuses", s)}>
                  <i aria-hidden="true" />
                  {t.unit.statuses[s]}
                </button>
              ))}
            </div>
          </fieldset>
          {demo && <p className="filters__demo">{t.units.demoBanner}</p>}
        </aside>

        <div className="units__results">
          <p className="units__count" aria-live="polite">
            <strong>{list.length}</strong> {t.units.count}
            <span>
              {(["disponible", "reservada", "vendida"] as const).map((s) => (
                <span key={s} data-status={s}>
                  <i aria-hidden="true" /> {byStatus[s]}
                </span>
              ))}
            </span>
          </p>
          {list.length === 0 ? (
            <p className="units__empty">{t.units.noResults}</p>
          ) : (
            <ul className="unit-grid" ref={grid}>
              {list.map((u) => {
                const slot = slotFor(u.letter);
                return (
                  <li key={u.code}>
                    <Link href={`${base}/unidades/${u.code}`} className="unit-card" data-status={u.status.value ?? undefined}>
                      <span className="unit-card__plan">
                        <UnitPlan typology={slot.typology} mirrored={slot.mirrored} labels={false} furniture={false} />
                      </span>
                      <span className="unit-card__head">
                        <strong className="display">{u.code}</strong>
                        {u.status.value && <StatusChip status={u.status.value} t={t} demo={demo} />}
                      </span>
                      <span className="unit-card__meta">
                        {t.unit.level} {String(u.level).padStart(2, "0")} · {u.typologyName.value} · {u.bedrooms.value} {t.unit.fields.bedrooms.toLowerCase()}
                      </span>
                      <span className="unit-card__cta">
                        {t.units.card} <Arrow />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
