// Linguagem por rede social: um conteúdo nasce uma vez e cada rede recebe o seu texto, aprovado antes de publicar.
// O guia da LND é o documento oficial (docs/linguagem-por-rede-lnd.md, copiado abaixo). Cada cliente pode ter o próprio guia
// no cadastro (campo "Guia de linguagem por rede"); sem guia, vale o padrão de formato por rede com o tom e os dados do cadastro.
// As travas rodam no servidor sempre: na geração, na aprovação e antes de agendar. Nada sai com trava aberta.

export const WA_LND = "21970131471";
export const WA_LND_FMT = "(21) 97013-1471";
export const SITE_LND = "producoeslnd.com.br";

// Ordem das colunas na tela de aprovação
export const ORDEM = ["instagram", "tiktok", "youtube", "threads", "facebook", "linkedin", "pinterest", "googlebusiness", "twitter"];
export const NOME = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube Shorts", threads: "Threads", facebook: "Facebook", linkedin: "LinkedIn", pinterest: "Pinterest", googlebusiness: "Google Meu Negócio", twitter: "X" };
// tags: [mínimo, máximo] de hashtags · max: limite de caracteres do texto · titulo: limite do título (quando a rede tem)
export const REDES = {
  instagram: { tags: [5, 8], max: 2200 },
  tiktok: { tags: [3, 5], max: 2200 },
  youtube: { tags: [0, 5], max: 4500, titulo: 60, tituloMax: 100 },
  threads: { tags: [0, 1], max: 500 },
  facebook: { tags: [2, 4], max: 5000 },
  linkedin: { tags: [3, 5], max: 3000 },
  pinterest: { tags: [0, 5], max: 500, titulo: 100, tituloMax: 100 },
  googlebusiness: { tags: [0, 0], max: 1500 },
  twitter: { tags: [0, 2], max: 280 },
};
// Redes que só saem quando o tema pede (a IA decide e a pessoa pode mudar na aprovação)
export const OPCIONAIS = ["linkedin", "googlebusiness"];

