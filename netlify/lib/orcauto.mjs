// Orçamento 100% automático pelo site (decisão do Léo, 26/12/2026): o visitante pede o serviço ou o plano pelo site, o sistema
// calcula pelo catálogo oficial e manda a proposta sozinho, sem aprovação manual. A segurança vem das travas, não de alguém aprovar:
// - preço só do catálogo (cardápio dos Pedidos de gravação e pacotes do site), sem arredondar e sem inventar;
// - piso: nunca abaixo do custo interno + margem mínima que o admin define (item sem custo cadastrado não sai sozinho);
// - desconto: só com autorização da equipe registrada no sistema e no máximo o teto do admin (Léo: "somente 5%, em último caso");
// - validade de 7 dias; registro de tudo; alerta ao Léo acima do valor que ele define; limite de pedidos por e-mail/WhatsApp por dia.
// Social Media e Videocast (e serviço sem valor, ou "a partir de" sem liberação) nunca ganham valor automático: vão para a equipe.
// Regra de 23/12 continua: "Tudo tem que ter contrato." A proposta leva ao contrato (assinatura eletrônica) e só depois ao pagamento.
// O cliente nunca vê custo, margem, piso, cachê, diária de parceiro, observação interna nem o motivo interno de uma trava.
// Funções puras: recebem as listas já lidas e devolvem dados limpos.

import * as PD from "./pedidos.mjs";
import * as ORC from "./orcamento.mjs";

export const FRASE_EQUIPE = "Vou passar você para a nossa equipe, que te responde em seguida.";
export const WHATS = "(21) 97013-1471", WHATS_NUM = "5521970131471";
export const VALIDADE_DIAS = 7, ARREPENDIMENTO_DIAS = 7, TETO_MAX = 5, HORAS = PD.HORAS, VIDEOS = PD.QTD_VIDEOS;

const txt = (v, n) => String(v ?? "").replace(/[\u0000-\u0009\u000b-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
const area = (v, n) => String(v ?? "").replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f]/g, "").replace(/\r/g, "").trim().slice(0, n);
const r2 = v => Math.round(v * 100) / 100;
export const brl = n => "R$ " + Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const brData = ms => new Date(ms).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
const semAc = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// número digitado pelo admin: "1.200,50", "1200.5", "15" → número; vazio → null (campo não preenchido)
export const numOuNull = v => {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return Number.isFinite(v) ? r2(v) : null;
  const t = String(v).trim().replace(/[^\d,.-]/g, ""); if (!t) return null;
  const x = Number(t.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t);
  return Number.isFinite(x) ? r2(x) : null;
};
const isEmail = s => /^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]{2,}$/.test(String(s || "").trim());
export const soDigitos = s => String(s || "").replace(/\D/g, "");
export const whatsOk = w => { let d = soDigitos(w); if (d.length === 10 || d.length === 11) d = "55" + d; return d.length >= 12 && d.length <= 13 ? d : ""; };

/* ---------- o que nunca ganha valor automático ---------- */
export const ehHandoff = nome => /social\s*m[ei]dia|videocast|podcast/.test(semAc(nome));

