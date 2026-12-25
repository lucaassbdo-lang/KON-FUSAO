/* Loja diária, compra atômica, Mercado Negro e encomendas, pelas funções reais do servidor com a nuvem em memória. */
import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {criar,guardaBackup} from '../netlify/functions/dados.mjs';
import {hashChave} from '../netlify/lib/mestre.mjs';
import * as C from '../netlify/lib/catalogo-inicial.mjs';

class Memoria{
  map=new Map();etag=0;lento=false;
  async espera(){if(this.lento)await new Promise(r=>setTimeout(r,Math.random()*4))}
  async get(k){await this.espera();return structuredClone(this.map.get(k)?.data??null)}
  async set(k,v){return this.setJSON(k,v)}
  async getMetadata(k){return this.map.get(k)}
  async getWithMetadata(k){await this.espera();return structuredClone(this.map.get(k)??null)}
  async setJSON(k,data,o={}){await this.espera();const a=this.map.get(k);if(o.onlyIfNew&&a||o.onlyIfMatch&&a?.etag!==o.onlyIfMatch)return {modified:false};this.map.set(k,{data:structuredClone(data),etag:String(++this.etag),metadata:o.metadata});return {modified:true}}
  async list(){return {blobs:[...this.map.keys()].map(key=>({key}))}}
  async delete(k){this.map.delete(k)}
}
const sha=s=>createHash('sha256').update(s).digest('hex');
const V=n=>({id:'fer-t'+n,cat:'ferramenta',n:'Coisa '+n,rank:'D',preco:100,q:1,fixo:true,estoque:20});
const ITENS=[...[1,2,3,4,5,6].map(V),{...V(7),id:'fer-raro',n:'Raro',estoque:1},
  {id:'fer-sombra',cat:'ferramenta',n:'Veneno sem nome',rank:'B',preco:300,q:1,canal:'negro',fixo:true,estoque:2},
  {id:'arm-reliquia',cat:'arma',n:'Relíquia da Bruma',rank:'S',raridade:'lendária',preco:1000,at:'tai',canal:'negro',epoca:{estado:'portador',portador:'Fulano Portador'},nota:'NOTASECRETA'},
  {id:'fer-mestre',cat:'ferramenta',n:'Só do mestre',rank:'D',preco:1,canal:'mestre',fixo:true}];
async function mesa(o={}){
  const store=new Memoria(),dados=criar(()=>store),pes=async c=>{const prova=c.repeat(64),perfil='u'+prova.slice(0,16);await store.setJSON('credencial:'+perfil,{hash:sha(prova)});return {perfil,prova}};
  const aoi=await pes('1'),kai=await pes('2'),TK='chave-do-mestre-de-teste-0001';
  await prepMestre(store,TK);
  const f=(id,dono,x={})=>({id,nome:id,cla:'semcla',cls:'ken',nivel:12,dono,ryo:5000,itens:[],em:1,...x});
  await store.setJSON('dados:loja',{v:{cat:2,tirados:C.LOJA_BASE.map(i=>i.id),itens:ITENS,dono:{nome:'Velho'}}});
  await store.setJSON('dados:fichas',{v:[f('f1',aoi.perfil,o.f1),f('f2',kai.perfil),f('f3',aoi.perfil)],apagadas:{}});
  const post=async b=>{const r=await dados(new Request('https://k.test/api',{method:'POST',body:JSON.stringify(b)}));return {st:r.status,...await r.json()}};
  const get=async(k,q)=>{const h=!q?{}:q===TK?{authorization:'Bearer '+TK}:{'x-mesa-perfil':q.perfil,'x-mesa-prova':q.prova};return (await dados(new Request('https://k.test/api?k='+k,{headers:h}))).json()};
  let n=0;const tx=()=>'tx-teste-'+(++n);
  return {store,aoi,kai,TK,post,get,tx,compra:(quem,ficha,ids,x={})=>post({k:'compra',tx:tx(),ficha,itens:ids.map(i=>typeof i==='string'?{id:i,q:1}:i),...quem,...x}),mestre:b=>post({k:'loja-mestre',mestre:TK,...b}),
    raw:async()=>store.get('dados:fichas'),ficha:async id=>(await store.get('dados:fichas')).v.find(f=>f.id===id)};
}
async function prepMestre(store,tk){await store.setJSON('mestre:aparelhos',[{h:hashChave(tk)}])}
const VAZA=/negro|fundos|mercado|"neg"|sombra|Veneno|reliquia|Relíquia|Bruma|NOTASECRETA|Portador|encomenda|"enc"|fer-mestre/i;
const cinco=[1,2,3,4,5].map(n=>'fer-t'+n);

