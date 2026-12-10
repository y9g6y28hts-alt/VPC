# OVERLOOK — A DIFFERENT PERSPECTIVE
## Storyboard técnico y dirección de arte

| | |
|---|---|
| Formato | 16:9 nativo, 1920 × 1080, 30 fps, progresivo |
| Duración | 828 fotogramas = 27,6 s |
| Escenas | 10 (seis planos CGI reales + dos tipográficos + dos dentro de planos CGI compuestos) |
| Textos | VISION · PERSPECTIVE · STRATEGY · IDENTITY · OVERLOOK · *A different perspective.* |
| Sonido | Diseño sonoro original sintetizado. Sin música, sin melodías, sin muestras |
| Entrega | MP4 H.264 High (yuv420p, BT.709), AAC estéreo 48 kHz |

---

## 1. Identidad: la fuente de verdad

La marca se toma, sin reinterpretarla, de la web oficial de OVERLOOK (rama `claude/festive-bohr-38qngy`, carpeta `overlook/`), confirmada como identidad oficial.

**Marca (LogoMark, viewBox 22 × 22)**
- Línea de horizonte de (1, 15,5) a (21, 15,5), trazo 1,6, color del texto.
- Punto en (11, 8), radio 2,9, color señal.

**Logotipo**
- Instrument Sans peso 640, interletra +0,06 em, interlínea 1.
- El lockup horizontal es marca + palabra centradas en vertical. La marca mide 22/15 del cuerpo y la separación 10/15 del cuerpo.
- En el film, con un cuerpo de 120 px: la marca mide 176 px y la separación 80 px. La posición de cada letra se calcula con el kerning real de la fuente; no se mide del DOM.

**Paleta**

| Nombre | Hex | Uso |
|---|---|---|
| Tinta | `#0A0A0B` | El negro de la película. Nunca se usa negro puro. |
| Papel | `#F3F2EE` | Fondo de todas las escenas claras. |
| Mineral | `#E2E1DC` | — |
| Piedra | `#B9B9B4` | — |
| Grafito | `#5C5D5F` | — |
| Acero | `#8E9093` | El lema final. |
| Señal | `#FF4D1C` | Solo el punto: «estás aquí». |

**Tipografía de apoyo:** Geist Mono para la microtipografía.

**Reglas de movimiento de la web que el film respeta**
- *Todo sube; nada cae desde arriba.*
- Curvas de la web:
  - `expo.out` (.16, 1, .3, 1): entradas.
  - `power3.inOut`: desplazamientos.
  - `power4.inOut`: movimientos de cámara.
- Concepto de la web: *el ascenso*, con curvas de nivel, cruces de replanteo «+» y las coordenadas de Ciudad del Este (25°30′S 54°36′W).

**Fidelidad del logo**
- El último fotograma CGI (S09) se construye para que la hoja de canto y el punto proyecten exactamente el LogoMark a 32 px por unidad:
  - Línea de 640 px en y = 693,6.
  - Punto con centro (960, 453,6) y radio 92,8 px.
- La medida en el render es: línea x 638–1281, punto con centro (959, 453,5).
- El relevo a la escena 2D es por tanto exacto. El logo nunca se deforma: solo se escala de forma uniforme.

**Fidelidad del color de señal**
- AgX no puede producir #FF4D1C exacto: comprime la saturación.
- La medida muestra que una emisión (1, 0,04, 0) sale como (229, 71, 26), que tiene el mismo tono y croma que la señal al 90 % de valor.
- El montaje lleva ese naranja, y solo ese, al #FF4D1C exacto con una corrección secundaria acotada por tono.

---

## 2. Análisis de la referencia (102 s, 720 × 902)

La referencia es una recopilación de reels de varios estudios. **No se copia ninguna escena, marca ni color** (por ejemplo, el verde azulado, el violeta y el naranja de terceros). Se extraen principios.

