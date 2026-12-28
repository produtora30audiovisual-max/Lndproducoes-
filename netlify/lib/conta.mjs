// Conta LND Cliente (Léo, 28/12/2026, exceção do aplicativo): cadastro pelo site, confirmação por e-mail,
// link do app por e-mail e boas-vindas na liberação. Aqui ficam só as partes sem rede: limpeza dos dados,
// textos dos e-mails e a regra de quais partes do sistema o cliente pode chamar. Quem grava e envia é o api.mjs.

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PRIMEIRO = s => String(s || "").trim().split(/\s+/)[0] || "";
const VERMELHO = "#d10f1f";

export const CONF_HORAS = 24;      // link de confirmação do cadastro
export const RECEBER_MIN = 60;     // link do app pedido em Receber link do app
export const BEMVINDO_HORAS = 72;  // link do app no e-mail de boas-vindas da liberação
export const MAX_APARELHOS = 5;    // quantos aparelhos com o app aberto pelo link (o mais antigo sai)

export const normEmail = s => String(s || "").trim().toLowerCase().slice(0, 120);
const linha = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

// Formulário público Criar conta LND Cliente. Lança Error com a frase para a pessoa.
export function limpaCadastro(b, isEmail, validPin) {
  const nome = linha(b?.nome, 60), empresa = linha(b?.empresa, 80), email = normEmail(b?.email);
  let wa = String(b?.whatsapp || "").replace(/\D/g, "");
  if (wa.length === 13 && wa.startsWith("55")) wa = wa.slice(2);
  if (nome.length < 2) throw new Error("Digite o seu nome.");
  if (empresa.length < 2) throw new Error("Digite o nome da empresa.");
  if (!isEmail(email)) throw new Error("Digite um e-mail válido.");
  if (wa.length < 10 || wa.length > 11) throw new Error("Digite o WhatsApp com DDD, só números.");
  if (!validPin(b?.pin)) throw new Error("O PIN precisa ter de 4 a 8 números.");
  if (String(b?.pin) !== String(b?.pin2 ?? b?.pin)) throw new Error("Os dois PINs estão diferentes.");
  if (/^(\d)\1+$/.test(String(b.pin)) || "0123456789".includes(String(b.pin)) || "9876543210".includes(String(b.pin))) throw new Error("Escolha um PIN mais difícil: sem números repetidos ou em sequência.");
  return { nome, empresa, email, whatsapp: wa };
}

// Nome de usuário único (o login aceita o nome ou o e-mail): "Ana Souza", depois "Ana Souza (Loja X)", depois com número
export function nomeUnico(nome, empresa, usados) {
  const tem = n => usados.has(n.toLowerCase());
  if (!tem(nome)) return nome;
  const comEmp = `${nome} (${empresa})`.slice(0, 40);
  if (!tem(comEmp)) return comEmp;
  for (let i = 2; i < 999; i++) { const n = `${nome.slice(0, 34)} ${i}`; if (!tem(n)) return n; }
  return nome + " " + Date.now();
}

// ---------- trava no servidor: o que uma sessão de cliente pode chamar ----------
// Cliente (todos, Léo 28/12/2026: "Todos os clientes"): só os próprios pedidos (com mapa do trajeto, recados, aprovar,
// reclamar e avaliar), aprovar ou pedir ajuste da entrega, as próprias propostas, contratos, recibos e pagamentos,
// os avisos de aprovação, trocar o próprio PIN e a verificação em 2 etapas. Todo o resto do sistema devolve 403.
export function clientePode(m, a, b, c, d, e) {
  if (a === "me" && m === "GET" && !b) return true;
  if (a === "pin" && m === "POST" && !b) return true;
  if (a === "2fa") return true;
  if (a === "notif" && (m === "GET" || (b === "visto" && m === "POST"))) return true; // a lista do cliente vem vazia
  if (a === "pedidos") return b !== "fila" && b !== "config"; // o pedRota confere o dono de cada pedido
  if (a === "automacoes" && b === "cliente" && !c && m === "GET") return true;
  if (a === "conta" && ["painel", "propostas"].includes(b)) return true;
  if (a === "clients" && b && c === "posts" && d && e === "decide" && m === "POST") return true; // getClient confere o dono
  return false;
}

