// E-mail com o link para o cliente fazer o próprio cadastro no Sistema LND (escolhe usuário e PIN).
// Só monta o texto e o HTML; quem envia é o sendEmail do api.mjs. O link só sai depois de um pagamento registrado.

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PRIMEIRO = s => String(s || "").trim().split(/\s+/)[0] || "";
const VERMELHO = "#d10f1f";

// Data e hora em que o link vence, no horário de Brasília (ex.: "17/12 às 13:04")
export function venceEm(ms) {
  const p = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms));
  const g = t => p.find(x => x.type === t)?.value || "";
  return `${g("day")}/${g("month")} às ${g("hour")}:${g("minute")}`;
}

// { contato, empresa, servico, link, exp, logo, horas }
export function conviteCadastro(d) {
  const ola = d.contato ? `Olá, ${PRIMEIRO(d.contato)}!` : "Olá!";
  const frase = `Seu pagamento${d.servico ? ` de ${d.servico}` : ""} foi confirmado. Agora é só fazer o seu cadastro no Sistema LND: você confere os dados da empresa e escolhe o seu nome de usuário e o seu PIN de acesso.`;
  const prazo = `O link vale até ${venceEm(d.exp)} (${d.horas || 48} horas) e funciona uma vez só. Se ele vencer, é só responder este e-mail que a LND manda outro.`;
  const aviso = "Não repasse este link: ele cria o acesso ao sistema em nome da sua empresa.";
  const subject = "Faça seu cadastro no Sistema LND · LND Produções";
  const text = [ola, "", frase, "", "Fazer meu cadastro:", d.link, "", prazo, aviso, "", "LND Produções · Rio de Janeiro · producoeslnd.com.br"].join("\n");
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f2f2f2">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;padding:24px 0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;font-family:Arial,Helvetica,sans-serif">
 <tr><td style="background:#0a0a0a;padding:22px 28px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
   <td style="vertical-align:middle">${d.logo ? `<img src="${esc(d.logo)}" width="64" height="64" alt="LND Produções" style="display:block;border:0">` : `<span style="color:#fff;font-size:22px;font-weight:bold">LND Produções</span>`}</td>
   <td style="vertical-align:middle;text-align:right;color:#bbbbbb;font-size:12px;letter-spacing:2px;text-transform:uppercase">Sistema LND</td>
  </tr></table></td></tr>
 <tr><td style="height:4px;background:${VERMELHO};font-size:0;line-height:0">&nbsp;</td></tr>
 <tr><td style="padding:28px 28px 8px">
  <p style="margin:0 0 10px;font-size:16px;color:#111">${esc(ola)}</p>
  <p style="margin:0;font-size:15px;line-height:1.55;color:#333">${esc(frase)}</p></td></tr>
 <tr><td style="padding:22px 28px" align="left">
  <a href="${esc(d.link)}" style="display:inline-block;background:${VERMELHO};color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:15px 26px;border-radius:10px">Fazer meu cadastro</a></td></tr>
 <tr><td style="padding:0 28px 8px;font-size:14px;line-height:1.5;color:#333">${esc(prazo)}</td></tr>
 <tr><td style="padding:0 28px 18px;font-size:13px;line-height:1.5;color:#666">${esc(aviso)}<br>Se o botão não abrir, copie e cole no navegador:<br><span style="word-break:break-all;color:#111">${esc(d.link)}</span></td></tr>
 <tr><td style="background:#0a0a0a;padding:16px 28px;color:#bbbbbb;font-size:12px;line-height:1.5">LND Produções · Rio de Janeiro · producoeslnd.com.br<br>Sua marca precisa aparecer. A gente produz.</td></tr>
</table></td></tr></table></body></html>`;
  return { subject, text, html };
}
