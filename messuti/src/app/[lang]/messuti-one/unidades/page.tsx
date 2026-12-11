import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { catalog } from "@/content/messuti-one";
import { filtersFromSearch } from "@/data/units";
import { UnitsBrowser } from "@/showroom/units/UnitsBrowser";
import { Seal } from "@/showroom/ui/bits";

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/unidades">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, "/messuti-one/unidades", `${t.showroom.units.title} · MESSUTI ONE`, t.showroom.units.lead);
}

export default async function UnitsPage({ params, searchParams }: PageProps<"/[lang]/messuti-one/unidades">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const s = t.showroom;
  const { units, mode } = catalog();
  const initial = filtersFromSearch(await searchParams);
  return (
    <section className="sr-page units-page" aria-labelledby="units-title">
      <header className="sr-page__head units-page__head">
        <p className="eyebrow">{s.units.eyebrow}</p>
        <h1 id="units-title" className="display h1">
          {s.units.title}
        </h1>
        <p className="lead">{s.units.lead}</p>
        {mode === "demo" && <Seal tone="dark">{s.seals.concept}</Seal>}
      </header>
      <UnitsBrowser base={`/${lang}/messuti-one`} units={units} initial={initial} t={s} demo={mode === "demo"} />
    </section>
  );
}
