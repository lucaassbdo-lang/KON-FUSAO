import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criar as criarDados } from '../netlify/functions/dados.mjs';
import { hashChave } from '../netlify/lib/mestre.mjs';
class Memoria {
  map=new Map(); etag=0;
  async get(k){return this.map.get(k)?.data??null}
  async set(k,v){return this.setJSON(k,v)}
  async delete(k){this.map.delete(k)}
  async getMetadata(k){return this.map.get(k)}
  async getWithMetadata(k){return structuredClone(this.map.get(k)??null)}
  async setJSON(k,data,opts={}){this.map.set(k,{data:structuredClone(data),etag:String(++this.etag),metadata:opts.metadata});return {modified:true}}
}
const post=(dados,b)=>dados(new Request('https://kon.test/api',{method:'POST',body:JSON.stringify(b)}));
const get=(dados,q,t)=>dados(new Request('https://kon.test/api?k='+q,{headers:t?{authorization:'Bearer '+t}:{}}));
test('backup do dia sai antes da primeira gravação, só o mestre lista e restaura',async()=>{
  const store=new Memoria(),dados=criarDados(()=>store),token='token-do-mestre-1234';
  await store.setJSON('mestre:aparelhos',[{h:hashChave(token)}]);
  await store.setJSON('dados:fichas',{v:[{id:'f1',nome:'Kyomi',em:1}],apagadas:{}});
  await store.setJSON('dados:cronica',{v:{arcos:[{titulo:'Ponte'}]},em:1});
  /* gravação qualquer: dispara o backup com o estado de ANTES */
  await post(dados,{k:'mapa',v:{pins:{}}});
  await post(dados,{k:'cronica',v:{arcos:[]},mestre:token});
  assert.equal((await get(dados,'backups')).status,403);
  const L=await (await get(dados,'backups',token)).json();
  assert.equal(L.v.length,1);assert.equal(L.v[0].fichas,1);
  const foto=await (await get(dados,'backups&baixar='+L.v[0].k,token)).json();
  assert.equal(foto.cronica.arcos[0].titulo,'Ponte');
  /* restaurar volta a crônica e guarda um backup de antes */
  assert.equal((await post(dados,{k:'backup',restaurar:L.v[0].k})).status,403);
  const r=await (await post(dados,{k:'backup',restaurar:L.v[0].k,mestre:token})).json();assert.ok(r.ok);
  assert.equal((await store.get('dados:cronica')).v.arcos[0].titulo,'Ponte');
  const L2=await (await get(dados,'backups',token)).json();assert.ok(L2.v.some(x=>x.k.startsWith('antes-de-restaurar')));
});
