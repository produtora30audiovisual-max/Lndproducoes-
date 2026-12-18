// Contratos de prestação de serviços gerados pelo sistema: da equipe (cada função que a LND contrata) e dos clientes (cada serviço
// que a LND presta). Aqui ficam os modelos de texto, a página de imprimir, o PDF (sem dependências, igual ao do orçamento) e o e-mail.
// O texto é montado na hora de gerar e fica congelado no contrato quando a LND emite (o código de verificação é o SHA-256 do texto).
// Regra da LND: o contrato do cliente nunca fala de transporte nem de alimentação (informação interna).
// Os modelos são um ponto de partida: vale um advogado revisar antes de usar.
import zlib from "node:zlib";
import crypto from "node:crypto";
import { PDF } from "./orcamento.mjs";

const { widthOf, wrap, pdfStr, hex, PW, PH } = PDF;
const txt = (v, n = 200) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").replace(/[ \t]+/g, " ").trim().slice(0, n);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = v => { if (typeof v === "number") return Number.isFinite(v) ? v : 0; const s = String(v ?? "").trim().replace(/[^\d,.-]/g, ""); if (!s) return 0; const n = Number(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s); return Number.isFinite(n) ? n : 0; };
const r2 = v => Math.round(v * 100) / 100;
export const brl = n => "R$ " + Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const brDate = k => /^\d{4}-\d{2}-\d{2}/.test(k || "") ? String(k).slice(0, 10).split("-").reverse().join("/") : "";
const semAc = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const LACUNA = "____________________";
const q = v => (String(v ?? "").trim() ? String(v).trim() : LACUNA);
const ORD = ["PRIMEIRA", "SEGUNDA", "TERCEIRA", "QUARTA", "QUINTA", "SEXTA", "SÉTIMA", "OITAVA", "NONA", "DÉCIMA", "DÉCIMA PRIMEIRA", "DÉCIMA SEGUNDA", "DÉCIMA TERCEIRA", "DÉCIMA QUARTA", "DÉCIMA QUINTA", "DÉCIMA SEXTA"];
const EXTENSO = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove", "vinte"];
const EXT2 = { 24: "vinte e quatro", 30: "trinta", 36: "trinta e seis", 40: "quarenta", 44: "quarenta e quatro", 45: "quarenta e cinco", 60: "sessenta", 90: "noventa" };
const ext = n => (n >= 0 && n <= 20 ? `${n} (${EXTENSO[n]})` : EXT2[n] ? `${n} (${EXT2[n]})` : String(n));
const lista = arr => arr.filter(Boolean).map(x => "• " + x);
// numera os parágrafos de uma cláusula (1.2, 1.3...) e deixa os itens de lista (•) como estão
const numera = (arr, c, i0) => { let i = i0; return arr.map(x => x.startsWith("• ") ? x : `${c}.${i++} ${x}`); };

/* ---------- funções da equipe e serviços aos clientes ---------- */
// As 5 vagas da página Trabalhe Conosco, mais "outra função" para quem não se encaixa nelas.
// Regime de contratação (os 3 do campo "Regime preferido" do Trabalhe Conosco). CLT é contrato de trabalho, não prestação de serviços.
export const REGIMES = { freelancer: "Freelancer / por diária", pj: "PJ (empresa ou MEI)", clt: "CLT (carteira assinada)" };
export const regimeDe = t => { const x = semAc(t); return /clt|carteira/.test(x) ? "clt" : /\bpj\b|pessoa juridica|\bmei\b/.test(x) ? "pj" : /freela|diaria|autonom/.test(x) ? "freelancer" : ""; };
export const FUNCOES = { videomaker: "Videomaker", editor: "Editor de vídeo", fotografo: "Fotógrafo", socialmedia: "Social Mídia", comercial: "Executivo Comercial", outra: "Outra função" };
export const SERVICOS = {
  plano: "Plano mensal de produção de conteúdo", avulso: "Vídeo avulso (captação e edição)", edicao: "Edição avulsa", foto: "Fotografia",
  socialmedia: "Social media", videocast: "Videocast", automacao: "Publicação automática (Sistema LND)", trafego: "Gestão de tráfego pago",
  whatsapp: "Atendimento com IA no WhatsApp", geral: "Outro serviço",
};
const PRODUCAO = ["plano", "avulso", "edicao", "foto", "socialmedia", "videocast"]; // têm rodadas de alteração e direitos sobre o material
const MENSAL = ["plano", "socialmedia", "automacao", "trafego", "whatsapp"];

// Adivinha o modelo pelo nome do serviço (do contrato no Financeiro, do plano do cliente ou do orçamento). A tela deixa trocar.
export function servicoDe(nome) {
  const x = semAc(nome);
  if (/edic/.test(x) && /avuls/.test(x)) return "edicao";
  if (/social/.test(x)) return "socialmedia";
  if (/videocast|podcast/.test(x)) return "videocast";
  if (/whats|atendimento/.test(x)) return "whatsapp";
  if (/trafego|anuncio|\bads\b/.test(x)) return "trafego";
  if (/automa|publicacao/.test(x)) return "automacao";
  if (/foto/.test(x)) return "foto";
  if (/avuls|dia de conteudo|diaria|captac/.test(x)) return "avulso";
  if (/\b(plano|lnd)\s*(15|30|45)\b|presenca|impacto|dominio|mensal/.test(x)) return "plano";
  return "geral";
}
export const funcaoDe = t => { const x = semAc(t); return /video ?maker|filmmaker|cinegraf|captac/.test(x) ? "videomaker" : /edit/.test(x) ? "editor" : /fot/.test(x) ? "fotografo" : /social/.test(x) ? "socialmedia" : /comerc|vend/.test(x) ? "comercial" : ""; };

/* ---------- configuração (Contratos → Dados da LND) ---------- */
export const CONF_PADRAO = () => ({
  lnd: { razao: "", fantasia: "LND Produções", cnpj: "", endereco: "", cidade: "Rio de Janeiro/RJ", representante: "", cpfRep: "", email: "" },
  foro: "Rio de Janeiro/RJ",
  aceite: false,        // assinatura eletrônica pelo link do e-mail (desligada até o Léo decidir)
  exigirEquipe: true,   // Agenda e Produção recusam quem é da equipe e ainda não assinou
  pagamentoEquipe: "por Pix, em até 10 (dez) dias corridos após a realização de cada serviço, mediante recibo",
  validadeLink: 30,     // dias que o link do e-mail vale
});
export function cleanConf(b = {}, old = {}) {
  const P = CONF_PADRAO(), o = { ...P, ...old, lnd: { ...P.lnd, ...(old.lnd || {}) } };
  const L = b.lnd || {};
  for (const k of Object.keys(P.lnd)) if (L[k] !== undefined) o.lnd[k] = txt(L[k], k === "endereco" ? 200 : 120);
  if (b.foro !== undefined) o.foro = txt(b.foro, 80) || P.foro;
  if (b.aceite !== undefined) o.aceite = b.aceite === true;
  if (b.exigirEquipe !== undefined) o.exigirEquipe = b.exigirEquipe !== false;
  if (b.pagamentoEquipe !== undefined) o.pagamentoEquipe = txt(b.pagamentoEquipe, 300) || P.pagamentoEquipe;
  if (b.validadeLink !== undefined) o.validadeLink = Math.min(90, Math.max(3, Math.round(num(b.validadeLink)) || P.validadeLink));
  return o;
}

/* ---------- campos de cada contrato ---------- */
export const PARTE_CAMPOS = ["nome", "doc", "rep", "email", "telefone", "endereco", "cidade"];
export function cleanParte(b = {}, old = {}) {
  const o = {};
  for (const k of PARTE_CAMPOS) o[k] = txt(b[k] ?? old[k], k === "endereco" ? 200 : 120);
  return o;
}
const PAG_TXT = { diaria: v => `${brl(v)} por diária realizada`, video: v => `${brl(v)} por vídeo entregue (pauta concluída e entregue ao cliente)`, fixo: v => `${brl(v)} fixos por mês` };
export const diariaDe = pay => (pay?.tipo === "diaria" && pay.valor ? r2(num(pay.valor)) : 0);
export const remuneracaoDe = pay => pay?.tipo === "diaria" ? "" : (pay?.tipo && PAG_TXT[pay.tipo] && pay.valor ? PAG_TXT[pay.tipo](pay.valor) : "");