// Documento oficial da LND (Léo, 23/12/2026). Referência permanente: toda legenda e texto da LND segue este guia.
export const GUIA_LND = `# Linguagem da LND por rede social

Documento oficial de tom, formato e regras de texto da LND Produções em cada rede onde a empresa está presente. Serve para o sistema adaptar o mesmo conteúdo para cada rede sem perder a identidade.

## Identidade que nunca muda (todas as redes)

- Marca: LND Produções, Madureira, Rio de Janeiro. Agência de marketing, produção de vídeo e gestão de redes sociais para empresas que precisam aparecer com constância.
- Conceito: "a ovelha negra do audiovisual" / "fuja do padrão". Premium, estratégica, seletiva, anti-commodity. Frases-assinatura: "Vídeo não é commodity", "vídeo ruim é caro".
- Público: dono de empresa (varejo, restaurante, imobiliária, academia), nunca videomaker.
- Visual: Sistema REC 3.0 — preto, vermelho vivo (#FB0101), branco bold, ponto REC, cantos de viewfinder, logo original sem alteração.
- Contato oficial único: WhatsApp (21) 97013-1471. Site: producoeslnd.com.br. Todo conteúdo aponta para o site ou para o WhatsApp.
- Nunca inventar preço, prazo, resultado ou fato. Preços só do catálogo oficial. Nunca prometer venda/resultado. Nunca criticar concorrente pelo nome.
- Voz base: direta, opinativa, carioca leve quando cabe (tá, pra, tu, a gente), sem formalidade de agência ("prezado", "estamos à disposição", "soluções completas" são proibidos). Nunca usar a palavra "produto" para os serviços da LND — sempre "serviços".

---

## 1. Instagram — @lndproducoes.rj

- Papel: vitrine principal e prova de constância. É onde o dono de empresa decide se a LND é séria.
- Tom: opinativo e direto, gancho forte na primeira linha, papo de igual pra igual com o dono.
- Formatos: Reel 9:16 (gancho nos 3 primeiros segundos, legenda queimada), carrossel 4:5 (capa com promessa, último slide com CTA), foto 4:5.
- Legenda: primeira linha = gancho (nunca começar com "Hoje vamos falar de..."). Corpo curto, quebras de linha, 1 ideia por parágrafo. CTA no fim: palavra-chave no direct ou link na bio. Hashtags: 5 a 8, nicho + local (ex.: #VideoParaEmpresas #MarketingRJ #ProdutoraRJ #OvelhaNegra #FujaDoPadrão).
- Stories: bastidor, enquete, caixinha, repost do feed com comentário curto. Linguagem solta, bastidor real.
- Direct/comentários: atendimento da Gabi (Gabriela), leve, consultiva, 2 a 4 blocos curtos, no máximo 1 emoji, sempre termina com uma pergunta. Regras completas no prompt da Gabi.
- Evitar: texto longo sem quebra, hashtag genérica (#marketing #sucesso), promessa de resultado, preço na legenda sem contexto.

## 2. TikTok — @lndproducoes.rj

- Papel: descoberta e alcance frio. Quem nunca ouviu falar da LND encontra aqui.
- Tom: o mais solto de todos. Conversa de rua, humor leve, opinião sem filtro, trend adaptada ao nicho de empresa (nunca dancinha vazia).
- Formato: vídeo vertical 9:16, gancho falado nos 2 primeiros segundos, legenda na tela, ritmo rápido, corte seco.
- Legenda do post: 1 frase curta + CTA de comentário (pergunta ou palavra-chave). Hashtags: 3 a 5, incluindo #fyp só se fizer sentido com o tema, preferir nicho (#donoDeLoja #marketingParaEmpresas #rj).
- Evitar: reaproveitar o Reel do Instagram com marca d'água, texto institucional, vídeo lento.

## 3. YouTube — @lndproducoes

- Papel: autoridade e busca. Conteúdo que continua sendo encontrado meses depois.
- Tom: professor direto, sem enrolação. Título promete, vídeo entrega.
- Formatos: Shorts 9:16 (mesmo vídeo do Reel/TikTok, título próprio), vídeo longo 16:9 quando houver tema denso (bastidor, estudo de caso, opinião).
- Título: palavra-chave + benefício/curiosidade (ex.: "Produtora de vídeo no RJ: quanto custa aparecer toda semana?"). Máximo ~60 caracteres úteis.
- Descrição: 2 linhas de resumo + site + WhatsApp oficial + capítulos quando longo. Tags de nicho e local.
- Thumbnail: rosto ou ovelha negra, 3 palavras grandes no máximo, preto/vermelho/branco REC 3.0.
- Evitar: título clickbait que o vídeo não entrega, descrição vazia.

## 4. Threads — @lndproducoes.rj

- Papel: opinião rápida e conversa. É o "pensamento do dia" da ovelha negra.
- Tom: frase curta, opinativa, provocativa sem ser ofensiva. Como um post de quem entende do assunto e fala sem rodeio.
- Formato: texto até 500 caracteres. Uma ideia por post. Pode acompanhar o carrossel/vídeo do dia em versão resumida.
- Estrutura que funciona: afirmação forte → 1 linha de explicação → pergunta ou CTA leve.
- Hashtags: no máximo 1, ou nenhuma. Link só quando o post pede ação.
- Evitar: copiar a legenda inteira do Instagram, texto corporativo, thread longa sem necessidade.

## 5. Facebook — Página LND Produções

- Papel: credibilidade local e público 35+. Dono de empresa mais velho ainda decide pelo Facebook.
- Tom: um grau mais sério que o Instagram, mas ainda direto e humano. Sem gíria pesada.
- Formato: mesmo vídeo/carrossel do Instagram, legenda adaptada: primeira linha clara, corpo um pouco mais explicado, CTA com WhatsApp oficial e site escritos por extenso (link clicável no texto).
- Hashtags: 2 a 4 no máximo.
- Evitar: só repostar automático sem adaptar o texto, linguagem de TikTok.

## 6. LinkedIn — perfil LND Produções + página da empresa

- Papel: autoridade B2B e contratação. Aqui quem lê é empresário, gestor e candidato a vaga.
- Tom: profissional e opinativo. Pode ser firme e direto, nunca informal demais. Primeira pessoa do plural ou da empresa.
- Formato: texto com quebras de linha, gancho de opinião na primeira linha, desenvolvimento em tópicos curtos, fechamento com reflexão ou pergunta. Vídeo nativo quando houver.
- Temas: gestão de marca, constância, bastidor de produção, vagas, cases sem expor cliente.
- Hashtags: 3 a 5 profissionais (#MarketingDigital #ProducaoAudiovisual #RioDeJaneiro #GestaoDeMarcas).
- Evitar: gíria carioca, emoji em excesso (no máximo 1), preço, promessa de resultado.

## 7. Pinterest — @lndprodues

- Papel: busca visual de longo prazo. Pin bem feito traz visita por meses.
- Tom: descritivo e útil, pensando no que a pessoa pesquisou ("ideias de vídeo para loja", "marketing para restaurante").
- Formato: imagem vertical 2:3 (1000×1500), título com palavra-chave, descrição de 2 a 3 frases com palavra-chave + site. Boards temáticos (Reels para empresas, Dicas de marketing em vídeo, Bastidores, Clientes e depoimentos).
- Regra: todo pin aponta para producoeslnd.com.br. Post do Instagram entra automático no board "Instagram | LND Produções" e é salvo também no board temático.
- Evitar: imagem horizontal, título só com slogan sem palavra-chave, pin sem link.

## 8. Google Meu Negócio (Perfil da Empresa)

- Papel: quem pesquisa "produtora de vídeo perto de mim" no Rio. Decisão local e rápida.
- Tom: claro, direto e confiável. Informação primeiro, opinião depois.
- Formato: post curto (novidade, oferta de serviço, bastidor) com foto/vídeo, botão para site ou WhatsApp oficial. Horários sempre atualizados, incluindo feriados.
- Descrição da empresa: o que faz, para quem, onde (Madureira, Rio de Janeiro), sem exagero.
- Avaliações: responder todas, agradecendo pelo nome, sem discutir em público. Problema se resolve no WhatsApp oficial.
- Evitar: horário desatualizado, telefone diferente do oficial, texto de rede social copiado.

## 9. X (antigo Twitter) — @lndproducoes

- Papel: opinião rápida e conversa com quem acompanha mercado, marketing e empreendedorismo.
- Tom: frase curta e opinativa, a ovelha negra falando sem rodeio. Uma ideia só por post.
- Formato: até 280 caracteres. Gancho na primeira linha. Pode acompanhar a imagem ou o vídeo do dia.
- Hashtags: no máximo 2, ou nenhuma. Link só quando o post pede ação (site ou WhatsApp oficial).
- Evitar: copiar a legenda do Instagram (nem a primeira linha), thread longa, texto institucional.

---

## Busca social local (vale para todas as redes)

As pessoas pesquisam no Instagram, no TikTok, no YouTube e no Google como num buscador. Todo conteúdo nasce com um termo de busca e um lugar:

- Pauta: cada pauta tem o termo que o cliente digitaria + bairro ou cidade (ex.: "loja de móveis planejados no Rio", "produtora de vídeo em Madureira").
- Vídeo: o termo e o lugar são falados nos primeiros segundos e aparecem escritos na tela.
- Legenda: o termo e o lugar entram no texto de forma natural, para a legenda ser encontrada na busca (Instagram, TikTok, YouTube, Pinterest e Google Meu Negócio). Nada de lista de palavras-chave solta.

---

## Regra de adaptação (vale para o sistema)

Um conteúdo nasce uma vez (vídeo, carrossel ou foto) e é adaptado, nunca copiado igual:

1. Instagram recebe a versão completa.
2. TikTok e YouTube Shorts recebem o mesmo vídeo com legenda/título próprios.
3. Threads recebe a versão curta opinativa (até 500 caracteres).
4. Facebook recebe a versão explicada com links por extenso.
5. LinkedIn recebe a versão profissional quando o tema é gestão/autoridade/vaga.
6. Pinterest recebe a imagem vertical com título de busca e link para o site.
7. Google Meu Negócio recebe post curto quando há novidade, serviço ou data especial.
8. X recebe a opinião rápida, até 280 caracteres, uma ideia, gancho na primeira linha, nunca cópia do Instagram.

Em todas: termo de busca + bairro/cidade no texto, identidade ovelha negra, REC 3.0, WhatsApp oficial (21) 97013-1471, site producoeslnd.com.br, nenhum preço fora do catálogo, nenhuma promessa de resultado.`;

