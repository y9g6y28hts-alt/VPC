/** Punto de entrada del motor 3D: se importa de forma diferida (three no entra en el paquete inicial). */
export { Stage, detectQuality, damp, type Quality } from "./stage";
export { TowerController, type Orbit } from "./towerController";
export { UnitController, type Pose } from "./unitController";
export { StoryController } from "./storyController";
export type { SkyPreset } from "./sky";

/** Comprueba WebGL antes de crear la escena (para mostrar la alternativa estática). */
export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
