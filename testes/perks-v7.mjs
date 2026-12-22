import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

/* Leva v7: cada perk nos três níveis, cada condição, ferimento, queda, itens e volta pra ficha. */
const ler=n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8');
const app=ler('app'),fim=ler('arena-fim');
const trecho=(t,a,b)=>{const i=t.indexOf(a),j=t.indexOf(b,i);assert(i>=0&&j>i,a);return t.slice(i,j)};
const fonte=['data','bijuu-dados','clas-regras','criacao-regras','loja-regras','linhagem-regras','conta-combate','queda','movimento','balanco-dados','controle-ck','taticas','motor'].map(ler).join('\n')
  +'\nconst pl=(f,n)=>Math.max(0,Math.min(3,Number(f.perks?.[n])||0)),attrs=f=>f.a,CLSF=i=>CLS.find(c=>c.id===i),CLA=i=>CLAS.find(c=>c.id===i),tierDe=()=>0;\n'
  +trecho(app,'function calc(f){','const livresTot=')+trecho(app,'function dados(f,cl,acoes){','function bindFicha(')
  +trecho(fim,'function gastaItensDaLuta(','function encerraLuta(');
const Dado={fila:[]};
const ctx={Math:Object.create(Math,{random:{value:()=>{const v=Dado.fila.length?Dado.fila.shift():10;return (v-1)/20+.001}}}),console};
Object.getOwnPropertyNames(Math).forEach(k=>{if(k!=='random')Object.defineProperty(ctx.Math,k,{value:Math[k]})});
const {M,PK,PK_USO,COND,usoPerk,calc,dados,rola,mov,devolve,CLSF}=runInNewContext(fonte.replace('const CLS=','var CLS=')
  +'\n;({M:MOTOR,PK,PK_USO,COND,usoPerk,calc,dados,rola:rolaQueda,mov:{movLivre,movCusto,movCobra},devolve:devolveFicha,CLSF})',ctx);

const ST={vidaMax:2000,ckMax:1000,acoes:5,soco:400,arma:400,jut:600,gen:500,cura:500,res:100,cha:20,agi:40,con:30,tai:40,nin:30,men:20,nivel:20};
function luta(perksP={},perksI={},st={}){
  Dado.fila=[];
  const A=M.novaArena('T'),L=(id,nome,lado,perks,nv=20)=>M.lutador({id,nome,lado,nv,st:{...ST,...(id==='p'?st:{}),perks}});
  const p=L('p','Ninja','a',perksP),i=L('i','Rival','i',perksI),a=L('a','Aliado','a',{});
  A.comb=[p,i,a];M.iniciar(A);A.vez=A.ordem.indexOf('p');
  const golpe=(tipo,extra={})=>M.agir(A,{tipo,autor:'p',alvos:['i'],rank:'C',dAtk:10,def:{},...extra});
  const usa=(n,alvo,extra={})=>M.agir(A,{tipo:'habil',autor:'p',alvos:alvo?[alvo]:[],perkNome:n,nomeTec:n,livre:usoPerk(n,p.st.perks[n])!=='a',...extra});
  const rival=(tipo,extra={})=>{A.vez=A.ordem.indexOf('i');i.seq=0;return M.agir(A,{tipo,autor:'i',alvos:['p'],rank:'C',dAtk:10,def:{},...extra})};
  return {A,p,i,a,golpe,usa,rival};
}
const ate=(A,id)=>{do M.proximo(A);while(M.daVez(A)?.id!==id)};
const dano=x=>2000-x.vida;

/* ---------- 1. PERKS ---------- */
const P={}; /* nome -> (nivel) => verificação */
P['Punho de Aço']=n=>{const {p}=luta({'Punho de Aço':n});assert.equal(M.ignoraResistencia(p,{tipo:'soco'}),[0,.1,.2,.35][n]);assert.equal(M.ignoraResistencia(p,{tipo:'tecnica'}),0);
  assert.equal(calc({nivel:1,cls:'nin',a:{tai:40,agi:1,con:1,cha:1,nin:1,gen:1,men:1},perks:{'Punho de Aço':n}}).soco,400+[0,80,120,120][n])};
P['Quebra-Guarda']=n=>{const {i,golpe}=luta({'Quebra-Guarda':n});golpe('soco',{def:{i:{tipo:'bloqueio',d:2}}});assert.equal(dano(i),300);assert.equal(i.buffs[0]?.v||0,[0,0,-1,-2][n])};
P['Terremoto']=n=>{const {A,p,i,usa}=luta({'Terremoto':n});assert(usa('Terremoto','i',{arbitragem:{dado:0,dano:0,t:1,golpe:400}}).ok);assert.equal(dano(i),(n>1?500:400)-100);assert.equal(i.buffs.length,n>1?1:0);
  assert.equal(usa('Terremoto','i',{arbitragem:{dado:0,dano:0,t:1,golpe:400}}).ok,n===3);assert.equal(usa('Terremoto','i',{arbitragem:{dado:0,dano:0,t:1}}).ok,false)};
P['Fúria da Juventude']=n=>{const {p,i,golpe}=luta({'Fúria da Juventude':n});M.descontaDano(p,[0,1401,1201,1001][n],i);assert.equal(M.furia(p).dano,[0,.15,.25,.25][n]);golpe('soco');assert.equal(dano(i),Math.round(400*(1+M.furia(p).dano))-100)};
P['Golpe Executor']=n=>{const {A,p,i,golpe}=luta({'Golpe Executor':n});p.st.soco=200;i.vida=n===1?399:499;golpe('soco');assert.equal((n===1?399:499)-i.vida,160);const s=luta({'Golpe Executor':n});s.p.st.soco=200;s.i.vida=n===1?400:500;s.golpe('soco');assert.equal((n===1?400:500)-s.i.vida,100);
  if(n===3){i.vida=199;i.st.res=1e4;p.st.soco=100;Dado.fila=[15];golpe('soco');assert(i.execucao);assert.equal(M.executa(A,i),'');assert(i.caido);
    const l=luta({'Golpe Executor':3});l.i.nv=99;l.i.vida=199;l.p.st.soco=100;Dado.fila=[15];l.golpe('soco');assert(!l.i.execucao)}};
P['Agarrão']=n=>{const {A,p,i,usa}=luta({'Agarrão':n});const s=p.seq;assert(usa('Agarrão','i').ok);assert.equal(p.seq,s+1);assert(M.temC(i,'Agarrado'));assert.equal(M.temC(i,'Atordoado'),n===3);
  M.comecaTurno(A,i);assert.equal(dano(i),n>1?350:0);M.fimTurno(A,i);assert(M.temC(i,'Agarrado'));M.fimTurno(A,i);assert(!M.temC(i,'Agarrado'))};
