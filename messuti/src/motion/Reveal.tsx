"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { getGsap, prefersReducedMotion } from "./gsap";

/**
 * Entradas al hacer scroll: líneas de texto (.reveal-line > span) y bloques [data-fade].
 * Con movimiento reducido todo aparece sin animación.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const { gsap } = getGsap();
    if (prefersReducedMotion()) {
      gsap.set(root.querySelectorAll("[data-fade], .reveal-line > span"), { clearProps: "all" });
      return;
    }
    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((group) => {
        const lines = group.querySelectorAll(".reveal-line > span");
        const fades = group.querySelectorAll("[data-fade]");
        const tl = gsap.timeline({ scrollTrigger: { trigger: group, start: "top 85%", once: true } });
        if (lines.length) tl.fromTo(lines, { y: 0, yPercent: 105 }, { yPercent: 0, duration: 1.25, stagger: 0.09 }, 0);
        if (fades.length) tl.fromTo(fades, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, lines.length ? 0.25 : 0);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Divide un texto en líneas para el revelado (una línea por elemento del arreglo). */
export function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span className="reveal-line" key={i}>
          <span>{line}</span>
        </span>
      ))}
    </>
  );
}
