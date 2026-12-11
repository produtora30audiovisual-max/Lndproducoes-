// Manda a cópia de segurança mais recente para uma pasta no Google Drive do Léo, em segundo plano.
// O Drive recebe por um pequeno Apps Script que o próprio Léo publica na conta Google dele
// (DRIVE_BACKUP_URL = endereço do app da web, DRIVE_BACKUP_TOKEN = a mesma senha escrita no script).
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { background: true };
const store = () => getStore({ name: "lnd-sistema", consistency: "strong" });

export default async (req) => {
  let name = ""; try { name = String((await req.json()).name || ""); } catch { return; }
  if (!/^[\w-]{6,80}$/.test(name)) return;
  const s = await store().get("secret", { type: "json" }); if (!s) return;
  const want = crypto.createHmac("sha256", s.v).update("drive-" + name).digest("hex"), got = req.headers.get("x-job-key") || "";
  if (got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return;
  const url = (process.env.DRIVE_BACKUP_URL || "").trim(), token = (process.env.DRIVE_BACKUP_TOKEN || "").trim();
  const status = { at: Date.now(), name, ok: false };
  try {
    if (!url || !token) throw new Error("DRIVE_BACKUP_URL ou DRIVE_BACKUP_TOKEN não configurado no Netlify.");
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) throw new Error("DRIVE_BACKUP_URL precisa ser o endereço do app da web do Apps Script (termina em /exec).");
    const data = await getStore({ name: "lnd-backup", consistency: "strong" }).get(name, { type: "text" });
    if (!data) throw new Error("Cópia não encontrada.");
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 5 * 60e3);
    let txt = "";
    try {
      const r = await fetch(url, { method: "POST", redirect: "follow", signal: ctl.signal, headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: JSON.stringify({ token, name: `lnd-backup-${name}.json`, data }) });
      txt = await r.text();
      if (!r.ok) throw new Error("O Google respondeu " + r.status + ".");
    } finally { clearTimeout(t); }
    let j; try { j = JSON.parse(txt); } catch { throw new Error("O script do Drive não respondeu como esperado. Confira se o app da web está com acesso para \"Qualquer pessoa\"."); }
    if (!j.ok) throw new Error(String(j.error || "O script do Drive recusou a cópia.").slice(0, 200));
    status.ok = true; status.fileId = String(j.id || "").slice(0, 100); status.kb = Math.round(data.length / 1024);
  } catch (e) { status.error = String(e.name === "AbortError" ? "O Google demorou demais para responder." : e.message || e).slice(0, 300); }
  await store().setJSON("drivebackup", status);
};
