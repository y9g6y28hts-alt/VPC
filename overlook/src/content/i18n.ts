/**
 * Textos del sitio en los cuatro idiomas.
 * El español es la fuente (verbatim del brief de Overlook); portugués, inglés y árabe
 * son traducciones fieles: no agregan clientes, métricas, premios ni promesas nuevas.
 */
import type { SectorKey } from "./site";

export const locales = ["es", "pt", "en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

export const localeNames: Record<Locale, string> = { es: "Español", pt: "Português", en: "English", ar: "العربية" };
export const localeShort: Record<Locale, string> = { es: "ES", pt: "PT", en: "EN", ar: "AR" };
export const htmlLang: Record<Locale, string> = { es: "es-PY", pt: "pt-BR", en: "en", ar: "ar" };
export const ogLocale: Record<Locale, string> = { es: "es_PY", pt: "pt_BR", en: "en_US", ar: "ar_AR" };
export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);
export const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");

type Step = { index: string; name: string; body: string };
type ServiceText = { index: string; name: string; statement: string; body: string; deliverables: string[] };
type SectorText = { key: SectorKey; index: string; name: string; audience: string; focus: string };

export type Dictionary = {
  meta: { title: string; description: string; ogAlt: string };
  ui: {
    skip: string;
    home: string;
    primaryNav: string;
    menu: string;
    close: string;
    pill: string;
    cover: string;
    language: string;
    light: string;
    dark: string;
    contact: string;
    location: string;
    social: string;
    backTop: string;
    scroll: string;
    view: string;
    city: string;
    country: string;
    coords: string;
    servicesLine: string;
  };
  nav: Record<"manifiesto" | "servicios" | "metodo" | "sectores" | "casos" | "principios" | "contacto", string>;
  hero: { headline: [string, string]; body: string; primaryCta: string; secondaryCta: string };
  manifesto: {
    title: [string, string];
    definition: string;
    lead: string;
    paragraphs: string[];
    closingLead: string;
    closingLoose: string;
    closingBuild: string;
    position: string;
    declaration: string;
  };
  services: {
    title: [string, string];
    items: ServiceText[];
    discipline: string;
    deliverables: string;
    deliverablesOf: string;
    aligned: string;
    axis: string;
    axisValue: string;
    level: string;
  };
  method: { title: [string, string]; steps: Step[]; markDelivery: string; markYear: string };
  sectors: { title: string; items: SectorText[]; aerial: string; plan: string };
  cases: {
    title: string;
    body: string;
    parts: [string, string, string];
    sheet: string;
    client: string;
    industry: string;
    year: string;
    status: string;
    preparing: string;
    published: string;
    soon: string;
    archive: string;
    note: string;
    empty: string;
  };
  principles: { title: string; items: Step[] };
  contact: {
    title: [string, string];
    body: string;
    cta: string;
    name: string;
    company: string;
    sector: string;
    select: string;
    other: string;
    message: string;
    error: string;
    ok: string;
    help: string;
    greeting: string;
    fieldName: string;
    fieldCompany: string;
    fieldSector: string;
    fieldContext: string;
  };
  art: {
    route: [string, string, string, string];
    signal: [string, string, string, string];
    network: [string, string, string, string, string];
    plans: {
      showroom: string;
      stock: string;
      storage: string;
      yard: string;
      customs: string;
      transit: string;
      lots: string;
      hvac: string;
      distribution: string;
      control: string;
    };
  };
};

