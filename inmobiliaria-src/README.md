# CIMERA Residences

Demo conceptual de BOLLA Studio. El caso de referencia es Quartier Brava 30, de Argencons, en Punta del Este. No es el sitio oficial de Argencons.

Publicación estática en GitHub Pages: desde la raíz del repo, `node scripts/build-inmobiliaria.mjs` escribe `inmobiliaria/`. El backend de `/api/track`, `/api/lead` y `/stats` no corre en Pages; las visitas se cuentan con GoatCounter en `/bolla-demo-inmobiliaria/`.

## Build

```bash
npm ci
npm run build
npm start
```

`npm run build` ejecuta `vite build` y después `node scripts/migrate.mjs`.
`npm start` sirve `dist/` y la API en `PORT` (por defecto 4173).

Desarrollo:

```bash
npm run dev
```

## Backend de `/api/track` y `/stats`

La demo necesita un servidor Node. Un hosting solo estático no alcanza: `/api/track`, `/api/lead` y `/stats` los atiende `server.mjs` o el plugin de Vite en desarrollo.

Almacenamiento:

- En producción, Postgres. La plataforma puede inyectar `DATABASE_URL`. Si existe, también se puede usar `DATABASE_URL_UNPOOLED`.
- En local, si `DATABASE_URL` no está definida, se usa PGlite en `.pglite/`.
- Las tablas `events`, `leads` y `app_secrets` se crean con `migrations/001_prospects.sql` y `migrations/002_stats_session.sql`.

`/stats` pide la variable `CIMERA_STATS_PASSWORD`. Sin esa variable, el acceso queda cerrado. La contraseña no forma parte de este ZIP. El login deja una cookie HttpOnly `cimera_stats`.

## Servir en demo.bollastudio.com/inmobiliaria/

Hoy la app asume la raíz del dominio. Para montarla en `/inmobiliaria/` hay que ajustar:

1. `vite.config.js`: `base: "/inmobiliaria/"`.
2. Rutas absolutas en `index.html`, `src/floors.js`, `src/cinema.js` y el resto de `src/`: `/scroll-frames/`, `/arch-kit/`, `/og.jpg`, `/api/track`, `/api/lead` y `/stats` deben pasar a `/inmobiliaria/...`.
3. `persistLang()` en `src/i18n.js` escribe `/${lang}/`. Debe conservar el prefijo, por ejemplo `/inmobiliaria/es/`.
4. El formulario de `/stats` usa `action="/stats"` y la cookie usa `Path=/`. Ambos deben usar `/inmobiliaria/stats` y `Path=/inmobiliaria`.
5. Las etiquetas Open Graph deben apuntar a `https://demo.bollastudio.com/inmobiliaria/` y a `https://demo.bollastudio.com/inmobiliaria/og.jpg`.
6. El servidor o el rewrite SPA debe devolver `index.html` para `/inmobiliaria/`, `/inmobiliaria/es/`, `/inmobiliaria/it/` y `/inmobiliaria/de/`.
7. El host tiene que ejecutar Node para `/inmobiliaria/api/track`, `/inmobiliaria/api/lead` y `/inmobiliaria/stats`. No alcanza con publicar solo `dist/`.
