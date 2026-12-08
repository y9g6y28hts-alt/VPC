"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, SplitText } from "@/lib/gsap";
import { useGsap } from "@/lib/hooks";
import { revealLines, riseIn, scrubWords } from "@/lib/reveal";
import { useI18n } from "@/lib/i18n";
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
  const { t, dir } = useI18n();
  const manifesto = t.manifesto;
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
        transformOrigin: dir === "rtl" ? "right" : "left",
        duration: 1.6,
        ease: "expo.inOut",
        scrollTrigger: { trigger: "[data-manifesto-rule]", start: "top 90%", once: true },
      });

      // "piezas sueltas" se dispersa; "sistemas de crecimiento" se ensambla.
      // En árabe las letras van unidas: se dispersa por palabras para no romper la escritura.
      const joined = dir === "rtl";
      const loose = SplitText.create("[data-loose]", joined ? { type: "words", wordsClass: "split-char" } : { type: "chars", charsClass: "split-char" });
      const build = SplitText.create(
        "[data-build]",
        joined ? { type: "words", wordsClass: "split-char silver-text" } : { type: "words,chars", charsClass: "split-char silver-text" },
      );
      const looseParts = joined ? loose.words : loose.chars;
      const buildParts = joined ? build.words : build.chars;
      const random = seeded(7);
      const closing = gsap.timeline({
        scrollTrigger: { trigger: "[data-closing]", start: "top 88%", end: "bottom 55%", scrub: 0.9 },
      });
      closing.to(
        looseParts,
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
        buildParts,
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
          <Eyebrow index="02" label={t.nav.manifiesto} className="col-span-full text-steel" />
          <h2 id="manifiesto-title" data-lines className="t-display col-span-full mt-10 md:mt-14">
            <span className="block">{manifesto.title[0]}</span>
            <span className="block font-normal text-steel lg:ps-[16.6%]">{manifesto.title[1]}</span>
          </h2>
        </div>

        <div className="grid-12 mt-[clamp(72px,11vw,176px)] gap-y-10">
          <p data-rise className="micro col-span-4 max-w-[30ch] text-steel md:col-span-3 lg:col-span-3">
            <span className="text-paper">Overlook</span> {manifesto.definition}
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
            <p className="micro text-steel">{manifesto.position}</p>
            <p className="micro text-steel">02 — {manifesto.declaration}</p>
          </div>
          <p className="t-h1 mt-10 md:mt-16" aria-label={`${manifesto.closingLead} ${manifesto.closingLoose} ${manifesto.closingBuild}`}>
            <span aria-hidden="true" className="block text-steel">
              {manifesto.closingLead} <span data-loose className="inline-block">{manifesto.closingLoose}</span>
            </span>
            <span aria-hidden="true" className="block lg:ps-[16.6%]">
              <span data-build>{manifesto.closingBuild}</span>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
