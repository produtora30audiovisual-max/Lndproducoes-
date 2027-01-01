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
const toMin = t => { const [h, m] = String(t || "0:0").split(":").map(Number); return h * 60 + (m || 0); };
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
export const AFTERMOVIE = { celular: { nome: "com celular", hora: 175 }, camera: { nome: "com câmera", hora: 350} };
// Horas: de 1 a 10 (pedido do Léo, 26/12/2026: "1 hora até 10 horas, porque a quantidade vai influenciar no valor").
export const HORAS_AFTER = { min: 1, max: 10 };
export const HORAS = HORAS_AFTER;
// Nome do que foi pedido: o pedido guarda o nome do serviço do dia em que foi feito (o admin pode mudar ou tirar o serviço depois)
export const nomeTipo = p => (p.tipoNome || TIPOS[p.tipo] || "Gravação") + (p.modo && p.horas ? ` ${p.modoNome || AFTERMOVIE[p.modo]?.nome || ""}, ${p.horas}h`.replace(/^ ,/, ",") : "")
  + (p.edicao === true ? `, com edição${p.videos ? " de " + (p.videos === 1 ? "1 vídeo" : p.videos + " vídeos") : ""}` : p.edicao === false ? ", sem edição" : p.videos ? ` (${p.videos === 1 ? "1 vídeo" : p.videos + " vídeos"})` : "");
export const categoria = tipo => tipo === "foto" ? "foto" : "video"; // vídeo gasta diária do plano de vídeo; foto, do plano de foto
const catDe = p => p.cat === "foto" || p.cat === "video" ? p.cat : categoria(p.tipo);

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
  const usadoVideo = P.filter(p => catDe(p) === "video").length + ag, usadoFoto = P.filter(p => catDe(p) === "foto").length;
  return { mes, video: { limite: lim.video, usadas: usadoVideo, restam: Math.max(0, lim.video - usadoVideo) }, foto: { limite: lim.foto, usadas: usadoFoto, restam: Math.max(0, lim.foto - usadoFoto) } };
}

