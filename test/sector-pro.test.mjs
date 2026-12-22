import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("..", import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), "utf8");

const routes = [
  "charter-pro/index.html",
  "charter-pro/de/index.html",
  "charter-pro/it/index.html",
  "charter-pro/es/index.html",
  "auto-pro/index.html",
  "auto-pro/de/index.html",
  "auto-pro/it/index.html",
  "auto-pro/es/index.html",
  "dental-pro/index.html",
  "dental-pro/de/index.html",
  "dental-pro/it/index.html",
  "dental-pro/es/index.html",
];

test("the 12 sector-pro entrypoints exist and stay fictional", () => {
  for (const rel of routes) {
    const html = read(rel);
    assert.match(html, /bollastudio\.com/, rel);
    assert.match(html, /Bolla Studio/, rel);
    assert.match(html, /skipgc/, rel);
    assert.match(html, /function bollaStore/, rel);
    assert.doesNotMatch(html, /Mazzi/i, rel);
  }
});

test("language pages expose a live calculator and assistant prompts", () => {
  for (const slug of ["charter-pro", "auto-pro", "dental-pro"]) {
    for (const lang of ["de", "it", "es"]) {
      const html = read(`${slug}/${lang}/index.html`);
      assert.match(html, /id="pack"/, `${slug}/${lang}`);
      assert.match(html, /id="calculator"/, `${slug}/${lang}`);
      assert.match(html, /id="chips"/, `${slug}/${lang}`);
      const pack = JSON.parse(html.match(/<script type="application\/json" id="pack">([\s\S]*?)<\/script>/)[1]);
      assert.equal(pack.prompts.length >= 4, true, `${slug}/${lang} prompts`);
      if (slug === "charter-pro") assert.equal(pack.boats.length >= 6, true);
      if (slug === "auto-pro") {
        assert.equal(pack.cars.length >= 6, true);
        assert.equal(pack.cars.some((car) => car.stock === "new"), true);
        assert.equal(pack.cars.some((car) => car.stock === "used"), true);
        assert.equal(pack.cars.every((car) => car.engine && car.power && car.gear), true);
        assert.match(html, /id="tradeCond"/);
        assert.match(html, /id="customBrand"/);
        assert.match(html, /id="warranty"/);
      }
      if (slug === "dental-pro") {
        assert.equal(pack.treatments.length >= 6, true);
        assert.equal(pack.treatments.every((tr) => tr.material), true);
        assert.equal(pack.dentalExtras.length >= 3, true);
      }
      if (slug === "charter-pro") {
        assert.equal(pack.boats.every((boat) => boat.engines && boat.cabins && boat.fuelLh), true);
        assert.equal(pack.extras.some((ex) => ex.id === "hostess"), true);
        assert.match(html, /id="custom-quote"/);
      }
      if (slug === "charter-pro") {
        assert.equal(typeof pack.t.extras.seabob, "string");
        assert.doesNotMatch(html, /undefined/);
      }
    }
  }
});

test("Swiss German pages use ss, CHF, and no eszett", () => {
  for (const slug of ["charter-pro", "auto-pro", "dental-pro"]) {
    const html = read(`${slug}/de/index.html`);
    assert.equal(html.includes("ß"), false, slug);
    assert.match(html, /CHF/, slug);
    assert.match(html, /lang="de-CH"/, slug);
    assert.doesNotMatch(html, /€/, slug);
  }
});

test("Italian and Spanish pages price in euro", () => {
  for (const slug of ["charter-pro", "auto-pro", "dental-pro"]) {
    for (const lang of ["it", "es"]) {
      const html = read(`${slug}/${lang}/index.html`);
      assert.match(html, /€|EUR/, `${slug}/${lang}`);
      assert.doesNotMatch(html, /CHF/, `${slug}/${lang}`);
    }
  }
});

test("root pages are language selectors with direct cold-email links", () => {
  for (const slug of ["charter-pro", "auto-pro", "dental-pro"]) {
    const html = read(`${slug}/index.html`);
    assert.match(html, /href="de\/"/);
    assert.match(html, /href="it\/"/);
    assert.match(html, /href="es\/"/);
    assert.doesNotMatch(html, /location\.replace/);
  }
});
