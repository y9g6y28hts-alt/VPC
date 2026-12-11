"use client";

import { useEffect } from "react";

/**
 * Centra el nivel actual dentro del selector de niveles sin mover la página:
 * en celular el selector es una tira horizontal y el nivel elegido puede quedar fuera de la vista.
 */
export function RailFocus({ level }: { level: number }) {
  useEffect(() => {
    const list = document.querySelector<HTMLElement>(".floor-page .level-rail ol");
    const item = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !item) return;
    const l = list.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    list.scrollBy({
      left: r.left + r.width / 2 - (l.left + l.width / 2),
      top: r.top + r.height / 2 - (l.top + l.height / 2),
      behavior: "instant",
    });
  }, [level]);
  return null;
}
