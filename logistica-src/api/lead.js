import { handleLead } from "../server/handlers.mjs";

export default async function handler(req, res) {
  await handleLead(req, res);
}
