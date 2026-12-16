import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { criar as criarDados } from '../netlify/functions/dados.mjs';
import { criar as criarRede } from '../netlify/functions/rede.mjs';
import { filtraRede, fichaVisivel, normalizaMesas } from '../netlify/lib/mesas.mjs';

class Memoria {
  map=new Map(); etag=0;
  async get(k){return this.map.get(k)?.data??null}
  async set(k,v){return this.setJSON(k,v)}
  async getMetadata(k){return this.map.get(k)}
  async getWithMetadata(k){return structuredClone(this.map.get(k)??null)}
  async setJSON(k,data,opts={}){const a=this.map.get(k);if(opts.onlyIfNew&&a||opts.onlyIfMatch&&a?.etag!==opts.onlyIfMatch)return {modified:false};this.map.set(k,{data:structuredClone(data),etag:String(++this.etag),metadata:opts.metadata||{}});return {modified:true}}
}

const pessoa=async(store,c)=>{const prova=c.repeat(64),perfil='u'+prova.slice(0,16);await store.setJSON('credencial:'+perfil,{hash:createHash('sha256').update(prova).digest('hex')});return {perfil,prova}};
const pega=(fn,url,p)=>fn(new Request('https://kon.test'+url,{headers:p?{'x-mesa-perfil':p.perfil,'x-mesa-prova':p.prova}:{}}));

test('Mesas: ficha e Cofre de outra mesa não chegam pro player',async()=>{
  const store=new Memoria(),dados=criarDados(()=>store);
  const a=await pessoa(store,'1'),b=await pessoa(store,'2');
  await store.setJSON('mesas',normalizaMesas({nomes:{'1':'Mesa 1','2':'Mesa 2'},perfis:{[a.perfil]:['1'],[b.perfil]:['2']}}));
  await store.setJSON('dados:fichas',{v:[{id:'fa',nome:'A',dono:a.perfil,em:1},{id:'fb',nome:'B',dono:b.perfil,em:1},{id:'npc',nome:'Livre',em:1},{id:'k',nome:'Kakashi',mesa:'2',em:1}],apagadas:{}});
  await store.setJSON('dados:arquivos',{v:{itens:[{id:'x1',pasta:'mis',nome:'Missão 1',mesa:'1'},{id:'x2',pasta:'mis',nome:'Missão 2',mesa:'2'},{id:'x3',pasta:'ind',nome:'Geral'}]},rev:1});
  const r=await (await pega(dados,'/api/dados?k=tudo',a)).json();
  assert.deepEqual(r.fichas.map(f=>f.id).sort(),['fa','npc']);
  assert.deepEqual(r.ocultas.sort(),['fb','k']);
  assert.deepEqual(r.arquivos.itens.map(x=>x.id).sort(),['x1','x3']);
  const s=await (await pega(dados,'/api/dados?k=fichas')).json();   /* sem conta: só o que não tem mesa */
  assert.deepEqual(s.v.map(f=>f.id),['npc']);
  /* player não consegue tirar a mesa da ficha */
  await dados(new Request('https://kon.test/api',{method:'POST',body:JSON.stringify({k:'fichas',fichas:[{id:'fa',nome:'A',dono:a.perfil,mesa:'2',em:5}],...a})}));
  assert.equal((await store.get('dados:fichas')).v.find(f=>f.id==='fa').mesa,undefined);
});

test('Mesas: rede só mostra perfis e posts da mesa',async()=>{
  const M=normalizaMesas({perfis:{u1111111111111111:['1'],u2222222222222222:['2']}});
  const R={contas:{u1111111111111111:{id:'u1111111111111111'},u2222222222222222:{id:'u2222222222222222'},n1:{id:'n1',npc:1,mesa:'2'},n2:{id:'n2',npc:1}},
    posts:[{id:'p1',de:'u1111111111111111',coms:[{de:'u2222222222222222'}]},{id:'p2',de:'u2222222222222222'},{id:'p3',de:'n1'},{id:'p4',de:'n2'},{id:'p5',de:'mestre',mesa:'2'},{id:'p6',de:'mestre'}]};
  const v=filtraRede(R,M,'u1111111111111111');
  assert.deepEqual(v.posts.map(p=>p.id),['p1','p4','p6']);
  assert.equal(v.posts[0].coms.length,0);
  assert.deepEqual(Object.keys(v.contas).sort(),['n2','u1111111111111111']);
  assert.equal(fichaVisivel({dono:'u2222222222222222'},M,'u1111111111111111'),false);
});
