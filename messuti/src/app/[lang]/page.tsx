import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { SiteHeader } from "@/corporate/SiteHeader";
import { SiteFooter } from "@/corporate/SiteFooter";
import { FacadeLines } from "@/corporate/FacadeLines";
import Image from "next/image";
import { Reveal, Lines } from "@/motion/Reveal";
import { LeadForm } from "@/leads/LeadForm";
import "@/corporate/corporate.css";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, "", t.meta.homeTitle, t.meta.homeDescription);
}

/** Parte un titular en líneas de longitud similar para el revelado. */
function splitLines(text: string, max = 18): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > max) {
      out.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) out.push(line);
  return out;
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const c = t.corporate;

  return (
    <>
      <SiteHeader locale={lang} t={t} />
      <main id="contenido">
        <Reveal>
          <section className="c-hero" data-intro-css>
            <FacadeLines />
            <div className="c-hero__inner">
              <p className="eyebrow" data-fade>{c.heroEyebrow}</p>
              <h1 className="display h1 c-hero__title">
                <Lines lines={splitLines(c.heroTitle)} />
              </h1>
              <div className="c-hero__foot">
                <p className="lead" data-fade>{c.heroLead}</p>
                <div className="c-hero__actions" data-fade>
                  <Link href={`/${lang}/messuti-one`} className="btn">
                    {c.heroCta} <span className="arrow" aria-hidden="true">→</span>
                  </Link>
                  <Link href={`/${lang}/contacto`} className="btn btn--ghost">
                    {c.heroSecondary}
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section id="principios" className="c-section c-principles" data-reveal-group>
            <header className="c-section__head">
              <p className="eyebrow" data-fade>{c.principlesEyebrow}</p>
              <h2 className="display h2"><Lines lines={[c.principlesTitle]} /></h2>
            </header>
            <ol className="c-principles__list">
              {c.principles.map((p, i) => (
                <li key={p.title} data-fade>
                  <span className="eyebrow">0{i + 1}</span>
                  <h3 className="display h3">{p.title}</h3>
                  <p className="muted">{p.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="desarrollos" className="c-section c-developments" data-reveal-group>
            <header className="c-section__head">
              <p className="eyebrow" data-fade>{c.developmentsEyebrow}</p>
              <h2 className="display h2"><Lines lines={[c.developmentsTitle]} /></h2>
            </header>
            <Link href={`/${lang}/messuti-one`} className="c-project" data-fade>
              <div className="c-project__media">
                <Image className="tower-elev" src="/renders/tower-dusk.webp" alt="" fill sizes="(max-width: 900px) 100vw, 58vw" />
                <span className="seal c-project__seal">{t.showroom.seals.concept}</span>
              </div>
              <div className="c-project__body">
                <span className="eyebrow">{c.oneLocation}</span>
                <h3 className="display c-project__name">MESSUTI ONE</h3>
                <span className="c-project__cta">
                  {c.oneCta} <span className="arrow" aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          </section>

          <section id="inversion" className="c-section c-invest" data-reveal-group>
            <div>
              <p className="eyebrow" data-fade>{c.investmentEyebrow}</p>
              <h2 className="display h2"><Lines lines={splitLines(c.investmentTitle, 16)} /></h2>
            </div>
            <div className="c-invest__body">
              <p className="lead" data-fade>{c.investmentText}</p>
              <div data-fade>
                <Link href={`/${lang}/contacto?interes=inversion`} className="btn btn--ghost">
                  {c.investmentCta} <span className="arrow" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </section>

          <section id="contacto" className="c-section c-contact" data-reveal-group>
            <div>
              <p className="eyebrow" data-fade>{c.contactEyebrow}</p>
              <h2 className="display h2"><Lines lines={[c.contactTitle]} /></h2>
              <p className="lead" data-fade style={{ marginTop: "1.5rem" }}>{c.contactText}</p>
            </div>
            <div data-fade>
              <LeadForm locale={lang} t={t.form} id="home-consulta" />
            </div>
          </section>
        </Reveal>
      </main>
      <SiteFooter locale={lang} t={t} />
    </>
  );
}
