# Registro propio de visitas (bolla-demo-analytics)


Desde el 02/01/2027 el registro detallado ya no usa Vercel Blob. El almacén Blob `bolla-demo-analytics` quedó suspendido ese día al agotar las 2000 operaciones avanzadas del plan Hobby (cada beacon hacía un get y un put, y cada resumen un list más un get por visita). Sus 240 visitas anteriores siguen guardadas ahí, sin borrar, pero no se pueden leer hasta que se renueve la cuota.

- **Base.** Neon Postgres, plan Free (sin tarjeta), recurso `bolla-demo-analytics-db` en la integración Neon ya instalada en marcebotteam, región fra1. Tabla `visits`, una fila por visita. Cada beacon es un solo `INSERT … ON CONFLICT DO UPDATE` (sin leer antes); los clics se unen sin repetir y se guardan las páginas recorridas.
- **Mismas URL.** `/api/collect`, `/api/summary` y `/api/visits` no cambian. `/api/summary` acepta lo mismo que antes (`since`, `prospect`, `demo`, `internal=1`, `bots=1`) y además `p=` como alias de `prospect` y `test=1` para ver eventos de prueba. Cada visita del resumen suma `actions` (últimos clics) y `pages`.
- **Menos consumo.** El script no envía nada desde un dispositivo marcado como interno. Agrupa los clics comunes en un envío cada 10 s (WhatsApp, teléfono y email salen al instante) y no repite un envío si no cambió nada. El panel refresca cada 60 s y solo con la pestaña visible; lecturas idénticas en 15 s reutilizan el resultado.
- **Pruebas.** Un `p` que empieza por `bmaudit-` se guarda como `prueba` y no aparece en el resumen salvo con `test=1`. Se borran con `POST /api/admin?action=delete-test&prefix=<id>` (solo con el token).
- **Datos viejos.** Cuando se renueve la cuota del Blob, `POST /api/admin?action=import-blob` (solo con el token) copia las visitas del Blob a Postgres sin borrar nada del Blob.
