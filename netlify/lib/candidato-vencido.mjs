// Candidato vencido apaga do sistema (Léo, 01/01/2027): quem não cumpre o processo
// de candidatura no prazo é excluído automaticamente. Função pura: decide quem sai;
// quem apaga, avisa e guarda auditoria é a API, na varredura que já roda de 15 em 15 min.
// Proteções: nunca ativo/pausado/banido, teste aprovado, material em avaliação,
// entrega real, pagamento/repasse, prazo futuro ou automação pausada/aprovação.
import { estadoGuiaCandidato } from "./guia-candidato.mjs";

const INCOMPLETO = ["oferta", "atribuida", "ajuste", "recusada", "expirada", "cancelada"];
const brData = d => d ? String(d).split("-").reverse().join("/") : "";
const primeiro = p => String(p?.nome || "").trim().split(/\s+/)[0] || "";

// entrega teste que manda no prazo: a mais nova, mesmo cancelada (teste vencido
// cancelado à mão continua vencido; Leticia/Aurélio/João/Paulo/Gabriel entram)
export function testeDoPrazo(pid, entregas = []) {
  return entregas.filter(e => e.pid === pid && e.tipo === "teste")
    .sort((a, b) => (b.atualizado || b.criado || 0) - (a.atualizado || a.criado || 0))[0] || null;
}

// devolve { excluir, motivo, prazo, teste } — motivo pronto para e-mail/auditoria
export function decisaoExclusao(p, entregas = [], { hoje, modo = "automatico" } = {}) {
  const nao = motivo => ({ excluir: false, motivo, prazo: "", teste: null });
  if (!p || !["teste", "fora"].includes(p.situacao)) return nao("situação protegida");
  if (p.testeAprovado) return nao("teste aprovado");
  if (modo !== "automatico") return nao("automação em aprovação/desligada");
  if (estadoGuiaCandidato(p) !== "ativo") return nao("automação pausada/cancelada para o candidato");
  const minhas = entregas.filter(e => e.pid === p.id);
  if (minhas.some(e => e.tipo !== "teste")) return nao("tem entrega real");
  if (minhas.some(e => e.pagamento?.situacao && e.pagamento.situacao !== "cancelado")) return nao("tem pagamento/repasse");
  const e = testeDoPrazo(p.id, entregas);
  if (!e || !e.prazo) return nao("sem entrega teste com prazo");
  if (e.status === "aprovada") return nao("teste aprovado");
  if (e.status === "entregue") return nao("material em avaliação");
  if (!INCOMPLETO.includes(e.status)) return nao("estado do teste protegido");
  if (!hoje || e.prazo >= hoje) return nao("ainda no prazo");
  const motivo = e.status === "ajuste"
    ? `o ajuste pedido na entrega teste não foi reenviado até o prazo final (${brData(e.prazo)})`
    : `a entrega teste não foi concluída até o prazo (${brData(e.prazo)})`;
  return { excluir: true, motivo, prazo: e.prazo, teste: e };
}

export function emailExclusao(p, decisao) {
  return { assunto: "[LND] Sua candidatura na Rede LND foi encerrada", texto: [
    `Olá, ${primeiro(p)}! Sua candidatura na Rede de Parceiros LND foi encerrada e o cadastro foi excluído do sistema porque ${decisao.motivo}.`,
    "",
    "Isso não é banimento: você pode se candidatar de novo pelo site, completando o cadastro e cumprindo o processo dentro do prazo:",
    "https://producoeslnd.com.br/seja-parceiro/",
    "",
    "Qualquer dúvida, é só chamar a LND no WhatsApp (21) 97013-1471.",
    "",
    "LND Produções"].join("\n") };
}

// log mínimo de auditoria, fora da lista de parceiros (sem Pix, sem documento)
export function registroAuditoria(p, decisao, agora = Date.now()) {
  return { pid: p.id, nome: String(p.nome || "").slice(0, 80), email: String(p.email || "").slice(0, 120),
    prazo: decisao.prazo, motivo: decisao.motivo, excluidoEm: agora, por: "automação candidato vencido" };
}