const es: Dictionary = {
  meta: {
    title: "Overlook — Growth & Brand Firm",
    description:
      "Escalamos empresas. Estrategia, marketing, branding, webs y sistemas bajo una sola dirección. Para empresas que lideran su sector.",
    ogAlt: "Overlook — Escalamos empresas.",
  },
  ui: {
    skip: "Saltar al contenido",
    home: "Overlook — volver al inicio",
    primaryNav: "Principal",
    menu: "Menú",
    close: "Cerrar",
    pill: "Diagnóstico ejecutivo",
    cover: "Portada",
    language: "Idioma",
    light: "Modo claro",
    dark: "Modo oscuro",
    contact: "Contacto",
    location: "Ubicación",
    social: "Redes",
    backTop: "Volver arriba",
    scroll: "Desplazar",
    view: "Vista",
    city: "Ciudad del Este",
    country: "Paraguay",
    coords: "25°30′S 54°37′O",
    servicesLine: "Estrategia · Marketing · Branding · Web · Sistemas",
  },
  nav: {
    manifiesto: "Manifiesto",
    servicios: "Servicios",
    metodo: "Método",
    sectores: "Sectores",
    casos: "Casos",
    principios: "Principios",
    contacto: "Contacto",
  },
  hero: {
    headline: ["Escalamos", "empresas."],
    body: "Estrategia, marketing, branding, webs y sistemas bajo una sola dirección. Para empresas que lideran su sector.",
    primaryCta: "Solicitar un diagnóstico ejecutivo",
    secondaryCta: "Ver nuestro trabajo",
  },
  manifesto: {
    title: ["Ver el panorama.", "Dirigir desde arriba."],
    definition: "/ˈoʊ.vɚ.lʊk/ (n.) — Punto elevado desde el que se observa el panorama.",
    lead: "Overlook significa mirar desde lo alto: ver lo que otros no ven y decidir con claridad.",
    paragraphs: [
      "La mayoría de las empresas son mejores de lo que aparentan. Tienen producto, equipo y trayectoria, pero su imagen, su presencia digital y su operación no están a la altura de lo que valen.",
      "Nosotros cerramos esa distancia. Unimos estrategia, marca, tecnología y operación en una sola dirección, para que cada empresa se vea, se recuerde y funcione como líder.",
    ],
    closingLead: "No hacemos",
    closingLoose: "piezas sueltas.",
    closingBuild: "Construimos sistemas de crecimiento.",
    position: "Posición",
    declaration: "Declaración",
  },
  services: {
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
    discipline: "Disciplina",
    deliverables: "entregables",
    deliverablesOf: "Entregables de",
    aligned: "Niveles alineados",
    axis: "Eje",
    axisValue: "Una sola dirección",
    level: "Nivel",
  },
  method: {
    title: ["Del diagnóstico a la entrega,", "en menos de 30 días."],
    steps: [
      { index: "01", name: "Diagnóstico", body: "Entendemos tu negocio, tu mercado y tu competencia." },
      { index: "02", name: "Propuesta", body: "Presentamos una demo real antes de que decidas. Sin promesas en el aire." },
      { index: "03", name: "Construcción", body: "Diseñamos y desarrollamos marca, web y sistema a medida." },
      { index: "04", name: "Lanzamiento", body: "Publicamos, capacitamos a tu equipo y medimos desde el primer día." },
      { index: "05", name: "Acompañamiento", body: "Un año de mantenimiento incluido. Seguimos con vos mientras crecés." },
    ],
    markDelivery: "Entrega · < 30 días",
    markYear: "+ 1 año de mantenimiento",
  },
  sectors: {
    title: "Conocemos cómo vende cada industria.",
    items: [
      { key: "automotor", index: "01", name: "Automotor", audience: "Concesionarias y garajes", focus: "Showroom digital, gestión de stock y seguimiento de clientes." },
      { key: "agro", index: "02", name: "Agroindustria", audience: "Acopios, insumos y exportadores", focus: "Presencia corporativa y plataformas de campo y ventas." },
      { key: "logistica", index: "03", name: "Logística y aduana", audience: "Despachantes y transportistas", focus: "Control de operaciones en tiempo real." },
      { key: "realestate", index: "04", name: "Real estate", audience: "Desarrolladoras e inmobiliarias", focus: "Portales de proyectos y gestión de lotes." },
      { key: "industria", index: "05", name: "Industria y servicios", audience: "Climatización, distribución, salud y más", focus: "Sistemas que ordenan la operación." },
    ],
    aerial: "Vista aérea",
    plan: "Planta esquemática",
  },
  cases: {
    title: "El trabajo habla primero.",
    body: "Cada proyecto, contado en tres partes: el desafío, lo que construimos y el resultado.",
    parts: ["El desafío", "Lo que construimos", "El resultado"],
    sheet: "Lámina",
    client: "Cliente",
    industry: "Industria",
    year: "Año",
    status: "Estado",
    preparing: "En preparación",
    published: "Publicado",
    soon: "Próximamente",
    archive: "Archivo",
    note: "Los casos se publican con la autorización de cada cliente.",
    empty: "Caso en preparación",
  },
  principles: {
    title: "Lo que no negociamos.",
    items: [
      { index: "01", name: "Criterio antes que tendencia.", body: "Cada decisión responde a un objetivo de negocio." },
      { index: "02", name: "A medida, siempre.", body: "No usamos plantillas. Dos clientes nunca reciben el mismo diseño." },
      { index: "03", name: "Resultados que se miden.", body: "Lo que no se mide no se puede mejorar." },
      { index: "04", name: "Cupos limitados.", body: "Tomamos pocos proyectos por mes para sostener el nivel." },
      { index: "05", name: "Compromiso de largo plazo.", body: "Un año de acompañamiento incluido en cada proyecto." },
    ],
  },
  contact: {
    title: ["¿Tu empresa está lista", "para el siguiente nivel?"],
    body: "Agendá un diagnóstico ejecutivo. En una conversación analizamos dónde está tu empresa hoy y qué la separa de liderar su sector.",
    cta: "Agendar diagnóstico por WhatsApp",
    name: "Nombre *",
    company: "Empresa *",
    sector: "Sector",
    select: "Seleccioná una opción",
    other: "Otro",
    message: "¿Qué querés resolver? (opcional)",
    error: "Completá tu nombre y el de tu empresa para continuar.",
    ok: "Abrimos WhatsApp con tu mensaje listo para enviar.",
    help: "Se abre WhatsApp con tu mensaje listo. No guardamos datos en este sitio.",
    greeting: "Hola Overlook, quiero agendar un diagnóstico ejecutivo.",
    fieldName: "Nombre",
    fieldCompany: "Empresa",
    fieldSector: "Sector",
    fieldContext: "Contexto",
  },
  art: {
    route: ["HOY", "Diagnóstico", "Posicionamiento", "Hoja de ruta"],
    signal: ["CONTENIDO", "AUDIOVISUAL", "REDES", "REPORTES"],
    network: ["Ventas", "Stock", "Clientes", "Logística", "Finanzas"],
    plans: {
      showroom: "SHOWROOM",
      stock: "STOCK",
      storage: "ACOPIO",
      yard: "PATIO",
      customs: "ADUANA",
      transit: "EN TRÁNSITO",
      lots: "LOTES · ETAPA 1",
      hvac: "CLIMATIZACIÓN",
      distribution: "DISTRIBUCIÓN",
      control: "CONTROL",
    },
  },
};

