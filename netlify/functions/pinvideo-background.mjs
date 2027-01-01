// Vídeo para o Pinterest em segundo plano (28/12): baixa o vídeo do post, converte para MP4 H.264 + AAC
// (o único formato que o Pinterest processa sem falhar), sobe na Zernio e avisa o sistema (/api/internal/pinvideo-ok),
// que troca só o vídeo do Pinterest no post. As outras redes continuam com o vídeo original.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";
import { lerInfo, problemas, argsConversao } from "../lib/pinvideo.mjs";

export const config = { background: true };
const store = () => getStore({ name: "lnd-sistema", consistency: "strong" });
const env = k => { try { const v = globalThis.Netlify?.env?.get(k); if (v) return v.trim(); } catch {} return (process.env[k] || "").trim(); };
const MAX_BYTES = 300 * 1024 * 1024;
const ZERNIO = "https://api.zernio.com/v2";

function roda(args, ms) {
  return new Promise(ok => {
    const pr = spawn(ffmpegPath, args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = ""; const tm = setTimeout(() => pr.kill("SIGKILL"), ms);
    pr.stderr.on("data", d => { err += d; if (err.length > 200000) err = err.slice(-100000); });
    pr.on("close", code => { clearTimeout(tm); ok({ code, err }); });
    pr.on("error", e => { clearTimeout(tm); ok({ code: -1, err: String(e.message || e) }); });
  });
}

async function baixar(url, arq) {
  if (!/^https:\/\//i.test(url)) throw new Error("endereço do vídeo inválido");
  const r = await fetch(url, { signal: AbortSignal.timeout(240000) });
  if (!r.ok) throw new Error("não consegui baixar o vídeo (erro " + r.status + ")");
  const parts = []; let n = 0;
  for await (const c of r.body) { n += c.length; if (n > MAX_BYTES) throw new Error("vídeo grande demais (mais de 300 MB)"); parts.push(c); }
  await fs.writeFile(arq, Buffer.concat(parts));
  return n;
}

async function subir(arq, nome) {
  const key = env("ZERNIO_API_KEY"); if (!key) throw new Error("chave da Zernio não configurada");
  const r1 = await fetch(ZERNIO + "/media/uploads", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": "pinv-" + nome + "-" + Date.now().toString(36) }, body: JSON.stringify({ filename: nome, contentType: "video/mp4" }), signal: AbortSignal.timeout(20000) });
  const j = await r1.json().catch(() => ({}));
  if (!r1.ok || !j.uploadUrl || !j.url) throw new Error("a Zernio não devolveu o endereço de envio (" + r1.status + ")");
  const buf = await fs.readFile(arq);
  const r2 = await fetch(j.uploadUrl, { method: "PUT", headers: { "content-type": "video/mp4" }, body: buf, signal: AbortSignal.timeout(240000) });
  if (!r2.ok) throw new Error("o armazenamento recusou o vídeo (" + r2.status + ")");
  const r3 = await fetch(ZERNIO + "/media/uploads/" + encodeURIComponent(j.id) + "/complete", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": "pinv-c-" + j.id }, body: "{}", signal: AbortSignal.timeout(20000) });
  if (!r3.ok) throw new Error("a Zernio não confirmou o vídeo enviado (" + r3.status + ")");
  return { url: j.url, bytes: buf.length };
}

export default async (req) => {
  let jobId = ""; try { jobId = String((await req.json()).jobId || ""); } catch { return; }
  if (!/^[a-z0-9-]{8,64}$/.test(jobId)) return;
  const s = await store().get("secret", { type: "json" }); if (!s) return;
  const want = crypto.createHmac("sha256", s.v).update("pinv-" + jobId).digest("hex"), got = req.headers.get("x-job-key") || "";
  if (got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return;
  const key = "pinvjob/" + jobId, job = await store().get(key, { type: "json" });
  if (!job || job.status !== "pendente") return;
  job.status = "rodando"; job.inicio = Date.now(); await store().setJSON(key, job);
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "pinv-"));
  const ent = path.join(dir, "entrada"), sai = path.join(dir, "pinterest.mp4");
  try {
    await baixar(job.mediaUrl, ent);
    const info = lerInfo((await roda(["-hide_banner", "-i", ent], 60000)).err);
    if (!info.video) throw new Error("não achei imagem de vídeo no arquivo");
    job.antes = { ...info, problemas: problemas(info) };
    const c = await roda(argsConversao(info, ent, sai), 12 * 60000);
    if (c.code !== 0) throw new Error("a conversão falhou: " + c.err.split("\n").filter(Boolean).slice(-2).join(" ").slice(0, 200));
    const depois = lerInfo((await roda(["-hide_banner", "-i", sai], 60000)).err);
    job.depois = { ...depois, problemas: problemas(depois) };
    if (job.depois.problemas.length) throw new Error("o vídeo convertido ainda ficou fora do padrão: " + job.depois.problemas.join(", "));
    const up = await subir(sai, "pinterest-" + jobId.slice(0, 8) + ".mp4");
    Object.assign(job, { status: "ok", url: up.url, bytes: up.bytes });
  } catch (e) {
    Object.assign(job, { status: "erro", error: String(e.message || e).slice(0, 300) });
  } finally { await fs.rm(dir, { recursive: true, force: true }).catch(() => {}); }
  job.fim = Date.now(); await store().setJSON(key, job);
  // avisa o sistema, que troca o vídeo do Pinterest no post (ou registra a falha)
  const base = env("URL");
  if (base) try {
    await fetch(base + "/api/internal/pinvideo-ok", { method: "POST", headers: { "Content-Type": "application/json", "x-cron-key": crypto.createHmac("sha256", s.v).update("pinv-ok-" + jobId).digest("hex") }, body: JSON.stringify({ jobId }), signal: AbortSignal.timeout(28000) });
  } catch { /* a varredura de 10 em 10 minutos aplica depois */ }
};
