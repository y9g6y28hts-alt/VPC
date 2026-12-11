# MESSUTI ONE — Dirección definitiva: reconstrucción completa y mejora

Complementa `RECONSTRUCCION.md` (análisis de V1, V2 y V3). Fecha: 2026-12-11.
Estado: **propuesta para autorizar. No se escribió código.**

Regla base del documento: MESSUTI ONE conserva **todas** las funcionalidades, recorridos, transiciones e interacciones observadas en V1, V2 y V3, y las mejora. Lo que cambia es la marca y el contenido: todo será de MESSUTI. Ningún logo, render, plano, texto ni dato de AURUM, PORTLAND/Palmera Golf o Urubó se usa en el producto.

---

## 0. Aclaración clave sobre los planos

Las plantas que se ven en V2 y V3 son **de otros edificios** (Palmera Golf y la torre de Urubó). No describen MESSUTI ONE. Reconstruir a partir de ellas daría distribuciones de otro proyecto presentadas como propias. Por eso:

- De los videos se toma **el modo de visualizar** (planta cenital, colores por tipología, selector de pisos, píldoras por unidad, ficha) y **no la distribución**.
- La geometría de MESSUTI ONE se construye solo con fuentes de MESSUTI (ver §4). Hasta tenerla, se usa una representación **esquemática y declarada como tal** (ver §3).

---

## 1. Inventario completo de funcionalidades que se conservan

Origen: V1, V2, V3 = video de referencia. Estado de contenido: **R** = se puede construir ya con recursos de MESSUTI disponibles o genéricos; **M** = necesita material de MESSUTI (fotos, renders, textos); **D** = necesita datos oficiales (planos, unidades, precios); **C** = queda conceptual hasta recibir información oficial.

### 1.1 Llegada y presentación del edificio

| # | Funcionalidad | Origen | Detalle a conservar | Mejora prevista | Contenido |
|---|---|---|---|---|---|
| F01 | Portada cinematográfica | V1, V3 | Edificio a pantalla completa, titular editorial, eyebrow, 2 botones, cifras clave al pie | Imagen en alta resolución con carga progresiva; texto revelado por líneas | M (cifras: D) |
| F02 | Panel flotante de nivel | V1 | Panel translúcido con número de piso grande, mini planta, tipología, datos y "Ver plantas" | Conectado al selector de pisos real (F12) | D / C |
| F03 | Etiquetas ancladas al edificio | V3 | Píldoras sobre la fachada que señalan pisos o zonas y llevan a su sección | Posición recalculada por tamaño de pantalla; aparición escalonada | M / D |
| F04 | Cambio de vista exterior | V3 | Vista A / Vista B (día, atardecer, otro ángulo) | Fundido cruzado sin salto de encuadre | M |
| F05 | Fondo rotativo de portada | V2 | Secuencia de renders detrás del título | Ken Burns sutil; se detiene con reducción de movimiento | M |
| F06 | Navegación superior por capítulos | V1, V3 | Pestañas numeradas (01 Exterior · 02 Unidades · 03 Ubicación…) + botón de consulta destacado | Indicador del capítulo activo; versión móvil en menú | R |
| F07 | Menú lateral completo | V2 | Panel con logo, ítems con ícono, ítem activo en barra de color de marca, redes al pie | Mismos ítems, con atajos de teclado y foco accesible | R |

### 1.2 Recorrido arquitectónico (scroll storytelling)

| # | Funcionalidad | Origen | Detalle | Mejora | Contenido |
|---|---|---|---|---|---|
| F08 | Acercamiento a la fachada | V1 | La cámara avanza hacia el edificio y la interfaz se desvanece | Ligado al scroll y reversible | M (video o secuencia) |
| F09 | Transición exterior → maqueta | V1 | Paso rápido de fachada a maqueta isométrica | Fundido o máscara en lugar de cortes duros | M / C |
| F10 | Maqueta isométrica de unidad | V1 | Departamento en corte blanco que rota y gana materiales | Modelo conceptual hasta tener planos (ver §3) | C |
| F11 | Recorrido por ambientes con tarjeta | V1 | Vista a altura de ojos; tarjeta translúcida por ambiente (eyebrow, título, texto, 3 datos) | Tarjetas sincronizadas con el scroll; navegación por puntos | M (textos) / D (datos) |

### 1.3 Exploración del edificio, pisos y unidades

