/* Mesas: tag invisível que o mestre dá pra cada conta.
   Conteúdo marcado com uma mesa só chega pra quem tem a tag dela (e pro mestre).
   Conteúdo sem mesa chega pra todo mundo. O player nunca recebe a lista de tags. */
export const MESAS_PADRAO = { nomes: { '1': 'Mesa 1', '2': 'Mesa 2' }, perfis: {} };
const ID = /^[a-z0-9-]{1,12}$/;

export async function lerMesas(store) {
  const d = await store.get('mesas', { type: 'json' });
  return { nomes: { ...(d?.nomes || MESAS_PADRAO.nomes) }, perfis: { ...(d?.perfis || {}) } };
}

/* limpa o que o mestre mandou: ids curtos, só mesas que existem */
export function normalizaMesas(b) {
  const nomes = {};
  for (const [k, v] of Object.entries(b?.nomes || {})) if (ID.test(k) && typeof v === 'string' && v.trim()) nomes[k] = v.trim().slice(0, 30);
  if (!Object.keys(nomes).length) Object.assign(nomes, MESAS_PADRAO.nomes);
  const perfis = {};
  for (const [p, L] of Object.entries(b?.perfis || {})) {
    if (!/^u[a-f0-9]{16}$/.test(p) || !Array.isArray(L)) continue;
    const t = [...new Set(L.filter((x) => typeof x === 'string' && nomes[x]))];
    if (t.length) perfis[p] = t;
  }
  return { nomes, perfis };
}

export const tagsDe = (M, perfil) => (perfil && M.perfis[perfil]) || [];
/* sem tag = todo mundo vê; com tag = precisa ter pelo menos uma igual */
export const vePorTags = (tags, minhas) => !tags.length || tags.some((t) => minhas.includes(t));

/* ficha: a mesa marcada nela; sem marca, vale a mesa do dono. O dono sempre vê a própria. */
export function fichaVisivel(f, M, eu) {
  if (!f) return false;
  if (eu && f.dono === eu) return true;
  const tags = f.mesa ? [f.mesa] : tagsDe(M, f.dono);
  return vePorTags(tags, tagsDe(M, eu));
}

export const itemVisivel = (x, M, eu) => vePorTags(x?.mesa ? [x.mesa] : [], tagsDe(M, eu));

/* rede: perfil de player segue a mesa da conta; NPC segue a mesa marcada nele.
   Post e comentário só aparecem se o autor aparece (o mestre sem perfil aparece pra todos, a não ser que marque mesa no post). */
export function filtraRede(R, M, eu) {
  const minhas = tagsDe(M, eu);
  const contaVe = (id) => {
    if (!id || id === 'mestre' || id === eu) return true;
    const c = R.contas?.[id];
    if (!c) return vePorTags(tagsDe(M, id), minhas);
    return vePorTags(c.npc ? (c.mesa ? [c.mesa] : []) : tagsDe(M, id), minhas);
  };
  const contas = Object.fromEntries(Object.entries(R.contas || {}).filter(([id]) => contaVe(id)));
  const posts = (R.posts || [])
    .filter((p) => contaVe(p.de) && vePorTags(p.mesa ? [p.mesa] : [], minhas))
    .map((p) => ({ ...p, coms: (p.coms || []).filter((c) => contaVe(c.de)) }));
  return { ...R, contas, posts };
}
