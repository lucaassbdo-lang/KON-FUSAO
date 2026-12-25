// Nuvem da mesa do KON//FUSÃO: fichas, crônica, mapa e arquivos no Netlify Blobs.
//
// GET  /api/dados?k=revs     -> {fichas, cronica, mapa, arquivos, doujutsus, jornal}   (só as versões: é a consulta barata)
// GET  /api/dados?k=tudo     -> {fichas, apagadas, cronica, mapa, arquivos, revs}
// GET  /api/dados?k=fichas   -> {v, apagadas, rev}
// GET  /api/dados?k=<outra>  -> {v, em, rev}
// POST /api/dados  {k:"fichas", fichas:[...], apagar:[ids], desapagar:[ids], mestre:chave}  (apagar só com chave de mestre)  -> mescla ficha por ficha (ninguém apaga a ficha do outro)
// GET  /api/dados?k=lixeira  -> {v:[{f, em}]}   (fichas que o mestre apagou, guardadas por 120 dias)
// POST /api/dados  {k:"fichas", restaurar:[ids], mestre:chave}  -> traz a ficha da lixeira de volta (só mestre)
// (quem não é mestre não consegue pôr, tirar nem mudar jutsu de ficha: o servidor devolve a lista que o mestre deu)
// POST /api/dados  {k:"fichas", v:[...]}                      -> formato antigo: também só mescla
// POST /api/dados  {k:<outra>, v}                             -> substitui
// POST /api/dados  {k:"compra", tx, ficha, itens:[{id,q}], total}   -> compra na loja (um item ou cesta). tx repetido não cobra de novo
// POST /api/dados  {k:"encomenda", tx, ficha, item} ou {k:"encomenda", tx, ficha, enc}   -> paga o sinal / retira a que chegou
// POST /api/dados  {k:"loja-mestre", mestre, op, ...}               -> dia, estoque, fundos, encomendas (fonte/loja-estoque.js)
// O estado da loja (dia, vendidos, histórico, encomendas) mora em dados:fichas → loja, pra ser gravado junto com ryō e bolsa.
// k = "mesa" guarda a Mesa Tática livre (fica fora do "tudo")
import { getStore } from "@netlify/blobs";
import { aparelhoDoMestre } from "../lib/mestre.mjs";
import { perfilDaMesa } from "../lib/mesa-permissoes.mjs";
import { afinDeNascenca, chavesLinhagem, validaCompras, marcosLinhagemValidos, validaEquipamento, camposBingo, fichaPublica, tiraLacre, devolveLacre, numeraFicha, itensDoPlayer, camposSegredo, cofrePublico, muralPublico, validaPontos, lojaCompra, lojaEncomenda, lojaRetira, lojaMestre, lojaPublica, lojaCala, estadoLoja, numLojaReal, alinhaEquip, equipDoPlayer, lojaItens, motivoCompra, aplicaCompra } from "../lib/catalogo-inicial.mjs";
import { validaIniciais } from "../lib/jutsus-iniciais.mjs";
import { limpaMesa } from "../lib/arena-limpa.mjs";
import { lerMesas, fichaVisivel, itemVisivel } from "../lib/mesas.mjs";

const CHAVES = ["fichas", "cronica", "mapa", "arquivos", "doujutsus", "jornal", "loja"];
const SO_MESTRE = new Set(["doujutsus", "arquivos", "jornal", "loja", "cronica", "mapa"]); /* só aparelho do mestre grava */
const AVULSAS = new Set(["mesa"]);
const TESTE_ID = "ficha-teste"; /* a ficha de teste (Ryuu) não vai mais pra nuvem */
const ok = (k) => CHAVES.includes(k) || AVULSAS.has(k);
const json = (o, status = 200) => Response.json(o, { status, headers: { "cache-control": "no-store" } });

