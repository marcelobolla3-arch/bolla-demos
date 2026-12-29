import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("..", import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), "utf8");

test("logistica public demo is self-contained, branded, and countable", () => {
  const html = read("logistica/index.html");
  assert.match(html, /BOLLA STUDIO/);
  assert.match(html, /noindex/);
  assert.match(html, /skipgc/);
  assert.match(html, /function bollaStore/);
  assert.match(html, /bollastudio\.goatcounter\.com\/count/);
  assert.match(html, /\/bolla-demo-logistica/);
  assert.match(html, /event:true/);
  assert.match(html, /\[\?&\]ref=/);
  assert.match(html, /owner=/);
  assert.match(html, /https:\/\/demo\.bollastudio\.com\/logistica\//);
  assert.match(html, /property="og:url" content="https:\/\/demo\.bollastudio\.com\/logistica\/"/);
  assert.match(html, /property="og:image" content="https:\/\/demo\.bollastudio\.com\/logistica\/og\.jpg"/);
  assert.match(html, /property="og:image:width" content="1200"/);
  assert.match(html, /property="og:image:height" content="630"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /name="twitter:image" content="https:\/\/demo\.bollastudio\.com\/logistica\/og\.jpg"/);
  assert.match(html, /\/logistica\/assets\//);
  assert.match(html, /\/logistica\/scroll-frames\/frame_0001\.webp/);
  assert.doesNotMatch(html, /bolla-logistics\.apps\.grok\.bot/);
  assert.doesNotMatch(html, /BOLLA_STATS_PASSWORD/);
  assert.equal(existsSync(new URL("logistica/og.jpg", root)), true);
  assert.equal(existsSync(new URL("logistica/scroll-frames/frame_0001.webp", root)), true);
  assert.equal(existsSync(new URL("logistica/scroll-frames/frame_0240.webp", root)), true);
  assert.equal(existsSync(new URL("logistica/scroll-frames-m/frame_0001.webp", root)), true);
  assert.equal(existsSync(new URL("logistica/scroll-frames-m/frame_0240.webp", root)), true);
  assert.match(html, /scroll-frames-m\/frame_0001\.webp/);
  assert.match(html, /id="cinema-loader"/);
});

test("logistica source keeps campaign tags, owner skip, and base-prefixed assets", () => {
  const track = read("logistica-src/src/track.js");
  const showcase = read("logistica-src/src/showcase.js");
  const main = read("logistica-src/src/main.js");
  const vite = read("logistica-src/vite.config.js");
  assert.match(vite, /base:\s*"\/logistica\/"/);
  assert.match(track, /query\.get\("ref"\)/);
  assert.match(track, /window\.bsTrack/);
  assert.match(showcase, /import\.meta\.env\.BASE_URL/);
  assert.match(showcase, /scroll-frames-m/);
  assert.match(showcase, /cinemaArmed/);
  assert.match(main, /apiUrl\("lead"\)/);
  assert.doesNotMatch(track, /BOLLA_STATS_PASSWORD/);
  assert.doesNotMatch(main, /fetch\("\/api\/lead"/);
});

test("root robots still allow Meta and WhatsApp preview crawlers", () => {
  const robots = read("robots.txt");
  assert.match(robots, /User-agent: facebookexternalhit\nAllow: \//);
  assert.match(robots, /User-agent: WhatsApp\nAllow: \//);
  assert.match(robots, /User-agent: Facebot\nAllow: \//);
});
