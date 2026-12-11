import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { messutiOne } from "@/content/messuti-one";

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/ubicacion">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, "/messuti-one/ubicacion", `${t.showroom.location.title} · MESSUTI ONE`, t.showroom.location.city);
}

export default async function LocationPage({ params }: PageProps<"/[lang]/messuti-one/ubicacion">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const hasAddress = messutiOne.address.provenance === "confirmado";
  return (
    <section className="sr-page sr-location" aria-labelledby="loc-title">
      <header className="sr-page__head">
        <p className="eyebrow">03 · MESSUTI ONE</p>
        <h1 id="loc-title" className="display h1">{t.showroom.location.title}</h1>
      </header>
      <div className="sr-location__body">
        <p className="display h3">{t.showroom.location.city}</p>
        {hasAddress ? <p className="lead">{messutiOne.address.value}</p> : <p className="seal">{t.showroom.location.addressPending}</p>}
        <div>
          <Link href={`/${lang}/messuti-one/contacto?interes=messuti-one`} className="btn btn--ghost">
            {t.common.consult} <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
