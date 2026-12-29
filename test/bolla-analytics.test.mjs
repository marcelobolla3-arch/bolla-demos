import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import vm from "node:vm";

const root = new URL("..", import.meta.url);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".") || name === "node_modules" || name === "inmobiliaria-src" || name === "logistica-src" || name === "analytics" || name === "test") continue;
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) walk(path, out);
    else if (name.endsWith(".html")) out.push(path);
  }
  return out;
}

test("every published html page loads the first-party tracker and keeps GoatCounter when it already had it", () => {
  const files = walk(new URL(".", root).pathname);
  assert.ok(files.length > 600);
  const missing = [];
  for (const path of files) {
    const html = readFileSync(path, "utf8");
    if (!html.includes("/bolla-analytics.js")) missing.push(path);
  }
  assert.deepEqual(missing, []);
  const logistica = readFileSync(new URL("logistica/index.html", root), "utf8");
  const inmobiliaria = readFileSync(new URL("inmobiliaria/index.html", root), "utf8");
  assert.match(logistica, /bollastudio\.goatcounter\.com\/count/);
  assert.match(inmobiliaria, /bollastudio\.goatcounter\.com\/count/);
  assert.match(logistica, /\[\?&\]ref=/);
  assert.match(inmobiliaria, /owner=/);
  const marketing = readFileSync(new URL("marketing-pro/de/index.html", root), "utf8");
  const portfolio = readFileSync(new URL("portfolio/index.html", root), "utf8");
  assert.match(marketing, /bollastudio\.goatcounter\.com\/count/);
  assert.match(portfolio, /\/bolla-analytics\.js/);
});

test("tracker script records prospect, internal flag, and stays off the scroll hot path", () => {
  const source = readFileSync(new URL("bolla-analytics.js", root), "utf8");
  assert.match(source, /sendBeacon/);
  assert.match(source, /keepalive:\s*true/);
  assert.match(source, /passive:\s*true/);
  assert.match(source, /bolla_prospect/);
  assert.match(source, /owner/);
  assert.match(source, /internal/);
  assert.match(source, /addEventListener\("scroll", onScroll, \{ passive: true \}\)/);
  const scrollFn = source.slice(source.indexOf("function onScroll"), source.indexOf("function depth"));
  assert.doesNotMatch(scrollFn, /scrollHeight/);
  const store = new Map();
  const session = new Map();
  const listeners = {};
  const context = {
    window: {},
    document: {
      documentElement: { lang: "es", scrollHeight: 2000 },
      body: { scrollHeight: 2000 },
      cookie: "",
      hidden: false,
      referrer: "https://www.linkedin.com/",
      addEventListener(name, fn) { listeners[name] = fn; },
    },
    location: { search: "?p=test-agent", hash: "", pathname: "/inmobiliaria/" },
    localStorage: {
      getItem(key) { return store.has(key) ? store.get(key) : null; },
      setItem(key, value) { store.set(key, String(value)); },
      removeItem(key) { store.delete(key); },
    },
    sessionStorage: {
      getItem(key) { return session.has(key) ? session.get(key) : null; },
      setItem(key, value) { session.set(key, String(value)); },
    },
    navigator: { userAgent: "Mozilla/5.0", sendBeacon() { return true; }, webdriver: false },
    innerWidth: 390,
    innerHeight: 800,
    scrollY: 0,
    Date,
    Math,
    Blob: class { constructor(parts) { this.parts = parts; } },
    decodeURIComponent,
    requestIdleCallback(fn) { fn(); },
    addEventListener() {},
    setTimeout,
  };
  context.window = context;
  context.window.requestIdleCallback = context.requestIdleCallback;
  vm.runInNewContext(source, context, { filename: "bolla-analytics.js" });
  assert.equal(store.get("bolla_prospect"), "test-agent");
});

test("owner=1 marks the visit internal without dropping the prospect tag", () => {
  const source = readFileSync(new URL("bolla-analytics.js", root), "utf8");
  const store = new Map();
  const session = new Map();
  const context = {
    window: {},
    document: {
      documentElement: { lang: "es", scrollHeight: 1000 },
      body: { scrollHeight: 1000 },
      cookie: "",
      hidden: false,
      referrer: "",
      addEventListener() {},
    },
    location: { search: "?p=test-agent&owner=1", hash: "", pathname: "/logistica/" },
    localStorage: {
      getItem(key) { return store.has(key) ? store.get(key) : null; },
      setItem(key, value) { store.set(key, String(value)); },
      removeItem(key) { store.delete(key); },
    },
    sessionStorage: {
      getItem(key) { return session.has(key) ? session.get(key) : null; },
      setItem(key, value) { session.set(key, String(value)); },
    },
    navigator: { userAgent: "Mozilla/5.0", sendBeacon() { return true; } },
    innerWidth: 1280,
    innerHeight: 800,
    Date, Math,
    Blob: class {},
    decodeURIComponent,
    requestIdleCallback(fn) { fn(); },
    addEventListener() {},
    setTimeout,
  };
  context.window = context;
  vm.runInNewContext(source, context, { filename: "bolla-analytics.js" });
  assert.equal(store.get("bolla_analytics_internal"), "1");
  assert.equal(store.get("bolla_prospect"), "test-agent");
});
