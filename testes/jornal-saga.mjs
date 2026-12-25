/* Jornal da saga, só com dados neutros: variante certa, publicação única, rascunho e campo de mestre fora do player */
import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';import {runInNewContext} from 'node:vm';
import {jornalPublico} from '../netlify/functions/dados.mjs';
const ler=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8'),puro=x=>JSON.parse(JSON.stringify(x));
const X=runInNewContext(['retratos-dados','jornal-regras','saga-chaves','saga-regras'].map(n=>ler('fonte/'+n+'.js')).join('\n')+';({RETRATOS,JOR_FOTOS,jorFotos,jorProPlayer,jorVagas,jorRepetida,chNova,chResultado,chProxima,chAtual,sagaEstado,sagaDesfecho,sagaElenco,sagaEdicao,sagaVale,sagaValida})',{});
const F=[{id:'a',nome:'Ana',time:'Time 4'},{id:'b',nome:'Beto',time:'Time 12'}];
const M=(tit,se,o={})=>({sec:'vila',tit,sub:'',txt:'x',se,...o});
function caso(mats){const c=JSON.parse(ler('testes/dados/saga-neutra.json'));c.times.push({id:'nove',n:'Time Nove',vila:'Konoha',membros:['r3']});c.times.find(t=>t.id==='rival').membros=['r1','r2'];c.edicoes.push({id:'e2',materias:mats});return {c,s:X.sagaEstado(c,{})}}
const V=[...['mesa','casa','fora','ninguem','aberta'].map(v=>M(v,{ch:'final',v:[v]})),M('saiu {desistiu}',{situ:'desistiu'}),M('saiu do 12',{situ:'desistiu',t:'Time 12'})];
const tits=(c,s)=>puro(X.sagaEdicao(c,s,'e2',X.sagaElenco(c,s,F)).materias.map(m=>m.tit));

