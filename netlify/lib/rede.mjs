// Card do parceiro, media kit e vitrine da rede (Léo, 27/12/2026: "Uber do Vídeo").
// O card nasce sozinho quando o parceiro passa na entrega teste no padrão REC 3.0 (sem aprovação, sem card).
// Avaliação e entregas saem das entregas aprovadas, a cada leitura: ninguém preenche nada à mão.
// Lista fechada: o card e o media kit só levam o que está escrito aqui. Cachê, diária, margem, chave Pix, telefone,
// e-mail, agenda, observação interna e dado de cliente nunca entram (não é só esconder na tela: o servidor não manda).
import { TIPOS, REGIOES, EQUIP, CHECK, concluidas, notasDoParceiro, avaliacoesCliente } from "./parceiros.mjs";

export const SITE = "producoeslnd.com.br";
export const WHATS = "(21) 97013-1471";
export const WHATS_LINK = "https://wa.me/5521970131471";
export const MIN_VITRINE = 3; // a vitrine pública só liga com 3 a 5 parceiros aprovados (Léo)
export const PORT_MAX = 8, PORT_IMG_MAX = 260000; // trabalhos de portfólio por parceiro e tamanho da imagem (data URL)
export const PORT_STATUS = { pendente: "Esperando a aprovação da LND", aprovado: "Aprovado, aparece no media kit", recusado: "Não aprovado" };

const txt = (v, n) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);

