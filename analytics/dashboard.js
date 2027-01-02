const loginEl = document.getElementById("login");
const appEl = document.getElementById("app");
const liveBody = document.getElementById("live-body");

function qs() {
  const params = new URLSearchParams();
  const since = document.getElementById("since").value;
  if (since) params.set("since", String(Date.parse(since + "T00:00:00")));
  if (document.getElementById("show-internal").checked) params.set("internal", "1");
  if (document.getElementById("show-bots").checked) params.set("bots", "1");
  const demo = document.getElementById("demo").value.trim();
  const prospect = document.getElementById("prospect").value.trim();
  if (demo) params.set("demo", demo);
  if (prospect) params.set("prospect", prospect);
  return params.toString();
}

function place(visit) {
  return [visit.city, visit.region, visit.country].filter(Boolean).join(", ") || "—";
}

function clicksText(visit) {
  const clicks = visit.clicks || [];
  if (!clicks.length) return "—";
  return clicks.map((click) => click.kind || click.label).slice(0, 4).join(", ");
}

async function load() {
  const query = qs();
  const [visitsRes, summaryRes] = await Promise.all([
    fetch("/api/visits?" + query, { credentials: "same-origin" }),
    fetch("/api/summary?" + query, { credentials: "same-origin" }),
  ]);
  if (visitsRes.status === 401) {
    appEl.hidden = true;
    loginEl.hidden = false;
    return;
  }
  const visitsData = await visitsRes.json();
  const summary = await summaryRes.json();
  const visits = visitsData.visits || [];
  liveBody.innerHTML = visits.map((visit) => `<tr>
    <td>${visit.rome || ""}</td>
    <td>${visit.prospect || "<span class='muted'>sin etiqueta</span>"}${visit.internal ? " · interno" : ""}${visit.bot ? " · bot" : ""}</td>
    <td>${visit.demo || ""}${visit.lang ? " · " + visit.lang : ""}</td>
    <td>${place(visit)}</td>
    <td>${visit.device || ""} · ${visit.os || ""} · ${visit.browser || ""}</td>
    <td>${visit.source || "directo"}</td>
    <td>${visit.duration || 0}s · ${visit.scroll || 0}%</td>
    <td>${clicksText(visit)}</td>
  </tr>`).join("") || `<tr><td colspan="8" class="muted">Todavía no hay visitas con estos filtros.</td></tr>`;

  const byProspect = {};
  for (const visit of visits) {
    const key = visit.prospect || "(sin etiqueta)";
    (byProspect[key] ||= []).push(visit);
  }
  document.getElementById("prospect-list").innerHTML = Object.entries(byProspect).map(([name, rows]) => {
    const timeline = rows.slice().sort((a, b) => a.ts - b.ts).map((visit) =>
      `<li>${visit.rome} · ${visit.demo} · ${place(visit)} · ${visit.device} · ${visit.duration || 0}s · ${clicksText(visit)}</li>`
    ).join("");
    return `<article class="card"><h2>${name}</h2><p class="muted">${rows.length} visitas</p><ol>${timeline}</ol></article>`;
  }).join("") || `<p class="muted">Sin prospectos en este filtro.</p>`;

  document.getElementById("demo-list").innerHTML = (summary.demos || []).map((row) => {
    const clicks = (row.topClicks || []).map((item) => `<span class="pill">${item.kind} · ${item.count}</span>`).join("");
    return `<article class="card"><h2>${row.demo}</h2><p>${row.uniqueProspects} prospectos · ${row.visits} visitas</p><div>${clicks || "<span class='muted'>Sin clics todavía</span>"}</div></article>`;
  }).join("") || `<p class="muted">Sin demos en este filtro.</p>`;
}

document.getElementById("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = document.getElementById("password").value;
  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ password }),
  });
  document.getElementById("login-error").hidden = res.ok;
  if (res.ok) {
    loginEl.hidden = true;
    appEl.hidden = false;
    load();
  }
});

document.getElementById("logout").addEventListener("click", async () => {
  await fetch("/api/logout", { method: "POST", credentials: "same-origin" });
  appEl.hidden = true;
  loginEl.hidden = false;
});

document.getElementById("refresh").addEventListener("click", load);
for (const id of ["since", "demo", "prospect", "show-internal", "show-bots"]) {
  document.getElementById(id).addEventListener("change", load);
}
document.querySelectorAll(".tabs button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tabs button").forEach((item) => item.classList.toggle("on", item === button));
    for (const tab of ["live", "prospect", "demo"]) {
      document.getElementById("tab-" + tab).hidden = button.dataset.tab !== tab;
    }
  });
});

fetch("/api/visits", { credentials: "same-origin" }).then((res) => {
  if (res.ok) {
    loginEl.hidden = true;
    appEl.hidden = false;
    load();
    setInterval(() => { if (!document.hidden) load(); }, 60000);
  }
});
