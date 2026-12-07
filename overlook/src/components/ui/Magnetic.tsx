"use client";

import { useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { finePointer } from "@/lib/device";

/** Atracción magnética sutil para los elementos con [data-magnetic] (solo punteros finos). */
export function Magnetic() {
  useEffect(() => {
    if (!finePointer() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let current: HTMLElement | null = null;

    const onMove = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest?.("[data-magnetic]") as HTMLElement | null;
      if (current && current !== target) {
        gsap.to(current, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.45)" });
        current = null;
      }
      if (!target) return;
      current = target;
      const rect = target.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      gsap.to(target, { x: dx * 0.18, y: dy * 0.32, duration: 0.5, ease: "power3.out" });
    };
    const onLeave = () => {
      if (current) gsap.to(current, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.45)" });
      current = null;
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return null;
}
