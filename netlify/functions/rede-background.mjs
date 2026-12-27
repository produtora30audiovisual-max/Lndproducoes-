// Rede LND em segundo plano (Léo, 27/12/2026), sem o limite de 10 s:
// - triagem: o Gemini assiste ao portfólio (link do YouTube) e dá nota de imagem, áudio e ritmo; a API decide pelo corte.
// - transcricao: o material bruto que sobe no card vira texto e legenda (SRT) prontos para o editor. Whisper (OpenAI) até 25 MB,
//   como o Léo prefere; acima disso, o Gemini até 200 MB. Maior que isso: fica sem legenda automática (avisado no card).
// Chaves: OPENAI_API_KEY e GEMINI_API_KEY (Netlify). O arquivo vai para a OpenAI ou para a Files API do Google só durante o trabalho.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { background: true };
const store = () => getStore({ name: "lnd-sistema", consistency: "strong" });
const arqStore = () => getStore({ name: "lnd-arquivos", consistency: "strong" });
const env = k => { try { const v = globalThis.Netlify?.env?.get(k); if (v) return v.trim(); } catch {} return (process.env[k] || "").trim(); };
const G = "https://generativelanguage.googleapis.com";
const WHISPER_MAX = 25 * 1024 * 1024, GEMINI_MAX = 200 * 1024 * 1024;
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
const modelo = () => env("GEMINI_MODEL") || "gemini-3.8-flash";

