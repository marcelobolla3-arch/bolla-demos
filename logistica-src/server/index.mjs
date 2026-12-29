import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleLead, handleStats, handleTrack } from "./handlers.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const port = Number(process.env.PORT || 4173);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

function safeFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const resolved = path.normalize(path.join(dist, decoded));
  if (!resolved.startsWith(dist)) return null;
  return resolved;
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://local");
    if (url.pathname === "/api/track") return handleTrack(req, res);
    if (url.pathname === "/api/lead") return handleLead(req, res);
    if (url.pathname === "/stats") {
      return handleStats(req, res);
    }

    let file = safeFile(url.pathname === "/" ? "/index.html" : url.pathname);
    if (file && existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!file || !existsSync(file) || !statSync(file).isFile()) {
      if (path.extname(url.pathname)) {
        res.statusCode = 404;
        res.end("Not found");
        return;
      }
      file = path.join(dist, "index.html");
    }
    res.statusCode = 200;
    res.setHeader("Content-Type", types[path.extname(file)] || "application/octet-stream");
    const ext = path.extname(file);
    if (url.pathname.startsWith("/scroll-frames/") || url.pathname.startsWith("/assets/")) {
      res.setHeader("Cache-Control", "public, max-age=604800, stale-while-revalidate=86400");
    } else if (ext === ".html") {
      res.setHeader("Cache-Control", "no-cache");
    }
    createReadStream(file).pipe(res);
  } catch (error) {
    res.statusCode = 500;
    res.end("Server error");
    console.error(error);
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`bolla server http://127.0.0.1:${port}`);
});