/* a loja muda sozinha à meia-noite: o dia entra na versão, e o aparelho aberto percebe a virada */
const revLoja = (r) => (Number(r) || 0) + numLojaReal(Date.now());
const lerRev = async (store, k) => {
  if (k === "loja") return revLoja(await store.get("rev:loja"));
  if (k === "arquivos") {
    const meta = await store.getMetadata("dados:arquivos");
    if (meta?.metadata?.rev !== undefined) return meta.metadata.rev;
  }
  return Number(await store.get("rev:" + k)) || 0;
};
const marcaRev = async (store, k) => { const r = Date.now(); await store.set("rev:" + k, String(r)); return k === "loja" ? revLoja(r) : r; };
const LIXO_DIAS = 120, LIXO_MAX = 60;
const lerLixo = async (store) => {
  const d = (await store.get("dados:lixeira", { type: "json" })) || {};
  const lim = Date.now() - LIXO_DIAS * 864e5;
  return (Array.isArray(d.v) ? d.v : []).filter((x) => x && x.f && x.f.id && (x.em || 0) > lim);
};
const lerFichas = async (store) => {
  const d = (await store.get("dados:fichas", { type: "json" })) || {};
  return { v: (Array.isArray(d.v) ? d.v : []).filter((f) => f && f.id && f.id !== TESTE_ID).map(numeraFicha), apagadas: d.apagadas || {} };
};
/* lê, muda e grava dados:fichas (fichas + estado da loja) numa tacada só. Se outro aparelho gravou no meio,
   `fn` roda de novo em cima da versão nova: compra, ficha e estoque nunca se atropelam.
   fn recebe {v, apagadas, loja} e devolve {resp, st?, grava?} (sem `grava`, nada é escrito). */
const TENTATIVAS = 12;
async function mexeFichas(store, fn) {
  for (let t = 0; t < TENTATIVAS; t++) {
    const atual = await store.getWithMetadata("dados:fichas", { type: "json" }), d = atual?.data || {};
    if (atual && !atual.etag) return { st: 503, resp: { erro: "A nuvem não respondeu direito. Tenta de novo." } };
    const x = await fn({ v: (Array.isArray(d.v) ? d.v : []).filter((f) => f && f.id && f.id !== TESTE_ID).map(numeraFicha), apagadas: d.apagadas || {}, loja: d.loja || null });
    if (!x.grava) return x;
    const { modified } = await store.setJSON("dados:fichas", { ...(d.loja ? { loja: d.loja } : {}), ...x.grava }, atual ? { onlyIfMatch: atual.etag } : { onlyIfNew: true });
    if (modified) return x;
    await new Promise((r) => setTimeout(r, 15 + Math.random() * 40 * (t + 1)));
  }
  return { st: 409, resp: { erro: "Muita gente mexendo ao mesmo tempo. Tenta de novo." } };
}
/* o que cada um recebe da loja: o mestre, tudo; o player, a prateleira de hoje (e os fundos, se a ficha dele abriu) */
async function lojaPara(store, doc, mestre, eu) {
  const d = (await store.get("dados:fichas", { type: "json" })) || {}, agora = Date.now();
  if (mestre) return { ...(doc || {}), est: estadoLoja(d.loja, agora) };
  return lojaPublica(doc, d.loja, eu ? (Array.isArray(d.v) ? d.v : []).filter((f) => f && f.dono === eu) : [], agora);
}

/* jornal: o player só recebe edição publicada e cuja data de saída já chegou, e só os campos impressos.
   Marca de evento, condição e nota do mestre ficam aqui (mesma lista de fonte/jornal-regras.js) */
