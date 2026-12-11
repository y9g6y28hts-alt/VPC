"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";
import { Seal } from "../ui/bits";

export interface GalleryItem {
  src: string;
  title: string;
  width: number;
  height: number;
}

interface Labels {
  prev: string;
  next: string;
  fullscreen: string;
  close: string;
  seal: string;
}

/** Galería (V2): imagen principal con fundido, contador, miniaturas, teclado, gesto y vista ampliada. */
export function Gallery({ items, labels, mirrored = false }: { items: GalleryItem[]; labels: Labels; mirrored?: boolean }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLOListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const n = items.length;
  const go = useCallback((i: number) => setIndex(((i % n) + n) % n), [n]);

  useEffect(() => {
    const el = stage.current?.querySelector<HTMLElement>(`[data-i="${index}"]`);
    if (el && !prefersReducedMotion()) getGsap().gsap.fromTo(el, { opacity: 0, scale: 1.035 }, { opacity: 1, scale: 1, duration: 0.9, ease: "expo.out" });
    strip.current?.querySelector<HTMLElement>(`[data-i="${index}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [index]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (zoom && !d.open) d.showModal();
    if (!zoom && d.open) d.close();
  }, [zoom]);

  // Gesto horizontal
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let x0: number | null = null;
    const down = (e: PointerEvent) => void (x0 = e.clientX);
    const up = (e: PointerEvent) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
    };
  }, [go, index]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  };

  const item = items[index]!;
  const flip = mirrored ? { transform: "scaleX(-1)" } : undefined;

  return (
    <div className="gallery" onKeyDown={onKey}>
      <div className="gallery__stage" ref={stage}>
        {items.map((it, i) => (
          <div key={it.src} className="gallery__slide" data-i={i} hidden={i !== index}>
            <Image src={it.src} alt={it.title} fill sizes="(max-width: 860px) 100vw, 70vw" preload={i === 0} style={flip} />
          </div>
        ))}
        <button type="button" className="gallery__nav gallery__nav--prev" onClick={() => go(index - 1)} aria-label={labels.prev}>
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="M12 4 6 10l6 6" />
          </svg>
        </button>
        <button type="button" className="gallery__nav gallery__nav--next" onClick={() => go(index + 1)} aria-label={labels.next}>
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="m8 4 6 6-6 6" />
          </svg>
        </button>
        <button type="button" className="icon-btn gallery__zoom" onClick={() => setZoom(true)} aria-label={labels.fullscreen}>
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="M4 8V4h4M16 8V4h-4M4 12v4h4M16 12v4h-4" />
          </svg>
        </button>
        <div className="gallery__caption">
          <span className="gallery__count">
            {String(index + 1).padStart(2, "0")} <i>/</i> {String(n).padStart(2, "0")}
          </span>
          <span className="gallery__title" aria-live="polite">
            {item.title}
          </span>
          <Seal tone="dark">{labels.seal}</Seal>
        </div>
      </div>
      <ol className="gallery__strip" ref={strip}>
        {items.map((it, i) => (
          <li key={it.src}>
            <button type="button" data-i={i} aria-current={i === index ? "true" : undefined} onClick={() => go(i)} aria-label={it.title}>
              <Image src={it.src} alt="" width={176} height={110} style={flip} />
            </button>
          </li>
        ))}
      </ol>
      <dialog ref={dialog} className="lightbox" onClose={() => setZoom(false)} onKeyDown={onKey} aria-label={item.title}>
        <div className="lightbox__img">
          <Image src={item.src} alt={item.title} fill sizes="100vw" style={flip} />
        </div>
        <p className="lightbox__caption">
          {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · {item.title} · {labels.seal}
        </p>
        <button type="button" className="gallery__nav gallery__nav--prev" onClick={() => go(index - 1)} aria-label={labels.prev}>
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="M12 4 6 10l6 6" />
          </svg>
        </button>
        <button type="button" className="gallery__nav gallery__nav--next" onClick={() => go(index + 1)} aria-label={labels.next}>
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="m8 4 6 6-6 6" />
          </svg>
        </button>
        <button type="button" className="icon-btn lightbox__close" onClick={() => setZoom(false)} aria-label={labels.close}>
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="M5 5l10 10M15 5 5 15" />
          </svg>
        </button>
      </dialog>
    </div>
  );
}
