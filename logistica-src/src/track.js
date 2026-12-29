const SESSION_KEY = "bolla_session";
const REF_KEY = "bolla_ref";
const OWNER_KEY = "bolla_owner";
const BASE = import.meta.env.BASE_URL || "/logistica/";

function sessionId() {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

function params() {
  return new URLSearchParams(window.location.search);
}

function campaignTag() {
  const query = params();
  const raw = query.get("ref") || query.get("p") || "";
  return raw.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60);
}

function ownerVisit() {
  return localStorage.getItem(OWNER_KEY) === "1" || localStorage.getItem("skipgc") === "t";
}

export function bootTracking() {
  const query = params();
  if (query.get("owner") === "1") localStorage.setItem(OWNER_KEY, "1");
  const tag = campaignTag();
  if (tag) sessionStorage.setItem(REF_KEY, tag);
}

export function trackingContext() {
  const lang = document.documentElement.lang || "es";
  return {
    sessionId: sessionId(),
    ref: sessionStorage.getItem(REF_KEY) || campaignTag() || "",
    owner: ownerVisit(),
    device: window.innerWidth <= 768 || /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : "desktop",
    lang: lang.toLowerCase().startsWith("de") ? "DE-CH" : lang.toLowerCase().startsWith("it") ? "IT" : "ES",
    path: `${window.location.pathname}${window.location.search}`.slice(0, 180),
  };
}

export function apiUrl(route) {
  return `${BASE}api/${route}`.replace(/\/{2,}/g, "/");
}

export function track(kind, event, extra = {}) {
  if (kind === "usage" && typeof window.bsTrack === "function") {
    window.bsTrack(`/${event}`, event);
  }
  if (ownerVisit()) return;
  const payload = { kind, event, ...trackingContext(), ...extra };
  const body = JSON.stringify(payload);
  const endpoint = apiUrl("track");
  if (navigator.sendBeacon) {
    const blob = new Blob([body], { type: "application/json" });
    if (navigator.sendBeacon(endpoint, blob)) return;
  }
  fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}
