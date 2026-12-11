# Matriz de correspondencia — referencias vs. MESSUTI ONE (entrega 2)

Validación de la Fase F del documento maestro. Cada funcionalidad observada en los videos se cruza con su implementación en MESSUTI ONE y con la prueba que la verificó.

**Referencias**
- **V1**: AURUM (22 s, notebook).
- **V2**: Palmera Golf (2:51, tablet).
- **V3**: Urubó (2:51, computadora).
- **E1**: `recorrido-entrega-1.mp4`, la entrega anterior que había que corregir.

Se usaron las primeras versiones de V1–V3 porque tienen más calidad. Los cuadros de referencia están en `capturas/` y `hojas-de-contacto/`. Las comparativas lado a lado están en `comparativas/` y se nombran abajo.

**Cómo leer la columna Estado**
- **Reproducido**: el comportamiento observable existe y funciona igual o mejor.
- **Adaptado**: la función existe, pero cambia la forma por una razón documentada (falta material oficial, o una regla de veracidad).
- **Conceptual**: funciona sobre el modelo conceptual de demostración y está rotulado en pantalla.
- **Preparado**: el módulo existe y está diseñado, pero espera material oficial. No simula contenido.

No se calcula ningún porcentaje de fidelidad. Esta matriz solo afirma lo que se comprobó en pantalla o con una prueba.

**Pruebas automáticas citadas en la columna Verificación** (corridas sobre la compilación de producción):
- **Interacción en escritorio** (1440×900): 31 comprobaciones que recorren la planta, el edificio, la ficha, la galería, el recorrido, el listado, el mapa, el sonido y el idioma. Resultado: 31/31.
- **Interacción en celular** (iPhone 13 emulado, gestos táctiles): 13 comprobaciones de menú, planta, selector de niveles, edificio, galería, pestañas y formulario. Resultado: 13/13.
- **Pruebas unitarias** (vitest): 19/19.

## 1. Funcionalidades F01–F41

