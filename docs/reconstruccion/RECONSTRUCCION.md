# MESSUTI — Documento técnico y visual de reconstrucción (Fase 1)

Estado: **análisis completo de las 3 grabaciones entregadas. No se escribió código.**

> Actualización: la dirección definitiva (conservar todas las funcionalidades de V1, V2 y V3 en MESSUTI ONE) está en [`MESSUTI-ONE-DIRECCION.md`](MESSUTI-ONE-DIRECCION.md).
Fecha del análisis: 2026-12-11.

Método: los tres videos se revisaron completos con extracción de cuadros (V1 cada 0,5 s; V2 y V3 cada 1 s), hojas de contacto con timestamp, cuadros en resolución completa para los detalles de interfaz y detección automática de cortes de escena para medir transiciones. Las capturas están en `capturas/` (nombre = video + timestamp + sección) y las hojas de contacto en `hojas-de-contacto/`.

---

## 0. Hallazgo crítico que hay que resolver antes de implementar

**En ninguna de las tres grabaciones aparece la marca MESSUTI, MESSUTI INVESTMENTS ni MESSUTI ONE, ni Encarnación.** Las marcas y proyectos visibles en pantalla son otros:

| Video | Marca / proyecto visible en pantalla | Indicios |
|---|---|---|
| V1 | **AURUM** — "RISE ABOVE THE PARK", "Park District — Now Selling" | Textos en inglés, 26 niveles / 83 residencias |
| V2 | **PORTLAND** (logo del menú) — proyecto **"PALMERA GOLF – EL CANTÓN"** | Unidad 305, Edificio 4; narración con subtítulos en español |
| V3 | **Urubó** — "… A URUBÓ VILLAGE" | Precios en USD, botón "Consultar por WhatsApp" |

Consecuencias para la reconstrucción:

1. No puedo verificar desde los videos que estas experiencias sean MESSUTI. Lo documento como **referencia de experiencia** (estructura, navegación, movimiento), no como identidad.
2. **No se reutilizarán** logos, nombres, textos, renders, datos de unidades ni precios de AURUM, PORTLAND/Palmera Golf ni Urubó. Todo contenido visual y comercial de MESSUTI ONE debe venir de material verificado de MESSUTI.
3. Los videos son tres productos distintos con lenguajes visuales distintos (ver §5). Hay que decidir cuál es "la experiencia original" a preservar, o qué combinación.

---

## 1. Inventario de fuentes

| ID | Archivo | Duración | Resolución / fps | Dispositivo grabado | Audio |
|---|---|---|---|---|---|
| V1 | `WhatsApp_Video_2026-12-10_at_10.mp4` | 22,6 s | 656×480 @ 60 | Laptop (filmada con celular) | Sí (no transcripto) |
| V2 | `xaxaxaxaxax.mp4` | 171,1 s | 544×480 @ 30 | Tablet horizontal, táctil | Narración; subtítulos quemados en pantalla |
| V3 | `xaxaxa.mp4` | 171,0 s | 576×768 @ 40 | Monitor/laptop con Chrome en macOS, táctil o mouse | Sí (no transcripto) |

Limitaciones de las fuentes: grabaciones de pantalla filmadas con otra cámara, con baja resolución, reflejos, manos tapando la interfaz y desenfoque de movimiento. **Los textos pequeños, tipografías exactas, colores exactos y valores de easing no son medibles con precisión.**

---

## 2. V1 — Experiencia "AURUM" (sitio narrativo con recorrido inmersivo)

### 2.1 Desglose por timestamp

