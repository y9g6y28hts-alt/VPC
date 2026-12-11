"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { MediaItem } from "@/data/types";

/** Visor a pantalla completa para galería y planos (F26, F23). Flechas, teclado y deslizamiento. */
export function MediaViewer({ items, start = 0, label, closeLabel, onClose }: { items: MediaItem[]; start?: number; label: string; closeLabel: string; onClose: () => void }) {
  const [i, setI] = useState(start);
  const touch = useRef<number | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const n = items.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);

  useEffect(() => {
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const item = items[i];
  if (!item) return null;
  return (
    <div
      className="viewer"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onTouchStart={(e) => (touch.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        const x0 = touch.current;
        const x1 = e.changedTouches[0]?.clientX;
        if (x0 != null && x1 != null && Math.abs(x1 - x0) > 50) go(x1 < x0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <Image key={item.src} src={item.src} alt={item.alt} width={item.width} height={item.height} sizes="100vw" className="viewer__img" priority />
      <div className="viewer__bar">
        <span className="eyebrow">
          {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
        <span className="viewer__alt">{item.alt}</span>
      </div>
      {n > 1 && (
        <>
          <button className="viewer__nav viewer__nav--prev" onClick={() => go(-1)} aria-label="←">←</button>
          <button className="viewer__nav viewer__nav--next" onClick={() => go(1)} aria-label="→">→</button>
        </>
      )}
      <button ref={closeBtn} className="viewer__close" onClick={onClose} aria-label={closeLabel}>×</button>
    </div>
  );
}
