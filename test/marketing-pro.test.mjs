import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("..", import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), "utf8");

const routes = [
  "marketing-pro/index.html",
  "marketing-pro/de/index.html",
  "marketing-pro/it/index.html",
  "marketing-pro/es/index.html",
];

test("marketing-pro entrypoints exist, stay fictional, and link Bolla Studio", () => {
  for (const rel of routes) {
    const html = read(rel);
    assert.match(html, /bollastudio\.com/, rel);
    assert.match(html, /linkedin\.com\/in\/marcelo-bolla-ai/, rel);
    assert.match(html, /Bolla Studio/, rel);
    assert.match(html, /skipgc/, rel);
    assert.match(html, /function bollaStore/, rel);
    assert.match(html, /owner=/, rel);
    assert.doesNotMatch(html, /Mazzi/i, rel);
    assert.doesNotMatch(html, /book a (call|meeting)|prenota una call|reserva una (llamada|reuni[oó]n)|Termin vereinbaren|buchen Sie einen Termin/i, rel);
  }
});

test("language pages expose the connected agency modules", () => {
  for (const lang of ["de", "it", "es"]) {
    const html = read(`marketing-pro/${lang}/index.html`);
    for (const id of ["pack", "assist", "publish", "report", "chat-input", "calendar", "generate", "schedule", "report-client", "pipeline", "approvals", "studio", "onboarding", "hours", "tasks", "noteBtn"]) {
      assert.match(html, new RegExp(`id="${id}"`), `${lang} ${id}`);
    }
    const pack = JSON.parse(html.match(/<script type="application\/json" id="pack">([\s\S]*?)<\/script>/)[1]);
    assert.equal(pack.prompts.length >= 3, true, `${lang} prompts`);
    assert.equal(pack.clients.length >= 3, true, `${lang} clients`);
    assert.equal(pack.clients.every((c) => c.posts.ig && c.posts.li && c.posts.fb && c.reportWa && c.reportEmail && c.tone && c.colors.length >= 3 && c.onboarding.length >= 3), true, lang);
    assert.equal(typeof pack.replies.quote.a, "string");
    assert.equal(pack.seed.leads.length >= 2, true);
    assert.equal(pack.seed.prospects.length >= 2, true);
    assert.equal(pack.clients.every((c) => c.mark && c.tone && c.fonts), true, lang);
    assert.equal(pack.seed.creatives.some((item) => item.video), true, lang);
    assert.match(html, /moda-ia|app\.js/);
    assert.doesNotMatch(html, /undefined/);
    assert.match(html, /data-keep-query/);
    assert.doesNotMatch(html, /€\s?\d|CHF\s?\d|\d[\d'.]*\s?(€|CHF)/);
  }
});

test("Swiss German marketing page uses ss, de-CH, and no eszett", () => {
  const html = read("marketing-pro/de/index.html");
  const js = read("marketing-pro/assets/app.js");
  const css = read("marketing-pro/assets/app.css");
  assert.equal(html.includes("ß"), false);
  assert.equal(js.includes("ß"), false);
  assert.equal(css.includes("ß"), false);
  assert.match(html, /lang="de-CH"/);
  assert.doesNotMatch(html, /€/);
  assert.match(js, /moda-ia/);
});

test("Italian and Spanish pages link the matching fashion gallery and avoid CHF", () => {
  for (const lang of ["it", "es"]) {
    const html = read(`marketing-pro/${lang}/index.html`);
    const js = read("marketing-pro/assets/app.js");
    assert.match(js, /bollastudio\.com\/" \+ pack\.lang \+ "\/moda-ia/);
    assert.doesNotMatch(html, /CHF/, lang);
    assert.match(html, new RegExp(`lang="${lang}"`));
  }
});

test("language pages publish localized Open Graph and Twitter previews", () => {
  const image = "https://demo.bollastudio.com/marketing-pro/og.jpg";
  const expected = {
    de: {
      title: "Marketing Demo · Agentur-Dashboard · BOLLA STUDIO",
      url: "https://demo.bollastudio.com/marketing-pro/de/",
    },
    it: {
      title: "Demo marketing · dashboard agenzia · BOLLA STUDIO",
      url: "https://demo.bollastudio.com/marketing-pro/it/",
    },
    es: {
      title: "Demo marketing · panel de agencia · BOLLA STUDIO",
      url: "https://demo.bollastudio.com/marketing-pro/es/",
    },
  };
  for (const [lang, meta] of Object.entries(expected)) {
    const html = read(`marketing-pro/${lang}/index.html`);
    assert.match(html, new RegExp(`property="og:title" content="${meta.title}"`));
    assert.match(html, /property="og:description" content="[^"]+"/);
    assert.match(html, new RegExp(`property="og:url" content="${meta.url}"`));
    assert.match(html, new RegExp(`property="og:image" content="${image}"`));
    assert.match(html, /property="og:image:width" content="1200"/);
    assert.match(html, /property="og:image:height" content="630"/);
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
    assert.match(html, new RegExp(`name="twitter:title" content="${meta.title}"`));
    assert.match(html, new RegExp(`name="twitter:image" content="${image}"`));
    assert.doesNotMatch(html, /ß/);
  }
  const robots = read("robots.txt");
  assert.match(robots, /User-agent: LinkedInBot\nAllow: \//);
  assert.match(robots, /User-agent: facebookexternalhit\nAllow: \//);
});

test("marketing-pro root is a language selector with direct cold-email links", () => {
  const html = read("marketing-pro/index.html");
  assert.match(html, /href="de\/"/);
  assert.match(html, /href="it\/"/);
  assert.match(html, /href="es\/"/);
  assert.doesNotMatch(html, /location\.replace/);
});
