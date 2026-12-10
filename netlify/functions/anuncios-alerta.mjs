// Alerta de anúncio parado: 3 vezes por dia (12h, 16h e 20h UTC = 9h, 13h e 17h em São Paulo)
// confere as contas e campanhas de anúncio dos clientes e avisa a equipe se algo parou de rodar.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "0 12,16,20 * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-anuncios").digest("hex");
  const r = await fetch(base + "/api/internal/anuncios", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
