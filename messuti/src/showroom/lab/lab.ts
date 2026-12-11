import { typologies } from "@/concept/model";
import type { SkyPreset } from "../engine/sky";
import { Stage } from "../engine/stage";
import { TowerController, type Orbit } from "../engine/towerController";
import { UnitController, type Pose } from "../engine/unitController";

declare global {
  interface Window {
    __lab?: unknown;
  }
}

export function mount(canvas: HTMLCanvasElement) {
  const q = new URLSearchParams(location.search);
  const stage = new Stage(canvas, { quality: (q.get("q") as "high" | "low") ?? "high", preserveDrawingBuffer: true, pixelRatio: Number(q.get("pr") ?? 1) });
  let tower: TowerController | null = null;
  let unit: UnitController | null = null;
  const api = {
    tower(preset: SkyPreset = "dusk", orbit?: Partial<Orbit>, offset = 0) {
      tower ??= new TowerController(stage, { preset });
      tower.setPreset(preset);
      if (orbit) tower.jump(orbit);
      tower.setOffset(offset, true);
      stage.setController(tower);
      stage.renderNow();
      return true;
    },
    unit(typ: "A" | "C" = "A", opts: { mode?: "model" | "eye" | "pose"; orbit?: Partial<UnitController["orbit"]>; eye?: Partial<UnitController["eye"]>; pose?: Partial<Pose>; clay?: number; backdrop?: "studio" | "sky"; ceiling?: boolean; fit?: number } = {}) {
      if (!unit || unit.typology.id !== typ) {
        unit?.dispose();
        unit = new UnitController(stage, typologies[typ]);
      }
      unit.setMode(opts.mode ?? "model");
      if (opts.fit) Object.assign(unit.orbitTarget, { dist: unit.fitDistance(opts.fit) });
      if (opts.orbit) Object.assign(unit.orbitTarget, opts.orbit);
      if (opts.eye) Object.assign(unit.eyeTarget, opts.eye);
      if (opts.pose) Object.assign(unit.poseTarget, opts.pose);
      unit.setClay(opts.clay ?? 0);
      unit.setBackdrop(opts.backdrop ?? "studio");
      unit.setCeiling(opts.ceiling ?? false);
      stage.setController(unit);
      stage.renderNow();
      return true;
    },
    /** Torre encuadrada automáticamente (margen sobre la distancia de encuadre). */
    towerFit(preset: SkyPreset, orbit: Partial<Orbit>, margin = 1.2, offset = 0) {
      tower ??= new TowerController(stage, { preset });
      tower.setPreset(preset);
      stage.setController(tower);
      tower.jump({ ...orbit, dist: tower.fitDistance(margin) * (orbit.dist ?? 1) });
      tower.setOffset(offset, true);
      stage.renderNow();
      return true;
    },
    /** Vista a la altura de los ojos desde un punto del recorrido. */
    point(typ: "A" | "C", id: string, fov = 62) {
      if (!unit || unit.typology.id !== typ) {
        unit?.dispose();
        unit = new UnitController(stage, typologies[typ]);
      }
      const p = typologies[typ].tour.find((t) => t.id === id)!;
      unit.setMode("eye");
      unit.setClay(0);
      unit.setBackdrop("sky");
      unit.setCeiling(true);
      const w = unit.toWorld(p.x, p.y);
      Object.assign(unit.eyeTarget, { x: w.x, z: w.z, yaw: unit.toYaw(p.look), pitch: -0.04, fov });
      stage.setController(unit);
      stage.renderNow();
      return true;
    },
    png() {
      return canvas.toDataURL("image/png");
    },
    stats() {
      const info = stage.renderer.info;
      return { calls: info.render.calls, triangles: info.render.triangles, geometries: info.memory.geometries, textures: info.memory.textures };
    },
  };
  window.__lab = api;
  return () => {
    tower?.dispose();
    unit?.dispose();
    stage.dispose();
  };
}
