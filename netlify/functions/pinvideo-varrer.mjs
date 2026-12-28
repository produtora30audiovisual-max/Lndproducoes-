// Vídeo para o Pinterest: de 10 em 10 minutos o sistema confere os posts de vídeo que vão para o Pinterest
// e ainda não têm a versão MP4 H.264 + AAC (posts antigos, conversão que falhou ou que não foi aplicada) e resolve.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { schedule: "*/10 * * * *" };

export default async () => {
  const s = await getStore({ name: "lnd-sistema", consistency: "strong" }).get("secret", { type: "json" });
  const base = process.env.URL;
  if (!s || !base) return new Response("sem configuração");
  const key = crypto.createHmac("sha256", s.v).update("cron-pinvideo").digest("hex");
  const r = await fetch(base + "/api/internal/pinvideo", { method: "POST", headers: { "x-cron-key": key } });
  return new Response(await r.text());
};