/* ---------- serviços que o cliente pode pedir (o admin inclui, tira e edita na fila Pedidos de gravação) ---------- */
// Pedido do Léo (26/12/2026): "Incluir e poder tirar... liberdade para mexer em preço e valores." Cada serviço tem nome,
// descrição, o plano que gasta (vídeo ou foto) e como fica o valor fora do plano: valor fixo, por hora (com opções, como
// celular ou câmera), um item do catálogo do site, ou sem valor (o cliente fala com a LND). Preço só o que o admin pôs.
// Os valores ficam só nos pedidos de gravação: não entram nos pacotes do site nem no pagamento online.
export const ITENS_PEDIDO = {
  "ped-drone": { nome: "Filmagem com drone", preco: 1000, desc: "Piloto certificado, captação aérea e fotos de drone." },
  "ped-aftermovie": { nome: "AfterMovie por hora", porHora: { celular: AFTERMOVIE.celular.hora, camera: AFTERMOVIE.camera.hora }, desc: "A partir de R$ 175 por hora com celular ou a partir de R$ 350 por hora com câmera. A LND confirma o valor final antes de cobrar." },
  "ped-avulso":{nome: "Vídeo avulso padrão", preco: 1600,desc: "Captação de 4h (R$ 700) e edição (R$ 200), com 3 rodadas de alteração grátis. Pagamento: 50% na entrada e 50% na entrega." },
};
export const CATALOGO_PADRAO = { empresa: "dia", produto: "ped-avulso", depoimento: "ped-avulso", drone: "ped-drone", aftermovie: "ped-aftermovie", fot8: "foto-essencial" };
export const COBRANCAS = { fixo: "Valor fixo", hora: "Valor por hora", pacote: "Item do catálogo do site", sem: "Sem valor (o cliente fala com a LND)" };
export const MAX_SERVICOS = 20, MAX_OPCOES = 4;
const CFG_VER = 10; // 10 (31/12/2026): câmera R$ 350 (estava R$ 250 guardado) em Vídeo avulso e AfterMovie; card do site reflete descrição/valores editados no sistema. // 9 // 9 (30/12/2026): card Drone R$ 1.000/h e Inspeção de telhado R$ 1.000/h (estava sem valor). // 7 (29/12/2026): 1h aceita com indução ao mínimo de 2h (horasMin sai do Vídeo avulso). // 6 (27/12/2026): Vídeo avulso com mínimo de 2h (horasMin). 5 5 (26/12/2026): Vídeo avulso e Drone por hora (celular R$ 175, câmera R$ 350, drone R$ 1.000), edição sempre no Vídeo avulso. 4 (26/12/2026): Vídeo avulso, quantidade de vídeos, edição no AfterMovie, Depoimento escondido. 3: lista de serviços editável. 2: valores do Léo.
// Quantos vídeos o cliente pode pedir de uma vez (Vídeo avulso e AfterMovie com edição)
export const QTD_VIDEOS = { min: 1, max: 10 };
// Fim de semana (regra do Léo, 26/12/2026): "para serviços em dias de domingo, tudo é dobrado. E sábado é 50% em cima do
// valor que já é" ("Só no serviço"). No Pedir gravação vale só para o valor fora do plano; dentro do plano não tem valor.
export const FIM_DE_SEMANA = { 6: 1.5, 0: 2 };
// Pedido do Léo (26/12/2026): "vídeo de produto... a nomenclatura é vídeo avulso"; AfterMovie com edição (R$ 200, com
// 3 alterações grátis) ou sem edição (só a captação); quantidade de vídeos no Vídeo avulso e no AfterMovie; Depoimento sai
// ("vídeo avulso se enquadra no depoimento"). Só muda o que ainda está como veio: o que o admin já editou fica como está.
const DESC_AVULSO = "Vídeo gravado e editado pela LND para a sua empresa.";
function v4(L) {
  return L.map(s => {
    const x = { ...s };
    if (x.id === "produto" && x.nome === TIPOS.produto) { x.nome = "Vídeo avulso"; if (x.desc === DESC.produto) x.desc = DESC_AVULSO; }
    if (x.id === "depoimento" && x.nome === TIPOS.depoimento) x.ativo = false;
    if ((x.id === "produto" || x.id === "aftermovie") && (x.cobranca === "fixo" || x.cobranca === "hora") && x.qtd === undefined) x.qtd = true;
    if (x.id === "aftermovie" && x.cobranca === "hora" && x.edicao === undefined) x.edicao = 200;
    return x;
  });
}
// Pedido do Léo (26/12/2026): "nós cobramos por hora nesses serviços": "Câmera R$350 a hora, Móbile R$175 a hora, Drone R$ 1.000
// a hora", de 1 a 10 horas. Vídeo avulso: celular ou câmera por hora, mais a edição de R$ 200 por vídeo (sempre, com a quantidade
// de vídeos); Drone: R$ 1.000 por hora, sem opção e sem edição. Só muda o que ainda está como veio.
export const AVULSO_HORA = { itemNome: "Vídeo avulso por hora", itemDesc: "R$ 175 por hora com celular ou R$ 350 por hora com câmera, mais a edição (R$ 200 por vídeo), com 3 rodadas de alteração grátis. Pagamento: 50% na entrada e 50% na entrega." };
export const DRONE_HORA = { itemNome: "Filmagem com drone por hora", itemDesc: "Piloto certificado, captação aérea e fotos de drone. R$ 1.000 por hora." };
function v5(L) {
  return L.map(s => {
    const x = { ...s };
    if (x.id === "produto" && x.cobranca === "fixo" && x.preco === ITENS_PEDIDO["ped-avulso"].preco && x.itemNome === ITENS_PEDIDO["ped-avulso"].nome) {
      delete x.preco; Object.assign(x, { cobranca: "hora", aPartir: false, ...AVULSO_HORA, opcoes: Object.entries(AFTERMOVIE).map(([k, o]) => ({ id: k, nome: o.nome, hora: o.hora })), edicao: 200, edSempre: true, qtd: true });
    }
    if (x.id === "drone" && x.cobranca === "fixo" && x.preco === ITENS_PEDIDO["ped-drone"].preco && x.itemNome === ITENS_PEDIDO["ped-drone"].nome) {
      delete x.preco; delete x.qtd; Object.assign(x, { cobranca: "hora", aPartir: false, ...DRONE_HORA, opcoes: [{ id: "drone", nome: "com drone", hora: 700 }] });
    }
    return x;
  });
}
// Pedido do Léo (27/12/2026, nova tabela de parceiros com piso de 45%): o Vídeo avulso passa a ter mínimo de 2h para o cliente.
// Cada serviço por hora pode ter um mínimo de horas (horasMin, editável na fila Pedidos de gravação). Só muda o que ainda está como veio.
export const AVULSO_MIN_HORAS = 2;
function v6(L) { return L.map(s => { const x = { ...s }; if (x.id === "produto" && x.cobranca === "hora" && x.horasMin === undefined) x.horasMin = AVULSO_MIN_HORAS; return x; }); }
function v7(L) { return L.map(s => { const x = { ...s }; if (x.id === "produto") delete x.horasMin; return x; }); } // mínimo de 2h vira indução, não bloqueio: 1h é aceita
// mínimo de horas do serviço (nunca abaixo de HORAS.min nem acima de HORAS.max)
export const horasMinDe = sv => Math.min(HORAS.max, Math.max(HORAS.min, Math.round(Number(sv?.horasMin)) || HORAS.min));
// Serviço por hora com uma opção só (o Drone): o cliente não escolhe a opção e o nome dela não aparece
export const umaOpcao = sv => Array.isArray(sv?.opcoes) && sv.opcoes.length === 1;
const slug = (v, n = 30) => String(v ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, n);
const num = v => { let x; if (typeof v === "number") x = v; else { const t = String(v ?? "").trim().replace(/[^\d,.-]/g, ""); x = t === "" ? NaN : Number(t.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t); } return Number.isFinite(x) ? Math.round(x * 100) / 100 : NaN; };
// Serviço a partir do item que valia na versão 2 (um item do catálogo por tipo)
function deItem(id, cat) {
  const base = { id, nome: TIPOS[id], desc: DESC[id], cat: categoria(id), ativo: true, ...(id === "drone" ? { drone: true } : {}) };
  if (!cat) return { ...base, cobranca: "sem" };
  const q = ITENS_PEDIDO[cat];
  if (q?.porHora) return { ...base, cobranca: "hora", aPartir: true, itemNome: q.nome, itemDesc: q.desc, opcoes: Object.entries(AFTERMOVIE).map(([k, o]) => ({ id: k, nome: o.nome, hora: q.porHora[k] })) };
  if (q) return { ...base, cobranca: "fixo", itemNome: q.nome, itemDesc: q.desc, preco: q.preco };
  return { ...base, cobranca: "pacote", pacote: cat };
}
function migrar(old) {
  const cat = { ...CATALOGO_PADRAO, ...(old.ver === 2 ? old.catalogo || {} : { empresa: old.catalogo?.empresa ?? "dia", foto: old.catalogo?.foto ?? "foto-essencial" }) };
  return Object.keys(TIPOS).map(id => deItem(id, cat[id]));
}
export function cleanServico(x = {}, usados = new Set()) {
  const nome = txt(x.nome, 40);
  if (nome.length < 2) throw new Error("Dê um nome a cada serviço.");
  let id = slug(x.id); if (!id || usados.has(id)) { id = slug(nome) || "servico"; let i = 2; const b = id; while (usados.has(id)) id = `${b}-${i++}`; }
  usados.add(id);
  const cobranca = Object.hasOwn(COBRANCAS, x.cobranca) ? x.cobranca : "sem";
  const o = { id, nome, desc: txt(x.desc, 140), cat: x.cat === "foto" ? "foto" : "video", cobranca, ativo: x.ativo !== false, ...(x.drone === true ? { drone: true } : {}) };
  if (cobranca === "fixo" || cobranca === "hora") { o.itemNome = txt(x.itemNome, 60) || nome; o.itemDesc = txt(x.itemDesc, 300); o.aPartir = x.aPartir === true; }
  if (cobranca === "fixo") {
    const preco = num(x.preco); if (!(preco > 0 && preco <= 1e6)) throw new Error(`Informe o valor de "${nome}".`);
    o.preco = preco;
  }
  if (cobranca === "hora") {
    const L = Array.isArray(x.opcoes) ? x.opcoes.slice(0, MAX_OPCOES) : [], ids = new Set();
    o.opcoes = L.map(op => {
      const on = txt(op?.nome, 30); if (on.length < 2) throw new Error(`Dê um nome a cada opção de "${nome}" (ex.: com câmera).`);
      const hora = num(op?.hora); if (!(hora > 0 && hora <= 1e5)) throw new Error(`Informe o valor por hora de "${nome} ${on}".`);
      let oid = slug(op?.id, 20) || slug(on, 20) || "opcao"; const b = oid; let i = 2; while (ids.has(oid)) oid = `${b}-${i++}`; ids.add(oid);
      return { id: oid, nome: on, hora };
    });
    if (!o.opcoes.length) throw new Error(`Inclua pelo menos uma opção com valor por hora em "${nome}".`);
    if (x.horasMin !== undefined && x.horasMin !== null && String(x.horasMin).trim() !== "") { // mínimo de horas que o cliente pode pedir
      const hm = Math.round(num(x.horasMin)); if (!(hm >= HORAS.min && hm <= HORAS.max)) throw new Error(`O mínimo de horas de "${nome}" vai de ${HORAS.min} a ${HORAS.max}.`);
      if (hm > HORAS.min) o.horasMin = hm;
    }
  }
  if ((cobranca === "fixo" || cobranca === "hora") && x.qtd === true) o.qtd = true; // o cliente escolhe quantos vídeos
  if (cobranca === "hora" && x.edicao !== undefined && x.edicao !== null && String(x.edicao).trim() !== "") { // edição opcional, por vídeo
    const e = num(x.edicao); if (!(e > 0 && e <= 1e5)) throw new Error(`Confira o valor da edição de "${nome}".`);
    o.edicao = e;
    if (x.edSempre === true) o.edSempre = true; // edição sempre incluída (Vídeo avulso): o cliente não escolhe
  }
  if (cobranca === "pacote") { o.pacote = slug(x.pacote, 40); if (!o.pacote) throw new Error(`Escolha o item do catálogo de "${nome}".`); }
  return o;
}
// v9: o card Drone anunciava R$ 1.000/h mas cobrava 700; Inspeção de telhado estava
// como fixo sem preço (o site mostrava "R$ NaN"). Corrige uma vez, na troca de versão;
// depois o administrador edita livremente na tela de pedidos.
function v9(L) {
  if (!Array.isArray(L)) return L;
  const out = L.map(s => {
    if (!s || typeof s !== "object") return s;
    if (s.id === "drone" && Array.isArray(s.opcoes)) return { ...s, opcoes: s.opcoes.map(o => o && o.id === "hora" && Number(o.hora) === 700 ? { ...o, hora: 1000 } : o) };
    if (s.id === "inspecao-telhado" && (s.cobranca !== "hora" || !Array.isArray(s.opcoes) || !s.opcoes.some(o => Number(o?.hora) > 0)))
      return { ...s, cobranca: "hora", preco: undefined, aPartir: false, opcoes: [{ id: "inspecao", nome: "inspeção de telhado", hora: 1000 }] };
    return s;
  });
  if (!out.some(s => s && s.id === "inspecao-telhado")) out.push({ id: "inspecao-telhado", nome: "Inspeção de telhado", desc: "Sobrevoo de inspeção do telhado, por hora.", cobranca: "hora", opcoes: [{ id: "inspecao", nome: "inspeção de telhado", hora: 1000 }], min: 1, max: 8, edicao: false });
  return out;
}

