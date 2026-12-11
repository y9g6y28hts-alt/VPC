"use client";

import Image from "next/image";
import { galleryKeys, stillSrc } from "../media";
import { useCallback, useEffect, useRef, useState } from "react";
import { rectArea, rectCenter, typologies } from "@/concept/model";
import type { TypologyId } from "@/data/types";
import type { Dictionary } from "@/i18n/types";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";
import { UnitPlan } from "../plan/UnitPlan";
import { Seal } from "../ui/bits";
import { useEngine } from "../ui/useEngine";

type T = Dictionary["showroom"];
type UnitCtl = InstanceType<(typeof import("../engine"))["UnitController"]>;

export type Unit3DMode = "model" | "tour";

interface Props {
  typology: TypologyId;
  mirrored: boolean;
  mode: Unit3DMode;
  t: T;
  /** Punto inicial del recorrido. */
  start?: string;
  className?: string;
}

const deg = (r: number) => (r * 180) / Math.PI;

/**
 * Unidad conceptual en 3D: maqueta orbitable (Planta 3D) o recorrido a la altura de los ojos.
 * El recorrido salta entre puntos con fundido (como un tour 360°) y nunca atraviesa muros.
 */
export function Unit3D({
  typology: typId,
  mirrored,
  mode,
  t,
  start,
  className = "",
}: Props) {
  const typology = typologies[typId];
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const markers = useRef<HTMLDivElement>(null);
  const cone = useRef<SVGGElement>(null);
  const ctl = useRef<UnitCtl | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const [point, setPoint] = useState(
    start && typology.tour.some((p) => p.id === start)
      ? start
      : typology.tour[0]!.id,
  );
  const pointRef = useRef(point);
  pointRef.current = point;
  const [fullscreen, setFullscreen] = useState(false);
  const [gyro, setGyro] = useState<"off" | "on" | "unsupported">("unsupported");
  const [stripOpen, setStripOpen] = useState(true);

  const placeAt = useCallback(
    (id: string, instant: boolean) => {
      const c = ctl.current;
      const p = typology.tour.find((tp) => tp.id === id);
      if (!c || !p) return;
      const w = c.toWorld(p.x, p.y);
      const target = { x: w.x, z: w.z, yaw: c.toYaw(p.look), pitch: -0.04 };
      Object.assign(c.eyeTarget, target);
      if (instant) Object.assign(c.eye, target);
      c.invalidate();
    },
    [typology],
  );

  const applyMode = useCallback(
    (m: Unit3DMode) => {
      const c = ctl.current;
      if (!c) return;
      if (m === "tour") {
        c.setMode("eye");
        c.setBackdrop("sky");
        c.setCeiling(true);
        placeAt(pointRef.current, true);
      } else {
        c.setMode("model");
        c.setBackdrop("studio");
        c.setCeiling(false);
        const o = { yaw: -0.7, pitch: 0.9, dist: c.fitDistance(1.12) };
        Object.assign(c.orbitTarget, o);
        Object.assign(c.orbit, {
          ...o,
          yaw: -1.4,
          pitch: 1.1,
          dist: o.dist * 1.25,
        });
        c.invalidate();
      }
    },
    [placeAt],
  );

  const status = useEngine(canvas, (engine, stage) => {
    const c = new engine.UnitController(stage, typology, { mirror: mirrored });
    ctl.current = c;
    stage.setController(c);
    applyMode(modeRef.current);

    // Marcadores del recorrido y etiquetas de ambientes, proyectados en cada cuadro
    stage.onAfterRender = () => {
      const box = markers.current;
      if (box) {
        for (const node of box.querySelectorAll<HTMLElement>("[data-x]")) {
          const x = Number(node.dataset.x);
          const z = Number(node.dataset.z);
          const y = Number(node.dataset.y ?? 0.05);
          const s = c.screenPoint(x, y, z, stage.width, stage.height);
          // en el recorrido, la etiqueta del ambiente donde uno está parado no tapa la vista
          const near = (node.dataset.kind === "spot" && s.distance < 0.6) || (node.dataset.kind === "room" && c.mode === "eye" && s.distance < 1.6);
          const hide =
            s.hidden ||
            near ||
            (node.dataset.kind === "spot" && s.distance > 9);
          node.style.transform = `translate3d(${Math.round(s.x)}px, ${Math.round(s.y)}px, 0)`;
          node.toggleAttribute("data-hidden", hide);
          if (node.dataset.kind === "spot")
            node.style.setProperty(
              "--s",
              String(
                Math.max(0.55, Math.min(1.15, 2.6 / Math.max(1, s.distance))),
              ),
            );
        }
      }
      const g = cone.current;
      if (g && c.mode === "eye")
        g.setAttribute(
          "transform",
          `translate(${c.eye.x} ${c.eye.z}) rotate(${deg(c.eye.yaw)})`,
        );
    };

    // Mirar / orbitar arrastrando, acercar con rueda o pellizco
    const el = canvas.current!;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    let moved = 0;
    const zoom = (k: number) => {
      if (c.mode === "eye")
        c.eyeTarget.fov = Math.min(88, Math.max(38, c.eyeTarget.fov * k));
      else
        c.orbitTarget.dist = Math.min(
          c.fitDistance(1.8),
          Math.max(c.fitDistance(0.45), c.orbitTarget.dist * k),
        );
      stage.invalidate();
    };
    const onDown = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0;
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
        if (pinch) zoom(pinch / d);
        pinch = d;
        return;
      }
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 4) el.setPointerCapture(e.pointerId);
      if (c.mode === "eye") {
        const k = (c.eye.fov / 72) * 0.0042;
        c.eyeTarget.yaw -= dx * k;
        c.eyeTarget.pitch = Math.min(
          0.55,
          Math.max(-0.65, c.eyeTarget.pitch + dy * k),
        );
      } else {
        c.orbitTarget.yaw -= dx * 0.0065;
        c.orbitTarget.pitch = Math.min(
          1.45,
          Math.max(0.2, c.orbitTarget.pitch + dy * 0.004),
        );
      }
      stage.invalidate();
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = 0;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom(Math.exp(e.deltaY * 0.0011));
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      stage.onAfterRender = undefined;
      c.dispose();
      ctl.current = null;
    };
  });

  useEffect(() => applyMode(mode), [mode, applyMode]);

  const go = useCallback(
    (id: string) => {
      if (id === pointRef.current) return;
      const v = veil.current;
      if (!v || prefersReducedMotion()) {
        setPoint(id);
        placeAt(id, true);
        return;
      }
      const { gsap } = getGsap();
      gsap.killTweensOf(v);
      gsap.to(v, {
        opacity: 1,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          setPoint(id);
          placeAt(id, true);
          gsap.to(v, { opacity: 0, duration: 0.5, ease: "power2.out" });
        },
      });
    },
    [placeAt],
  );

  // Pantalla completa
  useEffect(() => {
    const on = () => setFullscreen(document.fullscreenElement === root.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void root.current?.requestFullscreen?.().catch(() => undefined);
  };

  // Giroscopio (opcional, móviles): mirar moviendo el dispositivo
  useEffect(() => {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (touch && "DeviceOrientationEvent" in window) setGyro("off");
  }, []);
  useEffect(() => {
    if (gyro !== "on") return;
    let base: { a: number; b: number; yaw: number; pitch: number } | null =
      null;
    const onOrient = (e: DeviceOrientationEvent) => {
      const c = ctl.current;
      if (!c || e.alpha == null || e.beta == null) return;
      if (!base)
        base = {
          a: e.alpha,
          b: e.beta,
          yaw: c.eyeTarget.yaw,
          pitch: c.eyeTarget.pitch,
        };
      c.eyeTarget.yaw = base.yaw - ((e.alpha - base.a) * Math.PI) / 180;
      c.eyeTarget.pitch = Math.min(
        0.55,
        Math.max(-0.65, base.pitch + ((e.beta - base.b) * Math.PI) / 360),
      );
      c.invalidate();
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, [gyro]);
  const toggleGyro = async () => {
    if (gyro === "on") return setGyro("off");
    const D = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    try {
      if (
        typeof D.requestPermission === "function" &&
        (await D.requestPermission()) !== "granted"
      )
        return;
      setGyro("on");
    } catch {
      setGyro("unsupported");
    }
  };

  const zoomBtn = (k: number) => {
    const c = ctl.current;
    if (!c) return;
    if (c.mode === "eye")
      c.eyeTarget.fov = Math.min(88, Math.max(38, c.eyeTarget.fov * k));
    else
      c.orbitTarget.dist = Math.min(
        c.fitDistance(1.8),
        Math.max(c.fitDistance(0.45), c.orbitTarget.dist * k),
      );
    c.invalidate();
  };

  const mx = (x: number) => (mirrored ? typology.width - x : x);
  const tour = mode === "tour";
  const seen = new Set<string>();
  const roomLabels = typology.rooms
    .filter((r) => r.kind !== "hall" && rectArea(r.rect) > 2)
    .filter((r) => (seen.has(r.name) ? false : (seen.add(r.name), true)));
  const thumb = (id: string) =>
    `/renders/tour-${typId.toLowerCase()}-${id}.webp`;

  return (
    <div
      ref={root}
      className={`u3d ${className}`}
      data-mode={mode}
      data-status={status}
      data-fullscreen={fullscreen || undefined}
    >
      {status !== "ready" && (
        <div className="u3d__fallback">
          <Image
            src={
              tour
                ? galleryKeys(typId).includes(point)
                  ? stillSrc(typId, point)
                  : thumb(point)
                : stillSrc(typId, "maquette")
            }
            alt=""
            fill
            preload
            sizes="(max-width: 860px) 100vw, 70vw"
            style={mirrored ? { transform: "scaleX(-1)" } : undefined}
          />
          <p>{status === "error" ? t.webglError : t.loading}</p>
        </div>
      )}
      <canvas
        ref={canvas}
        className="u3d__canvas"
        role="img"
        aria-label={tour ? t.tour.title : t.unit.tabs.plan3d}
      />
      <div ref={veil} className="u3d__veil" aria-hidden="true" />

      <div ref={markers} className="u3d__markers">
        {status === "ready" &&
          tour &&
          typology.tour
            .filter((p) => p.id !== point)
            .map((p) => (
              <button
                key={p.id}
                type="button"
                className="spot"
                data-kind="spot"
                data-x={mx(p.x)}
                data-z={p.y}
                data-y="0.02"
                onClick={() => go(p.id)}
                aria-label={`${t.tour.goTo} ${t.tour.points[p.id] ?? p.id}`}
              >
                <span className="spot__ring" aria-hidden="true" />
                <span className="spot__label">
                  {t.tour.points[p.id] ?? p.id}
                </span>
              </button>
            ))}
        {status === "ready" &&
          roomLabels.map((r) => {
            const c = rectCenter(r.rect);
            return (
              <span
                key={r.id}
                className="room-tag"
                data-kind="room"
                data-x={mx(c.x)}
                data-z={c.y}
                data-y={tour ? "1.9" : "1.2"}
                aria-hidden="true"
              >
                {t.unit.rooms[r.name]}
              </span>
            );
          })}
      </div>

      <div className="u3d__top">
        <Seal tone={tour ? "dark" : "light"}>
          {tour ? t.tour.conceptNote : t.seals.concept}
        </Seal>
      </div>

      <div className="u3d__tools">
        {status === "ready" && (
          <>
            <button
              type="button"
              className="icon-btn"
              onClick={() => zoomBtn(0.82)}
              aria-label={t.tour.zoomIn}
            >
              <svg
                viewBox="0 0 20 20"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                aria-hidden="true"
              >
                <path d="M10 4v12M4 10h12" />
              </svg>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => zoomBtn(1.2)}
              aria-label={t.tour.zoomOut}
            >
              <svg
                viewBox="0 0 20 20"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                aria-hidden="true"
              >
                <path d="M4 10h12" />
              </svg>
            </button>
            {tour && gyro !== "unsupported" && (
              <button
                type="button"
                className="icon-btn"
                aria-pressed={gyro === "on"}
                onClick={toggleGyro}
                aria-label={t.tour.gyro}
              >
                <svg
                  viewBox="0 0 20 20"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  aria-hidden="true"
                >
                  <rect x="6" y="3" width="8" height="14" rx="1.5" />
                  <path d="M2 8c0-2 1-3 2-4M18 8c0-2-1-3-2-4" />
                </svg>
              </button>
            )}
          </>
        )}
        <button
          type="button"
          className="icon-btn"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? t.tour.exitFullscreen : t.tour.fullscreen}
          aria-pressed={fullscreen}
        >
          <svg
            viewBox="0 0 20 20"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            aria-hidden="true"
          >
            {fullscreen ? (
              <path d="M8 4v4H4M12 4v4h4M8 16v-4H4M12 16v-4h4" />
            ) : (
              <path d="M4 8V4h4M16 8V4h-4M4 12v4h4M16 12v4h-4" />
            )}
          </svg>
        </button>
      </div>

      {status === "ready" && (
        <p className="u3d__hint">{tour ? t.tour.hint : t.unit.plan3dHint}</p>
      )}

      {tour && (
        <>
          <div className="u3d__map" aria-label={t.tour.map} role="group">
            <UnitPlan
              typology={typology}
              mirrored={mirrored}
              labels={false}
              furniture={false}
            >
              {typology.tour.map((p) => (
                <circle
                  key={p.id}
                  className="u3d__map-spot"
                  data-current={p.id === point || undefined}
                  cx={mx(p.x)}
                  cy={p.y}
                  r={0.32}
                  onClick={() => go(p.id)}
                  role="button"
                  tabIndex={-1}
                  aria-label={t.tour.points[p.id]}
                />
              ))}
              <g ref={cone} className="u3d__cone" aria-hidden="true">
                <path d="M0 0 L-1.6 -2.6 A3 3 0 0 1 1.6 -2.6 Z" />
                <circle r={0.28} />
              </g>
            </UnitPlan>
          </div>

          <nav
            className="u3d__strip"
            data-open={stripOpen || undefined}
            aria-label={t.tour.scenes}
          >
            <button
              type="button"
              className="u3d__strip-toggle"
              onClick={() => setStripOpen((o) => !o)}
              aria-expanded={stripOpen}
            >
              {t.tour.scenes}
            </button>
            <ol>
              {typology.tour.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => go(p.id)}
                    aria-current={p.id === point ? "true" : undefined}
                  >
                    <span className="u3d__thumb">
                      <Image
                        src={thumb(p.id)}
                        alt=""
                        width={160}
                        height={100}
                        style={
                          mirrored ? { transform: "scaleX(-1)" } : undefined
                        }
                      />
                    </span>
                    <span>{t.tour.points[p.id] ?? p.id}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </>
      )}
    </div>
  );
}
