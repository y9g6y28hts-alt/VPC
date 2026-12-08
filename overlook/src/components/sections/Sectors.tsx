"use client";

import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { useGsap } from "@/lib/hooks";
import { finePointer } from "@/lib/device";
import { drawRule, revealLines, riseIn } from "@/lib/reveal";
import { useI18n } from "@/lib/i18n";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { AerialPlan } from "@/components/art/AerialPlans";

export function Sectors() {
  const { t } = useI18n();
  const sectors = t.sectors;
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [motion, setMotion] = useState(true);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    setMotion(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setHover(finePointer());
  }, []);

  useGsap(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      revealLines(el.querySelector("[data-title]")!);
      drawRule(el.querySelectorAll("[data-row-rule]"), el.querySelector("[data-list]")!, "top 85%");
      riseIn(el.querySelectorAll("[data-row-inner]"), el.querySelector("[data-list]")!, { stagger: 0.07, start: "top 82%" });
      riseIn(el.querySelector("[data-viewer]"), el.querySelector("[data-list]")!, { y: 40, start: "top 82%" });
    });
    return () => mm.revert();
  }, root);

  const current = sectors.items[active];

  return (
    <section ref={root} id="sectores" data-theme="light" aria-labelledby="sectores-title" className="relative bg-mineral text-ink" style={{ ["--plan-bg" as string]: "var(--color-mineral)" }}>
      <div className="frame py-[var(--section-space)]">
        <div className="grid-12 gap-y-8">
          <Eyebrow index="05" label={t.nav.sectores} className="col-span-4 md:col-span-8 lg:col-span-12" />
          <h2 id="sectores-title" data-title className="t-h1 col-span-4 md:col-span-8 lg:col-span-9">
            {sectors.title}
          </h2>
        </div>

        <div className="grid-12 mt-[clamp(56px,8vw,128px)] gap-y-12">
          <ol data-list className="col-span-4 md:col-span-8 lg:col-span-7" onMouseLeave={undefined}>
            {sectors.items.map((sector, i) => {
              const open = i === active;
              return (
                <li key={sector.key} className="sector-row relative" data-open={open || undefined}>
                  <div data-row-rule className="h-px bg-ink/25" />
                  <div data-row-inner>
                    <button
                      type="button"
                      id={`sector-${sector.key}`}
                      aria-expanded={open}
                      aria-controls={`sector-${sector.key}-detalle`}
                      className="sector-trigger group grid w-full grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 py-6 text-start md:grid-cols-[4rem_1fr_auto] md:py-8"
                      onClick={() => setActive(i)}
                      onMouseEnter={hover ? () => setActive(i) : undefined}
                      onFocus={() => setActive(i)}
                    >
                      <span className="micro text-graphite">{sector.index}</span>
                      <span className="sector-name">{sector.name}</span>
                      <span className="sector-icon" aria-hidden="true">
                        <Plus size={18} strokeWidth={1.5} />
                      </span>
                    </button>
                    <div
                      id={`sector-${sector.key}-detalle`}
                      role="region"
                      aria-labelledby={`sector-${sector.key}`}
                      className="sector-detail grid"
                    >
                      <div className="overflow-hidden">
                        <div className="grid gap-3 pb-8 ps-[calc(2.5rem+0.75rem)] md:ps-[calc(4rem+0.75rem)]">
                          <p className="micro text-graphite">{sector.audience}</p>
                          <p className="t-lead max-w-[36ch]">{sector.focus}</p>
                          <div className="mt-4 aspect-square w-full max-w-[420px] lg:hidden">
                            {open && <AerialPlan sector={sector.key} active motion={motion} className="h-full w-full" />}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
            <li aria-hidden="true">
              <div data-row-rule className="h-px bg-ink/25" />
            </li>
          </ol>

          <div className="hidden lg:col-span-5 lg:col-start-8 lg:block">
            <figure data-viewer className="sticky top-[calc(var(--header-h)+32px)]">
              <div className="relative aspect-square">
                <span className="plan-corner left-0 top-0" aria-hidden="true" />
                <span className="plan-corner right-0 top-0 rotate-90" aria-hidden="true" />
                <span className="plan-corner bottom-0 right-0 rotate-180" aria-hidden="true" />
                <span className="plan-corner bottom-0 left-0 -rotate-90" aria-hidden="true" />
                {sectors.items.map((sector, i) => (
                  <AerialPlan key={sector.key} sector={sector.key} active={i === active} motion={motion} className="plan-layer absolute inset-[6%] h-[88%] w-[88%]" />
                ))}
              </div>
              <figcaption className="micro mt-4 flex justify-between gap-4 border-t border-ink/25 pt-4 text-graphite" aria-live="polite">
                <span>
                  {sectors.aerial} — <span className="text-ink">{current.name}</span>
                </span>
                <span>{sectors.plan}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
