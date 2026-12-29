import { createHmac, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { sql } from "./db.mjs";

const hits = new Map();
const COOKIE = "cimera_stats";
const SESSION_MS = 12 * 60 * 60 * 1000;

function clientKey(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || req.socket?.remoteAddress || "local";
}

function limited(req) {
  const key = clientKey(req);
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((stamp) => now - stamp < 60_000);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > 80;
}

function place(req) {
  const country = String(
    req.headers["x-vercel-ip-country"] ||
      req.headers["cf-ipcountry"] ||
      req.headers["x-country-code"] ||
      req.headers["x-appengine-country"] ||
      "",
  )
    .trim()
    .slice(0, 8);
  const city = String(req.headers["x-vercel-ip-city"] || req.headers["x-appengine-city"] || "")
    .trim()
    .slice(0, 80);
  return { country, city };
}

function readBody(req, limit = 8000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function send(res, status, body, type = "application/json") {
  res.statusCode = status;
  res.setHeader("content-type", `${type}; charset=utf-8`);
  res.setHeader("cache-control", "no-store");
  res.end(body);
}

function statsPassword() {
  return process.env.CIMERA_STATS_PASSWORD?.trim() ?? "";
}

function digest(value) {
  return createHash("sha256").update(String(value)).digest();
}

function passwordMatches(given) {
  const expected = statsPassword();
  if (!expected || !given) return false;
  return timingSafeEqual(digest(given), digest(expected));
}

function cookieValue(req) {
  const header = String(req.headers.cookie || "");
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE) return decodeURIComponent(rest.join("="));
  }
  return "";
}

async function sessionSecret() {
  const existing = await sql("select value from app_secrets where name = $1", ["stats_session"]);
  if (existing[0]?.value) return existing[0].value;
  const value = randomBytes(32).toString("hex");
  await sql(
    "insert into app_secrets (name, value) values ($1, $2) on conflict (name) do nothing",
    ["stats_session", value],
  );
  const stored = await sql("select value from app_secrets where name = $1", ["stats_session"]);
  return stored[0].value;
}

async function signSession(expires) {
  const secret = await sessionSecret();
  const mac = createHmac("sha256", secret).update(String(expires)).digest("hex");
  return `${expires}.${mac}`;
}