// Guia de formato para clientes que ainda não têm guia próprio. O tom, a chamada, as hashtags e o que evitar vêm do cadastro.
export const GUIA_PADRAO = `# Linguagem por rede (padrão LND para clientes)

Regra de adaptação: um conteúdo nasce uma vez e é adaptado, nunca copiado igual. Cada rede recebe um texto próprio, no tom da marca do cliente.

- Instagram: versão completa. Primeira linha = gancho (nunca "Hoje vamos falar de..."). Corpo curto com quebras de linha, uma ideia por parágrafo. CTA no fim (palavra-chave no direct ou link na bio). 5 a 8 hashtags de nicho + local, nada genérico (#marketing #sucesso).
- TikTok: o mais solto. 1 frase curta + CTA de comentário (pergunta ou palavra-chave). 3 a 5 hashtags de nicho.
- YouTube Shorts: título próprio com palavra-chave + benefício ou curiosidade, até 60 caracteres, sem clickbait que o vídeo não entrega. Descrição com 2 linhas de resumo + site + WhatsApp do cadastro.
- Threads: versão curta e opinativa, até 500 caracteres, uma ideia só (afirmação forte, 1 linha de explicação, pergunta ou CTA leve). No máximo 1 hashtag.
- Facebook: um grau mais sério que o Instagram, primeira linha clara, corpo um pouco mais explicado, CTA com WhatsApp e site escritos por extenso. 2 a 4 hashtags.
- LinkedIn: só quando o tema for gestão, autoridade, bastidor de empresa ou vaga. Tom profissional, sem gíria, no máximo 1 emoji, gancho de opinião, tópicos curtos, fecha com reflexão ou pergunta. 3 a 5 hashtags profissionais.
- Pinterest: título com palavra-chave do que a pessoa pesquisa, descrição de 2 a 3 frases com palavra-chave. O link do pin é colocado pelo sistema.
- Google Meu Negócio: só quando houver novidade, serviço ou data especial. Post curto, claro e confiável, informação primeiro, sem hashtags, com botão para o site ou o WhatsApp.
- X: opinião rápida, até 280 caracteres, uma ideia só, gancho na primeira linha, no máximo 2 hashtags. Nunca a legenda do Instagram copiada (nem a primeira linha).
- Busca social local: todo conteúdo tem um termo de busca + bairro ou cidade do cliente (ex.: "loja de móveis planejados no Rio"), falado nos primeiros segundos do vídeo, escrito na tela e presente na legenda de forma natural.

Em todas: nunca inventar preço, prazo, resultado ou fato; nunca prometer venda ou resultado; nunca criticar concorrente pelo nome; telefone só o do cadastro.`;

