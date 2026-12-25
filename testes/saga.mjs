import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
import {criar as criarDados} from '../netlify/functions/dados.mjs';import {hashChave} from '../netlify/lib/mestre.mjs';
const ler=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const X=runInNewContext(ler('fonte/saga-chaves.js')+ler('fonte/saga-regras.js')+';({chNova,chResultado,chDesiste,chVolta,chReabre,chProxima,chVivos,chAtual,chPronta,chDuplas,chDado,sagaEstado,sagaMuda,sagaMarca,sagaCodigo,sagaDesfecho,sagaVale,sagaProxima,sagaVai,sagaElenco,sagaNivela,sagaEdicao,sagaValida})',{});
const C=()=>JSON.parse(ler('testes/dados/saga-neutra.json')),puro=x=>JSON.parse(JSON.stringify(x));
const gente=(n,porTime=3)=>Array.from({length:n},(_,i)=>({id:'p'+i,n:'P'+i,time:'T'+Math.floor(i/porTime)}));
const ninguemRepete=K=>{for(const R of K.rod){const ids=[...R.lutas.flatMap(x=>x.l),...(R.folga?[R.folga]:[])];assert.equal(new Set(ids).size,ids.length)}};

test('chaves de 3 a 16: todo mundo entra uma vez, ímpar folga e sobra um campeão',()=>{
  for(let n=3;n<=16;n++)for(let s=1;s<=8;s++){
    const K=X.chNova(gente(n),{semente:s}),R=X.chAtual(K);
    assert.equal(R.lutas.length*2+(R.folga?1:0),n);assert.equal(!!R.folga,n%2===1);
    if(n>=6)for(const x of R.lutas)assert.notEqual(K.parts.find(p=>p.id===x.l[0]).time,K.parts.find(p=>p.id===x.l[1]).time,`${n}/${s} colegas de time`);
    const r=X.chDado(s);let g=0;while(!K.fim){assert.ok(g++<9);assert.ok(X.chProxima(K).erro,'não avança com luta aberta');for(const x of X.chAtual(K).lutas)X.chResultado(K,x.id,x.l[r()<.5?0:1]);assert.ok(X.chProxima(K).ok)}
    assert.equal(K.fim,'campeao');assert.equal(K.campeao.length,1);ninguemRepete(K);assert.equal(Object.keys(K.fora).length,n-1);
    assert.equal(new Set(K.ja).size,K.ja.length,'par repetido');
    K.rod.forEach((Q,i)=>{if(!Q.folga)return;const antes=K.rod.slice(0,i).map(q=>q.folga).filter(Boolean),aqui=[...Q.lutas.flatMap(x=>x.l),Q.folga];if(antes.includes(Q.folga))assert.ok(aqui.every(id=>antes.includes(id)),'folgou duas vezes com outro disponível')});
  }
});
test('chave: menos de dois, gente repetida na lista e mesma semente',()=>{
  assert.equal(X.chNova([]).fim,'vazia');assert.equal(X.chNova(gente(1)).fim,'sozinho');
  assert.equal(X.chNova([...gente(4),...gente(4)]).parts.length,4);
  assert.deepEqual(puro(X.chNova(gente(9),{semente:7})),puro(X.chNova(gente(9),{semente:7})));
});
test('chave ímpar em trio: ninguém folga e um dos três segue',()=>{
  for(let n=3;n<=15;n+=2){const K=X.chNova(gente(n),{semente:n,impar:'trio'}),R=X.chAtual(K),t=R.lutas.filter(x=>x.l.length===3);assert.equal(R.folga,'');assert.equal(t.length,1);
    X.chDesiste(K,t[0].l[0]);assert.equal(t[0].v,null,'dois ainda lutam');X.chResultado(K,t[0].id,t[0].l[1]);assert.deepEqual(puro(t[0].v),[t[0].l[1]])}
});
test('desistência: antes, depois de vencer, na folga, dos dois e com volta',()=>{
  let K=X.chNova(gente(5),{semente:3}),[a,b]=X.chAtual(K).lutas,folga=X.chAtual(K).folga;
  X.chDesiste(K,a.l[0]);assert.deepEqual(puro(a.v),[a.l[1]]);assert.equal(a.como,'desistencia');
  assert.ok(X.chVolta(K,a.l[0]).ok);assert.equal(a.v,null,'voltou atrás');assert.ok(X.chResultado(K,a.id,a.l[0]).ok);
  X.chDesiste(K,a.l[0]);assert.deepEqual(puro(a.v),[],'venceu e não segue');
  X.chDesiste(K,b.l[0]);X.chDesiste(K,b.l[1]);assert.equal(b.v.length,0);X.chDesiste(K,folga);
  assert.ok(X.chProxima(K).ok);assert.equal(K.fim,'ninguem');
  assert.ok(X.chDesiste(K,'p0').erro);assert.ok(X.chDesiste(X.chNova(gente(4)),'x').erro);
});
test('duplo nocaute, empate, corrigir e nome de fora',()=>{
  const K=X.chNova(gente(4),{semente:2}),[a,b]=X.chAtual(K).lutas;
  assert.ok(X.chResultado(K,a.id,'p9').erro);X.chResultado(K,a.id,a.l[0]);assert.ok(X.chReabre(K,a.id).ok);assert.equal(Object.keys(K.fora).length,0);
  X.chResultado(K,a.id,[]);assert.equal(a.como,'duplo');X.chResultado(K,b.id,[...b.l]);assert.equal(b.como,'empate');assert.equal(X.chVivos(K).length,2);
  X.chProxima(K);assert.equal(X.chAtual(K).lutas.length,1);assert.ok(X.chResultado(K,b.id,b.l[0]).erro,'luta de rodada passada não muda');
});
test('duplas: colegas juntos, sobra um no ímpar e a chave roda',()=>{
  const d=X.chDuplas(gente(9));assert.equal(d.duplas.length,4);assert.ok(d.sobra);const T=d.duplas.flatMap(x=>x.membros);assert.equal(new Set(T).size,8);assert.ok(!T.includes(d.sobra.id));
  const K=X.chNova(d.duplas,{modo:'dupla'});assert.equal(X.chAtual(K).lutas.length,2);assert.equal(K.parts[0].membros.length,2);
});
test('saga: rascunho, iniciar, pausar, retomar e estado repetível',()=>{
  const c=C(),e={check:{x:1}},s=X.sagaEstado(c,e);assert.equal(s.st,'rascunho');assert.equal(s.fase,'t1');
  assert.equal(X.sagaVai(c,s,'t3'),false,'rascunho não anda');assert.equal(X.sagaMuda(s,'pausada'),false);assert.ok(X.sagaMuda(s,'ativa'));assert.ok(X.sagaVai(c,s,'t3'));assert.ok(X.sagaMuda(s,'pausada'));
  const antes=puro(e);X.sagaEstado(c,e);X.sagaEstado(c,e);assert.deepEqual(puro(e),antes);assert.ok(X.sagaMuda(s,'ativa'));assert.equal(s.fase,'t3');assert.equal(e.check.x,1);
  assert.equal(X.sagaEstado(c,{sg:{st:'lixo',fase:'sumiu',reg:null}}).st,'rascunho');
});
test('desfecho por time, fase que se pula e condição sem resposta',()=>{
  const c=C(),s=X.sagaEstado(c,{});assert.equal(X.sagaVale(s,{f:'t1',d:['bem']}),null);
  assert.ok(X.sagaDesfecho(c,s,'t1','Time 4','bem'));assert.equal(X.sagaDesfecho(c,s,'t1','rival','bem'),false);assert.equal(X.sagaDesfecho(c,s,'t1','Time 4','nada'),false);
  assert.equal(X.sagaProxima(c,s),'t3','ninguém foi mal: pula o meio');X.sagaDesfecho(c,s,'t1','Time 12','mal');assert.equal(X.sagaProxima(c,s),'t2');
  X.sagaDesfecho(c,s,'t1','Time 12','mal');assert.equal(s.des.t1['Time 12'],undefined,'tocar de novo desmarca');
});
test('jornal: só a matéria que combina, com nomes, e avisa o que falta',()=>{
  const c=C(),s=X.sagaEstado(c,{}),E=X.sagaElenco(c,s,[{id:'a',nome:'Ana',time:'Time 4'},{id:'b',nome:'Beto',time:'Time 4'},{id:'m',nome:'Morto',time:'Time 4',morto:true}]);
  assert.equal(X.sagaEdicao(c,s,'e1',E).materias.length,0);X.sagaDesfecho(c,s,'t1','Time 4','bem');
  const ed=X.sagaEdicao(c,s,'e1',E);assert.deepEqual(puro(ed.materias.map(m=>m.tit)),['Ana e Beto volta bem']);assert.deepEqual(puro(ed.falta),['t1']);assert.ok(!JSON.stringify(ed).includes('"se"'));assert.equal(ed.materias.filter(m=>m.dest).length,1);
});
test('arquivo com referência quebrada é recusado; o de teste passa',()=>{
  assert.deepEqual(puro(X.sagaValida(C())),[]);const c=C();c.fases[0].prox='nada';c.fases[2].gatilhos[0].id='g-paga';c.edicoes[0].materias[0].se.d=['x'];assert.equal(X.sagaValida(c).length,3);assert.equal(X.sagaValida({}).length,1);
});
test('nível do rival sobe e volta sem perder ponto',()=>{
  const f=C().pessoas[0].cofre.ficha,soma=x=>Object.values(x.livres).reduce((a,b)=>a+b,0),g=X.sagaNivela(f,3);assert.equal(g.nivel,15);assert.equal(soma(g),45);assert.equal(f.nivel,12);assert.equal(X.sagaNivela(f,0).nivel,12);
});

