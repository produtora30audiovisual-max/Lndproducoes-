// Cópia de segurança automática toda segunda-feira (06:30 UTC = 03:30 em São Paulo)
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "30 6 * * 1" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-backup").digest("hex");
  const r = await fetch(base + "/api/internal/backup", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
