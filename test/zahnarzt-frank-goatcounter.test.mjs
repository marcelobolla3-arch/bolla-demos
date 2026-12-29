import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import vm from "node:vm";

const root = new URL("..", import.meta.url);
const demoDir = new URL("zahnarzt-frank/", root);

function read(rel) {
  return readFileSync(new URL(rel, root), "utf8");
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

function counterScript(html) {
  const match = html.match(/<script>(!function\(\)\{var BASE='\/zahnarzt-frank'[\s\S]*?\}\(\);)<\/script>/);
  assert.ok(match, "GoatCounter bootstrap missing");
  return match[1];
}

function runCounter(html, search, store = {}) {
  const counts = [];
  const appended = [];
  const context = {
    location: { search, hash: "", protocol: "http:" },
    localStorage: {
      getItem(key) { return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null; },
      setItem(key, value) { store[key] = String(value); },
      removeItem(key) { delete store[key]; },
    },
    document: {
      cookie: "",
      createElement() { return { setAttribute() {}, async: false, onload: null }; },
      head: {
        appendChild(el) {
          appended.push(el);
          context.window.goatcounter = context.window.goatcounter || {};
          context.window.goatcounter.count = (payload) => counts.push(payload);
          el.onload();
        },
      },
    },
    window: null,
  };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(counterScript(html), context, { filename: "zahnarzt-frank-counter.js" });
  return { counts, appended, store, bsTrack: context.window.bsTrack, goatcounter: context.window.goatcounter };
}

test("zahnarzt-frank files contain no eszett", () => {
  const hits = [];
  for (const path of walk(demoDir.pathname)) {
    const buf = readFileSync(path);
    if (buf.includes(Buffer.from("ß")) || buf.includes(Buffer.from("ẞ"))) hits.push(path);
  }
  assert.deepEqual(hits, []);
});

test("bsTrack keeps a single /zahnarzt-frank prefix and optional ?p=", () => {
  for (const file of ["zahnarzt-frank/index.html", "zahnarzt-frank/anleitung.html"]) {
    const html = read(file);
    assert.match(html, /bollastudio\.goatcounter\.com\/count/);
    assert.match(html, /skipgc/);
    assert.match(html, /bmaudit-/);
    assert.doesNotMatch(html, /BASE\+t/);
    assert.match(html, /t\.indexOf\("\?p="\)<0/);
  }
  const track = read("zahnarzt-frank/track.js");
  assert.match(track, /BASE\+"\/ev\/"/);
  assert.doesNotMatch(track, /fName|fContact|#fName|#fContact/);
  assert.doesNotMatch(read("zahnarzt-frank/app.js"), /track\(|bsEv/);
});

test("pageview and event paths stay under /zahnarzt-frank, internal mode is silent", () => {
  const index = read("zahnarzt-frank/index.html");
  const guide = read("zahnarzt-frank/anleitung.html");

  const plain = runCounter(index, "");
  assert.equal(plain.counts[0].path, "/zahnarzt-frank/");
  plain.bsTrack("/zahnarzt-frank/ev/chat/msg/hours", "Frank ev chat msg hours");
  assert.equal(plain.counts[1].path, "/zahnarzt-frank/ev/chat/msg/hours");
  assert.equal(plain.counts[1].event, true);

  const tagged = runCounter(index, "?p=qa-frank");
  assert.equal(tagged.counts[0].path, "/zahnarzt-frank/?p=qa-frank");
  tagged.bsTrack("/zahnarzt-frank/ev/tab/chat", "Frank ev tab chat");
  assert.equal(tagged.counts[1].path, "/zahnarzt-frank/ev/tab/chat?p=qa-frank");
  tagged.bsTrack("/zahnarzt-frank/ev/tab/chat?p=qa-frank", "already tagged");
  assert.equal(tagged.counts[2].path, "/zahnarzt-frank/ev/tab/chat?p=qa-frank");

  const guidePlain = runCounter(guide, "");
  assert.equal(guidePlain.counts[0].path, "/zahnarzt-frank/anleitung");

  const internal = runCounter(index, "?internal=1");
  assert.equal(internal.appended.length, 0);
  assert.equal(internal.counts.length, 0);
  internal.bsTrack("/zahnarzt-frank/ev/chat/msg/hours", "secret");
  assert.equal(internal.counts.length, 0);

  const guideInternal = runCounter(guide, "?internal=1");
  assert.equal(guideInternal.appended.length, 0);
  assert.equal(guideInternal.counts.length, 0);
});

const chromePath = ["/usr/local/bin/google-chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => existsSync(p));

test("headless demo fires pageviews and /zahnarzt-frank/ev events without double prefix", { skip: !chromePath }, async () => {
  const port = 8791;
  const debugPort = 9347;
  const userDataDir = mkdtempSync(join(tmpdir(), "zahnarzt-frank-gc-"));
  const server = spawn("python3", ["-m", "http.server", String(port)], { cwd: new URL(".", root).pathname, stdio: "ignore" });
  const chrome = spawn(chromePath, [
    "--headless=new", "--disable-gpu", "--no-sandbox", "--disable-dev-shm-usage", "--no-first-run",
    "--remote-debugging-port=" + debugPort,
    "--user-data-dir=" + userDataDir,
    "about:blank",
  ], { stdio: "ignore" });

  const stub = `(function(){
    var g = window.goatcounter = window.goatcounter || {};
    window.__qaHits = window.__qaHits || [];
    g.count = function(vars){
      vars = vars || {};
      var path = vars.path !== undefined ? vars.path : g.path;
      var title = vars.title !== undefined ? vars.title : document.title;
      if (typeof path === "function") path = path(location.pathname + location.search);
      window.__qaHits.push({ p: path == null ? "" : String(path), t: title == null ? "" : String(title), e: !!(vars.event || g.event) });
    };
  })();`;

  let socket;
  try {
    let version;
    for (let i = 0; i < 80 && !version; i += 1) {
      try {
        const body = await new Promise((resolve, reject) => {
          http.get("http://127.0.0.1:" + debugPort + "/json/version", (res) => {
            const chunks = [];
            res.on("data", (c) => chunks.push(c));
            res.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
          }).on("error", reject);
        });
        version = JSON.parse(body);
      } catch { await delay(250); }
    }
    assert.ok(version, "Chrome did not start");
    socket = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener("open", resolve);
      socket.addEventListener("error", reject);
    });
    let seq = 0;
    const pending = new Map();
    const paused = [];
    const blocked = [];
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.method === "Fetch.requestPaused") paused.push(message.params);
      if (message.id && pending.has(message.id)) {
        const waiter = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
        else waiter.resolve(message.result);
      }
    });
    function send(method, params, sessionId) {
      seq += 1;
      socket.send(JSON.stringify({ id: seq, method, params, sessionId }));
      return new Promise((resolve, reject) => pending.set(seq, { resolve, reject }));
    }
    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    await send("Page.enable", {}, sessionId);
    await send("Runtime.enable", {}, sessionId);
    await send("Fetch.enable", { patterns: [
      { urlPattern: "*goatcounter.com*", requestStage: "Request" },
      { urlPattern: "*gc.zgo.at*", requestStage: "Request" },
    ] }, sessionId);

    async function drain() {
      while (paused.length) {
        const item = paused.shift();
        const url = item.request.url;
        blocked.push(url);
        if (url.includes("gc.zgo.at/count.js")) {
          await send("Fetch.fulfillRequest", {
            requestId: item.requestId,
            responseCode: 200,
            responseHeaders: [{ name: "Content-Type", value: "application/javascript" }],
            body: Buffer.from(stub).toString("base64"),
          }, sessionId);
        } else {
          await send("Fetch.failRequest", { requestId: item.requestId, errorReason: "BlockedByClient" }, sessionId);
        }
      }
    }
    const pump = setInterval(() => { drain().catch(() => {}); }, 30);

    async function evaluate(expression) {
      const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }, sessionId);
      if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails.exception || result.exceptionDetails));
      return result.result.value;
    }
    async function open(path) {
      blocked.length = 0;
      await send("Page.navigate", { url: "http://127.0.0.1:" + port + path }, sessionId);
      await delay(900);
      await drain();
    }
    async function hits() {
      await drain();
      return evaluate("window.__qaHits || []");
    }
    function paths(list) { return list.map((h) => h.p); }
    function assertClean(list) {
      for (const hit of list) {
        assert.doesNotMatch(hit.p, /\/zahnarzt-frank\/zahnarzt-frank\//);
        assert.doesNotMatch(hit.p + " " + hit.t, /@|SECRET-NAME|\+41|name@/i);
      }
    }

    await open("/zahnarzt-frank/?p=qa-frank");
    await evaluate("localStorage.removeItem('skipgc'); document.cookie='bolla_internal=; Path=/; Max-Age=0'");
    await open("/zahnarzt-frank/?p=qa-frank");
    let list = await hits();
    assert.ok(paths(list).includes("/zahnarzt-frank/?p=qa-frank"), "index pageview missing: " + paths(list).join(", "));
    assertClean(list);

    await evaluate(`document.querySelector('#tabs a[data-view="chat"]').click()`);
    await delay(200);
    await evaluate(`document.querySelector('#langChips button[data-lang="fr"]').click()`);
    await delay(50);
    await evaluate(`document.querySelector('#chChips button[data-ch="web"]').click()`);
    await delay(50);
    await evaluate(`document.querySelector('#clockChips button[data-clock="sat"]').click()`);
    await delay(50);
    await evaluate(`document.querySelector('#pQuick button').click()`);
    await delay(50);
    await evaluate(`document.querySelector('[data-ex="toth"]').click()`);
    await delay(50);
    await evaluate(`
      document.querySelector('#pIn').value = 'Wann haben Sie Sprechzeit? SECRET-NAME name@praxis.ch +41 61 000 00 00';
      document.querySelector('#pForm').dispatchEvent(new Event('submit', {bubbles:true, cancelable:true}));
    `);
    await delay(50);
    await evaluate(`
      document.querySelector('#fName').value = 'SECRET-NAME';
      document.querySelector('#fContact').value = 'name@praxis.ch';
      document.querySelector('#fConcern').value = 'sds';
      document.querySelector('#fPatient').value = 'neu';
      document.querySelector('#fLang').value = 'de';
      document.querySelector('#reqForm').dispatchEvent(new Event('submit', {bubbles:true, cancelable:true}));
    `);
    await delay(80);
    await evaluate(`document.querySelector('#tabs a[data-view="eingang"]').click()`);
    await delay(80);
    await evaluate(`document.querySelector('.item[data-id]') && document.querySelector('.item[data-id]').click()`);
    await delay(50);
    await evaluate(`document.querySelector('[data-done]') && document.querySelector('[data-done]').click()`);
    await delay(50);
    await evaluate(`document.querySelector('#tabs a[data-view="recall"]').click()`);
    await delay(80);
    await evaluate(`document.querySelector('[data-recall]') && document.querySelector('[data-recall]').click()`);
    await delay(50);
    await evaluate(`document.querySelector('#tabs a[data-view="leistungen"]').click()`);
    await delay(80);
    await evaluate(`document.querySelector('.cit') && document.querySelector('.cit').click()`);
    await delay(50);
    await evaluate(`document.querySelector('#tabs a[data-view="stimme"]').click()`);
    await delay(80);
    await evaluate(`document.querySelector('#voiceBtn') && document.querySelector('#voiceBtn').click()`);
    await delay(40);
    await evaluate(`document.querySelector('#voiceQuick button') && document.querySelector('#voiceQuick button').click()`);
    await delay(40);
    await evaluate(`document.querySelector('#resetBtn').click()`);
    await delay(40);
    await evaluate(`document.querySelector('#qgToggle').click()`);
    await delay(40);
    await evaluate(`document.querySelector('a[href="anleitung.html"]').click()`);
    await delay(900);
    list = await hits();
    const got = paths(list);
    assertClean(list);
    for (const expected of [
      "/zahnarzt-frank/ev/tab/chat?p=qa-frank",
      "/zahnarzt-frank/ev/chat/lang/fr?p=qa-frank",
      "/zahnarzt-frank/ev/chat/channel/web?p=qa-frank",
      "/zahnarzt-frank/ev/chat/clock/sat?p=qa-frank",
      "/zahnarzt-frank/ev/chat/example/toth?p=qa-frank",
      "/zahnarzt-frank/ev/request/sds/neu/de?p=qa-frank",
      "/zahnarzt-frank/ev/inbox/open?p=qa-frank",
      "/zahnarzt-frank/ev/inbox/seen?p=qa-frank",
      "/zahnarzt-frank/ev/reset/click?p=qa-frank",
      "/zahnarzt-frank/ev/anleitung/open?p=qa-frank",
    ]) {
      assert.ok(got.includes(expected), "missing " + expected + " in " + got.join(", "));
    }
    assert.ok(got.some((p) => p.startsWith("/zahnarzt-frank/ev/chat/msg/") && p.includes("?p=qa-frank")), "chat message event missing");
    assert.ok(got.some((p) => p.startsWith("/zahnarzt-frank/ev/recall/")), "recall event missing");
    assert.ok(got.some((p) => p.startsWith("/zahnarzt-frank/ev/catalog/item/")), "catalog event missing");
    assert.ok(got.some((p) => p.startsWith("/zahnarzt-frank/ev/voice/")), "voice event missing");

    await open("/zahnarzt-frank/anleitung.html?p=qa-frank");
    list = await hits();
    assert.ok(paths(list).includes("/zahnarzt-frank/anleitung?p=qa-frank"), "anleitung pageview missing: " + paths(list).join(", "));
    await evaluate(`
      var a = document.querySelector('a[href="anleitung.pdf"]');
      a.addEventListener('click', function(e){ e.preventDefault(); }, true);
      a.click();
    `);
    await delay(80);
    await evaluate(`
      var a = document.querySelector('a[href="https://bollastudio.com"]');
      a.addEventListener('click', function(e){ e.preventDefault(); }, true);
      a.click();
    `);
    await delay(80);
    await evaluate(`
      var a = document.querySelector('a[href="index.html"]');
      a.addEventListener('click', function(e){ e.preventDefault(); }, true);
      a.click();
    `);
    await delay(80);
    list = await hits();
    assertClean(list);
    assert.ok(paths(list).includes("/zahnarzt-frank/ev/anleitung/pdf?p=qa-frank"));
    assert.ok(paths(list).includes("/zahnarzt-frank/ev/extern/bollastudio?p=qa-frank"));
    assert.ok(paths(list).includes("/zahnarzt-frank/ev/anleitung/back-to-demo?p=qa-frank"));

    await evaluate("localStorage.setItem('skipgc','t')");
    await open("/zahnarzt-frank/?internal=1");
    const internalHits = await evaluate("window.__qaHits || []");
    const gcRequests = blocked.filter((url) => /goatcounter|zgo\.at/.test(url));
    assert.equal(gcRequests.length, 0, "internal mode still requested GoatCounter: " + gcRequests.join(", "));
    assert.equal(internalHits.length, 0);
    await evaluate(`document.querySelector('#tabs a[data-view="chat"]') && document.querySelector('#tabs a[data-view="chat"]').click()`);
    await delay(100);
    assert.equal((await evaluate("window.__qaHits || []")).length, 0);

    await open("/zahnarzt-frank/anleitung.html?internal=1");
    assert.equal(blocked.filter((url) => /goatcounter|zgo\.at/.test(url)).length, 0);
    assert.equal((await evaluate("window.__qaHits || []")).length, 0);

    clearInterval(pump);
  } finally {
    try { socket && socket.close(); } catch {}
    chrome.kill("SIGKILL");
    server.kill("SIGKILL");
  }
});
