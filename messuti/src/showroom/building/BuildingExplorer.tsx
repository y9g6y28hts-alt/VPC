"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { TOWER, levelElevation } from "@/concept/model";
import type { UnitLetter, UnitStatus } from "@/data/types";
import type { Dictionary } from "@/i18n/types";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";
import { useWipeNavigate } from "../Wipe";
import { Arrow, Seal } from "../ui/bits";
import { useEngine } from "../ui/useEngine";
import { MiniPlate } from "../plan/MiniPlate";
import type { SkyPreset } from "../engine/sky";

type T = Dictionary["showroom"];
type TowerCtl = InstanceType<(typeof import("../engine"))["TowerController"]>;

export interface LevelSummary {
  level: number;
  slug: string;
  label: string;
  units: { code: string; letter: UnitLetter; status: UnitStatus | null }[];
}

const VIEWS = ["day", "dusk", "night"] as const;

export function BuildingExplorer({
  base,
  levels,
  t,
  demo,
}: {
  base: string;
  levels: LevelSummary[];
  t: T;
  demo: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const ctl = useRef<TowerCtl | null>(null);
  const fit = useRef(160);
  const homeTy = useRef(levelElevation(TOWER.residentialLevels + 1) / 2);
  const [preset, setPreset] = useState<SkyPreset>("dusk");
  const [selected, setSelected] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const navigate = useWipeNavigate();
  const byLevel = new Map(levels.map((l) => [l.level, l]));
  const selectedRef = useRef<number | null>(null);
  const railList = useRef<HTMLOListElement>(null);

  // El selector sigue la selección hecha sobre la torre: en celular y tablet no entran todos los niveles a la vez
  useEffect(() => {
    const list = railList.current;
    const item = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!list || !item || list.scrollHeight <= list.clientHeight) return;
    const l = list.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    if (r.top >= l.top + 8 && r.bottom <= l.bottom - 8) return;
    list.scrollBy({ top: r.top + r.height / 2 - (l.top + l.height / 2), behavior: prefersReducedMotion() ? "instant" : "smooth" });
  }, [selected]);
  selectedRef.current = selected;

  const frameLevel = useCallback((level: number | null) => {
    const c = ctl.current;
    if (!c) return;
    if (level === null)
      c.aim({ ty: homeTy.current, dist: fit.current, pitch: 0.12 });
    else
      c.aim({
        ty: levelElevation(level) + 1.5,
        dist: fit.current * 0.62,
        pitch: 0.1,
      });
  }, []);

  const status = useEngine(canvas, (engine, stage) => {
    const c = new engine.TowerController(stage, { preset: "dusk" });
    ctl.current = c;
    stage.setController(c);
    const mobile = stage.width < 760;
    fit.current = c.fitDistance(mobile ? 1.8 : 1.2);
    const mid = levelElevation(TOWER.residentialLevels + 1) / 2;
    homeTy.current = mobile ? mid + 7 : mid;
    const final = {
      yaw: 0.72,
      pitch: 0.12,
      dist: fit.current,
      tx: 0,
      ty: homeTy.current,
      tz: 0,
    };
    if (prefersReducedMotion()) c.jump(final);
    else {
      c.jump({
        ...final,
        yaw: 1.5,
        pitch: 0.42,
        dist: fit.current * 1.9,
        ty: mid + 20,
      });
      c.aim(final);
    }
    c.setOffset(mobile ? -0.09 : -0.04, true);

    // Etiquetas ancladas al modelo (V3)
    const zoneY = {
      crown: levelElevation(TOWER.residentialLevels + 1) + 4,
      residential: mid,
      ground: TOWER.groundHeight / 2,
    };
    stage.onAfterRender = () => {
      const el = tags.current;
      if (!el) return;
      for (const node of el.querySelectorAll<HTMLElement>("[data-zone]")) {
        const z = node.dataset.zone as keyof typeof zoneY;
        const p = c.project(-14.5, zoneY[z], 9.5, stage.width, stage.height);
        node.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0)`;
        node.style.opacity = p.visible ? "" : "0";
      }
      const tipEl = tip.current;
      if (tipEl && tipEl.dataset.level) {
        const a = c.levelAnchor(
          Number(tipEl.dataset.level),
          stage.width,
          stage.height,
        );
        tipEl.style.transform = `translate3d(${Math.round(a.x + 14)}px, ${Math.round(a.y)}px, 0)`;
      }
    };

    // Interacción: arrastrar para girar, rueda/pellizco para acercar, pasar el mouse por un nivel
    const el = canvas.current!;
    const pointers = new Map<number, { x: number; y: number }>();
    let moved = 0;
    let pinch = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    let raf = 0;
    const touch = () => {
      c.autoRotate = 0;
      clearTimeout(idle);
      if (stage.quality === "high" && !prefersReducedMotion())
        idle = setTimeout(() => {
          if (selectedRef.current === null) {
            c.autoRotate = 0.045;
            stage.invalidate();
          }
        }, 7000);
    };
    const clampDist = (d: number) =>
      Math.min(fit.current * 1.6, Math.max(fit.current * 0.32, d));
    const onDown = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0;
      touch();
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      }
    };
    const onMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) {
        if (e.pointerType !== "mouse") return;
        cancelAnimationFrame(raf);
        const { clientX, clientY } = e;
        raf = requestAnimationFrame(() =>
          setHover(c.pickLevel(clientX, clientY, el)),
        );
        return;
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a!.x - b!.x, a!.y - b!.y);
        if (pinch) c.aim({ dist: clampDist(c.target.dist * (pinch / d)) });
        pinch = d;
        moved += 10;
        return;
      }
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 5) el.setPointerCapture(e.pointerId);
      c.aim({
        yaw: c.target.yaw - dx * 0.0062,
        pitch: Math.min(0.62, Math.max(-0.06, c.target.pitch + dy * 0.0032)),
      });
    };
    const onUp = (e: PointerEvent) => {
      const wasClick = pointers.size === 1 && moved < 6;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = 0;
      if (wasClick) {
        const lvl = c.pickLevel(e.clientX, e.clientY, el);
        if (lvl !== null) setSelected(lvl);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      touch();
      c.aim({ dist: clampDist(c.target.dist * Math.exp(e.deltaY * 0.0012)) });
    };
    const onLeave = () => setHover(null);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("wheel", onWheel, { passive: false });
    touch();
    return () => {
      clearTimeout(idle);
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("wheel", onWheel);
      stage.onAfterRender = undefined;
      c.dispose();
      ctl.current = null;
    };
  });

  // Resaltado y encuadre del nivel
  useEffect(() => {
    const c = ctl.current;
    if (!c) return;
    c.setHighlight(selected, "selected");
    if (selected !== null) c.autoRotate = 0;
    frameLevel(selected);
  }, [selected, frameLevel, status]);

  useEffect(() => {
    const c = ctl.current;
    if (!c) return;
    c.setHighlight(
      hover !== null && hover !== selected ? hover : null,
      "hover",
    );
    if (canvas.current)
      canvas.current.style.cursor = hover !== null ? "pointer" : "";
  }, [hover, selected]);

  // Teclado: ↑ ↓ recorren niveles, Enter abre la planta
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => {
          const cur =
            s ?? (e.key === "ArrowUp" ? -1 : TOWER.residentialLevels + 1);
          return Math.min(
            TOWER.residentialLevels,
            Math.max(0, cur + (e.key === "ArrowUp" ? 1 : -1)),
          );
        });
      } else if (
        e.key === "Enter" &&
        selectedRef.current !== null &&
        (e.target as HTMLElement) === document.body
      ) {
        const l = byLevel.get(selectedRef.current);
        if (l) navigate(`${base}/pisos/${l.slug}`);
      } else if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const changeView = (p: SkyPreset) => {
    if (p === preset) return;
    setPreset(p);
    const c = ctl.current;
    const v = veil.current;
    if (!c) return;
    if (!v || prefersReducedMotion()) {
      c.setPreset(p);
      return;
    }
    const { gsap } = getGsap();
    gsap.killTweensOf(v);
    gsap.to(v, {
      opacity: 1,
      duration: 0.28,
      ease: "power2.in",
      onComplete: () => {
        c.setPreset(p);
        gsap.to(v, {
          opacity: 0,
          duration: 0.7,
          delay: 0.05,
          ease: "power2.out",
        });
      },
    });
  };

  const nudge = (o: { yaw?: number; zoom?: number }) => {
    const c = ctl.current;
    if (!c) return;
    c.autoRotate = 0;
    if (o.yaw) c.aim({ yaw: c.target.yaw + o.yaw });
    if (o.zoom)
      c.aim({
        dist: Math.min(
          fit.current * 1.6,
          Math.max(fit.current * 0.32, c.target.dist * o.zoom),
        ),
      });
  };
  const resetView = () => {
    setSelected(null);
    ctl.current?.aim({
      yaw: 0.72,
      pitch: 0.12,
      dist: fit.current,
      tx: 0,
      ty: homeTy.current,
      tz: 0,
    });
  };

  const active = selected !== null ? byLevel.get(selected) : null;
  const tipLevel =
    hover !== null && hover !== selected ? byLevel.get(hover) : null;
  const count = (l: LevelSummary, s: UnitStatus) =>
    l.units.filter((u) => u.status === s).length;

  return (
    <div className="bx" ref={root} data-view={preset} data-status={status}>
      <div className="bx__stage">
        {status !== "ready" && (
          <Image
            className="bx__poster"
            src={`/renders/tower-${preset}.webp`}
            alt=""
            fill
            preload
            sizes="100vw"
          />
        )}
        <canvas
          ref={canvas}
          className="bx__canvas"
          aria-label={t.building.title}
          role="img"
        />
        <div ref={veil} className="bx__veil" aria-hidden="true" />
        {status === "ready" && (
          <div ref={tags} className="bx__tags">
            <span data-zone="crown" aria-hidden="true">{t.building.zones.crown}</span>
            <a
              data-zone="residential"
              href={`${base}/unidades`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`${base}/unidades`);
              }}
            >
              {t.building.zones.residential}
            </a>
            <a
              data-zone="ground"
              href={`${base}/pisos/pb`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`${base}/pisos/pb`);
              }}
            >
              {t.building.zones.ground}
            </a>
          </div>
        )}
        {tipLevel && (
          <div
            ref={tip}
            className="bx__tip"
            data-level={tipLevel.level}
            aria-hidden="true"
          >
            <strong>{tipLevel.label}</strong>
            {tipLevel.level > 0 && (
              <span>
                {count(tipLevel, "disponible")} {t.building.available}
              </span>
            )}
          </div>
        )}
      </div>

      <header className="bx__head">
        <p className="eyebrow">MESSUTI ONE</p>
        <h1 className="display bx__title">{t.building.title}</h1>
        <p className="bx__hint">
          {status === "error" ? t.building.fallback : t.building.hint}
        </p>
      </header>

      <div
        className="bx__views"
        role="radiogroup"
        aria-label={t.building.views.label}
      >
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={preset === v}
            className="seg"
            onClick={() => changeView(v)}
            disabled={status !== "ready" && status !== "loading"}
          >
            {t.building.views[v]}
          </button>
        ))}
      </div>

      {status !== "error" && (
        <div className="bx__tools">
          <button
            type="button"
            className="icon-btn"
            onClick={() => nudge({ yaw: 0.55 })}
            aria-label={t.building.rotateLeft}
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
              <path d="M8 5 4 9l4 4M4 9h8a4 4 0 0 1 0 8h-2" />
            </svg>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => nudge({ yaw: -0.55 })}
            aria-label={t.building.rotateRight}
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
              <path d="m12 5 4 4-4 4M16 9H8a4 4 0 0 0 0 8h2" />
            </svg>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => nudge({ zoom: 0.75 })}
            aria-label={t.building.zoomIn}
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
            onClick={() => nudge({ zoom: 1.3 })}
            aria-label={t.building.zoomOut}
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
          <button
            type="button"
            className="icon-btn"
            onClick={resetView}
            aria-label={t.building.reset}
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
              <circle cx="10" cy="10" r="3.2" />
              <path d="M10 2.5v3.5M10 14v3.5M2.5 10H6M14 10h3.5" />
            </svg>
          </button>
        </div>
      )}

      <nav className="bx__rail" aria-label={t.building.rail}>
        <ol ref={railList}>
          {[...levels].reverse().map((l) => {
            const avail = count(l, "disponible");
            return (
              <li key={l.level}>
                <button
                  type="button"
                  className="rail-item"
                  aria-pressed={selected === l.level}
                  data-hover={hover === l.level || undefined}
                  onClick={() => setSelected(l.level)}
                  onDoubleClick={() => navigate(`${base}/pisos/${l.slug}`)}
                  onPointerEnter={() => setHover(l.level)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(l.level)}
                  onBlur={() => setHover(null)}
                >
                  <span className="rail-item__n">
                    {l.level === 0 ? "PB" : l.slug}
                  </span>
                  {l.level > 0 && (
                    <span className="rail-item__bar" aria-hidden="true">
                      {l.units.map((u) => (
                        <i key={u.code} data-status={u.status ?? "pendiente"} />
                      ))}
                    </span>
                  )}
                  <span className="sr-only">
                    {l.label}
                    {l.level > 0 ? ` · ${avail} ${t.building.available}` : ""}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {active && (
        <aside className="level-panel" aria-live="polite" key={active.level}>
          <header>
            <p className="eyebrow">
              {active.level === 0 ? t.building.ground : t.building.panelTitle}
            </p>
            <h2 className="display level-panel__n">
              {active.level === 0 ? "PB" : active.slug}
            </h2>
            <button
              type="button"
              className="icon-btn level-panel__close"
              onClick={() => setSelected(null)}
              aria-label={t.unit.actions.close}
            >
              <svg
                viewBox="0 0 20 20"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                aria-hidden="true"
              >
                <path d="M5 5l10 10M15 5 5 15" />
              </svg>
            </button>
          </header>
          <div className="level-panel__plan">
            <MiniPlate units={active.units} ground={active.level === 0} />
          </div>
          {active.level === 0 ? (
            <p className="level-panel__text">{t.building.groundText}</p>
          ) : (
            <ul className="level-panel__counts">
              {(["disponible", "reservada", "vendida"] as const).map((s) => (
                <li key={s} data-status={s}>
                  <i aria-hidden="true" />
                  <span>{t.unit.statuses[s]}</span>
                  <strong>{count(active, s)}</strong>
                </li>
              ))}
            </ul>
          )}
          {demo && active.level > 0 && (
            <p className="level-panel__demo">{t.seals.demoStatus}</p>
          )}
          <button
            type="button"
            className="btn btn--accent level-panel__cta"
            onClick={() => navigate(`${base}/pisos/${active.slug}`)}
          >
            {t.building.viewPlan} <Arrow />
          </button>
        </aside>
      )}

      <div className="bx__seal">
        <Seal tone="dark">{t.seals.concept}</Seal>
      </div>
    </div>
  );
}
