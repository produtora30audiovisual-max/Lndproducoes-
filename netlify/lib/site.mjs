// Aba "Site" do sistema (22/12/2026, pedido do Léo): o que mais muda no site sai do Netlify Blobs na hora,
// sem nova publicação. Aqui ficam o conteúdo de partida (o que já está no site hoje), as regras de cada campo
// e a montagem do que vai para o site público. Funções puras: quem lê e grava o Blobs é o api.mjs.

export const LISTAS = ["clientes", "time", "cases", "depoimentos"];
export const SERVICOS = ["Reels e vídeos para redes", "Vídeo institucional", "Eventos e after movie", "Imagens com drone", "Inspeção de telhado com drone", "Conteúdo em tempo real",
  "Videocast para empresas", "Vídeo ou edição avulsa", "Foto de produto e catálogo", "Foto de campanha", "Social media completo", "Gestão de tráfego pago",
  "Atendimento com IA no WhatsApp", "Publicação automática nas redes", "Estratégia de marca"];
export const TEXTOS = { heroLead: 320, tkTitulo: 40, tkNum: 24, tkSub: 40 };
// Cards de "Tudo o que a LND faz": texto de partida e o que o administrador pode editar na aba Site.
export const CARDS_PADRAO = {
  "reels-e-videos-para-redes": { titulo: "Reels e vídeos para redes", descricao: "Conteúdo contínuo pra sua empresa aparecer toda semana.", preco: "a partir de R$ 5.900/mês" },
  "video-institucional": { titulo: "Vídeo institucional", descricao: "Apresente a empresa com a seriedade que ela tem. Este a LND fez para a Estrela Móveis, com Maurício Mattar.", preco: "captação com câmera a partir de R$ 350 por hora" },
  "eventos-e-after-movie": { titulo: "Eventos e after movie", descricao: "Cobertura completa do seu evento e o filme de como foi.", preco: "equipe a partir de R$ 175 por hora por profissional" },
  "imagens-com-drone": { titulo: "Imagens com drone", descricao: "Tomadas aéreas da sua loja, obra, imóvel ou evento.", preco: "R$ 1.000 por hora" },
  "inspecao-de-telhado-com-drone": { titulo: "Inspeção de telhado com drone", descricao: "Sobrevoo de inspeção do telhado, por hora.", preco: "R$ 1.000 por hora" },
  "conteudo-em-tempo-real": { titulo: "Conteúdo em tempo real", descricao: "Stories e registros postados durante o evento.", preco: "storymaker a partir de R$ 175 por hora" },
  "videocast-para-empresas": { titulo: "Videocast para empresas", descricao: "Episódio gravado e editado, com cortes pras redes.", preco: "a partir de R$ 3.500" },
  "video-ou-edicao-avulsa": { titulo: "Vídeo ou edição avulsa", descricao: "Um vídeo só, sem pacote mensal.", preco: "captação a partir de R$ 175 por hora · edição R$ 200 por vídeo" },
  "foto-de-produto-e-catalogo": { titulo: "Foto de produto e catálogo", descricao: "Foto que vende, pra loja, site e marketplace.", preco: "a partir de R$ 1.490" },
  "foto-de-campanha": { titulo: "Foto de campanha", descricao: "Ensaio de campanha pra lançamento e mídia.", preco: "a partir de R$ 4.490" },
  "social-media-completo": { titulo: "Social media completo", descricao: "Estratégia, criação, postagem e análise do seu Instagram.", preco: "a partir de R$ 1.997/mês" },
  "gestao-de-trafego-pago": { titulo: "Gestão de tráfego pago", descricao: "Anúncios no Instagram e no Google pra trazer cliente.", preco: "a partir de R$ 1.497/mês" },
  "atendimento-com-ia-no-whatsapp": { titulo: "Atendimento com IA no WhatsApp", descricao: "Atende 24h, responde dúvidas e passa o cliente pronto pra sua equipe. Nos planos mensais, o sistema vem junto.", preco: "a partir de R$ 597/mês" },
  "publicacao-automatica-nas-redes": { titulo: "Publicação automática nas redes", descricao: "Postagem programada em todas as suas redes, sem você parar pra postar.", preco: "a partir de R$ 197/mês" },
  "estrategia-de-marca": { titulo: "Estratégia de marca", descricao: "Posicionamento e identidade pra empresa ser lembrada.", preco: "proposta da equipe" },
};

