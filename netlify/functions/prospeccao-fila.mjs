// Prospecção por e-mail (só da LND): de segunda a sexta, das 09:00 às 18:00 de São Paulo (12:00 a 20:50 UTC),
// a cada 10 minutos tenta mandar UM e-mail da fila, respeitando o limite do dia e o intervalo entre envios.
// Só chama a API se o canal de e-mail estiver ligado, sem pausa, e houver alguém aguardando.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "*/10 12-20 * * 1-5" };

export default async () => {
  const st = getStore({ name: "lnd-sistema", consistency: "strong" });
  const s = await st.get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const cfg = (await st.get("prosp-cfg", { type: "json" })) || {};
  if (cfg.em?.ligado === false || cfg.em?.pausado) return new Response("e-mail desligado ou pausado");
  const config = m => /not authorized to send|api key is invalid|invalid api key|domain is not verified|verify a domain|restricted_api_key|missing api key/i.test(String(m || ""));
  const fila = ((await st.get("prosp", { type: "json" })) || []).some(x => x.em?.status === "aguardando" || (x.em?.status === "descartado" && config(x.em.erro)));
  if (!fila) return new Response("fila vazia");
  const key = crypto.createHmac("sha256", s.v).update("cron-prospeccao").digest("hex");
  const r = await fetch(base + "/api/internal/prospeccao", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
