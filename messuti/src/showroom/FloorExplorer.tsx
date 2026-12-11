"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Level, PlanShape, Unit } from "@/data/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";
import { UnitSheet } from "./UnitSheet";

const VB_W = 1000;
const VB_H = 640;
const K_MIN = 1;
const K_MAX = 4;

interface View {
  k: number;
  x: number;
  y: number;
}

function centroid(points: string): { x: number; y: number } {
  const pts = points.trim().split(/\s+/).map((p) => p.split(",").map(Number) as [number, number]);
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i]!;
    const [x1, y1] = pts[(i + 1) % pts.length]!;
    const f = x0 * y1 - x1 * y0;
    a += f;
    cx += (x0 + x1) * f;
    cy += (y0 + y1) * f;
  }
  a /= 2;
  return a ? { x: cx / (6 * a), y: cy / (6 * a) } : { x: pts[0]![0], y: pts[0]![1] };
}

const clampView = (v: View): View => {
  const k = Math.min(K_MAX, Math.max(K_MIN, v.k));
  return { k, x: Math.min(0, Math.max(VB_W * (1 - k), v.x)), y: Math.min(0, Math.max(VB_H * (1 - k), v.y)) };
};

interface Props {
  locale: Locale;
  base: string;
  t: Dictionary["showroom"];
  common: Dictionary["common"];
  levels: Level[];
  units: Unit[];
  levelId: string;
  illustrative: boolean;
  whatsapp: string;
}

