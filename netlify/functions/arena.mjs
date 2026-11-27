// Arena online do KON//FUSÃO no Netlify: guarda a luta aberta no Netlify Blobs.
// GET  /api/arena  -> {s, rev}
// POST /api/arena  -> body {s, base}; recusa com 409 se alguém salvou antes.
import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("konfusao");
  const atual = (await store.get("arena", { type: "json" })) || { s: "null", rev: 0 };
  if (req.method === "GET") return Response.json(atual);
  if (req.method !== "POST") return new Response("Método não aceito", { status: 405 });
  let corpo;
  try { corpo = await req.json(); } catch { return Response.json({ erro: "JSON inválido" }, { status: 400 }); }
  if (typeof corpo.s !== "string" || corpo.s.length > 900_000) return Response.json({ erro: "Arena inválida" }, { status: 400 });
  if (!corpo.apaga && corpo.base != null && corpo.base !== atual.rev) return Response.json({ conflito: true, atual }, { status: 409 });
  const novo = { s: corpo.s, rev: corpo.apaga ? 0 : atual.rev + 1, em: Date.now() };
  await store.setJSON("arena", novo);
  return Response.json({ ok: true, rev: novo.rev });
};

export const config = { path: "/api/arena" };
