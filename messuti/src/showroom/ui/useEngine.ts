"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export type Engine = typeof import("../engine");
type Stage = InstanceType<Engine["Stage"]>;
export type EngineStatus = "loading" | "ready" | "error";

/**
 * Carga diferida del motor 3D y creación del lienzo.
 * `setup` recibe el módulo y el Stage, y devuelve su limpieza.
 * Si no hay WebGL o algo falla, el estado pasa a "error" y la vista muestra su alternativa.
 */
export function useEngine(
  canvas: RefObject<HTMLCanvasElement | null>,
  setup: (engine: Engine, stage: Stage) => void | (() => void),
  opts: { enabled?: boolean } = {},
) {
  const [status, setStatus] = useState<EngineStatus>("loading");
  const setupRef = useRef(setup);
  setupRef.current = setup;
  const enabled = opts.enabled ?? true;

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let cleanup: void | (() => void);
    let stage: Stage | null = null;
    import("../engine")
      .then((engine) => {
        if (cancelled || !canvas.current) return;
        if (!engine.webglAvailable()) throw new Error("webgl");
        stage = new engine.Stage(canvas.current);
        cleanup = setupRef.current(engine, stage);
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        if (process.env.NODE_ENV !== "production") console.warn("[3D]", err);
        setStatus("error");
      });
    return () => {
      cancelled = true;
      cleanup?.();
      stage?.dispose();
    };
  }, [canvas, enabled]);

  return status;
}

/** Preferencia de movimiento reducido, reactiva. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}
