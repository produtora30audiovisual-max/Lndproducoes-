// Vídeos avulsos: cálculo do orçamento (transporte estimado pela rota + alimentação pelo McOferta) e o PDF no layout da LND.
// Sem dependências: o PDF é montado à mão com as fontes padrão Helvetica (larguras iguais às da Arial/Liberation Sans).
import zlib from "node:zlib";

/* ---------- números e textos ---------- */
export const num = v => { if (typeof v === "number") return Number.isFinite(v) ? v : 0; const s = String(v ?? "").trim().replace(/[^\d,.-]/g, ""); if (!s) return 0; const t = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s; const n = Number(t); return Number.isFinite(n) ? n : 0; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const r2 = v => Math.round(v * 100) / 100;
const txt = (v, n) => String(v ?? "").replace(/[\u0000-\u0009\u000b-\u001f]/g, "").trim().slice(0, n);
export const brl = n => "R$ " + Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const brDate = k => /^\d{4}-\d{2}-\d{2}$/.test(k || "") ? k.split("-").reverse().join("/") : "";

export const TIPOS = { captacao: "Só captação", captacao_edicao: "Captação e edição", edicao: "Edição avulsa" };
export const temEdicao = op => op.tipo === "captacao_edicao" || op.tipo === "edicao";
export const temCaptacao = op => op.tipo !== "edicao"; // edição avulsa: o cliente manda o material, sem equipe no local
export const qtdVideos = n => n === 1 ? "1 vídeo editado" : `${n} vídeos editados`;
export const tipoDe = op => TIPOS[op.tipo] + (temEdicao(op) && op.videos ? " · " + qtdVideos(op.videos) : "");
export const STATUS_ORC = ["rascunho", "enviado", "aprovado", "recusado"];
export const NOTA_PADRAO = "Horas adicionais de captação e demandas fora do escopo são orçadas separadamente. Orçamento sujeito a confirmação de data, local e horário da gravação.";
export const NOTA_EDICAO = "Demandas fora do escopo são orçadas separadamente."; // nota padrão quando o orçamento é só de edição

/* ---------- valores que a equipe ajusta (aba Vídeos avulsos → Valores) ----------
   A tarifa é um ponto de partida parecido com a do Uber: a equipe compara com corridas reais e corrige. */
export const DEFAULT_CONFIG = () => ({
  origem: "",                 // de onde a equipe sai (base da LND)
  tarifa: { base: 3, km: 1.6, min: 0.3, minimo: 8, mult: 1 },
  pessoasPorCarro: 4,
  bigMac: 0,                  // preço do McOferta Big Mac (a equipe atualiza)
  refeicoes: 1,               // refeições por pessoa em cada diária
  validade: 30,
  sinalPct: 50,
  pix: "",                    // texto da linha do Pix no PDF (só admin muda)
  nota: NOTA_PADRAO,
  alteracoesGratis: 3,        // alterações de vídeo sem custo nas opções com edição
  alteracaoValor: 25,         // valor de cada alteração depois das gratuitas
  arredondar: 10,             // arredonda o valor final para cima, de R$ 10 em R$ 10 (0 desliga)
  atualizado: null, por: "",
});

export function cleanConfig(b, old, admin) {
  const o = { ...DEFAULT_CONFIG(), ...(old || {}) }, t = b?.tarifa || {}, ot = o.tarifa || {};
  const out = {
    origem: b?.origem !== undefined ? txt(b.origem, 200) : o.origem,
    tarifa: {
      base: clamp(r2(num(t.base ?? ot.base)), 0, 500), km: clamp(r2(num(t.km ?? ot.km)), 0, 100), min: clamp(r2(num(t.min ?? ot.min)), 0, 50),
      minimo: clamp(r2(num(t.minimo ?? ot.minimo)), 0, 500), mult: clamp(Math.round(num(t.mult ?? ot.mult) * 100) / 100 || 1, 0.5, 5),
    },
    pessoasPorCarro: clamp(Math.round(num(b?.pessoasPorCarro ?? o.pessoasPorCarro)) || 4, 1, 4),
    bigMac: clamp(r2(num(b?.bigMac ?? o.bigMac)), 0, 1000),
    refeicoes: clamp(Math.round(num(b?.refeicoes ?? o.refeicoes)), 0, 5),
    validade: clamp(Math.round(num(b?.validade ?? o.validade)) || 30, 1, 365),
    sinalPct: clamp(Math.round(num(b?.sinalPct ?? o.sinalPct)), 0, 100),
    pix: admin && b?.pix !== undefined ? txt(b.pix, 160) : o.pix,
    nota: admin && b?.nota !== undefined ? (txt(b.nota, 600) || NOTA_PADRAO) : o.nota,
    alteracoesGratis: clamp(Math.round(num(b?.alteracoesGratis ?? o.alteracoesGratis)), 0, 20),
    alteracaoValor: clamp(r2(num(b?.alteracaoValor ?? o.alteracaoValor)), 0, 10000),
    arredondar: [0, 1, 5, 10, 50, 100].includes(num(b?.arredondar ?? o.arredondar)) ? num(b?.arredondar ?? o.arredondar) : 10,
  };
  return out;
}

/* ---------- orçamento ---------- */
const cleanOpcao = (x, i) => ({
  tipo: TIPOS[x?.tipo] ? x.tipo : (i === 0 ? "captacao" : "captacao_edicao"),
  titulo: txt(x?.titulo, 80) || (TIPOS[x?.tipo] || `Opção ${i + 1}`),
  servico: clamp(r2(num(x?.servico)), 0, 1e7),
  videos: temEdicao({ tipo: x?.tipo }) ? clamp(Math.round(num(x?.videos)) || 1, 1, 200) : 0, // quantos vídeos editados o cliente recebe
  itens: (Array.isArray(x?.itens) ? x.itens : String(x?.itens || "").split("\n")).map(s => txt(s, 240)).filter(Boolean).slice(0, 12),
});
const trecho = x => ({ km: clamp(Math.round(num(x?.km) * 10) / 10, 0, 5000), min: clamp(Math.round(num(x?.min)), 0, 6000) });

export function cleanOrcamento(b, old = {}, cfg) {
  const c = cfg || DEFAULT_CONFIG();
  const pessoas = clamp(Math.round(num(b.pessoas ?? old.pessoas ?? 1)), 1, 30);
  const o = {
    ...old,
    contratante: txt(b.contratante, 100), cid: txt(b.cid, 40) || null,
    projeto: txt(b.projeto, 80) || "Projeto " + (txt(b.contratante, 60) || "avulso"),
    subtitulo: txt(b.subtitulo, 140),
    servico: txt(b.servico, 80),
    emissao: /^\d{4}-\d{2}-\d{2}$/.test(b.emissao || "") ? b.emissao : (old.emissao || null),
    validade: clamp(Math.round(num(b.validade ?? c.validade)) || c.validade, 1, 365),
    dataGravacao: /^\d{4}-\d{2}-\d{2}$/.test(b.dataGravacao || "") ? b.dataGravacao : "",
    horario: /^\d{2}:\d{2}$/.test(b.horario || "") ? b.horario : "",
    prazo: txt(b.prazo, 80), // prazo de entrega da edição (sai no PDF quando o orçamento é só de edição)
    local: txt(b.local, 120),
    endereco: txt(b.endereco, 200),
    pessoas,
    diarias: clamp(Math.round(num(b.diarias ?? 1)), 1, 60),
    carros: clamp(Math.round(num(b.carros)) || Math.ceil(pessoas / (c.pessoasPorCarro || 4)), 0, 20),
    refeicoes: clamp(Math.round(num(b.refeicoes ?? c.refeicoes)), 0, 5),
    ida: trecho(b.ida), volta: trecho(b.volta),
    rota: ["auto", "google", "manual"].includes(b.rota) ? b.rota : "manual",
    incluirLogistica: b.incluirLogistica !== false,
    sinalPct: clamp(Math.round(num(b.sinalPct ?? c.sinalPct)), 0, 100),
    opcoes: (Array.isArray(b.opcoes) ? b.opcoes : []).slice(0, 4).map(cleanOpcao),
    nota: txt(b.nota, 600),
    obsInterna: txt(b.obsInterna, 600),
    status: STATUS_ORC.includes(b.status) ? b.status : (old.status || "rascunho"),
  };
  if (!o.opcoes.length) o.opcoes = [cleanOpcao({ tipo: "captacao" }, 0)];
  return o;
}

// Valores congelados no orçamento: se o preço do Big Mac ou a tarifa mudarem depois, orçamentos antigos não mudam sozinhos.
export const valoresDe = cfg => ({ tarifa: { ...cfg.tarifa }, bigMac: cfg.bigMac, arredondar: cfg.arredondar, pix: cfg.pix, nota: cfg.nota, alteracoesGratis: cfg.alteracoesGratis, alteracaoValor: cfg.alteracaoValor });
// Regra de alterações que sai no PDF nas opções com edição (orçamentos antigos, sem a regra guardada, usam o padrão 3 grátis e R$ 25,00)
export function regraAlteracoes(v) {
  const g = v.alteracoesGratis ?? 3, val = v.alteracaoValor ?? 25;
  if (!val) return g ? `Alterações: ${g === 1 ? "a primeira é gratuita" : `as ${g} primeiras são gratuitas`}.` : "";
  if (!g) return `Alterações: cada alteração custa ${brl(val)}.`;
  return `Alterações: ${g === 1 ? "a primeira é gratuita" : `as ${g} primeiras são gratuitas`}. A partir da ${g + 1}ª, cada alteração custa ${brl(val)}.`;
}

export function calcular(o, v) {
  // Léo, 31/12/2026: todo orçamento/pedido presencial cobra transporte E alimentação do cliente, embutidos no total.
  // Rota zerada (mesmo endereço/estimativa 0) nunca zera a corrida: vale o mínimo da tarifa (ou a base) por trecho.
  const t = v.tarifa, minimo = Math.max(Number(t.minimo) || 0, Number(t.base) || 0);
  const corrida = x => Math.max(minimo, ((Number(t.base) || 0) + (Number(x?.km) || 0) * (Number(t.km) || 0) + (Number(x?.min) || 0) * (Number(t.min) || 0)) * (Number(t.mult) || 1));
  const ida = r2(corrida(o.ida)), volta = r2(corrida(o.volta));
  const pessoas = Math.max(1, Math.round(Number(o.pessoas) || 1)), diarias = Math.max(1, Math.round(Number(o.diarias) || 1));
  const carros = Math.max(1, Math.round(Number(o.carros) || 1)), refeicoes = Math.max(1, Math.round(Number(o.refeicoes) || 1));
  const transporte = r2((ida + volta) * carros * diarias);
  const alimentacao = r2((Number(v.bigMac) || 0) * pessoas * refeicoes * diarias);
  const logistica = r2(transporte + alimentacao);
  const arred = x => v.arredondar ? Math.ceil(r2(x) / v.arredondar - 1e-9) * v.arredondar : r2(x);
  const opcoes = o.opcoes.map(op => { const total = arred(op.servico + (o.incluirLogistica && temCaptacao(op) ? logistica : 0)); const sinal = r2(total * o.sinalPct / 100); return { total, sinal, saldo: r2(total - sinal) }; });
  return { corridaIda: ida, corridaVolta: volta, transporte, alimentacao, logistica, opcoes };
}

/* ---------- PDF ---------- */
const W_REG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,750,556,750,222,556,333,1000,556,556,333,1000,667,333,1000,750,611,750,750,222,222,333,333,350,556,1000,333,1000,500,333,944,750,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,552,400,549,333,333,333,576,537,333,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,549,611,556,556,556,556,500,556,500];
const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,750,556,750,278,556,500,1000,556,556,333,1000,667,333,1000,750,611,750,750,278,278,500,500,350,556,1000,333,1000,556,333,944,750,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,552,400,549,333,333,333,576,556,333,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,549,611,611,611,611,611,556,611,556];
const CP1252 = { 0x20AC: 128, 0x201A: 130, 0x192: 131, 0x201E: 132, 0x2026: 133, 0x2020: 134, 0x2021: 135, 0x2C6: 136, 0x2030: 137, 0x160: 138, 0x2039: 139, 0x152: 140, 0x17D: 142, 0x2018: 145, 0x2019: 146, 0x201C: 147, 0x201D: 148, 0x2022: 149, 0x2013: 150, 0x2014: 151, 0x2DC: 152, 0x2122: 153, 0x161: 154, 0x203A: 155, 0x153: 156, 0x17E: 158, 0x178: 159 };
const toWin = s => { const out = []; for (const ch of String(s).normalize("NFC")) { const c = ch.codePointAt(0); if (c >= 32 && c <= 126) out.push(c); else if (c >= 160 && c <= 255) out.push(c); else if (CP1252[c]) out.push(CP1252[c]); else if (c === 9 || c === 10) out.push(32); else out.push(63); } return out; };
const widthOf = (s, size, bold) => { const W = bold ? W_BOLD : W_REG; let w = 0; for (const c of toWin(s)) w += W[c - 32] || 556; return w * size / 1000; };
const pdfStr = s => "(" + toWin(s).map(c => c === 40 || c === 41 || c === 92 ? "\\" + String.fromCharCode(c) : String.fromCharCode(c)).join("") + ")";
function wrap(s, size, bold, maxW) {
  const lines = [];
  for (const para of String(s).split("\n")) {
    let cur = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const tryL = cur ? cur + " " + word : word;
      if (widthOf(tryL, size, bold) <= maxW || !cur) { cur = tryL; continue; }
      lines.push(cur); cur = word;
    }
    lines.push(cur);
  }
  return lines;
}
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map(x => x.toFixed(3)).join(" "); };

