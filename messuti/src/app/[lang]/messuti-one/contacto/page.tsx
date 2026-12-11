import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { LeadForm } from "@/leads/LeadForm";
import { interests, type Interest } from "@/leads/schema";

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/contacto">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, "/messuti-one/contacto", `${t.showroom.menu.contact} · MESSUTI ONE`, t.corporate.contactText);
}

export default async function ShowroomContact({ params, searchParams }: PageProps<"/[lang]/messuti-one/contacto">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const sp = await searchParams;
  const raw = typeof sp.interes === "string" ? sp.interes : "messuti-one";
  const interest: Interest = (interests as readonly string[]).includes(raw) ? (raw as Interest) : "messuti-one";
  const context = typeof sp.contexto === "string" ? sp.contexto.slice(0, 120) : "";
  return (
    <section className="sr-page sr-contact" aria-labelledby="sr-contact-title">
      <header className="sr-page__head">
        <p className="eyebrow">MESSUTI ONE</p>
        <h1 id="sr-contact-title" className="display h1">{t.corporate.contactTitle}</h1>
        <p className="lead">{t.corporate.contactText}</p>
      </header>
      <LeadForm locale={lang} t={t.form} defaultInterest={interest} context={context} id="sr-consulta" />
    </section>
  );
}