const JOR_ED = ["id", "num", "data", "pub", "preco", "sai", "em"], JOR_MAT = ["id", "sec", "tit", "sub", "txt", "img", "leg", "autor", "dest"];
const so = (o, C) => Object.fromEntries(C.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
export function jornalPublico(v, agora = Date.now()) {
  if (!v || !Array.isArray(v.edicoes)) return null;
  return { edicoes: v.edicoes.filter((e) => e && e.pub && !(Number(e.sai) > agora)).map((e) => ({ ...so(e, JOR_ED), materias: (Array.isArray(e.materias) ? e.materias : []).filter(Boolean).map((m) => so(m, JOR_MAT)) })) };
}

/* mesas: o player só recebe ficha e item do Cofre da mesa dele (ou sem mesa) */
async function quemVe(store, req) {
  const eu = await perfilDaMesa(store, { perfil: req.headers.get("x-mesa-perfil"), prova: req.headers.get("x-mesa-prova") });
  return { eu: eu?.id || null, M: await lerMesas(store) };
}
/* o que sai pro player: nota do mestre e missão solo só pro dono, e da reputação só o número (o histórico é do mestre) */
export const fichaPro = (f, eu) => {
  const p = fichaPublica(eu && f.dono === eu ? f : lojaCala(f));
  if (p.pubNpc) return p;
  if (!eu || f.dono !== eu) { delete p.notasMestre; delete p.soloLib; }
  if (p.rep && typeof p.rep === "object") p.rep = { v: p.rep.v };
  return p;
};
/* NPC só existe pro player quando está num time que ele enxerga. Fora disso nem o id sai: o nome já seria spoiler */
const npcVisivel = (f, L, Q) => !!f.time && (f.mesa ? fichaVisivel(f, Q.M, Q.eu) : (() => { const time = L.filter((x) => !x.npc && x.time === f.time); return !time.length || time.some((x) => fichaVisivel(x, Q.M, Q.eu)); })());
export const fichasDaMesa = (L, Q) => {
  const v = [], ocultas = [];
  for (const f of L) { if (f.npc) { if (npcVisivel(f, L, Q)) v.push(fichaPro(f, Q.eu)); } else if (fichaVisivel(f, Q.M, Q.eu)) v.push(fichaPro(f, Q.eu)); else ocultas.push(f.id); }
  return { v, ocultas };
};
const apagadasPro = (A) => Object.fromEntries(Object.entries(A || {}).filter(([id]) => !/^(npc|canon|cofre)-/.test(id)));
const cofreDaMesa = (A, Q) => A && Array.isArray(A.itens) ? { ...A, itens: A.itens.filter((x) => itemVisivel(x, Q.M, Q.eu)) } : A;

/* o que sai de cada item é a lista de cofrePublico (fonte/criacao-regras.js), a mesma que o site usa. Arco, formas, marcas e potes ficam. */
function arquivosPublicos(v) {
  if (!v || !Array.isArray(v.itens)) return null;
  const itens = v.itens.map(cofrePublico).filter(Boolean), mural = muralPublico(v.mural, itens);
  return { itens, ...(mural ? { mural } : {}) };
}

/* ---------- backup diário ----------
   Na primeira gravação de cada dia (horário de Brasília), antes de mexer em qualquer coisa, a mesa inteira é copiada
   pra "backup:AAAA-MM-DD". Ficam os 14 últimos dias; o mestre lista, baixa e restaura. */
const BACKUP_DIAS = 14;
const diaBR = (t = Date.now()) => new Date(t - 3 * 36e5).toISOString().slice(0, 10);
async function fotoDaMesa(store) {
  const out = { em: Date.now() };
  for (const c of CHAVES) {
    if (c === "fichas") { const f = await lerFichas(store); out.fichas = f.v; out.apagadas = f.apagadas; out.lojaEst = (await store.get("dados:fichas", { type: "json" }))?.loja ?? null; }
    else out[c] = (await store.get("dados:" + c, { type: "json" }))?.v ?? null;
  }
  return out;
}
async function listaBackups(store) { const L = await store.get("backup:lista", { type: "json" }); return Array.isArray(L) ? L : []; }
export async function guardaBackup(store, chave, motivo = "diário") {
  const foto = await fotoDaMesa(store);
  if (!foto.fichas?.length && !foto.arquivos && !foto.cronica) return null; /* mesa vazia: nada a guardar */
  await store.setJSON("backup:" + chave, foto);
  let L = (await listaBackups(store)).filter((x) => x.k !== chave);
  L.unshift({ k: chave, em: foto.em, motivo, fichas: foto.fichas?.length || 0, cofre: foto.arquivos?.itens?.length || 0, kb: Math.round(JSON.stringify(foto).length / 1024) });
  L.sort((a, b) => b.em - a.em);
  const diarios = L.filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x.k)), sobra = diarios.slice(BACKUP_DIAS);
  const avulsos = L.filter((x) => !/^\d{4}-\d{2}-\d{2}$/.test(x.k)), sobraAv = avulsos.slice(10);
  for (const x of [...sobra, ...sobraAv]) { try { await store.delete?.("backup:" + x.k); } catch (e) { /* segue */ } }
  L = L.filter((x) => !sobra.includes(x) && !sobraAv.includes(x));
  await store.setJSON("backup:lista", L);
  return L[0];
}
async function backupDoDia(store) {
  try { const d = diaBR(); if (!(await listaBackups(store)).some((x) => x.k === d)) await guardaBackup(store, d); }
  catch (e) { console.error("backup", e); } /* backup nunca derruba o salvamento */
}
async function restauraBackup(store, chave) {
  const foto = await store.get("backup:" + chave, { type: "json" });
  if (!foto) return null;
  await guardaBackup(store, "antes-de-restaurar-" + Date.now().toString(36), "antes de restaurar " + chave);
  const agora = Date.now();
  /* backup de antes da loja diária não tem o estado dela: fica o que está valendo */
  const lojaEst = foto.lojaEst ?? (await store.get("dados:fichas", { type: "json" }))?.loja;
  for (const c of CHAVES) {
    if (c === "fichas") await store.setJSON("dados:fichas", { v: (foto.fichas || []).map((f) => ({ ...f, em: agora })), apagadas: {}, em: agora, ...(lojaEst ? { loja: lojaEst } : {}) });
    else if (c === "arquivos") { const rev = agora; await store.setJSON("dados:arquivos", { v: foto.arquivos, em: agora, rev }, { metadata: { rev } }); }
    else await store.setJSON("dados:" + c, { v: foto[c], em: agora });
    await store.set("rev:" + c, String(agora));
  }
  return { fichas: foto.fichas?.length || 0 };
}

