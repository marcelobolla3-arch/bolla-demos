import { handleTrack } from "../server/handlers.mjs";

export default async function handler(req, res) {
  await handleTrack(req, res);
}
