import type { TypologyId } from "@/data/types";

/**
 * Imágenes FIJAS del modelo conceptual (renders propios generados con el motor 3D del showroom).
 * Son ilustrativas: no son renders ni fotografías de MESSUTI ONE.
 * Se generan con `npm run renders` (ver docs) y viven en /public/renders.
 */
export const STILL = { width: 1600, height: 1000 };

const rooms: Record<TypologyId, string[]> = {
  A: ["living", "dining", "kitchen", "bed1", "bath1", "balcony", "bed2"],
  C: ["living", "dining", "kitchen", "bed1", "bed2", "bed3", "balcony"],
};

export const galleryKeys = (typ: TypologyId) => ["maquette", ...rooms[typ]];
export const stillSrc = (typ: TypologyId, key: string) => `/renders/${typ.toLowerCase()}-${key}.webp`;
export const tourThumb = (typ: TypologyId, id: string) => `/renders/tour-${typ.toLowerCase()}-${id}.webp`;

/** Pestañas del visor de la ficha de unidad (?vista=). */
export type Vista = "galeria" | "planta-3d" | "planos" | "recorrido";
export const vistas: readonly Vista[] = ["galeria", "planta-3d", "planos", "recorrido"];