export function cleanCampos(tipo, modelo, b = {}, old = {}) {
  const g = (k, n = 200) => txt(b[k] ?? old[k], n);
  const n0 = (k, def, min, max) => { const v = b[k] ?? old[k]; const x = v === undefined || v === "" ? def : Math.round(num(v)); return Math.min(max, Math.max(min, x)); };
  const data = k => /^\d{4}-\d{2}-\d{2}$/.test(b[k] ?? old[k] ?? "") ? (b[k] ?? old[k]) : "";
  if (tipo === "equipe") return {
    regime: Object.hasOwn(REGIMES, b.regime ?? old.regime) ? (b.regime ?? old.regime) : "freelancer",
    valorMensal: b.valorMensal !== undefined ? r2(Math.max(0, num(b.valorMensal))) : (old.valorMensal || 0), // PJ: valor por mês · CLT: salário
    cargaSemanal: n0("cargaSemanal", 44, 1, 44), horario: g("horario", 200), local: g("local", 200), experiencia: n0("experiencia", 90, 0, 90), beneficios: g("beneficios", 600),
    funcaoNome: g("funcaoNome", 60), atividades: g("atividades", 1200), remuneracao: g("remuneracao", 300), pagamento: g("pagamento", 300),
    // diária (pedido do Léo, 18/12): valor e quantidade de horas de cada diária; hora extra é opcional
    valorDiaria: b.valorDiaria !== undefined ? r2(Math.max(0, num(b.valorDiaria))) : (old.valorDiaria || 0), horasDiaria: n0("horasDiaria", 0, 0, 24),
    horaExtra: b.horaExtra !== undefined ? r2(Math.max(0, num(b.horaExtra))) : (old.horaExtra || 0),
    inicio: data("inicio"), equipamento: ["proprio", "lnd", "ambos", "nao"].includes(b.equipamento ?? old.equipamento) ? (b.equipamento ?? old.equipamento) : (modelo === "comercial" ? "nao" : "proprio"),
    aviso: n0("aviso", 7, 0, 90), extras: g("extras", 1500),
    // "Vai usar o Sistema LND": quando a pessoa ainda não tem acesso, o sistema manda o link para ela criar o acesso assim que o contrato é assinado
    acesso: [true, "on", "true", "sim"].includes(b.acesso ?? old.acesso),
  };
  const valor = b.valor !== undefined ? r2(Math.max(0, num(b.valor))) : (old.valor || 0);
  const cobr = ["mensal", "unico", "sinal"].includes(b.cobranca ?? old.cobranca) ? (b.cobranca ?? old.cobranca) : (MENSAL.includes(modelo) ? "mensal" : "sinal");
  return {
    servicoNome: g("servicoNome", 100), escopo: g("escopo", 2500), valor, cobranca: cobr, dia: n0("dia", 10, 1, 28), sinalPct: n0("sinalPct", 50, 0, 100),
    inicio: data("inicio"), fim: data("fim"), captacao: g("captacao", 300), prazoEntrega: g("prazoEntrega", 160),
    alteracoes: n0("alteracoes", 3, 0, 20), alteracaoValor: b.alteracaoValor !== undefined ? r2(Math.max(0, num(b.alteracaoValor))) : (old.alteracaoValor ?? 25),
    aprovacaoDias: n0("aprovacaoDias", 2, 1, 30), aviso: n0("aviso", 30, 0, 180), extras: g("extras", 1500),
  };
}

/* ---------- textos das cláusulas ---------- */
const ATIV = {
  videomaker: ["planejar a parte técnica de cada captação junto com a LND (roteiro, locais, luz, som e formatos)",
    "captar vídeo e áudio nas diárias marcadas (empresas, produtos, pessoas e eventos), nos formatos vertical (9:16) e horizontal, conforme cada pauta",
    "orientar e dirigir as pessoas em frente à câmera, quando solicitado",
    "organizar e entregar todo o material bruto na pasta indicada pela LND no mesmo dia da diária, ou no prazo combinado na convocação"],
  editor: ["editar vídeos curtos e longos a partir do material fornecido pela LND ou pelo cliente",
    "fazer montagem, cortes, trilha, correção de cor, legendas e motion graphics, seguindo o padrão visual de cada cliente",
    "exportar os vídeos nos formatos e para as redes indicadas em cada pauta",
    "fazer os ajustes pedidos pelo cliente dentro do escopo combinado",
    "entregar cada vídeo no prazo da pauta e atualizar o andamento no Sistema LND"],
  fotografo: ["produzir e captar fotografias de produtos, ambientes, pessoas e eventos, conforme cada pauta",
    "dirigir a cena e as pessoas fotografadas, quando solicitado",
    "selecionar e tratar as imagens no padrão combinado com a LND e o cliente",
    "entregar as fotos tratadas e, quando pedido, os arquivos brutos, na pasta e no prazo indicados pela LND"],
  socialmedia: ["planejar o conteúdo e o calendário de publicações dos clientes indicados pela LND",
    "escrever legendas, roteiros e textos, e criar ou pedir as artes necessárias",
    "agendar e publicar os conteúdos aprovados pelo Sistema LND",
    "acompanhar comentários e mensagens, quando o cliente tiver contratado esse serviço",
    "preparar relatórios de métricas e sugestões de melhoria"],
  comercial: ["prospectar empresas que tenham perfil para os serviços da LND",
    "apresentar os serviços, os planos e os preços da LND",
    "negociar dentro das condições e da tabela de preços definidas pela LND",
    "registrar contatos, propostas e negociações no Sistema LND ou na ferramenta indicada pela LND",
    "acompanhar cada negociação até a assinatura do contrato e o primeiro pagamento do cliente"],
};
const OBRIG_EQ = {
  videomaker: ["fazer cópia de segurança do material antes de formatar cartões e discos, e não apagar nenhum arquivo antes de a LND confirmar o recebimento"],
  editor: ["manter projetos e arquivos organizados e entregar o projeto de edição aberto quando a LND pedir",
    "usar somente trilhas, fontes, imagens e elementos licenciados ou fornecidos pela LND"],
  fotografo: ["fazer cópia de segurança do material antes de formatar cartões e discos, e não apagar nenhum arquivo antes de a LND confirmar o recebimento"],
  socialmedia: ["não publicar nada sem a aprovação do cliente quando ela for exigida",
    "não trocar senhas, configurações ou dados das contas dos clientes sem autorização da LND",
    "respeitar as regras de cada rede social e, nos clientes da advocacia, as regras de publicidade da OAB"],
  comercial: ["não conceder descontos, prazos ou condições fora da tabela sem autorização por escrito da LND",
    "não assinar contratos nem assumir compromissos em nome da LND",
    "orientar o cliente a pagar sempre diretamente à LND e nunca receber valores em nome dela"],
};

function qualifLnd(c, papel, sigla = "LND") {
  const L = c.lnd || {};
  return `${papel}: ${q(L.razao)}${L.fantasia ? `, nome fantasia ${L.fantasia}` : ""}, inscrita no CNPJ sob o nº ${q(L.cnpj)}, com endereço em ${q(L.endereco)}, ${q(L.cidade)}, neste ato representada por ${q(L.representante)}${L.cpfRep ? `, CPF nº ${L.cpfRep}` : ""}${L.email ? `, e-mail ${L.email}` : ""}, doravante chamada de ${sigla}.`;
}
function qualifParte(p, papel, sigla) {
  const pj = String(p.doc || "").replace(/\D/g, "").length === 14;
  return `${papel}: ${q(p.nome)}, inscrito(a) no ${pj ? "CNPJ" : "CPF/CNPJ"} sob o nº ${q(p.doc)}, com endereço em ${q(p.endereco)}${p.cidade ? ", " + p.cidade : ""}${p.email ? `, e-mail ${p.email}` : ""}${p.telefone ? `, telefone ${p.telefone}` : ""}${p.rep ? `, neste ato representado(a) por ${p.rep}` : ""}, doravante chamado(a) de ${sigla}.`;
}

