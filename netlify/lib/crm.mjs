// CRM simples automatizado da LND (01/01/2027, ordem do Léo).
// Não é uma base nova: o funil é montado na leitura, dos dados reais que o sistema já tem.
//   Novo     <- leads (site/Gabi/ligação) + prospecção (fila, enviado, respondeu)
//   Proposta <- proposta do orçamento automático enviada/aceita (recuperação D+1/D+3/D+6)
//   Fechado  <- proposta paga/entrada, contrato ativo ou venda paga
// Etapa maior vence na deduplicação (mesmo e-mail/WhatsApp/Instagram/nome): quem pagou
// não aparece também como lead novo. Funções puras, sem rede e sem banco.
// Registro marcado como teste não entra no funil (auditoria 02/01/2027): volta só
// contado em `testes`. "Teste grátis" sem marcação é lead real e entra normal.
import { ehRegistroTeste } from "./conversao.mjs";
const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9@.]/g, "");
const dig = s => String(s || "").replace(/\D/g, "");
const chaves = x => [x.email && "e:" + norm(x.email), dig(x.whatsapp).length >= 10 && "w:" + dig(x.whatsapp).slice(-11),
  x.instagram && "i:" + norm(String(x.instagram).replace(/^@/, "")), x.nome && "n:" + norm(x.nome)].filter(Boolean);
const ORDEM = { novo: 1, proposta: 2, fechado: 3 };

function cartao(base) {
  return { id: base.id, nome: base.nome || "Sem nome", empresa: base.empresa || "", origem: base.origem || "",
    tag: base.tag || "", etapa: base.etapa, quando: base.quando || 0, valor: base.valor || null,
    contato: base.email || base.whatsapp || (base.instagram ? "@" + String(base.instagram).replace(/^@/, "") : ""),
    historico: base.historico || [], proxima: base.proxima || "", _k: chaves(base) };
}