/* ---------- catálogo do orçamento automático ---------- */
// Um item por serviço do cardápio dos Pedidos de gravação (com o valor que o admin pôs lá) e um por pacote do site que o cardápio
// ainda não usa. Item "a partir de" só sai sozinho se o admin liberar (o valor final pode ser maior: na dúvida, equipe).
export function catalogo(cfgPed, pacotes = [], cfg = null) {
  const L = [], usados = new Set();
  const ativoP = p => p && p.active !== false && Number(p.price) > 0;
  for (const s of PD.ativos(cfgPed).map(x => x.id === "inspecao" ? { ...x, cobranca: "hora", opcoes: [{ id: "inspecao", nome: "Inspeção de telhado", hora: 1000 }], horasMin: 1, edicao: 200, qtd: true } : x)) {
    const base = { id: "svc:" + s.id, nome: s.id === "drone" ? "Piloto de Drone" : s.nome, desc: s.desc || "", grupo: "gravacao", cat: s.cat === "foto" ? "foto" : "video", kind: "avulso", ...(s.id === "drone" ? { categoria: "piloto_drone" } : s.id === "foto" ? { categoria: "fotografo" } : {}) };
    if (ehHandoff(s.nome)) { L.push({ ...base, handoff: "social_videocast" }); continue; }
    const qe = { ...(s.qtd ? { qtd: true } : {}), ...(s.cobranca === "hora" && s.edicao > 0 ? { edicao: s.edicao, ...(s.edSempre ? { edSempre: true } : {}) } : {}) };
    if (s.cobranca === "fixo") L.push({ ...base, desc: s.itemDesc || s.desc || "", tipo: "fixo", preco: s.preco, ...(s.aPartir ? { aPartir: true } : {}), ...qe });
    else if (s.cobranca === "hora") L.push({ ...base, desc: s.itemDesc || s.desc || "", tipo: "hora", ...(s.aPartir ? { aPartir: true } : {}), opcoes: s.opcoes.map(o => ({ id: o.id, nome: o.nome, hora: o.hora })), ...(s.horasMin > HORAS.min ? { horasMin: s.horasMin } : {}), ...qe });
    else if (s.cobranca === "pacote") {
      const p = pacotes.find(x => x.id === s.pacote);
      if (ativoP(p)) { usados.add(p.id); L.push({ ...base, desc: p.desc || s.desc || "", tipo: "fixo", preco: Number(p.price), kind: p.kind === "mensal" ? "mensal" : "avulso", pacote: p.id, ...(p.faixa ? { faixa: String(p.faixa).slice(0, 40) } : {}) }); }
      else L.push({ ...base, handoff: "sem_valor" });
    } else L.push({ ...base, handoff: "sem_valor" });
  }
  for (const p of pacotes) {
    if (!ativoP(p) || usados.has(p.id)) continue;
    const cat = p.cat === "foto" ? "foto" : p.cat === "producao" ? "video" : "outro", kind = p.kind === "mensal" ? "mensal" : "avulso";
    const it = { id: "pk:" + p.id, nome: p.name, desc: p.desc || "", grupo: kind === "mensal" ? "plano" : "servico", cat, kind, pacote: p.id };
    if (ehHandoff(p.name) || ["social-media", "videocast"].includes(p.id)) L.push({ ...it, handoff: "social_videocast" });
    else L.push({ ...it, tipo: "fixo", preco: Number(p.price), ...(p.faixa ? { faixa: String(p.faixa).slice(0, 40) } : {}) });
  }
  // Contratar um profissional (Léo, 29/12/2026): todas as categorias contratáveis sozinhas, sem duplicar os serviços acima
  // (Piloto de Drone é o Drone renomeado; Foto continua a meia diária). Preço só do catálogo/divisão 2/3.
  const PROF = [
    { categoria: "filmmaker", nome: "Filmmaker", desc: "Captação com câmera, olhar de cinema para a sua empresa ou evento.", cat: "video", opcoes: [{ id: "camera", nome: "com câmera", hora: 350 }], edicao: 200, qtd: true },
    { categoria: "videomaker", nome: "Videomaker", desc: "Captação com celular ou câmera, do jeito que o seu conteúdo pede.", cat: "video", opcoes: [{ id: "celular", nome: "com celular", hora: 175 }, { id: "camera", nome: "com câmera", hora:350 }], edicao: 200, qtd: true,edicao:200,qtd:true},
    { categoria: "storymaker", nome: "Storymaker", desc: "Stories em tempo real, direto do seu evento ou da sua empresa.", cat: "video", opcoes: [{ id: "celular", nome: "com celular", hora: 175 }] ,edicao:200,qtd:true},
    { categoria: "fotografo", nome: "Fotógrafo", desc: "Fotografia por hora: produto, ambiente, equipe ou evento.", cat: "foto", opcoes: [{ id: "foto", nome: "fotografia", hora: 150 }] },
    { categoria: "socialmedia", nome: "Social Media", desc: "Profissional de redes sociais na sua empresa ou evento, por hora.", cat: "video", opcoes: [{ id: "social", nome: "social media", hora: 112.5 }] },
  ];
  for (const pf of PROF) L.push({ id: "svc:prof-" + pf.categoria, nome: pf.nome, desc: pf.desc, grupo: "profissional", cat: pf.cat, kind: "avulso", tipo: "hora", categoria: pf.categoria, opcoes: pf.opcoes, ...(pf.edicao ? { edicao: pf.edicao } : {}), ...(pf.qtd ? { qtd: true } : {}) });
  L.push({ id: "svc:prof-editor", nome: "Editor", desc: "Você já tem as imagens: edição com cortes, cor, áudio, trilha e legendas, 3 rodadas de ajustes grátis; a partir da 4ª, R$ 25 por ajuste.", grupo: "profissional", cat: "outro", kind: "avulso", tipo: "fixo", preco: 200, qtd: true, categoria: "editor" });
  // Evento com equipe (Léo, 29/12/2026): qualquer tipo de evento (casamento, corporativo, aniversário, show, formatura),
  // equipe montável com qualquer categoria e quantidade, valor único pro cliente. Preço ao cliente só do catálogo/divisão 2/3:
  // filmmaker/videomaker câmera R$ 350/h, storymaker celular R$ 175/h, fotógrafo R$ 150/h, drone R$ 1.000/h,
  // social media R$ 112,50/h (parceiro R$ 75/h = 2/3), edição R$ 200/vídeo.
  L.push({ id: "svc:evento-equipe", nome: "Evento com equipe", desc: "Casamento, corporativo, aniversário, show, formatura: monte a equipe e receba um valor único.", grupo: "gravacao", cat: "video", kind: "avulso", tipo: "evento", edicao: 200,
    profs: [{ id: "filmmaker", nome: "Filmmaker", hora: 350 }, { id: "videomaker", nome: "Videomaker", hora: 350 }, { id: "storymaker", nome: "Storymaker", hora: 175 },
      { id: "fotografo", nome: "Fotógrafo", hora: 150 }, { id: "piloto_drone", nome: "Piloto de Drone", hora: 1000 }, { id: "socialmedia", nome: "Social Media", hora: 112.5 }, { id: "editor", nome: "Editor", edicao: 200 }] });
    /* valores editáveis manualmente: cfg.itens[id].preco/opcoes */  for (const it of L) {     const ov = cfg?.itens?.[it.id]; if (!ov) continue; if (typeof ov.descricao === "string" && ov.descricao.trim()) it.desc = ov.descricao.trim().slice(0, 600);     const p = numOuNull(ov.preco); if (p !== null && p > 0 && it.tipo === "fixo") it.preco = p;     if (ov.opcoes && typeof ov.opcoes === "object") {       for (const op of it.opcoes || []) { const v = numOuNull(ov.opcoes[op.id]); if (v !== null && v > 0) op.hora = v; }       for (const pf of it.profs || []) { const v = numOuNull(ov.opcoes[pf.id]); if (v !== null && v > 0) { if (pf.hora !== undefined) pf.hora = v; else if (pf.fixo !== undefined) pf.fixo = v; } }     }   }   return L;
}
// o que o site mostra no formulário: nada de custo nem do motivo de cada trava
export function catalogoPublico(L) {
  return L.map(x => {
    const semPreco = x.handoff || (x.tipo === "fixo" && !(Number(x.preco) > 0)) || (x.tipo === "hora" && !(x.opcoes || []).some(o => Number(o.hora) > 0));
    if (semPreco) return { id: x.id, nome: x.nome, desc: x.desc, grupo: x.grupo, kind: x.kind, ...(precisaLogistica(x) ? { local: true } : {}), equipe: true, propostaEquipe: true };
    const profs = (x.profs || []).map(pf => ({ id: pf.id, nome: pf.nome, ...(Number(pf.hora) > 0 ? { hora: pf.hora } : {}), ...(Number(pf.fixo) > 0 ? { fixo: pf.fixo } : {}), ...(Number(pf.edicao) > 0 ? { edicao: pf.edicao } : {}) }));
    const menorHora = profs.filter(pf => pf.hora).length ? Math.min(...profs.filter(pf => pf.hora).map(pf => pf.hora)) : null;
    return { id: x.id, nome: x.nome, desc: x.desc, grupo: x.grupo, kind: x.kind, ...(precisaLogistica(x) ? { local: true } : {}),
      tipo: x.tipo, ...(x.tipo === "fixo" ? { preco: x.preco } : x.tipo === "evento" ? { ...(menorHora ? { aPartirHora: menorHora } : {}) } : { opcoes: x.opcoes.filter(o => Number(o.hora) > 0).map(o => ({ id: o.id, nome: o.nome, hora: o.hora })), ...(x.horasMin ? { horasMin: x.horasMin } : {}) }),
      ...(x.aPartir ? { aPartir: true } : {}), ...(x.faixa ? { faixa: x.faixa } : {}), ...(profs.length ? { profs } : {}), ...(x.qtd ? { qtd: true } : {}), ...(x.edicao ? { edicao: x.edicao } : {}), ...(x.edSempre ? { edSempre: true } : {}) };
  });
}

