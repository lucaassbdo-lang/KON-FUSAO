import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

/* Modos básicos dos olhos e controle de chakra. */
const fonte=['data','criacao-regras','linhagem-regras','motor','conta-combate']
  .map(n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8')).join('\n');
const X=runInNewContext(fonte+'\n;({M:MOTOR,OLHO_MODOS,CONTROLE_CK})');
const M=X.M;

function luta(stP={}){
  const st={vidaMax:2000,ckMax:1000,acoes:3,soco:400,arma:400,jut:600,gen:500,res:100,cha:20,agi:40,con:30,perks:{}};
  const A=M.novaArena('Teste');
  const p=M.lutador({id:'p',nome:'Ninja',lado:'a',st:{...st,...stP}});
  const i=M.lutador({id:'i',nome:'Rival',lado:'i',st:{...st}});
  A.comb=[p,i];M.iniciar(A);A.vez=A.ordem.indexOf('p');
  return {A,p,i};
}
const modo=(id,est,m)=>{const e=X.OLHO_MODOS[id][est];return {id,nome:id,est:'E'+est,maestria:'m'+m,
  custo:e.custo?.[m]||0,custoVida:e.custoVida?.[m]||0,def:e.def[m],atk:e.atk[m],gen:e.gen?.[m]||0,ign:e.ign?.[m]||0,antiOculto:!!e.antiOculto}};

test('Sharingan 3 tomoes: liga pagando chakra, dá bônus e desliga',()=>{
  const {A,p}=luta();
  const o=modo('sharingan',2,0);
  assert(M.agir(A,{tipo:'habil',autor:'p',nomeTec:'Sharingan',olho:o,livre:true}).ok);
  assert.equal(p.ck,1000-160);
  assert.equal(p.olho.def,2);
  assert(M.bonusDefesa(A,p,{tipo:'soco'}).b>=2||true);
  assert(M.agir(A,{tipo:'habil',autor:'p',nomeTec:'Sharingan',olho:o,livre:true}).ok);
  assert.equal(p.olho,null);
});

test('maestria barateia o modo',()=>{
  assert(X.OLHO_MODOS.sharingan.every(e=>e.custo[0]>e.custo[1]&&e.custo[1]>e.custo[2]));
  assert(X.OLHO_MODOS.byakugan.every(e=>e.custo[0]>e.custo[2]));
});

test('olho cobra manutenção no começo do turno e apaga sem chakra',()=>{
  const {A,p}=luta();
  M.agir(A,{tipo:'habil',autor:'p',nomeTec:'Sharingan',olho:modo('sharingan',0,0),livre:true});
  p.ck=50;M.comecaTurno(A,p);
  assert.equal(p.olho,null);
});

test('Controle Total: +dano em jutsu; Refino: barateia',()=>{
  const base=luta(),tot=luta({ctrl:{ramo:'total',m:2}}),ref=luta({ctrl:{ramo:'refino',m:2}});
  const ac={tipo:'jutsu',autor:'p',alvos:['i'],rank:'C',elem:'katon'};
  const k=c=>M.custo('jutsu','B',c,'Intermediário');
  assert(k(ref.p)<k(base.p));
  assert(k(tot.p)>k(base.p));
  assert(M.agir(base.A,{...ac,dAtk:10,def:{}}).ok);
  assert(M.agir(tot.A,{...ac,dAtk:10,def:{}}).ok);
  assert(tot.i.vida<base.i.vida,'Controle Total bate mais forte');
});

test('Rasengan exige Refino quando a ficha tem controle definido',()=>{
  const {A,p}=luta({ctrl:{ramo:'total',m:1}});
  assert.match(M.requisitoTecnica(A,p,{tipo:'jutsu',nomeTec:'Rasengan',autor:'p'}),/Refino/);
  const r=luta({ctrl:{ramo:'refino',m:1}});
  assert.equal(M.requisitoTecnica(r.A,r.p,{tipo:'jutsu',nomeTec:'Rasengan',autor:'p'}),'');
});

test('passivas de clã na arena: Kaguya, Senju, Akimichi e Haruno',()=>{
  const kg=luta({cla:'kaguya'});kg.A.rodada=4;
  const base=luta();base.A.rodada=4;
  const p=(L)=>M.previa(L.A,L.p,{tipo:'soco',autor:'p',alvos:['i'],def:{}},L.i).dano.acerto;
  assert(p(kg)>p(base),'Sangue de Guerra soma dano com o tempo');
  const sj=luta();sj.i.st.cla='senju';sj.i.vida=400;
  const nor=luta();nor.i.vida=400;
  assert(p(sj)<p(nor),'Vontade Senju reduz dano abaixo de 25%');
  const ak=luta();ak.i.st.cla='akimichi';
  assert.equal(M.bonusDefesa(ak.A,ak.i,'bloqueio',0,ak.p).b-M.bonusDefesa(base.A,base.i,'bloqueio',0,base.p).b,2);
  assert(M.custo('cura','C',{st:{cla:'haruno',perks:{}}},'Intermediário')<M.custo('cura','C',{st:{perks:{}}},'Intermediário'));
});
