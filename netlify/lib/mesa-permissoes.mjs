import { aparelhoDoMestre } from './mestre.mjs';

import {createHash} from 'node:crypto';
export async function perfilDaMesa(store,corpo) {
  const { perfil, prova, apelido } = corpo || {};
  if (typeof perfil!=='string'||typeof prova!=='string'||!/^u[a-f0-9]{16}$/.test(perfil||'') || !/^[a-f0-9]{64}$/.test(prova||'')) return null;
  const chave='credencial:'+perfil, hash=createHash('sha256').update(prova).digest('hex');
  const salvo=await store.get(chave,{type:'json'});
  if(salvo?.hash!==hash)return null;
  return { id:perfil, nome:String(apelido || 'Ninja').trim().slice(0,40) || 'Ninja' };
}
export async function mestreDaMesa(store, req) {
  const t = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
  return !!(t && await aparelhoDoMestre(store,t));
}
export function podeJogarMesa(luta,c,perfil) {
  const vez=luta?.ordem?.[luta.vez];
  return !!(perfil && c && !c.caido && (c.id===vez||c.mestreDe===vez) &&
    (c.dono===perfil.id || c.mestreDe && luta.comb.find(x=>x.id===c.mestreDe)?.dono===perfil.id) &&
    (luta.lib?.includes(c.id)||c.mestreDe&&luta.lib?.includes(c.mestreDe)));
}
