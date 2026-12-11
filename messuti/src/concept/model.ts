/**
 * MODELO CONCEPTUAL DE DEMOSTRACIÓN — NO es MESSUTI ONE.
 *
 * Este archivo define una torre, una planta tipo y dos tipologías de departamento
 * DIBUJADAS A MANO para que el showroom pueda funcionar completo (3D, plantas,
 * recorridos, fichas) mientras no existan los planos oficiales.
 *
 * Nada de lo que hay acá es un dato del proyecto: cantidad de niveles, unidades,
 * distribuciones, medidas, orientación y estados son ilustrativos o de demostración,
 * y la interfaz los rotula siempre como tales. Cuando lleguen los planos oficiales,
 * se reemplaza este módulo por los datos reales (mismas interfaces).
 *
 * Unidades: metros. Ejes de planta: x → derecha, y → hacia abajo (en 3D, y de planta = z).
 */

export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export type RoomKind = "living" | "kitchen" | "bedroom" | "bath" | "hall" | "closet" | "balcony";
export type RoomName = "living" | "kitchen" | "bedroomMain" | "bedroom2" | "bedroom3" | "bathMain" | "bath" | "hall" | "closet" | "balcony";

export interface Room {
  id: string;
  kind: RoomKind;
  name: RoomName;
  rect: Rect;
}

/** Segmento sobre una línea de muro. axis "h": línea y = at, de x = from a x = to. axis "v": línea x = at, de y = from a y = to. */
export interface Span {
  axis: "h" | "v";
  at: number;
  from: number;
  to: number;
}

export interface Door extends Span {
  /** Lado de la bisagra y sentido de apertura (+1 hacia valores mayores del eje perpendicular). */
  hinge: "from" | "to";
  swing: 1 | -1;
  entry?: boolean;
}

export interface Glazing extends Span {
  /** Antepecho en metros: 0 = vidrio de piso a techo. */
  sill: number;
}

export type FurnitureType =
  | "sofa"
  | "armchair"
  | "coffeeTable"
  | "sideTable"
  | "rug"
  | "dining"
  | "kitchenLine"
  | "island"
  | "bed"
  | "nightstand"
  | "wardrobe"
  | "desk"
  | "console"
  | "toilet"
  | "vanity"
  | "shower"
  | "bathtub"
  | "plant"
  | "floorLamp"
  | "lounger"
  | "planter"
  | "art";

/**
 * Mueble en coordenadas de la unidad. `rot` en grados: 0 = el frente mira hacia −y (fachada),
 * 90 = hacia +x, 180 = hacia +y, −90 = hacia −x.
 */
export interface Furniture {
  type: FurnitureType;
  x: number;
  y: number;
  rot: number;
  w?: number;
  d?: number;
  variant?: string;
}

export interface TourPoint {
  id: string;
  room: RoomName;
  x: number;
  y: number;
  /** Orientación inicial de la mirada, en grados (mismo criterio que `rot`). */
  look: number;
}

export interface Typology {
  id: "A" | "C";
  width: number;
  depth: number;
  rooms: Room[];
  /** Tramos sin muro entre ambientes integrados (living–cocina, etc.). */
  open: Span[];
  doors: Door[];
  glazing: Glazing[];
  furniture: Furniture[];
  tour: TourPoint[];
  /** Programa ilustrativo de la tipología conceptual (no es un dato de MESSUTI ONE). */
  bedrooms: number;
  bathrooms: number;
}

const r = (x0: number, y0: number, x1: number, y1: number): Rect => ({ x0, y0, x1, y1 });

/* ------------------------------------------------------------------ */
/*  Tipología A — esquina, 2 dormitorios (conceptual)                  */
/* ------------------------------------------------------------------ */

