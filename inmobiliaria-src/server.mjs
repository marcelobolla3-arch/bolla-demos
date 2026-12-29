import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { handleApi } from "./server/api.mjs";

const root = join(process.cwd(), "dist");
const port = Number(process.env.PORT) || 4173;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

function fileFor(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const relative = normalize(clean).replace(/^(\.\.[/\\])+/, "");
  const candidate = join(root, relative);
  if (!candidate.startsWith(root)) return null;
  if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  return join(root, "index.html");
}

createServer(async (req, res) => {
  if (await handleApi(req, res)) return;
  const file = fileFor(req.url || "/");
  if (!file || !existsSync(file)) {
    res.statusCode = 404;
    res.end("Not found");
    return;
  }
  res.statusCode = 200;
  res.setHeader("content-type", types[extname(file)] || "application/octet-stream");
  if (file.includes(`${join("dist", "scroll-frames")}`) || file.includes("/scroll-frames/")) {
    res.setHeader("cache-control", "public, max-age=31536000, immutable");
  }
  createReadStream(file).pipe(res);
}).listen(port, "0.0.0.0", () => {
  console.log(`cimera listening on ${port}`);
});
