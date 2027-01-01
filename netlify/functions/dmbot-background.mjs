// Atendente automático do Direct do Instagram: a Zernio chama este endereço a cada mensagem nova (webhook message.received).
// Função em segundo plano: responde 202 na hora (a Zernio pede resposta em até 5 s) e faz o trabalho depois, com folga de tempo.
// A assinatura (X-Zernio-Signature) é conferida antes de qualquer coisa; sem ela nada acontece.
import { dmBotWebhook } from "./api.mjs";

export const config = { background: true };

export default async (req) => {
  if (req.method !== "POST") return;
  const raw = await req.text();
  if (raw.length > 200000) return;
  try {
    const r = await dmBotWebhook(raw, req.headers.get("x-zernio-signature") || req.headers.get("x-late-signature") || "", { "webhook-id": req.headers.get("webhook-id") || "", "webhook-timestamp": req.headers.get("webhook-timestamp") || "", "webhook-signature": req.headers.get("webhook-signature") || "" });
    console.log("dmbot", r);
  } catch (err) { console.error("dmbot", err); }
};
