import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { TOWER, typologyWalls, type Typology } from "@/concept/model";
import { buildFurniture } from "./furniture";
import type { InteriorMaterials } from "./materials";

export const CEILING = TOWER.ceiling;
const DOOR_H = 2.2;
const EXT_T = 0.2;
const INT_T = 0.1;

/** Une las mallas estáticas por material: pocas llamadas de dibujo y sombras estables. */
export function mergeByMaterial(root: THREE.Object3D, opts: { cast?: boolean; receive?: boolean } = {}): THREE.Group {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const m = new THREE.Matrix4();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || Array.isArray(mesh.material)) return;
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((g.attributes.position!.count) * 2), 2));
    g.morphAttributes = {};
    m.multiplyMatrices(inv, mesh.matrixWorld);
    g.applyMatrix4(m);
    if (m.determinant() < 0) {
      // espejado: invertir el orden de los triángulos para conservar las caras hacia afuera
      const pos = g.attributes.position as THREE.BufferAttribute;
      const nor = g.attributes.normal as THREE.BufferAttribute;
      const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i += 3) for (const a of [pos, nor, uv]) swap(a, i + 1, i + 2);
    }
    g.clearGroups();
    const list = buckets.get(mesh.material as THREE.Material) ?? [];
    list.push(g);
    buckets.set(mesh.material as THREE.Material, list);
  });
  const out = new THREE.Group();
  for (const [mat, geos] of buckets) {
    const merged = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = (opts.cast ?? true) && !mat.transparent;
    mesh.receiveShadow = opts.receive ?? true;
    out.add(mesh);
  }
  return out;
}

function swap(a: THREE.BufferAttribute, i: number, j: number) {
  for (let k = 0; k < a.itemSize; k++) {
    const t = a.array[i * a.itemSize + k]!;
    a.array[i * a.itemSize + k] = a.array[j * a.itemSize + k]!;
    a.array[j * a.itemSize + k] = t;
  }
}

/** Plano horizontal con UV en metros (las texturas se repiten por metro). */
function floorPlane(x0: number, z0: number, x1: number, z1: number, y: number, mat: THREE.Material, down = false) {
  const w = x1 - x0;
  const d = z1 - z0;
  const g = new THREE.PlaneGeometry(w, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w + x0, uv.getY(i) * d + z0);
  const mesh = new THREE.Mesh(g, mat);
  mesh.rotation.x = down ? Math.PI / 2 : -Math.PI / 2;
  mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  return mesh;
}

/** Caja alineada a un tramo de muro. */
function wallBox(axis: "h" | "v", at: number, from: number, to: number, t: number, y0: number, y1: number, mat: THREE.Material, extend = true) {
  const len = to - from + (extend ? t : 0);
  const g = axis === "h" ? new THREE.BoxGeometry(len, y1 - y0, t) : new THREE.BoxGeometry(t, y1 - y0, len);
  // UV en metros en las caras largas
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len, uv.getY(i) * (y1 - y0));
  const mesh = new THREE.Mesh(g, mat);
  const mid = (from + to) / 2;
  if (axis === "h") mesh.position.set(mid, (y0 + y1) / 2, at);
  else mesh.position.set(at, (y0 + y1) / 2, mid);
  return mesh;
}

export interface UnitModel {
  group: THREE.Group;
  /** Mallas que bloquean la visión (para ocultar marcadores detrás de muros). */
  occluders: THREE.Object3D[];
  ceiling: THREE.Group;
  bounds: THREE.Box3;
}

export interface UnitBuildOptions {
  materials: InteriorMaterials;
  ceiling: boolean;
  furniture: boolean;
  /** Base de losa visible (maqueta). */
  plinth: boolean;
}

