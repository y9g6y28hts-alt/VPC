"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { applyAffine, slotFor, slotOutline, typologies } from "@/concept/model";
import type { CatalogUnit } from "@/data/types";
import type { Dictionary } from "@/i18n/types";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";
import { Arrow, Seal, SourcedValue, StatusChip } from "../ui/bits";
import { GroundDrawing, PlateDrawing, UnitDrawing, slotMatrix } from "./PlanDrawing";
import { UnitPlan } from "./UnitPlan";

type T = Dictionary["showroom"];

interface Props {
  base: string;
  level: number;
  levelLabel: string;
  units: CatalogUnit[];
  demo: boolean;
  t: T;
  initialSelected: string | null;
  consultHrefs: Record<string, string>;
}

const VIEW = { x: -15.2, y: -12, w: 30.4, h: 24 };
/** La planta baja incluye el basamento y la proyección de la marquesina. */
const VIEW_GROUND = { x: -16.5, y: -11.6, w: 33, h: 26.6 };

/** Planta interactiva del nivel (V3 + V2): colores por estado, vista previa, ficha, zoom y desplazamiento. */
export function FloorPlan({ base, level, levelLabel, units, demo, t, initialSelected, consultHrefs }: Props) {
  const [selected, setSelected] = useState<string | null>(initialSelected);
  const [hover, setHover] = useState<{ code: string; x: number; y: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const view = useRef({ s: 1, x: 0, y: 0 });
  const byCode = useMemo(() => new Map(units.map((u) => [u.code, u])), [units]);
  const current = selected ? (byCode.get(selected) ?? null) : null;

  const apply = useCallback((animate: boolean) => {
    const el = layer.current;
    if (!el) return;
    const { s, x, y } = view.current;
    if (animate && !prefersReducedMotion()) getGsap().gsap.to(el, { x, y, scale: s, duration: 0.6, ease: "expo.out", overwrite: true });
    else getGsap().gsap.set(el, { x, y, scale: s });
  }, []);

  const clampView = useCallback(() => {
    const vp = viewport.current;
    if (!vp) return;
    const v = view.current;
    v.s = Math.min(4, Math.max(1, v.s));
    const maxX = ((v.s - 1) * vp.clientWidth) / 2;
    const maxY = ((v.s - 1) * vp.clientHeight) / 2;
    v.x = Math.min(maxX, Math.max(-maxX, v.x));
    v.y = Math.min(maxY, Math.max(-maxY, v.y));
  }, []);

  const zoomAt = useCallback(
    (factor: number, cx?: number, cy?: number, animate = true) => {
      const vp = viewport.current;
      if (!vp) return;
      const r = vp.getBoundingClientRect();
      const px = (cx ?? r.left + r.width / 2) - (r.left + r.width / 2);
      const py = (cy ?? r.top + r.height / 2) - (r.top + r.height / 2);
      const v = view.current;
      const s2 = Math.min(4, Math.max(1, v.s * factor));
      const k = s2 / v.s;
      v.x = px - (px - v.x) * k;
      v.y = py - (py - v.y) * k;
      v.s = s2;
      clampView();
      apply(animate);
    },
    [apply, clampView],
  );

  const reset = () => {
    view.current = { s: 1, x: 0, y: 0 };
    apply(true);
  };

  // Rueda, arrastre y pellizco
  useEffect(() => {
    const vp = viewport.current;
    if (!vp) return;
    const pointers = new Map<number, { x: number; y: number }>();
    let last: { x: number; y: number } | null = null;
    let pinch = 0;
    let moved = 0;
    let hitDownAt = -1e9; // último toque sobre una unidad: el doble clic que sigue es selección, no zoom
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && Math.abs(e.deltaY) < 1) return;
      e.preventDefault();
      zoomAt(Math.exp(-e.deltaY * 0.0025), e.clientX, e.clientY, false);
    };
    const onDown = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      last = { x: e.clientX, y: e.clientY };
      moved = 0;
      if ((e.target as Element | null)?.closest(".plan__hit")) hitDownAt = e.timeStamp;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a!.x - b!.x, a!.y - b!.y);
        if (pinch) zoomAt(d / pinch, (a!.x + b!.x) / 2, (a!.y + b!.y) / 2, false);
        pinch = d;
        moved += 10;
        return;
      }
      if (!last || view.current.s <= 1) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 4) vp.setPointerCapture(e.pointerId);
      view.current.x += dx;
      view.current.y += dy;
      last = { x: e.clientX, y: e.clientY };
      clampView();
      apply(false);
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = 0;
      last = pointers.size ? [...pointers.values()][0]! : null;
    };
    const onClickCapture = (e: MouseEvent) => {
      if (moved > 6) {
        e.stopPropagation();
        e.preventDefault();
      }
    };
    // doble toque / doble clic: alterna entre acercar al punto y el encuadre completo
    const onDouble = (e: MouseEvent) => {
      e.preventDefault();
      // sobre una unidad el gesto ya es selección: el doble clic no debe además mover la planta.
      // Se mira el primer toque, porque al abrirse la ficha la planta se reacomoda bajo el cursor.
      if ((e.target as Element | null)?.closest(".plan__hit") || e.timeStamp - hitDownAt < 600) return;
      if (view.current.s > 1.2) {
        view.current = { s: 1, x: 0, y: 0 };
        apply(true);
      } else zoomAt(2.2, e.clientX, e.clientY);
    };
    vp.addEventListener("dblclick", onDouble);
    vp.addEventListener("wheel", onWheel, { passive: false });
    vp.addEventListener("pointerdown", onDown);
    vp.addEventListener("pointermove", onMove);
    vp.addEventListener("pointerup", onUp);
    vp.addEventListener("pointercancel", onUp);
    vp.addEventListener("click", onClickCapture, true);
    return () => {
      vp.removeEventListener("dblclick", onDouble);
      vp.removeEventListener("wheel", onWheel);
      vp.removeEventListener("pointerdown", onDown);
      vp.removeEventListener("pointermove", onMove);
      vp.removeEventListener("pointerup", onUp);
      vp.removeEventListener("pointercancel", onUp);
      vp.removeEventListener("click", onClickCapture, true);
    };
  }, [apply, clampView, zoomAt]);

  // URL compartible: ?unidad=07B (sin recargar)
  useEffect(() => {
    const url = new URL(window.location.href);
    if (selected) url.searchParams.set("unidad", selected);
    else url.searchParams.delete("unidad");
    window.history.replaceState(window.history.state, "", url);
  }, [selected]);

  // Entrada de la ficha (V3: panel oscuro desde la derecha / abajo en móvil)
  useEffect(() => {
    const el = sheet.current;
    if (!el || !current || prefersReducedMotion()) return;
    const mobile = window.matchMedia("(max-width: 860px)").matches;
    getGsap().gsap.fromTo(el, mobile ? { yPercent: 30, opacity: 0 } : { xPercent: 12, opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out" });
  }, [current]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Entrada de la planta al cambiar de nivel
  useEffect(() => {
    const el = layer.current;
    if (!el || prefersReducedMotion()) return;
    getGsap().gsap.fromTo(el.querySelector("svg"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out" });
  }, [level]);

  const select = (code: string) => {
    setHover(null);
    setSelected((s) => (s === code ? s : code));
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* sin portapapeles: el enlace sigue visible en la barra */
    }
  };

  const hovered = hover ? byCode.get(hover.code) : null;
  const unitHref = (u: CatalogUnit, vista?: string) => `${base}/unidades/${u.code}${vista ? `?vista=${vista}` : ""}`;

  return (
    <div className="floor" data-has-sheet={!!current || undefined}>
      <div className="floor__stage">
        <div className="floor__viewport" ref={viewport}>
          <div className="floor__layer" ref={layer}>
            <svg className="plan" viewBox={level === 0 ? `${VIEW_GROUND.x} ${VIEW_GROUND.y} ${VIEW_GROUND.w} ${VIEW_GROUND.h}` : `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} role="group" aria-label={`${t.floor.title} ${levelLabel}`}>
              {level === 0 ? (
                <GroundDrawing labels={{ hall: t.floor.groundTitle, core: t.floor.core }} />
              ) : (
                <>
                  <PlateDrawing />
                  {units.map((u) => {
                    const slot = slotFor(u.letter);
                    return (
                      <g key={u.code} transform={slotMatrix(slot)}>
                        <UnitDrawing typology={slot.typology} />
                      </g>
                    );
                  })}
                  {units.map((u) => {
                    const slot = slotFor(u.letter);
                    const pts = slotOutline(slot);
                    const typ = typologies[u.typology];
                    const c = applyAffine(slot.transform, typ.width / 2, typ.depth / 2);
                    const status = u.status.value ?? "disponible";
                    const isSel = selected === u.code;
                    return (
                      <g
                        key={`hit-${u.code}`}
                        className="plan__hit"
                        data-status={status}
                        data-selected={isSel || undefined}
                        data-hover={hover?.code === u.code || undefined}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isSel}
                        aria-label={`${t.unit.name} ${u.code} · ${t.unit.statuses[status]}`}
                        onClick={() => select(u.code)}
                        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), select(u.code))}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setHover({ code: u.code, x: e.clientX, y: e.clientY })}
                        onPointerMove={(e) => e.pointerType === "mouse" && setHover({ code: u.code, x: e.clientX, y: e.clientY })}
                        onPointerLeave={() => setHover(null)}
                      >
                        <polygon points={pts.map((p) => `${p.x},${p.y}`).join(" ")} />
                        <g className="plan__pill" transform={`translate(${c.x} ${c.y})`}>
                          <rect x={-1.55} y={-0.62} width={3.1} height={1.24} rx={0.62} />
                          <circle cx={-0.95} cy={0} r={0.2} />
                          <text x={0.22} y={0.06} textAnchor="middle" dominantBaseline="middle">
                            {u.code}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </>
              )}
            </svg>
          </div>
        </div>

        <div className="floor__tools">
          <button type="button" className="icon-btn" onClick={() => zoomAt(1.4)} aria-label={t.floor.zoomIn}>
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M10 4v12M4 10h12" />
            </svg>
          </button>
          <button type="button" className="icon-btn" onClick={() => zoomAt(1 / 1.4)} aria-label={t.floor.zoomOut}>
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M4 10h12" />
            </svg>
          </button>
          <button type="button" className="icon-btn" onClick={reset} aria-label={t.floor.zoomReset}>
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M4 8V4h4M16 8V4h-4M4 12v4h4M16 12v4h-4" />
            </svg>
          </button>
        </div>

        <div className="floor__seals">
          <Seal>{t.seals.plan}</Seal>
          <Seal>{t.seals.orientation}</Seal>
        </div>

        {hovered && hover && !current && (
          <div className="plan-preview" style={{ left: hover.x, top: hover.y }} aria-hidden="true">
            <div className="plan-preview__thumb">
              <UnitPlan typology={typologies[hovered.typology]} mirrored={slotFor(hovered.letter).mirrored} labels={false} />
            </div>
            <div className="plan-preview__body">
              <span className="eyebrow">
                {t.unit.name} · {hovered.typologyName.value}
              </span>
              <strong className="display">{hovered.code}</strong>
              {hovered.status.value && <StatusChip status={hovered.status.value} t={t} demo={demo} />}
            </div>
          </div>
        )}
      </div>

      {current && (
        <aside ref={sheet} className="unit-sheet" aria-label={`${t.unit.name} ${current.code}`}>
          <header className="unit-sheet__head">
            <div>
              <p className="eyebrow">
                {t.unit.level} {levelLabel} · {current.typologyName.value}
              </p>
              <h2 className="display unit-sheet__code">{current.code}</h2>
            </div>
            <button type="button" className="icon-btn" onClick={() => setSelected(null)} aria-label={t.unit.actions.close}>
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <path d="M5 5l10 10M15 5 5 15" />
              </svg>
            </button>
          </header>
          {current.status.value && <StatusChip status={current.status.value} t={t} demo={demo} />}
          <div className="unit-sheet__plan">
            <UnitPlan typology={typologies[current.typology]} mirrored={slotFor(current.letter).mirrored} roomNames={t.unit.rooms} />
          </div>
          <dl className="facts">
            <div>
              <dt>{t.unit.fields.bedrooms}</dt>
              <dd>
                <SourcedValue s={current.bedrooms} t={t} />
              </dd>
            </div>
            <div>
              <dt>{t.unit.fields.bathrooms}</dt>
              <dd>
                <SourcedValue s={current.bathrooms} t={t} />
              </dd>
            </div>
            <div>
              <dt>{t.unit.fields.areaTotal}</dt>
              <dd>
                <SourcedValue s={current.areaTotal} t={t} format={(v) => `${v} m²`} />
              </dd>
            </div>
            <div>
              <dt>{t.unit.fields.price}</dt>
              <dd>{current.priceAuthorized ? <SourcedValue s={current.price} t={t} /> : <span className="sourced sourced--pending">{t.provenance.pendiente}</span>}</dd>
            </div>
          </dl>
          <div className="unit-sheet__actions">
            <Link className="btn btn--accent" href={unitHref(current, "recorrido")}>
              {t.unit.actions.tour} <Arrow />
            </Link>
            <div className="unit-sheet__row">
              <Link className="btn btn--ghost" href={unitHref(current, "galeria")}>
                {t.unit.actions.gallery}
              </Link>
              <Link className="btn btn--ghost" href={unitHref(current, "planta-3d")}>
                {t.unit.actions.plan3d}
              </Link>
            </div>
            <Link className="btn btn--line" href={unitHref(current)}>
              {t.unit.actions.explore} <Arrow />
            </Link>
            <div className="unit-sheet__row">
              <Link className="btn btn--ghost" href={consultHrefs[current.code] ?? `${base}/contacto`}>
                {t.unit.actions.consult}
              </Link>
              <button type="button" className="btn btn--ghost" onClick={copyLink} aria-live="polite">
                {copied ? t.unit.actions.shared : t.unit.actions.share}
              </button>
            </div>
          </div>
          {demo && <p className="unit-sheet__note">{t.unit.demoNote}</p>}
        </aside>
      )}
    </div>
  );
}

