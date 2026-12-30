// Ativação automática do parceiro na Rede LND (Léo, 27/12/2026): do "levar para a rede" até o card, sem o admin preencher nada.
// O admin só entra para revisar a entrega teste e aprovar ou pedir ajuste. Tudo aqui é função pura (sem leitura de Blobs).
// Lista fechada do que o parceiro recebe: pauta, dia, prazo e o link pessoal do painel. A entrega teste não tem valor (Léo, 28/12/2026).
// Nunca preço do cliente, plano, contrato nem Financeiro.

const area = (v, n) => String(v ?? "").replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f]/g, "").replace(/\r/g, "").trim().slice(0, n);
const brData = d => d ? d.split("-").reverse().join("/") : "";
const brl = v => "R$ " + (Math.round((Number(v) || 0) * 100) / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const primeiro = p => String(p?.nome || "").trim().split(/\s+/)[0] || "";
const somaDias = (k, n) => { const d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const RODAPE = ["", "Qualquer dúvida, é só chamar a LND no WhatsApp (21) 97013-1471.", "", "LND Produções"];

export const TITULO_TESTE = "Entrega teste rede LND";
export const HORA_TESTE = "09:00", FIM_TESTE = "11:00", PRAZO_DIAS = 3, LOCAL_TESTE = "Remoto";
export const LEMBRETES_H = [24, 48]; // sem Pix ou sem agenda: lembrete em 24h e em 48h depois do chamado

const LOGO_ORIGINAL = "https://producoeslnd.com.br/assets/home/imagem-0f69e7f205.png";
const BLOCO_LOGO = `Logo original da LND
Baixe e use este arquivo sem recriar, cortar ou esticar a logo.
${LOGO_ORIGINAL}`;
export const pautaComLogo = pauta => pauta.includes(LOGO_ORIGINAL) ? pauta : pauta + "\n\n" + BLOCO_LOGO;

export const PAUTA_PADRAO = `Entrega teste da Rede LND no padrão REC 3.0.

Gravação livre no Rio: escolha um lugar, um negócio ou uma pessoa da cidade e grave do seu jeito.

O que entregar:
- 1 vídeo vertical (9:16), de 30 a 60 segundos, editado e pronto para postar.
- Mande também o material bruto que você usou.

O que a LND confere no checklist REC 3.0:
- Logo original (se usar logo, sem esticar, cortar ou recriar).
- Legenda sem cobrir rosto e tronco de quem aparece.
- Áudio limpo, sem chiado nem vento.
- Formato certo: vertical 9:16, boa resolução.

Suba o vídeo pelo link da entrega, que chega assim que você aceitar este chamado no seu painel.

${BLOCO_LOGO}`;

export const REGRAS_PADRAO = `- O chamado chega no seu painel e por e-mail. Aceite ou recuse por lá, dentro do prazo para responder.
- Mantenha a agenda do painel em dia: o sistema só chama quem marcou o dia e o horário como livres.
- A entrega teste é só de avaliação: não tem valor, a LND não paga, você não paga e nada é descontado depois.
- Cada chamado de cliente já vem com o seu valor. O valor combinado não muda depois do aceite.
- Toda entrega passa pelo checklist REC 3.0: logo original, legenda sem cobrir rosto e tronco, áudio limpo e formato certo.
- Entregue até o prazo. Atraso e ajuste pedido entram no seu histórico.
- O repasse sai por Pix para a chave do seu painel depois da entrega aprovada.
- Nota baixa do cliente duas vezes seguidas pausa o parceiro até a LND revisar.
- O link do seu painel é pessoal. Não passe para ninguém. Se a LND gerar um link novo, o antigo para de funcionar.
- Fale com o cliente só no que o chamado pedir. Qualquer outro assunto, chame a LND.`;

// texto padrão das regras antes de 28/12/2026 (com "Cada chamado já vem com o seu valor" e sem a entrega teste sem valor).
// Config salva com esse texto exato passa para o padrão novo; texto que o admin editou fica como está.
export const REGRAS_ANTIGAS = [REGRAS_PADRAO.replace("- A entrega teste é só de avaliação: não tem valor, a LND não paga, você não paga e nada é descontado depois.\n", "").replace("Cada chamado de cliente já vem", "Cada chamado já vem")];
export const TESTE_SEM_VALOR = "Entrega de avaliação, sem valor: a LND não paga, você não paga e nada é descontado depois.";
export const cleanRegras = v => { const t = area(v, 4000); return REGRAS_ANTIGAS.includes(t) ? REGRAS_PADRAO : cleanTexto(v, REGRAS_PADRAO); };
export const cleanTexto = (v, padrao, n = 4000) => { const t = area(v, n); return t.length >= 10 ? t : padrao; };

// próximo dia útil depois de hoje: pula sábado, domingo e feriado nacional fixo
const FERIADOS = ["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"];
export function proximoDiaUtil(hoje) {
  let d = somaDias(hoje, 1);
  for (let i = 0; i < 14; i++) {
    const dw = new Date(d + "T12:00:00Z").getUTCDay();
    if (dw !== 0 && dw !== 6 && !FERIADOS.includes(d.slice(5))) return d;
    d = somaDias(d, 1);
  }
  return d;
}

// campos do chamado da entrega teste (sem valor: cleanEntrega grava R$ 0)
export function baseTeste({ hoje, pauta }) {
  const data = proximoDiaUtil(hoje);
  return { tipo: "teste", titulo: TITULO_TESTE, data, hora: HORA_TESTE, fim: FIM_TESTE, prazo: somaDias(data, PRAZO_DIAS), local: LOCAL_TESTE, regiao: "", pauta: cleanTexto(pauta, PAUTA_PADRAO) };
}

// o que falta no painel para o parceiro receber chamados e o repasse
export function faltas(p, hoje) {
  const F = [];
  if (!p?.pix?.chave) F.push("cadastrar a sua chave Pix (é para onde vai o repasse dos chamados de clientes)");
  if (!Object.keys(p?.disp || {}).some(d => d >= hoje)) F.push("marcar na agenda os dias e horários em que você está livre");
  return F;
}

// 1º aviso: chamado da entrega teste criado sozinho
// Mensagem do teste (Léo, 28/12/2026: "Seja direto"): sem nome, sem a linha do "sem valor" e sem o "Qualquer dúvida".
// É a mesma no WhatsApp e no e-mail do chamado; o e-mail da entrega teste traz depois a pauta e o que falta no painel.
const tituloTeste = e => e.titulo === TITULO_TESTE ? "entrega teste da rede LND" : String(e.titulo || "");
export function msgTeste(e, painel) {
  return [`Olá, aqui é da LND. Tem um chamado novo para você na Rede de Parceiros: teste de entrada, ${tituloTeste(e)}.`,
    e.data ? `Quando: ${brData(e.data)}${e.hora ? " às " + e.hora : ""}` : null, e.prazo ? `Prazo: ${brData(e.prazo)}` : null,
    `Aceite ou recuse no seu painel: ${painel || "(peça o link do painel à LND)"}`].filter(x => x !== null).join("\n");
}
export function emailChamadoTeste(e, p, painel, { hoje } = {}) {
  const F = faltas(p, hoje || e.data);
  return { assunto: `[LND] Sua entrega teste na Rede LND`, texto: [
    msgTeste(e, painel), "",
    "Pauta:", e.pauta, "",
    F.length ? "No mesmo painel, falta:\n" + F.map(x => "- " + x).join("\n") : null, F.length ? "" : null,
    "O link do painel é só seu. Não passe para ninguém.", "", "LND Produções"].filter(x => x !== null).join("\n") };
}

// lembrete de 24h e 48h: sem Pix ou sem agenda
export function emailLembrete(p, horas, painel, F) {
  return { assunto: `[LND] Falta pouco no seu painel da Rede LND`, texto: [
    `Olá, ${primeiro(p)}! Passando para lembrar ${horas >= 48 ? "de novo " : ""}o que falta no seu painel da Rede de Parceiros:`, "",
    ...F.map(x => "- " + x), "", `Abra o painel: ${painel}`, ...RODAPE].join("\n") };
}

// prazo da entrega teste venceu sem material: um aviso só
export function emailPrazoVencido(e, p, painel) {
  return { assunto: `[LND] O prazo da sua entrega teste passou`, texto: [
    `Olá, ${primeiro(p)}! O prazo da sua entrega teste "${e.titulo}" era ${brData(e.prazo)} e ainda não recebemos o material.`, "",
    "A LND foi avisada e vai falar com você sobre um novo prazo. Se você já gravou, chame a LND no WhatsApp.",
    painel ? "" : null, painel ? `Seu painel: ${painel}` : null, ...RODAPE].filter(x => x !== null).join("\n") };
}

// boas-vindas com as regras da rede: entra no e-mail da aprovação da entrega teste (um e-mail só)
export function boasVindas(regras) {
  return ["", "Seja bem-vindo à Rede LND. As regras da rede:", cleanTexto(regras, REGRAS_PADRAO)].join("\n");
}

// histórico de envios do parceiro (o admin vê em Perfil e histórico)
export const ENVIO_TIPOS = { teste: "Chamado da entrega teste", guia: "Guia de entrada (lembrete)", lembrete24: "Lembrete de 24h", lembrete48: "Lembrete de 48h", vencido: "Prazo da entrega teste vencido",
  oferta: "Chamado novo", entrega: "Entrega atribuída ou chamado aceito", revisao: "Resultado da revisão", boasvindas: "Aprovação e boas-vindas", cancelada: "Cancelamento", repasse: "Repasse" };
export const ENVIOS_MAX = 60;
export function registro({ tipo, canal = "email", assunto = "", ok, why = "", ent = "", at = Date.now() }) {
  return { at, tipo: Object.hasOwn(ENVIO_TIPOS, tipo) ? tipo : "outro", canal, assunto: String(assunto).slice(0, 200), ok: !!ok, why: ok ? "" : String(why || "").slice(0, 200), ent: String(ent || "").slice(0, 40) };
}

// o que a varredura faz com uma entrega teste automática (de 15 em 15 minutos)
const SEM_ENTREGA = ["oferta", "atribuida"];
const fimDoDia = d => new Date(d + "T23:59:59-03:00").getTime();
export function pendencias(e, p, { agora = Date.now(), hoje }) {
  const out = [];
  if (!e?.auto || e.tipo !== "teste" || ["cancelada", "recusada", "aprovada"].includes(e.status) || !p || p.situacao === "fora") return out;
  const F = faltas(p, hoje), desde = e.ofertadoEm || e.criado || agora;
  const alc = LEMBRETES_H.filter(h => agora - desde >= h * 3600e3), h = alc[alc.length - 1]; // atrasou a varredura: manda só o mais novo
  if (F.length && h && !e["lembrete" + h]) out.push({ acao: "lembrete", horas: h, faltas: F, marcar: alc });
  if (SEM_ENTREGA.includes(e.status) && e.prazo && agora > fimDoDia(e.prazo) && !e.vencido) out.push({ acao: "vencido" });
  return out;
}

// Boas-vindas do parceiro aprovado no teste de entrada (Léo, 28/12/2026): texto exatamente como ele escreveu, sem mudar uma palavra.
// Sai sozinho por e-mail na aprovação e fica pronto no botão "Boas-vindas no WhatsApp" da ficha (o mesmo texto está em sistema/index.html).
export const BOAS_VINDAS_MSG = "Oi, aqui é da LND Produções. Teu teste foi aprovado, seja bem-vindo à nossa Rede de Parceiros.\nA partir de agora os chamados chegam direto no teu painel. Tu aceita ou recusa por lá, entrega pelo sistema e recebe por entrega aprovada.\nPra não perder chamado, mantém sempre atualizados no teu painel: agenda de dias livres, chave Pix e contrato assinado.\nQualquer dúvida, fala com a gente por aqui. Bora trabalhar, a rede é tua também agora.";