// tem card: passou na entrega teste e não saiu da rede
export const temCard = p => !!(p && p.testeAprovado && p.situacao !== "fora");
// aparece na vitrine pública (quando ligada): card e situação ativo (pausado some da vitrine até voltar)
export const naVitrine = p => temCard(p) && p.situacao === "ativo";
export const novoCardId = (nome, rnd) => (String(nome || "parceiro").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").split("-").slice(0, 2).join("-") || "parceiro") + "-" + String(rnd || "").toLowerCase().replace(/[^a-z0-9]/g, "x");

// função: videomaker, editor, drone, ou combinação
export function funcoes(p) {
  const L = [];
  if (p.tipo === "videomaker" || p.tipo === "ambos") L.push("Videomaker");
  if (p.tipo === "editor" || p.tipo === "ambos") L.push("Editor");
  if ((p.equipamento || []).includes("drone")) L.push("Drone");
  return L.length ? L : [TIPOS[p.tipo] || "Parceiro"];
}
const juntar = L => L.length <= 1 ? (L[0] || "") : L.slice(0, -1).join(", ") + " e " + L[L.length - 1];
export const funcaoTexto = p => { const L = funcoes(p); return juntar([L[0], ...L.slice(1).map(x => x.toLowerCase())]); };

// avaliação média real: só das entregas de verdade (a entrega teste não conta, para o parceiro novo aparecer como "novo na rede").
// Notas da equipe no checklist REC 3.0 (0 a 10) e do cliente (1 a 5 estrelas, vira 0 a 10), na escala de 5 estrelas.
// Nota interna (Léo, 27/12/2026): a média das notas automáticas das entregas reais (de 0 a 10), na escala de 5 estrelas.
// A avaliação do cliente fica separada, como prova real.
export function avaliacao(pid, entregas) {
  const N = notasDoParceiro(pid, entregas).map(x => x.nota);
  if (!N.length) return null;
  const m10 = N.reduce((a, b) => a + b, 0) / N.length;
  return { estrelas: Math.round(m10 / 2 * 10) / 10, notas: N.length, m10 };
}

// o card (lista fechada)
export function cardDaRede(p, entregas, { foto = "" } = {}) {
  if (!temCard(p)) return null;
  const av = avaliacao(p.id, entregas);
  return { id: p.card?.id || "", nome: txt(p.nome, 80), foto: typeof foto === "string" && foto.startsWith("data:image/") ? foto : "",
    funcao: funcaoTexto(p), funcoes: funcoes(p), regioes: (p.regioes || []).filter(r => Object.hasOwn(REGIOES, r)).map(r => REGIOES[r]),
    novo: !av, estrelas: av ? av.estrelas : null, avaliacoes: av ? av.notas : 0, entregas: concluidas(p.id, entregas),
    desde: p.card?.em || p.testeAprovado?.at || null,
    clientes: (c => c ? { estrelas: c.estrelas, n: c.n, comentarios: c.ultimas.filter(x => x.comentario).slice(0, 3).map(x => ({ estrelas: x.estrelas, texto: x.comentario })) } : null)(avaliacoesCliente(p.id, entregas)),
    nivel: ["prata", "ouro"].includes(p.nivel) ? p.nivel : "bronze", trilha: !!(p.trilha && CHECK.every(([k]) => p.trilha[k] && !(p.trilhaPedida?.[k] > p.trilha[k]))) };
}

// media kit em slides, montado com os dados reais do parceiro (lista fechada)
export function mediaKit(p, entregas, { foto = "", portfolio = [] } = {}) {
  const c = cardDaRede(p, entregas, { foto });
  if (!c) return null;
  const equip = (p.equipamento || []).filter(k => Object.hasOwn(EQUIP, k)).map(k => EQUIP[k]);
  const port = (portfolio || []).filter(x => x && x.status === "aprovado" && typeof x.img === "string" && x.img.startsWith("data:image/")).slice(0, PORT_MAX)
    .map(x => ({ tipo: "portfolio", titulo: txt(x.titulo, 60), img: x.img }));
  const slides = [
    { tipo: "capa", titulo: c.nome, sub: c.funcao, regioes: c.regioes },
    { tipo: "especialidade", titulo: "Especialidade", funcoes: c.funcoes, equipamento: equip, regioes: c.regioes },
    { tipo: "prova", titulo: "Prova", entregas: c.entregas, novo: c.novo, estrelas: c.estrelas, avaliacoes: c.avaliacoes, clientes: c.clientes, nivel: c.nivel, trilha: c.trilha },
    ...port,
    { tipo: "padrao", titulo: "Padrão REC 3.0", itens: CHECK.map(([, l]) => l) },
    { tipo: "fechamento", titulo: "Você só aprova", site: SITE, siteLink: "https://" + SITE + "/", whats: WHATS, whatsLink: WHATS_LINK },
  ];
  return { card: c, slides };
}

// trabalho de portfólio subido pelo parceiro: entra pendente; só aparece no media kit depois que o admin aprova
export function cleanPort(b = {}) {
  const titulo = txt(b.titulo, 60);
  if (titulo.length < 2) throw new Error("Dê um título curto para o trabalho (ex.: Reels para loja de móveis).");
  const img = String(b.img || "");
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(img)) throw new Error("Escolha uma imagem JPG ou PNG do trabalho.");
  if (img.length > PORT_IMG_MAX) throw new Error("Imagem grande demais. Tente outra.");
  return { titulo, img };
}
// o que vai para a tela do parceiro e do admin sobre o portfólio (sem a imagem, que vem à parte)
export const portMeta = x => ({ id: x.id, titulo: txt(x.titulo, 60), status: x.status, statusNome: PORT_STATUS[x.status] || "", em: x.em || null });

// vitrine automática (Léo, 27/12/2026): abre sozinha com 3 ou mais ativos de perfil completo e fecha abaixo disso.
// A escolha manual do admin (ligar ou desligar) vence a automática até ele voltar para o automático. manual: true, false ou null.
export function cleanVitrineCfg(b = {}, old = {}) {
  const leg = old.manual === undefined ? (old.publica === true ? true : null) : old.manual; // configuração antiga: ligada à mão = manual ligada
  const manual = b.auto === true ? null : b.publica === true ? true : b.publica === false ? false : (leg ?? null);
  return { manual };
}
export const vitrineAberta = (cfg, qualificados) => cfg.manual === true ? qualificados > 0 : cfg.manual === false ? false : qualificados >= MIN_VITRINE;
