/**
 * Única fuente de contenido del sitio.
 * Todo el texto corporativo proviene del brief de Overlook. No agregar clientes,
 * métricas, premios, testimonios ni resultados que no estén verificados y autorizados.
 */

const digits = (value: string | undefined) => (value ?? "").replace(/\D/g, "");

export const site = {
  name: "Overlook",
  descriptor: "Growth & Brand Firm",
  tagline: "See beyond. Build above.",
  city: "Ciudad del Este",
  country: "Paraguay",
  /** Coordenadas de Ciudad del Este (dato geográfico, usado como microtipografía). */
  coordinates: "25°30′S 54°37′O",
  instagram: { handle: "@overlook.x", url: "https://www.instagram.com/overlook.x/", dm: "https://ig.me/m/overlook.x" },
  /** Configurables por entorno. Vacíos: el sitio usa Instagram como canal y lo indica en las etiquetas. */
  whatsapp: digits(process.env.NEXT_PUBLIC_OVERLOOK_WHATSAPP),
  email: (process.env.NEXT_PUBLIC_OVERLOOK_EMAIL ?? "").trim(),
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://overlook.example").replace(/\/$/, ""),
} as const;

export const nav = [
  { id: "manifiesto", label: "Manifiesto" },
  { id: "servicios", label: "Servicios" },
  { id: "metodo", label: "Método" },
  { id: "sectores", label: "Sectores" },
  { id: "casos", label: "Casos" },
  { id: "principios", label: "Principios" },
  { id: "contacto", label: "Contacto" },
] as const;

export const hero = {
  headline: ["Escalamos", "empresas."],
  body: "Estrategia, marketing, branding, webs y sistemas bajo una sola dirección. Para empresas que lideran su sector.",
  primaryCta: "Solicitar un diagnóstico ejecutivo",
  secondaryCta: "Ver nuestro trabajo",
};

export const manifesto = {
  title: ["Ver el panorama.", "Dirigir desde arriba."],
  lead: "Overlook significa mirar desde lo alto: ver lo que otros no ven y decidir con claridad.",
  paragraphs: [
    "La mayoría de las empresas son mejores de lo que aparentan. Tienen producto, equipo y trayectoria, pero su imagen, su presencia digital y su operación no están a la altura de lo que valen.",
    "Nosotros cerramos esa distancia. Unimos estrategia, marca, tecnología y operación en una sola dirección, para que cada empresa se vea, se recuerde y funcione como líder.",
  ],
  closing: ["No hacemos piezas sueltas.", "Construimos sistemas de crecimiento."],
};

export type Service = {
  index: string;
  name: string;
  statement: string;
  body: string;
  deliverables: string[];
};

export const services: { title: [string, string]; items: Service[] } = {
  title: ["Cinco disciplinas.", "Una sola dirección."],
  items: [
    {
      index: "01",
      name: "Estrategia",
      statement: "Antes de diseñar, entendemos.",
      body: "Analizamos cómo vende, cómo opera y cómo es percibida tu empresa, y definimos el camino para crecer.",
      deliverables: ["Diagnóstico ejecutivo", "Posicionamiento", "Hoja de ruta"],
    },
    {
      index: "02",
      name: "Marketing",
      statement: "Contenido con dirección y resultados que se miden.",
      body: "Gestionamos tu presencia en redes y campañas con un objetivo: que te elijan.",
      deliverables: ["Estrategia de contenido", "Producción audiovisual", "Gestión de redes", "Reportes mensuales"],
    },
    {
      index: "03",
      name: "Branding",
      statement: "Una marca que se recuerda.",
      body: "Construimos identidades coherentes, sobrias y difíciles de copiar.",
      deliverables: ["Identidad visual", "Sistema gráfico", "Tono de voz", "Manual de marca"],
    },
    {
      index: "04",
      name: "Web",
      statement: "Diseñada para vender, no para decorar.",
      body: "Sitios corporativos, catálogos y portales que convierten visitas en clientes.",
      deliverables: ["Diseño", "Desarrollo", "Dominio y hosting", "Un año de mantenimiento"],
    },
    {
      index: "05",
      name: "Sistemas",
      statement: "Tu operación, en un solo lugar.",
      body: "Plataformas de gestión a medida para ventas, stock, clientes, logística y finanzas, construidas para la forma en que trabaja tu empresa.",
      deliverables: ["Análisis de procesos", "Desarrollo", "Capacitación", "Soporte"],
    },
  ],
};

