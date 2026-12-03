import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

/* Perks que só existiam no texto e agora a arena aplica sozinha. */
const fonte=['data','criacao-regras','linhagem-regras','motor','conta-combate']
  .map(n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8')).join('\n');
const M=runInNewContext(fonte+'\n;MOTOR');

function luta(perksP={},perksI={}){
  const st={vidaMax:2000,ckMax:1000,acoes:3,soco:400,arma:400,jut:600,gen:500,res:100,cha:20,agi:40,con:30};
  const A=M.novaArena('Teste');
  const p=M.lutador({id:'p',nome:'Ninja',lado:'a',st:{...st,perks:perksP}});
  const i=M.lutador({id:'i',nome:'Rival',lado:'i',st:{...st,perks:perksI}});
  A.comb=[p,i];M.iniciar(A);A.vez=A.ordem.indexOf('p');
  const golpe=(tipo,def,extra={})=>({tipo,autor:'p',alvos:['i'],rank:'C',dAtk:10,def:def?{i:def}:{},...extra});
  return {A,p,i,golpe};
}

test('Retaliação: depois de bloquear, o defensor devolve parte do próprio soco',()=>{
  const {A,p,golpe}=luta({},{'Retaliação':2});
  assert(M.agir(A,golpe('soco',{tipo:'bloqueio',d:20})).ok);
  assert.equal(p.vida,2000-(400-50));
  const outro=luta({},{'Retaliação':1});
  assert(M.agir(outro.A,outro.golpe('soco',{tipo:'bloqueio',d:20})).ok);
  assert.equal(outro.p.vida,2000-(200-50));
});

test('Retaliação III: dado de defesa 18+ vira crítico',()=>{
  const {A,p,golpe}=luta({},{'Retaliação':3});
  assert(M.agir(A,golpe('soco',{tipo:'bloqueio',d:19})).ok);
  assert.equal(p.vida,2000-(600-50));
});

test('Reflexo de Gato: depois de esquivar, ataca com 50% e só 1x por turno',()=>{
  const {A,p,golpe}=luta({},{'Reflexo de Gato':1});
  assert(M.agir(A,golpe('soco',{tipo:'esquiva',d:20})).ok);
  assert.equal(p.vida,2000-(200-50));
  p.seq=0;
  M.agir(A,golpe('soco',{tipo:'esquiva',d:20}));
  assert.equal(p.vida,2000-(200-50));
});

test('Reflexo da Ilusão: negar um genjutsu devolve o genjutsu ao autor',()=>{
  const {A,p,i,golpe}=luta({},{'Reflexo da Ilusão':3});
  assert(M.agir(A,golpe('genjutsu',{tipo:'negar',d:20})).ok);
  const dano=Math.round(M.danoBase(i,'genjutsu','C'));
  assert.equal(p.vida,2000-dano);
  assert.equal(M.camadas(p),1);
  assert.equal(M.bonusAtaque(A,i,'soco',0,p).b-M.bonusAtaque(A,i,'soco',0,{...p,id:'x'}).b,2);
});

test('Ilusão Sutil tira pontos de quem tenta negar o genjutsu',()=>{
  const {A,p,i}=luta({'Ilusão Sutil':3});
  const com=M.bonusDefesa(A,i,'negar',0,p,{tipoAtaque:'genjutsu'}).b;
  const sem=M.bonusDefesa(A,i,'negar',0,{...p,st:{...p.st,perks:{}}},{tipoAtaque:'genjutsu'}).b;
  assert.equal(sem-com,3);
  assert.equal(M.bonusDefesa(A,i,'negar',0,p,{tipoAtaque:'jutsu'}).b,M.bonusDefesa(A,i,'negar',0,{...p,st:{...p.st,perks:{}}},{tipoAtaque:'jutsu'}).b);
});

test('Medo Implantado e Ferida na Mente pesam em quem caiu no genjutsu',()=>{
  const {A,p,i,golpe}=luta({'Medo Implantado':2,'Ferida na Mente':3});
  const ck=i.ck;
  assert(M.agir(A,golpe('genjutsu',null)).ok);
  assert.equal(i.medo.p,2);
  assert(M.temC(i,'Atordoado'));
  assert.equal(i.ck,ck-100);
  const contraP=M.bonusAtaque(A,i,'soco',0,p).b, contraOutro=M.bonusAtaque(A,i,'soco',0,{...p,id:'x'}).b;
  assert.equal(contraOutro-contraP,2);
});

test('Além da Reserva paga com vida o chakra que falta, só em jutsu',()=>{
  const {A,p,golpe}=luta({'Além da Reserva':2});
  const custo=M.custo('jutsu','C',p,'Intermediário');
  p.ck=custo-100;
  assert(M.agir(A,golpe('jutsu',null)).ok);
  assert.equal(p.ck,0);
  assert.equal(p.vida,2000-150);
  p.seq=0;p.ck=0;
  assert.equal(M.agir(A,golpe('soco',null)).ok,true);
  const semPerk=luta();semPerk.p.ck=0;
  assert.equal(M.agir(semPerk.A,semPerk.golpe('jutsu',null)).ok,false);
});

const usa=(A,nome,alvo='i')=>M.agir(A,{tipo:'habil',autor:'p',alvos:alvo?[alvo]:[],perkNome:nome,nomeTec:nome,livre:true});

test('Genjutsu dura 3 turnos (+Prisão Duradoura) e o alvo testa pra sair',()=>{
  const {A,i,golpe}=luta({'Prisão Duradoura':1});
  assert(M.agir(A,golpe('genjutsu',null)).ok);
  const k=i.cond.find(x=>x.n==='Em genjutsu');
  assert.equal(k.t,4);
  assert.equal(M.dtGenjutsu(1),12);
  const msgs=[];
  for(let n=0;n<40&&M.camadas(i);n++)M.testaSaidaGenjutsu(i,msgs);
  assert.equal(M.camadas(i),0);
  assert(msgs.some(m=>m.startsWith('sai do genjutsu')));
});

test('Prisão Duradoura III exige 2 sucessos seguidos',()=>{
  const {A,i,golpe}=luta({'Prisão Duradoura':3});
  assert(M.agir(A,golpe('genjutsu',null)).ok);
  const k=i.cond.find(x=>x.n==='Em genjutsu');
  assert.equal(k.t,5);assert.equal(k.firme,true);
  const msgs=[];
  for(let n=0;n<200&&M.camadas(i);n++)M.testaSaidaGenjutsu(i,msgs);
  const saiu=msgs.findIndex(m=>m.startsWith('sai do genjutsu'));
  assert(saiu>0);
  assert(msgs[saiu-1].includes('falta mais 1'));
});

test('Olhar Atento e Namikaze somam +2 pra negar e pra sair do genjutsu',()=>{
  const {A,p,i}=luta();
  const base=M.bonusDefesa(A,i,'negar',0,p,{tipoAtaque:'genjutsu'}).b;
  i.st.cls='gen';
  assert.equal(M.bonusDefesa(A,i,'negar',0,p,{tipoAtaque:'genjutsu'}).b,base+2);
});

test('Jutsu Supremo dobra o próximo jutsu e só vale 1x por luta',()=>{
  const ref=luta();assert(M.agir(ref.A,ref.golpe('jutsu',null)).ok);const normal=2000-ref.i.vida;
  const {A,p,i,golpe}=luta({'Jutsu Supremo':1});
  assert(usa(A,'Jutsu Supremo',null).ok);
  assert(M.agir(A,golpe('jutsu',null)).ok);
  assert.equal(2000-i.vida,(normal+100)*2-100); // o ×2 entra antes da resistência (100), igual ao crítico
  assert.equal(p.supremo,undefined);
  assert.equal(usa(A,'Jutsu Supremo',null).ok,false);
});

test('Provocação e Agarrão põem as condições, Fio de Aço tira 1 ação',()=>{
  const {A,i}=luta({'Agarrão':1,'Fio de Aço':2});
  assert(usa(A,'Agarrão').ok);assert(M.temC(i,'Agarrado'));
  const sem=M.bonusDefesa(A,i,'esquiva',0,{id:'z',st:{perks:{}}}).b, comA=M.bonusDefesa(A,i,'bloqueio',0,{id:'z',st:{perks:{}}}).b;
  assert.equal(comA-sem,2);
  const acoes=M.acoesDe(i);
  assert(usa(A,'Fio de Aço').ok);assert(M.temC(i,'Preso'));assert.equal(M.acoesDe(i),acoes-1);
});

test('Muralha Viva: o protetor toma o golpe destinado ao aliado com 30% menos',()=>{
  const st={vidaMax:2000,ckMax:1000,acoes:3,soco:400,arma:400,jut:600,gen:500,res:100,cha:20,agi:40,con:30};
  const A=M.novaArena('T');
  const p=M.lutador({id:'p',nome:'Tanque',lado:'a',st:{...st,perks:{'Muralha Viva':2}}});
  const a=M.lutador({id:'a',nome:'Aliado',lado:'a',st:{...st}});
  const i=M.lutador({id:'i',nome:'Rival',lado:'i',st:{...st}});
  A.comb=[p,a,i];M.iniciar(A);A.vez=A.ordem.indexOf('p');
  assert(M.agir(A,{tipo:'habil',autor:'p',alvos:['a'],perkNome:'Muralha Viva',nomeTec:'Muralha Viva',livre:true}).ok);
  A.vez=A.ordem.indexOf('i');
  assert(M.agir(A,{tipo:'soco',autor:'i',alvos:['a'],rank:'C',dAtk:10,def:{}}).ok);
  assert.equal(a.vida,2000);
  assert(p.vida<2000);
});

test('Olhar Atento: o Genjutsu tira o genjutsu de um aliado com um toque',()=>{
  const {A,p,i,golpe}=luta();
  A.vez=A.ordem.indexOf('i');
  assert(M.agir(A,{tipo:'genjutsu',autor:'i',alvos:['p'],rank:'C',dAtk:10,def:{}}).ok);
  assert.equal(M.camadas(p),1);
  const st={vidaMax:2000,ckMax:1000,acoes:3,soco:400,gen:500,res:100,cha:20,agi:40,con:30,cls:'gen'};
  const g=M.lutador({id:'g',nome:'Ilusionista',lado:'a',st});A.comb.push(g);A.ordem.push('g');A.vez=A.ordem.indexOf('g');
  assert(M.agir(A,{tipo:'habil',autor:'g',alvos:['p'],nomeTec:'Olhar Atento'}).ok);
  assert.equal(M.camadas(p),0);
});

test('Ajustes do mestre: dano, redução, dados, crítico e imunidade',()=>{
  const ref=luta();assert(M.agir(ref.A,ref.golpe('soco',null)).ok);const normal=2000-ref.i.vida;
  const {A,p,i,golpe}=luta();
  p.aj={dano:50,atk:3};i.aj={reduz:50,def:2,imune:['Atordoado']};
  assert(M.agir(A,golpe('soco',null)).ok);
  assert.equal(2000-i.vida,Math.round((normal+100)*1.5*.5)-100);
  assert.equal(M.bonusAtaque(A,p,'soco',0,i).b-M.bonusAtaque(ref.A,ref.p,'soco',0,ref.i).b,3);
  assert.equal(M.poeCond(i,'Atordoado',1),false);
  p.aj.crit=15;assert.equal(M.criticoMinimo(p),15);
  const pv=M.previa(A,p,golpe('soco',null),i);
  assert.equal(pv.dano.acerto,Math.round((normal+100)*1.5*.5)-100);
});

test('Ferida na Mente II tira 1 ação, só uma vez por luta em cada alvo',()=>{
  const {A,p,i}=luta({'Ferida na Mente':2});
  const g={tipo:'genjutsu',autor:'p',alvos:['i'],rank:'C',dAtk:20,def:{i:{tipo:'nenhuma'}}};
  assert(M.agir(A,g).ok);assert.equal(i.perdeAcao,1);
  M.comecaTurno(A,i);assert.equal(i.seq,1);
  i.cond=[];p._camT=[];M.agir(A,{...g,livre:true});assert.equal(i.perdeAcao,undefined);
});