/* ---------- configuração (só admin) ---------- */
// Os números do Léo começam vazios: sem eles a geração automática fica travada (nada de número inventado).
// O teto de desconto começa nos 5% que ele disse e não passa disso.
export const CONFIG_PADRAO = () => ({ ligado: true, margem: 50, /* markup sobre o custo que entrega 1/3 pra LND (divisão 2/3) */ teto: TETO_MAX, alerta: null, limiteDia: null, itens: {} });
export function cleanConfig(b = {}, old = {}) {
  const o = { ...CONFIG_PADRAO(), ...old, itens: { ...(old.itens || {}) } };
  if (b.ligado !== undefined) o.ligado = b.ligado === true;
  const campo = (k, min, max, nome, inteiro) => {
    if (b[k] === undefined) return;
    const v = numOuNull(b[k]);
    if (v === null) { o[k] = null; return; }
    if (v < min || v > max || (inteiro && !Number.isInteger(v))) throw new Error(`${nome}: use ${inteiro ? "um número inteiro " : "um valor "}de ${min} a ${max}.`);
    o[k] = v;
  };
  campo("margem", 0, 500, "Margem mínima (%)");
  if (b.margem === undefined && [45, 33.3].includes(Number(o.margem))) o.margem = 50; // valor antigo confundido com margem sobre o preço: 50% sobre o custo = 33,3% da plataforma
  campo("teto", 0, TETO_MAX, "Teto de desconto (%)");
  campo("alerta", 1, 1e7, "Alerta acima de (R$)");
  campo("limiteDia", 1, 50, "Limite de pedidos por dia", true);
  if (b.itens && typeof b.itens === "object") {
    const novos = {};
    for (const [id, x] of Object.entries(b.itens).slice(0, 80)) {
      if (!/^(svc|pk):[a-z0-9-]{1,40}$/.test(id)) continue;
      const custo = numOuNull(x?.custo);
      if (custo !== null && (custo < 0 || custo > 1e7)) throw new Error("Custo interno: use um valor de 0 a 10.000.000.");
      const pessoas = numOuNull(x?.pessoas);
      if (pessoas !== null && !(Number.isInteger(pessoas) && pessoas >= 1 && pessoas <= 20)) throw new Error("Pessoas na gravação: use um número inteiro de 1 a 20.");
      const preco = numOuNull(x?.preco); if (preco !== null && (preco <= 0 || preco > 1e7)) throw new Error("Valor do serviço: use um valor maior que 0."); const opcoes = {}; if (x?.opcoes && typeof x.opcoes === "object") for (const [k, v0] of Object.entries(x.opcoes).slice(0, 20)) { const v = numOuNull(v0); if (v !== null && v > 0 && v <= 1e7 && /^[a-z0-9_-]{1,40}$/.test(k)) opcoes[k] = v; } novos[id] = { custo, ...(pessoas !== null ? { pessoas } : {}), ...(x?.aPartirAuto === true ? { aPartirAuto: true } : {}), ...(preco !== null ? { preco } : {}), ...(typeof x?.descricao === "string" && x.descricao.trim() ? { descricao: x.descricao.trim().slice(0, 600) } : {}), ...(Object.keys(opcoes).length ? { opcoes } : {}) };
    }
    o.itens = novos;
  }
  return o;
}