| Tiempo | Sección | Lo que se ve | Captura |
|---|---|---|---|
| 00:00.0–00:01.5 | Hero | Torre de vidrio centrada sobre cielo al atardecer. Arriba a la izquierda: logo "AURUM". Arriba a la derecha: navegación "Residences · Amenities · Location · Contact" y botón con contorno "Enquire ↗". Izquierda: eyebrow "● PARK DISTRICT — NOW SELLING", titular en mayúsculas de 3 líneas "RISE / ABOVE / THE PARK", bajada de 3 líneas, botón primario blanco tipo píldora + botón secundario oscuro "Book a viewing". Abajo a la izquierda: 4 cifras (26 Levels · 83 Residences · 127 m Height · 28 Available). Derecha: panel flotante oscuro translúcido "Residential level" con número grande de piso (17), miniatura de planta, nombre de tipología, lista clave/valor y botón "View floor plans →". | `V1-00s00-hero`, `V1-01s50-hero-zoom` |
| 00:01.5–00:02.4 | Zoom a fachada | La cámara avanza hacia la torre; la interfaz se desvanece. | `V1-01s50-hero-zoom` |
| 00:02.4–00:02.9 | Transición | Corte rápido (6 cortes detectados en ~0,5 s) a un primer plano de balcones iluminados con luz cálida. | `V1-02s60-transicion-fachada` |
| 00:03.0–00:05.5 | Maqueta isométrica | Departamento en corte isométrico blanco (paredes sin techo) sobre fondo claro; rota y se acerca lentamente. | `V1-03s50-maqueta-isometrica` |
| 00:05.5–00:07.0 | Entrada a la unidad | La maqueta gana materiales y color; la cámara desciende hasta altura de ojos. | `V1-06s00-maqueta-acercamiento` |
| 00:07.0–00:11.5 | Living | Vista a altura de ojos con ventanales. Tarjeta blanca translúcida abajo a la izquierda: eyebrow, título ("Oak, bouclé and a field of colour"), texto y 3 datos al pie. La cámara gira hacia la ventana; cambia la tarjeta ("Drawn on two sides"). | `V1-08s00-living-tarjeta`, `V1-10s00-living-vista` |
| 00:11.5–00:13.5 | Comedor | Nueva tarjeta ("A table for eight by the glass"). | `V1-12s00-comedor` |
| 00:13.5–00:15.0 | Cocina | Tarjeta ("…lacquer, walnut and Calacatta"). | `V1-14s00-cocina` |
| 00:15.0–00:20.0 | Pasillo / circulación | Recorrido continuo por paredes y puertas; tarjetas se ocultan durante el movimiento. | `V1-18s00-pasillo` |
| 00:20.5–00:22.6 | Dormitorio | Tarjeta ("A guest room with a desk at the window"). Termina en movimiento. | `V1-21s00-dormitorio` |

### 2.2 Interacciones y animaciones (V1)

| # | Estado inicial | Acción del usuario | Respuesta visual | Transición | Estado final | Tiempo medido |
|---|---|---|---|---|---|---|
| V1-A | Hero estático | **No verificable** (probablemente scroll; no se ve el gesto) | Cámara avanza hacia la torre; UI se desvanece | Zoom continuo + fundido de UI | Primer plano de fachada | ~1,0 s |
| V1-B | Fachada | Igual que arriba | Cambio a maqueta isométrica | Cortes/fundidos rápidos | Maqueta | ~0,5 s |
| V1-C | Maqueta | Scroll continuo (inferido) | Rotación + acercamiento, luego "entrada" a la unidad | Movimiento de cámara 3D continuo, aparentemente ligado al scroll | Vista interior a altura de ojos | ~4 s |
| V1-D | Interior | Scroll continuo (inferido) | Recorrido por ambientes; tarjeta por ambiente | Tarjeta: aparece/desaparece con fundido (no se mide la dirección) | Siguiente ambiente | ~2–4 s por ambiente |
| V1-E | Panel "Residential level" | **No se ve ninguna interacción** | — | — | — | — |

No verificable en V1: si el recorrido es video con scroll (scrubbing), secuencia de imágenes o 3D en tiempo real; navegación del menú; destinos de los botones; comportamiento móvil; qué pasa al final del recorrido.

---

## 3. V2 — Showroom "PORTLAND / Palmera Golf" (tablet)

### 3.1 Desglose por timestamp

