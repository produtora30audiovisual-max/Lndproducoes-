// Rotina da manhã: todo dia às 10:30 UTC (07:30 em São Paulo).
// Prazos de edição que passaram (sino), resumo do dia de cada pessoa da equipe (e-mail) e, só se ligados no Painel,
// os avisos para clientes: lembrete de pagamento, lembrete de gravação e pesquisa de satisfação.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "30 10 * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-rotina").digest("hex");
  const r = await fetch(base + "/api/internal/rotina", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
