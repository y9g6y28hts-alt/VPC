# Bitácora de ejecución — MESSUTI

## Entrega 2b · 2026-12-17 · Nueva grabación del recorrido

Grabación: `recorrido-entrega-2b.mp4` (8:05, 1920×1080, 30 cuadros por segundo, 56 MB). Reemplaza como recorrido de referencia a `recorrido-entrega-2.mp4`, que se conserva.

Pedido: más fluidez y movimiento, tiempo para leer cada texto y el nombre MESSUTI ONE en todos los materiales.

- **Captura cuadro a cuadro.** El navegador corre con un reloj congelado que avanza exactamente 1/30 s por cuadro, sin importar cuánto tarde en dibujarse el 3D. Ya no hay tramos acelerados, y las animaciones propias del sitio se ven a su velocidad real: la apertura de marca, la cortina hacia la planta, los cambios de luz, los fundidos de la galería y el acercamiento de cámara al elegir un nivel. No se editó ni se quitó ningún cuadro.
- **Movimiento.** El puntero se desplaza con aceleración y frenado, el scroll es suave y los cortes entre secciones tienen un fundido corto al color de la marca. Las secciones que siguen una a otra en el sitio, como el sitio corporativo y la portada o el edificio y la planta, se muestran sin corte.
- **Lectura.** Cada texto queda en pantalla al menos 4,8 s, y más según su largo: 2,2 s más 0,078 s por carácter, con las notas incluidas. Entre un texto y el siguiente hay un fundido. Los textos se ubicaron donde no tapan los controles que se usan en ese momento.
- **Celular.** iPhone 13 emulado, dentro de un marco de teléfono, con el texto al costado en tipografía grande.
- **Tarjetas de apertura y cierre** con el nombre MESSUTI One y la lista de materiales oficiales que faltan.

Para volver a grabarlo cuando llegue el material oficial: los guiones están en `grabacion/`. Con el sitio en `next start -p 3100`, se ejecutan `node tour.js p1`, `p2`, `p3`, `p4` y `mobile` desde `messuti/`, después `comp.js` para las tarjetas y el celular, con un servidor estático de `seg/` en el puerto 8822, y por último `python3 build.py`.

Nombre: la página de demostración que se llamaba LAPACHO y los dos documentos de la presentación ahora dicen MESSUTI ONE, con el aviso de que el edificio es conceptual. El film «Overlook × Messuti» no está en este repositorio y todavía muestra el nombre anterior.

## Entrega 2 · 2026-12-11 · Showroom unificado V1 + V2 + V3 (documento maestro, fases A a G)

Grabación: `recorrido-entrega-2.mp4` (5:43). Matriz de correspondencia: `MATRIZ-CORRESPONDENCIA.md`. Comparativas lado a lado: `comparativas/` (30 imágenes).

### Qué se reconstruyó

La entrega 1 mostraba bloques y cajas abstractas donde las referencias mostraban arquitectura. La entrega 2 reemplaza esa base por un **modelo conceptual de demostración** coherente en todo el showroom: la misma torre, las mismas plantas y las mismas unidades en el relato, el edificio, la planta, la ficha, la galería, el recorrido y el listado. Está rotulado en cada pantalla como "Modelo conceptual de demostración" y se reemplaza por los datos oficiales sin rehacer la interfaz.

| Experiencia | Origen | Qué hay hoy |
|---|---|---|
| Intro de marca | V1 | Línea, letras MESSUTI, "One" y cortina que se abre cuando la escena está lista. Se puede saltear y no se repite en la sesión |
| Relato por scroll | V1 | Torre al atardecer → acercamiento → corte de la torre → maqueta que gira y gana materiales → 5 ambientes con tarjeta de datos → salida hacia el edificio. Reversible |
| Edificio | V2 + V3 | Torre 3D en su entorno, día / atardecer / noche, girar y acercar, selector de niveles con barra de estados, panel de nivel con mini planta, teclado, etiquetas de zona que navegan |
| Transición | V2 | Cortina de color de marca (~0,6 s) del edificio a la planta |
| Planta | V3 + V2 | Planta dibujada con muros, aberturas, mobiliario, núcleo, escaleras y ascensores; unidades por estado; píldoras; previsualización al pasar; ficha rápida con enlace propio; zoom, arrastre, pellizco y doble clic; planta baja con hall, columnas y marquesina |
| Ficha de unidad | V2 + V3 | Datos con procedencia, galería, planta 3D, plano 2D amoblado, recorrido en tiempo real con puntos en el piso, mini plano con cono de visión, tira de ambientes, compartir, consultar con contexto, aviso legal |
| Unidad modelo | V2 | Recorrido de las tipologías A y C |
| Listado | V3 | Resumen por tipología, grilla con planta, filtros combinables en la URL |
| Ubicación | V2 | Mapa vectorial propio con vuelo País → Itapúa → Encarnación, río Paraná y distancias en línea recta |
| Menú lateral | V2 | Íconos, activo resaltado, etiquetas "Conceptual" y "Pendiente", idiomas |
| Secciones pendientes | V2 | Amenities, avance de obra, video y brochure: páginas diseñadas que dicen qué material falta. No inventan contenido |
| Consultas | V2 + V3 | Formulario real con validación en servidor; llega con la unidad como contexto |
| Sonido | V2 | Ambiente sintetizado, apagado por defecto, con botón |

