"use client";

import { useEffect, useState } from "react";
import type { TypologyId } from "@/data/types";
import type { Dictionary } from "@/i18n/types";
import { typologies } from "@/concept/model";
import { UnitPlan } from "../plan/UnitPlan";
import { KeyPlan } from "../plan/KeyPlan";
import { Seal } from "../ui/bits";
import { Gallery, type GalleryItem } from "./Gallery";
import { Unit3D } from "./Unit3D";
import { vistas, type Vista } from "../media";
import type { UnitLetter } from "@/data/types";

type T = Dictionary["showroom"];

/** Visor de la ficha (V2): pestañas Galería · Planta 3D · Planos · Recorrido, sincronizadas con ?vista=. */
export function UnitViewer({
  typology,
  letter,
  mirrored,
  gallery,
  initial,
  t,
}: {
  typology: TypologyId;
  letter: UnitLetter;
  mirrored: boolean;
  gallery: GalleryItem[];
  initial: Vista;
  t: T;
}) {
  const [vista, setVista] = useState<Vista>(initial);
  const labels: Record<Vista, string> = { galeria: t.unit.tabs.gallery, "planta-3d": t.unit.tabs.plan3d, planos: t.unit.tabs.plans, recorrido: t.unit.tabs.tour };

  useEffect(() => {
    const url = new URL(window.location.href);
    if (vista === "galeria") url.searchParams.delete("vista");
    else url.searchParams.set("vista", vista);
    window.history.replaceState(window.history.state, "", url);
  }, [vista]);

  const is3d = vista === "planta-3d" || vista === "recorrido";

  return (
    <div className="viewer" data-vista={vista}>
      <div className="viewer__tabs" role="tablist" aria-label={t.unit.name}>
        {vistas.map((v) => (
          <button key={v} id={`tab-${v}`} type="button" role="tab" aria-selected={vista === v} aria-controls="viewer-panel" className="tab" onClick={() => setVista(v)}>
            {labels[v]}
          </button>
        ))}
      </div>
      <div id="viewer-panel" className="viewer__panel" role="tabpanel" aria-labelledby={`tab-${vista}`}>
        {vista === "galeria" && (
          <Gallery
            items={gallery}
            mirrored={mirrored}
            labels={{ prev: t.unit.actions.prev, next: t.unit.actions.next, fullscreen: t.fullscreen, close: t.unit.actions.close, seal: t.seals.image }}
          />
        )}
        {is3d && <Unit3D typology={typology} mirrored={mirrored} mode={vista === "recorrido" ? "tour" : "model"} t={t} />}
        {vista === "planos" && (
          <div className="plans">
            <div className="plans__main">
              <UnitPlan typology={typologies[typology]} mirrored={mirrored} roomNames={t.unit.rooms} />
            </div>
            <aside className="plans__key">
              <p className="eyebrow">{t.floor.title}</p>
              <KeyPlan letter={letter} />
            </aside>
            <div className="plans__seals">
              <Seal>{t.seals.plan}</Seal>
              <Seal>{t.seals.orientation}</Seal>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
