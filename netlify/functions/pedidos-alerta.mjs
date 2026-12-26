// Pedidos de gravação: de hora em hora (das 8h às 22h em São Paulo) confere se algum pedido do cliente está há 24h
// sem parceiro e avisa o administrador no sino (1 aviso por pedido). Não manda nada para o cliente nem para o parceiro.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "20 11-23,0-1 * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-pedidos").digest("hex");
  const r = await fetch(base + "/api/internal/pedidos", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
