/* Catálogo da loja: arte, classificação, fala única, efeito que o motor resolve, preço em faixa, id estável e servidor aceitando. */
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import { createHash } from 'node:crypto';
import { criar } from '../netlify/functions/dados.mjs';
import { LOJA_BASE as SERVIDOR, lojaItens as itensServidor, motivoCompra, aplicaCompra } from '../netlify/lib/catalogo-inicial.mjs';
const R=new URL('../',import.meta.url),le=f=>fs.readFileSync(new URL(f,R),'utf8'),tem=f=>fs.existsSync(new URL(f,R));
const X=vm.runInNewContext(['data.js','elementos-dados.js','loja-regras.js','loja-artes.js','loja-catalogo.js','taticas.js','marcas.js','motor.js'].map(f=>le('fonte/'+f)).join('\n')
  +';({LOJA_BASE,LOJA_ARTES,LOJA_TIPOS,LOJA_FAMILIAS,LOJA_RARIDADES,LOJA_CANAIS,LOJA_COLECOES,LOJA_GOLPES,LOJA_CONDS,JT_TATICOS,lojaItens,lojaSnap,lojaVeste,lojaEfeito,lojaFicha,lojaFamilias,lojaDaFamilia,lojaGrande,equipLoja,itensDoPlayer,MOTOR})',{console,Math});
const L=X.LOJA_BASE,por=id=>L.find(i=>i.id===id),J=v=>JSON.parse(JSON.stringify(v));

