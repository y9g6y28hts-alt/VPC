"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { useGsap } from "@/lib/hooks";
import { revealLines, riseIn } from "@/lib/reveal";
import { bookingChannel, contact, sectors, site } from "@/content/site";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { TextLink } from "@/components/ui/Cta";

const LEVELS = 7;

function BookingForm() {
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const booking = bookingChannel();

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus({ tone: "error", text: "Completá tu nombre y el de tu empresa para continuar." });
      return;
    }
    const data = new FormData(form);
    const lines = [
      "Hola Overlook, quiero agendar un diagnóstico ejecutivo.",
      `Nombre: ${String(data.get("nombre")).trim()}`,
      `Empresa: ${String(data.get("empresa")).trim()}`,
      data.get("sector") ? `Sector: ${data.get("sector")}` : "",
      String(data.get("mensaje") ?? "").trim() ? `Contexto: ${String(data.get("mensaje")).trim()}` : "",
    ].filter(Boolean);
    const message = lines.join("\n");
    const channel = bookingChannel(message);

    if (channel.kind === "instagram") {
      try {
        await navigator.clipboard.writeText(message);
        setStatus({ tone: "ok", text: "Copiamos tu mensaje. Pegalo en el chat de Instagram que se abrió." });
      } catch {
        setStatus({ tone: "ok", text: "Se abrió Instagram. Contanos tu empresa y el sector en el mensaje." });
      }
    } else {
      setStatus({ tone: "ok", text: "Abrimos WhatsApp con tu mensaje listo para enviar." });
    }
    window.open(channel.href, "_blank", "noopener,noreferrer");
  };

  return (
    <form className="booking-form grid gap-7" onSubmit={onSubmit} noValidate aria-describedby="form-help">
      <div className="grid gap-7 md:grid-cols-2">
        <label className="field">
          <span className="micro text-steel">Nombre *</span>
          <input name="nombre" type="text" autoComplete="name" required maxLength={80} />
        </label>
        <label className="field">
          <span className="micro text-steel">Empresa *</span>
          <input name="empresa" type="text" autoComplete="organization" required maxLength={120} />
        </label>
      </div>
      <label className="field">
        <span className="micro text-steel">Sector</span>
        <select name="sector" defaultValue="">
          <option value="">Seleccioná una opción</option>
          {sectors.items.map((sector) => (
            <option key={sector.key} value={sector.name}>
              {sector.name}
            </option>
          ))}
          <option value="Otro">Otro</option>
        </select>
      </label>
      <label className="field">
        <span className="micro text-steel">¿Qué querés resolver? (opcional)</span>
        <textarea name="mensaje" rows={3} maxLength={600} />
      </label>
      <div className="flex flex-col items-start gap-5 pt-2">
        <button type="submit" className="cta cta-paper roll-host" data-magnetic>
          <span className="cta-label">
            <span className="roll">
              <span>{booking.label}</span>
              <span aria-hidden="true">{booking.label}</span>
            </span>
          </span>
          <span className="cta-icon" aria-hidden="true">
            <ArrowUpRight size={18} strokeWidth={1.6} />
          </span>
        </button>
        <p id="form-help" className="micro text-steel">
          {booking.kind === "whatsapp"
            ? "Se abre WhatsApp con tu mensaje listo. No guardamos datos en este sitio."
            : "Se abre un mensaje directo de Instagram. No guardamos datos en este sitio."}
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
        <Eyebrow index="08" label="Contacto" className="text-steel" />
        <h2 id="contacto-title" data-title className="t-display mt-10 md:mt-14">
          <span className="block">{contact.title[0]}</span>
          <span className="silver-text block lg:pl-[16.6%]">{contact.title[1]}</span>
        </h2>

        <div className="grid-12 mt-[clamp(64px,9vw,144px)] gap-y-16">
          <div className="col-span-4 flex flex-col gap-10 md:col-span-8 lg:col-span-5">
            <p data-rise className="t-lead max-w-[34ch]">
              {contact.body}
            </p>
            <dl data-rise className="micro grid gap-0 border-t border-paper/15">
              <div className="flex justify-between gap-4 border-b border-paper/15 py-4">
                <dt className="text-steel">Ubicación</dt>
                <dd>
                  {site.city}, {site.country}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-paper/15 py-4">
                <dt className="text-steel">Instagram</dt>
                <dd>
                  <TextLink href={site.instagram.url} external icon={false} className="normal-case">
                    {site.instagram.handle}
                  </TextLink>
                </dd>
              </div>
              {site.email && (
                <div className="flex justify-between gap-4 border-b border-paper/15 py-4">
                  <dt className="text-steel">Correo</dt>
                  <dd>
                    <TextLink href={`mailto:${site.email}`} icon={false} className="normal-case">
                      {site.email}
                    </TextLink>
                  </dd>
                </div>
              )}
              {site.whatsapp && (
                <div className="flex justify-between gap-4 border-b border-paper/15 py-4">
                  <dt className="text-steel">WhatsApp</dt>
                  <dd>
                    <TextLink href={`https://wa.me/${site.whatsapp}`} external icon={false}>
                      +{site.whatsapp}
                    </TextLink>
                  </dd>
                </div>
              )}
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
        <div className="frame micro grid grid-cols-2 gap-4 border-t border-paper/15 py-6 text-steel md:grid-cols-4">
          <p>
            © {year} {site.name} — {site.descriptor}
          </p>
          <p className="hidden md:block">
            {site.city}, {site.country}
          </p>
          <p className="hidden md:block">{site.tagline}</p>
          <p className="text-right">
            <a href="#top" className="roll-host inline-flex items-center gap-2 text-paper">
              <span className="roll">
                <span>Volver arriba</span>
                <span aria-hidden="true">Volver arriba</span>
              </span>
              <ArrowUp size={13} strokeWidth={1.6} aria-hidden="true" />
            </a>
          </p>
        </div>
      </footer>
    </section>
  );
}
