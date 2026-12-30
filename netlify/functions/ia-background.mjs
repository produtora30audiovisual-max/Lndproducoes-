// Textos longos da IA (ex.: carrossel) em segundo plano, sem o limite de 10 s.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { background: true };
const store = () => getStore({ name: "lnd-sistema", consistency: "strong" });


async function call(model, content, maxTokens) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 90000);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: ctl.signal,
      headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: maxTokens, system: contextoSP(), messages: [{ role: "user", content }] }) });
    const j = JSON.parse(await r.text());
    if (!r.ok) throw new Error(j.error?.message || "erro " + r.status);
    const text = (j.content || []).filter(x => x.type === "text").map(x => x.text).join("").trim();
    if (!text) throw new Error("resposta vazia (" + (j.stop_reason || "?") + ")");
    return text;
  } finally { clearTimeout(t); }
}

export default async (req) => {
  let jobId = ""; try { jobId = String((await req.json()).jobId || ""); } catch { return; }
  if (!/^[a-z0-9-]{8,64}$/.test(jobId)) return;
  const s = await store().get("secret", { type: "json" }); if (!s) return;
  const want = crypto.createHmac("sha256", s.v).update("ia-" + jobId).digest("hex"), got = req.headers.get("x-job-key") || "";
  if (got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return;
  const key = "iajob/" + jobId, job = await store().get(key, { type: "json" });
  if (!job || job.status !== "pendente") return;
  job.status = "rodando"; await store().setJSON(key, job);
  let last = "";
  const tries = [];
  for (const model of job.models || []) {
    if (job.content) tries.push([model, job.content]);
    if (job.prompt) tries.push([model, [{ type: "text", text: job.prompt }]]);
  }
  for (const [model, content] of tries) {
    try { job.text = await call(model, content, job.maxTokens || 1600); job.status = "ok"; job.model = model; break; }
    catch (e) { last = String(e.message || e); }
  }
  if (job.status !== "ok") { job.status = "erro"; job.error = last.slice(0, 300); }
  // o pedido fica guardado quando a IA falha (ou quando a resposta pode vir fora do formato): é o que vai para o Muse no Plano B
  job.doneAt = Date.now(); if (job.status === "ok" && !["versoes", "pautas", "carrossel"].includes(job.kind)) delete job.prompt; delete job.content;
  await store().setJSON(key, job);
};
// Hora local injetada no prompt de todos os agentes (o servidor roda em UTC): sem isso a saudacao erra o periodo.
function contextoSP() {
  const agora = new Date();
  const tz = "America/Sao_Paulo";
  const dataHora = new Intl.DateTimeFormat("pt-BR", { timeZone: tz, dateStyle: "full", timeStyle: "medium" }).format(agora);
  const hora = Number(new Intl.DateTimeFormat("pt-BR", { timeZone: tz, hour: "2-digit", hourCycle: "h23" }).format(agora));
  const periodo = hora >= 5 && hora < 12 ? "manha" : hora >= 12 && hora < 18 ? "tarde" : hora >= 18 ? "noite" : "madrugada";
  const saudacao = periodo === "manha" ? "bom dia" : periodo === "tarde" ? "boa tarde" : "boa noite";
  return "Contexto temporal obrigatorio: agora e " + dataHora + " no fuso America/Sao_Paulo, periodo: " + periodo + ". Ao saudar alguem, use \"" + saudacao + "\" (bom dia das 5h as 11h59, boa tarde das 12h as 17h59, boa noite das 18h as 4h59) e nunca deduza o horario de outra fonte. Se a tarefa nao envolve saudacao nem datas, ignore este contexto e nao o mencione.";
}
