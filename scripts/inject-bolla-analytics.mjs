#!/usr/bin/env node
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const TAG = '<script src="/bolla-analytics.js" defer></script>';
const SKIP = new Set([".git", "node_modules", "inmobiliaria-src", "logistica-src", "analytics", "test"]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name) || name.startsWith(".")) continue;
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) walk(path, out);
    else if (name.endsWith(".html")) out.push(path);
  }
  return out;
}

function inject(html) {
  if (html.includes("/bolla-analytics.js")) return html;
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, TAG + "</body>");
  if (/<\/html>/i.test(html)) return html.replace(/<\/html>/i, TAG + "</html>");
  return html + TAG;
}

const files = walk(root);
let changed = 0;
for (const file of files) {
  const before = readFileSync(file, "utf8");
  const after = inject(before);
  if (after !== before) {
    writeFileSync(file, after);
    changed += 1;
  }
}
console.log(`injected ${changed} of ${files.length} html files`);
for (const file of files) {
  const html = readFileSync(file, "utf8");
  if (!html.includes("/bolla-analytics.js")) {
    console.error("missing tracker:", relative(root, file));
    process.exitCode = 1;
  }
}
