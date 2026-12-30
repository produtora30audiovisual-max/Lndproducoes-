// Guia de entrada do candidato a parceiro (Léo, 30/12/2026): acompanhar passo a passo até a entrega do teste,
// porque muita gente se cadastra e não conclui por dificuldade ou dúvida. Funções puras (sem Blobs, sem envio):
// o checklist sai só de dados reais já guardados (cadastro, foto, agenda, Pix, contrato, trilha e a entrega teste).
// Nada é marcado à mão e nada aqui expõe preço de cliente, margem, cachê de outro parceiro ou outro candidato:
// o candidato só vê o próprio andamento; o admin vê o funil de cada um.
import { telOk, fazCaptacao, ENT_STATUS } from "./parceiros.mjs";

export const LOGO_ORIGINAL = "https://producoeslnd.com.br/assets/home/imagem-0f69e7f205.png";
// conferência final da entrega teste (a mesma pauta padrão, em lista curta para conferir antes de subir)
export const CONFERENCIA_TESTE = [
  "Vídeo vertical 9:16, de 30 a 60 segundos, editado e pronto para postar",
  "Logo original da LND, sem recriar, cortar, esticar ou trocar as cores",
  "Legenda sem cobrir rosto e tronco, fora da área dos botões do Instagram (safe zone)",
  "Áudio limpo, sem chiado nem vento (confira no fone)",
  "Material bruto junto com o vídeo editado",
  "Links abertos: qualquer pessoa com o link consegue abrir (teste numa aba anônima)",
];
const brData = d => d ? String(d).split("-").reverse().join("/") : "";
const somaDias = (k, n) => { const d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const primeiro = p => String(p?.nome || "").trim().split(/\s+/)[0] || "";
const RODAPE = ["", "Qualquer dúvida, é só chamar a LND no WhatsApp (21) 97013-1471.", "", "LND Produções"];

// a entrega teste vigente do parceiro: a aprovada manda; senão a aberta mais nova; senão a última que não foi cancelada
export function entregaTeste(pid, entregas = []) {
  const L = entregas.filter(e => e.pid === pid && e.tipo === "teste" && e.status !== "cancelada")
    .sort((a, b) => (b.atualizado || b.criado || 0) - (a.atualizado || a.criado || 0));
  return L.find(e => e.status === "aprovada") || L.find(e => ["oferta", "atribuida", "entregue", "ajuste"].includes(e.status)) || L[0] || null;
}
// última movimentação conhecida do candidato (só campos que o sistema já grava)
export function ultimaMovimentacao(p, entregas = []) {
  const ts = [p?.criado, p?.ativadoEm, p?.atualizado, p?.dispEm, p?.fotoEm, p?.pix?.em, p?.contrato?.assinadoEm,
    ...Object.values(p?.trilha || {}), ...(p?.hist || []).map(h => h.at),
    ...entregas.filter(e => e.pid === p?.id && e.tipo === "teste").flatMap(e => [e.criado, e.ofertadoEm, e.aceitoEm, e.entregueEm, e.aprovadaEm, e.atualizado,
      ...(e.materiais || []).map(m => m.at), ...(e.revisoes || []).map(r => r.at), ...(e.recados || []).map(r => r.at)])];
  return Math.max(0, ...ts.map(x => Number(x) || 0)) || null;
}

/* Checklist de entrada. ctx: { hoje, foto (bool), pixConfere ({ok,motivo,pendente}|null),
   trilha ({feitos,total,concluida}), contratoAtual (bool), linkEntrega (url da página da entrega, se houver) }.
   Cada etapa: { id, titulo, estado: concluida|pendente|bloqueada, detalhe, acao: {rotulo, alvo}|null, propria }
   propria = a próxima ação é do candidato (false quando depende da LND). alvo = id da seção no painel do parceiro. */
export function guiaEntrada(p, entregas = [], ctx = {}) {
  if (!p || p.situacao !== "teste") return null;
  const hoje = ctx.hoje || new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const e = entregaTeste(p.id, entregas);
  const etapas = [];
  const add = (id, titulo, estado, detalhe, acao = null, propria = true) => etapas.push({ id, titulo, estado, detalhe, acao, propria });

  // 1) cadastro completo
  const faltaCad = [!/\S+\s+\S+/.test(String(p.nome || "")) && "nome completo", !telOk(p.whatsapp) && "WhatsApp com DDD",
    !/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(String(p.email || "")) && "e-mail (é por ele que chegam os avisos)", !p.tipo && "função"].filter(Boolean);
  add("cadastro", "Cadastro completo", faltaCad.length ? "pendente" : "concluida",
    faltaCad.length ? `Falta no seu cadastro: ${faltaCad.join(", ")}. Chame a LND para completar.` : "Nome, WhatsApp, e-mail e função conferidos.",
    faltaCad.length ? { rotulo: "Ver meu cadastro", alvo: "perfilCard" } : null);

  // 2) perfil e foto
  const faltaPerfil = [!ctx.foto && "sua foto de perfil",
    fazCaptacao(p) && !(p.regioes || []).length && "as regiões onde você grava",
    fazCaptacao(p) && !(p.equipamento || []).length && !p.equipObs && "o seu equipamento",
    !p.portfolio && !(p.port || []).some(x => x.status !== "recusado") && "o link do portfólio"].filter(Boolean);
  add("perfil", "Perfil e foto", faltaPerfil.length ? "pendente" : "concluida",
    faltaPerfil.length ? `Falta: ${faltaPerfil.join(", ")}.${!ctx.foto ? " A foto você sobe aqui no painel, no seu perfil." : " Se algo estiver errado, chame a LND."}` : "Foto, regiões, equipamento e portfólio prontos.",
    faltaPerfil.length ? { rotulo: "Completar meu perfil", alvo: "perfilCard" } : null);

  // 3) agenda
  const diasLivres = Object.keys(p.disp || {}).filter(d => d >= hoje).length;
  add("agenda", "Agenda de dias livres", diasLivres ? "concluida" : "pendente",
    diasLivres ? `${diasLivres} ${diasLivres === 1 ? "dia livre marcado" : "dias livres marcados"} na agenda.` : "Marque os dias e horários em que você está livre. Dia sem marcação conta como ocupado, e o sistema só chama quem marcou.",
    diasLivres ? null : { rotulo: "Marcar minha agenda", alvo: "agendaCard" });

  // 4) Pix cadastrado e titular conferido (nunca mostra a chave)
  const pix = ctx.pixConfere || null;
  if (!p.pix?.chave) add("pix", "Chave Pix conferida", "pendente",
    "Cadastre a sua chave Pix no seu nome: é para onde vai o repasse dos chamados depois que você entrar na rede.",
    { rotulo: "Cadastrar minha chave Pix", alvo: "pixCard" });
  else if (pix?.ok) add("pix", "Chave Pix conferida", "concluida", "Chave cadastrada e titular conferido.");
  else add("pix", "Chave Pix conferida", "bloqueada",
    `A chave está cadastrada, mas o titular ainda não conferiu: ${pix?.motivo || "conferência pendente"}. Corrija para uma chave no seu nome (CPF do contrato, CNPJ do seu MEI, seu e-mail ou seu celular do cadastro) ou chame a LND para conferir com você. Sem conferir, o repasse fica travado.`,
    { rotulo: "Corrigir minha chave Pix", alvo: "pixCard" });

  // 5) contrato assinado
  const assinado = !!p.contrato?.assinadoEm, atual = ctx.contratoAtual !== false;
  add("contrato", "Contrato da Rede LND assinado", assinado && atual ? "concluida" : "pendente",
    assinado && atual ? "Contrato assinado no painel." : assinado ? "O contrato da rede mudou depois da sua assinatura: leia e assine a versão nova aqui no painel." : "Leia e assine o contrato aqui no painel, com nome completo e CPF. Sem assinar, você não recebe chamado de cliente.",
    assinado && atual ? null : { rotulo: "Assinar o contrato", alvo: "ctCard" });

  // 6) trilha REC 3.0
  const tr = ctx.trilha || { feitos: 0, total: 4, concluida: false };
  add("trilha", "Trilha REC 3.0", tr.concluida ? "concluida" : "pendente",
    tr.concluida ? `Trilha concluída (${tr.feitos} de ${tr.total} módulos).` : `Você fez ${tr.feitos} de ${tr.total} módulos. É o padrão de qualidade da LND: logo original, legenda sem cobrir rosto e tronco, áudio limpo e formato certo.`,
    tr.concluida ? null : { rotulo: "Fazer a trilha REC 3.0", alvo: "trilhaCard" });

  // 7) entrega teste aceita
  if (!e) add("aceite", "Aceitar a entrega teste", "bloqueada",
    "A LND ainda vai criar a sua entrega teste. Quando criar, o chamado aparece aqui no painel e chega por e-mail.", null, false);
  else if (e.status === "oferta") add("aceite", "Aceitar a entrega teste", "pendente",
    `O chamado "${e.titulo}" está esperando o seu aceite${e.prazo ? `, com entrega até ${brData(e.prazo)}` : ""}. Aceite para ver a pauta completa e o lugar de subir o material.`,
    { rotulo: "Aceitar a entrega teste", alvo: "chamadosCard" });
  else if (["recusada", "expirada"].includes(e.status)) add("aceite", "Aceitar a entrega teste", "bloqueada",
    "A entrega teste foi recusada ou venceu sem aceite. Chame a LND para ela criar uma nova.", null, false);
  else add("aceite", "Aceitar a entrega teste", "concluida",
    `Entrega teste aceita${e.data ? ` para ${brData(e.data)}${e.hora ? " às " + e.hora : ""}` : ""}${e.prazo ? `, com prazo até ${brData(e.prazo)}` : ""}.`);

  // 8) material enviado
  const temMaterial = !!(e && ((e.materiais || []).length || ["entregue", "aprovada"].includes(e.status)));
  if (!e || ["oferta", "recusada", "expirada"].includes(e.status)) add("material", "Enviar o material do teste", "bloqueada",
    "Depois de aceitar, grave e suba o vídeo editado junto com o material bruto, pelo link da entrega.", null, false);
  else if (e.status === "ajuste") add("material", "Enviar o material do teste", "pendente",
    "A LND pediu ajuste na sua entrega. Corrija o que foi pedido e suba a nova versão pelo link da entrega.",
    ctx.linkEntrega ? { rotulo: "Subir a nova versão", alvo: "trabalhosCard", link: ctx.linkEntrega } : { rotulo: "Ver o ajuste pedido", alvo: "trabalhosCard" });
  else if (temMaterial) add("material", "Enviar o material do teste", "concluida", "Material recebido pela LND.");
  else add("material", "Enviar o material do teste", "pendente",
    `Grave e suba o vídeo editado (9:16, 30 a 60 segundos) junto com o material bruto${e.prazo ? ` até ${brData(e.prazo)}` : ""}, pelo link da entrega.`,
    ctx.linkEntrega ? { rotulo: "Subir o material", alvo: "trabalhosCard", link: ctx.linkEntrega } : { rotulo: "Ver minha entrega teste", alvo: "trabalhosCard" });

  // 9) avaliação e aprovação
  if (e?.status === "aprovada" || p.testeAprovado) add("avaliacao", "Avaliação e aprovação", "concluida",
    "Entrega teste aprovada no padrão REC 3.0. Você entra na rede e passa a receber chamados de clientes.");
  else if (e?.status === "entregue") add("avaliacao", "Avaliação e aprovação", "bloqueada",
    "Material em avaliação pela LND, no checklist REC 3.0. Você recebe o resultado por e-mail e aqui no painel.", null, false);
  else if (e?.status === "ajuste") add("avaliacao", "Avaliação e aprovação", "pendente",
    "A LND pediu ajuste antes de aprovar. Depois que você subir a nova versão, ela avalia de novo.",
    { rotulo: "Ver o ajuste pedido", alvo: "trabalhosCard" });
  else add("avaliacao", "Avaliação e aprovação", "bloqueada",
    "Depois que o material chegar, a LND avalia no checklist REC 3.0 e aprova ou pede ajuste, com o motivo exato.", null, false);

  const feitas = etapas.filter(x => x.estado === "concluida").length;
  const restantes = etapas.filter(x => x.estado !== "concluida");
  const proxima = restantes.find(x => x.propria) || restantes[0] || null;
  return {
    percentual: Math.round(feitas / etapas.length * 100), feitas, total: etapas.length, restantes: restantes.length,
    etapas, proxima, bloqueio: proxima ? proxima.detalhe : "",
    ultimaMovimentacao: ultimaMovimentacao(p, entregas),
    teste: e ? { id: e.id, titulo: e.titulo, status: e.status, statusNome: ENT_STATUS[e.status] || e.status,
      data: e.data || "", hora: e.hora || "", prazo: e.prazo || "", pauta: e.pauta || "", link: ctx.linkEntrega || "",
      semValor: "Entrega de avaliação, sem valor: a LND não paga, você não paga e nada é descontado depois.",
      logo: LOGO_ORIGINAL, conferencia: CONFERENCIA_TESTE } : null,
  };
}

/* Lembretes do guia (a varredura de 15 em 15 min chama; quem envia e grava a duplicidade é a API).
   Devolve só o que está devido agora, cada um com chave única por candidato/etapa para nunca repetir:
   - parado24: 24h sem avançar, com a etapa exata que falta (a entrada em teste e o ajuste pedido já têm
     e-mail próprio na criação da entrega e na revisão; aqui ficam os que faltavam);
   - prazo48 e prazoDia: 48h antes do prazo e no dia do prazo, se o material ainda não chegou. */
export function lembretesGuia(p, entregas = [], { agora = Date.now(), hoje, guia } = {}) {
  if (!p || p.situacao !== "teste" || !guia || !guia.restantes) return [];
  const out = [], e = entregaTeste(p.id, entregas);
  const ult = guia.ultimaMovimentacao || p.criado || agora;
  if (guia.proxima?.propria && agora - ult >= 24 * 3600e3)
    out.push({ tipo: "parado24", etapa: guia.proxima.id, chave: `parado24:${guia.proxima.id}:${Math.floor(ult / 864e5)}` });
  const materialPendente = e && ["oferta", "atribuida", "ajuste"].includes(e.status) && e.prazo;
  if (materialPendente && hoje) {
    if (somaDias(hoje, 2) === e.prazo) out.push({ tipo: "prazo48", etapa: "material", chave: `prazo48:${e.id}` });
    if (hoje === e.prazo) out.push({ tipo: "prazoDia", etapa: "material", chave: `prazoDia:${e.id}` });
  }
  return out;
}

// texto do lembrete: etapa exata + link do painel (sem WhatsApp manual, sem QR, sem dado de cliente)
export function emailGuia(p, guia, lembrete, painel) {
  const etapa = guia.etapas.find(x => x.id === lembrete.etapa) || guia.proxima;
  const prazo = guia.teste?.prazo ? brData(guia.teste.prazo) : "";
  const cabeca = lembrete.tipo === "prazo48" ? `Faltam 2 dias para o prazo da sua entrega teste${prazo ? ` (${prazo})` : ""}.`
    : lembrete.tipo === "prazoDia" ? `Hoje é o dia do prazo da sua entrega teste${prazo ? ` (${prazo})` : ""}.`
    : lembrete.tipo === "entrada" ? "Você entrou na Rede LND em teste. Este é o passo a passo para concluir a sua entrada, uma etapa de cada vez."
    : lembrete.tipo === "ajuste" ? "A LND pediu um ajuste na sua entrega teste. Antes de subir a nova versão, confira a lista abaixo."
    : lembrete.tipo === "vencido" ? `O prazo da sua entrega teste${prazo ? ` (${prazo})` : ""} passou e o material ainda não chegou.`
    : "Passando para te ajudar a concluir a sua entrada na Rede LND, sem travar no meio do caminho.";
  return { assunto: `[LND] Sua entrada na Rede LND: falta ${etapa ? etapa.titulo.toLowerCase() : "pouco"}`.slice(0, 200), texto: [
    `Olá, ${primeiro(p)}! ${cabeca}`, "",
    `Você já fez ${guia.feitas} de ${guia.total} etapas (${guia.percentual}%).`,
    etapa ? `Próxima etapa: ${etapa.titulo}. ${etapa.detalhe}` : null, "",
    "Antes de subir o material, confira: vídeo 9:16 de 30 a 60 segundos, logo original sem recriar, legenda sem cobrir rosto e tronco, áudio limpo, material bruto junto e links abertos para qualquer pessoa com o link.",
    "A entrega teste é só de avaliação, sem valor: a LND não paga, você não paga e nada é descontado depois.", "",
    `Continue pelo seu painel: ${painel || "(peça o link do painel à LND)"}`,
    "O link do painel é só seu. Não passe para ninguém.", ...RODAPE].filter(x => x !== null).join("\n") };
}

/* ---------- autonomia do admin sobre a automação (Léo, 30/12/2026) ----------
   O processo é completamente automatizado, mas o administrador manda: modo global
   (automático / pedir aprovação / desligado) e pausa/cancelamento por candidato.
   Só lembrete do guia respeita o controle; aviso operacional crítico (chamado criado,
   ajuste pedido, aprovação) continua saindo e registrado no painel. */
export const GUIA_MODOS = { automatico: "Automático", aprovacao: "Pedir aprovação", desligado: "Desligado" };
export const GUIA_ESTADOS = { ativo: "Automação ativa", pausado: "Automação pausada", cancelado: "Automação cancelada" };
export const GATILHO_NOME = { entrada: "Entrada em teste (passo a passo)", parado24: "24h sem avançar",
  prazo48: "48h antes do prazo", prazoDia: "Dia do prazo", ajuste: "Ajuste pedido (conferência)", vencido: "Prazo vencido" };
const txtCurto = (v, n) => String(v || "").replace(/[<>]/g, "").trim().slice(0, n);
const histLimpo = h => (Array.isArray(h) ? h : []).slice(-30).map(x => ({ at: Number(x?.at) || 0,
  por: txtCurto(x?.por, 60), acao: txtCurto(x?.acao, 40), detalhe: txtCurto(x?.detalhe, 200) })).filter(x => x.at);
// config global guardada em parceiros-config.guiaAuto; padrão automático (como já estava no ar)
export function cleanGuiaAuto(c = {}) {
  const modo = Object.hasOwn(GUIA_MODOS, c?.modo) ? c.modo : "automatico";
  return { modo, por: txtCurto(c?.por, 60), at: Number(c?.at) || null, historico: histLimpo(c?.historico) };
}
export const estadoGuiaCandidato = p => Object.hasOwn(GUIA_ESTADOS, p?.guiaAuto?.estado) ? p.guiaAuto.estado : "ativo";
// o que fazer com um lembrete devido: enviar sozinho, virar pendência de aprovação, ou nada
export function decisaoLembrete(modo, estado) {
  if (estado !== "ativo" || modo === "desligado") return "nada";
  return modo === "aprovacao" ? "aprovar" : "enviar";
}
// item da fila de aprovações: um por candidato+gatilho/chave, para nunca duplicar nem voltar depois de decidido
export function itemAprovacao(p, guia, lembrete, { agora = Date.now(), resumo = "" } = {}) {
  const etapa = guia?.etapas?.find(x => x.id === lembrete.etapa) || guia?.proxima || null;
  return { id: `ga-${p.id}-${lembrete.chave}`.replace(/[^a-zA-Z0-9-]/g, "-").slice(0, 120),
    pid: p.id, nome: txtCurto(p.nome, 80), chave: String(lembrete.chave).slice(0, 120),
    tipo: lembrete.tipo, gatilho: GATILHO_NOME[lembrete.tipo] || lembrete.tipo,
    etapa: lembrete.etapa || etapa?.id || "", etapaTitulo: etapa?.titulo || "",
    percentual: guia?.percentual ?? null, feitas: guia?.feitas ?? null, total: guia?.total ?? null,
    prazo: guia?.teste?.prazo || "", resumo: txtCurto(resumo || etapa?.detalhe || "", 400),
    status: "pendente", criadoEm: agora, decididoEm: null, por: "", nota: "" };
}
// decisão do admin sobre o item: só pendente decide; aprovado/recusado não volta
export function decidirAprovacao(item, decisao, por, agora = Date.now()) {
  if (!item || item.status !== "pendente") return null;
  if (!["aprovado", "recusado"].includes(decisao)) return null;
  return { ...item, status: decisao, decididoEm: agora, por: txtCurto(por, 60) };
}