async function sessionValid(req) {
  const token = cookieValue(req);
  const [expires, mac] = token.split(".");
  if (!expires || !mac || Number(expires) < Date.now()) return false;
  const secret = await sessionSecret();
  const expected = createHmac("sha256", secret).update(expires).digest("hex");
  const left = Buffer.from(mac);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

function cookieHeader(req, token, maxAge) {
  const proto = String(req.headers["x-forwarded-proto"] || "");
  const secure = proto === "https" ? "; Secure" : "";
  return `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`;
}

function loginPage(message = "") {
  const note = message ? `<p>${escapeHtml(message)}</p>` : "";
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>CIMERA · acceso</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f1e8; color: #1c1917; font: 15px/1.45 Outfit, Helvetica, sans-serif; }
    form { width: min(360px, calc(100vw - 32px)); background: #fff; border: 1px solid #e4d8c4; padding: 22px; display: grid; gap: 12px; }
    input, button { min-height: 44px; font: inherit; }
    input { padding: 0 12px; border: 1px solid #d9cbb6; }
    button { border: 0; background: #1c1917; color: #faf7f0; }
  </style>
</head>
<body>
  <form method="post" action="/stats">
    <strong>Resumen de visitas</strong>
    ${note}
    <label>Contraseña<input name="password" type="password" autocomplete="current-password" required /></label>
    <button type="submit">Entrar</button>
  </form>
</body>
</html>`;
}

function readForm(req) {
  return readBody(req, 2000).then((raw) => new URLSearchParams(raw));
}

function clean(value, max) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function langOf(value) {
  return value === "it" || value === "de" ? value : "es";
}

function deviceOf(value) {
  return value === "mobile" ? "mobile" : "desktop";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function rome(value) {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Rome",
    dateStyle: "short",
    timeStyle: "medium",
  }).format(new Date(value));
}

async function statsPage() {
  const [visits, usage, owners, leads, stages, floors, outbound, recent, leadRows] = await Promise.all([
    sql("select count(*)::int as n from events where kind = 'visit' and owner = false"),
    sql("select count(*)::int as n from events where kind = 'usage' and owner = false"),
    sql("select count(*)::int as n from events where owner = true"),
    sql("select count(*)::int as n from leads where owner = false"),
    sql(
      "select stage, count(*)::int as n from events where owner = false and event = 'stage' and stage <> '' group by stage order by n desc",
    ),
    sql(
      "select floor, count(*)::int as n from events where owner = false and event = 'floor' and floor is not null group by floor order by floor",
    ),
    sql(
      "select target, count(*)::int as n from events where owner = false and event = 'outbound' group by target order by n desc",
    ),
    sql(
      "select created_at, kind, event, ref, device, lang, country, city, stage, floor, target from events where owner = false order by created_at desc limit 40",
    ),
    sql(
      "select created_at, agency, name, contact, lang, ref, country, city, device from leads order by created_at desc limit 40",
    ),
  ]);

  const rows = (items, cols) =>
    items
      .map((item) => `<tr>${cols.map((col) => `<td>${escapeHtml(col(item))}</td>`).join("")}</tr>`)
      .join("");

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>CIMERA · visitas</title>
  <style>
    body { margin: 0; background: #f6f1e8; color: #1c1917; font: 15px/1.45 Outfit, Helvetica, sans-serif; }
    main { max-width: 980px; margin: 0 auto; padding: 32px 20px 64px; }
    h1 { font-weight: 500; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
    .card { background: #fff; border: 1px solid #e4d8c4; padding: 14px; }
    .card strong { display: block; font-size: 28px; }
    table { width: 100%; border-collapse: collapse; background: #fff; margin: 12px 0 28px; }
    th, td { text-align: left; padding: 8px; border-bottom: 1px solid #eee4d6; font-size: 13px; }
  </style>
</head>
<body>
  <main>
    <h1>CIMERA · prospectos</h1>
    <p>Horas en Europe/Rome. Las visitas del propietario quedan fuera de estos totales.</p>
    <div class="cards">
      <div class="card">Visitas<strong>${visits[0]?.n ?? 0}</strong></div>
      <div class="card">Interacciones<strong>${usage[0]?.n ?? 0}</strong></div>
      <div class="card">Leads<strong>${leads[0]?.n ?? 0}</strong></div>
      <div class="card">Eventos del propietario<strong>${owners[0]?.n ?? 0}</strong></div>
    </div>
    <h2>Etapas vistas</h2>
    <table><thead><tr><th>Etapa</th><th>Veces</th></tr></thead><tbody>${rows(stages, [(item) => item.stage, (item) => item.n])}</tbody></table>
    <h2>Plantas</h2>
    <table><thead><tr><th>Planta</th><th>Clics</th></tr></thead><tbody>${rows(floors, [(item) => item.floor, (item) => item.n])}</tbody></table>
    <h2>Salidas</h2>
    <table><thead><tr><th>Destino</th><th>Clics</th></tr></thead><tbody>${rows(outbound, [(item) => item.target, (item) => item.n])}</tbody></table>
    <h2>Leads</h2>
    <table><thead><tr><th>Cuándo</th><th>Agencia</th><th>Nombre</th><th>Contacto</th><th>Ref</th><th>Lugar</th></tr></thead><tbody>${rows(leadRows, [(item) => rome(item.created_at), (item) => item.agency, (item) => item.name, (item) => item.contact, (item) => item.ref, (item) => [item.city, item.country].filter(Boolean).join(", ")])}</tbody></table>
    <h2>Últimos eventos</h2>
    <table><thead><tr><th>Cuándo</th><th>Tipo</th><th>Evento</th><th>Ref</th><th>Dispositivo</th><th>Idioma</th><th>Lugar</th><th>Detalle</th></tr></thead><tbody>${rows(recent, [(item) => rome(item.created_at), (item) => item.kind, (item) => item.event, (item) => item.ref, (item) => item.device, (item) => item.lang, (item) => [item.city, item.country].filter(Boolean).join(", "), (item) => [item.stage, item.floor, item.target].filter(Boolean).join(" ")])}</tbody></table>
  </main>
</body>
</html>`;
}

export async function handleApi(req, res) {
  const url = new URL(req.url || "/", "http://local");
  if (url.pathname === "/api/track" && req.method === "POST") {
    if (limited(req)) {
      send(res, 429, JSON.stringify({ ok: false }));
      return true;
    }
    try {
      const body = JSON.parse((await readBody(req)) || "{}");
      const where = place(req);
      await sql(
        `insert into events (kind, event, ref, owner, device, lang, country, city, stage, floor, target)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [
          body.kind === "visit" ? "visit" : "usage",
          clean(body.event, 40) || "usage",
          clean(body.ref, 80),
          body.owner === true,
          deviceOf(body.device),
          langOf(body.lang),
          where.country,
          where.city,
          clean(body.stage, 24),
          Number.isInteger(body.floor) ? body.floor : null,
          clean(body.target, 40),
        ],
      );
      send(res, 200, JSON.stringify({ ok: true }));
    } catch {
      send(res, 400, JSON.stringify({ ok: false }));
    }
    return true;
  }

  if (url.pathname === "/api/lead" && req.method === "POST") {
    if (limited(req)) {
      send(res, 429, JSON.stringify({ ok: false }));
      return true;
    }
    try {
      const body = JSON.parse((await readBody(req)) || "{}");
      const agency = clean(body.agency, 120);
      const name = clean(body.name, 120);
      const contact = clean(body.contact, 160);
      if (!agency || !name || !contact) {
        send(res, 400, JSON.stringify({ ok: false }));
        return true;
      }
      const where = place(req);
      await sql(
        `insert into leads (agency, name, contact, lang, ref, owner, country, city, device)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          agency,
          name,
          contact,
          langOf(body.lang),
          clean(body.ref, 80),
          body.owner === true,
          where.country,
          where.city,
          deviceOf(body.device),
        ],
      );
      send(res, 200, JSON.stringify({ ok: true }));
    } catch {
      send(res, 400, JSON.stringify({ ok: false }));
    }
    return true;
  }

  if (url.pathname === "/stats" && req.method === "POST") {
    if (limited(req)) {
      send(res, 429, loginPage("Demasiados intentos. Prueba de nuevo en un minuto."), "text/html");
      return true;
    }
    try {
      const form = await readForm(req);
      if (!passwordMatches(form.get("password") || "")) {
        send(res, 401, loginPage("Contraseña incorrecta."), "text/html");
        return true;
      }
      const expires = Date.now() + SESSION_MS;
      res.setHeader("set-cookie", cookieHeader(req, await signSession(expires), Math.floor(SESSION_MS / 1000)));
      res.statusCode = 303;
      res.setHeader("location", "/stats");
      res.setHeader("cache-control", "no-store");
      res.end();
    } catch {
      send(res, 401, loginPage("No se pudo entrar."), "text/html");
    }
    return true;
  }

  if ((url.pathname === "/stats" || url.pathname === "/api/stats") && req.method === "GET") {
    try {
      if (!(await sessionValid(req))) {
        if (url.pathname === "/api/stats") send(res, 401, JSON.stringify({ ok: false }));
        else send(res, 401, loginPage(), "text/html");
        return true;
      }
      if (url.pathname === "/api/stats") {
        send(res, 200, JSON.stringify({ ok: true }));
        return true;
      }
      send(res, 200, await statsPage(), "text/html");
    } catch {
      send(res, 500, "Stats unavailable", "text/plain");
    }
    return true;
  }

  return false;
}
