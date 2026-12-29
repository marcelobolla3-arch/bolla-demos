import { randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "./db.mjs";

const hits = new Map();
let localStatsPassword = "";

function statsPassword() {
  const configured = process.env.BOLLA_STATS_PASSWORD?.trim() || "";
  if (configured) return configured;
  if ((process.env.CURSOR_APP_ID || "").trim()) return "";
  if (!localStatsPassword) localStatsPassword = randomBytes(18).toString("base64url");
  return localStatsPassword;
}

function clientIp(req) {
  return String(req.socket?.remoteAddress || "").trim();
}

function geo(req) {
  const country = String(
    req.headers["cf-ipcountry"] || req.headers["x-vercel-ip-country"] || req.headers["x-country"] || "",
  )
    .trim()
    .slice(0, 8);
  const city = String(req.headers["cf-ipcity"] || req.headers["x-vercel-ip-city"] || req.headers["x-city"] || "")
    .trim()
    .slice(0, 80);
  return { country: country || null, city: city || null };
}

function limited(ip, max, windowMs) {
  const now = Date.now();
  const key = ip || "unknown";
  const bucket = hits.get(key) || [];
  const recent = bucket.filter((time) => now - time < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function send(res, status, body, type = "application/json; charset=utf-8") {
  const payload = typeof body === "string" ? body : JSON.stringify(body);
  res.statusCode = status;
  res.setHeader("Content-Type", type);
  res.setHeader("Cache-Control", "no-store");
  res.end(payload);
}

async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) throw new Error("too_large");
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function clean(value, max) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function sameOrigin(req) {
  const site = String(req.headers["sec-fetch-site"] || "");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = String(req.headers.origin || "");
  if (!origin) return true;
  try {
    const host = String(req.headers["x-forwarded-host"] || req.headers.host || "");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function romeTime(value) {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: "Europe/Rome",
    dateStyle: "short",
    timeStyle: "medium",
  }).format(new Date(value));
}

function keyMatches(given) {
  const expected = statsPassword();
  if (!expected) return false;
  const a = Buffer.from(String(given || ""));
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function handleTrack(req, res) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== "POST") {
    send(res, 405, { ok: false });
    return;
  }
  if (!sameOrigin(req)) {
    send(res, 403, { ok: false });
    return;
  }
  const ip = clientIp(req);
  if (limited(`track:${ip}`, 80, 60_000)) {
    send(res, 429, { ok: false });
    return;
  }
  let body;
  try {
    body = await readJson(req);
  } catch {
    send(res, 400, { ok: false });
    return;
  }
  const kind = body.kind === "visit" ? "visit" : "usage";
  const eventName = clean(body.event || (kind === "visit" ? "visit" : "interaction"), 40);
  const sessionId = clean(body.sessionId, 80);
  if (!sessionId || !eventName) {
    send(res, 400, { ok: false });
    return;
  }
  const { country, city } = geo(req);
  await sql(
    `insert into events
      (kind, event_name, session_id, ref, is_owner, country, city, ip, device, lang, stage, path, detail)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
    [
      kind,
      eventName,
      sessionId,
      clean(body.ref, 80) || null,
      Boolean(body.owner),
      country,
      city,
      ip.slice(0, 64) || null,
      clean(body.device, 16) || null,
      clean(body.lang, 8) || null,
      clean(body.stage, 24) || null,
      clean(body.path, 180) || null,
      clean(body.detail, 180) || null,
    ],
  );
  send(res, 200, { ok: true });
}

export async function handleLead(req, res) {
  if (req.method !== "POST") {
    send(res, 405, { ok: false });
    return;
  }
  if (!sameOrigin(req)) {
    send(res, 403, { ok: false });
    return;
  }
  const ip = clientIp(req);
  if (limited(`lead:${ip}`, 8, 60_000)) {
    send(res, 429, { ok: false });
    return;
  }
  let body;
  try {
    body = await readJson(req);
  } catch {
    send(res, 400, { ok: false, error: "invalid" });
    return;
  }
  if (clean(body.company_website, 80)) {
    send(res, 200, { ok: true });
    return;
  }
  const agency = clean(body.agency, 120);
  const name = clean(body.name, 80);
  const contact = clean(body.contact, 120);
  const volume = clean(body.volume, 40);
  if (agency.length < 2 || name.length < 2 || contact.length < 5 || volume.length < 1) {
    send(res, 400, { ok: false, error: "invalid" });
    return;
  }
  const { country, city } = geo(req);
  await sql(
    `insert into leads (agency, name, contact, volume, ref, is_owner, country, city, device, lang)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [
      agency,
      name,
      contact,
      volume,
      clean(body.ref, 80) || null,
      Boolean(body.owner),
      country,
      city,
      clean(body.device, 16) || null,
      clean(body.lang, 8) || null,
    ],
  );
  send(res, 200, { ok: true });
}

export async function handleStats(req, res) {
  const url = new URL(req.url || "/stats", "http://local");
  const key = url.searchParams.get("key") || url.searchParams.get("stats") || "";
  if (!keyMatches(key)) {
    send(
      res,
      401,
      `<!doctype html><html lang="es"><meta charset="utf-8"><title>Stats</title>
      <body style="font-family:sans-serif;background:#07080b;color:#f4efe6;padding:40px">
      <h1>Stats</h1>
      <form method="get" action="/stats">
        <input name="key" type="password" autocomplete="current-password" />
        <button type="submit">Entrar</button>
      </form></body></html>`,
      "text/html; charset=utf-8",
    );
    return;
  }

  const [counts, refs, clicks, visits, leads] = await Promise.all([
    sql(`select is_owner, kind, count(*)::int as n from events group by is_owner, kind`),
    sql(`select coalesce(ref, '(directo)') as ref, count(*)::int as n
         from events where kind = 'visit' and is_owner = false
         group by 1 order by n desc limit 30`),
    sql(`select event_name, count(*)::int as n
         from events where kind = 'usage' and is_owner = false
         group by 1 order by n desc limit 30`),
    sql(`select created_at, ref, country, city, device, lang, stage, event_name, is_owner
         from events where kind = 'visit'
         order by created_at desc limit 40`),
    sql(`select created_at, agency, name, contact, volume, ref, country, city, device, lang, is_owner
         from leads order by created_at desc limit 40`),
  ]);

  const tally = (owner, kind) =>
    counts.find((row) => Boolean(row.is_owner) === owner && row.kind === kind)?.n ?? 0;

  const visitRows = visits
    .map(
      (row) => `<tr>
        <td>${escapeHtml(romeTime(row.created_at))}</td>
        <td>${row.is_owner ? "owner" : "prospect"}</td>
        <td>${escapeHtml(row.ref || "—")}</td>
        <td>${escapeHtml([row.city, row.country].filter(Boolean).join(", ") || "—")}</td>
        <td>${escapeHtml(row.device || "—")}</td>
        <td>${escapeHtml(row.lang || "—")}</td>
        <td>${escapeHtml(row.stage || "—")}</td>
      </tr>`,
    )
    .join("");

  const leadRows = leads
    .map(
      (row) => `<tr>
        <td>${escapeHtml(romeTime(row.created_at))}</td>
        <td>${escapeHtml(row.agency)}</td>
        <td>${escapeHtml(row.name)}</td>
        <td>${escapeHtml(row.contact)}</td>
        <td>${escapeHtml(row.volume)}</td>
        <td>${escapeHtml(row.ref || "—")}</td>
        <td>${row.is_owner ? "owner" : "prospect"}</td>
      </tr>`,
    )
    .join("");

  const refRows = refs.map((row) => `<li>${escapeHtml(row.ref)} · ${row.n}</li>`).join("") || "<li>—</li>";
  const clickRows = clicks.map((row) => `<li>${escapeHtml(row.event_name)} · ${row.n}</li>`).join("") || "<li>—</li>";

  send(
    res,
    200,
    `<!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>BOLLA Studio · Stats</title>
        <style>
          body { margin: 0; background: #07080b; color: #f4efe6; font-family: Manrope, sans-serif; }
          main { max-width: 1100px; margin: 0 auto; padding: 28px 18px 60px; }
          h1, h2 { font-family: Georgia, serif; }
          .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
          article { border: 1px solid rgba(244,239,230,.14); border-radius: 16px; padding: 14px; }
          strong { display: block; font-size: 28px; color: #e0b15a; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; }
          td, th { text-align: left; padding: 8px 6px; border-bottom: 1px solid rgba(244,239,230,.12); vertical-align: top; }
          .muted { color: #c8bfb0; }
        </style>
      </head>
      <body>
        <main>
          <p class="muted">Europe/Rome</p>
          <h1>Prospectos BOLLA Studio</h1>
          <div class="cards">
            <article><span>Visitas prospecto</span><strong>${tally(false, "visit")}</strong></article>
            <article><span>Uso prospecto</span><strong>${tally(false, "usage")}</strong></article>
            <article><span>Visitas owner</span><strong>${tally(true, "visit")}</strong></article>
            <article><span>Uso owner</span><strong>${tally(true, "usage")}</strong></article>
            <article><span>Leads</span><strong>${leads.filter((row) => !row.is_owner).length}</strong></article>
          </div>
          <h2>Referencias</h2>
          <ul>${refRows}</ul>
          <h2>Clics</h2>
          <ul>${clickRows}</ul>
          <h2>Visitas recientes</h2>
          <table>
            <thead><tr><th>Hora</th><th>Tipo</th><th>Ref</th><th>Lugar</th><th>Dispositivo</th><th>Idioma</th><th>Etapa</th></tr></thead>
            <tbody>${visitRows || "<tr><td colspan='7'>Sin visitas</td></tr>"}</tbody>
          </table>
          <h2>Leads</h2>
          <table>
            <thead><tr><th>Hora</th><th>Agencia</th><th>Nombre</th><th>Contacto</th><th>Volumen</th><th>Ref</th><th>Tipo</th></tr></thead>
            <tbody>${leadRows || "<tr><td colspan='7'>Sin leads</td></tr>"}</tbody>
          </table>
        </main>
      </body>
    </html>`,
    "text/html; charset=utf-8",
  );
}
