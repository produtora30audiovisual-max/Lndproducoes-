// Pedidos de gravação: a cada 15 minutos (das 8h às 22h em São Paulo) passa o chamado sem resposta no prazo para o próximo
// parceiro livre da região, e confere se algum pedido do cliente está há 24h sem parceiro (aviso no sino, 1 por pedido).
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "*/15 11-23,0-1 * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-pedidos").digest("hex");
  const r = await fetch(base + "/api/internal/pedidos", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