// v10: o valor guardado da câmera ficou R$ 250 em Vídeo avulso/AfterMovie mesmo depois da
// tabela subir para R$ 350 (o Léo editou em Orçamentos automáticos e o card/Pedir gravação
// não refletiam). Corrige uma vez; depois o administrador edita livremente.
function v10(L) {
  if (!Array.isArray(L)) return L;
  return L.map(s => {
    if (!s || typeof s !== "object" || (s.id !== "produto" && s.id !== "aftermovie")) return s;
    const x = { ...s };
    if (Array.isArray(x.opcoes)) x.opcoes = x.opcoes.map(o => o && o.id === "camera" && Number(o.hora) === 250 ? { ...o, hora: 350 } : o);
    if (typeof x.itemDesc === "string") x.itemDesc = x.itemDesc.replace(/R\$\s*250(?:,00)?\b/g, "R$ 350");
    return x;
  });
}
export function cleanConfig(b, old = {}) {
  let servicos = Array.isArray(old.servicos) && old.ver === CFG_VER ? old.servicos : Array.isArray(old.servicos) && (old.ver === 7 || old.ver === 8 || old.ver === 9) ? old.servicos : Array.isArray(old.servicos) && old.ver === 6 ? v7(old.servicos) : Array.isArray(old.servicos) && old.ver === 5 ? v7(v6(old.servicos)) : Array.isArray(old.servicos) && old.ver === 4 ? v7(v6(v5(old.servicos))) : Array.isArray(old.servicos) && old.ver === 3 ? v7(v6(v5(v4(old.servicos)))) : v7(v6(v5(v4(migrar(old)))));
  if (old.ver !== CFG_VER) servicos = v10(v9(servicos));  if (Array.isArray(b?.servicos)) {
    if (b.servicos.length > MAX_SERVICOS) throw new Error(`Dá para ter até ${MAX_SERVICOS} serviços.`);
    const usados = new Set(); servicos = b.servicos.map(x => cleanServico(x, usados));
    if (!servicos.some(x => x.ativo)) throw new Error("Deixe pelo menos um serviço aparecendo para o cliente.");
  }
  const avisoEmail = b?.avisoEmail !== undefined ? b.avisoEmail === true : [2, 3, 4, 5, 6, CFG_VER].includes(old.ver) ? old.avisoEmail === true : true;
  return { servicos, avisoEmail, ver: CFG_VER };
}
export const servicos = cfg => cleanConfig({}, cfg).servicos;
export const servicoDe = (cfg, id) => servicos(cfg).find(x => x.id === id) || null;
export const ativos = cfg => servicos(cfg).filter(x => x.ativo);
// Valor fora do plano do serviço: só o que o admin pôs (valor próprio ou item ativo do catálogo do site)
export function itemCatalogo(tipo, cfg, pacotes = []) {
  const s = servicoDe(cfg, tipo); if (!s) return null;
  if (s.cobranca === "pacote") {
    const p = pacotes.find(x => x.id === s.pacote && x.active !== false && Number(x.price) > 0);
    return p ? { id: p.id, nome: p.name, preco: Number(p.price), desc: txt(p.desc, 300) } : null;
  }
  const qe = { ...(s.qtd ? { qtd: true } : {}), ...(s.cobranca === "hora" && s.edicao > 0 ? { edicao: s.edicao, ...(s.edSempre ? { edSempre: true } : {}) } : {}) };
  if (s.cobranca === "fixo") return { id: "svc-" + s.id, nome: s.itemNome, preco: s.preco, desc: s.itemDesc, ...(s.aPartir ? { aPartir: true } : {}), ...qe };
  if (s.cobranca === "hora") return { id: "svc-" + s.id, nome: s.itemNome, preco: null, desc: s.itemDesc, aPartir: !!s.aPartir, porHora: Object.fromEntries(s.opcoes.map(o => [o.id, o.hora])), ...(s.horasMin > HORAS.min ? { horasMin: s.horasMin } : {}), ...qe };
  return null;
}

