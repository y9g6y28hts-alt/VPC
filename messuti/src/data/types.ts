/**
 * Procedencia de cada dato publicable.
 * - confirmado: viene de un documento oficial de MESSUTI (se registra la fuente).
 * - ilustrativo: pertenece al modelo conceptual (representación sin valor técnico ni comercial).
 * - demo: estado comercial de DEMOSTRACIÓN para que el sistema funcione sin datos reales.
 * - pendiente: el dato todavía no existe; nunca se muestra un valor estimado.
 */
export type Provenance = "confirmado" | "ilustrativo" | "demo" | "pendiente";

export interface Sourced<T> {
  value: T | null;
  provenance: Provenance;
  /** Documento de origen (obligatorio para datos confirmados). */
  source?: string;
}

export const confirmed = <T>(value: T, source: string): Sourced<T> => ({ value, provenance: "confirmado", source });
export const illustrative = <T>(value: T): Sourced<T> => ({ value, provenance: "ilustrativo" });
export const demo = <T>(value: T): Sourced<T> => ({ value, provenance: "demo" });
export const pending = <T>(): Sourced<T> => ({ value: null, provenance: "pendiente" });

export const isConfirmed = <T>(s: Sourced<T>): s is Sourced<T> & { value: T } => s.provenance === "confirmado" && s.value !== null;
export const hasValue = <T>(s: Sourced<T>): s is Sourced<T> & { value: T } => s.provenance !== "pendiente" && s.value !== null;

export type UnitStatus = "disponible" | "reservada" | "vendida";
export type TypologyId = "A" | "C";
export type UnitLetter = "A" | "B" | "C" | "D";

export interface CatalogUnit {
  code: string;
  level: number;
  letter: UnitLetter;
  /** Tipología del modelo (para dibujo, 3D y recorridos). */
  typology: TypologyId;
  typologyName: Sourced<string>;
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
}

export interface MediaItem {
  src: string;
  alt: string;
  width: number;
  height: number;
  source: string;
}
