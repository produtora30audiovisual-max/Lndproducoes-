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

// ---------- Gemini sobrecarregado: tenta de novo e, se continuar, usa outro modelo Gemini ----------
// Só o Gemini assiste vídeo (Claude e ChatGPT não), então o reserva é outro modelo Gemini da mesma chave.
// O vídeo já está na Files API e serve para qualquer modelo; o prompt e a régua da nota do gancho são os mesmos.
// GEMINI_FALLBACK_MODELS (opcional): lista separada por vírgula; sem ela, o sistema pergunta ao Google quais modelos a chave tem.
const sobrecarga = e => [429, 500, 502, 503, 504].includes(e.http) || /UNAVAILABLE|RESOURCE_EXHAUSTED|INTERNAL|DEADLINE_EXCEEDED/.test(e.code || "")
  || /high demand|overloaded|try again later|temporarily|rate limit|timeout|timed out|fetch failed|ECONNRESET|socket/i.test(e.message || "");
// cota esgotada / sem faturamento não melhora tentando de novo no mesmo modelo
const semCota = e => /quota|billing/i.test(e.message || "") && !/high demand|overloaded/i.test(e.message || "");

async function reservas(principal) {
  const fixo = env("GEMINI_FALLBACK_MODELS").split(",").map(x => x.trim()).filter(Boolean);
  if (fixo.length) return fixo.filter(m => m !== principal).slice(0, 4);
  let nomes = [];
  try {
    const r = await fetch(G + "/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": env("GEMINI_API_KEY") }, signal: AbortSignal.timeout(10000) });
    if (r.ok) nomes = ((await r.json()).models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map(m => String(m.name || "").replace(/^models\//, ""));
  } catch {}
  nomes = nomes.filter(n => /^gemini-/.test(n) && n !== principal && !/image|tts|audio|live|embed|robotics|computer|learnlm|aqa|exp-\d|gemma/i.test(n));
  const ver = n => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1]) || 0;
  const peso = n => (/flash/.test(n) && !/lite/.test(n) ? 0 : /pro/.test(n) ? 1 : /lite/.test(n) ? 2 : 3) + (/preview/.test(n) ? 0.5 : 0);
  nomes.sort((a, b) => peso(a) - peso(b) || ver(b) - ver(a) || a.length - b.length);
  const lista = nomes.slice(0, 3);
  // se o Google não listar nada, tenta os apelidos estáveis
  for (const n of ["gemini-flash-latest", "gemini-pro-latest"]) if (lista.length < 3 && n !== principal && !lista.includes(n)) lista.push(n);
  return lista;
}

async function analisarComReserva(job, key, files, fps, principal, t0) {
  const tentar = async model => { try { return { ok: await analisar(files, job.prompt, fps, model), model }; } catch (e) { return { e }; } };
  let ultimo, tentativas = [];
  // 1) mesmo modelo: até 3 tentativas com espera curta
  for (const espera of [0, 8000, 20000]) {
    if (espera) { if (Date.now() - t0 > 9 * 60e3) break; job.fase = "O Gemini está sobrecarregado, tentando de novo"; await store().setJSON(key, job); await sleep(espera); }
    const r = await tentar(principal);
    if (r.ok) return { ...r.ok, model: principal, tentativas };
    ultimo = r.e; tentativas.push(principal + ": " + String(r.e.message || r.e).slice(0, 80));
    if (!sobrecarga(r.e) || semCota(r.e)) break;
  }
  if (!sobrecarga(ultimo)) throw ultimo;
  // 2) outro modelo Gemini (mesmo prompt, mesma nota)
  for (const model of await reservas(principal)) {
    if (Date.now() - t0 > 9 * 60e3) break; // respeita o tempo da função de fundo
    job.fase = "O Gemini principal está sobrecarregado, usando o modelo reserva"; await store().setJSON(key, job);
    for (const espera of [0, 6000]) {
      if (espera) await sleep(espera);
      const r = await tentar(model);
      if (r.ok) return { ...r.ok, model, tentativas };
      ultimo = r.e; tentativas.push(model + ": " + String(r.e.message || r.e).slice(0, 80));
      if (!sobrecarga(r.e) || r.e.http === 404) break;
    }
  }
  throw Object.assign(ultimo, { sobrecarga: true, tentativas });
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
  let model = env("GEMINI_MODEL") || "gemini-3.8-flash";
  const files = [];
  try {
    for (const [i, v] of job.videos.entries()) {
      job.fase = `Enviando o vídeo ${job.videos.length > 1 ? (i + 1) + " de " + job.videos.length + " " : ""}para o Gemini`; await store().setJSON(key, job);
      const { buf, mime } = await baixar(v.url);
      files.push(await subir(buf, mime, "lnd-" + jobId.slice(0, 8) + "-" + (i + 1)));
    }
    job.fase = "O Gemini está assistindo"; await store().setJSON(key, job);
    const t0 = job.at || Date.now();
    const feito = await analisarComReserva(job, key, files, job.kind === "revisao" || job.kind === "gancho" ? 2 : 1, model, t0);
    model = feito.model;
    Object.assign(job, { status: "ok", result: feito.out, tokens: feito.tokens, model, ...(feito.tentativas.length ? { reserva: feito.tentativas } : {}), segundos: files.reduce((n, f) => n + Math.min(MAX_SEG, dur(f)), 0) });
  } catch (e) {
    Object.assign(job, { status: "erro", error: String(e.message || e).slice(0, 300), code: e.code || "", http: e.http || 0, etapa: e.etapa || "", ...(e.sobrecarga ? { sobrecarga: true, tentativas: e.tentativas } : {}) });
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