| Tiempo | Qué ocurre | Qué lo hace funcionar | Principio que adoptamos |
|---|---|---|---|
| 0–12 s | Papel cortado: tiras, rizos y una escultura blanca fluida sobre negro. Microtexto («They breathe / They grow / They are alive»). | Material real con luz rasante y profundidad de campo. El texto diminuto contra una forma enorme crea escala. Plano largo y lento. | Papel como materia principal (S02, S03, S05, S08). Contraste de escala. Planos que respiran. |
| 13 s | Constelación de puntos y líneas | Profundidad por paralaje | — (descartado: tópico) |
| 14–16 s | Mesa vista desde arriba: boceto de identidad, lápiz, sombra de ventana | Cenital editorial; la sombra como diseño | Cenital con sombra significativa (S05) |
| 17–20 s | Símbolo que se transforma en logotipo | La forma se convierte en signo | El objeto se convierte en la marca (S09 → S10) |
| 21–25 s | Dígitos rodando («2024 → 2026»), texto sobre trayectoria curva, interfaces tecleando | Ritmo staccato de cortes de 0,1 s | Aceleración del montaje en el tercio central (S06–S08) |
| 26–38 s | Tipografía en bloques con glitch, ojo, llamas violetas, interfaces | Choque de texturas | — (descartado: efectos baratos) |
| 39–52 s | «That way» recortado a escala extrema, transición de semitonos, círculos etiquetados | Tipografía como imagen; la trama como puente entre mundos | Trama de semitonos como transición (S05 → S06); tipografía a sangre (S07) |
| 52–66 s | Palabras que caen, buscador «Impossible to ignore», logo de otra marca | Microinteracción | — (descartado: estética de software) |
| 67–89 s | Papel crema con partículas, cuadrado naranja, árbol de flujo, lista sobre superficie curva | Sistema de puntos sobre papel; un único acento de color | Campo de puntos sobre papel con un único punto de señal (S06) |
| 90–101 s | Titulares en mayúsculas, «ESTRATÉGIA. DESIGN. CONTEÚDO.», esfera de puntos, logo | Titular con punto final como cierre de idea | El punto de señal es el punto final de STRATEGY (S07) |

**Ritmo medido**
- 57 cortes en 102 s, con un intervalo medio de 1,8 s, pero muy irregular:
  - Racimos de cortes de 0,1 s (20,9–23,7 s; 31,1–31,4 s; 37,0–37,2 s).
  - Planos CGI de 3–4 s.
- Conclusión: el ritmo premium no es cortar rápido siempre, sino alternar respiración y ráfaga.

**Sonido de la referencia**
- Es una pista musical continua y muy comprimida: energía constante de banda completa y estructura de pulso.
- No se toma nada de ella salvo la idea de acentuar los cortes. Nuestro sonido es lo contrario: dinámico, con silencios y sin música.

---

## 3. Diagnóstico de las películas anteriores (verticales, descartadas)

1. **Muestrario, no película:** 12–15 escenas en 22 s, a unos 1,5 s por escena. Ningún plano respira y la suma parece un catálogo de efectos.
2. **3D de navegador:** WebGL por software, sin iluminación global, sin sombras suaves ni desenfoque de movimiento real. Los objetos parecían de una demo técnica, no de un estudio CGI.
3. **Tópicos:** galaxia de partículas, texto con glitch, paneles de interfaz en alambre, CREATE / DESIGN / BUILD.
4. **Interfaces falsas:** tarjetas planas giradas con CSS, justo lo que el brief prohíbe.
5. **Decoración vacía:** contadores y coordenadas en todos los fotogramas.
6. **Sonido repetido:** los mismos generadores en las tres piezas.

**Respuesta**
- Diez escenas, una sola idea y un solo protagonista (el punto).
- CGI real con trazado de rayos.
- Materia física: papel, tinta y luz.
- La microtipografía solo donde informa.
- Sonido diseñado plano a plano.

---

