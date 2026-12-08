"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";
import { useGsap } from "@/lib/hooks";
import { revealLines } from "@/lib/reveal";
import { useI18n } from "@/lib/i18n";
import { Eyebrow } from "@/components/ui/Eyebrow";

export function Principles() {
  const { t, dir } = useI18n();
  const principles = t.principles;
  const root = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useGsap(() => {
    const el = root.current!;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-principle]"));
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      revealLines(el.querySelector("[data-title]")!);
      el.classList.add("is-scrolly");
      // Un solo principio encendido: el que cruza la línea de lectura (55 % de la pantalla).
      // Antes del primero y después del último queda encendido el extremo correspondiente.
      let current = -1;
      const setActive = (index: number) => {
        if (index === current) return;
        current = index;
        items.forEach((item, i) => item.toggleAttribute("data-on", i === index));
        if (counterRef.current) counterRef.current.textContent = String(index + 1).padStart(2, "0");
      };
      // Posiciones medidas solo al refrescar; en scroll se compara contra scrollY.
      let tops: number[] = [];
      const measure = () => {
        tops = items.map((item) => item.getBoundingClientRect().top + window.scrollY);
      };
      const update = () => {
        const line = window.scrollY + window.innerHeight * 0.55;
        let index = 0;
        tops.forEach((top, i) => {
          if (top <= line) index = i;
        });
        setActive(index);
      };
      ScrollTrigger.create({
        trigger: items[0].parentElement,
        start: "top bottom",
        end: "bottom top",
        onUpdate: update,
        onRefresh: () => {
          measure();
          update();
        },
      });
      measure();
      update();
      items.forEach((item) => {
        gsap.from(item.querySelector("[data-rule]"), {
          scaleX: 0,
          transformOrigin: dir === "rtl" ? "right" : "left",
          duration: 1.4,
          ease: "expo.inOut",
          scrollTrigger: { trigger: item, start: "top 90%", once: true },
        });
      });
      return () => {
        el.classList.remove("is-scrolly");
        items.forEach((item) => item.removeAttribute("data-on"));
      };
    });
    return () => mm.revert();
  }, root);

  return (
    <section ref={root} id="principios" data-theme="light" aria-labelledby="principios-title" className="principles relative bg-white text-ink">
      <div className="frame grid-12 gap-y-12 py-[var(--section-space)]">
        <div className="col-span-4 md:col-span-8 lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)]">
            <Eyebrow index="07" label={t.nav.principios} />
            <h2 id="principios-title" data-title className="principles-title mt-8 md:mt-10">
              {principles.title}
            </h2>
            <p className="principles-counter mt-10 hidden tabular-nums lg:block" aria-hidden="true">
              <span ref={counterRef}>01</span>
              <span className="text-stone">/05</span>
            </p>
          </div>
        </div>

        <ol className="col-span-4 md:col-span-8 lg:col-span-8 lg:col-start-5">
          {principles.items.map((item) => (
            <li key={item.index} data-principle className="principle">
              <div data-rule className="h-px bg-ink/20" />
              <div className="grid gap-4 py-8 md:grid-cols-[3.5rem_1fr] md:gap-x-6 md:py-12">
                <span className="micro pt-2 text-graphite">{item.index}</span>
                <div>
                  <h3 className="principle-name">{item.name}</h3>
                  <p className="t-lead mt-4 max-w-[38ch] text-graphite">{item.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