| Tiempo | Sección | Lo que se ve | Captura |
|---|---|---|---|
| 00:00–00:05 | Home | Render a pantalla completa (interior) con texto centrado "PALMERA GOLF / EL CANTÓN" y dos botones (primario verde "Entrar", secundario blanco). El fondo cambia entre renders (interior → dormitorio → exterior); **no se puede saber** si es automático o por gesto del usuario. Botón de menú arriba a la izquierda. | `V2-00m01-home` |
| 00:05–00:30 | Menú lateral | Panel blanco desde la izquierda (~35% del ancho) con logo "PORTLAND" arriba, flecha para cerrar y lista con íconos: **Inicio · Masterplan · Áreas · Unidades · Unidad Modelo · Amenities · Avances de Obra · Video · Brochure · Ubicación · Contacto**, más íconos sociales al pie. Ítem activo: barra verde a todo el ancho con texto blanco. El fondo sigue visible a la derecha. | `V2-00m09-menu-masterplan`, `V2-00m17-menu-items` |
| 00:30–00:52 | Masterplan aéreo | Render aéreo del complejo (edificios bajos sobre golf). Controles circulares en las esquinas. Se toca un edificio para ingresar. | `V2-00m33-masterplan-aereo` |
| 00:52,3–00:53 | Transición | Pantalla verde plana (~0,6 s) entre masterplan y planta. | `V2-00m52-transicion-verde` |
| 00:53–01:07 | Planta del edificio | Planta 3D cenital (vista desde arriba, sin techo) de un piso. Selector vertical a la derecha (pisos, no legible). Se toca una unidad. | `V2-00m55-planta-edificio` |
| 01:08–01:15 | Popup de unidad | Tarjeta blanca centrada: chip "Consultar disponibilidad", logo chico, "Unidad 305", "Edificio 4 · 2 Ambientes + Terraza", "91,57 m² · 2 Ambientes", botón verde "Explorar Unidad", link "Consultar disponibilidad". | `V2-01m09-popup-unidad` |
| 01:16–01:30 | Ficha de unidad | Layout dividido: panel izquierdo (foto, "Unidad 305", chip de estado, botón verde "Consultar disponibilidad", compartir, tabla de superficies: total, cubierta, semicubierta, descubierta; características en 2 columnas; "Aviso Legal" al pie). Derecha: planta 3D de la unidad amoblada. | `V2-01m23-ficha-unidad` |
| 01:30–01:38 | Planta 3D de la unidad | La planta ocupa la pantalla (panel cerrado). | `V2-01m35-planta-3d-unidad` |
| 01:36–01:48 | Barra de vistas | Botones apilados arriba a la derecha: **Galería · Planta 3D · Planos · Tour 360°**. Galería = renders a pantalla completa con flecha; Planos = plano 2D con medidas por ambiente. Botón de WhatsApp abajo a la derecha. | `V2-01m38-toolbar-vistas`, `V2-01m41-galeria-renders`, `V2-01m47-plano-2d` |
| 01:48–02:04 | Tour 360° | Panorama navegable arrastrando con el dedo. Tira de miniaturas de escenas abajo al centro, con flecha para plegarla. Etiqueta de piso arriba a la izquierda. | `V2-01m55-tour-360` |
| 02:04–02:20 | Amenities | Desde el menú. Renders a pantalla completa con flechas laterales (pileta, pileta aérea, juegos infantiles). Chip con nombre arriba a la derecha. | `V2-02m06-menu-amenities`, `V2-02m10-amenity-pileta` |
| 02:20–02:30 | Avances de obra | Fotos aéreas de obra con chip de fecha abajo al centro y flechas. | `V2-02m25-avance-de-obra` |
| 02:30–02:51 | Ubicación | Mapa satelital con zoom animado desde lejos y marcadores circulares con etiqueta de puntos de interés; se puede arrastrar y hacer zoom. | `V2-02m35-ubicacion-mapa`, `V2-02m46-mapa-puntos-interes` |

### 3.2 Interacciones (V2)

