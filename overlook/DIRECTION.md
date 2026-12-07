# Overlook — Dirección creativa y técnica

> **See beyond. Build above.**
> Una firma que observa el panorama completo, identifica oportunidades y dirige el crecimiento empresarial mediante estrategia, marca y tecnología.

---

## 1. Auditoría de partida

| Fuente | Qué contiene | Qué tomamos |
|---|---|---|
| Repositorio | `index.html` (landing "Vive para Contarlo", Supabase) y `motor-haus/` (app Next.js 16 de una concesionaria). **No existe código de la web de Overlook.** | El stack de `motor-haus` (Next 16 · React 19 · TS estricto · Tailwind 4) para que el repositorio sea coherente. Ninguno de los dos proyectos se modifica. |
| Web actual de Overlook | Negra, minimalista, editorial y tipográfica (descripción del brief; el video no se adjuntó). | Sobriedad, claridad, elegancia tipográfica, ausencia de ruido y posicionamiento corporativo. **No** la pantalla negra como concepto. |
| Video de referencia | 1) Sitio de ruedas de carbono: objeto real sobre blanco arquitectónico, rotación sincronizada con el scroll, titulares en mayúsculas pequeñas, cruces de replanteo `+`. 2) Sitios de partículas: un volumen que se aplana en una línea al hacer scroll, "Motion instead of chrome". 3) Cubos que explotan y se reensamblan en una esfera. 4) NEXO: el logotipo se construye desde un monograma, un objeto de vidrio cae sobre él, el logo viaja a la navegación; titular escalonado con sangrías; capítulos negros numerados ("01 ESTRATÉGIA.") con una transición de barrido por franjas; esfera de partículas; cierre en blanco con microtipografía. | Escala tipográfica extrema, sangrías escalonadas, capítulos numerados, alternancia blanco/negro con intención, objeto 3D protagonista con función narrativa, logo que viaja a la navegación, microtipografía técnica. |
| Imágenes adjuntas | *Oaksun* (tipografía apilada en franjas), *Dokmeh* (objeto cristalino sobre gris mineral + monoespaciada), *Motto* (grotesca enorme con sangrías y microtexto). | La tipografía apilada como cierre; el gris mineral; la combinación grotesca + mono. |

## 2. Concepto: el ascenso

*Overlook* (n.) es el mirador: el punto elevado desde el que se ve el panorama. La experiencia completa es **un ascenso**. El visitante empieza a ras del horizonte y, con el scroll, sube hasta ver el territorio desde arriba, en planta.

Ese ascenso da el vocabulario visual de todo el sitio, tomado de la topografía, la arquitectura y la cartografía:

- **Horizonte**: una línea de 1 px que abre la experiencia y separa capítulos.
- **Curvas de nivel**: el terreno 3D de la portada dibuja curvas de nivel reales, que se leen como un mapa al llegar a la vista cenital.
- **Cruces de replanteo** (`+`) y **coordenadas** de Ciudad del Este como microtipografía.
- **Vistas aéreas**: los sectores se ilustran con plantas dibujadas desde arriba, no con fotografías de stock.
- **Niveles**: el cierre apila la palabra OVERLOOK en franjas que se construyen hacia arriba.

**Regla de movimiento:** todo sube. Los textos emergen desde su línea base, los planos oscuros se elevan como un horizonte y los objetos se alinean en vertical. Nada cae desde arriba. El crecimiento es una dirección, no una decoración.

## 3. Paleta