P['Retaliação']=n=>{const {p,golpe}=luta({}, {'Retaliação':n});golpe('soco',{def:{i:{tipo:'bloqueio',d:18}}});assert.equal(dano(p),[0,150,350,550][n]);p.seq=0;golpe('soco',{def:{i:{tipo:'bloqueio',d:18}}});assert.equal(dano(p),[0,150,350,550][n],'1x por turno')};
P['Pesos de Treino']=n=>{const {p,usa}=luta({'Pesos de Treino':n});const b=M.acoesDe(p);const r=usa('Pesos de Treino');assert.equal(M.acoesDe(p),b+(n===3?1:0));if(n===3)assert(!usa('Pesos de Treino').ok)};
P['Mão de Gigante']=n=>{const {A,p,i}=luta({'Mão de Gigante':n});assert.equal(M.bonusAtaque(A,p,'arma',0,i).b-M.bonusAtaque(A,p,'soco',0,i).b,n>1?1:0)};
const F=(perks,cls='nin')=>calc({nivel:10,cls,a:{tai:20,agi:20,con:20,cha:20,nin:20,gen:20,men:20},perks});
P['Pele de Ferro']=n=>{assert.equal(F({'Pele de Ferro':n}).res,20*(1+n));const {A,p}=luta({'Pele de Ferro':n});assert.equal(M.defesaDireta(A,p,1000,{area:true}).total,1000-100-(n===3?90:0))};
P['Fôlego de Fornalha']=n=>{const {A,p}=luta({'Fôlego de Fornalha':n});p.vida=1600;p.ferida=0;M.poeCond(p,'Cego',3);M.comecaTurno(A,p);assert.equal(p.vida,1600+[0,60,100,160][n]);assert.equal(M.temC(p,'Cego'),n<3)};
P['Teimosia']=n=>{const {A,p}=luta({'Teimosia':n});p.vida=0;M.zerou(A,p,()=>{});Object.assign(p.queda,{estado:'pronto',dt:14});assert.equal(rola(A,p,n===1?12:10).passou,true);assert.equal(p.queda.estado,'estavel')};
P['Muralha Viva']=n=>{const {A,p,i,a,usa}=luta({'Muralha Viva':n});assert(usa('Muralha Viva','a').ok);assert.equal(p.seq,1);A.vez=A.ordem.indexOf('i');const g={tipo:'soco',autor:'i',alvos:['a'],rank:'C',dAtk:10,def:{}};
  assert.equal(M.previa(A,i,g,a).dano.acerto,n>1?180:300);M.agir(A,g);assert.equal(dano(a),0);assert.equal(dano(p),n>1?180:300);M.agir(A,g);assert.equal(dano(a),300,'só o próximo golpe')};
P['Sangue Grosso']=n=>{const {A,p,i}=luta({'Provocação':1},{'Sangue Grosso':n});assert.equal(M.poeCond(i,'Envenenado',3),n<3);if(n===1)assert.equal(i.cond[0].t,3);if(n===2)assert.equal(i.cond[0].t,2);
  Dado.fila=[11];const r=M.agir(A,{tipo:'habil',autor:'p',alvos:['i'],perkNome:'Provocação',nomeTec:'Provocação'});assert(/resiste/.test(r.linhas.join()),'+2 no teste')};
P['Coração de Mamute']=n=>assert.equal(F({'Coração de Mamute':n}).vida,[0,3700,3900,4000*1.05][n]);
P['Inquebrável']=n=>{const {A,p,i,golpe}=luta({}, {'Inquebrável':n});p.st.soco=5000;golpe('soco');assert.equal(dano(i),[0,1000,800,600][n]);M.comecaTurno(A,i);assert.equal(M.bonusEfeito(i,'dado'),n===3?1:0);
  const l=luta({}, {});l.p.st.perks={'Inquebrável':n};l.i.st.perks={'Retaliação':2};l.i.st.soco=9000;l.golpe('soco',{def:{i:{tipo:'bloqueio',d:5}}});assert.equal(dano(l.p),[0,1000,800,600][n],'vale no contra-ataque')};
P['Estômago de Pedra']=n=>{const {p}=luta({'Estômago de Pedra':n},{},{agi:100,acoes:3});const c=M.custo('jutsu','C',p,'Intermediário');M.poeCond(p,'Exausto',99);assert.equal(M.acoesDe(p),n===3?3:1);assert.equal(M.custo('jutsu','C',p,'Intermediário'),n===3?c:Math.round(c*1.25))};
P['Corpo Endurecido']=n=>{const {p,golpe}=luta({}, {'Corpo Endurecido':n});golpe('soco');assert.equal(dano(p),15*n)};
P['Postura de Montanha']=n=>{const {i,p}=luta({'Quebra-Guarda':1},{'Postura de Montanha':n});assert.equal(M.poeCond(i,'Derrubado',2),false);assert.equal(M.multBloqueio(null,i,true),n>1?3:2);assert.equal(M.multBloqueio(p,i,true),n===3?2:1)};
P['Passo Fantasma']=n=>{const {A,p,rival}=luta({'Passo Fantasma':n});p.st.passo=n;assert.equal(M.bonusDefesa(A,p,'esquiva',0,A.comb[1]).b,n);rival('soco',{def:{p:{tipo:'esquiva',d:20}}});assert.equal(!!p.passoProx,n===3)};
P['Saque Relâmpago']=n=>{const {A,p,i}=luta({'Saque Relâmpago':n});const b=()=>M.bonusAtaque(A,p,'soco',0,i).b;assert.equal(b(),1+Math.min(2,n));p.seq=1;assert.equal(b(),1-(n===3?0:2))};
P['Chuva de Aço']=n=>{const {i,golpe}=luta({'Chuva de Aço':n});golpe('arma',{distancia:true});assert.equal(dano(i),300+100*n);const l=luta({'Chuva de Aço':n,'Dança das Lâminas':3});l.golpe('arma',{distancia:true,fixo:400});assert.equal(dano(l.i),300,'pergaminho selado não multiplica')};
P['Mira de Agulha']=n=>{const {p}=luta({'Mira de Agulha':n});assert.equal(M.danoBase(p,'arma','C',{distancia:true}),400+[0,0,120,200][n]);assert.equal(M.danoBase(p,'arma','C'),400)};
P['Gume de Aço']=n=>{const {p}=luta({'Gume de Aço':n});assert.equal(M.ignoraResistencia(p,{tipo:'arma'}),[0,.1,.2,.35][n]);assert.equal(M.ignoraResistencia(p,{tipo:'arma',distancia:true}),0);
  const arma=F({'Gume de Aço':n}).arma;assert.equal(arma,200+[0,40,60,60][n]);p.st.agi=20;p.st.arma=arma;assert.equal(M.danoBase(p,'arma','C',{distancia:true}),200,'bônus é só corpo a corpo')};