/* ---------- o que falta para a geração automática sair ---------- */
// geral: o que trava tudo · doItem: o que trava só aquele item
export function pendenciasGerais(cfg, { emailOn, mpOn, contratoOk }) {
  const P = [];
  if (!cfg.ligado) P.push("O orçamento automático está desligado.");
  if (cfg.margem === null || cfg.margem === undefined) P.push("Preencha a margem mínima (%).");
  if (cfg.alerta === null || cfg.alerta === undefined) P.push("Preencha o valor do alerta (R$).");
  if (cfg.limiteDia === null || cfg.limiteDia === undefined) P.push("Preencha o limite de pedidos por e-mail/WhatsApp por dia.");
  if (!emailOn) P.push("O envio de e-mail não está configurado (Resend).");
  if (!mpOn) P.push("O Mercado Pago não está configurado (MP_ACCESS_TOKEN).");
  if (contratoOk !== true) P.push(contratoOk || "Contratos: preencha os Dados da LND e ligue a assinatura eletrônica.");
  return P;
}
export function travaDoItem(it, cfg) {
  if (!it) return "serviço fora do catálogo";
  if (it.handoff === "social_videocast") return "Social Media e Videocast não têm preço de tabela";
  if (it.handoff) return "serviço sem valor no catálogo";
  if (it.aPartir && !cfg.itens?.[it.id]?.aPartirAuto) return "valor \"a partir de\" (o final pode ser maior)";
  if (precisaLogistica(it) || it.categoria) return ""; // gravação/profissional: o custo é a parte do parceiro (2/3 do serviço), não precisa de custo cadastrado
  const c = cfg.itens?.[it.id]?.custo;
  if (c === null || c === undefined) return "sem custo interno cadastrado";
  return "";
}
// Divisão do serviço (Léo, 28/12/2026): na gravação, 2/3 do serviço vão para o parceiro e 1/3 fica com a LND; o transporte e a
// alimentação seguem embutidos no total e vão inteiros para o parceiro. cfg.fracaoParceiro vem da tabela da Rede (padrão 2/3).
export const fracaoDe = cfg => Number(cfg?.fracaoParceiro) > 0 && Number(cfg.fracaoParceiro) <= 1 ? Number(cfg.fracaoParceiro) : 2 / 3;

/* ---------- transporte e alimentação (Léo, 26/12/2026: "Somar no valor") ---------- */
// Quem grava fora de um plano mensal (vídeo ou foto) leva o transporte (rota de carro com a tarifa estilo Uber) e a alimentação
// (McOferta) da aba Vídeos avulsos → Valores, somados ao valor que o cliente paga. O cliente nunca vê essas linhas, só o total.
// Sem arredondar. Pessoas por gravação: o admin define em cada serviço (1 se não definir, como nos vídeos avulsos).
export const precisaLogistica = it => !!it && !it.handoff && it.kind !== "mensal" && (it.cat === "video" || it.cat === "foto");
export function travaLogistica(valores, { mapas }) {
  const f = [!String(valores?.origem || "").trim() && "o endereço de onde a equipe sai", !(Number(valores?.bigMac) > 0) && "o preço do McOferta", !(Math.max(Number(valores?.tarifa?.minimo) || 0, Number(valores?.tarifa?.base) || 0) > 0) && "a tarifa mínima/base do transporte"].filter(Boolean);
  if (f.length) return `Vídeos avulsos → Valores: preencha ${f.join(" e ")} (o transporte e a alimentação entram no valor).`;
  if (!mapas) return "A estimativa automática da rota não está ligada (ORS_API_KEY).";
  return "";
}
export function logistica(rota, valores, { pessoas = 1 } = {}) {
  pessoas = Math.max(1, Math.round(Number(pessoas) || 1)); const ppc = Math.max(1, Math.min(4, Number(valores.pessoasPorCarro) || 4)), refeicoes = Math.max(1, Math.round(Number(valores.refeicoes) || 1));
  const o = { ida: rota.ida, volta: rota.volta, carros: Math.ceil(pessoas / ppc), diarias: 1, pessoas, refeicoes, opcoes: [] };
  const c = ORC.calcular(o, { tarifa: valores.tarifa, bigMac: Number(valores.bigMac) || 0 });
  return { transporte: c.transporte, alimentacao: c.alimentacao, total: r2(c.transporte + c.alimentacao), ida: rota.ida, volta: rota.volta, pessoas, carros: o.carros, refeicoes };
}