export function montarCrm({ leads = [], prosp = [], propostas = [], contratos = [], vendas = [], chamados = [], agora = Date.now() } = {}) {
  const cartoes = [];
  let testes = 0;
  const add = c => { if (c.nome && c.nome !== "Sem nome") cartoes.push(cartao(c)); };
  const ehTeste = x => { const t = ehRegistroTeste(x); if (t) testes++; return t; };

  for (const l of leads) {
    if (ehTeste(l) || l.arquivado || l.status === "descartado") continue;
    const fechou = ["fechado", "ativado"].includes(l.status);
    add({ id: "lead:" + l.id, nome: l.empresa || l.nome, empresa: l.empresa && l.nome !== l.empresa ? l.nome : "",
      origem: l.origem || l.tipo || "site", tag: fechou ? "CLIENTE" : l.status === "contatado" ? "CONVERSANDO" : "LEAD NOVO",
      etapa: fechou ? "fechado" : "novo", quando: l.at || 0, email: l.email, whatsapp: l.whatsapp,
      historico: [l.mensagem && String(l.mensagem).slice(0, 160), l.nota && "Nota: " + String(l.nota).slice(0, 160)].filter(Boolean),
      proxima: fechou ? "Seguir com contrato e chamado." : l.status === "contatado" ? "Acompanhar a resposta e mandar proposta." : "Gabi/equipe chama e entende a operação." });
  }
  for (const x of prosp) {
    const sts = [x.ig?.status, x.em?.status].filter(Boolean);
    if (!sts.length || sts.every(s => ["descartado", "descadastrado", "bounce"].includes(s)) || ehTeste(x)) continue;
    const quente = sts.includes("respondeu") || sts.includes("lead");
    add({ id: "prosp:" + x.id, nome: x.nome, empresa: x.cidade || "", origem: "prospecção",
      tag: quente ? "RESPONDEU" : sts.includes("enviado") ? "PROSPECÇÃO ENVIADA" : "NA FILA",
      etapa: "novo", quando: Math.max(x.ig?.mudou || 0, x.em?.mudou || 0, x.criado || 0),
      email: x.email, instagram: x.username,
      historico: [x.username && "Instagram @" + String(x.username).replace(/^@/, ""), x.cidade].filter(Boolean),
      proxima: quente ? "Gabi assume a conversa e manda proposta." : sts.includes("enviado") ? "Aguardando resposta." : "Aprovar/enviar na aba Prospecção." });
  }
  for (const r of propostas) {
    const st = r.statusAtual || r.status;
    if (["bloqueada", "travada", "equipe", "cancelada", "vencida"].includes(st) || ehTeste({ ...r.cliente, origem: r.origem, tipo: r.tipo, teste: r.teste })) continue;
    const pagou = r.pagou || ["entrada", "paga"].includes(st) || (r.pagamentos || []).length > 0;
    const servico = r.item?.base || r.item?.nome || r.itemPedido?.nome || "Proposta";
    add({ id: "orc:" + r.id, nome: r.cliente?.empresa || r.cliente?.nome, empresa: r.cliente?.nome || "",
      origem: "orçamento automático", tag: pagou ? "PAGO" : "RECUPERAÇÃO", etapa: pagou ? "fechado" : "proposta",
      quando: r.criado || 0, valor: Number(r.total) || null, email: r.cliente?.email, whatsapp: r.cliente?.whatsapp,
      historico: [`${servico} · proposta ${r.id}`, ...(r.recToques || []).map(n => `Recuperação D+${[0, 1, 3, 6][n] || n} aprovada`),
        r.data && `Gravação pedida: ${r.data}${r.hora ? " às " + r.hora : ""}`].filter(Boolean),
      proxima: pagou ? "Chamado e entrega no sistema." : "Recuperação D+1/D+3/D+6 na fila do seu ok." });
  }
  for (const ct of contratos) {
    if (ehTeste(ct) || (ct.status || "ativo") !== "ativo") continue;
    const pago = Object.keys(ct.pagamentos || {}).length > 0;
    add({ id: "ct:" + ct.id, nome: ct.empresa || ct.cliente || ct.nome, empresa: ct.cliente || "",
      origem: "contrato", tag: "CONTRATO ATIVO", etapa: "fechado", quando: ct.created || ct.criado || 0,
      valor: Number(ct.valor) || null, email: ct.email,
      historico: [ct.servico && `Contrato: ${ct.servico}`, pago && "Pagamento registrado no contrato"].filter(Boolean),
      proxima: "Entrega, renovação e avaliação pós-entrega." });
  }
  for (const o of vendas) {
    if (ehTeste(o) || o.status !== "pago") continue;
    add({ id: "venda:" + o.id, nome: o.buyer?.empresa || o.buyer?.name, empresa: o.buyer?.name || "",
      origem: "venda no site", tag: "PAGO", etapa: "fechado", quando: o.created || o.at || 0,
      valor: Number(o.total ?? o.valor) || null, email: o.buyer?.email,
      historico: [o.pkgName && `Plano/serviço: ${o.pkgName}`].filter(Boolean),
      proxima: "Onboarding e primeira entrega." });
  }

  // Chamados/pedidos de gravação entram no histórico de quem já está no funil (por e-mail ou nome).
  const porChave = new Map();
  for (const c of cartoes) for (const k of c._k) if (!porChave.has(k)) porChave.set(k, c);
  for (const p of chamados) {
    const alvo = chaves({ email: p.email, whatsapp: p.whatsapp, nome: p.cliente || p.nome }).map(k => porChave.get(k)).find(Boolean);
    if (alvo && p.status !== "cancelado") alvo.historico.push(`Chamado/pedido de gravação${p.data ? " em " + p.data : ""}${p.status ? " · " + p.status : ""}`);
  }

  // Deduplica: mesmo contato em várias fontes vira um cartão só, na etapa mais avançada,
  // juntando o histórico das outras fontes.
  const finais = [];
  for (const c of cartoes.sort((a, b) => ORDEM[b.etapa] - ORDEM[a.etapa] || b.quando - a.quando)) {
    const igual = finais.find(f => c._k.some(k => f._k.includes(k)));
    if (!igual) { finais.push(c); continue; }
    igual.historico = [...new Set([...igual.historico, ...c.historico])].slice(0, 6);
    igual.quando = Math.max(igual.quando, c.quando);
    if (!igual.valor && c.valor) igual.valor = c.valor;
  }
  const etapas = { novo: [], proposta: [], fechado: [] };
  for (const c of finais.sort((a, b) => b.quando - a.quando)) { const { _k, ...pub } = c; etapas[c.etapa].push(pub); }
  const soma = l => Math.round(l.reduce((s, c) => s + (c.valor || 0), 0) * 100) / 100;
  // Cabeçalho sai das MESMAS listas das etapas (auditoria 02/01/2027: 40/1/1 x 47/1/2):
  // contagem e valor são os da lista exibida; o que o corte de 60 esconde vai em `ocultos`.
  const exibidas = { novo: etapas.novo.slice(0, 60), proposta: etapas.proposta.slice(0, 60), fechado: etapas.fechado.slice(0, 60) };
  return { etapas: exibidas,
    contagem: { novo: exibidas.novo.length, proposta: exibidas.proposta.length, fechado: exibidas.fechado.length },
    ocultos: { novo: etapas.novo.length - exibidas.novo.length, proposta: etapas.proposta.length - exibidas.proposta.length, fechado: etapas.fechado.length - exibidas.fechado.length },
    valorProposta: soma(exibidas.proposta), valorFechado: soma(exibidas.fechado), testes, geradoEm: agora };
}

export function limparLeadManual(body = {}) {
  const nome = String(body.nome || "").trim().slice(0, 100);
  const empresa = String(body.empresa || "").trim().slice(0, 100);
  const whatsapp = dig(body.whatsapp).slice(0, 15);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 120);
  if (!nome && !empresa) return { erro: "Digite o nome ou a empresa do lead." };
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { erro: "Esse e-mail não parece válido." };
  if (whatsapp && whatsapp.length < 10) return { erro: "WhatsApp com DDD, por exemplo 21 99999-9999." };
  return { nome: nome || empresa, empresa, whatsapp, email, mensagem: String(body.mensagem || "").trim().slice(0, 500) };
}
