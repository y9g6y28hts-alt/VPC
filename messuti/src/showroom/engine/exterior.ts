import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CORE, PLATE, TOWER, applyAffine, levelElevation, unitSlots } from "@/concept/model";
import type { Preset } from "./sky";
import { asphalt, contextWindows, facadeStone, lawn, litInterior, pavers, rng } from "./textures";

/**
 * Torre CONCEPTUAL construida desde la planta tipo del modelo de demostración,
 * con su entorno genérico. No representa la arquitectura de MESSUTI ONE.
 */

type Span = [number, number];
type Edge = "n" | "s" | "e" | "w";

const SET_BACK = 0.16; // vidrio retirado del borde de losa
const LEVELS = TOWER.residentialLevels;
export const TOWER_TOP = levelElevation(LEVELS + 1);

function unionSpans(sp: Span[]): Span[] {
  const s = [...sp].sort((a, b) => a[0] - b[0]);
  const out: Span[] = [];
  for (const [a, b] of s) {
    const l = out[out.length - 1];
    if (l && a <= l[1] + 1e-3) l[1] = Math.max(l[1], b);
    else out.push([a, b]);
  }
  return out;
}
function complement(total: Span, holes: Span[]): Span[] {
  const out: Span[] = [];
  let cur = total[0];
  for (const [a, b] of unionSpans(holes)) {
    if (a > cur + 1e-3) out.push([cur, a]);
    cur = Math.max(cur, b);
  }
  if (total[1] > cur + 1e-3) out.push([cur, total[1]]);
  return out;
}

/** Vidriados de fachada de la planta tipo, por borde del edificio. */
function facadeGlazing(): Record<Edge, Span[]> {
  const out: Record<Edge, Span[]> = { n: [], s: [], e: [], w: [] };
  for (const slot of unitSlots) {
    for (const g of slot.typology.glazing) {
      const a = g.axis === "h" ? applyAffine(slot.transform, g.from, g.at) : applyAffine(slot.transform, g.at, g.from);
      const b = g.axis === "h" ? applyAffine(slot.transform, g.to, g.at) : applyAffine(slot.transform, g.at, g.to);
      if (Math.abs(a.y - PLATE.y0) < 1e-3) out.n.push([Math.min(a.x, b.x), Math.max(a.x, b.x)]);
      else if (Math.abs(a.y - PLATE.y1) < 1e-3) out.s.push([Math.min(a.x, b.x), Math.max(a.x, b.x)]);
      else if (Math.abs(a.x - PLATE.x0) < 1e-3) out.w.push([Math.min(a.y, b.y), Math.max(a.y, b.y)]);
      else if (Math.abs(a.x - PLATE.x1) < 1e-3) out.e.push([Math.min(a.y, b.y), Math.max(a.y, b.y)]);
    }
  }
  // remates del corredor
  out.e.push([-0.9, 0.9]);
  out.w.push([-0.9, 0.9]);
  return out;
}

function balconyRects() {
  return unitSlots.flatMap((slot) => {
    const b = slot.typology.rooms.find((r) => r.kind === "balcony");
    if (!b) return [];
    const p = applyAffine(slot.transform, b.rect.x0, b.rect.y0);
    const q = applyAffine(slot.transform, b.rect.x1, b.rect.y1);
    return [{ x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), y0: Math.min(p.y, q.y), y1: Math.max(p.y, q.y), north: Math.min(p.y, q.y) < 0 }];
  });
}

/** Caja con UV en metros. */
function mbox(w: number, h: number, d: number, x: number, y: number, z: number) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const n = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    const su = ax > 0.5 ? d : w;
    const sv = ay > 0.5 ? d : h;
    uv.setXY(i, uv.getX(i) * su * 0.25, uv.getY(i) * sv * 0.25);
  }
  g.translate(x, y, z);
  return g;
}

