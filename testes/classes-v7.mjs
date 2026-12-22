import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
/* Classes: o que o texto promete (data.js), a ficha (calc), a calculadora (golpeSolto) e a arena (agir) têm que dar o mesmo número. */
const ler=n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8');
const corta=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,'trecho sumiu: '+a);return s.slice(i,j)};
const app=ler('app'),ext=ler('extra');
const src=['data','bijuu-dados','clas-regras','criacao-regras','loja-regras','linhagem-regras','conta-combate','queda','movimento','balanco-dados','controle-ck','taticas','motor'].map(ler).join('\n')
 +"\nconst CLA=id=>CLAS.find(c=>c.id===id),CLSF=id=>CLS.find(c=>c.id===id),ramoDe=f=>CLA(f.cla)?.ramos?.find(r=>r.id===f.ramo)||null;\n"
 +corta(app,'const tierDe=','\n')+'\n'+corta(app,'const pl=(f,n)','const livresTot=')
 +corta(ext,'function numerosDeFicha','function atualizaNumerosFicha')+corta(ext,'function parcStats','const parcPts=')
 +corta(ext,'function atualizaNumerosFicha','function lutadorDeFicha');
const S=runInNewContext(src+'\n;({M:MOTOR,CLS,calc,estado:estadoDeFicha,parcStats,atualiza:atualizaNumerosFicha,movLivre,rolaQueda,estilo:estiloTaiDe,laminaDe,lembretesCls,numeros:numerosDeFicha,classe:classeDeFicha})');
const M=S.M,NIVEIS=[1,12,25,45,65,100];
const ficha=(cls,nivel,o={})=>{const at=S.CLS.find(c=>c.id===cls).at,livres={tai:15,agi:15},clsp={},pts=S.CLS.find(c=>c.id===cls).pts||30;
  at.slice(0,3).forEach((k,i)=>{livres[k]=(livres[k]||0)+Math.round(5*nivel*[.5,.3,.2][i]);clsp[k]=pts/Math.min(3,at.length)|0});
  return {id:'f',nome:cls,cla:'semcla',cls,nivel,vila:'Konoha',afin:'Raiton',livres,clsp,perks:{},assin:0,...o}};
const doLutador=(f,id='p',lado='a')=>M.lutador({id,nome:f.nome,lado,nv:f.nivel,st:S.estado(f)});
const alvoDe=(st={},id='i',lado='i')=>M.lutador({id,nome:'Rival '+id,lado,st:{vidaMax:1e6,ckMax:5000,acoes:4,soco:300,arma:300,jut:300,gen:300,cura:0,res:60,cha:60,agi:10,con:10,tai:10,nin:10,men:10,perks:{},...st}});
function luta(p,...outros){const A=M.novaArena('T');A.comb=[p,...outros];M.iniciar(A);let n=0;while(M.daVez(A).id!==p.id&&n++<9)M.proximo(A);return A}
const ate=(A,id)=>{let n=0;do M.proximo(A);while(M.daVez(A).id!==id&&n++<20)};
const atq=(tipo,o={})=>({tipo,autor:'p',alvos:['i'],rank:'C',dAtk:10,...o});

