// Automações da LND: de hora em hora, das 8h às 22h em São Paulo (11h às 1h UTC). Cada parte liga e desliga na aba Automações.
// Onboarding (lembrete 48h), aprovação com prazo, renovação, régua de cobrança, avaliação no Google, datas do cliente e o resto das levas.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "23 11-23,0,1 * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-automacoes").digest("hex");
  const r = await fetch(base + "/api/internal/automacoes", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