test('quem venceu: só entra a variante do que aconteceu na chave',()=>{
  for(const [ganha,quer] of [['f:a','mesa'],['p:r3','casa'],['p:r1','fora'],[null,'ninguem']]){
    const {c,s}=caso(V);assert.deepEqual(puro(X.sagaValida(c)),[]);assert.deepEqual(tits(c,s),['aberta'],'sem chave sorteada');
    const E=X.sagaElenco(c,s,F),outro=ganha==='p:r1'?'f:a':'p:r1',K=X.chNova(E.filter(x=>[ganha||'f:a',outro].includes(x.id)),{id:'final',semente:1});s.chaves.final=K;
    assert.deepEqual(tits(c,s),['aberta'],'luta em aberto não entrega resultado');
    X.chResultado(K,X.chAtual(K).lutas[0].id,ganha||[]);X.chProxima(K);assert.deepEqual(tits(c,s),[quer],String(ganha));
  }
});
test('quem desistiu: por time, com nome, e só dos players',()=>{
  const {c,s}=caso(V);s.situ['p:r1']='desistiu';assert.deepEqual(tits(c,s),['aberta']);
  s.situ['f:a']='desistiu';assert.deepEqual(tits(c,s),['aberta','saiu Ana']);s.situ['f:b']='desistiu';assert.deepEqual(tits(c,s),['aberta','saiu Ana e Beto','saiu do 12']);
});
test('resultado por time: sucesso, falha, sem resposta e "nao"',()=>{
  const {c,s}=caso([M('4 bem',{f:'t1',t:'Time 4',d:['bem']}),M('4 mal',{f:'t1',t:'Time 4',d:['mal']}),M('ninguém bem',[{f:'t1',d:['mal']},{f:'t1',d:['bem'],nao:1}])]);
  const z=X.sagaEdicao(c,s,'e2',[]);assert.equal(z.materias.length,0);assert.deepEqual(puro(z.falta),['t1']);
  X.sagaDesfecho(c,s,'t1','Time 4','mal');assert.deepEqual(tits(c,s),['4 mal','ninguém bem']);assert.equal(X.sagaEdicao(c,s,'e2',[]).nao,1);
  X.sagaDesfecho(c,s,'t1','Time 12','bem');assert.deepEqual(tits(c,s),['4 mal']);
});
test('boato não vira manchete sozinho e a condição errada barra o arquivo',()=>{
  const {c,s}=caso([M('dizem',null,{sec:'boato'}),M('fato',null)]),x=X.sagaEdicao(c,s,'e2',[]);assert.equal(x.materias.find(m=>m.dest).tit,'fato');assert.ok(!JSON.stringify(x).includes('"se"'));
  const r=caso([M('a',{ch:'nada',v:['mesa']}),M('b',{ch:'final',v:['x']}),M('d',{situ:'x'}),M('e',{situ:'desistiu',t:'x'})]);assert.equal(X.sagaValida(r.c).length,4);
});
const ed=()=>({id:'e',num:3,data:'Dia 3',pub:true,preco:5,u:'MARCA-X',repDado:1,nota:'NOTA-X',materias:[{id:'m',sec:'boato',tit:'T',sub:'S',txt:'C',img:'assets/vila.webp',leg:'L',autor:'A',dest:true,auto:1,se:{f:'COND-X'},nota:'NOTA-X'}]});
test('servidor: rascunho e agendada não saem, publicada sai só com o que é impresso',()=>{
  const v={segredo:'NOTA-X',edicoes:[ed(),{...ed(),id:'r',pub:false,materias:[{tit:'RASCUNHO-X'}]},{...ed(),id:'s',sai:Date.now()+9e5,materias:[{tit:'RASCUNHO-X'}]},{id:'v',num:1,pub:true}]},p=jornalPublico(v),t=JSON.stringify(p);
  assert.deepEqual(p.edicoes.map(e=>e.id),['e','v']);for(const x of ['MARCA-X','NOTA-X','COND-X','RASCUNHO-X','repDado','"auto"'])assert.ok(!t.includes(x),x);
  assert.deepEqual(p.edicoes[0].materias[0],{id:'m',sec:'boato',tit:'T',sub:'S',txt:'C',img:'assets/vila.webp',leg:'L',autor:'A',dest:true});
  assert.deepEqual(puro(X.jorProPlayer(ed())),p.edicoes[0],'a prévia do mestre é igual ao que o servidor manda');
});
test('publicação única por evento e nome faltando segura a edição',()=>{
  const a=ed(),b={...ed(),id:'e2',pub:false},c={...ed(),id:'e3',u:undefined,pub:false};assert.equal(X.jorRepetida([a,b],b),true);assert.equal(X.jorRepetida([a,b],a),false);assert.equal(X.jorRepetida([a,c],c),false);
  b.materias[0].tit='{campeao:final} vence';assert.deepEqual(puro(X.jorVagas(b).map(x=>x.v)),[['{campeao:final}']]);b.materias[0].tit='Placa {torta}';assert.equal(X.jorVagas(b).length,0);
});
test('publicar passa pelas duas travas de verdade',()=>{
  const js=ler('fonte/cronica-v7.js'),i=js.indexOf('function publica7('),G={JORNAL:{edicoes:[]},ehMestre:()=>true,salvaJornal(){G.salvou=(G.salvou||0)+1},toast:t=>{G.aviso=t},jorAgenda:()=>'',rJornal(){},rTituloExtra(){},editaMateria(e,m){G.abriu=m.id}};
  runInNewContext(ler('fonte/jornal-regras.js')+js.slice(i,js.indexOf('\nfunction rJornal',i))+';this.pub=publica7',G);
  const a=ed(),b={...ed(),id:'e2',pub:false};G.JORNAL.edicoes.push(a,b);G.pub(b);assert.equal(b.pub,false);assert.match(G.aviso,/já está publicada/);
  a.pub=false;b.materias[0].tit='{quem} volta';G.pub(b);assert.equal(b.pub,false);assert.equal(G.abriu,'m');b.materias[0].tit='Volta';G.pub(b);assert.equal(b.pub,true);assert.equal(G.salvou,1);
});
test('galeria: tudo existe, nada repete e nenhuma forma escondida aparece',()=>{
  const L=X.jorFotos(X.RETRATOS).flatMap(g=>g[1].map(x=>x[0])),proib=Object.values(X.RETRATOS).flatMap(r=>Object.values(r.modos||{}).map(m=>m.img));
  assert.equal(new Set(L).size,L.length);for(const u of L){assert.ok(existsSync(new URL('../'+u,import.meta.url)),u);assert.ok(!proib.includes(u),u)}
});
