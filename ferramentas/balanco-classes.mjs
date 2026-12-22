/* Simulação de balanceamento do KON//FUSÃO.
   Monta fichas típicas de cada classe (e clã), põe pra lutar com o MOTOR da arena
   e mede taxa de vitória, duração e dano. Uso:
     node ferramentas/balanco-classes.mjs [nivel] [lutas]            → matriz de classes 1x1
     node ferramentas/balanco-classes.mjs 40 200 cla                 → clãs (todos Ninjutsu... não: mesma classe base)
     node ferramentas/balanco-classes.mjs 40 200 chefe               → 3 jogadores contra um chefe
     node ferramentas/balanco-classes.mjs 40 30 classe --checar      → falha se alguma classe sair da faixa 30–72% */
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const ler=n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8');
const app=ler('app');
const calcSrc=app.slice(app.indexOf('/* ---------- cálculos ---------- */'),app.indexOf('/* ---------- títulos e fichas ---------- */'));
const fonte=['data','bijuu-dados','clas-regras','criacao-regras','linhagem-regras','balanco-dados','controle-ck','taticas','motor','conta-combate'].map(ler).join('\n')+
  '\nvar CLA=id=>CLAS.find(c=>c.id===id), CLSF=id=>CLS.find(c=>c.id===id);\n'+calcSrc+
  '\n;({M:MOTOR,calc,CLS,CLAS,PK,CONTROLE_CK,OLHO_MODOS})';
const IMP=(process.env.PROP||'').match(/impeto=([\d.\/]+)/);
const X=runInNewContext(IMP?fonte.replaceAll('[.5,.75,1]','['+IMP[1].split('/').join(',')+']'):fonte,{console,Math,Date,JSON});
const {M,calc}=X;

let CURA_TIME=false;const CURADO={v:0};
const nivel=+(process.argv[2]||40),LUTAS=+(process.argv[3]||200),modo=process.argv[4]||'classe';
const MAEST=process.env.MAESTRIA||'Intermediário'; /* maestria dos jutsus nas fichas de teste */
const RANK_MAX=nivel<11?'D':nivel<26?'C':nivel<46?'B':nivel<81?'A':'S';
const RANKS=['D','C','B','A','S'].slice(0,['D','C','B','A','S'].indexOf(RANK_MAX)+1);

