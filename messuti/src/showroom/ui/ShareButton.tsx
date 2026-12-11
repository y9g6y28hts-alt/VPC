"use client";

import { useState } from "react";

/**
 * Compartir la unidad (V2 F40): hoja nativa del sistema cuando existe (móvil), si no copia el enlace.
 * El estado se anuncia a lectores de pantalla.
 */
export function ShareButton({ label, done, title, className = "btn btn--ghost" }: { label: string; done: string; title: string; className?: string }) {
  const [state, setState] = useState<"idle" | "done">("idle");
  const share = async () => {
    const url = window.location.href;
    try {
      if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setState("done");
      window.setTimeout(() => setState("idle"), 2200);
    } catch {
      /* el usuario canceló la hoja de compartir o el portapapeles no está disponible */
    }
  };
  return (
    <button type="button" className={className} onClick={share}>
      <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
        <path d="M10 3v10M6 7l4-4 4 4M4 11v5h12v-5" />
      </svg>
      <span aria-live="polite">{state === "done" ? done : label}</span>
    </button>
  );
}