// Site público (pedido do Léo, 26/12/2026): a seção de serviços do site mostra os mesmos serviços que o cliente vê no
// Pedir gravação, com o mesmo nome e a mesma descrição. Preço só o do cardápio (valor fixo, por hora ou o item do catálogo
// do site, com a faixa quando o catálogo tem); serviço sem valor sai sem preço (o site põe o botão do WhatsApp).
// Nada de cachê, item interno ou serviço escondido.
export function publicoSite(cfg, pacotes = [], overrides = {}) {
  return ativos(cfg).map(s => {
    const ov = overrides?.["svc:" + s.id] || {};
    const o = { id: s.id, nome: s.nome, desc: (typeof ov.descricao === "string" && ov.descricao.trim() ? ov.descricao.trim().slice(0, 600) : s.desc || "") };
    if (s.cobranca === "pacote") {
      const p = pacotes.find(x => x.id === s.pacote && x.active !== false && Number(x.price) > 0);
      o.preco = p ? { tipo: "fixo", valor: Number(p.price), ...(p.faixa ? { faixa: String(p.faixa).slice(0, 40) } : {}) } : null;
    } else if (s.cobranca === "fixo") o.preco = { tipo: "fixo", valor: Number(ov.preco) > 0 ? Number(ov.preco) : s.preco, ...(s.aPartir ? { aPartir: true } : {}) };
    else if (s.cobranca === "hora") o.preco = { tipo: "hora", aPartir: !!s.aPartir, opcoes: s.opcoes.map(x => ({ nome: x.nome, hora: Number(ov.opcoes?.[x.id]) > 0 ? Number(ov.opcoes[x.id]) : x.hora })), ...(s.horasMin > HORAS.min ? { horasMin: s.horasMin } : {}) };
    else o.preco = null;
    return o;
  });
}

