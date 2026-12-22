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
// k = "mesa" guarda a Mesa Tática livre (fica fora do "tudo")
import { getStore } from "@netlify/blobs";
import { aparelhoDoMestre } from "../lib/mestre.mjs";
import { perfilDaMesa } from "../lib/mesa-permissoes.mjs";
import { chavesLinhagem, validaCompras, marcosLinhagemValidos, validaEquipamento, camposBingo, fichaPublica, numeraFicha, lojaItens, motivoCompra, aplicaCompra, itensDoPlayer } from "../lib/catalogo-inicial.mjs";
import { validaIniciais } from "../lib/jutsus-iniciais.mjs";
import { limpaMesa } from "../lib/arena-limpa.mjs";
import { lerMesas, fichaVisivel, itemVisivel } from "../lib/mesas.mjs";

const CHAVES = ["fichas", "cronica", "mapa", "arquivos", "doujutsus", "jornal", "loja"];
const SO_MESTRE = new Set(["doujutsus", "arquivos", "jornal", "loja", "cronica", "mapa"]); /* só aparelho do mestre grava */
const AVULSAS = new Set(["mesa"]);
const TESTE_ID = "ficha-teste"; /* a ficha de teste (Ryuu) não vai mais pra nuvem */
const ok = (k) => CHAVES.includes(k) || AVULSAS.has(k);
const json = (o, status = 200) => Response.json(o, { status, headers: { "cache-control": "no-store" } });

const lerRev = async (store, k) => {
  if (k === "arquivos") {
    const meta = await store.getMetadata("dados:arquivos");
    if (meta?.metadata?.rev !== undefined) return meta.metadata.rev;
  }
  return Number(await store.get("rev:" + k)) || 0;
};
const marcaRev = async (store, k) => { const r = Date.now(); await store.set("rev:" + k, String(r)); return r; };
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

/* jornal: o player só recebe edição publicada e cuja data de saída já chegou */
export function jornalPublico(v, agora = Date.now()) {
  if (!v || !Array.isArray(v.edicoes)) return null;
  return { ...v, edicoes: v.edicoes.filter((e) => e && e.pub && !(Number(e.sai) > agora)) };
}

/* mesas: o player só recebe ficha e item do Cofre da mesa dele (ou sem mesa) */
async function quemVe(store, req) {
  const eu = await perfilDaMesa(store, { perfil: req.headers.get("x-mesa-perfil"), prova: req.headers.get("x-mesa-prova") });
  return { eu: eu?.id || null, M: await lerMesas(store) };
}
const fichasDaMesa = (L, Q) => { const v = [], ocultas = []; for (const f of L) (fichaVisivel(f, Q.M, Q.eu) ? v.push(fichaPublica(f)) : ocultas.push(f.id)); return { v, ocultas }; };
const cofreDaMesa = (A, Q) => A && Array.isArray(A.itens) ? { ...A, itens: A.itens.filter((x) => itemVisivel(x, Q.M, Q.eu)) } : A;

function arquivosPublicos(v) {
  if (!v || !Array.isArray(v.itens)) return null;
  /* ver: "oculto" (players não veem), "nome" (só nome, imagem e rank) ou "tudo" (menos o segredo). Arquivos antigos usam oculto:true. */
  const ver = (x) => x.ver || (x.oculto ? "oculto" : "tudo");
  return { itens: v.itens.filter((item) => item && item.pasta !== "meu" && ver(item) !== "oculto")
    .map(({ segredo, oculto, rec, ...item }) => ver(item) === "nome"
      ? { id: item.id, pasta: item.pasta, nome: item.nome, img: item.img, rank: item.rank, tags: item.tags, texto: "", ver: "nome" }
      : { ...item, ver: "tudo" }), ...(v.mural && typeof v.mural === "object" ? { mural: v.mural } : {}) };
}

/* ---------- backup diário ----------
   Na primeira gravação de cada dia (horário de Brasília), antes de mexer em qualquer coisa, a mesa inteira é copiada
   pra "backup:AAAA-MM-DD". Ficam os 14 últimos dias; o mestre lista, baixa e restaura. */
