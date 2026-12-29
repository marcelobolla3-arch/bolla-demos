import { list, put, get } from "@vercel/blob";

const VISIT_PREFIX = "visits/";

async function readJson(pathname) {
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const text = await new Response(result.stream).text();
  return JSON.parse(text);
}

export async function saveVisit(visit) {
  const day = new Date(visit.ts || Date.now()).toISOString().slice(0, 10);
  const pathname = `${VISIT_PREFIX}${day}/${visit.id}.json`;
  await put(pathname, JSON.stringify(visit), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
  return pathname;
}

export async function readVisit(id, ts) {
  const day = new Date(ts || Date.now()).toISOString().slice(0, 10);
  try {
    return await readJson(`${VISIT_PREFIX}${day}/${id}.json`);
  } catch {
    return null;
  }
}

async function listPrefix(prefix) {
  const out = [];
  let cursor;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    out.push(...(page.blobs || []));
    cursor = page.cursor;
    if (!page.hasMore) break;
  } while (cursor);
  return out;
}

export async function loadVisits({ since = 0, limit = 400 } = {}) {
  const blobs = await listPrefix(VISIT_PREFIX);
  blobs.sort((a, b) => String(b.pathname).localeCompare(String(a.pathname)));
  const visits = [];
  for (const blob of blobs) {
    if (visits.length >= limit) break;
    try {
      const visit = await readJson(blob.pathname);
      if (!visit) continue;
      if ((visit.ts || 0) < since) continue;
      visits.push(visit);
    } catch {
      // skip unreadable blobs
    }
  }
  visits.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  return visits;
}

export function mergeVisit(existing, incoming) {
  if (!existing) return incoming;
  const clicks = [...(existing.clicks || [])];
  for (const click of incoming.clicks || []) {
    const key = `${click.t}|${click.kind}|${click.label}`;
    if (!clicks.some((item) => `${item.t}|${item.kind}|${item.label}` === key)) clicks.push(click);
  }
  return {
    ...existing,
    ...incoming,
    ts: existing.ts || incoming.ts,
    durationMs: Math.max(existing.durationMs || 0, incoming.durationMs || 0),
    scroll: Math.max(existing.scroll || 0, incoming.scroll || 0),
    clicks: clicks.slice(-80),
    city: incoming.city || existing.city,
    region: incoming.region || existing.region,
    country: incoming.country || existing.country,
    prospect: incoming.prospect || existing.prospect,
    internal: Boolean(existing.internal || incoming.internal),
    bot: Boolean(existing.bot || incoming.bot),
  };
}
