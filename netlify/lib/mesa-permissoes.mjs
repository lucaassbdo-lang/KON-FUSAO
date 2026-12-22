import { aparelhoDoMestre } from './mestre.mjs';

import {createHash} from 'node:crypto';
/* o nome que a mesa vê é o da conta: quem manda o apelido de outra pessoa (ou "Mestre") aparece como Ninja */
async function nomeDaConta(store,perfil,apelido) {
  const nome=typeof apelido==='string'?apelido.trim().slice(0,40):'';
  if(!nome)return 'Ninja';
  const dono=await store.get('apelido:'+createHash('sha256').update(nome.toLowerCase()).digest('hex'),{type:'json'});
  if(dono?.perfil)return dono.perfil===perfil?String(dono.apelido||nome).slice(0,40):'Ninja';
  return nome.toLowerCase()==='mestre'?'Ninja':nome;
}
export async function perfilDaMesa(store,corpo) {
  const { perfil, prova, apelido } = corpo || {};
  if (typeof perfil!=='string'||typeof prova!=='string'||!/^u[a-f0-9]{16}$/.test(perfil||'') || !/^[a-f0-9]{64}$/.test(prova||'')) return null;
  const chave='credencial:'+perfil, hash=createHash('sha256').update(prova).digest('hex');
  const salvo=await store.get(chave,{type:'json'});
  if(salvo?.hash!==hash)return null;
  return { id:perfil, nome:await nomeDaConta(store,perfil,apelido) };
}
export async function mestreDaMesa(store, req) {
  const t = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
  return !!(t && await aparelhoDoMestre(store,t));
}
export function podeJogarMesa(luta,c,perfil) {
  const vez=luta?.ordem?.[luta.vez];
  return !!(perfil && c && !luta?.pausa && !c.caido && (c.id===vez||c.mestreDe===vez) &&
    (c.dono===perfil.id || c.mestreDe && luta.comb.find(x=>x.id===c.mestreDe)?.dono===perfil.id) &&
    (luta.lib?.includes(c.id)||c.mestreDe&&luta.lib?.includes(c.mestreDe)));
}