| # | Estado inicial | Acción | Respuesta visual | Transición | Estado final | Tiempo medido |
|---|---|---|---|---|---|---|
| V2-A | Home | Toque en ícono de menú | Panel lateral entra desde la izquierda | Deslizamiento (velocidad no medible) | Menú abierto sobre el fondo | — |
| V2-B | Menú | Toque en ítem | Ítem se marca en verde; menú se cierra; cambia la sección | Fundido/corte | Sección elegida | — |
| V2-C | Masterplan | Toque en edificio | Pantalla verde plana y luego planta | Corte a color de marca (~0,6 s) | Planta del edificio | 52,34 → 52,94 s |
| V2-D | Planta | Toque en unidad | Popup centrado | Aparece (no medible) | Popup | — |
| V2-E | Popup | "Explorar Unidad" | Ficha dividida | Corte | Ficha | — |
| V2-F | Ficha | Cerrar/ocultar panel | Planta a pantalla completa | Deslizamiento | Planta 3D | — |
| V2-G | Barra de vistas | Galería / Planta 3D / Planos / Tour 360° | Cambia el visor | Corte | Visor elegido | — |
| V2-H | Tour 360° | Arrastrar | Gira la panorámica | Continua | — | — |
| V2-I | Tour 360° | Toque en miniatura | Cambia de escena | Fundido | Nueva escena | — |
| V2-J | Galería, Amenities, Obra | Flechas laterales | Imagen siguiente | Corte/fundido | — | — |
| V2-K | Ubicación | Entrar a la sección | Zoom de mapa automático | Zoom animado | Mapa con marcadores | ~4 s |
| V2-L | Cualquier pantalla | WhatsApp flotante | **No se ve el destino** | — | — | — |

No verificable en V2: contenido de Áreas, Unidades (listado), Unidad Modelo, Video, Brochure y Contacto (no se abren); significado del selector vertical de pisos; formulario de "Consultar disponibilidad"; comportamiento en desktop y celular; si el masterplan es imagen con zonas o 3D.

---

## 4. V3 — Showroom "Urubó" (desktop)

### 4.1 Desglose por timestamp

| Tiempo | Sección | Lo que se ve | Captura |
|---|---|---|---|
| 00:00–00:16 | Home / Exterior | Render de la torre a pantalla completa con cielo azul. Logo arriba a la izquierda. Navegación arriba a la derecha en pestañas tipo etiqueta: **01 EXTERIOR · 02 UNIDADES · 03 UBICACIÓN** y botón verde **CONSULTAR**. Etiquetas flotantes ancladas a partes del edificio (p. ej. "PISO … Ver lobby y tiendas"). Abajo al centro: selector de vistas **VISTA A · VISTA B** (más una tercera opción). Cambia de día a atardecer/noche según la vista. | `V3-00m07-home-fachada` |
| 00:16–00:34 | Planta por colores | Planta cenital del piso con unidades coloreadas por tipología/estado (verde, rosa, violeta, amarillo) y una etiqueta-píldora por unidad (p. ej. "N-14"). | `V3-00m19-planta-colores` |
| 00:23–00:26 | Selector de pisos | Columna vertical a la derecha con números de piso; piso activo resaltado en blanco. Brújula arriba. | `V3-00m24-selector-pisos` |
| 00:34–00:44 | Zoom en planta | Zoom y desplazamiento de la planta; al pasar sobre una unidad, se resalta su borde en verde. | `V3-00m40-planta-zoom` |
| 00:44–00:50 | Ficha de unidad | Panel oscuro translúcido a la izquierda: foto, "TIPO N", "N-14", precio "48.258 USD", lista ESTADO (Disponible), SUPERFICIE (65,8 m²), TIPOLOGÍA (2 dormitorios), BAÑOS (1). Botones: "Recorrer en 360° →" (blanco), "Ver renders →" (con contorno), "Consultar por WhatsApp" (verde). Cierre ×. Botón "≡ MENÚ" arriba a la izquierda. | `V3-00m47-ficha-unidad` |
| 00:52–01:35 | Tour 360° | Panorama interior (living, comedor, dormitorio, balcón curvo con vista). Hotspots circulares en el piso para moverse. Barra inferior con nombres de ambientes. | `V3-00m55-tour-360-living`, `V3-01m06-tour-360-comedor`, `V3-01m25-tour-360-balcon` |
| 01:34–01:37 | Tour con mini plano | Nombre del ambiente arriba a la izquierda ("Habitación 1") y mini plano de la unidad. | `V3-01m35-tour-habitacion` |
| 01:37–01:46 | Planta tipo | Pantalla "Planta tipo" con planta 3D cenital, zona verde destacada y numeración. | `V3-01m39-planta-tipo` |
| 01:47–02:07 | Tour 360° (otra unidad) | Etiquetas de ambiente flotando en la escena ("Living"). | `V3-01m50-tour-living` |
| 02:08–02:38 | Unidades | Fondo gris oscuro. Título grande "Unidades", subtítulo "… DISPONIBLES · PISOS 4 AL 19". Fila de tarjetas de resumen por tipología con número grande (268, 208, 33, 27, 51, 38, 6) y m². Fila de pisos "PISO (puedes marcar varios)" con números 4…20, filtros por letra (A, B, C, D…) y "Todos"/"Limpiar". Grilla de tarjetas: render, "Tipo H/I/Q", número de unidad (04), datos y botón. Los números cambian al filtrar. | `V3-02m11-unidades-grilla`, `V3-02m32-unidades-filtro-piso` |
| 02:38–02:51 | Vuelta a Exterior | Regresa a la fachada con etiquetas. | `V3-02m40-vuelta-home` |