/* ---------- cálculo ---------- */
// Sem arredondar: o valor é o do catálogo (vezes as horas, no item por hora). Só os centavos são acertados.
// Pagamento: planos e o resto em uma vez; vídeo avulso (vídeo fora de plano mensal) 50% na entrada e 50% na entrega.
// Quantidade de vídeos (pedido do Léo, 26/12/2026): no item fixo, o valor vezes os vídeos; no AfterMovie, a captação
// por hora mais a edição de cada vídeo (com edição: valor por vídeo, 3 alterações grátis; sem edição: só a captação).
export const FIM_DE_SEMANA = { 6: 1.5, 0: 2 }; // sábado +50%, domingo o dobro
const nVid = n => `${n} ${n === 1 ? "vídeo" : "vídeos"}`;
export function calcular(it, sel = {}, cfg = {}, descontoPct = 0, logi = null) {
  let unit, qtd = 1, opcao = null, nome = it.nome, videos = 0, comEd = null, extra = 0, desc = it.desc;
  const pedeVideos = () => { const v = Math.round(Number(sel.videos ?? 1)); if (!(v >= VIDEOS.min && v <= VIDEOS.max)) throw new Error(`Escolha de ${VIDEOS.min} a ${VIDEOS.max} vídeos.`); return v; };
  let equipeSlots = null;
  if (it.tipo === "evento") {
    qtd = Math.round(Number(sel.horas)); if (!(qtd >= 1 && qtd <= HORAS.max)) throw new Error(`Escolha de 1 a ${HORAS.max} horas de evento.`);
    const eq = sel.equipe && typeof sel.equipe === "object" ? sel.equipe : {};
    equipeSlots = [];
    for (const pf of it.profs) {
      const n = Math.max(0, Math.min(10, Math.round(Number(eq[pf.id]) || 0)));
      if (!n) continue;
      const valor = pf.id === "editor" ? 0 : pf.fixo ? pf.fixo : r2(pf.hora * qtd); // Editor só registra a equipe; a edição é cobrada uma vez, nos vídeos editados (R$ 200/vídeo) — // por profissional, antes de sábado/domingo/urgência
      equipeSlots.push({ categoria: pf.id, nome: pf.nome, qtd: n, servico: valor });
    }
    const totalProf = equipeSlots.reduce((a, x) => a + x.qtd, 0);
    if (!equipeSlots.some(x => x.categoria !== "editor")) throw new Error("Monte a equipe do evento: escolha pelo menos um profissional presencial.");
    if (totalProf > 20) throw new Error("Equipe de até 20 profissionais pelo site. Acima disso, fale com a LND.");
    videos = Math.max(0, Math.min(VIDEOS.max, Math.round(Number(sel.videos) || 0)));
    unit = r2(equipeSlots.reduce((a, x) => a + x.servico * x.qtd, 0) + (videos ? 200 * videos : 0));
    const tipoEv = txt(sel.tipoEvento, 40) || "Evento";
    nome = `${tipoEv} com equipe, ${qtd}h`;
    desc = [equipeSlots.map(x => `${x.qtd} ${x.nome}`).join(", ") + ".", videos ? `Edição de ${nVid(videos)} incluída, com 3 alterações grátis.` : "Sem edição incluída.", "Equipe confirmada pelo sistema, profissional por profissional."].join(" ");
    comEd = videos > 0; extra = 0;
    var horasEvento = qtd; qtd = 1;
  } else if (it.tipo === "hora") {
    // uma opção só (o Drone): o cliente não escolhe a opção e o nome dela não aparece
    const uma = it.opcoes.length === 1;
    opcao = uma ? it.opcoes[0] : it.opcoes.find(o => o.id === sel.modo); if (!opcao) throw new Error(`Escolha uma das opções de ${it.nome}.`);
    const hMin = Math.max(HORAS.min, it.horasMin || 0); // Vídeo avulso: mínimo de 2h (Léo, 27/12/2026)
    qtd = Math.round(Number(sel.horas)); if (!(qtd >= hMin && qtd <= HORAS.max)) throw new Error(`Escolha de ${hMin} a ${HORAS.max} horas.`);
    unit = opcao.hora; nome = uma ? `${it.nome}, ${qtd}h` : `${it.nome} ${opcao.nome}, ${qtd}h`;
    if (it.edicao > 0) {
      // Vídeo avulso: a edição vem sempre (pedido do Léo, 26/12/2026); nos outros, o cliente escolhe com ou sem edição
      if (!it.edSempre && sel.edicao !== true && sel.edicao !== false) throw new Error(`Escolha com ou sem edição em ${it.nome}.`);
      comEd = it.edSempre ? true : sel.edicao;
      if (comEd) { videos = it.qtd ? pedeVideos() : 1; extra = r2(it.edicao * videos); nome += `, ${it.edSempre ? "edição" : "com edição"} de ${nVid(videos)}`;
        desc = [it.desc, `Edição: ${brl(it.edicao)} por vídeo, com 3 alterações grátis; as alterações seguintes são cobradas à parte.`].filter(Boolean).join(" "); }
      else { nome += ", sem edição (só a captação)"; desc = [it.desc, "Sem edição: só a captação."].filter(Boolean).join(" "); }
    }
  } else if (it.tipo === "fixo") { unit = it.preco; if (it.qtd) { videos = pedeVideos(); qtd = videos; nome = `${it.nome} (${nVid(videos)})`; } }
  else throw new Error("Este serviço não tem valor no catálogo.");
  if (!(unit > 0)) throw new Error("Este serviço não tem valor no catálogo.");
  // Fim de semana (regra do Léo, 26/12/2026): no sábado o serviço leva 50% a mais e no domingo sai pelo dobro.
  // Vale só no serviço (não no transporte nem na alimentação) e só na gravação, que por isso pede a data.
  let fator = 1;
  if (precisaLogistica(it)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(sel.data || "")) throw new Error("Escolha a data da gravação.");
    const dw = new Date(sel.data + "T12:00:00Z").getUTCDay(); fator = FIM_DE_SEMANA[dw] || 1;
    if (fator !== 1) desc = [desc, dw === 0 ? "Gravação no domingo: o serviço sai pelo dobro." : "Gravação no sábado: o serviço tem 50% a mais."].filter(Boolean).join(" ");
  }
  // urgência (Léo, 27/12/2026): gravação para hoje ou amanhã, o serviço sobe pela regra das configurações da Rede (sel.urg)
  const urg = precisaLogistica(it) && sel.urg?.pct > 0 ? sel.urg : null;
  if (urg) desc = [desc, `${urg.nome}: o serviço tem ${String(urg.pct).replace(".", ",")}% a mais.`].filter(Boolean).join(" ");
  if (precisaLogistica(it) && logi && (!(Number(logi.transporte) > 0) || !(Number(logi.alimentacao) > 0))) throw new Error("Transporte e alimentação precisam entrar no valor.");
  const servico = r2((unit * qtd + extra) * fator * (urg ? 1 + urg.pct / 100 : 1)), log = logi ? r2(logi.total) : 0, subtotal = r2(servico + log), pct = Number(descontoPct) || 0;
  const total = r2(subtotal * (1 - pct / 100)), desconto = r2(subtotal - total);
  const custoUn = cfg.itens?.[it.id]?.custo, margem = Number(cfg.margem) || 0;
  // piso: custo interno do serviço mais a margem mínima, mais o transporte e a alimentação (que vão inteiros para o parceiro).
  // Na gravação, o custo do serviço é a parte do parceiro: 2/3 do serviço (com sábado, domingo, urgência e edição).
  const gravacao = precisaLogistica(it) || !!it.categoria, parteParceiro = gravacao ? r2(servico * fracaoDe(cfg)) : null;
  let piso = gravacao ? r2(parteParceiro * (1 + margem / 100) + log) : custoUn === null || custoUn === undefined ? null : r2(custoUn * qtd * (1 + margem / 100) + log);
  // Arredondamento nunca bloqueia o automático: diferença de até 1 centavo é piso cumprido (31/12/2026).
  if (piso !== null && piso > total && piso - total <= 0.01) piso = total;
  const sinal = (it.cat === "video" || it.categoria === "editor") && it.kind !== "mensal";
  const agora = sinal ? r2(total / 2) : total;
  return { item: { id: it.id, nome, base: it.nome, desc, unit, qtd, ...(opcao ? { modo: opcao.id, modoNome: opcao.nome, porHora: true, horas: qtd } : {}), ...(videos ? { videos } : {}), ...(comEd !== null ? { edicao: comEd, edicaoValor: it.edicao } : {}), ...(fator !== 1 ? { fator } : {}), ...(urg ? { urgPct: urg.pct, urgNome: urg.nome } : {}), cat: it.cat, kind: it.kind, ...(it.categoria ? { categoria: it.categoria } : {}), ...(equipeSlots ? { equipe: equipeSlots, tipoEvento: txt(sel.tipoEvento, 40) || "Evento", horas: horasEvento, videos } : {}), ...(it.pacote ? { pacote: it.pacote } : {}) },
    servico, ...(logi ? { logistica: logi } : {}), ...(gravacao ? { divisao: { parceiro: r2(parteParceiro + log), parte: parteParceiro, logistica: log, lnd: r2(servico - parteParceiro) } } : {}), subtotal, descontoPct: pct, desconto, total, piso, pagamento: { forma: sinal ? "sinal" : "integral", agora, depois: r2(total - agora) } };
}

