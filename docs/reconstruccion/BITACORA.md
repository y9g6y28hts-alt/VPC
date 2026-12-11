# Bitácora de ejecución — MESSUTI

## Entrega 1 · 2026-12-11 · Etapas 2 y 3 (base + reconstrucción con esquema ilustrativo)

### Qué se completó

**Arquitectura (Etapa 2)**: app nueva `messuti/` (Next.js 16.5.1, React 19, TypeScript estricto). Separada de `motor-haus/`, que no se tocó.

| Módulo | Ruta | Contenido |
|---|---|---|
| Idiomas | `src/i18n/` | ES / EN / PT; rutas `/es`, `/en`, `/pt`; redirección por idioma del navegador y por cookie; metadatos con `hreflang` y canónica |
| Sistema de diseño | `src/design-system/` | Tokens de color, tipografía, espaciado y movimiento en un único archivo (`globals.css`); botones, sellos de veracidad, formularios, selector de idioma, logotipo provisional |
| Movimiento | `src/motion/` | GSAP + ScrollTrigger como única librería de animación; revelado de líneas; movimiento reducido |
| Datos | `src/data/`, `src/content/` | Modelo con procedencia por campo (`confirmado` / `ilustrativo` / `pendiente`); lógica de filtros que excluye lo no confirmado; esquema ilustrativo de plantas |
| Showroom | `src/showroom/` | Escena 3D, relato por scroll, edificio interactivo, plantas, ficha, listado, menú, transición de color |
| Consultas | `src/leads/` | Server Action con validación `zod`, campo trampa y tiempo mínimo, límite por IP, huella de IP (sin IP en claro), persistencia en Supabase; migración SQL con RLS y límite en base |
| Corporativo | `src/corporate/`, `src/app/[lang]/` | Inicio, principios, desarrollos, inversión, contacto |

**Seguridad de dependencias**: Next 16.4.2 tenía avisos de seguridad publicados. Se actualizó a 16.5.1 y `npm audit` reporta 0 vulnerabilidades.

### Estado de las 41 funcionalidades

Estados: **Construida** = funciona hoy. **Esquema** = funciona sobre el esquema ilustrativo y está rotulada como tal. **Lista, sin material** = el código está hecho y se activa sola cuando se carga el material. **Pendiente** = falta implementar.

| F | Funcionalidad | Estado | Notas |
|---|---|---|---|
| F01 | Portada cinematográfica | Construida | Titular, eyebrow con dato confirmado (Encarnación · Paraguay), 2 botones. Las cifras clave quedan ocultas hasta tener datos |
| F02 | Panel flotante de nivel | Pendiente | Requiere datos de pisos |
| F03 | Etiquetas ancladas al edificio | Esquema | Se reposicionan en cada cuadro siguiendo el borde del volumen |
| F04 | Cambio de vista | Construida | Día / Atardecer con transición de luz (no son renders) |
| F05 | Fondo rotativo | Lista, sin material | Necesita renders oficiales |
| F06 | Navegación por capítulos | Construida | 01 Edificio · 02 Unidades · 03 Ubicación + Consultar |
| F07 | Menú lateral | Construida | 12 ítems; los que no tienen material se marcan "Pendiente" y llevan a una página que lo explica |
| F08 | Acercamiento a la fachada | Esquema | Cámara ligada al scroll |
| F09 | Transición exterior → maqueta | Esquema | Los niveles superiores se elevan y aparece la maqueta |
| F10 | Maqueta isométrica | Esquema | Extruida desde el mismo esquema que la planta 2D |
| F11 | Recorrido por ambientes | Pendiente | Necesita renders interiores; el relato usa 3 capítulos de texto |
| F12 | Vista aérea / volumen | Esquema | Volumen 3D ilustrativo con zonas seleccionables y giro con arrastre |
| F13 | Transición de color de marca | Construida | Cortina de color al entrar a una planta |
| F14 | Selector de pisos | Esquema | Niveles ilustrativos; la brújula se omite porque la orientación no está confirmada |
| F15 | Planta interactiva | Esquema | SVG vectorial |
| F16 | Color por tipología o estado | Lista, sin material | Sin datos no se colorea |
| F17 | Píldora por unidad | Esquema | |
| F18 | Resaltado al pasar | Construida | |
| F19 | Zoom y desplazamiento | Construida | Rueda, pellizco, arrastre y botones |
| F20 | Popup de unidad | Esquema | |
| F21 | Ficha de unidad | Esquema | Todos los campos muestran "A confirmar". Enlace propio por unidad (`?unidad=`) |
| F22 | Acciones de la ficha | Construida | Consultar (lleva el contexto de la unidad), WhatsApp (oculto sin número), compartir |
| F23 | Barra de vistas de la unidad | Lista, sin material | Galería, planta 3D y planos se abren en el visor cuando hay medios |
| F24 | Planta 3D amoblada | Lista, sin material | |
| F25 | Plano 2D con medidas | Lista, sin material | Solo con plano oficial |
| F26 | Galería | Lista, sin material | Visor con flechas, teclado y deslizamiento |
| F27–F31 | Tour 360° | Pendiente | El visor se implementa junto con las panorámicas (sin ellas no se puede probar) |
| F32 | Amenities | Lista, sin material | Página de estado |
| F33 | Avance de obra | Lista, sin material | Página de estado |
| F34 | Ubicación con mapa | Pendiente | Ciudad confirmada; dirección y proveedor de mapa pendientes |
| F35 | Listado de unidades | Lista, sin material | Estado vacío honesto con llamada a consultar |
| F36 | Filtros de unidades | Lista, sin material | Lógica probada con pruebas unitarias; filtros guardados en la URL |
| F37 | Áreas, Unidad modelo, Video, Brochure | Lista, sin material | Páginas de estado |
| F38 | Consulta / contacto | Construida | Validación, antispam, límite y persistencia |
| F39 | WhatsApp | Lista, sin material | Falta el número oficial |
| F40 | Compartir unidad | Construida | |
| F41 | Aviso legal | Construida | Texto provisional a validar por asesoría legal |

