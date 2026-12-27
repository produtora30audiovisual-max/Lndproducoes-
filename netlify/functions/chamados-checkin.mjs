// Rede de Parceiros: a cada 5 minutos (das 7h às 22h em São Paulo) confere o check-in de chegada. Sem check-in 15 minutos depois
// do horário da gravação, alerta o admin e chama o reserva na hora (Léo, 27/12/2026). Também passa chamado vencido para o próximo.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "*/5 10-23,0-1 * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-checkin").digest("hex");
  const r = await fetch(base + "/api/internal/checkin", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