P['Dança das Lâminas']=n=>{const {i,golpe}=luta({'Dança das Lâminas':n});golpe('arma');assert.equal(dano(i),400*[0,1,1.2,1.4][n]-100)};
P['Reflexo de Gato']=n=>{const {p,golpe}=luta({}, {'Reflexo de Gato':n});golpe('soco',{def:{i:{tipo:'esquiva',d:20}}});assert.equal(dano(p),[0,150,350,350][n])};
P['Shunshin']=n=>{const {A,p,i,golpe,usa}=luta({'Shunshin':n});assert.equal(mov.movLivre(p,A),2*(5+4));if(n>1){assert(usa('Shunshin').ok);assert(!usa('Shunshin').ok);assert.equal(p.seq,0)}else p.mov=5;golpe('soco');assert.equal(dano(i),n===3?380:300)};
P['Fio de Aço']=n=>{const {i,p,usa}=luta({'Fio de Aço':n});usa('Fio de Aço','i');assert.equal(p.seq,1);assert(M.temC(i,'Preso'));assert.equal(M.acoesDe(i),n>1?4:5)};
P['Velocidade Cegante']=n=>{const {A,p,i}=luta({'Velocidade Cegante':n});i.st.agi=20;assert.equal(M.bonusDefesa(A,i,'esquiva',0,p).b,-n);i.st.agi=21;assert.equal(M.bonusDefesa(A,i,'esquiva',0,p).b,0)};
P['Afinidade Primordial']=n=>{assert.equal(F({'Afinidade Primordial':n}).jut,360+[0,40,60,60][n]);const {p}=luta({'Afinidade Primordial':n,'Ruptura':1});assert.equal(M.ignoraResistencia(p,{tipo:'jutsu'}),[0,.25,.25,.35][n])};
P['Sobrecarga']=n=>{const {p,i,golpe,usa}=luta({'Sobrecarga':n});assert(usa('Sobrecarga').ok);assert.equal(p.seq,1,'gasta 1 ação');assert.equal(p.vida,1800);assert(M.agir(luta().A,{tipo:'soco',autor:'p',alvos:['i']}).ok);golpe('jutsu');assert.equal(dano(i),600*[0,1.3,1.5,2][n]-100)};
P['Eco de Jutsu']=n=>{const {p,i,golpe,usa}=luta({'Eco de Jutsu':n,'Sobrecarga':1,'Jutsu Supremo':1});assert(!usa('Eco de Jutsu','i').ok);golpe('jutsu',{elem:'katon'});i.cond=[];const v=i.vida,ck=p.ck,seq=p.seq;usa('Jutsu Supremo');
  assert(usa('Eco de Jutsu','i',{dAtk:20}).ok);assert.equal(v-i.vida,600*[0,.5,.75,1][n]-100,'sem crítico nem Supremo');assert.equal(p.ck,ck);assert.equal(p.seq,seq);assert.equal(p.supremo,2);assert.equal(usa('Eco de Jutsu','i').ok,n===3)};
P['Mão Dupla']=n=>{const {A,p,a,usa}=luta({'Mão Dupla':n});const b=M.lutador({id:'b',nome:'B',lado:'a',st:{...ST,perks:{}}});A.comb.push(b);a.vida=1600;b.vida=1000;M.agir(A,{tipo:'cura',autor:'p',alvos:['a'],rank:'C'});assert(!usa('Mão Dupla','a').ok);assert(!usa('Mão Dupla','p').ok);assert(usa('Mão Dupla','b').ok);assert.equal(b.vida,1000+[0,250,375,500][n]);assert.equal(p.seq,1)};
P['Mãos de Cura']=n=>{assert.equal(F({'Mãos de Cura':n}).cura,300+[0,40,60,60][n]);const {A,a}=luta({'Mãos de Cura':n});a.vida=1600;a.cond=[{n:'Sangrando',t:2},{n:'Envenenado',t:2}];M.agir(A,{tipo:'cura',autor:'p',alvos:['a'],rank:'D'});assert.equal(a.vida,1600+Math.min(400,Math.round(350*[0,.52,.65,1][n])))};
P['Explosão em Área']=n=>{const {A,p,i,golpe}=luta({'Explosão em Área':n});const j=M.lutador({id:'j',nome:'J',lado:'i',st:{...ST,perks:{}}});A.comb.push(j);assert.equal(M.previa(A,p,{tipo:'jutsu',rank:'C',alvos:['i','j'],explosao:true},j).dano.acerto,600*[0,.5,.7,1][n]-100);
  golpe('jutsu',{alvos:['i','j'],explosao:true});assert.equal(dano(i),500);assert.equal(dano(j),600*[0,.5,.7,1][n]-100)};
P['Jutsu Prolongado']=n=>{const {i,golpe}=luta({'Jutsu Prolongado':n});golpe('jutsu',{conds:['Preso']});assert.equal(i.cond[0].t,2+Math.min(2,n));const l=luta({'Jutsu Prolongado':n});l.golpe('controle',{nomeTec:'Kagemane no Jutsu'});assert.equal(l.i.cond[0].t,1+Math.min(2,n));const s=luta({'Jutsu Prolongado':n});s.golpe('soco',{conds:['Preso']});assert.equal(s.i.cond[0].t,2)};
P['Ruptura']=n=>{const {i,golpe}=luta({'Ruptura':n});golpe('jutsu');assert.equal(dano(i),600-100*(1-.25*n))};
P['Selo de Domínio']=n=>{const {A,p,i,golpe}=luta({'Selo de Domínio':n,'Jutsu Prolongado':1});golpe('jutsu',{conds:['Preso']});assert.equal(i.cond[0].t,4);assert.equal(M.bonusDefesa(A,i,'negar',0,p,{tipoAtaque:'jutsu'}).b,0-[0,0,1,3][n])};
P['Clones Sólidos']=n=>{const {A,p,i}=luta({'Clones Sólidos':n});assert.equal(M.bonusAtaque(A,p,'jutsu',0,i).b,n>1?2:1)};
P['Jutsu Supremo']=n=>{const {p,i,golpe,usa}=luta({'Jutsu Supremo':n});usa('Jutsu Supremo');assert.equal(p.seq,0);golpe('jutsu',{rank:'D'});assert.equal(dano(i),420*(n>1?3:2)-100);assert.equal(M.bonusEfeito(p,'dado'),n===3?-2:0);assert(!usa('Jutsu Supremo').ok)};
P['Natureza Moldada']=n=>{const {p,i,A,golpe,usa}=luta({'Natureza Moldada':n});assert(golpe('jutsu',{forma:'barreira',alvos:['p']}).ok);assert.equal(p.escudo.v,600);assert.equal(golpe('jutsu',{forma:'cone',maestria:'Iniciante'}).ok,false);
  if(n===3){p.seq=0;p.ck=1000;assert(usa('Natureza Moldada').ok);assert(golpe('jutsu',{elem:'katon',dAtk:1}).ok);assert.equal(p.seq,0);assert(!golpe('jutsu',{elem:'katon'}).ok);assert(!usa('Jutsu Supremo').ok);assert(golpe('jutsu',{elem:'fuuton'}).ok);assert.equal(p.seq,1);assert.equal(p.ck,700);assert(!usa('Natureza Moldada').ok)}};
