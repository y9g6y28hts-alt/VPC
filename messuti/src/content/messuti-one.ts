import { confirmed, demo, illustrative, pending, type CatalogUnit, type MediaItem, type Sourced } from "@/data/types";
import { TOWER, conceptUnits, typologies } from "@/concept/model";

const BRIEF = "Brief de MESSUTI INVESTMENTS (2026-12-11)";

/**
 * Fuente de verdad de MESSUTI ONE.
 * Regla: ningún valor se carga sin documento oficial. Lo que falta queda `pending()`.
 */
export const messutiOne = {
  slug: "messuti-one",
  name: confirmed("MESSUTI ONE", BRIEF),
  developer: confirmed("MESSUTI INVESTMENTS", BRIEF),
  city: confirmed("Encarnación", BRIEF),
  country: confirmed("Paraguay", BRIEF),
  address: pending<string>(),
  coordinates: pending<{ lat: number; lng: number }>(),
  floorCount: pending<number>(),
  unitCount: pending<number>(),
  heightMeters: pending<number>(),
  deliveryDate: pending<string>(),
  /** Amenities confirmados (vacío hasta recibir la lista oficial). */
  amenities: [] as { id: string; name: Sourced<string>; text: Sourced<string>; media: MediaItem[] }[],
  /** Fotos de avance de obra con fecha real. */
  constructionUpdates: [] as { date: string; caption: Sourced<string>; media: MediaItem[] }[],
  /** Puntos de interés verificados (vacío hasta confirmarlos). */
  pointsOfInterest: [] as { id: string; name: string; lat: number; lng: number; category: string; source: string }[],
  media: {
    exterior: [] as MediaItem[],
    interior: [] as MediaItem[],
    panoramas: [] as { id: string; name: string; src: string; source: string }[],
    video: null as null | { src: string; poster: string; source: string },
    brochure: null as null | { href: string; source: string },
  },
  /** Unidades confirmadas (vacío hasta recibir la tabla oficial). */
  units: [] as CatalogUnit[],
};

export type DataMode = "oficial" | "demo";

/** Unidades del modelo conceptual: estados de DEMOSTRACIÓN, programa ilustrativo, medidas y precio pendientes. */
function demoUnits(): CatalogUnit[] {
  return conceptUnits.map((u) => {
    const t = typologies[u.typology];
    return {
      code: u.code,
      level: u.level,
      letter: u.letter,
      typology: u.typology,
      typologyName: illustrative(`Tipo ${u.typology}`),
      bedrooms: illustrative(t.bedrooms),
      bathrooms: illustrative(t.bathrooms),
      areaTotal: pending(),
      areaCovered: pending(),
      areaSemiCovered: pending(),
      areaUncovered: pending(),
      orientation: pending(),
      status: demo(u.demoStatus),
      price: pending(),
      priceAuthorized: false,
    };
  });
}

/** Catálogo que usa el showroom: oficial si existe; si no, el modelo conceptual en modo demostración. */
export function catalog(): { mode: DataMode; units: CatalogUnit[]; levels: number[] } {
  if (messutiOne.units.length > 0) {
    const levels = [...new Set(messutiOne.units.map((u) => u.level))].sort((a, b) => a - b);
    return { mode: "oficial", units: messutiOne.units, levels: [0, ...levels.filter((l) => l > 0)] };
  }
  return { mode: "demo", units: demoUnits(), levels: Array.from({ length: TOWER.residentialLevels + 1 }, (_, i) => i) };
}

export const levelSlug = (n: number) => (n === 0 ? "pb" : String(n).padStart(2, "0"));
export const levelFromSlug = (s: string) => (s === "pb" ? 0 : /^\d{2}$/.test(s) ? Number(s) : NaN);
export const findUnit = (code: string) => catalog().units.find((u) => u.code === code.toUpperCase()) ?? null;
