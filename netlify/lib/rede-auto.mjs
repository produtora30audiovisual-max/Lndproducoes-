// Rede LND no automático (Léo, 27/12/2026): contrato do parceiro, trilha REC 3.0, indicação, recrutamento assistido,
// conferência do titular da chave Pix, recibo, nota fiscal do MEI e relatório mensal. Funções puras (sem Blobs).
// Lista fechada do que o parceiro recebe: o trabalho dele, o valor DELE e o que ele mesmo cadastrou. Nunca preço do cliente,
// plano, contrato de cliente nem Financeiro. Nada daqui vai para o cliente.
import crypto from "node:crypto";
import { CHECK } from "./parceiros.mjs";

const area = (v, n) => String(v ?? "").replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f]/g, "").replace(/\r/g, "").trim().slice(0, n);
const txt = (v, n) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
const soDig = s => String(s || "").replace(/\D/g, "");
const brl = v => "R$ " + (Math.round((Number(v) || 0) * 100) / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const primeiro = p => String(p?.nome || "").trim().split(/\s+/)[0] || "";
const RODAPE = ["", "Qualquer dúvida, é só chamar a LND no WhatsApp (21) 97013-1471.", "", "LND Produções"];
export const cpfOk = d => { d = soDig(d); if (!/^\d{11}$/.test(d) || /^(\d)\1+$/.test(d)) return false; const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += +d[i] * (n + 1 - i); const r = s * 10 % 11; return r === 10 ? 0 : r; }; return dv(9) === +d[9] && dv(10) === +d[10]; };
export const cnpjOk = d => { d = soDig(d); if (!/^\d{14}$/.test(d) || /^(\d)\1+$/.test(d)) return false; const dv = n => { const w = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]; let s = 0; for (let i = 0; i < n; i++) s += +d[i] * w[i]; const r = s % 11; return r < 2 ? 0 : 11 - r; }; return dv(12) === +d[12] && dv(13) === +d[13]; };

/* ---------- contrato do parceiro (comando 4 da 2ª lista) ---------- */
// O parceiro assina no painel dele: nome completo, CPF e o aceite. Fica guardado na ficha com a data, a hora, o endereço de IP
// e o código do texto assinado (se o texto mudar, o código muda). Sem assinar, ele não recebe chamado.
// Texto padrão escrito por mim: vale revisar com advogado antes de usar em disputa.
export const CONTRATO_PADRAO = `CONTRATO DE PARCERIA DA REDE LND

Partes: LND Produções ("LND") e o profissional que assina abaixo ("Parceiro"), que presta serviços de captação e/ou edição de vídeo como autônomo, sem vínculo de emprego, sem exclusividade e sem subordinação.

1. Chamados. A LND oferece trabalhos pelo painel do Parceiro. O Parceiro aceita ou recusa cada chamado. O valor de cada chamado vem informado antes do aceite e não muda depois dele.
2. Padrão de qualidade. Toda entrega passa pelo checklist REC 3.0 (logo original, legenda sem cobrir rosto e tronco, áudio limpo e formato certo). Ajuste pedido, atraso, não comparecimento e atraso sem aviso entram na nota e no histórico do Parceiro, pela regra da rede.
3. Pagamento. O repasse sai por Pix, para a chave cadastrada pelo Parceiro no nome dele, depois da entrega aprovada. O Parceiro emite a nota fiscal do serviço quando for MEI ou empresa.
4. Sigilo. O Parceiro não divulga, copia nem usa dados, roteiros, materiais, preços, estratégias ou informações dos clientes e da LND fora do chamado, durante e depois desta parceria. O Parceiro não fala com o cliente sobre valores nem oferece serviço por fora ao cliente apresentado pela LND.
5. Uso de imagem e direitos sobre o material. O material captado e editado nos chamados é do cliente e da LND, que podem usar, editar e publicar sem prazo. O Parceiro autoriza a LND a usar o nome, a foto e o portfólio dele na Rede LND (card, media kit e vitrine). O Parceiro só usa trabalhos feitos pela LND no próprio portfólio com autorização da LND.
6. Conduta. O Parceiro chega no horário, faz o check-in pelo painel, trata o cliente com respeito e segue a pauta. Qualquer assunto fora da pauta, ele chama a LND.
7. Saída. Qualquer parte encerra a parceria quando quiser, por aviso no painel ou na conversa com a LND. Os chamados já aceitos são concluídos ou cancelados de comum acordo.
8. Assinatura eletrônica. As partes aceitam a assinatura eletrônica deste contrato pelo painel do Parceiro, com registro de data, hora, endereço de IP e código do texto, nos termos da MP 2.200-2/2001 e da Lei 14.063/2020.`;
export const hashTexto = t => crypto.createHash("sha256").update(String(t || "")).digest("hex").slice(0, 16);
export function cleanAssinatura(b = {}, { nomeCadastro = "", texto }) {
  const nome = txt(b.nome, 100);
  if (nome.split(/\s+/).length < 2) throw new Error("Escreva o seu nome completo, como no documento.");
  const cpf = soDig(b.cpf); if (!cpfOk(cpf)) throw new Error("Confira o CPF.");
  if (b.aceite !== true) throw new Error("Marque que leu e aceita o contrato.");
  if (b.hash !== hashTexto(texto)) throw new Error("O contrato mudou enquanto você lia. Abra de novo e confira.");
  return { nome, cpf, hash: hashTexto(texto), confere: !nomeCadastro || nome.toLowerCase().includes(String(nomeCadastro).trim().split(/\s+/)[0].toLowerCase()) };
}
export const cpfMasc = c => c ? `***.${String(c).slice(3, 6)}.${String(c).slice(6, 9)}-**` : "";