/** Planta interactiva con selector de pisos, zoom, popup y ficha (F14–F23). */
export function FloorExplorer({ locale, base, t, common, levels, units, levelId, illustrative, whatsapp }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const selectedCode = search.get("unidad");
  const level = levels.find((l) => l.id === levelId)!;
  const ordered = useMemo(() => [...levels].sort((a, b) => b.order - a.order), [levels]);
  const levelName = (id: string) => t.levels.names[id] ?? id;

  const [popup, setPopup] = useState<string | null>(null);
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const svgRef = useRef<SVGSVGElement>(null);
  const planRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ moved: number; startDist: number; startK: number } | null>(null);

  const unitByCode = useMemo(() => new Map(units.filter((u) => u.levelId === levelId).map((u) => [u.code, u])), [units, levelId]);
  const selectedUnit = selectedCode ? unitByCode.get(selectedCode) ?? null : null;

  const setUnitParam = useCallback(
    (code: string | null) => {
      const p = new URLSearchParams(search.toString());
      if (code) p.set("unidad", code);
      else p.delete("unidad");
      const q = p.toString();
      router.replace(`${pathname}${q ? `?${q}` : ""}`, { scroll: false });
    },
    [pathname, router, search],
  );

  // Entrada de la planta al cambiar de nivel
  useLayoutEffect(() => {
    setView({ k: 1, x: 0, y: 0 });
    setPopup(null);
    if (prefersReducedMotion() || !svgRef.current) return;
    const { gsap } = getGsap();
    const shapes = svgRef.current.querySelectorAll("[data-shape]");
    const tween = gsap.fromTo(
      shapes,
      { opacity: 0, scale: 0.96, transformOrigin: "50% 50%", transformBox: "fill-box" },
      { opacity: 1, scale: 1, duration: 0.9, stagger: 0.05, ease: "expo.out" },
    );
    return () => void tween.kill();
  }, [levelId]);

  /* ---------- zoom y desplazamiento ---------- */

  const toSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: p.x, y: p.y };
  };

  const zoomAt = useCallback((factor: number, cx: number, cy: number, animate: boolean) => {
    const v = viewRef.current;
    const k = Math.min(K_MAX, Math.max(K_MIN, v.k * factor));
    const next = clampView({ k, x: cx - (cx - v.x) * (k / v.k), y: cy - (cy - v.y) * (k / v.k) });
    if (!animate || prefersReducedMotion()) return setView(next);
    const { gsap } = getGsap();
    const proxy = { ...v };
    gsap.to(proxy, { ...next, duration: 0.6, ease: "expo.out", onUpdate: () => setView({ ...proxy }) });
  }, []);

  useEffect(() => {
    const el = planRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && Math.abs(e.deltaY) < 1) return;
      e.preventDefault();
      const p = toSvg(e.clientX, e.clientY);
      zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), p.x, p.y, false);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  const onPointerDown = (e: React.PointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    gesture.current = {
      moved: gesture.current?.moved ?? 0,
      startDist: pts.length === 2 ? Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y) : 0,
      startK: viewRef.current.k,
    };
    if (pts.length === 1) gesture.current.moved = 0;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !gesture.current) return;
    const rect = svgRef.current!.getBoundingClientRect();
    const unit = Math.max(VB_W / rect.width, VB_H / rect.height);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length === 2 && gesture.current.startDist) {
      const dist = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
      const mid = toSvg((pts[0]!.x + pts[1]!.x) / 2, (pts[0]!.y + pts[1]!.y) / 2);
      const targetK = gesture.current.startK * (dist / gesture.current.startDist);
      zoomAt(targetK / viewRef.current.k, mid.x, mid.y, false);
      gesture.current.moved += 10;
      return;
    }
    // La captura se toma recién al arrastrar: así el clic sigue llegando a la unidad.
    if (gesture.current.moved > 8 && !(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const dx = (e.clientX - prev.x) * unit;
    const dy = (e.clientY - prev.y) * unit;
    gesture.current.moved += Math.abs(dx) + Math.abs(dy);
    if (viewRef.current.k > 1) setView((v) => clampView({ ...v, x: v.x + dx, y: v.y + dy }));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) setTimeout(() => (gesture.current = null), 0);
  };

  const wasDrag = () => (gesture.current?.moved ?? 0) > 8;

  /* ---------- selección ---------- */

  const openPopup = (shape: PlanShape) => {
    if (wasDrag() || !shape.unitCode) return;
    setPopup(shape.unitCode);
  };

  const unitLabel = (code: string) => `${illustrative ? t.unit.illustrativeName : t.unit.name} ${code}`;
  const popupUnit = popup ? unitByCode.get(popup) : null;

  useEffect(() => {
    if (!popup) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPopup(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popup]);

  return (
    <section className="fx" aria-labelledby="fx-title" data-sheet={selectedUnit ? "open" : "closed"}>
      <aside className="fx__info">
        <Link href={`${base}/edificio`} className="fx__back eyebrow">
          ← {t.building.title}
        </Link>
        <p className="eyebrow fx__level-eyebrow">{t.levels.title}</p>
        <h1 id="fx-title" className="display h2">{levelName(level.id)}</h1>
        {illustrative && <span className="chip fx__chip">{common.illustrative}</span>}
        <ul className="fx__legend">
          {(["unidad", "sector", "nucleo", "circulacion"] as const)
            .filter((k) => level.shapes.some((s) => s.kind === k))
            .map((k) => (
              <li key={k}>
                <span className={`fx__swatch fx__swatch--${k}`} aria-hidden="true" />
                {t.levels.legend[k]}
              </li>
            ))}
        </ul>
        {level.shapes.some((s) => s.kind === "unidad") && <p className="muted fx__hint">{t.levels.hint}</p>}
        {illustrative && <p className="seal fx__seal">{t.levels.planSeal}</p>}
      </aside>

      <div
        ref={planRef}
        className="fx__plan"
        data-zoomed={view.k > 1}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <svg ref={svgRef} viewBox={`0 0 ${VB_W} ${VB_H}`} className="fx__svg" role="group" aria-label={`${t.levels.title}: ${levelName(level.id)}`}>
          <defs>
            <pattern id="fx-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0H0V20" fill="none" stroke="rgba(12,12,11,0.07)" strokeWidth="0.5" />
            </pattern>
            <pattern id="fx-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(12,12,11,0.55)" strokeWidth="1.2" />
            </pattern>
          </defs>
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            <rect className="fx__grid" x={-VB_W} y={-VB_H} width={VB_W * 3} height={VB_H * 3} fill="url(#fx-grid)" />
            {level.shapes.map((shape) => {
              const isUnit = shape.kind === "unidad" && shape.unitCode;
              const selected = isUnit && (shape.unitCode === selectedCode || shape.unitCode === popup);
              return (
                <g
                  key={shape.id}
                  data-shape
                  className={`fx__shape fx__shape--${shape.kind}`}
                  data-selected={selected || undefined}
                  {...(isUnit
                    ? {
                        role: "button",
                        tabIndex: 0,
                        "aria-label": unitLabel(shape.unitCode!),
                        "aria-pressed": !!selected,
                        onClick: () => openPopup(shape),
                        onKeyDown: (e: React.KeyboardEvent) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setPopup(shape.unitCode!);
                          }
                        },
                      }
                    : {})}
                >
                  <polygon points={shape.points} />
                  {shape.kind === "nucleo" && <polygon points={shape.points} fill="url(#fx-hatch)" className="fx__hatch" />}
                </g>
              );
            })}
            {level.shapes
              .filter((s) => (s.kind === "unidad" && s.unitCode) || (s.kind === "sector" && s.label))
              .map((s) => {
                const c = centroid(s.points);
                const text = s.kind === "unidad" ? s.unitCode! : `${t.levels.sector} ${s.label}`;
                const w = 22 + text.length * 9.5;
                return (
                  <g key={`p-${s.id}`} className="fx__pill" data-kind={s.kind} transform={`translate(${c.x} ${c.y}) scale(${1 / Math.sqrt(view.k)})`} aria-hidden="true">
                    <rect x={-w / 2} y={-14} width={w} height={28} rx={14} />
                    <text textAnchor="middle" dominantBaseline="central">{text}</text>
                  </g>
                );
              })}
          </g>
        </svg>

        <div className="fx__zoom" role="group" aria-label={t.levels.zoomReset}>
          <button onClick={() => zoomAt(1.5, VB_W / 2, VB_H / 2, true)} aria-label={t.levels.zoomIn}>+</button>
          <button onClick={() => zoomAt(1 / 1.5, VB_W / 2, VB_H / 2, true)} aria-label={t.levels.zoomOut} disabled={view.k <= 1}>−</button>
          <button onClick={() => zoomAt(1 / view.k, 0, 0, true)} aria-label={t.levels.zoomReset} disabled={view.k <= 1}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            </svg>
          </button>
        </div>

        {popupUnit && (
          <div className="fx__popup" role="dialog" aria-label={unitLabel(popupUnit.code)}>
            <button className="fx__popup-close" onClick={() => setPopup(null)} aria-label={common.close}>×</button>
            {illustrative && <span className="chip">{common.illustrative}</span>}
            <p className="display fx__popup-title">{unitLabel(popupUnit.code)}</p>
            <p className="muted fx__popup-meta">
              {t.unit.level}: {levelName(popupUnit.levelId)}
            </p>
            <button
              className="btn btn--dark"
              onClick={() => {
                setPopup(null);
                setUnitParam(popupUnit.code);
              }}
            >
              {t.unit.explore} <span className="arrow" aria-hidden="true">→</span>
            </button>
          </div>
        )}
      </div>

      <nav className="fx__levels" aria-label={t.levels.selector}>
        <span className="eyebrow fx__levels-title">{t.levels.title}</span>
        <ol>
          {ordered.map((l) => (
            <li key={l.id}>
              <Link href={`${base}/pisos/${l.id}`} className="fx__level" aria-current={l.id === levelId ? "page" : undefined} scroll={false}>
                {levelName(l.id)}
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <UnitSheet
        locale={locale}
        base={base}
        unit={selectedUnit}
        levelName={selectedUnit ? levelName(selectedUnit.levelId) : ""}
        title={selectedUnit ? unitLabel(selectedUnit.code) : ""}
        illustrative={illustrative}
        t={t.unit}
        common={common}
        whatsapp={whatsapp}
        onClose={() => setUnitParam(null)}
      />
    </section>
  );
}
