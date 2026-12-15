// Recibos por e-mail: recibo para o cliente (contrato e vídeo avulso) e comprovante para quem é da equipe.
// Só monta o texto e o HTML; quem envia é o sendEmail do api.mjs.
// Regra: o recibo do cliente nunca fala de transporte nem alimentação (informação interna da LND).
// O comprovante da equipe mostra só o pagamento daquela pessoa.

const brl = n => "R$ " + Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const brDate = k => (k ? String(k).slice(0, 10).split("-").reverse().join("/") : "");
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const mesExtenso = k => (/^\d{4}-\d\d/.test(k || "") ? `${MESES[+k.slice(5, 7) - 1]} de ${k.slice(0, 4)}` : "");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PRIMEIRO = s => String(s || "").trim().split(/\s+/)[0] || "";

// Número do recibo: LND-AAAAMM-XXXXXX (mês do pagamento + fim do código do pagamento)
export const numero = (id, data) => "LND-" + String(data || "").slice(0, 7).replace("-", "") + "-" + String(id || "").replace(/[^A-Za-z0-9]/g, "").slice(-6).toUpperCase();

const VERMELHO = "#d10f1f"; // vermelho LND
// Miolo do recibo (cabeçalho preto com a logo, valor em vermelho, linhas e rodapé). O e-mail embrulha este miolo
// num fundo cinza; a versão de imprimir (../lib/imprimir.mjs) usa o mesmo miolo numa folha branca.
function corpo({ titulo, numero: num, saudacao, frase, valor, linhas, rodape, logo }) {
  const rows = linhas.filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) =>
    `<tr><td style="padding:9px 0;border-bottom:1px solid #eee;color:#666;font-size:14px;width:44%">${esc(k)}</td><td style="padding:9px 0;border-bottom:1px solid #eee;color:#111;font-size:14px;font-weight:bold;text-align:right">${esc(v)}</td></tr>`).join("");
  return `<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;font-family:Arial,Helvetica,sans-serif">
 <tr><td style="background:#0a0a0a;padding:22px 28px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
   <td style="vertical-align:middle">${logo ? `<img src="${esc(logo)}" width="64" height="64" alt="LND Produções" style="display:block;border:0">` : `<span style="color:#fff;font-size:22px;font-weight:bold">LND Produções</span>`}</td>
   <td style="vertical-align:middle;text-align:right;color:#ffffff"><div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#bbbbbb">${esc(titulo)}</div><div style="font-size:14px;font-weight:bold;margin-top:4px">${esc(num)}</div></td>
  </tr></table></td></tr>
 <tr><td style="height:4px;background:${VERMELHO};font-size:0;line-height:0">&nbsp;</td></tr>
 <tr><td style="padding:28px 28px 8px">
  <p style="margin:0 0 6px;font-size:16px;color:#111">${esc(saudacao)}</p>
  <p style="margin:0;font-size:15px;line-height:1.5;color:#333">${esc(frase)}</p></td></tr>
 <tr><td style="padding:18px 28px 6px">
  <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#888">Valor</div>
  <div style="font-size:32px;font-weight:bold;color:${VERMELHO};margin-top:4px">${esc(brl(valor))}</div></td></tr>
 <tr><td style="padding:6px 28px 24px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
 <tr><td style="padding:0 28px 26px;font-size:13px;line-height:1.5;color:#666">${esc(rodape)}</td></tr>
 <tr><td style="background:#0a0a0a;padding:16px 28px;color:#bbbbbb;font-size:12px;line-height:1.5">LND Produções · Rio de Janeiro · producoeslnd.com.br<br>Sua marca precisa aparecer. A gente produz.</td></tr>
</table>`;
}
function html(d) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f2f2f2">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;padding:24px 0"><tr><td align="center">
${corpo(d)}</td></tr></table></body></html>`;
}
function texto({ titulo, numero: num, saudacao, frase, valor, linhas, rodape }) {
  return [`${titulo} · LND Produções`, num, "", saudacao, frase, "", `Valor: ${brl(valor)}`,
    ...linhas.filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => `${k}: ${v}`), "", rodape, "",
    "LND Produções · Rio de Janeiro · producoeslnd.com.br"].join("\n");
}
// papel: o mesmo recibo para imprimir (rodapé sem "guarde este e-mail")
function montar(d) { return { subject: d.assunto, text: texto(d), html: html(d), papel: corpo({ ...d, rodape: d.rodapePapel || d.rodape }) }; }

// Recibo para o cliente.
// tipo "contrato": { nome, doc, servico, mes, valor, data, forma }
// tipo "avulso":   { nome, doc, projeto, opcao, parte, valor, data, forma, total, pagoAte, falta }
export function reciboCliente(r, { id, logo } = {}) {
  const num = numero(id, r.data);
  const linhas = [["Recebido de", r.nome], ["CPF/CNPJ", r.doc]];
  let frase, ref;
  if (r.tipo === "avulso") {
    ref = r.projeto;
    frase = `Confirmamos o recebimento do ${r.parte === "sinal" ? "sinal" : r.parte === "saldo" ? "saldo" : "pagamento"} do projeto ${r.projeto}. Obrigado pela confiança.`;
    linhas.push(["Projeto", r.projeto], ["Serviço", r.opcao], ["Referente a", { sinal: "Sinal", saldo: "Saldo", parcela: "Parcela" }[r.parte] || "Pagamento"]);
  } else {
    ref = r.servico;
    frase = `Confirmamos o recebimento do pagamento de ${r.servico}${r.mes ? ` referente a ${mesExtenso(r.mes)}` : ""}. Obrigado pela confiança.`;
    linhas.push(["Serviço", r.servico], ["Referente a", r.mes ? mesExtenso(r.mes) : ""]);
  }
  linhas.push(["Data do pagamento", brDate(r.data)], ["Forma de pagamento", r.forma]);
  if (r.tipo === "avulso" && r.total) linhas.push(["Valor do projeto", brl(r.total)], ["Total já pago", brl(r.pagoAte)], ["Falta pagar", r.falta > 0 ? brl(r.falta) : "Quitado"]);
  return montar({ titulo: "Recibo de pagamento", numero: num, assunto: `Recibo de pagamento · ${ref} · LND Produções`, logo,
    saudacao: r.contato ? `Olá, ${PRIMEIRO(r.contato)}!` : "Olá!", frase, valor: r.valor, linhas,
    rodape: "Este recibo comprova o valor acima recebido pela LND Produções. Guarde este e-mail. Se algum dado estiver errado, é só responder.",
    rodapePapel: "Este recibo comprova o valor acima recebido pela LND Produções. Se algum dado estiver errado, fale com a gente." });
}

// Comprovante para quem é da equipe: { nome, mes, valor, data, forma }
export function comprovanteEquipe(r, { id, logo } = {}) {
  const num = numero(id, r.data);
  return montar({ titulo: "Comprovante de pagamento", numero: num, assunto: `Comprovante de pagamento · ${mesExtenso(r.mes)} · LND Produções`, logo,
    saudacao: `Olá, ${PRIMEIRO(r.nome)}!`, frase: `A LND Produções registrou um pagamento para você${r.mes ? `, referente aos trabalhos de ${mesExtenso(r.mes)}` : ""}.`,
    valor: r.valor, linhas: [["Pago a", r.nome], ["Referente a", r.mes ? `Cachê de ${mesExtenso(r.mes)}` : "Cachê"], ["Data do pagamento", brDate(r.data)], ["Forma de pagamento", r.forma]],
    rodape: "Confira se o valor caiu na sua conta. Se algo não bater, é só responder este e-mail.",
    rodapePapel: "Confira se o valor caiu na sua conta. Se algo não bater, fale com a LND." });
}
