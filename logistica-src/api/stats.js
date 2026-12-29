import { handleStats } from "../server/handlers.mjs";

export default async function handler(req, res) {
  await handleStats(req, res);
}