async function gemini(parts, { json = false } = {}) {
  const r = await fetch(`${G}/v1beta/models/${modelo()}:generateContent?key=${env("GEMINI_API_KEY")}`, { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0.2, ...(json ? { responseMimeType: "application/json" } : {}) } }), signal: AbortSignal.timeout(600000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(String(j.error?.message || "erro " + r.status).slice(0, 300));
  return (j.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("").trim();
}
async function geminiSobe(buf, mime, nome) {
  const ini = await fetch(`${G}/upload/v1beta/files?key=${env("GEMINI_API_KEY")}`, { method: "POST", headers: { "X-Goog-Upload-Protocol": "resumable", "X-Goog-Upload-Command": "start", "X-Goog-Upload-Header-Content-Length": String(buf.length), "X-Goog-Upload-Header-Content-Type": mime, "content-type": "application/json" }, body: JSON.stringify({ file: { display_name: nome } }) });
  const url = ini.headers.get("x-goog-upload-url"); if (!url) throw new Error("O Gemini não abriu o envio do arquivo.");
  const up = await fetch(url, { method: "POST", headers: { "X-Goog-Upload-Command": "upload, finalize", "X-Goog-Upload-Offset": "0" }, body: buf });
  let f = (await up.json().catch(() => ({}))).file; if (!f?.name) throw new Error("O envio para o Gemini falhou.");
  for (let i = 0; i < 60 && f.state === "PROCESSING"; i++) { await sleep(5000); f = await (await fetch(`${G}/v1beta/${f.name}?key=${env("GEMINI_API_KEY")}`)).json(); }
  if (f.state !== "ACTIVE") throw new Error("O Gemini não terminou de processar o arquivo.");
  return f;
}
const geminiApaga = name => fetch(`${G}/v1beta/${name}?key=${env("GEMINI_API_KEY")}`, { method: "DELETE" }).catch(() => {});

async function triagem(job) {
  const u = String(job.url || "");
  if (!/^https:\/\/(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)\//i.test(u)) return { sem: "O link não é do YouTube: a IA só assiste vídeo do YouTube. Vai para o admin ver." };
  if (!env("GEMINI_API_KEY")) return { sem: "Falta a chave do Gemini no Netlify." };
  const txt = await gemini([{ file_data: { file_uri: u } }, { text: job.prompt }], { json: true });
  let j = null; try { j = JSON.parse(txt.replace(/^```(json)?|```$/g, "").trim()); } catch {}
  if (!j) throw new Error("A IA respondeu fora do formato.");
  return { notas: j };
}

// SRT a partir dos trechos do Whisper (verbose_json)
const ts = s => { const ms = Math.max(0, Math.round(s * 1000)), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, se = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(se).padStart(2, "0")},${String(r).padStart(3, "0")}`; };
const srtDe = segs => segs.map((s, i) => `${i + 1}\n${ts(s.start)} --> ${ts(s.end)}\n${String(s.text || "").trim()}\n`).join("\n");
async function transcricao(job) {
  const meta = await arqStore().get("m/" + job.fid, { type: "json" }); if (!meta?.ok) throw new Error("O arquivo não terminou de subir.");
  if (meta.tamanho > GEMINI_MAX) return { sem: `Arquivo de ${Math.round(meta.tamanho / 1048576)} MB: acima de 200 MB não tem legenda automática. Exporte um áudio ou um vídeo menor e suba de novo, se precisar.` };
  const parts = []; for (let i = 0; i < meta.partes; i++) { const b = await arqStore().get("p/" + job.fid + "/" + i, { type: "arrayBuffer" }); if (!b) throw new Error("Faltou um pedaço do arquivo."); parts.push(Buffer.from(b)); }
  const buf = Buffer.concat(parts), nome = meta.nome || "bruto.mp4";
  if (buf.length <= WHISPER_MAX && env("OPENAI_API_KEY")) { // Whisper, preferência do Léo
    const fd = new FormData(); fd.append("file", new Blob([buf]), nome); fd.append("model", "whisper-1"); fd.append("language", "pt"); fd.append("response_format", "verbose_json");
    const r = await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { Authorization: "Bearer " + env("OPENAI_API_KEY") }, body: fd, signal: AbortSignal.timeout(600000) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error("Whisper: " + String(j.error?.message || r.status).slice(0, 200));
    return { texto: String(j.text || "").trim(), srt: srtDe(j.segments || []), via: "Whisper", minutos: Math.round((j.duration || 0) / 6) / 10 };
  }
  if (!env("GEMINI_API_KEY")) return { sem: "Falta a chave do Gemini no Netlify para arquivos acima de 25 MB." };
  const mime = meta.mime || (/\.mov$/i.test(nome) ? "video/quicktime" : /\.(mp3|m4a|wav)$/i.test(nome) ? "audio/mpeg" : "video/mp4");
  const f = await geminiSobe(buf, mime, "lnd-bruto-" + job.fid.slice(0, 8));
  try {
    const out = await gemini([{ file_data: { file_uri: f.uri, mime_type: f.mimeType } }, { text: "Transcreva em português do Brasil tudo o que é falado. Responda só com a legenda no formato SRT, com tempos reais, frases curtas de até 42 caracteres por linha. Sem comentários." }]);
    const srt = out.replace(/^```(srt)?|```$/g, "").trim(), texto = srt.split(/\n/).filter(l => l && !/^\d+$/.test(l) && !/-->/.test(l)).join(" ").replace(/\s+/g, " ").trim();
    return { texto, srt, via: "Gemini" };
  } finally { await geminiApaga(f.name); }
}

export default async (req) => {
  let jobId = ""; try { jobId = String((await req.json()).jobId || ""); } catch { return; }
  if (!/^[a-z0-9-]{8,64}$/.test(jobId)) return;
  const s = await store().get("secret", { type: "json" }); if (!s) return;
  const want = crypto.createHmac("sha256", s.v).update("rede-" + jobId).digest("hex"), got = req.headers.get("x-job-key") || "";
  if (got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return;
  const key = "redejob/" + jobId, job = await store().get(key, { type: "json" });
  if (!job || job.status !== "pendente") return;
  job.status = "rodando"; await store().setJSON(key, job);
  try { job.result = job.kind === "triagem" ? await triagem(job) : await transcricao(job); job.status = "ok"; }
  catch (e) { job.status = "erro"; job.error = String(e.message || e).slice(0, 300); }
  job.doneAt = Date.now(); delete job.prompt;
  await store().setJSON(key, job);
};