/* distribuição típica: 45/25/15% nos atributos da classe e 15% em Constituição */
const PERKS={
  tai:(process.env.TAI||'Punho de Aço:3,Fúria da Juventude:2,Coração de Mamute:2,Golpe Executor:1').split(',').map(x=>{const [n,l]=x.split(':');return [n,+l]}),
  ken:[['Dança das Lâminas',3],['Passo Fantasma',2],['Saque Relâmpago',2],['Reflexo de Gato',1]],
  nin:[['Afinidade Primordial',3],['Ruptura',2],['Controle Refinado',2],['Reserva Profunda',2]],
  gen:[['Dor Fantasma',3],['Medo Implantado',2],['Ferida na Mente',2],['Prisão Duradoura',1]],
  shi:[['Pele de Ferro',3],['Coração de Mamute',3],['Retaliação',2],['Inquebrável',1]],
  chi:[['Afinidade Primordial',2],['Anatomia Shinobi',2],['Reserva Profunda',2],['Controle Refinado',1]],
  iya:[['Afinidade Primordial',2],['Controle Refinado',2],['Reserva Profunda',2],['Respiração de Chakra',1]],
  bar:[['Punho de Aço',2],['Afinidade Primordial',2],['Pele de Ferro',2],['Passo Fantasma',1]],
  kag:[['Passo Fantasma',2],['Saque Relâmpago',2],['Velocidade Cegante',2],['Fio da Navalha',1]],
  kug:[['Reserva Profunda',2],['Respiração de Chakra',2],['Controle Refinado',2],['Olho Analítico',1]],
};
function ficha(cls,cla='semcla',{perks=true,nv=nivel}={}){
  const C=X.CLS.find(c=>c.id===cls),at=C.at;
  const f={cls,cla,nivel:nv,livres:{},clsp:{},perks:{},assin:nv<25?0:nv<50?1:2,romp:0};
  const tot=(X.CLAS.find(c=>c.id===cla)?.livre?5:3)*nv;
  const pesos=cls==='bar'?{tai:.22,agi:.2,con:.2,nin:.18,cha:.12,gen:.04,men:.04}:
    {[at[0]]:.45,[at[1]]:.25,[at[2]]:.15};
  if(cls!=='bar')pesos.con=(pesos.con||0)+.15;
  let resto=tot;for(const [k,p] of Object.entries(pesos)){const v=Math.floor(tot*p);f.livres[k]=(f.livres[k]||0)+v;resto-=v}
  f.livres[at[0]]+=resto;
  const cp=C.pts||30;
  if(cls==='bar')for(const k of at)f.clsp[k]=Math.floor(cp/at.length);
  else{f.clsp[at[0]]=15;f.clsp[at[1]]=10;f.clsp[at[2]]=cp-25}
  if(perks){
    const k0=calc(f);let livre=k0.prof;
    const lista=process.env['P_'+cls]!==undefined?process.env['P_'+cls].split(',').filter(Boolean).map(x=>{const [n,l]=x.split(':');return [n,+l]}):PERKS[cls];
    for(const [n,l] of lista){for(let i=0;i<l&&livre>0;i++){f.perks[n]=(f.perks[n]||0)+1;
      const k=calc(f);if(k.fora){f.perks[n]--;if(!f.perks[n])delete f.perks[n];break}livre--}}
  }
  return f;
}
const PROP=(process.env.PROP||'').split(',').filter(Boolean);
if(PROP.includes('chiTipo'))M.CLS_TIPO.chi.push('jutsu','genjutsu');
function estado(f){
  const k=calc(f),r=Math.round;
  return ajusta({...k.a,genA:k.a.gen,acoes:k.acoes,soco:r(k.soco),arma:r(k.arma),jut:r(k.jut),gen:r(k.gen),cura:r(k.cura),res:r(k.res),
    vidaMax:r(k.vida),ckMax:r(k.ck),juken:k.juken||0,nivel:f.nivel,ritmo:!!k.ritmo,cls:f.cls,cla:f.cla,assin:f.assin,passo:f.perks['Passo Fantasma']||0,perks:{...f.perks},ctrl:f.ctrl||null,...(f.cls==='ken'?{lamina:['rapido','pesado']}:{})});
}
function ajusta(st){
  for(const p of PROP){const [k,v]=p.split('=');
    if(k==='acaoCaster'&&['nin','gen','chi','iya','kug'].includes(st.cls)&&nivel>=26)st.acoes=Math.min(4,st.acoes+1);
    if(k==='acaoBar'&&st.cls==='bar'&&nivel>=26)st.acoes=Math.min(4,st.acoes+1);
    if(k==='barVida'&&st.cls==='bar')st.vidaMax=Math.round(st.vidaMax*+v);
    if(k==='chiMen'&&st.cls==='chi'){st.jut+=+v*st.men;st.gen+=+v*st.men}
    if(k==='punho'&&st.cls==='tai')st.soco=Math.round(st.soco*+v);
  }
  return st;
}

/* ---------- IA simples: maior dano esperado que cabe no chakra ---------- */
function esperado(A,autor,acao,alvo){
  const p=M.previa(A,autor,acao,alvo);
  return (p.pr.acerto*p.dano.acerto+p.pr.raspao*p.dano.raspao+p.pr.bloq*p.dano.bloq)/100;
}
const DEF_OPC=c=>['esquiva','bloqueio',...(c.st.cls==='ken'?['aparar']:[])];
function melhorDefesa(A,autor,acao,alvo){
  let best={tipo:'nenhuma'},v=Infinity;
  const ops=DEF_OPC(alvo).map(t=>({tipo:t}));
  if(['jutsu','genjutsu'].includes(acao.tipo))ops.push({tipo:'negar',rank:'C'});
  for(const o of ops){const e=esperado(A,autor,{...acao,alvos:[alvo.id],def:{[alvo.id]:o}},alvo);if(e<v){v=e;best=o}}
  return best;
}
/* kits que mudam a luta: Mokuton (Senju com a sorte), areia de ferro do Kazekage, sombra Nara */
const KIT_JT={moku:[{tipo:'jutsu',rank:'A',elem:'mokuton',nomeTec:'Mokuton: Mokuryū no Jutsu'},{tipo:'jutsu',rank:'A',elem:'mokuton',nomeTec:'Jukai Kōtan',conds:['Preso']}],
  kazekage:[{tipo:'jutsu',rank:'B',elem:'jiton',nomeTec:'Satetsu Shigure'}],nara:[{tipo:'jutsu',rank:'B',nomeTec:'Kage Nui no Jutsu',conds:['Preso']}]};
