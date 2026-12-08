import * as THREE from "three";
import { AdaptiveResolution } from "./adaptive";
import type { Quality } from "@/lib/device";

/**
 * Terreno de observación.
 * Campo de puntos sobre un relieve calculado en GPU. Las curvas de nivel emergen del propio
 * relieve; una cumbre fija marca el punto de observación (el "overlook"). Con el scroll la
 * cámara asciende desde el horizonte hasta la vista cenital y el paisaje se vuelve mapa.
 */

const SIMPLEX = /* glsl */ `
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`;

const TERRAIN = /* glsl */ `
uniform float uTime;
uniform float uReveal;
uniform vec2 uPeak;
${SIMPLEX}
float terrain(vec2 p) {
  vec2 q = (p - vec2(0.0, uTime * 0.32)) * 0.082;
  float h = 0.0;
  float a = 0.62;
  float f = 1.0;
  for (int i = 0; i < 4; i++) {
    h += a * snoise(q * f);
    f *= 2.07;
    a *= 0.47;
  }
  float ridge = 1.0 - abs(snoise(q * 0.55 + 7.3));
  h += ridge * ridge * 0.75 - 0.35;
  // primer plano calmo: el titular respira sobre un suelo más llano
  h *= mix(1.0, 0.32, smoothstep(-6.0, 6.0, p.y));
  // la cumbre: el punto de observación
  float d = length(p - uPeak);
  h += 2.7 * exp(-d * d / 34.0);
  return h;
}
float revealWave(vec2 p) {
  // el relieve aparece desde el frente hacia el horizonte
  float depth = clamp((9.0 - p.y) / 57.0, 0.0, 1.0);
  return smoothstep(0.0, 1.0, uReveal * 1.7 - depth * 0.7);
}
`;

const POINTS_VERTEX = /* glsl */ `
${TERRAIN}
uniform float uPixelRatio;
uniform float uSize;
uniform float uProgress;
uniform vec2 uMouse;
uniform float uMouseStrength;
attribute float aRand;
varying float vContour;
varying float vRing;
varying float vFade;
varying float vDepth;
void main() {
  vec3 pos = position;
  float h = terrain(pos.xz);
  float wave = revealWave(pos.xz);
  float md = length(pos.xz - uMouse);
  float lift = exp(-md * md / 5.0) * uMouseStrength;
  pos.y = (h + lift * 0.9) * wave;

  float interval = 0.34;
  float c = abs(fract(h / interval) - 0.5) * 2.0;
  vContour = smoothstep(0.8, 1.0, c);
  vRing = smoothstep(0.22, 0.0, abs(md - 1.7)) * uMouseStrength;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  vDepth = -mv.z;

  float atten = 10.0 / max(-mv.z, 0.1);
  float boost = mix(1.0, 2.3, uProgress);
  float size = uSize * (0.8 + aRand * 0.4) * (1.0 + vContour * 0.85 + vRing * 1.1) * boost;
  gl_PointSize = clamp(size * atten, 1.0, 4.6) * uPixelRatio;

  float ex = smoothstep(32.0, 21.0, abs(pos.x));
  float ez = smoothstep(-48.0, -36.0, pos.z) * smoothstep(7.5, 1.0, pos.z);
  vFade = ex * ez * wave;
}
`;

const POINTS_FRAGMENT = /* glsl */ `
uniform vec3 uBase;
uniform vec3 uLine;
uniform vec3 uAccent;
uniform float uFogNear;
uniform float uFogFar;
uniform float uProgress;
varying float vContour;
varying float vRing;
varying float vFade;
varying float vDepth;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;
  float disc = smoothstep(0.5, 0.3, d);
  vec3 col = mix(uBase, uLine, vContour);
  col = mix(col, uAccent, vRing);
  float fog = 1.0 - smoothstep(uFogNear, uFogFar, vDepth);
  float baseAlpha = mix(0.55, 0.16, uProgress);
  float a = disc * vFade * fog * mix(baseAlpha, 0.92, max(vContour, vRing)) * mix(1.0, 0.5, uProgress);
  if (a < 0.01) discard;
  gl_FragColor = vec4(col, a);
}
`;

const CONTOUR_VERTEX = /* glsl */ `
${TERRAIN}
varying float vH;
varying vec2 vXZ;
varying float vWave;
void main() {
  vec3 pos = position;
  float h = terrain(pos.xz);
  float wave = revealWave(pos.xz);
  pos.y = h * wave - 0.015;
  vH = h;
  vXZ = pos.xz;
  vWave = wave;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const CONTOUR_FRAGMENT = /* glsl */ `