const pt: Dictionary = {
  meta: {
    title: "Overlook — Growth & Brand Firm",
    description:
      "Escalamos empresas. Estratégia, marketing, branding, sites e sistemas sob uma única direção. Para empresas que lideram seu setor.",
    ogAlt: "Overlook — Escalamos empresas.",
  },
  ui: {
    skip: "Pular para o conteúdo",
    home: "Overlook — voltar ao início",
    primaryNav: "Principal",
    menu: "Menu",
    close: "Fechar",
    pill: "Diagnóstico executivo",
    cover: "Capa",
    language: "Idioma",
    light: "Modo claro",
    dark: "Modo escuro",
    contact: "Contato",
    location: "Localização",
    social: "Redes",
    backTop: "Voltar ao topo",
    scroll: "Rolar",
    view: "Vista",
    city: "Ciudad del Este",
    country: "Paraguai",
    coords: "25°30′S 54°37′O",
    servicesLine: "Estratégia · Marketing · Branding · Web · Sistemas",
  },
  nav: {
    manifiesto: "Manifesto",
    servicios: "Serviços",
    metodo: "Método",
    sectores: "Setores",
    casos: "Cases",
    principios: "Princípios",
    contacto: "Contato",
  },
  hero: {
    headline: ["Escalamos", "empresas."],
    body: "Estratégia, marketing, branding, sites e sistemas sob uma única direção. Para empresas que lideram seu setor.",
    primaryCta: "Solicitar um diagnóstico executivo",
    secondaryCta: "Ver nosso trabalho",
  },
  manifesto: {
    title: ["Ver o panorama.", "Dirigir do alto."],
    definition: "/ˈoʊ.vɚ.lʊk/ (subst.) — Ponto elevado de onde se observa o panorama.",
    lead: "Overlook significa olhar do alto: ver o que os outros não veem e decidir com clareza.",
    paragraphs: [
      "A maioria das empresas é melhor do que aparenta. Tem produto, equipe e trajetória, mas sua imagem, sua presença digital e sua operação não estão à altura do que valem.",
      "Nós fechamos essa distância. Unimos estratégia, marca, tecnologia e operação em uma única direção, para que cada empresa seja vista, lembrada e funcione como líder.",
    ],
    closingLead: "Não fazemos",
    closingLoose: "peças soltas.",
    closingBuild: "Construímos sistemas de crescimento.",
    position: "Posição",
    declaration: "Declaração",
  },
  services: {
    title: ["Cinco disciplinas.", "Uma única direção."],
    items: [
      {
        index: "01",
        name: "Estratégia",
        statement: "Antes de desenhar, entendemos.",
        body: "Analisamos como sua empresa vende, como opera e como é percebida, e definimos o caminho para crescer.",
        deliverables: ["Diagnóstico executivo", "Posicionamento", "Roteiro estratégico"],
      },
      {
        index: "02",
        name: "Marketing",
        statement: "Conteúdo com direção e resultados que se medem.",
        body: "Gerenciamos sua presença nas redes e suas campanhas com um objetivo: que escolham você.",
        deliverables: ["Estratégia de conteúdo", "Produção audiovisual", "Gestão de redes", "Relatórios mensais"],
      },
      {
        index: "03",
        name: "Branding",
        statement: "Uma marca que fica na memória.",
        body: "Construímos identidades coerentes, sóbrias e difíceis de copiar.",
        deliverables: ["Identidade visual", "Sistema gráfico", "Tom de voz", "Manual de marca"],
      },
      {
        index: "04",
        name: "Web",
        statement: "Feita para vender, não para decorar.",
        body: "Sites corporativos, catálogos e portais que convertem visitas em clientes.",
        deliverables: ["Design", "Desenvolvimento", "Domínio e hospedagem", "Um ano de manutenção"],
      },
      {
        index: "05",
        name: "Sistemas",
        statement: "Sua operação, em um só lugar.",
        body: "Plataformas de gestão sob medida para vendas, estoque, clientes, logística e finanças, construídas para a forma como sua empresa trabalha.",
        deliverables: ["Análise de processos", "Desenvolvimento", "Capacitação", "Suporte"],
      },
    ],
    discipline: "Disciplina",
    deliverables: "entregas",
    deliverablesOf: "Entregas de",
    aligned: "Níveis alinhados",
    axis: "Eixo",
    axisValue: "Uma única direção",
    level: "Nível",
  },
  method: {
    title: ["Do diagnóstico à entrega,", "em menos de 30 dias."],
    steps: [
      { index: "01", name: "Diagnóstico", body: "Entendemos seu negócio, seu mercado e sua concorrência." },
      { index: "02", name: "Proposta", body: "Apresentamos uma demo real antes de você decidir. Sem promessas no ar." },
      { index: "03", name: "Construção", body: "Desenhamos e desenvolvemos marca, site e sistema sob medida." },
      { index: "04", name: "Lançamento", body: "Publicamos, capacitamos sua equipe e medimos desde o primeiro dia." },
      { index: "05", name: "Acompanhamento", body: "Um ano de manutenção incluído. Seguimos com você enquanto você cresce." },
    ],
    markDelivery: "Entrega · < 30 dias",
    markYear: "+ 1 ano de manutenção",
  },
  sectors: {
    title: "Conhecemos como cada setor vende.",
    items: [
      { key: "automotor", index: "01", name: "Automotivo", audience: "Concessionárias e revendas", focus: "Showroom digital, gestão de estoque e acompanhamento de clientes." },
      { key: "agro", index: "02", name: "Agroindústria", audience: "Armazéns, insumos e exportadores", focus: "Presença corporativa e plataformas de campo e vendas." },
      { key: "logistica", index: "03", name: "Logística e aduana", audience: "Despachantes e transportadoras", focus: "Controle de operações em tempo real." },
      { key: "realestate", index: "04", name: "Imobiliário", audience: "Incorporadoras e imobiliárias", focus: "Portais de empreendimentos e gestão de lotes." },
      { key: "industria", index: "05", name: "Indústria e serviços", audience: "Climatização, distribuição, saúde e mais", focus: "Sistemas que organizam a operação." },
    ],
    aerial: "Vista aérea",
    plan: "Planta esquemática",
  },
  cases: {
    title: "O trabalho fala primeiro.",
    body: "Cada projeto, contado em três partes: o desafio, o que construímos e o resultado.",
    parts: ["O desafio", "O que construímos", "O resultado"],
    sheet: "Prancha",
    client: "Cliente",
    industry: "Setor",
    year: "Ano",
    status: "Status",
    preparing: "Em preparação",
    published: "Publicado",
    soon: "Em breve",
    archive: "Arquivo",
    note: "Os cases são publicados com a autorização de cada cliente.",
    empty: "Case em preparação",
  },
  principles: {
    title: "O que não negociamos.",
    items: [
      { index: "01", name: "Critério antes da tendência.", body: "Cada decisão responde a um objetivo de negócio." },
      { index: "02", name: "Sob medida, sempre.", body: "Não usamos templates. Dois clientes nunca recebem o mesmo design." },
      { index: "03", name: "Resultados que se medem.", body: "O que não se mede não se pode melhorar." },
      { index: "04", name: "Vagas limitadas.", body: "Aceitamos poucos projetos por mês para manter o nível." },
      { index: "05", name: "Compromisso de longo prazo.", body: "Um ano de acompanhamento incluído em cada projeto." },
    ],
  },
  contact: {
    title: ["Sua empresa está pronta", "para o próximo nível?"],
    body: "Agende um diagnóstico executivo. Em uma conversa analisamos onde sua empresa está hoje e o que a separa de liderar seu setor.",
    cta: "Agendar diagnóstico pelo WhatsApp",
    name: "Nome *",
    company: "Empresa *",
    sector: "Setor",
    select: "Selecione uma opção",
    other: "Outro",
    message: "O que você quer resolver? (opcional)",
    error: "Preencha seu nome e o da sua empresa para continuar.",
    ok: "Abrimos o WhatsApp com sua mensagem pronta para enviar.",
    help: "O WhatsApp abre com sua mensagem pronta. Não armazenamos dados neste site.",
    greeting: "Olá, Overlook! Quero agendar um diagnóstico executivo.",
    fieldName: "Nome",
    fieldCompany: "Empresa",
    fieldSector: "Setor",
    fieldContext: "Contexto",
  },
  art: {
    route: ["HOJE", "Diagnóstico", "Posicionamento", "Roteiro"],
    signal: ["CONTEÚDO", "AUDIOVISUAL", "REDES", "RELATÓRIOS"],
    network: ["Vendas", "Estoque", "Clientes", "Logística", "Finanças"],
    plans: {
      showroom: "SHOWROOM",
      stock: "ESTOQUE",
      storage: "ARMAZÉM",
      yard: "PÁTIO",
      customs: "ADUANA",
      transit: "EM TRÂNSITO",
      lots: "LOTES · ETAPA 1",
      hvac: "CLIMATIZAÇÃO",
      distribution: "DISTRIBUIÇÃO",
      control: "CONTROLE",
    },
  },
};