const kitDe=c=>process.env.SEM_KIT?null:c.st.moku?'moku':c.st.cla;
function candidatos(c){
  const ORD='DCBAS',o=[{tipo:'soco'},{tipo:'arma'},...(c.st.cls==='ken'&&(c.st.assin||0)>=1?[{tipo:'arma',estilo:'pesado'},{tipo:'arma',estilo:'rapido'},...(c.st.assin>=2&&!c.usos.golpeFinal&&!process.env.SEM_FINAL?[{tipo:'arma',estilo:'final'}]:[])]:[]),...(KIT_JT[kitDe(c)]||[]).filter(a=>ORD.indexOf(a.rank)<=ORD.indexOf(RANK_MAX))];
  for(const r of RANKS.slice(-2)){
    o.push({tipo:'tecnica',rank:r});
    if(c.st.cls!=='tai'||r==='D')o.push({tipo:'jutsu',rank:r,elem:'katon'});
    if(['gen','chi','bar','nin','iya'].includes(c.st.cls))o.push({tipo:'genjutsu',rank:r});
  }
  return o;
}
function escolhe(A,c,alvo){
  let best=null,v=-1;
  for(const a of candidatos(c)){
    if(a.nomeTec&&(c.recargas||{})[a.nomeTec])continue;
    const ck=M.custo(a.tipo,a.rank||'C',c,MAEST);if(ck>c.ck)continue;
    const acao={...a,autor:c.id,alvos:[alvo.id],maestria:MAEST};
    acao.def={[alvo.id]:{tipo:'esquiva'}};
    const pede=M.acoesPede(c,acao);if(c.seq+pede>M.acoesDe(c))continue;
    const e=(esperado(A,c,acao,alvo)-ck*.15)/pede; /* chakra vale um pouco; quem pede 2 ações rende por ação */
    if(e>v){v=e;best=acao}
  }
  if(best)best.def={[alvo.id]:melhorDefesa(A,c,best,alvo)};
  return best;
}
const vivo=c=>c&&!c.caido&&c.vida>0;
/* kit do clã que a IA usa: olho ligado no 1º turno, Reserva Calórica quando o chakra baixa */
const OLHO_CLA={uchiha:'sharingan',hyuuga:'byakugan',chinoike:'ketsuryugan'};
function olhoPayload(cla){const id=OLHO_CLA[cla],tab=X.OLHO_MODOS[id];if(!tab)return null;
  const i=Math.min(tab.length-1,nivel<26?0:nivel<46?1:nivel<70?2:3),e=tab[i],m=1,v=k=>Array.isArray(e[k])?e[k][m]:0;
  return {id,nome:id,est:'E'+(i+1),maestria:'Intermediário',custo:v('custo'),custoVida:v('custoVida'),def:v('def'),atk:v('atk'),gen:v('gen'),ign:v('ign'),antiOculto:!!e.antiOculto}}
