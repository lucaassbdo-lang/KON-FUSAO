import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
import {criar} from '../netlify/functions/arena.mjs';import {hashChave} from '../netlify/lib/mestre.mjs';import {limpaArena} from '../netlify/lib/arena-limpa.mjs';
const src=['data','criacao-regras','linhagem-regras','motor','conta-combate','sino-regras'].map(n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8')).join('\n');
const X=runInNewContext(src+'\n;({M:MOTOR,sinoNovo,sinoTenta,sinoConta,sinoAgiu,sinoPronto,sinoFalta})');const M=X.M;
const cena=(n=3)=>{const st={vidaMax:2000,ckMax:1000,acoes:1,soco:300,arma:300,jut:300,res:10,agi:20,con:20,perks:{}},A=M.novaArena('Teste');
  A.comb=[...Array.from({length:n},(_,i)=>M.lutador({id:'g'+i,nome:'Genin '+i,lado:'a',st:{...st,perks:{}}})),M.lutador({id:'s',nome:'Sensei',lado:'i',st:{...st,vidaMax:9000,acoes:2,perks:{}}})];A.sino=X.sinoNovo({n:n-1,dono:'s'});M.iniciar(A);return A};
test('sino: sozinho é difícil, cada colega que atrapalhou o sensei soma +3',()=>{
  const A=cena(),a=A.comb[0],c0=X.sinoConta(A,a);X.sinoAgiu(A,{autor:'g1',alvos:['s']});const c1=X.sinoConta(A,a);X.sinoAgiu(A,{autor:'g2',alvos:['s']});const c2=X.sinoConta(A,a);
  assert.equal(c1.b-c0.b,3);assert.equal(c2.b-c0.b,6);assert.ok(c0.chance<=25&&c2.chance>=45,c0.chance+' '+c2.chance);
  X.sinoAgiu(A,{autor:'g0',alvos:['s']});assert.equal(X.sinoConta(A,a).b,c2.b,'a própria ação não conta');A.rodada+=2;assert.equal(X.sinoConta(A,a).b,c0.b,'a brecha passa');
});
test('sino: tentar gasta a ação, 20 pega, 1 não pega, um por pessoa e acaba quando acabam',()=>{
  const A=cena(3);assert.equal(X.sinoTenta(A,'g0',1).pegou,false);assert.match(X.sinoTenta(A,'g0',20).erro,/ação/);A.comb[0].seq=0;assert.equal(X.sinoTenta(A,'g0',20).pegou,true);A.comb[0].seq=0;assert.match(X.sinoTenta(A,'g0',20).erro,/já tem/);
  assert.match(X.sinoTenta(A,'g1',21).erro,/1 a 20/);assert.equal(X.sinoPronto(A),'');X.sinoTenta(A,'g1',20);assert.equal(X.sinoPronto(A),'todos');assert.match(X.sinoTenta(A,'g2',20).erro,/Não sobrou/);
  const B=cena();B.rodada=9;assert.equal(X.sinoFalta(B),0);assert.equal(X.sinoPronto(B),'tempo');
});
test('treino não mata: cai sem ferimento nem teste de queda',()=>{
  for(const k of ['sino','amistosa']){const A=cena();if(k==='amistosa'){delete A.sino;A.amistosa=true}const c=A.comb[0];M.descontaDano(c,99999,A.comb[3]);const f=c.ferida||0;M.zerou(A,c,()=>{});assert.equal(c.caido,true,k);assert.equal(c.queda,undefined);assert.equal(c.ferida||0,f)}
  const A=cena();delete A.sino;const c=A.comb[0];M.descontaDano(c,99999,A.comb[3]);M.zerou(A,c,()=>{});assert.equal(c.queda.estado,'pendente');
});
test('limpeza da arena mantém o sino e joga fora lixo',()=>{
  const A=limpaArena({id:'a1',comb:[{id:'g0',lado:'a',st:{}}],sino:{n:'99',com:['g0','x','<b>'],dt:'hack',prazo:'3',dono:'s"',fim:'zz',fez:{g0:'2'},stat:{g0:{t:'1',a:null}},fala:9}});
  assert.equal(A.sino.n,9);assert.deepEqual(A.sino.com,['g0']);assert.equal(A.sino.dt,'normal');assert.equal(A.sino.prazo,3);assert.equal(A.sino.dono,'');assert.equal(A.sino.fim,'');assert.equal(A.sino.fez.g0,2);
});
test('arenas guardadas: só o mestre, copia, lista, abre e apaga',async()=>{
  const m=new Map(),store={get:async(k,o)=>{const v=m.get(k);return v===undefined?null:o?.type==='json'?JSON.parse(v):v},setJSON:async(k,v)=>{m.set(k,JSON.stringify(v));return {modified:true}},delete:async k=>{m.delete(k)},getMetadata:async()=>null,getWithMetadata:async()=>null,list:async()=>({blobs:[]})};
  m.set('arena',JSON.stringify({s:JSON.stringify({id:'luta1',nome:'TESTE DO SINO',comb:[{id:'g0',nome:'A',lado:'a',st:{}}],ordem:[]}),rev:4}));
  const api=criar(()=>store),chama=(q,o)=>api(new Request('https://x.test/api/arena'+q,o)),post=(b,h={})=>chama('',{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify(b)});
  assert.equal((await chama('?guardadas=1')).status,403);assert.equal((await post({acao:'guarda',luta:'luta1',base:4})).status,403);
  const chave='chave-de-teste-bem-comprida-123',h={authorization:'Bearer '+chave};m.set('mestre:aparelhos',JSON.stringify([{h:hashChave(chave)}]));
  const g=await post({acao:'guarda',luta:'luta1',base:4},h);assert.equal(g.status,200,await g.clone().text());
  const l=await (await chama('?guardadas=1',{headers:h})).json(),lista=l.guardadas||l.lista||l;assert.equal(lista.length,1);assert.equal(lista[0].nome,'TESTE DO SINO');
  const id=lista[0].id;assert.equal((await chama('?guardada='+id)).status,403);assert.equal((await chama('?guardada='+id,{headers:h})).status,200);
  assert.equal((await post({acao:'tiraGuardada',id})).status,403);assert.equal((await post({acao:'tiraGuardada',id},h)).status,200);
  const l2=await (await chama('?guardadas=1',{headers:h})).json();assert.equal((l2.guardadas||l2.lista||l2).length,0);
});
