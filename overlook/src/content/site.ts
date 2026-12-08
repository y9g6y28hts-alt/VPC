/**
 * Datos fijos de la marca (no dependen del idioma).
 * Los textos traducidos viven en ./i18n.ts. No agregar clientes, métricas, premios,
 * testimonios ni resultados que no estén verificados y autorizados.
 */

const digits = (value: string | undefined) => (value ?? "").replace(/\D/g, "");

/** WhatsApp de Overlook: 0984 211 379 (Paraguay, +595). Se puede reemplazar por entorno. */
const WHATSAPP_DEFAULT = "595984211379";

export const site = {
  name: "Overlook",
  descriptor: "Growth & Brand Firm",
  tagline: "See beyond. Build above.",
  whatsapp: digits(process.env.NEXT_PUBLIC_OVERLOOK_WHATSAPP) || WHATSAPP_DEFAULT,
  whatsappDisplay: "+595 984 211 379",
  instagram: { handle: "@overlook.x", url: "https://www.instagram.com/overlook.x/" },
  linkedin: { handle: "Overlook", url: "https://www.linkedin.com/company/overlook-x/" },
  email: (process.env.NEXT_PUBLIC_OVERLOOK_EMAIL ?? "").trim(),
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://overlook.example").replace(/\/$/, ""),
} as const;

/** Todos los contactos llevan al chat de WhatsApp, con el mensaje escrito si se indica. */
export function whatsappHref(message?: string) {
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${site.whatsapp}${text}`;
}

/** Identificadores de sección (anclas): fijos en todos los idiomas. */
export const sectionIds = ["manifiesto", "servicios", "metodo", "sectores", "casos", "principios", "contacto"] as const;
export type SectionId = (typeof sectionIds)[number];

export type SectorKey = "automotor" | "agro" | "logistica" | "realestate" | "industria";

export type CaseMedia =
  | { type: "image"; src: string; alt: string; width: number; height: number }
  | { type: "video"; src: string; poster: string; alt: string };

export type CaseStudy = {
  slug: string;
  client: string;
  industry: string;
  year?: string;
  challenge: string;
  solution: string;
  /** Solo resultados verificables y autorizados por el cliente. */
  result: string;
  cover: CaseMedia;
  gallery?: CaseMedia[];
  link?: { label: string; href: string };
};

/** Agregar aquí únicamente casos reales con autorización del cliente. */
export const cases: CaseStudy[] = [];