export const slugify = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);
export const servicoSlug = slugify;
// Só os cards conhecidos, com texto limitado. Título/descrição vazios voltam ao padrão;
// preço vazio é escolha válida (card sem preço).
export const limpaCards = raw => {
  const out = {};
  if (raw && typeof raw === "object") for (const s of SERVICOS) {
    const k = slugify(s), v = raw[k];
    if (!v || typeof v !== "object") continue;
    const c = {};
    if (typeof v.titulo === "string" && v.titulo.trim()) c.titulo = v.titulo.trim().slice(0, 80);
    if (typeof v.descricao === "string" && v.descricao.trim()) c.descricao = v.descricao.trim().slice(0, 600);
    if (typeof v.preco === "string") c.preco = v.preco.trim().slice(0, 60);
    if (Object.keys(c).length) out[k] = c;
  }
  return out;
};

// Card que vai ao site: o salvo por cima do padrão, mas preço/título/descrição vazios voltam ao vigente
// (card sem preço vazio na tela; sem valor de catálogo, o padrão já diz "proposta da equipe").
export const cardsEfetivos = raw => {
  const salvos = limpaCards(raw), out = {};
  for (const s of SERVICOS) { const k = slugify(s), v = { ...CARDS_PADRAO[k] };
    for (const f of ["titulo", "descricao", "preco"]) if (salvos[k]?.[f]) v[f] = salvos[k][f];
    out[k] = v; }
  return out;
};

// Mídias manuais de cada card (01/01/2027): carrossel foto/vídeo que o administrador sobe na aba Site.
// Sem mídia aqui, o card fica com a mídia original do site (drone/tempo real inclusive).
export const limpaCardMidias = raw => {
  const out = {};
  if (raw && typeof raw === "object") for (const s of SERVICOS) {
    const k = slugify(s), v = raw[k];
    if (!Array.isArray(v)) continue;
    const arr = v.map(x => ({ m: isMid(x?.m) ? x.m : "", tipo: x?.tipo === "video" ? "video" : "foto", ...(isMid(x?.poster) ? { poster: x.poster } : {}) })).filter(x => x.m).slice(0, 8);
    if (arr.length) out[k] = arr;
  }
  return out;
};

// ---------- mídia (foto e vídeo que sobem pela aba) ----------
export const PARTE = 3_500_000;              // cada pedaço que sobe e que o site baixa (cabe no limite de 6 MB da função)
export const MAX_FOTO = PARTE;               // foto chega já diminuída pelo navegador
export const MAX_VIDEO = 40 * 1024 * 1024;   // vídeo de até 40 MB (o do topo hoje tem 1,6 MB)
export const TIPOS = { "image/jpeg": "foto", "image/png": "foto", "image/webp": "foto", "video/mp4": "video" };
export const isMid = s => typeof s === "string" && /^m[A-Za-z0-9_-]{11}$/.test(s);
export const isAsset = s => typeof s === "string" && /^\/assets\/[A-Za-z0-9/_.-]+\.(webp|png|jpe?g|mp4)$/.test(s) && !s.includes("..");
export const midUrl = s => isMid(s) ? "/api/site/midia/" + s : isAsset(s) ? s : "";
// confere os primeiros bytes: só passa JPG, PNG, WebP e MP4 de verdade (nada de HTML ou SVG disfarçado)
export function confereTipo(buf, tipo) {
  const b = buf.subarray(0, 16), hex = Buffer.from(b).toString("hex");
  if (tipo === "image/jpeg") return hex.startsWith("ffd8ff");
  if (tipo === "image/png") return hex.startsWith("89504e470d0a1a0a");
  if (tipo === "image/webp") return hex.startsWith("52494646") && Buffer.from(b.subarray(8, 12)).toString("latin1") === "WEBP";
  if (tipo === "video/mp4") return Buffer.from(b.subarray(4, 8)).toString("latin1") === "ftyp";
  return false;
}

