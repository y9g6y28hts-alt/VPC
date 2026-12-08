"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { sectionIds } from "@/content/site";
import { useI18n } from "@/lib/i18n";

/**
 * Altímetro: regla vertical que indica cuánto se ha ascendido en la página
 * y el capítulo en curso. Decorativo; la navegación accesible está en el menú.
 */
export function Altimeter() {
  const { t } = useI18n();
  const CHAPTERS = [{ id: "top", label: t.ui.cover }, ...sectionIds.map((id) => ({ id, label: t.nav[id] }))];
  const markerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const majorsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const marker = markerRef.current;
    const label = labelRef.current;
    const majors = majorsRef.current;
    if (!marker || !label || !majors) return;
    let current = "";

    let tops: (number | null)[] = [];
    const placeMajors = () => {
      tops = CHAPTERS.map((chapter) => {
        const section = chapter.id === "top" ? null : document.getElementById(chapter.id);
        return section ? section.getBoundingClientRect().top + window.scrollY : null;
      });
      const max = document.documentElement.scrollHeight - window.innerHeight;
      Array.from(majors.children).forEach((tick, i) => {
        const id = CHAPTERS[i].id;
        const section = id === "top" ? document.body : document.getElementById(id);
        const top = section ? section.getBoundingClientRect().top + window.scrollY : 0;
        (tick as HTMLElement).style.top = `${Math.min(100, (top / Math.max(1, max)) * 100)}%`;
      });
    };

    const update = (progress: number) => {
      marker.style.transform = `translateY(${progress * 100}%)`;
      const line = window.innerHeight * 0.5;
      let index = 0;
      const y = window.scrollY + line;
      tops.forEach((top, i) => {
        if (top !== null && top <= y) index = i;
      });
      const text = `${String(index + 1).padStart(2, "0")} — ${CHAPTERS[index].label}`;
      if (text !== current) {
        current = text;
        label.textContent = text;
      }
    };

    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => update(self.progress),
      onRefresh: (self) => {
        placeMajors();
        update(self.progress);
      },
    });
    placeMajors();
    update(trigger.progress);
    return () => trigger.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="altimeter pointer-events-none fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 lg:block xl:right-4" aria-hidden="true" data-header-item>
      <div className="relative h-[38vh] w-3">
        <div className="altimeter-ticks absolute inset-0" />
        <div ref={majorsRef} className="absolute inset-0">
          {CHAPTERS.map((chapter) => (
            <span key={chapter.id} className="absolute right-0 h-px w-3 bg-white" />
          ))}
        </div>
        <div className="absolute inset-0">
          <div ref={markerRef} className="absolute inset-x-0 top-0 h-full will-change-transform">
            <span className="absolute -left-2 right-0 top-0 h-[2px] -translate-y-1/2 bg-white" />
          </div>
        </div>
      </div>
      <span ref={labelRef} className="micro altimeter-label mt-4 block text-white" />
    </div>
  );
}
