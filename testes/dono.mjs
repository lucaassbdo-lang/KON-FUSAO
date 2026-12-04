import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { criar as criarDados } from '../netlify/functions/dados.mjs';

class Memoria {
  map=new Map(); etag=0;
  async get(k){return this.map.get(k)?.data??null}
  async set(k,v){return this.setJSON(k,v)}
  async getMetadata(k){return this.map.get(k)}
  async getWithMetadata(k){return structuredClone(this.map.get(k)??null)}
  async setJSON(k,data,opts={}){const a=this.map.get(k);if(opts.onlyIfNew&&a||opts.onlyIfMatch&&a?.etag!==opts.onlyIfMatch)return {modified:false};this.map.set(k,{data:structuredClone(data),etag:String(++this.etag),metadata:opts.metadata||{}});return {modified:true}}
}
const pessoa=async(store,c)=>{const prova=c.repeat(64),perfil='u'+prova.slice(0,16);await store.setJSON('credencial:'+perfil,{hash:createHash('sha256').update(prova).digest('hex')});return {perfil,prova}};
const post=(dados,b)=>dados(new Request('https://kon.test/api',{method:'POST',body:JSON.stringify(b)}));

test('só o dono grava a ficha; ficha sem dono vira de quem vincular',async()=>{
  const store=new Memoria(),dados=criarDados(()=>store);
  const aoi=await pessoa(store,'1'),kai=await pessoa(store,'2');
  const base={id:'f1',nome:'Shiro',cla:'aburame',cls:'nin',nivel:12,em:1};
  await store.setJSON('dados:fichas',{v:[{...base,dono:aoi.perfil},{id:'f2',nome:'Sem dono',cla:'semcla',cls:'tai',nivel:5,em:1}],apagadas:{}});
  /* outro player tenta mudar o nome */
  let r=await (await post(dados,{k:'fichas',fichas:[{...base,dono:aoi.perfil,nome:'Roubado',em:5}],...kai})).json();
  assert.equal(r.alheias,true);
  assert.equal((await store.get('dados:fichas')).v.find(f=>f.id==='f1').nome,'Shiro');
  /* o dono consegue */
  await post(dados,{k:'fichas',fichas:[{...base,dono:aoi.perfil,nome:'Shiro A.',em:6}],...aoi});
  assert.equal((await store.get('dados:fichas')).v.find(f=>f.id==='f1').nome,'Shiro A.');
  /* ficha sem dono: só muda quem vincula */
  await post(dados,{k:'fichas',fichas:[{id:'f2',nome:'Mexida',em:7}],...aoi});
  assert.equal((await store.get('dados:fichas')).v.find(f=>f.id==='f2').nome,'Sem dono');
  await post(dados,{k:'fichas',fichas:[{id:'f2',nome:'Sem dono',cla:'semcla',cls:'tai',nivel:5,dono:kai.perfil,donoNome:'Kai',em:8}],...kai});
  assert.equal((await store.get('dados:fichas')).v.find(f=>f.id==='f2').dono,kai.perfil);
  /* ficha nova ganha o dono de quem criou */
  await post(dados,{k:'fichas',fichas:[{id:'f3',nome:'Nova',cla:'semcla',cls:'tai',nivel:1,em:9}],...aoi});
  assert.equal((await store.get('dados:fichas')).v.find(f=>f.id==='f3').dono,aoi.perfil);
});

test('relógio errado não trava o player: o servidor carimba com a hora dele e avisa conflito',async()=>{
  const store=new Memoria(),dados=criarDados(()=>store);
  const aoi=await pessoa(store,'3');
  const futuro=Date.now()+10*60e3; /* o PC do mestre estava 10 minutos adiantado */
  await store.setJSON('dados:fichas',{v:[{id:'f9',nome:'Mary',cla:'semcla',cls:'tai',nivel:12,dono:aoi.perfil,em:futuro}],apagadas:{}});
  /* celular com a hora certa, baseado na versão que puxou */
  let r=await (await post(dados,{k:'fichas',fichas:[{id:'f9',nome:'Mary T.',cla:'semcla',cls:'tai',nivel:12,dono:aoi.perfil,em:Date.now(),_base:futuro}],...aoi})).json();
  const salva=(await store.get('dados:fichas')).v.find(f=>f.id==='f9');
  assert.equal(salva.nome,'Mary T.');assert.equal('_base' in salva,false);
  assert.ok(salva.em>futuro);assert.equal(r.ems.f9,salva.em);assert.deepEqual(r.recusadas,[]);
  /* aparelho velho, baseado numa versão antiga: não sobrescreve e recebe o aviso */
  r=await (await post(dados,{k:'fichas',fichas:[{id:'f9',nome:'Aba velha',cla:'semcla',cls:'tai',nivel:12,dono:aoi.perfil,em:Date.now()+99e6,_base:futuro}],...aoi})).json();
  assert.deepEqual(r.recusadas,['f9']);
  assert.equal((await store.get('dados:fichas')).v.find(f=>f.id==='f9').nome,'Mary T.');
});