test('10 classes × 6 níveis × todos os golpes: ficha = calculadora = prévia = arena',()=>{
  let casos=0;
  for(const c of S.CLS)for(const nivel of NIVEIS)for(const assin of [0,2]){
    const f=ficha(c.id,nivel,{assin}),k=S.calc(f);
    for(const [tipo,campo,o] of [['soco','soco'],['arma','arma'],['arma','arma',{distancia:true}],['jutsu','jut'],['genjutsu','gen'],['tecnica','',{}]])for(const crit of [false,true])for(const bloq of [false,true]){
      const p=doLutador(f),i=alvoDe(),A=luta(p,i);p.ck=p.st.ckMax=1e6;
      if(campo)assert.equal(M.danoBase(p,tipo,'C',o||{}),Math.round(k[campo]),`${c.id} nv${nivel} ${tipo}: ficha e motor`);
      const acao=atq(tipo,{...o,dAtk:crit?20:12,confirmado:'acerto',def:bloq?{i:{tipo:'bloqueio',d:2}}:{}});
      const solto=M.golpeSolto(p,acao,{res:60,crit,defendendo:bloq}).total,pv=M.previa(A,p,acao,i).dano[bloq?(crit?'critBloq':'bloq'):crit?'crit':'acerto'];
      assert(M.agir(A,acao).ok);const tirou=1e6-i.vida;
      assert.equal(solto,pv,`${c.id} nv${nivel} ${tipo} crit${crit} bloq${bloq}: calculadora e prévia`);
      assert.equal(pv,tirou,`${c.id} nv${nivel} ${tipo} crit${crit} bloq${bloq}: prévia e arena`);casos++;
    }
  }
  assert.equal(casos,10*6*2*6*4);
});
test('limites de nível viram na hora certa: 10/11, 25/26, 45/46, 65/66',()=>{
  const ac=(cls,nv)=>S.calc(ficha(cls,nv,{livres:{},clsp:{}})),letra=nv=>S.estilo(ficha('tai',nv)).letra;
  assert.deepEqual([10,11,25,26].map(n=>[ac('tai',n).acoes,ac('tai',n).ritmo]).join(),[[1,false],[1,true],[1,true],[2,false]].join());
  assert.deepEqual([10,11].map(n=>ac('bar',n).acoes).join(),'1,2');
  for(const c of ['ken','nin','gen','chi','iya','kag','kug'])assert.equal(ac(c,45).acoes+','+ac(c,46).acoes,'1,2',c);
  assert.equal(ac('shi',100).acoes,1);assert.equal(S.calc(ficha('shi',100,{livres:{agi:50},clsp:{}})).acoes,2);
  assert.equal([10,11,25,26,45,46,65,66,100].map(letra).join(''),'DCCBBAASS');
  const mar=n=>S.parcStats(ficha('kug',n),{tipo:'marionete'}).acoes;assert.equal(mar(45)+','+mar(46),'1,2');
  assert.equal(M.maxMarionetes(25,'Genin')+','+M.maxMarionetes(26,'Genin')+','+M.maxMarionetes(20,'Chunin'),'1,2,2');
  /* Ritmo soma por cima da Agilidade */
  assert.equal(S.calc(ficha('tai',20,{livres:{agi:50},clsp:{}})).ritmo,true);
});
test('subir de nível no meio da luta muda ritmo, assinatura e ações, e respeita ajuste do mestre',()=>{
  const f=ficha('tai',10),p=doLutador(f);p.baseFicha=S.numeros(f);p.baseClasse=S.classe(f);
  f.nivel=11;f.assin=1;S.atualiza(p,f);assert.equal(p.st.ritmo,true);assert.equal(p.st.assin,1);
  f.nivel=26;S.atualiza(p,f);assert.equal(p.st.ritmo,false);assert.equal(p.st.acoes,2);
  p.st.assin=2;f.nivel=27;S.atualiza(p,f);assert.equal(p.st.assin,2);
});
test('estilo da vila: cada vila soma o atributo certo no soco, com o peso do nível',()=>{
  for(const [vila,at] of [['Konoha','agi'],['Suna','nin'],['Kiri','men'],['Kumo','cha'],['Iwa','con']])for(const [nv,por] of [[1,1.5],[25,1.5],[26,.5],[100,.5]]){
    const a={tai:20,[at]:30};assert.equal(S.calc(ficha('tai',nv,{vila,livres:a,clsp:{}})).soco,200+30*por,vila+nv)}
});
test('Kenjutsu: estilos têm efeito, abrem no Intermediário e só os 2 montados valem',()=>{
  const novo=(o={})=>{const p=doLutador(ficha('ken',30,{assin:1,...o})),i=alvoDe(),A=luta(p,i);p.st.acoes=4;return {A,p,i}};
  let {A,p,i}=novo();const base=M.previa(A,p,atq('arma'),i).dano.acerto,arma=p.st.arma,res=60;
  assert.equal(M.previa(A,p,atq('arma',{estilo:'pesado'}),i).dano.acerto,Math.round(arma*1.3)-res);
  const rap=M.previa(A,p,atq('arma',{estilo:'rapido'}),i).dano.acerto;assert.equal(rap,base+Math.round(arma*.5-60));
  assert(M.agir(A,atq('arma',{estilo:'rapido'})).ok);assert.equal(1e6-i.vida,rap);
  ({A,p,i}=novo());assert(M.agir(A,atq('arma',{estilo:'elemental'})).ok);assert(M.temC(i,'Paralisado (Raiton)'));
  ({A,p,i}=novo({assin:0}));assert.equal(M.agir(A,atq('arma',{estilo:'pesado'})).ok,false);
  ({A,p,i}=novo({lamina:['rapido','pesado','elemental']}));assert.equal(p.st.lamina.join(),'rapido,pesado');assert.equal(M.agir(A,atq('arma',{estilo:'elemental'})).ok,false);
  /* Defensivo apara sozinho uma vez e some no turno dele */
  ({A,p,i}=novo());assert(M.agir(A,atq('arma',{estilo:'defensivo'})).ok);assert.equal(p.aparaPronta,true);ate(A,'i');
  const r=M.agir(A,{tipo:'soco',autor:'i',alvos:['p'],dAtk:2});assert.match(r.linhas.join(' '),/Aparar/);assert.equal(p.aparaPronta,undefined);
  p.aparaPronta=true;ate(A,'p');assert.equal(p.aparaPronta,undefined);
});
test('Kenjutsu: Aparar anula e quebra a corrente; Desarmado perde +2, metade do dano e o Aparar',()=>{
  const p=doLutador(ficha('ken',30)),i=alvoDe(),A=luta(p,i);
  assert.match(M.bonusAtaque(A,p,'arma',0,i).nota.join(),/\+2 classe/);const d=M.danoBase(p,'arma','C');
  M.poeCond(p,'Desarmado',99);assert.doesNotMatch(M.bonusAtaque(A,p,'arma',0,i).nota.join(),/classe/);
  assert.equal(M.golpeSolto(p,atq('arma')).total,Math.round(d/2));assert(!M.defesasDe(A,p,atq('soco'),i).includes('aparar'));
  ate(A,'i');const v=p.vida;assert.match(M.agir(A,{tipo:'soco',autor:'i',alvos:['p'],dAtk:5,def:{p:{tipo:'aparar',d:20}}}).linhas.join(' '),/não consegue aparar/);assert(p.vida<v);
  p.cond=[];i.seq=0;const v2=p.vida,r=M.agir(A,{tipo:'soco',autor:'i',alvos:['p'],dAtk:5,def:{p:{tipo:'aparar',d:20}}});assert.equal(p.vida,v2);assert(r.quebra);
});
test('Taijutsu: Ímpeto sobe 1 por ação, tem teto por maestria e zera no golpe parado; Folha 1x por turno',()=>{
  for(const [assin,teto] of [[0,.3],[1,.45],[2,.6]]){const p=doLutador(ficha('tai',30,{assin}));p.impeto=9;assert.equal(M.golpeSolto(p,atq('soco')).total,Math.round(p.st.soco*(1+teto)))}
  const p=doLutador(ficha('tai',30)),i=alvoDe(),j=alvoDe({},'j'),A=luta(p,i,j);p.st.acoes=4;
  assert(M.agir(A,atq('soco',{alvos:['i','j'],confirmado:'acerto'})).ok);assert.equal(p.impeto,1);assert.equal(i.vida,j.vida);
  M.agir(A,atq('soco',{def:{i:{tipo:'bloqueio',d:20}}}));assert.equal(p.impeto,0);
  ate(A,'p');assert(M.agir(A,atq('soco',{folha:true,confirmado:'acerto'})).ok);assert(M.temC(i,'Guarda quebrada'));
  assert.equal(M.agir(A,atq('soco',{folha:true})).ok,false);ate(A,'i');assert(!M.temC(i,'Guarda quebrada'));
  assert.equal(M.agir(A,{tipo:'soco',autor:'i',alvos:['p'],folha:true}).ok,false);
});
test('Taijutsu: técnica custa metade, ninjutsu e genjutsu o dobro, −1 contra jutsu; Ritmo dá ação nos turnos pares',()=>{
  const p=doLutador(ficha('tai',12)),i=alvoDe(),A=luta(p,i);
  assert.equal(M.custo('tecnica','C',p),38);assert.equal(M.custo('jutsu','C',p),300);assert.equal(M.custo('genjutsu','C',p),300);
  assert.match(M.bonusDefesa(A,p,'esquiva',0,i,{tipoAtaque:'jutsu'}).nota.join(),/Corpo sem Chakra/);
  const n=[M.acoesDe(p)];for(let x=0;x<3;x++){ate(A,'p');n.push(M.acoesDe(p))}assert.equal(n.join(),'1,2,1,2');
});
test('Ninjutsu: Selos Rápidos 10% e 30%, jutsu sem selos é livre 1x por luta, Exaustão abaixo de 20%',()=>{
  const p=doLutador(ficha('nin',30,{assin:2})),i=alvoDe(),A=luta(p,i);p.st.acoes=1;
  assert.equal(M.custo('jutsu','C',p),105);p.st.assin=1;assert.equal(M.custo('jutsu','C',p),135);assert(M.semSelos(A,p));p.st.assin=2;
  assert.equal(M.semSelos(A,p),'');assert(M.agir(A,atq('jutsu',{confirmado:'acerto'})).ok);assert.equal(p.seq,0);assert.equal(p.semSelosProx,undefined);
  assert(M.semSelos(A,p));assert(M.agir(A,atq('jutsu',{confirmado:'acerto'})).ok);assert.equal(p.seq,1);assert.equal(M.agir(A,atq('jutsu')).ok,false);
  p.ck=p.st.ckMax*.2-1;assert.match(M.bonusAtaque(A,p,'jutsu',0,i).nota.join(),/Exaustão/);assert.match(M.bonusDefesa(A,p,'esquiva',0,i,{}).nota.join(),/Exaustão/);
  p.ck=p.st.ckMax*.2;assert.doesNotMatch(M.bonusAtaque(A,p,'jutsu',0,i).nota.join(),/Exaustão/);
});
test('Genjutsu: camadas por maestria, 14 por ponto e metade só no corpo a corpo',()=>{
  for(const [assin,mx] of [[0,2],[1,3],[2,4]]){const p=doLutador(ficha('gen',30,{assin})),i=alvoDe(),A=luta(p,i);p.st.acoes=9;p.ck=p.st.ckMax=1e6;
    for(let x=0;x<6;x++){p._camT=[];p.seq=0;i.cond.forEach(k=>k.t=3);M.agir(A,atq('genjutsu',{confirmado:'acerto'}))}assert.equal(M.camadas(i),mx)}
  const f=ficha('gen',30),p=doLutador(f);assert.equal(p.st.gen,14*p.st.genA);
  assert.equal(M.golpeSolto(p,atq('soco')).total,Math.round(p.st.soco/2));assert.equal(M.golpeSolto(p,atq('arma',{distancia:true})).total,p.st.arma);
  assert.equal(M.golpeSolto(p,atq('arma',{distancia:true,fixo:500})).total,500);
});
test('Shīrudoāto: Bastião, Muralha protege e toma o golpe, Contra-golpe por maestria, Lento',()=>{
  const p=doLutador(ficha('shi',30)),a=alvoDe({},'a','a'),i=alvoDe(),A=luta(p,a,i);p.vida=p.st.vidaMax=1e6;
  assert.equal(M.postura(A,p,'muralha'),'');assert(M.postura(A,p,'contra'));
  ate(A,'i');const s=(alvo,def)=>{i.seq=0;return M.agir(A,{tipo:'soco',autor:'i',alvos:[alvo],dAtk:10,confirmado:'acerto',def:def?{[alvo]:{tipo:def}}:{}})};
  s('a');assert.equal(1e6-a.vida,240-60);assert(M.defesasDe(A,a,atq('soco'),i).includes('muralha'));
  const v=a.vida,acao={tipo:'soco',autor:'i',alvos:['a'],dAtk:10,def:{a:{tipo:'muralha'}}},pv=M.previa(A,i,acao,a);
  assert.match(s('a','muralha').linhas.join(' '),/toma o golpe por/);assert.equal(a.vida,v);assert.equal(1e6-p.vida,pv.dano.acerto);
  assert.equal(p.st.soco,10*p.st.tai+2*p.st.con);
  for(const [assin,pc] of [[0,.15],[1,.2],[2,.25]]){p.st.assin=assin;p.postura='contra';i.seq=0;const v0=i.vida;M.agir(A,{tipo:'soco',autor:'i',alvos:['p'],dAtk:2,def:{p:{tipo:'bloqueio',d:20}}});assert.equal(v0-i.vida,Math.round(300*pc))}
  assert.equal(S.movLivre({st:{agi:50,cls:'shi'}}),5);assert.equal(S.movLivre({st:{agi:50}}),10);
});
test('resistir a efeito: Shīrudoāto +2 e Baransu +1 pra sair do genjutsu; Baransu +1 no teste de queda',()=>{
  const sai=cls=>{const p=doLutador(ficha(cls,30));p.cond=[{n:'Em genjutsu',t:3,c:1}];const m=[];M.testaSaidaGenjutsu(p,m);return m[0]};
  assert.match(sai('shi'),/\+2 \(classe\)/);assert.match(sai('bar'),/\+1 \(classe\)/);assert.doesNotMatch(sai('ken'),/classe/);
  const q=(cls,soc)=>{const c={id:'x',nome:'X',caido:true,quedas:1,st:{cls,perks:{}},queda:{estado:'pronto',dt:12,...(soc?{socorro:5}:{})}};return S.rolaQueda({log:[]},c,11).passou};
  assert.equal(q('ken'),false);assert.equal(q('bar'),true);
  const c={id:'x',nome:'X',caido:true,quedas:1,st:{perks:{}},queda:{estado:'pronto',dt:12,socorro:5}};assert.equal(S.rolaQueda({log:[]},c,7).passou,true);
});
test('Chisei: planos por maestria, +2/−2, aliado age na hora, Leitura diz afinidade e fraqueza, Pensa Demais',()=>{
  const p=doLutador(ficha('chi',30,{assin:1})),a=doLutador(ficha('nin',30),'a'),i=doLutador(ficha('tai',30),'i','i'),A=luta(p,i,a);A.ordem=['p','i','a'];p.st.acoes=9;
  assert(M.agir(A,atq('plano')).ok);assert(M.agir(A,atq('plano')).ok);assert.equal(M.agir(A,atq('plano')).ok,false);
  assert(M.usaPlano(A,p,i,2));assert.equal(M.usaPlano(A,p,i,-2),'');assert.equal(i.buffs[0].v,-2);assert.equal(M.usaPlano(A,p,a,'age'),'');assert.equal(A.ordem.join(),'p,a,i');assert(M.usaPlano(A,p,a,2));
  assert.match(M.agir(A,atq('leitura')).linhas.join(' '),/Afinidade: .*Fraqueza: Pouco Chakra/);assert.match(M.bonusAtaque(A,a,'jutsu',0,i).nota.join(),/Leitura/);
  assert.equal(p.st.jut,18*p.st.nin+10*p.st.men);assert.equal(M.agir(A,{tipo:'plano',autor:'a',alvos:[]}).ok,false);
  const B=M.novaArena('S'),c=doLutador(ficha('chi',50));B.comb=[c,alvoDe()];assert.equal(M.surpresa(B,c),'');M.iniciar(B);assert.equal(c.seq,1);assert.equal(M.acoesDe(c),2);
  ate(B,'p');assert.equal(c.seq,0);assert(M.surpresa(B,c));
});
test('Iyashino: ignora resistência, tira condição junto da cura, Juramento, Bisturi 1x por luta e −5 na queda',()=>{
  const p=doLutador(ficha('iya',30,{assin:1})),a=alvoDe({},'a','a'),i=alvoDe(),A=luta(p,a,i);p.st.acoes=9;p.ck=p.st.ckMax=1e6;
  assert.equal(M.ignoraResistencia(p,{tipo:'soco'}),1);assert.equal(M.golpeSolto(p,atq('soco'),{res:500}).total,p.st.soco);
  a.vida=5e5;M.poeCond(a,'Envenenado',3);const pc=M.previaCura(p,a,'C').v;M.agir(A,atq('cura',{alvos:['a']}));assert.equal(a.vida-5e5,pc);assert(!M.temC(a,'Envenenado'));
  p.st.assin=0;M.poeCond(a,'Envenenado',3);M.agir(A,atq('cura',{alvos:['a']}));assert(M.temC(a,'Envenenado'));
  p.vida=1;p.ferida=0;const antes=p.vida;M.agir(A,atq('cura',{alvos:['p']}));assert.equal(p.vida-antes,Math.round(p.st.cura*.75));
  assert(M.agir(A,atq('soco',{bisturi:true,confirmado:'acerto'})).ok);assert(M.temC(i,'Bisturi'));assert.equal(M.agir(A,atq('soco',{bisturi:true})).ok,false);
  assert.match(M.bonusAtaque(A,i,'soco',0,p).nota.join(),/Bisturi/);assert.doesNotMatch(M.bonusAtaque(A,i,'jutsu',0,p).nota.join(),/Bisturi/);
  const n=['i','i','i'].map(()=>{ate(A,'i');const t=M.temC(i,'Bisturi');return t});assert.equal(n.join(),'true,true,true');M.proximo(A);assert(!M.temC(i,'Bisturi'));
  ate(A,'p');a.vida=0;M.zerou(A,a,()=>{});assert(M.socorre(A,p,a));p.st.assin=2;assert.equal(M.socorre(A,p,a),'');assert.equal(a.queda.socorro,5);assert(M.socorre(A,p,a));assert.equal(p.seq,1);
});
test('Baransu: +1 em todo ataque e defesa, nunca +2; vida +15%; soco soma Ninjutsu',()=>{
  const f=ficha('bar',30),p=doLutador(f),i=alvoDe(),A=luta(p,i);
  for(const t of ['soco','arma','tecnica','jutsu','genjutsu','cura'])assert.equal(M.bonusAtaque(A,p,t,0,i).b,2,t);
  for(const t of ['esquiva','bloqueio','kawarimi','negar'])assert.equal(M.bonusDefesa(A,p,t,0,i,{}).b,1,t);
  assert.equal(Math.round(S.calc(f).vida),Math.round(1.15*(2000+50*(30+p.st.con))));assert.equal(p.st.soco,10*(p.st.tai+p.st.nin));
  for(const [nv,assin,x] of [[4,0,.10],[5,0,.11],[40,2,.28],[100,2,.28]]){const q=doLutador(ficha('bar',nv,{assin}));assert.equal(M.golpeSolto(q,atq('soco'),{adaptado:true}).total,Math.round(q.st.soco*(1+x)))}
});
test('Kage: Oculto só no começo e 1x por turno, fumaça 1x, marcas seguidas, Exposto acaba no turno dele',()=>{
  const p=doLutador(ficha('kag',30)),i=alvoDe(),j=alvoDe({},'j'),A=luta(p,i,j);p.st.acoes=9;
  assert.equal(M.entraOculto(A,p,1),'');assert(!p.oculto);assert(M.entraOculto(A,p,20));
  assert.equal(M.fumaca(A,p),'');assert(p.oculto);assert.equal(M.defesasDe(A,i,atq('soco'),p).join(),'nenhuma,kawarimi');assert.equal(M.criticoMinimo(p,true),18);
  M.agir(A,atq('soco',{def:{i:{tipo:'esquiva',d:20}}}));assert(i.vida<1e6);assert(!p.oculto);assert(M.fumaca(A,p));assert(M.entraOculto(A,p,20));
  const s=(al,o={})=>{p.seq=0;return M.agir(A,atq('soco',{alvos:[al],confirmado:'acerto',...o}))};p.marcas={};
  s('i');s('i');s('j');assert.equal(p.marcas.i,undefined);s('i');s('i');s('i',{confirmado:'erro'});assert.equal(p.marcas.i,undefined);
  s('i');s('i');s('i');assert.equal(p.marcas.i,3);const v=i.vida;p.seq=0;assert.match(M.agir(A,atq('soco',{def:{i:{tipo:'esquiva',d:20}}})).linhas.join(' '),/Ponto Vital, conta como Oculto/);assert(i.vida<v);assert(!p.marcas.i);
  p.oculto=true;ate(A,'i');M.descobre(p,()=>{});assert.match(M.bonusDefesa(A,p,'esquiva',0,i,{}).nota.join(),/−2 Exposto/);ate(A,'p');assert(!M.temC(p,'Exposto'));
});
test('Kugutsu: +2 é da marionete e da armadilha, fios custam chakra, cortar fios, Escudo de Madeira, quebra sem teste de queda',()=>{
  const f=ficha('kug',46),p=doLutador(f),i=alvoDe(),m=M.lutador({id:'m',nome:'Karasu',lado:'a',mestreDe:'p',parceiro:'marionete',st:S.parcStats(f,{tipo:'marionete'})}),A=luta(p,i,m);
  assert.equal(m.st.vidaMax,1200+60*p.st.men);assert.equal(m.st.soco,25*p.st.men);assert.equal(M.acoesDe(m),2);assert.equal(p.ck,p.st.ckMax-30);
  assert.match(M.bonusAtaque(A,m,'soco',0,i).nota.join(),/classe/);assert.doesNotMatch(M.bonusAtaque(A,p,'arma',0,i).nota.join(),/classe/);assert.match(M.bonusAtaque(A,p,'arma',0,i,{armadilha:true}).nota.join(),/armadilha/);
  ate(A,'i');const v=p.vida;M.agir(A,{tipo:'soco',autor:'i',alvos:['p'],dAtk:10,def:{p:{tipo:'madeira'}}});assert.equal(p.vida,v);assert(m.vida<m.st.vidaMax);
  assert(M.cortaFios(A,p,m,20));assert.equal(M.cortaFios(A,i,m,20),'');assert.equal(i.seq,2);assert(!M.defesasDe(A,p,atq('soco'),i).includes('madeira'));ate(A,'p');assert.equal(M.acoesDe(m),0);ate(A,'i');assert(!M.temC(m,'Fios cortados'));
  ate(A,'i');p.ck=10;ate(A,'p');assert.equal(M.acoesDe(m),0);assert.equal(p.ck,10);
  m.vida=0;M.zerou(A,m,()=>{});assert(m.caido&&m.quebrada&&!m.queda);
});
test('o que é narrativo tem lembrete, e só abre na maestria certa',()=>{
  assert.equal(S.lembretesCls('ken',1).length,0);assert.match(S.lembretesCls('ken',2)[0],/Golpe final/);assert.match(S.lembretesCls('nin',1)[0],/uma mão/);
  assert.equal(S.lembretesCls('constructor',2).length,0);
});
