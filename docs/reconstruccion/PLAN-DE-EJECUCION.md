# MESSUTI — Plan de ejecución y criterios de aceptación

Autorizado el 2026-12-11. Complementa `RECONSTRUCCION.md` (análisis) y `MESSUTI-ONE-DIRECCION.md` (F01–F41 y arquitectura).

## 1. Revisión integral (Etapa 1, cerrada)

| Ítem | Estado |
|---|---|
| Videos V1, V2, V3 | Analizados; 41 funcionalidades inventariadas |
| Repositorio | Sin material MESSUTI. `motor-haus/` (Next.js 16, React 19, Supabase) e `index.html` son de otros proyectos y no se tocan |
| Material MESSUTI recibido | **Ninguno**: ni logo, ni colores, ni tipografías, ni renders, ni planos, ni datos |
| Datos confirmados de MESSUTI ONE | Solo dos, del brief: nombre "MESSUTI ONE" y ciudad "Encarnación" (Paraguay) |
| Lema confirmado (brief) | "A new vision for real estate development in Paraguay." |

## 2. Decisiones de arquitectura (Etapa 2)

| Decisión | Elección | Justificación |
|---|---|---|
| Ubicación del código | Nueva app `messuti/` en la raíz del repo | No mezclar con `motor-haus/`; despliegue independiente en Vercel |
| Monorepo con paquetes | **Diferido.** Una sola app Next.js con módulos separados por carpeta (`design-system`, `motion`, `showroom`, `data`, `leads`, `i18n`) | Misma separación lógica sin herramientas de monorepo; se extraen a paquetes si aparece un segundo consumidor |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript estricto | Ya usado en el repo; SSR, SEO, rutas por idioma |
| Estilos | CSS propio con variables (tokens) + CSS Modules. Sin Tailwind | Sistema de diseño a medida; los tokens de marca se cambian en un solo archivo cuando llegue la identidad oficial |
| Animación | GSAP + ScrollTrigger, única librería | Brief §8; scroll cinematográfico de V1 |
| 3D | `three` sin React Three Fiber, cargado de forma diferida | Menor peso; solo se usa para el volumen ilustrativo |
| Plantas | SVG generado desde datos | Nítido, accesible, mismo componente para esquema y plano oficial |
| Validación | `zod` en servidor | Ya usado en el repo |
| Contenido | Archivos tipados en `content/` con procedencia por dato | Fuente de verdad versionada mientras se aprueba el CMS |
| CMS | **Requiere aprobación** (ver §5) | Costo y proveedor |
| Consultas | Server Action → validación → antispam (honeypot + tiempo mínimo) → límite por IP → adaptador de persistencia. Supabase en producción; archivo local solo en desarrollo | Funciona de verdad; sin Supabase configurado en producción el formulario informa que no está disponible en lugar de simular un envío |
| Mapa | **Diferido** hasta elegir proveedor y tener ubicación exacta | Costo y datos pendientes |
| Tour 360°, galería, renders | Componentes construidos; se activan solo si hay medios cargados | Sin material, el botón no aparece |

## 3. Etapas y criterios de aceptación

| Etapa | Entregable | Criterios de aceptación (todos deben cumplirse) |
|---|---|---|
| 2 Arquitectura | App base, tokens, i18n, modelo de datos con procedencia | `tsc` y `next build` sin errores; rutas `/es`, `/en`, `/pt` responden; idioma del navegador redirige; cada dato publicable tiene procedencia |
| 3 Reconstrucción | F01–F41 en su forma original, con contenido confirmado o ilustrativo rotulado | Cada F tiene estado documentado (construida / activa con datos / bloqueada por material); ningún dato ilustrativo sin sello; ningún botón sin acción |
| 4 Perfeccionamiento | Movimiento, microinteracciones, versión móvil | Sin saltos de diseño (CLS < 0,05); animaciones a 60 fps en escritorio y móvil de gama media; movimiento reducido respetado |
| 5 Corporativo | Inicio, Nosotros/Visión, Desarrollos, Inversión, Contacto en 3 idiomas | Sin historia, cifras ni alianzas inventadas; textos con contenido pendiente marcados |
| 6 Auditoría | Pruebas | Lighthouse móvil ≥ 90 en rendimiento, accesibilidad, buenas prácticas y SEO; LCP < 2,5 s; formulario probado (éxito, error, spam, límite); capturas en 375, 768, 1440 px |
| 7 Entrega | Despliegue y documentación | README de operación; listado de dependencias externas pendientes |

## 4. Materiales pendientes (por prioridad)

1. **Planos oficiales de MESSUTI ONE** (PDF o DWG de planta tipo y de cada piso distinto).
2. **Logo vectorial, colores y tipografías** de MESSUTI.
3. Tabla de unidades (código, piso, tipología, superficies, estado).
4. Renders exteriores e interiores; modelo 3D si existe.
5. Panorámicas 360°.
6. Dirección exacta, amenities confirmados, fotos de obra con fecha.
7. Correo y número de WhatsApp de consultas; textos legales.

## 5. Decisiones que requieren aprobación

| Tema | Opciones | Recomendación |
|---|---|---|
| Identidad provisional | Hasta recibir la marca, el logotipo se compone en texto con tipografía provisional, rotulado "provisional" en el código. Los colores son neutros provisionales | Aprobar como provisional |
| Supabase | Crear proyecto nuevo (plan gratuito alcanza para consultas) | Aprobar creación |
| CMS | Panel de Supabase (sin costo extra, básico) · Sanity (plan gratuito, editor visual) · Payload (autohospedado) | Sanity, a confirmar |
| Mapa | MapLibre + teselas satelitales (MapTiler, costo según uso) · Google Maps | MapLibre + MapTiler |
| Dominio | — | Indicar dominio definitivo |

## 6. Bitácora de etapas

Se actualiza en `BITACORA.md` con: completado, pendiente, dependencias externas, aprobaciones necesarias, pruebas realizadas, problemas corregidos.