/* ---------- pedido do site ---------- */
export function cleanSolicitacao(b = {}) {
  const nome = txt(b.nome, 80), empresa = txt(b.empresa, 100), email = txt(b.email, 120).toLowerCase(), whatsapp = txt(b.whatsapp, 30), cidade = txt(b.cidade, 80);
  if (nome.length < 3 || !/\S+\s+\S+/.test(nome)) throw new Error("Escreva o seu nome completo.");
  if (empresa.length < 2) throw new Error("Informe o nome da empresa.");
  if (!isEmail(email)) throw new Error("Confira o e-mail: é por ele que a proposta chega.");
  if (!whatsOk(whatsapp)) throw new Error("Confira o WhatsApp, com DDD.");
  if (b.aceite !== true) throw new Error("Para continuar, aceite os Termos de Uso e a Política de Privacidade.");
  const data = /^\d{4}-\d{2}-\d{2}$/.test(b.data || "") ? b.data : "";
  const equipe = {};
  if (b.equipe && typeof b.equipe === "object") for (const [k, v] of Object.entries(b.equipe).slice(0, 10)) if (/^[a-z_]{3,20}$/.test(k)) equipe[k] = Math.max(0, Math.min(10, Math.round(Number(v) || 0)));
  return { item: txt(b.item, 50), tipoEvento: txt(b.tipoEvento, 40), equipe, modo: txt(b.modo, 20), horas: Math.round(Number(b.horas)) || 0, videos: b.videos === undefined ? 1 : Math.max(0, Math.round(Number(b.videos)) || 0), ...(b.edicao === true || b.edicao === false ? { edicao: b.edicao } : {}), cliente: { nome, empresa, email, whatsapp, cidade, cnpj: txt(b.cnpj, 20) },
    data, hora: /^([01]\d|2[0-3]):[0-5]\d$/.test(b.hora || "") ? b.hora : "", local: txt(b.local, 200), obs: area(b.obs, 800) };
}
// sinais de robô ou de abuso (o visitante não fica sabendo do motivo: recebe a frase da equipe)
export function suspeito(b = {}, agora = Date.now()) {
  if (String(b.site || "")) return "campo armadilha preenchido";
  const t0 = Number(b.t || 0); if (t0 && agora - t0 < 4000) return "formulário preenchido rápido demais";
  if (/https?:\/\/|www\./i.test([b.nome, b.empresa, b.cidade].join(" "))) return "link no nome ou na empresa";
  return "";
}
// mesmo e-mail ou mesmo WhatsApp no mesmo dia (todos os pedidos contam, saiu proposta ou não)
export function contaDoDia(regs, cli, dia) {
  const w = whatsOk(cli.whatsapp);
  return regs.filter(r => r.dia === dia && r.origem === "site" && (r.cliente?.email === cli.email || (w && whatsOk(r.cliente?.whatsapp) === w))).length;
}
// já tem proposta valendo para o mesmo serviço (pedido repetido): não gera outra
export function repetido(regs, cli, itemId, agora = Date.now()) {
  const w = whatsOk(cli.whatsapp);
  return regs.find(r => r.item?.id && r.item.id.split("|")[0] === itemId && ["enviada", "aceita"].includes(statusAtual(r, agora)) && (r.cliente?.email === cli.email || (w && whatsOk(r.cliente?.whatsapp) === w))) || null;
}

