import { getStore } from '@netlify/blobs';
import { mestreDaMesa, perfilDaMesa } from '../lib/mesa-permissoes.mjs';
import { aplicaRede, redePublica, redeVazia } from '../lib/rede-logica.mjs';
import { lerMesas, filtraRede } from '../lib/mesas.mjs';

const CHAVE = 'rede';
const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });

export function criar(abrir = () => getStore({ name: 'konfusao', consistency: 'strong' })) {
  return async (req) => {
    const store = abrir(), mestre = await mestreDaMesa(store, req);
    if (req.method === 'GET') {
      const u = new URL(req.url);
      const eu = await perfilDaMesa(store, { perfil: req.headers.get('x-mesa-perfil'), prova: req.headers.get('x-mesa-prova') });
      if (!mestre && !eu) return json({ erro: 'Entre na sua conta pra ver a rede.' }, 401);
      const R = (await store.get(CHAVE, { type: 'json' })) || redeVazia();
      if (+u.searchParams.get('rev') === R.rev) return json({ rev: R.rev, igual: true });
      const v = redePublica(R, { id: eu?.id || (mestre ? 'mestre' : ''), mestre });
      return json({ rev: R.rev, v: mestre ? v : filtraRede(v, await lerMesas(store), eu?.id) });
    }
    if (req.method !== 'POST') return json({ erro: 'Método não aceito.' }, 405);
    let b;
    try { const t = await req.text(); if (t.length > 700000) throw new Error(); b = JSON.parse(t); } catch { return json({ erro: 'Pedido inválido ou imagem grande demais.' }, 400); }
    const eu = await perfilDaMesa(store, b);
    if (!mestre && !eu) return json({ erro: 'Entre na sua conta pra usar a rede.' }, 401);
    const quem = { id: eu?.id || 'mestre', mestre, nome: eu?.nome || 'Mestre' };
    for (let t = 0; t < 7; t++) {
      const reg = await store.getWithMetadata(CHAVE, { type: 'json' });
      const atual = reg?.data || redeVazia();
      const r = aplicaRede(JSON.parse(JSON.stringify(atual)), b, quem);
      if (!r.ok) return json({ erro: r.erro }, 400);
      const w = await store.setJSON(CHAVE, r.R, reg ? { onlyIfMatch: reg.etag } : { onlyIfNew: true });
      if (w.modified) { const v = redePublica(r.R, quem); return json({ ok: true, id: r.id, rev: r.R.rev, v: mestre ? v : filtraRede(v, await lerMesas(store), eu?.id) }); }
    }
    return json({ erro: 'Muita gente mexendo na rede. Tente de novo.' }, 409);
  };
}
export default criar();
export const config = { path: '/api/rede' };
