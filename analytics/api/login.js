import { passwordOk, sessionCookie, signSession } from "../lib/auth.js";
import { readBody, send } from "../lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    send(res, 405, { error: "method" });
    return;
  }
  const body = await readBody(req);
  if (!passwordOk(body && body.password)) {
    send(res, 401, { error: "password" });
    return;
  }
  send(res, 200, { ok: true }, { "Set-Cookie": sessionCookie(signSession()) });
}