## 4. Concepto: A DIFFERENT PERSPECTIVE

Una perspectiva distinta no es un eslogan: es **un punto de vista desde el que el caos se ordena**. Toda la película está construida sobre ese mecanismo físico:

- Fragmentos dispersos que **solo forman VISION** desde un punto exacto del espacio (anamorfosis real, S04).
- Letras de pie que **solo forman PERSPECTIVE** en su sombra, vistas desde arriba (S05).
- Columnas que **solo son una imagen** desde la vertical (S06).
- Una maqueta de curvas de nivel que **solo es el logo** visto de canto (S09).

**El protagonista** es el punto de señal («estás aquí»):
- Nace sobre el horizonte (S01).
- Corona la cumbre (S03–S04).
- Es la cima del campo de puntos (S06).
- Es el punto final de STRATEGY (S07).
- Está impreso en la identidad (S08).
- Se convierte en el punto del logotipo (S09–S10).

El público sigue el punto sin que nadie se lo explique.

**Arco visual:** tinta → papel → tinta. Empieza en la noche con una sola línea de luz, se abre al estudio de papel (pensar, ordenar, construir) y vuelve a la tinta para firmar.

---

## 5. Storyboard técnico

Tiempos globales en fotogramas a 30 fps (segundos entre paréntesis).

### S01 — HORIZONTE · 0–56 (0,0–1,9 s) · CGI
- **Concepto:** el origen. Antes de la marca, una línea; sobre la línea, un punto que asoma.
- **Composición:** horizonte exactamente en el centro óptico, vacío absoluto alrededor. El 95 % del cuadro es tinta.
- **Movimiento:**
  - La hoja de papel se extiende desde el centro (curva .55, 0, .15, 1: arranque contenido, desarrollo rápido, llegada suave).
  - El punto atraviesa el papel y asoma, con ENTRY sobre 34 fotogramas.
  - Empuje lento de cámara al ras: altura 0,022 sobre el plano.
- **Luz:** contraluz rasante (área de 900 W) que convierte el canto del papel en una línea de luz. Sol a 13° de elevación.
- **Profundidad:** teleobjetivo y foco corto; la línea se desenfoca hacia los extremos.
- **Entrada:** desde negro, con la línea como primer píxel.
- **Salida:** grúa continua hacia S02.
- **Sonido:** siseo fino de luz que se abre en estéreo con la línea, presión grave y soplo ascendente del punto.

### S02 — ESTRATOS · 56–137 (1,9–4,6 s) · CGI (mismo plano)
- **Concepto:** la hoja se descompone en estratos: el horizonte tiene capas.
- **Composición:** 46 tiras de papel en diagonal; el punto entre ellas.
- **Movimiento:**
  - Grúa de 56 a 104 hasta un picado de unos 50°.
  - Travelling lateral de 96 a 128.
  - Ola de pliegue de izquierda a derecha, con sobreimpulso 1,55 y desfase senoidal por tira.
  - El punto sube por encima de las paredes.
- **Luz:** luz rasante; cada pliegue proyecta su sombra sobre el siguiente.
- **Salida:** látigo de cámara de 124 a 137 (posición +1,1, objetivo +2,6, alabeo).
- **Sonido:** 46 pliegues de papel sincronizados con la ola real y repartidos en estéreo; barrido de grúa.

**Transición S02 → S03 · LÁTIGO (fotogramas 129–144)**
- El barrido de A y el aterrizaje de B se encadenan con una estela horizontal triangular.
- La estela alcanza 190 px de longitud en el corte y se disuelve en el aterrizaje.
- El aterrizaje de B continúa el vector: desplazamiento −1,1 que decae con ENTRY.