| # | Funcionalidad | Origen | Detalle | Mejora | Contenido |
|---|---|---|---|---|---|
| F12 | Vista aérea / volumen del edificio | V2 | Vista aérea del conjunto; tocar un edificio o piso para entrar | Si MESSUTI ONE es una sola torre: volumen 3D con pisos seleccionables | M / C |
| F13 | Transición de color de marca | V2 | Pantalla plana de color (~0,6 s) entre vista aérea y planta | Se conserva como recurso de transición, con el color MESSUTI | R |
| F14 | Selector vertical de pisos | V2, V3 | Columna con números de piso, activo resaltado, brújula | Pisos deshabilitados si no hay datos; teclado y flechas | D |
| F15 | Planta de piso interactiva | V2, V3 | Planta cenital (3D en V2, coloreada en V3) | Vectorial, nítida a cualquier zoom | C → D |
| F16 | Identificación por color | V3 | Unidades coloreadas por tipología o estado + leyenda | Leyenda explícita; no depende solo del color | D |
| F17 | Píldora de unidad | V3 | Etiqueta con código sobre cada unidad | Siempre legible al hacer zoom | D |
| F18 | Hover / toque sobre unidad | V3 | Borde resaltado | Previsualización mínima (código, tipología) | D |
| F19 | Zoom y desplazamiento de planta | V3 | Pellizcar y arrastrar | Límites, doble toque, botones +/– | C → D |
| F20 | Popup de unidad | V2 | Tarjeta centrada: estado, código, edificio, tipología, m², "Explorar unidad", "Consultar disponibilidad" | — | D |
| F21 | Ficha de unidad | V2, V3 | Panel lateral: foto, código, estado, precio (V3), superficies (V2), tipología, baños, características, compartir, aviso legal | Se fusionan ambas fichas; enlace directo compartible por unidad | D |
| F22 | Acciones de la ficha | V2, V3 | Explorar · Recorrer en 360° · Ver renders · Consultar disponibilidad · Consultar por WhatsApp | Cada botón solo aparece si su recurso existe | M / D |
| F23 | Barra de vistas de la unidad | V2 | Galería · Planta 3D · Planos · Tour 360° | Transición suave entre visores | M / D |
| F24 | Planta 3D amoblada de la unidad | V2 | Vista cenital amoblada | Conceptual hasta tener planos | C |
| F25 | Plano 2D con medidas por ambiente | V2 | Dormitorio, baño, estar-comedor, balcón con medidas | **Solo con planos oficiales** | D (no se aproxima) |
| F26 | Galería de renders | V2, V3 | Pantalla completa con flechas | Deslizar, teclado, contador, carga progresiva | M |

### 1.4 Tour 360°

| # | Funcionalidad | Origen | Detalle | Mejora | Contenido |
|---|---|---|---|---|---|
| F27 | Panorama navegable | V2, V3 | Arrastrar para mirar alrededor | Giroscopio opcional en móvil | M (panorámicas) |
| F28 | Hotspots de desplazamiento | V3 | Círculos en el piso para moverse entre puntos | Transición con avance hacia el punto | M |
| F29 | Tira de escenas | V2 | Miniaturas plegables al pie | — | M |
| F30 | Nombre de ambiente y mini plano | V3 | "Habitación 1" + mini plano con posición | Mini plano conceptual hasta tener planos | M / C |
| F31 | Etiquetas en la escena | V3 | "Living" flotando en el espacio | — | M |

### 1.5 Proyecto, contexto y comercial

| # | Funcionalidad | Origen | Detalle | Mejora | Contenido |
|---|---|---|---|---|---|
| F32 | Amenities | V2 | Carrusel a pantalla completa con nombre en chip | Texto descriptivo por amenity | M |
| F33 | Avance de obra | V2 | Fotos con chip de fecha y flechas | Línea de tiempo por fecha | M (fotos fechadas reales) |
| F34 | Ubicación con mapa | V2, V3 | Mapa satelital con zoom animado de entrada y marcadores con etiqueta | Filtros por categoría de punto de interés | M (ubicación y puntos reales) |
| F35 | Listado de unidades | V3 | Título, contadores por tipología, grilla de tarjetas | — | D |
| F36 | Filtros de unidades | V3 | Pisos múltiples, letras/tipos, "Todos", "Limpiar"; contadores que se actualizan | Filtros en la URL (compartibles) | D |
| F37 | Áreas, Unidad Modelo, Video, Brochure | V2 (ítems del menú, no abiertos) | Se conservan como secciones | Contenido a definir | M |
| F38 | Consulta / Contacto | V2, V3 | "Consultar", "Consultar disponibilidad" | Formulario real con validación en servidor y registro de consultas | R |
| F39 | WhatsApp flotante y por unidad | V2, V3 | Botón fijo + botón en ficha con mensaje que incluye la unidad | — | R (número oficial) |
| F40 | Compartir unidad | V2 | Ícono de compartir | Enlace con vista previa | R |
| F41 | Aviso legal | V2 | Enlace en la ficha | Texto legal oficial | M |

