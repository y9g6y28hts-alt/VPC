"use client";

import { useEffect, useRef, useState } from "react";
import type { BuildingScene } from "./scene/BuildingScene";

type Opts = ConstructorParameters<typeof BuildingScene>[1];

/** Carga diferida de la escena 3D (three.js no entra en el paquete inicial). */
export function useBuildingScene(opts: Opts) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<BuildingScene | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "unsupported">("loading");
  const optsRef = useRef(opts);
  optsRef.current = opts;

  useEffect(() => {
    let cancelled = false;
    let instance: BuildingScene | null = null;
    // La escena se construye cuando el navegador queda libre, después de la primera pintura.
    const idle = (cb: () => void) => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(cb, { timeout: 1200 });
      else setTimeout(cb, 200);
    };
    new Promise<void>((resolve) => idle(resolve))
      .then(() => import("./scene/BuildingScene"))
      .then(({ BuildingScene }) => {
        if (cancelled || !canvasRef.current) return;
        try {
          const o = optsRef.current;
          instance = new BuildingScene(canvasRef.current, {
            ...o,
            onZoneHover: (z) => optsRef.current.onZoneHover?.(z),
            onZoneClick: (z) => optsRef.current.onZoneClick?.(z),
          });
          sceneRef.current = instance;
          setState("ready");
        } catch (error) {
          console.warn("[3D] WebGL no disponible", error);
          setState("unsupported");
        }
      })
      .catch(() => setState("unsupported"));
    return () => {
      cancelled = true;
      instance?.dispose();
      sceneRef.current = null;
    };
  }, []);

  return { canvasRef, sceneRef, state };
}