const ANTIGOS='arm-kunai arm-tanto arm-bo arm-wakizashi arm-kusarigama arm-laminas arm-katana arm-espadao arm-nodachi arm-lendaria ard-malha ard-iwa ard-chunin ard-samurai ard-jounin ard-cla ard-manto ard-lendaria liv-kawarimi liv-fuunyu liv-goken liv-shunshin liv-kagebuyo liv-narakumi liv-shosen liv-gokakyu liv-daitoppa liv-raikyu liv-doryuheki liv-mizurappa liv-kagebunshin liv-omote liv-kokuangyo liv-fuuka per-explosivo per-katon per-futon per-raiton per-mestre per-selamento per-barreira per-invocacao fer-fumaca fer-luz fer-makibishi fer-fio fer-senbon rem-antidoto rem-kit rem-soldado rem-sangue'.split(' ');
test('os 51 ids antigos continuam, na mesma ordem, e não há id nem nome repetido',()=>{
  assert.deepEqual(J(L.slice(0,51).map(i=>i.id)),ANTIGOS);
  assert.equal(new Set(L.map(i=>i.id)).size,L.length);assert.equal(new Set(L.map(i=>i.n)).size,L.length);
  assert.equal(por('arm-katana').preco,9000);assert.equal(por('arm-tanto').prop,'precisa');
});
test('todo item tem miniatura e detalhe, e toda arte nova virou item (menos as duas alternativas)',()=>{
  for(const i of L){assert.ok(tem(`assets/loja/${i.id}.webp`),i.id);assert.equal(X.lojaGrande(i),`assets/loja/g/${i.id}.webp`);assert.ok(tem(X.lojaGrande(i)),i.id)}
  const fora=Object.keys(X.LOJA_ARTES).filter(id=>!por(id)).sort();assert.deepEqual(fora,['arm-katana-violeta-aura','arm-kubikiribocho-correia']);
  assert.ok(tem(`assets/loja/${por('arm-katana-violeta').arteAtiva}.webp`));
});
test('classificação completa: tipo, família, raridade, coleção, canal e estoque típico',()=>{
  const PRE={arma:'arm',armadura:'ard',livro:'liv',pergaminho:'per',ferramenta:'fer',remedio:'rem'};
  for(const i of L){
    assert.ok(i.id.startsWith(PRE[i.cat]+'-'),i.id);const t=X.LOJA_TIPOS[i.tipoArma];assert.ok(t,i.id+' tipo '+i.tipoArma);assert.ok(X.LOJA_FAMILIAS[i.cat][t[1]],i.id+' família '+t[1]);
    assert.ok(X.LOJA_RARIDADES[i.raridade],i.id);assert.ok(X.LOJA_CANAIS.includes(i.canal),i.id);assert.ok(!i.colecao||X.LOJA_COLECOES[i.colecao],i.id);assert.ok(Number.isInteger(i.estoque)&&i.estoque>0,i.id);
    if(i.rank==='S')assert.equal(i.raridade,'lendária',i.id);assert.equal(i.off,undefined,i.id);
  }
  for(const cat of Object.keys(X.LOJA_FAMILIAS)){const F=X.lojaFamilias(L,cat);assert.equal(F.reduce((s,x)=>s+x.q,0),L.filter(i=>i.cat===cat).length);for(const x of F)assert.equal(X.lojaDaFamilia(L,cat,x.k).length,x.q)}
  assert.equal(X.lojaFamilias([{id:'it1',cat:'arma'}],'arma')[0].k,'outros');
});
/* fala: palavras de 4 letras ou mais, sem acento; duas falas não podem dividir metade delas nem uma frase inteira */
const norma=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9. ]/g,' ');
test('cada fala é única, curta e específica: sem quase cópia, sem travessão, sem frase reaproveitada',()=>{
  const F=L.flatMap(i=>[[i.id+' olha',i.fala],[i.id+' compra',i.falaCompra]]),frases=new Map();
  for(const [k,t] of F){assert.ok(typeof t==='string'&&t.length>=35&&t.length<=200,k+' '+t?.length);assert.ok(!/[—–]/.test(t),k);
    for(const s of norma(t).split('.').map(x=>x.trim().replace(/\s+/g,' ')).filter(x=>x.split(' ').length>=3)){assert.ok(!frases.has(s),`${k} repete ${frases.get(s)}: ${s}`);frases.set(s,k)}}
  const S=F.map(([k,t])=>[k,new Set(norma(t).split(/[^a-z0-9]+/).filter(w=>w.length>3))]);
  const tri=F.map(([k,t])=>{const w=norma(t).split(/[^a-z0-9]+/).filter(Boolean);return new Set(w.slice(3).map((_,i)=>w.slice(i,i+4).join(' ')))});
  for(let a=0;a<S.length;a++)for(let b=a+1;b<S.length;b++){
    const q=[...S[a][1]].filter(w=>S[b][1].has(w)).length,m=Math.min(S[a][1].size,S[b][1].size);assert.ok(q<4||q/m<.45,`${S[a][0]} × ${S[b][0]}: ${q}/${m}`);
    const c=[...tri[a]].filter(x=>tri[b].has(x));assert.ok(c.length<2,`${S[a][0]} × ${S[b][0]}: ${c}`)}
  for(const i of L)for(const t of [i.n,i.txt,i.uso||'',i.epoca?.nota||''])assert.ok(!/[—–]/.test(t),i.id);
});
test('preço dentro da faixa do rank e poder dentro da escala que já existia',()=>{
  const FX={arma:{D:[200,1000],C:[2000,3500],B:[9000,13000],A:[25000,40000],S:[90000,200000]},armadura:{D:[300,1000],C:[2000,3200],B:[8000,12500],A:[25000,40000],S:[90000,90000]},
    outro:{D:[100,1200],C:[1500,3000],B:[6000,9500],A:[20000,35000]}};
  for(const i of L){const [a,b]=(FX[i.cat]||FX.outro)[i.rank];assert.ok(i.preco>=a&&i.preco<=b,`${i.id} ${i.rank} ${i.preco}`);
    const s=X.lojaSnap(i);if(X.lojaVeste(i)==='arma')assert.ok(s.peso<=1.5&&['','precisa','perfurante'].includes(i.prop),i.id);if(i.cat==='armadura')assert.ok(s.mult<=5);if(i.ef==='vida')assert.ok(i.efv<=400);if(i.ef==='ck')assert.ok(i.efv<=300)}
});
test('todo item diz o que faz: efeito do motor, ou cena declarada como cena',()=>{
  const LIVRE=['per-selamento','per-barreira','per-invocacao','fer-fumaca','fer-makibishi','fer-fio','rem-kit']; /* antigos que o mestre resolve, com o texto de sempre */
  for(const i of L){const ef=X.lojaEfeito({loja:X.lojaSnap(i)},{agi:20,tai:20,cha:20,con:20}),F=X.lojaFicha(i,{agi:20,tai:20,cha:20,con:20});
    if(LIVRE.includes(i.id)){assert.ok(i.txt);continue}
    assert.ok(ef||i.uso,i.id);assert.ok(!/undefined|NaN/.test(ef+JSON.stringify(F)),i.id+ef);if(i.cena){assert.match(i.uso,/^Na cena:/,i.id);assert.match(F.limite,/Sem efeito na luta/)}
    if(i.selado)assert.ok(X.LOJA_CONDS.includes(i.cond),i.id)}
  assert.equal(X.lojaVeste(por('arm-shuriken')),'');assert.equal(X.lojaVeste(por('arm-shuriken-vento')),'');assert.equal(X.lojaVeste(por('arm-shuriken-gigante')),'arma');
  assert.equal(X.equipLoja({equipArma:'S',itens:[{n:'S',q:10,loja:X.lojaSnap(por('arm-shuriken'))}]},'arma'),null);
});
/* ---- motor de verdade ---- */
const nin=(id,lado,p={})=>({id,lado,nome:id,nv:20,vida:3000,ck:1000,cond:[],usos:{},efeitos:[],buffs:[],escudo:{v:0,t:0},itens:[],
  st:{vidaMax:3000,ckMax:2000,soco:400,arma:600,jut:500,gen:300,cura:300,res:100,acoes:2,nivel:20,cls:'tai',cla:'semcla',agi:40,perks:{},...(p.st||{})},...p.x});