export const method = {
  title: ["Del diagnóstico a la entrega,", "en menos de 30 días."],
  steps: [
    { index: "01", name: "Diagnóstico", body: "Entendemos tu negocio, tu mercado y tu competencia." },
    { index: "02", name: "Propuesta", body: "Presentamos una demo real antes de que decidas. Sin promesas en el aire." },
    { index: "03", name: "Construcción", body: "Diseñamos y desarrollamos marca, web y sistema a medida." },
    { index: "04", name: "Lanzamiento", body: "Publicamos, capacitamos a tu equipo y medimos desde el primer día." },
    { index: "05", name: "Acompañamiento", body: "Un año de mantenimiento incluido. Seguimos con vos mientras crecés." },
  ],
};

export type SectorKey = "automotor" | "agro" | "logistica" | "realestate" | "industria";

export const sectors: { title: string; items: { key: SectorKey; index: string; name: string; audience: string; focus: string }[] } = {
  title: "Conocemos cómo vende cada industria.",
  items: [
    {
      key: "automotor",
      index: "01",
      name: "Automotor",
      audience: "Concesionarias y garajes",
      focus: "Showroom digital, gestión de stock y seguimiento de clientes.",
    },
    {
      key: "agro",
      index: "02",
      name: "Agroindustria",
      audience: "Acopios, insumos y exportadores",
      focus: "Presencia corporativa y plataformas de campo y ventas.",
    },
    {
      key: "logistica",
      index: "03",
      name: "Logística y aduana",
      audience: "Despachantes y transportistas",
      focus: "Control de operaciones en tiempo real.",
    },
    {
      key: "realestate",
      index: "04",
      name: "Real estate",
      audience: "Desarrolladoras e inmobiliarias",
      focus: "Portales de proyectos y gestión de lotes.",
    },
    {
      key: "industria",
      index: "05",
      name: "Industria y servicios",
      audience: "Climatización, distribución, salud y más",
      focus: "Sistemas que ordenan la operación.",
    },
  ],
};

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

export const casesIntro = {
  title: "El trabajo habla primero.",
  body: "Cada proyecto, contado en tres partes: el desafío, lo que construimos y el resultado.",
  parts: ["El desafío", "Lo que construimos", "El resultado"],
};

/** Agregar aquí únicamente casos reales con autorización del cliente. */
export const cases: CaseStudy[] = [];

export const principles = {
  title: "Lo que no negociamos.",
  items: [
    { index: "01", name: "Criterio antes que tendencia.", body: "Cada decisión responde a un objetivo de negocio." },
    { index: "02", name: "A medida, siempre.", body: "No usamos plantillas. Dos clientes nunca reciben el mismo diseño." },
    { index: "03", name: "Resultados que se miden.", body: "Lo que no se mide no se puede mejorar." },
    { index: "04", name: "Cupos limitados.", body: "Tomamos pocos proyectos por mes para sostener el nivel." },
    { index: "05", name: "Compromiso de largo plazo.", body: "Un año de acompañamiento incluido en cada proyecto." },
  ],
};

export const contact = {
  title: ["¿Tu empresa está lista", "para el siguiente nivel?"],
  body: "Agendá un diagnóstico ejecutivo. En una conversación analizamos dónde está tu empresa hoy y qué la separa de liderar su sector.",
  cta: "Agendar diagnóstico por WhatsApp",
};

/** Canal de agenda: WhatsApp si está configurado; si no, mensaje directo de Instagram. */
export function bookingChannel(message?: string) {
  if (site.whatsapp) {
    const text = message ? `?text=${encodeURIComponent(message)}` : "";
    return { kind: "whatsapp" as const, href: `https://wa.me/${site.whatsapp}${text}`, label: contact.cta };
  }
  return { kind: "instagram" as const, href: site.instagram.dm, label: "Agendar diagnóstico por Instagram" };
}
