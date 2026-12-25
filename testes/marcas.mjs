import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
import {criar as criarArena} from '../netlify/functions/arena.mjs';import {criar as criarDados} from '../netlify/functions/dados.mjs';
import {mascaraArena} from '../netlify/lib/arena-mascara.mjs';import {hashChave} from '../netlify/lib/mestre.mjs';
/* a marca destes testes é inventada: nenhuma marca da campanha entra no repositório */
const src=['data','elementos-dados','criacao-regras','linhagem-regras','balanco-dados','arena-limpa','marcas','motor'].map(n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8')).join('\n');
const X=runInNewContext(src+'\n;({M:MOTOR,MARCA,limpaEstigma,limpaArena,estigmaPublico})');const {M,MARCA}=X;
const MOLDE={id:'teste',nome:'Selo de Teste',passiva:{nome:'Passiva de teste',dado:2,bonus:2,em:'ambos'},rec:{nome:'Eco',max:8,ferida:1,queda:2,expira:2},
  seg:{nome:'Etapa de teste',limiar:6,gasto:6,dura:3,dano:20,vida:5,exausto:1,porLuta:1,corta:['Atordoado','Chakra bloqueado']},vis:{on:false,nome:'Tremor',txt:'O ar treme.',txt2:'O chão racha.'}};
const mexe=(o,p)=>{const r=JSON.parse(JSON.stringify(o));for(const [k,v] of Object.entries(p)){const [a,b]=k.split('.');if(b)r[a][b]=v;else r[a]=v}return r};
const st={vidaMax:1000,ckMax:1000,acoes:3,soco:100,arma:100,jut:100,gen:100,res:0,agi:10,con:10,nivel:12,cls:'',cla:'',perks:{}};
function mesa(p={},poe=true){
  const A=M.novaArena('t');A.comb=[['p','Portador','i'],['x','Alvo','a'],['y','Outro','a']].map(([id,nome,lado])=>M.lutador({id,nome,lado,nv:12,st:{...st,perks:{}}}));
  A.ini='i';M.iniciar(A);const [c,x,y]=A.comb;if(poe)assert.equal(MARCA.aplica(A,c,mexe(MOLDE,p)),'');return {A,c,x,y};
}
const at=(A,c,x)=>M.bonusAtaque(A,c,'soco',0,x,{previa:true}).b,df=(A,c,x)=>M.bonusDefesa(A,c,'esquiva',0,x,{previa:true,tipoAtaque:'soco'}).b;
const volta=(A)=>{do M.proximo(A);while(A.ordem[A.vez]!=='p')};

test('sem marca o dado é d20, e com marca sem recurso também',()=>{
  const {A,c,x}=mesa({},false),b=at(A,c,x),d=df(A,c,x);assert.equal(M.dadoDe(c,'atk'),20);
  MARCA.aplica(A,c,MOLDE);assert.equal(M.dadoDe(c,'atk'),20);assert.equal(at(A,c,x),b);assert.equal(df(A,c,x),d);
});
test('dado máximo sozinho: d22, sem mexer no bônus',()=>{
  const {A,c,x}=mesa({'passiva.bonus':0}),b=at(A,c,x),d=df(A,c,x);MARCA.soma(A,c,1,'t');
  assert.equal(M.dadoDe(c,'atk'),22);assert.equal(M.dadoDe(c,'def'),22);assert.equal(at(A,c,x),b);assert.equal(df(A,c,x),d);
  const vistos=new Set();for(let i=0;i<4000;i++)vistos.add(M.rolaDado(c,'atk'));assert.equal(Math.min(...vistos),1);assert.equal(Math.max(...vistos),22);assert.equal(vistos.size,22);
  assert.ok(M.agir(A,{autor:'p',tipo:'soco',alvos:['x'],dAtk:22}).ok);assert.match(A.log.map(l=>l.t).join('\n'),/d22=22/);
});
test('bônus sozinho: +2 com d20, e o 22 digitado vira 20',()=>{
  const {A,c,x}=mesa({'passiva.dado':0}),b=at(A,c,x),d=df(A,c,x);MARCA.soma(A,c,1,'t');
  assert.equal(M.dadoDe(c,'atk'),20);assert.equal(at(A,c,x),b+2);assert.equal(df(A,c,x),d+2);
  M.agir(A,{autor:'p',tipo:'soco',alvos:['x'],dAtk:22});assert.match(A.log.map(l=>l.t).join('\n'),/d20=20/);
});
test('só ataque ou só defesa mexe só naquele dado',()=>{
  const {A,c,x}=mesa({'passiva.em':'atk'}),b=at(A,c,x),d=df(A,c,x);MARCA.soma(A,c,1,'t');
  assert.equal(M.dadoDe(c,'atk'),22);assert.equal(M.dadoDe(c,'def'),20);assert.equal(at(A,c,x),b+2);assert.equal(df(A,c,x),d);
});
test('o crítico acompanha o dado maior e a prévia conta os 22 lados',()=>{
  const {A,c,x}=mesa();assert.equal(M.criticoMinimo(c),20);MARCA.soma(A,c,1,'t');assert.equal(M.criticoMinimo(c),22);
  const p=M.previa(A,c,{autor:'p',tipo:'soco',alvos:['x']},x);assert.equal(p.critMin,22);assert.equal(p.pr.erro,5); /* 1 em 22 */
  c.aj={crit:18};assert.equal(M.criticoMinimo(c),20);
});
test('sem acúmulo: 1 ou o máximo de recurso dá o mesmo número, e pôr a marca de novo não soma',()=>{
  const {A,c,x}=mesa();MARCA.soma(A,c,1,'t');const b=at(A,c,x);MARCA.soma(A,c,99,'t');
  assert.equal(c.estigma.h,8,'para no máximo');assert.equal(at(A,c,x),b);assert.equal(M.dadoDe(c,'atk'),22);
  MARCA.aplica(A,c,MOLDE);assert.equal(c.estigma.h,0,'recomeça do zero');MARCA.soma(A,c,1,'t');assert.equal(at(A,c,x),b);
});
test('cada ferimento de cada pessoa conta uma vez, mesmo curando e olhando de novo',()=>{
  const {A,c,x,y}=mesa();x.vida=700;M.marcaFerida(x);M.agir(A,{autor:'p',tipo:'soco',alvos:['y'],dAtk:1});
  assert.equal(c.estigma.h,1,'Leve vale 1');M.proximo(A);M.proximo(A);assert.equal(c.estigma.h,1,'olhar de novo não conta');
  x.vida=1000;x.ferida=0;M.proximo(A);x.vida=700;M.marcaFerida(x);M.proximo(A);assert.equal(c.estigma.h,1,'curar e ferir igual não conta');
  y.vida=0;M.zerou(A,y,()=>{});M.proximo(A);assert.equal(c.estigma.h,3,'queda vale 2 e não soma os graus');
  M.levanta(A,y);M.proximo(A);y.vida=0;y.caido=false;M.zerou(A,y,()=>{});M.proximo(A);assert.equal(c.estigma.h,3,'a segunda queda da mesma pessoa não conta');
});
test('ferida de antes da marca e dor do próprio portador não contam',()=>{
  const {A,c,x}=mesa({},false);x.vida=200;M.marcaFerida(x);MARCA.aplica(A,c,MOLDE);c.vida=300;M.marcaFerida(c);M.proximo(A);assert.equal(c.estigma.h,0);
});
test('expiração: some depois de 2 turnos do dono sem nada novo',()=>{
  const {A,c}=mesa();MARCA.soma(A,c,3,'t');volta(A);assert.equal(c.estigma.h,3,'o turno em que ganhou não esfria');
  volta(A);assert.equal(c.estigma.h,3);volta(A);assert.equal(c.estigma.h,0);assert.equal(M.dadoDe(c,'atk'),20);
});
test('estreia travada: com recurso cheio não liga até o mestre autorizar',()=>{
  const {A,c}=mesa();MARCA.soma(A,c,8,'t');assert.match(M.marcaEspecial(A,c,'liga'),/travada/);assert.equal(c.estigma.t,0);assert.equal(c.estigma.h,8,'não gasta nada');assert.equal(c.seq,0);
  c.estigma.estreia=true;assert.equal(M.marcaEspecial(A,c,'liga'),'');assert.equal(c.estigma.t,3);assert.equal(c.estigma.h,2);assert.equal(c.seq,1);
  assert.match(M.marcaEspecial(A,c,'liga'),/já está ligada/);
});
test('só "sim" de verdade autoriza, e molde do Cofre nunca chega autorizado por engano',()=>{
  for(const v of ['false','true',1,null])assert.equal(X.limpaEstigma({...MOLDE,estreia:v}).estreia,false);
});
test('segunda etapa: não soma com a passiva, cobra por turno, dura 3 turnos e deixa Exausto',()=>{
  const {A,c,x,y}=mesa({estreia:true});MARCA.soma(A,c,8,'t');const b=at(A,c,x),d0=M.fatorDano(A,c,x,x,{tipo:'soco',alvos:['x']},{tipo:'soco',fis:true}).f;
  assert.equal(M.marcaEspecial(A,c,'liga'),'');assert.equal(M.dadoDe(c,'atk'),22);
  const d1=M.fatorDano(A,c,x,x,{tipo:'soco',alvos:['x']},{tipo:'soco',fis:true}).f;assert.ok(Math.abs(d1-d0-.2)<1e-9,'+20% de dano');c.seq=0;/* sem a penalidade de sequência da ação que ligou */assert.equal(at(A,c,x),b,'mesmo bônus: a etapa troca a passiva, não soma');
  y.vida=0;M.zerou(A,y,()=>{});const h=c.estigma.h;volta(A);assert.equal(c.estigma.h,h,'ligada não acumula');assert.equal(c.vida,950);
  volta(A);assert.equal(c.vida,900);assert.equal(c.estigma.t,1);M.proximo(A);assert.equal(c.estigma.t,0);assert.equal(c.estigma.h,0);assert.ok(M.temC(c,'Exausto'));assert.equal(M.dadoDe(c,'atk'),20);
  MARCA.soma(A,c,8,'t');volta(A);assert.match(M.marcaEspecial(A,c,'liga'),/já foi usada/);
});
test('interrupção: condição que corta desliga na hora, e o preço nunca derruba',()=>{
  const a=mesa({estreia:true});MARCA.soma(a.A,a.c,6,'t');M.marcaEspecial(a.A,a.c,'liga');M.poeCond(a.c,'Chakra bloqueado',1);M.proximo(a.A);assert.equal(a.c.estigma.t,0);
  const b=mesa({estreia:true});MARCA.soma(b.A,b.c,6,'t');M.marcaEspecial(b.A,b.c,'liga');b.c.vida=50;volta(b.A);assert.equal(b.c.vida,50);assert.equal(b.c.caido,false);assert.equal(b.c.estigma.t,0);
});
test('salvar e abrir de novo mantém contador, duração e o que já contou',()=>{
  const {A,c}=mesa({estreia:true});MARCA.soma(A,c,7,'t');M.marcaEspecial(A,c,'liga');const B=X.limpaArena(JSON.parse(JSON.stringify(A)));
  assert.deepEqual(JSON.parse(JSON.stringify(B.comb[0].estigma)),JSON.parse(JSON.stringify(c.estigma)));
});
const SEGREDOS=['Selo de Teste','Passiva de teste','Etapa de teste','Eco','limiar','"viu"','Só mestre','estreia'];
class Memoria{map=new Map();etag=0;async get(k){return this.map.get(k)?.data??null}async set(k,v){return this.setJSON(k,v)}async delete(k){this.map.delete(k)}async getMetadata(k){return this.map.get(k)}
  async getWithMetadata(k){return structuredClone(this.map.get(k)??null)}async setJSON(k,data,o={}){this.map.set(k,{data:structuredClone(data),etag:String(++this.etag),metadata:o.metadata});return {modified:true}}}
test('o player não recebe nada da definição: nem na arena, nem no registro',async()=>{
  const {A,c}=mesa({estreia:true});MARCA.soma(A,c,7,'t');M.agir(A,{autor:'p',tipo:'soco',alvos:['x'],dAtk:15});M.marcaEspecial(A,c,'liga');
  const store=new Memoria(),arena=criarArena(()=>store),token='token-do-mestre-1234';await store.setJSON('mestre:aparelhos',[{h:hashChave(token)}]);await store.setJSON('arena',{s:JSON.stringify(A),rev:1});
  const pega=async t=>(await (await arena(new Request('https://kon.test/api/arena',{headers:t?{authorization:'Bearer '+t}:{}}))).json()).s;
  const pl=await pega();for(const s of SEGREDOS)assert.ok(!pl.includes(s),'vazou '+s);assert.ok(!pl.includes('Tremor'),'nome da mesa sem liberar');assert.equal(JSON.parse(pl).comb[0].estigma,undefined);
  assert.ok((await pega(token)).includes('Selo de Teste'),'o mestre recebe a marca');
  c.estigma.vis.on=true;const s2=mascaraArena(JSON.stringify(A));for(const s of SEGREDOS)assert.ok(!s2.includes(s),'vazou liberado '+s);
  assert.deepEqual(JSON.parse(s2).comb[0].estigma,{pub:true,nome:'Tremor',txt:'O chão racha.'});
  /* o player remonta a luta com o que recebeu sem quebrar */
  const B=X.limpaArena(JSON.parse(s2));assert.equal(M.dadoDe(B.comb[0],'atk'),20);assert.ok(M.previa(B,B.comb[1],{autor:'x',tipo:'soco',alvos:['p']},B.comb[0]));
});
test('as marcas do Cofre ficam no servidor',async()=>{
  const store=new Memoria(),dados=criarDados(()=>store),token='token-do-mestre-1234';await store.setJSON('mestre:aparelhos',[{h:hashChave(token)}]);
  await store.setJSON('dados:arquivos',{v:{itens:[{id:'marca-teste',pasta:'not',nome:'Selo de Teste',ver:'oculto',texto:'',segredo:'regra'}],marcas:{teste:{id:'teste',nome:'Selo de Teste',regra:MOLDE}}},em:1});
  for(const q of ['arquivos','tudo']){const f=t=>dados(new Request('https://kon.test/api/dados?k='+q,{headers:t?{authorization:'Bearer '+t}:{}})).then(r=>r.text());assert.ok(!(await f()).includes('Selo de Teste'),q);assert.ok((await f(token)).includes('Selo de Teste'),q)}
});
test('o código do site não traz nome de marca nem de facção da campanha',()=>{
  /* palavras guardadas embaralhadas de propósito */
  const L=['Y2hhb3M=','dGVybXVyZQ==','eXV1bWE=','a2F6dWtp'].map(x=>atob(x));
  for(const n of ['data','elementos-dados','elementos','revisao-v6','banco','marcas','marcas-ui','motor','arena-limpa','criacao-regras']){const t=readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8').toLowerCase();for(const p of L)assert.ok(!new RegExp("\\b"+p+"\\b").test(t),n)}
});