| Token | Hex | Uso |
|---|---|---|
| `paper` | `#F3F2EE` | Blanco arquitectónico (yeso, piedra clara). Portada, servicios. |
| `white` | `#FAFAF8` | Blanco de declaración: principios. |
| `mineral` | `#E2E1DC` | Gris mineral: sectores. |
| `stone` | `#B9B9B4` | Líneas y elementos secundarios sobre claro. |
| `graphite` | `#5C5D5F` | Texto secundario sobre claro (contraste 6:1). |
| `steel` | `#8E9093` | Texto secundario sobre oscuro (6,4:1). |
| `carbon` | `#141416` | Superficies oscuras secundarias. |
| `ink` | `#0A0A0B` | Negro profundo: manifiesto, método, casos, contacto. |
| `silver` | `#E9EAEB → #9C9EA2` | Degradé metálico, solo en palabras clave sobre negro. |
| `signal` | `#FF4D1C` | Naranja de señal (topografía, aviación). **Solo** indica: "estás aquí", el punto activo, el foco, el resultado. Nunca decora. |

Secuencia de fondos (cada cambio tiene una razón narrativa):
`paper` (el horizonte) → `ink` (ver lo que otros no ven) → `paper` (el objeto, como pieza de producto) → `ink` (el proceso) → `mineral` (el territorio) → `ink` (el trabajo) → `white` (la declaración) → `ink` (el cierre).

Prohibido: degradés violetas, neón, verde tecnológico, glassmorphism y tarjetas redondeadas genéricas.

## 4. Tipografía

**Instrument Sans Variable**, con ejes de peso (400–700) y **ancho (75–100)**, para display y texto, más **Geist Mono** para la microtipografía.

- Instrument Sans es una grotesca contemporánea de construcción precisa, la alternativa libre más cercana al carácter de Neue Montreal o Suisse (que requieren licencia comercial). Su **eje de ancho** es la razón decisiva: permite titulares condensados en móvil sin cambiar de familia y animaciones de ancho variable (las palabras se "abren" como un panorama).
- Geist Mono aporta la voz de instrumento: índices, coordenadas, metadatos y etiquetas. Ya forma parte del stack del repositorio (`geist`).
- Se descartan Inter y Manrope porque son demasiado neutras para display y no tienen eje de ancho.

Escala (fluida, `clamp`):

| Rol | Tamaño | Tracking | Interlínea |
|---|---|---|---|
| Mega (portada) | 64 px → 272 px (15,6 vw) | −0,055 em | 0,84 |
| Display | 48 → 152 px | −0,05 em | 0,88 |
| H1 de sección | 40 → 104 px | −0,045 em | 0,92 |
| H2 | 32 → 68 px | −0,035 em | 1 |
| H3 | 24 → 40 px | −0,025 em | 1,05 |
| Lead | 20 → 28 px | −0,015 em | 1,3 |
| Texto | 16 → 18 px | −0,005 em | 1,55 |
| Micro (mono, mayúsculas) | 11 px | +0,08 em | 1,4 |

Cambios de peso dentro de una misma frase: "**Escalamos** empresas.", "**Ver el panorama.** Dirigir desde arriba."

## 5. Retícula

- 12 columnas en escritorio (≥1024 px), 8 en tableta y 4 en móvil.
- Medianil de 24 px (16 px en móvil) y márgenes de `clamp(20px, 3.4vw, 56px)`.
- Ritmo vertical en múltiplos de 8, con un espacio de sección de `clamp(96px, 14vw, 220px)`.
- Las líneas de 1 px y las cruces marcan la retícula: el sitio se lee como una lámina técnica.

## 6. Lenguaje de movimiento

| Tipo | Curva | Duración |
|---|---|---|
| Entrada (revelado) | `expo.out`, cubic-bezier(.16,1,.3,1) | 0,9–1,2 s, escalonado de 0,06 s |
| Transición | `power3.inOut` | 0,7–1,1 s |
| Microinteracción | `power2.out` | 0,25–0,4 s |
| Cinemática | `power4.inOut` | 1,4–1,8 s |
| Sincronizado con el scroll | `scrub: 0.6–1`, con desplazamiento suavizado (Lenis) | — |

Repertorio, asignado por capítulo para que cada sección tenga su propio lenguaje sin perder coherencia:

