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
    assert.doesNotMatch(html, /Mazzi/i, rel);
    assert.doesNotMatch(html, /book a (call|meeting)|prenota una call|reserva una (llamada|reuni[oó]n)|Termin vereinbaren|buchen Sie einen Termin/i, rel);
  }
});

test("language pages expose WhatsApp, publishing, and reporting simulators", () => {
  for (const lang of ["de", "it", "es"]) {
    const html = read(`marketing-pro/${lang}/index.html`);
    assert.match(html, /id="pack"/, lang);
    assert.match(html, /id="assist"/, lang);
    assert.match(html, /id="publish"/, lang);
    assert.match(html, /id="report"/, lang);
    assert.match(html, /id="chat-input"/, lang);
    assert.match(html, /id="calendar"/, lang);
    assert.match(html, /id="generate"/, lang);
    assert.match(html, /id="schedule"/, lang);
    assert.match(html, /id="report-client"/, lang);
    const pack = JSON.parse(html.match(/<script type="application\/json" id="pack">([\s\S]*?)<\/script>/)[1]);
    assert.equal(pack.prompts.length >= 3, true, `${lang} prompts`);
    assert.equal(pack.clients.length >= 3, true, `${lang} clients`);
    assert.equal(pack.clients.every((c) => c.posts.ig && c.posts.li && c.posts.fb && c.reportWa && c.reportEmail), true, lang);
    assert.equal(typeof pack.replies.quote.a, "string");
    assert.equal(typeof pack.replies.kpi.a, "string");
    assert.equal(typeof pack.replies.urgent.a, "string");
    assert.doesNotMatch(html, /undefined/);
  }
});

test("Swiss German marketing page uses ss, CHF, and no eszett", () => {
  const html = read("marketing-pro/de/index.html");
  const js = read("marketing-pro/assets/app.js");
  const css = read("marketing-pro/assets/app.css");
  assert.equal(html.includes("ß"), false);
  assert.equal(js.includes("ß"), false);
  assert.equal(css.includes("ß"), false);
  assert.match(html, /CHF/);
  assert.match(html, /lang="de-CH"/);
  assert.doesNotMatch(html, /€/);
});

test("Italian and Spanish marketing pages price in euro", () => {
  for (const lang of ["it", "es"]) {
    const html = read(`marketing-pro/${lang}/index.html`);
    assert.match(html, /€|EUR/, lang);
    assert.doesNotMatch(html, /CHF/, lang);
  }
});

test("marketing-pro root is a language selector with direct cold-email links", () => {
  const html = read("marketing-pro/index.html");
  assert.match(html, /href="de\/"/);
  assert.match(html, /href="it\/"/);
  assert.match(html, /href="es\/"/);
  assert.doesNotMatch(html, /location\.replace/);
});
