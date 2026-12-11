import { confirmed, pending, emptyMedia, type Level, type Sourced, type Unit, type MediaItem } from "@/data/types";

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
  amenities: [] as { id: string; name: Sourced<string>; media: MediaItem[] }[],
  /** Fotos de avance de obra con fecha real. */
  constructionUpdates: [] as { date: string; media: MediaItem[] }[],
  media: {
    exterior: [] as MediaItem[],
    interior: [] as MediaItem[],
    video: null as null | { src: string; poster: string; source: string },
    brochure: null as null | { href: string; source: string },
  },
  /** Unidades confirmadas (vacío hasta recibir la tabla oficial). */
  units: [] as Unit[],
  /** Plantas oficiales (vacío hasta recibir los planos). */
  levels: [] as Level[],
};

/* ------------------------------------------------------------------ */
/*  Esquema ilustrativo: NO representa la distribución de MESSUTI ONE.  */
/* ------------------------------------------------------------------ */

const CORE = "460,230 540,230 540,390 460,390";
const CORRIDOR = "140,290 860,290 860,330 140,330";

export const illustrativeLevels: Level[] = [
  {
    id: "planta-baja",
    zone: "base",
    order: 0,
    provenance: "ilustrativo",
    shapes: [
      { id: "s1", kind: "sector", points: "140,110 460,110 460,530 140,530", label: "1" },
      { id: "s2", kind: "sector", points: "540,110 860,110 860,530 540,530", label: "2" },
      { id: "c", kind: "circulacion", points: "460,110 540,110 540,530 460,530" },
      { id: "n", kind: "nucleo", points: CORE },
    ],
  },
  {
    id: "nivel-tipo",
    zone: "typical",
    order: 1,
    provenance: "ilustrativo",
    shapes: [
      { id: "c", kind: "circulacion", points: CORRIDOR },
      { id: "A", kind: "unidad", unitCode: "A", points: "140,110 500,110 500,230 460,230 460,290 140,290" },
      { id: "B", kind: "unidad", unitCode: "B", points: "500,110 860,110 860,290 540,290 540,230 500,230" },
      { id: "C", kind: "unidad", unitCode: "C", points: "140,330 460,330 460,390 500,390 500,530 140,530" },
      { id: "D", kind: "unidad", unitCode: "D", points: "540,330 860,330 860,530 500,530 500,390 540,390" },
      { id: "n", kind: "nucleo", points: CORE },
    ],
  },
  {
    id: "coronamiento",
    zone: "crown",
    order: 2,
    provenance: "ilustrativo",
    shapes: [
      { id: "c", kind: "circulacion", points: CORRIDOR },
      { id: "E", kind: "unidad", unitCode: "E", points: "140,110 500,110 500,230 460,230 460,290 140,290 140,330 460,330 460,390 500,390 500,530 140,530" },
      { id: "F", kind: "unidad", unitCode: "F", points: "500,110 860,110 860,530 500,530 500,390 540,390 540,230 500,230" },
      { id: "n", kind: "nucleo", points: CORE },
    ],
  },
];

const illustrativeUnit = (code: string, levelId: string): Unit => ({
  code,
  levelId,
  provenance: "ilustrativo",
  typology: pending(),
  bedrooms: pending(),
  bathrooms: pending(),
  areaTotal: pending(),
  areaCovered: pending(),
  areaSemiCovered: pending(),
  areaUncovered: pending(),
  orientation: pending(),
  status: pending(),
  price: pending(),
  priceAuthorized: false,
  media: emptyMedia(),
});

export const illustrativeUnits: Unit[] = illustrativeLevels.flatMap((level) =>
  level.shapes.filter((s) => s.kind === "unidad" && s.unitCode).map((s) => illustrativeUnit(s.unitCode!, level.id)),
);

/** Plantas y unidades que usa el explorador: oficiales si existen, si no el esquema ilustrativo. */
export function explorerData(): { levels: Level[]; units: Unit[]; illustrative: boolean } {
  if (messutiOne.levels.length > 0) return { levels: messutiOne.levels, units: messutiOne.units, illustrative: false };
  return { levels: illustrativeLevels, units: illustrativeUnits, illustrative: true };
}