| F | Referencia (video · tiempo) | Comportamiento observado | Implementación en MESSUTI ONE | Verificación | Estado | Diferencia con la referencia |
|---|---|---|---|---|---|---|
| F01 | V1 00:00 · V3 00:07 | Edificio a pantalla completa, titular editorial, 2 botones, datos al pie | `/messuti-one`: torre 3D al atardecer, titular MESSUTI *One*, 2 botones, fila de datos (Ciudad, País, Desarrolla, Entrega "A confirmar") | Captura 1440 y 390 · `comparativas/01-portada.jpg` | Reproducido | El edificio es el modelo conceptual, no un render de MESSUTI ONE |
| F02 | V1 00:01 | Panel translúcido con número de piso grande, mini planta, datos y "Ver plantas" | Panel de nivel en `/edificio`: número grande, mini planta coloreada por estado, contadores, "Ver planta" | Captura `r-nivel-panel` · `comparativas/10-selector-pisos.jpg` | Conceptual | Estados de demostración rotulados |
| F03 | V3 00:07 | Etiquetas sobre la fachada que llevan a su sección | Etiquetas Coronamiento / Niveles residenciales / Planta baja ancladas a la torre. Las dos últimas navegan a Unidades y a Planta baja | Captura `es_messuti-one_edificio` | Reproducido | Coronamiento no navega: no hay contenido confirmado de la terraza |
| F04 | V3 00:07 (Vista A/B) | Cambio de vista exterior | Día · Atardecer · Noche con fundido; el póster de carga también cambia | Captura día y atardecer · `comparativas/22-vista-exterior.jpg` | Reproducido | Tres vistas de luz en vez de dos ángulos |
| F05 | V2 00:01 | Renders rotando detrás del título | Escena 3D en vivo con deriva lenta de cámara (solo en equipos con calidad alta) | Revisión visual | Adaptado | No hay renders oficiales para rotar. El módulo de galería puede alimentar este fondo cuando existan |
| F06 | V1, V3 | Pestañas numeradas y botón de consulta | 01 Edificio · 02 Unidades · 03 Ubicación · "…" (menú) · Consultar; pestaña activa resaltada | Todas las capturas | Reproducido | — |
| F07 | V2 00:09–00:17 | Menú lateral con íconos, ítem activo en color, ítems sin abrir | Menú lateral con íconos, activo resaltado, etiquetas "Conceptual" y "Pendiente", idiomas al pie, Escape para cerrar | `comparativas/06-menu-lateral.jpg` | Reproducido | — |
| F08 | V1 00:01–00:02 | La cámara avanza hacia la fachada | Acercamiento ligado al scroll (reversible) con tarjeta "Una torre que se lee desde la ciudad" | Capturas del relato a 0,15 · `comparativas/02-acercamiento.jpg` | Reproducido | — |
| F09 | V1 00:02.6 | Paso rápido de fachada a maqueta | Destello blanco y cambio a maqueta en el centro del destello (timeline 0,235–0,29) | Prueba `flashOpacity` + captura 0,27 | Reproducido | — |
| F10 | V1 00:03–00:07 | Maqueta blanca que rota y gana materiales | Maqueta de arcilla que gira y pasa a materiales (madera, piedra, textiles) | Capturas 0,37 y 0,47 · `comparativas/03-maqueta.jpg` | Conceptual | Distribución del modelo conceptual, no la de MESSUTI ONE |
| F11 | V1 00:08–00:21 | Vista a altura de ojos por ambiente, tarjeta translúcida con 3 datos | Descenso de la maqueta al living; 5 ambientes con fundido a negro entre saltos; tarjeta translúcida con Superficie / Orientación / Terminaciones "A confirmar" | Capturas 0,66–0,86 · `comparativas/04-ambiente-tarjeta.jpg`, `05-comedor.jpg` | Conceptual | Los datos de cada ambiente quedan "A confirmar" |
| F12 | V2 00:33 | Vista aérea del conjunto; tocar para entrar | Torre 3D en su entorno urbano; girar, acercar y elegir un nivel con el puntero o desde el selector | `comparativas/07-vista-aerea.jpg` | Conceptual | Una torre en vez de un complejo (pendiente de confirmar) |
| F13 | V2 00:52.3–00:52.9 | Pantalla plana de color (~0,6 s) entre vista aérea y planta | Cortina de color de marca al pasar del edificio a la planta | Cuadros de la grabación de la transición · `comparativas/08-transicion-color.jpg` (cubre) y `08b-transicion-revela.jpg` (revela) | Reproducido | Color de marca en vez del verde de V2 |
| F14 | V2 00:55, V3 00:24 | Columna de pisos con activo resaltado y brújula | Selector vertical con barra de estados por nivel (edificio y planta); teclado ↑ ↓ Enter Esc; en celular, tira horizontal que centra el nivel actual; el selector sigue la selección hecha sobre la torre | `comparativas/10-selector-pisos.jpg` + prueba de interacción (selector, flechas, navegación en celular) | Reproducido | Sin brújula: la orientación no está confirmada; se muestra el sello "Orientación a confirmar" |
| F15 | V2 00:55, V3 00:19 | Planta de piso | Planta vectorial del nivel con núcleo, escaleras, ascensores, unidades amobladas y planta baja con columnas y marquesina | `comparativas/09-planta-piso.jpg` | Conceptual | — |
| F16 | V3 00:19 | Unidades coloreadas + leyenda | Color por estado con leyenda y contadores; estados rotulados "Demo" | `comparativas/09-planta-piso.jpg` | Conceptual | Estados de demostración, no disponibilidad real |
| F17 | V3 00:19 | Píldora con código | Píldora con código y punto de estado sobre cada unidad | Captura planta | Reproducido | — |
| F18 | V3 00:40 | Borde resaltado al pasar | Resaltado y previsualización con planta, tipología y estado (solo con mouse) | Captura `r-planta-hover` + prueba de interacción | Reproducido | — |
| F19 | V3 00:40 | Pellizcar y arrastrar | Rueda, arrastre, pellizco, doble clic o doble toque sobre el fondo (acerca / vuelve al encuadre) y botones +/–/encuadre. Sobre una unidad, el doble clic solo la selecciona | Prueba de interacción: rueda, encuadre, doble clic, arrastre, doble clic sobre unidad | Reproducido | — |
| F20 | V2 01:09 | Popup centrado con estado, código, datos y 2 botones | Ficha rápida lateral en la planta: estado, planta, datos, Recorrer, Galería, Planta 3D, Ficha completa, Consultar, Copiar enlace | `comparativas/11-popup-unidad.jpg` | Adaptado | Panel lateral en vez de popup centrado, para no tapar la planta; enlace propio `?unidad=` |
| F21 | V2 01:23, V3 00:47 | Ficha con foto, código, estado, superficies, tipología, compartir, aviso legal | `/unidades/[código]`: migas, código grande, estado, nivel, tipología, dormitorios, baños, superficies, orientación, precio (todo con procedencia), programa, consulta, compartir, anterior/siguiente, aviso legal | `comparativas/12-ficha-unidad.jpg` | Conceptual | Superficies, orientación y precio "A confirmar" (nunca aproximados) |
| F22 | V2, V3 | Explorar · 360° · Renders · Consultar · WhatsApp | Recorrer · Galería · Planta 3D · Ficha completa · Consultar (lleva el contexto) · WhatsApp (solo con número oficial) · Compartir | Prueba de flujo ficha → formulario con contexto | Reproducido | — |
| F23 | V2 01:38 | Galería · Planta 3D · Planos · Tour 360 | Pestañas Galería · Planta 3D · Planos · Recorrido sincronizadas con `?vista=` | Capturas de las 4 pestañas + prueba de interacción (URL) en escritorio y celular | Reproducido | — |
| F24 | V2 01:35 | Planta 3D amoblada | Planta 3D en tiempo real: girar, acercar, etiquetas de ambientes; unidades simétricas espejadas | `comparativas/13-planta-3d.jpg` | Conceptual | — |
| F25 | V2 01:47 | Plano 2D con medidas por ambiente | Plano 2D amoblado con nombres de ambientes y plano de ubicación en el nivel, **sin medidas** | `comparativas/14-plano-2d.jpg` | Adaptado | Las medidas solo se publican con plano oficial (regla del proyecto) |
| F26 | V2 01:41 | Galería de renders | Galería con fundido, contador, miniaturas, deslizamiento, teclado y pantalla completa | Captura pestaña Galería + prueba de interacción (botón, teclado, deslizar en celular) | Conceptual | Imágenes del modelo conceptual, rotuladas |
| F27 | V2 01:55, V3 00:55 | Panorama navegable (360°) | Recorrido en tiempo real a altura de ojos: arrastrar para mirar, zoom, giroscopio en celular, pantalla completa | `comparativas/15-recorrido.jpg` | Adaptado | **No es un 360° de MESSUTI ONE** y lo dice en pantalla. El visor de panorámicas reales queda pendiente de las fotos 360° |
| F28 | V3 01:06 | Círculos en el piso para moverse | Puntos en el piso con oclusión por muros; el salto usa fundido (nunca atraviesa paredes) | Prueba "puntos dentro de su ambiente" + captura | Reproducido | — |
| F29 | V2 01:55 | Tira de escenas | Tira de miniaturas de ambientes | `comparativas/16-tour-tira.jpg` + prueba de interacción (cambia de ambiente) | Reproducido | — |
| F30 | V3 01:35 | Nombre del ambiente + mini plano | Mini plano con posición y cono de visión que gira con la mirada | Captura recorrido | Reproducido | — |
| F31 | V3 00:55 | "Living" flotando en la escena | Nombres de ambientes flotando en el espacio, ocultos detrás de muros | Captura `r-unidad-modelo` | Reproducido | — |
| F32 | V2 02:06–02:10 | Carrusel de amenities | Página diseñada que explica qué falta (lista, renders, descripción) y ofrece consultar | `comparativas/20-amenities.jpg` | Preparado | No se muestran amenities no confirmados |
| F33 | V2 02:25 | Fotos de obra con fecha | Página diseñada en espera de fotos fechadas | `comparativas/21-avance-de-obra.jpg` | Preparado | — |
| F34 | V2 02:35–02:46 | Mapa con zoom de entrada y puntos de interés | Mapa vectorial propio (Natural Earth): vuelo País → Itapúa → Encarnación, río Paraná, zoom, arrastre, pellizco, distancias en línea recta | `comparativas/19-ubicacion.jpg` | Adaptado | El marcador es el centro de Encarnación, no la dirección del edificio (pendiente). Sin puntos de interés hasta verificarlos |
| F35 | V3 02:11 | Título, contadores por tipología, grilla | Resumen por tipología con planta y disponibles; grilla de tarjetas con planta | `comparativas/17-grilla-unidades.jpg` | Conceptual | — |
| F36 | V3 02:32 | Filtros múltiples, "Todos", "Limpiar", contadores | Nivel (múltiple), tipología, posición, estado; Limpiar; contadores; filtros en la URL | `comparativas/18-filtro-piso.jpg` + pruebas unitarias + prueba de interacción (nivel, tipología, limpiar) | Conceptual | Filtra datos de demostración rotulados; con datos oficiales filtra solo lo confirmado |
| F37 | V2 00:17 (ítems no abiertos) | Áreas, Unidad Modelo, Video, Brochure | Unidad modelo **funcionando** (Tipo A y C); Video y Brochure como páginas en espera | Capturas | Conceptual / Preparado | — |
| F38 | V2, V3 | Consultar | Formulario real: validación en servidor, campo trampa, tiempo mínimo, límite por IP, contexto de la unidad; si el envío falla, conserva lo escrito | Prueba de formularios: vacío, rápido, correo inválido, sin base y envío exitoso en desarrollo (ver bitácora) | Reproducido | Sin Supabase configurado informa "no disponible"; nunca simula un envío |
| F39 | V2, V3 | WhatsApp flotante y por unidad | Botón flotante y botón en la ficha, con la unidad en el mensaje | Revisión de código | Preparado | Aparecen solo al configurar el número oficial |
| F40 | V2 | Compartir | Compartir en la ficha (hoja nativa en celular, copia en computadora) y Copiar enlace en la planta | Prueba de interacción: el enlace copiado conserva la unidad y la pestaña | Reproducido | — |
| F41 | V2 | Aviso legal | Aviso legal en la ficha | Captura ficha | Preparado | Texto provisional a validar por asesoría legal |

