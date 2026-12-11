// Fila de posts: todo dia às 12:10 UTC (09:10 em São Paulo) confere se algum cliente que publica
// ficou sem posts agendados para os próximos dias e avisa a equipe no sino (e por e-mail). No máximo 1 aviso por cliente por dia.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "10 12 * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-fila").digest("hex");
  const r = await fetch(base + "/api/internal/fila", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
