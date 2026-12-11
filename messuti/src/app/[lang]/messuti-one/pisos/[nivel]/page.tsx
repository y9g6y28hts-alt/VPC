import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { catalog, levelFromSlug, levelSlug } from "@/content/messuti-one";
import { consultHref, levelLabel } from "@/showroom/server";
import { FloorPlan } from "@/showroom/plan/FloorPlan";
import { RailFocus } from "@/showroom/plan/RailFocus";
import { Seal, StatusChip } from "@/showroom/ui/bits";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => catalog().levels.map((l) => ({ lang, nivel: levelSlug(l) })));

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/pisos/[nivel]">) {
  const { lang, nivel } = await params;
  const level = levelFromSlug(nivel);
  if (!hasLocale(lang) || Number.isNaN(level)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, `/messuti-one/pisos/${nivel}`, `${levelLabel(level, t.showroom)} · MESSUTI ONE`, t.showroom.seals.plan);
}

export default async function FloorPage({ params, searchParams }: PageProps<"/[lang]/messuti-one/pisos/[nivel]">) {
  const { lang, nivel } = await params;
  if (!hasLocale(lang)) notFound();
  const level = levelFromSlug(nivel);
  const { units: all, levels, mode } = catalog();
  if (Number.isNaN(level) || !levels.includes(level)) notFound();
  const t = await getDictionary(lang);
  const s = t.showroom;
  const sp = await searchParams;
  const demo = mode === "demo";
  const base = `/${lang}/messuti-one`;
  const units = all.filter((u) => u.level === level);
  const requested = typeof sp.unidad === "string" ? sp.unidad.toUpperCase() : null;
  const initial = units.some((u) => u.code === requested) ? requested : null;
  const idx = levels.indexOf(level);
  const below = idx > 0 ? levels[idx - 1] : null;
  const above = idx < levels.length - 1 ? levels[idx + 1] : null;
  const count = (st: string) => units.filter((u) => u.status.value === st).length;

  return (
    <section className="floor-page" aria-labelledby="floor-title">
      <header className="floor-page__head">
        <Link className="back-link" href={`${base}/edificio`}>
          <span aria-hidden="true">←</span> {s.floor.backToBuilding}
        </Link>
        <p className="eyebrow">MESSUTI ONE</p>
        <h1 id="floor-title" className="display floor-page__title">
          {level === 0 ? (
            s.floor.ground
          ) : (
            <>
              <small>{s.floor.title}</small> {levelSlug(level)}
            </>
          )}
        </h1>
        <nav className="floor-page__step" aria-label={s.floor.selector}>
          {below !== null && below !== undefined ? (
            <Link href={`${base}/pisos/${levelSlug(below)}`} scroll={false} aria-label={s.floor.prev}>
              ↓ {below === 0 ? "PB" : levelSlug(below)}
            </Link>
          ) : (
            <span />
          )}
          {above !== null && above !== undefined && (
            <Link href={`${base}/pisos/${levelSlug(above)}`} scroll={false} aria-label={s.floor.next}>
              ↑ {levelSlug(above)}
            </Link>
          )}
        </nav>

        {level === 0 ? (
          <div className="floor-page__ground">
            <p className="eyebrow">{s.floor.groundTitle}</p>
            <p>{s.floor.groundText}</p>
          </div>
        ) : (
          <>
            <ul className="floor-page__counts" aria-label={s.floor.legend}>
              {(["disponible", "reservada", "vendida"] as const).map((st) => (
                <li key={st} data-status={st}>
                  <i aria-hidden="true" />
                  <span>{s.unit.statuses[st]}</span>
                  <strong>{count(st)}</strong>
                </li>
              ))}
            </ul>
            {demo && <p className="floor-page__demo">{s.seals.demoStatus}</p>}
            <div className="floor-page__list">
              <p className="eyebrow">{s.floor.unitsOnLevel}</p>
              <ul>
                {units.map((u) => (
                  <li key={u.code}>
                    <Link href={`${base}/unidades/${u.code}`}>
                      <span className="floor-page__code">{u.code}</span>
                      <span className="floor-page__typ">{u.typologyName.value}</span>
                      {u.status.value && <StatusChip status={u.status.value} t={s} demo={false} />}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <p className="floor-page__hint">{s.floor.hint}</p>
          </>
        )}
        <div className="floor-page__legend">
          <span>
            <i className="lg lg--core" aria-hidden="true" />
            {s.floor.core}
          </span>
          <span>
            <i className="lg lg--corr" aria-hidden="true" />
            {s.floor.corridor}
          </span>
        </div>
        <Seal tone="dark">{s.seals.concept}</Seal>
      </header>

      <FloorPlan
        key={level}
        base={base}
        level={level}
        levelLabel={level === 0 ? "PB" : levelSlug(level)}
        units={units}
        demo={demo}
        t={s}
        initialSelected={initial}
        consultHrefs={Object.fromEntries(units.map((u) => [u.code, consultHref(base, u, s, demo)]))}
      />

      <nav className="level-rail" aria-label={s.floor.selector}>
        <RailFocus level={level} />
        <ol>
          {[...levels].reverse().map((l) => {
            const lu = all.filter((u) => u.level === l);
            return (
              <li key={l}>
                <Link href={`${base}/pisos/${levelSlug(l)}`} scroll={false} aria-current={l === level ? "page" : undefined} className="rail-item">
                  <span className="rail-item__n">{l === 0 ? "PB" : levelSlug(l)}</span>
                  {l > 0 && (
                    <span className="rail-item__bar" aria-hidden="true">
                      {lu.map((u) => (
                        <i key={u.code} data-status={u.status.value ?? "pendiente"} />
                      ))}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </section>
  );
}