// ---------- e-mails ----------
function emailHtml({ ola, frases, botao, link, prazo, aviso, logo }) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f2f2f2">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;padding:24px 0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;font-family:Arial,Helvetica,sans-serif">
 <tr><td style="background:#0a0a0a;padding:22px 28px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
   <td style="vertical-align:middle">${logo ? `<img src="${esc(logo)}" width="64" height="64" alt="LND Produções" style="display:block;border:0">` : `<span style="color:#fff;font-size:22px;font-weight:bold">LND Produções</span>`}</td>
   <td style="vertical-align:middle;text-align:right;color:#bbbbbb;font-size:12px;letter-spacing:2px;text-transform:uppercase">LND Cliente</td>
  </tr></table></td></tr>
 <tr><td style="height:4px;background:${VERMELHO};font-size:0;line-height:0">&nbsp;</td></tr>
 <tr><td style="padding:28px 28px 8px">
  <p style="margin:0 0 10px;font-size:16px;color:#111">${esc(ola)}</p>
  ${frases.map(f => `<p style="margin:0 0 10px;font-size:15px;line-height:1.55;color:#333">${esc(f)}</p>`).join("")}</td></tr>
 <tr><td style="padding:14px 28px 22px" align="left">
  <a href="${esc(link)}" style="display:inline-block;background:${VERMELHO};color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:15px 26px;border-radius:10px">${esc(botao)}</a></td></tr>
 <tr><td style="padding:0 28px 8px;font-size:14px;line-height:1.5;color:#333">${esc(prazo)}</td></tr>
 <tr><td style="padding:0 28px 18px;font-size:13px;line-height:1.5;color:#666">${esc(aviso)}<br>Se o botão não abrir, copie e cole no navegador:<br><span style="word-break:break-all;color:#111">${esc(link)}</span></td></tr>
 <tr><td style="background:#0a0a0a;padding:16px 28px;color:#bbbbbb;font-size:12px;line-height:1.5">LND Produções · Rio de Janeiro · producoeslnd.com.br<br>Sua marca precisa aparecer. A gente produz.</td></tr>
</table></td></tr></table></body></html>`;
}
const PASSOS = ["No Android: toque em Instalar agora (ou no menu ⋮ e em Instalar app).", "No iPhone: abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início.", "Depois é só abrir pelo ícone LND Cliente, sem digitar nada."];
const AVISO = "Este link é só seu e abre a sua conta: não repasse. A LND nunca pede o seu PIN por e-mail ou WhatsApp.";
const RODAPE = "LND Produções · Rio de Janeiro · producoeslnd.com.br";
const monta = d => ({ subject: d.subject, text: [d.ola, "", ...d.frases.flatMap(f => [f, ""]), d.botao + ":", d.link, "", d.prazo, d.aviso, "", RODAPE].join("\n"), html: emailHtml(d) });

// { nome, link, logo }
export function emailConfirmacao(d) {
  return monta({ subject: "Confirme sua conta LND Cliente", ola: d.nome ? `Olá, ${PRIMEIRO(d.nome)}!` : "Olá!",
    frases: ["Recebemos o cadastro da sua conta LND Cliente. Toque no botão para confirmar o seu e-mail: em seguida abre a página para instalar o aplicativo no celular.",
      "Com a conta você pede orçamento ou gravação, acompanha a proposta, assina e paga o que é seu."],
    botao: "Confirmar minha conta", link: d.link, logo: d.logo,
    prazo: `O link vale por ${CONF_HORAS} horas e funciona uma vez só. Se ele vencer, é só fazer o cadastro de novo.`,
    aviso: "Se não foi você que fez este cadastro, ignore este e-mail: nada é criado sem a confirmação." });
}
// { nome, link, logo }
export function emailLinkApp(d) {
  return monta({ subject: "Seu link do aplicativo LND Cliente", ola: d.nome ? `Olá, ${PRIMEIRO(d.nome)}!` : "Olá!",
    frases: ["Aqui está o link para abrir a sua conta e instalar o aplicativo LND Cliente no celular, grátis e sem loja.", ...PASSOS],
    botao: "Abrir o LND Cliente", link: d.link, logo: d.logo,
    prazo: `O link vale por ${RECEBER_MIN} minutos e funciona uma vez só. Se ele vencer, peça outro em producoeslnd.com.br/conta.`,
    aviso: AVISO });
}
// { nome, empresa, link, logo }
export function emailBoasVindas(d) {
  return monta({ subject: "Bem-vindo à LND: sua conta LND Cliente está liberada", ola: d.nome ? `Olá, ${PRIMEIRO(d.nome)}!` : "Olá!",
    frases: [`Proposta aceita, contrato assinado e entrada paga: a conta${d.empresa ? ` da ${d.empresa}` : ""} está liberada. Agora você acompanha pelo aplicativo LND Cliente os seus pedidos, o profissional confirmado, a entrega para aprovar, o contrato e os pagamentos.`,
      "Para instalar o aplicativo no celular, grátis e sem loja:", ...PASSOS],
    botao: "Abrir o LND Cliente", link: d.link, logo: d.logo,
    prazo: `O link vale por ${BEMVINDO_HORAS} horas e funciona uma vez só. Se ele vencer, peça outro em producoeslnd.com.br/conta, em Receber link do app.`,
    aviso: AVISO });
}