/* ---------- situação ---------- */
export const STATUS = { enviada: "Proposta enviada", aceita: "Contrato assinado, esperando pagamento", entrada: "Entrada paga", paga: "Paga", vencida: "Vencida", equipe: "Com a equipe", travada: "Travada (falta configuração)", bloqueada: "Bloqueada pela trava", cancelada: "Cancelada", substituida: "Substituída por outra proposta" };
export function statusAtual(r, agora = Date.now()) {
  if (["enviada", "aceita"].includes(r.status) && r.validoAte && agora > r.validoAte && r.pixConf?.status !== "conferencia") return "vencida"; // Pix em conferência não vence
  return r.status;
}
export const pagou = r => ["entrada", "paga"].includes(r.status);

/* ---------- o que o cliente vê (lista fechada) ---------- */
export function paraCliente(r, agora = Date.now()) {
  const st = statusAtual(r, agora);
  const out = { id: r.id, status: st, statusNome: STATUS[st] || "", criado: r.criado, validoAte: r.validoAte, cliente: { nome: r.cliente.nome, empresa: r.cliente.empresa, email: r.cliente.email },
    item: r.item ? { nome: r.item.nome, desc: r.item.desc, kind: r.item.kind } : null,
    subtotal: r.subtotal, desconto: r.desconto || 0, descontoPct: r.descontoPct || 0, total: r.total, pagamento: r.pagamento,
    data: r.data || "", local: r.local || "", arrependimentoDias: ARREPENDIMENTO_DIAS, whatsapp: WHATS,
    contrato: r.kt ? { assinado: !!r.ktAssinado } : null, pago: pagou(r), pagoTudo: r.status === "paga" };
  if (r.pixConf?.status === "conferencia") out.statusNome = "Pagamento em conferência";
  return out;
}

