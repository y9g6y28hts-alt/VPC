import { ScrollTrigger } from "@/lib/gsap";

/**
 * Posiciones absolutas de las secciones, medidas solo en cada refresh de ScrollTrigger
 * (carga, resize, cambios de layout). Durante el scroll se compara contra scrollY
 * sin leer el layout, así no se fuerzan recálculos en medio de la animación.
 */
type Box = { el: HTMLElement; top: number; bottom: number };
let boxes: Box[] = [];
let ready = false;

function measure() {
  const y = window.scrollY;
  boxes = Array.from(document.querySelectorAll<HTMLElement>("main [data-theme], main section[id]")).map((el) => {
    const rect = el.getBoundingClientRect();
    return { el, top: rect.top + y, bottom: rect.bottom + y };
  });
}

function ensure() {
  if (ready || typeof window === "undefined") return;
  ready = true;
  ScrollTrigger.addEventListener("refresh", measure);
  window.addEventListener("load", measure);
}

/** Caja cacheada de un elemento (medida si aún no existe). */
export function sectionBox(el: HTMLElement): Box {
  ensure();
  let box = boxes.find((b) => b.el === el);
  if (!box) {
    measure();
    box = boxes.find((b) => b.el === el) ?? { el, top: 0, bottom: 0 };
  }
  return box;
}

/** Tema de la sección que cruza una línea (px desde arriba del viewport). */
export function themeAtLine(line: number, scroll = window.scrollY) {
  ensure();
  if (!boxes.length) measure();
  const y = scroll + line;
  let theme = "light";
  for (const b of boxes) if (b.el.dataset.theme && b.top <= y && b.bottom > y) theme = b.el.dataset.theme;
  return theme;
}

export function refreshSections() {
  ensure();
  measure();
}