function qualifEmpregado(p) {
  return `EMPREGADO: ${q(p.nome)}, inscrito(a) no CPF sob o nº ${q(p.doc)}, com Carteira de Trabalho Digital vinculada a esse CPF, residente em ${q(p.endereco)}${p.cidade ? ", " + p.cidade : ""}${p.email ? `, e-mail ${p.email}` : ""}${p.telefone ? `, telefone ${p.telefone}` : ""}, doravante chamado(a) de EMPREGADO.`;
}
function clausulasEquipe(d, c) {
  const k = d.modelo, f = d.campos, funcao = k === "outra" ? (f.funcaoNome || "serviços audiovisuais") : FUNCOES[k];
  const ativ = k === "outra" ? f.atividades.split(/\n+/).map(x => x.trim().replace(/^[-•*]\s*/, "")).filter(Boolean) : (ATIV[k] || []);
  const C = [];
  C.push({ t: "DO OBJETO", p: [`1.1 Este contrato tem por objeto a prestação de serviços${f.regime === "pj" ? "" : " autônomos"} de ${funcao} pelo PRESTADOR à LND, nos projetos da LND e dos clientes da LND para os quais o PRESTADOR for convocado, compreendendo:`,
    ...lista(ativ.length ? ativ : [q(f.atividades)]),
    "1.2 Cada serviço será pedido por convocação da LND (pelo Sistema LND, por WhatsApp ou por e-mail), com data, horário, local, cliente e entregas esperadas."] });
  C.push({ t: "DA CONDIÇÃO PARA O INÍCIO DOS SERVIÇOS", p: ["2.1 O PRESTADOR só poderá prestar serviços à LND depois da assinatura deste contrato. Antes disso, não será escalado em diárias, não receberá pautas e não terá direito a remuneração."] });
  C.push({ t: "DA NATUREZA DA RELAÇÃO", p: [
    "3.1 A prestação de serviços é autônoma, regida pelos artigos 593 a 609 do Código Civil, e não cria vínculo empregatício entre as partes. Não há subordinação, horário fixo, frequência obrigatória nem exclusividade.",
    "3.2 O PRESTADOR pode aceitar ou recusar cada convocação e organiza a forma de executar o trabalho, respeitando as especificações técnicas do projeto e as orientações do cliente.",
    f.regime === "pj" ? "3.3 O PRESTADOR é pessoa jurídica (empresa ou MEI) regularmente inscrita no CNPJ e é responsável pelos próprios tributos, contribuições e obrigações fiscais, trabalhistas e previdenciárias, inclusive em relação às pessoas que colocar para executar os serviços." : "3.3 O PRESTADOR é responsável pelos próprios tributos e contribuições, inclusive pela emissão de recibo ou nota fiscal quando for MEI ou empresa.",
    "3.4 O PRESTADOR pode atender outros contratantes, desde que respeite as cláusulas de sigilo e de não aliciamento deste contrato."] });
  C.push({ t: "DA REMUNERAÇÃO", p: [
    ...(f.regime === "pj" && f.valorMensal ? [`4.1 Pelos serviços prestados, a LND pagará ao PRESTADOR ${brl(f.valorMensal)} por mês${f.remuneracao ? `, além de: ${f.remuneracao}` : ""}.`] : f.valorDiaria ? [`4.1 Pelos serviços efetivamente prestados, a LND pagará ao PRESTADOR ${brl(f.valorDiaria)} por diária realizada, com até ${f.horasDiaria ? ext(f.horasDiaria) + " hora" + (f.horasDiaria === 1 ? "" : "s") : LACUNA + " horas"} de trabalho por diária, contadas da chegada ao local até a liberação pela LND.`,
      f.horaExtra ? `4.1.1 Cada hora trabalhada além desse limite, quando pedida ou autorizada pela LND, será paga a ${brl(f.horaExtra)}.` : "4.1.1 Horas além desse limite só são pagas quando pedidas ou autorizadas antes pela LND, proporcionalmente ao valor da diária.",
      ...(f.remuneracao ? [`4.1.2 Além da diária: ${f.remuneracao}.`] : [])]
      : [`4.1 Pelos serviços efetivamente prestados, a LND pagará ao PRESTADOR: ${q(f.remuneracao)}.`]),
    `4.2 O pagamento será feito ${q(f.pagamento || c.pagamentoEquipe)}${f.regime === "pj" ? ", mediante a emissão de nota fiscal pelo PRESTADOR" : ""}.`,
    "4.3 Só geram pagamento os serviços realizados e registrados pela LND (diária marcada como realizada ou entrega concluída). Convocação aceita e não cumprida, sem aviso com pelo menos 48 (quarenta e oito) horas de antecedência, não gera pagamento.",
    "4.4 Despesas extras só serão reembolsadas quando autorizadas antes, por escrito, pela LND."] });
  C.push({ t: "DAS OBRIGAÇÕES DO PRESTADOR", p: ["5.1 São obrigações do PRESTADOR:", ...lista([
    "executar os serviços com qualidade técnica e dentro dos prazos combinados",
    k === "comercial" ? "cumprir os horários das reuniões e compromissos marcados" : "chegar no horário marcado, com apresentação adequada ao ambiente do cliente",
    "tratar os clientes, a equipe e o público com respeito e cordialidade",
    "avisar a LND com pelo menos 48 (quarenta e oito) horas de antecedência sobre qualquer impedimento",
    "seguir o padrão de qualidade, a identidade visual e as orientações da LND e de cada cliente",
    ...(OBRIG_EQ[k] || []),
    "não oferecer serviços nem negociar diretamente com os clientes da LND sem autorização por escrito"])] });
  const eq = f.equipamento, pe = [];
  if (eq === "proprio" || eq === "ambos") pe.push("O PRESTADOR usará equipamentos próprios e é responsável pela guarda, manutenção, transporte e seguro deles.");
  if (eq === "lnd" || eq === "ambos") pe.push("Os equipamentos da LND emprestados ao PRESTADOR devem ser devolvidos ao fim de cada serviço, nas mesmas condições. Danos causados por mau uso, descuido ou perda serão ressarcidos pelo PRESTADOR.");
  if (pe.length) C.push({ t: "DOS EQUIPAMENTOS", p: pe.map((x, i) => `6.${i + 1} ${x}`) });
  C.push({ t: "DOS DIREITOS AUTORAIS E DO USO DO MATERIAL", p: [
    "7.1 O PRESTADOR cede à LND, de forma total, definitiva e irrevogável, sem nenhum valor além da remuneração deste contrato, todos os direitos patrimoniais de autor sobre o material que produzir nos serviços (imagens brutas, fotos, vídeos, edições, roteiros, textos, legendas, artes e arquivos de projeto), nos termos dos artigos 49 e 50 da Lei nº 9.610/1998, para uso em qualquer meio, pela LND e pelos clientes da LND.",
    "7.2 O PRESTADOR só pode usar esse material no próprio portfólio depois que o cliente publicar o conteúdo e com autorização prévia por escrito da LND, sem revelar informações sigilosas.",
    "7.3 Os direitos morais de autor ficam preservados, nos termos da lei."] });
  C.push({ t: "DO SIGILO E DA PROTEÇÃO DE DADOS", p: [
    "8.1 O PRESTADOR manterá em sigilo, durante este contrato e por 2 (dois) anos depois do fim, todas as informações a que tiver acesso: dados dos clientes, valores, estratégias, roteiros e conteúdos ainda não publicados, senhas e acessos.",
    "8.2 Os dados pessoais de clientes, de suas equipes e do público só podem ser usados para executar os serviços, conforme a Lei nº 13.709/2018 (LGPD). O PRESTADOR não pode copiar, guardar para si nem compartilhar esses dados, e deve apagá-los dos próprios aparelhos quando a LND pedir ou quando o contrato acabar.",
    "8.3 É proibido publicar bastidores, trechos ou conteúdos dos clientes nas próprias redes sem autorização por escrito da LND.",
    "8.4 O acesso ao Sistema LND e às contas dos clientes é pessoal e intransferível."] });
  C.push({ t: "DO NÃO ALICIAMENTO", p: [
    "9.1 Durante este contrato e por 12 (doze) meses depois do fim, o PRESTADOR não oferecerá, diretamente ou por outra pessoa ou empresa, serviços iguais ou parecidos com os da LND aos clientes que conheceu por meio da LND.",
    "9.2 O descumprimento desta cláusula obriga o PRESTADOR a indenizar a LND pelas perdas e danos causados."] });
  C.push({ t: "DA VIGÊNCIA E DO ENCERRAMENTO", p: [
    `10.1 Este contrato vale a partir ${f.inicio ? "de " + brDate(f.inicio) : "da data da assinatura"}, por prazo indeterminado.`,
    `10.2 Qualquer das partes pode encerrar o contrato a qualquer momento, sem multa, com aviso por escrito (e-mail ou WhatsApp) com ${ext(f.aviso)} dia${f.aviso === 1 ? "" : "s"} de antecedência. Os serviços já prestados serão pagos e os materiais pendentes devem ser entregues.`,
    "10.3 O contrato pode ser encerrado na hora, sem aviso, em caso de descumprimento grave, como quebra de sigilo, falta sem aviso em diária, conduta inadequada com clientes ou uso indevido do material."] });
  return C;
}