### 1.6 Funcionalidades que añade el brief (no están en los videos)

Idioma ES/EN/PT, accesibilidad y reducción de movimiento, SEO, analítica respetuosa de la privacidad, administración de contenido sin tocar código, y conexión con el sitio corporativo.

---

## 2. Cómo se integran las tres experiencias

Un único recorrido con tres capas que corresponden a los tres videos:

```
CAPA 1 — RELATO (V1)                CAPA 2 — EXPLORACIÓN (V3 + V2)           CAPA 3 — DETALLE Y COMERCIAL (V2 + V3)
Portada cinematográfica      ─►     Edificio con etiquetas y vistas    ─►    Ficha de unidad
Acercamiento a fachada              Selector de pisos                         Galería · Planta 3D · Planos · Tour 360°
Maqueta → recorrido por ambientes   Planta por colores + píldoras             Consultar · WhatsApp · Compartir
                                    Listado y filtros de unidades
                     Capítulos transversales (menú V2 + pestañas V3):
                     Amenities · Avance de obra · Ubicación · Video · Brochure · Contacto
```

Criterios de integración:

- **Navegación:** pestañas numeradas arriba (V3) para los capítulos principales y menú lateral completo (V2) para todo lo demás. Ambos siempre disponibles.
- **Dos formas de entrar:** el relato guiado con scroll (V1) para quien llega por primera vez, y acceso directo a "Unidades" para quien ya sabe lo que busca. El relato termina en la exploración, nunca en un callejón sin salida.
- **Un solo lenguaje visual:** la identidad MESSUTI (logo y colores sin cambios) aplicada a los componentes de los tres videos. Se elige un solo sistema: paneles de vidrio sobre imagen (V1/V3) para la experiencia inmersiva, y fondo claro (V2) para fichas y listados, con la misma tipografía y el mismo color de acento.
- **Una sola fuente de datos:** la misma unidad alimenta la planta, la ficha, el listado y los filtros. Un cambio de estado se ve en todas partes a la vez.
- **Transiciones:** se conservan las del original (zoom de cámara, transición de color, deslizamiento de paneles, zoom de mapa, avance en el 360°). Se reemplazan los cortes duros de V1 por fundidos o máscaras.

---

## 3. Qué se puede reconstruir sin planos

Principio: **se puede mostrar cómo funciona la exploración sin afirmar cómo es el edificio.**

| Elemento | Qué se puede hacer ahora | Cómo se presenta |
|---|---|---|
| Sistema de exploración completo | Selector de pisos, planta interactiva, colores, píldoras, zoom, ficha, filtros, listado, todo con su lógica real | El software es real; los datos se marcan según su estado |
| Planta de piso | **Esquema ilustrativo**: diagrama abstracto de bloques (no muros, no medidas, no orientación), con estilo gráfico definitivo | Sello visible "Esquema ilustrativo — no representa la distribución real" |
| Volumen del edificio | Modelo 3D simplificado a partir de **fotos o renders oficiales de la fachada** de MESSUTI ONE, si existen: altura relativa y cantidad de pisos visibles en la imagen | Solo se modela lo que se ve en el material oficial; la cantidad de pisos queda pendiente si no se confirma |
| Maqueta isométrica (F10) | Isométrica genérica estilizada, sin distribución concreta, para conservar la transición | Rotulada como ilustrativa |
| Recorrido por ambientes (F11) | Con renders interiores oficiales, si los hay | Tarjetas sin datos numéricos hasta tenerlos |
| Ficha de unidad | Componente completo; campos sin dato muestran "A confirmar", nunca un valor estimado | — |
| Tour 360° | Visor completo; funciona con cualquier panorámica oficial | Sin panorámicas, el botón no aparece |
| Mapa | Visor con ubicación aproximada de la zona si no hay dirección exacta | "Ubicación aproximada" hasta confirmar |
| Transiciones y animaciones | Todas | — |

**Lo que no se aproxima nunca:** cantidad de pisos o de departamentos, distribuciones, medidas, superficies, orientación, tipologías, precios, disponibilidad. Tampoco el plano 2D con medidas (F25): sin plano oficial no existe esa vista.

Sistema de veracidad en los datos: cada dato lleva un campo de procedencia con uno de tres valores, que el sitio muestra:

