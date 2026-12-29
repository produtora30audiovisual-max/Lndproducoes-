// E-mails curtos do Sistema LND para clientes: conteúdo para aprovar e link para criar um PIN novo.
// Só monta o texto e o HTML (no mesmo layout do e-mail de cadastro); quem envia é o sendEmail do api.mjs.

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PRIMEIRO = s => String(s || "").trim().split(/\s+/)[0] || "";
const VERMELHO = "#d10f1f";
// *negrito* no estilo WhatsApp e quebra de linha viram HTML; o resto é escapado
const fmt = s => esc(s).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
const semAst = s => String(s ?? "").replace(/\*([^*\n]+)\*/g, "$1");
const RODAPE = "LND Produções · Rio de Janeiro · producoeslnd.com.br";

export function layout({ ola, paragrafos, botao, link, rodapeAviso, logo }) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f2f2f2">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;padding:24px 0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;font-family:Arial,Helvetica,sans-serif">
 <tr><td style="background:#0a0a0a;padding:22px 28px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
   <td style="vertical-align:middle">${logo ? `<img src="${esc(logo)}" width="64" height="64" alt="LND Produções" style="display:block;border:0">` : `<span style="color:#fff;font-size:22px;font-weight:bold">LND Produções</span>`}</td>
   <td style="vertical-align:middle;text-align:right;color:#bbbbbb;font-size:12px;letter-spacing:2px;text-transform:uppercase">Sistema LND</td>
  </tr></table></td></tr>
 <tr><td style="height:4px;background:${VERMELHO};font-size:0;line-height:0">&nbsp;</td></tr>
 <tr><td style="padding:28px 28px 8px">
  <p style="margin:0 0 10px;font-size:16px;color:#111">${esc(ola)}</p>
  ${paragrafos.map(p => `<p style="margin:0 0 10px;font-size:15px;line-height:1.55;color:#333">${fmt(p)}</p>`).join("")}</td></tr>
 <tr><td style="padding:14px 28px 22px" align="left">
  <a href="${esc(link)}" style="display:inline-block;background:${VERMELHO};color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:15px 26px;border-radius:10px">${esc(botao)}</a></td></tr>
 <tr><td style="padding:0 28px 18px;font-size:13px;line-height:1.5;color:#666">${rodapeAviso ? esc(rodapeAviso) + "<br>" : ""}Se o botão não abrir, copie e cole no navegador:<br><span style="word-break:break-all;color:#111">${esc(link)}</span></td></tr>
 <tr><td style="background:#0a0a0a;padding:16px 28px;color:#bbbbbb;font-size:12px;line-height:1.5">${RODAPE}<br>Sua marca precisa aparecer. A gente produz.</td></tr>
