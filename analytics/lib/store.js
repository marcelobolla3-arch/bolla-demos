import { neon } from "@neondatabase/serverless";

// Visits live in Neon Postgres (free plan, resource bolla-demo-analytics-db).
// One row per visit id; every beacon is a single upsert, no read before write.

let sqlClient;
let ready;

function db() {
  if (!sqlClient) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error("DATABASE_URL missing");
    sqlClient = neon(url);
  }
  return sqlClient;
}

export function ensureSchema() {
  if (!ready) {
    const sql = db();
    ready = (async () => {
      await sql.query(`CREATE TABLE IF NOT EXISTS visits (
        id text PRIMARY KEY,
        ts bigint NOT NULL,
        updated bigint NOT NULL,
        demo text, lang text, path text,
        paths jsonb NOT NULL DEFAULT '[]'::jsonb,
        prospect text NOT NULL DEFAULT '',
        internal boolean NOT NULL DEFAULT false,
        bot boolean NOT NULL DEFAULT false,
        test boolean NOT NULL DEFAULT false,
        kind text,
        city text, region text, country text,
        device text, os text, browser text,
        referrer text, source text,
        duration_ms integer NOT NULL DEFAULT 0,
        scroll integer NOT NULL DEFAULT 0,
        clicks jsonb NOT NULL DEFAULT '[]'::jsonb,
        events integer NOT NULL DEFAULT 1,
        ip_hash text, ua text,
        origin text NOT NULL DEFAULT 'live'
      )`);
      await sql.query("CREATE INDEX IF NOT EXISTS visits_ts_idx ON visits (ts DESC)");
    })().catch((error) => { ready = undefined; throw error; });
  }
  return ready;
}

const UPSERT = `INSERT INTO visits AS v (id, ts, updated, demo, lang, path, paths, prospect, internal, bot, test, kind,
  city, region, country, device, os, browser, referrer, source, duration_ms, scroll, clicks, events, ip_hash, ua, origin)
VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23::jsonb,$24,$25,$26,$27)
ON CONFLICT (id) DO UPDATE SET
  ts = LEAST(v.ts, EXCLUDED.ts),
  updated = GREATEST(v.updated, EXCLUDED.updated),
  demo = COALESCE(NULLIF(EXCLUDED.demo, ''), v.demo),
  lang = COALESCE(NULLIF(EXCLUDED.lang, ''), v.lang),
  path = COALESCE(NULLIF(EXCLUDED.path, ''), v.path),
  paths = (SELECT COALESCE(jsonb_agg(DISTINCT p), '[]'::jsonb) FROM jsonb_array_elements(v.paths || EXCLUDED.paths) p),
  prospect = COALESCE(NULLIF(EXCLUDED.prospect, ''), v.prospect),
  internal = v.internal OR EXCLUDED.internal,
  bot = v.bot OR EXCLUDED.bot,
  test = v.test OR EXCLUDED.test,
  kind = CASE WHEN v.test OR EXCLUDED.test THEN 'prueba' WHEN v.bot OR EXCLUDED.bot THEN 'bot'
              WHEN v.internal OR EXCLUDED.internal THEN 'interno' ELSE 'prospecto' END,
  city = COALESCE(NULLIF(EXCLUDED.city, ''), v.city),
  region = COALESCE(NULLIF(EXCLUDED.region, ''), v.region),
  country = COALESCE(NULLIF(EXCLUDED.country, ''), v.country),
  device = COALESCE(NULLIF(EXCLUDED.device, ''), v.device),
  os = COALESCE(NULLIF(EXCLUDED.os, ''), v.os),
  browser = COALESCE(NULLIF(EXCLUDED.browser, ''), v.browser),
  referrer = COALESCE(NULLIF(v.referrer, ''), EXCLUDED.referrer),
  source = COALESCE(NULLIF(v.source, ''), EXCLUDED.source),
  duration_ms = GREATEST(v.duration_ms, EXCLUDED.duration_ms),
  scroll = GREATEST(v.scroll, EXCLUDED.scroll),
  clicks = (SELECT COALESCE(jsonb_agg(c ORDER BY (c->>'t')::bigint), '[]'::jsonb)
            FROM (SELECT DISTINCT c FROM jsonb_array_elements(v.clicks || EXCLUDED.clicks) c) s),
  events = v.events + EXCLUDED.events,
  ip_hash = COALESCE(NULLIF(EXCLUDED.ip_hash, ''), v.ip_hash),
  ua = COALESCE(NULLIF(EXCLUDED.ua, ''), v.ua)`;

