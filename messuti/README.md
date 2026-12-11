# MESSUTI — sitio corporativo y showroom MESSUTI ONE

Next.js 16 · React 19 · TypeScript · GSAP · three.js · Supabase (consultas).

## Uso

```bash
npm install
npm run dev        # http://localhost:3100
npm test           # pruebas unitarias
npm run typecheck
npm run build && npm start
```

Variables en `.env.example`. Sin `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`, en desarrollo las consultas se guardan en `.data/leads.jsonl`; en producción el formulario informa que no está disponible. La tabla se crea con `supabase/migrations/0001_leads.sql`.

## Estructura

| Carpeta | Qué contiene |
|---|---|
| `src/app/[lang]/` | Rutas por idioma: corporativo (`/`, `/contacto`) y showroom (`/messuti-one/...`) |
| `src/content/messuti-one.ts` | **Fuente de verdad** del proyecto. Cada dato lleva procedencia; lo que falta queda `pending()` |
| `src/data/` | Tipos y lógica de unidades (filtros, contadores) |
| `src/i18n/` | Diccionarios ES / EN / PT |
| `src/design-system/` | Tokens y componentes base. **Identidad provisional**: colores y tipografías se cambian aquí |
| `src/motion/` | GSAP y reglas de movimiento reducido |
| `src/showroom/` | Escena 3D, relato, edificio, plantas, ficha, menú |
| `src/leads/` | Formulario, validación, antispam, límite y persistencia |

## Reglas de contenido

- Ningún dato se publica sin documento oficial (`confirmed(valor, fuente)`).
- Las plantas y unidades ilustrativas nunca entran en listados, filtros, contadores ni precios.
- Un precio solo se muestra si `priceAuthorized` es `true`.
- Al cargar planos oficiales en `messutiOne.levels`, el explorador deja de usar el esquema ilustrativo automáticamente.

Documentación del proyecto en `../docs/reconstruccion/`.
