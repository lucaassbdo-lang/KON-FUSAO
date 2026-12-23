/* Imagens das fichas (diário e quadro de relações): cada uma mora sozinha no servidor e a ficha guarda só o endereço.
   POST /api/img {d:"data:image/...;base64,..."} -> {u:"/api/img/<id>"}   (precisa de conta da mesa ou aparelho do mestre)
   GET  /api/img/<id>                            -> a imagem, guardada pra sempre no navegador (o nome muda se o conteúdo muda) */
import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { mestreDaMesa, perfilDaMesa } from '../lib/mesa-permissoes.mjs';

export const IMG_MAX = 1_200_000, POR_DIA = 80;
const TIPOS = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };
const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
/* confere pelo começo do arquivo, não pelo que o navegador disse que era */
const tipoDe = (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'jpg'
  : b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ? 'png'
  : b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' ? 'webp'
  : /^GIF8[79]a$/.test(b.toString('latin1', 0, 6)) ? 'gif' : '';

export function criar(abrirMesa = () => getStore({ name: 'konfusao', consistency: 'strong' }), abrirImg = () => getStore({ name: 'konfusao-img' })) {
  return async (req) => {
    if (req.method === 'GET') {
      const id = new URL(req.url).pathname.split('/').pop();
      if (!/^[a-f0-9]{32}\.(jpg|png|webp|gif)$/.test(id)) return json({ erro: 'Imagem inválida.' }, 400);
      const d = await abrirImg().get(id, { type: 'arrayBuffer' });
      if (!d) return json({ erro: 'Imagem não encontrada.' }, 404);
      return new Response(d, { headers: { 'content-type': TIPOS[id.split('.')[1]], 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'",
        'cache-control': 'public, max-age=31536000, immutable', 'netlify-cdn-cache-control': 'public, max-age=31536000, durable, immutable' } });
    }
    if (req.method !== 'POST') return json({ erro: 'Método não aceito.' }, 405);
    const mesa = abrirMesa(), mestre = await mestreDaMesa(mesa, req);
    const eu = mestre ? null : await perfilDaMesa(mesa, { perfil: req.headers.get('x-mesa-perfil'), prova: req.headers.get('x-mesa-prova') });
    if (!mestre && !eu) return json({ erro: 'Entre na sua conta pra guardar imagens.' }, 401);
    let b;
    try {
      const t = await req.text(); if (t.length > IMG_MAX * 1.4) return json({ erro: 'Imagem grande demais.' }, 413);
      const m = /^data:image\/[a-z+]+;base64,([A-Za-z0-9+/=]+)$/.exec(JSON.parse(t).d); b = Buffer.from(m[1], 'base64');
    } catch { return json({ erro: 'Imagem inválida.' }, 400); }
    if (b.length > IMG_MAX) return json({ erro: 'Imagem grande demais.' }, 413);
    const ext = b.length > 24 && tipoDe(b); if (!ext) return json({ erro: 'Use JPG, PNG, WebP ou GIF.' }, 400);
    if (!mestre) { /* limite por dia, pra ninguém encher o servidor */
      const k = 'cota:img:' + eu.id, dia = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10), c = await mesa.get(k, { type: 'json' }), n = c?.dia === dia ? c.n : 0;
      if (n >= POR_DIA) return json({ erro: `Limite de ${POR_DIA} imagens por dia. Amanhã libera de novo.` }, 429);
      await mesa.setJSON(k, { dia, n: n + 1 });
    }
    const id = createHash('sha256').update(b).digest('hex').slice(0, 32) + '.' + ext;
    await abrirImg().set(id, new Blob([b]));
    return json({ u: '/api/img/' + id });
  };
}
export default criar();
export const config = { path: ['/api/img', '/api/img/:id'] };
