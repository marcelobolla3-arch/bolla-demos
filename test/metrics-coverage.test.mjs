import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { isRetired } from "../scripts/medicion-inventory.mjs";

const root = new URL("..", import.meta.url);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".") || name === "logistica-src" || name === "inmobiliaria-src" || name === "node_modules" || name === "analytics") continue;
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) walk(path, out);
    else if (name === "index.html") out.push(path);
  }
  return out;
}

function read(path) {
  return readFileSync(path, "utf8");
}

const files = walk(new URL(".", root).pathname).filter((path) => !path.includes("/node_modules/"));
const swiss = ["hotel-ch", "restaurant-ch", "zahnarzt-ch", "coiffeur-ch", "immobilien-ch", "physio-ch", "umzug-ch", "garage-ch", "optiker-ch", "tierarzt-ch"];
const neutral = ["hotel", "restaurant", "dentist", "hair-salon", "real-estate", "physio", "movers", "garage", "optician", "vet"];
const berlin = ["industrie-de", "tourismus-berlin", "charter-de"];
const germany = ["hotel-de", "restaurant-de"];
const charterIntl = ["charter-intl"];
const auditedContent = new Set([
  ...swiss.flatMap((slug) => [`${slug}/de/index.html`, `${slug}/fr/index.html`, `${slug}/en/index.html`]),
  "tierarzt-ch/it/index.html",
  ...neutral.flatMap((slug) => [`${slug}/et/index.html`, `${slug}/ru/index.html`, `${slug}/en/index.html`]),
  ...berlin.flatMap((slug) => [`${slug}/de/index.html`, `${slug}/en/index.html`]),
  ...germany.map((slug) => `${slug}/de/index.html`),
  ...charterIntl.flatMap((slug) => [`${slug}/en/index.html`, `${slug}/fr/index.html`, `${slug}/es/index.html`]),
  ...["es", "en", "it", "de", "fr"].map((lang) => `video/comunidad-argentina/${lang}/index.html`),
  ...["en", "de", "es", "it", "fr"].map((lang) => `concesionarios/${lang}/index.html`),
  "voz/schloss-wuelflingen/index.html",
  "voz/ambarra/index.html",
  "voz/lagoon42/index.html",
  "nautica/index.html",
  "nautica-cat/index.html",
  "ambarra/index.html",
  "coral-yachting/index.html",
  "dentist-intl/de/index.html",
]);

