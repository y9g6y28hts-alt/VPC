"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { introDone } from "@/lib/intro";
import { scrollToId, useLenis } from "@/lib/smooth-scroll";
import { bookingChannel, nav, site } from "@/content/site";
import { LogoMark, Wordmark } from "./Logo";
import { Menu } from "./Menu";

/** Devuelve el tema de la sección que cruza la línea indicada (px desde arriba). */
export function themeAt(line: number) {
  const sections = Array.from(document.querySelectorAll<HTMLElement>("main [data-theme]"));
  let theme = "light";
  for (const section of sections) {
    const rect = section.getBoundingClientRect();
    if (rect.top <= line && rect.bottom > line) theme = section.dataset.theme ?? theme;
  }
  return theme;
}

export function Header() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  const lenis = useLenis();
  openRef.current = open;

  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    const update = () => {
      if (!openRef.current) header.dataset.theme = themeAt(36);
    };
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        update();
        const y = self.scroll();
        const hide = self.direction === 1 && y > window.innerHeight * 0.9 && !openRef.current;
        header.classList.toggle("is-hidden", hide);
        header.classList.toggle("is-scrolled", y > 24);
      },
      onRefresh: update,
    });
    update();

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

  const booking = bookingChannel();

  return (
    <>
      <header ref={ref} data-header data-theme="light" className="site-header fixed inset-x-0 top-0 z-50">
        <div className="frame flex h-[var(--header-h)] items-center justify-between gap-6">
          <a href="#top" aria-label="Overlook — volver al inicio" className="flex items-center gap-2.5" data-logo>
            <span data-header-item className="inline-flex">
              <LogoMark className="h-[22px] w-[22px]" />
            </span>
            <Wordmark />
          </a>

          <nav aria-label="Principal" className="hidden xl:block">
            <ul className="flex items-center gap-7">
              {nav.slice(0, 6).map((item) => (
                <li key={item.id} data-header-item>
                  <a href={`#${item.id}`} className="roll-host micro !text-[11.5px]">
                    <span className="roll">
                      <span>{item.label}</span>
                      <span aria-hidden="true">{item.label}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2" data-header-item>
            <a href="#contacto" className="header-pill roll-host hidden md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
              <span className="roll">
                <span>Diagnóstico ejecutivo</span>
                <span aria-hidden="true">Diagnóstico ejecutivo</span>
              </span>
            </a>
            <button
              type="button"
              className="menu-button roll-host"
              aria-expanded={open}
              aria-controls="menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="roll micro !text-[11.5px]">
                <span>{open ? "Cerrar" : "Menú"}</span>
                <span aria-hidden="true">{open ? "Cerrar" : "Menú"}</span>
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