P['Reserva Profunda']=n=>assert.equal(Math.round(F({'Reserva Profunda':n}).ck),2500*(1+.1*n));
P['Controle Refinado']=n=>{const {p}=luta({'Controle Refinado':n});for(const t of ['jutsu','genjutsu','cura','escudo'])assert.equal(M.custo(t,'B',p,'Intermediário'),300-30*n);assert.equal(M.custo('jutsu','B',{...p,st:{...p.st,cls:'nin',assin:2}},'Avançado')>=150,true)};
P['Respiração de Chakra']=n=>{const {A,p}=luta({'Respiração de Chakra':n});p.ck=500;M.comecaTurno(A,p);assert.equal(p.ck,500+[0,30,50,80][n])};
P['Kai']=n=>{const {A,p,i,a,golpe,usa}=luta({'Kai':n},{'Kai':n});golpe('genjutsu',{def:{i:{tipo:'negar',d:20}}});assert.equal(i.ck,1000-75);assert.equal(M.bonusDefesa(A,i,'negar',0,p,{tipoAtaque:'genjutsu'}).b,n>1?2:0);
  if(n===3){M.poeCond(a,'Em genjutsu',3,{c:2});assert(usa('Kai','a').ok);assert.equal(M.camadas(a),0);M.poeCond(a,'Em genjutsu',3,{c:1});assert(!usa('Kai','a').ok)}};
P['Transferência']=n=>{const {p,a,usa}=luta({'Transferência':n});a.ck=100;assert(usa('Transferência','a').ok);assert.equal(a.ck,100+[0,200,400,400][n]);assert.equal(p.ck,1000-[0,200,400,400][n]);assert.equal(p.seq,n===3?0:1);assert(!usa('Transferência','p').ok);a.ck=0;assert.equal(usa('Transferência','a',{quantia:50}).ok,n<3);if(n<3)assert.equal(a.ck,50)};
P['Explosão de Chakra']=n=>{const {p,i,golpe,usa}=luta({'Explosão de Chakra':n});M.poeCond(p,'Agarrado',2,{por:'i'});usa('Explosão de Chakra');assert(!M.temC(p,'Agarrado'));golpe('soco');assert.equal(dano(i),n>1?380:300);golpe('soco');assert.equal(dano(i),(n>1?380:300)+300,'só o próximo golpe');assert.equal(usa('Explosão de Chakra').ok,n===3)};
P['Além da Reserva']=n=>{const {p,golpe,A,i}=luta({'Além da Reserva':n});p.ck=0;p.vida=1100;assert(golpe('jutsu',{rank:'B'}).ok);assert.equal(p.vida,1100-(n===1?600:300));assert.equal(p.ferida,n===3?1:2);if(n===3){M.descontaDano(p,10,i);assert.equal(p.ferida,1)}p.seq=0;assert.equal(golpe('controle',{nomeTec:'Kagemane no Jutsu'}).ok,true)};
P['Ilusão Sutil']=n=>{const {A,p,i}=luta({'Ilusão Sutil':n});assert.equal(M.bonusDefesa(A,i,'negar',0,p,{tipoAtaque:'genjutsu'}).b,-n)};
P['Prisão Duradoura']=n=>{const {A,i,golpe}=luta({'Prisão Duradoura':n});golpe('genjutsu');assert.equal(i.cond[0].t,3+Math.min(2,n));Dado.fila=[20];M.testaSaidaGenjutsu(i,[]);assert.equal(M.camadas(i),n===3?1:0);if(n===3){Dado.fila=[20];M.testaSaidaGenjutsu(i,[]);assert.equal(M.camadas(i),0)}};
P['Dor Fantasma']=n=>{const {A,i,golpe}=luta({'Dor Fantasma':n});golpe('genjutsu');const v=i.vida;M.comecaTurno(A,i);assert.equal(v-i.vida,[0,100,160,200][n])};
P['Reflexo da Ilusão']=n=>{const {A,p,i,golpe}=luta({}, {'Reflexo da Ilusão':n});golpe('genjutsu',{def:{i:{tipo:'negar',d:20}}});assert.equal(dano(p),n===1?250:500);assert.equal(M.camadas(p),1);M.fimTurno(A,p);assert.equal(p.cond[0].t,3,'o turno em que levou não conta');assert.equal(i.vant?.p||0,n===3?2:0);
  const l=luta({'Mente Fortaleza':3},{'Reflexo da Ilusão':n});l.golpe('genjutsu',{def:{i:{tipo:'negar',d:20}}});assert.equal(dano(l.p),0)};