test("every demo page counts one visit and can record use, and redirects do not count twice", () => {
  const allow = new Set([new URL("index.html", root).pathname]);
  const missing = [];
  for (const path of files) {
    const html = read(path);
    const redirect = /location\.replace\(/.test(html) && !html.includes("bollastudio.goatcounter.com/count");
    if (allow.has(path)) {
      assert.doesNotMatch(html, /bollastudio\.goatcounter\.com\/count/);
      continue;
    }
    if (redirect) {
      assert.match(html, /location\.search/, path);
      assert.doesNotMatch(html, /gc\.zgo\.at\/count\.js/, path);
      continue;
    }
    if (isRetired(html)) {
      assert.doesNotMatch(html, /gc\.zgo\.at\/count\.js/, path);
      continue;
    }
    if (!html.includes("bollastudio.goatcounter.com/count") || !html.includes("skipgc")) missing.push(path);
    if (!html.includes("/bolla-analytics.js")) missing.push(path + " tracker");
    if (html.includes("window.bsTrack=function") && !html.includes("event:true") && !html.includes("event: true")) missing.push(path + " event");
    if (html.includes("'Chat '+q") || html.includes("function play(k){box.innerHTML='';S[k].forEach(add);bsTrack")) missing.push(path + " open-or-title");
  }
  assert.equal(auditedContent.size, 90);
  assert.deepEqual(missing, []);
  const present = new Set(files.map((path) => path.slice(new URL(".", root).pathname.length)));
  assert.deepEqual([...auditedContent].filter((rel) => !present.has(rel)), []);
});

test("campaign usage is attached to the event and the question text is not the title", () => {
  const restaurant = read(new URL("restaurant/en/index.html", root));
  assert.match(restaurant, /var ep=BASE\+sub\+\(tag\?'\?p='\+tag:''\)/);
  assert.match(restaurant, /title:title\|\|sub,event:true/);
  assert.doesNotMatch(restaurant, /bsTrack\([^)]*input\.value/);
  assert.equal((restaurant.match(/path:BASE\+'\/'/g) || []).length, 1);
  assert.match(restaurant, /bsTrack\("\/chat\/" \+ r\.id, "example"\)/);
  const video = read(new URL("video/comunidad-argentina/es/index.html", root));
  assert.match(video, /bsTrack\('\/play','video-play'\)/);
  assert.match(video, /if\(played/);
  assert.doesNotMatch(video, /count\(\{[^}]*reel\.mp4/);
  assert.match(video, /data-keep-query/);
  const legacy = read(new URL("hotel-ch/de/index.html", root));
  assert.match(legacy, /Ein KI-Agent für WhatsApp/);
  assert.match(legacy, /var ep=BASE\+sub\+\(tag\?'\?p='\+tag:''\)/);
  const lagoon = read(new URL("voz/lagoon42/index.html", root));
  assert.match(lagoon, /Demo no disponible/);
  assert.doesNotMatch(lagoon, /agent-id="agent_PENDIENTE"|skipgc|goatcounter/);
  const ambarraVoice = read(new URL("voz/ambarra/index.html", root));
  assert.match(ambarraVoice, /var BASE=['"]\/ambarra\/voice['"]/);
  assert.match(ambarraVoice, /\?p=/);
  const schloss = read(new URL("voz/schloss-wuelflingen/index.html", root));
  assert.match(schloss, /['"]\/schloss-wuelflingen\/voice['"]/);
  assert.match(schloss, /\?p=/);
  const hicar = read(new URL("hicar/index.html", root));
  assert.match(hicar, /if\(track\)bsTrack\('\/scene\/'\+k,'scene'\)/);
  assert.match(hicar, /play\('stock'\)/);
  assert.doesNotMatch(hicar, /play\('stock',1\)/);
  for (const lang of ["en", "de", "es", "it", "fr"]) {
    const page = read(new URL(`concesionarios/${lang}/index.html`, root));
    assert.doesNotMatch(page, /<video\b|src="video\.mp4"|video-play|poster=|\.vtt/);
    assert.match(page, new RegExp(`__concPath\\(raw,"video-${lang}"\\)`));
    assert.match(page, new RegExp(`title:"concesionarios video-${lang}"`));
    assert.match(page, /Marcelo Bolla/);
    assert.match(page, /bollastudio\.com/);
    assert.match(page, /skipgc/);
    assert.doesNotMatch(page, /answers your dealership|atiende la llamada|nimmt die Anrufe|risponde alle chiamate/);
  }
  const dealer = read(new URL("concesionarios/en/index.html", root));
  assert.match(dealer, /id="bolla-p-redirect"/);
  assert.equal(JSON.parse(dealer.match(/var DEST=(\{.*?\});/)[1]).fcad07227666865f, "/hotel-ch/de/");
  assert.match(read(new URL("concesionarios/en/index.html", root)), /An illustrative example of how the assistant replies/);
  const budokan = read(new URL("budokan-zuerich-web/index.html", root));
  assert.match(budokan, /bsTrack\('\/trial\/confirm','trial-confirm'\)/);
  assert.match(budokan, /bsTrack\('\/chat\/'\+i,'script-option'\)/);
  assert.doesNotMatch(budokan, /bsTrack\([^)]*\$\('#fn'\)|bsTrack\([^)]*\$\('#fm'\)/);
});

test("a synthetic counter payload is labeled and this test does not send it", () => {
  const payload = {
    p: "/bolla-metrics-audit/synthetic",
    t: "qa-synthetic",
    e: false,
  };
  assert.match(payload.p, /^\/bolla-metrics-audit\//);
  assert.equal(payload.t, "qa-synthetic");
  assert.equal(payload.e, false);
  assert.equal(process.env.METRICS_SYNTHETIC, undefined);
});
