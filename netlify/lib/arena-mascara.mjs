// O que o player recebe da arena: combatente escondido vira só um marcador sem nome nem números,
// as linhas do registro que citam o nome dele somem, e as notas do mestre não saem do servidor.
// O mestre recebe tudo.
import { estigmaPublico } from "./arena-limpa.mjs";
/* linha de dado com lado a mais (d21 ou maior) ou com bônus sem nome entrega a marca que o mestre ainda não mostrou: sai só o total */
const CONTA = /\bd\d+[= ]\d+ [+−-]?\d+ = (\d+)(?: \((?:[^()]|\([^()]*\))*\))?/g, LADO = /\bd(?:2[1-9]|[3-9]\d)[= ]\d/;
export const contaFechada = (t) => (LADO.test(t) || t.includes("efeito desconhecido") ? t.replace(CONTA, "conta fechada = $1").replace(/ · crítico no \d+/i, "") : t);
export function mascaraArena(s) {
  if (typeof s !== "string") return s;
  let luta;
  try { luta = JSON.parse(s); } catch { return s; }
  if (!luta || !Array.isArray(luta.comb)) return s;
  let mudou = false;
  /* anotações que só o mestre lê */
  for (const c of luta.comb) if (c && !c.escondido) for (const k of ["notas", "cofreId", "xpDado"]) if (c[k] !== undefined && c[k] !== "") { delete c[k]; mudou = true; }
  /* ficha inteira do NPC (perks, jutsus, segredo): só quem controla o combatente precisa dela */
  for (const c of luta.comb) if (c?.fichaNpc && !c.dono) { delete c.fichaNpc; mudou = true; }
  /* e o resumo dela que a luta carrega: perks de origem, classe, bolsa, técnicas escritas e de que modelo do banco saiu */
  for (const c of luta.comb) if (c && !c.escondido && !c.dono && !c.fichaId && !c.mestreDe) for (const k of ["baseFicha", "basePerks", "baseClasse", "itens", "habs", "meta", "bancoId", "maeUlt"]) if (c[k] !== undefined) { delete c[k]; mudou = true; }
  /* marca especial: a regra fica no servidor, o player recebe só o efeito que o mestre liberou */
  const marcas = luta.comb.filter((c) => c?.estigma !== undefined && !c.estigma?.pub), abertas = marcas.length > 0 && marcas.every((c) => c.estigma?.vis?.on);
  for (const c of luta.comb) if (c?.estigma !== undefined) { const p = estigmaPublico(c.estigma); if (p) c.estigma = p; else delete c.estigma; mudou = true; }
  /* aparência: sai só a imagem que está valendo (ret). As outras formas, os nomes delas e o rosto normal ficam no servidor */
  for (const c of luta.comb) {
    if (!c) continue;
    if (c.apar !== undefined) { delete c.apar; mudou = true; }
    if (c.forma?.id !== undefined) { c.forma = { n: c.forma.n || "", t: c.forma.t || 0 }; mudou = true; }
    const f = c.fichaNpc; if (!f || typeof f !== "object") continue;
    for (const k of ["apar", "aparSeg"]) if (f[k] !== undefined) { delete f[k]; mudou = true; }
    if (f.ret && f.ret !== c.ret) { delete f.ret; mudou = true; }
  }
  if (Array.isArray(luta.log)) {
    /* linha do mestre, anotação (✎ ✦) e defesa ou DT de inimigo sem dono: a tela já escondia, agora nem sai */
    const dePlayer = luta.comb.filter((c) => c && (c.lado === "a" || c.dono || luta.comb.find((d) => d?.id === c.mestreDe)?.dono)).map((c) => String(c.nome || "")).filter(Boolean);
    const sai = (l) => { const t = String(l?.t ?? l ?? ""); return !l?.mestre && !/^\s*[✎✦]/.test(t) && (!/preparou|prepara|DT/.test(t) || dePlayer.some((n) => t.includes(n))); };
    const L = luta.log.filter(sai).map((l) => { if (abertas || typeof l?.t !== "string") return l; const t = contaFechada(l.t); return t === l.t ? l : { ...l, t }; });
    if (L.length !== luta.log.length || L.some((l, i) => l !== luta.log[i])) { luta.log = L; mudou = true; }
  }
  if (!abertas && luta.rolagem && (luta.rolagem.atk?.d > 20 || luta.rolagem.def?.d > 20)) { delete luta.rolagem; mudou = true; }
  for (const c of luta.comb) for (const k of ["segredo", "tat", "aparSeg"]) if (c?.fichaNpc && c.fichaNpc[k] !== undefined) { delete c.fichaNpc[k]; mudou = true; }
  if (luta.cenario?.nota) { delete luta.cenario.nota; mudou = true; }
  /* prática de quem está escondido não sai: a linha entrega a ficha */
  if (Array.isArray(luta.prat)) { const esc = new Set(luta.comb.filter((c) => c?.escondido && c.fichaId).map((c) => c.fichaId)); if (esc.size && luta.prat.some((l) => esc.has(l?.f))) { luta.prat = luta.prat.filter((l) => !esc.has(l?.f)); mudou = true; } }
  if (luta.xpLuta !== undefined) { delete luta.xpLuta; mudou = true; }
  const ocultos = luta.comb.filter((c) => c && c.escondido);
  if (!ocultos.length) return mudou ? JSON.stringify(luta) : s;
  const ids = new Set(ocultos.map((c) => c.id)), nomes = ocultos.map((c) => String(c.nome || "")).filter((n) => n.length > 1);
  const cita = (o) => nomes.some((n) => JSON.stringify(o ?? "").includes(JSON.stringify(n).slice(1, -1)));
  luta.comb = luta.comb.map((c) => c && c.escondido
    ? { id: c.id, lado: c.lado, escondido: true, caido: !!c.caido, nome: "???", vida: 1, vidaMax: 1, ck: 0, ckMax: 0, seq: c.seq || 0, cond: [],
      st: { vidaMax: 1, ckMax: 0, acoes: 1, res: 0, perks: {} }, escudo: { v: 0, t: 0 }, ...(c.camada ? { camada: c.camada } : {}) }
    : c);
  if (Array.isArray(luta.log) && nomes.length) luta.log = luta.log.filter((l) => !cita(l));
  for (const M of [luta.mesa, ...(Array.isArray(luta.camadas) ? luta.camadas.map((l) => l?.mesa) : [])]) {
    if (!M) continue;
    for (const id of ids) { if (M.pos) delete M.pos[id]; if (M.rastro) delete M.rastro[id]; }
    if (M.fx && (ids.has(M.fx.de) || M.fx.alvos?.some((a) => ids.has(a.id)))) M.fx = null;
  }
  for (const id of ids) if (luta.placar) delete luta.placar[id];
  for (const k of ["rolagem", "ult", "ultGolpe"]) if (luta[k] && (cita(luta[k]) || ids.has(luta[k].autor) || ids.has(luta[k].alvo))) delete luta[k];
  if (Array.isArray(luta.rolagensQueda)) luta.rolagensQueda = luta.rolagensQueda.filter((q) => !cita(q));
  return JSON.stringify(luta);
}