// ---------- conteúdo de partida: o que o site mostra hoje ----------
const C = (nome, logo) => ({ id: "c" + slugify(nome).slice(0, 20), nome, logo, ativo: true });
export const PADRAO = {
  clientes: [C("Estrela Móveis", "/assets/clientes/estrela-moveis-edd9752d51.webp"), C("Patrão dos Imóveis", "/assets/clientes/patrao-dos-imoveis-6c5095bbcc.webp"),
    C("Rios Assessoria", "/assets/clientes/rios-assessoria-fb9e9e4c48.webp"), C("Thacísio Rios Advogados Associados", "/assets/clientes/thacisio-rios-684c0797a9.webp"),
    C("Lissis Cenografia", "/assets/clientes/lissis-cenografia-b27e9675ba.webp"), C("Escola Eleva", "/assets/clientes/escola-eleva-e170789c6e.webp"),
    C("Castelo dos Móveis", "/assets/clientes/castelo-dos-moveis-658a984a8f.webp"), C("Duda Móveis", "/assets/clientes/duda-moveis-e04a1b45cd.webp"),
    C("Rugero Cenografia", "/assets/clientes/rugero-cenografia-4ab0c12528.webp"), C("Guarani Esporte Clube", "/assets/clientes/guarani-esporte-clube-f6c02f06bb.webp"),
    C("DNA dos Campeões", "/assets/clientes/dna-dos-campeoes-dfc9cc0475.webp"), C("Rio Locações", "/assets/clientes/rio-locacoes-9a58aba64b.webp"),
    C("Takevision", "/assets/clientes/takevision-e7e076a932.webp"), C("Two Brothers Creative Technology", "/assets/clientes/two-brothers-0e22e4da5d.webp")],
  time: [],
  depoimentos: [],
  cases: [
    { id: "kestrela", slug: "estrela-moveis", cliente: "Estrela Móveis", titulo: "481 vídeos para 13 lojas no Rio.", logo: "/assets/clientes/estrela-moveis-edd9752d51.webp", capa: "/assets/reels/DhBvz8qhzGR.webp",
      resumo: "A LND é responsável pela produção de vídeo da Estrela Móveis, rede de móveis com presença forte no Rio de Janeiro.",
      desafio: "", feito: "Produção de vídeo da rede: Reels de produto e de loja, treinamento de vendas gravado e o vídeo institucional com Maurício Mattar.",
      resultado: "", numeros: [{ v: "481", r: "vídeos produzidos pela LND" }, { v: "13", r: "lojas no Rio e em Nova Iguaçu" }],
      links: [{ url: "https://youtu.be/MsWAt8giKYU", titulo: "Vídeo institucional com Maurício Mattar", capa: "/assets/servicos/institucional-7fb0909a7f.webp" },
        { url: "https://www.instagram.com/reel/DhBvz8qhzGR/", titulo: "Treinamento de vendas · dia 1", capa: "/assets/reels/DhBvz8qhzGR.webp" },
        { url: "https://www.instagram.com/reel/DhEkrDGT7V4/", titulo: "Treinamento de vendas · dia 2", capa: "/assets/reels/DhEkrDGT7V4.webp" }],
      midias: [], ativo: true },
    { id: "kpatrao", slug: "patrao-dos-imoveis", cliente: "Patrão dos Imóveis", titulo: "Tour do imóvel, drone e corretor na câmera.", logo: "/assets/clientes/patrao-dos-imoveis-6c5095bbcc.webp", capa: "/assets/reels/DfuusRzNGui.webp",
      resumo: "Vídeos imobiliários para a Patrão dos Imóveis.", desafio: "", feito: "Tour do imóvel, imagem com drone e corretor na frente da câmera, pronto para anúncio.", resultado: "", numeros: [],
      links: [{ url: "https://www.instagram.com/reel/DfuusRzNGui/", titulo: "Black do Patrão · visita", capa: "/assets/reels/DfuusRzNGui.webp" }], midias: [], ativo: true },
    { id: "kthacisio", slug: "thacisio-rios", cliente: "Dr. Thacísio Rios", titulo: "Reels de autoridade para advocacia.", logo: "/assets/clientes/thacisio-rios-684c0797a9.webp", capa: "/assets/reels/DgzpkC-xqdz.webp",
      resumo: "Reels de autoridade para o escritório do Dr. Thacísio Rios.", desafio: "", feito: "Reels que explicam o serviço com linguagem simples e atraem o cliente certo.", resultado: "", numeros: [],
      links: [{ url: "https://www.instagram.com/reel/DgzpkC-xqdz/", titulo: "Advocacia · Cidade da Polícia", capa: "/assets/reels/DgzpkC-xqdz.webp" },
        { url: "https://www.instagram.com/reel/Dgw5ymiRvFx/", titulo: "Advocacia · Reels de autoridade", capa: "/assets/reels/Dgw5ymiRvFx.webp" }], midias: [], ativo: true },
    { id: "klissis", slug: "lissis-cenografia", cliente: "Lissis Cenografia", titulo: "Cobertura de evento no Sesc.", logo: "/assets/clientes/lissis-cenografia-b27e9675ba.webp", capa: "/assets/reels/Db9sfjXR56i.webp",
      resumo: "Vídeo de evento para a Lissis Cenografia, no Sesc.", desafio: "", feito: "Cobertura do evento e o vídeo de resultado para as redes.", resultado: "", numeros: [],
      links: [{ url: "https://www.instagram.com/reel/Db9sfjXR56i/", titulo: "Resultado do vídeo · Sesc", capa: "/assets/reels/Db9sfjXR56i.webp" }], midias: [], ativo: true }
  ]
};

