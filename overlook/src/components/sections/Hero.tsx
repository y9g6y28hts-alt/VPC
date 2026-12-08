"use client";

import { useCallback, useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { useGsap } from "@/lib/hooks";
import { finePointer } from "@/lib/device";
import { introReveal } from "@/lib/intro";
import { site, whatsappHref } from "@/content/site";
import { useI18n } from "@/lib/i18n";
import { TerrainView } from "@/components/three/TerrainView";
import { Cta, TextLink } from "@/components/ui/Cta";

export function Hero() {
  const { t } = useI18n();
  const hero = t.hero;
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLSpanElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  const onView = useCallback((degrees: number) => {
    if (viewRef.current) viewRef.current.textContent = `${String(degrees).padStart(2, "0")}°`;
  }, []);

  useGsap(() => {
    const html = document.documentElement;
    const root = track.current!;
    // Elementos resueltos de antemano: el callback se ejecuta dentro del contexto de la intro.
    const lines = root.querySelectorAll("[data-hero-line] > *");
    const fades = root.querySelectorAll("[data-hero-fade]");
    const enter = () => {
      const tl = gsap.timeline({ onComplete: () => html.classList.add("hero-in") });
      tl.fromTo(lines, { y: 0, yPercent: 108 }, { y: 0, yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.12 }, 0.2)
        .fromTo(fades, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.15, ease: "expo.out", stagger: 0.07 }, 0.55);
    };
    const off = html.classList.contains("hero-in") ? () => {} : introReveal.on(enter);

    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // El ascenso: el titular se separa y se eleva mientras la cámara sube.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: track.current,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 0.85)}`,
            scrub: 0.8,
          },
        })
        .to("[data-hero-l1]", { yPercent: -55, ease: "none" }, 0)
        .to("[data-hero-l2]", { yPercent: -22, ease: "none" }, 0)
        .to("[data-hero-copy]", { y: -70, opacity: 0, ease: "none" }, 0)
        .to("[data-hero-meta]", { opacity: 0, ease: "none" }, 0.1)
        .to("[data-hero-title]", { opacity: 0, ease: "power2.in" }, 0.2);
    });
    return () => {
      off();
      mm.revert();
    };
  }, track);

  // Cruz de observación: reemplaza al cursor sobre el terreno, no sobre los controles.
  useEffect(() => {
    const zone = stage.current;
    const cursor = cursorRef.current;
    if (!zone || !cursor || !finePointer()) return;
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.18, ease: "power3.out" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.18, ease: "power3.out" });
    const move = (event: PointerEvent) => {
      const rect = zone.getBoundingClientRect();
      xTo(event.clientX - rect.left);
      yTo(event.clientY - rect.top);
      const interactive = (event.target as Element).closest("a, button");
      cursor.dataset.state = interactive ? "hidden" : "visible";
    };
    const leave = () => (cursor.dataset.state = "hidden");
    zone.addEventListener("pointermove", move);
    zone.addEventListener("pointerleave", leave);
    return () => {
      zone.removeEventListener("pointermove", move);
      zone.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section ref={track} id="top" data-theme="light" aria-labelledby="hero-title" className="relative h-[285svh] bg-paper text-ink motion-reduce:h-svh">
      <div ref={stage} className="hero-stage sticky top-0 h-svh overflow-hidden">
        <TerrainView track={track} onView={onView} />
        <div className="hero-veil pointer-events-none absolute inset-0" aria-hidden="true" />
        <div ref={cursorRef} className="hero-cursor" data-state="hidden" aria-hidden="true">
          <span />
        </div>

        <div className="frame relative z-10 flex h-full flex-col pb-5 pt-[calc(var(--header-h)+20px)] md:pb-7">
          <div className="grid-12 micro" data-hero-meta>
            <p className="col-span-2 flex items-center gap-3 md:col-span-4" data-hero-fade>
              <span className="cross" aria-hidden="true" />
              <span>
                {site.name} — {site.descriptor}
              </span>
            </p>
            <p className="hidden text-graphite xl:col-span-4 xl:col-start-6 xl:block" data-hero-fade>
              {t.ui.servicesLine}
            </p>
            <p className="col-span-2 text-end text-graphite md:col-span-4 lg:col-span-3 lg:col-start-10" data-hero-fade dir="ltr">
              {t.ui.coords}
            </p>
          </div>

          <div className="hero-head relative mt-auto">
            <h1 id="hero-title" data-hero-title className="hero-title">
              <span className="sr-only">{site.name}: </span>
              <span className="mask" data-hero-line data-hero-l1>
                <span>{hero.headline[0]}</span>
              </span>
              <span className="mask hero-l2" data-hero-line data-hero-l2>
                <span>{hero.headline[1]}</span>
              </span>
            </h1>

            <div data-hero-copy className="hero-copy">
              <p className="t-body max-w-[34ch] text-graphite md:max-w-[38ch]" data-hero-fade>
                {hero.body}
              </p>
              <div className="hero-ctas mt-6 flex flex-col items-start gap-5 sm:flex-row sm:items-center" data-hero-fade>
                <Cta href={whatsappHref(t.contact.greeting)} external className="w-full justify-between sm:w-auto">
                  {hero.primaryCta}
                </Cta>
                <TextLink href="#casos" className="text-[15px] font-medium">
                  {hero.secondaryCta}
                </TextLink>
              </div>
            </div>
          </div>

          <div className="micro mt-6 flex items-end justify-between gap-4 text-graphite md:mt-8" data-hero-meta>
            <p data-hero-fade className="hidden md:block">
              {t.ui.city}, {t.ui.country} ·{" "}
              <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="text-ink hover:text-signal" dir="ltr">
                {site.instagram.handle}
              </a>
            </p>
            <p data-hero-fade className="flex items-center gap-2" aria-hidden="true">
              <span className="inline-block h-px w-6 bg-current" />
              {t.ui.view} <span ref={viewRef} className="tabular-nums text-ink">04°</span>
            </p>
            <a href="#manifiesto" data-hero-fade className="hero-scroll flex items-center gap-2 text-ink">
              {t.ui.scroll}
              <span className="hero-scroll-icon" aria-hidden="true">
                <ArrowDown size={13} strokeWidth={1.6} />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
