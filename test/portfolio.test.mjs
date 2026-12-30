import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";

const root = new URL("..", import.meta.url);
const html = readFileSync(new URL("portfolio/index.html", root), "utf8");

test("portfolio hub leads with the four newest demos and keeps the earlier cards", () => {
  const newest = [
    ["/logistica/", "/portfolio/covers/11-logistica-3d.png"],
    ["/inmobiliaria/", "/portfolio/covers/12-inmobiliaria-cimera.png"],
    ["/marketing-pro/es/", "/portfolio/covers/13-marketing-pro.png"],
    ["/beauty-clinic-centro/", "/portfolio/covers/14-beauty-clinic-centro.png"],
  ];
  const grid = html.indexOf('<div class="grid">');
  assert.ok(grid > 0);
  let cursor = grid;
  for (const [href, cover] of newest) {
    const at = html.indexOf(`href="${href}"`, cursor);
    assert.ok(at > cursor, href);
    assert.match(html.slice(at, at + 280), new RegExp(cover.replaceAll("/", "\\/")));
    assert.equal(existsSync(new URL(cover.slice(1), root)), true, cover);
    cursor = at;
  }
  const firstOld = html.indexOf('data-k="p01-cover"');
  assert.ok(firstOld > cursor);
  for (const href of ["/marketing-pro/de/", "/marketing-pro/it/", "/giteinbarca/", "/portfolio/automotive-assistant/", "/portfolio/delivery-whatsapp-flow/"]) {
    assert.match(html, new RegExp(`href="${href}"`));
  }
  assert.equal((html.match(/<article class="pc">/g) || []).length, 14);
  assert.match(html, /Fourteen projects/);
  assert.doesNotMatch(html, /Ten projects/);
  assert.match(html, /data-goatcounter/);
  assert.match(html, /data-k="p13-1"/);
  assert.match(html, /CIMERA Residences/);
});

test("portfolio card describes the official CIMERA demo", () => {
  assert.doesNotMatch(html, /Quartier Brava 30/);
});