### Estado de F01–F41

Detalle por funcionalidad, con referencia, implementación, verificación y diferencia, en `MATRIZ-CORRESPONDENCIA.md`.

| Estado | Cantidad | Qué significa |
|---|---|---|
| Reproducido | 20 | Existe y funciona igual o mejor que en la referencia |
| Conceptual | 11 (+1 mixta) | Funciona sobre el modelo conceptual, rotulado en pantalla |
| Adaptado | 5 | Cambia la forma por una razón documentada (por ejemplo, plano sin medidas hasta tener el oficial) |
| Preparado | 4 (+1 mixta) | El módulo existe pero espera material oficial (amenities, avance de obra, WhatsApp, aviso legal) |

### Pruebas realizadas (sobre la compilación de producción)

| Prueba | Resultado |
|---|---|
| TypeScript estricto (`tsc --noEmit`) | Sin errores |
| Pruebas unitarias (vitest) | 19/19: filtros y contadores, procedencia de datos, puntos del recorrido dentro de su ambiente, línea de tiempo del relato, imágenes presentes, mismas claves en ES/EN/PT |
| Compilación | 317 páginas estáticas, sin errores ni advertencias |
| `npm audit` | 0 vulnerabilidades |
| Enlaces internos (rastreo de ES, EN y PT) | 1407 URLs, todas 200, 0 rotas |
| Rutas inexistentes | 404 correcto en niveles, unidades y secciones que no existen |
| Consola del navegador | 24 rutas sin errores ni advertencias (solo avisos del 3D por software de esta máquina) |
| Interacción en escritorio | 31/31: rueda, encuadre, doble clic, arrastre, previsualización, ficha, URL, Escape, selector de nivel; selector del edificio, flechas, vista noche, "Ver planta"; galería con botón y teclado; pestañas en la URL; compartir; tira y puntos del recorrido; filtros y limpiar; mapa; sonido; cambio de idioma conservando la sección |
| Interacción en celular (iPhone 13 emulado, táctil) | 13/13: menú, toque en unidad, ficha como hoja inferior, cerrar, selector de nivel deslizable, panel de nivel, deslizar la galería, pestañas, formulario sin desborde y con validación |
| Ancho en celular (390 px) | 16 rutas sin desborde horizontal |
| Movimiento reducido | El relato se muestra estático y sin intro |
| Sin WebGL | Portada con póster fijo; edificio, planta 3D y unidad modelo con imagen y mensaje; las herramientas 3D se ocultan |
| Formularios (corporativo y showroom) | Envío vacío: 4 errores. Envío válido sin Supabase: "no disponible", sin simular éxito. Envío demasiado rápido: rechazado. Correo inválido: campo marcado. En los tres casos de fallo se conserva lo escrito. En desarrollo, el envío válido muestra la confirmación y guarda la consulta con el contexto de la unidad |

**Lighthouse (celular, 4G simulado)**

| Página | Rendimiento | Accesibilidad | Buenas prácticas | LCP | CLS |
|---|---|---|---|---|---|
| Corporativo `/es` | 92–95 | 100 | 100 | 2,8–3,3 s (simulado; medido sin red lenta: 0,12 s) | 0 |
| Planta `/pisos/07` | 97 | 100 | 100 | 2,6 s | 0 |
| Listado `/unidades` | 94 | 100 | 100 | 2,7 s | 0 |
| Ficha `/unidades/07B` | 95 | 100 | 100 | 2,9 s | 0 |
| Ubicación | 95 | 100 | 100 | 2,9 s | 0 |
| Portada y edificio (3D) | 60–62 | 100 | 100 | — | 0 |

SEO da 66–69 solo porque el sitio está en `noindex` hasta el lanzamiento. Las páginas 3D no se pueden medir acá: esta máquina no tiene placa de video y dibuja WebGL por software, lo que dispara el tiempo de bloqueo. **Hay que medirlas en un iPhone y un Android reales.**

### Problemas encontrados y corregidos en esta entrega

