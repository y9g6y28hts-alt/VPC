"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { useGsap } from "@/lib/hooks";
import { revealLines, riseIn } from "@/lib/reveal";
import { site, whatsappHref } from "@/content/site";
import { useI18n } from "@/lib/i18n";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { TextLink } from "@/components/ui/Cta";

const LEVELS = 7;

function BookingForm() {
  const { t } = useI18n();
  const c = t.contact;
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus({ tone: "error", text: c.error });
      return;
    }
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const message = [
      c.greeting,
      `${c.fieldName}: ${value("nombre")}`,
      `${c.fieldCompany}: ${value("empresa")}`,
      value("sector") ? `${c.fieldSector}: ${value("sector")}` : "",
      value("mensaje") ? `${c.fieldContext}: ${value("mensaje")}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    setStatus({ tone: "ok", text: c.ok });
    window.open(whatsappHref(message), "_blank", "noopener,noreferrer");
  };

  return (
    <form className="booking-form grid gap-7" onSubmit={onSubmit} noValidate aria-describedby="form-help">
      <div className="grid gap-7 md:grid-cols-2">
        <label className="field">
          <span className="micro text-steel">{c.name}</span>
          <input name="nombre" type="text" autoComplete="name" required maxLength={80} />
        </label>
        <label className="field">
          <span className="micro text-steel">{c.company}</span>
          <input name="empresa" type="text" autoComplete="organization" required maxLength={120} />
        </label>
      </div>
      <label className="field">
        <span className="micro text-steel">{c.sector}</span>
        <select name="sector" defaultValue="">
          <option value="">{c.select}</option>
          {t.sectors.items.map((sector) => (
            <option key={sector.key} value={sector.name}>
              {sector.name}
            </option>
          ))}
          <option value={c.other}>{c.other}</option>
        </select>
      </label>
      <label className="field">
        <span className="micro text-steel">{c.message}</span>
        <textarea name="mensaje" rows={3} maxLength={600} />
      </label>
      <div className="flex flex-col items-start gap-5 pt-2">
        <button type="submit" className="cta cta-paper roll-host" data-magnetic>
          <span className="cta-label">
            <span className="roll">
              <span>{c.cta}</span>
              <span aria-hidden="true">{c.cta}</span>
            </span>
          </span>
          <span className="cta-icon" aria-hidden="true">
            <ArrowUpRight size={18} strokeWidth={1.6} />
          </span>
        </button>
        <p id="form-help" className="micro text-steel">
          {c.help}
        </p>
        <p role="status" aria-live="polite" className={`text-[15px] ${status?.tone === "error" ? "text-signal" : "text-paper"}`}>
          {status?.text}
        </p>
      </div>
    </form>
  );
}

/** Firma final: la palabra OVERLOOK apilada en niveles que se construyen hacia arriba. */
function Levels() {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const fit = () => {
      const probe = el.querySelector<HTMLElement>("[data-probe]");
      if (!probe) return;
      probe.style.fontSize = "100px";
      const width = probe.getBoundingClientRect().width;
      if (width) el.style.setProperty("--levels-size", `${(el.clientWidth / width) * 100}px`);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrap} className="levels relative" aria-hidden="true">
      <span data-probe className="levels-word pointer-events-none invisible absolute left-0 top-0">
        OVERLOOK
      </span>
      {Array.from({ length: LEVELS }, (_, i) => (
        <div key={i} data-level className="level" style={{ ["--i" as string]: i }}>
          <span className="levels-word">OVERLOOK</span>
        </div>
      ))}
    </div>
  );
}

export function Contact({ year }: { year: number }) {
  const { t } = useI18n();
  const contact = t.contact;
  const root = useRef<HTMLElement>(null);

  useGsap(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      revealLines(el.querySelector("[data-title]")!, { stagger: 0.1 });
      riseIn(el.querySelectorAll("[data-rise]"), el.querySelector("[data-rise]")!, { stagger: 0.08 });
      riseIn(el.querySelectorAll(".booking-form .field, .booking-form button"), el.querySelector(".booking-form")!, { stagger: 0.06 });
      // Los niveles se construyen de abajo hacia arriba.
      const levels = Array.from(el.querySelectorAll<HTMLElement>("[data-level]")).reverse();
      gsap.fromTo(
        levels,
        { "--grow": 0 },
        {
          "--grow": 1,
          ease: "power2.out",
          stagger: 0.12,
          scrollTrigger: { trigger: el.querySelector(".levels"), start: "top 92%", end: "bottom bottom", scrub: 0.8 },
        },
      );
    });
    return () => mm.revert();
  }, root);

  return (
    <section ref={root} id="contacto" data-theme="dark" aria-labelledby="contacto-title" className="relative overflow-hidden bg-ink text-paper">
      <div className="frame pt-[var(--section-space)]">
        <Eyebrow index="08" label={t.nav.contacto} className="text-steel" />
        <h2 id="contacto-title" data-title className="t-display mt-10 md:mt-14">
          <span className="block">{contact.title[0]}</span>
          <span className="silver-text block lg:ps-[16.6%]">{contact.title[1]}</span>
        </h2>

        <div className="grid-12 mt-[clamp(64px,9vw,144px)] gap-y-16">
          <div className="col-span-4 flex flex-col gap-10 md:col-span-8 lg:col-span-5">
            <p data-rise className="t-lead max-w-[34ch]">
              {contact.body}
            </p>
            <dl data-rise className="micro grid gap-0 border-t border-paper/15">
              {[
                { term: t.ui.location, value: `${t.ui.city}, ${t.ui.country}` },
                { term: "WhatsApp", value: site.whatsappDisplay, href: whatsappHref(contact.greeting) },
                { term: "Instagram", value: site.instagram.handle, href: site.instagram.url },
                { term: "LinkedIn", value: "overlook-x", href: site.linkedin.url },
                ...(site.email ? [{ term: "Email", value: site.email, href: `mailto:${site.email}` }] : []),
              ].map((row) => (
                <div key={row.term} className="flex justify-between gap-4 border-b border-paper/15 py-4">
                  <dt className="text-steel">{row.term}</dt>
                  <dd>
                    {row.href ? (
                      <TextLink href={row.href} external={!row.href.startsWith("mailto:")} icon={false} className="normal-case">
                        <span dir="ltr">{row.value}</span>
                      </TextLink>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
            <BookingForm />
          </div>
        </div>
      </div>

      <footer className="mt-[clamp(96px,12vw,200px)]">
        <div className="frame">
          <Levels />
        </div>
        <div className="frame micro grid grid-cols-2 items-center gap-4 border-t border-paper/15 py-6 text-steel md:grid-cols-4">
          <p>
            © {year} {site.name} — {site.descriptor}
          </p>
          <p className="hidden md:block">
            {t.ui.city}, {t.ui.country}
          </p>
          <ul className="col-span-2 row-start-2 flex gap-5 md:col-span-1 md:row-start-auto" aria-label={t.ui.social}>
            {[
              { label: "WhatsApp", href: whatsappHref(contact.greeting) },
              { label: "Instagram", href: site.instagram.url },
              { label: "LinkedIn", href: site.linkedin.url },
            ].map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="roll-host text-paper">
                  <span className="roll">
                    <span>{link.label}</span>
                    <span aria-hidden="true">{link.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="text-end">
            <a href="#top" className="roll-host inline-flex items-center gap-2 text-paper">
              <span className="roll">
                <span>{t.ui.backTop}</span>
                <span aria-hidden="true">{t.ui.backTop}</span>
              </span>
              <ArrowUp size={13} strokeWidth={1.6} aria-hidden="true" />
            </a>
          </p>
        </div>
      </footer>
    </section>
  );
}
