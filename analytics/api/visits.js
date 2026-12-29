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
  const prospect = (url.searchParams.get("prospect") || "").toLowerCase();
  const demo = (url.searchParams.get("demo") || "").toLowerCase();
  try {
    let visits = await loadVisits({ since, limit: 500 });
    if (hideInternal) visits = visits.filter((visit) => !visit.internal);
    if (hideBots) visits = visits.filter((visit) => !visit.bot);
    if (prospect) visits = visits.filter((visit) => (visit.prospect || "") === prospect);
    if (demo) visits = visits.filter((visit) => (visit.demo || "") === demo);
    send(res, 200, { visits: visits.map(present) });
  } catch {
    send(res, 500, { error: "store" });
  }
}
