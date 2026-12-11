"use client";

import { useEffect, useRef } from "react";

/** Expone `window.__lab` para que el script de render controle escenas y capture imágenes. */
export function RenderLab() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let dispose = () => {};
    (async () => {
      const lab = await import("./lab");
      dispose = lab.mount(ref.current!);
    })();
    return () => dispose();
  }, []);
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000" }}>
      <canvas ref={ref} style={{ width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}
