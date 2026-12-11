"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import type { Level } from "@/data/types";
import type { Dictionary } from "@/i18n/types";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";
import { useBuildingScene } from "./useBuildingScene";

interface Props {
  base: string;
  t: Dictionary["showroom"];
  common: Dictionary["common"];
  cutLevel: Level;
  eyebrow: string;
}

/**
 * Portada cinematográfica + relato por scroll (F01, F05, F08–F11).
 * El progreso del scroll mueve la cámara: plano general → fachada → corte → maqueta.
 */
export function HeroStory({ base, t, common, cutLevel, eyebrow }: Props) {
  const root = useRef<HTMLElement>(null);
  const { canvasRef, sceneRef, state } = useBuildingScene({ mode: "story", lighting: "dusk", cutLevel });

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap } = getGsap();
    const reduced = prefersReducedMotion();
    el.dataset.motion = reduced ? "reduced" : "full";
    const ctx = gsap.context(() => {
      if (reduced) return;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
          onUpdate: (self) => {
            sceneRef.current?.setStoryProgress(self.progress);
            el.style.setProperty("--p", self.progress.toFixed(4));
          },
        },
      });
      tl.to(".story__hero", { opacity: 0, y: -40, duration: 0.1 }, 0.02);
      const chapters = gsap.utils.toArray<HTMLElement>(".story__chapter");
      const windows = [
        [0.14, 0.36],
        [0.44, 0.64],
        [0.7, 0.86],
      ];
      chapters.forEach((ch, i) => {
        const [a, b] = windows[i] as [number, number];
        tl.fromTo(ch, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.06 }, a);
        tl.to(ch, { opacity: 0, y: -30, duration: 0.06 }, b - 0.06);
      });
      tl.fromTo(".story__end", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.06 }, 0.9);
      tl.to({}, { duration: 0.04 }, 0.96);
    }, el);
    return () => ctx.revert();
  }, [sceneRef]);

  return (
    <section ref={root} className="story" aria-label="MESSUTI ONE">
      <div className="story__sticky">
        <div className="story__stage" data-state={state}>
          <canvas ref={canvasRef} className="story__canvas" aria-hidden="true" />
        </div>
        <div className="story__veil" aria-hidden="true" />

        <div className="story__hero">
          <p className="eyebrow" data-intro>{eyebrow}</p>
          <h1 className="display story__title">
            <span className="reveal-line"><span>MESSUTI</span></span>
            <span className="reveal-line"><span><em>One</em></span></span>
          </h1>
          <p className="lead" data-intro>{t.heroLead}</p>
          <div className="story__actions" data-intro>
            <Link href={`${base}/edificio`} className="btn">
              {t.heroExplore} <span className="arrow" aria-hidden="true">→</span>
            </Link>
            <Link href={`${base}/contacto`} className="btn btn--ghost">
              {common.consult}
            </Link>
          </div>
          <p className="story__scroll eyebrow" data-intro aria-hidden="true">
            <span className="story__scroll-line" /> {t.heroScroll}
          </p>
        </div>

        <ol className="story__chapters">
          {t.story.map((c) => (
            <li key={c.eyebrow} className="story__chapter">
              <span className="eyebrow">{c.eyebrow}</span>
              <h2 className="display h2">{c.title}</h2>
              <p className="lead">{c.text}</p>
            </li>
          ))}
        </ol>

        <div className="story__end">
          <Link href={`${base}/edificio`} className="btn">
            {t.storyCta} <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="story__progress" aria-hidden="true">
          <span className="story__progress-bar" />
        </div>
        <p className="seal story__seal">{t.volumeSeal}</p>
      </div>
    </section>
  );
}