### 4.2 Interacciones (V3)

| # | Estado inicial | Acción | Respuesta visual | Transición | Estado final | Tiempo medido |
|---|---|---|---|---|---|---|
| V3-A | Exterior | Toque en Vista A/B | Cambia el render (día/atardecer) | Fundido | Otra vista | — |
| V3-B | Exterior | Toque en etiqueta de piso / pestaña Unidades | Planta del piso | Corte | Planta por colores | 23,5 s (corte) |
| V3-C | Planta | Toque en número de piso | Cambia la planta y el resaltado | Corte | Otro piso | — |
| V3-D | Planta | Hover/toque en unidad | Borde verde | Inmediato | Unidad resaltada | — |
| V3-E | Planta | Toque en unidad | Panel lateral oscuro | Deslizamiento desde la izquierda (inferido) | Ficha | 47,8 s (corte) |
| V3-F | Ficha | "Recorrer en 360°" | Tour 360° | Corte | Tour | 52,8 s (corte) |
| V3-G | Tour | Toque en hotspot | Se mueve a otro punto | Transición hacia el punto (tipo inferido, desenfoque de movimiento) | Nuevo punto | no medible |
| V3-H | Unidades | Toque en piso(s)/letras | Cambian contadores y grilla | No medible | Grilla filtrada | — |
| V3-I | Ficha | "Consultar por WhatsApp" | **No se ve el destino** | — | — | — |
| V3-J | Ficha | "Ver renders" | **No se abre en la grabación** | — | — | — |

No verificable en V3: contenido de "03 UBICACIÓN" y del "MENÚ"; formulario de "CONSULTAR"; significado exacto de cada color de la planta (tipología o estado); comportamiento de la grilla al tocar una tarjeta; versión móvil.

---

## 5. Lenguajes visuales observados (no medibles con precisión)

| | V1 AURUM | V2 PORTLAND | V3 Urubó |
|---|---|---|---|
| Fondo de UI | Oscuro sobre imagen | Blanco / beige claro | Oscuro translúcido / gris |
| Acento | Blanco / neutro | Verde oscuro | Verde claro neón |
| Tipografía titular | Sans geométrica, mayúsculas, espaciada | Sans geométrica (logo en mayúsculas) | Sans con tracking amplio en mayúsculas para etiquetas; mono/condensada en datos |
| Componentes | Píldoras, panel flotante, tarjetas de cristal | Menú lateral, popups blancos, chips | Pestañas numeradas, píldoras de unidad, paneles de vidrio oscuro |
| Movimiento | Cinematográfico continuo (cámara 3D) | Cortes y deslizamientos simples | Cortes, zoom de mapa, tour 360° |

Paleta, fuentes y medidas exactas: **no recuperables de estas grabaciones.** Se necesitan archivos fuente o capturas nativas.

---

## 6. Diagramas de navegación observados

V2 (PORTLAND):
```
Home ──(menú)──► Menú lateral ─┬─► Masterplan ──(toque edificio)──► Planta de piso ──(toque unidad)──► Popup ──► Ficha de unidad
                               │                                                                              ├─► Galería
                               ├─► Amenities (carrusel)                                                       ├─► Planta 3D
                               ├─► Avances de obra (carrusel con fecha)                                       ├─► Planos 2D
                               ├─► Ubicación (mapa)                                                           └─► Tour 360°
                               └─► Áreas · Unidades · Unidad Modelo · Video · Brochure · Contacto  [no vistos]
```

