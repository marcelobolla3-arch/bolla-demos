import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("..", import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), "utf8");

test("inmobiliaria-v1 is the lake-tower Cimera demo, public, and countable", () => {
  const html = read("inmobiliaria-v1/index.html");
  assert.match(html, /noindex/);
  assert.match(html, /12 plantas/);
  assert.match(html, /torre junto al lago/);
  assert.doesNotMatch(html, /Quartier Brava 30/);
  assert.match(html, /property="og:url" content="https:\/\/demo\.bollastudio\.com\/inmobiliaria-v1\/"/);
  assert.match(html, /property="og:image" content="https:\/\/demo\.bollastudio\.com\/inmobiliaria-v1\/og\.jpg"/);
  assert.match(html, /property="og:image:width" content="1200"/);
  assert.match(html, /property="og:image:height" content="630"/);
  assert.match(html, /\/bolla-analytics\.js/);
  assert.match(html, /bollastudio\.goatcounter\.com\/count/);
  assert.match(html, /\/bolla-demo-inmobiliaria-v1/);
  assert.match(html, /\/inmobiliaria-v1\/scroll-frames\/frame_0001\.webp/);
  assert.match(html, /\/inmobiliaria-v1\/scroll-frames-m\/frame_0001\.webp/);
  assert.equal(existsSync(new URL("inmobiliaria-v1/og.jpg", root)), true);
  assert.equal(existsSync(new URL("inmobiliaria-v1/scroll-frames/frame_0240.webp", root)), true);
  assert.equal(existsSync(new URL("inmobiliaria-v1/scroll-frames-m/frame_0240.webp", root)), true);
  const current = read("inmobiliaria/index.html");
  assert.match(current, /https:\/\/demo\.bollastudio\.com\/inmobiliaria\//);
  assert.match(current, /12 plantas/);
  assert.doesNotMatch(current, /inmobiliaria-v1/);
  const v2 = read("inmobiliaria-v2/index.html");
  assert.match(v2, /Quartier Brava 30/);
});
