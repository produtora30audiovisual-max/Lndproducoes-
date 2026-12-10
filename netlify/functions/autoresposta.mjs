// A cada 30 minutos, das 8h às 21h30 (horário de Brasília): dispara as respostas automáticas de comentários (só clientes com o modo ligado).
// O horário do agendamento é em UTC: 11h–23h30 e 0h–0h30 UTC = 8h–21h30 em Brasília (UTC-3).
// Antes rodava a cada 15 min, 24 h por dia (96 vezes/dia); agora são 28 vezes/dia, o que reduz o gasto de créditos do Netlify.
// Comentários da madrugada continuam valendo (a IA olha as últimas 72 h) e são respondidos na primeira rodada da manhã.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "*/30 0,11-23 * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const clients = (await getStore({ name: "lnd-sistema", consistency: "strong" }).get("clients", { type: "json" })) || [];
  if (!clients.some(c => c.autoReply?.on)) return new Response("nenhum cliente com resposta automática");
  const key = crypto.createHmac("sha256", s.v).update("cron-autoreply-bg").digest("hex");
  await fetch(base + "/.netlify/functions/autoresposta-background", { method: "POST", headers: { "x-cron-key": key } });
  return new Response("ok");
};