const PW = 595.28, PH = 841.89, ML = 51, MR = 544.5, CW = MR - ML, BOTTOM = 772;
const RED = "#e10600", INK = "#111111", MUT = "#6b6b6b", BOX = "#f2f2f2", DARK = "#0b0b0b";

export function pdfOrcamento(o, v, calc) {
  const pages = []; let ops = []; let y = 0;
  const newPage = () => { ops = []; pages.push(ops); };
  const rect = (x, yTop, w, h, color) => ops.push(`${hex(color)} rg ${x.toFixed(2)} ${(PH - yTop - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  const line = (x1, yy, x2, color, wdt = 0.8) => ops.push(`${hex(color)} RG ${wdt} w ${x1.toFixed(2)} ${(PH - yy).toFixed(2)} m ${x2.toFixed(2)} ${(PH - yy).toFixed(2)} l S`);
  const text = (s, x, base, size, { bold = false, color = INK, align = "left" } = {}) => {
    const w = widthOf(s, size, bold), xx = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
    ops.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${hex(color)} rg ${xx.toFixed(2)} ${(PH - base).toFixed(2)} Td ${pdfStr(s)} Tj ET`);
  };
  const ensure = h => { if (y + h > BOTTOM) { newPage(); y = 50; } };

  newPage();
  // cabeçalho preto
  rect(0, 0, PW, 58, DARK);
  text("LND PRODUÇÕES", ML, 32, 21, { bold: true, color: "#ffffff" });
  text("Produção audiovisual  •  Rio de Janeiro", ML, 44, 7.5, { color: "#cfcfcf" });
  text("ORÇAMENTO", MR, 31, 9, { bold: true, color: RED, align: "right" });

  // título
  y = 70;
  for (const l of wrap(o.projeto, 20, true, CW)) { y += 21; text(l, ML, y, 20, { bold: true }); }
  if (o.subtitulo) for (const l of wrap(o.subtitulo, 10, false, CW)) { y += 15; text(l, ML, y, 10, { color: MUT }); }
  y += 13;

  // quadro de dados
  const emissao = brDate(o.emissao) || brDate(new Date().toISOString().slice(0, 10));
  const grav = brDate(o.dataGravacao) ? brDate(o.dataGravacao) + (o.horario ? " às " + o.horario : "") : "A confirmar";
  const soEdicao = o.opcoes.every(op => op.tipo === "edicao");
  const cells = [["CONTRATANTE", o.contratante || "—"], ["DATA DE EMISSÃO", emissao], ["VALIDADE", `${o.validade} dias`],
    ...(soEdicao ? [["SERVIÇO", o.servico || "Edição de vídeo"], ["PRAZO DE ENTREGA", o.prazo || "A combinar"], ["", ""]]
      : [["SERVIÇO", o.servico || "—"], ["DATA DA GRAVAÇÃO", grav], ["LOCAL", o.local || "A confirmar"]])];
  const colX = [ML + 11, ML + 170, ML + 335], colW = [150, 155, 150];
  const rowsTxt = [0, 1].map(r => [0, 1, 2].map(cI => wrap(cells[r * 3 + cI][1], 9.5, false, colW[cI])));
  const rowH = rowsTxt.map(r => 24 + 12 * (Math.max(...r.map(x => x.length)) - 1));
  const boxH = 14 + rowH[0] + rowH[1] + 7;
  rect(ML, y, CW, boxH, BOX); rect(ML, y, 2.5, boxH, RED);
  let ry = y + 6;
  for (let r = 0; r < 2; r++) {
    for (let cI = 0; cI < 3; cI++) {
      text(cells[r * 3 + cI][0], colX[cI], ry + 9, 7, { bold: true, color: RED });
      rowsTxt[r][cI].forEach((l, k) => text(l, colX[cI], ry + 21 + k * 12, 9.5));
    }
    ry += rowH[r] + 7;
  }
  y += boxH + 14;

  const section = title => { ensure(40); y += 12; text(title, ML, y, 10.5, { bold: true }); y += 6; line(ML, y, MR, RED, 1); y += 6; };

  // opções
  section(o.opcoes.length > 1 ? "ESCOLHA A SUA OPÇÃO" : "PROPOSTA");
  // Transporte e alimentação são informação interna da LND: nunca aparecem no PDF, só entram no valor de cada opção.
  o.opcoes.forEach((op, i) => {
    const ed = temEdicao(op), regra = ed ? regraAlteracoes(v) : "";
    const bullets = [...(ed && op.videos ? [`Entrega: ${qtdVideos(op.videos)}`] : []), ...op.itens, ...(regra ? [regra] : [])];
    const bl = bullets.map(b => wrap(b, 9.5, false, CW - 50));
    const bodyH = bullets.length ? 12 + bl.reduce((a, x) => a + x.length * 13.5, 0) + 5 : 0;
    ensure(40 + bodyH + 18);
    rect(ML, y, CW, 40, DARK); rect(ML, y, 2.5, 40, RED);
    text(`OPÇÃO ${i + 1}  •  ${tipoDe(op).replace(" · ", "  •  ").toUpperCase()}`, ML + 13, y + 15, 7, { bold: true, color: RED });
    const preco = brl(calc.opcoes[i].total), pw = widthOf(preco, 15, true);
    wrap(op.titulo, 10.5, true, CW - pw - 40).slice(0, 1).forEach(l => text(l, ML + 13, y + 29, 10.5, { bold: true, color: "#ffffff" }));
    text(preco, MR - 11, y + 26, 15, { bold: true, color: "#ffffff", align: "right" });
    y += 40;
    if (bullets.length) {
      rect(ML, y, CW, bodyH, BOX);
      let by = y + 15;
      bl.forEach(ls => { text("•", ML + 19, by, 9.5); ls.forEach((l, k) => text(l, ML + 31, by + k * 13.5, 9.5)); by += ls.length * 13.5; });
      y += bodyH;
    }
    y += 18;
  });

  // condições de pagamento
  section("CONDIÇÕES DE PAGAMENTO");
  const sp = o.sinalPct, cond = sp >= 100 ? ["Pagamento integral no ato da contratação"] : sp <= 0 ? ["Pagamento integral na entrega do material"] : [`Sinal: ${sp}% no ato da contratação`, `Saldo: ${100 - sp}% na entrega do material`];
  if (v.pix) cond.push(/^pix\b/i.test(v.pix) ? v.pix : "Pix: " + v.pix);
  cond.forEach(c => { wrap(c, 9, false, CW - 20).forEach((l, k) => { ensure(14); y += 13; if (!k) text("•", ML + 5, y, 9); text(l, ML + 16, y, 9); }); });
  y += 14;

  // tabela sinal/saldo
  if (sp > 0 && sp < 100) {
    ensure(30 + 24 * o.opcoes.length);
    y += 10;
    text("OPÇÃO", ML + 4, y, 7, { bold: true, color: RED });
    text(`SINAL (${sp}%)`, ML + 354, y, 7, { bold: true, color: RED, align: "right" });
    text(`SALDO (${100 - sp}%)`, MR - 4, y, 7, { bold: true, color: RED, align: "right" });
    y += 8; line(ML, y, MR, "#d6d6d6");
    o.opcoes.forEach((op, i) => {
      y += 15;
      text(`Opção ${i + 1}`, ML + 4, y, 9, { bold: true });
      text(tipoDe(op), ML + 4 + widthOf(`Opção ${i + 1}`, 9, true) + 8, y, 8, { color: MUT });
      text(brl(calc.opcoes[i].sinal), ML + 354, y, 9, { align: "right" });
      text(brl(calc.opcoes[i].saldo), MR - 4, y, 9, { align: "right" });
      y += 7.5; line(ML, y, MR, "#d6d6d6");
    });
    y += 6;
  }

  // nota de escopo
  const nota = o.nota || (soEdicao ? NOTA_EDICAO : v.nota || NOTA_PADRAO);
  y += 10;
  wrap(nota, 8, false, CW).forEach(l => { ensure(12); y += 10; text(l, ML, y, 8, { color: MUT }); });

  // rodapé em todas as páginas
  const tot = pages.length;
  pages.forEach((pg, i) => { ops = pg;
    text("LND PRODUÇÕES  •  Sua marca precisa aparecer. A gente produz.", ML, 812, 7, { color: MUT });
    text(`Pág. ${i + 1}${tot > 1 ? " de " + tot : ""}`, MR, 812, 7, { color: MUT, align: "right" });
  });

  // monta o arquivo
  const objs = [];
  const add = s => { objs.push(s); return objs.length; };
  const fontR = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const fontB = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const pagesId = objs.length + 1; objs.push(null);
  const kids = [];
  for (const pg of pages) {
    const data = zlib.deflateSync(Buffer.from(pg.join("\n"), "latin1"));
    const cs = add({ dict: `<< /Length ${data.length} /Filter /FlateDecode >>`, data });
    kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${fontR} 0 R /F2 ${fontB} 0 R >> >> /Contents ${cs} 0 R >>`));
  }
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + " 0 R").join(" ")}] /Count ${kids.length} >>`;
  const info = add(`<< /Title ${pdfStr("Orçamento - " + o.projeto)} /Author ${pdfStr("LND Produções")} /Producer ${pdfStr("Sistema LND")} >>`);
  const catalog = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  const chunks = [Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "latin1")]; let pos = chunks[0].length; const xref = [];
  objs.forEach((ob, i) => {
    xref.push(pos);
    const parts = typeof ob === "string" ? [Buffer.from(`${i + 1} 0 obj\n${ob}\nendobj\n`, "latin1")]
      : [Buffer.from(`${i + 1} 0 obj\n${ob.dict}\nstream\n`, "latin1"), ob.data, Buffer.from("\nendstream\nendobj\n", "latin1")];
    for (const p of parts) { chunks.push(p); pos += p.length; }
  });
  const xs = pos;
  let tail = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + xref.map(p => String(p).padStart(10, "0") + " 00000 n \n").join("");
  tail += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xs}\n%%EOF\n`;
  chunks.push(Buffer.from(tail, "latin1"));
  return Buffer.concat(chunks);
}

export const nomeArquivo = o => "Orcamento_" + String(o.projeto || "LND").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 60) + ".pdf";

/* ---------- rota (Google Maps Routes API, opcional) ---------- */
export async function rotaGoogle(key, origem, destino) {
  const call = async (a, b) => {
    const r = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
      method: "POST",
      headers: { "content-type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": "routes.distanceMeters,routes.duration" },
      body: JSON.stringify({ origin: { address: a }, destination: { address: b }, travelMode: "DRIVE", routingPreference: "TRAFFIC_UNAWARE", languageCode: "pt-BR", regionCode: "BR", units: "METRIC" }),
      signal: AbortSignal.timeout(12000),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j?.error?.message || "Erro " + r.status);
    const rt = j.routes?.[0];
    if (!rt) return null;
    return { km: Math.round((rt.distanceMeters || 0) / 100) / 10, min: Math.round(parseInt(String(rt.duration || "0"), 10) / 60) };
  };
  const [ida, volta] = await Promise.all([call(origem, destino), call(destino, origem)]);
  return { ida, volta };
}

/* ---------- rota (OpenRouteService: grátis, chave em openrouteservice.org) ----------
   Acha o endereço de saída e o da gravação (geocode, só no Brasil, com preferência pelo Rio) e calcula km e minutos de carro. */
// Endereços novos da HeiGIT (api.openrouteservice.org foi desligado em nov/2026): rotas em /openrouteservice/v2, busca de endereço em /pelias/v1
const HEIGIT = "https://api.heigit.org";
export class RotaErro extends Error { constructor(tipo, msg) { super(msg); this.tipo = tipo; } }
async function orsJson(url, opts, quem) {
  let r;
  try { r = await fetch(url, { ...opts, signal: AbortSignal.timeout(12000) }); } catch { throw new RotaErro("servico", "O OpenRouteService não respondeu agora."); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 || r.status === 403) throw new RotaErro("chave", "A chave do OpenRouteService (ORS_API_KEY) foi recusada.");
  if (r.status === 429) throw new RotaErro("limite", "O limite diário grátis do OpenRouteService acabou. Tente amanhã ou digite os km e minutos.");
  if (r.status === 404 && quem === "rota") throw new RotaErro("rota", "Não achei um caminho de carro entre os dois endereços.");
  if (!r.ok) { const m = j?.error?.message || j?.error || ""; if (quem === "rota" && /route|point|routable/i.test(String(m))) throw new RotaErro("rota", "Não achei um caminho de carro entre os dois endereços."); throw new RotaErro("servico", "O OpenRouteService deu erro " + r.status + "."); }
  return j;
}
export async function geocodeOrs(key, texto, quem) {
  const q = new URLSearchParams({ api_key: key, text: texto, "boundary.country": "BR", "focus.point.lat": "-22.91", "focus.point.lon": "-43.21", size: "1" });
  const j = await orsJson(`${HEIGIT}/pelias/v1/search?${q}`, { headers: { accept: "application/json", Authorization: key } }, "geo");
  const f = j.features?.[0];
  if (!f?.geometry?.coordinates) throw new RotaErro("endereco", `Não achei o endereço ${quem}. Escreva com rua, número, bairro e cidade.`);
  return { coord: f.geometry.coordinates.slice(0, 2), nome: String(f.properties?.label || "").slice(0, 200) };
}
async function trechoOrs(key, a, b) {
  const j = await orsJson(`${HEIGIT}/openrouteservice/v2/directions/driving-car`, { method: "POST", headers: { Authorization: key, "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({ coordinates: [a, b] }) }, "rota");
  const s = j.routes?.[0]?.summary;
  if (!s) throw new RotaErro("rota", "Não achei um caminho de carro entre os dois endereços.");
  return { km: Math.round((s.distance || 0) / 100) / 10, min: Math.round((s.duration || 0) / 60) };
}
export async function rotaOrs(key, origem, destino) {
  const [o, d] = await Promise.all([geocodeOrs(key, origem, "de saída (em Valores)"), geocodeOrs(key, destino, "da gravação")]);
  const [ida, volta] = await Promise.all([trechoOrs(key, o.coord, d.coord), trechoOrs(key, d.coord, o.coord)]);
  return { ida, volta, achado: { origem: o.nome, destino: d.nome }, fonte: "openrouteservice" };
}

// Ferramentas de PDF usadas também pelos contratos (../lib/contrato.mjs)
export const PDF = { widthOf, wrap, pdfStr, hex, PW, PH };