V3 (Urubó):
```
01 Exterior (Vista A/B, etiquetas) ─► Planta de piso (selector de pisos) ─► Ficha de unidad ─┬─► Tour 360° (hotspots, mini plano)
02 Unidades (filtros piso/tipo, contadores, grilla) ─► [destino de tarjeta no visto]          ├─► Renders [no visto]
03 Ubicación [no vista]                                                                       └─► WhatsApp [no visto]
CONSULTAR [no visto]
```

V1 (AURUM): recorrido lineal Hero → Fachada → Maqueta isométrica → Living → Comedor → Cocina → Pasillo → Dormitorio → [continúa, no visto].

---

## 7. Comportamiento responsive

Solo hay evidencia de un formato por video: V1 desktop/laptop, V2 tablet horizontal táctil y V3 desktop (con navegador Chrome visible). **No hay ninguna grabación en celular.** Todo comportamiento móvil queda sin especificar.

---

## 8. Mapeo propuesto al brief (para validar; no es una decisión)

| Necesidad del brief | Referencia observada más cercana |
|---|---|
| Sitio corporativo MESSUTI INVESTMENTS (narrativo, editorial) | V1: hero editorial + recorrido cinematográfico |
| MESSUTI ONE: exterior | V3 Exterior con vistas y etiquetas / V1 hero |
| Selección de piso | V3 selector vertical + planta coloreada; V2 planta 3D |
| Tipologías y ficha de unidad | V2 ficha clara con superficies; V3 ficha oscura con estado |
| Galería, planos, tour | V2 barra Galería / Planta 3D / Planos / Tour 360° |
| Amenities, avance de obra, ubicación | V2 secciones del menú y mapa satelital |
| Listado y filtro de unidades | V3 "Unidades" |
| Consultas | V2 "Consultar disponibilidad"; V3 "Consultar por WhatsApp" |

---

## 9. Preguntas abiertas (bloquean la Fase 2)

1. **Identidad:** ¿estos tres sistemas son desarrollos del equipo de MESSUTI para otros clientes, o referencias de terceros? ¿Cuál es "la experiencia original" a reconstruir: V1, V2, V3 o una combinación (p. ej. V1 para el corporativo y V2/V3 para MESSUTI ONE)?
2. **Marca MESSUTI:** necesito logo vectorial (SVG/AI/PDF), paleta oficial (HEX) y tipografías. No se ven en los videos.
3. **Contenido de MESSUTI ONE:** renders, planos, cantidad de pisos y unidades, tipologías, superficies, estado de disponibilidad, precios (si se publican) y ubicación exacta en Encarnación. Sin esto no se cargan datos.
4. **Recorrido 3D (V1 y planta 3D de V2/V3):** ¿existe un modelo 3D (GLB/FBX) o videos/secuencias de cámara renderizadas? Define si se usa Three.js o video controlado por scroll.
5. **Tours 360°:** ¿hay panorámicas equirectangulares de MESSUTI ONE?
6. **Mapa:** ¿proveedor preferido (Mapbox, Google Maps, MapLibre) y puntos de interés reales?
7. **Consultas:** ¿WhatsApp, formulario con persistencia, o ambos? ¿Número y correo de destino?
8. **Audio:** la narración de V2 y el audio de V1/V3 no se transcribieron. ¿Hay algo dicho que deba considerarse requisito?
9. **Secciones no vistas** (Áreas, Unidad Modelo, Video, Brochure, Contacto en V2; Ubicación y Menú en V3): ¿hay grabaciones adicionales?
10. **Grabación nativa:** una grabación de pantalla directa (no filmada con celular), en desktop y en celular, permitiría medir tiempos, tipografía y colores con fidelidad.

---

## 10. Estado del repositorio (Fase 0)

El repositorio `VPC` no contiene material de MESSUTI: hay un `index.html` de otro proyecto ("Vive para Contarlo") y la app `motor-haus/` (Next.js + Supabase) de otro rubro. No se modificó nada de eso.
