/**
 * Build the real-estate prospecting demo into /inmobiliaria for GitHub Pages.
 *
 * Usage (from repo root):
 *   node scripts/build-inmobiliaria.mjs
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "inmobiliaria-src");
const dist = join(src, "dist");
const out = join(root, "inmobiliaria");

const install = spawnSync("npm", ["install"], { cwd: src, stdio: "inherit" });
if (install.status !== 0) process.exit(install.status ?? 1);

const build = spawnSync("npx", ["vite", "build"], { cwd: src, stdio: "inherit" });
if (build.status !== 0) process.exit(build.status ?? 1);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(dist, out, { recursive: true });
cpSync(join(src, "public", "og.jpg"), join(out, "og.jpg"));
for (const lang of ["es", "it", "de"]) {
  mkdirSync(join(out, lang), { recursive: true });
  cpSync(join(out, "index.html"), join(out, lang, "index.html"));
}
const robots = `# Preview crawlers may read this demo. Search indexing stays off via noindex.
User-agent: facebookexternalhit
Allow: /

User-agent: Facebot
Allow: /

User-agent: WhatsApp
Allow: /

User-agent: Twitterbot
Allow: /

User-agent: LinkedInBot
Allow: /

User-agent: *
Disallow: /
`;
writeFileSync(join(out, "robots.txt"), robots);
console.log("built inmobiliaria/");
