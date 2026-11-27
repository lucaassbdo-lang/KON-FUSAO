// Nuvem da mesa do KON//FUSÃO: fichas, crônica, mapa e arquivos no Netlify Blobs.
// GET  /api/dados?k=fichas  -> {v, em}
// POST /api/dados  body {k, v}
// k = "mesa" guarda a Mesa Tática livre
import { getStore } from "@netlify/blobs";
const CHAVES = new Set(["fichas", "cronica", "mapa", "arquivos"]);
const AVULSAS = new Set(["mesa"]); /* a Mesa Tática livre (mesa-livre.html); fica fora do "tudo" */
const ok = (k) => CHAVES.has(k) || AVULSAS.has(k);

export default async (req) => {
  const store = getStore("konfusao");
  if (req.method === "GET") {
    const k = new URL(req.url).searchParams.get("k");
    if (k === "tudo") { /* uma chamada só pra carregar a mesa inteira */
      const out = {};
      for (const c of CHAVES) out[c] = ((await store.get("dados:" + c, { type: "json" })) || { v: null }).v;
      return Response.json(out, { headers: { "cache-control": "no-store" } });
    }
    if (!ok(k)) return Response.json({ erro: "chave inválida" }, { status: 400 });
    return Response.json((await store.get("dados:" + k, { type: "json" })) || { v: null, em: 0 });
  }
  if (req.method !== "POST") return new Response("Método não aceito", { status: 405 });
  let b;
  try { b = await req.json(); } catch { return Response.json({ erro: "JSON inválido" }, { status: 400 }); }
  if (!ok(b.k)) return Response.json({ erro: "chave inválida" }, { status: 400 });
  const txt = JSON.stringify(b.v ?? null);
  if (txt.length > 4_500_000) return Response.json({ erro: "grande demais (tire imagens pesadas)" }, { status: 413 });
  await store.setJSON("dados:" + b.k, { v: b.v, em: Date.now() });
  return Response.json({ ok: true });
};

export const config = { path: "/api/dados" };