/* compara fichas sem o carimbo de hora */
const assinatura = (f) => { const { em, ...r } = f || {}; return JSON.stringify(r); };
/* retrato em base64 pesa muito: no histórico fica só a marca de que tinha */
const semImagemPesada = (f) => { const c = { ...f }; if (typeof c.ret === "string" && c.ret.startsWith("data:") && c.ret.length > 2000) c.ret = "(imagem)"; return c; };

export function criar(abrir = () => getStore({ name: "konfusao", consistency: "strong" })) {
return async (req) => {
  const store = abrir();

  if (req.method === "GET") {
    const k = new URL(req.url).searchParams.get("k");
    if (k === "revs") {
      const r = await Promise.all(CHAVES.map((c) => lerRev(store, c)));
      return json(Object.fromEntries(CHAVES.map((c, i) => [c, r[i]])));
    }
    const token = req.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    const mestre = !!(["tudo", "arquivos", "fichas", "lixeira", "jornal", "loja"].includes(k) && token && await aparelhoDoMestre(store, token));
    const Q = mestre ? null : await quemVe(store, req);
    if (k === "tudo") { /* uma chamada só pra carregar a mesa inteira */
      const out = { revs: {}, arquivosMestre: mestre };
      await Promise.all(CHAVES.map(async (c) => {
        out.revs[c] = await lerRev(store, c);
        if (c === "fichas") { const f = await lerFichas(store); if (mestre) out.fichas = f.v; else { const x = fichasDaMesa(f.v, Q); out.fichas = x.v; out.ocultas = x.ocultas; } out.apagadas = mestre ? f.apagadas : apagadasPro(f.apagadas); }
        else {
          const d = await store.get("dados:" + c, { type: "json" });
          out[c] = d?.v ?? null;
          if (c === "arquivos" && d?.rev !== undefined) out.revs[c] = d.rev;
        }
      }));
      if (!mestre) { out.arquivos = arquivosPublicos(cofreDaMesa(out.arquivos, Q)); out.jornal = jornalPublico(out.jornal); }
      out.loja = await lojaPara(store, out.loja, mestre, Q?.eu);
      return json(out);
    }
    if (k === "historico") { /* versões antigas de uma ficha, só pro mestre */
      if (!(token && await aparelhoDoMestre(store, token))) return json({ erro: "Só o mestre vê o histórico." }, 403);
      const id = new URL(req.url).searchParams.get("id") || "";
      const h = (await store.get("dados:historico", { type: "json" })) || {};
      return json({ v: id ? (h[id] || []) : Object.fromEntries(Object.entries(h).map(([i, L]) => [i, L.length])) });
    }
    if (k === "backups") {
      if (!(token && await aparelhoDoMestre(store, token))) return json({ erro: "Só o mestre vê os backups." }, 403);
      const qual = new URL(req.url).searchParams.get("baixar");
      if (qual) { const f = await store.get("backup:" + qual, { type: "json" }); return f ? json(f) : json({ erro: "Backup não encontrado." }, 404); }
      return json({ v: await listaBackups(store), hoje: diaBR() });
    }
    if (k === "lixeira") return mestre ? json({ v: await lerLixo(store) }) : json({ erro: "Só o mestre vê a lixeira." }, 403);
    if (!ok(k)) return json({ erro: "chave inválida" }, 400);
    if (k === "fichas") { const f = await lerFichas(store); const x = mestre ? { v: f.v, ocultas: [] } : fichasDaMesa(f.v, Q); return json({ ...f, apagadas: mestre ? f.apagadas : apagadasPro(f.apagadas), v: x.v, ocultas: x.ocultas, rev: await lerRev(store, k) }); }
    const d = (await store.get("dados:" + k, { type: "json" })) || { v: null, em: 0 };
    const rev = d.rev ?? await lerRev(store, k);
    if (k === "arquivos") return json({ ...d, v: mestre ? d.v : arquivosPublicos(cofreDaMesa(d.v, Q)), rev, mestre });
    if (k === "jornal") return json({ ...d, v: mestre ? d.v : jornalPublico(d.v), rev });
    if (k === "loja") return json({ v: await lojaPara(store, d.v, mestre, Q?.eu), em: d.em, rev });
    return json({ ...d, rev });
  }

  if (req.method !== "POST") return new Response("Método não aceito", { status: 405 });
  let b;
  try { b = await req.json(); } catch { return json({ erro: "JSON inválido" }, 400); }
  if (b && b.k === "backup") { /* {k:"backup", mestre, agora:true} ou {k:"backup", mestre, restaurar:"AAAA-MM-DD"} */
    if (!(b.mestre && (await aparelhoDoMestre(store, b.mestre)))) return json({ erro: "Só o mestre mexe em backup." }, 403);
    if (b.restaurar) { const r = await restauraBackup(store, String(b.restaurar)); return r ? json({ ok: true, ...r }) : json({ erro: "Backup não encontrado." }, 404); }
    if (b.agora) { const x = await guardaBackup(store, "manual-" + Date.now().toString(36), "feito na mão"); return json({ ok: true, v: x }); }
    return json({ erro: "Nada pedido." }, 400);
  }
  if (b && ["compra", "encomenda", "loja-mestre"].includes(b.k)) { /* o servidor confere preço, prateleira, ryō e dono */
    const eMestre = b.mestre ? !!(await aparelhoDoMestre(store, b.mestre)) : false;
    if (b.k === "loja-mestre" && !eMestre) return json({ erro: "chave inválida" }, 400);
    const perfil = eMestre ? null : await perfilDaMesa(store, b);
    if (!eMestre && !perfil) return json({ erro: "Entre na sua conta pra comprar." }, 403);
    const doc = (await store.get("dados:loja", { type: "json" }))?.v ?? null;
    /* aparelho com a página antiga manda {item, qtd} sem tx: continua valendo, sem a proteção de repetição */
    const tx = b.tx === undefined ? "sv-" + crypto.randomUUID() : b.tx;
    await backupDoDia(store);
    const r = await mexeFichas(store, ({ v, apagadas, loja }) => {
      const agora = Date.now(), f = v.find((x) => x.id === b.ficha);
      let x;
      if (b.k === "loja-mestre") x = lojaMestre(doc, loja, v, b, agora);
      else {
        if (!f) return { st: 404, resp: { erro: "Ficha não encontrada." } };
        if (!eMestre && f.dono !== perfil.id) return { st: 403, resp: { erro: "Só o dono da ficha compra com o ryō dela." } };
        x = b.k === "compra" ? lojaCompra(doc, loja, f, { tx, total: b.total, linhas: Array.isArray(b.itens) ? b.itens : [{ id: b.item, q: b.qtd }] }, agora)
          : b.enc !== undefined ? lojaRetira(doc, loja, f, { tx, enc: b.enc }, agora) : lojaEncomenda(doc, loja, f, { tx, item: b.item }, agora);
      }
      if (x.erro) return { st: x.st, resp: { erro: x.erro } };
      const velha = x.f && v.find((y) => y.id === x.f.id);
      const nova = x.f && (x.repetida ? x.f : { ...x.f, em: Math.max(agora, (velha?.em || 0) + 1) });
      const L = nova ? v.map((y) => (y.id === nova.id ? nova : y)) : v;
      const minhas = perfil ? L.filter((y) => y.dono === perfil.id) : [];
      return {
        resp: { ok: true, ...(x.repetida ? { repetida: true } : {}), ...(x.abriu ? { abriu: true } : {}),
          ...(nova ? { ficha: eMestre ? nova : fichaPro(nova, perfil.id) } : {}), loja: eMestre ? { est: x.e } : lojaPublica(doc, x.e, minhas, agora) },
        ...(x.repetida ? {} : { grava: { v: L, apagadas, loja: x.e, em: agora } }),
      };
    });
    if (!r.grava) return json(r.resp, r.st || 200);
    return json({ ...r.resp, rev: await marcaRev(store, "fichas"), revLoja: await marcaRev(store, "loja") });
  }
  if (!b || !ok(b.k)) return json({ erro: "chave inválida" }, 400);
  await backupDoDia(store);
  const txt = JSON.stringify(b.fichas ?? b.v ?? null);
  if (txt.length > 4_500_000) return json({ erro: "grande demais (tire imagens pesadas)" }, 413);

  if (b.k === "fichas") {
    const eMestre = b.mestre ? !!(await aparelhoDoMestre(store, b.mestre)) : false;
    const perfil = eMestre ? null : await perfilDaMesa(store,b);
    if (!eMestre && b.prova && !perfil) return json({ erro: "Perfil inválido. Entre novamente." }, 403);
    const vem = Array.isArray(b.fichas) ? b.fichas : Array.isArray(b.v) ? b.v : [];
    let apagar = Array.isArray(b.apagar) ? b.apagar : [];
    let desapagar = Array.isArray(b.desapagar) ? b.desapagar : [];
    let restaurar = Array.isArray(b.restaurar) ? b.restaurar : [];
    let negado = false;
    /* só aparelho do mestre apaga ou restaura ficha */
    if ((apagar.length || desapagar.length || restaurar.length) && !eMestre) { apagar = []; desapagar = []; restaurar = []; negado = true; }
    const g = await mexeFichas(store, async ({ v, apagadas }) => { /* roda de novo se alguém gravou no meio */
    let jutsusBarrados = false, djBarrados = false, pontosBarrados = false, alheias = false;
    const recusadas = [], ems = {};
    const mapa = new Map(v.map((f) => [f.id, f]));
    const agora = Date.now();
    const versoes = []; /* fichas que mudaram: a versão anterior vai pro histórico */
    let lixo = null;
    for (const id of apagar) {
      if (typeof id !== "string" || !id) continue;
      const velha = mapa.get(id);
      if (velha) { lixo = lixo || (await lerLixo(store)); lixo = lixo.filter((x) => x.f.id !== id); lixo.unshift({ f: velha, em: agora }); }
      apagadas[id] = agora;
      mapa.delete(id);
    }
    for (const id of restaurar) { /* lixeira -> volta inteira, com carimbo novo pra vencer a marca de apagado */
      lixo = lixo || (await lerLixo(store));
      const x = lixo.find((q) => q.f.id === id); if (!x) continue;
      delete apagadas[id];
      mapa.set(id, { ...x.f, em: agora });
      lixo = lixo.filter((q) => q.f.id !== id);
    }
    for (const id of desapagar) delete apagadas[id]; /* Desfazer do mestre */
    for (let f of vem) {
      if (!f || typeof f.id !== "string" || !/^[\w.:-]{1,90}$/.test(f.id) || f.id === TESTE_ID) continue;
      if (f.pubNpc) continue; /* cópia rala de NPC (a que o player recebe) nunca vira ficha, nem vinda do mestre */
      numeraFicha(f);
      /* _base = versão do servidor em que o aparelho se baseou. Sem ela (aparelho antigo), vale o carimbo dele. */
      const base = typeof f._base === "number" ? f._base : null;
      if ("_base" in f) { const { _base, ...resto } = f; f = resto; }
      if (apagadas[f.id] && (f.em || 0) <= apagadas[f.id]) continue; /* ficha apagada pelo mestre não volta */
      const l = mapa.get(f.id);
      if (!eMestre && l?.npc) continue; /* NPC é do mestre: player não grava nem vincula */
      /* só o dono grava a ficha. Ficha sem dono: quem vincular (mandar com o próprio perfil como dono) vira dono. */
      if (!eMestre && l) {
        const meu = perfil?.id;
        const liberada = l.dono ? l.dono === meu : !!(meu && f.dono === meu);
        if (!liberada) { if ((f.em || 0) > (l.em || 0)) alheias = true; continue; }
      }
      if (!eMestre && !l) { if (perfil) f = { ...f, dono: perfil.id }; else if (f.dono) { const { dono, donoNome, ...resto } = f; f = resto; } }
      /* ficha nova de player não nasce com elemento raro escrito à mão: isso é sangue do clã ou presente do mestre */
      if (!eMestre && !l && f.afin) f = { ...f, afin: afinDeNascenca(f) };
      const emDia = !l || (base !== null ? base >= (l.em || 0) : (f.em || 0) >= (l.em || 0));
      if (!emDia) { recusadas.push(f.id); continue; } /* alguém salvou depois da base daqui: avisa em vez de descartar calado */
      {
        /* só o mestre ensina jutsu: quem não é mestre não acrescenta, não tira e não muda rank nem treino */
        if (!eMestre) {
          const certo = validaIniciais(f, l);
          const pedidos=chavesLinhagem(f);
          const meu=perfil;
          const podeComprar=l ? !!l.dono&&l.dono===meu?.id : f.dono===meu?.id&&!!meu;
          const linhagem=podeComprar?validaCompras(l||f,l,pedidos):chavesLinhagem(l);
          if(l)for(const campo of ['nivel','cla','cls','afin'])if(f[campo]!==l[campo])f={...f,[campo]:l[campo],em:agora+1};
          const marcosLinhagem=marcosLinhagemValidos(l);
          if(pedidos.length||linhagem.length||f.marcosLinhagem||marcosLinhagem.length)
            f={...f,linhagem,marcosLinhagem,em:JSON.stringify(pedidos)===JSON.stringify(linhagem)?f.em:agora+1};
          const iniOk = l?.iniOk || (f.iniOk && JSON.stringify(f.jutsus || []) === JSON.stringify(certo) ? 1 : undefined);
          if (JSON.stringify(f.jutsus || []) !== JSON.stringify(certo)) {
            jutsusBarrados = true;
            f = { ...f, jutsus: certo, em: agora + 1 };
          }
          f = { ...f, iniOk };
          /* doujutsu, estágio e selo são do mestre; a casa (ramo) só se escolhe uma vez */
          const g = { ...f }; let mexeu = false;
          for (const c of ["dj", "djEst", "djM", "seloOff"]) {
            const ref = l ? l[c] : undefined;
            if (JSON.stringify(g[c]) !== JSON.stringify(ref)) { mexeu = true; if (ref === undefined) delete g[c]; else g[c] = ref; }
          }
          if (l && l.ramo && g.ramo !== l.ramo) { mexeu = true; g.ramo = l.ramo; }
          /* dono da ficha: quem já tem dono não perde o controle pra outro player (só o mestre troca) */
          let donoMexeu = false;
          if (l && l.dono && g.dono !== l.dono) { donoMexeu = true; g.dono = l.dono; if (l.donoNome) g.donoNome = l.donoNome; else delete g.donoNome; }
          if (mexeu || donoMexeu) { if (mexeu) djBarrados = true; f = { ...g, em: agora + 1 }; }
        }
        if (!eMestre) {
          const eu = perfil;
          const podeEditar = !l?.dono || l.dono === eu?.id;
          /* campos que só o mestre mexe: liberação de treino/missão, pontos extras e ryō */
          const soMestre = ["mesa", "treinoLib", "soloLib", "pkExtra", "ryo", "marcosLinhagem", "reqTxt", "jutLib", "bijuu", "rep", "time", "lesoes", "ferida", "xp", "notasMestre", "npc", "arqId", "sabe", "romp", "assin", "assinP", "assinTr", "djM", "djP", "djTr", "patente", "estiloTai"];
          const doMestre = [...camposBingo, ...camposSegredo, ...soMestre];
          const protegidos = podeEditar ? doMestre : [...doMestre, "idade", "hist", "bio", "equipamento"];
          for (const campo of protegidos) {
            if (l?.[campo] === undefined) delete f[campo];
            else f[campo] = l[campo];
          }
          if (!l) f.patente = "Genin"; /* ficha nova sempre nasce genin, igual na criação */
          f = devolveLacre(f, l);
          /* ponto, perk, trava e controle de chakra: a mesma regra da tela, conferida aqui */
          const pt = validaPontos(f, l);
          f = pt.f; if (pt.barrado) pontosBarrados = true;
          /* bolsa: com ficha já salva, o player só gasta (usa) item; ficha nova não traz item de loja */
          if (l) f = { ...f, itens: itensDoPlayer(l.itens, f.itens) };
          else if (Array.isArray(f.itens)) f = { ...f, itens: f.itens.map((x) => { if (!x || typeof x !== "object") return x; const { loja, ...resto } = x; return resto; }) };
        }
        /* peça de assinatura: o player muda nome, história e desenho; a regra dela, depois de concedida, é do mestre */
        if (!eMestre) equipDoPlayer(l, f);
        alinhaEquip(f); /* mudou de classe: a peça fica guardada na ficha em vez de sumir */
        if (f.equipamento) {
          const e = validaEquipamento(f, f.equipamento);
          if (e) f.equipamento = e;
          else delete f.equipamento;
        }
        /* o carimbo é sempre do relógio do servidor: relógio errado de PC ou celular não trava mais ninguém */
        f = { ...f, em: Math.max(agora, (l?.em || 0) + 1) };
        ems[f.id] = f.em;
        if (l && assinatura(l) !== assinatura(f)) versoes.push({ id: f.id, em: l.em || 0, quem: eMestre ? "mestre" : String(perfil?.apelido || b.apelido || perfil?.id || "player").slice(0, 40), f: semImagemPesada(l) });
        mapa.set(f.id, f);
      }
    }
    /* guarda só as marcas de apagado dos últimos 180 dias */
    for (const id in apagadas) if (agora - apagadas[id] > 180 * 864e5) delete apagadas[id];
    return { resp: { ok: true, negado, jutsusBarrados, djBarrados, pontosBarrados, alheias, recusadas, ems }, grava: { v: [...mapa.values()], apagadas, em: agora }, versoes, lixo, mapa, agora };
    });
    if (!g.grava) return json(g.resp, g.st);
    const { versoes, lixo, mapa, agora } = g;
    if (lixo) await store.setJSON("dados:lixeira", { v: lixo.slice(0, LIXO_MAX), em: agora });
    if (versoes.length) { /* guarda as 15 últimas de cada ficha; erro aqui não derruba o salvamento */
      try {
        const h = (await store.get("dados:historico", { type: "json" })) || {};
        for (const x of versoes) { const L = h[x.id] || (h[x.id] = []); if (L[0]?.em === x.em) continue; L.unshift({ em: x.em, salvo: agora, quem: x.quem, f: x.f }); if (L.length > 15) L.length = 15; }
        for (const id of Object.keys(h)) if (!mapa.has(id) && !(lixo || []).some((z) => z.f?.id === id) && h[id][0]?.salvo < agora - 90 * 864e5) delete h[id];
        await store.setJSON("dados:historico", h);
      } catch (e) { console.error("histórico", e); }
    }
    return json({ ...g.resp, rev: await marcaRev(store, "fichas") });
  }

  if (SO_MESTRE.has(b.k) && !(b.mestre && (await aparelhoDoMestre(store, b.mestre)))) return json({ erro: "só o mestre grava isso", negado: true }, 403);
  if (b.k === "arquivos") {
    if (!Array.isArray(b.v?.itens)) return json({ erro: "Cofre inválido" }, 400);
    const atual = await store.getWithMetadata("dados:arquivos", { type: "json" });
    const base = atual?.data?.rev ?? (Number(await store.get("rev:arquivos")) || 0);
    if (b.base !== base) return json({ erro: "Outra pessoa salvou o Cofre enquanto você editava." }, 409);
    if (atual && !atual.etag) return json({ erro: "Cofre indisponível" }, 503);
    const rev = Math.max(Date.now(), base + 1);
    const condicao = atual ? { onlyIfMatch: atual.etag } : { onlyIfNew: true };
    const { modified } = await store.setJSON("dados:arquivos", { v: b.v, em: Date.now(), rev }, {
      ...condicao, metadata: { rev }
    });
    return modified ? json({ ok: true, rev }) : json({ erro: "Outra pessoa salvou o Cofre enquanto você editava." }, 409);
  }
  if (b.k === "mesa" && b.v && typeof b.v === "object") { if (!Array.isArray(b.v.pecas)) return json({ erro: "Mesa inválida" }, 400); b.v.mesa = limpaMesa(b.v.mesa) || limpaMesa({}); }
  if (b.k === "loja" && b.v && typeof b.v === "object") {
    /* a vitrine que o player recebe é só um pedaço: nunca pode voltar por cima da loja inteira */
    if (b.v.srv) return json({ erro: "Essa é a vitrine do player. Recarregue a página pra editar a loja inteira." }, 409);
    delete b.v.est;
  }
  await store.setJSON("dados:" + b.k, { v: b.v, em: Date.now() });
  return json({ ok: true, rev: CHAVES.includes(b.k) ? await marcaRev(store, b.k) : 0 });
};
}

export default criar();
export const config = { path: "/api/dados" };
