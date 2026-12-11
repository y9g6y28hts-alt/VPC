import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Level } from "@/data/types";

/**
 * Escena 3D del volumen ILUSTRATIVO (estética de maqueta de estudio).
 * No representa la altura, la cantidad de pisos ni la arquitectura de MESSUTI ONE:
 * proporciones y número de losas son genéricos hasta recibir el modelo oficial.
 */

export type Zone = "base" | "typical" | "crown";
export type Lighting = "day" | "dusk";

interface Options {
  mode: "story" | "explore";
  lighting: Lighting;
  /** Planta ilustrativa que se extruye como maqueta en el corte (modo story). */
  cutLevel?: Level;
  onZoneHover?: (zone: Zone | null) => void;
  onZoneClick?: (zone: Zone) => void;
}

// Huella: el lienzo SVG del esquema (720 × 420 unidades útiles) a 12 × 7 m de escena.
const W = 12;
const D = 7;
const SVG_X0 = 140;
const SVG_Y0 = 110;
const SVG_SCALE = W / 720;

const BASE_FLOORS = 2;
const BASE_H = 1.7;
const TYPICAL_FLOORS = 16;
const TYPICAL_H = 1.0;
const CROWN_FLOORS = 2;
const CROWN_H = 1.25;
const SLAB = 0.16;
/** Índice (dentro de los niveles tipo) donde se corta el volumen en el relato. */
const CUT_INDEX = 9;

const Y_TYPICAL = BASE_FLOORS * BASE_H;
const Y_CROWN = Y_TYPICAL + TYPICAL_FLOORS * TYPICAL_H;
const TOP = Y_CROWN + CROWN_FLOORS * CROWN_H;
const Y_CUT = Y_TYPICAL + CUT_INDEX * TYPICAL_H;

