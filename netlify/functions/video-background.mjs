// Análise de vídeo com o Gemini (Google) em segundo plano, sem o limite de 10 s.
// O Gemini só assiste vídeos: revisa o vídeo antes de publicar e mostra o que os melhores vídeos têm em comum.
// Chave: GEMINI_API_KEY (Netlify → Environment variables). Modelo: GEMINI_MODEL (padrão gemini-3.8-flash).
// O vídeo é enviado para a Files API do Google só durante a análise e apagado logo depois.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { background: true };
const store = () => getStore({ name: "lnd-sistema", consistency: "strong" });
const env = k => { try { const v = globalThis.Netlify?.env?.get(k); if (v) return v.trim(); } catch {} return (process.env[k] || "").trim(); };
const G = "https://generativelanguage.googleapis.com";
const MAX_BYTES = 200 * 1024 * 1024;  // vídeos maiores que 200 MB não são analisados
const MAX_SEG = 180;                  // analisa no máximo os 3 primeiros minutos de cada vídeo
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
const oops = (msg, extra = {}) => Object.assign(new Error(msg), extra);

async function gErr(r, etapa) {
  const j = await r.json().catch(() => ({}));
  return oops(String(j.error?.message || "erro " + r.status).slice(0, 300), { http: r.status, code: String(j.error?.status || ""), etapa });
}