/* ---------- conferência do titular da chave Pix (comando 14 da 2ª lista) ---------- */
// O Mercado Pago não mostra o titular da chave antes de um Pix de verdade. O que dá para conferir hoje, sem mostrar dado bancário:
// chave CPF = o CPF do contrato assinado; CNPJ = o CNPJ do MEI cadastrado no painel; e-mail = o e-mail do cadastro;
// celular = o WhatsApp do cadastro. Chave aleatória não dá para conferir: trava o repasse até o admin conferir com o parceiro.
export function conferePix(p) {
  const x = p?.pix; if (!x?.chave) return { ok: false, motivo: "sem chave" };
  if (x.conferido) return { ok: true, conferido: true, motivo: "conferida pelo admin" };
  const t = x.tipo, c = x.chave;
  if (t === "cpf") return p.contrato?.cpf ? (c === p.contrato.cpf ? { ok: true, motivo: "CPF da chave igual ao CPF do contrato" } : { ok: false, motivo: "o CPF da chave não é o CPF do contrato assinado" }) : { ok: false, pendente: true, motivo: "falta assinar o contrato (com o CPF) para conferir a chave" };
  if (t === "cnpj") return p.mei?.cnpj ? (c === p.mei.cnpj ? { ok: true, motivo: "CNPJ da chave igual ao CNPJ do MEI" } : { ok: false, motivo: "o CNPJ da chave não é o CNPJ do MEI cadastrado" }) : { ok: false, pendente: true, motivo: "falta cadastrar o CNPJ do MEI no painel para conferir a chave" };
  if (t === "email") return String(p.email || "").toLowerCase() === c ? { ok: true, motivo: "e-mail da chave igual ao do cadastro" } : { ok: false, motivo: "o e-mail da chave não é o e-mail do cadastro" };
  if (t === "telefone") { const w = soDig(p.whatsapp); const w55 = w.length <= 11 ? "55" + w : w; return "+" + w55 === c ? { ok: true, motivo: "celular da chave igual ao WhatsApp do cadastro" } : { ok: false, motivo: "o celular da chave não é o WhatsApp do cadastro" }; }
  return { ok: false, motivo: "chave aleatória: não dá para conferir o titular sozinho" };
}

