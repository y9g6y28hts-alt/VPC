/**
 * Procedencia de cada dato publicable.
 * - confirmado: viene de un documento oficial de MESSUTI (se registra la fuente).
 * - ilustrativo: representación visual sin valor técnico ni comercial.
 * - pendiente: el dato todavía no existe; nunca se muestra un valor estimado.
 */
export type Provenance = "confirmado" | "ilustrativo" | "pendiente";

export interface Sourced<T> {
  value: T | null;
  provenance: Provenance;
  /** Documento de origen (obligatorio para datos confirmados). */
  source?: string;
}

export const confirmed = <T>(value: T, source: string): Sourced<T> => ({ value, provenance: "confirmado", source });
export const pending = <T>(): Sourced<T> => ({ value: null, provenance: "pendiente" });

export const isConfirmed = <T>(s: Sourced<T>): s is Sourced<T> & { value: T } =>
  s.provenance === "confirmado" && s.value !== null;

export type UnitStatus = "disponible" | "reservada" | "vendida";

export interface Unit {
  code: string;
  levelId: string;
  /** Una unidad ilustrativa nunca entra en listados, filtros, contadores ni precios. */
  provenance: Exclude<Provenance, "pendiente">;
  typology: Sourced<string>;
  bedrooms: Sourced<number>;
  bathrooms: Sourced<number>;
  areaTotal: Sourced<number>;
  areaCovered: Sourced<number>;
  areaSemiCovered: Sourced<number>;
  areaUncovered: Sourced<number>;
  orientation: Sourced<string>;
  status: Sourced<UnitStatus>;
  /** Solo se publica si priceAuthorized es true (autorización expresa de MESSUTI). */
  price: Sourced<number>;
  priceAuthorized: boolean;
  media: UnitMedia;
}

export interface MediaItem {
  src: string;
  alt: string;
  width: number;
  height: number;
  source: string;
}

export interface UnitMedia {
  gallery: MediaItem[];
  plan2d: MediaItem | null;
  plan3d: MediaItem | null;
  panoramas: { id: string; name: string; src: string; source: string }[];
}

export const emptyMedia = (): UnitMedia => ({ gallery: [], plan2d: null, plan3d: null, panoramas: [] });

/** Geometría de una planta en coordenadas del lienzo SVG (1000 × 640). */
export interface PlanShape {
  id: string;
  kind: "unidad" | "sector" | "nucleo" | "circulacion";
  /** Puntos "x,y x,y …" del polígono. */
  points: string;
  /** Código de unidad asociado (solo kind = "unidad"). */
  unitCode?: string;
  label?: string;
}

export interface Level {
  id: string;
  /** Zona del volumen 3D a la que pertenece. */
  zone: "base" | "typical" | "crown";
  order: number;
  provenance: Exclude<Provenance, "pendiente">;
  shapes: PlanShape[];
}
