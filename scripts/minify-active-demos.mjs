/**
 * Minify custom frontend JS for the active client demos served by GitHub Pages.
 *
 * Readable originals live in git history (commit before this minify). This repo
 * publishes every committed file (`.nojekyll`), so unminified copies are not
 * kept next to the public demo URLs.
 *
 * Usage (from repo root):
 *   npm install --no-save terser@5
 *   node scripts/minify-active-demos.mjs
 *
 * Vendor bundles (for example beauty-clinic-centro/vendor/) are left unchanged.
 * Top-level names are preserved so classic script tags can share globals.
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { minify } from "terser";

const root = new URL("..", import.meta.url).pathname;

const HTML_FILES = [
  "beauty-clinic-centro/index.html",
  "beauty-clinic-centro/guida.html",
  "ambarra/index.html",
  "voz/ambarra/index.html",
  "voz/ambara-creacion/index.html",
  "voz/schloss-wuelflingen/index.html",
  "zahnarzt-frank/index.html",
  "zahnarzt-frank/anleitung.html",
  "zahnarzt-frank/guida.html",
];

const JS_DIRS = ["beauty-clinic-centro", "zahnarzt-frank"];

const RESERVED = [
  "BASE",
  "PREFIX",
  "bollaStore",
  "bollaCookie",
  "bsTrack",
  "bsMakeCore",
  "goatcounter",
];

const terserOptions = {
  ecma: 2020,
  module: false,
  compress: {
    passes: 2,
    drop_console: false,
    drop_debugger: true,
    // Keep true/false and GoatCounter BASE names so existing inventory/tests
    // can still read visit paths and event:true markers from the published files.
    booleans: false,
    reduce_vars: false,
    collapse_vars: false,
  },
  mangle: {
    toplevel: false,
    reserved: RESERVED,
  },
  format: {
    comments: false,
    ascii_only: false,
    quote_style: 3,
  },
  keep_fnames: true,
  sourceMap: false,
};

function walkJs(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) {
      if (name === "vendor" || name === "test" || name === "shots" || name === "img") continue;
      walkJs(path, out);
    } else if (name.endsWith(".js")) {
      out.push(path);
    }
  }
  return out;
}

async function minifyCode(code, filename) {
  const result = await minify(code, { ...terserOptions, sourceMap: false });
  if (!result.code && code.trim()) {
    throw new Error(`terser produced empty output for ${filename}`);
  }
  return result.code || "";
}

async function minifyJsFile(path) {
  const before = readFileSync(path, "utf8");
  const after = await minifyCode(before, relative(root, path));
  writeFileSync(path, after.endsWith("\n") ? after : after + "\n");
  return { file: relative(root, path), before: before.length, after: after.length };
}

async function minifyHtmlFile(rel) {
  const path = join(root, rel);
  const html = readFileSync(path, "utf8");
  const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi;
  let out = "";
  let last = 0;
  let match;
  let count = 0;
  while ((match = re.exec(html))) {
    const attrs = match[1] || "";
    const body = match[2];
    out += html.slice(last, match.index);
    if (/\bsrc\s*=/.test(attrs) || /type\s*=\s*["']application\/(?:ld\+)?json["']/.test(attrs) || !body.trim()) {
      out += match[0];
    } else {
      const min = await minifyCode(body, `${rel}#inline-${count}`);
      out += `<script${attrs}>${min}</script>`;
      count += 1;
    }
    last = match.index + match[0].length;
  }
  out += html.slice(last);
  writeFileSync(path, out);
  return { file: rel, inline: count, before: html.length, after: out.length };
}

const reports = [];
for (const dir of JS_DIRS) {
  for (const file of walkJs(join(root, dir))) {
    reports.push(await minifyJsFile(file));
  }
}
for (const rel of HTML_FILES) {
  reports.push(await minifyHtmlFile(rel));
}
for (const row of reports) {
  console.log(JSON.stringify(row));
}
