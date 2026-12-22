import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

/* Clãs, linhagem, olhos, bijū e Além do Limite: o texto é a promessa, aqui se cobra a conta. */
const ler=n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8');
const app=ler('app'),conta=app.slice(app.indexOf('const CLA=id=>'),app.indexOf("const KEY='konfusao.fichas'"))+app.slice(app.indexOf('const tierDe='),app.indexOf('const livresTot='));
const corta=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
const extra6=corta(ler('extra6'),'const djItens','function alemLinhas');
const X=runInNewContext(['data','bijuu-dados','clas-regras','criacao-regras','loja-regras','linhagem-regras','conta-combate','queda','movimento','balanco-dados','controle-ck','taticas','motor'].map(ler).join('\n')
  +'\nvar DJS=null;const fmt=String;'+corta(ler('linhagem-ui'),'const jutsusLinhagem','/* ---------- árvore de linhagem')+conta+extra6
  +'\n;({M:MOTOR,CLAS,CLS,JT,JT_FX,JT_TATICOS,trilhasLinhagem,nosLinhagem,LH_SEGREDO,lhAberto,claPublico,semSegredo,jutsuSegredo,dadosDoCla,passivasClaLuta,motivoLinhagem,validaCompras,chavesLinhagem,creditoLinhagem,saldoLinhagem,etapasDaLinhagem,jutsusLinhagem,modosDaLinhagem,infoJutsu,elsDe,herancaElemental,calc,attrs,modoOlho,olhosDaFicha,djPorId,OLHO_MODOS,DJ_BASE,movLivre,BIJUUS,comandosBijuu,CLA_CENA,ESTAGIO,TENKETSU})');
const M=X.M,BASE={vidaMax:2000,ckMax:1000,acoes:5,soco:400,arma:400,jut:600,gen:500,cura:300,res:0,cha:0,agi:40,con:30,tai:40,nin:30,perks:{}};
function luta(p={},i={},a={}){
  const A=M.novaArena('T'),n=(id,lado,st)=>M.lutador({id,nome:id,lado,st:{...BASE,...st,perks:{...(st.perks||{})}}});
  const P=n('p','a',p),I=n('i','i',i),B=n('b','a',a);A.comb=[P,I,B];M.iniciar(A);A.vez=A.ordem.indexOf('p');
  return {A,P,I,B,vai:(o)=>M.agir(A,{autor:'p',alvos:['i'],rank:'C',dAtk:10,tipo:'soco',...o})};
}
const notas=(A,c,tipo='soco',alvo)=>M.bonusAtaque(A,c,tipo,0,alvo,{previa:true}).nota.join('|');
const defs=(A,c,dt,atk,o)=>M.bonusDefesa(A,c,dt,0,atk,{previa:true,...o});
const dano=(L,o)=>M.previa(L.A,L.P,{autor:'p',alvos:['i'],rank:'C',dAtk:10,tipo:'soco',...o},L.I).dano.acerto;
const reg=A=>A.log.map(x=>x.t).join('\n');
/* prévia e golpe de verdade têm que dar o mesmo número, e a passiva tem que aparecer uma vez só no registro */
function confere(L,o,nome,esperado){
  const v=dano(L,o),v0=L.I.vida;assert.equal(v,esperado,nome+' prévia');
  const r=L.vai(o);assert.ok(r.ok,r.erro);assert.equal(v0-L.I.vida,esperado,nome+' golpe');
  if(nome)assert.equal(r.linhas.filter(t=>/dano/.test(t)).join('\n').split(nome).length-1,1,nome+' uma vez no registro');
}