const BACKUP_DIAS = 14;
const diaBR = (t = Date.now()) => new Date(t - 3 * 36e5).toISOString().slice(0, 10);
async function fotoDaMesa(store) {
  const out = { em: Date.now() };
  for (const c of CHAVES) {
    if (c === "fichas") { const f = await lerFichas(store); out.fichas = f.v; out.apagadas = f.apagadas; }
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
  for (const c of CHAVES) {
    if (c === "fichas") await store.setJSON("dados:fichas", { v: (foto.fichas || []).map((f) => ({ ...f, em: agora })), apagadas: {}, em: agora });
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
    const mestre = !!(["tudo", "arquivos", "fichas", "lixeira", "jornal"].includes(k) && token && await aparelhoDoMestre(store, token));
    const Q = mestre ? null : await quemVe(store, req);
    if (k === "tudo") { /* uma chamada só pra carregar a mesa inteira */
      const out = { revs: {}, arquivosMestre: mestre };
      await Promise.all(CHAVES.map(async (c) => {
        out.revs[c] = await lerRev(store, c);
        if (c === "fichas") { const f = await lerFichas(store); if (mestre) out.fichas = f.v; else { const x = fichasDaMesa(f.v, Q); out.fichas = x.v; out.ocultas = x.ocultas; } out.apagadas = f.apagadas; }
        else {
          const d = await store.get("dados:" + c, { type: "json" });
          out[c] = d?.v ?? null;
          if (c === "arquivos" && d?.rev !== undefined) out.revs[c] = d.rev;
        }
      }));
      if (!mestre) { out.arquivos = cofreDaMesa(arquivosPublicos(out.arquivos), Q); out.jornal = jornalPublico(out.jornal); }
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
    if (k === "fichas") { const f = await lerFichas(store); const x = mestre ? { v: f.v, ocultas: [] } : fichasDaMesa(f.v, Q); return json({ ...f, v: x.v, ocultas: x.ocultas, rev: await lerRev(store, k) }); }
    const d = (await store.get("dados:" + k, { type: "json" })) || { v: null, em: 0 };
    const rev = d.rev ?? await lerRev(store, k);
    if (k === "arquivos") return json({ ...d, v: mestre ? d.v : cofreDaMesa(arquivosPublicos(d.v), Q), rev, mestre });
    if (k === "jornal") return json({ ...d, v: mestre ? d.v : jornalPublico(d.v), rev });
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
  if (b && b.k === "compra") { /* {k:"compra", ficha, item, qtd, mestre | perfil+prova}: o servidor confere preço, ryō e dono */
    const eMestre = b.mestre ? !!(await aparelhoDoMestre(store, b.mestre)) : false;
    const perfil = eMestre ? null : await perfilDaMesa(store, b);
    if (!eMestre && !perfil) return json({ erro: "Entre na sua conta pra comprar." }, 403);
    const lojaDoc = await store.get("dados:loja", { type: "json" });
    const it = lojaItens(lojaDoc?.v).find((x) => x && x.id === b.item);
    const qtd = Math.trunc(+b.qtd || 1);
    const { v, apagadas } = await lerFichas(store);
    const f = v.find((x) => x.id === b.ficha);
    if (!f) return json({ erro: "Ficha não encontrada." }, 404);
    if (!eMestre && f.dono !== perfil.id) return json({ erro: "Só o dono da ficha compra com o ryō dela." }, 403);
    const motivo = motivoCompra(f, it, qtd);
    if (motivo) return json({ erro: motivo }, 400);
    const agora = Date.now();
    const nova = { ...aplicaCompra(f, it, qtd, agora), em: Math.max(agora, (f.em || 0) + 1) };
    await backupDoDia(store);
    await store.setJSON("dados:fichas", { v: v.map((x) => (x.id === f.id ? nova : x)), apagadas, em: agora });
    if (typeof it.estoque === "number" && Array.isArray(lojaDoc?.v?.itens)) {
      const itens = lojaDoc.v.itens.map((x) => (x.id === it.id ? { ...x, estoque: x.estoque - qtd } : x));
      await store.setJSON("dados:loja", { v: { ...lojaDoc.v, itens }, em: agora });
      await marcaRev(store, "loja");
    }
    return json({ ok: true, ficha: nova, rev: await marcaRev(store, "fichas") });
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
    let jutsusBarrados = false, djBarrados = false, alheias = false;
    const recusadas = [], ems = {};
    const { v, apagadas } = await lerFichas(store);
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
      numeraFicha(f);
      /* _base = versão do servidor em que o aparelho se baseou. Sem ela (aparelho antigo), vale o carimbo dele. */
      const base = typeof f._base === "number" ? f._base : null;
      if ("_base" in f) { const { _base, ...resto } = f; f = resto; }
      if (apagadas[f.id] && (f.em || 0) <= apagadas[f.id]) continue; /* ficha apagada pelo mestre não volta */
      const l = mapa.get(f.id);
      /* só o dono grava a ficha. Ficha sem dono: quem vincular (mandar com o próprio perfil como dono) vira dono. */
      if (!eMestre && l) {
        const meu = perfil?.id;
        const liberada = l.dono ? l.dono === meu : !!(meu && f.dono === meu);
        if (!liberada) { if ((f.em || 0) > (l.em || 0)) alheias = true; continue; }
      }
      if (!eMestre && !l) { if (perfil) f = { ...f, dono: perfil.id }; else if (f.dono) { const { dono, donoNome, ...resto } = f; f = resto; } }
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
          for (const c of ["dj", "djEst", "seloOff"]) {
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
          const soMestre = ["mesa", "treinoLib", "soloLib", "pkExtra", "ryo", "marcosLinhagem", "reqTxt", "jutLib", "bijuu", "rep", "time", "lesoes", "xp", "notasMestre"];
          const protegidos = podeEditar ? [...camposBingo, ...soMestre] : [...camposBingo, ...soMestre, "idade", "hist", "bio", "equipamento"];
          for (const campo of protegidos) {
            if (l?.[campo] === undefined) delete f[campo];
            else f[campo] = l[campo];
          }
          /* bolsa: com ficha já salva, o player só gasta (usa) item; ficha nova não traz item de loja */
          if (l) f = { ...f, itens: itensDoPlayer(l.itens, f.itens) };
          else if (Array.isArray(f.itens)) f = { ...f, itens: f.itens.map((x) => { if (!x || typeof x !== "object") return x; const { loja, ...resto } = x; return resto; }) };
        }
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
    if (lixo) await store.setJSON("dados:lixeira", { v: lixo.slice(0, LIXO_MAX), em: agora });
    await store.setJSON("dados:fichas", { v: [...mapa.values()], apagadas, em: agora });
    if (versoes.length) { /* guarda as 15 últimas de cada ficha; erro aqui não derruba o salvamento */
      try {
        const h = (await store.get("dados:historico", { type: "json" })) || {};
        for (const x of versoes) { const L = h[x.id] || (h[x.id] = []); if (L[0]?.em === x.em) continue; L.unshift({ em: x.em, salvo: agora, quem: x.quem, f: x.f }); if (L.length > 15) L.length = 15; }
        for (const id of Object.keys(h)) if (!mapa.has(id) && !(lixo || []).some((z) => z.f?.id === id) && h[id][0]?.salvo < agora - 90 * 864e5) delete h[id];
        await store.setJSON("dados:historico", h);
      } catch (e) { console.error("histórico", e); }
    }
    return json({ ok: true, negado, jutsusBarrados, djBarrados, alheias, recusadas, ems, rev: await marcaRev(store, "fichas") });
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
  await store.setJSON("dados:" + b.k, { v: b.v, em: Date.now() });
  return json({ ok: true, rev: CHAVES.includes(b.k) ? await marcaRev(store, b.k) : 0 });
};
}

export default criar();
export const config = { path: "/api/dados" };
