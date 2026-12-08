// Percorre clientes e posts em passos curtos (cada passo é uma chamada à API, abaixo de 10 s).
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { background: true };

export default async (req) => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return;
  const want = crypto.createHmac("sha256", s.v).update("cron-autoreply-bg").digest("hex"), got = req.headers.get("x-cron-key") || "";
  if (got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return;
  const key = crypto.createHmac("sha256", s.v).update("cron-autoreply").digest("hex");
  let st = { ci: 0, pi: 0 };
  for (let n = 0; n < 80; n++) {
    const r = await fetch(base + "/api/internal/autoreply", { method: "POST", headers: { "x-cron-key": key, "Content-Type": "application/json" }, body: JSON.stringify(st) });
    const j = await r.json().catch(() => null);
    if (!j || j.done) break;
    if (!r.ok) { st = { ci: st.ci + 1, pi: 0 }; continue; }
    st = { ci: j.ci, pi: j.pi };
  }
};
