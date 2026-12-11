import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { pendingSections, sectionAvailable, type PendingSection } from "@/showroom/menu";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => pendingSections.map((seccion) => ({ lang, seccion })));

const labelKey = { "unidad-modelo": "modelUnit", amenities: "amenities", "avance-de-obra": "progress", video: "video", brochure: "brochure" } as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/[seccion]">) {
  const { lang, seccion } = await params;
  if (!hasLocale(lang) || !(pendingSections as readonly string[]).includes(seccion)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, `/messuti-one/${seccion}`, `${t.showroom.menu[labelKey[seccion as PendingSection]]} · MESSUTI ONE`, t.showroom.pendingSectionText);
}

/**
 * Secciones que dependen de material oficial (F32, F33, F37).
 * Mientras no haya material, la página lo declara; cuando exista, cada sección tendrá su propio componente.
 */
export default async function PendingSectionPage({ params }: PageProps<"/[lang]/messuti-one/[seccion]">) {
  const { lang, seccion } = await params;
  if (!hasLocale(lang) || !(pendingSections as readonly string[]).includes(seccion)) notFound();
  const id = seccion as PendingSection;
  if (sectionAvailable(id)) notFound(); // la sección con material tendrá su propia ruta
  const t = await getDictionary(lang);
  return (
    <section className="sr-page" aria-labelledby="pending-title">
      <header className="sr-page__head">
        <p className="eyebrow">MESSUTI ONE</p>
        <h1 id="pending-title" className="display h1">{t.showroom.menu[labelKey[id]]}</h1>
      </header>
      <div className="sr-empty">
        <span className="chip">{t.showroom.pendingSection}</span>
        <p className="lead">{t.showroom.pendingSectionText}</p>
        <div className="sr-empty__actions">
          <Link href={`/${lang}/messuti-one/contacto?interes=messuti-one`} className="btn">
            {t.common.consult} <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
