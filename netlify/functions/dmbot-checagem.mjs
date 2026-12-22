// A cada 2 minutos: reserva do aviso da Zernio. Confere as conversas do Direct dos clientes com o atendente ligado
// e responde as que ficaram sem resposta. Só chama a função em segundo plano se algum cliente estiver com o atendente ligado.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "*/2 * * * *" };

export default async () => {
  const st = getStore({ name: "lnd-sistema", consistency: "strong" });
  const s = await st.get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const clients = (await st.get("clients", { type: "json" })) || [];
  let algum = false;
  for (const c of clients) if (c.zernioProfileId && (await st.get("dmbot/" + c.id, { type: "json" }))?.on) { algum = true; break; }
  if (!algum) return new Response("nenhum atendente ligado");
  const key = crypto.createHmac("sha256", s.v).update("cron-dmbot-checagem").digest("hex");
  await fetch(base + "/.netlify/functions/dmbot-checagem-background", { method: "POST", headers: { "x-cron-key": key } });
  return new Response("ok");
};
