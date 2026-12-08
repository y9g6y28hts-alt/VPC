"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { detectQuality, finePointer, hasWebGL } from "@/lib/device";
import { prefersReducedMotion } from "@/lib/hooks";
import { introDone, introReveal } from "@/lib/intro";
import { getMode, onModeChange } from "@/lib/theme";
import { ContourField } from "@/components/art/ContourField";
import type { TerrainScene } from "./TerrainScene";

type Props = {
  /** Contenedor alto de la portada: define el recorrido del ascenso. */
  track: RefObject<HTMLElement | null>;
  onView?: (degrees: number) => void;
};

export function TerrainView({ track, onView }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onViewRef = useRef(onView);
  const [fallback, setFallback] = useState(false);
  onViewRef.current = onView;

  useEffect(() => {
    if (!hasWebGL()) {
      setFallback(true);
      return;
    }
    let scene: TerrainScene | null = null;
    let cancelled = false;
    const cleanups: (() => void)[] = [];

    import("./TerrainScene")
      .then(({ TerrainScene }) => {
        const canvas = canvasRef.current;
        const host = track.current;
        if (cancelled || !canvas || !host) return;
        scene = new TerrainScene(canvas, {
          quality: detectQuality(),
          reducedMotion: prefersReducedMotion(),
          onView: (deg) => onViewRef.current?.(deg),
        });
        canvas.dataset.ready = "true";

        cleanups.push(introReveal.on(() => scene?.reveal(introDone.fired ? 1.8 : 2.8)));
        scene.setMode(getMode());
        cleanups.push(onModeChange((mode) => scene?.setMode(mode)));

        const trigger = ScrollTrigger.create({
          trigger: host,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 0.85)}`,
          onUpdate: (self) => scene?.setProgress(self.progress),
          onRefresh: (self) => scene?.setProgress(self.progress),
        });
        scene.setProgress(trigger.progress);
        cleanups.push(() => trigger.kill());

        if (finePointer()) {
          const move = (event: PointerEvent) => {
            const rect = canvas.getBoundingClientRect();
            scene?.pointer(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1, true);
          };
          const leave = () => scene?.pointer(0, 0, false);
          host.addEventListener("pointermove", move);
          host.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            host.removeEventListener("pointermove", move);
            host.removeEventListener("pointerleave", leave);
          });
        }
      })
      .catch(() => setFallback(true));

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
      scene?.dispose();
    };
  }, [track]);

  if (fallback) {
    return <ContourField className="absolute inset-0 h-full w-full text-ink/40" cy={560} count={18} />;
  }
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100"
    />
  );
}
