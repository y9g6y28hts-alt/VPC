import * as THREE from "three";
import { AdaptiveResolution } from "./adaptive";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Quality } from "@/lib/device";

/**
 * Monolito de cinco niveles.
 * Cinco losas de aluminio cepillado flotan desalineadas y, con el scroll, se enhebran
 * sobre un mismo eje vertical hasta formar una torre: cinco disciplinas, una sola dirección.
 */

export type Anchor = { x: number; y: number };

export type MonolithOptions = {
  quality: Quality;
  reducedMotion: boolean;
  /** Posición en pantalla (px, relativa al canvas) del borde derecho de cada losa. */
  onFrame?: (anchors: Anchor[], progress: number) => void;
};

const SLAB = { w: 1.55, h: 0.56, d: 1.55, gap: 0.08 };
const COUNT = 5;
const TOWER_H = COUNT * SLAB.h + (COUNT - 1) * SLAB.gap;

const SCATTER: { p: [number, number, number]; r: [number, number, number] }[] = [
  { p: [-2.05, -1.75, 0.5], r: [0.32, 0.95, -0.22] },
  { p: [1.85, -0.95, -0.55], r: [-0.28, -0.62, 0.34] },
  { p: [-1.55, 0.15, -0.9], r: [0.22, 1.42, 0.38] },
  { p: [2.0, 0.95, 0.45], r: [-0.4, 0.28, -0.2] },
  { p: [-0.55, 2.05, 0.85], r: [0.46, -1.08, 0.14] },
];

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export class MonolithScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
  private group = new THREE.Group();
  private slabs: THREE.Mesh[] = [];
  private axis: THREE.Line;
  private axisMaterial: THREE.LineBasicMaterial;
  private tip: THREE.Mesh;
  private shadow: THREE.Mesh;
  private shadowMaterial: THREE.MeshBasicMaterial;
  private disposables: { dispose: () => void }[] = [];
  private progress = 0;
  private progressTarget = 0;
  private pointerTarget = new THREE.Vector2();
  private pointerNow = new THREE.Vector2();
  private time = 0;
  private lastFrame = 0;
  private frame = 0;
  private running = false;
  private visible = false;
  private disposed = false;
  private width = 1;
  private height = 1;
  private resizeObserver: ResizeObserver;
  private adaptive: AdaptiveResolution;
  private intersection: IntersectionObserver;
  private corners = [
    new THREE.Vector3(SLAB.w / 2, 0, SLAB.d / 2),
    new THREE.Vector3(SLAB.w / 2, 0, -SLAB.d / 2),
    new THREE.Vector3(-SLAB.w / 2, 0, SLAB.d / 2),
    new THREE.Vector3(-SLAB.w / 2, 0, -SLAB.d / 2),
  ];
  private tmp = new THREE.Vector3();

  constructor(
    private canvas: HTMLCanvasElement,
    private options: MonolithOptions,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 0);
    const maxDpr = Math.min(window.devicePixelRatio || 1, options.quality === "high" ? 1.75 : options.quality === "medium" ? 1.5 : 1);
    this.renderer.setPixelRatio(maxDpr);
    this.adaptive = new AdaptiveResolution(this.renderer, maxDpr, Math.min(maxDpr, 0.85), () => this.resize());
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Iluminación de estudio física: entorno de sala + luz clave.
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    const envMap = pmrem.fromScene(room, 0.035).texture;
    this.scene.environment = envMap;
    room.dispose();
    pmrem.dispose();
    this.disposables.push(envMap);

    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-3, 5, 4);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 0.8);
    rim.position.set(4, 2, -3);
    this.scene.add(rim);

    const geometry = new RoundedBoxGeometry(SLAB.w, SLAB.h, SLAB.d, 5, 0.028);
    this.disposables.push(geometry);
    for (let i = 0; i < COUNT; i++) {
      const material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#c2c4c8"),
        metalness: 1,
        roughness: 0.15 + i * 0.01,
        anisotropy: 0.4,
        anisotropyRotation: Math.PI / 2,
        clearcoat: 0.25,
        clearcoatRoughness: 0.3,
        envMapIntensity: 1.25,
      });
      this.disposables.push(material);
      const slab = new THREE.Mesh(geometry, material);
      this.slabs.push(slab);
      this.group.add(slab);
    }

    // Eje: la dirección única sobre la que se enhebran las losas.
    const axisGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -TOWER_H / 2 - 0.9, 0),
      new THREE.Vector3(0, TOWER_H / 2 + 1.05, 0),
    ]);
    this.disposables.push(axisGeometry);
    this.axisMaterial = new THREE.LineBasicMaterial({ color: new THREE.Color("#0a0a0b"), transparent: true, opacity: 0.35 });
    this.disposables.push(this.axisMaterial);
    this.axis = new THREE.Line(axisGeometry, this.axisMaterial);
    this.group.add(this.axis);

    const tipGeometry = new THREE.SphereGeometry(0.05, 24, 16);
    const tipMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff4d1c") });
    tipMaterial.toneMapped = false;
    this.disposables.push(tipGeometry, tipMaterial);
    this.tip = new THREE.Mesh(tipGeometry, tipMaterial);
    this.tip.position.set(0, TOWER_H / 2 + 1.05, 0);
    this.group.add(this.tip);

    // Sombra de contacto suave (textura radial, sin mapas de sombra).
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = shadowCanvas.height = 256;
    const ctx = shadowCanvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(10,10,11,0.55)");
    gradient.addColorStop(0.45, "rgba(10,10,11,0.18)");
    gradient.addColorStop(1, "rgba(10,10,11,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    this.shadowMaterial = new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false, opacity: 0.6 });
    const shadowGeometry = new THREE.PlaneGeometry(1, 1);
    this.disposables.push(shadowTexture, this.shadowMaterial, shadowGeometry);
    this.shadow = new THREE.Mesh(shadowGeometry, this.shadowMaterial);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = -TOWER_H / 2 - 0.62;
    this.scene.add(this.shadow);

    this.scene.add(this.group);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    this.intersection = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.sync();
    }, { rootMargin: "120px 0px" });
    this.intersection.observe(canvas);
    document.addEventListener("visibilitychange", this.sync);

    if (options.reducedMotion) this.progress = this.progressTarget = 1;
    this.resize();
  }

  setProgress(value: number) {
    this.progressTarget = clamp01(value);
    if (this.options.reducedMotion) return;
  }

  pointer(x: number, y: number) {
    this.pointerTarget.set(x, y);
  }

  private sync = () => {
    const shouldRun = this.visible && document.visibilityState === "visible" && !this.disposed;
    if (this.options.reducedMotion) {
      if (shouldRun) this.update(0);
      return;
    }
    if (shouldRun && !this.running) {
      this.running = true;
      this.adaptive.reset();
      this.lastFrame = performance.now();
      this.frame = requestAnimationFrame(this.loop);
    } else if (!shouldRun && this.running) {
      this.running = false;
      cancelAnimationFrame(this.frame);
    }
  };

  private loop = (now: number) => {
    if (!this.running) return;
    const dt = Math.min((now - this.lastFrame) / 1000, 1 / 20);
    this.lastFrame = now;
    this.update(dt);
    this.adaptive.tick(now);
    this.frame = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    this.time += dt;
    const k = 1 - Math.pow(0.0008, dt);
    this.progress += (this.progressTarget - this.progress) * Math.min(1, k * 1.6);
    this.pointerNow.lerp(this.pointerTarget, Math.min(1, k));
    const p = this.progress;
    const motion = this.options.reducedMotion ? 0 : 1;

    for (let i = 0; i < COUNT; i++) {
      const local = easeInOut(clamp01((p - i * 0.1) / 0.56));
      const free = 1 - local;
      const s = SCATTER[i];
      const alignedY = -TOWER_H / 2 + SLAB.h / 2 + i * (SLAB.h + SLAB.gap);
      const float = Math.sin(this.time * 0.9 + i * 1.3) * 0.07 * free * motion;
      const slab = this.slabs[i];
      slab.position.set(s.p[0] * free, s.p[1] * free + alignedY * local + float, s.p[2] * free);
      slab.rotation.set(
        s.r[0] * free + Math.sin(this.time * 0.5 + i) * 0.04 * free * motion,
        s.r[1] * free + this.time * 0.05 * free * motion,
        s.r[2] * free,
      );
    }

    const aligned = easeInOut(clamp01((p - 0.78) / 0.22));
    this.axisMaterial.opacity = 0.22 + aligned * 0.5;
    this.tip.scale.setScalar(0.001 + aligned);
    this.shadow.scale.set(3.2 + (1 - p) * 2.4, 3.2 + (1 - p) * 2.4, 1);
    this.shadowMaterial.opacity = 0.32 + p * 0.38;

    this.group.rotation.y = -0.62 + this.time * 0.11 * motion + this.pointerNow.x * 0.22;
    this.group.rotation.x = this.pointerNow.y * 0.05;

    this.renderer.render(this.scene, this.camera);
    this.emitAnchors(p);
  }

  private emitAnchors(progress: number) {
    if (!this.options.onFrame) return;
    this.group.updateMatrixWorld();
    const anchors: Anchor[] = this.slabs.map((slab) => {
      let best: Anchor = { x: -Infinity, y: 0 };
      for (const corner of this.corners) {
        this.tmp.copy(corner);
        slab.localToWorld(this.tmp);
        this.tmp.project(this.camera);
        const x = (this.tmp.x * 0.5 + 0.5) * this.width;
        const y = (-this.tmp.y * 0.5 + 0.5) * this.height;
        if (x > best.x) best = { x, y };
      }
      return best;
    });
    this.options.onFrame(anchors, progress);
  }

  private resize() {
    const parent = this.canvas.parentElement ?? this.canvas;
    this.width = parent.clientWidth;
    this.height = parent.clientHeight;
    if (!this.width || !this.height) return;
    this.renderer.setSize(this.width, this.height, false);
    const aspect = this.width / this.height;
    this.camera.aspect = aspect;
    this.camera.fov = 24;
    // distancia que encuadra el estado disperso completo
    const radius = 3.45;
    const vFov = (this.camera.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const distance = radius / Math.sin(Math.min(vFov, hFov) / 2);
    this.camera.position.set(0, distance * 0.2, distance);
    this.camera.lookAt(0, -0.1, 0);
    this.camera.updateProjectionMatrix();
    if (!this.running) this.update(0);
  }

  dispose() {
    this.disposed = true;
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.intersection.disconnect();
    document.removeEventListener("visibilitychange", this.sync);
    this.disposables.forEach((item) => item.dispose());
    this.renderer.dispose();
  }
}