const PRESETS: Record<Lighting, { skyTop: string; skyHorizon: string; hemi: number; sun: number; sunColor: string; sunPos: [number, number, number]; windows: number; exposure: number; ground: string; context: string; env: number }> = {
  day: { skyTop: "#7f8e9a", skyHorizon: "#dcd8d0", hemi: 0.9, sun: 2.4, sunColor: "#fff4e6", sunPos: [28, 46, 22], windows: 0.0, exposure: 0.95, ground: "#cfcac1", context: "#e6e2db", env: 0.55 },
  dusk: { skyTop: "#0b0c10", skyHorizon: "#4a3727", hemi: 0.28, sun: 0.9, sunColor: "#ffb27a", sunPos: [-40, 10, 26], windows: 0.75, exposure: 1.05, ground: "#1c1a18", context: "#3b3733", env: 0.22 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Generador pseudoaleatorio con semilla (contexto urbano estable entre cargas). */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function skyTexture(top: string, horizon: string) {
  const c = document.createElement("canvas");
  c.width = 2;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, top);
  grad.addColorStop(0.72, horizon);
  grad.addColorStop(1, horizon);
  g.fillStyle = grad;
  g.fillRect(0, 0, 2, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Textura de vidriado: paños con montantes y ventanas encendidas al atardecer (emisiva). */
function glazingTextures(seed: number) {
  const cols = 24;
  const rows = 2;
  const size = 512;
  const base = document.createElement("canvas");
  const lit = document.createElement("canvas");
  base.width = lit.width = size;
  base.height = lit.height = size / 4;
  const b = base.getContext("2d")!;
  const l = lit.getContext("2d")!;
  const rnd = mulberry32(seed);
  const cw = size / cols;
  const rh = base.height / rows;
  b.fillStyle = "#59626a";
  b.fillRect(0, 0, size, base.height);
  l.fillStyle = "#000";
  l.fillRect(0, 0, size, base.height);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const shade = 92 + Math.floor(rnd() * 26);
      b.fillStyle = `rgb(${shade - 6},${shade},${shade + 6})`;
      b.fillRect(c * cw + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      if (rnd() < 0.22) {
        const warm = 150 + Math.floor(rnd() * 90);
        l.fillStyle = `rgb(${warm},${Math.floor(warm * 0.76)},${Math.floor(warm * 0.5)})`;
        l.fillRect(c * cw + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      }
    }
  const map = new THREE.CanvasTexture(base);
  const emissive = new THREE.CanvasTexture(lit);
  for (const t of [map, emissive]) {
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
  }
  return { map, emissive };
}

function parsePoints(points: string): THREE.Vector2[] {
  return points
    .trim()
    .split(/\s+/)
    .map((p) => {
      const [x = 0, y = 0] = p.split(",").map(Number);
      return new THREE.Vector2((x - SVG_X0) * SVG_SCALE - W / 2, (y - SVG_Y0) * SVG_SCALE - D / 2);
    });
}

export class BuildingScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.5, 600);
  private hemi = new THREE.HemisphereLight("#ffffff", "#8d877d", 1);
  private sun = new THREE.DirectionalLight("#ffffff", 2);
  private tower = new THREE.Group();
  private upper = new THREE.Group();
  private model = new THREE.Group();
  private zoneBoxes: THREE.Mesh[] = [];
  private zoneOutlines = new Map<Zone, THREE.LineSegments>();
  private slabMaterials = new Map<Zone, THREE.MeshStandardMaterial>();
  private glassMaterials: THREE.MeshStandardMaterial[] = [];
  private ground!: THREE.Mesh;
  private contextMat = new THREE.MeshStandardMaterial({ color: "#e8e5df", roughness: 0.92 });
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private hovered: Zone | null = null;
  private frame = 0;
  private running = false;
  private visible = true;
  private disposed = false;
  private resizeObserver: ResizeObserver;
  private intersection: IntersectionObserver;
  private last = 0;
  private envMap!: THREE.Texture;

  // Estado animado
  private storyTarget = 0;
  private story = 0;
  private yaw = 0;
  private yawTarget = 0;
  private dragging = false;
  private dragX = 0;
  private lastInteraction = 0;
  private lightingMix = 0; // 0 = día, 1 = atardecer
  private lightingTarget = 0;
  private reduced = false;

  constructor(private canvas: HTMLCanvasElement, private opts: Options) {
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.envMap;

    this.lightingTarget = this.lightingMix = opts.lighting === "dusk" ? 1 : 0;

    this.buildLights(small);
    this.buildGround();
    this.buildContext();
    this.buildTower();
    if (opts.mode === "story" && opts.cutLevel) this.buildModel(opts.cutLevel);
    if (opts.mode === "explore") this.buildZones();
    this.applyLighting();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.intersection = new IntersectionObserver(([entry]) => {
      this.visible = !!entry?.isIntersecting;
      if (this.visible) this.start();
    });
    this.intersection.observe(canvas);
    document.addEventListener("visibilitychange", this.onVisibility);
    if (opts.mode === "explore") this.bindPointer();
    this.resize();
    this.start();
  }

  /* ------------------------------------------------------------ build */

  private buildLights(small: boolean) {
    this.scene.add(this.hemi);
    this.sun.castShadow = true;
    const size = small ? 1024 : 2048;
    this.sun.shadow.mapSize.set(size, size);
    const s = this.sun.shadow.camera;
    s.left = -34;
    s.right = 34;
    s.top = 34;
    s.bottom = -34;
    s.near = 1;
    s.far = 160;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target);
  }

  private buildGround() {
    const mat = new THREE.MeshStandardMaterial({ color: "#d3cfc7", roughness: 1 });
    this.ground = new THREE.Mesh(new THREE.CircleGeometry(220, 64), mat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);
  }

  /** Contexto urbano abstracto: bloques bajos genéricos (no es el entorno real). */
  private buildContext() {
    const rnd = mulberry32(7);
    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
    const count = 140;
    const mesh = new THREE.InstancedMesh(geo, this.contextMat, count);
    const m = new THREE.Matrix4();
    let n = 0;
    for (let gx = -6; gx <= 6 && n < count; gx++)
      for (let gz = -6; gz <= 6 && n < count; gz++) {
        const x = gx * 11 + (rnd() - 0.5) * 3;
        const z = gz * 11 + (rnd() - 0.5) * 3;
        if (Math.hypot(x, z) < 17 || rnd() < 0.18) continue;
        const w = 4 + rnd() * 5;
        const d = 4 + rnd() * 5;
        const h = 0.8 + rnd() * rnd() * 7;
        m.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d));
        mesh.setMatrixAt(n++, m);
      }
    mesh.count = n;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
  }

  private glassMaterial(seed: number, repeatX: number) {
    const { map, emissive } = glazingTextures(seed);
    map.repeat.set(repeatX, 1);
    emissive.repeat.set(repeatX, 1);
    const mat = new THREE.MeshStandardMaterial({
      map,
      emissiveMap: emissive,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 0,
      roughness: 0.12,
      metalness: 0.55,
      envMapIntensity: 1.4,
    });
    this.glassMaterials.push(mat);
    return mat;
  }

  private buildTower() {
    const slabColor = "#eeebe5";
    for (const zone of ["base", "typical", "crown"] as Zone[])
      this.slabMaterials.set(zone, new THREE.MeshStandardMaterial({ color: slabColor, roughness: 0.85, emissive: new THREE.Color("#b39265"), emissiveIntensity: 0 }));
    const finMat = new THREE.MeshStandardMaterial({ color: "#d9d3c8", roughness: 0.55, metalness: 0.15 });
    const glassTypical = this.glassMaterial(11, 1);
    const glassBase = this.glassMaterial(23, 0.6);
    const glassCrown = this.glassMaterial(37, 0.8);

    const glassCap = new THREE.MeshStandardMaterial({ color: "#2b2f33", roughness: 0.6, metalness: 0.2 });
    const floor = (y: number, h: number, zone: Zone, inset: number, glassSide: THREE.Material, parent: THREE.Group) => {
      const glass = [glassSide, glassSide, glassCap, glassCap, glassSide, glassSide];
      const slab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5 - inset, SLAB, D + 0.5 - inset), this.slabMaterials.get(zone)!);
      slab.position.y = y + SLAB / 2;
      const g = new THREE.Mesh(new THREE.BoxGeometry(W - 0.25 - inset, h - SLAB, D - 0.25 - inset), glass);
      g.position.y = y + SLAB + (h - SLAB) / 2;
      for (const mesh of [slab, g]) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
      }
    };

    for (let i = 0; i < BASE_FLOORS; i++) floor(i * BASE_H, BASE_H, "base", 0, glassBase, this.tower);
    for (let i = 0; i < TYPICAL_FLOORS; i++)
      floor(Y_TYPICAL + i * TYPICAL_H, TYPICAL_H, "typical", 0, glassTypical, i >= CUT_INDEX ? this.upper : this.tower);
    for (let i = 0; i < CROWN_FLOORS; i++) floor(Y_CROWN + i * CROWN_H, CROWN_H, "crown", 1.4, glassCrown, this.upper);

    // Losa de corte: tapa limpia del volumen inferior cuando se elevan los niveles superiores
    const cutSlab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, SLAB, D + 0.5), this.slabMaterials.get("typical")!);
    cutSlab.position.y = Y_CUT + SLAB / 2;
    cutSlab.receiveShadow = true;
    this.tower.add(cutSlab);

    // Losa de cubierta y pretil
    const roof = new THREE.Mesh(new THREE.BoxGeometry(W - 0.9, 0.35, D - 0.9), this.slabMaterials.get("crown")!);
    roof.position.y = TOP + 0.17;
    roof.castShadow = true;
    this.upper.add(roof);

    // Parasoles verticales continuos en los niveles tipo (instanciados)
    const finH = TYPICAL_FLOORS * TYPICAL_H;
    const finGeo = new THREE.BoxGeometry(0.06, 1, 0.22);
    const positions: [number, number, number][] = [];
    for (let x = -W / 2 + 0.75; x <= W / 2 - 0.5; x += 1.5) {
      positions.push([x, 0, D / 2 + 0.2], [x, 0, -D / 2 - 0.2]);
    }
    for (let z = -D / 2 + 0.75; z <= D / 2 - 0.5; z += 1.5) {
      positions.push([W / 2 + 0.2, 0, z], [-W / 2 - 0.2, 0, z]);
    }
    const makeFins = (y0: number, h: number, parent: THREE.Group) => {
      const fins = new THREE.InstancedMesh(finGeo, finMat, positions.length);
      const m = new THREE.Matrix4();
      positions.forEach(([x, , z], i) => {
        const rotate = Math.abs(x) > W / 2;
        m.compose(new THREE.Vector3(x, y0 + h / 2, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotate ? Math.PI / 2 : 0), new THREE.Vector3(1, h, 1));
        fins.setMatrixAt(i, m);
      });
      fins.castShadow = true;
      parent.add(fins);
    };
    makeFins(Y_TYPICAL, CUT_INDEX * TYPICAL_H, this.tower);
    makeFins(Y_CUT, finH - CUT_INDEX * TYPICAL_H, this.upper);

    // Basamento: plataforma de acceso
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 6, 0.25, D + 6), new THREE.MeshStandardMaterial({ color: "#dcd7ce", roughness: 0.95 }));
    plinth.position.y = 0.125;
    plinth.receiveShadow = true;
    this.tower.add(plinth);

    this.tower.add(this.upper);
    this.scene.add(this.tower);
  }

  /** Maqueta del esquema ilustrativo extruida sobre la losa de corte. */
  private buildModel(level: Level) {
    const mats = {
      unidad: new THREE.MeshStandardMaterial({ color: "#f3f0ea", roughness: 0.8 }),
      sector: new THREE.MeshStandardMaterial({ color: "#f3f0ea", roughness: 0.8 }),
      nucleo: new THREE.MeshStandardMaterial({ color: "#8f887c", roughness: 0.9 }),
      circulacion: new THREE.MeshStandardMaterial({ color: "#d8d2c7", roughness: 0.95 }),
    };
    const accent = new THREE.MeshStandardMaterial({ color: "#b39265", roughness: 0.6 });
    for (const shape of level.shapes) {
      const pts = parsePoints(shape.points);
      const s = new THREE.Shape(pts);
      const depth = shape.kind === "circulacion" ? 0.06 : shape.kind === "nucleo" ? 0.95 : 0.7;
      const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
      geo.rotateX(Math.PI / 2);
      geo.translate(0, depth, 0);
      const inset = shape.kind === "unidad" ? 0.94 : 1;
      const mesh = new THREE.Mesh(geo, shape.kind === "unidad" && shape.unitCode === "A" ? accent : mats[shape.kind]);
      mesh.scale.set(inset, 1, inset);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.model.add(mesh);
    }
    this.model.position.y = Y_CUT + SLAB;
    this.model.scale.y = 0.001;
    this.model.visible = false;
    this.tower.add(this.model);
  }

  private buildZones() {
    const zones: [Zone, number, number, number][] = [
      ["base", 0, Y_TYPICAL, 0],
      ["typical", Y_TYPICAL, Y_CROWN, 0],
      ["crown", Y_CROWN, TOP + 0.4, 1.4],
    ];
    const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
    const lineMat = new THREE.LineBasicMaterial({ color: "#b39265", transparent: true, opacity: 0.95 });
    for (const [zone, y0, y1, inset] of zones) {
      const geo = new THREE.BoxGeometry(W + 0.9 - inset, y1 - y0, D + 0.9 - inset);
      const box = new THREE.Mesh(geo, hitMat);
      box.position.y = (y0 + y1) / 2;
      box.userData.zone = zone;
      this.zoneBoxes.push(box);
      this.tower.add(box);
      const outline = new THREE.LineSegments(new THREE.EdgesGeometry(geo), lineMat);
      outline.position.copy(box.position);
      outline.visible = false;
      this.zoneOutlines.set(zone, outline);
      this.tower.add(outline);
    }
  }

  /* ------------------------------------------------------------ API */

  setStoryProgress(p: number) {
    this.storyTarget = clamp01(p);
    if (this.reduced) this.story = this.storyTarget;
    this.start();
  }

  setLighting(l: Lighting) {
    this.lightingTarget = l === "dusk" ? 1 : 0;
    if (this.reduced) this.lightingMix = this.lightingTarget;
    this.start();
  }

  /** Zona resaltada desde la interfaz (teclado o etiquetas). */
  highlight(zone: Zone | null) {
    this.setHovered(zone, false);
  }

  /** Posiciones en pantalla (px) de los anclajes de cada zona, para las etiquetas. */
  zoneAnchors(): Record<Zone, { x: number; y: number; visible: boolean }> {
    const rect = this.canvas.getBoundingClientRect();
    const out = {} as Record<Zone, { x: number; y: number; visible: boolean }>;
    const spans: Record<Zone, [number, number]> = { base: [0, Y_TYPICAL], typical: [Y_TYPICAL, Y_CROWN], crown: [Y_CROWN, TOP] };
    const v = new THREE.Vector3();
    for (const zone of Object.keys(spans) as Zone[]) {
      const [y0, y1] = spans[zone];
      const ym = (y0 + y1) / 2;
      // Borde derecho en pantalla del volumen de la zona, a media altura
      let maxX = -Infinity;
      let yAtMax = 0;
      let visible = false;
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          v.set(sx * (W / 2 + 0.3), ym, sz * (D / 2 + 0.3)).applyMatrix4(this.tower.matrixWorld).project(this.camera);
          if (v.x > maxX) {
            maxX = v.x;
            yAtMax = v.y;
          }
          visible ||= v.z < 1;
        }
      out[zone] = { x: ((maxX + 1) / 2) * rect.width, y: ((1 - yAtMax) / 2) * rect.height, visible };
    }
    return out;
  }

  onFrame?: () => void;

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.intersection.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
      for (const m of mats) {
        for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
        m.dispose();
      }
    });
    (this.scene.background as THREE.Texture | null)?.dispose();
    this.envMap.dispose();
    this.renderer.dispose();
  }

  /* ------------------------------------------------------------ interacción */

  private bindPointer() {
    this.canvas.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointerup", this.onPointerUp);
    this.canvas.addEventListener("pointerleave", this.onPointerLeave);
  }

  private downAt = { x: 0, y: 0, t: 0 };

  private onPointerDown = (e: PointerEvent) => {
    this.dragging = true;
    this.dragX = e.clientX;
    this.downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    this.lastInteraction = performance.now();
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.dragging) return;
    this.dragging = false;
    const moved = Math.hypot(e.clientX - this.downAt.x, e.clientY - this.downAt.y);
    if (moved < 6 && e.target === this.canvas) {
      const zone = this.pick(e);
      if (zone) this.opts.onZoneClick?.(zone);
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.dragging) {
      this.yawTarget += (e.clientX - this.dragX) * 0.006;
      this.dragX = e.clientX;
      this.lastInteraction = performance.now();
      this.start();
      return;
    }
    if (e.pointerType === "mouse") this.setHovered(this.pick(e), true);
  };

  private onPointerLeave = () => this.setHovered(null, true);

  private pick(e: PointerEvent): Zone | null {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.zoneBoxes, false)[0];
    return (hit?.object.userData.zone as Zone | undefined) ?? null;
  }

  private setHovered(zone: Zone | null, notify: boolean) {
    if (zone === this.hovered) return;
    this.hovered = zone;
    for (const [z, outline] of this.zoneOutlines) outline.visible = z === zone;
    for (const [z, mat] of this.slabMaterials) mat.emissiveIntensity = z === zone ? 0.55 : 0;
    this.canvas.style.cursor = zone ? "pointer" : "grab";
    if (notify) this.opts.onZoneHover?.(zone);
    this.start();
  }

  private onVisibility = () => {
    if (!document.hidden) this.start();
  };

  /* ------------------------------------------------------------ render */

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.start();
  }

  private applyLighting() {
    const t = this.lightingMix;
    const a = PRESETS.day;
    const b = PRESETS.dusk;
    const mix = (x: string, y: string) => new THREE.Color(x).lerp(new THREE.Color(y), t);
    const top = mix(a.skyTop, b.skyTop);
    const horizon = mix(a.skyHorizon, b.skyHorizon);
    (this.scene.background as THREE.Texture | null)?.dispose();
    this.scene.background = skyTexture(`#${top.getHexString()}`, `#${horizon.getHexString()}`);
    this.scene.fog = new THREE.Fog(horizon, 70, 230);
    this.hemi.intensity = lerp(a.hemi, b.hemi, t);
    this.hemi.color = mix("#ffffff", "#9bb0d0");
    this.hemi.groundColor = mix("#8d877d", "#2a221b");
    this.sun.intensity = lerp(a.sun, b.sun, t);
    this.sun.color = mix(a.sunColor, b.sunColor);
    this.sun.position.set(lerp(a.sunPos[0], b.sunPos[0], t), lerp(a.sunPos[1], b.sunPos[1], t), lerp(a.sunPos[2], b.sunPos[2], t));
    for (const m of this.glassMaterials) m.emissiveIntensity = lerp(a.windows, b.windows, t);
    (this.ground.material as THREE.MeshStandardMaterial).color = mix(a.ground, b.ground);
    this.contextMat.color = mix(a.context, b.context);
    this.renderer.toneMappingExposure = lerp(a.exposure, b.exposure, t);
    this.scene.environmentIntensity = lerp(a.env, b.env, t);
  }

  private updateCamera() {
    const aspect = this.camera.aspect;
    const narrow = aspect < 0.9;
    if (this.opts.mode === "explore") {
      const dist = narrow ? 78 : 50;
      this.camera.position.set(Math.sin(0.7) * dist, 15, Math.cos(0.7) * dist);
      this.camera.lookAt(0, narrow ? TOP / 2 - 6 : TOP / 2 - 0.5, 0);
      return;
    }
    // Relato: plano general → fachada → corte isométrico → planta cenital.
    const keys = [
      { p: 0, pos: [36, 10, 44], look: narrow ? [0, 2.5, 0] : [-7, 12.5, 0] },
      { p: 0.34, pos: [15, 15.5, 17], look: [0, 14.5, 0] },
      { p: 0.68, pos: [19, 27, 19], look: [0, Y_CUT, 0] },
      { p: 1, pos: [0.01, 38, 4], look: [0, Y_CUT, 0] },
    ];
    const p = this.story;
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1]!.p) i++;
    const k0 = keys[i]!;
    const k1 = keys[i + 1]!;
    const t = smooth(clamp01((p - k0.p) / (k1.p - k0.p)));
    const zoom = narrow ? 1.75 : 1;
    this.camera.position.set(lerp(k0.pos[0]!, k1.pos[0]!, t) * zoom, lerp(k0.pos[1]!, k1.pos[1]!, t), lerp(k0.pos[2]!, k1.pos[2]!, t) * zoom);
    this.camera.lookAt(lerp(k0.look[0]!, k1.look[0]!, t), lerp(k0.look[1]!, k1.look[1]!, t), lerp(k0.look[2]!, k1.look[2]!, t));

    // Elevación de los niveles superiores y aparición de la maqueta
    const lift = smooth(clamp01((p - 0.42) / 0.3));
    this.upper.position.y = lift * 46;
    this.upper.visible = lift < 0.999;
    const grow = smooth(clamp01((p - 0.55) / 0.3));
    this.model.visible = grow > 0.001;
    this.model.scale.y = Math.max(0.001, grow);
  }

  private start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    const k = 1 - Math.exp(-dt * 6);
    let active = false;

    if (Math.abs(this.storyTarget - this.story) > 0.0005) {
      this.story += (this.storyTarget - this.story) * k;
      active = true;
    } else this.story = this.storyTarget;

    if (Math.abs(this.lightingTarget - this.lightingMix) > 0.002) {
      this.lightingMix += (this.lightingTarget - this.lightingMix) * (1 - Math.exp(-dt * 3));
      this.applyLighting();
      active = true;
    } else if (this.lightingMix !== this.lightingTarget) {
      this.lightingMix = this.lightingTarget;
      this.applyLighting();
    }

    // Giro lento en reposo (modo exploración) salvo movimiento reducido
    if (this.opts.mode === "explore") {
      const idle = performance.now() - this.lastInteraction > 2500;
      if (idle && !this.dragging && !this.reduced && !this.hovered) {
        this.yawTarget += dt * 0.06;
        active = true;
      }
      if (Math.abs(this.yawTarget - this.yaw) > 0.0005) {
        this.yaw += (this.yawTarget - this.yaw) * k;
        active = true;
      }
      this.tower.rotation.y = this.yaw;
    }
    // Modo relato: solo se renderiza mientras cambia el scroll o la luz (sin lazo en reposo).

    this.updateCamera();
    this.tower.updateMatrixWorld();
    this.renderer.render(this.scene, this.camera);
    this.onFrame?.();

    if (active && this.visible && !document.hidden) this.frame = requestAnimationFrame(this.tick);
    else this.running = false;
  };
}
