import { test } from "node:test";
import assert from "node:assert";
import crypto from "node:crypto";
process.env.GA4_PROPERTY_ID = "420060105";
const { analyticsResumo, gaConfigurado } = await import("../netlify/lib/analytics.mjs");
test("sem credencial nao inventa numero", async () => {
  assert.equal(gaConfigurado(), false);
  const r = await analyticsResumo(28);
  assert.equal(r.configurado, false); assert.equal(r.medicao, "G-813GD784TP");
});
test("com credencial le e traduz GA4", async () => {
  const { privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  process.env.GA4_CLIENT_EMAIL = "ga@x.iam.gserviceaccount.com";
  process.env.GA4_PRIVATE_KEY = privateKey.export({ type: "pkcs8", format: "pem" });
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, opt) => {
    if (String(url).includes("oauth2")) return Response.json({ access_token: "t", expires_in: 3600 });
    const body = JSON.parse(opt.body);
    if (String(url).includes("runRealtimeReport")) return Response.json({ rows: [{ metricValues: [{ value: "3" }] }] });
    if (body.dimensions?.[0]?.name === "date") return Response.json({ rows: [{ dimensionValues: [{ value: "20261231" }], metricValues: [{ value: "10" }, { value: "25" }] }] });
    if (body.dimensions?.[0]?.name === "eventName") return Response.json({ rows: [{ dimensionValues: [{ value: "clique_whatsapp" }], metricValues: [{ value: "4" }] }] });
    if (body.dimensions?.[0]?.name === "sessionSourceMedium") return Response.json({ rows: [{ dimensionValues: [{ value: "google / organic" }], metricValues: [{ value: "7" }] }] });
    if (body.dimensions?.[0]?.name === "pagePath") return Response.json({ rows: [{ dimensionValues: [{ value: "/" }], metricValues: [{ value: "25" }] }] });
    return Response.json({ rows: [{ metricValues: [{ value: "10" }, { value: "12" }, { value: "25" }] }] });
  };
  try {
    const r = await analyticsResumo(7);
    assert.equal(r.configurado, true); assert.equal(r.agora, 3); assert.equal(r.visitantes, 10);
    assert.equal(r.conversoes.whatsapp, 4); assert.equal(r.origem[0].nome, "google / organic"); assert.equal(r.paginas[0].caminho, "/");
  } finally { globalThis.fetch = realFetch; }
});