const en: Dictionary = {
  meta: {
    title: "Overlook — Growth & Brand Firm",
    description:
      "We scale companies. Strategy, marketing, branding, websites and systems under one direction. For companies that lead their sector.",
    ogAlt: "Overlook — We scale companies.",
  },
  ui: {
    skip: "Skip to content",
    home: "Overlook — back to top",
    primaryNav: "Main",
    menu: "Menu",
    close: "Close",
    pill: "Executive assessment",
    cover: "Home",
    language: "Language",
    light: "Light mode",
    dark: "Dark mode",
    contact: "Contact",
    location: "Location",
    social: "Social",
    backTop: "Back to top",
    scroll: "Scroll",
    view: "View",
    city: "Ciudad del Este",
    country: "Paraguay",
    coords: "25°30′S 54°37′W",
    servicesLine: "Strategy · Marketing · Branding · Web · Systems",
  },
  nav: {
    manifiesto: "Manifesto",
    servicios: "Services",
    metodo: "Method",
    sectores: "Industries",
    casos: "Cases",
    principios: "Principles",
    contacto: "Contact",
  },
  hero: {
    headline: ["We scale", "companies."],
    body: "Strategy, marketing, branding, websites and systems under one direction. For companies that lead their sector.",
    primaryCta: "Request an executive assessment",
    secondaryCta: "See our work",
  },
  manifesto: {
    title: ["See the whole picture.", "Lead from above."],
    definition: "/ˈoʊ.vɚ.lʊk/ (n.) — A high point from which the whole landscape can be seen.",
    lead: "Overlook means looking from above: seeing what others don't and deciding with clarity.",
    paragraphs: [
      "Most companies are better than they look. They have the product, the team and the track record, but their image, their digital presence and their operations don't live up to what they're worth.",
      "We close that gap. We bring strategy, brand, technology and operations together under one direction, so every company looks, is remembered and performs like a leader.",
    ],
    closingLead: "We don't make",
    closingLoose: "loose pieces.",
    closingBuild: "We build growth systems.",
    position: "Position",
    declaration: "Statement",
  },
  services: {
    title: ["Five disciplines.", "One direction."],
    items: [
      {
        index: "01",
        name: "Strategy",
        statement: "Before we design, we understand.",
        body: "We analyze how your company sells, operates and is perceived, and define the path to grow.",
        deliverables: ["Executive assessment", "Positioning", "Roadmap"],
      },
      {
        index: "02",
        name: "Marketing",
        statement: "Content with direction and results you can measure.",
        body: "We manage your social presence and campaigns with one goal: getting you chosen.",
        deliverables: ["Content strategy", "Video production", "Social media management", "Monthly reports"],
      },
      {
        index: "03",
        name: "Branding",
        statement: "A brand people remember.",
        body: "We build identities that are coherent, understated and hard to copy.",
        deliverables: ["Visual identity", "Graphic system", "Tone of voice", "Brand guidelines"],
      },
      {
        index: "04",
        name: "Web",
        statement: "Designed to sell, not to decorate.",
        body: "Corporate websites, catalogs and portals that turn visits into clients.",
        deliverables: ["Design", "Development", "Domain & hosting", "One year of maintenance"],
      },
      {
        index: "05",
        name: "Systems",
        statement: "Your operation, in one place.",
        body: "Custom management platforms for sales, inventory, clients, logistics and finance, built around the way your company works.",
        deliverables: ["Process analysis", "Development", "Training", "Support"],
      },
    ],
    discipline: "Discipline",
    deliverables: "deliverables",
    deliverablesOf: "Deliverables for",
    aligned: "Levels aligned",
    axis: "Axis",
    axisValue: "One direction",
    level: "Level",
  },
  method: {
    title: ["From assessment to delivery,", "in under 30 days."],
    steps: [
      { index: "01", name: "Assessment", body: "We understand your business, your market and your competition." },
      { index: "02", name: "Proposal", body: "We present a real demo before you decide. No empty promises." },
      { index: "03", name: "Build", body: "We design and develop your brand, website and system, made to measure." },
      { index: "04", name: "Launch", body: "We go live, train your team and measure from day one." },
      { index: "05", name: "Partnership", body: "One year of maintenance included. We stay with you as you grow." },
    ],
    markDelivery: "Delivery · < 30 days",
    markYear: "+ 1 year of maintenance",
  },
  sectors: {
    title: "We know how every industry sells.",
    items: [
      { key: "automotor", index: "01", name: "Automotive", audience: "Dealerships and car lots", focus: "Digital showroom, inventory management and client follow-up." },
      { key: "agro", index: "02", name: "Agribusiness", audience: "Grain storage, supplies and exporters", focus: "Corporate presence and field and sales platforms." },
      { key: "logistica", index: "03", name: "Logistics & customs", audience: "Customs brokers and carriers", focus: "Real-time operations control." },
      { key: "realestate", index: "04", name: "Real estate", audience: "Developers and real estate agencies", focus: "Project portals and lot management." },
      { key: "industria", index: "05", name: "Industry & services", audience: "HVAC, distribution, healthcare and more", focus: "Systems that bring order to operations." },
    ],
    aerial: "Aerial view",
    plan: "Schematic plan",
  },
  cases: {
    title: "The work speaks first.",
    body: "Every project, told in three parts: the challenge, what we built and the result.",
    parts: ["The challenge", "What we built", "The result"],
    sheet: "Sheet",
    client: "Client",
    industry: "Industry",
    year: "Year",
    status: "Status",
    preparing: "In preparation",
    published: "Published",
    soon: "Coming soon",
    archive: "Archive",
    note: "Cases are published with each client's authorization.",
    empty: "Case in preparation",
  },
  principles: {
    title: "What we don't compromise on.",
    items: [
      { index: "01", name: "Judgment over trends.", body: "Every decision serves a business goal." },
      { index: "02", name: "Custom, always.", body: "No templates. Two clients never get the same design." },
      { index: "03", name: "Results you can measure.", body: "What isn't measured can't be improved." },
      { index: "04", name: "Limited availability.", body: "We take on few projects each month to keep the standard high." },
      { index: "05", name: "Long-term commitment.", body: "One year of support included in every project." },
    ],
  },
  contact: {
    title: ["Is your company ready", "for the next level?"],
    body: "Book an executive assessment. In one conversation we look at where your company stands today and what separates it from leading its sector.",
    cta: "Book an assessment on WhatsApp",
    name: "Name *",
    company: "Company *",
    sector: "Industry",
    select: "Select an option",
    other: "Other",
    message: "What do you want to solve? (optional)",
    error: "Enter your name and your company's name to continue.",
    ok: "WhatsApp is open with your message ready to send.",
    help: "WhatsApp opens with your message ready. We don't store any data on this site.",
    greeting: "Hi Overlook, I'd like to book an executive assessment.",
    fieldName: "Name",
    fieldCompany: "Company",
    fieldSector: "Industry",
    fieldContext: "Context",
  },
  art: {
    route: ["TODAY", "Assessment", "Positioning", "Roadmap"],
    signal: ["CONTENT", "VIDEO", "SOCIAL", "REPORTS"],
    network: ["Sales", "Inventory", "Clients", "Logistics", "Finance"],
    plans: {
      showroom: "SHOWROOM",
      stock: "INVENTORY",
      storage: "STORAGE",
      yard: "YARD",
      customs: "CUSTOMS",
      transit: "IN TRANSIT",
      lots: "LOTS · PHASE 1",
      hvac: "HVAC",
      distribution: "DISTRIBUTION",
      control: "CONTROL",
    },
  },
};

