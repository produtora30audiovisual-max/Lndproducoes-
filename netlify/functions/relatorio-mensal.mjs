// Relatório mensal automático: roda de hora em hora nos dias 1 e 2 de cada mês (horário UTC)
// e pede à API para gerar o relatório de mais um cliente a cada chamada.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "15 * 1,2 * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-relatorio").digest("hex");
  for (let i = 0; i < 3; i++) {
    const r = await fetch(base + "/api/internal/relatorio", { method: "POST", headers: { "x-cron-key": key } });
    const j = await r.json().catch(() => ({}));
    if (!j.restante) break;
  }
  return new Response("ok");
};
