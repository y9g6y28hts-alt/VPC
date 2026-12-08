"use client";

import { useCallback, useRef } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { useGsap } from "@/lib/hooks";
import { revealLines, riseIn } from "@/lib/reveal";
import { useI18n } from "@/lib/i18n";
import type { Dictionary } from "@/content/i18n";

type Service = Dictionary["services"]["items"][number];
import { Eyebrow } from "@/components/ui/Eyebrow";
import { MonolithView } from "@/components/three/MonolithView";
import type { Anchor } from "@/components/three/MonolithScene";
import { ConstructionMotif, NetworkMotif, RouteMotif, SignalMotif, WireframeMotif } from "@/components/art/ServiceMotifs";

const MOTIFS = [RouteMotif, SignalMotif, ConstructionMotif, WireframeMotif, NetworkMotif];

/** Escenario: el monolito de cinco losas que se alinean con el scroll. */
function Stage() {
  const { t } = useI18n();
  const services = t.services;
  const track = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<SVGSVGElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const directionRef = useRef<HTMLSpanElement>(null);
  const lastActive = useRef(-1);

  const onFrame = useCallback((anchors: Anchor[]) => {
    const labels = labelsRef.current;
    const lines = linesRef.current;
    if (!labels || !lines) return;
    const width = labels.clientWidth;
    const labelX = width - 150;
    anchors.forEach((anchor, i) => {
      const label = labels.children[i] as HTMLElement | undefined;
      const line = lines.children[i] as SVGLineElement | undefined;
      if (!label || !line) return;
      label.style.transform = `translate3d(${labelX}px, ${anchor.y - 9}px, 0)`;
      const x1 = Math.min(anchor.x + 10, labelX - 24);
      line.setAttribute("x1", x1.toFixed(1));
      line.setAttribute("y1", anchor.y.toFixed(1));
      line.setAttribute("x2", (labelX - 10).toFixed(1));
      line.setAttribute("y2", anchor.y.toFixed(1));
    });
  }, []);

  const onProgress = useCallback((progress: number) => {
    // losa i alineada cuando progress ≥ i·0,1 + 0,56 (ver MonolithScene)
    const aligned = [0, 1, 2, 3, 4].filter((i) => progress >= i * 0.1 + 0.5).length;
    const active = Math.min(4, Math.floor(progress * 5.2));
    if (countRef.current) countRef.current.textContent = `${aligned}/5`;
    if (directionRef.current) directionRef.current.style.setProperty("--reveal", String(Math.max(0, Math.min(1, (progress - 0.82) / 0.16))));
    if (active !== lastActive.current) {
      lastActive.current = active;
      if (readoutRef.current) readoutRef.current.textContent = `${services.items[active].index} — ${services.items[active].name}`;
      labelsRef.current?.querySelectorAll("[data-label]").forEach((el, i) => el.toggleAttribute("data-active", i === active || aligned === 5));
    }
  }, []);

  return (
    <div ref={track} className="relative h-[240svh] lg:h-[280svh] motion-reduce:h-svh lg:motion-reduce:h-svh">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="frame grid-12 relative h-full grid-rows-[auto_1fr_auto] pb-6 pt-[calc(var(--header-h)+20px)] lg:grid-rows-1 lg:pb-10">
          <div className="relative z-10 col-span-4 flex flex-col md:col-span-8 lg:col-span-5 lg:row-span-1">
            <Eyebrow index="03" label={t.nav.servicios} />
            <h2 id="servicios-title" className="t-h1 mt-6 md:mt-10">
              <span className="block">{services.title[0]}</span>
              <span ref={directionRef} className="direction-line block">
                {services.title[1]}
              </span>
            </h2>
            <div className="mt-auto hidden lg:block">
              <div className="micro grid max-w-[340px] grid-cols-2 gap-y-3 border-t border-ink/15 pt-4 text-graphite">
                <span>{services.aligned}</span>
                <span ref={countRef} className="text-end tabular-nums text-ink">
                  0/5
                </span>
                <span>{services.axis}</span>
                <span className="text-end text-ink">{services.axisValue}</span>
              </div>
            </div>
          </div>

          <div className="relative col-span-4 row-start-2 md:col-span-8 lg:col-span-7 lg:col-start-6 lg:row-start-1">
            <MonolithView
              track={track}
              onFrame={onFrame}
              onProgress={onProgress}
              fallback={
                <div className="absolute inset-0 grid place-items-center">
                  <div className="grid w-40 gap-2">
                    {services.items.map((s) => (
                      <div key={s.index} className="h-10 border border-ink/30 bg-gradient-to-b from-white to-stone/60" />
                    ))}
                  </div>
                </div>
              }
            />
            <svg ref={linesRef} className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block" aria-hidden="true">
              {services.items.map((s) => (
                <line key={s.index} stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" opacity="0.45" />
              ))}
            </svg>
            <div ref={labelsRef} className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
              {services.items.map((s) => (
                <div key={s.index} data-label className="monolith-label micro absolute left-0 top-0 flex items-center gap-2 will-change-transform">
                  <span className="text-graphite">{s.index}</span>
                  <span>{s.name}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="micro relative z-10 col-span-4 row-start-3 flex items-center justify-between border-t border-ink/15 pt-4 md:col-span-8 lg:hidden">
            <span className="text-graphite">{services.level}</span>
            <span ref={readoutRef}>01 — {services.items[0].name}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

const LAYOUTS = [
  // 01 Estrategia — título amplio a la izquierda, dibujo a la derecha
  { title: "lg:col-span-7", motif: "lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1", copy: "lg:col-span-5 lg:col-start-1", square: true },
  // 02 Marketing — espejo: dibujo a la izquierda, texto a la derecha
  { title: "lg:col-span-7 lg:col-start-6 lg:text-end", motif: "lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1", copy: "lg:col-span-5 lg:col-start-8", square: true },
  // 03 Branding — composición centrada
  { title: "lg:col-span-12 lg:text-center", motif: "lg:col-span-4 lg:col-start-5", copy: "lg:col-span-6 lg:col-start-4 lg:text-center lg:items-center", square: true },
  // 04 Web — dibujo panorámico
  { title: "lg:col-span-6", motif: "lg:col-span-10 lg:col-start-2", copy: "lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:self-end", square: false },
  // 05 Sistemas — dibujo a la izquierda, texto a la derecha
  { title: "lg:col-span-12", motif: "lg:col-span-6", copy: "lg:col-span-5 lg:col-start-8 lg:self-center", square: true },
];

function Discipline({ service, index }: { service: Service; index: number }) {
  const { t, dir } = useI18n();
  const root = useRef<HTMLElement>(null);
  const Motif = MOTIFS[index];
  const layout = LAYOUTS[index];

  useGsap(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      revealLines(el.querySelector("[data-title]")!, { start: "top 85%" });
      riseIn(el.querySelectorAll("[data-copy] > *"), el.querySelector("[data-copy]")!, { stagger: 0.08 });
      gsap.from(el.querySelector("[data-rule]"), {
        scaleX: 0,
        transformOrigin: dir === "rtl" ? "right" : "left",
        duration: 1.5,
        ease: "expo.inOut",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });

      const motif = el.querySelector<HTMLElement>("[data-motif]")!;
      const draws = motif.querySelectorAll<SVGGeometryElement>("[data-draw]");
      const tl = gsap.timeline({ scrollTrigger: { trigger: motif, start: "top 78%", once: true } });
      draws.forEach((path) => {
        const length = path.getTotalLength?.() ?? 600;
        gsap.set(path, { strokeDasharray: `${length} ${length}`, strokeDashoffset: length });
      });
      const pops = motif.querySelectorAll("[data-pop]");
      const rises = motif.querySelectorAll("[data-rise]");
      const marks = motif.querySelectorAll("[data-mark]");
      if (draws.length) tl.to(draws, { strokeDashoffset: 0, duration: 1.8, ease: "power3.inOut", stagger: 0.08 }, 0);
      if (pops.length) tl.from(pops, { scale: 0, opacity: 0, transformOrigin: "50% 50%", duration: 0.8, ease: "back.out(2)", stagger: 0.035 }, 0.5);
      if (rises.length) tl.from(rises, { y: 24, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.07 }, 0.3);
      if (marks.length) tl.from(marks, { scale: 0.6, opacity: 0, transformOrigin: "240px 240px", duration: 1.2, ease: "expo.out" }, 1.3);

      // Web: el cursor recorre el sitio y hace clic en el llamado a la acción.
      const cursor = motif.querySelector("[data-cursor]");
      const cta = motif.querySelector("[data-cta]");
      if (cursor && cta) {
        gsap.set(cursor, { x: 560, y: 360, opacity: 0 });
        tl.to(cursor, { opacity: 1, duration: 0.3 }, 1.4)
          .to(cursor, { x: 118, y: 224, duration: 1.3, ease: "power3.inOut" }, 1.5)
          .to(cursor, { scale: 0.85, duration: 0.12, yoyo: true, repeat: 1, transformOrigin: "0 0" }, 2.85)
          .to(cta, { fill: "var(--color-signal)", duration: 0.35 }, 2.9);
      }

      // Bucles (radar, flujos) solo mientras se ven.
      gsap.timeline({
        scrollTrigger: {
          trigger: motif,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => motif.classList.toggle("is-live", self.isActive),
        },
      });

      // Branding: el ancho de la palabra se abre con el scroll.
      if (index === 2) {
        gsap.fromTo(
          el.querySelector("[data-title]"),
          { "--wdth": 75 },
          { "--wdth": 100, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "center 55%", scrub: true } },
        );
      }
    });
    return () => mm.revert();
  }, root);

  return (
    <article ref={root} className="discipline relative pt-8 md:pt-10" aria-labelledby={`disciplina-${service.index}`}>
      <div data-rule className="h-px bg-ink/20" />
      <div className="micro mt-4 flex justify-between text-graphite">
        <span>
          {service.index} / 05 — {t.services.discipline}
        </span>
        <span className="hidden md:inline">
          {service.deliverables.length.toString().padStart(2, "0")} {t.services.deliverables}
        </span>
      </div>

      <div className="grid-12 mt-10 gap-y-10 md:mt-14 lg:gap-y-16">
        <h3
          id={`disciplina-${service.index}`}
          data-title
          className={`discipline-title col-span-4 md:col-span-8 ${layout.title} ${index === 2 ? "wdth-var" : ""}`}
        >
          {service.name}
        </h3>

        <div
          data-motif
          className={`motif col-span-4 md:col-span-6 md:col-start-2 ${layout.motif} ${layout.square ? "aspect-square" : "aspect-[16/10]"} ${
            index === 2 ? "text-ink" : "text-ink"
          }`}
        >
          <Motif />
        </div>

        <div data-copy className={`col-span-4 flex flex-col md:col-span-6 ${layout.copy}`}>
          <p className="t-h3">{service.statement}</p>
          <p className="t-body mt-5 max-w-[46ch] text-graphite">{service.body}</p>
          <ul className={`deliverables mt-8 w-full ${index === 2 ? "lg:max-w-[520px]" : ""}`} aria-label={`${t.services.deliverablesOf} ${service.name}`}>
            {service.deliverables.map((item) => (
              <li key={item} className="flex items-center gap-3 border-t border-ink/15 py-3 text-[15px]">
                <span className="cross text-graphite" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export function Services() {
  const { t } = useI18n();
  const services = t.services;
  return (
    <section id="servicios" data-theme="light" aria-labelledby="servicios-title" className="relative bg-paper text-ink">
      <Stage />
      <div className="frame grid gap-[clamp(96px,12vw,200px)] pb-[var(--section-space)]">
        {services.items.map((service, index) => (
          <Discipline key={service.index} service={service} index={index} />
        ))}
      </div>
    </section>
  );
}
