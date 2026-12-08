"use client";

import { useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { introDone, introReveal } from "@/lib/intro";
import { site } from "@/content/site";
import { useI18n } from "@/lib/i18n";

const LETTERS = "OVERLOOK".split("");

/**
 * Apertura cinematográfica (≈2,6 s; ≈1,2 s en visitas repetidas de la misma sesión).
 * El horizonte se dibuja, OVERLOOK emerge a través de él mientras su ancho se abre,
 * la pantalla se parte en el horizonte y la palabra viaja hasta la navegación.
 */
export function Intro() {
  const { t } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useIsoLayoutEffect(() => {
    (window as Window & { __ovk?: boolean }).__ovk = true;
    const html = document.documentElement;
    const mode = html.classList.contains("intro") ? "full" : html.classList.contains("intro-short") ? "short" : "none";
    const el = root.current;

    const finish = () => {
      html.classList.remove("intro", "intro-short");
      html.classList.add("hero-in");
      try {
        sessionStorage.setItem("ovk-intro", "1");
      } catch {}
      introReveal.fire();
      introDone.fire();
      setGone(true);
    };

    if (mode === "none" || !el) {
      finish();
      return;
    }

    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const ctx = gsap.context(() => {
      const word = el.querySelector<HTMLElement>("[data-intro-word]")!;
      const wordMask = el.querySelector<HTMLElement>("[data-intro-mask]")!;
      const chars = el.querySelectorAll<HTMLElement>("[data-intro-char]");
      const tl = gsap.timeline({ onComplete: finish });

      const flip = () => {
        const target = document.querySelector<HTMLElement>("header [data-logo-word]");
        if (!target) return;
        wordMask.style.overflow = "visible";
        const from = word.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        const scale = to.width / from.width;
        gsap.to(word, {
          x: `+=${to.left - from.left}`,
          y: `+=${to.top - from.top}`,
          scale,
          transformOrigin: "0 0",
          duration: mode === "full" ? 1.15 : 1,
          ease: "power4.inOut",
        });
      };

      if (mode === "full") {
        // fromTo explícitos: el CSS ya deja cada pieza en su estado inicial antes de hidratar.
        tl.fromTo("[data-intro-corner]", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.05 }, 0)
          .fromTo("[data-intro-line]", { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "expo.inOut" }, 0.05)
          .fromTo(chars, { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 1.05, ease: "expo.out", stagger: 0.045 }, 0.32)
          .fromTo(word, { "--wdth": 75, letterSpacing: "0.34em" }, { "--wdth": 100, letterSpacing: "0.06em", duration: 1.3, ease: "expo.out" }, 0.32)
          .fromTo("[data-intro-sub]", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out" }, 0.85)
          .addLabel("split", 1.55);
      } else {
        tl.set(word, { "--wdth": 100, letterSpacing: "0.06em" }).addLabel("split", 0.12);
      }

      tl.call(() => introReveal.fire(), [], "split")
        .call(flip, [], "split")
        .to("[data-intro-top]", { yPercent: -100, duration: 1.1, ease: "power4.inOut" }, "split")
        .to("[data-intro-bottom]", { yPercent: 100, duration: 1.1, ease: "power4.inOut" }, "split")
        .to("[data-intro-line]", { scaleX: 0, opacity: 0, duration: 0.7, ease: "power3.in" }, "split")
        .to("[data-intro-corner], [data-intro-sub]", { opacity: 0, duration: 0.4, ease: "power2.out" }, "split")
        .set({}, {}, mode === "full" ? "split+=1.2" : "split+=1.05");
    }, el);

    return () => ctx.revert();
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className="intro-layer fixed inset-0 z-[100]" aria-hidden="true">
      <div data-intro-top className="absolute inset-x-0 top-0 h-1/2 bg-paper" />
      <div data-intro-bottom className="absolute inset-x-0 bottom-0 h-1/2 bg-paper" />

      <div className="frame micro pointer-events-none absolute inset-0 flex flex-col justify-between py-6 text-ink md:py-8">
        <div className="flex justify-between gap-6">
          <span data-intro-corner className="flex items-center gap-3">
            <span className="cross" />
            {site.name} — {site.descriptor}
          </span>
          <span data-intro-corner className="hidden items-center gap-3 md:flex">
            {t.ui.city}, {t.ui.country}
            <span className="cross" />
          </span>
        </div>
        <div className="flex justify-between gap-6">
          <span data-intro-corner className="flex items-center gap-3">
            <span className="cross" />
            <span dir="ltr">{t.ui.coords}</span>
          </span>
          <span data-intro-corner className="flex items-center gap-3">
            {site.tagline}
            <span className="cross" />
          </span>
        </div>
      </div>

      <div data-intro-line className="absolute inset-x-0 top-1/2 h-px bg-ink" />

      <div className="absolute inset-x-0 bottom-1/2 flex justify-center">
        <div data-intro-mask className="overflow-clip">
          <span data-intro-word className="logo-word intro-word block">
            {LETTERS.map((letter, i) => (
              <span key={i} data-intro-char className="inline-block">
                {letter}
              </span>
            ))}
          </span>
        </div>
      </div>
      <p data-intro-sub className="micro absolute inset-x-0 top-1/2 mt-4 text-center text-graphite">
        See beyond. Build above.
      </p>
    </div>
  );
}
