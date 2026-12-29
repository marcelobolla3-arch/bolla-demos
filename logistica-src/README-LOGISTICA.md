# BOLLA logística — demo pública en /logistica/

Esta carpeta es el código fuente. GitHub Pages publica el build estático en `logistica/`.

## Build

```bash
node scripts/build-logistica.mjs
```

Eso instala dependencias en `logistica-src/`, corre Vite con `base: "/logistica/"` y copia `dist/` a `logistica/`.

## Contadores

La demo pública usa el GoatCounter del resto del repositorio:

- Visita: `/bolla-demo-logistica/?p=<etiqueta>`
- Uso: eventos `/bolla-demo-logistica/<evento>?p=<etiqueta>`
- Etiqueta de prospecto: `?ref=` o `?p=`
- Visitas de Marcelo: `?internal=1` o `?owner=1` (no se cuentan)
- Panel: `https://bollastudio.goatcounter.com`

El backend original (`/api/track`, `/api/lead`, `/stats`, `BOLLA_STATS_PASSWORD`, `DATABASE_URL`) no corre en GitHub Pages. El código del servidor queda en `logistica-src/` por si más adelante se publica en un host con funciones.

## Scroll en frío en el celular

En viewport de hasta 768 px la demo usa `scroll-frames-m/` (WebP de 720 px). La primera visita precarga esa secuencia y muestra un loader breve antes de habilitar el scroll del cine. Las visitas siguientes, con la marca local `bolla_logistica_frames`, abren el scroll enseguida y leen los frames desde la caché del navegador.

## Vista previa

`og.jpg` es 1200×630. Los tags Open Graph y Twitter apuntan a `https://demo.bollastudio.com/logistica/`.