export const typologyA: Typology = {
  id: "A",
  width: 10.6,
  depth: 7.9,
  bedrooms: 2,
  bathrooms: 2,
  rooms: [
    { id: "living", kind: "living", name: "living", rect: r(0, 0, 5.6, 4.6) },
    { id: "kitchen", kind: "kitchen", name: "kitchen", rect: r(3.2, 4.6, 5.6, 6.6) },
    { id: "hallA", kind: "hall", name: "hall", rect: r(3.2, 6.6, 7.0, 7.9) },
    { id: "hallB", kind: "hall", name: "hall", rect: r(5.6, 4.4, 7.0, 6.6) },
    { id: "bed2", kind: "bedroom", name: "bedroom2", rect: r(0, 4.6, 3.2, 7.9) },
    { id: "bed1", kind: "bedroom", name: "bedroomMain", rect: r(5.6, 0, 10.6, 4.4) },
    { id: "closet", kind: "closet", name: "closet", rect: r(7.0, 4.4, 8.6, 5.9) },
    { id: "bath2", kind: "bath", name: "bath", rect: r(7.0, 5.9, 8.6, 7.9) },
    { id: "bath1", kind: "bath", name: "bathMain", rect: r(8.6, 4.4, 10.6, 7.9) },
    { id: "balcony", kind: "balcony", name: "balcony", rect: r(0.3, -1.7, 5.4, 0) },
  ],
  open: [
    { axis: "h", at: 4.6, from: 3.2, to: 5.6 },
    { axis: "h", at: 6.6, from: 3.2, to: 7.0 },
    { axis: "v", at: 5.6, from: 4.6, to: 6.6 },
  ],
  doors: [
    { axis: "h", at: 7.9, from: 4.0, to: 4.95, hinge: "from", swing: -1, entry: true },
    { axis: "v", at: 3.2, from: 6.75, to: 7.6, hinge: "to", swing: -1 },
    { axis: "h", at: 4.4, from: 5.85, to: 6.7, hinge: "from", swing: -1 },
    { axis: "v", at: 7.0, from: 6.85, to: 7.65, hinge: "to", swing: 1 },
    { axis: "h", at: 4.4, from: 7.35, to: 8.25, hinge: "to", swing: 1 },
    { axis: "h", at: 4.4, from: 9.0, to: 9.8, hinge: "from", swing: 1 },
  ],
  glazing: [
    { axis: "h", at: 0, from: 0.3, to: 5.4, sill: 0 },
    { axis: "h", at: 0, from: 6.0, to: 10.2, sill: 0 },
    { axis: "v", at: 0, from: 0.3, to: 4.3, sill: 0 },
    { axis: "v", at: 0, from: 5.0, to: 7.5, sill: 0.9 },
  ],
  furniture: [
    { type: "rug", x: 3.75, y: 2.25, rot: 0, w: 2.7, d: 2.0 },
    { type: "sofa", x: 3.75, y: 3.75, rot: 0, w: 2.4 },
    { type: "coffeeTable", x: 3.75, y: 2.3, rot: 0 },
    { type: "armchair", x: 4.95, y: 1.3, rot: -90 },
    { type: "armchair", x: 2.55, y: 1.3, rot: 90, variant: "accent" },
    { type: "floorLamp", x: 5.25, y: 3.95, rot: 0 },
    { type: "plant", x: 5.15, y: 0.45, rot: 0 },
    { type: "dining", x: 1.05, y: 2.4, rot: 90, w: 2.0 },
    { type: "kitchenLine", x: 3.52, y: 5.6, rot: 90, w: 1.95 },
    { type: "island", x: 4.75, y: 5.6, rot: 90, w: 1.5, d: 0.85 },
    { type: "console", x: 6.2, y: 7.7, rot: 0, w: 1.1 },
    { type: "bed", x: 9.5, y: 2.2, rot: -90, w: 1.8 },
    { type: "nightstand", x: 10.32, y: 0.9, rot: -90 },
    { type: "nightstand", x: 10.32, y: 3.5, rot: -90 },
    { type: "rug", x: 8.85, y: 2.2, rot: 90, w: 3.0, d: 2.2, variant: "light" },
    { type: "armchair", x: 6.35, y: 0.8, rot: 135 },
    { type: "art", x: 10.6, y: 2.2, rot: -90, variant: "bed" },
    { type: "bed", x: 1.45, y: 6.85, rot: 0, w: 1.4 },
    { type: "nightstand", x: 0.4, y: 7.6, rot: 0 },
    { type: "desk", x: 0.32, y: 5.35, rot: 90, w: 1.15 },
    { type: "wardrobe", x: 2.9, y: 5.55, rot: -90, w: 1.8 },
    { type: "wardrobe", x: 8.3, y: 5.15, rot: -90, w: 1.4 },
    { type: "wardrobe", x: 7.3, y: 5.15, rot: 90, w: 1.4 },
    { type: "vanity", x: 10.33, y: 5.35, rot: -90, w: 1.3 },
    { type: "toilet", x: 10.25, y: 6.6, rot: -90 },
    { type: "shower", x: 9.2, y: 7.35, rot: 0, w: 1.15, d: 1.0 },
    { type: "vanity", x: 7.8, y: 7.65, rot: 0, w: 0.9 },
    { type: "toilet", x: 8.3, y: 6.95, rot: -90 },
    { type: "shower", x: 7.8, y: 6.3, rot: 180, w: 1.5, d: 0.75 },
    { type: "lounger", x: 1.25, y: -0.85, rot: 0 },
    { type: "lounger", x: 2.45, y: -0.85, rot: 0 },
    { type: "sideTable", x: 1.85, y: -0.45, rot: 0 },
    { type: "planter", x: 4.7, y: -0.85, rot: 0, w: 1.0 },
  ],
  tour: [
    { id: "living", room: "living", x: 4.4, y: 4.1, look: -30 },
    { id: "dining", room: "living", x: 1.7, y: 4.05, look: 20 },
    { id: "kitchen", room: "kitchen", x: 4.6, y: 6.75, look: -15 },
    { id: "balcony", room: "balcony", x: 3.3, y: -0.7, look: 0 },
    { id: "bed1", room: "bedroomMain", x: 6.6, y: 3.6, look: 60 },
    { id: "bath1", room: "bathMain", x: 9.35, y: 4.5, look: 172 },
    { id: "bed2", room: "bedroom2", x: 2.45, y: 5.2, look: -130 },
  ],
};