/* ---------- quando pode pedir ---------- */
// Padrão: de 2 dias a 90 dias à frente, segunda a sábado, das 8h às 18h, de meia em meia hora.
export const REGRAS = { antecedencia: 2, ate: 90, horaIni: "08:00", horaFim: "18:00" };
// Domingo abriu em 26/12/2026 (regra do Léo: no domingo o serviço sai pelo dobro, no sábado com 50% a mais).
export function janela(hoje) { return { urgDe: hoje, de: addDays(hoje, REGRAS.antecedencia), ate: addDays(hoje, REGRAS.ate), horaIni: REGRAS.horaIni, horaFim: REGRAS.horaFim, domingo: true, fimDeSemana: FIM_DE_SEMANA }; }
const nVid = n => n === 1 ? "1 vídeo" : `${n} vídeos`;
// Edição e quantidade de vídeos (pedido do Léo, 26/12/2026), iguais ao orçamento do site: o serviço por hora com edição
// pede com ou sem edição; com edição, ou no serviço de valor fixo com quantidade, o cliente escolhe de 1 a 10 vídeos.
function escolhas(sv, b) {
  const temEd = sv.cobranca === "hora" && sv.edicao > 0;
  let edicao = null;
  if (temEd && sv.edSempre) edicao = true;
  else if (temEd) { if (b.edicao !== true && b.edicao !== false) throw new Error(`Escolha com ou sem edição em ${sv.nome}.`); edicao = b.edicao; }
  const pede = sv.qtd && (sv.cobranca === "fixo" || (temEd ? edicao === true : false));
  let videos = 0;
  if (pede) { videos = Math.round(Number(b.videos ?? 1)); if (!(videos >= QTD_VIDEOS.min && videos <= QTD_VIDEOS.max)) throw new Error(`Escolha de ${QTD_VIDEOS.min} a ${QTD_VIDEOS.max} vídeos.`); }
  else if (edicao === true) videos = 1;
  return { edicao, videos };
}
// Urgência (Léo, 27/12/2026): pedido para hoje ou amanhã sai com preço de urgência, fora do plano, e o cliente confirma o valor.
// urg = { hoje: %, amanha: % } das configurações da Rede; agoraHora = "HH:MM" de agora (hoje: pelo menos 3h de antecedência).
export function urgenciaDe(data, hoje, urg) {
  if (!urg || !isDate(data)) return null;
  const pct = data === hoje ? Number(urg.hoje) || 0 : data === addDays(hoje, 1) ? Number(urg.amanha) || 0 : 0;
  return pct > 0 ? { pct, nome: data === hoje ? "Urgência (hoje)" : "Urgência (amanhã)" } : null;
}
export function cleanPedido(b, { cl, hoje, pedidos = [], agenda = [], cfg = {}, pacotes = [], urg = null, agoraHora = "", logistica = null }) {
  const sv = ativos(cfg).find(x => x.id === b.tipo); if (!sv) throw new Error("Escolha o tipo de gravação.");
  const J = janela(hoje);
  if (!isDate(b.data)) throw new Error("Escolha o dia da gravação.");
  const U = b.data < J.de ? urgenciaDe(b.data, hoje, urg) : null;
  if (b.data < J.de && !U) throw new Error(`O pedido precisa de pelo menos ${REGRAS.antecedencia} dias de antecedência. O primeiro dia livre é ${brData(J.de)}.`);
  if (U && b.data === hoje && isTime(agoraHora) && isTime(b.hora) && toMin(b.hora) < toMin(agoraHora) + 180) throw new Error("Para hoje, escolha um horário com pelo menos 3 horas a partir de agora.");
  if (b.data > J.ate) throw new Error(`Dá para pedir até ${brData(J.ate)}.`);
  if (!isTime(b.hora) || !/:(00|30)$/.test(b.hora)) throw new Error("Escolha o horário.");
  if (b.hora < J.horaIni || b.hora > J.horaFim) throw new Error(`Os horários vão das ${J.horaIni.replace(":00", "h")} às ${J.horaFim.replace(":00", "h")}.`);
  let modo = "", modoNome = "", horas = 0;
  if (sv.cobranca === "hora") {
    const op = umaOpcao(sv) ? sv.opcoes[0] : sv.opcoes.find(o => o.id === b.modo); if (!op) throw new Error(`Escolha uma das opções de ${sv.nome}.`);
    modo = op.id; modoNome = umaOpcao(sv) ? "" : op.nome;
    const hMin = horasMinDe(sv);
    horas = Math.round(Number(b.horas)); if (!(horas >= hMin && horas <= HORAS.max)) throw new Error(`Escolha de ${hMin} a ${HORAS.max} horas de ${sv.nome}.`);
  }
  const { edicao, videos } = escolhas(sv, b);
  const local = txt(b.local, 200);
  if (local.length < 5) throw new Error("Informe o endereço da gravação.");
  const mes = b.data.slice(0, 7), s = saldo(cl, mes, { pedidos, agenda }), cat = sv.cat;
  // Transporte + alimentação sempre cobrados do cliente e embutidos no total (nunca linha separada para ele).
  const log = logistica ? { transporte: Math.round((Number(logistica.transporte) || 0) * 100) / 100, alimentacao: Math.round((Number(logistica.alimentacao) || 0) * 100) / 100 } : null;
  if (!log || !(log.transporte > 0) || !(log.alimentacao > 0)) throw new Error("Não deu para fechar o valor final com a operação no local. Confira o endereço da gravação.");
  log.total = Math.round((log.transporte + log.alimentacao) * 100) / 100;
  const dentroPlano = s[cat].restam > 0 && !U; // hoje ou amanhã: preço de urgência, fora do plano
  let foraPlano = null;
  if (!dentroPlano) {
    const item = itemCatalogo(b.tipo, cfg, pacotes);
    if (!item) throw new Error(`Este pedido passa do que o seu plano permite em ${mesNome(mes)} e ainda não tem valor no catálogo. Fale com a LND no WhatsApp ${WHATS_LND}.`);
    let preco = item.preco, nome = item.nome;
    if (item.porHora) { const ph = item.porHora[modo]; if (!(ph > 0)) throw new Error(`Este tipo ainda não tem valor no catálogo. Fale com a LND no WhatsApp ${WHATS_LND}.`); preco = ph * horas; nome = `${brlInt(ph)} por hora${modoNome ? " " + modoNome : ""}, ${horas}h`;
      if (edicao === true) { preco += sv.edicao * videos; nome += `, ${sv.edSempre ? "edição" : "com edição"} de ${nVid(videos)} (${brlInt(sv.edicao)} por vídeo)`; } else if (edicao === false) nome += ", sem edição (só a captação)"; }
    else if (sv.cobranca === "fixo" && videos) { preco = item.preco * videos; nome += ` (${nVid(videos)})`; }
    const dw = diaSemana(b.data), fator = FIM_DE_SEMANA[dw] || 1;
    if (fator !== 1) { preco *= fator; nome += dw === 0 ? ", domingo (em dobro)" : ", sábado (50% a mais)"; }
    if (U) { preco *= 1 + U.pct / 100; nome += `, ${U.nome.toLowerCase()} (+${String(U.pct).replace(".", ",")}%)`; }
    const servicoPreco = Math.round(preco * 100) / 100; preco = Math.round((servicoPreco + log.total) * 100) / 100;
    if (b.aceito !== true || ![servicoPreco, preco].includes(Number(b.valorAceito))) throw new Error("Este pedido fica fora do plano. Confira o valor do catálogo e marque que concorda para continuar.");
    foraPlano = { pacote: item.id, nome, preco, servico: servicoPreco, logistica: log, ...(item.aPartir ? { aPartir: true } : {}), ...(fator !== 1 ? { fator } : {}), ...(U ? { urgPct: U.pct, urgNome: U.nome } : {}) };
  }
  return { cid: cl.id, logistica: log, ...(dentroPlano ? { cobrancaLogistica: log.total } : {}), tipo: sv.id, tipoNome: sv.nome, cat, ...(sv.drone ? { drone: true } : {}), ...(modo ? { modo, modoNome, horas } : {}), ...(edicao !== null ? { edicao } : {}), ...(videos ? { videos } : {}), data: b.data, hora: b.hora, local, obs: area(b.obs, 600), dentroPlano, foraPlano, status: "recebido" };
}
const brlInt = n => "R$ " + Number(n).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const mesNome = mes => MESES[Number(String(mes).slice(5, 7)) - 1] || mes;

