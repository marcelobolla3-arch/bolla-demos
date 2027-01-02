(function () {
  "use strict";
  if (window.__bollaAnalytics) return;
  window.__bollaAnalytics = 1;

  var ENDPOINT = "https://bolla-demo-analytics.vercel.app/api/collect";
  var LANGS = { de: 1, it: 1, es: 1, en: 1, fr: 1, et: 1, ru: 1 };
  var started = Date.now();
  var visibleMs = 0;
  var lastTick = started;
  var maxY = 0;
  var maxScroll = 0;
  var clicks = [];
  var visitId = "";
  var sentLeave = 0;
  var lastSig = "";
  var flushTimer = 0;

  function storeGet(kind, key) {
    try { return window[kind].getItem(key); } catch (e) { return null; }
  }
  function storeSet(kind, key, value) {
    try { window[kind].setItem(key, value); } catch (e) {}
  }
  function cookieHas(name) {
    try { return new RegExp("(?:^|; )" + name + "=1(?:;|$)").test(document.cookie || ""); } catch (e) { return false; }
  }
  function param(name) {
    try {
      var q = location.search + location.hash;
      var m = q.match(new RegExp("[?&#]" + name + "=([^&#]*)"));
      return m ? decodeURIComponent(m[1]) : "";
    } catch (e) { return ""; }
  }
  function cleanTag(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60);
  }

  function markInternal() {
    var owner = param("owner");
    var internal = param("internal") || param("interno");
    if (owner === "1" || internal === "1") {
      storeSet("localStorage", "bolla_analytics_internal", "1");
    }
    if (owner === "0" || internal === "0") {
      try { localStorage.removeItem("bolla_analytics_internal"); } catch (e) {}
    }
  }

  function isInternal() {
    if (storeGet("localStorage", "bolla_analytics_internal") === "1") return true;
    if (storeGet("localStorage", "skipgc") === "t") return true;
    if (storeGet("localStorage", "bolla_owner") === "1") return true;
    if (cookieHas("bolla_internal")) return true;
    return false;
  }

  function prospectId() {
    var fromUrl = cleanTag(param("p") || param("ref"));
    if (fromUrl) {
      storeSet("localStorage", "bolla_prospect", fromUrl);
      storeSet("sessionStorage", "bolla_prospect", fromUrl);
      return fromUrl;
    }
    return cleanTag(storeGet("sessionStorage", "bolla_prospect") || storeGet("localStorage", "bolla_prospect") || "");
  }

  function pathInfo() {
    var parts = (location.pathname || "/").split("/").filter(Boolean);
    var demo = parts[0] || "inicio";
    var lang = document.documentElement.lang || "";
    if (parts[1] && LANGS[parts[1]]) lang = parts[1];
    if ((demo === "voz" || demo === "video") && parts[1]) demo = demo + "/" + parts[1];
    return { demo: demo, lang: (lang || "").slice(0, 8) };
  }

  function deviceInfo() {
    var ua = navigator.userAgent || "";
    var w = window.innerWidth || 0;
    var tablet = /iPad|Tablet/i.test(ua) || (w >= 768 && w <= 1024 && /Android/i.test(ua));
    var mobile = !tablet && (/Mobi|Android|iPhone/i.test(ua) || w < 768);
    var device = tablet ? "tablet" : mobile ? "mobile" : "desktop";
    var os = /iPhone|iPad|iPod/i.test(ua) ? "iOS" : /Android/i.test(ua) ? "Android" : /Mac OS X/i.test(ua) ? "macOS" : /Windows/i.test(ua) ? "Windows" : /Linux/i.test(ua) ? "Linux" : "otro";
    var browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /Firefox\//.test(ua) ? "Firefox" : "otro";
    return { device: device, os: os, browser: browser };
  }

  function isBot() {
    var ua = navigator.userAgent || "";
    if (!ua) return true;
    if (navigator.webdriver) return true;
    return /bot|crawl|spider|facebookexternalhit|facebot|whatsapp|linkedinbot|slackbot|twitterbot|googlebot|bingbot|preview|headless|phantom|selenium|puppeteer|playwright/i.test(ua);
  }

  function visitKey() {
    if (visitId) return visitId;
    visitId = storeGet("sessionStorage", "bolla_visit");
    if (!visitId) {
      visitId = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      storeSet("sessionStorage", "bolla_visit", visitId);
    }
    return visitId;
  }

  function tick() {
    var now = Date.now();
    if (!document.hidden) visibleMs += now - lastTick;
    lastTick = now;
  }

  function payload(extra) {
    tick();
    var info = pathInfo();
    var device = deviceInfo();
    var body = {
      id: visitKey(),
      ts: started,
      demo: info.demo,
      lang: info.lang,
      path: location.pathname,
      prospect: prospectId(),
      internal: isInternal(),
      bot: isBot(),
      device: device.device,
      os: device.os,
      browser: device.browser,
      referrer: document.referrer || "",
      durationMs: visibleMs,
      scroll: depth(),
      clicks: clicks.slice(-40)
    };
    if (extra) for (var k in extra) body[k] = extra[k];
    return body;
  }

  function send(extra, force) {
    // Own devices (?internal=1 / owner=1) send nothing: no request, no storage.
    if (isInternal()) return;
    tick();
    // Skip a send when nothing new happened since the last one.
    var sig = clicks.length + "|" + depth() + "|" + Math.round(visibleMs / 15000) + "|" + location.pathname;
    if (!force && sig === lastSig) return;
    lastSig = sig;
    var body = JSON.stringify(payload(extra));
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: "text/plain" });
        if (navigator.sendBeacon(ENDPOINT, blob)) return;
      }
    } catch (e) {}
    try {
      fetch(ENDPOINT, { method: "POST", body: body, keepalive: true, headers: { "Content-Type": "text/plain" }, mode: "cors" });
    } catch (e) {}
  }

  function clickKind(el) {
    if (!el || !el.closest) return null;
    var node = el.closest("a,button,[role=tab],[data-track],.cta,.pill,input[type=submit]");
    if (!node) return null;
    var href = (node.getAttribute && (node.getAttribute("href") || "")) || "";
    var text = ((node.getAttribute && node.getAttribute("data-track")) || node.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);
    var kind = "clic";
    if (/wa\.me|whatsapp|api\.whatsapp/i.test(href)) kind = "whatsapp";
    else if (/^tel:/i.test(href)) kind = "telefono";
    else if (/^mailto:/i.test(href)) kind = "email";
    else if (/linkedin\.com/i.test(href)) kind = "linkedin";
    else if (/bollastudio\.com/i.test(href)) kind = "bollastudio";
    else if (/\.pdf(\?|#|$)/i.test(href)) kind = "pdf";
    else if (node.getAttribute && node.getAttribute("role") === "tab") kind = "tab";
    else if (/simul/i.test(text + href + (node.id || ""))) kind = "simulador";
    else if (/cta|demo|pedir|contact|reserv|book/i.test((node.className || "") + " " + text)) kind = "cta";
    return { kind: kind, label: text || href.slice(0, 60) };
  }

  function onClick(event) {
    var info = clickKind(event.target);
    if (!info) return;
    clicks.push({ t: Date.now(), kind: info.kind, label: info.label });
    // Contact clicks go out at once; other clicks are grouped in one send every 10 s.
    if (info.kind === "whatsapp" || info.kind === "telefono" || info.kind === "email") { send(null, true); return; }
    if (!flushTimer) flushTimer = setTimeout(function () { flushTimer = 0; send(); }, 10000);
  }

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (y > maxY) maxY = y;
  }

  function depth() {
    try {
      var h = Math.max(document.documentElement.scrollHeight || 0, document.body && document.body.scrollHeight || 0) - (window.innerHeight || 0);
      if (h <= 0) return maxY > 0 ? 100 : 0;
      return Math.max(0, Math.min(100, Math.round(100 * maxY / h)));
    } catch (e) { return 0; }
  }

  function leave() {
    if (sentLeave) return;
    sentLeave = 1;
    maxScroll = depth();
    send();
  }

  markInternal();
  prospectId();

  var start = function () {
    try {
      send(null, true);
      document.addEventListener("click", onClick, true);
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", function () {
        tick();
        if (document.hidden) { maxScroll = depth(); send(); }
      });
      window.addEventListener("pagehide", leave);
    } catch (e) {}
  };

  if (window.requestIdleCallback) requestIdleCallback(start, { timeout: 1600 });
  else setTimeout(start, 1);
})();