/* ------------------------------------------------------------------ */
/*  Tipología C — esquina, 3 dormitorios (conceptual)                  */
/* ------------------------------------------------------------------ */

export const typologyC: Typology = {
  id: "C",
  width: 13,
  depth: 7.9,
  bedrooms: 3,
  bathrooms: 2,
  rooms: [
    { id: "living", kind: "living", name: "living", rect: r(0, 0, 6.4, 4.8) },
    { id: "kitchen", kind: "kitchen", name: "kitchen", rect: r(3.4, 4.8, 6.4, 6.6) },
    { id: "hallA", kind: "hall", name: "hall", rect: r(3.4, 6.6, 9.4, 7.9) },
    { id: "hallB", kind: "hall", name: "hall", rect: r(6.4, 3.9, 7.6, 6.6) },
    { id: "bed3", kind: "bedroom", name: "bedroom3", rect: r(0, 4.8, 3.4, 7.9) },
    { id: "bed2", kind: "bedroom", name: "bedroom2", rect: r(6.4, 0, 9.4, 3.9) },
    { id: "bath2", kind: "bath", name: "bath", rect: r(7.6, 3.9, 9.4, 6.6) },
    { id: "bed1", kind: "bedroom", name: "bedroomMain", rect: r(9.4, 0, 13, 4.6) },
    { id: "closet", kind: "closet", name: "closet", rect: r(9.4, 4.6, 11.0, 7.9) },
    { id: "bath1", kind: "bath", name: "bathMain", rect: r(11.0, 4.6, 13, 7.9) },
    { id: "balcony", kind: "balcony", name: "balcony", rect: r(0.3, -1.7, 6.4, 0) },
  ],
  open: [
    { axis: "h", at: 4.8, from: 3.4, to: 6.4 },
    { axis: "h", at: 6.6, from: 3.4, to: 7.6 },
    { axis: "v", at: 6.4, from: 4.8, to: 6.6 },
  ],
  doors: [
    { axis: "h", at: 7.9, from: 4.6, to: 5.55, hinge: "from", swing: -1, entry: true },
    { axis: "v", at: 3.4, from: 6.75, to: 7.6, hinge: "to", swing: -1 },
    { axis: "h", at: 3.9, from: 6.6, to: 7.4, hinge: "from", swing: -1 },
    { axis: "v", at: 7.6, from: 4.4, to: 5.2, hinge: "from", swing: 1 },
    { axis: "v", at: 9.4, from: 6.85, to: 7.65, hinge: "to", swing: 1 },
    { axis: "h", at: 4.6, from: 9.6, to: 10.5, hinge: "from", swing: -1 },
    { axis: "h", at: 4.6, from: 11.4, to: 12.2, hinge: "to", swing: 1 },
  ],
  glazing: [
    { axis: "h", at: 0, from: 0.3, to: 6.1, sill: 0 },
    { axis: "h", at: 0, from: 6.7, to: 9.1, sill: 0 },
    { axis: "h", at: 0, from: 9.7, to: 12.7, sill: 0 },
    { axis: "v", at: 0, from: 0.3, to: 4.5, sill: 0 },
    { axis: "v", at: 0, from: 5.2, to: 7.5, sill: 0.9 },
  ],
  furniture: [
    { type: "rug", x: 4.3, y: 2.3, rot: 0, w: 2.8, d: 2.1 },
    { type: "sofa", x: 4.3, y: 3.95, rot: 0, w: 2.5 },
    { type: "coffeeTable", x: 4.3, y: 2.4, rot: 0 },
    { type: "armchair", x: 5.75, y: 1.5, rot: -90 },
    { type: "armchair", x: 2.95, y: 1.4, rot: 90, variant: "accent" },
    { type: "plant", x: 6.0, y: 0.45, rot: 0 },
    { type: "floorLamp", x: 6.05, y: 4.4, rot: 0 },
    { type: "dining", x: 1.15, y: 2.45, rot: 90, w: 2.0 },
    { type: "kitchenLine", x: 3.72, y: 5.7, rot: 90, w: 1.75 },
    { type: "island", x: 5.05, y: 5.7, rot: 90, w: 1.5, d: 0.85 },
    { type: "console", x: 8.4, y: 7.7, rot: 0, w: 1.0 },
    { type: "bed", x: 11.95, y: 2.3, rot: -90, w: 1.8 },
    { type: "nightstand", x: 12.72, y: 1.0, rot: -90 },
    { type: "nightstand", x: 12.72, y: 3.6, rot: -90 },
    { type: "art", x: 13, y: 2.3, rot: -90, variant: "bed" },
    { type: "armchair", x: 9.95, y: 0.8, rot: 135 },
    { type: "bed", x: 7.9, y: 2.85, rot: 0, w: 1.4 },
    { type: "nightstand", x: 6.85, y: 3.6, rot: 0 },
    { type: "desk", x: 8.85, y: 0.55, rot: 180, w: 0.9 },
    { type: "bed", x: 1.55, y: 6.85, rot: 0, w: 1.4 },
    { type: "desk", x: 0.32, y: 5.5, rot: 90, w: 1.15 },
    { type: "wardrobe", x: 3.1, y: 5.7, rot: -90, w: 1.7 },
    { type: "vanity", x: 9.13, y: 4.55, rot: -90, w: 0.9 },
    { type: "toilet", x: 9.05, y: 5.55, rot: -90 },
    { type: "shower", x: 8.5, y: 6.25, rot: 180, w: 1.6, d: 0.7 },
    { type: "wardrobe", x: 10.7, y: 6.0, rot: -90, w: 2.2 },
    { type: "vanity", x: 12.73, y: 5.35, rot: -90, w: 1.2 },
    { type: "toilet", x: 12.65, y: 6.45, rot: -90 },
    { type: "bathtub", x: 11.95, y: 7.5, rot: 0, w: 1.7, d: 0.75 },
    { type: "lounger", x: 1.3, y: -0.85, rot: 0 },
    { type: "lounger", x: 2.5, y: -0.85, rot: 0 },
    { type: "sideTable", x: 1.9, y: -0.45, rot: 0 },
    { type: "planter", x: 5.6, y: -0.85, rot: 0, w: 1.0 },
  ],
  tour: [
    { id: "living", room: "living", x: 4.9, y: 4.35, look: -30 },
    { id: "dining", room: "living", x: 1.8, y: 4.3, look: 20 },
    { id: "kitchen", room: "kitchen", x: 5.0, y: 6.95, look: -15 },
    { id: "balcony", room: "balcony", x: 3.6, y: -0.7, look: 0 },
    { id: "bed1", room: "bedroomMain", x: 10.0, y: 3.9, look: 60 },
    { id: "bed2", room: "bedroom2", x: 9.0, y: 0.65, look: -150 },
    { id: "bed3", room: "bedroom3", x: 2.6, y: 5.3, look: -130 },
  ],
};

