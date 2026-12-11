"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { MediaItem, Sourced, Unit } from "@/data/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";
import { MediaViewer } from "./MediaViewer";

interface Props {
  locale: Locale;
  base: string;
  unit: Unit | null;
  title: string;
  levelName: string;
  illustrative: boolean;
  t: Dictionary["showroom"]["unit"];
  common: Dictionary["common"];
  whatsapp: string;
  onClose: () => void;
}

/** Ficha de unidad (F21, F22, F23, F39, F40, F41). Ningún campo sin confirmar muestra un valor. */
export function UnitSheet({ locale, base, unit, title, levelName, illustrative, t, common, whatsapp, onClose }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [viewer, setViewer] = useState<{ items: MediaItem[]; label: string } | null>(null);
  const open = !!unit;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { gsap } = getGsap();
    const mobile = window.matchMedia("(max-width: 860px)").matches;
    const shown = { x: 0, y: 0, xPercent: 0, yPercent: 0 };
    const hidden = mobile ? { x: 0, y: 0, xPercent: 0, yPercent: 100 } : { x: 0, y: 0, xPercent: -105, yPercent: 0 };
    if (!el.dataset.ready) {
      gsap.set(el, hidden);
      el.dataset.ready = "1";
    }
    if (prefersReducedMotion()) gsap.set(el, open ? shown : hidden);
    else gsap.to(el, { ...(open ? shown : hidden), duration: open ? 0.8 : 0.55, ease: open ? "expo.out" : "expo.in" });
    if (open && !prefersReducedMotion()) {
      gsap.fromTo(el.querySelectorAll("[data-sheet-item]"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.04, delay: 0.15 });
    }
    if (open) el.querySelector<HTMLElement>(".sheet__close")?.focus({ preventScroll: true });
  }, [open, unit?.code]);

  useEffect(() => {
    if (!open || viewer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, viewer, onClose]);

  const nf = new Intl.NumberFormat(locale === "en" ? "en-US" : locale === "pt" ? "pt-BR" : "es-PY", { maximumFractionDigits: 2 });
  const show = <T,>(s: Sourced<T> | undefined, fmt: (v: T) => string) => (s && s.provenance === "confirmado" && s.value != null ? fmt(s.value) : null);
  const area = (s: Sourced<number>) => show(s, (v) => `${nf.format(v)} m²`);

  const price = (() => {
    if (!unit || unit.price.provenance !== "confirmado" || unit.price.value == null) return null;
    if (!unit.priceAuthorized) return t.priceOnRequest;
    return `USD ${nf.format(unit.price.value)}`;
  })();

  const rows: [string, string | null][] = unit
    ? [
        [t.fields.typology, show(unit.typology, String)],
        [t.fields.bedrooms, show(unit.bedrooms, (v) => nf.format(v))],
        [t.fields.bathrooms, show(unit.bathrooms, (v) => nf.format(v))],
        [t.fields.areaTotal, area(unit.areaTotal)],
        [t.fields.areaCovered, area(unit.areaCovered)],
        [t.fields.areaSemiCovered, area(unit.areaSemiCovered)],
        [t.fields.areaUncovered, area(unit.areaUncovered)],
        [t.fields.orientation, show(unit.orientation, String)],
        [t.fields.status, show(unit.status, (v) => t.statuses[v])],
        [t.fields.price, price],
      ]
    : [];

  const context = unit ? `MESSUTI ONE · ${title}${illustrative ? ` (${common.illustrative})` : ""}` : "";
  const contactHref = `${base}/contacto?interes=messuti-one&contexto=${encodeURIComponent(context)}`;
  const waHref = whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(`${t.whatsapp}: ${context}`)}` : "";

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) await navigator.share({ title: context, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      /* el usuario canceló */
    }
  };

  const resources: { key: keyof Props["t"]["resourcesList"]; items: MediaItem[] }[] = unit
    ? [
        { key: "gallery", items: unit.media.gallery },
        { key: "plan3d", items: unit.media.plan3d ? [unit.media.plan3d] : [] },
        { key: "plan2d", items: unit.media.plan2d ? [unit.media.plan2d] : [] },
        // El visor 360° se habilita junto con las panorámicas oficiales.
        { key: "tour", items: [] },
      ]
    : [];

  return (
    <>
      <aside ref={ref} className="sheet" aria-hidden={!open} aria-label={title} inert={!open}>
        {unit && (
          <div className="sheet__inner">
            <div className="sheet__head" data-sheet-item>
              <div>
                <p className="eyebrow">{t.level}: {levelName}</p>
                <h2 className="display sheet__title">{title}</h2>
              </div>
              <button className="sheet__close" onClick={onClose} aria-label={common.close}>×</button>
            </div>
            {illustrative && (
              <p className="seal sheet__note" data-sheet-item>
                {t.illustrativeNote}
              </p>
            )}
            <div className="sheet__actions" data-sheet-item>
              <Link href={contactHref} className="btn">
                {common.consult} <span className="arrow" aria-hidden="true">→</span>
              </Link>
              {waHref && (
                <a href={waHref} className="btn btn--ghost" target="_blank" rel="noopener noreferrer">
                  {t.whatsapp}
                </a>
              )}
              <button className="sheet__share" onClick={share} aria-live="polite">
                {copied ? t.shared : t.share}
              </button>
            </div>
            <dl className="sheet__rows" data-sheet-item>
              {rows.map(([label, value]) => (
                <div key={label} className="sheet__row" data-pending={value == null}>
                  <dt>{label}</dt>
                  <dd>{value ?? common.pending}</dd>
                </div>
              ))}
            </dl>
            <div className="sheet__resources" data-sheet-item>
              <p className="eyebrow">{t.resources}</p>
              <ul>
                {resources.map((r) => (
                  <li key={r.key}>
                    {r.items.length ? (
                      <button className="sheet__resource" onClick={() => setViewer({ items: r.items, label: t.resourcesList[r.key] })}>
                        <span>{t.resourcesList[r.key]}</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    ) : (
                      <div className="sheet__resource" data-pending="true">
                        <span>{t.resourcesList[r.key]}</span>
                        <span className="sheet__resource-status">{t.resourcePending}</span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <details className="sheet__legal" data-sheet-item>
              <summary>{t.legal}</summary>
              <p>{t.legalText}</p>
            </details>
          </div>
        )}
      </aside>
      {viewer && <MediaViewer items={viewer.items} label={viewer.label} closeLabel={common.close} onClose={() => setViewer(null)} />}
    </>
  );
}
