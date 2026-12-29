// Rastreio no mapa do LND Parceiro / LND Cliente (Léo, 28/12/2026, parte da exceção do app no congelamento).
// Privacidade: a localização só existe entre "Estou a caminho" (com aceite do parceiro) e "Cheguei"; só o cliente daquele
// chamado vê; guarda só a última posição (sem histórico) e apaga tudo no Cheguei. Rastreio é acompanhamento, nunca trava o chamado.
// Mapa e tempo estimado grátis: OpenStreetMap no navegador e a chave grátis do OpenRouteService (HeiGIT) já usada no sistema.
export const KEY = id => "rastreio/" + id;
export const JANELA_ANTES = 4 * 3600e3, JANELA_DEPOIS = 3 * 3600e3, MAX_ATIVO = 4 * 3600e3, ETA_CADA = 60e3;

const inicio = e => new Date(`${e.data}T${e.hora}:00-03:00`).getTime();
const okHora = e => /^\d{4}-\d{2}-\d{2}$/.test(e.data || "") && /^\d\d:\d\d$/.test(e.hora || "");
// "Estou a caminho": gravação presencial aceita, sem check-in, de 4h antes até 3h depois do horário
export function podeCaminho(e, agora = Date.now()) {
  if (e.tipo !== "captacao" || e.status !== "atribuida" || e.checkin || e.chegou || e.caminho || !okHora(e)) return false; // depois do Cheguei não volta a pedir Estou a caminho
  const t = inicio(e); return agora >= t - JANELA_ANTES && agora <= t + JANELA_DEPOIS;
}
// rastreio ligado: começou há menos de 4h, trabalho ainda atribuído e sem chegada
export const ativo = (e, agora = Date.now()) => !!(e && e.caminho?.at && e.status === "atribuida" && !e.checkin && agora - e.caminho.at < MAX_ATIVO);

export function cleanPos(b) {
  const lat = Number(b?.lat), lng = Number(b?.lng), acc = Number(b?.acc);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -34.5 || lat > 6 || lng < -75 || lng > -28) return null; // só dentro do Brasil
  return { lat: Math.round(lat * 1e5) / 1e5, lng: Math.round(lng * 1e5) / 1e5, acc: Number.isFinite(acc) ? Math.min(5000, Math.round(acc)) : null };
}

const HEIGIT = "https://api.heigit.org";
async function ors(url, opts) {
  const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error("ors " + r.status);
  return r.json();
}
export async function geocode(key, texto) {
  const q = new URLSearchParams({ api_key: key, text: texto, "boundary.country": "BR", "focus.point.lat": "-22.91", "focus.point.lon": "-43.21", size: "1" });
  const j = await ors(`${HEIGIT}/pelias/v1/search?${q}`, { headers: { accept: "application/json", Authorization: key } });
  const c = j.features?.[0]?.geometry?.coordinates; return c ? { lat: c[1], lng: c[0] } : null;
}
export async function eta(key, de, ate) {
  const j = await ors(`${HEIGIT}/openrouteservice/v2/directions/driving-car`, { method: "POST", headers: { Authorization: key, "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({ coordinates: [[de.lng, de.lat], [ate.lng, ate.lat]] }) });
  const s = j.routes?.[0]?.summary; return s ? Math.max(1, Math.round((s.duration || 0) / 60)) : null;
}
