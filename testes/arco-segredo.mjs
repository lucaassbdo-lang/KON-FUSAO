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
const get=(dados,q,t)=>dados(new Request('https://kon.test/api/dados?k='+q,{headers:t?{authorization:'Bearer '+t}:{}}));
test('o roteiro do arco (ARQ.arcos) e os itens escondidos nunca vão pro player',async()=>{
  const store=new Memoria(),dados=criarDados(()=>store),token='token-do-mestre-1234';
  await store.setJSON('mestre:aparelhos',[{h:hashChave(token)}]);
  const arquivos={itens:[{id:'arco-x-d-carta',pasta:'not',nome:'Carta',ver:'oculto',texto:'segredo'},{id:'arco-x-d-contrato',pasta:'not',nome:'Contrato',ver:'tudo',texto:'público',segredo:'só mestre'}],
    arcos:{x:{c:{verdade:'o filho está vivo'},e:{}}}};
  await store.setJSON('dados:arquivos',{v:arquivos,em:1});
  const pl=await (await get(dados,'arquivos')).json();
  const txt=JSON.stringify(pl);
  assert.ok(!txt.includes('o filho está vivo'),'o roteiro vazou pro player');
  assert.ok(!txt.includes('arco-x-d-carta'),'item escondido vazou');
  assert.ok(!txt.includes('só mestre'),'segredo vazou');
  assert.ok(txt.includes('Contrato'));
  const me=await (await get(dados,'arquivos',token)).json();
  assert.ok(JSON.stringify(me).includes('o filho está vivo'),'o mestre recebe o roteiro');
});
