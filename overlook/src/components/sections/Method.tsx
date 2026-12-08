"use client";

import { useRef } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { useGsap } from "@/lib/hooks";
import { revealLines, riseIn } from "@/lib/reveal";
import { useI18n } from "@/lib/i18n";
import { Eyebrow } from "@/components/ui/Eyebrow";

export function Method() {
  const { t, dir } = useI18n();
  const method = t.method;
  const root = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useGsap(() => {
    const el = root.current!;
    const rail = railRef.current!;
    const fill = fillRef.current!;
    const steps = Array.from(el.querySelectorAll<HTMLElement>("[data-step]"));
    let current = -1;
    const setActive = (index: number) => {
      if (index === current) return;
      current = index;
      steps.forEach((step, i) => step.toggleAttribute("data-active", i <= index));
      if (counterRef.current) counterRef.current.textContent = String(index + 1).padStart(2, "0");
    };

    revealLines(el.querySelector("[data-title]")!);
    const mm = gsap.matchMedia();

    // Escritorio: recorrido horizontal fijado.
    mm.add(`(min-width: 1024px) and ${MOTION_OK}`, () => {
      const distance = () => Math.max(0, rail.scrollWidth - window.innerWidth);
      // En árabe el recorrido avanza hacia la izquierda: el riel se desplaza en sentido inverso.
      const rtl = dir === "rtl";
      const startOf = (step: HTMLElement) => (rtl ? rail.scrollWidth - (step.offsetLeft + step.offsetWidth) : step.offsetLeft);
      gsap.to(rail, {
        x: () => (rtl ? distance() : -distance()),
        ease: "none",
        scrollTrigger: {
          trigger: pinRef.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const offset = self.progress * distance();
            const reach = offset + window.innerWidth * 0.42;
            fill.style.transform = `scaleX(${Math.min(1, reach / rail.scrollWidth).toFixed(4)})`;
            let index = 0;
            steps.forEach((step, i) => {
              if (startOf(step) <= reach) index = i;
            });
            setActive(index);
          },
        },
      });
      setActive(0);
    });

    // Móvil y tableta: línea vertical que se completa.
    mm.add(`(max-width: 1023.98px) and ${MOTION_OK}`, () => {
      gsap.fromTo(
        fill,
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: rail, start: "top 70%", end: "bottom 60%", scrub: 0.5 } },
      );
      steps.forEach((step, i) => {
        gsap.timeline({
          scrollTrigger: { trigger: step, start: "top 68%", onEnter: () => setActive(i), onLeaveBack: () => setActive(i - 1) },
        });
      });
      riseIn(steps, rail, { stagger: 0.1 });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      setActive(steps.length - 1);
      fill.style.transform = "none";
    });
    return () => mm.revert();
  }, root);

  return (
    <section ref={root} id="metodo" data-theme="dark" aria-labelledby="metodo-title" className="relative bg-ink text-paper">
      <div ref={pinRef} className="method-pin relative flex flex-col overflow-hidden py-[var(--section-space)] lg:h-svh lg:py-0">
        <div className="frame grid-12 gap-y-8 lg:pt-[calc(var(--header-h)+28px)]">
          <Eyebrow index="04" label={t.nav.metodo} className="col-span-4 text-steel md:col-span-8 lg:col-span-12" />
          <h2 id="metodo-title" data-title className="method-title col-span-4 md:col-span-8 lg:col-span-10">
            <span className="block">{method.title[0]}</span>
            <span className="block text-steel">{method.title[1]}</span>
          </h2>
          <div className="col-span-4 hidden self-end text-end lg:col-span-2 lg:block">
            <p className="method-counter tabular-nums" aria-hidden="true">
              <span ref={counterRef}>01</span>
              <span className="text-steel">/05</span>
            </p>
          </div>
        </div>

        <div className="relative mt-16 lg:mt-auto lg:pb-[max(40px,6svh)]">
          <div ref={railRef} className="method-rail frame relative lg:w-max lg:pe-[24vw]">
            <div className="method-axis" aria-hidden="true">
              <div ref={fillRef} className="method-fill" />
            </div>
            <ol className="relative flex flex-col gap-14 lg:flex-row lg:gap-0">
              {method.steps.map((step, i) => (
                <li key={step.index} data-step className={`method-step ${i === method.steps.length - 1 ? "is-last" : ""}`}>
                  <span className="method-dot" aria-hidden="true" />
                  {i === method.steps.length - 2 && (
                    <span className="method-mark micro" aria-hidden="true">
                      {method.markDelivery}
                    </span>
                  )}
                  {i === method.steps.length - 1 && (
                    <span className="method-mark is-year micro" aria-hidden="true">
                      {method.markYear}
                    </span>
                  )}
                  <p className="method-number" aria-hidden="true">
                    {step.index}
                  </p>
                  <h3 className="t-h3 mt-4 lg:mt-6">{step.name}</h3>
                  <p className="t-lead mt-3 max-w-[30ch] text-steel">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
