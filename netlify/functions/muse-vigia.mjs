// Vigia do Muse: de hora em hora, das 08h às 22h em São Paulo, confere posts que falharam e conexões de rede vencendo
// e manda o aviso para o webhook do Muse. Só faz alguma coisa se o webhook estiver ligado em Painel > Muse.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "40 11-23,0,1 * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-muse-vigia").digest("hex");
  const r = await fetch(base + "/api/internal/muse-vigia", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
