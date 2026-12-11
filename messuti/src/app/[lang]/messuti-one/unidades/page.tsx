import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { messutiOne } from "@/content/messuti-one";
import { publishableUnits } from "@/data/units";
import { UnitsBrowser } from "@/showroom/UnitsBrowser";

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/unidades">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, "/messuti-one/unidades", `${t.showroom.units.title} · MESSUTI ONE`, t.meta.showroomDescription);
}

export default async function UnitsPage({ params }: PageProps<"/[lang]/messuti-one/unidades">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const base = `/${lang}/messuti-one`;
  const units = publishableUnits(messutiOne.units);
  return (
    <section className="sr-page" aria-labelledby="units-title">
      <header className="sr-page__head">
        <p className="eyebrow">02 · {t.showroom.units.eyebrow}</p>
        <h1 id="units-title" className="display h1">{t.showroom.units.title}</h1>
      </header>
      {units.length === 0 ? (
        <div className="sr-empty">
          <h2 className="display h3">{t.showroom.units.emptyTitle}</h2>
          <p className="lead">{t.showroom.units.emptyText}</p>
          <div className="sr-empty__actions">
            <Link href={`${base}/contacto?interes=messuti-one`} className="btn">
              {t.common.consult} <span className="arrow" aria-hidden="true">→</span>
            </Link>
            <Link href={`${base}/pisos/nivel-tipo`} className="btn btn--ghost">
              {t.showroom.menu.levels}
            </Link>
          </div>
        </div>
      ) : (
        <Suspense>
          <UnitsBrowser base={base} units={units} t={t.showroom} levelNames={t.showroom.levels.names} />
        </Suspense>
      )}
    </section>
  );
}
