"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/design-system/Wordmark";
import { LangSwitch } from "@/design-system/LangSwitch";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";
import { soundOff, soundOn } from "./sound";

export interface MenuItem {
  id: string;
  href: string;
  label: string;
  icon: IconName;
  available: boolean;
  /** Prefijo de ruta que marca el ítem como activo (si difiere de href). */
  match?: string;
  /** Etiqueta aclaratoria (p. ej. "Conceptual"). */
  tag?: string;
}

type IconName = "home" | "building" | "levels" | "units" | "model" | "amenities" | "progress" | "video" | "brochure" | "location" | "contact" | "corporate";

/** Íconos lineales propios (24 × 24, trazo 1). */
function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, string> = {
    home: "M4 11 12 4l8 7M6 9.5V20h12V9.5",
    building: "M7 21V4h10v17M4 21h16M10 8h1M13 8h1M10 12h1M13 12h1M10 16h1M13 16h1",
    levels: "M12 4 3 8.5l9 4.5 9-4.5L12 4ZM3 12.5l9 4.5 9-4.5M3 16.5 12 21l9-4.5",
    units: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    model: "M3 20h18M5 20V9l7-5 7 5v11M10 20v-6h4v6",
    amenities: "M3 17c2 0 2-1.5 4.5-1.5S10 17 12 17s2-1.5 4.5-1.5S19 17 21 17M7 14V5a2 2 0 0 1 4 0M13 14V5a2 2 0 0 1 4 0M7 9h6",
    progress: "M4 20h16M6 20V10l4-3 4 3v10M14 13h4v7M9 13h2",
    video: "M4 6h16v12H4zM10 9.5v5l4-2.5-4-2.5Z",
    brochure: "M6 3h9l3 3v15H6zM15 3v3h3M9 11h6M9 15h6",
    location: "M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
    contact: "M4 6h16v12H4zM4 7l8 6 8-6",
    corporate: "M14 5h5v5M19 5l-8 8M10 5H5v14h14v-5",
  };
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

interface Props {
  locale: Locale;
  t: Dictionary;
  menu: MenuItem[];
}

export function ShowroomChrome({ locale, t, menu }: Props) {
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(false);
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const base = `/${locale}/messuti-one`;

  const chapters = [
    { n: "01", href: `${base}/edificio`, label: t.showroom.chapters.building, match: [`${base}/edificio`, `${base}/pisos`] },
    { n: "02", href: `${base}/unidades`, label: t.showroom.chapters.units, match: [`${base}/unidades`] },
    { n: "03", href: `${base}/ubicacion`, label: t.showroom.chapters.location, match: [`${base}/ubicacion`] },
  ];

  useEffect(() => setOpen(false), [pathname]);

  // Animación del menú lateral (V2: panel desde la izquierda, ítems escalonados)
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const { gsap } = getGsap();
    const items = el.querySelectorAll("[data-menu-item]");
    if (open) {
      el.hidden = false;
      document.documentElement.style.overflow = "hidden";
      if (prefersReducedMotion()) return;
      gsap.fromTo(el.querySelector(".side-menu__panel"), { xPercent: -100 }, { xPercent: 0, duration: 0.7, ease: "expo.out" });
      gsap.fromTo(el.querySelector(".side-menu__scrim"), { opacity: 0 }, { opacity: 1, duration: 0.5 });
      gsap.fromTo(items, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.03, delay: 0.12 });
      (el.querySelector("[data-menu-item] a, [data-menu-item] button, .side-menu__close") as HTMLElement | null)?.focus({ preventScroll: true });
    } else if (!el.hidden) {
      document.documentElement.style.overflow = "";
      if (prefersReducedMotion()) {
        el.hidden = true;
        return;
      }
      gsap.to(el.querySelector(".side-menu__panel"), { xPercent: -100, duration: 0.45, ease: "expo.in" });
      gsap.to(el.querySelector(".side-menu__scrim"), { opacity: 0, duration: 0.4, onComplete: () => void (el.hidden = true) });
      toggle.current?.focus({ preventScroll: true });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && panel.current) {
        const focusables = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const toggleSound = () => {
    if (sound) {
      soundOff();
      setSound(false);
    } else setSound(soundOn());
  };
  useEffect(() => () => soundOff(), []);

  // Al desplazarse en páginas de contenido, una franja degradada separa el menú del texto que pasa por detrás
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pathname]);

  const isActive = (href: string) => (href === base || href === `/${locale}` ? pathname === href : pathname?.startsWith(href));

  return (
    <>
      <header className="sr-chrome" data-scrolled={scrolled || undefined}>
        <div className="sr-chrome__start">
          <button ref={toggle} className="sr-menu-btn" aria-label={t.common.menu} aria-expanded={open} aria-controls="side-menu" onClick={() => setOpen(true)}>
            <span className="sr-menu-btn__lines" aria-hidden="true">
              <span />
              <span />
            </span>
            <span className="sr-menu-btn__label" aria-hidden="true">{t.common.menu}</span>
          </button>
          <Link href={base} className="sr-chrome__brand" aria-label="MESSUTI ONE">
            <Wordmark sub="One" />
          </Link>
        </div>
        <nav className="sr-tabs" aria-label="MESSUTI ONE">
          {chapters.map((c) => {
            const active = c.match.some((m) => pathname?.startsWith(m));
            return (
              <Link key={c.n} href={c.href} className="sr-tab" aria-current={active ? "page" : undefined}>
                <span className="sr-tab__n">{c.n}</span>
                <span className="sr-tab__label">{c.label}</span>
              </Link>
            );
          })}
          <button type="button" className="sr-sound" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? t.showroom.sound.off : t.showroom.sound.on} title={t.showroom.sound.label}>
            <span aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </button>
          <Link href={`${base}/contacto`} className="sr-tab sr-tab--cta" aria-current={pathname?.startsWith(`${base}/contacto`) ? "page" : undefined}>
            {t.common.consult}
          </Link>
        </nav>
      </header>

      <div id="side-menu" ref={panel} className="side-menu" hidden>
        <div className="side-menu__scrim" onClick={() => setOpen(false)} />
        <div className="side-menu__panel" role="dialog" aria-modal="true" aria-label={t.common.menu}>
          <div className="side-menu__head">
            <Wordmark sub="One" />
            <button className="side-menu__close" onClick={() => setOpen(false)} aria-label={t.common.close}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <ul className="side-menu__list">
            {menu.map((item) => (
              <li key={item.id} data-menu-item>
                <Link href={item.href} className="side-menu__item" aria-current={isActive(item.match ?? item.href) ? "page" : undefined} data-available={item.available}>
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                  {!item.available && <span className="side-menu__tag">{t.common.pendingShort}</span>}
                  {item.available && item.tag && <span className="side-menu__tag side-menu__tag--soft">{item.tag}</span>}
                </Link>
              </li>
            ))}
          </ul>
          <div className="side-menu__foot" data-menu-item>
            <LangSwitch current={locale} label={t.common.language} />
          </div>
        </div>
      </div>
    </>
  );
}
