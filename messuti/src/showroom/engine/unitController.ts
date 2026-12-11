import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Typology } from "@/concept/model";
import { InteriorMaterials } from "./materials";
import { PRESETS, Sky, sunDirection } from "./sky";
import { damp, type Controller, type Stage } from "./stage";
import { contextWindows, rng } from "./textures";
import { buildUnit, CEILING, type UnitModel } from "./unit3d";

export type UnitMode = "model" | "eye" | "pose";
export type Backdrop = "studio" | "sky";

const EYE = 1.6;
/** Altura conceptual de la unidad sobre el terreno (para la vista desde las ventanas). */
const ELEVATION = 34;

export interface Pose {
  px: number;
  py: number;
  pz: number;
  lx: number;
  ly: number;
  lz: number;
  fov: number;
}

/**
 * Unidad conceptual en 3D: maqueta (vista superior, sin techo), recorrido a la altura
 * de los ojos (tour) y poses de cámara para el relato y las vistas fijas.
 */
export class UnitController implements Controller {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(50, 1, 0.05, 3000);
  readonly materials = new InteriorMaterials();
  readonly model: UnitModel;
  readonly sky = new Sky(1500);
  exposure = 1;
  mode: UnitMode = "model";

  /** Órbita de maqueta (centro de la unidad). */
  orbit = { yaw: -0.75, pitch: 0.95, dist: 19 };
  orbitTarget = { ...this.orbit };
  /** Vista a la altura de los ojos. */
  eye = { x: 0, z: 0, yaw: 0, pitch: -0.04, fov: 72 };
  eyeTarget = { ...this.eye };
  pose: Pose = { px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, fov: 40 };
  poseTarget: Pose = { ...this.pose };

  private sun = new THREE.DirectionalLight("#ffd6aa", 3);
  private hemi = new THREE.HemisphereLight("#fff4e8", "#e6d8c4", 1);
  private city = new THREE.Group();
  private catcher: THREE.Mesh;
  private studioColor = new THREE.Color("#e9e6e0");
  private roomEnv: THREE.Texture;
  private skyEnv: THREE.Texture;
  private raycaster = new THREE.Raycaster();
  readonly center: THREE.Vector3;
  private aspect = 1;
  backdrop: Backdrop = "studio";