export const typologies = { A: typologyA, C: typologyC } as const;

/* ------------------------------------------------------------------ */
/*  Planta tipo y torre conceptual                                     */
/* ------------------------------------------------------------------ */

/** Transformación afín 2D: x' = a·x + c·y + e ; y' = b·x + d·y + f */
export interface Affine {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

export const applyAffine = (m: Affine, x: number, y: number) => ({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f });

export type UnitLetter = "A" | "B" | "C" | "D";

export interface UnitSlot {
  letter: UnitLetter;
  typology: Typology;
  transform: Affine;
  /** Espejado: invierte el sentido de giro de puertas y muebles en el dibujo. */
  mirrored: boolean;
}

export const PLATE = { x0: -13, y0: -9, x1: 13, y1: 9 };
export const CORRIDOR: Rect = r(-13, -1.1, 13, 1.1);
export const CORE: Rect = r(-2.4, -9, 2.4, -1.1);

export const unitSlots: UnitSlot[] = [
  { letter: "A", typology: typologyA, transform: { a: 1, b: 0, c: 0, d: 1, e: -13, f: -9 }, mirrored: false },
  { letter: "B", typology: typologyA, transform: { a: -1, b: 0, c: 0, d: 1, e: 13, f: -9 }, mirrored: true },
  { letter: "C", typology: typologyC, transform: { a: 1, b: 0, c: 0, d: -1, e: -13, f: 9 }, mirrored: true },
  { letter: "D", typology: typologyC, transform: { a: -1, b: 0, c: 0, d: -1, e: 13, f: 9 }, mirrored: false },
];

export const TOWER = {
  /** Niveles residenciales del modelo conceptual (no es la cantidad real de MESSUTI ONE). */
  residentialLevels: 18,
  groundHeight: 4.6,
  floorHeight: 3.1,
  slab: 0.3,
  ceiling: 2.75,
  parapet: 1.2,
};

export const levelElevation = (level: number) => (level === 0 ? 0 : TOWER.groundHeight + (level - 1) * TOWER.floorHeight);
export const towerTop = () => levelElevation(TOWER.residentialLevels + 1);

/** Núcleo conceptual dibujado: escalera, dos ascensores y palier. */
export const coreParts = {
  stair: r(-2.4, -9, -0.2, -4.2),
  lifts: [r(0.2, -4.0, 1.25, -2.6), r(1.35, -4.0, 2.4, -2.6)],
  shaft: r(0.2, -9, 2.4, -6.6),
  lobby: r(-2.4, -4.2, 2.4, -1.1),
};

/* ------------------------------------------------------------------ */
/*  Unidades de demostración                                           */
/* ------------------------------------------------------------------ */

export type DemoStatus = "disponible" | "reservada" | "vendida";

export interface ConceptUnit {
  code: string;
  level: number;
  letter: UnitLetter;
  typology: Typology["id"];
  /** Estado comercial de DEMOSTRACIÓN (no es disponibilidad real). */
  demoStatus: DemoStatus;
}

function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const unitCode = (level: number, letter: UnitLetter) => `${String(level).padStart(2, "0")}${letter}`;

export const conceptUnits: ConceptUnit[] = (() => {
  const rnd = seeded(2026);
  const out: ConceptUnit[] = [];
  for (let level = 1; level <= TOWER.residentialLevels; level++)
    for (const slot of unitSlots) {
      const v = rnd();
      // Más reservas y ventas en los niveles bajos, para que la demostración tenga variedad.
      const bias = (TOWER.residentialLevels - level) / TOWER.residentialLevels;
      const demoStatus: DemoStatus = v < 0.12 + bias * 0.18 ? "vendida" : v < 0.3 + bias * 0.22 ? "reservada" : "disponible";
      out.push({ code: unitCode(level, slot.letter), level, letter: slot.letter, typology: slot.typology.id, demoStatus });
    }
  return out;
})();

export const slotFor = (letter: UnitLetter) => unitSlots.find((s) => s.letter === letter)!;
export const conceptUnit = (code: string) => conceptUnits.find((u) => u.code === code.toUpperCase()) ?? null;

/** Muros derivados de los ambientes: tramos unidos por línea, menos aberturas integradas y puertas. */
export interface WallSegment extends Span {
  exterior: boolean;
}

function union(intervals: [number, number][]): [number, number][] {
  const s = [...intervals].sort((p, q) => p[0] - q[0]);
  const out: [number, number][] = [];
  for (const [a, b] of s) {
    const last = out[out.length - 1];
    if (last && a <= last[1] + 1e-6) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

function subtract(intervals: [number, number][], cut: [number, number][]): [number, number][] {
  let out = intervals;
  for (const [c0, c1] of cut) {
    const next: [number, number][] = [];
    for (const [a, b] of out) {
      if (c1 <= a || c0 >= b) next.push([a, b]);
      else {
        if (c0 > a) next.push([a, c0]);
        if (c1 < b) next.push([c1, b]);
      }
    }
    out = next;
  }
  return out.filter(([a, b]) => b - a > 1e-3);
}

/** Muros de una tipología (sin puertas: las puertas se restan aparte para poder dibujar dinteles). */
export function typologyWalls(t: Typology, opts: { subtractDoors: boolean; subtractGlazing: boolean }): WallSegment[] {
  const lines = new Map<string, { axis: "h" | "v"; at: number; spans: [number, number][] }>();
  const add = (axis: "h" | "v", at: number, from: number, to: number) => {
    const key = `${axis}:${at.toFixed(3)}`;
    const line = lines.get(key) ?? { axis, at, spans: [] };
    line.spans.push([Math.min(from, to), Math.max(from, to)]);
    lines.set(key, line);
  };
  for (const room of t.rooms) {
    if (room.kind === "balcony") continue;
    const { x0, y0, x1, y1 } = room.rect;
    add("h", y0, x0, x1);
    add("h", y1, x0, x1);
    add("v", x0, y0, y1);
    add("v", x1, y0, y1);
  }
  const cutsFor = (axis: "h" | "v", at: number) => {
    const same = (s: Span) => s.axis === axis && Math.abs(s.at - at) < 1e-3;
    const cuts: [number, number][] = t.open.filter(same).map((s) => [s.from, s.to]);
    if (opts.subtractDoors) cuts.push(...t.doors.filter(same).map((s): [number, number] => [s.from, s.to]));
    if (opts.subtractGlazing) cuts.push(...t.glazing.filter(same).map((s): [number, number] => [s.from, s.to]));
    return cuts;
  };
  const out: WallSegment[] = [];
  for (const line of lines.values()) {
    const spans = subtract(union(line.spans), cutsFor(line.axis, line.at));
    for (const [from, to] of spans) {
      const exterior =
        line.axis === "h" ? Math.abs(line.at) < 1e-3 || Math.abs(line.at - t.depth) < 1e-3 : Math.abs(line.at) < 1e-3 || Math.abs(line.at - t.width) < 1e-3;
      out.push({ axis: line.axis, at: line.at, from, to, exterior });
    }
  }
  return out;
}

export const rectCenter = (rc: Rect) => ({ x: (rc.x0 + rc.x1) / 2, y: (rc.y0 + rc.y1) / 2 });
export const rectArea = (rc: Rect) => (rc.x1 - rc.x0) * (rc.y1 - rc.y0);

/** Contorno de una unidad (sin balcón) en coordenadas de planta. */
export function slotOutline(slot: UnitSlot): { x: number; y: number }[] {
  const t = slot.typology;
  return [
    [0, 0],
    [t.width, 0],
    [t.width, t.depth],
    [0, t.depth],
  ].map(([x, y]) => applyAffine(slot.transform, x!, y!));
}
