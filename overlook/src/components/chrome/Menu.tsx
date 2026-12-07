"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { nav, site } from "@/content/site";
import { ContourField } from "@/components/art/ContourField";
import { Cta, TextLink } from "@/components/ui/Cta";

type Props = {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
  booking: { href: string; label: string; kind: string };
  instagram: { handle: string; url: string };
};

export function Menu({ open, onClose, onNavigate, booking, instagram }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: reduce ? 0.01 : 0.9, ease: "power4.inOut" })
        .from("[data-menu-link]", { yPercent: 115, duration: reduce ? 0.01 : 1, ease: "expo.out", stagger: 0.045 }, reduce ? 0 : 0.42)
        .from("[data-menu-fade]", { opacity: 0, y: 16, duration: reduce ? 0.01 : 0.9, ease: "expo.out", stagger: 0.05 }, reduce ? 0 : 0.55)
        .from("[data-menu-rule]", { scaleX: 0, transformOrigin: "left", duration: reduce ? 0.01 : 1.2, ease: "expo.inOut" }, reduce ? 0 : 0.3);
      timeline.current = tl;
    }, el);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const tl = timeline.current;
    const el = root.current;
    if (!tl || !el) return;
    const main = document.getElementById("contenido");
    if (open) {
      restoreFocus.current = document.activeElement as HTMLElement | null;
      document.documentElement.classList.add("menu-open");
      main?.setAttribute("inert", "");
      tl.timeScale(1).play();
      window.setTimeout(() => firstLink.current?.focus({ preventScroll: true }), 120);
    } else if (tl.progress() > 0) {
      document.documentElement.classList.remove("menu-open");
      main?.removeAttribute("inert");
      tl.timeScale(1.8).reverse();
      restoreFocus.current?.focus?.({ preventScroll: true });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab" && root.current) {
        // Mantiene el foco dentro del menú y del botón que lo cierra.
        const focusables = [
          document.querySelector<HTMLElement>(".menu-button"),
          ...Array.from(root.current.querySelectorAll<HTMLElement>("a, button")),
        ].filter(Boolean) as HTMLElement[];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      ref={root}
      id="menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menú"
      aria-hidden={!open}
      inert={!open}
      className="menu-panel fixed inset-0 z-40 overflow-y-auto bg-ink text-paper"
      data-lenis-prevent
    >
      <ContourField className="pointer-events-none absolute -right-[20%] top-0 h-full w-[90%] text-steel/20" cx={820} cy={380} count={22} accent={false} />
      <div className="frame relative grid-12 min-h-full content-between gap-y-12 pb-8 pt-[calc(var(--header-h)+5vh)]">
        <nav aria-label="Menú" className="col-span-4 md:col-span-8 lg:col-span-8">
          <ol className="menu-list">
            {nav.map((item, i) => (
              <li key={item.id} className="mask">
                <a
                  ref={i === 0 ? firstLink : undefined}
                  href={`#${item.id}`}
                  data-menu-link
                  className="menu-link group flex items-baseline gap-4 md:gap-6"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(item.id);
                  }}
                >
                  <span className="micro w-8 shrink-0 text-steel">{String(i + 2).padStart(2, "0")}</span>
                  <span className="menu-word">{item.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <aside className="col-span-4 grid content-end gap-10 md:col-span-8 md:grid-cols-2 lg:col-span-4 lg:grid-cols-1" aria-label="Contacto">
          <div data-menu-fade className="grid gap-3">
            <p className="micro text-steel">Contacto</p>
            <TextLink href={booking.href} external className="t-lead">
              {booking.kind === "whatsapp" ? "WhatsApp" : "Mensaje directo"}
            </TextLink>
            <TextLink href={instagram.url} external className="t-lead">
              Instagram {instagram.handle}
            </TextLink>
            {site.email && (
              <TextLink href={`mailto:${site.email}`} className="t-lead" icon={false}>
                {site.email}
              </TextLink>
            )}
          </div>
          <div data-menu-fade className="grid gap-3">
            <p className="micro text-steel">Ubicación</p>
            <p className="t-lead">
              {site.city}, {site.country}
            </p>
            <p className="micro text-steel">{site.coordinates}</p>
          </div>
          <div data-menu-fade>
            <Cta
              href="#contacto"
              tone="paper"
              onClick={(event) => {
                event.preventDefault();
                onNavigate("contacto");
              }}
            >
              Solicitar un diagnóstico ejecutivo
            </Cta>
          </div>
        </aside>

        <div className="col-span-4 md:col-span-8 lg:col-span-12">
          <div data-menu-rule className="h-px bg-paper/20" />
          <div data-menu-fade className="micro mt-4 flex flex-wrap justify-between gap-3 text-steel">
            <span>
              {site.name} — {site.descriptor}
            </span>
            <span>{site.tagline}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
