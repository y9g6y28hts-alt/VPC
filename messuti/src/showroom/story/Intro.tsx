"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/types";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";

const KEY = "messuti-one-intro";

/**
 * Apertura cinematográfica (una vez por sesión): línea, nombre, lugar y telón que se abre
 * sobre la torre. Espera a que el 3D esté listo (con un tope) y se puede saltar.
 */
export function Intro({ t, ready }: { t: Dictionary["showroom"]; ready: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState<boolean | null>(null);
  const readyRef = useRef(ready);
  readyRef.current = ready;
  const tl = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const seen = sessionStorage.getItem(KEY) === "1";
    setShow(!seen && !prefersReducedMotion());
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!show || !el) return;
    sessionStorage.setItem(KEY, "1");
    document.documentElement.style.overflow = "hidden";
    const { gsap } = getGsap();
    const q = (s: string) => el.querySelectorAll(s);
    const finish = () => {
      document.documentElement.style.overflow = "";
      setShow(false);
    };
    const t1 = gsap.timeline({ defaults: { ease: "expo.out" } });
    t1.set(el, { autoAlpha: 1 })
      .fromTo(q(".intro__rule"), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut" })
      .fromTo(q(".intro__word span"), { yPercent: 110 }, { yPercent: 0, duration: 1.3, stagger: 0.045 }, "-=0.55")
      .fromTo(q(".intro__one"), { opacity: 0, letterSpacing: "0.9em" }, { opacity: 1, letterSpacing: "0.42em", duration: 1.6 }, "-=0.9")
      .fromTo(q(".intro__meta"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 1, stagger: 0.12 }, "-=1.1")
      .addLabel("hold")
      // Espera al modelo 3D (máx. 4 s extra): mientras tanto, la línea de carga avanza.
      .add(() => {
        if (readyRef.current) return;
        t1.pause();
        const started = performance.now();
        const wait = () => {
          if (readyRef.current || performance.now() - started > 4000) t1.resume();
          else requestAnimationFrame(wait);
        };
        requestAnimationFrame(wait);
      })
      .to(q(".intro__load i"), { scaleX: 1, duration: 0.5, ease: "power2.out" })
      .to(q(".intro__content"), { opacity: 0, y: -14, duration: 0.7, ease: "power2.in" }, "+=0.25")
      .to(q(".intro__half--top"), { yPercent: -100, duration: 1.25, ease: "expo.inOut" }, "-=0.15")
      .to(q(".intro__half--bottom"), { yPercent: 100, duration: 1.25, ease: "expo.inOut" }, "<")
      .add(finish);
    gsap.to(q(".intro__load i"), { scaleX: 0.72, duration: 3.2, ease: "power1.out" });
    tl.current = t1;
    return () => {
      t1.kill();
      document.documentElement.style.overflow = "";
    };
  }, [show]);

  const skip = () => {
    const el = root.current;
    tl.current?.kill();
    document.documentElement.style.overflow = "";
    if (!el) return setShow(false);
    const { gsap } = getGsap();
    gsap.to(el, { autoAlpha: 0, duration: 0.45, onComplete: () => setShow(false) });
  };

  if (!show) return null;
  return (
    <div ref={root} className="intro" role="dialog" aria-modal="true" aria-label="MESSUTI ONE">
      <div className="intro__half intro__half--top" />
      <div className="intro__half intro__half--bottom" />
      <div className="intro__content">
        <p className="intro__meta eyebrow">{t.intro.line1}</p>
        <div className="intro__word" role="img" aria-label="MESSUTI">
          {"MESSUTI".split("").map((ch, i) => (
            <span key={i} aria-hidden="true">
              {ch}
            </span>
          ))}
        </div>
        <span className="intro__rule" aria-hidden="true" />
        <p className="intro__one">ONE</p>
        <p className="intro__meta intro__sub">{t.intro.line2}</p>
        <div className="intro__load" aria-hidden="true">
          <i />
        </div>
        <span className="sr-only" role="status">
          {t.intro.loading}
        </span>
      </div>
      <button type="button" className="intro__skip" onClick={skip}>
        {t.intro.skip}
      </button>
    </div>
  );
}
