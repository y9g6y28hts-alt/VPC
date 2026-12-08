"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { introDone } from "@/lib/intro";
import { scrollToId, useLenis } from "@/lib/smooth-scroll";
import { useI18n } from "@/lib/i18n";
import { onModeChange } from "@/lib/theme";
import { sectionIds, site, whatsappHref } from "@/content/site";
import { themeAtLine, refreshSections } from "@/lib/sections";
import { LogoMark, Wordmark } from "./Logo";
import { Menu } from "./Menu";
import { LanguageSwitch, ModeToggle } from "./Controls";

/** Devuelve el tema de la sección que cruza la línea indicada (px desde arriba). */
export function themeAt(line: number) {
  if (document.documentElement.dataset.mode === "dark") return "dark";
  return themeAtLine(line);
}

export function Header() {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  const lenis = useLenis();
  openRef.current = open;

  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    let theme = "";
    const update = (scroll?: number) => {
      if (openRef.current) return;
      const next = document.documentElement.dataset.mode === "dark" ? "dark" : themeAtLine(36, scroll);
      if (next !== theme) header.dataset.theme = theme = next;
    };
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        update(y);
        const hide = self.direction === 1 && y > window.innerHeight * 0.9 && !openRef.current;
        header.classList.toggle("is-hidden", hide);
        header.classList.toggle("is-scrolled", y > 24);
      },
      onRefresh: () => {
        refreshSections();
        theme = "";
        update();
      },
    });
    update();
    const offMode = onModeChange(() => {
      theme = "";
      update();
    });

    // Entrada de la navegación cuando termina la apertura.
    const items = header.querySelectorAll("[data-header-item]");
    const html = document.documentElement;
    let off = () => {};
    if (html.classList.contains("intro") || html.classList.contains("intro-short")) {
      gsap.set(items, { opacity: 0, y: -12 });
      off = introDone.on(() => {
        gsap.to(items, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.06 });
      });
    }
    return () => {
      trigger.kill();
      off();
      offMode();
    };
  }, []);

  const close = useCallback(() => setOpen(false), []);
  const navigate = useCallback(
    (id: string) => {
      setOpen(false);
      lenis?.start();
      requestAnimationFrame(() => scrollToId(id, lenis));
    },
    [lenis],
  );

  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    if (open) {
      header.dataset.theme = "dark";
      header.classList.remove("is-hidden");
      lenis?.stop();
    } else {
      header.dataset.theme = themeAt(36);
      if (!document.documentElement.classList.contains("intro")) lenis?.start();
    }
  }, [open, lenis]);

  const booking = whatsappHref(t.contact.greeting);

  return (
    <>
      <header ref={ref} data-header data-theme="light" className="site-header fixed inset-x-0 top-0 z-50">
        <div className="frame flex h-[var(--header-h)] items-center justify-between gap-4 md:gap-6">
          <a href="#top" aria-label={t.ui.home} className="flex items-center gap-2.5" data-logo dir="ltr">
            <span data-header-item className="inline-flex">
              <LogoMark className="h-[22px] w-[22px]" />
            </span>
            <Wordmark />
          </a>

          <nav aria-label={t.ui.primaryNav} className="hidden xl:block">
            <ul className="flex items-center gap-7">
              {sectionIds.slice(0, 6).map((id) => (
                <li key={id} data-header-item>
                  <a href={`#${id}`} className="roll-host micro nav-link">
                    <span className="roll">
                      <span>{t.nav[id]}</span>
                      <span aria-hidden="true">{t.nav[id]}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1.5 md:gap-2" data-header-item>
            <LanguageSwitch className="hidden md:block" />
            <ModeToggle />
            <a href={booking} target="_blank" rel="noopener noreferrer" className="header-pill roll-host hidden md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
              <span className="roll">
                <span>{t.ui.pill}</span>
                <span aria-hidden="true">{t.ui.pill}</span>
              </span>
            </a>
            <button
              type="button"
              className="menu-button roll-host"
              aria-expanded={open}
              aria-controls="menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="roll micro nav-link">
                <span>{open ? t.ui.close : t.ui.menu}</span>
                <span aria-hidden="true">{open ? t.ui.close : t.ui.menu}</span>
              </span>
              <span className={`menu-icon ${open ? "is-open" : ""}`} aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>
      <Menu open={open} onClose={close} onNavigate={navigate} booking={booking} instagram={site.instagram} />
    </>
  );
}
