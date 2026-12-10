// Impulsionamento em segundo plano: a Meta pode levar mais de 10 s para criar campanha + conjunto + anúncio.
// Funções "-background" do Netlify podem rodar até 15 minutos. O resultado fica salvo no Blobs e o painel consulta.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { background: true };

const store = () => getStore({ name: "lnd-sistema", consistency: "strong" });

export default async (req) => {
  let jobId = "";
  try { jobId = String((await req.json()).jobId || ""); } catch { return; }
  if (!/^[a-z0-9-]{8,64}$/.test(jobId)) return;
  const s = await store().get("secret", { type: "json" });
  if (!s) return;
  const want = crypto.createHmac("sha256", s.v).update("boost-" + jobId).digest("hex");
  const got = req.headers.get("x-job-key") || "";
  if (got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return;
  const key = "boostjob/" + jobId;
  const job = await store().get(key, { type: "json" });
  if (!job || job.status !== "pendente") return;
  job.status = "rodando"; job.startedAt = Date.now();
  await store().setJSON(key, job);
  try {
    const r = await fetch("https://zernio.com/api/v1/ads/boost", {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.ZERNIO_API_KEY, "Content-Type": "application/json", "Idempotency-Key": job.idem },
      body: JSON.stringify(job.payload),
    });
    const t = await r.text();
    let j; try { j = t ? JSON.parse(t) : {}; } catch { j = { raw: t.slice(0, 300) }; }
    if (!r.ok && r.status !== 207) {
      const pe = j.platformError || j.error?.platformError || j.details?.platformError || {};
      job.status = "erro"; job.httpStatus = r.status;
      job.error = String(j.error?.message || j.error || j.message || j.raw || "") + (pe.error_user_msg ? " — " + pe.error_user_msg : "");
    } else {
      job.status = "ok"; job.result = { message: j.message || null, warnings: j.warnings || [], adId: j.ad?.platformAdId || j.ad?._id || null, campaignId: j.ad?.platformCampaignId || null };
    }
  } catch (e) {
    job.status = "erro"; job.error = "Falha de conexão com a Zernio: " + String(e.message || e).slice(0, 200);
  }
  job.doneAt = Date.now();
  await store().setJSON(key, job);
};
