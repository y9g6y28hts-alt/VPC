"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/types";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";
import type { MapData } from "./geo";

type T = Dictionary["showroom"]["location"];
type Box = { x: number; y: number; w: number; h: number };
type Step = "country" | "region" | "city";

/**
 * Mapa interactivo vectorial (sin servicios externos ni claves): país → departamento → ciudad
 * con vuelos animados, arrastre, rueda y pellizco. El marcador indica el centro de Encarnación,
 * no la ubicación del edificio (pendiente de confirmación).
 */
export function LocationMap({ data, t }: { data: MapData; t: T }) {
  const svg = useRef<SVGSVGElement>(null);
  const box = useRef<Box>({ ...data.views.country });
  const [step, setStep] = useState<Step | null>(null);
  const [scale, setScale] = useState(1);

  const write = useCallback(() => {
    const b = box.current;
    svg.current?.setAttribute("viewBox", `${b.x.toFixed(2)} ${b.y.toFixed(2)} ${b.w.toFixed(2)} ${b.h.toFixed(2)}`);
    // marcadores y textos con tamaño constante en pantalla (unidades por píxel)
    const px = svg.current?.clientWidth || 1000;
    setScale(b.w / px);
  }, []);

  /** Ajusta una caja a la proporción del mapa en pantalla. */
  const fitBox = useCallback((b: Box): Box => {
    const el = svg.current;
    const ar = el ? el.clientWidth / Math.max(1, el.clientHeight) : 1.4;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    let w = b.w;
    let h = b.h;
    if (w / h > ar) h = w / ar;
    else w = h * ar;
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }, []);

  const fly = useCallback(
    (to: Box, duration = 1.8) => {
      const target = fitBox(to);
      const { gsap } = getGsap();
      gsap.killTweensOf(box.current);
      if (prefersReducedMotion()) {
        Object.assign(box.current, target);
        write();
        return;
      }
      gsap.to(box.current, { ...target, duration, ease: "expo.inOut", onUpdate: write });
    },
    [fitBox, write],
  );

  const go = useCallback(
    (s: Step) => {
      setStep(s);
      fly(data.views[s]);
    },
    [data.views, fly],
  );

  // Vuelo inicial: del país a la ciudad (como en V2)
  useEffect(() => {
    Object.assign(box.current, fitBox(data.views.country));
    write();
    const a = setTimeout(() => go("region"), 500);
    const b = setTimeout(() => go("city"), 2600);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [data.views, fitBox, go, write]);

  const zoom = useCallback(
    (factor: number, cx?: number, cy?: number, animate = true) => {
      const el = svg.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const b = box.current;
      const px = cx === undefined ? 0.5 : (cx - r.left) / r.width;
      const py = cy === undefined ? 0.5 : (cy - r.top) / r.height;
      const w = Math.min(data.size.w * 1.4, Math.max(18, b.w * factor));
      const h = (w / b.w) * b.h;
      const next = { x: b.x + (b.w - w) * px, y: b.y + (b.h - h) * py, w, h };
      setStep(null);
      if (animate && !prefersReducedMotion()) {
        getGsap().gsap.to(box.current, { ...next, duration: 0.6, ease: "expo.out", onUpdate: write });
      } else {
        getGsap().gsap.killTweensOf(box.current);
        Object.assign(box.current, next);
        write();
      }
    },
    [data.size.w, write],
  );

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom(Math.exp(e.deltaY * 0.0015), e.clientX, e.clientY, false);
    };
    const onDown = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      el.setPointerCapture(e.pointerId);
      getGsap().gsap.killTweensOf(box.current);
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      }
    };
    const onMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a!.x - b!.x, a!.y - b!.y);
        if (pinch) zoom(pinch / d, (a!.x + b!.x) / 2, (a!.y + b!.y) / 2, false);
        pinch = d;
        return;
      }
      const r = el.getBoundingClientRect();
      const b = box.current;
      b.x -= ((e.clientX - prev.x) / r.width) * b.w;
      b.y -= ((e.clientY - prev.y) / r.height) * b.h;
      setStep(null);
      write();
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = 0;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [write, zoom]);

  const u = scale;
  const showMinor = u < 0.3;
  const { w, h } = data.size;

  return (
    <div className="map">
      <svg ref={svg} className="map__svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${t.city}. ${t.addressPending}`} preserveAspectRatio="xMidYMid slice">
        <rect className="map__sea" x={-w} y={-h} width={w * 3} height={h * 3} />
        {data.countries.map((c) => (
          <path key={c.id} className="map__country" data-id={c.id} d={c.d} />
        ))}
        {data.provinces.map((p, i) => (
          <path key={i} className="map__province" data-focus={p.focus || undefined} data-country={p.country} d={p.d} />
        ))}
        <path className="map__roads" d={data.roads} />
        {data.water
          .filter((wt) => wt.wide)
          .map((wt, i) => (
            <path key={`w${i}`} className="map__water map__water--wide" d={wt.d} />
          ))}
        {data.water.map((wt, i) => (
          <path key={i} className={`map__water map__water--${wt.kind}`} data-rank={wt.rank} d={wt.d} />
        ))}
        {data.places
          .filter((p) => p.rank < 3 || showMinor)
          .map((p) => (
            <g key={p.name} className="map__place" data-rank={p.rank} transform={`translate(${p.x} ${p.y}) scale(${u})`}>
              <circle r={2.5} />
              <text x={7} y={4}>
                {p.name}
              </text>
            </g>
          ))}
        <g className="map__city" transform={`translate(${data.city.x} ${data.city.y}) scale(${u})`}>
          <circle className="map__pulse" r={18} />
          <circle className="map__dot" r={6} />
          <text className="map__city-label" x={14} y={-12}>
            {t.marker}
          </text>
        </g>
      </svg>

      <div className="map__steps" role="group" aria-label={t.eyebrow}>
        {(["country", "region", "city"] as const).map((s) => (
          <button key={s} type="button" className="seg" aria-pressed={step === s} onClick={() => go(s)}>
            {t.steps[s]}
          </button>
        ))}
      </div>
      <div className="map__tools">
        <button type="button" className="icon-btn" onClick={() => zoom(0.6)} aria-label={t.zoomIn}>
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="M10 4v12M4 10h12" />
          </svg>
        </button>
        <button type="button" className="icon-btn" onClick={() => zoom(1.6)} aria-label={t.zoomOut}>
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="M4 10h12" />
          </svg>
        </button>
      </div>
      <p className="map__credit">{t.attribution}</p>
    </div>
  );
}