// ---------- limpeza do que chega da aba ----------
const txt = (v, n) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, n);
const img = v => (isMid(v) || isAsset(v)) ? v : "";
const ativo = v => v !== false;
export function linkOk(u) {
  try {
    const x = new URL(String(u || "").trim());
    if (x.protocol !== "https:") return "";
    if (!/(^|\.)(youtube\.com|youtu\.be|instagram\.com|drive\.google\.com|tiktok\.com|vimeo\.com)$/.test(x.hostname)) return "";
    x.hash = ""; return x.toString().slice(0, 300);
  } catch { return ""; }
}
export const youtubeId = u => { try { const x = new URL(u); if (x.hostname === "youtu.be") return x.pathname.slice(1, 12); if (/youtube\.com$/.test(x.hostname)) return x.searchParams.get("v") || (x.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/) || [])[1] || ""; } catch {} return ""; };

export function limpa(lista, b, velho = {}) {
  const o = { ...velho };
  if (lista === "clientes") { o.nome = txt(b.nome ?? o.nome, 60); o.logo = img(b.logo ?? o.logo); if (!o.nome) throw new Error("Escreva o nome da empresa."); if (!o.logo) throw new Error("Escolha a logo."); }
  if (lista === "time") { o.nome = txt(b.nome ?? o.nome, 40); o.funcao = txt(b.funcao ?? o.funcao, 50); o.frase = txt(b.frase ?? o.frase, 140); o.foto = img(b.foto ?? o.foto); if (!o.nome) throw new Error("Escreva o nome da pessoa."); }
  if (lista === "depoimentos") { o.nome = txt(b.nome ?? o.nome, 60); o.empresa = txt(b.empresa ?? o.empresa, 60); o.texto = txt(b.texto ?? o.texto, 600); o.foto = img(b.foto ?? o.foto); if (!o.nome || !o.texto) throw new Error("Escreva o nome e o depoimento."); }
  if (lista === "cases") {
    for (const [k, n] of [["cliente", 60], ["titulo", 80], ["resumo", 400], ["desafio", 700], ["feito", 900], ["resultado", 700]]) o[k] = txt(b[k] ?? o[k], n);
    o.logo = img(b.logo ?? o.logo); o.capa = img(b.capa ?? o.capa);
    if (Array.isArray(b.numeros)) o.numeros = b.numeros.map(x => ({ v: txt(x?.v, 12), r: txt(x?.r, 60) })).filter(x => x.v && x.r).slice(0, 6);
    if (Array.isArray(b.links)) o.links = b.links.map(x => ({ url: linkOk(x?.url), titulo: txt(x?.titulo, 80), capa: img(x?.capa) })).filter(x => x.url).slice(0, 12);
    if (Array.isArray(b.midias)) o.midias = b.midias.map(x => ({ m: isMid(x?.m) ? x.m : "", tipo: x?.tipo === "video" ? "video" : "foto", legenda: txt(x?.legenda, 100) })).filter(x => x.m).slice(0, 24);
    o.numeros ||= []; o.links ||= []; o.midias ||= [];
    if (!o.cliente) throw new Error("Escreva o nome do cliente.");
  }
  if ("ativo" in b) o.ativo = ativo(b.ativo); else if (!("ativo" in o)) o.ativo = true;
  return o;
}
// mídias que um item usa (para apagar as antigas quando trocar)
export function midiasDe(x) {
  const r = [];
  for (const k of ["logo", "foto", "capa"]) if (isMid(x?.[k])) r.push(x[k]);
  for (const l of x?.links || []) if (isMid(l.capa)) r.push(l.capa);
  for (const m of x?.midias || []) if (isMid(m.m)) r.push(m.m);
  return r;
}

