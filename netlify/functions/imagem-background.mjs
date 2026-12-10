// Gera imagens com a API de imagens da OpenAI (ChatGPT) em segundo plano, sem o limite de 10 s.
// Chave: OPENAI_API_KEY (Netlify → Environment variables). Modelo: OPENAI_IMAGE_MODEL (padrão gpt-image-2.5-flare).
// A imagem fica num store separado ("lnd-imagens") para não entrar no backup semanal do sistema.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { background: true };
const store = () => getStore({ name: "lnd-sistema", consistency: "strong" });
const imgs = () => getStore({ name: "lnd-imagens", consistency: "strong" });
const env = k => { try { const v = globalThis.Netlify?.env?.get(k); if (v) return v.trim(); } catch {} return (process.env[k] || "").trim(); };

// Tamanhos recomendados pela OpenAI, usados se o tamanho sob medida for recusado
const FALLBACK = { "1024x1280": "1024x1536", "1008x1792": "1024x1536" };

async function gerar(prompt, size, model) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 240000);
  try {
    const r = await fetch("https://api.openai.com/v1/images/generations", { method: "POST", signal: ctl.signal,
      headers: { authorization: "Bearer " + env("OPENAI_API_KEY"), "content-type": "application/json" },
      body: JSON.stringify({ model, prompt, size, n: 1, quality: env("OPENAI_IMAGE_QUALITY") || "medium", output_format: "jpeg", output_compression: 90 }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error?.message || "erro " + r.status); e.status = r.status; e.code = j.error?.code || ""; throw e; }
    const b64 = j.data?.[0]?.b64_json;
    if (!b64) throw new Error("a OpenAI não devolveu a imagem");
    return b64;
  } finally { clearTimeout(t); }
}

export default async (req) => {
  let jobId = ""; try { jobId = String((await req.json()).jobId || ""); } catch { return; }
  if (!/^[a-z0-9-]{8,64}$/.test(jobId)) return;
  const s = await store().get("secret", { type: "json" }); if (!s) return;
  const want = crypto.createHmac("sha256", s.v).update("img-" + jobId).digest("hex"), got = req.headers.get("x-job-key") || "";
  if (got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return;
  const key = "imgjob/" + jobId, job = await store().get(key, { type: "json" });
  if (!job || job.status !== "pendente") return;
  job.status = "rodando"; await store().setJSON(key, job);
  const model = env("OPENAI_IMAGE_MODEL") || "gpt-image-2.5-flare";
  try {
    let b64;
    try { b64 = await gerar(job.prompt, job.size, model); }
    catch (e) {
      if (FALLBACK[job.size] && e.status === 400 && /size|dimension/i.test(e.message)) { job.size = FALLBACK[job.size]; b64 = await gerar(job.prompt, job.size, model); }
      else throw e;
    }
    const dataKey = Date.now() + "-" + jobId;
    await imgs().set(dataKey, b64);
    Object.assign(job, { status: "ok", dataKey, model });
  } catch (e) {
    Object.assign(job, { status: "erro", error: String(e.message || e).slice(0, 300), code: e.code || "", http: e.status || 0 });
  }
  job.doneAt = Date.now(); delete job.prompt;
  await store().setJSON(key, job);
  // limpeza: imagens com mais de 3 dias saem (as usadas em posts já estão guardadas na Zernio)
  try { const lim = Date.now() - 3 * 864e5; for (const b of (await imgs().list()).blobs) if (+b.key.split("-")[0] < lim) await imgs().delete(b.key); } catch {}
};