</table></td></tr></table></body></html>`;
  const text = [ola, "", ...paragrafos.flatMap(p => [semAst(p), ""]), botao + ":", link, "", ...(rodapeAviso ? [rodapeAviso, ""] : []), RODAPE].join("\n");
  return { html, text };
}

// { contato, empresa, n, prazo ("sex 19/12 às 08:50"), lembrete (bool), link, logo }
export function aprovacao(d) {
  const ola = d.contato ? `Olá, ${PRIMEIRO(d.contato)}!` : "Olá!";
  const qtd = d.n === 1 ? "1 conteúdo novo" : `${d.n} conteúdos novos`;
  const paragrafos = d.lembrete
    ? [`Ainda ${d.n === 1 ? "tem 1 conteúdo" : `tem ${d.n} conteúdos`} da LND esperando o seu ok.`, d.prazo ? `Para sair no horário combinado, aprove até ${d.prazo}. Depois disso o post vai para o próximo horário livre.` : "", "É só tocar no botão: você vê o vídeo e a legenda e aprova ou pede um ajuste ali mesmo, sem senha."]
    : [`A LND preparou ${qtd} para ${d.empresa || "a sua empresa"}.`, "Toque no botão para ver o vídeo e a legenda de cada um. Dá para aprovar tudo de uma vez ou pedir ajuste em algum, sem senha.", d.prazo ? `O primeiro está previsto para ${d.prazo}.` : ""];
  const subject = d.lembrete ? `Lembrete: ${d.n === 1 ? "1 conteúdo" : d.n + " conteúdos"} para aprovar · LND Produções` : `${d.n === 1 ? "Conteúdo novo" : d.n + " conteúdos novos"} para você aprovar · LND Produções`;
  return { subject, ...layout({ ola, paragrafos: paragrafos.filter(Boolean), botao: "Ver e aprovar", link: d.link, rodapeAviso: "Este link é da sua empresa. Quem tiver o link consegue aprovar os conteúdos.", logo: d.logo }) };
}

// { nome, link, validade ("18/12 às 15:30"), logo }
export function novoPin(d) {
  const ola = d.nome ? `Olá, ${PRIMEIRO(d.nome)}!` : "Olá!";
  const paragrafos = [`Recebemos um pedido para criar um PIN novo para o usuário "${d.usuario}" no Sistema LND.`, `Toque no botão e escolha o novo PIN. O link vale até ${d.validade} e funciona uma vez só.`];
  return { subject: "Criar um PIN novo · Sistema LND", ...layout({ ola, paragrafos, botao: "Criar PIN novo", link: d.link, rodapeAviso: "Se não foi você que pediu, ignore este e-mail: o seu PIN atual continua valendo.", logo: d.logo }) };
}

/* ---------- e-mails da leva de melhorias da operação (dez/2026) ---------- */
const brl = v => "R$ " + (Number(v) || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dataBr = d => d ? String(d).split("-").reverse().join("/") : "";

// Relatório do mês no layout da LND. { contato, empresa, mes ("dezembro de 2026"), texto, link, logo }
export function relatorio(d) {
  const ola = d.contato ? `Olá, ${PRIMEIRO(d.contato)}!` : "Olá!";
  const blocos = String(d.texto || "").replace(/\r/g, "").split(/\n{2,}/).map(x => x.trim()).filter(Boolean).slice(0, 30)
    .map(x => x.replace(/^#+\s*/gm, "").replace(/\*\*([^*\n]+)\*\*/g, "*$1*"));
  const paragrafos = [`Aqui está o resumo de ${d.mes} da ${d.empresa || "sua empresa"} com a LND Produções.`, ...blocos];
  return { subject: `Seu relatório de resultados · ${d.mes} · LND Produções`, ...layout({ ola, paragrafos, botao: "Ver no sistema", link: d.link, rodapeAviso: "O relatório também fica guardado no sistema, na tela Meu plano.", logo: d.logo }) };
}

// Pesquisa de satisfação. { contato, empresa, motivo ("a entrega do vídeo X" | "o seu mês com a LND"), link, logo }
export function pesquisa(d) {
  const ola = d.contato ? `Olá, ${PRIMEIRO(d.contato)}!` : "Olá!";
  const paragrafos = [`Queremos saber como foi ${d.motivo}.`, "São 10 segundos: uma nota de 0 a 10 e, se quiser, um comentário. A sua resposta vai direto para a equipe da LND."];
  return { subject: `Como foi com a LND? · ${d.empresa || "LND Produções"}`, ...layout({ ola, paragrafos, botao: "Dar minha nota", link: d.link, rodapeAviso: "", logo: d.logo }) };
}

// Pedido de avaliação no Google depois de uma entrega (Bloco 7). { contato, empresa, titulo, link (do Google), logo }
export function avaliacaoGoogle(d) {
  const ola = d.contato ? `Olá, ${PRIMEIRO(d.contato)}!` : "Olá!";
  const paragrafos = [`Esperamos que tenha gostado ${d.titulo ? `de "${d.titulo}"` : "do trabalho com a LND"}.`, "Se puder, conte como foi numa avaliação no Google. Leva um minuto e ajuda outras empresas a conhecer a LND."];
  return { subject: `Como foi com a LND?${d.empresa ? " · " + d.empresa : ""}`, ...layout({ ola, paragrafos, botao: "Avaliar a LND no Google", link: d.link, rodapeAviso: "", logo: d.logo }) };
}

// Lembrete de pagamento. { contato, empresa, servico, valor, venc (AAAA-MM-DD), atrasado (bool), pix, link (WhatsApp da LND), logo }
export function cobranca(d) {
  const ola = d.contato ? `Olá, ${PRIMEIRO(d.contato)}!` : "Olá!";
  const paragrafos = [
    d.atrasado ? `Passando para lembrar que o pagamento de *${d.servico}* venceu em ${dataBr(d.venc)} e ainda não aparece aqui para a gente.` : d.venc > d.hoje ? `Passando para lembrar que o pagamento de *${d.servico}* vence em ${dataBr(d.venc)}.` : `Passando para lembrar que o pagamento de *${d.servico}* vence hoje, ${dataBr(d.venc)}.`,
    `Valor: *${brl(d.valor)}*`,
    d.pix ? (/^pix\b/i.test(d.pix) ? d.pix : "Pix: " + d.pix) : "",
    "Se já pagou, desconsidere este e-mail e, se puder, mande o comprovante pelo WhatsApp. Qualquer dúvida, é só responder."];
  return { subject: d.atrasado ? `Pagamento em aberto · ${d.servico} · LND Produções` : d.venc > d.hoje ? `Pagamento vence em ${dataBr(d.venc)} · ${d.servico} · LND Produções` : `Pagamento vence hoje · ${d.servico} · LND Produções`, ...layout({ ola, paragrafos: paragrafos.filter(Boolean), botao: "Mandar o comprovante no WhatsApp", link: d.link, rodapeAviso: "", logo: d.logo }) };
}

// Lembrete de captação para o cliente, no dia anterior. { contato, empresa, data, hora, local, recado, link, logo }
export function lembreteDiaria(d) {
  const ola = d.contato ? `Olá, ${PRIMEIRO(d.contato)}!` : "Olá!";
  const paragrafos = [`Amanhã, ${dataBr(d.data)}, às ${d.hora}, a equipe da LND grava com a ${d.empresa || "sua empresa"}${d.local ? ", em " + d.local : ""}.`,
    d.recado ? "Para a gravação render:\n" + d.recado : "", "Se precisar mudar alguma coisa, é só chamar a gente no WhatsApp."];
  return { subject: `Gravação amanhã às ${d.hora} · LND Produções`, ...layout({ ola, paragrafos: paragrafos.filter(Boolean), botao: "Falar com a LND", link: d.link, rodapeAviso: "", logo: d.logo }) };
}

// Resumo do dia de uma pessoa da equipe. { nome, blocos: ["texto", ...], link, logo, n }
export function diaEquipe(d) {
  return { subject: `Seu dia na LND · ${d.n} ${d.n === 1 ? "item" : "itens"}`, ...layout({ ola: d.nome ? `Bom dia, ${PRIMEIRO(d.nome)}!` : "Bom dia!", paragrafos: d.blocos, botao: "Abrir o sistema", link: d.link, rodapeAviso: "Você recebe este resumo porque está na equipe do Sistema LND. Só chega quando tem algo para você.", logo: d.logo }) };
}
