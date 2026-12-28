import crypto from "node:crypto";
// Aplicativos instaláveis da LND (PWA, sem loja): "LND Parceiro" e "LND Cliente".
// Exceção do congelamento de 30 dias decidida pelo Léo em 28/12/2026: só a casca do app (manifesto, ícone,
// tela cheia e aviso de instalar). Nenhuma função, regra ou tela nova do sistema.
const ICONES = {
  parceiro: { i192: "/assets/app/parceiro-192-cd3131df4b.png", i512: "/assets/app/parceiro-512-b7fd9c629b.png", mask: "/assets/app/parceiro-maskable-512-471b4febd1.png" },
  cliente: { i192: "/assets/app/cliente-192-3ac01040c1.png", i512: "/assets/app/cliente-512-f7e28831da.png", mask: "/assets/app/cliente-maskable-512-af030fc122.png" },
};
const TOKEN_OK = /^[\w-]{20,80}$/;

export function manifesto(qual, tk) {
  const t = TOKEN_OK.test(String(tk || "")) ? String(tk) : "";
  const ic = ICONES[qual];
  const base = qual === "parceiro"
    ? { name: "LND Parceiro", short_name: "LND Parceiro", description: "Painel do parceiro da Rede LND: chamados, agenda, Pix, contrato, pauta e entregas.",
        id: "/parceiro/painel/?app=parceiro", scope: "/parceiro/", start_url: "/parceiro/painel/?app=parceiro" + (t ? "&p=" + t : "") }
    : { name: "LND Cliente", short_name: "LND Cliente", description: "Painel do cliente LND: pedir gravação, acompanhar o chamado, aprovar entregas, calendário e relatórios.",
        id: "/sistema/?app=cliente", scope: "/sistema/", start_url: "/sistema/?app=cliente" + (t ? "&a=" + t : "") };
  return {
    ...base, lang: "pt-BR", dir: "ltr", display: "standalone", display_override: ["standalone"], orientation: "portrait",
    background_color: "#0b0b0b", theme_color: "#0b0b0b", categories: ["business", "productivity"], prefer_related_applications: false,
    icons: [
      { src: ic.i192, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: ic.i512, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: ic.mask, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

// Link pessoal do app do cliente: o sistema guarda só este hash, nunca o código do link.
export const hashLink = t => crypto.createHash("sha256").update("lnd-app-cliente:" + String(t)).digest("hex");
