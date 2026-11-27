// Nuvem da mesa do KON//FUSÃO: fichas, crônica, mapa e arquivos no Netlify Blobs.
//
// GET  /api/dados?k=revs     -> {fichas, cronica, mapa, arquivos}   (só as versões: é a consulta barata)
// GET  /api/dados?k=tudo     -> {fichas, apagadas, cronica, mapa, arquivos, revs}
// GET  /api/dados?k=fichas   -> {v, apagadas, rev}
// GET  /api/dados?k=<outra>  -> {v, em, rev}
// POST /api/dados  {k:"fichas", fichas:[...], apagar:[ids], desapagar:[ids], mestre:chave}  (apagar só com chave de mestre)  -> mescla ficha por ficha (ninguém apaga a ficha do outro)
// POST /api/dados  {k:"fichas", v:[...]}                      -> formato antigo: também só mescla
// POST /api/dados  {k:<outra>, v}                             -> substitui
// k = "mesa" guarda a Mesa Tática livre (fica fora do "tudo")
import { getStore } from "@netlify/blobs";
import { aparelhoDoMestre } from "../lib/mestre.mjs";

const CHAVES = ["fichas", "cronica", "mapa", "arquivos"];
const AVULSAS = new Set(["mesa"]);
const TESTE_ID = "ficha-teste"; /* a ficha de teste (Ryuu) não vai mais pra nuvem */
const ok = (k) => CHAVES.includes(k) || AVULSAS.has(k);
const json = (o, status = 200) => Response.json(o, { status, headers: { "cache-control": "no-store" } });

const lerRev = async (store, k) => Number(await store.get("rev:" + k)) || 0;
const marcaRev = async (store, k) => { const r = Date.now(); await store.set("rev:" + k, String(r)); return r; };
const lerFichas = async (store) => {
  const d = (await store.get("dados:fichas", { type: "json" })) || {};
  return { v: (Array.isArray(d.v) ? d.v : []).filter((f) => f && f.id && f.id !== TESTE_ID), apagadas: d.apagadas || {} };
};

export default async (req) => {
  const store = getStore("konfusao");

  if (req.method === "GET") {
    const k = new URL(req.url).searchParams.get("k");
    if (k === "revs") {
      const r = await Promise.all(CHAVES.map((c) => lerRev(store, c)));
      return json(Object.fromEntries(CHAVES.map((c, i) => [c, r[i]])));
    }
    if (k === "tudo") { /* uma chamada só pra carregar a mesa inteira */
      const out = { revs: {} };
      await Promise.all(CHAVES.map(async (c) => {
        out.revs[c] = await lerRev(store, c);
        if (c === "fichas") { const f = await lerFichas(store); out.fichas = f.v; out.apagadas = f.apagadas; }
        else out[c] = ((await store.get("dados:" + c, { type: "json" })) || { v: null }).v;
      }));
      return json(out);
    }
    if (!ok(k)) return json({ erro: "chave inválida" }, 400);
    if (k === "fichas") { const f = await lerFichas(store); return json({ ...f, rev: await lerRev(store, k) }); }
    const d = (await store.get("dados:" + k, { type: "json" })) || { v: null, em: 0 };
    return json({ ...d, rev: await lerRev(store, k) });
  }

  if (req.method !== "POST") return new Response("Método não aceito", { status: 405 });
  let b;
  try { b = await req.json(); } catch { return json({ erro: "JSON inválido" }, 400); }
  if (!ok(b.k)) return json({ erro: "chave inválida" }, 400);
  const txt = JSON.stringify(b.fichas ?? b.v ?? null);
  if (txt.length > 4_500_000) return json({ erro: "grande demais (tire imagens pesadas)" }, 413);

  if (b.k === "fichas") {
    const vem = Array.isArray(b.fichas) ? b.fichas : Array.isArray(b.v) ? b.v : [];
    let apagar = Array.isArray(b.apagar) ? b.apagar : [];
    let desapagar = Array.isArray(b.desapagar) ? b.desapagar : [];
    let negado = false;
    /* só aparelho do mestre apaga ficha */
    if ((apagar.length || desapagar.length) && !(await aparelhoDoMestre(store, b.mestre))) { apagar = []; desapagar = []; negado = true; }
    const { v, apagadas } = await lerFichas(store);
    const mapa = new Map(v.map((f) => [f.id, f]));
    const agora = Date.now();
    for (const id of apagar) {
      if (typeof id !== "string" || !id) continue;
      apagadas[id] = agora;
      mapa.delete(id);
    }
    for (const id of desapagar) delete apagadas[id]; /* Desfazer do mestre */
    for (const f of vem) {
      if (!f || typeof f.id !== "string" || !f.id || f.id === TESTE_ID) continue;
      if (apagadas[f.id] && (f.em || 0) <= apagadas[f.id]) continue; /* ficha apagada pelo mestre não volta */
      const l = mapa.get(f.id);
      if (!l || (f.em || 0) >= (l.em || 0)) mapa.set(f.id, f);
    }
    /* guarda só as marcas de apagado dos últimos 180 dias */
    for (const id in apagadas) if (agora - apagadas[id] > 180 * 864e5) delete apagadas[id];
    await store.setJSON("dados:fichas", { v: [...mapa.values()], apagadas, em: agora });
    return json({ ok: true, negado, rev: await marcaRev(store, "fichas") });
  }

  await store.setJSON("dados:" + b.k, { v: b.v, em: Date.now() });
  return json({ ok: true, rev: CHAVES.includes(b.k) ? await marcaRev(store, b.k) : 0 });
};

export const config = { path: "/api/dados" };
