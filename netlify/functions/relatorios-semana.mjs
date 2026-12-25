// Atualização de segunda: refaz a análise dos últimos 30 dias (Meu plano e Resultados) e
// "O que os melhores vídeos têm em comum" de cada cliente ativo. Roda de hora em hora das 9h às 12h em São Paulo, só às segundas.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "5 12-15 * * 1" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-relatorios-semana").digest("hex");
  for (let i = 0; i < 3; i++) {
    const r = await fetch(base + "/api/internal/relatorios-semana", { method: "POST", headers: { "x-cron-key": key } });
    const j = await r.json().catch(() => ({}));
    if (!j.restante) break;
  }
  return new Response("ok");
};