async function baixar(url) {
  if (!/^https:\/\//i.test(url)) throw oops("Endereço do vídeo inválido.", { etapa: "download" });
  const r = await fetch(url, { signal: AbortSignal.timeout(180000) });
  if (!r.ok) throw oops("Não consegui baixar o vídeo (erro " + r.status + ").", { etapa: "download" });
  if ((+r.headers.get("content-length") || 0) > MAX_BYTES) throw oops("Vídeo grande demais (mais de 200 MB).", { etapa: "download" });
  const parts = []; let n = 0;
  for await (const c of r.body) { n += c.length; if (n > MAX_BYTES) throw oops("Vídeo grande demais (mais de 200 MB).", { etapa: "download" }); parts.push(c); }
  let mime = (r.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!/^video\//.test(mime)) mime = /\.mov(\?|$)/i.test(url) ? "video/quicktime" : "video/mp4";
  return { buf: Buffer.concat(parts), mime };
}

async function subir(buf, mime, nome) {
  const key = env("GEMINI_API_KEY");
  const r1 = await fetch(G + "/upload/v1beta/files", { method: "POST",
    headers: { "x-goog-api-key": key, "X-Goog-Upload-Protocol": "resumable", "X-Goog-Upload-Command": "start",
      "X-Goog-Upload-Header-Content-Length": String(buf.length), "X-Goog-Upload-Header-Content-Type": mime, "Content-Type": "application/json" },
    body: JSON.stringify({ file: { display_name: nome } }) });
  if (!r1.ok) throw await gErr(r1, "upload");
  const up = r1.headers.get("x-goog-upload-url");
  if (!up) throw oops("O Google não devolveu o endereço de envio.", { etapa: "upload" });
  const r2 = await fetch(up, { method: "POST", headers: { "X-Goog-Upload-Offset": "0", "X-Goog-Upload-Command": "upload, finalize" }, body: buf });
  if (!r2.ok) throw await gErr(r2, "upload");
  let f = (await r2.json()).file || {};
  const t0 = Date.now();
  while (f.state === "PROCESSING") {
    if (Date.now() - t0 > 300000) throw oops("O Google demorou demais para preparar o vídeo.", { etapa: "processamento", file: f.name });
    await sleep(4000);
    const r = await fetch(G + "/v1beta/" + f.name, { headers: { "x-goog-api-key": key } });
    if (!r.ok) throw await gErr(r, "processamento");
    f = await r.json();
  }
  if (f.state && f.state !== "ACTIVE") throw oops("O Google não conseguiu ler esse vídeo (" + f.state + ").", { etapa: "processamento", file: f.name });
  return f;
}

const apagar = async name => { try { await fetch(G + "/v1beta/" + name, { method: "DELETE", headers: { "x-goog-api-key": env("GEMINI_API_KEY") } }); } catch {} };
const dur = f => parseFloat(String(f.videoMetadata?.videoDuration || "").replace("s", "")) || 0;

async function analisar(files, prompt, fps, model) {
  const parte = (f, completo) => ({ fileData: { mimeType: f.mimeType, fileUri: f.uri },
    ...(completo ? { videoMetadata: { ...(fps ? { fps } : {}), ...(dur(f) > MAX_SEG ? { endOffset: MAX_SEG + "s" } : {}) } } : {}) });
  const corpo = completo => ({
    contents: [{ role: "user", parts: [...files.map(f => parte(f, completo)), { text: prompt }] }],
    generationConfig: { responseMimeType: "application/json", maxOutputTokens: 8192, ...(completo ? { mediaResolution: "MEDIA_RESOLUTION_LOW" } : {}) },
  });
  const call = async completo => fetch(`${G}/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: "POST",
    headers: { "x-goog-api-key": env("GEMINI_API_KEY"), "Content-Type": "application/json" }, body: JSON.stringify(corpo(completo)), signal: AbortSignal.timeout(420000) });
  let r = await call(true);
  // Se o modelo recusar as opções de corte/resolução (pedido inválido, nada é cobrado), tenta sem elas
  if (r.status === 400) { const e = await gErr(r, "analise"); if (!/video_?metadata|media_?resolution|fps|end_?offset|unknown name|invalid json/i.test(e.message)) throw e; r = await call(false); }
  if (!r.ok) throw await gErr(r, "analise");
  const j = await r.json();
  const cand = j.candidates?.[0];
  const txt = (cand?.content?.parts || []).filter(p => p.text && !p.thought).map(p => p.text).join("").trim();
  if (!txt) throw oops("O Gemini não devolveu a análise" + (cand?.finishReason ? " (" + cand.finishReason + ")" : j.promptFeedback?.blockReason ? " (" + j.promptFeedback.blockReason + ")" : "") + ".", { etapa: "analise", code: cand?.finishReason || j.promptFeedback?.blockReason || "" });
  let out;
  try { out = JSON.parse(txt.replace(/^```(json)?\s*|\s*```$/g, "")); } catch { out = { resumo: txt.slice(0, 4000) }; }
  const u = j.usageMetadata || {};
  return { out, tokens: { entrada: u.promptTokenCount || 0, saida: (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0) } };
}

export default async (req) => {
  let jobId = ""; try { jobId = String((await req.json()).jobId || ""); } catch { return; }
  if (!/^[a-z0-9-]{8,64}$/.test(jobId)) return;
  const s = await store().get("secret", { type: "json" }); if (!s) return;
  const want = crypto.createHmac("sha256", s.v).update("vid-" + jobId).digest("hex"), got = req.headers.get("x-job-key") || "";
  if (got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return;
  const key = "vidjob/" + jobId, job = await store().get(key, { type: "json" });
  if (!job || job.status !== "pendente") return;
  job.status = "rodando"; await store().setJSON(key, job);
  const model = env("GEMINI_MODEL") || "gemini-3.8-flash";
  const files = [];
  try {
    for (const [i, v] of job.videos.entries()) {
      job.fase = `Enviando o vídeo ${job.videos.length > 1 ? (i + 1) + " de " + job.videos.length + " " : ""}para o Gemini`; await store().setJSON(key, job);
      const { buf, mime } = await baixar(v.url);
      files.push(await subir(buf, mime, "lnd-" + jobId.slice(0, 8) + "-" + (i + 1)));
    }
    job.fase = "O Gemini está assistindo"; await store().setJSON(key, job);
    const { out, tokens } = await analisar(files, job.prompt, job.kind === "revisao" || job.kind === "gancho" ? 2 : 1, model);
    Object.assign(job, { status: "ok", result: out, tokens, model, segundos: files.reduce((n, f) => n + Math.min(MAX_SEG, dur(f)), 0) });
  } catch (e) {
    Object.assign(job, { status: "erro", error: String(e.message || e).slice(0, 300), code: e.code || "", http: e.http || 0, etapa: e.etapa || "" });
    if (e.file) files.push({ name: e.file });
  }
  for (const f of files) if (f.name) await apagar(f.name);
  job.doneAt = Date.now(); delete job.prompt; delete job.fase;
  if (job.status === "ok") {
    // Nota do gancho guardada por post: é a trava que libera (ou não) o impulsionamento
    const n0 = job.kind === "gancho" ? job.result?.nota : job.kind === "revisao" ? job.result?.gancho?.nota : null;
    const nota = typeof n0 === "string" && /^\d+([.,]\d+)?$/.test(n0.trim()) ? +n0.trim().replace(",", ".") : n0;
    if (job.postId && typeof nota === "number") {
      const g = job.kind === "gancho" ? job.result : job.result.gancho || {};
      try { await store().setJSON("gancho/" + job.clientId + "/" + job.postId, { nota, at: job.doneAt, jobId, kind: job.kind, by: job.by, o_que_acontece: g.o_que_acontece || "", problema: g.problema || "", sugestao: g.sugestao || "", pedeDirect: job.result?.pede_direct === true, model }); } catch {}
    }
  }
  await store().setJSON(key, job);
  if (job.status !== "ok") return;
  const resumo = { id: jobId, kind: job.kind, at: job.doneAt, by: job.by, titulo: job.titulo || "", postId: job.postId || null, cardId: job.cardId || null, days: job.days || null, videos: job.videos.map(v => ({ label: v.label || "" })), result: job.result, model };
  try {
    if (job.kind === "padroes") await store().setJSON("vidpad/" + job.clientId, resumo);
    // histórico: grava só se ninguém mudou no meio (duas análises terminando juntas não apagam uma à outra)
    const hk = "vidhist/" + job.clientId;
    for (let i = 0; i < 6; i++) {
      const cur = await store().getWithMetadata(hk, { type: "json" });
      const h = (Array.isArray(cur?.data) ? cur.data : []).filter(x => x.id !== jobId);
      h.unshift(resumo);
      const w = await store().setJSON(hk, h.slice(0, 20), cur?.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
      if (!w || w.modified !== false) break;
      await sleep(40 + Math.random() * 160);
    }
  } catch {}
};
