import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("..", import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), "utf8");

test("inmobiliaria public demo is self-contained, branded, and countable", () => {
  const html = read("inmobiliaria/index.html");
  assert.match(html, /BOLLA STUDIO/);
  assert.match(html, /noindex/);
  assert.match(html, /skipgc/);
  assert.match(html, /function bollaStore/);
  assert.match(html, /bollastudio\.goatcounter\.com\/count/);
  assert.match(html, /\/bolla-demo-inmobiliaria/);
  assert.match(html, /event:true/);
  assert.match(html, /\[\?&\]ref=/);
  assert.match(html, /owner=/);
  assert.match(html, /https:\/\/demo\.bollastudio\.com\/inmobiliaria\//);
  assert.match(html, /property="og:url" content="https:\/\/demo\.bollastudio\.com\/inmobiliaria\/"/);
  assert.match(html, /property="og:image" content="https:\/\/demo\.bollastudio\.com\/inmobiliaria\/og\.jpg"/);
  assert.match(html, /property="og:image:width" content="1200"/);
  assert.match(html, /property="og:image:height" content="630"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /name="twitter:image" content="https:\/\/demo\.bollastudio\.com\/inmobiliaria\/og\.jpg"/);
  assert.match(html, /\/inmobiliaria\/assets\//);
  assert.match(html, /\/inmobiliaria\/scroll-frames\/frame_0001\.webp/);
  assert.match(html, /\/inmobiliaria\/scroll-frames-m\/frame_0001\.webp/);
  assert.match(html, /12 plantas/);
  assert.match(html, /torre junto al lago/);
  assert.doesNotMatch(html, /Quartier Brava 30/);
  assert.doesNotMatch(html, /cimera-residences\.apps\.grok\.bot/);
  assert.doesNotMatch(html, /CIMERA_STATS_PASSWORD/);
  assert.equal(existsSync(new URL("inmobiliaria/og.jpg", root)), true);
  assert.equal(existsSync(new URL("inmobiliaria/scroll-frames/frame_0001.webp", root)), true);
  assert.equal(existsSync(new URL("inmobiliaria/scroll-frames/frame_0240.webp", root)), true);
  assert.equal(existsSync(new URL("inmobiliaria/scroll-frames-m/frame_0001.webp", root)), true);
  assert.equal(existsSync(new URL("inmobiliaria/scroll-frames-m/frame_0240.webp", root)), true);
  assert.equal(existsSync(new URL("inmobiliaria/arch-kit/kf_01_tower.jpg", root)), true);
  assert.equal(existsSync(new URL("inmobiliaria/es/index.html", root)), true);
  assert.equal(existsSync(new URL("inmobiliaria/it/index.html", root)), true);
  assert.equal(existsSync(new URL("inmobiliaria/de/index.html", root)), true);
});

test("inmobiliaria source keeps campaign tags, owner skip, and base-prefixed assets", () => {
  const track = read("inmobiliaria-src/src/track.js");
  const cinema = read("inmobiliaria-src/src/cinema.js");
  const main = read("inmobiliaria-src/src/main.js");
  const i18n = read("inmobiliaria-src/src/i18n.js");
  const floors = read("inmobiliaria-src/src/floors.js");
  const vite = read("inmobiliaria-src/vite.config.js");
  const footer = read("inmobiliaria-src/src/i18n.js");
  assert.match(vite, /base:\s*"\/inmobiliaria\/"/);
  assert.match(track, /query\.get\("ref"\)/);
  assert.match(track, /window\.bsTrack/);
  assert.match(cinema, /import\.meta\.env\.BASE_URL/);
  assert.match(cinema, /syncTouchStill/);
  assert.match(cinema, /cinemaArmed/);
  assert.match(cinema, /createImageBitmap/);
  assert.match(cinema, /if \(touchCinema\) return;/);
  assert.match(cinema, /cinema-wait/);
  assert.match(main, /cimera:scroll-ready/);
  assert.match(read("inmobiliaria/index.html"), /\/inmobiliaria\/scroll-frames-m\/frame_0001\.webp/);
  assert.match(cinema, /if \(touchCinema\) return;/);
  assert.match(main, /api\/lead/);
  assert.match(main, /response\.status !== 404/);
  assert.match(i18n, /\$\{base\}\$\{lang\}\//);
  assert.match(floors, /BASE_URL/);
  assert.match(footer, /No es el sitio oficial de Argencons/);
  assert.doesNotMatch(track, /CIMERA_STATS_PASSWORD/);
  assert.doesNotMatch(main, /fetch\("\/api\/lead"/);
});

test("root robots still allow Meta and WhatsApp preview crawlers", () => {
  const robots = read("robots.txt");
  assert.match(robots, /User-agent: facebookexternalhit\nAllow: \//);
  assert.match(robots, /User-agent: WhatsApp\nAllow: \//);
  assert.match(robots, /User-agent: Facebot\nAllow: \//);
});