P['Medo Implantado']=n=>{const {i,golpe}=luta({'Medo Implantado':n});golpe('genjutsu');golpe('genjutsu');assert.equal(i.medo.p,Math.min(2,n))};
P['Falsa Imagem']=n=>{const {A,p,rival,usa}=luta({'Falsa Imagem':n});usa('Falsa Imagem');assert.equal(p.seq,1);assert.equal(p.copias.n,n>1?2:1);assert.equal(p.copias.ate-A.rodada,n===3?2:0);Dado.fila=[11];rival('soco');assert.equal(dano(p),0);assert.equal(p.copias.n,n>1?1:0);Dado.fila=[10];rival('soco');assert.equal(dano(p),300)};
P['Genjutsu Instantâneo']=n=>{const {p,golpe,usa}=luta({'Genjutsu Instantâneo':n});M.poeCond(p,'Preso',2);assert.equal(golpe('genjutsu').trava,true);usa('Genjutsu Instantâneo');assert(golpe('genjutsu').ok);assert.equal(p.seq,n===3?0:1);assert.equal(usa('Genjutsu Instantâneo').ok,n===2)};
P['Ferida na Mente']=n=>{const {A,p,i,golpe}=luta({'Ferida na Mente':n});golpe('genjutsu');const p1=n===1?0:1;assert.equal(!!i.perdeAcao||M.temC(i,'Atordoado'),!!p1);if(n===1){p._camT=[];golpe('genjutsu');assert.equal(i.perdeAcao,1)}if(n===3)assert.equal(i.ck,900);if(n<3){M.comecaTurno(A,i);A.vez=A.ordem.indexOf('i');assert.equal(M.acoesDe(i)-i.seq,4);const {b,nota}=M.bonusAtaque(A,i,'soco',0,p);assert(!nota.some(x=>/sequência/.test(x)),'ação perdida não pesa no dado')}};
P['Olho Analítico']=n=>{const {A,i,a,usa}=luta({'Olho Analítico':n});usa('Olho Analítico','i');assert(M.analisado(a,i));A.vez=A.ordem.indexOf('a');M.agir(A,{tipo:'soco',autor:'a',alvos:['i'],dAtk:10});assert.equal(dano(i),n===3?380:300);assert.equal(M.bonusAtaque(A,a,'arma',0,i).nota.includes('+1 Olho Analítico'),n>1);assert(!usa('Olho Analítico','i').ok)};
P['Mente Estrategista']=n=>{const {a,usa}=luta({'Mente Estrategista':n});const b=M.acoesDe(a),r=usa('Mente Estrategista','a');assert(r.ok);assert.equal(M.acoesDe(a),b+(n>1?1:0));if(n>1){assert.equal(usa('Mente Estrategista','a').ok,n===3);if(n===3)assert.equal(M.acoesDe(a),b+2)}};
P['Previsão Calculada']=n=>{const {a,usa}=luta({'Previsão Calculada':n});assert(usa('Previsão Calculada','a').ok);assert.equal(a.buffs[0]?.v||0,n>1?2:0);assert.equal(usa('Previsão Calculada','a').ok,n===3)};
P['Anatomia Shinobi']=n=>{const {p,i,golpe}=luta({'Anatomia Shinobi':n});assert.equal(M.criticoMinimo(p,false,i),20);M.poeCond(i,'Lido',2);assert.equal(M.criticoMinimo(p,false,i),n>1?18:19);golpe('soco',{dAtk:19});assert.equal(dano(i),400*(n===3?2:1.5)-100)};
P['Mente Fortaleza']=n=>{const {A,p,i,golpe}=luta({}, {'Mente Fortaleza':n});assert.equal(M.bonusDefesa(A,i,'negar',0,p,{tipoAtaque:'genjutsu'}).b,n===1?2:4);golpe('genjutsu');assert.equal(M.camadas(i),n===3?0:1);golpe('genjutsu',{rank:'B'});assert.equal(M.camadas(i),1)};
P['Voz de Comando']=n=>{const {a,usa}=luta({'Voz de Comando':n});const b=M.acoesDe(a);usa('Voz de Comando','a');if(n===3)assert.equal(M.acoesDe(a),b+1);else assert.equal(a.buffs[0].v,n+1);assert.equal(usa('Voz de Comando','a').ok,n===2)};
P['Presença Esmagadora']=n=>{const {i,usa}=luta({'Presença Esmagadora':n});Dado.fila=[12];assert(usa('Presença Esmagadora').ok);assert.equal(M.bonusEfeito(i,'dado'),n>1?-2:0);if(n>1)assert(!usa('Presença Esmagadora').ok)};
P['Cirurgião de Campo']=n=>{const {A,a}=luta({'Cirurgião de Campo':n});a.vida=300;a.ferida=3;M.agir(A,{tipo:'cura',autor:'p',alvos:['a'],rank:'C'});assert.equal(a.vida,300+(n===1?450:500));assert.equal(a.ferida,n===3?1:3)};
P['Medicina de Campo']=n=>{const {A,a,p,usa}=luta({'Medicina de Campo':n});a.vida=0;M.zerou(A,a,()=>{});Object.assign(a.queda,{estado:'pronto',dt:13,med:'p'});if(n===3){assert(usa('Medicina de Campo','a').ok);assert.equal(a.queda.estado,'estavel')}else assert.equal(rola(A,a,10).passou,n===2);
  const l=luta({'Medicina de Campo':n});M.poeCond(l.a,'Sangrando',2);assert(M.agir(l.A,{tipo:'tratar',autor:'p',alvos:['a'],cond:'Sangrando'}).ok);assert(!M.temC(l.a,'Sangrando'));assert.equal(l.p.seq,1)};
P['Armadilheiro']=n=>{const {p,i,usa}=luta({'Armadilheiro':n});assert(usa('Armadilheiro','i').ok);assert.equal(dano(i),100);assert.equal(i.buffs[0].v,-2);assert.equal(p.seq,1)};
P['Ambidestro']=n=>{const {A,p}=luta({'Ambidestro':n});p.itens=[{id:'x',n:'Bomba de fumaça',usos:3}];const it=()=>M.agir(A,{tipo:'habil',autor:'p',alvos:[],item:'x',nomeTec:'Bomba de fumaça'});it();assert.equal(p.seq,n===3?0:1);it();assert.equal(p.seq,n===3?1:2);assert.equal(p.itens[0].usos,1)};
P['Pergaminho de Armazenamento']=n=>{const {p,golpe,usa}=luta({'Pergaminho de Armazenamento':n});usa('Pergaminho de Armazenamento');golpe('arma');assert.equal(p.seq,n===3?0:1);if(n===3){golpe('arma');assert.equal(p.seq,1);assert(!usa('Pergaminho de Armazenamento').ok)}};
P['Provocação']=n=>{const {A,p,i,a,usa}=luta({'Provocação':n});Dado.fila=[12];usa('Provocação','i');assert(M.temC(i,'Provocado'));assert.equal(M.bonusEfeito(i,'dado'),1-n);A.vez=A.ordem.indexOf('i');
  assert.equal(M.agir(A,{tipo:'soco',autor:'i',alvos:['a'],dAtk:10}).trava,true);assert(M.agir(A,{tipo:'soco',autor:'i',alvos:['a'],dAtk:10,forca:true}).ok);assert(M.agir(A,{tipo:'soco',autor:'i',alvos:['p'],dAtk:10}).ok);
  Dado.fila=[12];p.seq=0;usa('Provocação','i');assert.equal(M.bonusEfeito(i,'dado'),1-n,'não empilha');M.fimTurno(A,i);i.seq=0;assert(M.agir(A,{tipo:'soco',autor:'i',alvos:['a'],dAtk:10}).ok,'obriga só um turno');
  if(n===3){i.vida=2000;M.poeCond(i,'Provocado',2,{por:'p',mult:.2});A.vez=A.ordem.indexOf('a');M.agir(A,{tipo:'soco',autor:'a',alvos:['i'],dAtk:10});assert.equal(dano(i),380)}};
P['Coração do Grupo']=n=>{const {p,a,usa}=luta({'Coração do Grupo':n});p.vida=a.vida=1300;M.poeCond(a,'Amedrontado',2);usa('Coração do Grupo');assert.equal(a.vida,1300+200*n);assert.equal(M.temC(a,'Amedrontado'),n<2);assert.equal(M.bonusEfeito(a,'dado'),n===3?1:0);assert(!usa('Coração do Grupo').ok)};
P['Moeda Viciada']=n=>{const {usa}=luta({'Moeda Viciada':n});assert(/3 vira 18/.test(usa('Moeda Viciada',null,{dAtk:3}).linhas.join()));for(let k=1;k<n;k++)assert(usa('Moeda Viciada').ok);assert(!usa('Moeda Viciada').ok)};
P['Sorte do Diabo']=n=>{const dt=[0,15,12,8][n],l=luta({}, {'Sorte do Diabo':n});l.i.vida=300;Dado.fila=[dt];l.golpe('soco');assert.equal(l.i.vida,300);l.p.seq=0;Dado.fila=[20];l.golpe('soco');assert.equal(l.i.vida,0,'1x por luta');
  const m=luta({}, {'Sorte do Diabo':n});m.i.vida=300;Dado.fila=[dt-1];m.golpe('soco');assert(m.i.caido);const k=luta({}, {'Sorte do Diabo':n});k.golpe('soco');assert.equal(dano(k.i),300);assert(!k.i.usos['Sorte do Diabo'])};
