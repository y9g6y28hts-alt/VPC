"use client";

import Lenis from "lenis";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "./gsap";
import { introDone } from "./intro";

const LenisContext = createContext<Lenis | null>(null);

const expoOut = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/** Desplaza hasta una sección por id, con Lenis si está activo. */
export function scrollToId(id: string, lenis: Lenis | null) {
  const target = id === "top" ? document.body : document.getElementById(id);
  if (!target) return;
  if (lenis) {
    lenis.scrollTo(id === "top" ? 0 : target, { duration: 1.6, easing: expoOut, force: true });
  } else {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (id === "top") window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  // Mueve el foco al destino para lectores de pantalla y teclado.
  const focusTarget = id === "top" ? document.getElementById("contenido") : target;
  if (focusTarget) {
    if (!focusTarget.hasAttribute("tabindex")) focusTarget.setAttribute("tabindex", "-1");
    focusTarget.focus({ preventScroll: true });
  }
  if (history.replaceState) history.replaceState(null, "", id === "top" ? " " : `#${id}`);
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let instance: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    if (!reduce) {
      instance = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
      instance.on("scroll", ScrollTrigger.update);
      tick = (time: number) => instance?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      const html = document.documentElement;
      if (html.classList.contains("intro") || html.classList.contains("intro-short")) {
        instance.stop();
        introDone.on(() => instance?.start());
      }
      setLenis(instance);
    }

    // Enlaces internos: desplazamiento suave y foco accesible.
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!anchor) return;
      const id = anchor.getAttribute("href")!.slice(1);
      if (!id || (id !== "top" && !document.getElementById(id))) return;
      event.preventDefault();
      scrollToId(id, instance);
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      if (tick) gsap.ticker.remove(tick);
      instance?.destroy();
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

export const useLenis = () => useContext(LenisContext);
