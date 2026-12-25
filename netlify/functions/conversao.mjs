// Conversão (Bloco 7): a cada 10 minutos, das 08h às 22h em São Paulo, confere pedidos esperando resposta,
// avaliações novas no Google e o próximo e-mail da reativação. Só chama a API se alguma dessas partes estiver ligada
// em Conversão (tudo começa desligado). Nada aqui manda WhatsApp: o WhatsApp é sempre mensagem pronta para a equipe.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "*/10 11-23,0,1 * * *" };

export default async () => {
  const st = getStore({ name: "lnd-sistema", consistency: "strong" });
  const s = await st.get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const c = (await st.get("conv-cfg", { type: "json" })) || {};
  const r = c.reativ || {};
  if (!c.espera?.ligado && !c.reviews?.ligado && !(r.ligado && !r.pausada && r.iniciadaEm)) return new Response("tudo desligado");
  const key = crypto.createHmac("sha256", s.v).update("cron-conversao").digest("hex");
  const res = await fetch(base + "/api/internal/conversao", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await res.text());
};