P['Gato Preto']=n=>{const {i,usa,rival}=luta({'Gato Preto':n});usa('Gato Preto','i');assert.equal(i.buffs[0].v,-(n+1));const r=rival('soco',{dAtk:1});assert.equal(/Gato Preto III/.test(r.linhas.join()),n===3);assert.equal(usa('Gato Preto','i').ok,n>1)};
P['Fio da Navalha']=n=>{const {p,i,golpe}=luta({'Fio da Navalha':n});assert.equal(M.criticoMinimo(p),20-n);golpe('soco',{dAtk:20-n});assert.equal(dano(i),500)};

for(const e of PK)for(const n of [1,2,3])test(`Perk ${e[1]} ${'I'.repeat(n)}: ${usoPerk(e[1],n)==='c'&&!P[e[1]]?'cena, vira lembrete no registro':'faz o que o texto diz'}`,()=>{
  if(P[e[1]])return P[e[1]](n);
  assert(!PK_USO[e[1]],e[1]+' está na tabela de uso e não tem teste');
  const {A,p,i,usa}=luta({[e[1]]:n}),antes=JSON.stringify([i,p.vida,p.ck,p.seq]);
  const r=usa(e[1],null,{txt:e[1+n]});assert(r.ok);assert(r.linhas.some(l=>l.includes(e[1+n])),'o texto vai pro registro');assert.equal(JSON.stringify([i,p.vida,p.ck,p.seq]),antes);
});
test('Perk passiva não é gasta à toa e a tabela só cita perk que existe',()=>{
  const nomes=new Set(PK.map(e=>e[1]));for(const n of Object.keys(PK_USO)){assert(nomes.has(n),n);assert.match(PK_USO[n],/^[palmc]{3}$/);assert(P[n],n)}
  const {usa}=luta({'Punho de Aço':1});assert.match(usa('Punho de Aço').erro,/passiva/);
});
test('Bônus fixos de perk e classe param em +5 e o registro mostra a origem',()=>{
  const {A,p,i,golpe}=luta({'Saque Relâmpago':2,'Mão de Gigante':2,'Olho Analítico':2},{},{cls:'ken',armaProp:'precisa'});i.analise={a:2};
  const r=M.bonusAtaque(A,p,'arma',0,i);assert.equal(r.b,5);assert(r.nota.some(x=>/teto dos bônus: 8 → 5/.test(x)));
  assert(golpe('arma').linhas.some(l=>/Saque Relâmpago/.test(l)));
});