test('pontos fixos: cada clã soma fx × nível nos 7 atributos, em vários níveis',()=>{
  for(const c of X.CLAS)for(const nivel of [1,15,50,100]){
    const a=X.attrs({cla:c.id,nivel,livres:{tai:3},clsp:{tai:2}});
    for(const k of ['tai','agi','con','cha','nin','gen','men'])assert.equal(a[k],(c.fx[k]||0)*nivel+(k==='tai'?5:0),c.id+k);
    assert.equal(Object.values(c.fx).reduce((s,x)=>s+x,0),c.livre?0:2);
  }
});
test('Uzumaki +50% e Hoshigaki +25% de chakra na ficha; os outros nada',()=>{
  for(const c of X.CLAS){const f={cla:c.id,cls:'nin',nivel:10,livres:{},clsp:{},perks:{}},k=X.calc(f);
    assert.equal(k.ck,(500+100*k.a.cha)*({uzumaki:1.5,hoshigaki:1.25}[c.id]||1),c.id)}
});
test('Kaguya usa o maior entre Taijutsu e Agilidade no soco; outro clã não',()=>{
  const f=cla=>({cla,cls:'ken',nivel:1,livres:{agi:40},clsp:{},perks:{}});
  assert.equal(X.calc(f('kaguya')).soco,400);assert.equal(X.calc(f('nara')).soco,0);
});
test('Passivas de dano: ligam no tipo certo, uma vez, e a prévia bate com o golpe',()=>{
  const C=[['chinoike','jutsu',{},'Ferro no Sangue',660],['chinoike','genjutsu',{},'Ferro no Sangue',550],['hoshigaki','soco',{},'Dentes de Tubarão',440],
    ['yamanaka','genjutsu',{},'Mente Invasora',550],['sarutobi','jutsu',{elem:'katon'},'Versatilidade Elemental',660],['kazekage','arma',{},'Herança Magnética',440]];
  for(const [cla,tipo,o,nome,v] of C)confere(luta({cla}),{tipo,...o},nome,v);
  for(const [cla,tipo,o,v] of [['chinoike','soco',{},400],['hoshigaki','jutsu',{},600],['yamanaka','jutsu',{},600],['sarutobi','jutsu',{},600],['kazekage','soco',{},400],['kazekage','jutsu',{},600]])
    assert.equal(dano(luta({cla}),{tipo,...o}),v,cla+' '+tipo+' não devia ligar');
});
test('Ferro no Sangue dobra contra alvo Sangrando',()=>{
  const L=luta({cla:'chinoike'});M.poeCond(L.I,'Sangrando',2);confere(L,{tipo:'jutsu'},'Ferro no Sangue',720);
});
test('Herança Magnética vale na marionete e não na invocação',()=>{
  for(const [parceiro,v] of [['marionete',440],['invocacao',400],['ninken',400]]){
    const L=luta({cla:'kazekage'});L.B.mestreDe='p';L.B.parceiro=parceiro;
    assert.equal(M.previa(L.A,L.B,{autor:'b',alvos:['i'],tipo:'soco',rank:'C',dAtk:10},L.I).dano.acerto,v,parceiro);
  }
});
test('Sangue de Guerra: 0 na rodada 1, +3% por rodada, para em 12%, só no físico',()=>{
  for(const [r,v] of [[1,400],[2,412],[3,424],[5,448],[9,448]]){const L=luta({cla:'kaguya'});L.A.rodada=r;assert.equal(dano(L,{}),v,'rodada '+r);assert.equal(dano(L,{tipo:'jutsu'}),600)}
});
test('Vontade Senju: só abaixo de 25% da vida',()=>{
  for(const [vida,v] of [[2000,400],[500,400],[499,360]]){const L=luta({},{cla:'senju'});L.I.vida=vida;assert.equal(dano(L,{}),v,vida)}
});
test('Maldição do Ódio: liga quando aliado cai, continua se ele levanta, não liga por inimigo nem marionete',()=>{
  const L=luta({cla:'uchiha'});assert.ok(!/Ódio/.test(notas(L.A,L.P)));
  L.I.vida=0;M.zerou(L.A,L.I,()=>{});assert.ok(!/Ódio/.test(notas(L.A,L.P)));
  const N=luta({cla:'uchiha'});N.B.mestreDe='p';N.B.parceiro='marionete';N.B.vida=0;M.zerou(N.A,N.B,()=>{});assert.ok(!/Ódio/.test(notas(N.A,N.P)));
  const ls=[];L.B.vida=0;M.zerou(L.A,L.B,t=>ls.push(t));assert.ok(/Maldição do Ódio/.test(ls.join()));
  L.B.caido=false;L.B.vida=500;
  assert.equal(notas(L.A,L.P).split('Ódio').length-1,1);assert.ok(/Ódio/.test(defs(L.A,L.P,'esquiva',L.I).nota.join()));
});
test('Dados de clã: Akimichi bloqueia, Namikaze nega e sai de genjutsu, Yamanaka ataca com genjutsu, Haruno cura',()=>{
  const L=luta({},{cla:'akimichi'});assert.equal(defs(L.A,L.I,'bloqueio',L.P).b,2);assert.equal(defs(L.A,L.I,'esquiva',L.P).b,0);
  const N=luta({},{cla:'namikaze'});assert.equal(defs(N.A,N.I,'negar',N.P,{tipoAtaque:'genjutsu'}).b,2);assert.equal(defs(N.A,N.I,'negar',N.P,{tipoAtaque:'jutsu'}).b,0);
  const Y=luta({cla:'yamanaka'});assert.ok(/\+1 Mente/.test(notas(Y.A,Y.P,'genjutsu')));assert.ok(!/Mente/.test(notas(Y.A,Y.P,'jutsu')));
  const H=luta({cla:'haruno'});assert.ok(/\+2 Mãos/.test(notas(H.A,H.P,'cura')));assert.ok(!/Mãos/.test(notas(H.A,H.P,'jutsu')));
});
test('Controle Perfeito: cura e técnica 20% mais baratas, jutsu normal',()=>{
  const k=(t,cla)=>M.custo(t,'B',{st:{cla}},'Intermediário');
  assert.equal(k('cura','haruno'),240);assert.equal(k('tecnica','haruno'),120);assert.equal(k('jutsu','haruno'),300);assert.equal(k('cura','nara'),300);
});
test('Aburame: golpe marca, dreno passa chakra, Katon queima e segura o turno seguinte inteiro',()=>{
  const L=luta({cla:'aburame'});L.P.ck=500;assert.ok(L.vai({}).ok);assert.ok(M.temC(L.I,'Marcado'));
  M.comecaTurno(L.A,L.I);assert.equal(L.I.ck,900);assert.equal(L.P.ck,600);
  L.I.st.cls='kag';assert.match(M.entraOculto(L.A,L.I,20),/Marcado/);L.I.st.cls='';
  assert.ok(M.agir(L.A,{autor:'i',alvos:['p'],tipo:'jutsu',rank:'C',elem:'katon',dAtk:15}).ok);
  assert.ok(!M.temC(L.I,'Marcado'));assert.equal(L.P.colmeiaOff,1);
  M.comecaTurno(L.A,L.P);L.vai({});assert.ok(!M.temC(L.I,'Marcado'),'bloqueada no turno dele');
  M.fimTurno(L.A,L.P);assert.equal(L.P.colmeiaOff,0);M.comecaTurno(L.A,L.P);L.vai({});assert.ok(M.temC(L.I,'Marcado'));
});
test('Hoshigaki: golpe físico drena 8% do chakra máximo; Filho do Mar só com o mestre ligando',()=>{
  const L=luta({cla:'hoshigaki'});L.P.ck=100;L.vai({});assert.equal(L.I.ck,920);assert.equal(L.P.ck,180);
  assert.ok(!/Mar/.test(notas(L.A,L.P)));const q=L.P.seq;
  assert.ok(L.vai({tipo:'habil',clanHab:'mar',livre:true}).ok);assert.equal(L.P.seq,q);
  assert.ok(/\+2 Filho do Mar/.test(notas(L.A,L.P,'jutsu')));assert.ok(/Filho do Mar/.test(defs(L.A,L.P,'bloqueio',L.I).nota.join()));
  assert.equal(luta({cla:'nara'}).vai({tipo:'habil',clanHab:'mar'}).ok,false);
});
test('Reserva Calórica (2x) e Gênio Tático (1x, sem ação)',()=>{
  const L=luta({cla:'akimichi'});L.P.ck=0;const c={tipo:'habil',clanHab:'calorias'};
  assert.ok(L.vai(c).ok);assert.ok(L.vai(c).ok);assert.equal(L.P.ck,400);assert.equal(L.vai(c).ok,false);
  const N=luta({cla:'nara'}),g={tipo:'habil',clanHab:'tatico',livre:true,alvos:['b']};N.A.ordem=['p','i','b'];N.A.vez=0;
  assert.ok(N.vai(g).ok);assert.deepEqual([...N.A.ordem],['p','b','i']);assert.equal(N.P.seq,0);assert.equal(N.vai(g).ok,false);
});
test('Namikaze: +50% de deslocamento e 2 Shunshin por turno; os outros 1',()=>{
  assert.equal(X.movLivre({st:{agi:50,cla:'namikaze'}}),15);assert.equal(X.movLivre({st:{agi:50,cla:'nara'}}),10);
  const s={tipo:'habil',nomeTec:'Shunshin',deslocamento:true,livre:true,alvos:[]};
  const L=luta({cla:'namikaze'});assert.ok(L.vai(s).ok&&L.vai(s).ok);assert.equal(L.vai(s).ok,false);
  const N=luta({cla:'nara'});assert.ok(N.vai(s).ok);assert.equal(N.vai(s).ok,false);
});
test('Hyūga: Jūken soma Chakra pela letra do nível, ignora 50% e com o olho até 75%',()=>{
  for(const [nivel,letra,por] of [[5,'D',1.5],[20,'C',1.5],[40,'B',.5],[60,'A',.5],[90,'S',.5]]){
    const k=X.calc({cla:'hyuuga',cls:'tai',nivel,livres:{},clsp:{cha:10},perks:{}});
    assert.equal(k.jukT.letra,letra);assert.equal(k.juken,Math.round(por*(nivel+10)));
    const c={st:{soco:k.soco,arma:k.arma,juken:k.juken,perks:{}}};
    assert.equal(M.danoBase(c,'tecnica','D',{nomeTec:'Jūken'}),Math.max(k.soco,k.arma)+k.juken);
    assert.equal(M.danoBase(c,'tecnica','D',{nomeTec:'Gōken'}),Math.max(k.soco,k.arma));
  }
  const P=o=>({st:{cla:'hyuuga',perks:{}},olho:o}),j={tipo:'tecnica',nomeTec:'Jūken',ignora:.5};
  assert.equal(M.ignoraResistencia(P(null),j),.5);assert.equal(M.ignoraResistencia(P({ign:.15}),j),.65);assert.equal(M.ignoraResistencia(P({ign:.4}),j),.75);
});
test('Casa Secundária: o olho rende menos com o selo; selo atordoa 1x; Escudo da Casa puxa 1 golpe',()=>{
  const f={cla:'hyuuga',ramo:'secundaria',djEst:4,djM:{byakugan:2}},d=X.djPorId('byakugan');
  const s=X.modoOlho(f,d,4),l=X.modoOlho({...f,seloOff:true},d,4);
  assert.deepEqual([s.custo,s.def,s.atk,s.ign],[75,2,1,.2]);assert.deepEqual([l.custo,l.def,l.atk,l.ign],[60,3,2,.4]);
  const L=luta({},{},{cla:'hyuuga',selo:true,casaSec:true}),B=o=>M.agir(L.A,{autor:'b',tipo:'habil',livre:true,alvos:['p'],...o});
  assert.ok(B({clanHab:'escudoCasa'}).ok);assert.equal(B({clanHab:'escudoCasa'}).ok,false);
  M.agir(L.A,{autor:'i',alvos:['p'],tipo:'soco',dAtk:15});assert.equal(L.P.vida,2000);assert.equal(L.B.vida,1600);
  M.agir(L.A,{autor:'i',alvos:['p'],tipo:'soco',dAtk:15});assert.equal(L.P.vida,1600);
  assert.ok(B({clanHab:'selo'}).ok);assert.ok(M.temC(L.B,'Atordoado'));assert.equal(B({clanHab:'selo'}).ok,false);
  assert.equal(L.vai({tipo:'habil',clanHab:'selo'}).ok,false);
});
test('Todos os olhos, estágios e maestrias: liga sem ação, paga, dá só o que promete e cobra por turno',()=>{
  let n=0;
  for(const d of X.DJ_BASE)for(let e=1;e<=X.OLHO_MODOS[d.id].length;e++)for(const m of [0,1,2]){
    const o=X.modoOlho({cla:d.cla||'semcla',dj:d.id,djEst:e,djM:{[d.id]:m}},d,e),L=luta(),liga={tipo:'habil',olho:o,livre:true,nomeTec:o.nome};n++;
    assert.ok(L.vai(liga).ok);assert.equal(L.P.seq,0);assert.equal(L.P.ck,1000-o.custo);
    const at=notas(L.A,L.P,'genjutsu');assert.equal(at.includes('+'+(o.atk+o.gen)+' '+o.nome),o.atk+o.gen>0,d.id+e);
    assert.equal(defs(L.A,L.P,'esquiva',L.I,{tipoAtaque:'genjutsu'}).b,o.def+o.defGen);assert.equal(defs(L.A,L.P,'esquiva',L.I,{tipoAtaque:'soco'}).b,o.def);
    assert.equal(dano(L,{}),Math.round(400*(1+o.dano)));
    const ck=L.P.ck,vd=L.P.vida;M.comecaTurno(L.A,L.P);
    if(o.custo<=ck){assert.equal(L.P.ck,ck-o.custo);assert.equal(L.P.vida,vd-Math.round(o.custoVida*2000));assert.ok(L.vai(liga).ok)}
    assert.equal(L.P.olho,null,'desliga');
    if(d.id==='sharingan')assert.equal(/marca de cegueira/.test(reg(L.A)),e>=4,'cegueira só no Mangekyō');
  }
  assert.equal(n,57);
});
test('Quem enxerga o Oculto pode se defender: prévia e golpe iguais',()=>{
  for(const [olho,dt] of [[null,'nenhuma'],[{nome:'Byakugan',antiOculto:true,def:1},'esquiva']]){
    const L=luta({cls:'kag'});L.P.oculto=true;L.I.olho=olho;const def={i:{tipo:'esquiva',d:20}};
    assert.equal(M.previa(L.A,L.P,{autor:'p',alvos:['i'],tipo:'soco',dAtk:5,def},L.I).dt,dt);
    L.vai({dAtk:5,def});assert.equal(L.I.vida===2000,dt==='esquiva');
  }
});
test('Linhagem: cada nó respeita nível, pré-requisito, marco e pontos, e entrega jutsu, modo ou olho',()=>{
  let n=0;
  for(const t of X.trilhasLinhagem)for(const [id,nome,custo,nivel,antes,marco] of t.nos){n++;
    const todos=[];const sobe=x=>{for(const a of X.nosLinhagem.get(x).n[4]){sobe(a);if(!todos.includes(a))todos.push(a)}};sobe(id);
    const f={cla:t.cla||'semcla',nivel,linhagem:todos,marcosLinhagem:[id,...t.nos.filter(x=>x[5]).map(x=>x[0])],afin:t.natureza?t.nome:'',jutsus:[]};
    if(!t.cla&&!t.natureza&&!todos.length&&!marco)assert.fail(id+' sem porta de entrada');
    const saldo=X.saldoLinhagem(f);
    assert.equal(X.motivoLinhagem(f,id),saldo<custo?'Pontos insuficientes.':'',id);
    assert.ok(saldo>=custo||antes.length,id+' tem que ser comprável no nível '+nivel);
    assert.match(X.motivoLinhagem({...f,nivel:nivel-1},id),nivel>1?/nível/:/./,id);
    if(antes.length)assert.match(X.motivoLinhagem({...f,linhagem:[]},id),/anterior|treino/,id);
    if(marco)assert.match(X.motivoLinhagem({...f,marcosLinhagem:f.marcosLinhagem.filter(x=>x!==id)},id),/marco|treino/,id);
    const com={...f,linhagem:[...todos,id]};
    const da=X.jutsusLinhagem(com).some(j=>j.n===nome)||X.modosDaLinhagem(com).some(m=>m.n===nome)||X.olhosDaFicha(com).length>0||['mokudesp','portao8'].includes(id);
    assert.ok(da,id+' não entrega nada');
    if((t.cla||t.natureza)&&X.infoJutsu(nome))assert.ok(X.JT_FX[nome]||X.JT_TATICOS[nome]||X.infoJutsu(nome),id);
  }
  assert.equal(n,X.nosLinhagem.size);
});
test('Além do Limite: dano, escudo, ação, DT e Exausto de cada estágio batem com a tabela',()=>{
  for(const [est,dn,esc,,dt] of X.ESTAGIO){
    const L=luta(),d=parseFloat(dn.replace('+','').replace(',','.')),n0=M.acoesDe(L.P);
    assert.ok(L.vai({tipo:'alem',est}).ok);assert.equal(L.P.escudo.v,2000*parseInt(esc)/100);
    assert.equal(M.acoesDe(L.P)-n0,['III','IV','V'].includes(est)?1:0);assert.equal(dano(L,{}),Math.round(400*(1+d)));
    assert.equal(L.vai({tipo:'alem',est}).ok,false,'não renova o mesmo estágio');
    M.comecaTurno(L.A,L.P);assert.match(reg(L.A),new RegExp('estágio '+est+'.*DT '+dt));
    for(let k=0;k<4;k++)M.fimTurno(L.A,L.P);assert.equal(L.P.modo,null);assert.ok(M.temC(L.P,'Exausto'));
    assert.equal(M.acoesDe(L.P),n0,'só some a ação que veio da Agilidade');assert.equal(M.custo('jutsu','C',L.P,'Intermediário'),188);assert.equal(M.custo('tecnica','C',L.P,'Intermediário'),75);
    M.fimTurno(L.A,L.P);M.fimTurno(L.A,L.P);assert.ok(M.temC(L.P,'Exausto'),'dura a luta');
  }
});
const bj=(id,laco=50)=>({bijuu:{id,n:id,laco}});
test('Bijū: passivas de luta das oito',()=>{
  const S=luta({},bj('shukaku'));assert.equal(M.previa(S.A,S.P,{autor:'p',alvos:['i'],tipo:'soco',dAtk:10},S.I).escudo,200);
  S.vai({});assert.equal(S.I.vida,1800);S.vai({});assert.equal(S.I.vida,1400,'uma vez por rodada');
  const k=(id,n)=>M.custo('jutsu','C',{st:bj(id)},'Intermediário',n);assert.equal(k('matatabi','Gōkakyū'),135);assert.equal(k('matatabi','Mizurappa'),150);assert.equal(k('isobu','Gōkakyū'),150);
  const G=luta({},bj('songoku'));G.vai({});assert.equal(G.P.vida,1980);G.vai({tipo:'jutsu'});assert.equal(G.P.vida,1980);G.vai({tipo:'arma',distancia:true});assert.equal(G.P.vida,1980);
  const K=luta(bj('kokuo'));assert.ok(/Investida/.test(notas(K.A,K.P)));K.vai({});assert.ok(!/Investida/.test(notas(K.A,K.P)));
});
test('Bijū: técnicas das oito fazem o que o texto diz',()=>{
  for(const b of X.BIJUUS)assert.equal(X.comandosBijuu(b).some(c=>c.n===b.skill.n),b.id!=='shukaku',b.id);
  const cmd=(id,n)=>({...X.comandosBijuu(X.BIJUUS.find(b=>b.id===id)).find(c=>c.n===n)});
  const T=luta(bj('matatabi'),{res:100});assert.equal(M.ignoraResistencia(T.P,cmd('matatabi','Chama Fantasma')),.2);assert.ok(T.vai(cmd('matatabi','Chama Fantasma')).ok);assert.ok(M.temC(T.I,'Queimado (Katon)'));
  const I=luta({},bj('isobu'));assert.ok(M.agir(I.A,{autor:'i',...cmd('isobu','Casco de Coral')}).ok);confere(I,{},'Casco de Coral',200);assert.equal(dano(I,{}),400);assert.equal(M.agir(I.A,{autor:'i',...cmd('isobu','Casco de Coral')}).ok,false);
  const G=luta(bj('songoku'),{res:100});assert.ok(G.vai(cmd('songoku','Punho de Lava')).ok);assert.ok(M.temC(G.I,'Queimado (Katon)'));assert.equal(dano(G,{}),320);
  M.fimTurno(G.A,G.I);M.fimTurno(G.A,G.I);assert.equal(dano(G,{}),300);
  const K=luta({},bj('kokuo'));M.agir(K.A,{autor:'i',...cmd('kokuo','Armadura de Vapor')});K.vai({});assert.ok(M.temC(K.P,'Queimado (Katon)'));assert.equal(M.previa(K.A,K.I,{autor:'i',alvos:['p'],tipo:'soco',dAtk:10},K.P).dano.acerto,480);
  const S=luta(bj('saiken'),{res:100});S.vai(cmd('saiken','Bolhas Corrosivas'));assert.ok(M.temC(S.I,'Envenenado'));assert.equal(dano(S,{}),315);
  const C=luta(bj('chomei'));C.vai(cmd('chomei','Pó de Escamas'));assert.equal(C.I.buffs[0].v,-2);
  const Y=luta(bj('gyuki'));assert.ok(Y.vai(cmd('gyuki','Tentáculos da Bijū')).ok);assert.ok(M.temC(Y.I,'Preso'));
  let voltas=0;while(M.temC(Y.I,'Preso')&&voltas++<200){M.comecaTurno(Y.A,Y.I);M.fimTurno(Y.A,Y.I)}assert.ok(voltas<200);assert.match(reg(Y.A),/se solta: d20=\d+ contra DT 14/);
  M.poeCond(Y.P,'Preso',2);M.poeCond(Y.P,'Em genjutsu',3,{c:1});assert.ok(Y.vai(cmd('gyuki','Tinta')).ok);assert.equal(Y.P.cond.length,0);assert.equal(Y.vai(cmd('gyuki','Tinta')).ok,false);
});
test('Laço com a bijū: teste ao entrar no estágio e +1 no controle a partir de 60',()=>{
  const entra=(laco,est)=>{const L=luta(bj('isobu',laco));L.vai({tipo:'alem',est});return reg(L.A)};
  assert.match(entra(0,'II'),/Laço baixo.*DT 14/);assert.ok(!/Laço baixo/.test(entra(0,'I')));assert.match(entra(20,'III'),/Laço baixo.*DT 12/);assert.ok(!/Laço baixo/.test(entra(20,'II')));assert.ok(!/Laço baixo/.test(entra(40,'V')));
  const L=luta(bj('isobu',60));L.vai({tipo:'alem',est:'I'});M.comecaTurno(L.A,L.P);assert.match(reg(L.A),/\+1 \(laço/);
});
test('Player não lê segredo: etapa fechada, clã e técnica; o que a ficha tem sempre aparece',()=>{
  const f={cla:'uchiha',nivel:12,djEst:1,linhagem:[],marcosLinhagem:[],jutsus:[]};
  for(const id of ['tomoe1','tomoe2','tomoe3','kasegui'])assert.ok(X.lhAberto(f,id));
  for(const id of X.LH_SEGREDO)assert.equal(X.lhAberto(f,id),false,id);
  const uz={cla:'uzumaki',nivel:30,linhagem:['fuunyu'],marcosLinhagem:[],jutsus:[]};assert.equal(X.lhAberto(uz,'correntes'),false,'só nível não basta: falta o mestre');assert.ok(X.lhAberto({...uz,marcosLinhagem:['correntes']},'correntes'));
  assert.ok(X.lhAberto({...f,marcosLinhagem:['mangekyo']},'mangekyo'));assert.ok(X.lhAberto({...f,djEst:4},'mangekyo'));assert.ok(!X.lhAberto({...f,djEst:4},'susanoo'));
  for(const c of X.CLAS){const p=X.claPublico(c),t=[...p.p.flat(),p.h,p.w,...(p.ramos||[]).flatMap(r=>r.p.flat())].join(' ');
    assert.ok(!/mangeky|susanoo|além do limite|portões|bijū|ocultas/i.test(t),c.id);assert.equal(p.p.length,c.p.length,c.id+' perdeu passiva')}
  assert.ok(/Mangekyō/.test(JSON.stringify(X.CLAS.find(c=>c.id==='uchiha'))),'o texto do mestre continua inteiro');
  assert.ok(X.jutsuSegredo(f,'Mokuton: Mokuryū no Jutsu'));assert.ok(!X.jutsuSegredo(f,'Jūken'));
  for(const t of X.trilhasLinhagem)for(const n of t.nos)assert.ok(!/marco/i.test(X.semSegredo(n[6])),n[0]);
});
test('Ficha mostra os dados do clã e a arena mostra o estado da passiva',()=>{
  assert.deepEqual([...X.dadosDoCla({cla:'akimichi',cls:'tai'})[0]],['Bloqueio',2,'+2 Corpo-Escudo']);
  assert.equal(X.dadosDoCla({cla:'yamanaka',cls:'gen'})[0][1],4);
  for(const c of X.CLAS)for(const [,v,nome] of X.CLA_CENA[c.id]||[]){const p=c.p.find(x=>x[0]===nome);assert.ok(p&&p[1].includes('+'+v+' '),c.id+' '+nome)}
  for(const c of X.CLAS){const L=luta({cla:c.id});if(c.id!=='semcla'&&c.id!=='yuki')assert.ok(X.passivasClaLuta(L.A,L.P).length,c.id)}
});
