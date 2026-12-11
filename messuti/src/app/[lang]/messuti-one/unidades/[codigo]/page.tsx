import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { catalog, findUnit, levelSlug } from "@/content/messuti-one";
import { consultHref, galleryFor, isMirrored, levelLabel, programOf, whatsappHref } from "@/showroom/server";
import { UnitViewer } from "@/showroom/unit/UnitViewer";
import { vistas, type Vista } from "@/showroom/media";
import { ShareButton } from "@/showroom/ui/ShareButton";
import { UnitPanel } from "@/showroom/unit/UnitPanel";
import { Arrow, SourcedValue, StatusChip } from "@/showroom/ui/bits";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => catalog().units.map((u) => ({ lang, codigo: u.code })));

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/unidades/[codigo]">) {
  const { lang, codigo } = await params;
  const u = findUnit(codigo);
  if (!hasLocale(lang) || !u) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, `/messuti-one/unidades/${u.code}`, `${t.showroom.unit.name} ${u.code} · MESSUTI ONE`, t.showroom.unit.demoNote);
}

export default async function UnitPage({ params, searchParams }: PageProps<"/[lang]/messuti-one/unidades/[codigo]">) {
  const { lang, codigo } = await params;
  if (!hasLocale(lang)) notFound();
  const u = findUnit(codigo);
  if (!u) notFound();
  const t = await getDictionary(lang);
  const s = t.showroom;
  const sp = await searchParams;
  const vista: Vista = vistas.includes(sp.vista as Vista) ? (sp.vista as Vista) : "galeria";
  const { units, mode } = catalog();
  const demo = mode === "demo";
  const base = `/${lang}/messuti-one`;
  const i = units.findIndex((x) => x.code === u.code);
  const prev = units[(i - 1 + units.length) % units.length]!;
  const next = units[(i + 1) % units.length]!;
  const typ = programOf(u);
  const wa = whatsappHref(`${s.unit.name} ${u.code} · MESSUTI ONE`);
  const roomList = [...new Set(typ.rooms.filter((r) => r.kind !== "hall").map((r) => r.name))];
  const f = s.unit.fields;

  return (
    <article className="unit-page">
      <UnitPanel collapseLabel={s.unit.actions.collapse} expandLabel={s.unit.actions.expand}>
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href={`${base}/edificio`}>{s.building.title}</Link>
          <span aria-hidden="true">/</span>
          <Link href={`${base}/pisos/${levelSlug(u.level)}?unidad=${u.code}`}>{levelLabel(u.level, s)}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{u.code}</span>
        </nav>
        <header className="unit-panel__head">
          <p className="eyebrow">
            {s.unit.name} · {u.typologyName.value}
            {isMirrored(u) ? ` · ${s.unit.mirrored}` : ""}
          </p>
          <h1 className="display unit-panel__code">{u.code}</h1>
          {u.status.value && <StatusChip status={u.status.value} t={s} demo={demo} />}
        </header>
        <dl className="facts facts--panel">
          <div>
            <dt>{f.level}</dt>
            <dd>{levelLabel(u.level, s)}</dd>
          </div>
          <div>
            <dt>{f.typology}</dt>
            <dd>
              <SourcedValue s={u.typologyName} t={s} />
            </dd>
          </div>
          <div>
            <dt>{f.bedrooms}</dt>
            <dd>
              <SourcedValue s={u.bedrooms} t={s} />
            </dd>
          </div>
          <div>
            <dt>{f.bathrooms}</dt>
            <dd>
              <SourcedValue s={u.bathrooms} t={s} />
            </dd>
          </div>
          <div>
            <dt>{f.areaTotal}</dt>
            <dd>
              <SourcedValue s={u.areaTotal} t={s} format={(v) => `${v} m²`} />
            </dd>
          </div>
          <div>
            <dt>{f.areaCovered}</dt>
            <dd>
              <SourcedValue s={u.areaCovered} t={s} format={(v) => `${v} m²`} />
            </dd>
          </div>
          <div>
            <dt>{f.areaSemiCovered}</dt>
            <dd>
              <SourcedValue s={u.areaSemiCovered} t={s} format={(v) => `${v} m²`} />
            </dd>
          </div>
          <div>
            <dt>{f.orientation}</dt>
            <dd>
              <SourcedValue s={u.orientation} t={s} />
            </dd>
          </div>
          <div>
            <dt>{f.price}</dt>
            <dd>{u.priceAuthorized ? <SourcedValue s={u.price} t={s} /> : <span className="sourced sourced--pending">{s.provenance.pendiente}</span>}</dd>
          </div>
        </dl>
        <div className="unit-panel__program">
          <p className="eyebrow">{s.unit.program}</p>
          <ul>
            {roomList.map((r) => (
              <li key={r}>{s.unit.rooms[r]}</li>
            ))}
          </ul>
        </div>
        <div className="unit-panel__actions">
          <Link className="btn btn--accent" href={consultHref(base, u, s, demo)}>
            {s.unit.actions.consult} <Arrow />
          </Link>
          <div className="unit-panel__row">
            {wa && (
              <a className="btn btn--ghost" href={wa} target="_blank" rel="noopener noreferrer">
                {s.unit.actions.whatsapp}
              </a>
            )}
            <ShareButton label={s.unit.actions.shareUnit} done={s.unit.actions.shared} title={`${s.unit.name} ${u.code} · MESSUTI ONE`} />
          </div>
        </div>
        <nav className="unit-panel__pager" aria-label={s.unit.name}>
          <Link href={`${base}/unidades/${prev.code}`} rel="prev">
            <span aria-hidden="true">←</span> {prev.code}
            <span className="sr-only"> · {s.unit.actions.prev}</span>
          </Link>
          <Link href={`${base}/unidades/${next.code}`} rel="next">
            {next.code} <span aria-hidden="true">→</span>
            <span className="sr-only"> · {s.unit.actions.next}</span>
          </Link>
        </nav>
        <details className="unit-panel__legal">
          <summary>{s.unit.legal}</summary>
          <p>{s.unit.legalText}</p>
        </details>
        {demo && <p className="unit-panel__note">{s.unit.demoNote}</p>}
      </UnitPanel>
      <UnitViewer key={u.code} typology={u.typology} letter={u.letter} mirrored={isMirrored(u)} gallery={galleryFor(u, s)} initial={vista} t={s} />
    </article>
  );
}
