"use client";

import { gsap, SplitText } from "./gsap";

type LineOptions = {
  trigger?: Element;
  start?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  /** Sin ScrollTrigger: devuelve la animación pausada para encadenarla. */
  paused?: boolean;
};

/** Revela un texto línea por línea desde su línea base, con máscara. */
export function revealLines(element: Element, options: LineOptions = {}) {
  return SplitText.create(element, {
    type: "lines",
    mask: "lines",
    linesClass: "split-line",
    autoSplit: true,
    onSplit(self) {
      return gsap.from(self.lines, {
        yPercent: 112,
        duration: options.duration ?? 1.2,
        ease: "expo.out",
        stagger: options.stagger ?? 0.085,
        delay: options.delay ?? 0,
        paused: options.paused,
        scrollTrigger: options.paused
          ? undefined
          : { trigger: options.trigger ?? element, start: options.start ?? "top 86%", once: true },
      });
    },
  });
}

/** Ilumina palabra por palabra en sincronía con el scroll. */
export function scrubWords(element: Element, options: { start?: string; end?: string; from?: number } = {}) {
  return SplitText.create(element, {
    type: "words",
    wordsClass: "split-word",
    autoSplit: true,
    onSplit(self) {
      return gsap.fromTo(
        self.words,
        { opacity: options.from ?? 0.14 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: element, start: options.start ?? "top 82%", end: options.end ?? "bottom 52%", scrub: 0.6 },
        },
      );
    },
  });
}

/** Aparición escalonada simple (subida + opacidad). */
export function riseIn(targets: gsap.TweenTarget, trigger: Element, options: { start?: string; stagger?: number; y?: number; delay?: number } = {}) {
  return gsap.from(targets, {
    y: options.y ?? 28,
    opacity: 0,
    duration: 1.1,
    ease: "expo.out",
    stagger: options.stagger ?? 0.07,
    delay: options.delay ?? 0,
    scrollTrigger: { trigger, start: options.start ?? "top 86%", once: true },
  });
}

/** Línea de 1 px que se dibuja de izquierda a derecha. */
export function drawRule(targets: gsap.TweenTarget, trigger: Element, start = "top 88%") {
  return gsap.from(targets, {
    scaleX: 0,
    transformOrigin: "left center",
    duration: 1.4,
    ease: "expo.inOut",
    scrollTrigger: { trigger, start, once: true },
  });
}
