import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { criar as criarDados } from '../netlify/functions/dados.mjs';
import { hashChave } from '../netlify/lib/mestre.mjs';

class Memoria {
  map=new Map(); etag=0;
  async get(k){return this.map.get(k)?.data??null}
  async set(k,v){return this.setJSON(k,v)}
  async getMetadata(k){return this.map.get(k)}
  async getWithMetadata(k){return structuredClone(this.map.get(k)??null)}
  async setJSON(k,data,opts={}){const a=this.map.get(k);if(opts.onlyIfNew&&a||opts.onlyIfMatch&&a?.etag!==opts.onlyIfMatch)return {modified:false};this.map.set(k,{data:structuredClone(data),etag:String(++this.etag),metadata:opts.metadata||{}});return {modified:true}}
}
const pessoa=async(store,c)=>{const prova=c.repeat(64),perfil='u'+prova.slice(0,16);await store.setJSON('credencial:'+perfil,{hash:createHash('sha256').update(prova).digest('hex')});return {perfil,prova,apelido:'Kyo'}};
const post=(dados,b)=>dados(new Request('https://kon.test/api',{method:'POST',body:JSON.stringify(b)}));
/* manda a ficha com a base certa (a versão que está na nuvem agora) */
const salva=async(store,dados,f,who)=>{const at=(await store.get('dados:fichas')).v.find(x=>x.id===f.id);return post(dados,{k:'fichas',fichas:[{...f,_base:at?.em||0,em:(at?.em||0)+1}],...who})};

test('cada alteração guarda a versão anterior; só o mestre lê o histórico',async()=>{
  const store=new Memoria(),dados=criarDados(()=>store),token='token-de-teste-do-mestre';
  await store.setJSON('mestre:aparelhos',[{h:hashChave(token)}]);
  const kyo=await pessoa(store,'7');
  const base={id:'f1',nome:'Kyomi',cla:'uchiha',cls:'nin',nivel:12,dono:kyo.perfil,hist:'Nasceu na chuva.'};
  await store.setJSON('dados:fichas',{v:[{...base,em:1}],apagadas:{}});
  await salva(store,dados,{...base,hist:''},kyo);           /* bio apagada sem querer */
  await salva(store,dados,{...base,hist:'',nome:'Kyomi U.'},kyo);
  await salva(store,dados,{...base,hist:'',nome:'Kyomi U.'},kyo); /* igual: não gera versão */
  const sem=await dados(new Request('https://kon.test/api?k=historico&id=f1'));assert.equal(sem.status,403);
  const r=await (await dados(new Request('https://kon.test/api?k=historico&id=f1',{headers:{authorization:'Bearer '+token}}))).json();
  assert.equal(r.v.length,2);
  assert.equal(r.v[1].f.hist,'Nasceu na chuva.');assert.equal(r.v[0].quem,'Kyo');
});

test('player não mexe em ryō, pontos do mestre nem libera treino pra si',async()=>{
  const store=new Memoria(),dados=criarDados(()=>store);
  const kyo=await pessoa(store,'8');
  const base={id:'f2',nome:'Shiro',cla:'aburame',cls:'nin',nivel:12,dono:kyo.perfil,ryo:100,pkExtra:0};
  await store.setJSON('dados:fichas',{v:[{...base,em:1}],apagadas:{}});
  await salva(store,dados,{...base,ryo:99999,pkExtra:9,treinoLib:{id:'x'},soloLib:{id:'y',etapas:[]},treinoRes:{lib:'x',r:'ok'}},kyo);
  const f=(await store.get('dados:fichas')).v.find(x=>x.id==='f2');
  assert.equal(f.ryo,100);assert.equal(f.pkExtra,0);assert.equal(f.treinoLib,undefined);assert.equal(f.soloLib,undefined);
  assert.deepEqual(f.treinoRes,{lib:'x',r:'ok'}); /* o resultado o player escreve; quem aprova é o mestre */
});