- **Apertura**: la línea del horizonte se dibuja, OVERLOOK emerge a través de ella con el eje de ancho abriéndose, la pantalla se parte en el horizonte y el logotipo viaja a la navegación.
- **Portada**: titular revelado por máscaras y ascenso de cámara 3D sincronizado con el scroll, de 12° a vista cenital.
- **Manifiesto**: plano negro que se eleva desde un marco, revelado palabra por palabra con el scroll; "piezas sueltas" se dispersa y "sistemas de crecimiento" se ensambla.
- **Servicios**: cinco losas metálicas se alinean en un monolito. Cinco composiciones editoriales distintas con dibujos técnicos animados.
- **Método**: recorrido horizontal con un eje temporal que se completa.
- **Sectores**: plantas aéreas que se dibujan al activarse.
- **Casos**: lámina técnica con cartela, lista para recibir proyectos reales.
- **Principios**: lista de declaración que se enciende en el centro de la pantalla.
- **Contacto**: titular con degradé metálico y la firma OVERLOOK apilada en niveles que se construyen con el scroll.

`prefers-reduced-motion`: sin intro, sin scroll suavizado ni scrubs. Se muestran los estados finales y las escenas 3D se renderizan como un fotograma estático.

## 7. Experiencias 3D (Three.js)

1. **Terreno de observación** (portada): campo de puntos sobre un relieve generado en GPU (ruido fractal), con una cumbre central marcada con un único punto `signal`, el *overlook*. Las curvas de nivel emergen del propio relieve. El cursor eleva el terreno a su alrededor. Con el scroll, la cámara asciende del horizonte (12°) a la vista cenital (90°) y el paisaje se convierte en un mapa topográfico. **Función narrativa**: ver desde arriba.
2. **Monolito de cinco niveles** (servicios): cinco losas de aluminio cepillado con iluminación de estudio física (`RoomEnvironment` + PMREM, ACES) flotan desalineadas y, con el scroll, se enhebran sobre un mismo eje vertical hasta formar una torre. **Función narrativa**: cinco disciplinas, una sola dirección; construir hacia arriba.

Se usa Three.js puro en lugar de React Three Fiber para controlar el ciclo de render: se pausa fuera del viewport y con la pestaña oculta, se carga de forma diferida, se limita el DPR y se reduce la densidad en dispositivos modestos. Sin WebGL, se muestra un fallback SVG de curvas de nivel.

## 8. Dirección de imagen

No hay fotografía de stock. La imagen del sitio es **dibujo técnico**: plantas aéreas, trazados, retículas y construcciones geométricas en línea de 1 px, monocromas con un único acento `signal`. Esa dirección se mantiene cuando lleguen los casos reales: fotografía de proyecto en blanco y negro o color neutro, encuadres arquitectónicos y fondos `paper` o `ink`.

## 9. Arquitectura técnica

```
overlook/
  src/app/            layout (fuentes, metadatos, JSON-LD), page, estilos globales
  src/content/site.ts ÚNICA fuente de contenido + configuración de contacto + casos
  src/lib/            gsap (plugins), scroll suave (Lenis ↔ ScrollTrigger), capacidades del dispositivo
  src/components/
    chrome/           Intro, Header, Menu, Altimeter
    sections/         Hero, Manifesto, Services, Method, Sectors, Cases, Principles, Contact
    three/            TerrainScene, MonolithScene, montaje diferido
    art/              Motivos de servicios y plantas aéreas (SVG generativo)
    ui/               Botones, revelados tipográficos, microtipografía
```

- **Contenido**: todo el texto corporativo proviene del brief y vive en `src/content/site.ts`. No hay clientes, métricas, premios ni testimonios inventados.
- **Casos**: `cases` es un arreglo tipado (cliente, industria, desafío, solución, resultado verificable, medios). Vacío muestra la lámina en preparación; con datos, la misma lámina se completa sola.
- **Contacto**: WhatsApp y correo se configuran con `NEXT_PUBLIC_OVERLOOK_WHATSAPP` y `NEXT_PUBLIC_OVERLOOK_EMAIL`. Mientras falten, el CTA dirige a Instagram y lo dice en su etiqueta: ningún botón queda roto ni engaña.
