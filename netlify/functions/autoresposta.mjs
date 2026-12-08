// A cada 15 minutos: dispara as respostas automáticas de comentários (só clientes com o modo ligado).
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "*/15 * * * *" };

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
