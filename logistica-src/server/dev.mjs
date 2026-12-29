import { createServer as createHttpServer } from "node:http";
import { createServer as createViteServer } from "vite";
import { handleLead, handleStats, handleTrack } from "./handlers.mjs";

const port = Number(process.env.PORT || 4173);

const vite = await createViteServer({
  server: { middlewareMode: true, host: "127.0.0.1" },
  appType: "spa",
});

const server = createHttpServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://local");
    if (url.pathname === "/api/track") return handleTrack(req, res);
    if (url.pathname === "/api/lead") return handleLead(req, res);
    if (url.pathname === "/stats") return handleStats(req, res);
    vite.middlewares(req, res, () => {
      res.statusCode = 404;
      res.end("Not found");
    });
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.end("Server error");
    }
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`bolla dev http://127.0.0.1:${port}`);
});
