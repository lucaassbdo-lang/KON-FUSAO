import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { criar as criarDados } from '../netlify/functions/dados.mjs';
import { LOJA_BASE } from '../netlify/lib/catalogo-inicial.mjs';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

class Memoria {
  map=new Map(); etag=0;
  async get(k){return this.map.get(k)?.data??null}
  async set(k,v){return this.setJSON(k,v)}
  async getMetadata(k){return this.map.get(k)}
  async getWithMetadata(k){return structuredClone(this.map.get(k)??null)}
  async setJSON(k,data,opts={}){const a=this.map.get(k);if(opts.onlyIfNew&&a||opts.onlyIfMatch&&a?.etag!==opts.onlyIfMatch)return {modified:false};this.map.set(k,{data:structuredClone(data),etag:String(++this.etag),metadata:opts.metadata});return {modified:true}}
  async list(){return {blobs:[...this.map.keys()].map(key=>({key}))}}
  async delete(k){this.map.delete(k)}
}
const pessoa=async(store,c)=>{const prova=c.repeat(64),perfil='u'+prova.slice(0,16);await store.setJSON('credencial:'+perfil,{hash:createHash('sha256').update(prova).digest('hex')});return {perfil,prova}};
const post=(dados,b)=>dados(new Request('https://kon.test/api',{method:'POST',body:JSON.stringify(b)}));
const ficha=async store=>(await store.get('dados:fichas')).v.find(f=>f.id==='f1');

test('compra na loja: o servidor confere ryō e dono, desconta e põe na bolsa',async()=>{
  const store=new Memoria(),dados=criarDados(()=>store);
  const aoi=await pessoa(store,'1'),kai=await pessoa(store,'2');
  /* a prateleira gira todo dia: aqui tudo fica fixo pra testar só a compra */
  await store.setJSON('dados:loja',{v:{itens:LOJA_BASE.map(i=>({...i,fixo:true}))}});
  await store.setJSON('dados:fichas',{v:[{id:'f1',nome:'Shiro',cla:'semcla',cls:'ken',nivel:12,dono:aoi.perfil,ryo:1000,itens:[],em:1}],apagadas:{}});
  /* outro player não compra com o ryō dos outros */
  let r=await post(dados,{k:'compra',ficha:'f1',item:'arm-tanto',qtd:1,...kai});
  assert.equal(r.status,403);
  /* sem ryō não compra */
  r=await post(dados,{k:'compra',ficha:'f1',item:'arm-katana',qtd:1,...aoi});
  assert.equal(r.status,400);assert.match((await r.json()).erro,/Faltam/);
  /* compra certa */
  r=await post(dados,{k:'compra',ficha:'f1',item:'arm-tanto',qtd:1,...aoi});
  assert.equal(r.status,200);
  let f=await ficha(store);
  assert.equal(f.ryo,100);
  assert.equal(f.itens[0].n,'Tantō');assert.equal(f.itens[0].loja.cat,'arma');assert.equal(f.itens[0].loja.prop,'precisa');
  assert.equal(f.ganhos.at(-1).tipo,'loja');
  /* livro vira pedido pro mestre */
  await store.setJSON('dados:fichas',{v:[{...f,ryo:600}],apagadas:{}});
  await post(dados,{k:'compra',ficha:'f1',item:'liv-kawarimi',qtd:1,...aoi});
  f=await ficha(store);
  assert.equal(f.pedidos.at(-1).tipo,'jutsu');assert.match(f.pedidos.at(-1).txt,/Kawarimi/);
});

test('o player só gasta item: não cria, não aumenta e não inventa efeito de loja',async()=>{
  const store=new Memoria(),dados=criarDados(()=>store);
  const aoi=await pessoa(store,'3');
  const base={id:'f1',nome:'Shiro',cla:'semcla',cls:'ken',nivel:12,dono:aoi.perfil,ryo:0,em:1,
    itens:[{n:'Kunai',q:6,t:'arma'},{n:'Katana',q:1,t:'arma',loja:{id:'arm-katana',cat:'arma',rank:'B',at:'agi',peso:1.2}}]};
  await store.setJSON('dados:fichas',{v:[base],apagadas:{}});
  const trapaca={...base,em:5,itens:[{n:'Kunai',q:99,t:'arma'},{n:'Katana',q:1,t:'arma',loja:{id:'arm-katana',cat:'arma',rank:'S',at:'agi',peso:9}},{n:'Lâmina lendária',q:1,loja:{cat:'arma',rank:'S',peso:1.5,at:'agi'}}]};
  await post(dados,{k:'fichas',fichas:[trapaca],...aoi});
  let f=await ficha(store);
  assert.equal(f.itens.length,2);assert.equal(f.itens[0].q,6);assert.equal(f.itens[1].loja.peso,1.2);
  /* usar (gastar) passa */
  await post(dados,{k:'fichas',fichas:[{...base,em:9,_base:f.em,itens:[{n:'Kunai',q:4,t:'arma'},base.itens[1]]}],...aoi});
  f=await ficha(store);assert.equal(f.itens[0].q,4);
  /* ficha nova de player não traz item com efeito de loja */
  await post(dados,{k:'fichas',fichas:[{id:'f2',nome:'Nova',cla:'semcla',cls:'tai',nivel:11,em:10,itens:[{n:'Armadura lendária',q:1,loja:{cat:'armadura',rank:'S',mult:5}}]}],...aoi});
  const nova=(await store.get('dados:fichas')).v.find(x=>x.id==='f2');
  assert.equal(nova.itens[0].loja,undefined);
});

test('loja de fábrica: todo livro ensina técnica que existe e a escala segue o rank',()=>{
  const ctx={};runInNewContext(readFileSync(new URL('../fonte/data.js',import.meta.url),'utf8')+'\n'+readFileSync(new URL('../fonte/loja-regras.js',import.meta.url),'utf8')+'\n;this.JT=JT;this.lojaSnap=lojaSnap;this.equipLoja=equipLoja;',ctx);
  const nomes=new Set(ctx.JT.map(j=>j[1]));
  for(const it of LOJA_BASE.filter(x=>x.cat==='livro'))assert.ok(nomes.has(it.jt),it.n+' → '+it.jt);
  const ids=new Set(LOJA_BASE.map(x=>x.id));assert.equal(ids.size,LOJA_BASE.length);
  const katana=ctx.lojaSnap(LOJA_BASE.find(x=>x.id==='arm-katana'));assert.equal(katana.peso,1.2);
  const selado=ctx.lojaSnap(LOJA_BASE.find(x=>x.id==='per-katon'));assert.equal(selado.dano,450); /* 18 × 25 × 1,0 */
  /* item vestido que não veio da loja não vale */
  assert.equal(ctx.equipLoja({equipArma:'Kunai',itens:[{n:'Kunai',q:1}]},'arma'),null);
  assert.equal(ctx.equipLoja({equipArma:'Katana',itens:[{n:'Katana',q:1,loja:katana}]},'arma').peso,1.2);
});
