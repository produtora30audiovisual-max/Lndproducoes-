// Prospecção da LND: de hora em hora, das 08:00 às 22:00 de São Paulo, lê a planilha "Prospecção LND"
// e põe as lojas novas na aba Prospecção como "para aprovar". Nada é enviado sem a aprovação do Léo na tela.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "5 11-23,0 * * *" };

export default async () => {
  if (!process.env.PROSPECCAO_PLANILHA_ID) return new Response("planilha não configurada");
  const st = getStore({ name: "lnd-sistema", consistency: "strong" });
  const s = await st.get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-prospeccao-planilha").digest("hex");
  const r = await fetch(base + "/api/internal/prospeccao-planilha", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
