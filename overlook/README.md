# Overlook — sitio

Next.js 16 · React 19 · TypeScript · Tailwind v4 · GSAP (ScrollTrigger, SplitText) · Lenis · Three.js.
La dirección creativa y técnica está en [`DIRECTION.md`](./DIRECTION.md).

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:3100
npm run build && npm start
npm run typecheck
```

Requiere Node 20.9 o superior.

## Configuración

Copiá `.env.example` a `.env.local` y completá:

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_OVERLOOK_WHATSAPP` | Opcional. Por defecto `595984211379` (0984 211 379, Paraguay). Todos los contactos abren ese chat de WhatsApp con un mensaje ya escrito. |
| `NEXT_PUBLIC_OVERLOOK_EMAIL` | Correo de contacto. Se muestra en Contacto solo si está definido. |
| `NEXT_PUBLIC_SITE_URL` | Dominio final, para metadatos, Open Graph y datos estructurados. |

## Contenido

Datos fijos (WhatsApp, Instagram @overlook.x, LinkedIn) en `src/content/site.ts`. Textos en cuatro idiomas (es, pt, en, ar con RTL) en `src/content/i18n.ts`; rutas `/es`, `/pt`, `/en`, `/ar` y `/` redirige según el navegador. Modo claro/oscuro con preferencia del sistema y botón en la cabecera.

**Casos.** `cases` está vacío a propósito: el sitio muestra la lámina «En preparación» y no inventa clientes ni resultados. Para publicar uno, agregá un objeto `CaseStudy` con cliente, industria, desafío, solución, resultado verificable y medios (en `public/casos/…`). La lámina se arma sola.

## Notas técnicas

- Las escenas 3D (`src/components/three`) se cargan de forma diferida, se pausan fuera de pantalla y bajan la calidad según el dispositivo. Si no hay WebGL, se muestra un mapa de curvas de nivel en SVG.
- `prefers-reduced-motion`: sin intro, sin recorridos fijados y con todos los estados finales visibles.
- La intro completa se ve una vez por sesión; las visitas siguientes usan una versión corta.
- `public/og.png` es la imagen para compartir (1200×630).