function usaKit(A,c){
  if(!c._kit){c._kit=1;const o=olhoPayload(c.st.cla);if(o&&!process.env.SEM_KIT)M.agir(A,{tipo:'habil',autor:c.id,nomeTec:o.nome,olho:o,livre:true})}
  /* controle: Shichūrō (Mokuton, prende 2) e Kagemane (Nara, prende 1) quando a recarga deixa */
  const ctl=kitDe(c)==='moku'?'Mokuton: Shichūrō no Jutsu':kitDe(c)==='nara'?'Kagemane no Jutsu':null;
  if(ctl){const alvo=A.comb.find(x=>x.lado!==c.lado&&vivo(x)&&!x.mestreDe&&!(x.cond||[]).some(k=>k.n==='Preso'));
    if(alvo&&!(c.recargas||{})[ctl])M.agir(A,{tipo:'controle',rank:ctl.includes('Shichūrō')?'B':'C',autor:c.id,alvos:[alvo.id],nomeTec:ctl,maestria:'Intermediário'})}
  if(c.st.cla==='akimichi'&&c.ck<c.st.ckMax*.25&&(c.calorias||0)<2&&!process.env.SEM_KIT)M.agir(A,{tipo:'habil',autor:c.id,nomeTec:'Reserva Calórica',clanHab:'calorias'});
}
function turno(A,c){
  const inimigos=A.comb.filter(x=>x.lado!==c.lado&&vivo(x)&&!x.mestreDe);
  if(!inimigos.length)return;
  usaKit(A,c);
  if(c.st.cls==='kag'&&!c.oculto)M.entraOculto(A,c);
  if(c.st.cls==='shi'&&c.postura!=='contra')c.postura='contra';
  if(c.st.cls==='chi'&&c._planos===undefined)c._planos=[1,2,3][c.st.assin||0];
  if(c.st.cls==='chi'&&c._planos>0){c._planos--;(c.buffs=c.buffs||[]).push({v:2,n:'plano'});}
  if(c.st.cls==='iya'&&CURA_TIME){
    /* modo cura: o médico cuida do time (1 alvo por ação, o mais ferido abaixo de 55%) e só ataca quando ninguém precisa */
    for(let i=0;i<6;i++){
      const ferido=A.comb.filter(x=>x.lado===c.lado&&vivo(x)&&!x.mestreDe&&x.vida<x.st.vidaMax*.55).sort((a,b)=>a.vida/a.st.vidaMax-b.vida/b.st.vidaMax)[0];
      if(ferido){const v0=ferido.vida;const r=M.agir(A,{tipo:'cura',autor:c.id,alvos:[ferido.id],rank:RANK_MAX,maestria:'Intermediário'});if(r.ok){CURADO.v+=1;CURADO.hp=(CURADO.hp||0)+(ferido.vida-v0)/ferido.st.vidaMax;continue}}
      const alvo=inimigos.filter(vivo).sort((a,b)=>a.vida-b.vida)[0];if(!alvo)break;
      const ac=escolhe(A,c,alvo);if(!ac||!M.agir(A,ac).ok)break;
    }
    return;
  }
  if(c.st.cls==='iya'&&c.vida<c.st.vidaMax*.35&&!c._curou){
    c._curou=3;const r=M.agir(A,{tipo:'cura',autor:c.id,alvos:[c.id],rank:RANK_MAX,maestria:'Intermediário'});if(!r.ok)c._curou=0;
  }
  if(c._curou)c._curou--;
  for(let i=0;i<6;i++){
    const alvo=inimigos.filter(vivo).sort((a,b)=>a.vida-b.vida)[0];if(!alvo)break;
    const ac=escolhe(A,c,alvo);if(!ac)break;
    const r=M.agir(A,ac);if(!r.ok)break;
    if(!vivo(c))break;
  }
  for(const m of A.comb.filter(x=>x.mestreDe===c.id&&vivo(x))){
    m.seq=0;
    for(let k=0;k<(m.st.acoes||1);k++){const alvo=inimigos.filter(vivo)[0];if(!alvo)break;
      if(!M.agir(A,{tipo:'arma',autor:m.id,alvos:[alvo.id],def:{[alvo.id]:melhorDefesa(A,m,{tipo:'arma'},alvo)}}).ok)break}
  }
}
function lutador(id,lado,f,extra={}){
  const st=estado(f);const c=M.lutador({id,nome:id,lado,st,...extra});
  const out=[c];
  if(f.cla==='inuzuka'&&!process.env.SEM_KIT){const p=nivel,tai=Math.round(p*.5),agi=Math.round(p*.3),con=p-tai-agi;
    out.push(M.lutador({id:id+'N',nome:id+' ninken',lado,mestreDe:id,parceiro:'ninken',st:{vidaMax:600+25*nivel+50*con,ckMax:0,acoes:1,soco:10*tai,arma:10*tai,jut:0,gen:0,cura:0,res:con,cls:'',perks:{},agi,con,cha:0,men:0,tai}}))}
  if(f.cls==='kug')for(let n=0;n<(nivel>=26?2:1);n++){
    const men=st.men||0;
    out.push(M.lutador({id:id+'M'+n,nome:id+' marionete',lado,mestreDe:id,parceiro:'marionete',
      st:{vidaMax:1200+60*men,ckMax:0,acoes:nivel>=46?2:1,soco:25*men,arma:25*men,jut:0,gen:0,cura:0,res:Math.round(men/2),cls:'',perks:{},agi:0,con:0,cha:0,men:0}}));
  }
  return out;
}
function luta(ladoA,ladoI){
  const A=M.novaArena('sim');A.comb=[...ladoA,...ladoI];A.ini=Math.random()<.5?'a':'i';M.iniciar(A);
  let passos=0;
  while(passos++<400){
    const vA=A.comb.some(x=>x.lado==='a'&&!x.mestreDe&&vivo(x)),vI=A.comb.some(x=>x.lado==='i'&&!x.mestreDe&&vivo(x));
    if(!vA||!vI){if(process.env.LOG)console.log(A.log.slice(-40).map(l=>typeof l==='string'?l:JSON.stringify(l)).join('\n'));return {v:vA?'a':'i',rodadas:A.rodada}}
    if(A.rodada>40)return {v:'empate',rodadas:A.rodada};
    const c=M.daVez(A);if(c&&vivo(c))turno(A,c);
    M.proximo(A);
  }
  return {v:'empate',rodadas:A.rodada};
}

