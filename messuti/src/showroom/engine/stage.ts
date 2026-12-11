import * as THREE from "three";

export type Quality = "high" | "low";

/** Calidad según el dispositivo: pantallas chicas, poca memoria o puntero táctil → baja. */
export function detectQuality(): Quality {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const lowMem = (nav.deviceMemory ?? 8) <= 4;
  return small || lowMem ? "low" : "high";
}

export interface Controller {
  scene: THREE.Scene;
  camera: THREE.Camera;
  /** Avanza animaciones; devuelve true si necesita otro cuadro. */
  update(dt: number, now: number): boolean;
  resize(width: number, height: number): void;
  /** Ajustes del renderer propios de la escena (exposición). */
  exposure?: number;
}

/**
 * Lienzo WebGL con dibujo bajo demanda: solo se renderiza cuando algo cambia
 * (scroll, interacción, animación), nunca en un lazo permanente.
 */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly quality: Quality;
  controller: Controller | null = null;
  width = 1;
  height = 1;
  onAfterRender?: () => void;
  private frame = 0;
  private running = false;
  private disposed = false;
  private last = 0;
  private visible = true;
  private resizeObserver: ResizeObserver;
  private intersection: IntersectionObserver;
  private tickers = new Set<(dt: number, now: number) => boolean>();

  constructor(
    readonly canvas: HTMLCanvasElement,
    opts: { quality?: Quality; preserveDrawingBuffer?: boolean; pixelRatio?: number } = {},
  ) {
    this.quality = opts.quality ?? detectQuality();
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: this.quality === "high",
      alpha: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: !!opts.preserveDrawingBuffer,
    });
    this.renderer.setPixelRatio(opts.pixelRatio ?? Math.min(window.devicePixelRatio, this.quality === "high" ? 2 : 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.intersection = new IntersectionObserver(([entry]) => {
      this.visible = !!entry?.isIntersecting;
      if (this.visible) this.invalidate();
    });
    this.intersection.observe(canvas);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.resize();
  }

  setController(c: Controller) {
    this.controller = c;
    c.resize(this.width, this.height);
    this.invalidate();
  }

  addTicker(fn: (dt: number, now: number) => boolean) {
    this.tickers.add(fn);
    this.invalidate();
    return () => this.tickers.delete(fn);
  }

  invalidate() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  /** Render inmediato (capturas). */
  renderNow() {
    const c = this.controller;
    if (!c) return;
    c.update(0, performance.now());
    if (c.exposure != null) this.renderer.toneMappingExposure = c.exposure;
    this.renderer.render(c.scene, c.camera);
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    let again = false;
    for (const t of this.tickers) if (t(dt, now)) again = true;
    const c = this.controller;
    if (c) {
      if (c.update(dt, now)) again = true;
      if (c.exposure != null) this.renderer.toneMappingExposure = c.exposure;
      this.renderer.render(c.scene, c.camera);
      this.onAfterRender?.();
    }
    if (again && this.visible && !document.hidden) this.frame = requestAnimationFrame(this.tick);
    else this.running = false;
  };

  private resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.controller?.resize(w, h);
    this.invalidate();
  }

  private onVisibility = () => {
    if (!document.hidden) this.invalidate();
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.intersection.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.renderer.dispose();
  }
}

/** Interpolación suave entre valores (amortiguación independiente de los cuadros por segundo). */
export const damp = (current: number, target: number, lambda: number, dt: number) => current + (target - current) * (1 - Math.exp(-lambda * dt));
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