  constructor(
    private stage: Stage,
    readonly typology: Typology,
    opts: { furniture?: boolean } = {},
  ) {
    this.model = buildUnit(typology, { materials: this.materials, ceiling: false, furniture: opts.furniture ?? true, plinth: true });
    this.scene.add(this.model.group);
    this.center = new THREE.Vector3(typology.width / 2, 0.6, (typology.depth - 1.7) / 2);

    const pmrem = new THREE.PMREMGenerator(stage.renderer);
    this.roomEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    const golden = PRESETS.golden;
    this.sky.apply(golden);
    this.skyEnv = this.sky.environment(stage.renderer);
    this.scene.add(this.sky.mesh);

    // Luz cálida de tarde que entra por la fachada principal (lado −z)
    const dir = sunDirection({ ...golden, sunAzimuth: 205, sunElevation: 24 });
    this.sun.position.copy(this.center).addScaledVector(new THREE.Vector3(dir.x, dir.y, -Math.abs(dir.z)), 30);
    this.sun.target.position.copy(this.center);
    this.sun.castShadow = true;
    const size = stage.quality === "high" ? 2048 : 1024;
    this.sun.shadow.mapSize.set(size, size);
    const sc = this.sun.shadow.camera;
    sc.left = -11;
    sc.right = 11;
    sc.top = 11;
    sc.bottom = -11;
    sc.near = 1;
    sc.far = 80;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    this.sun.shadow.radius = 4;
    this.scene.add(this.sun, this.sun.target, this.hemi);

    this.catcher = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.14 }));
    this.catcher.rotation.x = -Math.PI / 2;
    this.catcher.position.set(this.center.x, -0.32, this.center.z);
    this.catcher.receiveShadow = true;
    this.scene.add(this.catcher);

    this.buildCity();
    this.setBackdrop("studio");
    this.setClay(0);
  }

  private buildCity() {
    // Contexto urbano genérico visto desde la unidad (no es el entorno real).
    const ground = new THREE.Mesh(new THREE.CircleGeometry(2200, 48), new THREE.MeshStandardMaterial({ color: "#7d7a62", roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -ELEVATION;
    this.city.add(ground);
    const r = rng(91);
    const mat = new THREE.MeshStandardMaterial({ color: "#d9d2c6", roughness: 0.9, emissive: new THREE.Color("#ffffff"), emissiveMap: contextWindows(), emissiveIntensity: 0.06 });
    const g = new THREE.BoxGeometry(1, 1, 1);
    g.translate(0, 0.5, 0);
    const count = 420;
    const im = new THREE.InstancedMesh(g, mat, count);
    const m = new THREE.Matrix4();
    let n = 0;
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2;
      const d = 90 + Math.pow(r(), 0.7) * 900;
      const x = this.center.x + Math.cos(a) * d;
      const z = this.center.z + Math.sin(a) * d;
      const h = 4 + Math.pow(r(), 3) * 36;
      m.compose(new THREE.Vector3(x, -ELEVATION, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 3, 0)), new THREE.Vector3(10 + r() * 22, h, 10 + r() * 22));
      im.setMatrixAt(n++, m);
    }
    im.count = n;
    this.city.add(im);
    // Losa propia del edificio alrededor de la unidad (para que la vista no flote)
    const slab = new THREE.Mesh(new THREE.BoxGeometry(60, 0.3, 40), this.materials.wall);
    slab.position.set(this.center.x, -0.6 - ELEVATION * 0, this.center.z + 22);
    slab.visible = false;
    this.city.add(slab);
    this.scene.add(this.city);
  }

  setBackdrop(b: Backdrop) {
    this.backdrop = b;
    const sky = b === "sky";
    this.sky.mesh.visible = sky;
    this.city.visible = sky;
    this.catcher.visible = !sky;
    this.scene.background = sky ? null : this.studioColor;
    this.scene.environment = sky ? this.skyEnv : this.roomEnv;
    this.scene.environmentIntensity = sky ? 0.55 : 0.5;
    this.scene.fog = sky ? new THREE.Fog("#e6c4a6", 200, 1400) : null;
    this.hemi.intensity = sky ? 0.95 : 1.15;
    this.sun.intensity = sky ? 3.4 : 2.4;
    this.sun.color.set(sky ? "#ffd2a2" : "#fff1de");
    this.exposure = sky ? 0.95 : 1.0;
    this.stage.invalidate();
  }

  setClay(v: number) {
    this.materials.clay.value = v;
    this.stage.invalidate();
  }

  setCeiling(on: boolean) {
    this.model.ceiling.visible = on;
    this.stage.invalidate();
  }

  setMode(mode: UnitMode) {
    this.mode = mode;
    this.stage.invalidate();
  }

  resize(w: number, h: number) {
    this.aspect = w / h;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
  }

  /** Distancia de órbita para que la unidad entre completa en pantalla. */
  fitDistance(margin = 1.08) {
    const span = Math.hypot(this.typology.width, this.typology.depth + 1.7);
    const vfov = THREE.MathUtils.degToRad(this.camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * this.aspect);
    return (span / 2 / Math.tan(Math.min(vfov, hfov) / 2)) * margin;
  }

  update(dt: number): boolean {
    let moving = false;
    const step = (cur: object, tgt: object, lambda: number) => {
      const c = cur as Record<string, number>;
      const t = tgt as Record<string, number>;
      for (const k of Object.keys(t)) {
        const before = c[k]!;
        const goal = t[k]!;
        const next = dt === 0 ? goal : damp(before, goal, lambda, dt);
        c[k] = Math.abs(next - goal) < 1e-4 ? goal : next;
        if (c[k] !== before) moving = true;
      }
    };
    if (this.mode === "model") {
      step(this.orbit, this.orbitTarget, 6);
      const { yaw, pitch, dist } = this.orbit;
      const cp = Math.cos(pitch);
      this.camera.fov = 32;
      this.camera.position.set(this.center.x + Math.sin(yaw) * cp * dist, this.center.y + Math.sin(pitch) * dist, this.center.z + Math.cos(yaw) * cp * dist);
      this.camera.lookAt(this.center);
    } else if (this.mode === "eye") {
      step(this.eye, this.eyeTarget, 7);
      const { x, z, yaw, pitch, fov } = this.eye;
      this.camera.fov = fov;
      this.camera.position.set(x, EYE, z);
      this.camera.lookAt(x + Math.sin(yaw) * Math.cos(pitch), EYE + Math.sin(pitch), z - Math.cos(yaw) * Math.cos(pitch));
    } else {
      step(this.pose, this.poseTarget, 8);
      const p = this.pose;
      this.camera.fov = p.fov;
      this.camera.position.set(p.px, p.py, p.pz);
      this.camera.lookAt(p.lx, p.ly, p.lz);
    }
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    return moving;
  }

  /** Proyección a pantalla y oclusión por muros (marcadores del tour, etiquetas de ambientes). */
  screenPoint(x: number, y: number, z: number, width: number, height: number) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    const inFront = v.z < 1 && v.z > -1;
    let hidden = !inFront;
    if (!hidden) {
      const from = this.camera.position;
      const to = new THREE.Vector3(x, y, z);
      const dir = to.clone().sub(from);
      const dist = dir.length();
      this.raycaster.set(from, dir.normalize());
      this.raycaster.far = dist - 0.05;
      hidden = this.raycaster.intersectObjects(this.model.occluders, false).length > 0;
    }
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height, hidden, distance: this.camera.position.distanceTo(new THREE.Vector3(x, y, z)) };
  }

  /** Coordenadas de planta → mundo (la planta usa y hacia abajo = z). */
  static readonly eyeHeight = EYE;
  static readonly ceiling = CEILING;

  dispose() {
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
    });
    for (const m of this.materials.list) m.dispose();
    this.roomEnv.dispose();
    this.skyEnv.dispose();
    this.sky.material.dispose();
  }
}
