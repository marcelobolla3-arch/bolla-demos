import { clearCookie } from "../lib/auth.js";
import { send } from "../lib/http.js";

export default async function handler(req, res) {
  send(res, 200, { ok: true }, { "Set-Cookie": clearCookie() });
}
