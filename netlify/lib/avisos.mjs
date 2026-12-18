// E-mails curtos do Sistema LND para clientes: conteúdo para aprovar e link para criar um PIN novo.
// Só monta o texto e o HTML (no mesmo layout do e-mail de cadastro); quem envia é o sendEmail do api.mjs.

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PRIMEIRO = s => String(s || "").trim().split(/\s+/)[0] || "";
const VERMELHO = "#d10f1f";
const RODAPE = "LND Produções · Rio de Janeiro · producoeslnd.com.br";

function layout({ ola, paragrafos, botao, link, rodapeAviso, logo }) {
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
  ${paragrafos.map(p => `<p style="margin:0 0 10px;font-size:15px;line-height:1.55;color:#333">${esc(p)}</p>`).join("")}</td></tr>
 <tr><td style="padding:14px 28px 22px" align="left">
  <a href="${esc(link)}" style="display:inline-block;background:${VERMELHO};color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:15px 26px;border-radius:10px">${esc(botao)}</a></td></tr>
 <tr><td style="padding:0 28px 18px;font-size:13px;line-height:1.5;color:#666">${rodapeAviso ? esc(rodapeAviso) + "<br>" : ""}Se o botão não abrir, copie e cole no navegador:<br><span style="word-break:break-all;color:#111">${esc(link)}</span></td></tr>
 <tr><td style="background:#0a0a0a;padding:16px 28px;color:#bbbbbb;font-size:12px;line-height:1.5">${RODAPE}<br>Sua marca precisa aparecer. A gente produz.</td></tr>
</table></td></tr></table></body></html>`;
  const text = [ola, "", ...paragrafos.flatMap(p => [p, ""]), botao + ":", link, "", ...(rodapeAviso ? [rodapeAviso, ""] : []), RODAPE].join("\n");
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
