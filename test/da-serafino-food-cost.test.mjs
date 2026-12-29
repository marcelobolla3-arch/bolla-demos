// Da Serafino food-cost demo was retired: the public URL stays, the calculator does not.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("da-serafino-food-cost public URL stays retired and does not load the calculator", () => {
  const html = read("da-serafino-food-cost/index.html");
  assert.match(html, /<title>Demo non disponibile<\/title>/);
  assert.match(html, /Questa demo non è più accessibile/);
  assert.match(html, /noindex/);
  assert.doesNotMatch(html, /bollastudio\.goatcounter\.com\/count|gc\.zgo\.at\/count\.js|skipgc/);
  assert.doesNotMatch(html, /<script src="app\.js">|calc\.js|data\.js/);
  for (const file of ["app.js", "calc.js", "data.js"]) {
    assert.match(read(`da-serafino-food-cost/${file}`), /Demo non disponibile/);
  }
});