/* ---------- etapa atual: o sistema acompanha sozinho o parceiro e os vídeos do Calendário ---------- */
// ent: entrega da Rede de Parceiros ligada ao pedido (não cancelada); posts: vídeos do Calendário ligados ao pedido
export function statusAtual(p, { ent = null, posts = [], card = null } = {}) {
  if (p.status === "cancelado") return "cancelado";
  const L = posts.filter(x => x && x.status !== "cancelada");
  if (L.length) {
    if (L.every(x => ["publicada", "ressalva"].includes(x.status))) return "publicado";
    return "aprovacao"; // em aprovação, com ajuste pedido ou já aprovado esperando o horário: o vídeo está com o cliente
  }
  // vídeo editado entregue pela LND no card do chamado (Léo, 29/12/2026): esperando o cliente → Aguardando aprovação; aprovado → Publicado
  const v = videoCard(card);
  if (v === "aprovado") return "publicado";
  if (v === "esperando") return "aprovacao";
  // o app do parceiro marca sozinho (Léo, 29/12/2026): Estou a caminho → A caminho; Cheguei (ou o check-in de chegada) → Gravando;
  // material entregue pela pauta → Em edição (o vídeo só vai para a aprovação do cliente quando a LND liga o post do Calendário)
  const doApp = !ent ? "recebido" : ["entregue", "aprovada", "ajuste"].includes(ent.status) ? "edicao" : ent.checkin || ent.chegou ? "gravando" : ent.caminho?.at ? "a_caminho" : "confirmado";
  if (MANUAIS.includes(p.status) && ETAPAS.indexOf(p.status) > ETAPAS.indexOf(doApp)) return p.status; // a LND marcou uma etapa mais adiante
  if (["aprovacao", "publicado"].includes(p.status)) return "edicao"; // os vídeos foram desligados: volta para a edição
  return doApp;
}
// vídeo editado no card do chamado: "esperando" o cliente, "ajuste" pedido (voltou para a edição), "aprovado", ou null (nada entregue)
export function videoCard(card) {
  if (!card || !(card.arq?.pronto || []).length) return null;
  if (card.aprov?.status === "aprovado") return "aprovado";
  if (card.stage === "aprovacao") return "esperando";
  return card.aprov?.status === "ajuste" ? "ajuste" : null;
}
// o cliente aprovou o vídeo entregue: todos os vídeos ligados saíram da aprovação (agendados ou publicados), ou aprovou o do card
export const aprovadoPeloCliente = (posts = [], card = null) => { if (videoCard(card) === "aprovado") return true; const L = posts.filter(x => x && x.status !== "cancelada"); return !!L.length && L.every(x => ["agendada", "publicada", "ressalva"].includes(x.status)); };
// Linha do tempo: quando cada etapa aconteceu (as puladas ficam marcadas como feitas, sem hora)
export function etapas(p, atual) {
  const i = ETAPAS.indexOf(atual), H = p.historico || [];
  // etapa ainda não feita não mostra horário (ex.: depois de um pedido de ajuste, "Aguardando aprovação" volta a ficar à frente)
  return ETAPAS.map((k, j) => { const feito = atual !== "cancelado" && j <= i; return { k, nome: STATUS[k], feito, atual: k === atual, at: feito ? [...H].reverse().find(h => h.status === k)?.at || null : null }; });
}
// texto curto do vídeo para o cliente
const POST_ST = { aprovacao: "Esperando a sua aprovação", ajuste: "Você pediu ajuste: a equipe está mexendo", agendada: "Aprovado: sai no horário marcado", publicada: "Publicado", ressalva: "Publicado", falhou: "A equipe está resolvendo a publicação" };