/* a parte da tela que cria coisa: roda o código de verdade com uma página falsa */
function mesa(){
  const js=ler('fonte/saga.js'),corta=(a,b)=>{const i=js.indexOf(a);assert.ok(i>=0,a);return js.slice(i,js.indexOf(b,i))};
  const F=[{id:'a',nome:'Ana',time:'Time 4',nivel:12,ryo:0},{id:'b',nome:'Beto',time:'Time 12',nivel:12,ryo:0}],c=C(),A={c,e:{check:{}}},modais=[];
  const G={ARQ:{itens:[],arcos:{'saga-de-teste':A}},JORNAL:{edicoes:[{id:'v',num:4,pub:true,materias:[]}]},fichas:F,Date,Set,JOR_SEC:{vila:['Vila'],boato:['Rumores']},innerWidth:1400,atual:'x',jorEd:null,modais,
    esc:String,fmt:String,toast:t=>{G.aviso=t},desenhaGuia(){},salvaArco(){},salvaJornal(){},salvar(){},marcaArco(){},rJornal(){},ir(){},arcos:()=>G.ARQ.arcos,repGanha:(f,d)=>{f.rep=(f.rep||0)+d},ganho(){},
    modal:()=>{const m={remove(){},ok:{},inputs:[]};modais.push(m);return m},$:(q,m)=>m.ok,$$:()=>F.map(f=>({value:f.id}))};
  runInNewContext(ler('fonte/saga-chaves.js')+ler('fonte/saga-regras.js')+corta('const sgDe=','/* ---------- importação')+corta('const sgTimeN=','\n')+';\n'+corta('const sgChaveGat=','async function sgPromove')+';this.T={sgNoticia,sgPaga,sgDispara,sgDe}',G);
  return {G,A:{id:'saga-de-teste',...A},c,F,g:id=>c.fases.flatMap(f=>f.gatilhos||[]).find(x=>x.id===id),ok:()=>modais.at(-1).ok.onclick()};
}
test('pausar, retomar, recarregar e zerar não repetem prêmio nem edição',()=>{
  const {G,A,c,F,g,ok}=mesa(),s=G.T.sgDe(A);
  G.T.sgDispara(A,'t1','g-paga');assert.equal(G.modais.length,0,'rascunho não dispara');X.sagaMuda(s,'ativa');X.sagaDesfecho(c,s,'t1','Time 4','bem');
  G.T.sgPaga(A,g('g-paga'));const m=G.modais.at(-1);m.ok.onclick();m.ok.onclick();assert.deepEqual(F.map(f=>f.ryo),[100,100],'toque duplo');
  G.T.sgNoticia(A,g('g-jornal'));const j=G.modais.at(-1);j.ok.onclick();j.ok.onclick();assert.equal(G.JORNAL.edicoes.length,2);const ed=G.JORNAL.edicoes[1];assert.equal(ed.pub,false);assert.equal(ed.num,5);assert.ok(!/saga|g-jornal/.test(JSON.stringify(ed)),'a marca não conta de onde veio');
  X.sagaMuda(s,'pausada');G.T.sgDispara(A,'t1','g-paga');X.sagaMuda(s,'ativa');
  A.e=JSON.parse(JSON.stringify(A.e));G.T.sgPaga(A,g('g-paga'));ok();G.T.sgNoticia(A,g('g-jornal'));
  A.e={check:{}};const z=G.T.sgDe(A);X.sagaMuda(z,'ativa');X.sagaDesfecho(c,z,'t1','Time 4','bem');G.T.sgPaga(A,g('g-paga'));ok();G.T.sgNoticia(A,g('g-jornal'));
  assert.deepEqual(F.map(f=>f.ryo),[100,100]);assert.equal(G.JORNAL.edicoes.length,2);
  F.push({id:'n',nome:'Nova',time:'Time 4',ryo:0});G.T.sgPaga(A,g('g-paga'));ok();assert.deepEqual(F.map(f=>f.ryo),[100,100,100],'quem chegou depois recebe a sua');
});

