import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

/* O estágio V (+150%) leva o teto junto; fora dele o teto é DANO_TETO. */
/* Travas de escala: se alguém subir um número em data.js e o empilhamento passar do limite, isto falha. */
const fonte=['data','criacao-regras','linhagem-regras','motor','conta-combate']
  .map(n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8')).join('\n');
const X=runInNewContext(fonte+'\n;({M:MOTOR,DANO_TETO,DOT,ESTAGIOS:MOTOR.ESTAGIOS})');
const M=X.M;

function arena(stA={},stI={}){
  const st={vidaMax:10000,ckMax:5000,acoes:2,soco:1000,arma:1000,jut:1000,gen:1000,res:0,cha:50,agi:100,con:50,tai:100,perks:{}};
  const A=M.novaArena('t');
  const p=M.lutador({id:'p',nome:'P',lado:'a',st:{...st,...stA}}),i=M.lutador({id:'i',nome:'I',lado:'i',st:{...st,...stI}});
  A.comb=[p,i];M.iniciar(A);A.rodada=10;return {A,p,i};
}

test('bônus de dano empilhados nunca passam do teto',()=>{
  for(const [cls,tipo,extra] of [['tai','soco',{}],['ken','arma',{estilo:'pesado'}],['nin','jutsu',{elem:'fuuton'}]]){
    const {A,p,i}=arena({cls,cla:'kaguya',assin:2,perks:{'Fúria da Juventude':3,'Golpe Executor':3,'Dança das Lâminas':3},ctrl:{ramo:'total',m:2}});
    p.impeto=20;p.modo={est:Object.keys(X.ESTAGIOS).pop(),t:3};p.sobrecarga=50;p.vidaPerdidaInimigos=9900;
    p.efeitos=[{n:'apoio',dano:50,t:2}];i.vida=500;
    const {f}=M.fatorDano(A,p,i,i,{tipo,...extra},{tipo,fis:['soco','arma','tecnica'].includes(tipo),crit:false,raspao:false,carga:tipo==='jutsu'?50:0});
    assert(f<=1+Math.max(X.DANO_TETO,X.ESTAGIOS.V[0])+1e-9,`${cls}: fator ${f} passou do teto`);
  }
});

test('crítico e Jutsu Supremo ficam fora do teto, mas com limite conhecido',()=>{
  const {A,p,i}=arena({cls:'nin',ctrl:{ramo:'total',m:2}});p.supremo=3;
  const {f}=M.fatorDano(A,p,i,i,{tipo:'jutsu'},{tipo:'jutsu',fis:false,crit:true});
  assert(f<=(1+X.DANO_TETO)*3*1.5+1e-9);
});

test('dano por turno em % da vida para no teto e vale metade contra chefe',()=>{
  const conds=[{n:'Sangrando',t:3,inimigo:true},{n:'Queimado (Katon)',t:3,inimigo:true},{n:'Envenenado',t:3,inimigo:true},{n:'Em genjutsu',t:3,dor:.08,c:1,inimigo:true}];
  const {A,i}=arena();i.cond=conds.map(k=>({...k}));const v0=i.vida;M.comecaTurno(A,i);
  assert(v0-i.vida<=Math.ceil(i.st.vidaMax*X.DOT.teto));
  const B=arena({}, {}).i;B.chefe=true;B.cond=conds.map(k=>({...k}));const b0=B.vida;M.comecaTurno(A,B);
  assert(b0-B.vida<=Math.ceil(B.st.vidaMax*X.DOT.teto*X.DOT.chefe));
});

test('penalidade de genjutsu cresce devagar (−2, −3, −4, −5)',()=>{
  assert.deepEqual([1,2,3,4].map(M.penalCamadas),[2,3,4,5]);
});