/* ---------- trilha REC 3.0 (comando 10 da 2ª lista) ---------- */
// Um módulo por item do checklist. O admin cola o link do vídeo de cada módulo; sem vídeo, o módulo mostra o guia em texto.
// Reprovação de um item no checklist libera (e pede) o módulo exato daquele erro.
const GUIA = {
  logo: "Use sempre o arquivo original da logo do cliente. Não estique, não corte, não recrie nem troque as cores. Sem a logo original, peça à LND antes de editar.",
  legenda: "A legenda nunca cobre o rosto e o tronco de quem fala: a pessoa é a protagonista. Blocos e efeitos entram de baixo para cima, no terço de baixo da tela.",
  audio: "Grave com microfone perto de quem fala, longe de vento, ar-condicionado e trânsito. Confira o áudio no fone antes de ir embora. Sem chiado, sem estouro.",
  formato: "Vertical 9:16 em 1080x1920 para Reels, Stories e TikTok, salvo pedido diferente na pauta. Câmera estável, foco no rosto, boa luz. Exporte em boa resolução.",
};
export const TRILHA = CHECK.map(([k, l], i) => ({ id: k, titulo: `Módulo ${i + 1}: ${l}`, guia: GUIA[k] || l }));
export function cleanTrilhaCfg(b = {}, old = {}) {
  const o = {}; for (const m of TRILHA) { const v = b?.[m.id] !== undefined ? b[m.id] : old?.[m.id]; let u = txt(v, 300); if (u && !/^https?:\/\//i.test(u)) u = "https://" + u; try { o[m.id] = u ? new URL(u).href : ""; } catch { o[m.id] = ""; } }
  return o;
}
export function trilhaDo(p, links = {}) {
  const feitos = p?.trilha || {}, pedidos = p?.trilhaPedida || {};
  const mods = TRILHA.map(m => ({ ...m, video: links[m.id] || "", feito: !!feitos[m.id], pedido: !!pedidos[m.id] && (!feitos[m.id] || feitos[m.id] < pedidos[m.id]) }));
  return { modulos: mods, concluida: mods.every(m => m.feito && !m.pedido), feitos: mods.filter(m => m.feito && !m.pedido).length, total: mods.length };
}
export function emailTrilha(p, painel, { modulos = null } = {}) {
  const L = modulos ? TRILHA.filter(m => modulos.includes(m.id)) : TRILHA;
  return { assunto: modulos ? `[LND] Um módulo da trilha REC 3.0 para você` : `[LND] Sua trilha REC 3.0 da Rede LND`, texto: [
    `Olá, ${primeiro(p)}! ${modulos ? "Na última revisão, um item do checklist REC 3.0 não passou. Liberamos o módulo exato para você rever:" : "Esta é a trilha REC 3.0, o padrão de qualidade da LND. São módulos curtos:"}`, "",
    ...L.map(m => `- ${m.titulo}`), "", `Faça pelo seu painel: ${painel}`, "Concluir a trilha aparece no seu card da Rede LND.", ...RODAPE].join("\n") };
}

/* ---------- indicação (comando 3 da 2ª lista) ---------- */
export const BONUS_PADRAO = 50;
export const codigoIndicacao = (pid, seg) => crypto.createHmac("sha256", String(seg || "lnd")).update("ind:" + pid).digest("base64url").replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toLowerCase();
export function emailBonus(p, indicado, valor) {
  return { assunto: `[LND] Bônus de indicação liberado`, texto: [`Olá, ${primeiro(p)}! ${indicado} entrou na Rede LND pela sua indicação, passou na entrega teste e já recebeu a primeira entrega.`, "",
    `O seu bônus de indicação de ${brl(valor)} foi liberado e entra no próximo repasse por Pix.`, ...RODAPE].join("\n") };
}

/* ---------- recrutamento assistido pelo Instagram (comando 1 da 2ª lista) ---------- */
// Regra do Léo (22/12/2026): nunca arriscar a conta do Instagram; sem Direct frio automático. O sistema monta a lista e a mensagem,
// o admin aprova, e o envio é assistido (abre o perfil e copia a mensagem), com limite por dia.
export const RECRUT_STATUS = { aprovar: "Para aprovar", aprovado: "Aprovado, falta enviar", enviado: "Mensagem enviada", entrou: "Se candidatou", descartado: "Descartado" };
export const RECRUT_LIMITE_PADRAO = 10;
export const MSG_RECRUT_PADRAO = `Oi, {nome}! Vi o seu trabalho por aqui e curti muito. Aqui é da LND Produções, do Rio. Estamos montando a Rede LND de videomakers e editores parceiros: o trabalho chega pronto no seu painel, com o seu valor, e o pagamento sai por Pix depois da entrega aprovada. Se quiser fazer parte, a porta é esta: {link}`;
export function cleanRecrut(b = {}) {
  let ig = txt(b.instagram || b.handle, 80).replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/[/?#].*$/, "").replace(/^@/, "");
  if (!/^[a-zA-Z0-9._]{2,30}$/.test(ig)) throw new Error("Informe o @ do Instagram.");
  return { instagram: ig.toLowerCase(), nome: txt(b.nome, 80), funcao: ["videomaker", "editor", "ambos", "socialmedia", "piloto_drone", "fotografo", "filmmaker", "storymaker"].includes(b.funcao) ? b.funcao : "videomaker", bairro: txt(b.bairro, 80), obs: area(b.obs, 300), fonte: txt(b.fonte, 60) || "manual" };
}
export const msgRecrut = (modelo, r, link) => String(modelo || MSG_RECRUT_PADRAO).replace(/\{nome\}/g, (r.nome || "").split(" ")[0] || "tudo bem").replace(/\{link\}/g, link);

/* ---------- triagem de portfólio por IA (comando 2 da 2ª lista) ---------- */
export const CORTE_PADRAO = 6;
export const PROMPT_TRIAGEM = `Você avalia o portfólio de um videomaker ou editor que quer entrar numa rede de parceiros de uma produtora de vídeo do Rio de Janeiro.
Assista ao vídeo e dê notas de 0 a 10 para: imagem (foco, luz, enquadramento, estabilidade), audio (clareza, sem chiado nem vento) e ritmo (cortes, dinâmica, prende a atenção).
Responda só com JSON: {"imagem":n,"audio":n,"ritmo":n,"resumo":"uma frase em português sobre os pontos fortes e o que melhorar"}`;
export function notaTriagem(j) {
  const v = k => { const n = Number(j?.[k]); return Number.isFinite(n) ? Math.max(0, Math.min(10, Math.round(n * 10) / 10)) : null; };
  const o = { imagem: v("imagem"), audio: v("audio"), ritmo: v("ritmo"), resumo: txt(j?.resumo, 300) };
  const N = [o.imagem, o.audio, o.ritmo].filter(x => x != null);
  return N.length === 3 ? { ...o, media: Math.round(N.reduce((a, b) => a + b, 0) / 3 * 10) / 10 } : null;
}
export function emailNaoPassou(nome) {
  return { assunto: "LND Produções: sua candidatura à Rede LND", texto: [`Olá, ${String(nome || "").split(" ")[0] || "tudo bem"}! Obrigado pelo interesse na Rede LND.`, "",
    "Olhamos o seu portfólio com carinho e, neste momento, a rede está procurando um perfil diferente. Isso pode mudar: se você tiver trabalhos novos, pode se candidatar de novo daqui a alguns meses.", "",
    "Desejamos muito sucesso no seu trabalho.", "", "LND Produções"].join("\n") };
}

/* ---------- nota fiscal do MEI e recibo do repasse (comando 12 da 2ª lista) ---------- */
export function cleanMei(b = {}) { const cnpj = soDig(b.cnpj); if (!cnpjOk(cnpj)) throw new Error("Confira o CNPJ do seu MEI."); return { cnpj, em: Date.now() }; }
export function emailRecibo(e, p, comp) {
  return { assunto: `[LND] Recibo do repasse: ${e.titulo}`.slice(0, 200), texto: [`Olá, ${primeiro(p)}! Segue o recibo do seu repasse.`, "",
    `Chamado: ${e.titulo}`, `Valor: ${brl(e.valor)}`, `Pago em: ${String(comp?.data || "").split("-").reverse().join("/")}`, `Chave Pix: ${comp?.chave || ""}`, comp?.id ? `Código: ${comp.id}` : null,
    p.mei?.cnpj ? "" : null, p.mei?.cnpj ? "Como você é MEI, mande a nota fiscal deste serviço pelo seu painel." : null, ...RODAPE].filter(x => x !== null).join("\n") };
}
export function emailLembreteNf(p, mes, total, painel) {
  return { assunto: `[LND] Nota fiscal dos repasses de ${mes.split("-").reverse().join("/")}`, texto: [`Olá, ${primeiro(p)}! Em ${mes.split("-").reverse().join("/")} a LND repassou ${brl(total)} para você.`, "",
    "Como você é MEI, emita a nota fiscal desse valor para a LND e suba o PDF pelo seu painel:", painel, ...RODAPE].join("\n") };
}

/* ---------- relatório mensal ao parceiro (comando 13 da 2ª lista) ---------- */
export function relatorioMensal(p, { mes, entregas, nota, ganhos, nivel, posicao, painel }) {
  const m = mes.split("-").reverse().join("/");
  return { assunto: `[LND] Seu mês na Rede LND: ${m}`, texto: [`Olá, ${primeiro(p)}! Este é o seu resumo de ${m} na Rede LND.`, "",
    `Entregas aprovadas no mês: ${entregas}`, `Sua nota na rede: ${nota == null ? "ainda sem nota" : String(nota).replace(".", ",") + " de 10"}`, `Seus ganhos no mês: ${brl(ganhos)}`,
    `Seu nível: ${nivel}`, posicao ? `Sua posição na rede: ${posicao.pos}º de ${posicao.de} parceiros ativos` : null, "", `Seu painel: ${painel}`, ...RODAPE].filter(x => x !== null).join("\n") };
}