### S03 — CURVAS DE NIVEL · 135–225 (4,5–7,5 s) · CGI
- **Concepto:** el terreno (el mercado, el contexto) como maqueta de arquitecto en papel.
- **Composición:** travelling lateral elevado sobre 17 cotas concéntricas que emergen del suelo de papel.
- **Movimiento:**
  - Las cotas suben a través del plano del suelo con sobreimpulso 1,15, escalonadas cada 4,4 fotogramas.
  - Travelling con DRIFT.
  - Objetivo de 50 mm a f/1,8.
- **Luz:** sol de 6,4 W a 11° desde el azimut −62°, con sombras largas de maqueta. Relleno de 70 W frío.
- **Materiales:** papel de algodón con sheen, fibra direccional en relieve y translucidez cálida en los cantos.
- **Salida:** grúa continua hacia S04.
- **Sonido:** un roce y un toque seco sin altura por cota; nunca una escala.

### S04 — VISION · 225–315 (7,5–10,5 s) · CGI (mismo plano)
- **Concepto:** la visión no se impone: se encuentra desde el punto de vista correcto.
- **Composición:** 16 fragmentos de tinta flotan sobre la maqueta. Desde el punto final de cámara forman VISION, en Instrument Sans 700.
- **Técnica:**
  - Anamorfosis real: cada fragmento se proyecta por homotecia desde la posición final de la cámara, con s ∈ [0,28, 0,62].
  - Cada letra se corta con booleanas en 2 o 3 piezas.
- **Movimiento:**
  - Grúa en arco de 90 a 150 hasta CAM_F; el objetivo pasa de 50 a 38 mm.
  - VISION encaja en el fotograma 150.
  - Deriva de 150 a 166.
  - Empujón WHIP dentro del fragmento más cercano: el cuadro queda en tinta.
- **Sonido:** tensión metálica frotada que crece hacia el encaje; golpe invertido. En el encaje (fotograma 285): impacto profundo, clic metálico de precisión y anillo inarmónico.

**Transición S04 → S05 · LA TINTA SE LEVANTA (fotogramas 311–327)**
- La tinta del fragmento se levanta hacia arriba como una hoja (*todo sube*).
- El canto tiene un filo iluminado de 1,5 px y la hoja se inclina hasta 2,2° mientras sube.
- La sombra de contacto sobre S05 se alarga y se suaviza al alejarse la hoja.
- El canto se desenfoca en proporción a su velocidad.

### S05 — PERSPECTIVE · 311–389 (10,4–13,0 s) · CGI
- **Concepto:** la palabra no está en las letras sino en su sombra; hay que mirarla desde arriba.
- **Composición:**
  - PERSPECTIVE (Instrument Sans 700) en espejo, de pie sobre papel mineral.
  - Al ras se lee como un muro de tarjetas.
  - Desde la vertical, las tarjetas son filos y la sombra escribe la palabra al derecho.
- **Movimiento:**
  - Las letras emergen del papel en cascada (ENTRY, cada 2,2 fotogramas).
  - La cámara parte a ras del suelo y traza un arco Bézier hasta la vertical; el objetivo pasa de 30 a 50 mm.
  - El alabeo va de −6° a 180° para que la sombra se lea al derecho.
  - El sol sube de 22° a 33° de elevación.
- **Sonido:** despegue de la tinta, toques de tarjeta, espacio que rota 180° alrededor del oyente y un brillo metálico al leerse la palabra.

**Transición S05 → S06 · LA SOMBRA SE VUELVE TRAMA (fotogramas 383–401)**
- **Fase 1:** la imagen se convierte en semitonos en una retícula de 24 px (80 × 45), igual a la de S06. Las celdas cambian en orden radial desde la cima de S06.
- **Fase 2:** los radios migran de la sombra de PERSPECTIVE a los de S06, medidos de su primer fotograma, con `power4.inOut`. El punto de la cima se enciende en naranja.
- **Fase 3:** la trama sintética cede al render 3D.
- **Sonido:** granos digitales que se abren en estéreo desde la cima.

