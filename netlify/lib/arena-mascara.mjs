// O que o player recebe da arena: combatente escondido vira só um marcador sem nome nem números,
// as linhas do registro que citam o nome dele somem, e as notas do mestre não saem do servidor.
// O mestre recebe tudo.
export function mascaraArena(s) {
  if (typeof s !== "string") return s;
  let luta;
  try { luta = JSON.parse(s); } catch { return s; }
  if (!luta || !Array.isArray(luta.comb)) return s;
  let mudou = false;
  /* anotações que só o mestre lê */
  for (const c of luta.comb) if (c && !c.escondido) for (const k of ["notas", "cofreId", "xpDado"]) if (c[k] !== undefined && c[k] !== "") { delete c[k]; mudou = true; }
  if (luta.cenario?.nota) { delete luta.cenario.nota; mudou = true; }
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
