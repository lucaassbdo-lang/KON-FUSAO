import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
/* Varredura: a prévia da arena (o número que o jogador vê antes de agir) tem que bater
   com o que o agir() faz de verdade na vida do alvo e no chakra de quem ataca. */
const fonte=['data','criacao-regras','linhagem-regras','motor','conta-combate']
  .map(n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8')).join('\n');
const {M,PK,api,def}=runInNewContext(fonte+'\n;({M:MOTOR,PK,api:contaApiCombate,def:defesaApiCombate})');
let semente=7;const rnd=()=>{semente=(semente*1103515245+12345)%2147483648;return semente/2147483648};
const pega=L=>L[Math.floor(rnd()*L.length)];
const NOMES=PK.map(p=>p[1]);
function caso(perks,cls){
  const st={vidaMax:5000,ckMax:3000,acoes:5,soco:400,arma:380,jut:600,gen:500,cura:450,res:120,agi:40,con:30,tai:40,nin:40,cls,perks};
  const A=M.novaArena('V'),p=M.lutador({id:'p',nome:'P',lado:'a',st}),
    i=M.lutador({id:'i',nome:'I',lado:'i',st:{...st,perks:{}}});
  A.comb=[p,i];M.iniciar(A);while(M.daVez(A)?.id!=='p')M.proximo(A);
  return {A,p,i};
}
test('prévia da arena = dano e chakra de verdade (varredura com perks aleatórios)',()=>{
  const erros=[],falhou={};let feitos=0,comDano=0;
  for(let n=0;n<600;n++){
    const perks={};for(let k=0;k<3;k++)perks[pega(NOMES)]=1+Math.floor(rnd()*3);
    const cls=pega(['tai','nin','gen','ken','med','kug']);
    const tipo=pega(['soco','arma','jutsu','genjutsu']),rank=pega(['D','C','B','A','S']);
    const {A,p,i}=caso(perks,cls);
    const modo=pega(['acerto','acerto','crit','bloq','critBloq']);
    const acao={tipo,nomeTec:'',autor:'p',alvos:['i'],rank,dAtk:modo.startsWith('crit')?20:12};
    if(modo.endsWith('loq')||modo==='bloq')acao.def={i:{tipo:'bloqueio',d:modo==='bloq'?3:3}};
    let pv;try{pv=M.previa(A,p,acao,i)}catch(e){erros.push('previa quebrou: '+e.message+' '+JSON.stringify(perks));continue}
    const v0=i.vida,c0=p.ck;const r=M.agir(A,acao);
    if(!r.ok){falhou[r.erro]=(falhou[r.erro]||0)+1;continue}feitos++;
    const perdeu=v0-i.vida,gastou=c0-p.ck;
    const esperado=pv.dano?.[modo];if(esperado==null)erros.push('prévia sem dano: '+tipo);else if(perdeu>0)comDano++;
    if(esperado!=null&&Math.abs(esperado-perdeu)>1)erros.push(`${modo} ${tipo} ${rank} ${cls} ${JSON.stringify(perks)}: prévia ${esperado}, tirou ${perdeu}`);
    if(['jutsu','genjutsu'].includes(tipo)&&pv.custo!=null&&pv.custo!==gastou&&!r.vidaCusto)erros.push(`custo ${tipo} ${rank} ${JSON.stringify(perks)}: prévia ${pv.custo}, gastou ${gastou}`);
  }
  if(process.env.VER)console.log('comparados',feitos,'com dano',comDano,falhou);
  assert.ok(comDano>300,'poucas ações comparadas: '+feitos);
  assert.deepEqual(erros.slice(0,15),[]);
});
test('simulador da calculadora: ordem da conta e defesa',()=>{
  const g=api({base:1000,bonus:20,resistencia:100}).acertos[0];
  assert.equal(g.bruto,1200);assert.equal(g.total,1100);
  const c=api({base:1000,critico:true,multCritico:2,resistencia:100}).acertos[0];
  assert.equal(c.total,1900);
  assert.equal(def(500,{resistencia:120}).total,380);
  assert.equal(def(500,{resistencia:120,defendendo:true,multDefesa:2}).total,260);
  assert.equal(def(50,{resistencia:120}).total,0);
});
test('custo mostrado na ficha (bruto/descontado/adicionado) = custo cobrado, e a cura prevista = cura feita',()=>{
  const erros=[];let curas=0;
  for(let n=0;n<500;n++){
    const perks={};for(let k=0;k<3;k++)perks[pega(NOMES)]=1+Math.floor(rnd()*3);
    const cls=pega(['tai','nin','gen','ken','med','iya','kug']),cla=pega(['haruno','uchiha','nara','senju','']);
    const {A,p,i}=caso(perks,cls);p.st.cla=cla;p.st.assin=Math.floor(rnd()*3);
    for(const tipo of ['jutsu','genjutsu','cura','tecnica'])for(const r of ['D','C','B','A','S']){
      const d=M.custoDetalhe(tipo,r,p),c=M.custo(tipo,r,p);
      if(d.final!==c)erros.push(`${tipo} ${r} ${cls}/${cla} ${JSON.stringify(perks)}: detalhe ${d.final}, custo ${c}`);
      if(d.bruto-d.descontado+d.adicionado!==d.final)erros.push(`soma não fecha ${tipo} ${r}: ${d.bruto}-${d.descontado}+${d.adicionado}≠${d.final}`);
      for(const [,v] of d.passos)if(!Number.isInteger(v))erros.push('número quebrado no custo '+v);
    }
    /* cura: ferido, depois cura com a ação */
    i.vida=i.st.vidaMax;const alvo=pega([p,p]);M.descontaDano(alvo,2500,i);
    const rank=pega(['D','C','B']),pv=M.previaCura(p,alvo,rank).v,v0=alvo.vida;
    while(M.daVez(A)?.id!=='p')M.proximo(A);
    const r=M.agir(A,{tipo:'cura',autor:'p',alvos:[alvo.id],rank,dAtk:12,nomeTec:''});
    if(r.ok&&alvo.vida>v0)curas++;
    if(r.ok&&Math.abs((alvo.vida-v0)-pv)>1)erros.push(`cura ${rank} ${cls} ${JSON.stringify(perks)}: prévia ${pv}, curou ${alvo.vida-v0}`);
  }
  assert.ok(curas>200,'poucas curas testadas: '+curas);
  assert.deepEqual([...new Set(erros)].slice(0,15),[]);
});