/** Paño vidriado orientado según el borde, con UV 0–1 (para la emisiva del interior). */
function pane(edge: Edge, a: number, b: number, y0: number, y1: number, flip: boolean) {
  const len = b - a;
  const g = new THREE.PlaneGeometry(len, y1 - y0);
  if (flip) {
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  }
  const mid = (a + b) / 2;
  const ym = (y0 + y1) / 2;
  if (edge === "n") g.rotateY(Math.PI).translate(mid, ym, PLATE.y0 + SET_BACK);
  if (edge === "s") g.translate(mid, ym, PLATE.y1 - SET_BACK);
  if (edge === "e") g.rotateY(Math.PI / 2).translate(PLATE.x1 - SET_BACK, ym, mid);
  if (edge === "w") g.rotateY(-Math.PI / 2).translate(PLATE.x0 + SET_BACK, ym, mid);
  return g;
}

function edgeBox(edge: Edge, a: number, b: number, y0: number, y1: number, depth: number, inset: number) {
  const len = b - a;
  const mid = (a + b) / 2;
  const h = y1 - y0;
  const ym = (y0 + y1) / 2;
  if (edge === "n") return mbox(len, h, depth, mid, ym, PLATE.y0 + inset);
  if (edge === "s") return mbox(len, h, depth, mid, ym, PLATE.y1 - inset);
  if (edge === "e") return mbox(depth, h, len, PLATE.x1 - inset, ym, mid);
  return mbox(depth, h, len, PLATE.x0 + inset, ym, mid);
}

export class ExteriorWorld {
  readonly group = new THREE.Group();
  readonly tower = new THREE.Group();
  readonly levelBoxes: THREE.Mesh[] = [];
  readonly sun = new THREE.DirectionalLight("#ffffff", 2);
  readonly hemi = new THREE.HemisphereLight("#ffffff", "#444444", 1);

  private glassLitDusk: THREE.MeshStandardMaterial;
  private glassLitNight: THREE.MeshStandardMaterial;
  private glassDark: THREE.MeshStandardMaterial;
  private lobbyGlass: THREE.MeshStandardMaterial;
  private ctxMat: THREE.MeshStandardMaterial;
  private streetLamp: THREE.MeshStandardMaterial;
  private ledMat = new THREE.MeshStandardMaterial({ color: "#f1e6d4", emissive: new THREE.Color("#ffcf94"), emissiveIntensity: 0 });
  private groundMat: THREE.MeshStandardMaterial;
  private highlight: THREE.Mesh;
  private highlightEdges: THREE.LineSegments;
  private hover: THREE.Mesh;
  private hoverEdges: THREE.LineSegments;
  private highlightMat: THREE.MeshBasicMaterial;
  private hoverMat: THREE.MeshBasicMaterial;