const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const soDig = s => String(s || "").replace(/\D/g, "");
// Telefone do cadastro só com DDD + número (tira o 55 do Brasil)
export function foneDig(v) { let d = soDig(v); if (d.length >= 12 && d.startsWith("55")) d = d.slice(2); return d.length === 10 || d.length === 11 ? d : ""; }
export function foneFmt(d) { return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : ""; }
const hostOf = u => { try { return new URL(/^https?:\/\//i.test(u) ? u : "https://" + u).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };

// Busca social local: termos de lugar que contam como "bairro/cidade" no texto
export const LOCAIS_LND = ["Madureira", "Rio de Janeiro", "Rio", "RJ", "Zona Norte", "carioca"];
export function locaisDe(cidade) {
  const partes = String(cidade || "").split(/[,;/|–—-]+|\s+e\s+/).map(t => t.trim()).filter(t => t.length >= 2 && t.length <= 40);
  const out = new Set(partes);
  if (partes.some(t => /^rio de janeiro$|^rio$|\bRJ\b/i.test(t))) ["Rio de Janeiro", "Rio", "RJ", "carioca"].forEach(t => out.add(t));
  return [...out];
}
const temLocal = (txt, locais) => { const t = norm(txt); return locais.some(l => new RegExp("(^|[^a-z0-9])" + norm(l).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z0-9]|$)").test(t)); };
const BUSCA_LOCAL = ["instagram", "tiktok", "youtube", "pinterest", "googlebusiness"];

// Contexto do cliente para o guia e as travas. lnd: é a própria LND (guia oficial e regras fixas).
// precos: valores do catálogo oficial (R$) que podem aparecer no texto.
export function contexto(cl, { lnd, precos = [], siteLnd = "https://" + SITE_LND + "/" } = {}) {
  const i = cl?.info || {};
  const wa = lnd ? WA_LND : foneDig(i.telefone);
  const site = lnd ? siteLnd : (i.site ? (/^https?:\/\//i.test(i.site) ? i.site : "https://" + i.site) : "");
  const ig = String(i.instagram || "").trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/[/?#].*$/, "");
  const hosts = new Set([hostOf(site), "wa.me", "api.whatsapp.com", "whatsapp.com", "instagram.com", "linktr.ee"].filter(Boolean));
  return {
    lnd: !!lnd, nome: cl?.name || "", wa, waFmt: foneFmt(wa), waLink: wa ? "https://wa.me/55" + wa : "", site, siteTxt: site.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    instagram: lnd ? "lndproducoes.rj" : ig, hosts, precos: precos.map(Number).filter(n => n > 0),
    guia: lnd ? (String(i.linguagem || "").trim() || GUIA_LND) : (String(i.linguagem || "").trim() || GUIA_PADRAO),
    guiaProprio: !!String(i.linguagem || "").trim(),
    locais: locaisDe(lnd ? LOCAIS_LND.join(", ") : i.cidade),
  };
}

// Quais redes ganham versão neste post: as conectadas, menos as que não aceitam esse tipo de mídia.
// kind: "video" | "image" | "carousel". Google Meu Negócio entra sempre na LND (vira texto para copiar se não estiver conectado).
export function redesDoPost(conectadas, kind, { lnd } = {}) {
  const set = new Set((conectadas || []).filter(r => REDES[r]));
  if (lnd) set.add("googlebusiness");
  const fora = [];
  for (const r of [...set]) {
    if (kind === "carousel" && !["instagram", "facebook", "threads", "linkedin", "twitter", "googlebusiness"].includes(r)) { set.delete(r); fora.push([r, "não aceita carrossel"]); }
    else if (kind === "image" && r === "youtube") { set.delete(r); fora.push([r, "só aceita vídeo"]); }
  }
  return { redes: ORDEM.filter(r => set.has(r)), fora };
}

const SPEC = {
  instagram: '{"texto": "legenda completa"}',
  tiktok: '{"texto": "1 frase curta + CTA de comentário + hashtags"}',
  youtube: '{"titulo": "título com palavra-chave, até 60 caracteres", "texto": "descrição: 2 linhas de resumo + site + WhatsApp"}',
  threads: '{"texto": "versão curta opinativa, até 500 caracteres"}',
  facebook: '{"texto": "versão explicada, com site e WhatsApp por extenso"}',
  linkedin: '{"usar": true ou false, "motivo": "por que sai ou não sai no LinkedIn", "texto": "versão profissional"}',
  pinterest: '{"titulo": "título com palavra-chave de busca", "texto": "descrição de 2 a 3 frases com palavra-chave", "board": "nome exato de uma das pastas listadas, a do tema"}',
  googlebusiness: '{"usar": true ou false, "motivo": "por que sai ou não sai (só novidade, serviço ou data especial)", "texto": "post curto, sem hashtags", "botao": "site" ou "whatsapp"}',
  twitter: '{"texto": "opinião rápida, 1 ideia, gancho na 1ª linha, até 280 caracteres, no máximo 2 hashtags, nunca cópia do Instagram"}',
};

// Prompt único: a IA devolve JSON com uma versão por rede.
export function prompt(ctx, { caption, kind, redes, hint, boards = [], extra = "" }) {
  const k = kind === "video" ? "vídeo vertical" : kind === "carousel" ? "carrossel de fotos" : "foto";
  const contato = [ctx.waFmt && `WhatsApp oficial: ${ctx.waFmt} (link ${ctx.waLink})`, ctx.site && `Site: ${ctx.siteTxt} (link ${ctx.site})`, ctx.instagram && `Instagram: @${ctx.instagram}`].filter(Boolean).join("\n");
  const precos = ctx.precos.length ? `Preços do catálogo oficial (os únicos que podem aparecer, e só se o conteúdo já falar de preço): ${[...new Set(ctx.precos)].map(n => "R$ " + n.toLocaleString("pt-BR")).join(", ")}.` : "Não cite preço nenhum.";
  const regrasLnd = ctx.lnd ? `
REGRAS DA LND QUE O SISTEMA TRAVA (não adianta tentar contornar)
- Identidade: a ovelha negra do audiovisual, "fuja do padrão", premium e anti-commodity. Voz direta e opinativa, carioca leve quando cabe (tá, pra, a gente), menos no LinkedIn.
- WhatsApp oficial único: ${WA_LND_FMT}. Site: ${SITE_LND}. Nenhum outro número ou link.
- Proibido: "prezado", "estamos à disposição", "soluções completas" e a palavra "produto" para os serviços da LND (sempre "serviços").
- Público é dono de empresa (varejo, restaurante, imobiliária, academia), nunca videomaker.
- Nunca criticar concorrente pelo nome.` : "";
  return `Você é o social media sênior da LND Produções e vai adaptar UM conteúdo de ${ctx.nome} para cada rede social, seguindo o guia de linguagem abaixo à risca.

GUIA DE LINGUAGEM POR REDE (${ctx.lnd ? "documento oficial da LND" : ctx.guiaProprio ? "guia do cliente" : "padrão de formato"})
${ctx.guia}
${regrasLnd}
${extra ? "\nSOBRE A MARCA (cadastro)\n" + extra + "\n" : ""}
CONTATO OFICIAL (use exatamente estes, nunca outro)
${contato || "Sem telefone nem site no cadastro: não escreva telefone nem link."}

${precos}
Nunca invente prazo, número, resultado ou fato que não esteja no conteúdo. Nunca prometa venda nem resultado.

O CONTEÚDO (${k})
Legenda base aprovada (é a fonte dos fatos; não acrescente fatos novos):
"""
${String(caption || "").slice(0, 2200)}
"""
${hint ? "Assunto/orientação: " + hint + "\n" : ""}${redes.includes("pinterest") && boards.length ? "Pastas do Pinterest que existem hoje: " + boards.join(" | ") + "\n" : ""}
TAREFA
Escreva uma versão para cada uma destas redes: ${redes.join(", ")}.
Cada versão tem que ser escrita para a rede, nunca a mesma frase copiada em duas redes. O Instagram recebe a versão completa.${redes.includes("twitter") ? "\nO X recebe uma opinião rápida de até 280 caracteres, com gancho próprio: não pode repetir a primeira linha nem trechos da legenda do Instagram." : ""}
${ctx.locais?.length ? `Busca social local: no Instagram, TikTok, YouTube, Pinterest e Google Meu Negócio, o texto traz de forma natural o termo que o cliente pesquisaria + o lugar (${ctx.locais.slice(0, 5).join(", ")}). Ex.: "loja de móveis planejados no Rio". Nada de lista de palavras-chave solta.` : ""}
Respeite o número de hashtags de cada rede: ${redes.map(r => `${NOME[r]} ${REDES[r].tags[0] === REDES[r].tags[1] ? REDES[r].tags[0] : REDES[r].tags[0] + " a " + REDES[r].tags[1]}`).join("; ")}.

FORMATO DA RESPOSTA
Devolva APENAS um JSON válido, sem texto antes ou depois, neste formato:
{
${redes.map(r => `  "${r}": ${SPEC[r]}`).join(",\n")}
}`;
}

// Lê o JSON da IA (tolera texto em volta)
export function ler(text, redes) {
  const t = String(text || ""), a = t.indexOf("{"), b = t.lastIndexOf("}");
  let j; try { j = JSON.parse(a >= 0 && b > a ? t.slice(a, b + 1) : t); } catch { return null; }
  const out = {};
  for (const r of redes) {
    const v = j?.[r]; if (!v || typeof v !== "object") continue;
    const o = { texto: String(v.texto || v.legenda || v.descricao || "").trim() };
    if (REDES[r].titulo) o.titulo = String(v.titulo || "").trim();
    if (r === "pinterest" && v.board) o.board = String(v.board).trim().slice(0, 80);
    if (OPCIONAIS.includes(r)) { o.usar = v.usar !== false; o.motivo = String(v.motivo || "").trim().slice(0, 200); }
    if (r === "googlebusiness") o.botao = v.botao === "whatsapp" ? "whatsapp" : "site";
    out[r] = o;
  }
  return out;
}

const TAG_RE = /#[\p{L}\p{N}_]+/gu;
const tagsOf = t => String(t || "").match(TAG_RE) || [];
// Mantém só as primeiras n hashtags (tira as de sobra do fim para o começo)
function cortaTags(t, n) {
  let k = 0;
  return String(t || "").replace(TAG_RE, m => (++k <= n ? m : "")).replace(/[ \t]+\n/g, "\n").replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}
function cortaEm(t, max) {
  t = String(t || "").trim(); if (t.length <= max) return t;
  const cut = t.slice(0, max - 1); let end = 0;
  for (const m of cut.matchAll(/[.!?…](?=\s)|\n/g)) end = m.index + 1;
  if (end >= max * 0.5) return cut.slice(0, end).trim();
  const sp = cut.search(/\s\S*$/);
  return (sp > 0 ? cut.slice(0, sp) : cut).replace(/[\uD800-\uDBFF]$/, "").replace(/[\s,;:–—-]+$/, "") + "…";
}
const EMOJI = /\p{Extended_Pictographic}/gu;
const PROMESSA_FORTE = /\b(garant(o|imos|ido|ida|idos|idas)\b|garantia de (resultado|venda)|resultado garantido|venda garantida|vende(r)? com certeza|100% (de )?(resultado|sucesso)|sucesso garantido)/i;
const PROMESSA = /\b(vai vender|v[aã]o vender|vende(r)? mais|venda mais|aument(e|ar|a) (as |suas |sua )?(vendas|faturamento)|dobr(e|ar|a) (as |suas )?(vendas|clientes)|tripli?c(ar|a|e)|explodir (as |suas )?vendas|mais clientes em \d+)/i;
const PRAZO = /\b(em|at[eé]) \d+ ?(dias?( [uú]teis)?|horas?|h)\b|\b\d+ ?h\b|\bentrega (em|no mesmo)/i;
const PROIBIDAS_LND = [["prezado", /\bprezad[oa]s?\b/i], ["estamos à disposição", /\bestamos (a|à) (sua |inteira )?disposi[cç][aã]o\b/i], ["soluções completas", /\bsolu[cç](ã|a)o(es|ões)? complet[ao]s?\b/i]];
const GIRIA = /\b(t[aá]|pra|pro|tu|mano|galera|bora|tipo assim|top demais|brabo|sinistro|mó|parada)\b/i;
const URL_RE = /\b((?:https?:\/\/)?(?:www\.)?[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:com|br|net|org|me|ly|io|app|link|site|co)(?:\.br)?(?:\/[^\s)]*)?)/gi;
const FONE_RE = /(?:\+?55[\s.-]?)?\(?\b\d{2}\)?[\s.-]?9?[\s.]?\d{4}[\s.-]?\d{4}\b/g;
const PRECO_RE = /R\$\s?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+(?:,\d{2})?)(\s?(mil|k)\b)?/gi;
const valorBR = (s, mil) => { const n = Number(String(s).replace(/\./g, "").replace(",", ".")); return mil ? n * 1000 : n; };

// Trava uma versão. Devolve { v (corrigida), alertas: [{nivel: "bloqueia"|"aviso"|"ajuste", msg}] }.
// "ajuste": o sistema corrigiu sozinho e avisa. "bloqueia": não deixa aprovar até alguém editar. "aviso": confere antes de aprovar.
export function travar(r, v0, ctx) {
  const v = { ...v0, texto: String(v0?.texto || "").replace(/\r/g, "").trim() }, A = [];
  const R = REDES[r] || { tags: [0, 30], max: 2200 };
  const add = (nivel, msg) => A.push({ nivel, msg });
  if (v.titulo != null) v.titulo = String(v.titulo || "").replace(/\s+/g, " ").trim();
  if (OPCIONAIS.includes(r) && v.usar === false) return { v, alertas: [] }; // não vai sair nessa rede: nada para travar
  const campos = () => [v.texto, v.titulo || ""].join("\n");

  // 1) Telefone: só o oficial. Outro número vira o oficial (ou trava, se o cliente não tem telefone no cadastro).
  for (const k of ["texto", "titulo"]) {
    if (!v[k]) continue;
    v[k] = v[k].replace(FONE_RE, m => {
      const d = foneDig(m); if (!d || d === ctx.wa) return m;
      if (ctx.wa) { add("ajuste", `Troquei o telefone ${m.trim()} pelo WhatsApp oficial ${ctx.waFmt}.`); return ctx.waFmt; }
      add("bloqueia", `Telefone ${m.trim()} não é o do cadastro. Tire do texto.`); return m;
    });
    v[k] = v[k].replace(/(https?:\/\/)?(wa\.me\/|api\.whatsapp\.com\/send\?phone=)\+?(\d{10,13})/gi, (m, _a, _b, n) => {
      const d = foneDig(n); if (d === ctx.wa) return m;
      if (ctx.wa) { add("ajuste", "Troquei um link de WhatsApp que não era o oficial."); return ctx.waLink; }
      add("bloqueia", "Link de WhatsApp que não é o do cadastro. Tire do texto."); return m;
    });
  }
  // 2) Links: só do site, WhatsApp e Instagram oficiais
  for (const m of campos().matchAll(URL_RE)) {
    const h = hostOf(m[1]); if (!h || /^\d/.test(h)) continue;
    const ok = [...ctx.hosts].some(x => h === x || h.endsWith("." + x));
    if (!ok) add("bloqueia", `Link de fora (${h}). Só pode ${[ctx.siteTxt, "WhatsApp oficial"].filter(Boolean).join(" e ")}.`);
  }
  // 3) Preço: só valores do catálogo oficial
  for (const m of campos().matchAll(PRECO_RE)) {
    const n = valorBR(m[1], m[3]);
    if (!ctx.precos.some(p => Math.abs(p - n) < 0.5)) add("bloqueia", `Preço ${m[0].trim()} não está no catálogo oficial. Tire ou troque pelo valor do catálogo.`);
  }
  if (/\b(gr[aá]tis|de gra[cç]a|\d+ ?% (de )?desconto|desconto de \d)/i.test(campos())) add("aviso", "Fala de grátis ou desconto: confira se a oferta existe de verdade.");
  // 4) Promessa de resultado
  if (PROMESSA_FORTE.test(campos())) add("bloqueia", "Promete resultado ou venda (\"garantido\"). Tire a promessa.");
  else if (PROMESSA.test(campos())) add("aviso", "Pode soar como promessa de venda. Confira antes de aprovar.");
  if (PRAZO.test(campos())) add("aviso", "Cita prazo: confira se é o prazo oficial.");
  // 5) Palavras proibidas da LND
  if (ctx.lnd) {
    for (const [nome, re] of PROIBIDAS_LND) if (re.test(campos())) add("bloqueia", `Palavra proibida na LND: "${nome}".`);
    for (const k of ["texto", "titulo"]) {
      if (!v[k]) continue;
      v[k] = v[k].replace(/\b(nossos|nosso|os|o|um|seus|seu)( )(produtos?)\b(?! de )/gi, (m, a, sp, p) => { add("ajuste", `Troquei "${m}" por "${a} ${p.toLowerCase().endsWith("s") ? "serviços" : "serviço"}" (na LND é sempre "serviços").`); return a + sp + (p.toLowerCase().endsWith("s") ? "serviços" : "serviço"); })
        .replace(/\bprodutos? (da|de) LND\b/gi, m => { add("ajuste", `Troquei "${m}" por "serviços da LND".`); return "serviços da LND"; });
    }
    if (/\bprodutos?\b/i.test(campos())) add("aviso", "Tem a palavra \"produto\". Se fala dos serviços da LND, troque por \"serviços\". (Produto do cliente, como foto de produto, pode.)");
    if (/\bvideomakers?\b/i.test(campos()) && r !== "linkedin") add("aviso", "Fala com videomaker. O público da LND é dono de empresa.");
  }
  // 6) Hashtags por rede
  const nt = tagsOf(v.texto).length;
  if (nt > R.tags[1]) { v.texto = cortaTags(v.texto, R.tags[1]); add("ajuste", R.tags[1] ? `Deixei só ${R.tags[1]} hashtag${R.tags[1] > 1 ? "s" : ""} (o máximo no ${NOME[r]}).` : `Tirei as hashtags (o ${NOME[r]} não usa).`); }
  else if (nt < R.tags[0]) add("aviso", `${nt} hashtag${nt === 1 ? "" : "s"}; o guia pede de ${R.tags[0]} a ${R.tags[1]} no ${NOME[r]}.`);
  // 7) Formato por rede
  if (r === "youtube") {
    if (!v.titulo) add("bloqueia", "Falta o título do YouTube.");
    else if (v.titulo.length > R.tituloMax) { v.titulo = cortaEm(v.titulo, R.tituloMax); add("ajuste", "Encurtei o título (o YouTube aceita até 100 caracteres)."); }
    else if (v.titulo.length > R.titulo) add("aviso", `Título com ${v.titulo.length} caracteres; o guia pede até ${R.titulo}.`);
  }
  if (r === "pinterest") {
    if (!v.titulo) add("bloqueia", "Falta o título do pin.");
    else if (v.titulo.length > R.tituloMax) { v.titulo = cortaEm(v.titulo, R.tituloMax); add("ajuste", "Encurtei o título do pin (máximo 100 caracteres)."); }
    v.link = ctx.lnd ? "https://" + SITE_LND + "/" : (v.link || ctx.site || "");
  }
  if (r === "youtube" || r === "facebook") { // site e WhatsApp por extenso
    const falta = [];
    if (ctx.site && !norm(v.texto).includes(norm(ctx.siteTxt))) falta.push("Site: " + ctx.site);
    if (ctx.wa && !soDig(v.texto).includes(ctx.wa)) falta.push("WhatsApp: " + ctx.waLink);
    if (falta.length) {
      const tags = r === "facebook" ? (v.texto.match(/(\n\s*(#[\p{L}\p{N}_]+\s*)+)$/u) || [""])[0] : "";
      v.texto = (tags ? v.texto.slice(0, -tags.length).trim() : v.texto) + "\n\n" + falta.join("\n") + (tags ? "\n\n" + tags.trim() : "");
      add("ajuste", `Acrescentei ${falta.map(f => f.split(":")[0].toLowerCase()).join(" e ")} por extenso.`);
    }
  }
  if (r === "linkedin") {
    if (GIRIA.test(v.texto)) add("aviso", "Tem gíria; no LinkedIn o tom é profissional.");
    if ((v.texto.match(EMOJI) || []).length > 1) add("aviso", "Mais de 1 emoji; no LinkedIn o guia pede no máximo 1.");
  }
  if (r === "googlebusiness") v.botao = v.botao === "whatsapp" ? "whatsapp" : "site";
  if (BUSCA_LOCAL.includes(r) && ctx.locais?.length && v.texto && !temLocal(campos(), ctx.locais)) add("aviso", `Busca local: falta o bairro ou a cidade no texto (ex.: ${ctx.locais.slice(0, 3).join(", ")}).`);
  if (v.texto.length > R.max) { v.texto = cortaEm(v.texto, R.max); add("ajuste", `Encurtei para ${R.max} caracteres (limite do ${NOME[r]}).`); }
  if (!v.texto) add("bloqueia", "Texto vazio.");
  return { v, alertas: A };
}

const chave = t => norm(t).replace(TAG_RE, "").replace(/[^a-z0-9]+/g, " ").trim();
// Trava o conjunto: cada rede passa pela trava dela e nenhuma pode ter o mesmo texto de outra.
export function travarTudo(versoes, ctx) {
  const out = {}, vistos = new Map();
  for (const r of ORDEM) {
    if (!versoes?.[r]) continue;
    const { v, alertas } = travar(r, versoes[r], ctx);
    const sai = !(OPCIONAIS.includes(r) && v.usar === false);
    if (sai && v.texto) {
      const k = chave(v.texto);
      if (k && vistos.has(k)) alertas.push({ nivel: "bloqueia", msg: `Texto igual ao do ${NOME[vistos.get(k)]}. Cada rede precisa do próprio texto.` });
      else if (k) vistos.set(k, r);
    }
    out[r] = { ...v, alertas, ok: !!versoes[r].ok && !alertas.some(a => a.nivel === "bloqueia") };
  }
  // X: nunca cópia do Instagram (nem a primeira linha, nem um trecho inteiro)
  const tw = out.twitter, ig = out.instagram;
  if (tw?.texto && ig?.texto) {
    const l1 = t => chave(String(t).split("\n").find(x => x.trim()) || "");
    const kt = chave(tw.texto), ki = chave(ig.texto);
    const li = l1(ig.texto), frases = String(tw.texto).split(/[.!?…\n]+/).map(chave).filter(f => f.length >= 30);
    const copia = (li && l1(tw.texto) === li) || (li.length >= 20 && kt.startsWith(li)) || (kt.length >= 40 && ki.includes(kt)) || frases.some(f => ki.includes(f));
    if (copia && !tw.alertas.some(a => /Instagram/.test(a.msg) && a.nivel === "bloqueia")) { tw.alertas.push({ nivel: "bloqueia", msg: "O X está copiando o Instagram. Escreva uma opinião rápida com gancho próprio." }); tw.ok = false; }
  }
  return out;
}
export const bloqueios = vs => Object.entries(vs || {}).flatMap(([r, v]) => (v.alertas || []).filter(a => a.nivel === "bloqueia").map(a => `${NOME[r] || r}: ${a.msg}`));
// Sai nessa rede? (LinkedIn e Google Meu Negócio só quando marcados para usar)
export const sai = (vs, r) => { const v = vs?.[r]; return !!v && !(OPCIONAIS.includes(r) && v.usar === false); };
