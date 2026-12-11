import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { typologies } from "@/concept/model";
import type { TypologyId } from "@/data/types";
import { Unit3D } from "@/showroom/unit/Unit3D";

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/unidad-modelo">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, "/messuti-one/unidad-modelo", `${t.showroom.menu.modelUnit} · MESSUTI ONE`, t.showroom.modelUnit.text);
}

/** Unidad modelo (V2 F34): recorrido inmersivo a pantalla completa sobre el modelo conceptual. */
export default async function ModelUnitPage({ params, searchParams }: PageProps<"/[lang]/messuti-one/unidad-modelo">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const s = t.showroom;
  const sp = await searchParams;
  const typ: TypologyId = sp.tipologia === "C" ? "C" : "A";
  const base = `/${lang}/messuti-one/unidad-modelo`;
  return (
    <section className="model-unit" aria-labelledby="model-title">
      <Unit3D key={typ} typology={typ} mirrored={false} mode="tour" t={s} className="u3d--full" />
      <header className="model-unit__head">
        <p className="eyebrow">{s.modelUnit.eyebrow}</p>
        <h1 id="model-title" className="display">
          {s.modelUnit.title}
        </h1>
        <p>{s.modelUnit.text}</p>
        <nav className="model-unit__typ" aria-label={s.modelUnit.typologies}>
          {(Object.keys(typologies) as TypologyId[]).map((id) => (
            <Link key={id} href={`${base}${id === "A" ? "" : `?tipologia=${id}`}`} aria-current={id === typ ? "page" : undefined} scroll={false}>
              Tipo {id}
              <small>
                {typologies[id].bedrooms} {s.unit.fields.bedrooms.toLowerCase()}
              </small>
            </Link>
          ))}
        </nav>
      </header>
    </section>
  );
}
