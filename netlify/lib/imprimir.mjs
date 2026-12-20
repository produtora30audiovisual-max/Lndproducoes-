// Versões de imprimir dos documentos do sistema: recibos, comprovante da equipe, ficha do contrato, recibo de compra do site
// e relatório de resultados. Cada uma é uma página limpa (sem menus), com a identidade da LND, que abre a janela de impressão
// sozinha e também tem o botão Imprimir. Funciona no computador e no celular (no celular, "Imprimir" também salva em PDF).
// Regra: nada aqui mostra transporte nem alimentação (informação interna da LND).

const brl = n => "R$ " + Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const brDate = k => (k ? String(k).slice(0, 10).split("-").reverse().join("/") : "");
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const mesExtenso = k => (/^\d{4}-\d\d/.test(k || "") ? `${MESES[+k.slice(5, 7) - 1]} de ${k.slice(0, 4)}` : "");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const VERMELHO = "#d10f1f";
export const LOGO = "/assets/home/imagem-47ec16c45a.png"; // logo original redonda, já publicada no site

// Página inteira: barra com Imprimir e Fechar (some no papel) + o documento numa folha branca
export function pagina({ titulo, corpo, auto = true }) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(titulo)} · LND Produções</title><link rel="icon" href="/favicon-48x48.png">
<style>
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#e9e9e9;font-family:Arial,Helvetica,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.barra{position:sticky;top:0;z-index:2;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;padding:12px;background:#0a0a0a;color:#fff}
.barra span{font-size:13px;color:#bbb}
.barra button{font:inherit;font-size:15px;font-weight:bold;border:0;border-radius:8px;padding:11px 20px;cursor:pointer}
.barra .imp{background:${VERMELHO};color:#fff}.barra .fec{background:#2a2a2a;color:#fff}
.folha{max-width:640px;margin:20px auto 40px;background:#fff;box-shadow:0 2px 14px rgba(0,0,0,.12)}
.folha > table{width:100%!important;max-width:100%!important}
.doc{font-size:14px;line-height:1.5}
.doc .topo{background:#0a0a0a;color:#fff;padding:22px 28px;display:flex;align-items:center;gap:16px}
.doc .topo img{width:64px;height:64px;display:block}
.doc .topo .tit{margin-left:auto;text-align:right}
.doc .topo .tit small{display:block;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#bbb}
.doc .topo .tit b{display:block;font-size:14px;margin-top:4px}
.doc .faixa{height:4px;background:${VERMELHO}}
.doc .sec{padding:20px 28px 4px}
.doc h2{margin:0 0 8px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#888;font-weight:normal}
.doc .valor{font-size:30px;font-weight:bold;color:${VERMELHO}}
.doc table.l{width:100%;border-collapse:collapse}
.doc table.l td,.doc table.l th{padding:8px 0;border-bottom:1px solid #eee;font-size:14px;text-align:left;vertical-align:top}
.doc table.l td.k{color:#666;width:44%}
.doc table.l td.v{font-weight:bold;text-align:right;overflow-wrap:anywhere}
.doc table.l th{color:#888;font-size:12px;font-weight:normal;text-transform:uppercase;letter-spacing:1px}
.doc table.l .dir{text-align:right}
.doc .texto p{margin:0 0 10px}
.doc .nota{padding:14px 28px 22px;color:#666;font-size:13px}
.doc .pe{background:#0a0a0a;color:#bbb;padding:16px 28px;font-size:12px;line-height:1.5}
@page{size:A4;margin:12mm}
@media print{
  html,body{background:#fff}
  .barra{display:none}
  .folha{margin:0 auto;box-shadow:none;max-width:none}
  .doc table.l tr,.doc .texto p{break-inside:avoid}
}
</style></head><body>
<div class="barra"><button class="imp" type="button" onclick="window.print()">Imprimir</button><button class="fec" type="button" onclick="window.close();setTimeout(function(){history.back()},200)">Fechar</button><span>No celular, a impressão também salva em PDF.</span></div>
<div class="folha">${corpo}</div>
${auto ? `<script>addEventListener("load",function(){setTimeout(function(){window.print()},450)})</script>` : ""}
</body></html>`;
}

// Página de erro no mesmo visual (sessão expirada, sem permissão, documento que não existe mais)
export function erro(msg) {
  return pagina({ titulo: "Documento", auto: false, corpo: `<div class="doc">${topo("Documento", "")}<div class="sec" style="padding-bottom:28px"><p style="font-size:15px">${esc(msg)}</p>
<p><a href="/sistema/" style="color:${VERMELHO};font-weight:bold">Abrir o sistema</a></p></div></div>` });
}

function topo(titulo, numero) {
  return `<div class="topo"><img src="${LOGO}" alt="LND Produções"><div class="tit"><small>${esc(titulo)}</small>${numero ? `<b>${esc(numero)}</b>` : ""}</div></div><div class="faixa"></div>`;
}
const rodape = `<div class="pe">LND Produções · Rio de Janeiro · producoeslnd.com.br<br>Sua marca precisa aparecer. A gente produz.</div>`;
const linhas = arr => `<table class="l">${arr.filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => `<tr><td class="k">${esc(k)}</td><td class="v">${esc(v)}</td></tr>`).join("")}</table>`;

// Ficha do contrato: dados do contrato e pagamentos registrados. As observações internas não saem no papel.
// ct: contrato gravado; cli: cliente ligado (pode faltar)
export function fichaContrato(ct, cli) {
  const i = cli?.info || {};
  const pags = Object.entries(ct.pagamentos || {}).sort(([a], [b]) => a.localeCompare(b));
  const tabela = pags.length ? `<table class="l"><tr><th>Referente a</th><th>Pago em</th><th>Forma</th><th class="dir">Valor</th></tr>${pags.map(([mes, p]) =>
    `<tr><td>${esc(ct.tipo === "unico" ? ({ sinal: "Sinal na contratação", saldo: "Saldo na entrega" }[p.parte] || "Pagamento único") : mesExtenso(mes))}</td><td>${esc(brDate(p.data))}</td><td>${esc(p.forma || "")}</td><td class="dir"><b>${esc(brl(p.valor))}</b></td></tr>`).join("")}</table>`
    : `<p style="color:#666">Nenhum pagamento registrado até agora.</p>`;
  return `<div class="doc">${topo("Ficha do contrato", ct.servico)}
<div class="sec"><h2>Contratante</h2>${linhas([["Nome", i.razao || ct.cliente || cli?.name], ["CPF/CNPJ", i.cnpj], ["Responsável", i.responsavel], ["Telefone", ct.telefone || i.telefone], ["E-mail", ct.email || i.email]])}</div>
<div class="sec"><h2>Contrato</h2>${linhas([["Serviço", ct.servico], ["Valor", brl(ct.valor) + (ct.tipo === "unico" ? (ct.sinalPct > 0 && ct.sinalPct < 100 ? ` (sinal de ${ct.sinalPct}% na contratação e saldo na entrega)` : " (pagamento único)") : " por mês")],
    ["Vencimento", ct.tipo === "unico" ? "" : `Todo dia ${ct.dia}`], ["Início", brDate(ct.inicio)], ["Fim", brDate(ct.fim)],
    ["Situação", ct.status === "encerrado" ? "Encerrado" : "Ativo"], ["Assinatura", ct.assinado === "sim" ? "Contrato assinado" : "Ainda não assinado"],
    ["Link do contrato assinado", ct.link || ""]])}</div>
<div class="sec"><h2>Pagamentos registrados</h2>${tabela}</div>
<div class="nota">Ficha emitida em ${esc(brDate(hojeSP()))} pelo Sistema LND.${ct.link ? " O contrato assinado completo fica no link acima; para imprimir o contrato em si, abra o link." : ""}</div>${rodape}</div>`;
}

// Recibo de compra feita no site (pedido pago pelo Mercado Pago ou Pix direto)
export function reciboVenda(o) {
  return `<div class="doc">${topo(o.renewal ? "Recibo de renovação" : "Recibo de compra", "Pedido " + o.id)}
<div class="sec"><p style="margin:0 0 6px;font-size:16px">Olá, ${esc(String(o.buyer?.name || "").split(" ")[0])}!</p>
<p style="margin:0;color:#333">${o.renewal ? "Sua assinatura foi renovada com sucesso." : "Confirmamos o seu pagamento. Obrigado pela confiança."}</p></div>
<div class="sec"><h2>Valor pago</h2><div class="valor">${esc(brl(o.amount))}</div></div>
<div class="sec">${linhas([["Recebido de", o.buyer?.name], ["Empresa", o.buyer?.company], ["Pacote", o.pkgName], ["Pagamento", `${o.payMethod || "Mercado Pago"}${o.paidDate ? " em " + brDate(o.paidDate) : ""}`],
    ["Período contratado", o.period?.label], ["Assinatura", o.mode === "assinatura" ? "Renovação automática mensal no cartão" : ""]])}</div>
<div class="nota">Este recibo comprova o valor acima recebido pela LND Produções. Se algum dado estiver errado, fale com a gente.</div>${rodape}</div>`;
}

// Relatório de resultados do cliente (o mesmo texto que vai por e-mail e aparece em Meu plano)
export function relatorio({ cliente, mes, text }) {
  const limpo = String(text || "").replace(/^#{1,4}\s*/gm, "").replace(/\*\*/g, "*");
  const par = limpo.split(/\n{2,}/).map(b => b.trim()).filter(Boolean)
    .map(b => `<p>${esc(b).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/\*/g, "").replace(/\n/g, "<br>")}</p>`).join("");
  return `<div class="doc">${topo("Relatório de resultados", mes ? mesExtenso(mes) : "")}
<div class="sec"><h2>Cliente</h2><p style="margin:0 0 6px;font-size:16px;font-weight:bold">${esc(cliente)}</p></div>
<div class="sec texto">${par || "<p>Relatório sem texto.</p>"}</div>
<div class="nota">Relatório preparado pela LND Produções.</div>${rodape}</div>`;
}

const hojeSP = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