  constructor(opts: { quality: "high" | "low"; accent: string }) {
    const glassBase = { color: new THREE.Color("#93a4ae"), roughness: 0.06, metalness: 0.86, envMapIntensity: 1.55 } as const;
    this.glassDark = new THREE.MeshStandardMaterial({ ...glassBase });
    this.glassLitDusk = new THREE.MeshStandardMaterial({ ...glassBase, emissive: new THREE.Color("#ffffff"), emissiveMap: litInterior(3), emissiveIntensity: 0 });
    this.glassLitNight = new THREE.MeshStandardMaterial({ ...glassBase, emissive: new THREE.Color("#ffffff"), emissiveMap: litInterior(8), emissiveIntensity: 0 });
    this.lobbyGlass = new THREE.MeshStandardMaterial({ ...glassBase, metalness: 0.7, emissive: new THREE.Color("#ffd9a8"), emissiveMap: litInterior(5), emissiveIntensity: 0 });
    this.ctxMat = new THREE.MeshStandardMaterial({ color: "#c9c3b8", roughness: 0.9, emissive: new THREE.Color("#ffffff"), emissiveMap: contextWindows(), emissiveIntensity: 0 });
    this.streetLamp = new THREE.MeshStandardMaterial({ color: "#d8d2c4", emissive: new THREE.Color("#ffcf8a"), emissiveIntensity: 0 });
    this.groundMat = new THREE.MeshStandardMaterial({ color: "#6f6b5c", roughness: 1 });
    this.highlightMat = new THREE.MeshBasicMaterial({ color: opts.accent, transparent: true, opacity: 0.42, depthWrite: false });
    this.hoverMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.22, depthWrite: false });

    this.buildTower();
    this.buildSite(opts.quality);
    this.buildContext(opts.quality);

    const hl = new THREE.BoxGeometry(PLATE.x1 - PLATE.x0 + 1.0, TOWER.floorHeight - 0.1, PLATE.y1 - PLATE.y0 + 1.0);
    this.highlight = new THREE.Mesh(hl, this.highlightMat);
    this.highlightEdges = new THREE.LineSegments(new THREE.EdgesGeometry(hl), new THREE.LineBasicMaterial({ color: opts.accent }));
    this.hover = new THREE.Mesh(hl, this.hoverMat);
    this.hoverEdges = new THREE.LineSegments(new THREE.EdgesGeometry(hl), new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8 }));
    for (const o of [this.highlight, this.highlightEdges, this.hover, this.hoverEdges]) {
      o.visible = false;
      o.renderOrder = 5;
      this.tower.add(o);
    }

    this.sun.castShadow = true;
    const size = opts.quality === "high" ? 2048 : 1024;
    this.sun.shadow.mapSize.set(size, size);
    const cam = this.sun.shadow.camera;
    cam.left = -60;
    cam.right = 60;
    cam.top = 75;
    cam.bottom = -40;
    cam.near = 1;
    cam.far = 400;
    this.sun.shadow.bias = -0.0003;
    this.sun.shadow.normalBias = 0.04;
    this.group.add(this.sun, this.sun.target, this.hemi, this.tower);
  }

  /* ---------------------------------------------------------------- torre */

  private buildTower() {
    const slabs: THREE.BufferGeometry[] = [];
    const stone: THREE.BufferGeometry[] = [];
    const dark: THREE.BufferGeometry[] = [];
    const litA: THREE.BufferGeometry[] = [];
    const litB: THREE.BufferGeometry[] = [];
    const lobby: THREE.BufferGeometry[] = [];
    const frames: THREE.BufferGeometry[] = [];
    const rails: THREE.BufferGeometry[] = [];
    const leds: THREE.BufferGeometry[] = [];
    const r = rng(19);
    const glazing = facadeGlazing();
    const balconies = balconyRects();
    const W = PLATE.x1 - PLATE.x0;
    const D = PLATE.y1 - PLATE.y0;
    const edges: [Edge, Span][] = [
      ["n", [PLATE.x0, PLATE.x1]],
      ["s", [PLATE.x0, PLATE.x1]],
      ["e", [PLATE.y0, PLATE.y1]],
      ["w", [PLATE.y0, PLATE.y1]],
    ];

    // Planta baja: hall vidriado retirado, columnas en el borde de losa
    const gh = TOWER.groundHeight;
    const inset = 1.6;
    for (const [edge, total] of edges) {
      const a = total[0] + inset;
      const b = total[1] - inset;
      const n = Math.round((b - a) / 2.2);
      for (let i = 0; i < n; i++) {
        const p0 = a + ((b - a) / n) * i;
        const p1 = p0 + (b - a) / n;
        const g = pane(edge, p0, p1, 0.15, gh - TOWER.slab, false);
        const off = edge === "n" ? [0, 0, inset - SET_BACK] : edge === "s" ? [0, 0, -(inset - SET_BACK)] : edge === "e" ? [-(inset - SET_BACK), 0, 0] : [inset - SET_BACK, 0, 0];
        g.translate(off[0]!, off[1]!, off[2]!);
        lobby.push(g);
        frames.push(edgeBox(edge, p0 - 0.03, p0 + 0.03, 0.15, gh - TOWER.slab, 0.12, inset));
      }
      const cols = Math.round((total[1] - total[0]) / 6.5);
      for (let i = 0; i <= cols; i++) {
        const p = total[0] + 0.3 + ((total[1] - total[0] - 0.6) / cols) * i;
        stone.push(edgeBox(edge, p - 0.3, p + 0.3, 0, gh - TOWER.slab, 0.6, 0.3));
      }
    }
    // núcleo visible en planta baja
    stone.push(mbox(CORE.x1 - CORE.x0, gh, CORE.y1 - CORE.y0 - inset, (CORE.x0 + CORE.x1) / 2, gh / 2, (CORE.y0 + inset + CORE.y1) / 2));
    // basamento y marquesina de acceso (lado sur)
    slabs.push(mbox(W + 4, 0.15, D + 4, 0, 0.075, 0));
    slabs.push(mbox(12, 0.35, 6, 0, gh - 0.6, PLATE.y1 + 2.4));

    for (let level = 1; level <= LEVELS + 1; level++) {
      const e = levelElevation(level);
      // losa con su borde y los balcones
      // losa con alero perimetral (protección solar) y tira de luz cálida en su borde inferior
      slabs.push(mbox(W + 1.4, TOWER.slab, D + 1.4, 0, e - TOWER.slab / 2, 0));
      for (const [edge, total] of edges) leds.push(edgeBox(edge, total[0] - 0.7, total[1] + 0.7, e - TOWER.slab - 0.025, e - TOWER.slab, 0.05, -0.62));
      if (level > LEVELS) break;
      for (const b of balconies) slabs.push(mbox(b.x1 - b.x0, TOWER.slab, b.y1 - b.y0, (b.x0 + b.x1) / 2, e - TOWER.slab / 2, (b.y0 + b.y1) / 2));
      const y0 = e;
      const y1 = e + TOWER.floorHeight - TOWER.slab;
      for (const [edge, total] of edges) {
        const glass = unionSpans(glazing[edge]);
        for (const [a, b] of glass) {
          const n = Math.max(1, Math.round((b - a) / 1.5));
          for (let i = 0; i < n; i++) {
            const p0 = a + ((b - a) / n) * i;
            const p1 = p0 + (b - a) / n;
            const v = r();
            const g = pane(edge, p0, p1, y0, y1, r() > 0.5);
            (v < 0.34 ? litA : v < 0.62 ? litB : dark).push(g);
            frames.push(edgeBox(edge, p0 - 0.035, p0 + 0.035, y0, y1, 0.14, SET_BACK));
          }
          frames.push(edgeBox(edge, b - 0.035, b + 0.035, y0, y1, 0.14, SET_BACK));
        }
        for (const [a, b] of complement(total, glass)) stone.push(edgeBox(edge, a, b, y0, y1, 0.3, 0.15));
      }
      // barandas de vidrio de los balcones
      for (const b of balconies) {
        const outer = b.north ? b.y0 : b.y1;
        rails.push(mbox(b.x1 - b.x0, 1.05, 0.03, (b.x0 + b.x1) / 2, e + 0.52, outer));
        frames.push(mbox(b.x1 - b.x0, 0.05, 0.07, (b.x0 + b.x1) / 2, e + 1.07, outer));
        for (const x of [b.x0, b.x1]) {
          const zc = (outer + (b.north ? PLATE.y0 : PLATE.y1)) / 2;
          rails.push(mbox(0.03, 1.05, Math.abs(outer - (b.north ? PLATE.y0 : PLATE.y1)), x, e + 0.52, zc));
        }
      }
    }
    // espina del núcleo (fachada norte) y aleta del muro medianero sur, hasta la cubierta
    const top = TOWER_TOP;
    stone.push(mbox(CORE.x1 - CORE.x0 + 0.4, top + 3.2 - gh, 0.9, 0, (gh + top + 3.2) / 2, PLATE.y0 - 0.1));
    stone.push(mbox(0.55, top - gh, 1.2, 0, (gh + top) / 2, PLATE.y1 + 0.1));
    // cubierta: pretil y sala de máquinas
    for (const [edge, total] of edges) stone.push(edgeBox(edge, total[0], total[1], top, top + TOWER.parapet, 0.3, 0.15));
    stone.push(mbox(8.5, 3.6, 7.5, 0, top + 1.8, -5.2));
    // corona: marco abierto sobre la cubierta, prolongación de los aleros
    const ch = 4.2;
    const cw = W + 1.4;
    const cd = D + 1.4;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) slabs.push(mbox(0.45, ch, 0.45, sx * (cw / 2 - 0.22), top + ch / 2, sz * (cd / 2 - 0.22)));
    slabs.push(mbox(cw, 0.4, 0.45, 0, top + ch - 0.2, -cd / 2 + 0.22));
    slabs.push(mbox(cw, 0.4, 0.45, 0, top + ch - 0.2, cd / 2 - 0.22));
    slabs.push(mbox(0.45, 0.4, cd, -cw / 2 + 0.22, top + ch - 0.2, 0));
    slabs.push(mbox(0.45, 0.4, cd, cw / 2 - 0.22, top + ch - 0.2, 0));
    for (let x = -cw / 2 + 2.2; x < cw / 2 - 1; x += 2.2) slabs.push(mbox(0.16, 0.3, cd, x, top + ch - 0.15, 0));
    for (const [edge, total] of edges) leds.push(edgeBox(edge, total[0] - 0.7, total[1] + 0.7, top + ch - 0.43, top + ch - 0.4, 0.3, -0.5));
    frames.push(mbox(5, 1.2, 3, 6, top + 0.6, 3));

    const add = (geos: THREE.BufferGeometry[], mat: THREE.Material, cast = true) => {
      if (!geos.length) return;
      const merged = mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g)), false)!;
      for (const g of geos) g.dispose();
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      this.tower.add(mesh);
    };
    const stoneMat = new THREE.MeshStandardMaterial({ map: facadeStone(), roughness: 0.75, color: "#f2ede4" });
    const slabMat = new THREE.MeshStandardMaterial({ color: "#efebe3", roughness: 0.6 });
    const frameMat = new THREE.MeshStandardMaterial({ color: "#2f2a25", roughness: 0.4, metalness: 0.7 });
    const railMat = new THREE.MeshStandardMaterial({ color: "#a9bcc4", roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.35, depthWrite: false });
    add(slabs, slabMat);
    add(stone, stoneMat);
    add(dark, this.glassDark, false);
    add(litA, this.glassLitDusk, false);
    add(litB, this.glassLitNight, false);
    add(lobby, this.lobbyGlass, false);
    add(frames, frameMat);
    add(rails, railMat, false);
    add(leds, this.ledMat, false);

    // Volúmenes invisibles para seleccionar niveles (PB + residenciales)
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    for (let level = 0; level <= LEVELS; level++) {
      const h = level === 0 ? TOWER.groundHeight : TOWER.floorHeight;
      const box = new THREE.Mesh(new THREE.BoxGeometry(W + 1.2, h, D + 1.2), hitMat);
      box.position.y = levelElevation(level) + h / 2;
      box.userData.level = level;
      this.levelBoxes.push(box);
      this.tower.add(box);
    }
  }

  /* ---------------------------------------------------------------- sitio y contexto (genéricos) */

  private buildSite(quality: "high" | "low") {
    const ground = new THREE.Mesh(new THREE.CircleGeometry(1400, 64), this.groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    this.group.add(ground);

    const plazaTex = pavers().clone();
    plazaTex.needsUpdate = true;
    plazaTex.repeat.set(14, 12);
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(70, 0.12, 60), new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.85 }));
    plaza.position.set(0, 0.0, 4);
    plaza.receiveShadow = true;
    this.group.add(plaza);

    const lawnTex = lawn().clone();
    lawnTex.needsUpdate = true;
    lawnTex.repeat.set(8, 4);
    const lawnMat = new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 1 });
    for (const [x, z, w, d] of [
      [-24, 22, 18, 12],
      [24, 22, 18, 12],
      [-26, -14, 14, 26],
      [26, -14, 14, 26],
    ] as const) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), lawnMat);
      p.position.set(x, 0.02, z);
      p.receiveShadow = true;
      this.group.add(p);
    }

    const roadTex = asphalt();
    const roadMat = (rx: number, ry: number) => {
      const t = roadTex.clone();
      t.needsUpdate = true;
      t.repeat.set(rx, ry);
      return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
    };
    const roadS = new THREE.Mesh(new THREE.PlaneGeometry(900, 14), roadMat(1, 70));
    roadS.material.map!.rotation = Math.PI / 2;
    roadS.rotation.x = -Math.PI / 2;
    roadS.position.set(0, 0.03, 44);
    const roadW = new THREE.Mesh(new THREE.PlaneGeometry(14, 900), roadMat(1, 70));
    roadW.rotation.x = -Math.PI / 2;
    roadW.position.set(-46, 0.031, 0);
    for (const road of [roadS, roadW]) {
      road.receiveShadow = true;
      this.group.add(road);
    }

    // Árboles (instanciados)
    const trunk = new THREE.CylinderGeometry(0.12, 0.18, 3, 6);
    trunk.translate(0, 1.5, 0);
    const crown = new THREE.IcosahedronGeometry(2.2, 1);
    crown.translate(0, 4.4, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#4a3b2e", roughness: 1 });
    const crownMat = new THREE.MeshStandardMaterial({ color: "#4c5e3a", roughness: 0.9, flatShading: true });
    const pos: [number, number, number][] = [];
    const rr = rng(33);
    for (let x = -230; x <= 230; x += 11) {
      pos.push([x + rr() * 2, 36.5, 0.8 + rr() * 0.4], [x + rr() * 2, 51.5, 0.8 + rr() * 0.4]);
    }
    for (let z = -230; z <= 230; z += 11) pos.push([-38.5, z + rr() * 2, 0.8 + rr() * 0.4], [-53.5, z + rr() * 2, 0.8 + rr() * 0.4]);
    for (const [x, z] of [
      [-30, 20], [-20, 26], [30, 20], [20, 26], [-32, -6], [-30, -22], [32, -6], [30, -22], [-18, -30], [18, -30],
    ] as const)
      pos.push([x, z, 1 + rr() * 0.3]);
    const filtered = pos.filter(([x, z]) => quality === "high" || Math.hypot(x, z) < 140);
    const m4 = new THREE.Matrix4();
    const tI = new THREE.InstancedMesh(trunk, trunkMat, filtered.length);
    const cI = new THREE.InstancedMesh(crown, crownMat, filtered.length);
    filtered.forEach(([x, z, s], i) => {
      m4.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rr() * 6, 0)), new THREE.Vector3(s, s * (0.9 + rr() * 0.3), s));
      tI.setMatrixAt(i, m4);
      cI.setMatrixAt(i, m4);
    });
    for (const im of [tI, cI]) {
      im.castShadow = true;
      im.receiveShadow = true;
      this.group.add(im);
    }

    // Luminarias de calle
    const lampGeo = new THREE.SphereGeometry(0.28, 10, 6);
    lampGeo.translate(0, 6, 0);
    const poleGeo = new THREE.CylinderGeometry(0.06, 0.08, 6, 6);
    poleGeo.translate(0, 3, 0);
    const lampPos: [number, number][] = [];
    for (let x = -220; x <= 220; x += 22) lampPos.push([x, 37.5], [x + 11, 50.5]);
    for (let z = -220; z <= 220; z += 22) lampPos.push([-39.5, z], [-52.5, z + 11]);
    const lI = new THREE.InstancedMesh(lampGeo, this.streetLamp, lampPos.length);
    const pI = new THREE.InstancedMesh(poleGeo, new THREE.MeshStandardMaterial({ color: "#2b2b2b", roughness: 0.6 }), lampPos.length);
    lampPos.forEach(([x, z], i) => {
      m4.makeTranslation(x, 0, z);
      lI.setMatrixAt(i, m4);
      pI.setMatrixAt(i, m4);
    });
    this.group.add(lI, pI);
  }

  private buildContext(quality: "high" | "low") {
    // Edificios genéricos de contexto. NO representan el entorno real de MESSUTI ONE.
    const variants: [number, number, number][] = [
      [14, 7, 12],
      [18, 10, 14],
      [22, 5, 16],
      [10, 9, 18],
      [12, 16, 12],
      [16, 24, 15],
    ];
    const r = rng(7);
    const buckets = variants.map(() => [] as THREE.Matrix4[]);
    const step = 34;
    const range = quality === "high" ? 7 : 5;
    for (let gx = -range; gx <= range; gx++)
      for (let gz = -range; gz <= range; gz++) {
        const x = gx * step + (r() - 0.5) * 8;
        const z = gz * step + (r() - 0.5) * 8;
        if (Math.abs(x) < 84 && z > -78 && z < 70) continue;
        if (Math.abs(z - 44) < 16 || Math.abs(x + 46) < 16) continue;
        // corredor visual de la toma principal (desde el sudeste): sin edificios de contexto
        const ang = Math.atan2(x, z);
        if (ang > 0.12 && ang < 1.08 && Math.hypot(x, z) < 330) continue;
        if (r() < 0.22) continue;
        const far = Math.hypot(x, z) / (step * range);
        const vi = Math.min(variants.length - 1, Math.floor(r() * (far < 0.45 ? 4 : variants.length)));
        const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (Math.floor(r() * 4) * Math.PI) / 2, 0)), new THREE.Vector3(1, 1, 1));
        buckets[vi]!.push(m);
      }
    variants.forEach(([w, h, d], i) => {
      const list = buckets[i]!;
      if (!list.length) return;
      const g = new THREE.BoxGeometry(w, h, d);
      g.translate(0, h / 2, 0);
      const uv = g.attributes.uv as THREE.BufferAttribute;
      const n = g.attributes.normal as THREE.BufferAttribute;
      for (let k = 0; k < uv.count; k++) {
        if (Math.abs(n.getY(k)) > 0.5) uv.setXY(k, 0, 0);
        else uv.setXY(k, uv.getX(k) * (Math.abs(n.getX(k)) > 0.5 ? d : w) / 16, uv.getY(k) * h / 16);
      }
      const im = new THREE.InstancedMesh(g, this.ctxMat, list.length);
      list.forEach((m, k) => im.setMatrixAt(k, m));
      im.castShadow = true;
      im.receiveShadow = true;
      this.group.add(im);
    });
  }

  /* ---------------------------------------------------------------- API */

  applyPreset(p: Preset, sunDir: THREE.Vector3) {
    this.sun.color.set(p.sunColor);
    this.sun.intensity = p.sunIntensity;
    this.sun.position.copy(sunDir).multiplyScalar(180);
    this.sun.target.position.set(0, 20, 0);
    this.hemi.color.set(p.hemiSky);
    this.hemi.groundColor.set(p.hemiGround);
    this.hemi.intensity = p.hemi;
    const night = p.windows > 1.1 ? 1 : 0;
    this.glassLitDusk.emissiveIntensity = p.windows * 1.1;
    this.glassLitNight.emissiveIntensity = night * p.windows;
    this.lobbyGlass.emissiveIntensity = p.windows > 0 ? 0.6 + p.windows * 0.5 : 0;
    this.ctxMat.emissiveIntensity = p.windows * 0.42;
    this.ctxMat.color.set(p.windows > 1.1 ? "#3a3a3e" : p.windows > 0.5 ? "#8c8580" : "#d3cdc2");
    this.streetLamp.emissiveIntensity = p.street * 2.5;
    this.ledMat.emissiveIntensity = p.windows * 1.6;
    this.groundMat.color.set(p.windows > 1.1 ? "#1c1c1a" : p.windows > 0.5 ? "#4a4540" : "#7c7867");
  }

  setLevelHighlight(level: number | null, kind: "selected" | "hover") {
    const [mesh, edges] = kind === "selected" ? [this.highlight, this.highlightEdges] : [this.hover, this.hoverEdges];
    if (level == null) {
      mesh.visible = edges.visible = false;
      return;
    }
    const h = level === 0 ? TOWER.groundHeight : TOWER.floorHeight;
    const y = levelElevation(level) + h / 2;
    const sy = h / (TOWER.floorHeight - 0.1);
    for (const o of [mesh, edges]) {
      o.visible = true;
      o.position.y = y;
      o.scale.set(1, sy, 1);
    }
  }

  dispose() {
    this.group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
      for (const m of mats) m.dispose();
    });
  }
}