test('0 compras: a porta não existe na resposta, nem na mensagem de erro',async()=>{
  const m=await mesa();
  for(const k of ['loja','tudo'])for(const q of [null,m.aoi]){const r=await m.get(k,q),t=JSON.stringify(k==='tudo'?r.loja:r);assert.ok(!VAZA.test(t),t.match(VAZA)?.[0])}
  const nada=await m.compra(m.aoi,'f1',['nao-existe']);
  for(const id of ['fer-sombra','arm-reliquia','fer-mestre'])assert.deepEqual(await m.compra(m.aoi,'f1',[id]),nada);
  assert.deepEqual(await m.post({k:'encomenda',tx:m.tx(),ficha:'f1',item:'arm-reliquia',...m.aoi}),nada);
  const r=await m.post({k:'loja-mestre',op:'fundos',ficha:'f1',abre:true,...m.aoi});assert.equal(r.st,400);assert.ok(!VAZA.test(JSON.stringify(r)));
});
test('4 itens diferentes não abrem; cinco iguais também não; e a resposta não conta o progresso',async()=>{
  const m=await mesa();let r;for(const id of cinco.slice(0,4))r=await m.compra(m.aoi,'f1',[id]);
  assert.equal(r.st,200);assert.ok(!r.abriu);assert.ok(!VAZA.test(JSON.stringify(r)));
  r=await m.compra(m.aoi,'f3',[{id:'fer-t1',q:5}]);assert.ok(!r.abriu);for(let i=0;i<5;i++)r=await m.compra(m.aoi,'f3',['fer-t1']);assert.ok(!r.abriu);
  assert.ok(!VAZA.test(JSON.stringify(await m.get('loja',m.aoi))));
});
test('o quinto diferente abre só pra essa ficha; recarregar mantém; outro player e outra ficha seguem sem saber',async()=>{
  const m=await mesa();for(const id of cinco.slice(0,4))await m.compra(m.aoi,'f1',[id]);
  const r=await m.compra(m.aoi,'f1',['fer-t5']);assert.equal(r.abriu,true);assert.deepEqual(Object.keys(r.loja.neg.f),['f1']);
  const a=await m.get('loja',m.aoi),b=await m.get('loja',m.aoi);assert.deepEqual(a,b);assert.deepEqual(Object.keys(a.v.neg.f),['f1']);assert.ok(!/NOTASECRETA|Portador/.test(JSON.stringify(a)));
  assert.equal((await m.compra(m.aoi,'f3',['fer-sombra'])).st,400);
  assert.equal((await m.compra(m.aoi,'f1',['fer-sombra'])).st,200);
  assert.ok(!VAZA.test(JSON.stringify(await m.get('loja',m.kai))));
  /* o outro player vê o item na bolsa do colega, mas não o registro do negócio */
  const outra=(await m.get('fichas',m.kai)).v.find(f=>f.id==='f1');assert.ok(!JSON.stringify(outra.ganhos||[]).includes('reservado'));
  assert.ok(JSON.stringify((await m.get('fichas',m.aoi)).v.find(f=>f.id==='f1').ganhos).includes('reservado'));
});
test('uma cesta com cinco tipos abre; quem perdeu ou recomprou item não conta de novo; equipamento inicial não conta',async()=>{
  const m=await mesa({f1:{itens:[{n:'Coisa 6',q:1,t:'ferramenta',origem:'classe:ken',loja:{id:'fer-t6',cat:'ferramenta',rank:'D'}}]}});
  await m.compra(m.aoi,'f1',cinco.slice(0,3));let d=await m.raw();d.v.find(f=>f.id==='f1').itens=d.v.find(f=>f.id==='f1').itens.slice(0,1);await m.store.setJSON('dados:fichas',d);
  let r=await m.compra(m.aoi,'f1',cinco.slice(0,3));assert.ok(!r.abriu);r=await m.compra(m.aoi,'f1',['fer-t4']);assert.ok(!r.abriu);
  assert.equal((await m.compra(m.kai,'f2',cinco)).abriu,true);
});
test('compra desfeita devolve tudo e para de contar',async()=>{
  const m=await mesa();for(const id of cinco.slice(0,4))await m.compra(m.aoi,'f1',[id]);
  const reg=(await m.raw()).loja.c.f1[0],op={op:'cancela',ficha:'f1',tx:reg.x,item:reg.id};
  assert.equal((await m.mestre(op)).st,200);assert.equal((await m.mestre(op)).repetida,true);
  const f=await m.ficha('f1');assert.equal(f.ryo,4700);assert.equal(f.itens.length,3);
  assert.ok(!(await m.compra(m.aoi,'f1',['fer-t5'])).abriu);assert.equal((await m.compra(m.aoi,'f1',['fer-t6'])).abriu,true);
});
test('duplo clique com o mesmo id cobra uma vez; id usado noutra ficha é recusado; preço trocado no meio barra',async()=>{
  const m=await mesa(),b={k:'compra',tx:'tx-duplo-0001',ficha:'f1',itens:[{id:'fer-t1',q:2}],total:200,...m.aoi};m.store.lento=true;
  const L=await Promise.all([m.post(b),m.post(b),m.post(b)]);assert.ok(L.every(r=>r.st===200));assert.equal(L.filter(r=>r.repetida).length,2);
  const f=await m.ficha('f1');assert.equal(f.ryo,4800);assert.equal(f.itens[0].q,2);assert.equal((await m.raw()).loja.c.f1.length,1);
  assert.equal((await m.post({...b,ficha:'f3'})).st,409);assert.equal((await m.post({...b,tx:'tx-duplo-0002',total:1})).st,409);
  assert.equal((await m.post({...b,tx:'x'})).st,400);assert.equal((await m.post({...b,tx:'tx-duplo-0003',total:undefined,itens:[{id:'fer-t1',q:-3}]})).st,400);
});
test('compra simultânea: a última unidade sai pra um só, e ninguém perde ryō nem ficha',async()=>{
  const m=await mesa();m.store.lento=true;
  const [a,b]=await Promise.all([m.compra(m.aoi,'f1',['fer-raro']),m.compra(m.kai,'f2',['fer-raro'])]);
  assert.deepEqual([a.st,b.st].sort(),[200,400]);
  const d=await m.raw(),tem=d.v.filter(f=>f.itens.length);assert.equal(tem.length,1);assert.equal(tem[0].ryo,4900);assert.equal(d.v.find(f=>f.id!==tem[0].id&&f.id!=='f3').ryo,5000);assert.equal(d.loja.vend['fer-raro'],1);
  /* salvar ficha ao mesmo tempo que outra pessoa compra não apaga a compra */
  await Promise.all([m.compra(m.kai,'f2',['fer-t1']),m.post({k:'fichas',fichas:[{...(await m.ficha('f1')),bio:'nova bio',_base:(await m.ficha('f1')).em}],...m.aoi})]);
  assert.ok((await m.ficha('f2')).itens.some(i=>i.loja.id==='fer-t1'));assert.equal((await m.ficha('f1')).bio,'nova bio');assert.ok((await m.raw()).loja.c.f2.length);
});
test('saldo e estoque: a cesta passa inteira ou não passa nada',async()=>{
  const m=await mesa({f1:{ryo:250}}),antes=await m.raw();
  assert.match((await m.compra(m.aoi,'f1',cinco.slice(0,3))).erro,/Faltam 50/);assert.match((await m.compra(m.aoi,'f1',['fer-t1',{id:'fer-raro',q:2}])).erro,/Faltam|Só tem/);
  assert.deepEqual(await m.raw(),antes);assert.equal((await m.compra(m.kai,'f1',['fer-t1'])).st,403);
});
test('virada do dia repõe estoque, mantém confiança e histórico; clique dobrado vira um dia só',async()=>{
  const m=await mesa();await m.compra(m.aoi,'f1',[...cinco,'fer-raro']);
  const raro=async()=>(await m.get('loja',m.aoi)).v.itens.find(i=>i.id==='fer-raro').estoque;assert.equal(await raro(),0);
  const de=(await m.get('loja',m.TK)).v.est.num;await m.mestre({op:'virar',de});await m.mestre({op:'virar',de});
  const e=(await m.get('loja',m.TK)).v.est;assert.equal(e.num,de+1);assert.equal(await raro(),1);assert.ok((await m.get('loja',m.aoi)).v.neg);assert.equal(e.c.f1.length,6);
  await m.mestre({op:'estoque',item:'fer-raro',q:7});assert.equal(await raro(),7);
  await m.mestre({op:'fundos',ficha:'f1',abre:false});assert.ok(!VAZA.test(JSON.stringify(await m.get('loja',m.aoi))));
  assert.ok(!(await m.compra(m.aoi,'f1',['fer-t6'])).abriu,'fechado pelo mestre continua fechado');
});
test('encomenda: sinal, evento obrigatório, entrega uma vez só e relíquia sem cópia',async()=>{
  const m=await mesa();for(const f of ['f1','f2'])await m.mestre({op:'fundos',ficha:f,abre:true});
  const ped={k:'encomenda',tx:'tx-enc-00001',ficha:'f1',item:'arm-reliquia',...m.aoi};
  await m.post(ped);assert.equal((await m.post(ped)).repetida,true);assert.equal((await m.ficha('f1')).ryo,4700);
  assert.equal((await m.post({k:'encomenda',tx:m.tx(),ficha:'f2',item:'arm-reliquia',...m.kai})).st,400,'já tem gente na frente');
  const enc='en-tx-enc-00001',tira={k:'encomenda',ficha:'f1',enc,...m.aoi};
  assert.match((await m.post({...tira,tx:m.tx()})).erro,/não chegou/);
  assert.equal((await m.mestre({op:'encomenda',enc,st:'chegou'})).st,400,'sem evento não sai do portador');
  await m.mestre({op:'encomenda',enc,st:'missao',pista:'Ponte velha',nota:'SEGREDODOMESTRE'});
  const v=(await m.get('loja',m.aoi)).v.neg.f.f1[0];assert.equal(v.st,'missao');assert.equal(v.pista,'Ponte velha');
  assert.equal((await m.mestre({op:'encomenda',enc,st:'chegou',evento:'EVENTOSECRETO'})).st,200);
  assert.ok(!/SEGREDODOMESTRE|EVENTOSECRETO/.test(JSON.stringify(await m.get('loja',m.aoi))));
  m.store.lento=true;const L=await Promise.all([m.post({...tira,tx:'tx-tira-0001'}),m.post({...tira,tx:'tx-tira-0001'}),m.post({...tira,tx:'tx-tira-0002'})]);
  assert.deepEqual(L.map(r=>r.st).sort(),L.some(r=>r.repetida)?[200,200,409]:[200,409,409]);
  const f=await m.ficha('f1');assert.equal(f.ryo,4000);assert.equal(f.itens.length,1);assert.equal(f.itens[0].q,1);
  assert.equal((await m.post({k:'encomenda',tx:m.tx(),ficha:'f2',item:'arm-reliquia',...m.kai})).st,400);
  assert.equal((await m.mestre({op:'encomenda',enc,st:'recusou'})).st,409);assert.equal((await m.ficha('f1')).ryo,4000);
});
test('encomenda recusada devolve o sinal uma vez',async()=>{
  const m=await mesa();await m.mestre({op:'fundos',ficha:'f1',abre:true});await m.post({k:'encomenda',tx:'tx-enc-00002',ficha:'f1',item:'arm-reliquia',...m.aoi});
  const op={op:'encomenda',enc:'en-tx-enc-00002',st:'recusou'};await m.mestre(op);await m.mestre(op);assert.equal((await m.ficha('f1')).ryo,5000);
  assert.equal((await m.post({k:'encomenda',tx:m.tx(),ficha:'f1',item:'arm-reliquia',...m.aoi})).st,200,'pode tentar de novo');
});
test('a vitrine do player nunca volta por cima da loja do mestre; backup guarda e devolve o estado',async()=>{
  const m=await mesa();await m.compra(m.aoi,'f1',cinco);const v=(await m.get('loja',m.aoi)).v;
  assert.equal((await m.post({k:'loja',v,mestre:m.TK})).st,409);assert.equal((await m.post({k:'loja',v:{itens:[]},...m.aoi})).st,403);
  const doc=(await m.get('loja',m.TK)).v;await m.post({k:'loja',v:doc,mestre:m.TK});assert.equal((await m.store.get('dados:loja')).v.est,undefined);
  await guardaBackup(m.store,'manual-x');const d=await m.raw();await m.store.setJSON('dados:fichas',{v:d.v,apagadas:{}});
  await m.post({k:'backup',restaurar:'manual-x',mestre:m.TK});assert.equal((await m.raw()).loja.c.f1.length,5);
});
test('prateleira: mesma no mesmo dia, muda sempre no outro, com preço e função variados; todo item aparece',()=>{
  const visto=new Set(),t0=Date.UTC(2026,0,1,15);let ant='',soma=0;
  for(let d=0;d<200;d++){
    const e=C.estadoLoja(null,t0+d*864e5),L=C.lojaPrateleira(null,e),ids=L.map(i=>i.id),k=ids.join();
    assert.equal(k,C.lojaPrateleira(null,C.estadoLoja(null,t0+d*864e5+36e5)).map(i=>i.id).join());assert.notEqual(k,ant);
    if(ant){const A=new Set(ant.split(','));soma+=ids.filter(i=>A.has(i)).length/ids.length}
    ant=k;ids.forEach(i=>visto.add(i));
    for(const c of new Set(C.LOJA_BASE.filter(i=>(i.canal||'vitrine')==='vitrine').map(i=>i.cat)))assert.ok(L.some(i=>i.cat===c),c);
    assert.ok(L.length<C.LOJA_BASE.length);assert.ok(new Set(L.map(i=>i.rank)).size>=3);assert.ok(L.every(i=>i.estoque>=0));
  }
  const falta=C.LOJA_BASE.filter(i=>!i.off&&(i.canal||'vitrine')==='vitrine'&&!visto.has(i.id));assert.deepEqual(falta.map(i=>i.id),[]);
  assert.ok(soma/199<.85,'repetição média '+soma/199);
});
test('o dia é o de São Paulo: vira às 03:00 UTC',()=>{
  assert.equal(C.diaLojaReal(Date.UTC(2026,11,24,2,59)),'2026-12-23');assert.equal(C.diaLojaReal(Date.UTC(2026,11,24,3,0)),'2026-12-24');
  assert.equal(C.numLojaReal(Date.UTC(2026,11,24,3))-C.numLojaReal(Date.UTC(2026,11,24,2,59)),1);
});
test('loja salva antiga: item que o mestre tirou não volta, e campo novo entra sozinho',()=>{
  const velho=C.LOJA_BASE.filter(i=>i.id==='arm-kunai').map(({id,cat,n,rank,preco})=>({id,cat,n,rank,preco:777}));
  const L=C.lojaCatalogo({itens:velho});assert.equal(L.find(i=>i.id==='arm-kunai').preco,777);assert.ok(!L.some(i=>i.id==='arm-tanto'));
});
test('com o catálogo de verdade, nada dos fundos nem do mestre sai pro player em 60 dias seguidos',()=>{
  const fora=C.LOJA_BASE.filter(i=>i.canal==='negro'||i.canal==='mestre');assert.ok(fora.length>=8);
  for(let d=0;d<60;d++){const v=C.lojaPublica(null,null,[{id:'f1'}],Date.UTC(2026,0,1,15)+d*864e5),t=JSON.stringify(v);assert.deepEqual(Object.keys(v).sort(),['dia','itens','num','srv']);
    for(const i of fora)assert.ok(!t.includes(i.id)&&!t.includes(`"${i.n}"`),i.id);assert.ok(!/"(canal|epoca|encomenda|unica)"/.test(t))}
});
