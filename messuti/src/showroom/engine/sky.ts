import * as THREE from "three";

/** Iluminación ambiental de las vistas. Las vistas exteriores corresponden a V3 "Vista A / B" (+ noche). */
export type SkyPreset = "day" | "dusk" | "night" | "golden";

export interface Preset {
  zenith: string;
  mid: string;
  horizon: string;
  ground: string;
  sunElevation: number;
  sunAzimuth: number;
  sunColor: string;
  sunIntensity: number;
  sunDisc: number;
  sunGlow: number;
  hemiSky: string;
  hemiGround: string;
  hemi: number;
  cloud: number;
  cloudLight: string;
  cloudShadow: string;
  stars: number;
  /** Intensidad de ventanas encendidas (fachada y contexto). */
  windows: number;
  street: number;
  exposure: number;
  env: number;
  fog: string;
  fogNear: number;
  fogFar: number;
}

export const PRESETS: Record<SkyPreset, Preset> = {
  day: {
    zenith: "#4f7db0", mid: "#8fb0cf", horizon: "#dfe6e6", ground: "#8d8b80",
    sunElevation: 48, sunAzimuth: 215, sunColor: "#fff4e4", sunIntensity: 2.8, sunDisc: 0.6, sunGlow: 0.25,
    hemiSky: "#cfe0f0", hemiGround: "#857d70", hemi: 0.95,
    cloud: 0.55, cloudLight: "#ffffff", cloudShadow: "#b4c0cc", stars: 0,
    windows: 0, street: 0, exposure: 0.92, env: 1.0, fog: "#d7dfe3", fogNear: 180, fogFar: 900,
  },
  dusk: {
    zenith: "#26304d", mid: "#8f6f86", horizon: "#f2a066", ground: "#3b3430",
    sunElevation: 3.5, sunAzimuth: 248, sunColor: "#ffb06e", sunIntensity: 1.6, sunDisc: 1.4, sunGlow: 1.0,
    hemiSky: "#a7a6c4", hemiGround: "#4a3a30", hemi: 0.42,
    cloud: 0.8, cloudLight: "#ffc28f", cloudShadow: "#5b4a61", stars: 0.15,
    windows: 1, street: 0.6, exposure: 1.0, env: 0.55, fog: "#a0807a", fogNear: 160, fogFar: 760,
  },
  night: {
    zenith: "#05070e", mid: "#0f1526", horizon: "#283149", ground: "#101114",
    sunElevation: 38, sunAzimuth: 120, sunColor: "#a9bbdc", sunIntensity: 0.32, sunDisc: 0.25, sunGlow: 0.12,
    hemiSky: "#5a6b8f", hemiGround: "#16140f", hemi: 0.16,
    cloud: 0.22, cloudLight: "#4a5470", cloudShadow: "#141a28", stars: 1,
    windows: 1.35, street: 1, exposure: 1.12, env: 0.22, fog: "#141a28", fogNear: 140, fogFar: 640,
  },
  golden: {
    zenith: "#5873a3", mid: "#c9a3a6", horizon: "#f6c99a", ground: "#7d6a5c",
    sunElevation: 9, sunAzimuth: 200, sunColor: "#ffd1a0", sunIntensity: 3.2, sunDisc: 1.1, sunGlow: 0.8,
    hemiSky: "#e9dccf", hemiGround: "#9b8a78", hemi: 0.9,
    cloud: 0.7, cloudLight: "#ffd9b8", cloudShadow: "#9a8aa2", stars: 0,
    windows: 0.2, street: 0, exposure: 0.95, env: 1, fog: "#e3c3a9", fogNear: 120, fogFar: 700,
  },
};

export const sunDirection = (p: Preset, out = new THREE.Vector3()) => {
  const el = THREE.MathUtils.degToRad(p.sunElevation);
  const az = THREE.MathUtils.degToRad(p.sunAzimuth);
  return out.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).normalize();
};

const vertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

const fragment = /* glsl */ `
varying vec3 vDir;
uniform vec3 uZenith; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uGround;
uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uSunDisc; uniform float uSunGlow;
uniform float uCloud; uniform vec3 uCloudLight; uniform vec3 uCloudShadow; uniform float uStars;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  float t = clamp(h, 0.0, 1.0);
  vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, t));
  col = mix(col, uZenith, smoothstep(0.18, 0.85, t));
  col = mix(col, uGround, smoothstep(0.0, -0.06, h));
  float s = max(dot(d, uSunDir), 0.0);
  col += uSunColor * (pow(s, 900.0) * 8.0 * uSunDisc + pow(s, 14.0) * 0.55 * uSunGlow + pow(s, 3.0) * 0.18 * uSunGlow);
  if (h > 0.0) {
    vec2 uv = d.xz / (h + 0.09);
    float c = fbm(uv * 0.9 + vec2(3.1, 1.7));
    float streak = fbm(vec2(uv.x * 0.35, uv.y * 2.2) + 7.0);
    c = smoothstep(0.52, 0.86, mix(c, streak, 0.45)) * uCloud * smoothstep(0.0, 0.12, h) * (1.0 - smoothstep(0.55, 0.95, h));
    vec3 cc = mix(uCloudShadow, uCloudLight, clamp(pow(s, 2.0) * 1.4 + 0.25, 0.0, 1.0));
    col = mix(col, cc, c);
    float st = step(0.9975, hash(floor(d.xz / (h + 0.3) * 260.0))) * uStars * smoothstep(0.1, 0.5, h);
    col += vec3(st) * 0.9;
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Sky {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.ShaderMaterial;

  constructor(radius = 1200) {
    this.material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: new THREE.Color() },
        uMid: { value: new THREE.Color() },
        uHorizon: { value: new THREE.Color() },
        uGround: { value: new THREE.Color() },
        uSunDir: { value: new THREE.Vector3(0, 1, 0) },
        uSunColor: { value: new THREE.Color() },
        uSunDisc: { value: 1 },
        uSunGlow: { value: 1 },
        uCloud: { value: 0.5 },
        uCloudLight: { value: new THREE.Color() },
        uCloudShadow: { value: new THREE.Color() },
        uStars: { value: 0 },
      },
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1;
  }

  apply(p: Preset) {
    const u = this.material.uniforms;
    (u.uZenith!.value as THREE.Color).set(p.zenith);
    (u.uMid!.value as THREE.Color).set(p.mid);
    (u.uHorizon!.value as THREE.Color).set(p.horizon);
    (u.uGround!.value as THREE.Color).set(p.ground);
    sunDirection(p, u.uSunDir!.value as THREE.Vector3);
    (u.uSunColor!.value as THREE.Color).set(p.sunColor);
    u.uSunDisc!.value = p.sunDisc;
    u.uSunGlow!.value = p.sunGlow;
    u.uCloud!.value = p.cloud;
    (u.uCloudLight!.value as THREE.Color).set(p.cloudLight);
    (u.uCloudShadow!.value as THREE.Color).set(p.cloudShadow);
    u.uStars!.value = p.stars;
  }

  /** Mapa de entorno (reflejos del vidrio) generado a partir del mismo cielo. */
  environment(renderer: THREE.WebGLRenderer): THREE.Texture {
    const scene = new THREE.Scene();
    const clone = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), this.material);
    scene.add(clone);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const tex = pmrem.fromScene(scene, 0.02, 0.1, 200).texture;
    pmrem.dispose();
    clone.geometry.dispose();
    return tex;
  }
}
