// Confere as assinaturas do Mercado Pago todo dia (10:20 UTC = 07:20 em São Paulo)
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "20 10 * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-assinaturas").digest("hex");
  const r = await fetch(base + "/api/internal/assinaturas", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