### S06 — CAMPO DE PUNTOS · 397–481 (13,2–16,0 s) · CGI
- **Concepto:** datos e investigación como paisaje. La cumbre del terreno (S03) codificada en el tamaño de cada punto. Lo que arriba es imagen, de lado es volumen.
- **Composición:** cenital con objetivo de 85 mm; la retícula llena el ancho exacto.
- **Movimiento:**
  - Las columnas suben en ola desde la cima (retardo de 12 + 20 × distancia).
  - La cámara bascula a 36° de elevación con dolly-zoom (de 85 a 30 mm) y vuelve.
  - Las columnas caen y los radios se igualan: la retícula queda regular, con el punto de señal en (1020, 468).
- **Materiales:** tapas de tinta, laterales de papel y cima de señal emisiva.
- **Sonido:** un tic diminuto por columna en la ola real, panoramizado por posición; caída en cascada inversa.

**Transición S06 → S07 · RELEVO EXACTO (fotogramas 477–481)**
- El último fotograma de S06 y el primero de S07 son la misma retícula: 80 × 45 puntos de radio 3,12 px y la señal en (1020, 468).
- El papel de S06 se nivela al #F3F2EE de la marca.

### S07 — STRATEGY · 477–543 (15,9–18,1 s) · Remotion
- **Concepto:** la estrategia es el sistema, la retícula suiza de 12 columnas, y el punto que encuentra su sitio.
- **Composición:** STRATEGY a 300 px (peso 620, −0,05 em) sobre la línea base 684, alineada a la columna 1. Microtipografía Geist Mono en los márgenes.
- **Movimiento:**
  - Los puntos se retiran en diagonal.
  - Las guías se dibujan subiendo y aparecen las cruces de replanteo.
  - Las letras emergen de su línea base con el eje de ancho abriéndose de 75 a 100.
  - El punto avanza por la retícula en cuatro pasos con sobreimpulso 1,4 y se convierte en el **punto final** de STRATEGY.
  - Todo sube y sale; la línea central se convierte en un filo de papel y la tinta inunda desde ella.
- **Sonido:** guías, cruces, cuatro clics mecánicos de precisión (uno por paso), un golpe seco al cerrar la frase, el barrido ascendente de salida y la presión grave de la inundación.

**Transición S07 → S08 · LA LÍNEA (fotogramas 541–543)**
- El filo de papel central de S07 es la cinta de S08 vista exactamente de canto, en la misma y = 540.

### S08 — IDENTITY · 541–619 (18,0–20,6 s) · CGI
- **Concepto:** la identidad es un sistema impreso que se despliega: una banda tipográfica suiza.
- **Composición:** cinta de 12 m vista de canto (una línea) que se tuerce y revela IDENTITY ×9, numeración y márgenes.
- **Movimiento:**
  - Una ola de torsión de 0 a 90° recorre la cinta de izquierda a derecha (inicio 6 + x × 2,6, 26 fotogramas).
  - La cámara acompaña la ola y luego empuja (CINE de 34 a 77) hasta el punto impreso, que llena el cuadro.
- **Materiales:** papel impreso con translucidez; el punto impreso es la única superficie autoiluminada.
- **Sonido:** roce de seda o papel satinado con peine en movimiento, de izquierda a derecha, y golpe invertido hacia el corte.

**Transición S08 → S09 · NARANJA → NARANJA (fotogramas 615–619)**
- Del punto impreso (plano) al punto esférico de S09 (dentro de él). La luz descubre que es un objeto.

### S09 — EL MIRADOR · 615–699 (20,5–23,3 s) · CGI
- **Concepto:** *overlook* es el mirador: subir para ver el conjunto. Y visto de canto, todo el terreno es una línea.
- **Composición:** desde dentro del punto, la cámara sube y descubre la maqueta flotando en la tinta.
- **Movimiento:**
  - Grúa de 0 a 40 hasta 15 m.
  - Las cotas se aplastan en ondas desde la cumbre.
  - El punto viaja en arco hasta el plano del canto.
  - La cámara bascula de cenital a horizonte (elevación de 90° a 0°), con el objetivo de 35 a 135 mm y distancia interpolada en escala logarítmica.
  - Último fotograma: la hoja de canto es la línea del LogoMark y el punto es su punto, en proporción exacta.
