import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { pendingSections, sectionAvailable, type PendingSection } from "@/showroom/menu";
import { Arrow } from "@/showroom/ui/bits";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => pendingSections.map((seccion) => ({ lang, seccion })));

const icons: Record<PendingSection, string> = {
  amenities: "M3 17c2 0 2-1.5 4.5-1.5S10 17 12 17s2-1.5 4.5-1.5S19 17 21 17M7 14V5a2 2 0 0 1 4 0M13 14V5a2 2 0 0 1 4 0M7 9h6",
  "avance-de-obra": "M4 20h16M6 20V10l4-3 4 3v10M14 13h4v7M9 13h2",
  video: "M4 6h16v12H4zM10 9.5v5l4-2.5-4-2.5Z",
  brochure: "M6 3h9l3 3v15H6zM15 3v3h3M9 11h6M9 15h6",
};

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/[seccion]">) {
  const { lang, seccion } = await params;
  if (!hasLocale(lang) || !(pendingSections as readonly string[]).includes(seccion)) return {};
  const t = await getDictionary(lang);
  const sec = t.showroom.pending.sections[seccion]!;
  return pageMetadata(lang, `/messuti-one/${seccion}`, `${sec.title} · MESSUTI ONE`, sec.text);
}

/**
 * Secciones que dependen de material oficial (amenities, avance de obra, video, brochure).
 * La página explica qué se publicará y qué material hace falta; no muestra contenido inventado.
 */
export default async function PendingSectionPage({ params }: PageProps<"/[lang]/messuti-one/[seccion]">) {
  const { lang, seccion } = await params;
  if (!hasLocale(lang) || !(pendingSections as readonly string[]).includes(seccion)) notFound();
  const id = seccion as PendingSection;
  if (sectionAvailable(id)) notFound();
  const t = await getDictionary(lang);
  const p = t.showroom.pending;
  const sec = p.sections[id]!;
  return (
    <section className="pending" aria-labelledby="pending-title">
      <div className="pending__art" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.35" strokeLinecap="round" strokeLinejoin="round">
          <path d={icons[id]} />
        </svg>
      </div>
      <div className="pending__body">
        <p className="eyebrow">
          MESSUTI ONE · <span className="pending__tag">{p.eyebrow}</span>
        </p>
        <h1 id="pending-title" className="display h1">
          {sec.title}
        </h1>
        <p className="lead">{sec.text}</p>
        <div className="pending__needs">
          <p className="eyebrow">{p.needs}</p>
          <ol>
            {sec.needs.map((n, i) => (
              <li key={n}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {n}
              </li>
            ))}
          </ol>
        </div>
        <Link href={`/${lang}/messuti-one/contacto?interes=messuti-one&contexto=${encodeURIComponent(sec.title)}`} className="btn btn--ghost">
          {p.consult} <Arrow />
        </Link>
      </div>
    </section>
  );
}
