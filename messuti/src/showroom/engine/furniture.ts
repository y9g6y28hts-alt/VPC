import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Furniture } from "@/concept/model";
import type { InteriorMaterials } from "./materials";

/**
 * Mobiliario conceptual. Marco local: x = ancho, z = profundidad (respaldo hacia +z,
 * frente hacia −z), y = altura; origen en el centro de la huella, sobre el piso.
 */

type M = THREE.Material;

const geoCache = new Map<string, THREE.BufferGeometry>();
function rounded(w: number, h: number, d: number, r: number) {
  const key = `r${w.toFixed(3)}:${h.toFixed(3)}:${d.toFixed(3)}:${r}`;
  let g = geoCache.get(key);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2) * 0.999);
    geoCache.set(key, g);
  }
  return g;
}

function add(group: THREE.Group, geo: THREE.BufferGeometry, mat: M, x: number, y: number, z: number, ry = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  group.add(m);
  return m;
}
const box = (g: THREE.Group, w: number, h: number, d: number, mat: M, x: number, y: number, z: number) => add(g, new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z);
const rbox = (g: THREE.Group, w: number, h: number, d: number, r: number, mat: M, x: number, y: number, z: number) => add(g, rounded(w, h, d, r), mat, x, y + h / 2, z);
const cyl = (g: THREE.Group, rt: number, rb: number, h: number, mat: M, x: number, y: number, z: number, seg = 28) =>
  add(g, new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y + h / 2, z);

function legs(g: THREE.Group, w: number, d: number, h: number, mat: M, inset = 0.06, r = 0.018) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, r, r * 0.8, h, mat, sx * (w / 2 - inset), 0, sz * (d / 2 - inset), 8);
}

function chair(m: InteriorMaterials, upholstered: M) {
  const g = new THREE.Group();
  rbox(g, 0.46, 0.08, 0.46, 0.03, upholstered, 0, 0.42, 0);
  rbox(g, 0.44, 0.42, 0.06, 0.03, upholstered, 0, 0.48, 0.2);
  legs(g, 0.44, 0.44, 0.42, m.walnut, 0.04, 0.016);
  return g;
}

function stool(m: InteriorMaterials) {
  const g = new THREE.Group();
  cyl(g, 0.19, 0.19, 0.06, m.fabricSand, 0, 0.7, 0);
  cyl(g, 0.02, 0.02, 0.7, m.metalDark, 0, 0, 0, 8);
  cyl(g, 0.17, 0.17, 0.015, m.metalDark, 0, 0.0, 0, 20);
  return g;
}

