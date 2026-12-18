import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { criar as criarArena } from '../netlify/functions/arena.mjs';
import { hashChave } from '../netlify/lib/mestre.mjs';
import { movLivre, movCusto } from '../netlify/lib/movimento.mjs';

class Memoria {
  map=new Map(); etag=0;
  async get(k){return this.map.get(k)?.data??null}
  async getMetadata(k){return this.map.get(k)}
  async getWithMetadata(k){return structuredClone(this.map.get(k)??null)}
  async setJSON(k,data,opts={}){const a=this.map.get(k);
    if(opts.onlyIfNew&&a||opts.onlyIfMatch&&a?.etag!==opts.onlyIfMatch)return {modified:false};
    this.map.set(k,{data:structuredClone(data),etag:String(++this.etag),metadata:opts.metadata||{}});return {modified:true}}
}
test('Agilidade dá metros livres; passar disso gasta ação (servidor)',async()=>{
  assert.equal(movLivre({st:{agi:0}}),5);assert.equal(movLivre({st:{agi:37}}),8);assert.equal(movLivre({st:{}}),5);
  const store=new Memoria(),token='mestre-token-de-teste-nao-real';
  await store.setJSON('mestre:aparelhos',[{h:hashChave(token)}]);
  const prova='2'.repeat(64),perfil='u'+prova.slice(0,16);
  await store.setJSON('credencial:'+perfil,{hash:(await import('node:crypto')).createHash('sha256').update(prova).digest('hex')});
  const arena=criarArena(()=>store),pessoa={perfil,prova,apelido:'Kyomi'};
  /* célula de 50px = 1 m; agi 30 → 8 m livres; 2 ações */
  const luta={id:'l',rodada:1,vez:0,ordem:['k','x'],lib:['k'],log:[],
    comb:[{id:'k',nome:'Kyomi',dono:perfil,seq:0,acoesT:2,st:{agi:30,acoes:2}},{id:'x',nome:'X',st:{}}],
    mesa:{w:40,h:20,cel:50,m:1,pos:{k:{x:0,y:0}}}};
  const req=(b,auth)=>new Request('https://kon.test/api',{method:'POST',headers:auth?{authorization:'Bearer '+token}:{},body:JSON.stringify(b)});
  assert.equal((await arena(req({s:JSON.stringify(luta),base:0},true))).status,200);
  const anda=async x=>{const r=await arena(req({acao:'mover',luta:'l',base:1,posicoes:{k:{x:x*50,y:0}},...pessoa}));return {st:r.status,v:await r.json()}};
  let r=await anda(6);assert.equal(r.st,200);let L=JSON.parse(r.v.s).comb[0];assert.equal(L.movAcoes||0,0);assert.equal(L.mov,6);
  r=await anda(10);L=JSON.parse(r.v.s).comb[0];assert.equal(L.mov,10);assert.equal(L.movAcoes,1); /* 10 m > 8 livres: 1 ação */
  r=await anda(26);assert.equal(r.st,409,'16 m a mais = precisaria de mais 2 ações, só sobra 1');
  r=await anda(14);L=JSON.parse(r.v.s).comb[0];assert.equal(L.mov,14);assert.equal(L.movAcoes,1); /* ainda dentro do 2º trecho (16 m) */
  assert.ok(JSON.parse(r.v.s).log.some(l=>/gastou 1 ação/.test(l.t)));
});
test('na arena local: ação gasta andando sai do total do turno, sem mexer no −2 da sequência',()=>{
  const fonte=['data','criacao-regras','linhagem-regras','queda','movimento','motor','conta-combate'].map(n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8')).join('\n');
  const {M,cobra}=runInNewContext(fonte+'\n;({M:MOTOR,cobra:movCobra})');
  const st={vidaMax:2000,ckMax:1000,acoes:3,soco:400,arma:400,jut:600,res:100,agi:20,con:30};
  const A=M.novaArena('T'),p=M.lutador({id:'p',nome:'P',lado:'a',st}),i=M.lutador({id:'i',nome:'I',lado:'i',st:{...st}});
  A.comb=[p,i];M.iniciar(A);while(M.daVez(A).id!=='p')M.proximo(A);
  assert.equal(M.acoesDe(p),3);
  assert.equal(cobra(A,p,6).acoes,0);assert.equal(cobra(A,p,3).acoes,1); /* 9 m > 7 livres */
  assert.equal(M.acoesDe(p),2);
  assert.equal(cobra(A,p,20).ok,false);
  const r=M.agir(A,{tipo:'soco',autor:'p',alvos:['i'],rank:'C',dAtk:12,nomeTec:''});assert.ok(r.ok);assert.equal(p.seq,1);
  M.proximo(A);while(M.daVez(A).id!=='p')M.proximo(A);assert.equal(p.movAcoes,0);assert.equal(M.acoesDe(p),3);
  assert.equal(movCusto(A,i,50).cobra,false,'fora da vez não cobra');
});
test('camadas: quem está em outro lugar anda na mesa daquele lugar (servidor)',async()=>{
  const store=new Memoria(),token='mestre-token-de-teste-nao-real';
  await store.setJSON('mestre:aparelhos',[{h:hashChave(token)}]);
  const prova='3'.repeat(64),perfil='u'+prova.slice(0,16);
  await store.setJSON('credencial:'+perfil,{hash:(await import('node:crypto')).createHash('sha256').update(prova).digest('hex')});
  const arena=criarArena(()=>store),pessoa={perfil,prova,apelido:'Kyomi'};
  const luta={id:'l',rodada:1,vez:0,ordem:['k','x'],lib:['k'],log:[],
    comb:[{id:'k',nome:'Kyomi',dono:perfil,seq:0,acoesT:2,st:{agi:30,acoes:2},camada:'flo'},{id:'x',nome:'X',st:{}}],
    mesa:{w:10,h:10,cel:50,m:1,pos:{x:{x:0,y:0}}},camadas:[{id:'flo',nome:'Floresta',mesa:{w:40,h:20,cel:50,m:1,pos:{k:{x:0,y:0}}}}]};
  const req=(b,auth)=>new Request('https://kon.test/api',{method:'POST',headers:auth?{authorization:'Bearer '+token}:{},body:JSON.stringify(b)});
  assert.equal((await arena(req({s:JSON.stringify(luta),base:0},true))).status,200);
  /* x=900 cabe na floresta (40 células) mas não na principal (10 células) */
  const r=await arena(req({acao:'mover',luta:'l',base:1,posicoes:{k:{x:300,y:0}},...pessoa}));
  assert.equal(r.status,200);const s=JSON.parse((await r.json()).s);
  assert.deepEqual(s.camadas[0].mesa.pos.k,{x:300,y:0});assert.equal(s.mesa.pos.k,undefined);
  const r2=await arena(req({acao:'mover',luta:'l',base:1,posicoes:{k:{x:600,y:0}},...pessoa}));
  assert.equal(r2.status,200,'600 px cabe na floresta (a principal só tem 500)');
});