export function buildUnit(t: Typology, opts: UnitBuildOptions): UnitModel {
  const m = opts.materials;
  const raw = new THREE.Group();
  const wallsRaw = new THREE.Group();

  // Pisos por ambiente
  for (const room of t.rooms) {
    const { x0, y0, x1, y1 } = room.rect;
    const mat = room.kind === "bath" ? m.floorStone : room.kind === "balcony" ? m.floorDeck : m.floorWood;
    raw.add(floorPlane(x0 - 0.05, y0 - 0.05, x1 + 0.05, y1 + 0.05, room.kind === "balcony" ? -0.03 : 0, mat));
  }

  // Losa (maqueta): espesor visible bajo la unidad y el balcón
  if (opts.plinth) {
    const slab = new THREE.BoxGeometry(t.width + 0.2, TOWER.slab, t.depth + 0.2);
    const s = new THREE.Mesh(slab, m.wall);
    s.position.set(t.width / 2, -TOWER.slab / 2 - 0.001, t.depth / 2);
    raw.add(s);
    const balcony = t.rooms.find((r) => r.kind === "balcony");
    if (balcony) {
      const { x0, y0, x1, y1 } = balcony.rect;
      const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, TOWER.slab, y1 - y0), m.wall);
      b.position.set((x0 + x1) / 2, -TOWER.slab / 2 - 0.03, (y0 + y1) / 2);
      raw.add(b);
    }
  }

  // Muros (sin puertas ni vidrios)
  for (const w of typologyWalls(t, { subtractDoors: true, subtractGlazing: true })) {
    const th = w.exterior ? EXT_T : INT_T;
    wallsRaw.add(wallBox(w.axis, w.at, w.from, w.to, th, 0, CEILING, m.wall));
  }

  // Dinteles y hojas de puerta
  for (const d of t.doors) {
    const exterior = d.axis === "h" ? Math.abs(d.at - t.depth) < 1e-3 || Math.abs(d.at) < 1e-3 : Math.abs(d.at - t.width) < 1e-3 || Math.abs(d.at) < 1e-3;
    const th = exterior ? EXT_T : INT_T;
    wallsRaw.add(wallBox(d.axis, d.at, d.from, d.to, th, DOOR_H, CEILING, m.wall, false));
    const width = d.to - d.from - 0.04;
    const leafGeo = new THREE.BoxGeometry(width, DOOR_H - 0.02, 0.04);
    leafGeo.translate(width / 2, (DOOR_H - 0.02) / 2, 0);
    const leaf = new THREE.Mesh(leafGeo, d.entry ? m.doorEntry : m.doorLeaf);
    const hinge = d.hinge === "from" ? d.from + 0.02 : d.to - 0.02;
    const openAngle = d.entry ? 0 : (78 * Math.PI) / 180;
    // dirección de la hoja cerrada a lo largo del tramo y giro hacia el lado `swing`
    const along = d.hinge === "from" ? 1 : -1;
    if (d.axis === "h") {
      leaf.position.set(hinge, 0, d.at);
      leaf.rotation.y = (along > 0 ? 0 : Math.PI) + along * d.swing * -openAngle;
    } else {
      leaf.position.set(d.at, 0, hinge);
      leaf.rotation.y = (along > 0 ? -Math.PI / 2 : Math.PI / 2) + along * d.swing * openAngle;
    }
    raw.add(leaf);
    if (!d.entry) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8), m.metalDark);
      knob.rotation.z = Math.PI / 2;
      knob.position.set(width - 0.08, 1.0, 0);
      leaf.add(knob);
    }
  }

  // Vidrios, carpinterías y paños bajo antepecho
  for (const gz of t.glazing) {
    const len = gz.to - gz.from;
    const top = gz.sill > 0 ? 2.45 : CEILING - 0.04;
    if (gz.sill > 0) {
      wallsRaw.add(wallBox(gz.axis, gz.at, gz.from, gz.to, EXT_T, 0, gz.sill, m.wall, false));
      wallsRaw.add(wallBox(gz.axis, gz.at, gz.from, gz.to, EXT_T, top, CEILING, m.wall, false));
    } else {
      wallsRaw.add(wallBox(gz.axis, gz.at, gz.from, gz.to, EXT_T, top, CEILING, m.wall, false));
    }
    raw.add(wallBox(gz.axis, gz.at, gz.from, gz.to, 0.02, gz.sill, top, m.glass, false));
    // marcos
    raw.add(wallBox(gz.axis, gz.at, gz.from, gz.to, 0.08, gz.sill, gz.sill + 0.05, m.frame, false));
    raw.add(wallBox(gz.axis, gz.at, gz.from, gz.to, 0.08, top - 0.05, top, m.frame, false));
    const n = Math.max(1, Math.round(len / 1.45));
    for (let i = 0; i <= n; i++) {
      const p = gz.from + (len / n) * i;
      raw.add(wallBox(gz.axis, gz.at, p - 0.025, p + 0.025, 0.09, gz.sill, top, m.frame, false));
    }
  }

  // Columna de esquina donde se encuentran dos vidriados
  const hasH0 = t.glazing.some((g) => g.axis === "h" && Math.abs(g.at) < 1e-3 && g.from < 0.5);
  const hasV0 = t.glazing.some((g) => g.axis === "v" && Math.abs(g.at) < 1e-3 && g.from < 0.5);
  if (hasH0 && hasV0) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.3, CEILING, 0.3), m.wall);
    col.position.set(0.15 - 0.1, CEILING / 2, 0.15 - 0.1);
    wallsRaw.add(col);
  }

  // Balcón: barandas de vidrio
  const balcony = t.rooms.find((r) => r.kind === "balcony");
  if (balcony) {
    const { x0, y0, x1 } = balcony.rect;
    const rail = (axis: "h" | "v", at: number, from: number, to: number) => {
      raw.add(wallBox(axis, at, from, to, 0.02, 0.02, 1.05, m.railing, false));
      raw.add(wallBox(axis, at, from, to, 0.05, 1.05, 1.09, m.frame, false));
    };
    rail("h", y0 + 0.03, x0, x1);
    rail("v", x0 + 0.03, y0, 0);
    rail("v", x1 - 0.03, y0, 0);
  }

  // Mobiliario
  if (opts.furniture)
    for (const f of t.furniture) {
      const piece = buildFurniture(f, m);
      piece.position.set(f.x, 0, f.y);
      piece.rotation.y = (-f.rot * Math.PI) / 180;
      raw.add(piece);
    }
  // Cuadro del living sobre el muro del corredor
  if (opts.furniture) {
    const living = t.rooms.find((r) => r.kind === "living")!;
    const kitchen = t.rooms.find((r) => r.kind === "kitchen")!;
    // sobre el muro sur del living (compartido con el dormitorio lateral), mirando a la fachada
    const art = buildFurniture({ type: "art", x: 0, y: 0, rot: 0, variant: "living" }, m);
    art.position.set((living.rect.x0 + kitchen.rect.x0) / 2, 0, living.rect.y1);
    raw.add(art);
  }

  const group = new THREE.Group();
  const staticMerged = mergeByMaterial(raw);
  const walls = mergeByMaterial(wallsRaw);
  group.add(staticMerged, walls);

  // Cielorrasos con luminarias empotradas (se ocultan en las vistas de maqueta)
  const ceiling = new THREE.Group();
  const ceilRaw = new THREE.Group();
  for (const room of t.rooms) {
    if (room.kind === "balcony") continue;
    const { x0, y0, x1, y1 } = room.rect;
    ceilRaw.add(floorPlane(x0, y0, x1, y1, CEILING, m.ceiling, true));
    if (room.kind === "living" || room.kind === "bedroom" || room.kind === "hall" || room.kind === "kitchen") {
      const nx = Math.max(1, Math.round((x1 - x0) / 1.8));
      const ny = Math.max(1, Math.round((y1 - y0) / 1.8));
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < ny; j++) {
          const spot = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), m.spot);
          spot.rotation.x = Math.PI / 2;
          spot.position.set(x0 + ((x1 - x0) / nx) * (i + 0.5), CEILING - 0.002, y0 + ((y1 - y0) / ny) * (j + 0.5));
          ceilRaw.add(spot);
        }
    }
  }
  // El cielorraso proyecta sombra: el sol solo entra por las aberturas.
  ceiling.add(mergeByMaterial(ceilRaw, { cast: true }));
  ceiling.visible = opts.ceiling;
  group.add(ceiling);

  disposeTree(raw);
  disposeTree(wallsRaw);
  disposeTree(ceilRaw);

  const bounds = new THREE.Box3(new THREE.Vector3(-0.1, -TOWER.slab, -1.8), new THREE.Vector3(t.width + 0.1, CEILING, t.depth + 0.1));
  return { group, occluders: walls.children, ceiling, bounds };
}

/** Libera geometrías temporales (los materiales son compartidos y no se tocan). */
function disposeTree(o: THREE.Object3D) {
  o.traverse((c) => (c as THREE.Mesh).geometry?.dispose());
}