// CLT: contrato individual de trabalho (carteira assinada). Não é prestação de serviços: há subordinação, jornada e salário.
function clausulasClt(d, c) {
  const k = d.modelo, f = d.campos, funcao = k === "outra" ? (f.funcaoNome || "assistente audiovisual") : FUNCOES[k];
  const ativ = k === "outra" ? f.atividades.split(/\n+/).map(x => x.trim().replace(/^[-•*]\s*/, "")).filter(Boolean) : (ATIV[k] || []);
  const C = [];
  C.push({ t: "DA FUNÇÃO", p: [`1.1 O EMPREGADO é admitido para exercer a função de ${funcao}, com as seguintes atividades principais:`, ...lista(ativ.length ? ativ : [q(f.atividades)]),
    "1.2 O EMPREGADO também fará as tarefas compatíveis com a sua função e condição pessoal que a EMPREGADORA pedir, nos termos do parágrafo único do artigo 456 da CLT."] });
  C.push({ t: "DA ADMISSÃO E DO PERÍODO DE EXPERIÊNCIA", p: [
    `2.1 O EMPREGADO é admitido em ${f.inicio ? brDate(f.inicio) : LACUNA}, por prazo indeterminado, e só começa a trabalhar depois da assinatura deste contrato, do exame médico admissional e do registro da admissão.`,
    ...(f.experiencia ? [`2.2 Os primeiros ${ext(f.experiencia)} dias são de experiência, nos termos do artigo 445, parágrafo único, da CLT${f.experiencia < 90 ? ", podendo ser prorrogados uma única vez, desde que a soma não passe de 90 (noventa) dias" : ""}. Se nenhuma das partes encerrar o contrato ao fim desse período, ele continua por prazo indeterminado.`] : [])] });
  C.push({ t: "DA JORNADA DE TRABALHO", p: [
    `3.1 A jornada é de até ${ext(f.cargaSemanal)} horas por semana, respeitado o limite de 8 (oito) horas por dia${f.horario ? `, no seguinte horário: ${f.horario}` : ", em horário definido pela EMPREGADORA conforme a agenda de gravações"}, com intervalo para descanso e refeição conforme a lei.`,
    `3.2 O local de trabalho é ${q(f.local)}, e o EMPREGADO pode ser designado para trabalhar nos locais de gravação dos clientes da EMPREGADORA, na mesma cidade.`,
    "3.3 As horas extras só podem ser feitas com pedido ou autorização da EMPREGADORA e serão pagas com adicional de, no mínimo, 50% (cinquenta por cento) sobre a hora normal, ou compensadas em banco de horas, se houver acordo escrito.",
    "3.4 O registro de ponto será feito pelo meio indicado pela EMPREGADORA, quando exigido pela lei."] });
  C.push({ t: "DO SALÁRIO", p: [
    `4.1 O EMPREGADO receberá salário de ${f.valorMensal ? brl(f.valorMensal) : LACUNA} por mês, pago até o 5º (quinto) dia útil do mês seguinte ao trabalhado, nos termos do artigo 459, § 1º, da CLT.`,
    "4.2 Do salário serão descontados os valores previstos em lei (como INSS e, quando houver, imposto de renda e vale-transporte) e os autorizados por escrito pelo EMPREGADO.",
    ...(f.beneficios ? [`4.3 Benefícios: ${f.beneficios}.`] : [])] });
  C.push({ t: "DOS DEVERES DO EMPREGADO", p: ["5.1 São deveres do EMPREGADO:", ...lista([
    "cumprir a jornada e os horários combinados e avisar com antecedência qualquer falta ou atraso",
    "executar o trabalho com qualidade técnica e seguir o padrão de qualidade e a identidade visual da EMPREGADORA e de cada cliente",
    "tratar os clientes, a equipe e o público com respeito e cordialidade",
    ...(OBRIG_EQ[k] || []),
    "zelar pelos equipamentos e materiais da EMPREGADORA e devolvê-los quando pedido ou quando o contrato acabar"])] });
  C.push({ t: "DOS DANOS", p: ["6.1 O EMPREGADO autoriza o desconto no salário dos prejuízos que causar à EMPREGADORA com dolo ou com culpa (por exemplo, perda ou mau uso de equipamento), nos termos do artigo 462, § 1º, da CLT, respeitados os limites da lei."] });
  C.push({ t: "DOS DIREITOS AUTORAIS E DO USO DO MATERIAL", p: [
    "7.1 Os vídeos, fotos, imagens brutas, edições, roteiros, textos, artes e arquivos de projeto produzidos pelo EMPREGADO no trabalho pertencem à EMPREGADORA. O EMPREGADO cede a ela, de forma total e definitiva, os direitos patrimoniais de autor sobre esse material, nos termos dos artigos 49 e 50 da Lei nº 9.610/1998, para uso em qualquer meio, pela EMPREGADORA e pelos clientes dela, sem pagamento além do salário.",
    "7.2 O EMPREGADO só pode usar esse material no próprio portfólio depois que o cliente publicar o conteúdo e com autorização prévia por escrito da EMPREGADORA.",
    "7.3 Os direitos morais de autor ficam preservados, nos termos da lei."] });
  C.push({ t: "DO SIGILO E DA PROTEÇÃO DE DADOS", p: [
    "8.1 O EMPREGADO manterá em sigilo, durante o contrato e depois do fim, as informações a que tiver acesso: dados dos clientes, valores, estratégias, roteiros e conteúdos ainda não publicados, senhas e acessos.",
    "8.2 Os dados pessoais de clientes, de suas equipes e do público só podem ser usados para executar o trabalho, conforme a Lei nº 13.709/2018 (LGPD).",
    "8.3 É proibido publicar bastidores, trechos ou conteúdos dos clientes nas próprias redes sem autorização por escrito da EMPREGADORA.",
    "8.4 O acesso ao Sistema LND e às contas dos clientes é pessoal e intransferível."] });
  C.push({ t: "DO ENCERRAMENTO", p: ["9.1 O contrato pode ser encerrado por qualquer das partes nos casos e na forma previstos na CLT, com o aviso prévio e as verbas que a lei garante."] });
  return C;
}