class Memoria{map=new Map();etag=0;async get(k){return this.map.get(k)?.data??null}async set(k,v){return this.setJSON(k,v)}async delete(k){this.map.delete(k)}async getMetadata(k){return this.map.get(k)}async getWithMetadata(k){return structuredClone(this.map.get(k)??null)}
  async setJSON(k,data,o={}){this.map.set(k,{data:structuredClone(data),etag:String(++this.etag),metadata:o.metadata});return {modified:true}}}
test('servidor: roteiro, andamento e rascunho da saga nunca chegam no player',async()=>{
  const st=new Memoria(),dados=criarDados(()=>st),tk='token-do-mestre-1234',c=C();await st.setJSON('mestre:aparelhos',[{h:hashChave(tk)}]);
  const itens=c.pessoas.map((p,i)=>({id:'arco-x-p-'+p.id,pasta:'ini',nome:p.n,ver:i?'oculto':'nome',texto:p.cofre.texto,segredo:p.cofre.segredo||'',ficha:p.cofre.ficha}));
  await st.setJSON('dados:arquivos',{v:{itens,arcos:{x:{c,e:{sg:{st:'ativa',fase:'t1'}},jor:c.edicoes}}},em:1});
  await st.setJSON('dados:jornal',{v:{edicoes:[{id:'e',num:1,pub:false,u:'u1',materias:[{tit:'RASCUNHO-DE-TESTE'}]}]},em:1});
  const pega=async(k,t)=>(await dados(new Request('https://kon.test/api/dados?k='+k,{headers:t?{authorization:'Bearer '+t}:{}}))).text();
  for(const k of ['arquivos','tudo','jornal','revs']){const t=await pega(k);for(const x of ['SEGREDO-DE-TESTE','arcos','"fases"','RASCUNHO-DE-TESTE','Rival Dois','gatilhos','livres'])assert.ok(!t.includes(x),`${k} vazou ${x}`)}
  assert.ok((await pega('arquivos')).includes('Rival Um'),'o que o mestre mostrou aparece');assert.ok((await pega('arquivos',tk)).includes('SEGREDO-DE-TESTE'));
  const r=await dados(new Request('https://kon.test/api/dados',{method:'POST',body:JSON.stringify({k:'arquivos',v:{itens:[]}})}));assert.equal(r.status,403);
});
test('o repositório não traz roteiro: o código da saga não cita fase nem gente',()=>{
  for(const n of ['saga.js','saga-regras.js','saga-chaves.js'])assert.ok(!/formato:'konfusao-arco',|"fases":\[/.test(ler('fonte/'+n)),n);
});