/* ---------- nota que o cliente vê: de 0 a 5 estrelas (a nota interna vai de 0 a 10) ---------- */
export const estrelas = nota10 => nota10 == null ? null : Math.round(nota10 / 2 * 10) / 10;
export function cleanAvaliacao(b, temProfissional) {
  const n = v => { const x = Math.round(Number(v)); return x >= 1 && x <= 5 ? x : 0; };
  // um toque (Léo, 27/12/2026): com profissional, basta a nota dele (a da entrega é opcional e, sem ela, vale a mesma)
  const prof = temProfissional ? n(b.prof) : 0, entrega = n(b.entrega) || prof;
  if (temProfissional && !prof) throw new Error("Toque de 1 a 5 estrelas para o profissional.");
  if (!entrega) throw new Error("Dê uma nota de 1 a 5 para a entrega.");
  return { entrega, prof: prof || null, comentario: area(b.comentario, 600), at: Date.now() };
}

/* ---------- o que o cliente vê (lista fechada) ---------- */
// parceiro: só nome, foto e nota. Nunca cachê, diária, WhatsApp, e-mail, observação interna nem valor da entrega.
export function paraCliente(p, { atual, ent = null, parceiro = null, nota10 = null, concluidas = 0, foto = "", posts = [], recados = [], podeRecado = false, entregaVideo = null }) {
  // perfil resumido de quem vem (Airbnb 1): foto, nome, nota e entregas. Sem nota ainda: "novo na rede" (nada de nota inventada)
  const prof = ent && parceiro ? { nome: String(parceiro.nome || "").split(" ")[0], /* só primeiro nome: sem contato direto */ foto: foto || "", nota: estrelas(nota10), novo: nota10 == null, entregas: Number(concluidas) || 0, chegada: ent.hora || p.hora, data: ent.data || p.data, recados, podeRecado: !!podeRecado } : null;
  return { id: p.id, cid: p.cid, tipo: p.tipo, tipoNome: nomeTipo(p), ...(p.modo ? { modo: p.modo, horas: p.horas } : {}), ...(p.drone ? { drone: true } : {}), data: p.data, hora: p.hora, local: p.local, obs: p.obs || "",
    dentroPlano: !!p.dentroPlano, ...(p.cobrancaLogistica ? { total: p.cobrancaLogistica } : {}), foraPlano: p.foraPlano ? { nome: p.foraPlano.nome, preco: p.foraPlano.preco, ...(p.foraPlano.aPartir ? { aPartir: true } : {}) } : null,
    status: atual, statusNome: STATUS[atual], etapas: etapas(p, atual), profissional: prof,
    videos: posts.filter(x => x && x.status !== "cancelada").map(x => ({ id: x.id, date: x.date, time: x.time, status: x.status, statusNome: POST_ST[x.status] || "", thumb: x.thumb || "", kind: x.kind || "" })),
    avaliacao: p.avaliacao ? { entrega: p.avaliacao.entrega, prof: p.avaliacao.prof, comentario: p.avaliacao.comentario, at: p.avaliacao.at } : null,
    entregaVideo: entregaVideo || null, // vídeo editado entregue no card do chamado: assistir, aprovar ou pedir ajuste
    podeAvaliar: (atual === "publicado" || aprovadoPeloCliente(posts) || entregaVideo?.status === "aprovado") && !p.avaliacao && !!(ent || atual === "publicado"), podeCancelar: atual === "recebido",
    podeReclamar: !!ent && ["aprovacao", "publicado"].includes(atual) && !p.reclamacao, reclamacao: p.reclamacao ? { at: p.reclamacao.at, status: p.reclamacao.status || "aberta", resposta: p.reclamacao.resposta || "" } : null,
    novidade: !!p.novidade, criado: p.criado, atualizado: p.atualizado };
}