const CLASSES=X.CLS.map(c=>c.id);
const pct=x=>(x*100).toFixed(0).padStart(3)+'%';
if(modo==='classe'){
  console.log(`\nMatriz 1x1 · nível ${nivel} · rank até ${RANK_MAX} · ${LUTAS} lutas por par (linha = vitória da linha)\n`);
  const tot={},rod={};
  console.log('     '+CLASSES.map(c=>c.padStart(5)).join(''));
  for(const a of CLASSES){let lin=a.padEnd(5);tot[a]=0;rod[a]=0;
    for(const b of CLASSES){let w=0,r=0;
      for(let i=0;i<LUTAS;i++){const res=luta(lutador('p','a',ficha(a)),lutador('i','i',ficha(b)));w+=res.v==='a'?1:res.v==='empate'?.5:0;r+=res.rodadas}
      lin+=pct(w/LUTAS).padStart(5);if(a!==b){tot[a]+=w/LUTAS;rod[a]+=r/LUTAS}}
    console.log(lin);
  }
  console.log('\nMédia de vitória contra as outras classes:');
  for(const a of [...CLASSES].sort((x,y)=>tot[y]-tot[x]))console.log(' ',a.padEnd(4),pct(tot[a]/(CLASSES.length-1)),' · rodadas',(rod[a]/(CLASSES.length-1)).toFixed(1));
  if(process.argv.includes('--checar')){
    const fora=CLASSES.filter(a=>{const v=tot[a]/(CLASSES.length-1);return v<.3||v>.72});
    if(fora.length){console.log('\n⚠ Fora da faixa 30–72%: '+fora.join(', '));process.exitCode=1}else console.log('\n✓ Todas as classes entre 30% e 72%.');
  }
  console.log('\nFichas:');
  for(const a of CLASSES){const s=estado(ficha(a));console.log(' ',a.padEnd(4),`vida ${s.vidaMax} ck ${s.ckMax} res ${s.res} soco ${s.soco} arma ${s.arma} jut ${s.jut} gen ${s.gen} ações ${s.acoes} perks ${JSON.stringify(s.perks)}`)}
}
if(modo==='cla'){
  /* cada clã com as classes que combinam com ele, contra a mesma classe sem clã */
  const PAR={uchiha:['nin','gen','ken'],uzumaki:['nin','shi'],senju:['nin','shi'],kaguya:['tai','shi'],yuki:['nin','ken'],chinoike:['gen','nin'],hyuuga:['tai','kag'],namikaze:['nin','ken'],sarutobi:['nin','ken'],haruno:['iya','tai'],aburame:['nin','chi'],inuzuka:['tai','kag'],nara:['chi','nin'],akimichi:['shi','tai'],yamanaka:['gen','chi'],kazekage:['nin','kug'],hoshigaki:['ken','shi'],'senju+mokuton':['nin','shi']};
  const filtro=process.argv[5];
  console.log(`\nClãs com as classes que combinam · nível ${nivel} · ${LUTAS} lutas contra a mesma classe sem clã${process.env.SEM_KIT?' · SEM kit':''}\n`);
  const res=[];
  for(const [cl,classes] of Object.entries(PAR)){if(filtro&&cl!==filtro)continue;
    let tot=0;const por=[];
    for(const k of classes){let w=0;
      for(let i=0;i<LUTAS;i++){const moku=cl==='senju+mokuton',fa=ficha(k,moku?'senju':cl);if(cl==='hyuuga')fa.ramo='principal';const pa=lutador('p','a',fa);if(moku)pa[0].st={...pa[0].st,moku:true};const r=luta(pa,lutador('i','i',ficha(k,'semcla')));w+=r.v==='a'?1:r.v==='empate'?.5:0}
      por.push(k+' '+pct(w/LUTAS));tot+=w/LUTAS}
    res.push([cl,tot/classes.length,por.join(' · ')])}
  for(const [cl,w,t] of res.sort((a,b)=>b[1]-a[1]))console.log(' ',cl.padEnd(10),pct(w),' ',t);
  if(process.argv.includes('--checar')){const fora=res.filter(([,w])=>w<.35||w>.65);if(fora.length){console.log('\n⚠ Clãs fora de 35–65%: '+fora.map(x=>x[0]).join(', '));process.exitCode=1}else console.log('\n✓ Todos os clãs entre 35% e 65%.')}
}
if(modo==='chefe'){
  console.log(`\nChefe contra 3 jogadores da mesma classe · nível ${nivel}\n`);
  for(const a of CLASSES){let w=0,r=0;
    for(let i=0;i<LUTAS;i++){
      const boss=lutador('B','i',ficha('bar'),{chefe:true});boss[0].st={...boss[0].st,vidaMax:boss[0].st.vidaMax*4,acoes:boss[0].st.acoes+1};boss[0].vida=boss[0].st.vidaMax;
      const time=[1,2,3].flatMap(n=>lutador('p'+n,'a',ficha(a)));
      const res=luta(time,boss);w+=res.v==='a'?1:0;r+=res.rodadas}
    console.log(' ',a.padEnd(4),'vitória',pct(w/LUTAS),'· rodadas',(r/LUTAS).toFixed(1));
  }
}
if(modo==='dpt'){
  console.log(`\nDano esperado por turno (contra um alvo padrão) e vida · nível ${nivel}\n`);
  const alvoF=ficha('nin');
  for(const a of CLASSES){
    let soma=0;const N=60;
    for(let i=0;i<N;i++){
      const A=M.novaArena('d');const [c,...mar]=lutador('p','a',ficha(a));const [t]=lutador('i','i',alvoF);t.vida=1e7;
      A.comb=[c,...mar,t];A.ini='a';M.iniciar(A);A.vez=A.ordem.indexOf('p');
      turno(A,c);M.proximo(A);M.proximo(A);A.vez=A.ordem.indexOf('p');c.seq=0;turno(A,c);
      soma+=(1e7-t.vida)/2;
    }
    const s=estado(ficha(a));
    console.log(' ',a.padEnd(4),'dano/turno',String(Math.round(soma/N)).padStart(6),' vida',String(s.vidaMax).padStart(6),' res',s.res,' ações',s.acoes);
  }
}
if(modo==='chefe2'){
  const grupos=[['ken','nin','iya'],['tai','gen','chi'],['shi','nin','kug'],['bar','kag','gen'],['ken','shi','chi']];
  const base=process.argv[5]||'nin';
  console.log(`\nChefe (${base}, mesmo nível ${nivel}) contra grupos mistos de 3 · ${LUTAS} lutas · vitória do grupo\n`);
  console.log('  vida×  +ação  '+grupos.map(g=>g.join('/').padEnd(13)).join(''));
  for(const [k,extra] of [[2,0],[2.5,0],[3,0],[3,1],[4,0],[4,1]]){
    let lin=`  ${String(k).padEnd(5)}  ${extra?'sim ':'não '}  `;
    for(const g of grupos){let w=0;
      for(let i=0;i<LUTAS;i++){
        const boss=lutador('B','i',ficha(base),{chefe:true});const b=boss[0];
        b.st={...b.st,vidaMax:Math.round(b.st.vidaMax*k),acoes:Math.min(4,b.st.acoes+extra)};b.vida=b.st.vidaMax;
        const time=g.flatMap((c,n)=>lutador('p'+n,'a',ficha(c)));
        if(luta(time,boss).v==='a')w++}
      lin+=pct(w/LUTAS).padEnd(13)}
    console.log(lin);
  }
}

