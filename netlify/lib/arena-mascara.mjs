// O que o player recebe da arena: combatente escondido vira só um marcador sem nome nem números,
// e as linhas do registro que citam o nome dele somem. O mestre recebe tudo.
export function mascaraArena(s) {
  if (typeof s !== "string") return s;
  let luta;
  try { luta = JSON.parse(s); } catch { return s; }
  if (!luta || !Array.isArray(luta.comb)) return s;
  const ocultos = luta.comb.filter((c) => c && c.escondido);
  if (!ocultos.length) return s;
  const nomes = ocultos.map((c) => String(c.nome || "")).filter((n) => n.length > 1);
  luta.comb = luta.comb.map((c) => c && c.escondido
    ? { id: c.id, lado: c.lado, escondido: true, caido: !!c.caido, nome: "???", vida: 1, vidaMax: 1, ck: 0, ckMax: 0, seq: c.seq || 0, cond: [] }
    : c);
  if (Array.isArray(luta.log) && nomes.length) luta.log = luta.log.filter((l) => !nomes.some((n) => JSON.stringify(l).includes(n)));
  if (luta.mesa?.pos) for (const c of ocultos) delete luta.mesa.pos[c.id];
  return JSON.stringify(luta);
}
