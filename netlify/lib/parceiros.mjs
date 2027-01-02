// Rede de Parceiros da LND (modelo plataforma): videomakers e editores parceiros, pagos por entrega.
// O sistema distribui, controla a qualidade (checklist REC 3.0) e lança o pagamento como custo interno.
// Só administrador vê isto. O cliente nunca vê parceiro, cachê, diária nem observação interna; o parceiro nunca vê
// preço do cliente, plano, contrato nem Financeiro (a página dele sai de paraParceiro, que só leva o que está listado lá).
// Funções puras: recebem as listas já lidas do Netlify Blobs e devolvem dados limpos.

const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
const txt = (v, n) => String(v ?? "").replace(/[\u0000-\u0009\u000b-\u001f]/g, "").trim().slice(0, n);
const area = (v, n) => String(v ?? "").replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f]/g, "").replace(/\r/g, "").trim().slice(0, n);
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
const isTime = s => /^\d\d:\d\d$/.test(s || "");
export const num = v => { if (typeof v === "number") return v; const s = String(v ?? "").replace(/[^\d,.-]/g, ""); if (!s) return 0; const n = s.includes(",") ? Number(s.replace(/\./g, "").replace(",", ".")) : Number(s); return Number.isFinite(n) ? n : 0; };
export const money = v => Math.max(0, r2(num(v)));
const semAcento = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/* ---------- cadastro do parceiro ---------- */
export const TIPOS = { videomaker: "Videomaker", editor: "Editor", ambos: "Videomaker e editor", socialmedia: "Social Media", piloto_drone: "Piloto de Drone", fotografo: "Fotógrafo", filmmaker: "Filmmaker", storymaker: "Storymaker" };
export const SITUACOES = { teste: "Em teste", ativo: "Ativo", pausado: "Pausado", fora: "Fora da rede", banido: "Banido" };
export const EQUIP = { camera: "Câmera", drone: "Drone", luz: "Luz", audio: "Áudio" };
export const REGIOES = { centro: "Centro", "zona-sul": "Zona Sul", "zona-norte": "Zona Norte", "zona-oeste": "Zona Oeste", barra: "Barra e Recreio", niteroi: "Niterói", baixada: "Baixada Fluminense", todo: "Rio todo" };
// bairros mais comuns de cada região, para adivinhar a região pelo local da diária (o admin sempre pode trocar)
const BAIRROS = {
  centro: ["centro", "lapa", "santa teresa", "gloria", "catete", "saude", "gamboa", "santo cristo", "cidade nova", "rio comprido", "estacio"],
  "zona-sul": ["copacabana", "ipanema", "leblon", "botafogo", "flamengo", "laranjeiras", "urca", "leme", "gavea", "jardim botanico", "lagoa", "humaita", "cosme velho", "sao conrado", "vidigal", "rocinha"],
  "zona-norte": ["tijuca", "vila isabel", "grajau", "andarai", "maracana", "meier", "madureira", "penha", "ilha do governador", "meier", "engenho", "pilares", "irajá", "iraja", "olaria", "ramos", "bonsucesso", "praca da bandeira", "sao cristovao", "cascadura", "vista alegre", "vila da penha", "pavuna", "inhauma", "todos os santos", "lins"],
  "zona-oeste": ["campo grande", "bangu", "realengo", "santa cruz", "jacarepagua", "taquara", "freguesia", "pechincha", "anil", "tanque", "praca seca", "vila valqueire", "sepetiba", "guaratiba", "padre miguel", "senador camara", "cosmos", "paciencia", "curicica"],
  barra: ["barra da tijuca", "barra", "recreio", "itanhanga", "joa", "vargem grande", "vargem pequena", "camorim", "grumari"],
  niteroi: ["niteroi", "icarai", "sao francisco", "santa rosa", "inga", "piratininga", "itaipu", "sao goncalo", "marica"],
  baixada: ["duque de caxias", "caxias", "nova iguacu", "sao joao de meriti", "nilopolis", "belford roxo", "queimados", "mesquita", "mage", "japeri", "itaguai", "seropedica"],
};
export function regiaoDoLocal(local) {
  const t = " " + semAcento(local).replace(/[^a-z0-9]+/g, " ") + " ";
  let melhor = "", tam = 0;
  for (const [r, L] of Object.entries(BAIRROS)) for (const b of L) { const k = " " + semAcento(b) + " "; if (t.includes(k) && b.length > tam) { melhor = r; tam = b.length; } }
  return melhor;
}
const lista = (v, ok) => [...new Set((Array.isArray(v) ? v : String(v || "").split(/[,;\s]+/)).map(x => String(x)).filter(x => Object.hasOwn(ok, x)))];
const url = v => { let u = txt(v, 300); if (!u) return ""; if (!/^https?:\/\//i.test(u)) u = "https://" + u; try { const x = new URL(u); return /^https?:$/.test(x.protocol) && x.hostname.includes(".") ? x.href : ""; } catch { return ""; } };
export const telOk = w => { let d = String(w || "").replace(/\D/g, ""); if (d.length === 10 || d.length === 11) d = "55" + d; return d.length >= 12 && d.length <= 13 ? d : ""; };
export function cleanParceiro(b, old = {}) {
  const nome = txt(b.nome ?? old.nome, 80);
  if (nome.length < 2) throw new Error("Informe o nome do parceiro.");
  const whatsapp = txt(b.whatsapp ?? old.whatsapp, 30);
  if (!telOk(whatsapp)) throw new Error("Informe o WhatsApp com DDD.");
  const email = txt(b.email ?? old.email, 120).toLowerCase();
  if (email && !/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(email)) throw new Error("E-mail inválido.");
  const tipo = Object.hasOwn(TIPOS, b.tipo) ? b.tipo : (old.tipo || "videomaker");
  // situação nova: sempre "em teste". Só vira ativo pela entrega teste aprovada (ou o admin troca depois que ele já passou)
  let situacao = Object.hasOwn(SITUACOES, b.situacao) ? b.situacao : (old.situacao || "teste");
  if (!old.id) situacao = "teste";
  if (old.situacao === "banido") situacao = "banido";
  else if (situacao === "banido") throw new Error("Use a ação de registro de erro ou exclusão imediata para banir.");
  if (situacao === "ativo" && old.situacao !== "ativo" && !old.testeAprovado) throw new Error("Parceiro novo só fica ativo depois de 1 entrega teste aprovada no checklist.");
  return { id: old.id, criado: old.criado, nome, whatsapp, email, tipo,
    regioes: lista(b.regioes ?? old.regioes, REGIOES), bairros: txt(b.bairros ?? old.bairros, 200),
    equipamento: lista(b.equipamento ?? old.equipamento, EQUIP), equipObs: txt(b.equipObs ?? old.equipObs, 200),
    portfolio: b.portfolio !== undefined ? url(b.portfolio) : (old.portfolio || ""), situacao,
    obs: area(b.obs ?? old.obs, 1000), // observação interna: só admin
    cand: txt(b.cand ?? old.cand, 24), testeAprovado: old.testeAprovado || null, ...(old.disp ? { disp: old.disp } : {}), ...(old.tkp ? { tkp: old.tkp } : {}), atualizado: Date.now() };
}
/* ---------- porta do parceiro no site (Léo, 26/12/2026) ---------- */
// "É videomaker ou editor no Rio?": a pessoa se candidata pela página pública /seja-parceiro/. Sem CPF nem dado bancário.
// A candidatura entra numa lista própria de candidatos (fora da rede). Só o admin leva para a rede, e quem entra fica "em teste":
// ninguém fica ativo sem a entrega teste aprovada no checklist REC 3.0. Valor de cachê nunca aparece na página pública.
export const FAZ = { captacao: "Captação", edicao: "Edição", ambos: "Captação e edição", socialmedia: "Social Media", piloto_drone: "Piloto de Drone", fotografo: "Fotógrafo", filmmaker: "Filmmaker", storymaker: "Storymaker" };
export const FAZ_TIPO = { captacao: "videomaker", edicao: "editor", ambos: "ambos", socialmedia: "socialmedia", piloto_drone: "piloto_drone", fotografo: "fotografo", filmmaker: "filmmaker", storymaker: "storymaker" };
export const CAND_SIT = { novo: "Novo", conversado: "Conversado", descartado: "Descartado", rede: "Levado para a rede (em teste)" };
export function cleanCandidato(b = {}) {
  const nome = txt(b.nome, 80);
  if (nome.length < 3 || !/\S+\s+\S+/.test(nome)) throw new Error("Escreva o seu nome completo.");
  const whatsapp = txt(b.whatsapp, 30);
  if (!telOk(whatsapp)) throw new Error("Confira o WhatsApp, com DDD.");
  // e-mail obrigatório (Léo, 27/12/2026): é por ele que saem sozinhos os avisos de chamado, entrega, aprovação e repasse
  const email = txt(b.email, 120).toLowerCase();
  if (!/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(email)) throw new Error("Informe um e-mail válido: é por ele que chegam os seus chamados.");
  const cidade = txt(b.cidade, 100);
  if (cidade.length < 2) throw new Error("Informe o bairro e a cidade onde você atua.");
  if (!Object.hasOwn(FAZ, b.faz)) throw new Error("Escolha o que você faz.");
  const equipamento = lista(b.equipamento, EQUIP), equipObs = txt(b.equipObs, 300);
  if (!equipamento.length && equipObs.length < 2) throw new Error("Conte qual equipamento você usa.");
  const portfolio = url(b.portfolio);
  if (!portfolio) throw new Error("Cole o link do seu portfólio (Instagram, YouTube, Drive ou site).");
  if (b.aceite !== true) throw new Error("Para enviar, autorize o uso dos seus dados para a candidatura.");
  return { nome, whatsapp, email, cidade, faz: b.faz, equipamento, equipObs, portfolio };
}
export const fazCaptacao = p => ["videomaker", "ambos", "filmmaker", "storymaker", "fotografo", "piloto_drone"].includes(p.tipo);
export const fazEdicao = p => ["editor", "ambos", "filmmaker"].includes(p.tipo);
export const fazSocial = p => p.tipo === "socialmedia";

/* ---------- tabela interna de pagamento por entrega (padrão, editável pelo admin) ---------- */
// Nova tabela (Léo, 27/12/2026, "Monta assim"): captação por faixa de horas (até 2h, até 3h e a diária de 4h; acima de 4h a diária
// mais a hora extra, como já era), drone sozinho com valor próprio (até 1h e até 2h; o transporte continua à parte), o adicional de
// sábado e domingo que o cliente paga no serviço dividido meio a meio, e piso de 45% de margem por chamado (abaixo disso o sistema não
// manda sozinho: avisa o admin). Edição continua R$ 100 por vídeo e o drone como adicional da diária continua +R$ 150.
// Valor/hora das categorias novas (pesquisa de mercado RJ 29/12/2026, ordem do Léo): Social Media freelancer R$ 50-150/h
// (pacote básico R$ 800-1.500/mês) -> parceiro R$ 75/h; Fotógrafo RJ R$ 43-159/h e fotografia avulsa LND a partir de
// R$ 150/h -> parceiro R$ 100/h (2/3); Piloto de Drone saída no RJ a partir de R$ 600 e bloco de 4h R$ 950 -> referência
// parceiro R$ 200/h, valendo a saída mínima droneSo1h/droneSo2h acima. Preço ao cliente continua o do catálogo.
export const TABELA_PADRAO = { cap2h: 200, cap3h: 275, diaria: 350, diariaHoras: 4, horaExtra: 90, drone: 150, droneSo1h: 300, droneSo2h: 400, droneSoHora: 100, socialMediaHora: 75, fotografoHora: 100, pilotoDroneHora: 200, edicao: 100, recorrente: 80, recorrenteMin: 4, motion: 40, fdsPct: 50, parceiroPct: 66.67, piso: 33.3 };
export const TABELA_ROTULOS = { cap2h: "Captação até 2h (R$)", cap3h: "Captação até 3h (R$)", diaria: "Captação diária (R$)", diariaHoras: "Horas da diária", horaExtra: "Hora extra (R$/h)", drone: "Drone próprio, adicional da captação (+R$)",
  droneSo1h: "Drone sozinho até 1h (R$)", droneSo2h: "Drone sozinho até 2h (R$)", droneSoHora: "Drone sozinho, cada hora depois de 2h (+R$)", socialMediaHora: "Social Media parceiro (R$/h)", fotografoHora: "Fotógrafo parceiro (R$/h)", pilotoDroneHora: "Piloto de Drone parceiro, referência (R$/h)", edicao: "Edição vídeo padrão (R$)", recorrente: "Edição recorrente (R$)", recorrenteMin: "Recorrente a partir de (edições por semana)", motion: "Motion / legenda animada (+R$)",
  fdsPct: "Parte do parceiro no adicional de sábado e domingo (%)", parceiroPct: "Parte do parceiro no valor do serviço do cliente (%)", piso: "Margem mínima da LND por chamado (%)" };
const PCT = ["fdsPct", "parceiroPct", "piso"];
// Divisão do serviço (Léo, 28/12/2026): "do valor do serviço, dois terços vão pro parceiro e um terço fica com a plataforma". O
// transporte e a alimentação continuam embutidos no total do cliente, sem linha separada para o cliente nem para o parceiro, e vão
// inteiros para o parceiro, por cima da parte dele. 66,67% é lido como 2/3 exato (R$ 900 → R$ 600). A margem mínima passa a 33,3%.
export const fracaoParceiro = t => { const p = num(t?.parceiroPct ?? TABELA_PADRAO.parceiroPct); return Math.abs(p - 200 / 3) < 0.01 ? 2 / 3 : Math.min(100, Math.max(0, p)) / 100; };
export function divisao({ servico, logistica = 0 }, tab0) {
  const S = money(servico), log = money(logistica), parte = r2(S * fracaoParceiro(cleanTabela(tab0 || {})));
  return { servico: S, logistica: log, clientePaga: r2(S + log), parte, parceiro: r2(parte + log), lnd: r2(S - parte) };
}
export function cleanTabela(b, old = TABELA_PADRAO) {
  const o = {};
  // tabela salva antes da divisão 2/3 (sem a parte do parceiro) e com o piso antigo de 45%: passa ao piso novo de 33,3%
  if (b && Number(b.piso) === 45) b = { ...b, piso: TABELA_PADRAO.piso }; /* piso antigo de 45% nunca sobrevive */
  for (const k of Object.keys(TABELA_PADRAO)) {
    const v = b?.[k] !== undefined && b[k] !== "" ? num(b[k]) : (old?.[k] ?? TABELA_PADRAO[k]);
    o[k] = k === "diariaHoras" || k === "recorrenteMin" ? Math.min(24, Math.max(1, Math.round(v) || TABELA_PADRAO[k])) : PCT.includes(k) ? Math.min(100, Math.max(0, r2(num(v)))) : Math.min(100000, money(v));
  }
  return o;
}
// horas do trabalho: as que vieram do pedido, ou pelo horário de início e fim da captação (sem horário: não sabe, vale a diária)
export const horasDe = (o = {}) => { const h = Math.round(num(o.horas)); if (h >= 1 && h <= 24) return h; return isTime(o.hora) && isTime(o.fim) && mins(o.fim) > mins(o.hora) ? Math.ceil((mins(o.fim) - mins(o.hora)) / 60) : 0; };

/* ---------- entregas ---------- */
export const ENT_TIPOS = { captacao: "Captação", edicao: "Edição", teste: "Teste de entrada", bonus: "Bônus de indicação" };
export const ENT_STATUS = { oferta: "Chamado enviado, esperando o aceite", atribuida: "Aguardando material", entregue: "Material entregue, aguardando aprovação", ajuste: "Ajuste pedido", aprovada: "Aprovada", cancelada: "Cancelada", recusada: "Recusado pelo parceiro", expirada: "Sem resposta no prazo" };
const ABERTA = ["atribuida", "entregue", "ajuste"];
/* Autorização de voo (Léo, 29/12/2026): SÓ piloto de drone vê este bloco. Nenhuma outra categoria, cliente ou parceiro.
   Quem autoriza é o DECEA pelo SARPAS; o sistema guarda os dados, gera o pedido pronto e trava o check-in sem aprovação. */
export const ehPilotoDrone = p => p?.tipo === "piloto_drone";
export const VOO_STATUS = { pendente: "Autorização pendente", solicitada: "Solicitada no SARPAS", aprovada: "Autorizada pelo DECEA", negada: "Negada pelo DECEA" };
export function cleanVoo(b = {}, old = {}) {
  const status = Object.hasOwn(VOO_STATUS, b.status) ? b.status : (old.status || "pendente");
  const voo = { status, local: txt(b.local ?? old.local, 200), data: isDate(b.data) ? b.data : (old.data || ""),
    hora: isTime(b.hora) ? b.hora : (old.hora || ""), altura: Math.max(0, Math.min(500, Math.round(num(b.altura ?? old.altura)))),
    sisant: txt(b.sisant ?? old.sisant, 60), numero: txt(b.numero ?? old.numero, 60), em: Date.now() };
  if (status !== "pendente" && (!voo.local || !voo.data || !voo.hora || !voo.altura || !voo.sisant))
    throw new Error("Para o pedido de voo, preencha local, data, horário, altura (m) e o cadastro SISANT do drone.");
  if (status === "aprovada" && !voo.numero) throw new Error("Informe o número da autorização aprovada no SARPAS.");
  return voo;
}
export const vooLiberado = (e, p) => !ehPilotoDrone(p) || (e?.voo?.status === "aprovada" && !!e.voo.numero);
export function pedidoSarpas(e, p) {
  if (!ehPilotoDrone(p)) return "";
  const v = e.voo || {};
  return ["Pedido de autorização de voo — SARPAS/DECEA", `Local: ${v.local || e.local || ""}`,
    `Data: ${v.data ? v.data.split("-").reverse().join("/") : (e.data ? e.data.split("-").reverse().join("/") : "")}`,
    `Horário: ${v.hora || e.hora || ""}${e.fim ? " às " + e.fim : ""}`, `Altura máxima: ${v.altura ? v.altura + " m" : ""}`,
    `Cadastro SISANT/ANAC do drone: ${v.sisant || ""}`, `Piloto: ${p.nome || ""}`,
    "Finalidade: captação de imagens aéreas para a LND Produções."].join("\n");
}
export const aberta = e => ABERTA.includes(e.status);
// chamado que não virou trabalho (Airbnb 8, Léo 26/12/2026): oferta esperando o aceite, recusada ou sem resposta no prazo
export const SEM_ACEITE = ["oferta", "recusada", "expirada", "cancelada"];
export const confirmada = e => !!e && !SEM_ACEITE.includes(e.status);
const mins = t => { const [h, m] = String(t || "0:0").split(":").map(Number); return h * 60 + (m || 0); };
export const horasExtrasDe = (ini, fim, horasDiaria = 4) => isTime(ini) && isTime(fim) && mins(fim) > mins(ini) ? Math.max(0, Math.ceil((mins(fim) - mins(ini)) / 60 - horasDiaria)) : 0;
const semanaDe = d => { const x = new Date((isDate(d) ? d : "2000-01-03") + "T12:00:00Z"); const dia = (x.getUTCDay() + 6) % 7; x.setUTCDate(x.getUTCDate() - dia); return x.toISOString().slice(0, 10); };
// quantas edições o parceiro já tem na semana do prazo (sem contar canceladas nem esta)
export function edicoesNaSemana(entregas, pid, data, menosId = "") {
  const s = semanaDe(data);
  return entregas.filter(e => e.pid === pid && e.tipo === "edicao" && !["recusada", "expirada", "cancelada"].includes(e.status) && e.id !== menosId && semanaDe(e.prazo || e.data) === s).length;
}
// Teste de entrada sem valor (Léo, 28/12/2026): "O teste vira só entrega de avaliação, sem dinheiro envolvido, nem a LND paga, nem o
// candidato paga, nem desconta depois." A entrega teste vale R$ 0, não gera repasse nem A pagar e não desconta nada da 1ª entrega real.
export const ehTeste = e => e?.tipo === "teste" || e?.teste === true;
export const semValor = e => ehTeste(e);
// Fonte única do "a pagar" do parceiro (auditoria 02/01/2027): cabeçalho da Rede, lista "A pagar aos parceiros",
// resumo de cada parceiro e Financeiro usam ESTE predicado. Entrega teste (sem valor), cancelada, já paga ou com
// pagamento cancelado nunca entra; valor zerado também não. Repasse "liberado" é subconjunto disto (o que já pode
// sair pelo Pix automático), não outro total.
export const aPagarDe = e => !!e && e.status === "aprovada" && !ehTeste(e) && !e.cancelada && e.pagamento?.situacao !== "pago" && e.pagamento?.situacao !== "cancelado" && money(e.valor) > 0;
export const listaAPagar = entregas => (entregas || []).filter(aPagarDe);
export const totalAPagar = entregas => r2(listaAPagar(entregas).reduce((n, e) => n + money(e.valor), 0));
// Cabeçalho da Rede derivado da MESMA lista exibida em "Parceiros (N)": toda situação conta (ativo, em teste,
// pausado, fora da rede aguardando exclusão e banido), para a soma bater com o total da lista.
export function resumoRede(parceiros = [], entregas = []) {
  const por = {}; for (const k of Object.keys(SITUACOES)) por[k] = 0;
  for (const p of parceiros) por[p.situacao] = (por[p.situacao] || 0) + 1;
  const revisarL = (entregas || []).filter(e => e.status === "entregue" && !e.cancelada);
  const ap = listaAPagar(entregas);
  return { total: parceiros.length, ativos: por.ativo || 0, emTeste: por.teste || 0, pausados: por.pausado || 0,
    fora: por.fora || 0, banidos: por.banido || 0, porSituacao: por,
    revisar: revisarL.length, revisarReais: revisarL.filter(e => !ehTeste(e)).length, revisarTeste: revisarL.filter(ehTeste).length,
    aPagar: r2(ap.reduce((n, e) => n + money(e.valor), 0)), aPagarN: ap.length, aPagarIds: ap.map(e => e.id) };
}
export const TESTE_SEM_VALOR = "Entrega de avaliação, sem valor: a LND não paga, você não paga e nada é descontado depois.";
export function descontoTestePendente() { return 0; }
// Valor que vem preenchido da tabela. O admin pode ajustar antes de confirmar.
export function valorSugerido(o, tab0, { edicoesSemana = 0, desconto = 0 } = {}) {
  const t = cleanTabela(tab0 || {}), L = [];
  if (o.tipo === "teste") L.push(["Entrega de avaliação (sem valor)", 0]);
  else if (o.tipo === "captacao" && ["fotografo","socialmedia"].includes(o.categoria)) { const h = horasDe(o) || 1, vh = o.categoria === "fotografo" ? t.fotografoHora : t.socialMediaHora; L.push([`${o.categoria === "fotografo" ? "Fotógrafo" : "Social Media"} parceiro × ${h}h`, r2(h * vh)]); }
  else if (o.tipo === "captacao") {
    const h = horasDe(o);
    if (o.droneSo) { // saída só de drone: valor próprio por faixa; o transporte continua à parte
      const hd = h || 1;
      if (hd <= 1) L.push(["Drone sozinho até 1h", t.droneSo1h]);
      else if (hd <= 2) L.push(["Drone sozinho até 2h", t.droneSo2h]);
      else { L.push(["Drone sozinho até 2h", t.droneSo2h]); L.push([`Drone sozinho, hora a mais × ${hd - 2}`, r2((hd - 2) * t.droneSoHora)]); }
    } else {
      const heDig = Math.max(0, Math.round(num(o.horasExtras))), he = heDig || (h > t.diariaHoras ? h - t.diariaHoras : 0);
      if (!he && h && h <= 2 && t.diariaHoras > 2) L.push(["Captação até 2h", t.cap2h]);
      else if (!he && h && h <= 3 && t.diariaHoras > 3) L.push(["Captação até 3h", t.cap3h]);
      else { L.push([`Captação diária ${t.diariaHoras}h`, t.diaria]); if (he) L.push([`Hora extra × ${he}`, r2(he * t.horaExtra)]); }
      if (o.drone) L.push(["Drone próprio", t.drone]);
    }
    const ad = money(o.adFds); // adicional de sábado/domingo que o cliente paga no serviço: a parte do parceiro
    if (ad > 0 && t.fdsPct > 0) L.push([`${o.fdsNome || "Fim de semana"} (${String(t.fdsPct).replace(".", ",")}% do adicional)`, r2(ad * t.fdsPct / 100)]);
  } else if (o.tipo === "edicao") {
    const rec = o.recorrente ?? edicoesSemana + 1 >= t.recorrenteMin;
    L.push([rec ? `Edição recorrente (${t.recorrenteMin}+ por semana)` : "Edição vídeo padrão", rec ? t.recorrente : t.edicao]);
    if (o.motion) L.push(["Motion / legenda animada", t.motion]);
  }
  const bruto = r2(L.reduce((n, x) => n + x[1], 0));
  return { total: bruto, linhas: L, desconto: 0 };
}
export function cleanEntrega(b, old = {}, { parceiro, tabela, entregas = [], hoje } = {}) {
  const tipo = Object.hasOwn(ENT_TIPOS, b.tipo) ? b.tipo : (old.tipo || "captacao");
  if (!parceiro) throw new Error("Escolha o parceiro.");
  if (!old.id) {
    if (tipo === "teste" && parceiro.situacao !== "teste") throw new Error("Entrega teste é só para parceiro em teste.");
    if (tipo !== "teste" && parceiro.situacao !== "ativo") throw new Error(parceiro.situacao === "teste" ? "Este parceiro ainda está em teste: primeiro atribua a entrega teste e aprove no checklist." : "Só parceiro ativo recebe entrega. Este está " + SITUACOES[parceiro.situacao].toLowerCase() + ".");
    if (tipo === "teste" && entregas.some(e => e.pid === parceiro.id && e.tipo === "teste" && e.status !== "cancelada")) throw new Error("Este parceiro já tem uma entrega teste. Revise a que está aberta, ou cancele para mandar outra.");
    if (tipo === "captacao" && !fazCaptacao(parceiro)) throw new Error("Este parceiro não faz captação.");
    if (tipo === "edicao" && !fazEdicao(parceiro)) throw new Error("Este parceiro não faz edição.");
  }
  const data = isDate(b.data) ? b.data : (b.data === "" ? "" : (old.data || ""));
  const prazo = isDate(b.prazo) ? b.prazo : (b.prazo === "" ? "" : (old.prazo || ""));
  if (!data && !prazo) throw new Error("Informe a data da captação ou o prazo da entrega.");
  const horas = Math.max(0, Math.min(24, Math.round(num(b.horas ?? old.opcoes?.horas)))), adFds = money(b.adFds ?? old.opcoes?.adFds);
  const opcoes = { tipo, horasExtras: Math.max(0, Math.min(16, Math.round(num(b.horasExtras ?? old.opcoes?.horasExtras)))), drone: !!(b.drone ?? old.opcoes?.drone), motion: !!(b.motion ?? old.opcoes?.motion),
    recorrente: b.recorrente === undefined ? old.opcoes?.recorrente : !!b.recorrente,
    ...(horas ? { horas } : {}), ...((b.droneSo ?? old.opcoes?.droneSo) ? { droneSo: true } : {}), ...(adFds ? { adFds, fdsNome: txt(b.fdsNome ?? old.opcoes?.fdsNome, 20) } : {}) };
  if (opcoes.droneSo) opcoes.drone = false; // drone sozinho não leva o adicional de drone da diária
  const hr = { hora: isTime(b.hora) ? b.hora : (old.hora || ""), fim: isTime(b.fim) ? b.fim : (b.fim === "" ? "" : (old.fim || "")) };
  const sug = valorSugerido({ ...opcoes, ...hr }, tabela, { edicoesSemana: edicoesNaSemana(entregas, parceiro.id, prazo || data, old.id) });
  const valor = tipo === "teste" ? 0 : b.valor !== undefined && b.valor !== "" ? money(b.valor) : (old.id ? old.valor : sug.total);
  const pauta = area(b.pauta ?? old.pauta, 4000);
  if (pauta.length < 5) throw new Error("Escreva a pauta para o parceiro (o que gravar ou editar).");
  return { ...old, id: old.id, pid: parceiro.id, tipo, opcoes, valor, valorTabela: sug.total, linhas: sug.linhas, descontoTeste: 0,
    data, hora: isTime(b.hora) ? b.hora : (b.hora === "" ? "" : (old.hora || "")), fim: isTime(b.fim) ? b.fim : (b.fim === "" ? "" : (old.fim || "")),
    local: txt(b.local ?? old.local, 200), regiao: Object.hasOwn(REGIOES, b.regiao) ? b.regiao : (old.regiao || ""), prazo,
    titulo: txt(b.titulo ?? old.titulo, 120) || ENT_TIPOS[tipo], pauta,
    // de onde veio: pauta da Produção (cid + card) ou diária da Agenda (ev). Só para o admin ligar as pontas.
    cid: txt(b.cid ?? old.cid, 40), card: txt(b.card ?? old.card, 40).replace(/[^\w-]/g, ""), ev: txt(b.ev ?? old.ev, 40).replace(/[^\w-]/g, ""),
    ped: txt(b.ped ?? old.ped, 40).replace(/[^\w-]/g, ""), // pedido de gravação do cliente (Pedir gravação no painel)
    obs: area(b.obs ?? old.obs, 1000), // observação interna: nunca vai para o parceiro nem para o cliente
    ...(ehPilotoDrone(parceiro) ? { voo: cleanVoo(b.voo || {}, old.voo || {}) } : {}), // autorização de voo: só piloto de drone
    status: old.status || (b.oferta ? "oferta" : "atribuida"), criado: old.criado || Date.now(), atualizado: Date.now() };
}

/* ---------- conta do chamado e piso de margem (só admin; nunca vai ao parceiro nem ao cliente) ---------- */
// cliente: preço do serviço que o cliente paga (sem transporte e alimentação, repassados a preço de custo); parceiro: o chamado de
// captação mais a edição estimada pela tabela (R$ por vídeo, quando o serviço tem edição). Sem preço do cliente (dentro do plano,
// Agenda, Produção): sem conta, como antes.
// Desde a divisão 2/3 (28/12/2026): logistica = transporte e alimentação embutidos no total do cliente e pagos inteiros ao parceiro.
// A margem é sobre o serviço: LND = serviço − (o que o parceiro recebe − transporte e alimentação).
export function conta({ cliente, captacao, edicao = 0, logistica = 0, piso = TABELA_PADRAO.piso }) {
  const X = money(cliente); if (!(X > 0)) return null;
  const log = money(logistica), parceiro = r2(money(captacao) + money(edicao)), lnd = r2(X - (parceiro - log)), margem = Math.round(lnd / X * 1000) / 10;
  return { cliente: X, captacao: money(captacao), edicao: money(edicao), logistica: log, clientePaga: r2(X + log), parceiro, lnd, margem, piso, abaixo: margem < piso };
}
export const abaixoDoPiso = c => !!c && c.margem < c.piso;

/* ---------- checklist REC 3.0 e nota ---------- */
export const CHECK = [["logo", "Logo original"], ["legenda", "Legenda sem cobrir rosto e tronco"], ["audio", "Áudio limpo"], ["formato", "Formato certo"]];
export function cleanCheck(c) { const o = {}; for (const [k] of CHECK) o[k] = ["ok", "falha", "na"].includes(c?.[k]) ? c[k] : ""; return o; }
// nota de uma revisão: itens ok / itens que valem para esta entrega, de 0 a 10
export function notaDe(check) {
  const vale = CHECK.filter(([k]) => check[k] === "ok" || check[k] === "falha");
  return vale.length ? Math.round(vale.filter(([k]) => check[k] === "ok").length / vale.length * 100) / 10 : null;
}
export function revisar(e, { decisao, check, comentario, por, agora = Date.now() }) {
  if (!["entregue", "ajuste"].includes(e.status)) throw new Error(e.status === "atribuida" ? "O parceiro ainda não entregou o material." : "Esta entrega já foi " + ENT_STATUS[e.status].toLowerCase() + ".");
  const c = cleanCheck(check);
  if (CHECK.some(([k]) => !c[k])) throw new Error("Marque os 4 itens do checklist (ok, falhou ou não se aplica).");
  if (!CHECK.some(([k]) => c[k] !== "na")) throw new Error("Pelo menos 1 item do checklist precisa valer para esta entrega.");
  const falhas = CHECK.filter(([k]) => c[k] === "falha");
  if (decisao === "aprovar" && falhas.length) throw new Error("Para aprovar, todos os itens que valem precisam estar ok. Peça ajuste do que falhou.");
  if (decisao === "ajuste" && !falhas.length && !txt(comentario, 600)) throw new Error("Diga o que ajustar: marque o item que falhou ou escreva o comentário.");
  if (!["aprovar", "ajuste"].includes(decisao)) throw new Error("Escolha aprovar ou pedir ajuste.");
  const rev = { at: agora, por, decisao, check: c, nota: notaDe(c), comentario: area(comentario, 600) };
  e.revisoes = [...(e.revisoes || []), rev].slice(-10);
  e.status = decisao === "aprovar" ? "aprovada" : "ajuste";
  if (decisao === "aprovar") { e.aprovadaEm = agora; e.pagamento = e.pagamento?.situacao === "pago" ? e.pagamento : { situacao: "a_pagar" }; }
  e.atualizado = agora;
  return rev;
}
/* ---------- nota automática da entrega (Léo, 27/12/2026: "a nota do parceiro nasce da entrega, sem digitação manual") ---------- */
// Entrega aprovada no prazo e sem ajuste: nota máxima. Atraso, ajuste pedido e reprovação descontam pela regra das configurações
// (o admin edita). Não compareceu e atraso sem avisar pelo painel são penalidades (descontam mais). A nota do parceiro é a média
// das entregas reais (a entrega teste não conta). A avaliação do cliente fica separada (prova real, no card), fora desta média.
export const NOTA_REGRA_PADRAO = { base: 10, atrasoDia: 1, atrasoMax: 4, ajuste: 1.5, reprovada: 6, naoCompareceu: 10, semAviso: 2, penalDias: 15, reincidenciaDias: 90 };
export const NOTA_REGRA_ROTULOS = { base: "Nota máxima da entrega (no prazo, sem ajuste)", atrasoDia: "Desconto por dia de atraso", atrasoMax: "Desconto máximo por atraso",
  ajuste: "Desconto por ajuste pedido", reprovada: "Desconto por entrega reprovada (cancelada depois do material)", naoCompareceu: "Desconto por não comparecer à gravação",
  semAviso: "Desconto extra por atrasar sem avisar pelo painel", penalDias: "Fim da fila depois de uma penalidade (dias)", reincidenciaDias: "Reincidência que dobra o período (dentro de quantos dias)" };
export function cleanRegra(b = {}, old = NOTA_REGRA_PADRAO) {
  const o = {};
  for (const k of Object.keys(NOTA_REGRA_PADRAO)) {
    const v = b?.[k] !== undefined && b[k] !== "" ? num(b[k]) : (old?.[k] ?? NOTA_REGRA_PADRAO[k]);
    o[k] = k === "penalDias" || k === "reincidenciaDias" ? Math.min(365, Math.max(1, Math.round(v) || NOTA_REGRA_PADRAO[k])) : Math.min(10, Math.max(0, r2(v)));
  }
  if (o.base <= 0) o.base = NOTA_REGRA_PADRAO.base;
  return o;
}
let REGRA = NOTA_REGRA_PADRAO; // a regra salva pelo admin (a API chama usarRegra ao ler a configuração)
export const usarRegra = r => { REGRA = cleanRegra(r || {}); return REGRA; };
export const regraAtual = () => REGRA;
const fimDia = d => new Date(d + "T23:59:59-03:00").getTime();
// limite do material: captação até o fim do dia seguinte à gravação; edição e teste até o fim do prazo
export function limiteDe(e) { return e.tipo === "captacao" ? (isDate(e.data) ? fimDia(e.data) + 864e5 : isDate(e.prazo) ? fimDia(e.prazo) : null) : (isDate(e.prazo) ? fimDia(e.prazo) : null); }
export const entregueEm = e => e.entregueEm || (e.materiais || [])[0]?.at || null;
export const diasAtraso = (e, agora = Date.now()) => { const lim = limiteDe(e); if (!lim) return 0; const q = entregueEm(e) || (aberta(e) ? agora : null); return q && q > lim ? Math.ceil((q - lim) / 864e5) : 0; };
// a nota de uma entrega real e de onde veio cada ponto (null: ainda não terminou ou não conta)
export function notaEntrega(e, regra = REGRA, agora = Date.now()) {
  if (!e || e.tipo === "teste" || e.tipo === "bonus" || e.notaAnulada) return null; // caso de disputa decidido: a entrega sai da nota
  const R = cleanRegra(regra), L = [["Nota máxima da entrega", R.base]];
  const pen = e.penal && !e.penal.anulada ? e.penal : null;
  if (e.naoCompareceu && !(pen && pen.anulada)) L.push(["Não compareceu à gravação", -R.naoCompareceu]);
  else if (e.status === "cancelada" && e.reprovada) L.push(["Entrega reprovada pela LND", -R.reprovada]);
  else if (e.status !== "aprovada") return null;
  const aj = (e.revisoes || []).filter(r => r.decisao === "ajuste").length;
  if (aj) L.push([aj === 1 ? "1 ajuste pedido" : `${aj} ajustes pedidos`, -r2(aj * R.ajuste)]);
  const at = e.naoCompareceu ? 0 : diasAtraso(e, agora);
  if (at) L.push([at === 1 ? "Entregou 1 dia depois do prazo" : `Entregou ${at} dias depois do prazo`, -Math.min(R.atrasoMax, r2(at * R.atrasoDia))]);
  if (pen && pen.motivo === "atraso") L.push(["Atrasou sem avisar pelo painel", -R.semAviso]);
  const nota = Math.max(0, Math.min(R.base, r2(L.reduce((n, x) => n + x[1], 0))));
  return { nota: Math.round(nota / R.base * 100) / 10, linhas: L, at: e.aprovadaEm || e.canceladaEm || e.atualizado || null }; // sempre de 0 a 10
}
export function notasDoParceiro(pid, entregas, regra = REGRA, agora = Date.now()) {
  return entregas.filter(e => e.pid === pid).map(e => { const n = notaEntrega(e, regra, agora); return n ? { id: e.id, titulo: e.titulo, ...n } : null; }).filter(Boolean).sort((a, b) => (b.at || 0) - (a.at || 0));
}
export function notaMedia(pid, entregas, regra = REGRA) {
  const N = notasDoParceiro(pid, entregas, regra).map(x => x.nota);
  return N.length ? Math.round(N.reduce((a, b) => a + b, 0) / N.length * 10) / 10 : null;
}
// avaliação do cliente (1 a 5 estrelas), separada da nota interna: prova real no card
export function avaliacoesCliente(pid, entregas) {
  const L = entregas.filter(e => e.pid === pid && e.avaliacaoCliente?.prof).map(e => ({ estrelas: e.avaliacaoCliente.prof, comentario: txt(e.avaliacaoCliente.comentario, 300), at: e.avaliacaoCliente.at || 0 })).sort((a, b) => b.at - a.at);
  if (!L.length) return null;
  return { estrelas: Math.round(L.reduce((n, x) => n + x.estrelas, 0) / L.length * 10) / 10, n: L.length, ultimas: L.slice(0, 5) };
}
// Nota baixa repetida do cliente: as 2 últimas notas do cliente para o profissional, as duas de 1 ou 2 estrelas.
// Quem chama pausa o parceiro (situação "pausado") para o admin revisar; nada mais muda sozinho.
export const NOTA_BAIXA = 2, NOTAS_SEGUIDAS = 2;
export function notaBaixaRepetida(pid, entregas) {
  const L = entregas.filter(e => e.pid === pid && e.avaliacaoCliente?.prof).sort((a, b) => a.avaliacaoCliente.at - b.avaliacaoCliente.at).slice(-NOTAS_SEGUIDAS);
  return L.length === NOTAS_SEGUIDAS && L.every(e => e.avaliacaoCliente.prof <= NOTA_BAIXA);
}
export function resumo(p, entregas) {
  const todas = entregas.filter(e => e.pid === p.id);
  const E = todas.filter(e => !ehTeste(e)); // entrega teste é avaliação: não conta como entrega/aprovada/aberta real
  return { ...p, nota: notaMedia(p.id, entregas), entregas: E.length, entregasTeste: todas.length - E.length,
    aprovadas: E.filter(e => e.status === "aprovada").length,
    abertas: E.filter(aberta).length, ajustes: E.reduce((n, e) => n + (e.revisoes || []).filter(r => r.decisao === "ajuste").length, 0),
    aPagar: totalAPagar(todas) };
}

/* ---------- Airbnb 1, 7 e 8 (Léo, 26/12/2026): perfil, disponibilidade e chamado com valor ---------- */
// Perfil: foto, nome, o que faz, onde atua, equipamento, nota média e entregas concluídas. Sem nota inventada: quem ainda não
// teve entrega avaliada aparece como "novo na rede". Concluída = aprovada no checklist REC 3.0.
export const concluidas = (pid, entregas) => entregas.filter(e => e.pid === pid && e.status === "aprovada" && (e.tipo === "captacao" || e.tipo === "edicao")).length;
export function perfilPublico(p, entregas, foto = "") { // o que o cliente vê de quem vem: foto, nome, nota e entregas. Nada além.
  const nota = notaMedia(p.id, entregas);
  return { nome: p.nome, foto: foto || "", nota, novo: nota == null, entregas: concluidas(p.id, entregas) };
}
// Histórico do admin: chamados recebidos, aceites, recusas, sem resposta, atrasos e avaliações
const fimDoDia = d => new Date(d + "T23:59:59-03:00").getTime();
export function atrasada(e, agora = Date.now()) {
  if (!confirmada(e) || e.tipo === "teste" && !e.prazo) return false;
  const lim = e.tipo === "captacao" ? (e.data ? fimDoDia(e.data) + 864e5 : null) : (e.prazo ? fimDoDia(e.prazo) : null); // captação: material até o dia seguinte
  if (!lim) return false;
  const quando = e.entregueEm || (e.materiais || [])[0]?.at || null;
  return quando ? quando > lim : (aberta(e) && agora > lim);
}
export function historico(pid, entregas, agora = Date.now()) {
  const E = entregas.filter(e => e.pid === pid), ch = E.filter(e => e.ofertadoEm);
  return { chamados: ch.length, aceites: ch.filter(e => e.aceitoEm).length, recusas: E.filter(e => e.status === "recusada").length, semResposta: E.filter(e => e.status === "expirada").length,
    atrasos: E.filter(e => atrasada(e, agora)).length, concluidas: concluidas(pid, entregas),
    avaliacoes: E.flatMap(e => [...(e.revisoes || []).map(r => ({ at: r.at, de: "Equipe (checklist REC 3.0)", nota: r.nota, comentario: r.comentario || "", titulo: e.titulo })), ...(e.avaliacaoCliente?.prof ? [{ at: e.avaliacaoCliente.at, de: "Cliente", nota: e.avaliacaoCliente.prof * 2, comentario: txt(e.avaliacaoCliente.comentario, 300), titulo: e.titulo }] : [])]).filter(x => x.nota != null).sort((a, b) => b.at - a.at).slice(0, 30),
    notas: notasDoParceiro(pid, entregas, REGRA, agora).slice(0, 30), clientes: avaliacoesCliente(pid, entregas) };
}

// Disponibilidade (Airbnb 7): o parceiro marca os dias e horários em que está livre. Dia sem marcação = não disponível.
// Chamado aceito bloqueia aquele horário sozinho (o sistema conta os trabalhos aceitos na hora de oferecer).
export const DISP_DIAS = 120;
const minDe = t => { const [h, m] = String(t || "0:0").split(":").map(Number); return h * 60 + (m || 0); };
const hhmm = n => String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0");
const somaDias = (k, n) => { const d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export function cleanDisp(b, hoje) {
  const fim = somaDias(hoje, DISP_DIAS), out = {};
  for (const [d, v] of Object.entries(b && typeof b === "object" ? b : {}).slice(0, 400)) {
    if (!isDate(d) || d < hoje || d > fim || !v) continue;
    const ini = isTime(v.ini) ? v.ini : "08:00", f = isTime(v.fim) ? v.fim : "18:00";
    if (minDe(f) <= minDe(ini)) throw new Error(`Em ${d.split("-").reverse().join("/")}, o horário final precisa ser depois do inicial.`);
    out[d] = { ini, fim: f };
  }
  return out;
}
// horário do trabalho: captação usa hora e fim (sem fim, as horas da diária); edição não tem horário
export function janelaDe(e, horasDiaria = 4) {
  if (!isDate(e.data) || !isTime(e.hora)) return null;
  const a = minDe(e.hora), b = isTime(e.fim) && minDe(e.fim) > a ? minDe(e.fim) : a + horasDiaria * 60;
  return { data: e.data, ini: a, fim: b };
}
// livre para este chamado? captação: o dia marcado cobre o horário e nenhum trabalho aceito bate; edição: algum dia livre até o prazo
export function livrePara(p, entregas, o, { hoje, horasDiaria = 4, menosId = "" } = {}) {
  const D = p.disp || {};
  if (o.tipo === "edicao") {
    const ate = isDate(o.prazo) ? o.prazo : somaDias(hoje, 7);
    return Object.keys(D).some(d => d >= hoje && d <= ate);
  }
  const j = janelaDe(o, horasDiaria); if (!j) return false;
  const dia = D[j.data]; if (!dia || minDe(dia.ini) > j.ini || minDe(dia.fim) < j.fim) return false;
  return !entregas.some(e => e.pid === p.id && e.id !== menosId && confirmada(e) && e.status !== "aprovada" && e.tipo !== "edicao" && e.data === j.data && (() => { const k = janelaDe(e, horasDiaria); return !k || (k.ini < j.fim && j.ini < k.fim); })());
}
// o que fica bloqueado na agenda do parceiro pelos trabalhos aceitos
export function ocupados(pid, entregas, hoje, horasDiaria = 4) {
  return entregas.filter(e => e.pid === pid && confirmada(e) && e.tipo !== "edicao" && e.status !== "aprovada" && isDate(e.data) && e.data >= hoje)
    .map(e => { const k = janelaDe(e, horasDiaria); return { data: e.data, ini: k ? hhmm(k.ini) : "", fim: k ? hhmm(k.fim) : "", titulo: e.titulo }; });
}
// quem pode receber o chamado (Airbnb 8): ativo, faz o tipo, atua na região da gravação, está livre e (no drone) tem drone.
// Ordem: nota (quem ainda não tem nota depois), menos trabalhos abertos, nome. Nunca leilão: o valor é o da tabela.
export function elegiveis(parceiros, entregas, o, { hoje, horasDiaria = 4, excluir = [] } = {}) {
  return parceiros.filter(p => p.situacao === "ativo" && !excluir.includes(p.id) && (o.tipo === "edicao" ? fazEdicao(p) : fazCaptacao(p))
    && (o.tipo === "edicao" || !o.regiao || (p.regioes || []).includes(o.regiao) || (p.regioes || []).includes("todo"))
    && (!(o.drone || o.droneSo) || (p.equipamento || []).includes("drone")) && !!p.pix?.chave && !!p.contrato?.assinadoEm && livrePara(p, entregas, o, { hoje, horasDiaria })) // sem chave Pix no painel: não recebe chamado (Léo, 27/12/2026)
    .map(p => ({ p, nota: notaMedia(p.id, entregas), abertas: entregas.filter(e => e.pid === p.id && aberta(e)).length }))
    .sort((a, b) => ((b.nota ?? -1) - (a.nota ?? -1)) || (a.abertas - b.abertas) || a.p.nome.localeCompare(b.p.nome)).map(x => x.p);
}
// grade da rede por dia (admin): quem está livre em cada dia, por região
export function grade(parceiros, entregas, hoje, dias = 14, horasDiaria = 4) {
  const A = parceiros.filter(p => p.situacao === "ativo");
  return Array.from({ length: dias }, (_, i) => {
    const d = somaDias(hoje, i);
    const L = A.filter(p => p.disp?.[d]).map(p => ({ id: p.id, nome: p.nome, tipo: p.tipo, regioes: p.regioes || [], ini: p.disp[d].ini, fim: p.disp[d].fim, ocupado: ocupados(p.id, entregas, hoje, horasDiaria).filter(x => x.data === d).map(x => x.ini + "-" + x.fim) }));
    const porRegiao = {}; for (const r of Object.keys(REGIOES)) porRegiao[r] = L.filter(x => fazCaptacao(x) && (x.regioes.includes(r) || x.regioes.includes("todo"))).length;
    return { data: d, livres: L, captacao: L.filter(x => fazCaptacao(x)).length, edicao: L.filter(x => fazEdicao(x)).length, porRegiao };
  });
}
// bairro do local para o chamado (o endereço completo só depois do aceite)
export function bairroDoLocal(local) {
  const t = " " + semAcento(local).replace(/[^a-z0-9]+/g, " ") + " ";
  let melhor = "", tam = 0;
  for (const L of Object.values(BAIRROS)) for (const b of L) { const k = " " + semAcento(b) + " "; if (t.includes(k) && b.length > tam) { melhor = b; tam = b.length; } }
  return melhor ? melhor.replace(/(^|\s)\S/g, c => c.toUpperCase()) : "";
}
// O chamado na tela do parceiro (lista fechada): o que gravar ou editar, cliente e bairro, dia e horário, distância e o valor DELE.
// Endereço completo, pauta e contato só depois do aceite. Nunca preço do cliente, plano, contrato, Financeiro ou outro cliente.
export function paraParceiroOferta(e, { cliente = "" } = {}) {
  const bairro = bairroDoLocal(e.local), reg = REGIOES[e.regiao || regiaoDoLocal(e.local)] || "";
  return { id: e.id, tipo: ENT_TIPOS[e.tipo], titulo: e.titulo, cliente, bairro: [bairro, reg].filter(Boolean).join(" · ") || (e.tipo === "edicao" ? "" : "Rio de Janeiro"),
    data: e.data, hora: e.hora, fim: e.fim, prazo: e.prazo, distKm: e.distKm ?? null, valor: semValor(e) ? 0 : e.valor, expira: e.expira, status: e.status, statusNome: ENT_STATUS[e.status], teste: e.tipo === "teste" };
}

/* ---------- sugestão automática (o admin sempre confirma) ---------- */
// ativos (ou em teste, para a entrega teste) que fazem o tipo pedido; mesma região primeiro, depois livres na data, nota e menos entregas abertas
export function sugerir(parceiros, entregas, { tipo, regiao, data, hora = "", fim = "", prazo = "", drone, menosId = "", hoje = "", horasDiaria = 4 }) {
  const quer = tipo === "teste" ? "teste" : "ativo";
  return parceiros.filter(p => p.situacao === quer && (tipo === "captacao" ? fazCaptacao(p) : tipo === "edicao" ? fazEdicao(p) : true)).map(p => {
    const E = entregas.filter(e => e.pid === p.id && e.id !== menosId && aberta(e));
    const ocupado = !!data && E.some(e => e.tipo !== "edicao" && e.data === data);
    const mesmaRegiao = !regiao || (p.regioes || []).includes(regiao) || (p.regioes || []).includes("todo");
    const nota = notaMedia(p.id, entregas), temDrone = (p.equipamento || []).includes("drone");
    // agenda (Airbnb 7): só recebe o chamado quem marcou o dia e o horário como livres (edição: algum dia livre até o prazo)
    const agenda = tipo === "teste" || !hoje ? null : livrePara(p, entregas, { tipo, data, hora, fim, prazo }, { hoje, horasDiaria, menosId });
    const semPix = tipo !== "teste" && !p.pix?.chave, semContrato = tipo !== "teste" && !p.contrato?.assinadoEm;
    const motivo = [semPix ? "sem chave Pix (não recebe chamado)" : "", semContrato ? "sem contrato assinado (não recebe chamado)" : "", agenda === true ? "livre na agenda" : agenda === false ? "não marcou livre na agenda" : "", mesmaRegiao ? (regiao ? "atende " + REGIOES[regiao] : "") : "fora da região", ocupado ? "já tem captação neste dia" : "", nota != null ? "nota " + nota.toLocaleString("pt-BR") : "sem nota ainda", E.length ? E.length + (E.length === 1 ? " entrega aberta" : " entregas abertas") : "sem entrega aberta", drone && !temDrone ? "sem drone" : ""].filter(Boolean);
    return { id: p.id, nome: p.nome, tipo: p.tipo, situacao: p.situacao, regioes: p.regioes, mesmaRegiao, ocupado, nota, novo: nota == null, abertas: E.length, temDrone, livre: agenda !== false && !semPix && !semContrato, semPix, semContrato, motivo: motivo.join(" · ") };
  }).sort((a, b) => (a.semPix - b.semPix) || (b.livre - a.livre) || (b.mesmaRegiao - a.mesmaRegiao) || (a.ocupado - b.ocupado) || ((drone ? b.temDrone - a.temDrone : 0)) || ((b.nota ?? -1) - (a.nota ?? -1)) || (a.abertas - b.abertas) || a.nome.localeCompare(b.nome));
}

/* ---------- trava contra desintermediação (Léo, 27/12/2026: consenso das 3 avaliações) ---------- */
// Contato direto entre parceiro e cliente não aparece para nenhum dos dois: telefone, e-mail, @perfil e link de WhatsApp,
// Instagram, Telegram e afins saem de toda pauta e recado que cruza de um lado para o outro. A conversa fica nos recados do sistema.
export const CONTATO_TIRADO = "[contato só pelo sistema]";
const RX_LINK = /(?:https?:\/\/)?(?:www\.)?(?:wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com|whatsapp\.com|instagram\.com|instagr\.am|t\.me|telegram\.me|facebook\.com|fb\.me|m\.me|tiktok\.com|linkedin\.com|linktr\.ee)\/?[^\s<>"]*/gi;
const RX_EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, RX_ARROBA = /(^|[\s(,;:])@[A-Za-z0-9_.]{3,30}\b/g, RX_TEL = /\+?\(?\d[\d\s().-]{6,}\d/g;
const ehTelefone = s => { const d = s.replace(/\D/g, ""); return d.length >= 10 && d.length <= 13 || /^(?:\(?\d{2}\)?[\s.-]?)?9?\d{4}[\s.-]\d{4}$/.test(s.trim()); };
export function semContato(texto) {
  let tirou = false; const marca = () => { tirou = true; return CONTATO_TIRADO; };
  const t = String(texto ?? "").replace(RX_LINK, marca).replace(RX_EMAIL, marca).replace(RX_ARROBA, (m, a) => { tirou = true; return a + CONTATO_TIRADO; })
    .replace(RX_TEL, m => ehTelefone(m) ? marca() : m);
  return { texto: t, tirou };
}
export const pautaParceiro = p => semContato(p).texto;

/* ---------- o que o parceiro vê (página do link da pauta) ---------- */
// Lista fechada: data, hora, local, pauta, prazo, o valor combinado DELE e a situação. Nada de cliente pagante, plano, contrato ou Financeiro.
export function paraParceiro(e, p, { whatsLnd }) {
  const ult = (e.revisoes || []).slice(-1)[0];
  return { tipo: ENT_TIPOS[e.tipo], titulo: e.titulo, data: e.data, hora: e.hora, fim: e.fim, local: e.local, prazo: e.prazo, pauta: pautaParceiro(e.pauta),
    valor: semValor(e) ? 0 : e.valor, teste: semValor(e), status: e.status, statusNome: ENT_STATUS[e.status], parceiro: p?.nome?.split(" ")[0] || "",
    materiais: (e.materiais || []).map(m => ({ url: m.url, nome: m.nome, at: m.at, versao: m.versao || 1 })), versao: (e.revisoes || []).length + 1, nota: e.notaParceiro || "",
    ajuste: e.status === "ajuste" && ult ? { itens: CHECK.filter(([k]) => ult.check[k] === "falha").map(([, l]) => l), comentario: ult.comentario } : null,
    checklist: CHECK.map(([, l]) => l), whatsLnd, ...(ehPilotoDrone(p) ? { voo: e.voo || null, pedidoSarpas: pedidoSarpas(e, p) } : {}) };
}
// semLink: o parceiro já subiu o arquivo nesta versão pela página, então o link é opcional (Léo, 29/12/2026)
export function cleanMaterial(b, { semLink = false } = {}) {
  const L = (Array.isArray(b.links) ? b.links : [b.url]).map(x => String(x || "").trim()).filter(Boolean).slice(0, 10);
  if (!L.length && !semLink) throw new Error("Cole o link do material (Drive, WeTransfer, Dropbox...).");
  for (const u of L) if (!/^https:\/\/[^\s<>"]+$/i.test(u) || u.length > 600) throw new Error("Cada link precisa começar com https://.");
  return { links: L, nota: area(b.nota, 600) };
}

/* ---------- mensagem pronta para o WhatsApp do parceiro (o admin manda; nada sai sozinho) ---------- */
const brData = d => d ? d.split("-").reverse().join("/") : "";
export function mensagem(e, p, link) {
  const quando = e.data ? `${brData(e.data)}${e.hora ? " às " + e.hora : ""}${e.fim ? " até " + e.fim : ""}` : "";
  return [`Olá, ${p.nome.split(" ")[0]}! Aqui é da LND Produções. Tem uma entrega para você na Rede de Parceiros:`, "",
    `${ENT_TIPOS[e.tipo]}: ${e.titulo}`, quando ? "Quando: " + quando : null, e.local ? "Local: " + e.local : null, e.prazo ? "Prazo da entrega: " + brData(e.prazo) : null, "",
    `A pauta completa e o lugar para subir o material estão neste link: ${link}`, "", "Qualquer dúvida, é só chamar a LND no WhatsApp (21) 97013-1471."].filter(x => x !== null).join("\n");
}

/* ---------- avisos automáticos ao parceiro por e-mail (Léo, 27/12/2026: "o aviso sai sozinho") ---------- */
// Lista fechada, igual à página do parceiro: data, hora, local, pauta, prazo e o valor DELE. Nunca preço do cliente, plano, contrato ou Financeiro.
const brl = v => "R$ " + (Math.round(num(v) * 100) / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const RODAPE = ["", "Qualquer dúvida, é só chamar a LND no WhatsApp (21) 97013-1471.", "", "LND Produções"];
const primeiro = p => String(p?.nome || "").trim().split(/\s+/)[0] || "";
const quandoDe = e => e.data ? `${brData(e.data)}${e.hora ? " às " + e.hora : ""}${e.fim ? " até " + e.fim : ""}` : "";
// entrega atribuída (entrega teste ou chamado aceito): pauta, prazo, valor e o link para subir o material
export function emailEntrega(e, p, link, { aceito = false } = {}) {
  return { assunto: `[LND] ${aceito ? "Chamado confirmado" : "Nova entrega"}: ${e.titulo}`.slice(0, 200), texto: [
    `Olá, ${primeiro(p)}! ${aceito ? "Você aceitou o chamado e ele está confirmado." : "Tem uma entrega para você na Rede de Parceiros da LND."}`, "",
    `${ENT_TIPOS[e.tipo]}: ${e.titulo}`, quandoDe(e) ? "Quando: " + quandoDe(e) : null, e.local ? "Local: " + e.local : null, e.prazo ? "Prazo da entrega: " + brData(e.prazo) : null,
    semValor(e) ? null : `Seu valor: ${brl(e.valor)}`, e.pauta ? "" : null, e.pauta ? "Pauta:\n" + pautaParceiro(e.pauta) : null, "",
    `Para ver tudo e subir o material: ${link}`, ...RODAPE].filter(x => x !== null).join("\n") };
}
// resultado da revisão: aprovada (repasse liberado; na entrega teste, o painel para marcar a agenda e a chave Pix) ou ajuste pedido
export function emailRevisao(e, p, { link = "", painel = "", ativou = false, repasseLiberado = false, guia = true } = {}) {
  const ult = (e.revisoes || []).slice(-1)[0];
  if (e.status === "aprovada") return { assunto: `[LND] Entrega aprovada: ${e.titulo}`.slice(0, 200), texto: [
    `Olá, ${primeiro(p)}! A sua entrega "${e.titulo}" foi aprovada no padrão REC 3.0.`,
    repasseLiberado ? `O repasse de ${brl(e.valor)} está liberado e vai por Pix para a chave cadastrada no seu painel.` : null,
    ativou ? "" : null, ativou ? "Você agora está ativo na Rede de Parceiros. Para receber chamados, abra o seu painel, marque os dias e horários em que está livre e cadastre a sua chave Pix:" : null,
    ativou && painel ? painel : null, ...RODAPE].filter(x => x !== null).join("\n") };
  const itens = ult ? CHECK.filter(([k]) => ult.check?.[k] === "falha").map(([, l]) => "- " + l) : [];
  return { assunto: `[LND] Ajuste pedido: ${e.titulo}`.slice(0, 200), texto: [
    `Olá, ${primeiro(p)}! A LND revisou a sua entrega "${e.titulo}" e pediu um ajuste antes de aprovar.`, "",
    itens.length ? "O que ajustar:\n" + itens.join("\n") : null, ult?.comentario ? "Comentário: " + ult.comentario : null, e.prazo ? "Prazo da entrega: " + brData(e.prazo) : null, "",
    `Para ver o pedido e subir o material de novo: ${link}`,
    guia && semValor(e) && painel ? `No seu painel, o guia de entrada mostra a próxima etapa: ${painel}` : null,
    guia && semValor(e) ? "Antes de subir a nova versão, confira: vídeo 9:16 de 30 a 60 segundos, logo original sem recriar, legenda sem cobrir rosto e tronco, áudio limpo, material bruto junto e links abertos." : null,
    ...RODAPE].filter(x => x !== null).join("\n") };
}
// chamado ou entrega cancelada pela LND
export function emailCancelada(e, p) {
  return { assunto: `[LND] Cancelado: ${e.titulo}`.slice(0, 200), texto: [
    `Olá, ${primeiro(p)}! A LND cancelou ${e.status === "oferta" || e.ofertadoEm && !e.aceitoEm ? "o chamado" : "a entrega"} "${e.titulo}"${quandoDe(e) ? " de " + quandoDe(e) : ""}.`,
    "Não precisa fazer mais nada nele.", ...RODAPE].join("\n") };
}

/* ---------- Financeiro: custo interno (nunca aparece para o cliente) ---------- */
// pago no mês = saída; aprovada sem pagamento até o mês = a pagar
export function paraFinanceiro(entregas, parceiros, mes, clientes = []) {
  const nome = id => parceiros.find(p => p.id === id)?.nome || "Parceiro";
  const cli = id => clientes.find(c => c.id === id)?.name || "";
  const sai = [], aPagar = [];
  for (const e of entregas) {
    if (e.status !== "aprovada" || ehTeste(e) || e.cancelada || e.pagamento?.situacao === "cancelado") continue; // entrega teste: sem valor, não entra em A pagar nem no Financeiro
    const pg = e.pagamento || {};
    if (pg.situacao === "pago" && String(pg.data || "").slice(0, 7) === mes) sai.push({ origem: "parceiro", id: e.id, cat: "parceiro_pag", data: pg.data, valor: money(e.valor), cid: e.cid || "", cliente: cli(e.cid), desc: `Pagamento a parceiro: ${nome(e.pid)} · ${ENT_TIPOS[e.tipo]} · ${e.titulo}` });
    // a pagar é estoque (o que falta pagar hoje), igual ao cabeçalho e à lista da Rede: sem recorte pelo mês da
    // aprovação, senão o Financeiro escondia item que a Rede mostrava (auditoria 02/01/2027).
    else if (aPagarDe(e)) aPagar.push({ id: e.id, pid: e.pid, nome: nome(e.pid), tipo: ENT_TIPOS[e.tipo], titulo: e.titulo, valor: money(e.valor), cliente: cli(e.cid), aprovadaEm: e.aprovadaEm || null });
  }
  return { sai, aPagar, totalAPagar: r2(aPagar.reduce((n, x) => n + x.valor, 0)) };
}
