import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const fonte=['data','criacao-regras','linhagem-regras','motor','conta-combate']
  .map(n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8')).join('\n');
const {M} = runInNewContext(fonte+'\n;({M:MOTOR})');
function caso(perks={},perksAlvo={},cls='iya'){
  const st={vidaMax:2000,ckMax:5000,acoes:5,soco:400,arma:400,jut:600,cura:600,res:0,agi:40,con:30};
  const A=M.novaArena('Teste'),p=M.lutador({id:'p',nome:'Médico',lado:'a',st:{...st,cls,perks}}),
    i=M.lutador({id:'i',nome:'Rival',lado:'i',st:{...st,perks:perksAlvo}}),
    a=M.lutador({id:'a',nome:'Aliado',lado:'a',st:{...st,perks:{}}}),
    b=M.lutador({id:'b',nome:'Outro',lado:'a',st:{...st,perks:{}}});
  A.comb=[p,i,a,b]; M.iniciar(A);A.vez=A.ordem.indexOf('p');
  const cura=(alvos,extra={})=>M.agir(A,{tipo:'cura',autor:'p',alvos,rank:'C',...extra});
  return {A,p,i,a,b,cura};
}
test('Ferimento marca o pior ponto da vida e só sobe',()=>{
  const {a}=caso();
  assert.equal(a.ferida,0);
  M.descontaDano(a,600);assert.equal(a.ferida,1);           /* 70% → Leve */
  M.descontaDano(a,600);assert.equal(a.ferida,2);           /* 40% → Médio */
  M.recuperaVida(a,2000);assert.equal(a.ferida,2);          /* curar não apaga */
  M.descontaDano(a,1600);assert.equal(a.ferida,3);          /* 20% → Grave */
});
test('Cura rende pelo ferimento e respeita o teto do Grave',()=>{
  const {a,cura}=caso({},{},'nin');
  M.descontaDano(a,1100);                                    /* 900 (45%) Médio ×0,9 */
  assert(cura(['a']).ok);assert.equal(a.vida,900+540);
  M.descontaDano(a,a.vida-300);                              /* 300 (15%) Grave ×0,8 */
  assert(cura(['a']).ok);assert.equal(a.vida,300+480);
  for(let k=0;k<4;k++)cura(['a']);assert.equal(a.vida,1800); /* teto 90% */
});
test('Mortal: quem caiu não passa de 70% até o fim da luta',()=>{
  const {A,a,cura}=caso({},{},'nin');
  M.descontaDano(a,2000);M.zerou(A,a,()=>{});assert.equal(a.ferida,4);
  a.caido=false;delete a.queda;a.vida=100;
  cura(['a']);assert.equal(a.vida,100+450);
  for(let k=0;k<5;k++)cura(['a']);
  assert.equal(a.vida,1400);
});
test('A cura do Iyashino conta 1 grau de ferimento a menos',()=>{
  const {a,cura}=caso();
  M.descontaDano(a,1700);                                    /* Grave → cura como Médio: ×0,9 e sem teto */
  cura(['a']);assert.equal(a.vida,300+540);
});
test('Sangrando e Envenenado cortam a cura e multiplicam com o ferimento, com piso de 50%',()=>{
  const {a,cura}=caso({},{},'nin');
  M.descontaDano(a,600);M.poeCond(a,'Sangrando',3);          /* Leve + Sangrando ×0,8 */
  cura(['a']);assert.equal(a.vida,1400+480);
  M.descontaDano(a,a.vida-900);M.poeCond(a,'Envenenado',3);  /* Médio ×0,9 · 0,8 · 0,65 = 0,468 → piso 0,5 */
  cura(['a']);assert.equal(a.vida,900+300);
  assert.equal(M.modCura(a).m,.5);
});
test('Sangue Grosso III não pega Sangrando, então não sofre o corte',()=>{
  const {a}=caso();a.st.perks={'Sangue Grosso':3};
  assert.equal(M.poeCond(a,'Sangrando',3),false);assert.equal(M.modCura(a).m,1);
});
test('Cura de jutsu é em 1 alvo por ação',()=>{
  const {a,b,cura}=caso();M.descontaDano(a,500);M.descontaDano(b,500);
  const r=cura(['a','b']);assert.equal(r.ok,false);assert.match(r.erro,/1 alvo/);
  assert.equal(a.vida,1500);
});
test('A prévia da cura bate com a cura aplicada (Juramento incluído)',()=>{
  const {A,p,a,cura}=caso();
  M.descontaDano(a,1300);M.poeCond(a,'Sangrando',3);
  const pv=M.previaCura(p,a,'C');cura(['a']);assert.equal(a.vida,700+pv.v);
  M.descontaDano(p,1000);const pp=M.previaCura(p,p,'C');const antes=p.vida;cura(['p']);assert.equal(p.vida-antes,pp.v);
  assert.equal(pp.base,450);
});
test('Mão Dupla repete a última cura em outro aliado, com o nível',()=>{
  const {A,p,a,b,cura}=caso({'Mão Dupla':2});
  M.descontaDano(a,600);M.descontaDano(b,600);
  assert.match(M.agir(A,{tipo:'habil',autor:'p',perkNome:'Mão Dupla',nomeTec:'Mão Dupla',alvos:['b'],livre:true}).erro||'',/cure alguém/);
  cura(['a']);
  assert.match(M.agir(A,{tipo:'habil',autor:'p',perkNome:'Mão Dupla',nomeTec:'Mão Dupla',alvos:['a'],livre:true}).erro||'',/outro alvo/);
  assert(M.agir(A,{tipo:'habil',autor:'p',perkNome:'Mão Dupla',nomeTec:'Mão Dupla',alvos:['b'],livre:true}).ok);
  assert.equal(b.vida,1400+450);
  assert.equal(M.agir(A,{tipo:'habil',autor:'p',perkNome:'Mão Dupla',nomeTec:'Mão Dupla',alvos:['b'],livre:true}).ok,false); /* 1x por luta no II */
});
test('Cirurgião de Campo ignora graus de ferimento e no III trata o ferimento 1x',()=>{
  const {a,cura}=caso({'Cirurgião de Campo':1},{},'nin');
  M.descontaDano(a,1700);                                    /* 15% Grave → trata como Médio: ×0,9, teto 100% */
  cura(['a']);assert.equal(a.vida,300+540);
  const c3=caso({'Cirurgião de Campo':3},{},'nin');
  M.descontaDano(c3.a,1700);c3.cura(['a']);assert.equal(c3.a.ferida,1);assert.equal(c3.a.vida,900);
  M.descontaDano(c3.a,500);assert.equal(c3.a.ferida,3);      /* pode piorar de novo */
});
test('Anatomia Shinobi e Olho Analítico: alvo analisado baixa o crítico e dá bônus ao lado',()=>{
  const {A,p,i,a}=caso({'Anatomia Shinobi':3,'Olho Analítico':3});
  assert.equal(M.criticoMinimo(p,false,i),20);
  assert(M.agir(A,{tipo:'habil',autor:'p',perkNome:'Olho Analítico',nomeTec:'Olho Analítico',alvos:['i'],livre:true}).ok);
  assert.equal(M.criticoMinimo(p,false,i),18);
  assert(M.bonusAtaque(A,a,'soco',0,i,{}).nota.includes('+1 Olho Analítico'));
  const f=M.fatorDano(A,p,i,i,{tipo:'soco'},{tipo:'soco',fis:true,crit:true});
  assert.equal(f.f,1.2*2);
});