| Valor | Significado | Visual en el sitio |
|---|---|---|
| `confirmado` | Viene de documento oficial de MESSUTI (se guarda la fuente) | Normal |
| `ilustrativo` | Representación visual sin valor técnico | Sello "Esquema ilustrativo" |
| `pendiente` | Falta el dato | "A confirmar"; o el elemento se oculta |

Un dato `pendiente` o `ilustrativo` no puede usarse para filtros, contadores ni precios.

---

## 4. Recursos adicionales necesarios

| Recurso | Desbloquea | Dónde conseguirlo | Alternativa provisional honesta |
|---|---|---|---|
| Logo vectorial, colores, tipografías de MESSUTI | Todo | Equipo de marca / diseñador original | Ninguna; es imprescindible |
| Planos de arquitectura (plantas por piso, PDF o DWG) | F14–F19, F24, F25, F30 | Estudio de arquitectura del proyecto; legajo aprobado por la Municipalidad de Encarnación; brochure comercial | Esquema ilustrativo (§3) |
| Tabla de unidades (código, piso, tipología, superficies, orientación, estado, precio si se publica) | F16–F21, F35, F36 | Área comercial de MESSUTI | Componentes con "A confirmar" |
| Renders exteriores en alta resolución (idealmente 2 ángulos y 2 horarios) | F01, F03, F04, F05 | Estudio de render | Fotografía de obra |
| Renders interiores por ambiente | F11, F26 | Estudio de render | Ocultar recorrido de ambientes |
| Modelo 3D (SketchUp, Revit, GLB) | F08–F12, F24 | Estudio de arquitectura o de render | Volumen simplificado desde renders |
| Video de cámara / animación renderizada | F08, F09 | Estudio de render | Secuencia de imágenes con zoom |
| Panorámicas 360° equirectangulares | F27–F31 | Estudio de render (render 360); en obra, cámara 360 | Ocultar tour |
| Fotos de avance de obra con fecha | F33 | Dirección de obra; dron | Ocultar sección |
| Dirección exacta y puntos de interés | F34 | MESSUTI | Zona aproximada rotulada |
| Lista de amenities y especificaciones | F32, F11 | MESSUTI / memoria descriptiva | Ocultar datos |
| Textos legales, número de WhatsApp, correo de consultas | F38, F39, F41 | MESSUTI / asesoría legal | Ninguna para producción |
| Brochure y video institucional | F37 | MESSUTI | Ocultar ítem |

Si no hay planos ni modelo 3D: con un plano en PDF de la planta tipo alcanza para dibujar plantas vectoriales y generar la planta 3D y la maqueta isométrica. Es el recurso que más funcionalidades desbloquea.

---

## 5. Lo que queda conceptual hasta recibir información oficial

1. Distribución de cada planta (F15) → esquema ilustrativo.
2. Maqueta isométrica y planta 3D de unidad (F10, F24) → ilustrativas.
3. Mini plano del tour (F30) → ilustrativo u oculto.
4. Cantidad de pisos y de unidades en el selector (F14) → pendiente; el selector solo muestra pisos confirmados.
5. Colores de la planta por tipología o estado (F16) → sin colorear hasta tener datos.
6. Ficha, listado, filtros y contadores (F20, F21, F35, F36) → funcionales, sin datos publicados.
7. Plano 2D con medidas (F25) → no existe hasta tener plano oficial.
8. Cifras de la portada y del panel flotante (F01, F02) → ocultas.
9. Ubicación exacta (F34) → aproximada y rotulada.

Antes de publicar, cada pantalla con elementos conceptuales pasa una revisión con MESSUTI.

---

## 6. Arquitectura propuesta del showroom MESSUTI ONE

### 6.1 Rutas (con idioma)

```
/[es|en|pt]/                                   Sitio corporativo MESSUTI INVESTMENTS
/[lang]/messuti-one                            Portada + relato (capa 1)
/[lang]/messuti-one/edificio                   Edificio con etiquetas y vistas (F03, F04, F12)
/[lang]/messuti-one/pisos/[piso]               Planta interactiva (F14–F19)
/[lang]/messuti-one/unidades                   Listado y filtros (F35, F36; filtros en la URL)
/[lang]/messuti-one/unidades/[codigo]          Ficha (F21) + ?vista=galeria|planta3d|planos|tour
/[lang]/messuti-one/amenities                  F32
/[lang]/messuti-one/avance-de-obra             F33
/[lang]/messuti-one/ubicacion                  F34
/[lang]/messuti-one/contacto                   F38
```

Cada estado navegable tiene su URL, para que el botón de volver y los enlaces compartidos funcionen. El popup (F20) y la ficha abren como capas sobre la planta sin perder el contexto.