export function kindOf(visit) {
  if (visit.test) return "prueba";
  if (visit.bot) return "bot";
  if (visit.internal) return "interno";
  return "prospecto";
}

export async function upsertVisit(visit) {
  cache.clear();
  await ensureSchema();
  const clicks = (visit.clicks || []).slice(-80);
  await db().query(UPSERT, [
    visit.id, visit.ts, visit.updated || Date.now(), visit.demo || "", visit.lang || "", visit.path || "",
    JSON.stringify(visit.paths || (visit.path ? [visit.path] : [])), visit.prospect || "",
    Boolean(visit.internal), Boolean(visit.bot), Boolean(visit.test), kindOf(visit),
    visit.city || "", visit.region || "", visit.country || "", visit.device || "", visit.os || "", visit.browser || "",
    visit.referrer || "", visit.source || "", Math.round(visit.durationMs || 0), Math.round(visit.scroll || 0),
    JSON.stringify(clicks), visit.events || 1, visit.ipHash || "", visit.ua || "", visit.origin || "live",
  ]);
}

function rowToVisit(row) {
  return {
    id: row.id,
    ts: Number(row.ts),
    updated: Number(row.updated),
    demo: row.demo,
    lang: row.lang,
    path: row.path,
    paths: row.paths || [],
    prospect: row.prospect || "",
    internal: row.internal,
    bot: row.bot,
    test: row.test,
    kind: row.kind,
    city: row.city,
    region: row.region,
    country: row.country,
    device: row.device,
    os: row.os,
    browser: row.browser,
    referrer: row.referrer,
    source: row.source,
    durationMs: row.duration_ms,
    scroll: row.scroll,
    clicks: row.clicks || [],
    events: row.events,
    ipHash: row.ip_hash,
    origin: row.origin,
  };
}

// One query per call; filters run in Postgres. Identical reads within 15 s reuse the result.
const cache = new Map();
export async function loadVisits(opts = {}) {
  const key = JSON.stringify(opts);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 15000) return hit.rows;
  const rows = await queryVisits(opts);
  if (cache.size > 50) cache.clear();
  cache.set(key, { at: Date.now(), rows });
  return rows;
}

async function queryVisits({ since = 0, limit = 400, internal = false, bots = false, test = false, prospect = "", demo = "" } = {}) {
  await ensureSchema();
  const where = ["ts >= $1"];
  const params = [Number(since) || 0];
  if (!internal) where.push("NOT internal");
  if (!bots) where.push("NOT bot");
  if (!test) where.push("NOT test");
  if (prospect) { params.push(prospect); where.push(`prospect = $${params.length}`); }
  if (demo) { params.push(demo); where.push(`lower(demo) = $${params.length}`); }
  params.push(Math.max(1, Math.min(Number(limit) || 400, 2000)));
  const rows = await db().query(
    `SELECT * FROM visits WHERE ${where.join(" AND ")} ORDER BY ts DESC LIMIT $${params.length}`,
    params,
  );
  return rows.map(rowToVisit);
}

export async function deleteTestVisits(prefix) {
  await ensureSchema();
  const rows = await db().query("DELETE FROM visits WHERE test AND id LIKE $1 RETURNING id", [`${prefix}%`]);
  return rows.length;
}
