"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, SplitText } from "@/lib/gsap";
import { useGsap } from "@/lib/hooks";
import { revealLines, riseIn, scrubWords } from "@/lib/reveal";
import { manifesto } from "@/content/site";
import { Eyebrow } from "@/components/ui/Eyebrow";

/** Generador determinista para que la dispersión sea idéntica en cada carga. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGsap(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // El plano negro se eleva sobre la portada desde un marco.
      gsap.fromTo(
        el,
        { clipPath: "inset(14vh 7vw 0vh 7vw)" },
        {
          clipPath: "inset(0vh 0vw 0vh 0vw)",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top 12%", scrub: true },
        },
      );
      gsap.from("[data-manifesto-inner]", {
        yPercent: 6,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true },
      });

      el.querySelectorAll("[data-lines]").forEach((node) => revealLines(node));
      el.querySelectorAll("[data-scrub]").forEach((node) => scrubWords(node, { from: 0.16 }));
      riseIn(el.querySelectorAll("[data-rise]"), el.querySelector("[data-rise]")!, { stagger: 0.12 });
      gsap.from("[data-manifesto-rule]", {
        scaleX: 0,
        transformOrigin: "left",
        duration: 1.6,
        ease: "expo.inOut",
        scrollTrigger: { trigger: "[data-manifesto-rule]", start: "top 90%", once: true },
      });

      // "piezas sueltas" se dispersa; "sistemas de crecimiento" se ensambla.
      const loose = SplitText.create("[data-loose]", { type: "chars", charsClass: "split-char" });
      const build = SplitText.create("[data-build]", { type: "words,chars", charsClass: "split-char silver-text" });
      const random = seeded(7);
      const closing = gsap.timeline({
        scrollTrigger: { trigger: "[data-closing]", start: "top 88%", end: "bottom 55%", scrub: 0.9 },
      });
      closing.to(
        loose.chars,
        {
          x: () => (random() - 0.5) * 70,
          y: () => (random() - 0.5) * 46,
          rotate: () => (random() - 0.5) * 34,
          opacity: 0.3,
          ease: "power1.in",
          stagger: { each: 0.01, from: "random" },
        },
        0,
      );
      closing.from(
        build.chars,
        {
          x: () => (random() - 0.5) * 260,
          y: () => (random() - 0.2) * 180,
          rotate: () => (random() - 0.5) * 70,
          opacity: 0,
          ease: "power3.out",
          stagger: { each: 0.012, from: "random" },
        },
        0.05,
      );
    });
    return () => mm.revert();
  }, root);

  return (
    <section
      ref={root}
      id="manifiesto"
      data-theme="dark"
      aria-labelledby="manifiesto-title"
      className="relative z-10 -mt-[100svh] bg-ink text-paper motion-reduce:mt-0"
    >
      <div data-manifesto-inner className="frame py-[var(--section-space)]">
        <div className="grid-12">
          <Eyebrow index="02" label="Manifiesto" className="col-span-full text-steel" />
          <h2 id="manifiesto-title" data-lines className="t-display col-span-full mt-10 md:mt-14">
            <span className="block">{manifesto.title[0]}</span>
            <span className="block font-normal text-steel lg:pl-[16.6%]">{manifesto.title[1]}</span>
          </h2>
        </div>

        <div className="grid-12 mt-[clamp(72px,11vw,176px)] gap-y-10">
          <p data-rise className="micro col-span-4 max-w-[30ch] text-steel md:col-span-3 lg:col-span-3">
            <span className="text-paper">Overlook</span> /ˈoʊ.vɚ.lʊk/ (n.) — Punto elevado desde el que se observa el panorama.
          </p>
          <p data-scrub className="t-h2 col-span-4 md:col-span-8 lg:col-span-8 lg:col-start-5">
            {manifesto.lead}
          </p>
        </div>

        <div className="grid-12 mt-[clamp(56px,8vw,128px)] gap-y-8">
          {manifesto.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 12)} data-rise className="t-lead col-span-4 text-steel lg:col-start-auto lg:first:col-start-5">
              {paragraph}
            </p>
          ))}
        </div>

        <div data-closing className="mt-[var(--section-space)]">
          <div data-manifesto-rule className="h-px bg-line-dark" />
          <div className="mt-8 flex items-center justify-between md:mt-10">
            <p className="micro text-steel">Posición</p>
            <p className="micro text-steel">{manifesto.closing.length.toString().padStart(2, "0")} — Declaración</p>
          </div>
          <p className="t-h1 mt-10 md:mt-16" aria-label={manifesto.closing.join(" ")}>
            <span aria-hidden="true" className="block text-steel">
              No hacemos <span data-loose className="inline-block">piezas sueltas.</span>
            </span>
            <span aria-hidden="true" className="block lg:pl-[16.6%]">
              <span data-build>{manifesto.closing[1]}</span>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