uniform float uProgress;
uniform vec3 uLine;
varying float vH;
varying vec2 vXZ;
varying float vWave;
float isoline(float value, float width) {
  float f = abs(fract(value - 0.5) - 0.5);
  return 1.0 - smoothstep(0.0, fwidth(value) * width, f);
}
void main() {
  float interval = 0.34;
  float line = isoline(vH / interval, 1.1);
  float index = isoline(vH / (interval * 5.0), 2.0);
  float edge = smoothstep(31.0, 19.0, abs(vXZ.x)) * smoothstep(-47.0, -33.0, vXZ.y) * smoothstep(8.5, 2.0, vXZ.y);
  float vis = smoothstep(0.32, 0.9, uProgress);
  float a = max(line * 0.42, index * 0.85) * edge * vis * vWave;
  if (a < 0.01) discard;
  gl_FragColor = vec4(uLine, a);
}
`;

const BEACON_VERTEX = /* glsl */ `
${TERRAIN}
uniform float uPixelRatio;
uniform float uProgress;
void main() {
  vec3 pos = vec3(uPeak.x, 0.0, uPeak.y);
  pos.y = terrain(pos.xz) * revealWave(pos.xz) + 0.18;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(64.0 * (10.0 / -mv.z), 26.0, 72.0) * uPixelRatio * mix(1.0, 1.35, uProgress);
}
`;

const BEACON_FRAGMENT = /* glsl */ `
uniform vec3 uAccent;
uniform float uTime;
uniform float uReveal;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float core = smoothstep(0.085, 0.06, d);
  float pulse = fract(uTime * 0.45);
  float ringR = mix(0.1, 0.48, pulse);
  float ring = smoothstep(0.018, 0.0, abs(d - ringR)) * (1.0 - pulse);
  float halo = smoothstep(0.2, 0.19, d) * smoothstep(0.17, 0.18, d) * 0.9;
  float a = max(core, max(ring * 0.8, halo)) * smoothstep(0.65, 1.0, uReveal);
  if (a < 0.01) discard;
  gl_FragColor = vec4(uAccent, a);
}
`;

type Pose = { position: THREE.Vector3; target: THREE.Vector3 };

export type TerrainOptions = {
  quality: Quality;
  reducedMotion: boolean;
  /** Ángulo de vista en grados, para la microtipografía de la portada. */
  onView?: (degrees: number) => void;
};

const SPACING: Record<Quality, number> = { high: 0.2, medium: 0.27, low: 0.36 };
const DPR: Record<Quality, number> = { high: 1.5, medium: 1.25, low: 1 };
const SEGMENTS: Record<Quality, [number, number]> = { high: [300, 268], medium: [200, 178], low: [130, 116] };

export class TerrainScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
  private uniforms: Record<string, THREE.IUniform>;
  private beaconUniforms: Record<string, THREE.IUniform>;
  private geometry: THREE.BufferGeometry;
  private beaconGeometry: THREE.BufferGeometry;
  private contourGeometry: THREE.PlaneGeometry;
  private materials: THREE.ShaderMaterial[] = [];
  private raycaster = new THREE.Raycaster();
  private ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private hit = new THREE.Vector3();
  private mouseTarget = new THREE.Vector2(0, -4);
  private mouseStrengthTarget = 0;
  private progress = 0;
  private progressTarget = 0;
  private revealStart = -1;
  private revealDuration = 2.4;
  private time = 0;
  private lastFrame = 0;
  private frame = 0;
  private visible = true;
  private running = false;
  private disposed = false;
  private lastDegrees = -1;
  private resizeObserver: ResizeObserver;
  private adaptive: AdaptiveResolution;
  private intersection: IntersectionObserver;
  private poseA: Pose = { position: new THREE.Vector3(0, 3.1, 10), target: new THREE.Vector3(0, 1.25, -20) };
  private poseB: Pose = { position: new THREE.Vector3(0, 21, -15.6), target: new THREE.Vector3(0, 0, -16) };
  private tmpPos = new THREE.Vector3();
  private tmpTarget = new THREE.Vector3();

  constructor(
    private canvas: HTMLCanvasElement,
    private options: TerrainOptions,
  ) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: "high-performance",
      premultipliedAlpha: true,
    });
    this.renderer.setClearColor(0x000000, 0);
    const maxDpr = Math.min(window.devicePixelRatio || 1, DPR[options.quality]);
    this.renderer.setPixelRatio(maxDpr);
    this.adaptive = new AdaptiveResolution(this.renderer, maxDpr, Math.min(maxDpr, 0.75), () => {
      this.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
      this.resize();
    });

    const peak = new THREE.Vector2(0, -16);
    const accent = new THREE.Color("#ff4d1c");

    this.uniforms = {
      uTime: { value: 0 },
      uReveal: { value: options.reducedMotion ? 1 : 0 },
      uPeak: { value: peak },
      uPixelRatio: { value: this.renderer.getPixelRatio() },
      uSize: { value: options.quality === "high" ? 2.1 : 2.6 },
      uProgress: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, -4) },
      uMouseStrength: { value: 0 },
      uBase: { value: new THREE.Color("#6a6b6d") },
      uLine: { value: new THREE.Color("#141416") },
      uAccent: { value: accent },
      uFogNear: { value: 16 },
      uFogFar: { value: 46 },
    };
    this.beaconUniforms = {
      uTime: this.uniforms.uTime,
      uReveal: this.uniforms.uReveal,
      uPeak: this.uniforms.uPeak,
      uPixelRatio: this.uniforms.uPixelRatio,
      uProgress: this.uniforms.uProgress,
      uAccent: { value: accent },
    };

    this.geometry = this.buildGrid(SPACING[options.quality]);
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: POINTS_VERTEX,
      fragmentShader: POINTS_FRAGMENT,
      transparent: true,
      depthWrite: false,
    });
    this.materials.push(material);
    const points = new THREE.Points(this.geometry, material);
    points.frustumCulled = false;
    this.scene.add(points);

    // Curvas de nivel analíticas: el paisaje se vuelve mapa al llegar a la vista cenital.
    const seg = SEGMENTS[options.quality];
    this.contourGeometry = new THREE.PlaneGeometry(64, 57, seg[0], seg[1]);
    this.contourGeometry.rotateX(-Math.PI / 2);
    this.contourGeometry.translate(0, 0, -19.5);
    const contourMaterial = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: CONTOUR_VERTEX,
      fragmentShader: CONTOUR_FRAGMENT,
      transparent: true,
      depthWrite: false,
    });
    this.materials.push(contourMaterial);
    const contours = new THREE.Mesh(this.contourGeometry, contourMaterial);
    contours.frustumCulled = false;
    contours.renderOrder = 0;
    points.renderOrder = 1;
    this.scene.add(contours);

    this.beaconGeometry = new THREE.BufferGeometry();
    this.beaconGeometry.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0], 3));
    const beaconMaterial = new THREE.ShaderMaterial({
      uniforms: this.beaconUniforms,
      vertexShader: BEACON_VERTEX,
      fragmentShader: BEACON_FRAGMENT,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    this.materials.push(beaconMaterial);
    const beacon = new THREE.Points(this.beaconGeometry, beaconMaterial);
    beacon.frustumCulled = false;
    beacon.renderOrder = 2;
    this.scene.add(beacon);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    this.intersection = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.sync();
    });
    this.intersection.observe(canvas);
    document.addEventListener("visibilitychange", this.sync);
    canvas.addEventListener("webglcontextlost", this.onContextLost);

    this.resize();
    this.applyCamera();
    this.sync();
  }

  private buildGrid(spacing: number) {
    const xMin = -32;
    const xMax = 32;
    const zMin = -48;
    const zMax = 9;
    const cols = Math.floor((xMax - xMin) / spacing);
    const rows = Math.floor((zMax - zMin) / spacing);
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const rand = new Float32Array(count);
    let seed = 1337;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const jitter = spacing * 0.22;
        positions[i * 3] = xMin + c * spacing + (random() - 0.5) * jitter;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = zMin + r * spacing + (random() - 0.5) * jitter;
        rand[i] = random();
        i++;
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    return geometry;
  }

  /** Progreso del ascenso de cámara (0 horizonte → 1 vista cenital). */
  /** Modo claro/oscuro: puntos y curvas cambian de tinta sin reconstruir la escena. */
  setMode(mode: "light" | "dark") {
    (this.uniforms.uBase.value as THREE.Color).set(mode === "dark" ? "#8e9093" : "#6a6b6d");
    (this.uniforms.uLine.value as THREE.Color).set(mode === "dark" ? "#eceae4" : "#141416");
    if (!this.running) this.render();
  }

  setProgress(value: number) {
    this.progressTarget = Math.min(1, Math.max(0, value));
    if (this.options.reducedMotion) {
      this.progress = this.progressTarget;
      this.applyCamera();
      this.render();
    }
  }

  /** Coordenadas normalizadas del puntero (-1..1). */
  pointer(x: number, y: number, active: boolean) {
    this.mouseStrengthTarget = active ? 1 : 0;
    if (!active) return;
    this.raycaster.setFromCamera(new THREE.Vector2(x, y), this.camera);
    if (this.raycaster.ray.intersectPlane(this.ground, this.hit)) {
      this.mouseTarget.set(this.hit.x, this.hit.z);
    }
  }

  /** Hace crecer el relieve desde el frente hacia el horizonte. */
  reveal(duration = 2.4) {
    if (this.options.reducedMotion) return;
    this.revealDuration = duration;
    this.revealStart = this.time;
  }

  private sync = () => {
    const shouldRun = this.visible && document.visibilityState === "visible" && !this.disposed;
    if (this.options.reducedMotion) {
      if (shouldRun) this.render();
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
    this.time += dt;
    this.uniforms.uTime.value = this.time;

    if (this.revealStart >= 0) {
      const t = Math.min(1, (this.time - this.revealStart) / this.revealDuration);
      this.uniforms.uReveal.value = t;
      if (t >= 1) this.revealStart = -1;
    }

    const ease = 1 - Math.pow(0.001, dt);
    this.progress += (this.progressTarget - this.progress) * Math.min(1, ease * 2.2);
    const mouse = this.uniforms.uMouse.value as THREE.Vector2;
    mouse.lerp(this.mouseTarget, Math.min(1, ease * 1.6));
    this.uniforms.uMouseStrength.value += (this.mouseStrengthTarget - this.uniforms.uMouseStrength.value) * Math.min(1, ease);

    this.applyCamera();
    this.render();
    this.adaptive.tick(now);
    this.frame = requestAnimationFrame(this.loop);
  };

  private applyCamera() {
    const p = this.progress;
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const aspect = this.camera.aspect;
    // en pantallas verticales la cámara se aleja para conservar el encuadre
    const portrait = aspect < 1 ? Math.min(1.6, 1 / aspect) : 1;
    this.tmpPos.lerpVectors(this.poseA.position, this.poseB.position, e);
    this.tmpPos.y *= 1 + (portrait - 1) * 0.55 * e * e;
    this.tmpTarget.lerpVectors(this.poseA.target, this.poseB.target, e);
    this.camera.position.copy(this.tmpPos);
    this.camera.lookAt(this.tmpTarget);
    this.uniforms.uProgress.value = e;
    this.uniforms.uFogNear.value = 16 + e * 20;
    this.uniforms.uFogFar.value = 46 + e * 30;

    if (this.options.onView) {
      const dir = this.tmpTarget.clone().sub(this.tmpPos).normalize();
      const degrees = Math.round((Math.asin(-dir.y) * 180) / Math.PI);
      if (degrees !== this.lastDegrees) {
        this.lastDegrees = degrees;
        this.options.onView(degrees);
      }
    }
  }

  private resize() {
    const parent = this.canvas.parentElement ?? this.canvas;
    const width = parent.clientWidth;
    const height = parent.clientHeight;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // FOV vertical ligeramente mayor en vertical para que el horizonte respire
    this.camera.fov = width / height < 1 ? 52 : 38;
    this.camera.updateProjectionMatrix();
    this.applyCamera();
    this.render();
  }

  private render() {
    if (this.disposed) return;
    this.renderer.render(this.scene, this.camera);
  }

  private onContextLost = (event: Event) => {
    event.preventDefault();
    this.running = false;
    cancelAnimationFrame(this.frame);
  };

  dispose() {
    this.disposed = true;
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.intersection.disconnect();
    document.removeEventListener("visibilitychange", this.sync);
    this.canvas.removeEventListener("webglcontextlost", this.onContextLost);
    this.geometry.dispose();
    this.beaconGeometry.dispose();
    this.contourGeometry.dispose();
    this.materials.forEach((material) => material.dispose());
    this.renderer.dispose();
  }
}
