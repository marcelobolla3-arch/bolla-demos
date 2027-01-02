import { tokenOk, sessionOk } from "../lib/auth.js";
import { send } from "../lib/http.js";
import { loadVisits } from "../lib/store.js";
import { romeTime } from "../lib/classify.js";

function parseSince(value) {
  if (!value) return Date.now() - 1000 * 60 * 60 * 24 * 7;
  if (/^\d+$/.test(value)) return Number(value);
  const ts = Date.parse(value);
  return Number.isFinite(ts) ? ts : Date.now() - 1000 * 60 * 60 * 24 * 7;
}

export default async function handler(req, res) {
  if (!(sessionOk(req) || tokenOk(req))) {
    send(res, 401, { error: "auth" });
    return;
  }
  const url = new URL(req.url, "http://localhost");
  const since = parseSince(url.searchParams.get("since"));
  const hideInternal = url.searchParams.get("internal") !== "1";
  const hideBots = url.searchParams.get("bots") !== "1";
  const showTest = url.searchParams.get("test") === "1";
  const prospect = (url.searchParams.get("prospect") || url.searchParams.get("p") || "").toLowerCase();
  const demo = (url.searchParams.get("demo") || "").toLowerCase();
  try {
    const visits = await loadVisits({ since, limit: 800, internal: !hideInternal, bots: !hideBots, test: showTest, prospect, demo });
    const byProspect = {};
    const byDemo = {};
    for (const visit of visits) {
      const prospect = visit.prospect || "(sin etiqueta)";
      const demo = visit.demo || "desconocida";
      if (!byProspect[prospect]) byProspect[prospect] = { prospect, visits: 0, demos: {}, last: 0, cities: {} };
      byProspect[prospect].visits += 1;
      byProspect[prospect].demos[demo] = (byProspect[prospect].demos[demo] || 0) + 1;
      byProspect[prospect].last = Math.max(byProspect[prospect].last, visit.ts || 0);
      const place = [visit.city, visit.country].filter(Boolean).join(", ") || "desconocido";
      byProspect[prospect].cities[place] = (byProspect[prospect].cities[place] || 0) + 1;
      if (!byDemo[demo]) byDemo[demo] = { demo, visits: 0, prospects: {}, clicks: {} };
      byDemo[demo].visits += 1;
      byDemo[demo].prospects[prospect] = true;
      for (const click of visit.clicks || []) {
        const key = click.kind || click.label || "clic";
        byDemo[demo].clicks[key] = (byDemo[demo].clicks[key] || 0) + 1;
      }
    }
    send(res, 200, {
      since,
      sinceRome: romeTime(since),
      totals: {
        visits: visits.length,
        prospects: Object.keys(byProspect).length,
        demos: Object.keys(byDemo).length,
      },
      visits: visits.slice(0, 80).map((visit) => ({
        id: visit.id,
        rome: romeTime(visit.ts),
        prospect: visit.prospect || "",
        demo: visit.demo,
        lang: visit.lang,
        city: visit.city,
        region: visit.region,
        country: visit.country,
        device: visit.device,
        os: visit.os,
        browser: visit.browser,
        source: visit.source,
        durationMs: visit.durationMs,
        scroll: visit.scroll,
        clicks: (visit.clicks || []).length,
        actions: (visit.clicks || []).slice(-15).map((click) => [click.kind, click.label].filter(Boolean).join(": ")),
        pages: visit.paths || [],
        kind: visit.kind,
      })),
      prospects: Object.values(byProspect).map((row) => ({
        ...row,
        lastRome: romeTime(row.last),
        demos: Object.keys(row.demos),
      })),
      demos: Object.values(byDemo).map((row) => ({
        demo: row.demo,
        visits: row.visits,
        uniqueProspects: Object.keys(row.prospects).length,
        topClicks: Object.entries(row.clicks).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([kind, count]) => ({ kind, count })),
      })),
    });
  } catch {
    send(res, 500, { error: "store" });
  }
}
