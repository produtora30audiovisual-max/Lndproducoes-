// Web Push (Léo, 29/12/2026): o chamado toca no celular do parceiro mesmo com o app fechado, igual Uber.
// Sem dependência nova: VAPID (RFC 8292) + criptografia do aviso (RFC 8291, aes128gcm) com o crypto do Node.
// As chaves VAPID nascem no servidor e ficam guardadas no Blobs (api.mjs); a chave privada nunca sai daqui.
import crypto from "node:crypto";

const b64u = b => Buffer.from(b).toString("base64url");
const deB64u = s => Buffer.from(String(s || ""), "base64url");

// par de chaves VAPID novo (P-256). publicKey vai para o celular; privateKey (d) fica só no servidor.
export function novasChaves() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const j = privateKey.export({ format: "jwk" });
  const pub = Buffer.concat([Buffer.from([4]), deB64u(j.x), deB64u(j.y)]);
  return { publicKey: b64u(pub), privateKey: j.d, x: j.x, y: j.y };
}
export const chavesOk = k => !!(k && deB64u(k.publicKey).length === 65 && deB64u(k.privateKey).length === 32 && k.x && k.y);

// inscrição que o celular manda (PushSubscription): só https, chave do aparelho e segredo de autenticação
export function cleanInscricao(body) {
  const s = body?.inscricao || body || {};
  const endpoint = String(s.endpoint || "").trim();
  let u; try { u = new URL(endpoint); } catch { throw new Error("Inscrição de aviso inválida. Toque em Ativar o toque de novo."); }
  if (u.protocol !== "https:" || endpoint.length > 1200) throw new Error("Inscrição de aviso inválida. Toque em Ativar o toque de novo.");
  const p256dh = String(s.keys?.p256dh || ""), auth = String(s.keys?.auth || "");
  if (deB64u(p256dh).length !== 65 || deB64u(p256dh)[0] !== 4 || deB64u(auth).length < 16 || deB64u(auth).length > 64)
    throw new Error("Inscrição de aviso inválida. Toque em Ativar o toque de novo.");
  return { endpoint, keys: { p256dh, auth } };
}

// JWT VAPID assinado (ES256): prova para o serviço de push (Apple/Google/Mozilla) que o aviso é da LND
export function vapidJwt(endpoint, chaves, sub = "mailto:produtora3.0audiovisual@gmail.com", agora = Date.now()) {
  const aud = new URL(endpoint).origin;
  const head = b64u(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const corpo = b64u(JSON.stringify({ aud, exp: Math.floor(agora / 1000) + 12 * 3600, sub }));
  const chave = crypto.createPrivateKey({ format: "jwk", key: { kty: "EC", crv: "P-256", x: chaves.x, y: chaves.y, d: chaves.privateKey } });
  const ass = crypto.sign("sha256", Buffer.from(head + "." + corpo), { key: chave, dsaEncoding: "ieee-p1363" });
  return head + "." + corpo + "." + b64u(ass);
}

const hkdf = (ikm, salt, info, tam) => Buffer.from(crypto.hkdfSync("sha256", ikm, salt, info, tam));

// criptografa o aviso para aquele aparelho (RFC 8291): só o celular do parceiro consegue ler
export function criptografa(inscricao, texto) {
  const uaPub = deB64u(inscricao.keys.p256dh), auth = deB64u(inscricao.keys.auth);
  const ecdh = crypto.createECDH("prime256v1"); ecdh.generateKeys();
  const asPub = ecdh.getPublicKey(null, "uncompressed");
  const segredo = ecdh.computeSecret(uaPub);
  const info = Buffer.concat([Buffer.from("WebPush: info\0", "utf8"), uaPub, asPub]);
  const ikm = hkdf(segredo, auth, info, 32);
  const salt = crypto.randomBytes(16);
  const cek = hkdf(ikm, salt, Buffer.from("Content-Encoding: aes128gcm\0", "utf8"), 16);
  const nonce = hkdf(ikm, salt, Buffer.from("Content-Encoding: nonce\0", "utf8"), 12);
  const claro = Buffer.concat([Buffer.from(String(texto), "utf8"), Buffer.from([2])]); // 2 = fim do aviso, sem enchimento
  const cifra = crypto.createCipheriv("aes-128-gcm", cek, nonce);
  const cifrado = Buffer.concat([cifra.update(claro), cifra.final(), cifra.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096, 0);
  return Buffer.concat([salt, rs, Buffer.from([asPub.length]), asPub, cifrado]);
}

// manda o aviso para um aparelho. Devolve { ok, status }; 404/410 = inscrição morta (app apagado), quem chama limpa.
export async function mandaPush(inscricao, aviso, chaves, { ttl = 3600, fetchFn = fetch } = {}) {
  const corpo = criptografa(inscricao, JSON.stringify(aviso));
  const r = await fetchFn(inscricao.endpoint, {
    method: "POST",
    headers: {
      Authorization: `vapid t=${vapidJwt(inscricao.endpoint, chaves)}, k=${chaves.publicKey}`,
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: String(Math.max(60, Math.min(86400, Math.round(ttl)))),
      Urgency: "high",
      ...(aviso.tag ? { Topic: String(aviso.tag).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) } : {}),
    },
    body: corpo,
    signal: AbortSignal.timeout(10000),
  });
  return { ok: r.status >= 200 && r.status < 300, status: r.status };
}
