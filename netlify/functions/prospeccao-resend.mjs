// Webhook da Resend para a prospecção por e-mail: bounce permanente, spam e respostas (se o subdomínio receber e-mail).
// A assinatura (Svix, segredo RESEND_WEBHOOK_SECRET) é conferida antes de qualquer coisa; sem ela nada acontece.
import { prospResendWebhook } from "./api.mjs";

export default async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const raw = await req.text();
  if (raw.length > 300000) return new Response("grande demais", { status: 413 });
  try {
    const r = await prospResendWebhook(raw, k => req.headers.get(k) || "");
    console.log("prospeccao-resend", r);
    return new Response(r === "assinatura inválida" ? "assinatura inválida" : "ok", { status: r === "assinatura inválida" ? 401 : 200 });
  } catch (err) { console.error("prospeccao-resend", err); return new Response("erro", { status: 500 }); }
};
