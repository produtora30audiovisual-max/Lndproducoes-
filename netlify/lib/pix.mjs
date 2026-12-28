// Pix direto da LND na proposta (Léo, 28/12/2026): BR Code estático (QR e copia e cola) gerado com a chave CNPJ e o valor exato
// da cobrança. Sem API de banco: o pagamento só vale depois que o Léo confere o comprovante no admin.
// chave CNPJ passada pelo Léo em 28/12/2026; nome e cidade como o próprio banco da conta gera no QR de receber (Mercado Pago, 25 letras no máximo)
export const LND_PIX = { chave: "53922367000129", nome: "53.922.367 LEONARDO PEIXO", cidade: "SAO PAULO" };

export function cnpjOk(c) {
  const d = String(c || "").replace(/\D/g, "");
  if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
  const dv = n => { const p = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]; const s = p.reduce((a, w, i) => a + Number(d[i]) * w, 0) % 11; return s < 2 ? 0 : 11 - s; };
  return dv(12) === Number(d[12]) && dv(13) === Number(d[13]);
}
export const cnpjFmt = c => String(c).replace(/\D/g, "").replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");

// CRC16/CCITT-FALSE (polinômio 0x1021, início 0xFFFF), como pede o manual do BR Code do Banco Central
export function crc16(s) {
  let crc = 0xffff;
  for (const b of Buffer.from(s, "utf8")) { crc ^= b << 8; for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff; }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
const semAc = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const campo = (id, v) => { v = String(v); if (v.length > 99) throw new Error("campo do Pix grande demais"); return id + String(v.length).padStart(2, "0") + v; };

// valor em reais (número); txid só letras e números, até 25
export function brcode({ chave, nome, cidade, valor, txid, descricao }) {
  if (!cnpjOk(chave)) throw new Error("chave Pix CNPJ inválida");
  const v = Number(valor); if (!(v > 0) || v > 9999999) throw new Error("valor do Pix inválido");
  const tx = String(txid || "***").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
  const desc = descricao ? semAc(descricao).replace(/[^A-Za-z0-9 .\-]/g, "").slice(0, 40) : "";
  const conta = campo("00", "br.gov.bcb.pix") + campo("01", String(chave).replace(/\D/g, "")) + (desc ? campo("02", desc) : "");
  const s = campo("00", "01") + campo("26", conta) + campo("52", "0000") + campo("53", "986") + campo("54", v.toFixed(2)) + campo("58", "BR")
    + campo("59", semAc(nome).toUpperCase().slice(0, 25)) + campo("60", semAc(cidade).toUpperCase().slice(0, 15)) + campo("62", campo("05", tx)) + "6304";
  return s + crc16(s);
}

// lê um BR Code (para conferir o que foi gerado): devolve os campos e se o CRC bate
export function lerBrcode(s) {
  const out = {}; const parse = (str, o) => { let i = 0; while (i < str.length) { const id = str.slice(i, i + 2), n = Number(str.slice(i + 2, i + 4)); o[id] = str.slice(i + 4, i + 4 + n); i += 4 + n; } return o; };
  parse(s, out);
  const conta = parse(out["26"] || "", {}), adic = parse(out["62"] || "", {});
  return { crcOk: crc16(s.slice(0, -4)) === s.slice(-4), gui: conta["00"], chave: conta["01"], descricao: conta["02"] || "", valor: Number(out["54"]), moeda: out["53"], pais: out["58"], nome: out["59"], cidade: out["60"], txid: adic["05"] };
}

// ID da transação do comprovante (E2E do Pix tem 32 caracteres, começa com E; aceita outros formatos de banco com 10 a 40)
export const idTransacao = t => String(t || "").replace(/\s+/g, "").toUpperCase();
export const idTransacaoOk = t => /^[A-Z0-9]{10,40}$/.test(idTransacao(t));
