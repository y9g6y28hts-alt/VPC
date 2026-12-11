import * as THREE from "three";
import { PLATE, TOWER, levelElevation } from "@/concept/model";
import { ExteriorWorld, TOWER_TOP } from "./exterior";
import { PRESETS, Sky, sunDirection, type SkyPreset } from "./sky";
import { damp, type Controller, type Stage } from "./stage";

export interface Orbit {
  yaw: number;
  pitch: number;
  dist: number;
  tx: number;
  ty: number;
  tz: number;
}

const ACCENT = "#c9a56d";

/** Torre conceptual: vistas (día / atardecer / noche), órbita, selección de niveles. */
export class TowerController implements Controller {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(30, 1, 1, 4000);
  readonly world: ExteriorWorld;
  readonly sky = new Sky();
  exposure = 1;
  preset: SkyPreset;
  /** Encuadre actual y objetivo (la cámara se amortigua hacia el objetivo). */
  orbit: Orbit = { yaw: 0.65, pitch: 0.16, dist: 150, tx: 0, ty: 30, tz: 0 };
  target: Orbit = { ...this.orbit };
  autoRotate = 0;
  private env: THREE.Texture | null = null;
  private raycaster = new THREE.Raycaster();
  private aspect = 1;
  /** Desplazamiento lateral del encuadre (fracción del ancho) para dejar lugar al texto. */
  frameOffset = 0;
  private offsetTarget = 0;

  constructor(
    private stage: Stage,
    opts: { preset: SkyPreset },
  ) {
    this.world = new ExteriorWorld({ quality: stage.quality, accent: ACCENT });
    this.scene.add(this.sky.mesh, this.world.group);
    this.preset = opts.preset;
    this.setPreset(opts.preset);
  }

  setPreset(name: SkyPreset) {
    this.preset = name;
    const p = PRESETS[name];
    this.sky.apply(p);
    const dir = sunDirection(p);
    this.world.applyPreset(p, dir);
    this.scene.fog = new THREE.Fog(p.fog, p.fogNear, p.fogFar);
    this.env?.dispose();
    this.env = this.sky.environment(this.stage.renderer);
    this.scene.environment = this.env;
    this.scene.environmentIntensity = p.env;
    this.exposure = p.exposure;
    this.stage.invalidate();
  }

  setOffset(v: number, instant = false) {
    this.offsetTarget = v;
    if (instant) this.frameOffset = v;
    this.stage.invalidate();
  }

  jump(o: Partial<Orbit>) {
    Object.assign(this.target, o);
    Object.assign(this.orbit, o);
    this.stage.invalidate();
  }

  aim(o: Partial<Orbit>) {
    Object.assign(this.target, o);
    this.stage.invalidate();
  }

  resize(w: number, h: number) {
    this.aspect = w / h;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
  }

  /** Distancia mínima para que la torre entre en cuadro según la proporción de pantalla. */
  fitDistance(margin = 1.15) {
    const vfov = THREE.MathUtils.degToRad(this.camera.fov);
    const height = TOWER_TOP + 6;
    const width = Math.hypot(PLATE.x1 - PLATE.x0, PLATE.y1 - PLATE.y0);
    const byH = (height / 2 / Math.tan(vfov / 2)) * margin;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * this.aspect);
    const byW = (width / 2 / Math.tan(hfov / 2)) * margin;
    return Math.max(byH, byW);
  }

  update(dt: number): boolean {
    let moving = false;
    if (this.autoRotate) {
      this.target.yaw += this.autoRotate * dt;
      moving = true;
    }
    const o = this.orbit;
    const t = this.target;
    for (const k of ["yaw", "pitch", "dist", "tx", "ty", "tz"] as const) {
      const before = o[k];
      o[k] = dt === 0 ? t[k] : damp(o[k], t[k], 5, dt);
      if (Math.abs(o[k] - t[k]) > 1e-4 * Math.max(1, Math.abs(t[k]))) moving = true;
      else o[k] = t[k];
      if (before !== o[k]) moving = true;
    }
    this.frameOffset = dt === 0 ? this.offsetTarget : damp(this.frameOffset, this.offsetTarget, 4, dt);
    if (Math.abs(this.frameOffset - this.offsetTarget) > 1e-4) moving = true;
    const cp = Math.cos(o.pitch);
    this.camera.position.set(o.tx + Math.sin(o.yaw) * cp * o.dist, o.ty + Math.sin(o.pitch) * o.dist, o.tz + Math.cos(o.yaw) * cp * o.dist);
    this.camera.lookAt(o.tx, o.ty, o.tz);
    // desplazamiento del encuadre sin cambiar la perspectiva (lente descentrada)
    this.camera.setViewOffset(1000 * this.aspect, 1000, -this.frameOffset * 1000 * this.aspect, 0, 1000 * this.aspect, 1000);
    this.camera.updateMatrixWorld();
    return moving;
  }

  pickLevel(clientX: number, clientY: number, canvas: HTMLCanvasElement): number | null {
    const rect = canvas.getBoundingClientRect();
    const p = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(p, this.camera);
    const hit = this.raycaster.intersectObjects(this.world.levelBoxes, false)[0];
    return hit ? (hit.object.userData.level as number) : null;
  }

  /** Punto de pantalla (px) del borde derecho visible de un nivel, para anclar etiquetas. */
  levelAnchor(level: number, width: number, height: number) {
    const h = level === 0 ? TOWER.groundHeight : TOWER.floorHeight;
    const y = levelElevation(level) + h / 2;
    const v = new THREE.Vector3();
    let best = { x: -Infinity, y: 0, z: 0 };
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        v.set(sx * (PLATE.x1 + 0.5), y, sz * (PLATE.y1 + 0.5)).project(this.camera);
        if (v.x > best.x) best = { x: v.x, y: v.y, z: v.z };
      }
    return { x: ((best.x + 1) / 2) * width, y: ((1 - best.y) / 2) * height, visible: best.z < 1 };
  }

  /** Proyección de un punto del mundo a píxeles de pantalla. */
  project(x: number, y: number, z: number, width: number, height: number) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height, visible: v.z < 1 && v.z > -1 };
  }

  setHighlight(level: number | null, kind: "selected" | "hover") {
    this.world.setLevelHighlight(level, kind);
    this.stage.invalidate();
  }

  dispose() {
    this.env?.dispose();
    this.world.dispose();
    this.sky.mesh.geometry.dispose();
    this.sky.material.dispose();
  }
}
