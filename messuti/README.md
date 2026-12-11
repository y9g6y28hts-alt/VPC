# MESSUTI — sitio corporativo y showroom MESSUTI ONE

Next.js 16 · React 19 · TypeScript · GSAP · three.js · Supabase (consultas).

## Ejecutar

Requiere Node 20 o superior.

```bash
npm install
npm run dev        # desarrollo en http://localhost:3100
npm test           # pruebas unitarias (vitest)
npm run typecheck  # TypeScript estricto
npm run build      # compilación de producción (genera las páginas estáticas)
npm start          # sirve la compilación en http://localhost:3100
```

Rutas principales (con `es`, `en` o `pt`):

| Ruta | Qué es |
|---|---|
| `/es` | Sitio corporativo MESSUTI INVESTMENTS |
| `/es/contacto` | Consultas corporativas |
| `/es/messuti-one` | Portada y relato del showroom |
| `/es/messuti-one/edificio` | Torre 3D, selector de niveles y panel de nivel |
| `/es/messuti-one/pisos/07` · `/pisos/pb` | Planta de un nivel (`?unidad=07B` abre la ficha rápida) |
| `/es/messuti-one/unidades` | Listado con filtros (`?nivel=7&tipologia=C`) |
| `/es/messuti-one/unidades/07B` | Ficha de unidad (`?vista=galeria`, `planta-3d`, `planos` o `recorrido`) |
| `/es/messuti-one/unidad-modelo` | Recorrido de la unidad modelo (`?tipologia=C`) |
| `/es/messuti-one/ubicacion` | Mapa de ubicación |
| `/es/messuti-one/contacto` | Consultas comerciales (`?contexto=` llega desde una unidad) |
| `/es/messuti-one/amenities`, `avance-de-obra`, `video`, `brochure` | Secciones en espera de material oficial |

## Variables de entorno

Copiar `.env.example` a `.env.local` y completar:

| Variable | Para qué | Si falta |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Metadatos, sitemap y enlaces compartidos | Se usa `http://localhost:3100`: hay que completarla antes de publicar |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Guardar las consultas (solo servidor, nunca en el cliente) | En desarrollo se guardan en `.data/leads.jsonl`. En producción el formulario informa que no está disponible: nunca simula un envío |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Botón flotante y botón por unidad (formato internacional sin `+`) | Los botones de WhatsApp no se muestran |

La tabla de consultas se crea con `supabase/migrations/0001_leads.sql`.

## Estructura

| Carpeta | Qué contiene |
|---|---|
| `src/app/[lang]/` | Rutas por idioma: corporativo y showroom |
| `src/content/messuti-one.ts` | **Fuente de verdad** del proyecto. Cada dato lleva procedencia; lo que falta queda `pending()` |
| `src/concept/model.ts` | **Modelo conceptual de demostración**: volumetría, plantas tipo A y C y 72 unidades demo. Se reemplaza por los datos oficiales |
| `src/data/` | Tipos y lógica de unidades (filtros, contadores) |
| `src/i18n/` | Diccionarios ES / EN / PT. Las tres versiones deben tener las mismas claves (lo verifica una prueba) |
| `src/design-system/` | Tokens y componentes base. **Identidad provisional**: colores y tipografías se cambian aquí |
| `src/motion/` | GSAP y reglas de movimiento reducido |
| `src/showroom/engine/` | Motor 3D (three.js, se carga solo cuando hace falta): torre, maqueta, recorrido y relato |
| `src/showroom/` | Relato, edificio, plantas, ficha, galería, mapa, menú y sonido |
| `src/leads/` | Formulario, validación con zod, antispam, límite por IP y persistencia |
| `scripts/render-stills.mjs` | Genera las imágenes fijas del modelo conceptual (pósters, galería, miniaturas) |
| `tests/` | Pruebas unitarias |

## Modo de catálogo: demostración u oficial

`catalog()`, en `src/content/messuti-one.ts`, decide qué se muestra:

- **Modo demo** (hoy): `messutiOne.units` está vacío, así que el showroom usa las 72 unidades del modelo conceptual. Sus estados son de demostración y se rotulan "Demo" en pantalla. Superficies, orientación y precio quedan "A confirmar". Los filtros y contadores operan sobre esos datos rotulados.
- **Modo oficial**: al cargar unidades en `messutiOne.units` con `confirmed(valor, fuente)`, el catálogo pasa a usarlas y el rótulo "Demo" desaparece. Lo que siga sin documento queda "A confirmar".

Reglas que el código respeta:

- Ningún dato se publica como confirmado sin documento oficial.
- Un precio solo se muestra si `priceAuthorized` es `true`.
- Las medidas en planos solo aparecen con plano oficial.
- El recorrido en tiempo real no se presenta como 360° de MESSUTI ONE. El visor de panorámicas espera fotos reales.

## Mantenimiento

- **Cambiar la identidad**: colores en `src/design-system/globals.css`, tipografías en `src/app/[lang]/layout.tsx` (next/font), logotipo en `src/design-system/Wordmark.tsx` y `src/app/icon.svg`.
- **Regenerar las imágenes del modelo conceptual** (tras cambiar el modelo 3D): con `npm run dev` corriendo, ejecutar `node scripts/render-stills.mjs http://localhost:3100 [filtro]`. Requiere Playwright con Chromium. La ruta `render-lab` que usa solo existe en desarrollo.
- **Agregar o cambiar un texto**: editar los tres diccionarios en `src/i18n/dictionaries/`. `npm test` falla si falta una clave o queda un texto vacío.
- **Antes de publicar**: `npm run typecheck && npm test && npm run build`.
- **Indexación**: el sitio sale con `noindex` (en `src/app/[lang]/layout.tsx`) hasta el lanzamiento.

Documentación del proyecto en `../docs/reconstruccion/`: matriz de correspondencia, bitácora, comparativas y grabaciones.
