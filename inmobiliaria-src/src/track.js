const seenStages = new Set();

function params() {
  return new URLSearchParams(window.location.search);
}

function campaignTag() {
  const query = params();
  const raw = query.get("ref") || query.get("p") || "";
  return raw.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60);
}

function ownerVisit() {
  const query = params();
  if (query.get("owner") === "1" || query.get("internal") === "1" || query.get("interno") === "1") {
    localStorage.setItem("bolla_owner", "1");
  }
  return localStorage.getItem("bolla_owner") === "1" || localStorage.getItem("skipgc") === "t";
}

function device() {
  return window.matchMedia("(max-width: 800px), (pointer: coarse)").matches ? "mobile" : "desktop";
}

export function track(detail = {}, getLang) {
  const lang = typeof getLang === "function" ? getLang() : detail.lang;
  const event = String(detail.event || "usage").slice(0, 40);
  if (typeof window.bsTrack === "function") {
    window.bsTrack(`/${event}`, event);
  }
  if (ownerVisit()) return;
  void lang;
  void device;
  void campaignTag;
}

export function bootTracking(getLang) {
  ownerVisit();
  track({ kind: "visit", event: "visit" }, getLang);
  window.addEventListener("cimera:track", (event) => {
    const detail = event.detail || {};
    if (detail.event === "stage" && detail.stage) {
      if (seenStages.has(detail.stage)) return;
      seenStages.add(detail.stage);
    }
    track(detail, getLang);
  });
  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-outbound]");
    if (!link) return;
    track({ kind: "usage", event: "outbound", target: link.dataset.outbound }, getLang);
  });
}