| Problema | Corrección |
|---|---|
| La ficha de unidad daba error 500 (una constante importada desde un componente de cliente) | Constante movida a un módulo compartido |
| El logotipo se perdía sobre escenas claras | El tono de la barra sigue a la escena |
| En celular, la planta ensanchaba la página a 964 px | Grilla con columnas que pueden achicarse |
| En celular, la torre quedaba demasiado cerca y tapaba la interfaz | Encuadre propio para pantallas verticales |
| Los nombres de ambientes desbordaban en planos chicos | Ajuste del texto a dos líneas y tamaño según el ambiente |
| El mapa ubicaba Posadas a 2 km y cortaba etiquetas en celular | Coordenadas de referencia corregidas (Posadas 5 km) y controles reubicados |
| El formulario corporativo mostraba "Gracias" ante un envío vacío y rápido | La validación corre antes que la trampa de tiempo; un envío demasiado rápido ya no finge éxito |
| Sin WebGL quedaban visibles botones que no hacían nada | Se ocultan cuando el 3D no está disponible |
| El doble clic sobre una unidad la abría y además movía la planta | Sobre una unidad, el doble clic solo selecciona |
| En celular, el selector de niveles de la planta no dejaba llegar del 08 al 18 | Dirección de desborde corregida; el nivel actual se centra al entrar |
| El selector del edificio no seguía la selección hecha sobre la torre | Se desplaza hasta el nivel elegido |
| En celular, el 72 % del texto de la planta medía menos de 12 px | Rótulos y sellos a 12 px en celular; sellos de la planta reubicados |
| `aria-label` en un `div` sin rol (intro) | Rol `img` |
| En páginas de contenido, el texto pasaba por detrás del menú sin separación | Franja degradada al desplazarse (no en el relato) |
| El título corporativo arrancaba oculto y demoraba la pintura principal | Arranca asomado y sigue subiendo |
| Tras un envío fallido ("no disponible", correo inválido o envío rápido) el formulario se vaciaba y se perdía lo escrito | Envío propio del formulario: lo escrito se conserva; solo un envío exitoso lo reemplaza por la confirmación |

Los problemas de la entrega 1 frente a las referencias y cómo se corrigieron están en la sección 3 de la matriz, con comparativas `e1-*`.

### Diferencias con las referencias (resumen)

- **Arquitectura**: la torre, las plantas y las unidades son un modelo conceptual. No se usaron las plantas de Palmera Golf ni de Urubó.
- **Datos**: estados "Demo"; superficies, orientación y precio "A confirmar"; sin precios publicados.
- **360°**: el recorrido es en tiempo real sobre el modelo y lo dice en pantalla. El visor de panorámicas espera fotos reales.
- **Plano 2D**: sin medidas hasta tener el plano oficial.
- **Popup de unidad**: panel lateral en vez de popup centrado, para no tapar la planta.
- **Brújula**: no se muestra; la orientación no está confirmada.
- **Amenities, avance de obra, video, brochure**: páginas en espera, sin contenido inventado.
- **Mapa**: el marcador es el centro de Encarnación, no la dirección del edificio, y no hay puntos de interés sin verificar.

### Recursos oficiales que faltan (por prioridad)

1. **Planos oficiales**: planta tipo de cada nivel, planta baja, cortes y fachadas (PDF o DWG). Con esto se redibujan las plantas reales, la planta 3D y la maqueta.
2. **Tabla de unidades**: código, nivel, tipología, dormitorios, baños, superficies, orientación, estado y, si se autoriza, precio.
3. **Marca**: logotipo vectorial, colores y tipografías oficiales. Hoy todo es provisional.
4. **Renders y fotografías** de fachada, interiores y amenities.
5. **Panorámicas 360°** (equirrectangulares) para el visor.
6. **Modelo 3D** del edificio (IFC, FBX, GLB o SketchUp), si existe.
7. **Dirección exacta** y coordenadas; puntos de interés verificados.
8. **Lista de amenities** aprobada.
9. **Fotos de obra fechadas**.
10. **Video y brochure** del proyecto.
11. **Número de WhatsApp** comercial y correo de recepción.
12. **Textos legales**: aviso de la ficha y política de privacidad, validados por asesoría legal.
13. **Credenciales de Supabase** (proyecto creado por MESSUTI) para que el formulario guarde las consultas.

### Decisiones que requieren aprobación

| Tema | Propuesta |
|---|---|
| Modo demostración en el lanzamiento | Hoy se muestran 72 unidades del modelo conceptual con estados "Demo", rotulados. Antes del lanzamiento público: reemplazarlas por la tabla oficial, u ocultar listado y estados hasta tenerla |
| Supabase | Crear el proyecto para las consultas (el plan gratuito alcanza). Sin esto, en producción el formulario no envía |
| Administración de contenido | Sanity (plan gratuito) o el panel de Supabase |
| Mapa | Queda el mapa vectorial propio, sin costo ni cuenta externa. MapLibre con MapTiler solo si se quiere imagen satelital (pago según uso) |
| Textos corporativos provisionales | Lema del brief y 4 principios redactados como intención, sin hechos. Validar o reemplazar |
| Indexación | `noindex` hasta el lanzamiento |

### Qué falta (sin depender de material)

- Medición de fluidez en iPhone y Android reales.
- Administración de contenido (pendiente de la decisión anterior).
- Cabecera CSP y auditoría de seguridad formal antes del lanzamiento.
- El límite de consultas por IP vive en la memoria del servidor: con varias instancias en Vercel conviene moverlo a Supabase.

---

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