## 2. Comportamientos observados fuera de F01–F41

| Referencia | Comportamiento | Implementación |
|---|---|---|
| V1 00:00 | Entrada con presencia de marca | Intro: línea, letras MESSUTI, "One", cortina que se abre cuando la escena está lista; se puede saltear y no se repite en la sesión |
| V1 00:08–00:21 | Saltos entre ambientes sin atravesar muros | Fundido a negro entre ambientes |
| V2, V3 | Volver al inicio desde cualquier sección | Logotipo y "Inicio" en el menú |
| V3 01:39 | Planta tipo de la unidad dentro del tour | Mini plano + pestaña Planos |
| V2 (narración con audio) | Sonido | Ambiente sonoro sintetizado, **apagado por defecto**, con botón en la barra |

## 3. Entrega 1 (cuarto video) frente a entrega 2

| E1 (tiempo) | Problema observado | Corrección | Comparativa |
|---|---|---|---|
| 00:36–00:48 | Maqueta de bloques grises y un rectángulo de color | Maqueta amoblada de arcilla que gana materiales | `comparativas/e1-a-maqueta.jpg` |
| — | Sin recorrido por ambientes (F11 pendiente) | 5 ambientes con tarjetas en la portada + recorrido libre en la ficha y en la unidad modelo | `comparativas/04-ambiente-tarjeta.jpg` |
| 01:30–02:00 | Planta abstracta de 4 cajas con puntos | Planta dibujada: muros, aberturas, mobiliario, núcleo, escaleras, ascensores, píldoras y estados | `comparativas/e1-b-planta.jpg` |
| 01:42 | Ficha sin visores: "se habilita con material oficial" | Galería, planta 3D, planos y recorrido funcionando sobre el modelo conceptual | `comparativas/e1-c-ficha.jpg` |
| 02:11 | Amenities como pantalla casi vacía | Página diseñada que dice qué material falta y ofrece consultar | `comparativas/e1-g-amenities.jpg` |
| 02:15 | Listado vacío | Listado, resumen por tipología y filtros | `comparativas/e1-d-unidades.jpg` |
| 02:20 | Ubicación solo con texto | Mapa interactivo con vuelo de entrada | `comparativas/e1-e-ubicacion.jpg` |
| 00:54–01:24 | Edificio sin selector de niveles ni panel | Selector con barras de estado, panel de nivel, 3 vistas de luz, etiquetas que navegan | `comparativas/e1-f-edificio.jpg` |
| 01:30 | Planta baja como dos rectángulos | Planta baja con vidriado, columnas, núcleo y marquesina, coherente con la torre 3D | Captura `pisos/pb` |

## 4. Lo que no se pudo verificar

- **Fluidez real en iPhone y Android.** Este entorno no tiene placa de video y dibuja WebGL por software. El 3D se probó en funcionamiento, pero no se puede medir su velocidad acá.
- **Audio de V2.** La narración no se transcribió. Se reprodujeron solo los comportamientos visuales.
- **Curvas de animación exactas de las referencias.** Son grabaciones de pantalla filmadas con otro dispositivo. Las duraciones medibles (como la transición de color de 0,6 s) se respetaron; el resto es criterio propio.