### Pruebas realizadas

| Prueba | Resultado |
|---|---|
| `tsc --noEmit` | Sin errores |
| `next build` | 49 páginas generadas, sin errores |
| Pruebas unitarias (filtros, procedencia, idioma) | 6 de 6 aprobadas |
| Redirección por idioma (`Accept-Language: pt-BR` → `/pt`) | Correcta |
| Formulario vacío | Muestra los 4 errores de campo |
| Formulario válido en desarrollo | Guardado con el contexto "MESSUTI ONE · Unidad ilustrativa B" |
| Formulario válido en producción sin Supabase | Informa "no disponible"; no simula el envío |
| Límite de envíos | El sexto envío seguido se bloquea |
| Capturas en navegador real: 1440 px, iPhone 13 y movimiento reducido | Revisadas una por una (`qa/`) |
| Consola del navegador | Sin errores |
| Lighthouse móvil, corporativo `/es` | Rendimiento 97 · Accesibilidad 100 · Buenas prácticas 100 · LCP 2,6 s · CLS 0 |
| Lighthouse móvil, planta `/es/messuti-one/pisos/nivel-tipo` | Rendimiento 91 · Accesibilidad 96 · CLS 0,001 |
| Lighthouse móvil, páginas 3D | Rendimiento 65 · Accesibilidad 100. **No representativo**: el contenedor no tiene GPU y dibuja WebGL por software. Hay que medirlo en iPhone y Android reales |

SEO en Lighthouse marca 66 a propósito: el sitio está con `noindex` hasta el lanzamiento.

### Problemas encontrados y corregidos

1. Lienzo 3D y titular invisibles: la animación de entrada tomaba como destino el estado oculto. Se reescribió con estados explícitos y entrada por CSS (mejora además el LCP).
2. La ficha no aparecía: conflicto entre la transformación CSS y GSAP. Ahora GSAP controla la posición desde el inicio.
3. El toque en una unidad no abría el popup: la captura del puntero desviaba el clic. Ahora se captura solo al arrastrar.
4. Atardecer saturado y vidrios planos: se agregaron reflejos de entorno, luz más sobria, parasoles más finos y caras superiores sin textura.
5. Etiquetas superpuestas al edificio: ahora se anclan al borde derecho proyectado de cada zona.
6. Lazo de render permanente en la portada: ahora solo se dibuja cuando cambia el scroll o la luz.
7. En celular, la barra superior se partía en dos filas y el titular quedaba tapado: se corrigió el encuadre y la barra.
8. Contraste insuficiente y botón sin nombre accesible: corregidos.

### Qué falta (sin depender de material)

- Recorrido por ambientes (F11) con el formato de tarjetas de V1, listo para recibir renders.
- Panel flotante de nivel (F02) y versión móvil con selector horizontal en el edificio.
- Visor 360° (F27–F31), cuando haya al menos una panorámica de prueba.
- CMS y panel de administración (requiere aprobación, ver abajo).
- Auditoría de seguridad formal y cabecera CSP.
- Medición en dispositivos reales.

### Dependencias externas (por prioridad)

1. Planos oficiales de MESSUTI ONE.
2. Logo vectorial, colores y tipografías de MESSUTI. Hoy todo es provisional y se cambia en `globals.css`, `Wordmark.tsx` y `app/icon.svg`.
3. Tabla de unidades. 4. Renders. 5. Panorámicas 360°. 6. Dirección, amenities y fotos de obra. 7. Correo, número de WhatsApp y textos legales.

### Decisiones que requieren aprobación

| Tema | Propuesta |
|---|---|
| Textos corporativos provisionales | Lema del brief + 4 principios (Arquitectura, Visión, Calidad, Seriedad) redactados como intención, sin hechos. Validar o reemplazar |
| Supabase | Crear un proyecto para las consultas (el plan gratuito alcanza). Sin esto, en producción el formulario no envía |
| CMS | Sanity (plan gratuito) o panel de Supabase |
| Mapa | MapLibre + MapTiler |
| Indexación | `noindex` hasta el lanzamiento |