/* ---------- alerta: pedido sem parceiro há 24h ---------- */
export const semParceiroHa24h = (p, atual, agora = Date.now()) => atual === "recebido" && !p.alerta24 && agora - (p.criado || agora) >= 24 * 3600e3;

/* ---------- aviso ao cliente por e-mail (ligado a pedido do Léo em 26/12/2026; o admin desliga na fila) ---------- */
// Só status, próximo passo e link do painel: sem cachê, valor, observação da equipe nem dado do parceiro além do nome.
export function emailStatus(p, atual, { nomeCliente, link, prof }) {
  const quando = `${brData(p.data)} às ${p.hora}`;
  const frase = {
    recebido: `Recebemos o seu pedido de ${(p.tipoNome || TIPOS[p.tipo] || "gravação").toLowerCase()} para ${quando}.`,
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
// Inspeção de telhado com drone (R$ 1000/hora)
TIPOS.inspecao = "Inspeção de telhado";
DESC.inspecao = "Telhado visto de cima, sem subir ninguém.";
ITENS_PEDIDO["ped-inspecao-telhado"] = { nome: "Inspeção de telhado com drone", cobranca: "hora", opcoes: [{ id: "inspecao", nome: "Inspeção de telhado", hora: 1000 }], horasMin: 1, edicao: 200, qtd: true, desc: "Sobrevoo de inspeção do telhado, por hora.", drone: true };
CATALOGO_PADRAO.inspecao = "ped-inspecao-telhado";