- **Sonido:** soplo de subida, papel que se asienta en cascada, el gran barrido final y un clic de precisión cuando la marca se forma.

**Transición S09 → S10 · LA MARCA EXACTA (fotogramas 693–699)**
- Fundido de 6 fotogramas entre dos imágenes geométricamente idénticas (render 3D → vector).

### S10 — OVERLOOK · 693–828 (23,1–27,6 s) · Remotion
- **Concepto:** la firma.
- **Movimiento:**
  - La línea gana su peso real: de un filo de 2 px al trazo 1,6 del logo.
  - La marca se reduce en escala logarítmica y viaja (CINE de 22 a 50) a su posición en el lockup.
  - OVERLOOK emerge de su línea base, letra a letra, con el eje de ancho de 75 a 100, como en la apertura de la web.
  - El lema *A different perspective.* aparece en Geist Mono, color acero.
  - Empuje de cámara del 1,8 % hasta el final.
  - Fundido a tinta en los últimos 8 fotogramas.
- **Sonido:**
  - **Impacto de marca en el fotograma 743**, cuando la marca llega a su sitio: sub con caída de 86 a 31 Hz, anillo metálico inarmónico, clic y cola de 3 s en la nave.
  - Aire fino por letra y un tic final para el lema.

---

## 6. Etalonaje y acabado (montaje/montaje.py)

- **Etalonaje y transiciones:** composición en coma flotante desde PNG de 16 bits.
- **Negro = tinta #0A0A0B:** nunca negro puro.
- **Papel nivelado a #F3F2EE:** ganancia por plano (B ×1,08, C ×1,10, D ×1,18).
- **Señal:** corrección secundaria limitada al tono naranja (0°–35°), que lleva (229, 71, 26) a (255, 77, 28).
- **Grano:** fino (σ 0,7 px), más presente en los medios tonos, y tramado a 8 bits.
- **Codificación:** x264 con `-tune grain` y `aq-mode 3`, CRF 12, preset slow, BT.709.

---

## 7. Diseño sonoro (sound/sonido.py)

**Materia sonora**

| Familia | Fuente sintética | Dónde |
|---|---|---|
| Luz | Siseo de banda alta con anchura estéreo que crece | La línea (S01) |
| Papel | Chasquido, crujido y aire de pliegue; roce y toque sin altura | S02, S03, S05, S09, S10 |
| Aire | Paso banda móvil con Doppler sugerido y panorama | Grúas, látigos, empujones |
| Tinta | Sub con caída de tono, cuerpo, cola grave; golpe invertido | S04, S07, S09, S10 |
| Metal de precisión | Modos inarmónicos de barra libre; clics de pestillo de dos contactos | Encajes de perspectiva, pasos del punto |
| Digital | Granos de 1,5 a 6 ms cuantizados | Trama (S05 → S06), retirada de puntos (S07) |

**Reglas**
- Ningún tono con altura musical en secuencia. Los golpes de cotas y letras son ruido filtrado de centro aleatorio, nunca una escala.
- Los graves no se reverberan (envíos filtrados a 140–160 Hz).
- Dos espacios: «sala» (1,35 s), el estudio de papel, y «nave» (3,6 s), reservada a los encajes y a la firma.

**Momentos principales:**
- VISION encaja (fotograma 285).
- El punto se convierte en punto final (fotograma 522).
- La marca se forma (fotograma 692).
- **Impacto de marca (fotograma 743).**

**Medición:** sonoridad integrada −15 LUFS, pico real −1,2 dBTP, limitador con 2 dB de reducción máxima. El último segundo se apaga a silencio con la imagen.