const cena=()=>{const A={rodada:1,vez:'a',ordem:['a'],comb:[nin('a','a'),nin('b','i')],log:[],ini:'a'};return [A,...A.comb]};
test('o motor aplica cada efeito de remédio e selo de barreira, e gasta 1 uso',()=>{
  for(const i of L.filter(x=>x.ef)){const [A,a]=cena(),s=X.lojaSnap(i);a.vida=1000;a.ck=100;a.cond=[{n:'Envenenado',t:3},{n:'Sangrando',t:2}];a.itens=[{id:'x',n:i.n,usos:2,ef:s.ef,efv:s.efv}];
    if(['vida'].includes(s.ef))a.cond=[];
    const r=X.MOTOR.agir(A,{autor:'a',tipo:'habil',item:'x',nomeTec:i.n,alvos:['a']});assert.equal(r.ok,true,i.id+' '+r.erro);assert.equal(a.itens[0].usos,1,i.id);
    const n=a.cond.map(k=>k.n);
    if(s.ef==='antidoto')assert.deepEqual(J(n),['Sangrando'],i.id);if(s.ef==='estanca')assert.deepEqual(J(n),['Envenenado']);
    if(s.ef==='vida')assert.equal(a.vida,1000+i.efv,i.id);if(s.ef==='ck')assert.equal(a.ck,100+i.efv,i.id);if(s.ef==='escudo')assert.deepEqual(J(a.escudo),{v:250,t:2})}
});
test('selado novo sai como dano fixo com a condição prometida',()=>{
  for(const id of ['fer-bomba-selos','fer-selo-explosivo','fer-selo-oliva','fer-selo-vermelho','arm-shuriken-vento']){const i=por(id),s=X.lojaSnap(i);assert.ok(s.dano>0,id);const [A,,b]=cena();
    const r=X.MOTOR.agir(A,{autor:'a',tipo:'arma',rank:s.rank,fixo:s.dano,distancia:true,nomeTec:i.n,alvos:['b'],conds:s.cond?[s.cond]:[],dAtk:19,def:{b:{tipo:'desviar',d:1}}});
    assert.equal(r.ok,true,id+' '+r.erro);assert.ok(b.vida<3000,id);if(s.cond)assert.ok(b.cond.some(k=>k.n===s.cond),id+' '+JSON.stringify(b.cond))}
});
test('as sete da Névoa: canal negro, únicas, lendárias, com época e golpe que o motor resolve com recarga',()=>{
  const S=L.filter(i=>i.colecao==='nevoa');assert.deepEqual(J(S.map(i=>i.id).sort()),['arm-hiramekarei','arm-kabutowari','arm-kiba','arm-kubikiribocho','arm-nuibari','arm-samehada','arm-shibuki']);
  const ESP={'arm-kubikiribocho':'Sangrando','arm-hiramekarei':'Derrubado','arm-kiba':'Paralisado (Raiton)','arm-nuibari':'Preso','arm-shibuki':'Queimado (Katon)'};
  for(const i of S){assert.equal(i.canal,'negro');assert.equal(i.unica,true);assert.equal(i.nvMin,46);assert.ok(['portador','vila','perdida'].includes(i.epoca.estado));assert.equal(!!i.epoca.portador,i.epoca.estado!=='perdida',i.id);assert.ok(i.epoca.antes.length);
    const s=X.lojaSnap(i);assert.equal(s.golpe,X.LOJA_GOLPES[i.id].n);const T=X.JT_TATICOS[s.golpe],[A,a,b]=cena(),ck=b.ck;
    const ac={autor:'a',tipo:'arma',nomeTec:s.golpe,alvos:['b'],conds:[...T.conds],dAtk:19,def:{b:{tipo:'desviar',d:1}}},r=X.MOTOR.agir(A,ac);
    assert.equal(r.ok,true,i.id+' '+r.erro);assert.ok(b.vida<3000);if(ESP[i.id])assert.ok(b.cond.some(k=>k.n===ESP[i.id]),i.id+JSON.stringify(b.cond));
    if(i.id==='arm-samehada')assert.equal(b.ck,ck-100);if(i.id==='arm-kabutowari')assert.ok(b.efeitos.some(e=>e.resist===-20));
    const d=X.MOTOR.agir(A,{...ac});assert.equal(d.ok,false,i.id);assert.match(d.erro,/recarga/)}
});
test('o servidor tem o mesmo catálogo, vende o da vitrine e confere nível e saldo',async()=>{
  assert.deepEqual(J(SERVIDOR),J(L));assert.equal(itensServidor(null).length,L.length);assert.ok(SERVIDOR.filter(i=>i.canal==='negro').length>=8);
  const f={id:'f1',nome:'Shiro',nivel:60,ryo:9e6,itens:[]};
  for(const i of SERVIDOR){const m=motivoCompra(f,i,1);assert.equal(m,'',i.id);const g=aplicaCompra(f,i,1,1);assert.equal(g.ryo,f.ryo-i.preco);assert.equal(g.itens[0].loja.id,i.id);assert.equal(g.itens[0].q,i.q||1,i.id)}
  assert.match(motivoCompra({...f,nivel:17},SERVIDOR.find(i=>i.id==='arm-katanas-gemeas'),1),/nível 26/);
  const M=new Map(),store={get:async k=>structuredClone(M.get(k)??null),set:async(k,v)=>M.set(k,v),setJSON:async(k,v)=>{M.set(k,structuredClone(v));return {modified:true}},getMetadata:async k=>M.has(k)?{etag:'1'}:null,getWithMetadata:async k=>M.has(k)?{data:structuredClone(M.get(k)),etag:'1'}:null,list:async()=>({blobs:[...M.keys()].map(key=>({key}))}),delete:async k=>M.delete(k)};
  const prova='7'.repeat(64),perfil='u'+prova.slice(0,16);M.set('credencial:'+perfil,{hash:createHash('sha256').update(prova).digest('hex')});M.set('dados:loja',{v:{cat:2,itens:SERVIDOR.map(i=>({...i,fixo:true}))}}); /* a prateleira gira por dia: fixa tudo pra testar só a compra */
  M.set('dados:fichas',{v:[{...f,cla:'semcla',cls:'ken',dono:perfil,em:1}],apagadas:{}});
  const dados=criar(()=>store),compra=item=>dados(new Request('https://kon.test/api',{method:'POST',body:JSON.stringify({k:'compra',ficha:'f1',item,qtd:1,perfil,prova})}));
  assert.equal((await compra('rem-bandagem')).status,200);assert.equal((await compra('nao-existe')).status,400);
  const g=M.get('dados:fichas').v[0];assert.equal(g.itens.length,1);assert.equal(g.itens[0].loja.ef,'estanca');assert.equal(g.itens[0].q,3);assert.equal(g.ryo,f.ryo-450);
});
test('pistola de chakra atira de longe, gasta chakra a cada tiro e trava sem chakra',()=>{
  for(const [id,ck,m] of [['arm-pistola-chakra',60,'Até 12 m'],['arm-pistolas-gemeas',120,'Até 12 m']]){
    const i=por(id),s=X.lojaSnap(i),F=X.lojaFicha(i,{cha:20});assert.equal(F.alcance,m);assert.match(F.custo,new RegExp(ck+' de chakra'));assert.equal(X.lojaVeste(i),'arma');
    const [A,a,b]=cena(),ac={autor:'a',tipo:'arma',nomeTec:s.golpe,distancia:true,alvos:['b'],conds:[],dAtk:19,def:{b:{tipo:'desviar',d:1}}},r=X.MOTOR.agir(A,ac);
    assert.equal(r.ok,true,r.erro);assert.equal(a.ck,1000-ck);assert.ok(b.vida<3000);
    const [A2,a2]=cena();a2.ck=ck-1;const n=X.MOTOR.agir(A2,{...ac});assert.equal(n.ok,false);assert.match(n.erro,/Chakra insuficiente/);
    const [A3,a3]=cena();X.MOTOR.agir(A3,{...ac,nomeTec:'Arma',distancia:false});assert.equal(a3.ck,1000);
  }
  assert.equal(por('arm-pistolas-gemeas').canal,'negro');assert.equal(por('arm-pistola-chakra').canal,'vitrine');
});