const OBJ_CLI = {
  plano: f => ["Funciona assim:", ...lista(["planejamento mensal de pautas e roteiros", "diárias de captação incluídas no plano, marcadas em comum acordo entre as partes", "edição dos vídeos com legendas", "envio de cada vídeo para aprovação do CONTRATANTE pelo Sistema LND", "agendamento e publicação nas redes do CONTRATANTE, quando previstos no plano", "relatório mensal de resultados"]),
    "As entregas que não forem usadas no mês por falta de agenda, de material ou de aprovação do CONTRATANTE não se acumulam para os meses seguintes, salvo acordo por escrito. Diárias e vídeos além do plano são orçados à parte."],
  avulso: f => [`Captação: ${q(f.captacao)}.`, `Prazo de entrega: ${q(f.prazoEntrega)}.`, "Mudança de data, horário ou local depende da disponibilidade da equipe. O CONTRATANTE tem direito a 1 (uma) remarcação sem custo, pedida com pelo menos 48 (quarenta e oito) horas de antecedência."],
  edicao: f => [`Prazo de entrega: ${q(f.prazoEntrega)}, contado a partir do recebimento de todo o material e das orientações.`, "O CONTRATANTE envia o material bruto pelos meios indicados pela LND. A qualidade final depende da qualidade do material recebido."],
  foto: f => [`Captação: ${q(f.captacao)}.`, `Prazo de entrega das fotos tratadas: ${q(f.prazoEntrega)}.`, "Modelos, locação e produção de cena só estão incluídos quando descritos acima."],
  socialmedia: f => ["Inclui o planejamento do conteúdo, o calendário de publicações, as legendas, os stories, carrosséis e artes descritos acima e, quando contratado, o acompanhamento de comentários e mensagens nos dias e horários combinados.", "Toda publicação passa pela aprovação do CONTRATANTE antes de ir ao ar, salvo se ele dispensar a aprovação por escrito."],
  videocast: f => [`Gravação: ${q(f.captacao)}.`, `Prazo de entrega de cada episódio e dos cortes: ${q(f.prazoEntrega)}.`, "O local da gravação, os convidados e as autorizações de uso de imagem deles são de responsabilidade do CONTRATANTE, salvo combinado diferente por escrito."],
  automacao: f => ["Inclui o acesso ao Sistema LND para publicação automática nas redes conectadas, as legendas sugeridas por inteligência artificial e o relatório mensal de resultados.", "As legendas criadas por inteligência artificial são sugestões e devem ser revisadas antes da publicação. No plano em que o próprio CONTRATANTE sobe os conteúdos, a revisão é dele."],
  trafego: f => ["Inclui o planejamento, a criação, o acompanhamento e a otimização das campanhas nas plataformas contratadas, além dos relatórios periódicos.", "A verba dos anúncios é paga pelo CONTRATANTE diretamente às plataformas (Meta, Google, TikTok e outras) e não faz parte do valor deste contrato. O CONTRATANTE define e aprova a verba máxima de cada mês."],
  whatsapp: f => ["Inclui a configuração do atendimento com inteligência artificial no WhatsApp oficial do CONTRATANTE, o treino com as informações que ele fornecer, a passagem dos contatos interessados para a equipe dele e os ajustes mensais.", "As taxas cobradas pela Meta pelas mensagens do WhatsApp são pagas pelo CONTRATANTE e não fazem parte do valor deste contrato."],
  geral: () => [],
};
const LND_CLI = {
  plano: ["seguir o padrão visual e o tom de voz do CONTRATANTE combinados no início do contrato"],
  avulso: ["levar a equipe e os equipamentos necessários para a captação combinada"],
  foto: ["levar a equipe e os equipamentos necessários para a captação combinada"],
  automacao: ["manter o Sistema LND funcionando e avisar o CONTRATANTE quando uma publicação falhar"],
  trafego: ["seguir as políticas de anúncios de cada plataforma e não ultrapassar a verba aprovada pelo CONTRATANTE"],
  whatsapp: ["ajustar as respostas da inteligência artificial quando o CONTRATANTE apontar erros"],
};
const CLI_CLI = {
  plano: ["manter as contas das redes conectadas ao Sistema LND e com acesso válido, quando houver publicação"],
  socialmedia: ["dar à LND os acessos necessários às contas e avisar antes de trocar senhas"],
  automacao: ["manter as contas das redes conectadas ao Sistema LND e com acesso válido", "responder pelo conteúdo que publicar"],
  trafego: ["manter a forma de pagamento das plataformas de anúncios ativa e com saldo", "responder pelas ofertas, preços e promessas anunciados"],
  whatsapp: ["fornecer e manter atualizadas as informações de produtos, preços e políticas usadas pela inteligência artificial", "acompanhar as conversas e assumir, pela própria equipe, respostas sobre contratos, reclamações e casos especiais"],
};

