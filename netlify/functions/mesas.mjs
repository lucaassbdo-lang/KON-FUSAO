// Mesas (tags invisíveis), só o mestre.
// GET  /api/mesas            -> {nomes, perfis, contas:[{perfil, apelido}]}
// POST /api/mesas {nomes, perfis} -> grava
import { getStore } from '@netlify/blobs';
import { mestreDaMesa } from '../lib/mesa-permissoes.mjs';
import { lerMesas, normalizaMesas } from '../lib/mesas.mjs';

const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });

export function criar(abrir = () => getStore({ name: 'konfusao', consistency: 'strong' })) {
  return async (req) => {
    const store = abrir();
    if (!(await mestreDaMesa(store, req))) return json({ erro: 'Só o mestre.' }, 403);
    if (req.method === 'GET') {
      const M = await lerMesas(store);
      const contas = [];
      try {
        const { blobs } = await store.list({ prefix: 'apelido:' });
        for (const b of blobs.slice(0, 300)) {
          const a = await store.get(b.key, { type: 'json' });
          if (a?.perfil) contas.push({ perfil: a.perfil, apelido: a.apelido || 'Ninja' });
        }
      } catch { /* sem lista: o site ainda usa os donos das fichas */ }
      return json({ ...M, contas });
    }
    if (req.method !== 'POST') return json({ erro: 'Método não aceito.' }, 405);
    let b;
    try { b = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }
    const M = normalizaMesas(b);
    await store.setJSON('mesas', M);
    for (const k of ['fichas', 'arquivos']) await store.set('rev:' + k, String(Date.now()));
    return json({ ok: true, ...M });
  };
}
export default criar();
export const config = { path: '/api/mesas' };