/* ---------- 2. CONDIÇÕES ---------- */
test('Atordoado: perde só o próximo turno, ainda se defende e avisa',()=>{
  const {A,i,golpe,p}=luta();golpe('soco',{conds:['Atordoado']});assert.equal(i.cond[0].t,1);ate(A,'i');assert.equal(M.acoesDe(i),0);assert.match(M.agir(A,{tipo:'soco',autor:'i',alvos:['p']}).erro,/Atordoado/);
  assert(M.previa(A,p,{tipo:'soco',alvos:['i'],def:{i:{tipo:'esquiva',d:20}}},i).pr.evitou);M.proximo(A);assert(!M.temC(i,'Atordoado'));
});
test('Preso: não ataca, não faz selo, não esquiva, não anda; bloqueia e se solta com 1 ação',()=>{
  const {A,p,i}=luta();M.poeCond(p,'Preso',2,{por:'i'});
  for(const t of ['soco','arma','tecnica','jutsu','genjutsu','cura','escudo'])assert.equal(M.agir(A,{tipo:t,autor:'p',alvos:['i'],rank:'D',dAtk:10}).trava,true,t);
  assert(M.agir(A,{tipo:'jutsu',autor:'p',alvos:['i'],rank:'D',dAtk:10,semSelo:true}).ok);p.seq=0;
  const pr=t=>M.previa(A,i,{tipo:'soco',alvos:['p'],def:{p:{tipo:t}}},p).dt;assert.equal(pr('esquiva'),'nenhuma');assert.equal(pr('bloqueio'),'bloqueio');assert.equal(pr('kawarimi'),'kawarimi');
  assert(M.agir(A,{tipo:'soltar',autor:'p',alvos:[],dAtk:10,dRes:10}).ok);assert(M.temC(p,'Preso'));assert.equal(p.seq,1);
  assert(M.agir(A,{tipo:'soltar',autor:'p',alvos:[],dAtk:11,dRes:10}).ok);assert(!M.temC(p,'Preso'));assert.equal(p.seq,2);
});
test('Derrubado: raspão no mínimo, empate acerta, vale pro próximo ataque e levantar gasta o movimento',()=>{
  const {A,p,i,golpe}=luta();M.poeCond(i,'Derrubado',2);const g={tipo:'soco',autor:'p',alvos:['i'],dAtk:5,def:{i:{tipo:'esquiva',d:20}}};
  assert.equal(M.previa(A,p,g,i).pr.raspao,100);M.agir(A,g);assert.equal(dano(i),100);assert(!M.temC(i,'Derrubado'));
  M.poeCond(i,'Derrubado',2);p.seq=0;golpe('soco',{def:{i:{tipo:'esquiva',d:11}}});assert.equal(dano(i),400,'empate acerta');
  M.poeCond(p,'Derrubado',2);p.mov=0;assert.equal(M.levanta(A,p),'');assert.equal(p.mov,9);assert(!M.temC(p,'Derrubado'));
  p.mov=0;p.movAcoes=0;p.seq=0;M.poeCond(p,'Derrubado',2);assert.equal(mov.movCusto(A,p,3).acoes,1);mov.movCobra(A,p,3);assert(!M.temC(p,'Derrubado'));
});
test('Sangrando, Queimado e Envenenado: 3%, 3% e 5% por turno, teto de 10%, metade em chefe, veneno dura 3',()=>{
  const {A,i,golpe}=luta();golpe('soco',{conds:['Envenenado']});assert.equal(i.cond[0].t,3);let v=i.vida;M.comecaTurno(A,i);assert.equal(v-i.vida,100);
  M.poeCond(i,'Sangrando',2);M.poeCond(i,'Queimado (Katon)',2);v=i.vida;M.comecaTurno(A,i);assert.equal(v-i.vida,200);i.chefe=true;v=i.vida;M.comecaTurno(A,i);assert.equal(v-i.vida,100);
  for(let k=0;k<3;k++)M.fimTurno(A,i);assert.equal(i.cond.length,0);
});
test('Cego: não desvia, a não ser com Sensor ou se o mestre disser que ouve',()=>{
  const {A,p,i}=luta();M.poeCond(i,'Cego',2);const dt=o=>M.previa(A,p,{tipo:'soco',alvos:['i'],def:{i:{tipo:'esquiva',...o}}},i).dt;
  assert.equal(dt({}),'nenhuma');assert.equal(dt({sente:true}),'esquiva');i.st.perks={Sensor:1};assert.equal(dt({}),'esquiva');
});
test('Exausto: perde só a ação da Agilidade, jutsu custa +25% e dura a luta',()=>{
  const {A,p}=luta({}, {}, {agi:100,acoes:3});M.poeCond(p,'Exausto',99);assert.equal(M.acoesDe(p),1);assert.equal(M.custo('jutsu','C',p,'Intermediário'),188);p.st.nivel=50;assert.equal(M.acoesDe(p),2);
  p.cond=[];p.modo={est:'I',t:1};M.fimTurno(A,p);for(let k=0;k<5;k++)M.fimTurno(A,p);assert(M.temC(p,'Exausto'));
});
test('Chakra bloqueado recusa jutsu, genjutsu, cura, escudo e apoio; soco sai',()=>{
  const {A,p}=luta();M.poeCond(p,'Chakra bloqueado',2);for(const [t,x] of [['jutsu'],['genjutsu'],['cura'],['escudo'],['apoio','Kai']])assert.equal(M.agir(A,{tipo:t,nomeTec:x||'',autor:'p',alvos:[t==='jutsu'||t==='genjutsu'?'i':'p'],rank:'D'}).ok,false,t);
  assert(M.agir(A,{tipo:'soco',autor:'p',alvos:['i'],dAtk:10}).ok);
});
test('Amedrontado: não ataca quem causou, ataca outro, e testa DT 13 no começo do turno',()=>{
  const {A,p,i,rival}=luta();rival('soco',{conds:['Amedrontado']});assert(M.temC(p,'Amedrontado'));A.vez=A.ordem.indexOf('p');p.seq=0;assert.equal(M.agir(A,{tipo:'soco',autor:'p',alvos:['i'],dAtk:10}).trava,true);assert(M.agir(A,{tipo:'soco',autor:'p',alvos:['a'],dAtk:10}).ok);
  Dado.fila=[12];M.comecaTurno(A,p);assert(M.temC(p,'Amedrontado'));Dado.fila=[13];M.comecaTurno(A,p);assert(!M.temC(p,'Amedrontado'));
});
test('Em genjutsu posto na mão vale 1 camada; Marcado respeita imunidade e impede Oculto',()=>{
  const {A,p,i}=luta();M.poeCond(p,'Em genjutsu',2);assert.equal(M.camadas(p),1);p.st.cls='kag';M.poeCond(p,'Marcado',3);assert.match(M.entraOculto(A,p,20),/Marcado/);
  i.aj={imune:['Marcado']};const ab=A.comb[2];ab.st.cla='aburame';A.vez=A.ordem.indexOf('a');M.agir(A,{tipo:'soco',autor:'a',alvos:['i'],dAtk:10});assert(!M.temC(i,'Marcado'));
});
test('Paralisado tira 1 ação uma vez; Encharcado some quando leva Raiton com +30%',()=>{
  const {A,i,golpe}=luta();golpe('jutsu',{elem:'raiton',rank:'D'});ate(A,'i');assert.equal(M.acoesDe(i),4);M.proximo(A);assert.equal(M.acoesDe(i),5);
  const l=luta();l.golpe('jutsu',{elem:'suiton',rank:'D'});const v=l.i.vida;l.golpe('jutsu',{elem:'raiton',rank:'D'});assert.equal(v-l.i.vida,420*1.3-100);assert(!M.temC(l.i,'Encharcado (Suiton)'));
});
test('Todas as condições: aplicam, não duplicam, renovam pelo maior prazo e respeitam a imunidade do mestre',()=>{
  for(const [n] of COND){const {i}=luta();assert(M.poeCond(i,n,2));M.poeCond(i,n,1);assert.equal(i.cond.length,1,n);assert.equal(i.cond[0].t,2,n);M.poeCond(i,n,4);assert.equal(i.cond[0].t,4,n);const j=luta().i;j.aj={imune:[n]};assert.equal(M.poeCond(j,n,2),false);assert.equal(j.cond.length,0)}
});
test('Quem cai por veneno no começo do turno não trava a vez; quem cai no próprio ataque encerra o turno',()=>{
  const {A,i,p}=luta();i.vida=50;M.poeCond(i,'Envenenado',3);M.proximo(A);while(!i.caido)M.proximo(A);assert.notEqual(M.daVez(A).id,'i');
  const l=luta({}, {'Corpo Endurecido':3});l.p.vida=10;const r=l.golpe('soco');assert(l.p.caido);assert(r.fimTurno);
});

/* ---------- 3. FERIMENTO E QUEDA ---------- */
test('Ferimento por faixa: 75%, 50%, 25% e zero, sempre pelo ponto mais baixo',()=>{
  const {A,p}=luta();for(const [v,g] of [[1500,0],[1499,1],[1000,1],[999,2],[500,2],[499,3],[1,3]]){p.ferida=0;p.vida=2000;M.descontaDano(p,2000-v);assert.equal(p.ferida,g,v)}
  M.recuperaVida(p,2000);assert.equal(p.ferida,3);p.vida=0;M.zerou(A,p,()=>{});assert.equal(p.ferida,4);
});
test('Queda: 3 rodadas de prazo (não 3 vezes de quem estiver na fila) e marionete quebrada não testa',()=>{
  const {A,a}=luta();a.vida=0;M.zerou(A,a,()=>{});Object.assign(a.queda,{estado:'critico',turnos:3});const r=A.rodada;while(a.queda.estado==='critico')M.proximo(A);assert.equal(A.rodada-r,3);
  const m=M.lutador({id:'m',nome:'Boneco',lado:'a',st:{...ST},parceiro:'marionete',mestreDe:'p'});A.comb.push(m);m.vida=0;M.zerou(A,m,()=>{});assert(m.caido);assert(!m.queda);
});
test('Iyashino Avançado atendendo tira 5 da DT; quem caiu não atende',()=>{
  const {A,a,p}=luta({}, {}, {cls:'iya',assin:2});a.vida=0;M.zerou(A,a,()=>{});Object.assign(a.queda,{estado:'pronto',dt:15,med:'p'});assert.equal(rola(A,a,10).passou,true);
  const l=luta({}, {}, {cls:'iya',assin:2});l.a.vida=0;M.zerou(l.A,l.a,()=>{});Object.assign(l.a.queda,{estado:'pronto',dt:15,med:'p'});l.p.caido=true;assert.equal(rola(l.A,l.a,10).passou,false);
});

