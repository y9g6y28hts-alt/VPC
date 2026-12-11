import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { SiteHeader } from "@/corporate/SiteHeader";
import { SiteFooter } from "@/corporate/SiteFooter";
import { Reveal, Lines } from "@/motion/Reveal";
import { LeadForm } from "@/leads/LeadForm";
import { interests, type Interest } from "@/leads/schema";
import "@/corporate/corporate.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/contacto">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, "/contacto", t.nav.contact, t.corporate.contactText);
}

export default async function Contact({ params, searchParams }: PageProps<"/[lang]/contacto">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const sp = await searchParams;
  const raw = typeof sp.interes === "string" ? sp.interes : "";
  const interest: Interest = (interests as readonly string[]).includes(raw) ? (raw as Interest) : "general";
  const context = typeof sp.contexto === "string" ? sp.contexto.slice(0, 120) : "";

  return (
    <>
      <SiteHeader locale={lang} t={t} />
      <main id="contenido" className="c-page">
        <Reveal>
          <section className="c-section c-contact c-contact--page" data-reveal-group>
            <div>
              <p className="eyebrow" data-fade>{t.corporate.contactEyebrow}</p>
              <h1 className="display h2"><Lines lines={[t.corporate.contactTitle]} /></h1>
              <p className="lead" data-fade style={{ marginTop: "1.5rem" }}>{t.corporate.contactText}</p>
            </div>
            <div data-fade>
              <LeadForm locale={lang} t={t.form} defaultInterest={interest} context={context} id="contacto" />
            </div>
          </section>
        </Reveal>
      </main>
      <SiteFooter locale={lang} t={t} />
    </>
  );
}