if(modo==='cura'){
  /* 3 contra 3: o mesmo time com médico (Iyashino no lugar do 3º) contra um time sem médico.
     Compara com o mesmo time trocando o médico por um Ninjutsu: mostra quanto o médico vale e quanto a luta se arrasta. */
  CURA_TIME=true;
  const times=[['ken','tai'],['nin','gen'],['shi','kag'],['tai','nin']];
  const rival=['ken','nin','tai'];
  console.log(`\nMédico no time · nível ${nivel} · ${LUTAS} lutas por linha · rival ${rival.join('/')}\n`);
  console.log('  time           com médico  rodadas  curas/luta   |  com Ninjutsu  rodadas');
  if(!process.env.SO_DESGASTE)for(const t of times){
    const roda=(terceiro)=>{let w=0,r=0;CURADO.v=0;
      for(let i=0;i<LUTAS;i++){const a=[...t,terceiro].flatMap((k,n)=>lutador('p'+n,'a',ficha(k)));const b=rival.flatMap((k,n)=>lutador('i'+n,'i',ficha(k)));
        const res=luta(a,b);w+=res.v==='a'?1:res.v==='empate'?.5:0;r+=res.rodadas}
      return [w/LUTAS,r/LUTAS,CURADO.v/LUTAS]};
    const [w1,r1,c1]=roda('iya'),[w2,r2]=roda('nin');
    console.log('  '+(t.join('/')+'/+').padEnd(14),pct(w1).padStart(9),r1.toFixed(1).padStart(9),c1.toFixed(1).padStart(10),'   |',pct(w2).padStart(11),r2.toFixed(1).padStart(9));
  }
  /* desgaste: 4 ondas seguidas de 3 inimigos 8 níveis abaixo, sem descanso (vida e chakra continuam).
     É o caso da mesa: o grupo é mais forte, e a pergunta é quanto de vida sobra no fim. */
  console.log(`\nDesgaste: 4 ondas de 3 inimigos (nível ${nivel-8}) sem descanso · vida do time no fim\n`);
  console.log('  time           com médico  ondas  vida fim   |  com Ninjutsu  ondas  vida fim');
  for(const t of times){
    const roda=(terceiro)=>{let ondas=0,vf=0;
      for(let i=0;i<LUTAS;i++){const a=[...t,terceiro].flatMap((k,n)=>lutador('p'+n,'a',ficha(k)));
        let venceu=0;
        for(let o=0;o<4;o++){
          const b=['ken','nin','tai'].flatMap((k,n)=>lutador('i'+o+n,'i',ficha(k,'semcla',{nv:nivel-8})));
          const vivosA=a.filter(x=>vivo(x));for(const x of vivosA){x.seq=0;x.cond=x.cond||[]}
          const res=luta(vivosA,b);if(res.v!=='a')break;venceu++}
        ondas+=venceu;const tops=a.filter(x=>!x.mestreDe);vf+=tops.reduce((s,x)=>s+Math.max(0,x.vida),0)/tops.reduce((s,x)=>s+x.st.vidaMax,0)}
      return [ondas/LUTAS,vf/LUTAS]};
    CURADO.v=0;CURADO.hp=0;const [o1,v1]=roda('iya');const cur=[CURADO.v,CURADO.hp];const [o2,v2]=roda('nin');
    console.log('  '+(t.join('/')+'/+').padEnd(14),o1.toFixed(2).padStart(9),pct(v1).padStart(9),'      |',o2.toFixed(2).padStart(11),pct(v2).padStart(10),'  curas/luta',(cur[0]/LUTAS).toFixed(1),' cura média',pct(cur[1]/Math.max(1,cur[0])));
  }
}