export function limpaConfig(b, velho = {}) {
  const o = JSON.parse(JSON.stringify(velho || {}));
  for (const g of ["topo", "reel"]) if (b[g]) { // reel (25/12): vídeo do botão "Assistir reel", tocado pelo próprio site
    o[g] ||= {};
    for (const k of ["video", "capa"]) if (k in b[g]) { const v = b[g][k]; o[g][k] = v ? (isMid(v) ? v : o[g][k]) : ""; if (!o[g][k]) delete o[g][k]; }
    if (!Object.keys(o[g]).length) delete o[g];
  }
  if (b.textos) { o.textos ||= {}; for (const [k, n] of Object.entries(TEXTOS)) if (k in b.textos) { const v = txt(b.textos[k], n); if (v) o.textos[k] = v; else delete o.textos[k]; } }
  if (b.cards) o.cards = limpaCards(b.cards);
  if (b.cardMidias && typeof b.cardMidias === "object") { // salva um card por vez sem apagar os outros; lista vazia volta ao original
    o.cardMidias = limpaCardMidias(o.cardMidias);
    for (const s of SERVICOS) { const k = slugify(s); if (!(k in b.cardMidias)) continue;
      const arr = limpaCardMidias({ [k]: b.cardMidias[k] })[k];
      if (arr) o.cardMidias[k] = arr; else delete o.cardMidias[k]; }
    if (!Object.keys(o.cardMidias).length) delete o.cardMidias;
  }  if (b.servicos) {
    o.servicos ||= {}; const ok = new Set(SERVICOS.map(servicoSlug));
    for (const [k, v] of Object.entries(b.servicos)) { if (!ok.has(k)) continue; if (isMid(v)) o.servicos[k] = v; else delete o.servicos[k]; }
  }
  return o;
}
export function midiasConfig(c) { const r = []; for (const v of [c?.topo?.video, c?.topo?.capa, c?.reel?.video, c?.reel?.capa, ...Object.values(c?.servicos || {})]) if (isMid(v)) r.push(v);
  for (const arr of Object.values(c?.cardMidias || {})) for (const x of arr || []) { if (isMid(x?.m)) r.push(x.m); if (isMid(x?.poster)) r.push(x.poster); } return r; }

// ---------- o que vai para o site público (só o que está marcado para aparecer) ----------
export function publico(cfg, L) {
  const at = a => (a || []).filter(x => x.ativo !== false);
  const u = midUrl;
  return {
    topo: { video: u(cfg?.topo?.video), capa: u(cfg?.topo?.capa) },
    reel: { video: u(cfg?.reel?.video), capa: u(cfg?.reel?.capa) },
    textos: cfg?.textos || {}, cards: cardsEfetivos(cfg?.cards), cardsPadrao: CARDS_PADRAO,
    servicos: Object.fromEntries(Object.entries(cfg?.servicos || {}).map(([k, v]) => [k, u(v)]).filter(([, v]) => v)),
    cardMidias: Object.fromEntries(Object.entries(limpaCardMidias(cfg?.cardMidias)).map(([k, arr]) => [k, arr.map(x => ({ url: u(x.m), tipo: x.tipo, poster: u(x.poster) })).filter(x => x.url)])),
    clientes: at(L.clientes).map(x => ({ nome: x.nome, logo: u(x.logo) })).filter(x => x.logo),
    time: at(L.time).map(x => ({ nome: x.nome, funcao: x.funcao || "", frase: x.frase || "", foto: u(x.foto) })),
    depoimentos: at(L.depoimentos).map(x => ({ nome: x.nome, empresa: x.empresa || "", texto: x.texto, foto: u(x.foto) })),
    cases: at(L.cases).map(x => ({ slug: x.slug, cliente: x.cliente, titulo: x.titulo || "", resumo: x.resumo || "", desafio: x.desafio || "", feito: x.feito || "", resultado: x.resultado || "",
      logo: u(x.logo), capa: u(x.capa), numeros: x.numeros || [], links: (x.links || []).map(l => ({ url: l.url, titulo: l.titulo || "", capa: u(l.capa), yt: youtubeId(l.url) })),
      midias: (x.midias || []).map(m => ({ url: u(m.m), tipo: m.tipo, legenda: m.legenda || "" })) }))
  };
}
