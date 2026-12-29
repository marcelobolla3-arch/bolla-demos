import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const roots = ["index.html", "src", "public"];
const hits = [];

function walk(path) {
  const st = statSync(path);
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) walk(join(path, name));
    return;
  }
  if (!/\.(html|js|css|svg|json|txt|md)$/i.test(path)) return;
  const text = readFileSync(path, "utf8");
  if (text.includes("\u00df")) hits.push(path);
}

for (const root of roots) walk(root);

if (hits.length) {
  console.error("Found eszett in:", hits.join(", "));
  process.exit(1);
}

console.log("Swiss German check passed: no eszett characters.");