### 6.2 Tecnología propuesta (a confirmar al autorizar)

| Capa | Propuesta | Motivo |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Renderizado en servidor, SEO, rutas por idioma; ya se usa en el repositorio |
| Animación | GSAP con ScrollTrigger como **única** librería para scroll y transiciones | Recorrido ligado al scroll (V1); evitar dos librerías sobre los mismos elementos |
| 3D | Three.js (React Three Fiber) **solo** para volumen del edificio y maqueta | Carga diferida; se reemplaza por imagen si el dispositivo no lo soporta |
| Plantas | SVG vectorial generado desde datos | Nítido, accesible, liviano; mismo componente para esquema ilustrativo y plano oficial |
| Tour 360° | Visor de panorámicas (p. ej. Photo Sphere Viewer o Three.js) | Hotspots, tira de escenas, giroscopio |
| Mapa | MapLibre o Mapbox con imagen satelital (a definir) | Zoom animado y marcadores |
| Datos y consultas | Supabase (Postgres con permisos por fila) | Unidades, procedencia de cada dato, consultas, registro de cambios |
| Administración | CMS para contenido (Sanity, Payload o el panel de Supabase; a evaluar) | Editar sin tocar código |
| Idiomas | ES / EN / PT con rutas y metadatos por idioma | Brief §10 |
| Despliegue | Vercel | Brief §8 |

### 6.3 Módulos

```
apps/web                      Sitio corporativo + showroom (rutas separadas)
packages/design-system        Tokens de marca MESSUTI, tipografía, componentes (paneles, píldoras, pestañas, menú)
packages/motion               Transiciones y escenas de scroll (GSAP), reglas de movimiento reducido
packages/showroom             Edificio, selector de pisos, planta SVG, ficha, visores (galería, planta 3D, planos, tour)
packages/data                 Tipos y acceso a proyectos, pisos, unidades, medios, procedencia
packages/leads                Formulario, validación en servidor, antispam, límite de envíos, WhatsApp
packages/i18n                 Diccionarios y utilidades de idioma
```

### 6.4 Modelo de datos (resumen)

```
proyecto (id, nombre, ubicacion, estado)
edificio (proyecto_id, nombre, pisos_confirmados)
piso (edificio_id, numero, planta_svg, procedencia)
unidad (piso_id, codigo, tipologia, superficie_total, superficie_cubierta, superficie_semicubierta,
        superficie_descubierta, dormitorios, banos, orientacion, estado, precio, precio_publico,
        geometria_svg, procedencia_por_campo, fuente_documento)
medio (unidad_id | proyecto_id, tipo: render|panoramica|plano|foto_obra|video, fecha, orden, fuente)
amenity, punto_interes, avance_obra
consulta (unidad_id?, nombre, contacto, mensaje, idioma, origen, creada_en)
```

Cada campo publicable de una unidad guarda su procedencia (`confirmado`, `ilustrativo` o `pendiente`) y el documento de origen.

### 6.5 Rendimiento y accesibilidad

- 3D, tour y mapa se cargan solo cuando se abren; la portada no espera a Three.js.
- Imágenes en formatos modernos y tamaños por pantalla; video del recorrido en calidades por dispositivo.
- Con reducción de movimiento: el recorrido se convierte en secuencia de imágenes con fundidos y sin zoom de cámara.
- Planta, ficha y filtros manejables con teclado y lector de pantalla; el estado de una unidad nunca se indica solo con color.
- En celular: menú lateral a pantalla completa, ficha como hoja inferior, selector de pisos horizontal. Esto es diseño nuevo, porque los videos no muestran celular.

### 6.6 Orden de construcción propuesto

1. Sistema de diseño con la marca MESSUTI y el modelo de datos con procedencia.
2. Exploración (edificio → piso → unidad → ficha → visores) con esquema ilustrativo.
3. Relato cinematográfico (portada, acercamiento, maqueta, ambientes).
4. Capítulos (amenities, avance de obra, ubicación, contacto) y consultas.
5. Idiomas, administración, SEO y pruebas.
6. Reemplazo de lo ilustrativo por datos oficiales a medida que lleguen.

---

## 7. Decisiones que necesito para empezar

1. Autorización de esta dirección y de la tecnología de §6.2.
2. ¿MESSUTI ONE es una sola torre o un conjunto de edificios? Define si F12 es la vista aérea de V2 o el volumen de V3.
3. ¿Se publicarán precios? V3 los muestra; si no se publican, la ficha usa "Consultar".
4. Fecha estimada de entrega de marca, renders y planos.