/* ---------- e-mail da proposta (sem custo, margem ou dado interno) ---------- */
export function emailProposta(r, link) {
  const it = r.item, P = r.pagamento, mensal = it.kind === "mensal";
  const cond = P.forma === "sinal" ? `50% na entrada (${brl(P.agora)}) e 50% na entrega (${brl(P.depois)})` : mensal ? `${brl(P.agora)} por mês, pago de uma vez (sem parcelar)` : `${brl(P.agora)} de uma vez`;
  const linhas = [
    `Olá, ${r.cliente.nome.split(" ")[0]}!`, "",
    `Aqui está a proposta da LND Produções para ${r.cliente.empresa}.`, "",
    `*Serviço:* ${it.nome}`,
    it.desc ? `*O que inclui:* ${it.desc}` : null,
    r.desconto ? `*Valor:* ${brl(r.subtotal)} com ${String(r.descontoPct).replace(".", ",")}% de desconto: *${brl(r.total)}*` : `*Valor:* *${brl(r.total)}*${mensal ? " por mês" : ""}`,
    `*Pagamento:* ${cond}, por Pix ou cartão, pelo Mercado Pago.`,
    `*Validade:* até ${brData(r.validoAte)} (${VALIDADE_DIAS} dias). Depois disso o valor não vale mais e é só pedir de novo pelo site.`, "",
    "Tudo na LND é com contrato: no link você confere a proposta, assina o contrato pelo próprio link e só depois paga.",
    `Você pode desistir em até ${ARREPENDIMENTO_DIAS} dias depois da contratação (direito de arrependimento).`, "",
    `Ver a proposta, assinar e pagar: ${link}`, "",
    `Dúvidas? Fale com a LND no WhatsApp ${WHATS}.`, "", "LND Produções",
  ].filter(x => x !== null);
  return { subject: `Sua proposta LND Produções · ${it.base || it.nome} · ${r.id}`, text: linhas.join("\n") };
}
// texto pronto para o WhatsApp oficial (o cliente toca e manda; a Gabi atende o WhatsApp da LND)
export const textoWhats = (r, link) => `Olá! Recebi a proposta ${r.id} da LND (${r.item?.base || r.item?.nome || "serviço"}, ${brl(r.total)}) e quero falar sobre ela: ${link}`;

/* ---------- desconto autorizado pela equipe ---------- */
export function checaDesconto(pct, cfg) {
  const p = numOuNull(pct);
  if (p === null || !(p > 0)) throw new Error("Informe o desconto em %.");
  const teto = Math.min(TETO_MAX, Number(cfg.teto ?? TETO_MAX));
  if (p > teto) throw new Error(`Acima do teto de ${String(teto).replace(".", ",")}%: o sistema não gera orçamento com esse desconto. Negocie direto com o cliente.`);
  return p;
}

/* ---------- campos do contrato (aba Contratos) ---------- */
export function camposContrato(r, hoje) {
  const it = r.item, P = r.pagamento;
  const escopo = [it.desc, r.data ? `Data desejada pelo cliente: ${r.data.split("-").reverse().join("/")}${r.hora ? " às " + r.hora : ""} (a confirmar com a LND)` : "", r.local ? `Local: ${r.local}` : "", `Proposta automática ${r.id}, válida até ${brData(r.validoAte)}.`].filter(Boolean).join("\n");
  // regra do Léo (26/12/2026): arrependimento em 7 dias; planos pagos de uma vez; vídeo avulso 50% na entrada e 50% na entrega
  const extras = [`Direito de arrependimento: nesta contratação feita pela internet, o CONTRATANTE pode desistir em até ${ARREPENDIMENTO_DIAS} (sete) dias corridos depois da assinatura, com devolução do valor pago.`,
    `Pagamento pelo Mercado Pago, por Pix ou cartão, ${P.forma === "sinal" ? "com 50% na contratação e 50% na entrega" : it.kind === "mensal" ? "com cada mês pago de uma vez, sem parcelamento" : "de uma vez, sem parcelamento"}.`].join("\n");
  return { servicoNome: (it.nome || "").slice(0, 100), escopo, extras, valor: r.total, cobranca: it.kind === "mensal" ? "mensal" : P.forma === "sinal" ? "sinal" : "unico", sinalPct: P.forma === "sinal" ? 50 : 0, inicio: hoje, dia: Math.min(28, Number(hoje.slice(8, 10)) || 10) };
}