const ar: Dictionary = {
  meta: {
    title: "Overlook — Growth & Brand Firm",
    description:
      "نرتقي بالشركات. الاستراتيجية والتسويق والهوية والمواقع والأنظمة تحت إدارة واحدة. للشركات التي تقود قطاعاتها.",
    ogAlt: "Overlook — نرتقي بالشركات.",
  },
  ui: {
    skip: "الانتقال إلى المحتوى",
    home: "Overlook — العودة إلى البداية",
    primaryNav: "التنقل الرئيسي",
    menu: "القائمة",
    close: "إغلاق",
    pill: "التشخيص التنفيذي",
    cover: "البداية",
    language: "اللغة",
    light: "الوضع الفاتح",
    dark: "الوضع الداكن",
    contact: "تواصل",
    location: "الموقع",
    social: "الشبكات",
    backTop: "العودة إلى الأعلى",
    scroll: "مرّر",
    view: "زاوية",
    city: "سيوداد ديل إستي",
    country: "باراغواي",
    coords: "25°30′S 54°37′W",
    servicesLine: "الاستراتيجية · التسويق · الهوية · الويب · الأنظمة",
  },
  nav: {
    manifiesto: "البيان",
    servicios: "الخدمات",
    metodo: "المنهجية",
    sectores: "القطاعات",
    casos: "الأعمال",
    principios: "المبادئ",
    contacto: "تواصل",
  },
  hero: {
    headline: ["نرتقي", "بالشركات."],
    body: "الاستراتيجية والتسويق والهوية والمواقع والأنظمة تحت إدارة واحدة. للشركات التي تقود قطاعاتها.",
    primaryCta: "اطلب تشخيصًا تنفيذيًا",
    secondaryCta: "شاهد أعمالنا",
  },
  manifesto: {
    title: ["رؤية الصورة كاملة.", "القيادة من الأعلى."],
    definition: "(اسم) — نقطة مرتفعة يُرى منها المشهد كاملًا.",
    lead: "Overlook تعني النظر من الأعلى: أن ترى ما لا يراه الآخرون وأن تقرّر بوضوح.",
    paragraphs: [
      "معظم الشركات أفضل مما تبدو عليه. لديها المنتج والفريق والخبرة، لكن صورتها وحضورها الرقمي وعملياتها ليست بمستوى قيمتها الحقيقية.",
      "نحن نسدّ هذه الفجوة. نجمع الاستراتيجية والعلامة والتقنية والعمليات في اتجاه واحد، لتبدو كل شركة وتُذكَر وتعمل كشركة رائدة.",
    ],
    closingLead: "لا نصنع",
    closingLoose: "قطعًا متفرقة.",
    closingBuild: "نبني أنظمة للنمو.",
    position: "الموقف",
    declaration: "بيان",
  },
  services: {
    title: ["خمسة تخصصات.", "اتجاه واحد."],
    items: [
      {
        index: "01",
        name: "الاستراتيجية",
        statement: "قبل أن نصمّم، نفهم.",
        body: "نحلّل كيف تبيع شركتك وكيف تعمل وكيف يُنظر إليها، ونحدّد طريق النمو.",
        deliverables: ["التشخيص التنفيذي", "التموضع", "خارطة الطريق"],
      },
      {
        index: "02",
        name: "التسويق",
        statement: "محتوى له اتجاه ونتائج قابلة للقياس.",
        body: "ندير حضورك على وسائل التواصل وحملاتك بهدف واحد: أن يختاروك.",
        deliverables: ["استراتيجية المحتوى", "الإنتاج المرئي", "إدارة الحسابات", "تقارير شهرية"],
      },
      {
        index: "03",
        name: "الهوية",
        statement: "علامة لا تُنسى.",
        body: "نبني هويات متماسكة ورصينة يصعب تقليدها.",
        deliverables: ["الهوية البصرية", "النظام الجرافيكي", "نبرة الصوت", "دليل العلامة"],
      },
      {
        index: "04",
        name: "الويب",
        statement: "مصمَّم ليبيع، لا ليزيّن.",
        body: "مواقع مؤسسية وكتالوجات وبوابات تحوّل الزيارات إلى عملاء.",
        deliverables: ["التصميم", "التطوير", "النطاق والاستضافة", "سنة من الصيانة"],
      },
      {
        index: "05",
        name: "الأنظمة",
        statement: "عملياتك في مكان واحد.",
        body: "منصات إدارة مخصّصة للمبيعات والمخزون والعملاء والخدمات اللوجستية والمالية، مبنية على طريقة عمل شركتك.",
        deliverables: ["تحليل العمليات", "التطوير", "التدريب", "الدعم"],
      },
    ],
    discipline: "تخصص",
    deliverables: "مخرجات",
    deliverablesOf: "مخرجات",
    aligned: "مستويات متوازية",
    axis: "المحور",
    axisValue: "اتجاه واحد",
    level: "المستوى",
  },
  method: {
    title: ["من التشخيص إلى التسليم،", "في أقل من 30 يومًا."],
    steps: [
      { index: "01", name: "التشخيص", body: "نفهم عملك وسوقك ومنافسيك." },
      { index: "02", name: "العرض", body: "نقدّم نموذجًا حقيقيًا قبل أن تقرّر. بلا وعود في الهواء." },
      { index: "03", name: "البناء", body: "نصمّم ونطوّر العلامة والموقع والنظام حسب المقاس." },
      { index: "04", name: "الإطلاق", body: "ننشر، وندرّب فريقك، ونقيس من اليوم الأول." },
      { index: "05", name: "المرافقة", body: "سنة صيانة مشمولة. نستمر معك بينما تنمو." },
    ],
    markDelivery: "التسليم · أقل من 30 يومًا",
    markYear: "+ سنة من الصيانة",
  },
  sectors: {
    title: "نعرف كيف يبيع كل قطاع.",
    items: [
      { key: "automotor", index: "01", name: "السيارات", audience: "الوكالات ومعارض السيارات", focus: "صالة عرض رقمية وإدارة المخزون ومتابعة العملاء." },
      { key: "agro", index: "02", name: "الصناعات الزراعية", audience: "مراكز التخزين والمستلزمات والمصدّرون", focus: "حضور مؤسسي ومنصات للحقل والمبيعات." },
      { key: "logistica", index: "03", name: "اللوجستيات والجمارك", audience: "المخلّصون الجمركيون وشركات النقل", focus: "التحكم في العمليات في الوقت الفعلي." },
      { key: "realestate", index: "04", name: "العقارات", audience: "المطوّرون والوكالات العقارية", focus: "بوابات للمشاريع وإدارة قطع الأراضي." },
      { key: "industria", index: "05", name: "الصناعة والخدمات", audience: "التكييف والتوزيع والصحة وغيرها", focus: "أنظمة تنظّم العمليات." },
    ],
    aerial: "منظر جوي",
    plan: "مخطط تخطيطي",
  },
  cases: {
    title: "العمل يتحدث أولًا.",
    body: "كل مشروع يُروى في ثلاثة أجزاء: التحدي، وما بنيناه، والنتيجة.",
    parts: ["التحدي", "ما بنيناه", "النتيجة"],
    sheet: "اللوحة",
    client: "العميل",
    industry: "القطاع",
    year: "السنة",
    status: "الحالة",
    preparing: "قيد الإعداد",
    published: "منشور",
    soon: "قريبًا",
    archive: "الأرشيف",
    note: "تُنشر الأعمال بموافقة كل عميل.",
    empty: "عمل قيد الإعداد",
  },
  principles: {
    title: "ما لا نتنازل عنه.",
    items: [
      { index: "01", name: "الحكمة قبل الموضة.", body: "كل قرار يخدم هدفًا تجاريًا." },
      { index: "02", name: "حسب المقاس، دائمًا.", body: "لا نستخدم قوالب جاهزة. لا يحصل عميلان على التصميم نفسه." },
      { index: "03", name: "نتائج قابلة للقياس.", body: "ما لا يُقاس لا يمكن تحسينه." },
      { index: "04", name: "أماكن محدودة.", body: "نقبل عددًا قليلًا من المشاريع شهريًا للحفاظ على المستوى." },
      { index: "05", name: "التزام طويل الأمد.", body: "سنة من المرافقة مشمولة في كل مشروع." },
    ],
  },
  contact: {
    title: ["هل شركتك مستعدة", "للمستوى التالي؟"],
    body: "احجز تشخيصًا تنفيذيًا. في محادثة واحدة نحلّل أين تقف شركتك اليوم وما الذي يفصلها عن قيادة قطاعها.",
    cta: "احجز التشخيص عبر واتساب",
    name: "الاسم *",
    company: "الشركة *",
    sector: "القطاع",
    select: "اختر خيارًا",
    other: "أخرى",
    message: "ما الذي تريد حلّه؟ (اختياري)",
    error: "أدخل اسمك واسم شركتك للمتابعة.",
    ok: "فتحنا واتساب ورسالتك جاهزة للإرسال.",
    help: "يُفتح واتساب ورسالتك جاهزة. لا نحتفظ بأي بيانات في هذا الموقع.",
    greeting: "مرحبًا Overlook، أودّ حجز تشخيص تنفيذي.",
    fieldName: "الاسم",
    fieldCompany: "الشركة",
    fieldSector: "القطاع",
    fieldContext: "التفاصيل",
  },
  art: {
    route: ["اليوم", "التشخيص", "التموضع", "خارطة الطريق"],
    signal: ["محتوى", "مرئي", "تواصل", "تقارير"],
    network: ["المبيعات", "المخزون", "العملاء", "اللوجستيات", "المالية"],
    plans: {
      showroom: "صالة العرض",
      stock: "المخزون",
      storage: "التخزين",
      yard: "الساحة",
      customs: "الجمارك",
      transit: "في الطريق",
      lots: "قطع · المرحلة 1",
      hvac: "التكييف",
      distribution: "التوزيع",
      control: "التحكم",
    },
  },
};

export const dictionaries: Record<Locale, Dictionary> = { es, pt, en, ar };