/* ---------- 4. LESÕES ---------- */
test('Lesões pesam de verdade: dado, custo e deslocamento, e aparecem nos dados da ficha',()=>{
  const {A,p,i}=luta();const at=M.bonusAtaque(A,p,'soco',0,i).b,df=M.bonusDefesa(A,p,'esquiva',0,i).b,ck=M.custo('jutsu','C',p,'Intermediário'),m=mov.movLivre(p,A);
  p.lesoes=['Braço ferido','Costela trincada','Chakra instável','Perna ferida'];
  assert.equal(M.bonusAtaque(A,p,'soco',0,i).b,at-1);assert.equal(M.bonusDefesa(A,p,'esquiva',0,i).b,df-1);assert.equal(M.bonusDefesa(A,p,'bloqueio',0,i).b,-1);assert.equal(M.bonusDefesa(A,p,'negar',0,i).b,0);assert.equal(M.custo('jutsu','C',p,'Intermediário'),ck*1.2);assert.equal(mov.movLivre(p,A),Math.floor(m/2));
  const f={cls:'nin',perks:{},lesoes:[{n:'Braço ferido'},{n:'Costela trincada'}]},L=dados(f,CLSF('nin'),1);assert(L.some(d=>/soco/.test(d[0])&&d[1]===0));assert(L.some(d=>d[0]==='Esquiva'&&d[1]===-1));
});

/* ---------- 5. ITENS E EQUIPAMENTO ---------- */
test('Itens na luta: antídoto, pílulas, bomba de luz, kunai e papel explosivo gastam 1 e fazem efeito',()=>{
  const {A,p,i,a}=luta();p.itens=[{id:'1',n:'Antídoto',usos:1},{id:'2',n:'Pílula de soldado',usos:2},{id:'3',n:'Pílula de sangue',usos:1},{id:'4',n:'Bomba de luz',usos:1},{id:'5',n:'Kunai',usos:1},{id:'6',n:'Papel explosivo',usos:1,dano:189}];
  const u=(id,alvos=[],x={})=>M.agir(A,{tipo:'habil',autor:'p',alvos,item:id,nomeTec:'item',...x}),q=id=>p.itens.find(x=>x.id===id).usos;
  assert(!u('1',['a']).ok);assert.equal(q('1'),1);M.poeCond(a,'Envenenado',3);assert(u('1',['a']).ok);assert(!M.temC(a,'Envenenado'));assert.equal(q('1'),0);assert(!u('1',['a']).ok);
  p.ck=100;assert(!u('2').ok);assert(u('2',[],{quantia:300}).ok);assert.equal(p.ck,400);assert.equal(q('2'),1);p.vida=900;p.ferida=2;assert(u('3',[],{quantia:100}).ok);assert.equal(p.vida,990,'conta como cura');
  assert(u('4',['i']).ok);assert(M.temC(i,'Cego'));p.seq=0;const k=()=>M.agir(A,{tipo:'arma',distancia:true,item:'5',nomeTec:'Kunai',autor:'p',alvos:['i'],dAtk:10});assert(k().ok);assert.equal(dano(i),300);assert.equal(q('5'),0);assert(!k().ok);
  p.seq=0;assert(M.agir(A,{tipo:'arma',distancia:true,fixo:189,conds:['Sangrando'],item:'6',autor:'p',alvos:['i'],dAtk:5,def:{i:{tipo:'bloqueio',d:20}}}).ok);assert(!M.temC(i,'Sangrando'),'condição do pergaminho só se acertar');
});
test('Arma e armadura da loja: dano, resistência por rank, Precisa, Perfurante e Pesada',()=>{
  const f=(arma,ard)=>({nivel:10,cls:'nin',perks:{},a:{tai:20,agi:20,con:20,cha:20,nin:20,gen:20,men:20},equipArma:'X',equipArmadura:'Y',itens:[{n:'X',q:1,loja:arma},{n:'Y',q:1,loja:ard}]});
  const k=calc(f({cat:'arma',at:'tai',peso:1.35,rank:'A'},{cat:'armadura',mult:4,pesada:true}));assert.equal(k.arma,270);assert.equal(k.res,20+80);assert.equal(k.esqPen,1);
  const {A,p,i}=luta();p.st.armaProp='perfurante';assert.equal(M.ignoraResistencia(p,{tipo:'arma'}),.1);assert.equal(M.ignoraResistencia(p,{tipo:'arma',distancia:true}),0);p.st.armaProp='precisa';assert.equal(M.bonusAtaque(A,p,'arma',0,i).b,2);assert.equal(M.bonusAtaque(A,p,'arma',0,i,{distancia:true}).b,1);
});

/* ---------- 6. FIM DE LUTA ---------- */
test('Volta pra ficha: vida e chakra no limite da ficha, ferimento, e item pela diferença',()=>{
  const f={itens:[{n:'Antídoto',q:1},{n:'Kunai',q:6},{n:'Nova',q:2}],ferida:3};
  devolve(f,{vida:9999,ck:-5,ferida:2,itens:[{id:'fi0',n:'Kunai',q0:5,usos:3},{id:'fi1',n:'Antídoto',q0:1,usos:1},{id:'npc',n:'Nova',q0:9,usos:0}]},{vida:3000.4,ck:1000});
  assert.equal(f.vidaAt,3000);assert.equal(f.ckAt,0);assert.equal(f.ferida,2);assert.deepEqual(f.itens.map(x=>x.q),[1,4,2],'compra feita na luta não some e a bolsa reordenada não troca item');
  devolve(f,{vida:10,ck:1,ferida:1,itens:[]},{vida:3000,ck:1000});assert.equal(f.ferida,undefined);
});
test('Encerrar a mesma luta duas vezes (dois aparelhos do mestre) só mexe na ficha uma vez',async()=>{
  const f={id:'f1',itens:[{n:'Kunai',q:6}],ryo:0},luta={id:'L1',nome:'x',comb:[{fichaId:'f1',vida:500,ck:50,ferida:3,itens:[{id:'fi0',n:'Kunai',q0:6,usos:4}]}]};let salvos=0;
  const x={fichas:[f],NUVEM:{apaga:async()=>{}},calc:()=>({vida:1000,ck:100}),salvar:()=>salvos++,ganho(){},rArena(){},AR:luta,arHist:[],LESAO_DESC:2,Date,Set,Object,Math,Promise};
  const encerra=runInNewContext(trecho(fim,'function gastaItensDaLuta(','function abreFimLuta(')+';encerraLuta',x),ex={f1:{ryo:100,item:'Selo',lesoes:['Perna ferida']}};
  await encerra(luta,ex);await encerra(luta,ex);
  assert.equal(f.vidaAt,500);assert.equal(f.itens[0].q,4);assert.equal(f.ryo,100);assert.equal(f.itens.filter(x=>x.n==='Selo').length,1);assert.equal(f.lesoes.length,1);assert.equal(f.ferida,3);
});
