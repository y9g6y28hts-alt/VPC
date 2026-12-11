import { messutiOne } from "@/content/messuti-one";
import type { Dictionary } from "@/i18n/types";
import type { MenuItem } from "./ShowroomChrome";

/** Secciones sin material: tienen página propia que explica su estado (no son botones vacíos). */
export const pendingSections = ["unidad-modelo", "amenities", "avance-de-obra", "video", "brochure"] as const;
export type PendingSection = (typeof pendingSections)[number];

export function sectionAvailable(id: PendingSection): boolean {
  switch (id) {
    case "amenities":
      return messutiOne.amenities.length > 0;
    case "avance-de-obra":
      return messutiOne.constructionUpdates.length > 0;
    case "video":
      return messutiOne.media.video !== null;
    case "brochure":
      return messutiOne.media.brochure !== null;
    case "unidad-modelo":
      return messutiOne.media.interior.length > 0;
  }
}

export function showroomMenu(locale: string, t: Dictionary): MenuItem[] {
  const base = `/${locale}/messuti-one`;
  const m = t.showroom.menu;
  return [
    { id: "home", href: base, label: m.home, icon: "home", available: true },
    { id: "building", href: `${base}/edificio`, label: m.building, icon: "building", available: true },
    { id: "levels", href: `${base}/pisos/nivel-tipo`, label: m.levels, icon: "levels", available: true },
    { id: "units", href: `${base}/unidades`, label: m.units, icon: "units", available: true },
    { id: "unidad-modelo", href: `${base}/unidad-modelo`, label: m.modelUnit, icon: "model", available: sectionAvailable("unidad-modelo") },
    { id: "amenities", href: `${base}/amenities`, label: m.amenities, icon: "amenities", available: sectionAvailable("amenities") },
    { id: "avance-de-obra", href: `${base}/avance-de-obra`, label: m.progress, icon: "progress", available: sectionAvailable("avance-de-obra") },
    { id: "video", href: `${base}/video`, label: m.video, icon: "video", available: sectionAvailable("video") },
    { id: "brochure", href: `${base}/brochure`, label: m.brochure, icon: "brochure", available: sectionAvailable("brochure") },
    { id: "location", href: `${base}/ubicacion`, label: m.location, icon: "location", available: true },
    { id: "contact", href: `${base}/contacto`, label: m.contact, icon: "contact", available: true },
    { id: "corporate", href: `/${locale}`, label: m.corporate, icon: "corporate", available: true },
  ];
}
