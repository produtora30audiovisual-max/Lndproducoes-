// Nota fiscal pronta para copiar: monta os campos da NFS-e de cada entrada do Financeiro (tomador, descrição, valor, competência)
// para o administrador colar no app NFS-e Mobile (Emissor Nacional). O sistema não emite a nota: isso pede o certificado A1.
// Aqui ficam só funções puras. A "nota emitida" fica na lista "notas-fiscais" ({ id: ref da entrada, numero, at, por }) e o CPF/CNPJ
// digitado à mão para quem não tem no cadastro fica em "notas-tomador" ({ id: fonte, doc, nome }). Nada de certificado, senha ou login.
import { mesExtenso } from "./recibo.mjs";

const so = s => String(s || "").replace(/\D/g, "");
const txt = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

function cpfOk(d) {
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += +d[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === +d[9] && dv(10) === +d[10];
}
function cnpjOk(d) {
  if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
  const dv = n => { const w = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]; let s = 0; for (let i = 0; i < n; i++) s += +d[i] * w[i]; const r = s % 11; return r < 2 ? 0 : 11 - r; };
  return dv(12) === +d[12] && dv(13) === +d[13];
}
// { doc: só números, tipo: "CPF" | "CNPJ" | "", ok, fmt: com pontuação }
export function docInfo(v) {
  const d = so(v);
  if (d.length === 11) return { doc: d, tipo: "CPF", ok: cpfOk(d), fmt: d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") };
  if (d.length === 14) return { doc: d, tipo: "CNPJ", ok: cnpjOk(d), fmt: d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5") };
  return { doc: d, tipo: "", ok: false, fmt: d };
}

// Quem é o tomador de cada entrada. Ordem: CPF/CNPJ digitado na tela da nota, cadastro do cliente, contrato do sistema (parte ou quem assinou).
// x = entrada do caixa; D = dados do caixa; docs = contratos-doc; manuais = notas-tomador
export function tomadorDe(x, { clients = [], contracts = [], avulsos = [], orders = [] }, docs = [], manuais = []) {
  const [tipo, id] = String(x.fonte || "").split(":");
  const src = tipo === "contrato" ? contracts.find(c => c.id === id) : tipo === "avulso" ? avulsos.find(o => o.id === id) : tipo === "venda" ? orders.find(o => o.id === id) : null;
  const cid = x.cid || src?.cid || "";
  const cl = cid ? clients.find(c => c.id === cid) : null, i = cl?.info || {};
  const ref = tipo === "contrato" ? { ct: id } : tipo === "avulso" ? { av: id } : null;
  const kd = ref ? docs.filter(d => d.tipo === "cliente" && d.status !== "cancelado" && (ref.ct ? d.ref?.ct === ref.ct : d.ref?.av === ref.av))
    .sort((a, b) => (b.status === "assinado") - (a.status === "assinado") || (b.created || 0) - (a.created || 0))[0] : null;
  const man = manuais.find(m => m.id === x.fonte);
  const cands = [[man?.doc, "digitado no Financeiro"], [i.cnpj, "cadastro do cliente"], [kd?.parte?.doc, "contrato do sistema"], [kd?.assinatura?.doc, "assinatura do contrato"]];
  let doc = null, origemDoc = "";
  for (const [v, o] of cands) { const d = docInfo(v); if (d.tipo) { doc = d; origemDoc = o; break; } }
  const email = [src?.email, src?.fin?.email, src?.buyer?.email, i.email, kd?.parte?.email].map(v => String(v || "").trim()).find(v => /^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(v)) || "";
  const nome = txt(man?.nome || i.razao || kd?.parte?.nome || src?.buyer?.company || cl?.name || x.cliente, 150);
  return { cid: cl && cl.status !== "excluido" ? cid : "", nome, doc: doc?.doc || "", docFmt: doc?.fmt || "", docTipo: doc?.tipo || "", docOk: !!doc?.ok, origemDoc, email,
    endereco: txt(i.endereco || kd?.parte?.endereco, 200), cidade: txt(i.cidade || kd?.parte?.cidade, 120) };
}

// Texto da descrição do serviço na nota
export function descricaoDe(x) {
  const mes = x.mensal && /^\d{4}-\d\d/.test(x.chave || "") ? x.chave.slice(0, 7) : "";
  return txt(x.desc, 200) + (mes ? ` · referente a ${mesExtenso(mes)}` : "");
}