function clausulasCliente(d, c) {
  const k = d.modelo, f = d.campos, servico = f.servicoNome || SERVICOS[k] || "prestação de serviços";
  const prod = PRODUCAO.includes(k), mensal = f.cobranca === "mensal";
  const C = [];
  const esc0 = f.escopo.split(/\n+/).map(x => x.trim().replace(/^[-•*]\s*/, "")).filter(Boolean);
  C.push({ t: "DO OBJETO", p: [`1.1 A LND prestará ao CONTRATANTE o serviço de ${servico}, com o seguinte escopo:`, ...lista(esc0.length ? esc0 : [LACUNA]), ...numera((OBJ_CLI[k] || OBJ_CLI.geral)(f), 1, 2)] });
  const pz = [];
  if (mensal) pz.push(`2.1 Os serviços começam ${f.inicio ? "em " + brDate(f.inicio) : "na data da assinatura"} e ${f.fim ? `vão até ${brDate(f.fim)}, podendo ser renovados por acordo entre as partes` : "seguem por prazo indeterminado, renovando-se a cada mês"}.`);
  else pz.push(`2.1 Os serviços serão executados ${f.inicio ? "a partir de " + brDate(f.inicio) : "nas datas combinadas entre as partes"}${f.prazoEntrega ? `, com entrega em ${f.prazoEntrega}` : ""}.`);
  C.push({ t: "DO PRAZO", p: pz });
  const pg = [];
  if (f.cobranca === "mensal") pg.push(`3.1 Pelos serviços, o CONTRATANTE pagará à LND ${brl(f.valor)} por mês, com vencimento todo dia ${f.dia}.`);
  else if (f.cobranca === "unico") pg.push(`3.1 Pelos serviços, o CONTRATANTE pagará à LND ${brl(f.valor)}, de uma só vez, na contratação.`);
  else { const s = r2(f.valor * f.sinalPct / 100); pg.push(f.sinalPct >= 100 ? `3.1 Pelos serviços, o CONTRATANTE pagará à LND ${brl(f.valor)}, integralmente, na contratação.` : f.sinalPct <= 0 ? `3.1 Pelos serviços, o CONTRATANTE pagará à LND ${brl(f.valor)}, integralmente, na entrega do material.` : `3.1 Pelos serviços, o CONTRATANTE pagará à LND ${brl(f.valor)}: sinal de ${f.sinalPct}% (${brl(s)}) na contratação, para reservar a data, e o saldo de ${brl(r2(f.valor - s))} na entrega do material.`); }
  pg.push("3.2 O pagamento será feito por Pix ou por outro meio indicado pela LND. A LND envia recibo de cada pagamento.");
  pg.push("3.3 Em caso de atraso, incidem multa de 2% (dois por cento) e juros de 1% (um por cento) ao mês, proporcionais aos dias de atraso. Com mais de 15 (quinze) dias de atraso, a LND pode suspender entregas e publicações até a regularização.");
  pg.push("3.4 Valores pagos a terceiros e a plataformas (como verba de anúncios, taxas do WhatsApp, locações e modelos) não estão incluídos, salvo quando descritos no escopo.");
  C.push({ t: "DO VALOR E DO PAGAMENTO", p: pg });
  C.push({ t: "DAS OBRIGAÇÕES DA LND", p: ["4.1 São obrigações da LND:", ...lista(["executar os serviços com qualidade técnica e dentro dos prazos combinados", ...(LND_CLI[k] || []), "manter o CONTRATANTE informado sobre o andamento, pelo Sistema LND, por WhatsApp ou por e-mail", "manter em sigilo as informações do CONTRATANTE"])] });
  C.push({ t: "DAS OBRIGAÇÕES DO CONTRATANTE", p: ["5.1 São obrigações do CONTRATANTE:", ...lista([
    "fornecer as informações, os acessos, os materiais e as orientações necessários, nos prazos combinados",
    ["plano", "avulso", "foto", "videocast"].includes(k) ? "garantir o acesso ao local e a presença das pessoas que vão aparecer nas gravações, nas datas marcadas" : "",
    prod ? `aprovar ou pedir ajustes em até ${ext(f.aprovacaoDias)} dia${f.aprovacaoDias === 1 ? "" : "s"} út${f.aprovacaoDias === 1 ? "il" : "eis"} após cada envio. Sem resposta nesse prazo, o material é considerado aprovado` : "",
    prod ? "obter as autorizações de uso de imagem e voz dos seus funcionários, clientes e demais pessoas que ele indicar para aparecer nos conteúdos" : "",
    ...(CLI_CLI[k] || []),
    "responder pela veracidade das informações, preços e promessas que pedir para divulgar",
    "pagar os valores nas datas combinadas"])] });
  let n = 6;
  if (prod) {
    C.push({ t: "DAS ALTERAÇÕES", p: [`${n}.1 Cada vídeo ou peça inclui até ${ext(f.alteracoes)} rodada${f.alteracoes === 1 ? "" : "s"} de alteração sem custo. A partir da ${f.alteracoes + 1}ª, cada alteração custa ${brl(f.alteracaoValor)}.`, `${n}.2 Mudança de roteiro depois da captação, troca de material ou novo pedido fora do escopo são orçados à parte.`] });
    n++;
    C.push({ t: "DOS DIREITOS DE USO", p: [
      `${n}.1 Depois do pagamento integral, o CONTRATANTE pode usar os materiais finais entregues, por prazo indeterminado, nos seus próprios canais, sites e anúncios. Arquivos brutos e projetos de edição não fazem parte da entrega, salvo quando combinados no escopo.`,
      `${n}.2 Trilhas e efeitos das bibliotecas das redes sociais só podem ser usados dentro da própria rede.`,
      `${n}.3 A LND pode exibir os materiais já publicados no seu portfólio e nas suas redes, salvo se o CONTRATANTE se opuser por escrito.`] });
    n++;
  } else {
    C.push({ t: "DA PROPRIEDADE", p: [`${n}.1 Marcas, conteúdos e informações fornecidos pelo CONTRATANTE continuam sendo dele. O Sistema LND, os métodos e as ferramentas usados nos serviços continuam sendo da LND.`] });
    n++;
  }
  if (["automacao", "trafego", "whatsapp", "socialmedia", "plano"].includes(k)) {
    C.push({ t: "DOS LIMITES DE RESPONSABILIDADE", p: [
      `${n}.1 A LND trabalha para obter bons resultados, mas não garante números específicos de seguidores, alcance, contatos ou vendas.`,
      `${n}.2 A LND não responde por instabilidades, mudanças de regras, bloqueios ou falhas das plataformas de terceiros (como Instagram, Facebook, TikTok, YouTube, Google e WhatsApp)${k === "whatsapp" ? ", nem por respostas da inteligência artificial que dependam de informações erradas ou desatualizadas fornecidas pelo CONTRATANTE" : ""}.`] });
    n++;
  }
  C.push({ t: "DO SIGILO E DA PROTEÇÃO DE DADOS", p: [
    `${n}.1 As partes manterão em sigilo as informações uma da outra a que tiverem acesso por causa deste contrato.`,
    `${n}.2 A LND tratará os dados pessoais recebidos do CONTRATANTE só para executar os serviços, conforme a Lei nº 13.709/2018 (LGPD), e os apagará quando não forem mais necessários, salvo obrigação legal de guardá-los.`] });
  n++;
  const rs = [];
  if (mensal) rs.push(`${n}.1 Qualquer das partes pode encerrar este contrato com aviso por escrito (e-mail ou WhatsApp) com ${ext(f.aviso)} dia${f.aviso === 1 ? "" : "s"} de antecedência. Os serviços do período de aviso serão prestados e pagos normalmente. Valores de meses já pagos não são devolvidos.`);
  else rs.push(`${n}.1 Se o CONTRATANTE cancelar depois da reserva da data ou do início dos trabalhos, o sinal fica com a LND para cobrir a reserva e a preparação. Se a LND cancelar, devolve todo o valor recebido.`);
  rs.push(`${n}.2 O contrato pode ser encerrado na hora, sem aviso, se uma das partes descumprir uma obrigação importante e não corrigir o problema em até 5 (cinco) dias depois de avisada por escrito.`);
  C.push({ t: "DO ENCERRAMENTO", p: rs });
  return C;
}

function finais(d, c, n) {
  const f = d.campos, extras = f.extras.split(/\n+/).map(x => x.trim()).filter(Boolean);
  const p = [];
  if (extras.length) p.push(`${n}.1 Condições adicionais combinadas entre as partes:`, ...lista(extras));
  const i0 = extras.length ? 2 : 1;
  p.push(`${n}.${i0} As partes reconhecem como válida a assinatura deste contrato por meio eletrônico, nos termos do artigo 10, § 2º, da Medida Provisória nº 2.200-2/2001 e da Lei nº 14.063/2020, assim como a assinatura em papel.`);
  p.push(`${n}.${i0 + 1} As comunicações entre as partes podem ser feitas por e-mail ou WhatsApp, nos contatos indicados neste contrato.`);
  p.push(d.tipo === "equipe" && f.regime === "clt" ? `${n}.${i0 + 2} Questões sobre este contrato serão resolvidas pela Justiça do Trabalho, conforme a lei. Este contrato não dispensa o registro do EMPREGADO e as demais obrigações da CLT.` : `${n}.${i0 + 2} Fica eleito o foro da comarca de ${q(c.foro)} para resolver qualquer questão sobre este contrato.`);
  return { t: "DAS DISPOSIÇÕES GERAIS", p };
}

// Monta o documento inteiro: título, partes e cláusulas numeradas (CLÁUSULA PRIMEIRA, SEGUNDA...)
export const papelDe = d => d.tipo !== "equipe" ? "CONTRATANTE" : d.campos?.regime === "clt" ? "EMPREGADO" : "PRESTADOR";
export const papelLnd = d => d.tipo !== "equipe" ? "CONTRATADA" : d.campos?.regime === "clt" ? "EMPREGADORA" : "CONTRATANTE";
export function montar(d, c) {
  const equipe = d.tipo === "equipe", rg = equipe ? d.campos.regime : "";
  const titulo = !equipe ? "Contrato de prestação de serviços" : rg === "clt" ? "Contrato individual de trabalho" : rg === "pj" ? "Contrato de prestação de serviços entre empresas" : "Contrato de prestação de serviços autônomos";
  const sub = equipe ? (d.modelo === "outra" ? (d.campos.funcaoNome || "Outra função") : FUNCOES[d.modelo]) + " · " + REGIMES[rg] : (d.campos.servicoNome || SERVICOS[d.modelo]);
  const partes = [qualifLnd(c, papelLnd(d), rg === "clt" ? "EMPREGADORA" : "LND"), rg === "clt" ? qualifEmpregado(d.parte) : qualifParte(d.parte, papelDe(d), papelDe(d))];
  const corpo = !equipe ? clausulasCliente(d, c) : rg === "clt" ? clausulasClt(d, c) : clausulasEquipe(d, c);
  corpo.push(finais(d, c, corpo.length + 1));
  const clausulas = corpo.map((x, i) => ({ t: `CLÁUSULA ${ORD[i] || i + 1} – ${x.t}`, p: x.p }));
  return { titulo, sub, partes, intro: "As partes acima identificadas têm entre si justo e combinado o presente contrato, que se regerá pelas cláusulas a seguir.", clausulas,
    fecho: `E, por estarem de acordo, as partes assinam este contrato${d.tipo === "equipe" ? "" : ""}.`, local: `${(c.lnd?.cidade || "Rio de Janeiro/RJ").split("/")[0]}` };
}
export const hashTexto = t => crypto.createHash("sha256").update(JSON.stringify(t)).digest("hex");
export const codigo = h => String(h || "").slice(0, 12).toUpperCase().replace(/(.{4})(?=.)/g, "$1-");

