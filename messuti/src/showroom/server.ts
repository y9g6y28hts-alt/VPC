import "server-only";
import { slotFor, typologies, unitCode } from "@/concept/model";
import { catalog, levelSlug } from "@/content/messuti-one";
import type { CatalogUnit } from "@/data/types";
import type { Dictionary } from "@/i18n/types";
import { galleryKeys, STILL, stillSrc } from "./media";
import type { GalleryItem } from "./unit/Gallery";

type T = Dictionary["showroom"];

export const levelLabel = (level: number, t: T) => (level === 0 ? t.floor.ground : `${t.floor.title} ${levelSlug(level)}`);

export function consultHref(base: string, u: CatalogUnit, t: T, demo: boolean) {
  const ctx = `${t.unit.name} ${u.code}${demo ? ` (${t.seals.concept.toLowerCase()})` : ""}`;
  return `${base}/contacto?interes=messuti-one&contexto=${encodeURIComponent(ctx)}`;
}

export function whatsappHref(text: string) {
  const n = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null;
}

export function galleryFor(u: Pick<CatalogUnit, "typology">, t: T): GalleryItem[] {
  return galleryKeys(u.typology).map((key) => ({
    src: stillSrc(u.typology, key),
    title: key === "maquette" ? t.unit.tabs.plan3d : (t.tour.points[key] ?? key),
    ...STILL,
  }));
}

export function levelSummaries(t: T) {
  const { units, levels } = catalog();
  return levels.map((level) => ({
    level,
    slug: levelSlug(level),
    label: levelLabel(level, t),
    units: units.filter((u) => u.level === level).map((u) => ({ code: u.code, letter: u.letter, status: u.status.value })),
  }));
}

export const isMirrored = (u: Pick<CatalogUnit, "letter">) => slotFor(u.letter).mirrored;
export const programOf = (u: Pick<CatalogUnit, "typology">) => typologies[u.typology];
export { unitCode };
