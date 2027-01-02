import { createHash } from "node:crypto";
import { cors, readBody, send, clientIp, geoFrom } from "../lib/http.js";
import { isBotUa, parseUa } from "../lib/bots.js";
import { referrerSource } from "../lib/classify.js";
import { upsertVisit } from "../lib/store.js";

function clean(value, max = 80) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function hashIp(ip) {
  if (!ip) return "";
  const salt = process.env.IP_SALT || "bolla";
  return createHash("sha256").update(`${salt}|${ip}`).digest("hex").slice(0, 16);
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== "POST") {
    send(res, 405, { error: "method" });
    return;
  }
  const body = await readBody(req);
  if (!body || typeof body !== "object") {
    send(res, 400, { error: "body" });
    return;
  }
  const id = clean(body.id, 40).replace(/[^a-zA-Z0-9_-]/g, "");
  if (!id) {
    send(res, 400, { error: "id" });
    return;
  }
  const ua = clean(req.headers["user-agent"], 300);
  const parsed = parseUa(ua);
  const geo = geoFrom(req);
  const now = Date.now();
  const incoming = {
    id,
    ts: Number(body.ts) || now,
    updated: now,
    demo: clean(body.demo, 80) || "desconocida",
    lang: clean(body.lang, 8),
    path: clean(body.path, 180),
    paths: body.path ? [clean(body.path, 180)] : [],
    prospect: clean(body.prospect, 60).toLowerCase().replace(/[^a-z0-9-]/g, ""),
    internal: Boolean(body.internal),
    // Test events: prospect tag starting with bmaudit- or an explicit test flag. Hidden from the summary.
    test: Boolean(body.test) || /^bmaudit-/.test(clean(body.prospect, 60).toLowerCase()),
    bot: Boolean(body.bot) || isBotUa(ua),
    city: geo.city,
    region: geo.region,
    country: geo.country,
    device: clean(body.device, 16) || parsed.device,
    os: clean(body.os, 24) || parsed.os,
    browser: clean(body.browser, 24) || parsed.browser,
    referrer: clean(body.referrer, 240),
    source: referrerSource(body.referrer),
    durationMs: Math.max(0, Math.min(Number(body.durationMs) || 0, 1000 * 60 * 60 * 6)),
    scroll: Math.max(0, Math.min(Number(body.scroll) || 0, 100)),
    clicks: Array.isArray(body.clicks) ? body.clicks.slice(-40).map((click) => ({
      t: Number(click.t) || now,
      kind: clean(click.kind, 32),
      label: clean(click.label, 80),
    })) : [],
    ipHash: hashIp(clientIp(req)),
    ua,
  };
  // Own devices are not stored (the tracker no longer sends them either).
  if (incoming.internal && !incoming.test) {
    send(res, 204, "");
    return;
  }
  try {
    await upsertVisit(incoming);
    send(res, 204, "");
  } catch (error) {
    console.error("collect store error", error && error.message);
    send(res, 500, { error: "store" });
  }
}
