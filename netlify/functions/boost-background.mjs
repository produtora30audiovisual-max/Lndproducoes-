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
    // Zernio API v2: boost vira job (202) em /ad-accounts/{id}/boosts; acompanha até terminar
    const payload = { ...(job.payload || {}) };
    const adAccountId = payload.adAccountId, connectionId = payload.accountId;
    delete payload.adAccountId; delete payload.accountId;
    if (payload.targeting) {
      const t = { ...payload.targeting };
      if ("advantageAudience" in t) { t.advantage_audience = t.advantageAudience ? 1 : 0; delete t.advantageAudience; }
      if (Array.isArray(t.cities)) t.cities = t.cities.map(c => ({ key: c.key, radius: c.radius, distance_unit: c.distanceUnit || c.distance_unit || "kilometer" }));
      payload.targeting = t;
    }
    const H = { Authorization: "Bearer " + process.env.ZERNIO_API_KEY, "Content-Type": "application/json" };
    const r = await fetch("https://api.zernio.com/v2/ad-accounts/" + encodeURIComponent(adAccountId) + "/boosts" + (connectionId ? "?connectionId=" + encodeURIComponent(connectionId) : ""), {
      method: "POST", headers: { ...H, "Idempotency-Key": job.idem }, body: JSON.stringify(payload),
    });
    const t = await r.text();
    let j; try { j = t ? JSON.parse(t) : {}; } catch { j = { raw: t.slice(0, 300) }; }
    if (!r.ok) {
      const pe = j.error?.details?.platformError || {};
      job.status = "erro"; job.httpStatus = r.status;
      job.error = String(j.error?.message || j.error || j.message || j.raw || "") + (pe.error_user_msg ? " — " + pe.error_user_msg : "");
    } else {
      let jobZ = j;
      const loc = r.headers.get("location") || (j.id ? "/v2/jobs/" + j.id : "");
      for (let i = 0; i < 60 && !["succeeded", "failed"].includes(jobZ.status); i++) {
        await new Promise(ok => setTimeout(ok, 10000));
        const jr = await fetch("https://api.zernio.com" + (loc.startsWith("/v2") ? loc : "/v2" + loc), { headers: H });
        if (jr.ok) jobZ = await jr.json().catch(() => jobZ);
      }
      if (jobZ.status === "succeeded") {
        const res = jobZ.result || {}, ad = (res.ads || [])[0] || {};
        job.status = "ok"; job.result = { message: null, warnings: jobZ.warnings || [], adId: ad.platformAdId || ad.adId || null, campaignId: res.platformCampaignId || null, zernioAdId: ad.adId || null, zernioCampaignId: res.campaignId || null };
      } else {
        const e0 = (jobZ.errors || [])[0] || {}, pe = e0.platformError || jobZ.error?.details?.platformError || {};
        job.status = "erro"; job.error = String(e0.message || jobZ.error?.message || "O impulsionamento não foi criado na Zernio.") + (pe.error_user_msg ? " — " + pe.error_user_msg : "");
      }
    }
  } catch (e) {
    job.status = "erro"; job.error = "Falha de conexão com a Zernio: " + String(e.message || e).slice(0, 200);
  }
  job.doneAt = Date.now();
  await store().setJSON(key, job);
};