---

## 8. Arquitectura y herramientas evaluadas

| Herramienta | Decisión | Por qué |
|---|---|---|
| **Blender 5.3 · Cycles (CPU)** | Elegido para todo el CGI | Iluminación global, sombras de área, translucidez del papel, desenfoque de movimiento real con sub-fotogramas. Animación por fotograma clave con curvas propias. Instalado como módulo `bpy` en un entorno virtual. |
| Three.js / WebGL / GLSL | Descartado | En este contenedor solo hay WebGL por software (sin GPU). Ese fue el techo de calidad de las películas anteriores: sin iluminación global ni sombras suaves. |
| **Remotion 4** | Elegido para S07 y S10 | Tipografía vectorial perfecta, fuentes variables (eje de ancho) y renderizado determinista por fotograma. |
| GSAP | No necesario | Las mismas curvas de la web (`expo.out`, `power3/4.inOut`) están implementadas como Bézier en Python y TypeScript. Remotion renderiza por fotograma, sin línea de tiempo en vivo. |
| **numpy + OpenCV** | Compositor propio | Transiciones que no existen en ningún editor (tinta que se levanta, trama sintética que hereda los radios del render), etalonaje de marca en coma flotante y 16 bits. |
| **numpy + scipy** | Motor de sonido | Síntesis reproducible por semilla, filtros variables por STFT, reverberación por convolución y medida BS.1770 propia. |
| **FFmpeg** | Codificación y multiplexado | H.264 de alta calidad, AAC y control de calidad (blackdetect, ebur128). |

### Resolución: por qué el máster es 1920 × 1080 y no 4K

Coste medido en Cycles con 12 muestras por píxel, umbral adaptativo 0,04, denoise OIDN BALANCED y 4 núcleos sin GPU: de 25 a 45 s por fotograma a 1080p.
- 642 fotogramas CGI × ~30 s ≈ **5,3 h** a 1080p.
- A 3840 × 2160 son cuatro veces los píxeles: ≈ **21 h** de render, sin margen para repetir planos en la etapa C.
- Un 4K reescalado no es un máster 4K: no se entrega como tal.

El proyecto queda preparado para un máster 4K en una máquina con GPU:
- `resolution_percentage` y la resolución en `blender/common.py`.
- `W` y `H` en `montaje/linea_tiempo.py`.
- La escala del lockup en Remotion.

---

## 9. Estructura del proyecto y reproducción

```
overlook-perspective/
  assets/      fuentes (con licencias) y textura de la cinta
  blender/     common.py + un script por plano (shot_a … shot_f)
  comp/        Remotion: S07 STRATEGY y S10 OVERLOOK
  montaje/     linea_tiempo.py (fuente única de tiempos) + montaje.py
  sound/       dsp.py + sonido.py → overlook_sonido.wav
  storyboard/  este documento + hoja de fotogramas clave
  tools/       cola de render, hojas de contacto, espectrograma
```

**Reproducción**

```
# 1. CGI (Cycles)
for s in a_horizonte_estratos b_curvas_vision c_perspective d_puntos e_identidad f_mirador; do
  .venvs/bpy53/bin/python overlook-perspective/blender/shot_$s.py
done

# 2. Tipografía (Remotion)
cd overlook-perspective/comp && npm install
npx remotion render src/index.ts S07-Estrategia ../renders/s07_estrategia --sequence --image-format=png
npx remotion render src/index.ts S10-Marca ../renders/s10_marca --sequence --image-format=png

# 3. Sonido
.venvs/bpy53/bin/python overlook-perspective/sound/sonido.py

# 4. Montaje y codificación
.venvs/bpy53/bin/python overlook-perspective/montaje/montaje.py
ffmpeg -i out/overlook_video.mp4 -i sound/overlook_sonido.wav -c:v copy -c:a aac -b:a 320k … OVERLOOK_A_Different_Perspective.mp4
```
