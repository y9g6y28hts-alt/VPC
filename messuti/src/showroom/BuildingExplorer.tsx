"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/types";
import type { Lighting, Zone } from "./scene/BuildingScene";
import { useBuildingScene } from "./useBuildingScene";
import { useWipeNavigate } from "./Wipe";

const ZONES: Zone[] = ["crown", "typical", "base"];

interface Props {
  base: string;
  t: Dictionary["showroom"];
  /** Nivel de destino de cada zona (planta que se abre al seleccionarla). */
  zoneLevel: Record<Zone, string>;
}

/** Edificio interactivo: zonas seleccionables, etiquetas ancladas y vistas día / atardecer (F03, F04, F12). */
export function BuildingExplorer({ base, t, zoneLevel }: Props) {
  const navigate = useWipeNavigate();
  const [hover, setHover] = useState<Zone | null>(null);
  const [lighting, setLighting] = useState<Lighting>("dusk");
  const go = (zone: Zone) => navigate(`${base}/pisos/${zoneLevel[zone]}`);
  const { canvasRef, sceneRef, state } = useBuildingScene({ mode: "explore", lighting: "dusk", onZoneHover: setHover, onZoneClick: go });
  const labels = useRef<Partial<Record<Zone, HTMLButtonElement | null>>>({});

  // Etiquetas ancladas al volumen: se reposicionan en cada cuadro renderizado.
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.onFrame = () => {
      const anchors = scene.zoneAnchors();
      for (const zone of ZONES) {
        const el = labels.current[zone];
        const a = anchors[zone];
        if (!el || !a) continue;
        el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0)`;
        el.style.opacity = a.visible ? "" : "0";
      }
    };
    return () => {
      scene.onFrame = undefined;
    };
  }, [sceneRef, state]);

  useEffect(() => sceneRef.current?.setLighting(lighting), [lighting, sceneRef]);

  return (
    <section className="bx" aria-labelledby="bx-title">
      <div className="bx__stage" data-state={state}>
        <canvas ref={canvasRef} className="bx__canvas" aria-hidden="true" />
        <div className="bx__labels">
          {ZONES.map((zone) => (
            <button
              key={zone}
              ref={(el) => {
                labels.current[zone] = el;
              }}
              className="bx__label"
              data-active={hover === zone}
              onMouseEnter={() => {
                setHover(zone);
                sceneRef.current?.highlight(zone);
              }}
              onMouseLeave={() => {
                setHover(null);
                sceneRef.current?.highlight(null);
              }}
              onFocus={() => sceneRef.current?.highlight(zone)}
              onBlur={() => sceneRef.current?.highlight(null)}
              onClick={() => go(zone)}
              hidden={state !== "ready"}
            >
              <span className="bx__label-dot" aria-hidden="true" />
              <span>{t.building.zones[zone]}</span>
              <span className="bx__label-go" aria-hidden="true">→</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bx__panel">
        <p className="eyebrow">01</p>
        <h1 id="bx-title" className="display h2">{t.building.title}</h1>
        <p className="muted bx__hint">{t.building.hint}</p>
        <ul className="bx__zones">
          {ZONES.map((zone) => (
            <li key={zone}>
              <button
                className="bx__zone"
                data-active={hover === zone}
                onMouseEnter={() => sceneRef.current?.highlight(zone)}
                onMouseLeave={() => sceneRef.current?.highlight(null)}
                onFocus={() => sceneRef.current?.highlight(zone)}
                onBlur={() => sceneRef.current?.highlight(null)}
                onClick={() => go(zone)}
              >
                <span>{t.building.zones[zone]}</span>
                <span className="bx__zone-cta">{t.building.enter} →</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="bx__views" role="group" aria-label={t.building.views}>
        <span className="eyebrow">{t.building.views}</span>
        {(["day", "dusk"] as Lighting[]).map((l) => (
          <button key={l} className="bx__view" aria-pressed={lighting === l} onClick={() => setLighting(l)}>
            {l === "day" ? t.building.viewDay : t.building.viewDusk}
          </button>
        ))}
      </div>

      <p className="seal bx__seal">{t.volumeSeal}</p>
    </section>
  );
}