/* ---------- registro das assinaturas (sai no fim do contrato) ---------- */
const quando = ms => new Date(ms).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
export function registros(d) {
  const L = [], papel = papelDe(d);
  if (d.emitido) L.push(`Emitido pela LND em ${quando(d.emitido.at)}, por ${d.emitido.por}${d.versao > 1 ? ` (versão ${d.versao}; as versões anteriores deste contrato não valem mais)` : ""}.`);
  if (d.substitui) L.push(`Este contrato substitui o contrato nº ${d.substitui} a partir da assinatura.`);
  const a = d.assinatura;
  if (a?.modo === "eletronica") L.push(`Assinado eletronicamente pelo ${papel}: ${a.nome}, documento ${a.doc}${a.cargo ? `, ${a.cargo}` : ""}, em ${quando(a.at)} (horário de Brasília), pelo link enviado para ${a.para || "o e-mail cadastrado"}${a.ip ? `, de IP ${a.ip}` : ""}. Ao assinar, marcou "Li o contrato inteiro e concordo com todas as cláusulas".`);
  if (a?.modo === "fora") L.push(`Assinatura do ${papel} feita fora do sistema${a.data ? ` em ${brDate(a.data)}` : ""}${a.como ? ` (${a.como})` : ""}, registrada por ${a.por} em ${quando(a.at)}.`);
  if (d.hash) L.push(`Código de verificação do texto: ${codigo(d.hash)}.`);
  return L;
}

/* ---------- página de imprimir (dentro de imprimir.mjs → pagina) e página pública ---------- */
export function htmlCorpo(d, T, { logo = "/assets/home/imagem-47ec16c45a.png" } = {}) {
  const sig = (rotulo, nome) => `<div style="flex:1;min-width:220px;padding-top:44px"><div style="border-top:1px solid #111;padding-top:6px;font-size:13px"><b>${esc(nome || LACUNA)}</b><br><span style="color:#666">${esc(rotulo)}</span></div></div>`;
  const regs = registros(d);
  return `<div class="doc"><div class="topo"><img src="${esc(logo)}" alt="LND Produções"><div class="tit"><small>Contrato</small><b>${esc(d.numero || "")}</b></div></div><div class="faixa"></div>
<div class="sec texto" style="padding-bottom:8px"><h1 style="font-size:19px;margin:0 0 2px;text-transform:uppercase">${esc(T.titulo)}</h1><p style="color:#666;margin:0 0 14px">${esc(T.sub || "")}</p>
${T.partes.map(p => `<p>${esc(p)}</p>`).join("")}<p>${esc(T.intro)}</p>
${T.clausulas.map(cl => `<h2 style="color:#111;font-weight:bold;letter-spacing:.5px;margin:18px 0 8px">${esc(cl.t)}</h2>${cl.p.map(p => `<p${p.startsWith("• ") ? ' style="padding-left:14px"' : ""}>${esc(p)}</p>`).join("")}`).join("")}
<p style="margin-top:16px">${esc(T.fecho)}</p><p>${esc(T.local)}, ${esc(d.emitido ? brDate(new Date(d.emitido.at).toISOString()) : "____ de ______________ de ______")}.</p>
<div style="display:flex;gap:24px;flex-wrap:wrap">${sig(papelLnd(d) + " (LND)", d.lndNome)}${sig(papelDe(d), d.assinatura?.nome || d.parte?.nome)}</div>
<div style="display:flex;gap:24px;flex-wrap:wrap">${sig("Testemunha 1 · CPF", "")}${sig("Testemunha 2 · CPF", "")}</div></div>
${regs.length ? `<div class="nota" style="border-top:1px solid #eee;margin-top:14px">${regs.map(x => `<div>${esc(x)}</div>`).join("")}</div>` : ""}
<div class="pe">LND Produções · Rio de Janeiro · producoeslnd.com.br<br>Contrato ${esc(d.numero || "")}${d.hash ? " · código " + esc(codigo(d.hash)) : ""}</div></div>`;
}

