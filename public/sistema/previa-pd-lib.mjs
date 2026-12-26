// Pedir gravação (modelo plataforma, lado do cliente): o cliente pede a gravação pelo painel, como quem pede um carro,
// e acompanha até o vídeo sair publicado. Agrega ao que existe: a aprovação continua a do Calendário, quem vem sai da
// Rede de Parceiros (o admin escolhe e confirma), e a nota do cliente entra na nota do parceiro.
// Regras do Léo: preço só do catálogo (nunca inventado), nada cobra nem dispara sem o ok dele, e o cliente nunca vê
// cachê, diária, observação interna, Financeiro, outro cliente nem dado do parceiro além de nome, foto e nota.
// Funções puras: recebem as listas já lidas e devolvem dados limpos.

const txt = (v, n) => String(v ?? "").replace(/[\u0000-\u0009\u000b-\u001f]/g, "").trim().slice(0, n);
const area = (v, n) => String(v ?? "").replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f]/g, "").replace(/\r/g, "").trim().slice(0, n);
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
const isTime = s => /^\d\d:\d\d$/.test(s || "");
const addDays = (k, n) => { const d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const diaSemana = k => new Date(k + "T12:00:00Z").getUTCDay(); // 0 = domingo
const brData = d => d ? d.split("-").reverse().join("/") : "";
export const WHATS_LND = "(21) 97013-1471";

/* ---------- tipos de pedido e o que cada um gasta do plano ---------- */
export const TIPOS = { empresa: "Gravação na empresa", produto: "Vídeo de produto", depoimento: "Depoimento", drone: "Drone", aftermovie: "AfterMovie", foto: "Foto" };
export const DESC = {
  empresa: "A equipe grava os conteúdos do mês na sua empresa.",
  produto: "Vídeos mostrando os seus produtos.",
  depoimento: "Gravação de depoimento de cliente ou da equipe.",
  drone: "Imagens aéreas da empresa ou do evento.",
  aftermovie: "Vídeo do seu evento com os melhores momentos.",
  foto: "Fotos de produto, ambiente ou equipe.",
};
// AfterMovie: o cliente escolhe celular ou câmera e quantas horas; o valor é "a partir de" por hora (catálogo do Léo,
// 26/12/2026): o total é estimado e a LND confirma o valor final antes de cobrar.
export const AFTERMOVIE = { celular: { nome: "com celular", hora: 175 }, camera: { nome: "com câmera", hora: 250 } };
export const HORAS_AFTER = { min: 1, max: 12 };
export const nomeTipo = p => TIPOS[p.tipo] + (p.tipo === "aftermovie" && AFTERMOVIE[p.modo] ? ` ${AFTERMOVIE[p.modo].nome}, ${p.horas}h` : "");
export const categoria = tipo => tipo === "foto" ? "foto" : "video"; // vídeo gasta diária do plano de vídeo; foto, do plano de foto

/* ---------- etapas do pedido (o que o cliente acompanha) ---------- */
export const ETAPAS = ["recebido", "confirmado", "a_caminho", "gravando", "edicao", "aprovacao", "publicado"];
export const STATUS = { recebido: "Pedido recebido", confirmado: "Profissional confirmado", a_caminho: "A caminho", gravando: "Gravando", edicao: "Em edição", aprovacao: "Aguardando aprovação", publicado: "Publicado", cancelado: "Cancelado" };
// etapas que o admin marca na mão (as outras o sistema acompanha sozinho: parceiro atribuído e vídeos do Calendário)
export const MANUAIS = ["a_caminho", "gravando", "edicao"];

/* ---------- plano: quantas diárias por mês ---------- */
// Diárias de captação de cada plano, como no catálogo ("até 1/2/3 diárias"). Foto Recorrente: 1 diária de foto por mês.
const DIARIAS_VIDEO = { "plano 15": 1, "plano 30": 2, "plano 45": 3, "lnd presença": 1, "lnd impacto": 2, "lnd domínio": 3 };
const DIARIAS_FOTO = { "lnd foto recorrente": 1 };
export function diariasDoPlano(info) {
  const pl = String(info?.plano || "").trim().toLowerCase();
  return { video: DIARIAS_VIDEO[pl] || 0, foto: DIARIAS_FOTO[pl] || 0 };
}
const ATIVO = p => p.status !== "cancelado";
// Diárias usadas no mês: pedidos dentro do plano + diárias da Agenda que não vieram de pedido nem de orçamento avulso
export function saldo(cl, mes, { pedidos = [], agenda = [] } = {}) {
  const lim = diariasDoPlano(cl?.info), P = pedidos.filter(p => p.cid === cl.id && ATIVO(p) && p.dentroPlano && String(p.data).startsWith(mes));
  const dePedido = new Set(pedidos.filter(p => p.ev).map(p => p.ev));
  const ag = agenda.filter(ev => ev.cid === cl.id && ev.status !== "cancelada" && !ev.orc && !dePedido.has(ev.id) && String(ev.date).startsWith(mes)).length;
  const usadoVideo = P.filter(p => categoria(p.tipo) === "video").length + ag, usadoFoto = P.filter(p => categoria(p.tipo) === "foto").length;
  return { mes, video: { limite: lim.video, usadas: usadoVideo, restam: Math.max(0, lim.video - usadoVideo) }, foto: { limite: lim.foto, usadas: usadoFoto, restam: Math.max(0, lim.foto - usadoFoto) } };
}

/* ---------- catálogo para pedido fora do plano (o admin escolhe qual item do catálogo vale para cada tipo) ---------- */
// Valores do catálogo oficial do Léo (26/12/2026) para os tipos que não têm pacote no site. Ficam só nos pedidos de
// gravação: não entram na lista de pacotes do site nem no pagamento online.
export const ITENS_PEDIDO = {
  "ped-drone": { nome: "Filmagem com drone", preco: 700, desc: "Piloto certificado, captação aérea e fotos de drone." },
  "ped-aftermovie": { nome: "AfterMovie por hora", porHora: { celular: AFTERMOVIE.celular.hora, camera: AFTERMOVIE.camera.hora }, desc: "A partir de R$ 175 por hora com celular ou a partir de R$ 250 por hora com câmera. A LND confirma o valor final antes de cobrar." },
  "ped-avulso": { nome: "Vídeo avulso padrão", preco: 900, desc: "Captação de 4h (R$ 700) e edição (R$ 200), com 3 rodadas de alteração grátis. Pagamento: 50% na entrada e 50% na entrega." },
};
// Padrão: gravação na empresa = LND Dia de Conteúdo; foto = LND Foto de Produto Essencial; vídeo de produto e
// depoimento = vídeo avulso padrão; drone = filmagem com drone; AfterMovie = valor por hora. Sem item, o pedido fora do
// plano não sai e o cliente fala com a LND (nunca inventar preço).
export const CATALOGO_PADRAO = { empresa: "dia", produto: "ped-avulso", depoimento: "ped-avulso", drone: "ped-drone", aftermovie: "ped-aftermovie", foto: "foto-essencial" };
const CFG_VER = 2; // versão 2 (26/12/2026): valores de produto, depoimento e drone e o aviso por e-mail ligado (pedido do Léo)
export function cleanConfig(b, old = {}) {
  const antiga = old.ver !== CFG_VER, cat = { ...CATALOGO_PADRAO, ...(old.catalogo || {}) };
  if (antiga) for (const k of ["produto", "depoimento", "drone", "aftermovie"]) cat[k] = CATALOGO_PADRAO[k]; // valores que o Léo deu valem sobre a escolha antiga
  if (b?.catalogo) for (const k of Object.keys(TIPOS)) if (b.catalogo[k] !== undefined) cat[k] = txt(b.catalogo[k], 40).replace(/[^\w-]/g, "");
  const avisoEmail = b?.avisoEmail !== undefined ? b.avisoEmail === true : antiga ? true : old.avisoEmail === true;
  return { catalogo: cat, avisoEmail, ver: CFG_VER };
}
// Item do catálogo para o tipo: só ativo e com preço (pacote do catálogo ou valor oficial dos pedidos)
export function itemCatalogo(tipo, cfg, pacotes = []) {
  const id = cleanConfig({}, cfg).catalogo[tipo]; if (!id) return null;
  const p = pacotes.find(x => x.id === id && x.active !== false && Number(x.price) > 0);
  if (p) return { id: p.id, nome: p.name, preco: Number(p.price), desc: txt(p.desc, 300) };
  const q = ITENS_PEDIDO[id]; if (q?.porHora && tipo !== "aftermovie") return null; // valor por hora só vale para o AfterMovie
  return q ? { id, nome: q.nome, preco: q.preco ?? null, desc: q.desc, ...(q.porHora ? { porHora: { ...q.porHora } } : {}) } : null;
}

/* ---------- quando pode pedir ---------- */
// Padrão: de 2 dias a 90 dias à frente, segunda a sábado, das 8h às 18h, de meia em meia hora.
export const REGRAS = { antecedencia: 2, ate: 90, horaIni: "08:00", horaFim: "18:00" };
export function janela(hoje) { return { de: addDays(hoje, REGRAS.antecedencia), ate: addDays(hoje, REGRAS.ate), horaIni: REGRAS.horaIni, horaFim: REGRAS.horaFim, domingo: false }; }
export function cleanPedido(b, { cl, hoje, pedidos = [], agenda = [], cfg = {}, pacotes = [] }) {
  if (!Object.hasOwn(TIPOS, b.tipo)) throw new Error("Escolha o tipo de gravação.");
  const J = janela(hoje);
  if (!isDate(b.data)) throw new Error("Escolha o dia da gravação.");
  if (b.data < J.de) throw new Error(`O pedido precisa de pelo menos ${REGRAS.antecedencia} dias de antecedência. O primeiro dia livre é ${brData(J.de)}.`);
  if (b.data > J.ate) throw new Error(`Dá para pedir até ${brData(J.ate)}.`);
  if (diaSemana(b.data) === 0) throw new Error("A LND não grava aos domingos. Escolha outro dia.");
  if (!isTime(b.hora) || !/:(00|30)$/.test(b.hora)) throw new Error("Escolha o horário.");
  if (b.hora < J.horaIni || b.hora > J.horaFim) throw new Error(`Os horários vão das ${J.horaIni.replace(":00", "h")} às ${J.horaFim.replace(":00", "h")}.`);
  let modo = "", horas = 0;
  if (b.tipo === "aftermovie") {
    modo = Object.hasOwn(AFTERMOVIE, b.modo) ? b.modo : ""; if (!modo) throw new Error("Escolha se o AfterMovie é com celular ou com câmera.");
    horas = Math.round(Number(b.horas)); if (!(horas >= HORAS_AFTER.min && horas <= HORAS_AFTER.max)) throw new Error(`Escolha de ${HORAS_AFTER.min} a ${HORAS_AFTER.max} horas de AfterMovie.`);
  }
  const local = txt(b.local, 200);
  if (local.length < 5) throw new Error("Informe o endereço da gravação.");
  const mes = b.data.slice(0, 7), s = saldo(cl, mes, { pedidos, agenda }), cat = categoria(b.tipo);
  const dentroPlano = s[cat].restam > 0;
  let foraPlano = null;
  if (!dentroPlano) {
    const item = itemCatalogo(b.tipo, cfg, pacotes);
    if (!item) throw new Error(`Este pedido passa do que o seu plano permite em ${mesNome(mes)} e ainda não tem valor no catálogo. Fale com a LND no WhatsApp ${WHATS_LND}.`);
    let preco = item.preco, nome = item.nome;
    if (item.porHora) { const ph = item.porHora[modo]; if (!(ph > 0)) throw new Error(`Este tipo ainda não tem valor no catálogo. Fale com a LND no WhatsApp ${WHATS_LND}.`); preco = ph * horas; nome = `${brlInt(ph)} por hora ${AFTERMOVIE[modo].nome}, ${horas}h`; }
    if (b.aceito !== true || Number(b.valorAceito) !== preco) throw new Error("Este pedido fica fora do plano. Confira o valor do catálogo e marque que concorda para continuar.");
    foraPlano = { pacote: item.id, nome, preco, ...(item.porHora ? { aPartir: true } : {}) };
  }
  return { cid: cl.id, tipo: b.tipo, ...(modo ? { modo, horas } : {}), data: b.data, hora: b.hora, local, obs: area(b.obs, 600), dentroPlano, foraPlano, status: "recebido" };
}
const brlInt = n => "R$ " + Number(n).toLocaleString("pt-BR");
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const mesNome = mes => MESES[Number(String(mes).slice(5, 7)) - 1] || mes;

/* ---------- etapa atual: o sistema acompanha sozinho o parceiro e os vídeos do Calendário ---------- */
// ent: entrega da Rede de Parceiros ligada ao pedido (não cancelada); posts: vídeos do Calendário ligados ao pedido
export function statusAtual(p, { ent = null, posts = [] } = {}) {
  if (p.status === "cancelado") return "cancelado";
  const L = posts.filter(x => x && x.status !== "cancelada");
  if (L.length) {
    if (L.every(x => ["publicada", "ressalva"].includes(x.status))) return "publicado";
    return "aprovacao"; // em aprovação, com ajuste pedido ou já aprovado esperando o horário: o vídeo está com o cliente
  }
  if (MANUAIS.includes(p.status)) return p.status;
  if (["aprovacao", "publicado"].includes(p.status)) return "edicao"; // os vídeos foram desligados: volta para a edição
  return ent ? "confirmado" : "recebido";
}
// Linha do tempo: quando cada etapa aconteceu (as puladas ficam marcadas como feitas, sem hora)
export function etapas(p, atual) {
  const i = ETAPAS.indexOf(atual), H = p.historico || [];
  return ETAPAS.map((k, j) => ({ k, nome: STATUS[k], feito: atual !== "cancelado" && j <= i, atual: k === atual, at: [...H].reverse().find(h => h.status === k)?.at || null }));
}
// texto curto do vídeo para o cliente
const POST_ST = { aprovacao: "Esperando a sua aprovação", ajuste: "Você pediu ajuste: a equipe está mexendo", agendada: "Aprovado: sai no horário marcado", publicada: "Publicado", ressalva: "Publicado", falhou: "A equipe está resolvendo a publicação" };

/* ---------- nota que o cliente vê: de 0 a 5 estrelas (a nota interna vai de 0 a 10) ---------- */
export const estrelas = nota10 => nota10 == null ? null : Math.round(nota10 / 2 * 10) / 10;
export function cleanAvaliacao(b, temProfissional) {
  const n = v => { const x = Math.round(Number(v)); return x >= 1 && x <= 5 ? x : 0; };
  const entrega = n(b.entrega), prof = temProfissional ? n(b.prof) : 0;
  if (!entrega) throw new Error("Dê uma nota de 1 a 5 para a entrega.");
  if (temProfissional && !prof) throw new Error("Dê uma nota de 1 a 5 para o profissional.");
  return { entrega, prof: prof || null, comentario: area(b.comentario, 600), at: Date.now() };
}

/* ---------- o que o cliente vê (lista fechada) ---------- */
// parceiro: só nome, foto e nota. Nunca cachê, diária, WhatsApp, e-mail, observação interna nem valor da entrega.
export function paraCliente(p, { atual, ent = null, parceiro = null, nota10 = null, foto = "", posts = [] }) {
  const prof = ent && parceiro ? { nome: parceiro.nome, foto: foto || "", nota: estrelas(nota10), chegada: ent.hora || p.hora, data: ent.data || p.data } : null;
  return { id: p.id, cid: p.cid, tipo: p.tipo, tipoNome: nomeTipo(p), ...(p.modo ? { modo: p.modo, horas: p.horas } : {}), data: p.data, hora: p.hora, local: p.local, obs: p.obs || "",
    dentroPlano: !!p.dentroPlano, foraPlano: p.foraPlano ? { nome: p.foraPlano.nome, preco: p.foraPlano.preco, ...(p.foraPlano.aPartir ? { aPartir: true } : {}) } : null,
    status: atual, statusNome: STATUS[atual], etapas: etapas(p, atual), profissional: prof,
    videos: posts.filter(x => x && x.status !== "cancelada").map(x => ({ id: x.id, date: x.date, time: x.time, status: x.status, statusNome: POST_ST[x.status] || "", thumb: x.thumb || "", kind: x.kind || "" })),
    avaliacao: p.avaliacao ? { entrega: p.avaliacao.entrega, prof: p.avaliacao.prof, comentario: p.avaliacao.comentario, at: p.avaliacao.at } : null,
    podeAvaliar: atual === "publicado" && !p.avaliacao, podeCancelar: atual === "recebido",
    novidade: !!p.novidade, criado: p.criado, atualizado: p.atualizado };
}

/* ---------- alerta: pedido sem parceiro há 24h ---------- */
export const semParceiroHa24h = (p, atual, agora = Date.now()) => atual === "recebido" && !p.alerta24 && agora - (p.criado || agora) >= 24 * 3600e3;

/* ---------- aviso ao cliente por e-mail (ligado a pedido do Léo em 26/12/2026; o admin desliga na fila) ---------- */
// Só status, próximo passo e link do painel: sem cachê, valor, observação da equipe nem dado do parceiro além do nome.
export function emailStatus(p, atual, { nomeCliente, link, prof }) {
  const quando = `${brData(p.data)} às ${p.hora}`;
  const frase = {
    recebido: `Recebemos o seu pedido de ${TIPOS[p.tipo].toLowerCase()} para ${quando}.`,
    confirmado: `O profissional da sua gravação de ${quando} está confirmado${prof ? ": " + prof.nome + (prof.chegada ? ", chegando às " + prof.chegada : "") : ""}.`,
    a_caminho: `O profissional está a caminho da gravação de ${quando}.`,
    gravando: "A gravação começou.",
    edicao: "A gravação terminou e o material está em edição.",
    aprovacao: "O vídeo editado está pronto para você ver.",
    publicado: "O vídeo foi publicado nas suas redes.",
    cancelado: `O pedido de ${quando} foi cancelado.`,
  }[atual];
  const proximo = {
    recebido: "a LND confirma o profissional, e você vê no painel quem vai.",
    confirmado: "no dia, receber o profissional no local e no horário marcados.",
    a_caminho: "receber o profissional no local da gravação.",
    gravando: "terminada a gravação, o material vai para a edição.",
    edicao: "quando o vídeo ficar pronto, ele chega no painel para você aprovar.",
    aprovacao: "abrir o painel e aprovar o vídeo ou pedir ajuste. Aprovado, ele sai no horário programado.",
    publicado: "dar a sua nota de 1 a 5 para o profissional e para a entrega, no painel.",
    cancelado: "se quiser, fazer um novo pedido pelo painel.",
  }[atual];
  return { subject: `Seu pedido de gravação: ${STATUS[atual].toLowerCase()}`, text: `Olá, ${nomeCliente}!\n\nStatus: ${STATUS[atual]}.\n${frase}\n\nPróximo passo: ${proximo}\n\nAcompanhe no painel: ${link}\n\nQualquer dúvida, fale com a LND no WhatsApp ${WHATS_LND}.\n\nLND Produções` };
}
