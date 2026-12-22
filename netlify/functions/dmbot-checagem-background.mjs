// Faz a checagem do Direct (ver dmbot-checagem.mjs). Só roda com a chave do agendamento.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";
import { dmVarredura } from "./api.mjs";

export const config = { background: true };

export default async (req) => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  if (!s) return;
  const want = crypto.createHmac("sha256", s.v).update("cron-dmbot-checagem").digest("hex"), got = req.headers.get("x-cron-key") || "";
  if (got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return;
  try { console.log("dmbot checagem", JSON.stringify(await dmVarredura())); } catch (err) { console.error("dmbot checagem", err); }
};