/* ---------- PDF ---------- */
const ML = 56, MR = PW - 56, CW = MR - ML, BOTTOM = 780, INK = "#111111", MUT = "#6b6b6b", RED = "#e10600", DARK = "#0b0b0b";
export function pdf(d, T) {
  const pages = []; let ops = [], y = 0;
  const newPage = () => { ops = []; pages.push(ops); y = 50; };
  const text = (s, x, base, size, { bold = false, color = INK, align = "left" } = {}) => {
    const w = widthOf(s, size, bold), xx = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
    ops.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${hex(color)} rg ${xx.toFixed(2)} ${(PH - base).toFixed(2)} Td ${pdfStr(s)} Tj ET`);
  };
  const rect = (x, yTop, w, h, color) => ops.push(`${hex(color)} rg ${x.toFixed(2)} ${(PH - yTop - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  const line = (x1, yy, x2, color = INK, wd = 0.7) => ops.push(`${hex(color)} RG ${wd} w ${x1.toFixed(2)} ${(PH - yy).toFixed(2)} m ${x2.toFixed(2)} ${(PH - yy).toFixed(2)} l S`);
  const ensure = h => { if (y + h > BOTTOM) newPage(); };
  const para = (s, { size = 9.5, bold = false, indent = 0, gap = 5, color = INK } = {}) => {
    const ls = wrap(s, size, bold, CW - indent), lh = size * 1.38;
    ls.forEach(l => { ensure(lh); y += lh; text(l, ML + indent, y, size, { bold, color }); });
    y += gap;
  };
  newPage();
  rect(0, 0, PW, 58, DARK);
  text("LND PRODUÇÕES", ML, 32, 20, { bold: true, color: "#ffffff" });
  text("Produção audiovisual  •  Rio de Janeiro", ML, 44, 7.5, { color: "#cfcfcf" });
  text("CONTRATO", MR, 29, 9, { bold: true, color: RED, align: "right" });
  if (d.numero) text(d.numero, MR, 42, 8, { color: "#cfcfcf", align: "right" });
  y = 80;
  para(T.titulo.toUpperCase(), { size: 13, bold: true, gap: 2 });
  if (T.sub) para(T.sub, { size: 10, color: MUT, gap: 10 });
  for (const p of T.partes) para(p);
  para(T.intro, { gap: 8 });
  for (const cl of T.clausulas) {
    ensure(40); y += 6;
    para(cl.t, { size: 9.5, bold: true, gap: 4 });
    for (const p of cl.p) p.startsWith("• ") ? para(p, { indent: 12, gap: 2 }) : para(p);
  }
  y += 6; para(T.fecho); para(`${T.local}, ${d.emitido ? brDate(new Date(d.emitido.at).toISOString()) : "____ de ______________ de ______"}.`, { gap: 10 });
  const sig = (rot, nome, x) => { line(x, y, x + 210); text(nome || "", x, y + 12, 9, { bold: true }); text(rot, x, y + 23, 8, { color: MUT }); };
  ensure(150); y += 44;
  sig(papelLnd(d) + " (LND)", d.lndNome || "", ML); sig(papelDe(d), d.assinatura?.nome || d.parte?.nome || "", ML + 250);
  y += 62; sig("Testemunha 1 · CPF", "", ML); sig("Testemunha 2 · CPF", "", ML + 250); y += 34;
  const regs = registros(d);
  if (regs.length) { ensure(30); y += 6; line(ML, y, MR, "#d6d6d6"); y += 4; for (const r of regs) para(r, { size: 8, color: MUT, gap: 2 }); }
  const tot = pages.length;
  pages.forEach((pg, i) => { ops = pg;
    text(`LND PRODUÇÕES  •  Contrato ${d.numero || ""}${d.hash ? "  •  código " + codigo(d.hash) : ""}`, ML, 812, 7, { color: MUT });
    text(`Pág. ${i + 1} de ${tot}`, MR, 812, 7, { color: MUT, align: "right" });
  });
  const objs = [], add = s => { objs.push(s); return objs.length; };
  const fR = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const fB = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const pagesId = objs.length + 1; objs.push(null);
  const kids = pages.map(pg => { const data = zlib.deflateSync(Buffer.from(pg.join("\n"), "latin1")); const cs = add({ dict: `<< /Length ${data.length} /Filter /FlateDecode >>`, data });
    return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${fR} 0 R /F2 ${fB} 0 R >> >> /Contents ${cs} 0 R >>`); });
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + " 0 R").join(" ")}] /Count ${kids.length} >>`;
  const info = add(`<< /Title ${pdfStr(T.titulo + " - " + (d.parte?.nome || ""))} /Author ${pdfStr("LND Produções")} /Producer ${pdfStr("Sistema LND")} >>`);
  const cat = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  const chunks = [Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "latin1")]; let pos = chunks[0].length; const xref = [];
  objs.forEach((ob, i) => { xref.push(pos);
    const parts = typeof ob === "string" ? [Buffer.from(`${i + 1} 0 obj\n${ob}\nendobj\n`, "latin1")] : [Buffer.from(`${i + 1} 0 obj\n${ob.dict}\nstream\n`, "latin1"), ob.data, Buffer.from("\nendstream\nendobj\n", "latin1")];
    for (const p of parts) { chunks.push(p); pos += p.length; } });
  const tail = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + xref.map(p => String(p).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${pos}\n%%EOF\n`;
  chunks.push(Buffer.from(tail, "latin1"));
  return Buffer.concat(chunks);
}
export const nomeArquivo = d => "Contrato_" + String(d.parte?.nome || "LND").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 50) + "_" + String(d.numero || "").replace(/[^A-Za-z0-9-]/g, "") + ".pdf";

/* ---------- e-mails ---------- */
const wrapMail = (logo, corpo) => `<div style="background:#f3f3f1;padding:24px 12px"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#111;font-size:15px;line-height:1.55">
<div style="background:#0b0b0b;padding:18px 24px"><img src="${esc(logo)}" width="48" height="48" alt="LND Produções" style="display:block"></div><div style="height:4px;background:#e10600"></div>
<div style="padding:22px 24px">${corpo}</div><div style="background:#0b0b0b;color:#bbb;padding:14px 24px;font-size:12px">LND Produções · Rio de Janeiro · producoeslnd.com.br</div></div></div>`;
// Envio do contrato: link para ler, imprimir (e assinar, se o aceite eletrônico estiver ligado) + o PDF anexo
export function emailEnvio({ d, T, link, exp, aceite, logo }) {
  const nome = String(d.parte?.rep || d.parte?.nome || "").split(" ")[0];
  const venc = new Date(exp).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
  const pede = aceite ? "Para assinar, abra o link abaixo, leia o contrato inteiro e confirme os seus dados no fim da página." : "Leia com atenção. Para assinar, imprima, assine e devolva para a LND, ou responda este e-mail para combinarmos a assinatura.";
  const subject = `${T.titulo} · ${T.sub || "LND Produções"} · ${d.numero}`;
  const text = `Olá${nome ? ", " + nome : ""}!\n\nSegue o ${T.titulo.toLowerCase()} da LND Produções (${T.sub}), nº ${d.numero}. O PDF está anexo.\n\n${pede}\n\n${aceite ? "Abrir e assinar" : "Abrir o contrato"}: ${link}\n\nO link vale até ${venc}. Qualquer dúvida, é só responder este e-mail.\n\nLND Produções`;
  const html = wrapMail(logo, `<p>Olá${nome ? ", " + esc(nome) : ""}!</p><p>Segue o <b>${esc(T.titulo.toLowerCase())}</b> da LND Produções (${esc(T.sub || "")}), nº ${esc(d.numero)}. O PDF está anexo.</p><p>${esc(pede)}</p>
<p style="margin:22px 0"><a href="${esc(link)}" style="background:#e10600;color:#fff;text-decoration:none;font-weight:bold;padding:13px 22px;border-radius:10px;display:inline-block">${aceite ? "Abrir e assinar o contrato" : "Abrir o contrato"}</a></p>
<p style="color:#666;font-size:13px">O link vale até ${esc(venc)}. Qualquer dúvida, é só responder este e-mail.</p>`);
  return { subject, text, html };
}
// Cópia para quem assinou, com o PDF já com o registro da assinatura
export function emailAssinado({ d, T, logo }) {
  const nome = String(d.assinatura?.nome || d.parte?.nome || "").split(" ")[0];
  const subject = `Contrato assinado · ${T.sub || "LND Produções"} · ${d.numero}`;
  const text = `Olá${nome ? ", " + nome : ""}!\n\nRecebemos a sua assinatura do contrato nº ${d.numero} (${T.sub}). A sua cópia, com o registro da assinatura, está anexa em PDF.\n\nCódigo de verificação: ${codigo(d.hash)}\n\nLND Produções`;
  const html = wrapMail(logo, `<p>Olá${nome ? ", " + esc(nome) : ""}!</p><p>Recebemos a sua assinatura do contrato nº <b>${esc(d.numero)}</b> (${esc(T.sub || "")}). A sua cópia, com o registro da assinatura, está anexa em PDF.</p><p style="color:#666;font-size:13px">Código de verificação: ${esc(codigo(d.hash))}</p>`);
  return { subject, text, html };
}
// Contrato da equipe assinado por quem ainda não entra no sistema: link para a pessoa criar o próprio acesso (usuário e PIN)
export function emailAcesso({ d, link, exp, logo }) {
  const nome = String(d.parte?.nome || "").split(" ")[0];
  const venc = new Date(exp).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const subject = `Seu acesso ao Sistema LND · ${d.numero}`;
  const text = `Olá${nome ? ", " + nome : ""}!\n\nSeu contrato com a LND Produções (nº ${d.numero}) foi assinado. Agora é só criar o seu acesso ao Sistema LND, onde ficam a agenda de diárias e a produção dos clientes.\n\nCriar meu acesso: ${link}\n\nVocê escolhe o seu nome de usuário e o seu PIN. O link vale até ${venc} e funciona uma vez só. Qualquer dúvida, é só responder este e-mail.\n\nLND Produções`;
  const html = wrapMail(logo, `<p>Olá${nome ? ", " + esc(nome) : ""}!</p><p>Seu contrato com a LND Produções (nº <b>${esc(d.numero)}</b>) foi assinado. Agora é só criar o seu acesso ao <b>Sistema LND</b>, onde ficam a agenda de diárias e a produção dos clientes.</p>
<p style="margin:22px 0"><a href="${esc(link)}" style="background:#e10600;color:#fff;text-decoration:none;font-weight:bold;padding:13px 22px;border-radius:10px;display:inline-block">Criar meu acesso</a></p>
<p style="color:#666;font-size:13px">Você escolhe o seu nome de usuário e o seu PIN. O link vale até ${esc(venc)} e funciona uma vez só. Qualquer dúvida, é só responder este e-mail.</p>`);
  return { subject, text, html };
}