export function buildFurniture(f: Furniture, m: InteriorMaterials): THREE.Group {
  const g = new THREE.Group();
  switch (f.type) {
    case "sofa": {
      const w = f.w ?? 2.3;
      const d = 0.95;
      rbox(g, w, 0.26, d, 0.06, m.fabricWhite, 0, 0.12, 0);
      rbox(g, w - 0.1, 0.44, 0.24, 0.1, m.fabricWhite, 0, 0.36, d / 2 - 0.14);
      for (const sx of [-1, 1]) rbox(g, 0.2, 0.5, d, 0.08, m.fabricWhite, sx * (w / 2 - 0.1), 0.12, 0);
      const seats = w > 2.2 ? 3 : 2;
      const sw = (w - 0.42) / seats;
      for (let i = 0; i < seats; i++) rbox(g, sw - 0.02, 0.14, d - 0.3, 0.06, m.fabricWhite, -w / 2 + 0.21 + sw * (i + 0.5), 0.38, -0.08);
      rbox(g, 0.42, 0.36, 0.14, 0.06, m.fabricAccent, -w / 2 + 0.45, 0.5, d / 2 - 0.33);
      rbox(g, 0.4, 0.34, 0.14, 0.06, m.fabricSand, w / 2 - 0.45, 0.5, d / 2 - 0.33);
      box(g, w - 0.2, 0.12, d - 0.2, m.metalDark, 0, 0, 0);
      break;
    }
    case "armchair": {
      const mat = f.variant === "accent" ? m.fabricOchre : m.fabricSand;
      rbox(g, 0.82, 0.4, 0.82, 0.16, mat, 0, 0.05, 0);
      rbox(g, 0.78, 0.42, 0.18, 0.09, mat, 0, 0.4, 0.3);
      for (const sx of [-1, 1]) rbox(g, 0.14, 0.26, 0.7, 0.07, mat, sx * 0.34, 0.4, 0.03);
      cyl(g, 0.3, 0.3, 0.05, m.walnut, 0, 0, 0, 24);
      break;
    }
    case "coffeeTable": {
      cyl(g, 0.55, 0.55, 0.05, m.travertine, 0, 0.32, 0, 40);
      cyl(g, 0.35, 0.38, 0.32, m.travertine, 0, 0, 0, 32);
      add(g, new THREE.TorusGeometry(0.08, 0.025, 10, 24), m.ceramic, 0.15, 0.4, -0.1).rotation.x = Math.PI / 2;
      rbox(g, 0.3, 0.05, 0.22, 0.01, m.lacquerDark, -0.18, 0.37, 0.12);
      break;
    }
    case "sideTable":
      cyl(g, 0.24, 0.24, 0.03, m.walnut, 0, 0.47, 0, 28);
      cyl(g, 0.03, 0.05, 0.47, m.metalDark, 0, 0, 0, 10);
      break;
    case "rug": {
      const geo = new THREE.BoxGeometry(f.w ?? 2.6, 0.012, f.d ?? 1.8);
      add(g, geo, f.variant === "light" ? m.rugLight : m.rugWarm, 0, 0.006, 0);
      break;
    }
    case "dining": {
      const w = f.w ?? 1.9;
      const d = 0.95;
      rbox(g, w, 0.045, d, 0.01, m.walnut, 0, 0.73, 0);
      for (const sx of [-1, 1]) {
        box(g, 0.08, 0.7, d - 0.3, m.walnut, sx * (w / 2 - 0.3), 0.03, 0);
        box(g, 0.1, 0.03, d - 0.2, m.walnut, sx * (w / 2 - 0.3), 0, 0);
      }
      const per = w >= 1.8 ? 3 : 2;
      for (let i = 0; i < per; i++) {
        const x = -w / 2 + (w / per) * (i + 0.5);
        const a = chair(m, m.fabricSand);
        a.position.set(x, 0, -d / 2 - 0.12);
        a.rotation.y = Math.PI;
        g.add(a);
        const b = chair(m, m.fabricSand);
        b.position.set(x, 0, d / 2 + 0.12);
        g.add(b);
      }
      cyl(g, 0.09, 0.06, 0.24, m.ceramic, 0, 0.775, 0, 18);
      add(g, new THREE.IcosahedronGeometry(0.11, 0), m.leaf, 0, 1.08, 0);
      // lámpara colgante
      cyl(g, 0.006, 0.006, 1.0, m.metalDark, 0, 1.75, 0, 6);
      add(g, new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m.lampShade, 0, 1.55, 0);
      break;
    }
    case "kitchenLine": {
      const w = f.w ?? 2;
      box(g, w, 0.86, 0.6, m.lacquer, 0, 0.04, 0);
      box(g, w, 0.04, 0.62, m.marble, 0, 0.9, -0.01);
      box(g, w, 0.6, 0.02, m.marble, 0, 0.94, 0.3);
      box(g, w, 0.72, 0.36, m.oak, 0, 1.56, 0.12);
      box(g, 0.56, 0.01, 0.42, m.metalDark, w * 0.18, 0.941, -0.02);
      box(g, 0.48, 0.02, 0.38, m.chrome, -w * 0.22, 0.93, -0.02);
      add(g, new THREE.TorusGeometry(0.12, 0.012, 8, 20, Math.PI), m.chrome, -w * 0.22, 0.95, 0.18).rotation.y = Math.PI / 2;
      for (let x = -w / 2 + 0.3; x < w / 2; x += 0.6) box(g, 0.004, 0.8, 0.005, m.lacquerDark, x, 0.06, -0.3);
      break;
    }
    case "island": {
      const w = f.w ?? 1.8;
      const d = f.d ?? 0.9;
      box(g, w - 0.1, 0.86, d - 0.12, m.oak, 0, 0, 0.04);
      box(g, w, 0.05, d, m.marble, 0, 0.86, 0);
      for (const sx of [-1, 1]) box(g, 0.05, 0.86, d, m.marble, sx * (w / 2 - 0.025), 0, 0);
      const n = Math.max(2, Math.floor(w / 0.6));
      for (let i = 0; i < n; i++) {
        const s = stool(m);
        s.position.set(-w / 2 + (w / n) * (i + 0.5), 0, -d / 2 - 0.36);
        g.add(s);
      }
      cyl(g, 0.14, 0.14, 0.05, m.walnut, w / 2 - 0.35, 0.91, 0.12, 24);
      break;
    }
    case "bed": {
      const w = f.w ?? 1.6;
      const L = 2.1;
      box(g, w + 0.06, 0.28, L, m.oak, 0, 0, 0);
      rbox(g, w, 0.24, L - 0.08, 0.05, m.linen, 0, 0.26, -0.02);
      rbox(g, w + 0.04, 0.06, L * 0.62, 0.03, m.fabricSand, 0, 0.47, -L * 0.17);
      rbox(g, w * 0.98, 0.05, 0.4, 0.02, m.fabricGraphite, 0, 0.5, -L * 0.42);
      const pillows = w > 1.5 ? 2 : 1;
      for (let i = 0; i < pillows; i++) rbox(g, w / pillows - 0.12, 0.14, 0.42, 0.07, m.fabricWhite, -w / 2 + (w / pillows) * (i + 0.5), 0.47, L / 2 - 0.3);
      rbox(g, 0.4, 0.3, 0.12, 0.05, m.fabricAccent, 0, 0.52, L / 2 - 0.5);
      rbox(g, w + 0.5, 1.15, 0.1, 0.04, m.fabricSand, 0, 0, L / 2 + 0.04);
      break;
    }
    case "nightstand":
      box(g, 0.5, 0.42, 0.4, m.walnut, 0, 0.08, 0);
      box(g, 0.46, 0.08, 0.36, m.metalDark, 0, 0, 0);
      cyl(g, 0.06, 0.08, 0.28, m.ceramic, 0.08, 0.5, 0.06, 18);
      cyl(g, 0.14, 0.17, 0.18, m.lampShade, 0.08, 0.76, 0.06, 24);
      rbox(g, 0.18, 0.03, 0.24, 0.01, m.fabricAccent, -0.1, 0.5, -0.05);
      break;
    case "wardrobe": {
      const w = f.w ?? 1.8;
      box(g, w, 2.4, 0.6, m.lacquer, 0, 0, 0);
      for (let x = -w / 2 + 0.6; x < w / 2 - 0.05; x += 0.6) box(g, 0.006, 2.3, 0.004, m.metalDark, x, 0.05, -0.302);
      break;
    }
    case "desk": {
      const w = f.w ?? 1.2;
      box(g, w, 0.035, 0.55, m.walnut, 0, 0.74, 0);
      legs(g, w, 0.55, 0.74, m.metalDark, 0.04, 0.012);
      const c = chair(m, m.fabricGraphite);
      c.position.set(0, 0, -0.45);
      c.rotation.y = Math.PI;
      g.add(c);
      cyl(g, 0.1, 0.12, 0.04, m.metalDark, w / 2 - 0.2, 0.775, 0.12, 16);
      cyl(g, 0.008, 0.008, 0.42, m.metalDark, w / 2 - 0.2, 0.8, 0.12, 6);
      cyl(g, 0.09, 0.12, 0.12, m.lampShade, w / 2 - 0.2, 1.2, 0.12, 20);
      break;
    }
    case "console": {
      const w = f.w ?? 1.1;
      box(g, w, 0.04, 0.35, m.walnut, 0, 0.78, 0);
      for (const sx of [-1, 1]) box(g, 0.04, 0.78, 0.35, m.walnut, sx * (w / 2 - 0.02), 0, 0);
      cyl(g, 0.08, 0.05, 0.32, m.ceramic, -w / 4, 0.82, 0, 18);
      add(g, new THREE.TorusGeometry(0.12, 0.012, 8, 24), m.brass, 0.1, 1.0, 0.15);
      break;
    }
    case "toilet":
      rbox(g, 0.36, 0.32, 0.54, 0.14, m.ceramic, 0, 0.12, -0.02);
      box(g, 0.5, 1.1, 0.1, m.wallBath, 0, 0, 0.24);
      break;
    case "vanity": {
      const w = f.w ?? 1;
      box(g, w, 0.38, 0.48, m.walnut, 0, 0.46, 0);
      box(g, w, 0.04, 0.5, m.travertine, 0, 0.84, 0);
      rbox(g, 0.42, 0.12, 0.34, 0.05, m.ceramic, -w / 2 + 0.32, 0.88, -0.02);
      box(g, w * 0.92, 0.85, 0.02, m.mirror, 0, 1.05, 0.24);
      box(g, w * 0.6, 0.03, 0.05, m.brass, 0, 1.95, 0.22);
      break;
    }
    case "shower": {
      const w = f.w ?? 1.1;
      const d = f.d ?? 1;
      box(g, w, 0.04, d, m.floorStone, 0, 0, 0);
      box(g, 0.012, 2.05, d, m.glass, -w / 2 + 0.01, 0.04, 0);
      cyl(g, 0.012, 0.012, 2.1, m.chrome, w / 2 - 0.12, 0, d / 2 - 0.12, 8);
      cyl(g, 0.11, 0.11, 0.015, m.chrome, w / 2 - 0.24, 2.05, d / 2 - 0.24, 20);
      break;
    }
    case "bathtub": {
      const w = f.w ?? 1.7;
      const d = f.d ?? 0.75;
      rbox(g, w, 0.56, d, 0.12, m.ceramic, 0, 0, 0);
      rbox(g, w - 0.16, 0.05, d - 0.16, 0.06, m.mirror, 0, 0.5, 0);
      break;
    }
    case "plant": {
      cyl(g, 0.2, 0.15, 0.42, m.pot, 0, 0, 0, 20);
      cyl(g, 0.18, 0.18, 0.02, m.soil, 0, 0.4, 0, 20);
      const leaves = [
        [0, 0.95, 0, 0.32],
        [0.14, 1.25, 0.05, 0.26],
        [-0.12, 1.4, -0.06, 0.24],
        [0.05, 1.65, 0.02, 0.2],
      ];
      leaves.forEach(([x, y, z, r], i) => add(g, new THREE.IcosahedronGeometry(r!, 1), i % 2 ? m.leafDark : m.leaf, x!, y!, z!));
      cyl(g, 0.015, 0.02, 1.2, m.walnut, 0, 0.4, 0, 6);
      break;
    }
    case "floorLamp":
      cyl(g, 0.16, 0.16, 0.02, m.metalDark, 0, 0, 0, 20);
      cyl(g, 0.012, 0.012, 1.45, m.metalDark, 0, 0.02, 0, 8);
      cyl(g, 0.17, 0.22, 0.28, m.lampShade, 0, 1.42, 0, 24);
      break;
    case "lounger": {
      rbox(g, 0.66, 0.1, 0.72, 0.03, m.oak, 0, 0.3, 0);
      rbox(g, 0.62, 0.12, 0.62, 0.05, m.fabricWhite, 0, 0.4, -0.02);
      const back = rbox(g, 0.62, 0.55, 0.1, 0.05, m.fabricWhite, 0, 0.42, 0.3);
      back.rotation.x = -0.25;
      legs(g, 0.64, 0.68, 0.3, m.oak, 0.05, 0.02);
      break;
    }
    case "planter": {
      const w = f.w ?? 1;
      box(g, w, 0.55, 0.42, m.travertine, 0, 0, 0);
      for (let i = 0; i < 4; i++) add(g, new THREE.IcosahedronGeometry(0.2 + (i % 2) * 0.06, 1), i % 2 ? m.leafDark : m.leaf, -w / 2 + 0.15 + i * (w - 0.3) / 3, 0.68 + (i % 2) * 0.08, 0);
      break;
    }
    case "art": {
      const wide = f.variant === "bed";
      const w = wide ? 1.5 : 0.9;
      const h = wide ? 0.85 : 1.15;
      box(g, w + 0.04, h + 0.04, 0.03, m.metalDark, 0, wide ? 1.3 : 1.05, -0.02);
      const canvasMesh = add(g, new THREE.PlaneGeometry(w, h), m.art(f.variant ?? "living"), 0, (wide ? 1.3 : 1.05) + h / 2 + 0.02, -0.037);
      canvasMesh.rotation.y = Math.PI;
      // El marco local tiene el respaldo sobre la línea de muro: se separa del paramento.
      for (const child of g.children) child.position.z -= 0.11;
      break;
    }
  }
  g.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const transparent = (mesh.material as THREE.Material).transparent;
    mesh.castShadow = !transparent;
    mesh.receiveShadow = true;
  });
  return g;
}
