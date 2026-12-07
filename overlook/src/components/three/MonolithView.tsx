"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { detectQuality, finePointer, hasWebGL } from "@/lib/device";
import { prefersReducedMotion } from "@/lib/hooks";
import type { Anchor, MonolithScene } from "./MonolithScene";

type Props = {
  track: RefObject<HTMLElement | null>;
  onFrame?: (anchors: Anchor[], progress: number) => void;
  onProgress?: (progress: number) => void;
  fallback: React.ReactNode;
};

/** Monta la escena del monolito solo cuando la sección se acerca al viewport. */
export function MonolithView({ track, onFrame, onProgress, fallback }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(onFrame);
  const progressRef = useRef(onProgress);
  const [state, setState] = useState<"idle" | "ready" | "fallback">("idle");
  frameRef.current = onFrame;
  progressRef.current = onProgress;

  useEffect(() => {
    const host = track.current;
    if (!host) return;
    if (!hasWebGL()) {
      setState("fallback");
      return;
    }
    let scene: MonolithScene | null = null;
    let cancelled = false;
    const cleanups: (() => void)[] = [];

    const mount = () => {
      import("./MonolithScene")
        .then(({ MonolithScene }) => {
          const canvas = canvasRef.current;
          if (cancelled || !canvas) return;
          const reduced = prefersReducedMotion();
          scene = new MonolithScene(canvas, {
            quality: detectQuality(),
            reducedMotion: reduced,
            onFrame: (anchors, progress) => frameRef.current?.(anchors, progress),
          });
          setState("ready");
          const trigger = ScrollTrigger.create({
            trigger: host,
            start: "top 70%",
            end: "bottom bottom",
            onUpdate: (self) => {
              scene?.setProgress(self.progress);
              progressRef.current?.(self.progress);
            },
          });
          if (!reduced) scene.setProgress(trigger.progress);
          progressRef.current?.(reduced ? 1 : trigger.progress);
          cleanups.push(() => trigger.kill());
          if (finePointer()) {
            const move = (event: PointerEvent) => {
              scene?.pointer((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
            };
            window.addEventListener("pointermove", move, { passive: true });
            cleanups.push(() => window.removeEventListener("pointermove", move));
          }
        })
        .catch(() => setState("fallback"));
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          mount();
        }
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(host);

    return () => {
      cancelled = true;
      observer.disconnect();
      cleanups.forEach((fn) => fn());
      scene?.dispose();
    };
  }, [track]);

  if (state === "fallback") return <>{fallback}</>;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-ready={state === "ready"}
      className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000 data-[ready=true]:opacity-100"
    />
  );
}
