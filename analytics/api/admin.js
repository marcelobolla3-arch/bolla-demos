import { list, get } from "@vercel/blob";
import { tokenOk } from "../lib/auth.js";
import { send } from "../lib/http.js";
import { deleteTestVisits, kindOf, upsertVisit } from "../lib/store.js";

// Token-only maintenance: POST ?action=delete-test&prefix=... or POST ?action=import-blob
// import-blob copies the old Vercel Blob visits (read-only) into Postgres; it never deletes blobs.
export default async function handler(req, res) {
  if (!tokenOk(req)) { send(res, 401, { error: "auth" }); return; }
  if (req.method !== "POST") { send(res, 405, { error: "method" }); return; }
  const url = new URL(req.url, "http://localhost");
  const action = url.searchParams.get("action");
  try {
    if (action === "delete-test") {
      const prefix = (url.searchParams.get("prefix") || "").replace(/[^a-zA-Z0-9_-]/g, "");
      if (prefix.length < 6) { send(res, 400, { error: "prefix" }); return; }
      send(res, 200, { deleted: await deleteTestVisits(prefix) });
      return;
    }
    if (action === "import-blob") {
      const blobs = [];
      let cursor;
      do {
        const page = await list({ prefix: "visits/", cursor, limit: 1000 });
        blobs.push(...(page.blobs || []));
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
      let imported = 0;
      let failed = 0;
      for (const blob of blobs) {
        try {
          const result = await get(blob.pathname, { access: "private", useCache: false });
          if (!result || result.statusCode !== 200 || !result.stream) { failed += 1; continue; }
          const visit = JSON.parse(await new Response(result.stream).text());
          visit.kind = kindOf(visit);
          visit.origin = "blob";
          visit.events = 0;
          await upsertVisit(visit);
          imported += 1;
        } catch {
          failed += 1;
        }
      }
      send(res, 200, { found: blobs.length, imported, failed });
      return;
    }
    send(res, 400, { error: "action" });
  } catch (error) {
    send(res, 500, { error: "admin", message: String(error && error.message || error).slice(0, 200) });
  }
}
