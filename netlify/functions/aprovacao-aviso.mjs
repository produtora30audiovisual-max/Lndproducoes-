// Aprovação dos clientes: de hora em hora, das 08:07 às 20:07 em São Paulo (11:07 às 23:07 UTC), manda e-mail ao cliente
// quando tem conteúdo novo esperando o ok dele e um lembrete quando o prazo para sair no horário está chegando.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "7 11-23 * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-aprovacao").digest("hex");
  const r = await fetch(base + "/api/internal/aprovacao", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
