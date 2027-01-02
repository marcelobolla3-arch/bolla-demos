import { requireDashboard } from "../lib/auth.js";
import { send } from "../lib/http.js";
import { loadVisits } from "../lib/store.js";
import { romeTime } from "../lib/classify.js";

function present(visit) {
  return {
    ...visit,
    rome: romeTime(visit.ts),
    duration: Math.round((visit.durationMs || 0) / 1000),
  };
}

export default async function handler(req, res) {
  if (!requireDashboard(req, res)) return;
  const url = new URL(req.url, "http://localhost");
  const since = Number(url.searchParams.get("since") || 0);
  const hideInternal = url.searchParams.get("internal") !== "1";
  const hideBots = url.searchParams.get("bots") !== "1";
  const prospect = (url.searchParams.get("prospect") || url.searchParams.get("p") || "").toLowerCase();
  const demo = (url.searchParams.get("demo") || "").toLowerCase();
  const showTest = url.searchParams.get("test") === "1";
  try {
    const visits = await loadVisits({ since, limit: 500, internal: !hideInternal, bots: !hideBots, test: showTest, prospect, demo });
    send(res, 200, { visits: visits.map(present) });
  } catch {
    send(res, 500, { error: "store" });
  }
}
