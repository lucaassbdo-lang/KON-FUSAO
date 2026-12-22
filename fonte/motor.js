/* ===== motor da arena: regras puras, sem tela (dá pra testar no node) ===== */
const MOTOR=(()=>{
const RKM={D:[.7,50],C:[1,150],B:[1.2,300],A:[1.5,600],S:[2,1000]};
const d20=()=>1+Math.floor(Math.random()*20);
const clone=o=>JSON.parse(JSON.stringify(o));
const vivo=c=>c&&!c.caido;
/* qual tipo de ação ganha o +2 da classe */
const CLS_TIPO={ken:['arma'],tai:['soco','tecnica'],nin:['jutsu'],gen:['genjutsu'],iya:['cura'],kug:['arma','tecnica'],kag:['arma','soco'],chi:[],shi:[],bar:[]};
const TIPOS={soco:'Soco',arma:'Arma',tecnica:'Técnica física',jutsu:'Jutsu',genjutsu:'Genjutsu',cura:'Cura',escudo:'Escudo',plano:'Preparar plano',leitura:'Leitura de combate',alem:'Além do Limite',habil:'Habilidade',controle:'Controle',apoio:'Apoio tático',soltar:'Soltar-se',tratar:'Tratar condição'};
const DEFS={nenhuma:'Sem defesa',esquiva:'Desviar',bloqueio:'Defender',kawarimi:'Kawarimi',negar:'Negar',aparar:'Aparar (Kenjutsu)',madeira:'Escudo de Madeira (Kugutsu)'};
const FISICO=['soco','arma','tecnica'];
const ESTAGIOS={I:[.2,.10,0,12],II:[.4,.20,0,14],III:[.7,.35,1,16],IV:[1,.5,1,18],V:[1.5,1,1,20]};/* dano, escudo, ação extra, DT */
const MAESTRIA={Iniciante:[1.5,-2],'Intermediário':[1,0],'Avançado':[.75,1],'Oculto I':[.75,1],'Oculto II':[.75,1]};

/* monta um lutador a partir dos números já calculados da ficha */
function lutador(o){
  const st=o.st;
  return {id:o.id,nome:o.nome,lado:o.lado||'a',chefe:!!o.chefe,dono:o.dono||null,ret:o.ret||'',cor:o.cor||'',kanji:o.kanji||'',fichaId:o.fichaId||null,mestreDe:o.mestreDe||null,parceiro:o.parceiro||'',
    nv:o.nv||1,st,vida:o.vida??st.vidaMax,ck:o.ck??st.ckMax,escudo:{v:0,t:0},cond:[],seq:0,caido:false,
    impeto:0,oculto:false,marcas:{},adapt:{},postura:'',planos:0,buffs:[],efeitos:[],recargas:{},modo:null,quedas:0,usos:{},
    ferida:o.ferida??(st?.vidaMax&&o.vida!=null?grauPelaVida({vida:o.vida,st}):0)};
}
function novaArena(nome){return {id:'a'+Date.now().toString(36),nome:nome||'Arena',rodada:1,ini:'a',vez:0,ordem:[],comb:[],log:[],rev:0}}
function ordem(A){
  const v=A.comb.filter(c=>vivo(c)&&!c.mestreDe),al=v.filter(c=>c.lado==='a'),ini=v.filter(c=>c.lado==='i');
  const chefes=ini.filter(c=>c.chefe),resto=ini.filter(c=>!c.chefe);
  const prim=A.ini==='i'?ini:al,seg=A.ini==='i'?al:ini;
  if(chefes.length&&al.length){ /* chefe intercalado: P1 → chefe → P2 → chefe… */
    const o=[];al.forEach((p,i)=>{o.push(p.id);o.push(chefes[i%chefes.length].id)});
    if(A.ini==='i'){o.unshift(o.pop())}
    return [...o,...chefes.slice(al.length).map(c=>c.id),...resto.map(c=>c.id)];
  }
  return [...prim.map(c=>c.id),...seg.map(c=>c.id)];
}
const achar=(A,id)=>A.comb.find(c=>c.id===id);
const daVez=A=>achar(A,A.ordem[A.vez]);
/* marionete e parceiro agem no turno do dono */
const turnoDe=(A,c)=>{const v=daVez(A);return !!v&&(v.id===c.id||c.mestreDe===v.id)};
/* condição ou efeito que alguém recusou (imunidade, perk): agir escreve no registro */
const avisosCond=[];
/* ações que a pessoa fez de verdade no turno (ação perdida não pesa na sequência) */
const feitas=c=>Math.max(0,(c?.seq||0)-(c?.perdida||0));
/* efeito temporário com nome não empilha com ele mesmo: o novo troca o antigo */
function poeEfeito(c,e){c.efeitos=(c.efeitos||[]).filter(x=>x.n!==e.n);c.efeitos.push(e)}
function log(A,t){A.log.push({t,em:Date.now(),r:A.rodada});if(A.log.length>400)A.log.splice(0,A.log.length-400)}
const temC=(c,n)=>c.cond.some(k=>k.n===n);
/* Tenketsu: o Punho Suave fecha pontos de chakra do alvo. Pilhas (máx. 6) duram 3 turnos do alvo depois do último fechamento. */
const tenketsuDe=c=>{const k=c?.cond?.find(x=>x.n==='Tenketsu fechados');return k?Math.max(0,Math.min(TENKETSU.max,+k.p||0)):0};
function fechaTenketsu(alvo,n,inimigo,L){
  const antes=tenketsuDe(alvo),dura=TENKETSU.dura-(perk(alvo,'Sangue Grosso')>=2?1:0);let p=Math.min(TENKETSU.max,antes+n);
  if(!poeCond(alvo,'Tenketsu fechados',TENKETSU.dura,{p,inimigo}))return;
  const k=alvo.cond.find(x=>x.n==='Tenketsu fechados');k.t=dura;k.p=p;
  L(`   ↳ ${n} tenketsu de ${alvo.nome} fechado(s): ${p} no total (os jutsus dele custam +${Math.round(TENKETSU.custo*p*100)}% de chakra${p>=TENKETSU.penal?' e ele leva −1 no dado de ninjutsu e genjutsu':''}).`);
  if(p>=TENKETSU.max){k.p=TENKETSU.penal;if(poeCond(alvo,'Chakra bloqueado',TENKETSU.bloqueio,{inimigo}))L(`   ↳ ${alvo.nome} fica com o Chakra bloqueado por ${TENKETSU.bloqueio} turno: sem jutsu, genjutsu, cura ou escudo. Os tenketsu voltam pra ${TENKETSU.penal}.`)}
}
const perk=(c,n)=>Math.max(0,Math.min(3,Math.trunc(Number(c?.st?.perks?.[n])||0)));
const hostil=(origem,alvo)=>!!origem&&!!alvo&&origem.id!==alvo.id&&origem.lado!==alvo.lado;
function furia(c){
  const nivel=perk(c,'Fúria da Juventude');
  const max=c?.st?.vidaMax||0;
  const perda=Math.min(Math.max(0,max-(c?.vida||0)),c?.vidaPerdidaInimigos||0);
  /* quanto mais alto o nível, mais cedo liga: I abaixo de 30% da vida, II abaixo de 40%, III abaixo de 50% (e abaixo de 25% vira o pico) */
  const liga=[0,.7,.6,.5][nivel]||0;
  if(!nivel||!max||perda<=max*liga)return {dano:0,dado:0,imune:false};
  const imune=nivel===3&&perda>max*.75;
  return {dano:imune?.4:nivel===1?.15:.25,dado:nivel>=2?1:0,imune};
}
function perdeVida(c,dano,deInimigo=false){
  const perda=Math.min(c.vida,Math.max(0,dano));
  c.vida-=perda;
  if(deInimigo&&perda>0)c.vidaPerdidaInimigos=(c.vidaPerdidaInimigos||0)+perda;
  if(perda>0)marcaFerida(c);
  return perda;
}
/* ferimento: 0 sem, 1 Leve, 2 Médio, 3 Grave, 4 Mortal. Só sobe durante a luta. */
const FER=typeof FERIDAS==='object'?FERIDAS:[{n:'Sem ferimento',abaixo:1,rende:1,teto:1}];
const CCURA=typeof CORTA_CURA==='object'?CORTA_CURA:{cond:{},piso:1};
function grauPelaVida(c){
  if(!c?.st?.vidaMax)return 0;
  if(c.vida<=0)return FER.length-1;
  const p=(c.vida+(c.vidaPaga||0))/c.st.vidaMax;let g=0; /* vida paga com Além da Reserva III não conta */
  for(let i=1;i<FER.length-1;i++)if(p<FER[i].abaixo)g=i;
  return g;
}
function marcaFerida(c){const g=grauPelaVida(c);if(g>(c.ferida||0))c.ferida=g;return c.ferida||0}
const feridaDe=c=>FER[Math.min(FER.length-1,c?.ferida||0)];
/* quanto a cura rende em c. cirurgiao = graus de ferimento que o médico ignora (Cirurgião de Campo) */
function modCura(c,cirurgiao=0,limpa=0){
  const g=Math.max(0,(c.ferida||0)-cirurgiao),F=FER[Math.min(FER.length-1,g)],notas=[];
  let m=F.rende;if(F.rende<1)notas.push('ferimento '+F.n+' ×'+String(F.rende).replace('.',','));
  for(const k of c.cond||[]){const x=CCURA.cond[k.n];if(x&&!(limpa>=3||limpa===2&&k.n!=='Envenenado')){m*=x;notas.push(k.n+' ×'+String(x).replace('.',','))}}
  if(m<CCURA.piso){m=CCURA.piso;notas.push('piso ×'+String(CCURA.piso).replace('.',','))}
  return {m,teto:F.teto,grau:g,F,notas};
}
/* cura de combate: passa pelo ferimento e pelas condições. Ajuste manual do mestre usa recuperaVida direto. */
function curaVida(c,valor,o={}){
  const md=modCura(c,o.cirurgiao||0,o.limpa||0),limite=Math.round(c.st.vidaMax*md.teto);
  const bruto=Math.max(0,Math.round(valor*md.m));
  const v=recuperaVida(c,Math.min(bruto,Math.max(0,limite-c.vida)));
  const notas=[...md.notas];
  if(md.teto<1&&bruto>v)notas.push('teto do ferimento '+md.F.n+': '+Math.round(md.teto*100)+'% da vida');
  return {v,bruto,notas,m:md.m,limite};
}
/* prévia da cura de jutsu: o mesmo número que a ação vai aplicar */
function previaCura(autor,alvo,rank){
  let x=Math.round(danoBase(autor,'cura',rank||'C'));
  if(alvo.id===autor.id&&autor.st.cls==='iya')x=Math.round(x*.75);
  const md=modCura(alvo,cirurgiaoDe(autor),perk(autor,'Mãos de Cura')),limite=Math.round(alvo.st.vidaMax*md.teto);
  return {v:Math.max(0,Math.min(Math.round(x*md.m),limite-alvo.vida,alvo.st.vidaMax-alvo.vida)),base:x,notas:md.notas,limite};
}
/* graus de ferimento que o curandeiro ignora: Iyashino conhece a ferida (1) + Cirurgião de Campo (1/2/2) */
const cirurgiaoDe=c=>([0,1,2,2][perk(c,'Cirurgião de Campo')]||0)+(c?.st?.cls==='iya'?1:0);
function recuperaVida(c,valor){
  const recuperado=Math.max(0,Math.min(c.st.vidaMax-c.vida,valor));
  c.vida+=recuperado;
  if(recuperado&&c.vidaPaga)c.vidaPaga=Math.max(0,c.vidaPaga-recuperado);
  if(recuperado&&c.vidaPerdidaInimigos)
    c.vidaPerdidaInimigos=Math.max(0,c.vidaPerdidaInimigos-recuperado);
  return recuperado;
}
/* alvo analisado: Leitura de Combate do Chisei (Lido) ou Olho Analítico de alguém do lado de c */
const analisado=(c,alvo)=>!!alvo&&(temC(alvo,'Lido')||!!alvo.analise?.[c?.lado]);
function criticoMinimo(c,oculto=false,alvo=null){
  let b=criticoBase(c,oculto);
  const anat=perk(c,'Anatomia Shinobi');if(anat&&analisado(c,alvo))b=Math.min(b,anat>=2?18:19);
  if(c?.aj?.crit>=2&&c.aj.crit<=20)return Math.min(c.aj.crit,b);
  return b;
}
function criticoBase(c,oculto=false){
  const limiar=20-perk(c,'Fio da Navalha');
  return oculto&&c?.st.cls==='kag'?Math.min(limiar,18):limiar;
}
function bonusExecutor(c,alvo,tipo){
  const nivel=perk(c,'Golpe Executor');
  if(!nivel||!FISICO.includes(tipo)||!alvo?.st.vidaMax)return 0;
  return alvo.vida/alvo.st.vidaMax<(nivel===1?.20:.25)?.3:0;
}
function poeCond(c,n,t,extra){
  const nega=por=>{avisosCond.push(`${por}: ${c.nome} não fica ${n}.`);return false};
  if(c.aj?.imune?.includes(n))return nega('Imunidade (mestre)');
  const sangue=perk(c,'Sangue Grosso');
  if(sangue>=3&&['Envenenado','Sangrando'].includes(n))return nega('Sangue Grosso III');
  if(sangue>=2&&t<90&&['Envenenado','Sangrando','Queimado (Katon)','Paralisado (Raiton)','Atordoado','Cego','Preso','Amedrontado','Derrubado','Exposto','Chakra bloqueado','Exausto','Em genjutsu','Marcado','Tenketsu fechados','Agarrado','Provocado','Bisturi'].includes(n)){
    t=Math.max(0,t-1);
    if(sangue===3&&n==='Atordoado')t=Math.ceil(t/2);
    if(!t)return nega('Sangue Grosso (1 turno a menos)');
  }
  if(n==='Atordoado'&&furia(c).imune)return nega('Fúria da Juventude III');
  if(n==='Derrubado'&&perk(c,'Postura de Montanha'))return nega('Postura de Montanha');
  if(sangue&&n==='Envenenado')avisosCond.push(`Sangue Grosso: se o veneno for comum, ${c.nome} é imune (o mestre tira a condição).`);
  if(n==='Em genjutsu'&&!extra?.c&&!temC(c,n))extra={c:1,...extra}; /* genjutsu sem camada não teria efeito nenhum */
  const k=c.cond.find(x=>x.n===n);if(k){k.t=Math.max(k.t,t);if(extra)Object.assign(k,extra)}else c.cond.push(Object.assign({n,t},extra||{}));return true}
const camadas=c=>c.cond.find(k=>k.n==='Em genjutsu')?.c||0;
/* genjutsu: dura alguns turnos e o alvo testa pra sair no começo do turno dele */
const GEN={turnos:3,dtBase:10,dtCamada:2};
const dtGenjutsu=c=>GEN.dtBase+GEN.dtCamada*c;
function bonusSairGenjutsu(c){
  const b=[];
  if(c.st.cls==='gen')b.push([2,'Olhar Atento']);
  if(c.st.cla==='namikaze')b.push([2,'Mente Blindada']);
  const kai=perk(c,'Kai')>=2?2:0;if(kai)b.push([kai,'Kai']);
  const mente=Math.min(2,perk(c,'Mente Fortaleza'))*2;if(mente)b.push([mente,'Mente Fortaleza']);
  return b;
}
function testaSaidaGenjutsu(c,msgs){
  const k=c.cond.find(x=>x.n==='Em genjutsu');if(!k)return;
  const dt=dtGenjutsu(k.c||1),bs=bonusSairGenjutsu(c),b=bs.reduce((v,x)=>v+x[0],0),d=d20(),tot=d+b;
  const conta=`d20=${d}${b?' +'+b+' ('+bs.map(x=>x[1]).join(', ')+')':''} = ${tot} contra DT ${dt}`;
  if(tot>=dt){
    if(k.firme&&!k.quase){k.quase=true;msgs.push(`tenta sair do genjutsu: ${conta}, passou (falta mais 1 seguido, Prisão Duradoura)`);return}
    c.cond=c.cond.filter(x=>x!==k);msgs.push(`sai do genjutsu: ${conta}`);
  }else{k.quase=false;msgs.push(`continua no genjutsu: ${conta}`)}
}

/* Vida zero retira a peça da iniciativa e abre um teste narrado. */
function zerou(A,c,L){
  if(c.vida>0||c.caido)return;
  c.vida=0;
  c.caido=true;
  delete c.execucao;
  c.ferida=FER.length-1;
  if(c.parceiro==='marionete'){delete c.queda;L(c.nome+' quebrou. Só volta com conserto fora de combate.');return} /* boneco não testa queda */
  c.quedas=(c.quedas||0)+1;
  c.queda={estado:'pendente'};
  L(c.nome+' caiu com 0 de vida. O mestre precisa definir a DT de queda.');
}

function contaPrazoQueda(A){
  for(const c of A.comb){
    if(c.queda?.estado!=='critico')continue;
    if(--c.queda.turnos>0)continue;
    c.queda.estado='retirado';
    log(A,c.nome+' saiu da luta. Aguarda resgate fora de combate.');
  }
}

/* começo do turno de alguém: condições pingam, modo testa controle */
function contaRecargas(c) {
  for (const nome of Object.keys(c.recargas || {})) {
    if (--c.recargas[nome] <= 0) delete c.recargas[nome];
  }
}
function comecaTurno(A,c){
  if(!vivo(c))return;
  c.chanceMao=false;c.soCorpo=false;
  c._camT=[];c.nTurno=(c.nTurno||0)+1;
  if(c.inquebravelProx){(c.efeitos||=[]).push({n:'Inquebrável',dado:1,t:1});delete c.inquebravelProx}
  contaRecargas(c);
  for(const aliado of A.comb) if(aliado.mestreDe===c.id && vivo(aliado))contaRecargas(aliado);
  c.passoTurno=c.passoProx?1:0;delete c.passoProx;
  c.mov=0;c.movAcoes=0;c.acoesT=acoesDe(c); /* deslocamento do turno (movimento.js) */
  if(c.st?.regen>0&&!c.caido&&c.vida<c.st.vidaMax){const v=Math.round(c.st.vidaMax*c.st.regen/100);const ganhou=recuperaVida(c,v);if(ganhou)log(A,`尾 Chakra da bijū regenera ${c.nome}: +${ganhou} vida.`)}
  c.seq=0;c.perdida=0;c.usosT={};c.usos.folha=false;c.usos.shunshin=false;const msgs=[];const L=t=>log(A,t);
  if(c.perdeAcao){c.seq=Math.min(acoesDe(c),c.perdeAcao);c.perdida=c.seq;msgs.push('perde '+c.perdeAcao+' ação neste turno');delete c.perdeAcao}
  /* dano por turno em % da vida: soma tudo, para no teto DOT.teto e vale DOT.chefe contra chefe */
  {let usado=0;const teto=(typeof DOT==='object'?DOT.teto:.1),fc=c.chefe?(typeof DOT==='object'?DOT.chefe:.5):1;
  for(const k of c.cond){
    let p=0;if(k.n==='Sangrando'||k.n==='Queimado (Katon)')p=.03;if(k.n==='Envenenado')p=.05;
    if(k.n==='Em genjutsu'&&k.dor)p=k.dor;
    p=Math.min(p,Math.max(0,teto-usado));usado+=p;
    if(p){const d=perdeVida(c,Math.round(c.st.vidaMax*p*fc),k.inimigo===true);msgs.push(`${k.n} −${d}`)}
  }}
  if(c.vida>0)testaSaidaGenjutsu(c,msgs);
  {const k=c.cond.find(x=>x.n==='Amedrontado');if(k&&c.vida>0){const t=testeContra(DT_CONDICAO,c);
    if(t.passou)c.cond=c.cond.filter(x=>x!==k);msgs.push(`${t.passou?'vence o medo':'continua com medo'} (${t.txt})`)}}
  for(const x of A.comb)if(x.execucao?.por===c.id)delete x.execucao;
  if(c.olho&&c.vida>0){
    const ck=Math.round(c.olho.custo||0),vd=Math.round((c.olho.custoVida||0)*c.st.vidaMax);
    if(ck>c.ck||(vd&&vd>=c.vida)){msgs.push(`${c.olho.nome} desliga (sem ${ck>c.ck?'chakra':'vida'})`);c.olho=null}
    else{c.ck-=ck;if(vd)perdeVida(c,vd);msgs.push(`${c.olho.nome} ligado${ck?' −'+ck+' chakra':''}${vd?' −'+vd+' vida':''}`)}
  }
  const ag=c.cond.find(k=>k.n==='Agarrado'&&k.dano);
  if(ag){const quem=A.comb.find(x=>x.id===ag.por&&vivo(x));if(quem){const v=Math.max(0,Math.round(danoBase(quem,'tecnica','D'))-Math.round((c.st.res||0)*.5));const d=perdeVida(c,v,true);msgs.push(`Agarrado −${d}`)}}
  /* Colmeia: os insetos drenam o chakra de quem está Marcado e levam pro Aburame */
  if(c.vida>0){
    const taxa=[0,.03,.05,.08],folego=perk(c,'Fôlego de Fornalha'),respira=perk(c,'Respiração de Chakra');
    if(folego){
      const cv=curaVida(c,Math.round(c.st.vidaMax*taxa[folego]));
      if(cv.v)msgs.push('Fôlego de Fornalha +'+cv.v+' vida'+(cv.notas.length?' ('+cv.notas.join(', ')+')':''));
      if(folego===3&&c.cond.length)msgs.push('Fôlego remove '+c.cond.shift().n);
    }
    if(respira){
      const valor=Math.min(c.st.ckMax-c.ck,Math.round(c.st.ckMax*taxa[respira]));
      c.ck+=valor;if(valor)msgs.push('Respiração de Chakra +'+valor+' chakra');
    }
  }
  const mk=c.cond.find(k=>k.n==='Marcado');
  if(mk){const ab=A.comb.find(x=>x.id===mk.por&&vivo(x));
    if(ab&&!(ab.colmeiaOff>0)){const g=Math.min(c.ck,mk.dreno||100);c.ck-=g;ab.ck=Math.min(ab.st.ckMax,ab.ck+g);msgs.push(`Marcado: os insetos drenam ${g} chakra (vão pra ${ab.nome})`)}
    else msgs.push('Marcado, mas a colmeia está fora de combate')}
  if(c.colmeiaOff>0){c.colmeiaOff--;if(!c.colmeiaOff)L(`蟲 A colmeia de ${c.nome} se recupera.`)}
  /* marionetes custam chakra pra manter */
  const fios=A.comb.filter(m=>m.mestreDe===c.id&&vivo(m)&&m.parceiro==='marionete');
  if(fios.length){const g=30*fios.length;c.ck=Math.max(0,c.ck-g);msgs.push(`fios −${g} chakra`)}
  if(c.modo){const [,,,dt]=ESTAGIOS[c.modo.est];const d=d20();msgs.push(`Controle do estágio ${c.modo.est}: d20=${d} contra DT ${dt}${d>=dt?' (no controle)':' (FALHOU: o poder escapa, mestre decide)'}`)}
  if(msgs.length)L(`⏱ ${c.nome}: ${msgs.join(', ')}.`);
  c.acoesT=acoesDe(c); /* condição que saiu agora já devolve a ação */
  if(c.vida<=0){const ls=[];zerou(A,c,t=>ls.push(t));ls.forEach(L)}
  if(temC(c,'Atordoado')&&!furia(c).imune)L(`眩 ${c.nome} está Atordoado: perde as ações deste turno (ainda se defende).`);
  if(temC(c,'Paralisado (Raiton)'))L(`⚡ ${c.nome} está Paralisado: perde 1 ação neste turno.`);
}
/* fim do turno: as durações contam aqui, depois do efeito valer */
function fimTurno(A,c){
  if(c){delete c.acaoComando;delete c.par;delete c.selada}
  if(!c)return;
  const tick=x=>{if(x.efeitos)x.efeitos=x.efeitos.filter(e=>--e.t>0);x.cond.forEach(k=>{if(k.t<90)k.t--});x.cond=x.cond.filter(k=>k.t>0);if(x.escudo.t>0){x.escudo.t--;if(!x.escudo.t)x.escudo.v=0}};
  tick(c);A.comb.filter(m=>m.mestreDe===c.id).forEach(tick);
  {const pv=c.cond.find(k=>k.n==='Provocado');if(pv)pv.obriga=false}
  if(c.modo){c.modo.t--;if(c.modo.t<=0){log(A,`⇣ ${c.nome} sai do estágio ${c.modo.est} e fica Exausto.`);c.modo=null;poeCond(c,'Exausto',99)}} /* sai com descanso longo, então dura a luta */
}
function iniciar(A){A.ordem=ordem(A);A.vez=0;A.rodada=1;A.comb.forEach(c=>{c.seq=0});const c=daVez(A);log(A,`戦 Começou a luta. Rodada 1.`);if(c){log(A,`▶ Vez de ${c.nome}.`);comecaTurno(A,c)}return A}
function proximo(A){
  if(!A.ordem.length)return iniciar(A);
  fimTurno(A,daVez(A));
  let i=A.vez+1;
  while(i<A.ordem.length&&!vivo(achar(A,A.ordem[i])))i++;
  if(i>=A.ordem.length){contaPrazoQueda(A);A.rodada++;A.ordem=ordem(A);i=0;log(A,`— Rodada ${A.rodada} —`)}
  if(!A.ordem.length)return A;
  A.vez=i;
  const c=daVez(A);if(c){log(A,`▶ Vez de ${c.nome}.`);comecaTurno(A,c);A.comb.filter(m=>m.mestreDe===c.id).forEach(m=>{m.seq=0})}
  /* caiu no começo do próprio turno (veneno, sangue): a vez segue */
  if(c&&!vivo(c)&&A.ordem.some(id=>vivo(achar(A,id))))return proximo(A);
  return A;
}
/* Exausto: some só a ação que veio da Agilidade. O mínimo de 2 do nível ou da classe fica. */
function acoesFicha(c){
  let n=c.st.acoes||1;
  if(temC(c,'Exausto')&&perk(c,'Estômago de Pedra')<3){
    const nv=+(c.st.nivel||c.nv||1),cls=c.st.cls,min=(nv>=SEQ.jounin&&cls!=='shi')||(cls==='bar'&&nv>=11)||(cls==='tai'&&nv>=26)?2:1;
    n-=Math.max(0,Math.min(n-min,Math.floor((+c.st.agi||0)/SEQ.agi)));
  }
  return n;
}
function acoesDe(c){if(c.mestreDe)return c.parceiro==='marionete'?Math.max(1,c.st.acoes||1):1;let n=acoesFicha(c)+(c.passoTurno||0)+(+c.acaoComando||0);if(c.modo)n+=ESTAGIOS[c.modo.est][2];if(c.st.ritmo&&(c.nTurno||0)%2===0)n++;if(temC(c,'Paralisado (Raiton)'))n--;if(temC(c,'Enrolado no fio'))n--;if(temC(c,'Atordoado')&&!furia(c).imune)n=0;n-=(c.movAcoes||0); /* ações gastas andando além da Agilidade */return Math.max(0,n)}
const cap=x=>Math.min(5,x);
/* camadas de genjutsu: −2 na primeira e −1 a cada camada seguinte */
const penalCamadas=cm=>cm>0?1+cm:0;
/* penalidades que valem em qualquer dado do lutador */
function penal(c,nota){let p=0;
  if(c.st.cls==='nin'&&c.ck<c.st.ckMax*.2){p-=2;nota.push('−2 Exaustão')}
  const cm=camadas(c);if(cm){const v=penalCamadas(cm);p-=v;nota.push(`−${v} genjutsu (${cm} camada${cm>1?'s':''})`)}
  if(temC(c,'Bisturi')&&nota._fis){p-=2;nota.push('−2 Bisturi')}
  return p}
function usaBuff(c,nota,previa=false){if(!c.buffs?.length)return 0;const b=previa?c.buffs[0]:c.buffs.shift();nota.push(`${b.v>0?'+':''}${b.v} ${b.n||'plano'}`);return b.v}
const regraTatica = (acao) => typeof JT_TATICOS !== 'undefined' && Object.hasOwn(JT_TATICOS, acao.nomeTec) ? JT_TATICOS[acao.nomeTec] : null;
const recargaDe = (c, acao) => regraTatica(acao) ? Math.max(0, Number(c?.recargas?.[acao.nomeTec]) || 0) : 0;
const bonusEfeito = (c, campo) => (c?.efeitos || []).reduce((v, e) => v + (e.t > 0 ? Number(e[campo]) || 0 : 0), 0);
// Usos da ação especial. Benefícios contínuos da mesma perk permanecem ativos.
const usosPorLuta={
  'Terremoto':[1,1,2],'Eco de Jutsu':[1,1,2],'Mão Dupla':[1,1,2],'Explosão de Chakra':[1,1,2],
  'Olho Analítico':[1,1,1],'Mente Estrategista':[0,1,2],'Previsão Calculada':[1,1,2],
  'Voz de Comando':[1,2,1],'Coração do Grupo':[1,1,1],'Gato Preto':[1,2,2],
  'Genjutsu Instantâneo':[1,2,1],'Sorte do Diabo':[1,1,1],
  'Kai':[0,0,1],'Medicina de Campo':[0,0,1],'Natureza Moldada':[0,0,1],
  'Jutsu Supremo':[1,1,1],'Presença Esmagadora':[0,1,1],'Pesos de Treino':[0,0,1],'Moeda Viciada':[1,2,3],
};
function limitePerk(c,n){
  return usosPorLuta[n]?.[perk(c,n)-1]||0;
}
function requisitoTecnica(A, autor, acao) {
  if(acao.perkNome || acao.tipo==='habil' && acao.nomeTec==='Sobrecarga' && !acao.item){
    if(!perk(autor,acao.nomeTec))return 'Perk ausente na ficha.';
    const limite=limitePerk(autor,acao.nomeTec);
    if(limite&&(autor.usos[acao.nomeTec]||0)>=limite)return 'Usos da perk esgotados nesta luta.';
    if(acao.nomeTec==='Sobrecarga'){
      if(autor.sobrecarga)return 'Sobrecarga já preparada.';
      if(autor.vida<=Math.ceil(autor.st.vidaMax*.1))return 'Vida insuficiente para preparar Sobrecarga.';
    }
  }
  if(acao.deslocamento&&autor?.usos.shunshin&&!(autor.st.cla==='namikaze'&&autor.usos.shunshin===1))return 'Shunshin já usado neste turno.';
  if(autor?.st?.ctrl&&acao.tipo==='jutsu'&&/^Rasen/.test(acao.nomeTec||'')&&autor.st.ctrl.ramo!=='refino')return 'Precisa de Refino no controle de chakra.';
  const regra = regraTatica(acao);
  if (!regra || !autor) return '';
  if (regra.requerNinken && !A?.comb.some(c => c.mestreDe === autor.id && c.parceiro === 'ninken' && vivo(c))) return 'Gatsūga exige o ninken do usuário ativo na arena.';
  if (regra.soProprio && (acao.alvos?.length !== 1 || acao.alvos[0] !== autor.id)) return 'Esta técnica se aplica ao próprio usuário.';
  if (regra.controle && (acao.alvos?.length !== 1 || !hostil(autor,achar(A,acao.alvos[0])) || !vivo(achar(A,acao.alvos[0])))) return 'Escolha um inimigo ativo para imobilizar.';
  return '';
}
function dadoEfeito(c, nota) {
  const dado = bonusEfeito(c, 'dado');
  for(const e of c.efeitos||[])if(e.t>0&&e.dado)nota.push((e.dado>0?'+':'')+e.dado+' '+e.n);
  return dado;
}
function apoioTatico(A, autor, acao, regra, L) {
  const ids = [...new Set(acao.alvos || [])];
  const alvo = ids.length === 1 ? achar(A, ids[0]) : null;
  if (!vivo(alvo) || alvo.lado !== autor.lado) return 'Escolha um aliado ativo.';
  const gasto = custo('jutsu', acao.rank, autor, acao.maestria);
  if (gasto > autor.ck) return `Chakra insuficiente (${autor.ck} de ${gasto}).`;
  const { limpa, escudo, transfere, ...efeito } = regra.efeito;
  if (transfere && (alvo.id === autor.id || alvo.ck >= alvo.st.ckMax)) return 'Escolha outro aliado com chakra faltando.';
  autor.ck -= gasto;
  L(`✧ ${autor.nome} usa ${acao.nomeTec} em ${alvo.nome} (−${gasto} chakra).`);
  if (transfere) {
    const valor = Math.min(gasto, alvo.st.ckMax - alvo.ck);
    alvo.ck += valor;
    L(`   ↳ ${alvo.nome} recebe ${valor} de chakra.`);
  } else if (limpa) {
    const removidas = alvo.cond.filter(c => limpa.includes(c.n));
    alvo.cond = alvo.cond.filter(c => !limpa.includes(c.n));
    L(removidas.length ? `   ↳ Remove: ${removidas.map(c => c.n).join(', ')}.` : '   ↳ Nenhuma condição compatível.');
  } else if (escudo) {
    const valor = Math.round(alvo.st.vidaMax * escudo / 100);
    if (valor >= alvo.escudo.v) alvo.escudo = { v: valor, t: Math.max(alvo.escudo.t, efeito.t) };
    L(`   ↳ ${alvo.nome} fica com ${alvo.escudo.v} de escudo por ${alvo.escudo.t} turno(s).`);
  } else {
    alvo.efeitos = (alvo.efeitos || []).filter(e => e.n !== acao.nomeTec);
    alvo.efeitos.push({ ...efeito, n: acao.nomeTec });
    L(`   ↳ ${acao.nomeTec} dura ${efeito.t} turnos de ${alvo.nome}.`);
  }
  return '';
}
function propriedadeAssinatura(autor,tipo,usaAssinatura){
  const e=autor?.st.equipamento;
  if(!e||!['precisa','perfurante'].includes(e.propriedade)||tipo!=='arma'||!usaAssinatura||temC(autor,'Desarmado'))return '';
  if(e.tipo==='arma'&&autor.st.cls==='ken'||e.tipo==='marionete'&&autor.parceiro==='marionete')return e.propriedade;
  return '';
}
/* Multiplicadores de dano. Bônus (+%) SOMAM entre si e param no teto DANO_TETO (data.js);
   cortes (×0,5, raspão, Muralha, Vontade Senju), crítico, Jutsu Supremo e ajustes do mestre ficam fora do teto. */
const pctTxt=x=>(x>0?'+':'')+Math.round(x*100)+'%';
function fatorDano(A,autor,alvo,alvoDano,acao,o){
  const {tipo,fis,crit,raspao,carga=0,muralha=0}=o,L=[];let f=1;
  const corte=(x,t)=>{f*=x;L.push([t,'×'+String(+x.toFixed(2)).replace('.',',')])};
  if(fis&&autor.st.cls==='gen')corte(.5,'Corpo de Suporte');
  if(fis&&autor.st.cls==='ken'&&temC(autor,'Desarmado'))corte(.5,'desarmado');
  const B=[],b=(x,t)=>{if(x)B.push([t,x])};
  if(tipo==='jutsu')b(carga/100,'Sobrecarga');
  if(acao.estilo==='pesado'&&autor.st.cls==='ken')b(.3,'estilo Pesado');
  if(acao.elem==='doton'||acao.elem==='fuuton')b(.1,'elemento');
  if(acao.elem==='raiton'&&temC(alvo,'Encharcado (Suiton)'))b(.3,'alvo encharcado');
  if(autor.st.cls==='tai'&&fis&&autor.impeto)b(Math.min([.3,.45,.6][autor.st.assin||0],.1*autor.impeto),'Ímpeto');
  {const ad=adaptacao(autor,alvo);if(ad)b(ad/100+(typeof baransuNivel==='function'?baransuNivel(autor.st.nivel):0),'Adaptação')}
  if((alvo?.analise?.[autor.lado]||0)>=3)b(.2,'Olho Analítico');
  if(fis)b(furia(autor).dano||0,'Fúria da Juventude');
  b(bonusExecutor(autor,alvo,tipo)||0,'Golpe Executor');
  if(autor.modo)b(ESTAGIOS[autor.modo.est][0],'estágio '+autor.modo.est);
  if(autor.olho)b(olhoV(autor,'dano'),autor.olho.nome);
  b((bonusEfeito(autor,'dano')+(fis?bonusEfeito(autor,'danoFisico'):0))/100,'apoio ofensivo');
  /* controle de chakra: no Controle Total, geral + afinado param no teto testado (fonte/balanco-dados.js) */
  {const ct=ctrlDe(autor);let geral=ct&&tipo==='jutsu'?(ct.r.dano[ct.m]||0):0,af=0,afT='';
   if(typeof TATICA!=='undefined')for(const [t,x] of TATICA.danoExtra(A,autor,acao,tipo)){if(/afinado/.test(t)){af=x;afT=t}else b(x,t)}
   if(ct&&ct.ramo==='total'&&typeof BALANCO!=='undefined'){const teto=BALANCO.tetoTotal[ct.m]??1;
     if(geral+af>teto){const antes=geral+af;geral=Math.min(geral,teto);af=Math.max(0,teto-geral);afT=(afT||'afinado com Controle Total')+' · teto do Controle Total '+pctTxt(teto)+' (somava '+pctTxt(antes)+')'}}
   if(geral)b(geral,ct.r.n);if(af||/teto/.test(afT))b(af,afT)}
  if(perk(autor,'Shunshin')===3&&turnoDe(A,autor)&&!autor.mestreDe&&(autor.mov>0||autor.usosT?.Shunshin||autor.usos?.shunshin))b(.2,'Shunshin III');
  if(autor.proxGolpe)b(autor.proxGolpe,'Explosão de Chakra');
  {const danca=perk(autor,'Dança das Lâminas');if(tipo==='arma'&&!acao.fixo&&danca>=2)b(danca===3?.4:.2,'Dança das Lâminas')}
  {const prov=alvo.cond.find(k=>k.n==='Provocado'&&k.mult);if(prov&&achar(A,prov.por)?.lado===autor.lado)b(prov.mult,'Provocado')}
  b(sangueDeGuerra(A,autor,fis),'Sangue de Guerra');
  if(autor.st.cla==='chinoike'&&['jutsu','genjutsu'].includes(tipo))b(temC(alvo,'Sangrando')?.2:.1,'Ferro no Sangue');
  if(autor.st.cla==='hoshigaki'&&fis)b(.1,'Dentes de Tubarão');
  if(autor.st.cla==='yamanaka'&&tipo==='genjutsu')b(.1,'Mente Invasora');
  if(autor.st.cla==='sarutobi'&&tipo==='jutsu'&&acao.elem&&!['neutro','med','cla'].includes(acao.elem))b(.1,'Versatilidade Elemental');
  {const dono=autor.mestreDe?achar(A,autor.mestreDe):autor;if(dono?.st?.cla==='kazekage'&&(tipo==='arma'||autor.mestreDe))b(.1,'Herança Magnética')}
  const soma=B.reduce((t,[,x])=>t+x,0),teto=typeof DANO_TETO==='number'?DANO_TETO:1,usado=Math.min(soma,teto);
  for(const [t,x] of B)L.push([t,pctTxt(x)]);
  if(soma>teto)L.push(['teto de bônus (somava '+pctTxt(soma)+')',pctTxt(teto)]);
  f*=1+usado;
  if(tipo==='jutsu'&&acao.alvos?.length>1&&acao.alvos[0]!==alvo.id){ /* quem está em volta do alvo principal */
    const ex=acao.explosao?[0,.5,.7,1][perk(autor,'Explosão em Área')]:0;
    if(ex)corte(ex,'Explosão em Área');else if(['cone','linha','esfera'].includes(acao.forma))corte(.5,'forma '+FORMAS[acao.forma])}
  if(acao.eco)corte(acao.eco,'Eco de Jutsu');
  if(tipo==='jutsu'&&autor.supremo&&!acao.eco)corte(autor.supremo,'Jutsu Supremo');
  if(autor.aj?.dano)corte(1+autor.aj.dano/100,'ajuste do mestre');
  if(alvoDano.aj?.reduz)corte(1-Math.min(100,alvoDano.aj.reduz)/100,'ajuste do mestre (alvo)');
  if(vontadeSenju(alvoDano))corte(.9,'Vontade Senju');
  if(crit){const anat=perk(autor,'Anatomia Shinobi')===3&&analisado(autor,alvo);corte(anat?2:1.5,anat?'crítico (Anatomia Shinobi)':'crítico')}
  if(raspao)corte(.5,'raspão');
  if(muralha)corte(1-muralha,'Muralha Viva');
  return {f,L};
}
/* formas do jutsu (Avançado, ou Intermediário com Natureza Moldada) */
const FORMAS={projetil:'Projétil',cone:'Cone',linha:'Linha',esfera:'Esfera',barreira:'Barreira'};
const podeForma=(c,m)=>/^(Avançado|Oculto)/.test(m||'')||m==='Intermediário'&&perk(c,'Natureza Moldada')>0;
/* propriedade da arma comprada na loja: vale no golpe com ela, não no arremesso nem no pergaminho */
const propLoja=(c,tipo,o)=>tipo==='arma'&&!o?.assinatura&&!o?.distancia&&!o?.fixo&&!(c?.cond||[]).some(k=>k.n==='Desarmado')&&c?.st?.armaProp||'';
/* passivas de clã com número na arena */
const odioUchiha=(A,c)=>c?.st?.cla==='uchiha'&&!!A?.comb?.some(x=>x.lado===c.lado&&x.id!==c.id&&!x.mestreDe&&(x.caido||x.vida<=0));
const sangueDeGuerra=(A,c,fis)=>fis&&c?.st?.cla==='kaguya'?Math.min(.12,.03*Math.max(0,(A?.rodada||1)-1)):0;
const vontadeSenju=c=>c?.st?.cla==='senju'&&c.vida>0&&c.vida<c.st.vidaMax*.25;
const bonusPunho=(tai,nivel)=>[0,2,3,3][Math.min(3,nivel)]*tai||0;
function ignoraResistencia(autor,acao){
  const punho=acao.tipo==='soco'?[0,.10,.20,.35][perk(autor,'Punho de Aço')]:0;
  const ruptura=acao.tipo==='jutsu'?.25*perk(autor,'Ruptura'):0;
  const arma=propriedadeAssinatura(autor,acao.tipo,acao.assinatura)==='perfurante'||propLoja(autor,acao.tipo,acao)==='perfurante'?.10:0;
  const olho=FISICO.includes(acao.tipo)?olhoV(autor,'ign'):0;
  /* Punho Suave: o que o olho ignora soma com o golpe (teto de 75%) */
  const suave=typeof TENKETSU!=='undefined'&&TENKETSU.golpes[acao.nomeTec]?Math.min(.75,(+acao.ignora||0)+olho):0;
  const afin=acao.tipo==='jutsu'?[0,.10,.20,.35][perk(autor,'Afinidade Primordial')]:0;
  const gume=acao.tipo==='arma'&&!acao.distancia?[0,.10,.20,.35][perk(autor,'Gume de Aço')]:0;
  return Math.max(+acao.ignora||0,punho,ruptura,arma,olho,suave,afin,gume);
}
/* teto de situação (terreno, combo, clima, noite, controle afinado): abre com a patente, testado em fonte/balanco-dados.js */
function tierSituacao(c){const n=+(c?.st?.nivel||c?.nv||1);return n<=25?'Genin':n<=45?'Chūnin':n<=65?'Jōnin':'Kage'}
function tetoSituacao(c){return (typeof BALANCO!=='undefined'&&BALANCO.teto?.[tierSituacao(c)])||2}
function bonusAtaque(A,autor,tipo,extra,alvo,o){
  o=o||{};let b=0;const nota=[];nota._fis=FISICO.includes(tipo);
  if(turnoDe(A,autor)&&!autor.mestreDe){b+=1;nota.push('+1 dono')}
  if(odioUchiha(A,autor)){b+=1;nota.push('+1 Maldição do Ódio')}
  if(tipo==='cura'&&autor.st.cla==='haruno'){b+=2;nota.push('+2 Mãos que Curam')}
  if(tipo==='genjutsu'&&autor.st.cla==='yamanaka'){b+=1;nota.push('+1 Mente Invasora')}
  const cls=autor.st.cls,desarmado=temC(autor,'Desarmado');
  if(cls==='bar'){b+=1;nota.push('+1 Baransu')}
  else if((CLS_TIPO[cls]||[]).includes(tipo)&&!(cls==='ken'&&(desarmado||o.fixo))){b+=2;nota.push('+2 classe')}
  if(adaptacao(autor,alvo)){b++;nota.push('+1 Adaptação')}
  if((alvo?.analise?.[autor.lado]||0)>=2){b++;nota.push('+1 Olho Analítico')}
  if(alvo&&temC(alvo,'Lido')){b+=1;nota.push('+1 Leitura')}
  if(['jutsu','genjutsu'].includes(tipo)&&tenketsuDe(autor)>=TENKETSU.penal){b-=1;nota.push('−1 tenketsu fechados')}
  const m=MAESTRIA[o.maestria];if(m&&m[1]){b+=m[1];nota.push(`${m[1]>0?'+':''}${m[1]} maestria`)}
  const saque=perk(autor,'Saque Relâmpago');
  if(saque&&!feitas(autor)&&turnoDe(A,autor)){const v=Math.min(2,saque);b+=v;nota.push(`+${v} Saque Relâmpago`)}
  if(nota._fis&&furia(autor).dado){b+=1;nota.push('+1 Fúria da Juventude')}
  if(propriedadeAssinatura(autor,tipo,o.assinatura)==='precisa'){b+=1;nota.push('+1 assinatura')}
  else if(propLoja(autor,tipo,o)==='precisa'){b+=1;nota.push('+1 arma precisa')}
  if(autor.olho){const v=olhoV(autor,'atk')+(tipo==='genjutsu'?olhoV(autor,'gen'):0);if(v){b+=v;nota.push('+'+v+' '+autor.olho.nome)}}
  const ctrl=ctrlDe(autor);if(ctrl&&tipo==='jutsu'&&ctrl.r.dado[ctrl.m]){b+=ctrl.r.dado[ctrl.m];nota.push('+'+ctrl.r.dado[ctrl.m]+' '+ctrl.r.n)}
  if(tipo==='jutsu'&&perk(autor,'Clones Sólidos')>=2){b+=1;nota.push('+1 Clones Sólidos')}
  if(tipo==='arma'&&!o.fixo&&perk(autor,'Mão de Gigante')>=2){b+=1;nota.push('+1 Mão de Gigante')}
  if(extra){b+=extra;nota.push((extra>0?'+':'')+extra+' extra')}
  if(cap(b)!==b)nota.push('teto dos bônus: '+b+' → '+cap(b));
  b=cap(b);
  b+=penal(autor,nota);
  b+=rixa(autor,alvo,nota);
  if(typeof TATICA!=='undefined'){const n0=nota.length,t=TATICA.atk(A,autor,alvo,tipo,nota,o),teto=tetoSituacao(autor);
    if(t>teto){nota.push(`teto de situação ${tierSituacao(autor)}: +${t} → +${teto}`);b+=teto}else b+=t}
  if(autor.aj?.atk){b+=autor.aj.atk;nota.push((autor.aj.atk>0?'+':'')+autor.aj.atk+' ajuste do mestre')}
  b+=dadoEfeito(autor,nota)+usaBuff(autor,nota,o.previa)
  const pen=SEQ.pen*(saque===3&&feitas(autor)===1?0:feitas(autor));if(pen)nota.push('−'+pen+' sequência');
  if(temC(autor,'Cego'))nota.push('cego');
  return {b:b-pen,nota};
}
function bonusDefesa(A,alvo,tipo,extra,atk,o){
  let b=0;const nota=[];
  if(odioUchiha(A,alvo)){b+=1;nota.push('+1 Maldição do Ódio')}
  if(temC(alvo,'Guarda quebrada')){nota.push('guarda quebrada')}
  else{
    if(alvo.st.cls==='shi'){b+=2;nota.push('+2 classe')}
    if(alvo.st.cls==='bar'){b+=1;nota.push('+1 Baransu')}
    if(tipo==='aparar'&&alvo.st.cls==='ken'&&!temC(alvo,'Desarmado')){b+=2;nota.push('+2 classe')}
    if(tipo==='bloqueio'&&alvo.st.cla==='akimichi'){b+=2;nota.push('+2 Corpo-Escudo')}
    if(tipo==='esquiva'&&alvo.st.passo){b+=alvo.st.passo;nota.push('+'+alvo.st.passo+' Passo Fantasma')}
    if(adaptacao(alvo,atk)){b++;nota.push('+1 Adaptação')}
    const ol=olhoV(alvo,'def');if(ol){b+=ol;nota.push('+'+ol+' '+alvo.olho.nome)}
  }
  if(extra){b+=extra;nota.push((extra>0?'+':'')+extra+' extra')}
  if(cap(b)!==b)nota.push('teto dos bônus: '+b+' → '+cap(b));
  b=cap(b);
  if(tipo==='negar'&&o?.tipoAtaque==='genjutsu'){
    if(alvo.st.cls==='gen'){b+=2;nota.push('+2 Olhar Atento')}
    if(alvo.st.cla==='namikaze'){b+=2;nota.push('+2 Mente Blindada')}
    const mente=Math.min(2,perk(alvo,'Mente Fortaleza'))*2;
    const kai=perk(alvo,'Kai')>=2?2:0;
    if(mente){b+=mente;nota.push('+'+mente+' Mente Fortaleza')}
    if(kai){b+=kai;nota.push('+2 Kai')}
  }
  if(tipo==='negar'&&o?.tipoAtaque==='jutsu'){
    const selo=[0,0,1,3][perk(atk,'Selo de Domínio')];
    if(selo){b-=selo;nota.push('−'+selo+' Selo de Domínio')}
  }
  const velocidade=perk(atk,'Velocidade Cegante');
  if(tipo==='esquiva'&&velocidade&&atk.st.agi>0&&2*alvo.st.agi<=atk.st.agi){b-=velocidade;nota.push('−'+velocidade+' Velocidade Cegante')}
  if(alvo.st.cls==='tai'&&['jutsu','genjutsu'].includes(o?.tipoAtaque)){b-=1;nota.push('−1 Corpo sem Chakra')}
  if(tipo==='esquiva'&&alvo.st.esqPen){b-=alvo.st.esqPen;nota.push('−'+alvo.st.esqPen+' armadura pesada')}
  if(temC(alvo,'Exposto')){b-=2;nota.push('−2 Exposto')}
  if(tipo==='esquiva'&&temC(alvo,'Agarrado')){b-=2;nota.push('−2 Agarrado')}
  if(o?.tipoAtaque==='genjutsu'){const g=olhoV(alvo,'defGen');if(g){b+=g;nota.push('+'+g+' '+alvo.olho.nome+' contra genjutsu')}}
  if(tipo==='negar'&&o?.tipoAtaque==='genjutsu'){const sutil=perk(atk,'Ilusão Sutil');if(sutil){b-=sutil;nota.push('−'+sutil+' Ilusão Sutil')}}
  b+=rixa(alvo,atk,nota);
  if(typeof TATICA!=='undefined'){const t=TATICA.def(A,alvo,atk,o?.tipoAtaque,o,nota,tipo),teto=tetoSituacao(alvo);
    if(t>teto){nota.push(`teto de situação ${tierSituacao(alvo)}: +${t} → +${teto}`);b+=teto}else b+=t}
  if(alvo.aj?.def){b+=alvo.aj.def;nota.push((alvo.aj.def>0?'+':'')+alvo.aj.def+' ajuste do mestre')}
  b+=penal(alvo,nota)+dadoEfeito(alvo,nota)+usaBuff(alvo,nota,o?.previa);
  return {b,nota};
}
function danoBase(autor,tipo,rank,{distancia=false,nomeTec='',fixo=0}={}){
  if(fixo>0)return fixo; /* pergaminho selado: o dano é de quem selou */
  const m=RKM[rank]?.[0]??1,s=autor.st;
  if(tipo==='soco')return s.soco;if(tipo==='arma')return distancia?Math.max(0,s.arma+([0,0,3,5][perk(autor,'Mira de Agulha')]-[0,2,3,3][perk(autor,'Gume de Aço')])*(s.agi||0)):s.arma; /* Gume é só corpo a corpo */
  if(tipo==='tecnica')return (Math.max(s.soco,s.arma||0)+(s.juken&&typeof TENKETSU!=='undefined'&&TENKETSU.golpes[nomeTec]?s.juken:0))*Math.max(1,m); /* técnica física usa o maior entre soco e arma, e nunca bate menos que ele (rank D = soco) */if(tipo==='jutsu')return s.jut*m;if(tipo==='genjutsu')return s.gen*m;
  if(tipo==='cura')return s.cura*m;if(tipo==='escudo')return 12*s.nin*m;return 0;
}
/* Controle de Chakra (Refino / Controle Total) e modo de olho ligado */
const ctrlDe=c=>{const k=c?.st?.ctrl;if(!k||!k.ramo||typeof CONTROLE_CK==='undefined')return null;const r=CONTROLE_CK[k.ramo];if(!r)return null;const m=Math.max(0,Math.min(2,+k.m||0));return {r,m,ramo:k.ramo}};
const olhoV=(c,campo)=>{const o=c?.olho;return o&&Number(o[campo])||0};
/* custo com a conta aberta: bruto do rank, o que desconta e o que soma (mesma ordem do custo) */
function custoDetalhe(tipo,rank,autor,maestria,nomeTec){
  const c=RKM[rank]?.[1]??0;let v=0;const passos=[];
  if(tipo==='tecnica')v=c/2;else if(['jutsu','genjutsu','cura','escudo'].includes(tipo))v=c;
  if(!v)return {bruto:0,final:0,passos,descontado:0,adicionado:0};
  const bruto=v;
  const passo=(novo,t)=>{const d=Math.round(novo)-Math.round(v);if(d)passos.push([t,d]);v=novo};
  const m=MAESTRIA[maestria];if(m&&m[0]!==1)passo(v*m[0],'maestria '+maestria);
  if(autor){const cls=autor.st.cls,as=autor.st.assin||0;
    if(autor.st.cla==='haruno'&&(tipo==='cura'||tipo==='tecnica'))passo(v*.8,'Controle Perfeito (Haruno)');
    if(cls==='tai'&&(tipo==='jutsu'||tipo==='genjutsu'))passo(v*2,'Pouco Chakra (Taijutsu)');
    if(cls==='tai'&&tipo==='tecnica')passo(v*.5,'Corpo Treinado (Taijutsu)');
    if(cls==='nin'&&tipo==='jutsu')passo(v*(as>=2?.7:.9),'Selos Rápidos (Ninjutsu)');
    const nivel=perk(autor,'Controle Refinado');
    if(nivel&&['jutsu','genjutsu','cura','escudo'].includes(tipo))passo(Math.max(c*.5,v*(1-.1*nivel)),'Controle Refinado '+['','I','II','III'][nivel]+(v*(1-.1*nivel)<c*.5?' (piso de metade)':''));
    const ctrl=ctrlDe(autor);if(ctrl&&['jutsu','genjutsu'].includes(tipo)&&ctrl.r.custo[ctrl.m])passo(v*(1+ctrl.r.custo[ctrl.m]),ctrl.r.n);
    const vSit=v;
    const fg=typeof TATICA!=='undefined'?TATICA.fadiga(autor,nomeTec):0;if(fg&&['jutsu','genjutsu','cura','escudo','tecnica'].includes(tipo))passo(v*(1+fg),'jutsu repetido (fadiga)');
    const ci=typeof TATICA!=='undefined'&&['jutsu','genjutsu','cura','escudo'].includes(tipo)?TATICA.instavel(autor):0;if(ci)passo(v*(1+ci),'chakra instável (lesão)');
    if((autor.cond||[]).some(k=>k.n==='Exausto')&&perk(autor,'Estômago de Pedra')<3&&['jutsu','genjutsu','cura','escudo'].includes(tipo))passo(v*1.25,'Exausto');
    const ce=typeof TATICA!=='undefined'&&['jutsu','genjutsu','cura','escudo'].includes(tipo)?TATICA.ckCusto(autor,nomeTec):null;if(ce&&ce.custo)passo(v*(1+ce.custo),ce.t);
    const tk=tenketsuDe(autor);if(tk&&['jutsu','genjutsu','cura','escudo'].includes(tipo))passo(v*(1+TENKETSU.custo*tk),'tenketsu fechados ('+tk+')');
    /* fadiga, lesão, controle e tenketsu juntos mexem no máximo de −40% a +60% (fonte/balanco-dados.js) */
    {const [mn,mx]=typeof BALANCO!=='undefined'&&BALANCO.custoBanda||[-.4,.6];if(v>vSit*(1+mx))passo(vSit*(1+mx),'teto do custo (+'+Math.round(mx*100)+'% de situação)');else if(v<vSit*(1+mn))passo(vSit*(1+mn),'piso do custo ('+Math.round(mn*100)+'% de situação)')}}
  const final=Math.round(v);
  return {bruto:Math.round(bruto),final,passos,
    descontado:-passos.filter(x=>x[1]<0).reduce((t,x)=>t+x[1],0),adicionado:passos.filter(x=>x[1]>0).reduce((t,x)=>t+x[1],0)};
}
function custo(tipo,rank,autor,maestria,nomeTec){return custoDetalhe(tipo,rank,autor,maestria,nomeTec).final}
/* texto curto: "bruto 150 · −15 Selos Rápidos · −27 Controle Refinado II = 108" */
function custoTexto(tipo,rank,autor,maestria,nomeTec){
  const d=custoDetalhe(tipo,rank,autor,maestria,nomeTec);if(!d.bruto)return '';
  if(!d.passos.length)return 'bruto '+d.bruto+' (sem desconto nem acréscimo)';
  return 'bruto '+d.bruto+' · '+d.passos.map(([t,x])=>(x>0?'+':'−')+Math.abs(x)+' '+t).join(' · ')+' = '+d.final;
}
const COND_EL={katon:['Queimado (Katon)',2],raiton:['Paralisado (Raiton)',1],suiton:['Encharcado (Suiton)',99]};
const ESTILO_KEN={rapido:'Rápido',pesado:'Pesado (+0,3x)',defensivo:'Defensivo',elemental:'Elemental'};

/* Aburame: Marca (1 por alvo, 3 turnos) e Katon queimando a colmeia */
function marca(A,ab,alvo,acao,L){
  const grande=acao.nomeTec==='Kidaichū: Mushikui',dr=grande?ABURAME.drenoGrande:ABURAME.dreno;
  const k=alvo.cond.find(x=>x.n==='Marcado');
  if(!poeCond(alvo,'Marcado',ABURAME.dura,{por:ab.id,dreno:Math.max(k?.dreno||0,dr)}))return;
  alvo.cond=alvo.cond.filter(x=>!['Furtivo','Oculto'].includes(x.n));if(alvo.oculto)alvo.oculto=false;
  L(`   ↳ ${alvo.nome} fica Marcado (${ABURAME.dura} turnos, drena ${dr} de chakra por turno).`)}
function queimaColmeia(A,ab,L){
  let n=0;for(const c of A.comb)for(const k of c.cond)if(k.n==='Marcado'&&k.por===ab.id)n++;
  for(const c of A.comb)c.cond=c.cond.filter(k=>!(k.n==='Marcado'&&k.por===ab.id));
  ab.colmeiaOff=1;L(`   火 O Katon queima a colmeia de ${ab.nome}: ${n} Marca(s) somem e a drenagem fica bloqueada por 1 turno.`)}

/* O mesmo cálculo de redução para a mesa e para o painel de combate. */
function multBloqueio(autor,alvo,fisico){
  const quebra=fisico?perk(autor,'Quebra-Guarda'):0;
  const post=perk(alvo,'Postura de Montanha');
  return quebra?(post===3?2:1):[2,2,3,3][post];
}
const extrasArremesso=(autor,acao)=>acao.tipo==='arma'&&acao.distancia&&!acao.fixo?perk(autor,'Chuva de Aço'):0;
// O escudo pode absorver a primeira parcela, mas o limite de vida vale por acerto.
function limitaAcertos(alvo,parcelas){
  const nivel=perk(alvo,'Inquebrável'),teto=nivel?Math.ceil(alvo.st.vidaMax*[0,.5,.4,.3][nivel]):Infinity;
  let escudo=alvo?.escudo?.v||0;
  return parcelas.map(valor=>{
    const absorvido=Math.min(escudo,valor);
    escudo-=absorvido;
    return absorvido+Math.min(teto,valor-absorvido);
  });
}
function defesaDosAcertos(A,alvo,bruto,op,extras){
  const primeiro=defesaDireta(A,alvo,bruto,op);
  const parcelas=[primeiro.total];
  if(extras){
    const extra=defesaDireta(A,alvo,bruto*.5,op);
    parcelas.push(...Array(extras).fill(extra.total));
    primeiro.passos.push(['Chuva de Aço · acertos extras',extras+' × '+extra.total]);
  }
  const limitados=limitaAcertos(alvo,parcelas);
  primeiro.limitado=limitados.some((v,i)=>v<parcelas[i]);
  primeiro.total=limitados.reduce((a,v)=>a+v,0);
  if(primeiro.limitado)primeiro.passos.push(['Inquebrável · após o limite',primeiro.total]);
  return primeiro;
}
function armaInquebravel(alvo,limitado,L){
  if(limitado&&perk(alvo,'Inquebrável')===3){alvo.inquebravelProx=true;L('Inquebrável: +1 em todos os dados (ataque e defesa) no próximo turno de '+alvo.nome+'.')}
}
function defesaDireta(A, alvo, bruto, { defendendo = false, genjutsu = false, ignora = 0, autor, fisico = false, area = false } = {}) {
  const passos = [];
  if (alvo.st.cls === 'shi') { bruto *= .8; passos.push(['Bastião', '×0,8']); }
  const muralha = A.comb.find((c) => c.lado === alvo.lado && c.id !== alvo.id && c.st.cls === 'shi' && c.postura === 'muralha' && vivo(c));
  if (muralha) { bruto *= .8; passos.push(['Muralha de ' + muralha.nome, '×0,8']); }
  const reducao = Math.max(0, Math.min(80, bonusEfeito(alvo, 'reducao')));
  if (reducao) { bruto *= 1 - reducao / 100; passos.push(['Apoio defensivo', '−' + reducao + '%']); }
  const pele=area&&perk(alvo,'Pele de Ferro')===3?3*(alvo.st.con||0):0;
  if(pele&&!genjutsu)passos.push(['Pele de Ferro em área','+'+pele]);
  const base = genjutsu ? alvo.st.cha : (alvo.st.res||0)+pele;
  const quebra=fisico?perk(autor,'Quebra-Guarda'):0;
  const bloqueio=multBloqueio(autor,alvo,fisico);
  if(defendendo&&quebra)passos.push(['Quebra-Guarda','×'+bloqueio]);
  else if(defendendo&&bloqueio>2)passos.push(['Postura de Montanha','×'+bloqueio]);
  const resistencia = Math.min(bruto / 2, Math.max(0, base || 0) * (1 - Math.max(0, Math.min(1, ignora))) * (defendendo ? bloqueio : 1));
  passos.push(['Após reduções', Math.round(bruto)], ['Resistência efetiva', '−' + Math.round(resistencia)]);
  return { bruto, resistencia, total: Math.round(Math.max(0, bruto - resistencia)), passos };
}

function adaptacao(bar,inimigo){
  if(bar?.st?.cls!=='bar'||!hostil(inimigo,bar)||!bar.adapt?.[inimigo.id])return 0;
  return [10,15,20][Math.min(2,Math.max(0,Math.trunc(Number(bar.st.assin)||0)))];
}
function registraAdaptacao(alvo,origem,vida){
  if(vida<=0||alvo.st.cls!=='bar'||!hostil(origem,alvo)||adaptacao(alvo,origem))return false;
  (alvo.adapt||={})[origem.id]=true;
  return true;
}
function descontaDano(alvo, dano, origem) {
  const escudo = Math.min(alvo.escudo.v, dano);
  if (escudo) {
    alvo.escudo.v -= escudo;
    if (!alvo.escudo.v) alvo.escudo.t = 0;
  }
  const vida = perdeVida(alvo,dano-escudo,hostil(origem,alvo));
  return { escudo, vida, adaptou:registraAdaptacao(alvo,origem,vida) };
}

/* Medo Implantado e Reflexo da Ilusão: ajustes de dado de um lutador contra outro, até o fim da luta */
function rixa(c,outro,nota){
  if(!c||!outro)return 0;let v=0;
  const m=c.medo?.[outro.id];if(m){v-=m;nota.push('−'+m+' Medo Implantado')}
  const r=c.vant?.[outro.id];if(r){v+=r;nota.push('+'+r+' Reflexo da Ilusão')}
  return v;
}
/* contra-ataque de reação (Retaliação, Reflexo de Gato): dano direto, passa pelo escudo */
function contraAtaque(A,de,em,nome,frac,crit,L,tipo='soco'){
  let v=Math.round(Math.max(danoBase(de,'soco','C'),danoBase(de,tipo,'C'))*frac*(crit?1.5:1));
  v=Math.max(0,v-Math.round((em.st.res||0)*.5));
  const [lim]=limitaAcertos(em,[v]);
  if(sorteDoDiabo(em,lim,L))return;
  const {escudo,vida}=descontaDano(em,lim,de);armaInquebravel(em,lim<v,L);
  L(`   ↳ ${nome}: ${de.nome} contra-ataca ${em.nome} com ${vida} de dano${escudo?` (+${escudo} no escudo)`:''}${crit?' · CRÍTICO':''} → ${em.vida}/${em.st.vidaMax}`);
  zerou(A,em,L);
}
/* Sorte do Diabo: 1x por luta, golpe que ia derrubar pode errar */
function sorteDoDiabo(alvo,dano,L){
  const nivel=perk(alvo,'Sorte do Diabo');
  if(!nivel||dano<=0||(alvo.usos['Sorte do Diabo']||0)>=limitePerk(alvo,'Sorte do Diabo')||alvo.vida+(alvo.escudo?.v||0)>dano)return false;
  alvo.usos['Sorte do Diabo']=(alvo.usos['Sorte do Diabo']||0)+1;
  const dt=[0,15,12,8][nivel],d=d20(),ok=d>=dt;
  L(`   ↳ Sorte do Diabo: ${alvo.nome} ia cair. d20=${d} contra ${dt}: ${ok?'o golpe erra':'não adiantou'} (1x por luta).`);
  return ok;
}
/* foraDeHora = o alvo caiu no genjutsu no turno dele mesmo (Reflexo da Ilusão): este turno não conta */
function aplicaGenjutsu(autor,alvo,L,foraDeHora=0){
  /* no máximo 1 camada nova por turno do autor em cada alvo */
  const antes=camadas(alvo),ja=(autor._camT||[]).includes(alvo.id);
  const max=[2,3,4][autor.st.assin||0]||2, c=ja?Math.max(1,antes):Math.min(max,antes+1);
  (autor._camT||=[]).push(alvo.id);
  const prisao=perk(autor,'Prisão Duradoura'),dura=GEN.turnos+[0,1,2,2][prisao];
  const velha=alvo.cond.find(k=>k.n==='Em genjutsu');
  if(!poeCond(alvo,'Em genjutsu',dura+foraDeHora,{c,dor:Math.max(velha?.dor||0,[0,.05,.08,.10][perk(autor,'Dor Fantasma')]),inimigo:hostil(autor,alvo),por:autor.id,firme:prisao===3,quase:false}))return;
  L(alvo.nome+' está em genjutsu: '+c+' camada(s), −'+penalCamadas(c)+' nos dados, por '+dura+' turno(s). Pra sair: DT '+dtGenjutsu(c)+(prisao===3?' duas vezes seguidas':'')+'.');
  const medo=perk(autor,'Medo Implantado');
  if(medo&&hostil(autor,alvo)){const v=Math.min(2,medo);(alvo.medo||={})[autor.id]=Math.max(alvo.medo[autor.id]||0,v);
    L('   ↳ Medo Implantado: '+alvo.nome+' leva −'+v+' contra '+autor.nome+' até o fim da luta.'+(medo===3?' Se o mestre quiser, ele foge ou se rende.':''))}
  const ferida=perk(autor,'Ferida na Mente');
  const limite=ferida>=2?1:2;
  /* uma vez por luta em cada alvo */
  if(ferida&&hostil(autor,alvo)&&antes<limite&&c>=limite&&!(alvo.feridaDe||[]).includes(autor.id)){(alvo.feridaDe||=[]).push(autor.id);
    let txt;
    if(ferida===3)txt='   ↳ Ferida na Mente: '+(poeCond(alvo,'Atordoado',1+foraDeHora,{inimigo:true})?alvo.nome+' fica Atordoado por 1 turno.':alvo.nome+' não se atordoa.');
    else{alvo.perdeAcao=(alvo.perdeAcao||0)+1;txt='   ↳ Ferida na Mente: '+alvo.nome+' perde 1 ação no próximo turno.'}
    if(ferida===3){const g=Math.min(alvo.ck,Math.round(alvo.st.ckMax*.1));alvo.ck-=g;txt+=' Perde '+g+' de chakra.'}
    L(txt)}
}
function imuneAoGolpe(alvo,tipo,rank){
  return tipo==='genjutsu' && ['C','D'].includes(rank) && perk(alvo,'Mente Fortaleza')===3;
}
function refleteGolpe(A,autor,alvo,acao,vida,L){
  const nivel=perk(alvo,'Corpo Endurecido');
  if(!nivel||!hostil(autor,alvo)||!FISICO.includes(acao.tipo)||acao.distancia||vida<=0)return;
  const perda=perdeVida(autor,Math.round(vida*.05*nivel),true);
  registraAdaptacao(autor,alvo,perda);
  L('Corpo Endurecido de '+alvo.nome+': '+perda+' de dano verdadeiro em '+autor.nome+'.');
  zerou(A,autor,L);
}

/* ---------- prévia (não gasta nada): bônus, chances e dano esperado contra UM alvo ---------- */
const validaD20 = (v) => v==null || v===0 || v==='' || !Number.isFinite(Number(v)) ? 0 : Math.max(1,Math.min(20,Math.trunc(Number(v))));
function previa(A,autor,acao,alvo){
  const tipo=acao.tipo,rank=acao.rank||'C',fis=FISICO.includes(tipo),r={};
  const ba=bonusAtaque(A,autor,tipo,+acao.extra||0,alvo,{maestria:acao.maestria,assinatura:acao.assinatura,previa:true,nomeTec:acao.nomeTec,distancia:!!acao.distancia,fixo:!!acao.fixo});
  r.atk=ba;r.base=Math.round(danoBase(autor,tipo,rank,acao));r.custo=custo(tipo,rank,autor,acao.maestria,acao.nomeTec);
  const df=(acao.def||{})[alvo.id]||(alvo.defesaPreparada?{tipo:'bloqueio',d:alvo.defesaPreparada}:{tipo:'nenhuma'});let dt=df.tipo||'nenhuma';
  const oculto=autor.oculto||acao.ocultoMarca;
  if(oculto&&!['nenhuma','kawarimi'].includes(dt))dt='nenhuma';
  if(dt==='negar'&&!['jutsu','genjutsu'].includes(tipo))dt='nenhuma';
  if(dt==='aparar'&&(alvo.st.cls!=='ken'||!fis))dt='nenhuma';
  if(dt==='esquiva'&&(temC(alvo,'Preso')||cegoNaoDesvia(alvo,df)))dt='nenhuma';
  if(dt==='kawarimi'&&alvo.ck<50 || dt==='negar'&&alvo.ck<custoNegar(alvo,tipo,df.rank))dt='nenhuma';
  const marionete = dt==='madeira' && alvo.st.cls==='kug' && A.comb.find(m=>m.mestreDe===alvo.id&&m.parceiro==='marionete'&&vivo(m));
  if(dt==='madeira'&&!marionete)dt='nenhuma';
  const muro=!marionete&&alvo.muralha&&A.rodada<=alvo.muralha.ate?achar(A,alvo.muralha.por):null; /* Muralha Viva */
  const alvoDano = marionete || (vivo(muro)?muro:alvo),noChao=temC(alvo,'Derrubado');
  r.avisos=[];
  if(alvoDano===muro)r.avisos.push('Muralha Viva: '+muro.nome+' toma o golpe no lugar.');
  if(noChao)r.avisos.push('Derrubado: no mínimo raspão, e empate acerta.');
  if(alvo.copias?.n>0&&A.rodada<=alvo.copias.ate)r.avisos.push('Falsa Imagem: 50% de chance de pegar numa das '+alvo.copias.n+' cópia(s).');
  r.dt=dt;
  r.def=dt!=='nenhuma'&&dt!=='madeira'?bonusDefesa(A,alvo,dt,df.extra||0,autor,{previa:true,tipoAtaque:tipo,distancia:!!acao.distancia}):null;
  /* chances: enumera o d20 do ataque e o da defesa (ou usa o valor digitado) */
  const critMin=criticoMinimo(autor,oculto,alvo),pr={erro:0,evitou:0,raspao:0,acerto:0,bloq:0};
  const dadoAtk=validaD20(acao.dAtk),dadoDef=validaD20(df.d);
  const ds=dadoAtk?[dadoAtk]:Array.from({length:20},(_,i)=>i+1),es=dt==='nenhuma'?[0]:(dadoDef?[dadoDef]:Array.from({length:20},(_,i)=>i+1));
  for(const atk of ds)for(const dd of es){
    const crit=atk>=critMin,totA=Math.max(0,atk+ba.b);let res='acerto';
    if(atk===1)res='erro';
    else if(dt!=='nenhuma'&&dt!=='madeira'){const totD=Math.max(0,dd+r.def.b);
      if(crit)res=dt==='bloqueio'?'bloq':'acerto';else if(totD>totA)res=dt==='bloqueio'?'bloq':'evitou';else if(totD===totA)res='raspao';else res=dt==='bloqueio'?'bloq':'acerto'
      if(noChao)res=res==='evitou'?'raspao':res==='raspao'?'acerto':res}
    pr[res]++}
  const n=ds.length*es.length;for(const k in pr)pr[k]=Math.round(pr[k]/n*100);r.pr=pr;
  /* dano em cada resultado (mesma ordem do golpe de verdade, sem sorteio) */
  const dano=(res,crit)=>{
    if(imuneAoGolpe(alvo,tipo,rank))return {v:0,P:[['Mente Fortaleza III','Imune a genjutsu de rank '+rank]]};
    let d=danoBase(autor,tipo,rank,acao);const P=[['dano base',Math.round(d)]];
    const punho=['soco','tecnica'].includes(tipo)&&perk(autor,'Punho de Aço');
    if(punho&&autor.st.tai){
      const acrescimo=bonusPunho(autor.st.tai,punho)*(tipo==='tecnica'?(RKM[rank]?.[0]||1):1);
      P.push(['Punho de Aço '+['','I','II','III'][punho]+' · incluído na base','+'+Math.round(acrescimo)]);
    }
    const fd=fatorDano(A,autor,alvo,alvoDano,acao,{tipo,fis,crit,raspao:res==='raspao',carga:tipo==='jutsu'?(autor.sobrecarga||0):0,muralha:alvoDano===muro?alvo.muralha.reduz:0});
    d*=fd.f;P.push(...fd.L);
    const ignora=fis&&autor.st.cls==='iya'?1:ignoraResistencia(autor,acao);
    const defesa=defesaDosAcertos(A,alvoDano,d,{ defendendo:res==='bloq', genjutsu:tipo==='genjutsu', ignora,autor,fisico:fis,area:acao.alvos?.length>1 },extrasArremesso(autor,acao));
    return {v:defesa.total,P:P.concat([['dano antes da resistência',Math.round(d*(1+extrasArremesso(autor,acao)*.5))]],defesa.passos)};
  };
  const D={acerto:dano('acerto',false),raspao:dano('raspao',false),crit:dano('acerto',true),bloq:dano('bloq',false),critBloq:dano('bloq',true)};
  r.dano={acerto:D.acerto.v,raspao:D.raspao.v,crit:D.crit.v,bloq:D.bloq.v,critBloq:D.critBloq.v};
  r.conta={acerto:D.acerto.P,raspao:D.raspao.P,crit:D.crit.P,bloq:D.bloq.P,critBloq:D.critBloq.P};
  r.escudo=alvoDano.escudo.v||0;
  r.alvoDano=alvoDano.id;
  return r;
}

/* Cego só desvia de quem ouve ou sente: Sensor ignora, e o mestre pode liberar (df.sente) */
const cegoNaoDesvia=(c,df)=>temC(c,'Cego')&&!perk(c,'Sensor')&&!df?.sente;
/* negar custa o chakra do rank; Kai deixa pela metade contra genjutsu */
const custoNegar=(c,tipoAtaque,rank)=>Math.round((RKM[rank||'C']?.[1]??150)*(tipoAtaque==='genjutsu'&&perk(c,'Kai')?.5:1));
/* Além da Reserva: quanto de vida paga o chakra que falta (null = não dá) */
function vidaPorChakra(autor,tipo,gasto){
  if(gasto<=autor.ck)return 0;
  const nivel=perk(autor,'Além da Reserva');
  if(!nivel||!['jutsu','genjutsu','controle'].includes(tipo))return null;
  const v=Math.ceil((gasto-autor.ck)*[0,2,1,1][nivel]);
  return v>=autor.vida?null:v;
}
function pagaChakra(autor,tipo,gasto,L){
  const vida=vidaPorChakra(autor,tipo,gasto);
  if(vida===null)return `Chakra insuficiente (${autor.ck} de ${gasto}).`;
  if(!vida){autor.ck-=gasto;return ''}
  if(perk(autor,'Além da Reserva')===3)autor.vidaPaga=(autor.vidaPaga||0)+vida;
  perdeVida(autor,vida);autor.ck=0;
  L(`血 Além da Reserva: ${autor.nome} paga ${vida} de vida pelo chakra que faltava.`);
  return '';
}
/* o que a condição impede. O mestre pode resolver mesmo assim (acao.forca) */
const TIPOS_ATAQUE=[...FISICO,'jutsu','genjutsu','controle'];
function travaCondicao(A,c,acao){
  const t=acao.tipo;
  if(temC(c,'Preso')){
    if(FISICO.includes(t))return `${c.nome} está Preso: não ataca com o corpo. Pode se soltar (1 ação), bloquear, usar Kawarimi ou jutsu sem selo de mão.`;
    if((['jutsu','genjutsu','cura','escudo','controle'].includes(t)||t==='apoio'&&acao.nomeTec)&&!acao.semSelo&&!(t==='genjutsu'&&c.instantaneo))return `${c.nome} está Preso e não faz selo de mão. Só vale jutsu sem selo.`;
    if(acao.deslocamento||acao.perkNome==='Shunshin')return `${c.nome} está Preso e não se move.`;
  }
  if(!TIPOS_ATAQUE.includes(t))return '';
  const alvos=acao.alvos||[],medo=c.cond.find(k=>k.n==='Amedrontado');
  if(medo?.por&&alvos.includes(medo.por))return `${c.nome} está Amedrontado e não ataca ${achar(A,medo.por)?.nome||'quem causou o medo'}.`;
  const pv=c.cond.find(k=>k.n==='Provocado'&&k.obriga),quem=pv&&achar(A,pv.por);
  if(vivo(quem)&&!alvos.includes(quem.id))return `${c.nome} está Provocado: neste turno tem que atacar ${quem.nome}.`;
  return '';
}
/* quem sabe Medicina trata sangramento e veneno; o médico (Iyashino) trata também o resto */
const trataveis=c=>c?.st?.cls==='iya'?['Sangrando','Envenenado','Cego','Chakra bloqueado','Tenketsu fechados']:perk(c,'Medicina de Campo')?['Sangrando','Envenenado']:[];
/* o que um item da bolsa faz sozinho na luta */
function efeitoItem(it){
  const n=String(it?.n||''),num=/(\d+) de (?:chakra|vida)/i.exec(it?.nota||'');
  const e=/ant[ií]doto/i.test(n)?'antidoto':/p[ií]lula.*sangue/i.test(n)?'vida':/p[ií]lula/i.test(n)?'ck':/bomba de luz/i.test(n)?'luz':/kit/i.test(n)&&num?'vida':'';
  return e?{e,v:num?+num[1]:0}:null;
}
function usaItem(A,autor,acao,it,L){
  const fx=efeitoItem(it);if(!fx)return '';
  const marcados=(acao.alvos||[]).map(id=>achar(A,id)).filter(vivo);
  if(fx.e==='luz'){
    const ini=marcados.filter(c=>hostil(autor,c));if(!ini.length)return 'Marque quem está olhando pro clarão.';
    for(const c of ini)if(poeCond(c,'Cego',1,{inimigo:true}))L(`   ↳ ${c.nome} fica Cego por 1 turno.`);
    return '';
  }
  const alvo=marcados[0]||autor;if(hostil(autor,alvo))return 'Escolha um aliado ou você mesmo.';
  if(fx.e==='antidoto'){
    if(!temC(alvo,'Envenenado'))return alvo.nome+' não está Envenenado.';
    alvo.cond=alvo.cond.filter(k=>k.n!=='Envenenado');L(`   ↳ ${it.n} tira o Envenenado de ${alvo.nome}.`);return '';
  }
  const v=Math.max(0,Math.round(+acao.quantia||fx.v||0));
  if(!v)return `O mestre define quanto ${it.n} recupera.`;
  if(fx.e==='ck'){const g=Math.min(v,alvo.st.ckMax-alvo.ck);alvo.ck+=g;L(`   ↳ ${alvo.nome} recupera ${g} de chakra.`)}
  else{const cv=curaVida(alvo,v);L(`   ↳ ${alvo.nome} recupera ${cv.v} de vida${cv.notas.length?' · '+cv.notas.join(', '):''}.`)}
  return '';
}

/* ações de apoio sem alvo inimigo */
function apoio(A,autor,acao,L){
  if(acao.tipo==='habil'){const g=Math.max(0,Math.round(+acao.custo||0));if(g>autor.ck)return `Chakra insuficiente (${autor.ck} de ${g}).`;
    const it=acao.item&&(autor.itens||[]).find(x=>x.id===acao.item);if(it&&it.usos!=null&&it.usos!==''&&+it.usos<=0)return `${it.n}: sem usos.`;
    if(it){
      const linhas=[];const erro=usaItem(A,autor,acao,it,t=>linhas.push(t));if(erro)return erro;
      if(perk(autor,'Ambidestro')===3&&!acao.livre&&!autor.usosT?.item){(autor.usosT||={}).item=1;acao.gratis=true;linhas.push('   ↳ Ambidestro III: o item não gasta a ação.')}
      acao._linhas=linhas;
    }
    if(acao.nomeTec==='Sobrecarga'&&!acao.item){
      const perda=perdeVida(autor,Math.ceil(autor.st.vidaMax*.1));
      autor.sobrecarga=[0,30,50,100][perk(autor,'Sobrecarga')];
      L(autor.nome+' prepara Sobrecarga: −'+perda+' de vida, +'+autor.sobrecarga+'% no próximo jutsu ofensivo.');
      return '';
    }
    if(acao.clanHab==='calorias'){
      if(autor.st.cla!=='akimichi')return 'Só Akimichi.';
      if((autor.calorias||0)>=2)return 'Já comeu 2 vezes nesta luta.';
      const v=Math.round(autor.st.ckMax*.2);autor.ck=Math.min(autor.st.ckMax,autor.ck+v);autor.calorias=(autor.calorias||0)+1;
      L(`肉 Reserva Calórica: ${autor.nome} come e recupera ${v} de chakra (${autor.calorias}/2).`);return '';
    }
    if(acao.clanHab==='tatico'){
      if(autor.st.cla!=='nara')return 'Só Nara.';
      if(autor.usouTatico)return 'Gênio Tático já usado nesta luta.';
      const alvo=achar(A,acao.alvos?.[0]);
      if(!vivo(alvo)||hostil(autor,alvo)||alvo.id===autor.id)return 'Escolha um aliado.';
      const i=A.ordem.indexOf(alvo.id);if(i<0)return alvo.nome+' não está na ordem desta rodada.';
      if(i<=A.vez)return alvo.nome+' já agiu nesta rodada.';
      A.ordem.splice(i,1);A.ordem.splice(A.vez+1,0,alvo.id);autor.usouTatico=true;
      L(`♟ Gênio Tático: ${alvo.nome} age logo depois de ${autor.nome}.`);return '';
    }
    if(acao.olho){
      if(autor.olho&&autor.olho.id===acao.olho.id){L(`眼 ${autor.nome} desliga o ${autor.olho.nome}.`);autor.olho=null;return ''}
      const o=acao.olho,ck=Math.round(o.custo||0);if(ck>autor.ck)return `Chakra insuficiente pra ligar (${autor.ck} de ${ck}).`;
      autor.ck-=ck;autor.olho={...o};
      L(`眼 ${autor.nome} ativa o ${o.nome} (${o.est}, ${o.maestria})${ck?` −${ck} chakra`:''}: ${[o.def?'+'+o.def+' na defesa':'',o.atk?'+'+o.atk+' no ataque':'',o.gen?'+'+o.gen+' no genjutsu':'',o.ign?'golpes físicos ignoram '+Math.round(o.ign*100)+'% da resistência':'',o.antiOculto?'enxerga o Oculto':''].filter(Boolean).join(', ')}.`);
      return '';
    }
    if(acao.nomeTec==='Olhar Atento'&&!acao.perkNome){
      const alvo=achar(A,acao.alvos?.[0]);
      if(autor.st.cls!=='gen')return 'Olhar Atento é da classe Genjutsu.';
      if(!vivo(alvo)||hostil(autor,alvo))return 'Escolha um aliado.';
      if(!camadas(alvo))return alvo.nome+' não está em genjutsu.';
      alvo.cond=alvo.cond.filter(k=>k.n!=='Em genjutsu');
      L(`眼 Olhar Atento: ${autor.nome} toca ${alvo.nome} e quebra o genjutsu.`);
      return '';
    }
    if(acao.perkNome && acao.arbitragem){
      const e=acao.arbitragem,alvo=achar(A,acao.alvos?.[0])||autor;
      const limites={dado:20,dano:1000,t:99};
      if(Object.entries(limites).some(([k,max])=>!Number.isInteger(e[k])||Math.abs(e[k])>max)||e.t<1||e.dano < -100)return 'Modificador fora do intervalo.';
      if(e.dado||e.dano){
        alvo.efeitos=(alvo.efeitos||[]).filter(x=>!(x.n===acao.nomeTec&&x.de===autor.id));
        alvo.efeitos.push({n:acao.nomeTec,de:autor.id,t:e.t,dado:e.dado,dano:e.dano});
      }
      L(autor.nome+' · '+acao.nomeTec+' em '+alvo.nome+': '+(e.nota||'resolução do mestre')+' (d20 '+e.dado+', dano '+e.dano+'%, '+e.t+' turno(s)).');
    }
    const nivel=perk(autor,acao.perkNome),uso=nivel&&typeof usoPerk==='function'?usoPerk(acao.perkNome,nivel):'';
    if(uso==='p'&&!acao.arbitragem)return `${acao.perkNome} é passiva: já vale sozinha quando a situação acontece.`;
    if(nivel){
      const nome=acao.perkNome,limite=limitePerk(autor,nome);
      const alvo=achar(A,acao.alvos?.[0]);
      if(limite&&(autor.usos[nome]||0)>=limite)return `${nome}: já usou ${limite}x nesta luta.`;
      if(usosPorLuta[nome]&&!limite&&uso!=='c')return `${nome}: o nível ${nivel} não tem uso ativo na luta.`;
      const erro=uso==='c'?'':perkAtivo(A,autor,nome,nivel,alvo,L,acao); /* nível de cena só vai pro registro */
      if(erro)return erro;
      if(nome==='Voz de Comando'||nome==='Gato Preto'){
        const aliado=nome==='Voz de Comando';
        if(!vivo(alvo)||hostil(autor,alvo)===aliado||(aliado&&alvo.id===autor.id))return aliado?'Escolha outro aliado.':'Escolha um inimigo.';
        if(aliado&&nivel===3){alvo.acaoComando=(+alvo.acaoComando||0)+1;L(alvo.nome+' ganha uma ação até o fim do próximo turno em que agir.')}
        else {const v=aliado?nivel+1:-(nivel+1);alvo.buffs.push({v,de:autor.id,n:nome});L(nome+': '+v+' no próximo dado de '+alvo.nome+'.')}
      }
      if(nome==='Coração do Grupo'){
        for(const c of A.comb.filter(c=>c.lado===autor.lado&&vivo(c))){
          const ganho=curaVida(c,Math.round(c.st.vidaMax*nivel*.1)).v;
          if(nivel>=2)c.cond=c.cond.filter(x=>!['Amedrontado','Atordoado'].includes(x.n));
          if(nivel===3)poeEfeito(c,{n:nome,t:2,dado:1});
          L(c.nome+' recupera '+ganho+' de vida.');
        }
      }
      if(limite){autor.usos[nome]=(autor.usos[nome]||0)+1;L(nome+': '+autor.usos[nome]+'/'+limite+' uso(s) nesta luta.')}
    }
    if(acao.deslocamento)autor.usos.shunshin=autor.st.cla==='namikaze'?(+autor.usos.shunshin||0)+1:true;
    autor.ck-=g;const al=(acao.alvos||[]).map(id=>achar(A,id)).filter(Boolean);
    L(`技 ${autor.nome} usa ${acao.nomeTec||'uma habilidade'}${g?` (−${g} chakra)`:''}${al.length?' em '+al.map(a=>a.nome).join(', '):''}${acao.livre?' (não gasta ação)':''}.`);
    if(acao.txt)L(`   ↳ ${acao.txt}`);
    for(const t of acao._linhas||[])L(t);
    if(it&&it.usos!=null&&it.usos!==''){it.usos=+it.usos-1;L(`   ↳ ${it.n}: restam ${it.usos} uso(s).`)}
    return ''}
  if(acao.tipo==='plano'){if(autor.st.cls!=='chi')return 'Só o Chisei prepara planos.';const mx=1+(autor.st.assin||0);if(autor.planos>=mx)return `Já tem ${mx} plano(s) pronto(s).`;autor.planos++;L(`巻 ${autor.nome} prepara um plano (${autor.planos}/${mx}).`);return ''}
  if(acao.tipo==='alem'){const est=acao.est||'I';if(!ESTAGIOS[est])return 'Estágio inválido.';const [,esc]=ESTAGIOS[est];autor.modo={est,t:acao.dur||4};const v=Math.round(autor.st.vidaMax*esc);autor.escudo={v:Math.max(autor.escudo.v,v),t:acao.dur||4};L(`力 ${autor.nome} libera o estágio ${est}${acao.nomeTec?' ('+acao.nomeTec+')':''}: +${String(ESTAGIOS[est][0]).replace('.',',')}x de dano e escudo de ${v}. Testa Controle a cada turno.`);return ''}
  return null;
}

/* perks de uso ativo (aba Habil. da arena). Devolve texto de erro ou '' */
function testeContra(dt,c){const d=d20(),b=perk(c,'Sangue Grosso')?2:0;return {d,passou:d+b>=dt,txt:`d20=${d}${b?' +2 Sangue Grosso':''} contra DT ${dt}`}}
function perkAtivo(A,autor,nome,nivel,alvo,L,acao={}){
  const inimigo=()=>vivo(alvo)&&hostil(autor,alvo),aliado=()=>vivo(alvo)&&!hostil(autor,alvo)&&alvo.id!==autor.id,T=(autor.usosT||={});
  if(nome==='Terremoto'){
    const golpe=Math.max(0,Math.round(+acao.arbitragem?.golpe||0)),em=(acao.arbitragem?.todos?A.comb:(acao.alvos||[]).map(id=>achar(A,id))).filter(c=>vivo(c)&&hostil(autor,c));
    if(!em.length)return 'Marque os inimigos que estão na área.';
    for(const c of em){
      if(golpe){const d=defesaDireta(A,c,golpe*(nivel>=2?1.25:1),{autor,fisico:true,area:true}).total,[lim]=limitaAcertos(c,[d]);
        if(!sorteDoDiabo(c,lim,L)){const r=descontaDano(c,lim,autor);armaInquebravel(c,lim<d,L);L(`   ↳ Terremoto: ${c.nome} leva ${r.vida} de dano${r.escudo?` (+${r.escudo} no escudo)`:''}${nivel>=2?' (+25%)':''}.`);zerou(A,c,L)}}
      if(nivel>=2){(c.buffs||=[]).push({v:-2,de:autor.id,n:nome});L(`   ↳ Terremoto: −2 no próximo dado de ${c.nome}.`)}
    }
    return ''}
  if(nome==='Eco de Jutsu'){
    const u=autor.ultimoJutsu;
    if(!u)return 'Eco de Jutsu repete o último jutsu de dano: lance um antes.';
    if(autor.par)return 'Eco de Jutsu não entra no par da Natureza Moldada.';
    const pedidos=(acao.alvos||[]).filter(id=>hostil(autor,achar(A,id))),em=(pedidos.length?pedidos:u.alvos).filter(id=>vivo(achar(A,id)));
    if(!em.length)return 'Escolha um inimigo ativo.';
    const r=agir(A,{...u,autor:autor.id,alvos:em,eco:[0,.5,.75,1][nivel],livre:true,forca:true,dAtk:acao.dAtk,def:acao.def||{}});
    if(!r.ok)return r.erro;
    L(`響 Eco de Jutsu: ${autor.nome} repete ${u.nomeTec||'o último jutsu'} com ${[0,50,75,100][nivel]}% do dano.`);r.linhas.forEach(L);
    return ''}
  if(nome==='Kai'){
    const c=vivo(alvo)?alvo:autor;if(hostil(autor,c))return 'Escolha você ou um aliado.';
    if(!camadas(c))return c.nome+' não está em genjutsu.';
    c.cond=c.cond.filter(k=>k.n!=='Em genjutsu');L(`解 Kai: ${autor.nome} quebra o genjutsu de ${c.nome} sem teste.`);return ''}
  if(nome==='Transferência'){
    if(!aliado())return 'Escolha outro aliado.';
    if(nivel===3&&T[nome])return 'Transferência sem gastar ação: 1x por turno.';
    const max=Math.round(autor.st.ckMax*(nivel===1?.2:.4)),v=Math.min(Math.round(+acao.quantia||0)||max,max,autor.ck,alvo.st.ckMax-alvo.ck);
    if(v<=0)return alvo.ck>=alvo.st.ckMax?alvo.nome+' já está com o chakra cheio.':'Sem chakra pra passar.';
    autor.ck-=v;alvo.ck+=v;T[nome]=1;L(`渡 Transferência: ${autor.nome} passa ${v} de chakra pra ${alvo.nome}.`);return ''}
  if(nome==='Explosão de Chakra'){
    const solta=temC(autor,'Agarrado');autor.cond=autor.cond.filter(k=>k.n!=='Agarrado');
    if(nivel>=2)autor.proxGolpe=.2;
    L(`爆 Explosão de Chakra: ${autor.nome} empurra os inimigos colados (mova as peças)${solta?' e se solta do agarrão':''}${nivel>=2?'. O próximo golpe causa +20%':''}.`);
    for(const c of A.comb)if(vivo(c)&&hostil(autor,c)&&perk(c,'Postura de Montanha'))L(`   ↳ Postura de Montanha: ${c.nome} não é empurrado.`);
    return ''}
  if(nome==='Genjutsu Instantâneo'){
    if(autor.instantaneo)return 'O próximo genjutsu já sai sem selos.';
    autor.instantaneo=nivel===3?2:1;L(`瞬 Genjutsu Instantâneo: o próximo genjutsu de ${autor.nome} sai sem selos${nivel===3?' e sem gastar ação':''}.`);return ''}
  if(nome==='Mente Estrategista'&&nivel>=2){
    if(!aliado())return 'Escolha outro aliado.';
    alvo.acaoComando=(+alvo.acaoComando||0)+1;L(`策 Mente Estrategista: ${alvo.nome} ganha uma ação até o fim do próximo turno em que agir.`);return ''}
  if(nome==='Previsão Calculada'){
    if(nivel>=2){if(!vivo(alvo)||hostil(autor,alvo))return 'Escolha o aliado que vai agir com a informação.';
      if(!acao.arbitragem?.dado)(alvo.buffs||=[]).push({v:2,de:autor.id,n:nome})}
    L(`読 Previsão Calculada: o mestre conta a próxima ação de um inimigo${nivel>=2?`. ${alvo.nome} ganha +2 no próximo dado`:''}.`);return ''}
  if(nome==='Medicina de Campo'&&nivel===3){
    if(!alvo?.caido||hostil(autor,alvo)||!alvo.queda||!['pendente','pronto','critico'].includes(alvo.queda.estado))return 'Escolha um aliado caído que ainda não está estável.';
    Object.assign(alvo.queda,{estado:'estavel',turnos:0});L(`医 Medicina de Campo: ${autor.nome} estabiliza ${alvo.nome} sem teste.`);return ''}
  if(nome==='Armadilheiro'){
    if(!inimigo())return 'Escolha quem caiu na armadilha.';
    const d=defesaDireta(A,alvo,10*(autor.st.men||0),{autor}).total,[lim]=limitaAcertos(alvo,[d]);
    if(sorteDoDiabo(alvo,lim,L))return '';
    const r=descontaDano(alvo,lim,autor);armaInquebravel(alvo,lim<d,L);(alvo.buffs||=[]).push({v:-2,de:autor.id,n:nome});
    L(`罠 Armadilha de ${autor.nome}: ${alvo.nome} leva ${r.vida} de dano${r.escudo?` (+${r.escudo} no escudo)`:''} e −2 no próximo dado.`);zerou(A,alvo,L);return ''}
  if(nome==='Pergaminho de Armazenamento'&&nivel===3){
    if(T[nome])return 'Arma selada: 1x por turno.';
    T[nome]=1;autor.selada=true;L(`巻 ${autor.nome} abre o pergaminho: o próximo ataque com arma neste turno não gasta ação.`);return ''}
  if(nome==='Shunshin'&&nivel>=2){
    if(T[nome])return 'Teleporte curto: 1x por turno.';
    T[nome]=1;L(`瞬 Shunshin: ${autor.nome} se teleporta curto (mova a peça)${nivel===3?'. O ataque deste turno causa +20%':''}.`);return ''}
  if(nome==='Natureza Moldada'&&nivel===3){
    if(autor.supremo)return 'Jutsu Supremo não entra no par.';
    autor.par={};L(`術 Natureza Moldada: ${autor.nome} vai lançar dois jutsus na mesma ação. O segundo precisa de outra forma ou outro elemento.`);return ''}
  if(nome==='Jutsu Supremo'){if(autor.par)return 'Jutsu Supremo não entra no par da Natureza Moldada.';autor.supremo=nivel>=2?3:2;L(`撃 Jutsu Supremo: o próximo jutsu de ${autor.nome} causa ×${autor.supremo}${nivel===3?' (depois −2 em todos os dados dele por 3 turnos)':''}.`);return ''}
  if(nome==='Mão Dupla'){
    const u=autor.ultimaCura;
    if(!u)return 'Mão Dupla repete a última cura de jutsu: cure alguém antes.';
    if(!aliado())return 'Escolha outro aliado.';
    if(alvo.id===u.alvo)return 'Mão Dupla vai em outro alvo, não em quem recebeu a última cura.';
    const cv=curaVida(alvo,Math.round(u.v*[0,.5,.75,1][nivel]),{cirurgiao:cirurgiaoDe(autor),limpa:perk(autor,'Mãos de Cura')});
    L(`癒 Mão Dupla: ${autor.nome} repete a cura em ${alvo.nome} com ${[0,50,75,100][nivel]}%: +${cv.v} de vida (${alvo.vida}/${alvo.st.vidaMax})${cv.notas.length?' · '+cv.notas.join(', '):''}.`);
    return ''}
  if(nome==='Olho Analítico'){
    if(!inimigo())return 'Escolha um inimigo.';
    (alvo.analise||={})[autor.lado]=Math.max(alvo.analise[autor.lado]||0,nivel);
    L(`読 Olho Analítico: ${autor.nome} estuda ${alvo.nome}. O mestre conta uma fraqueza e uma afinidade dele.${nivel>=2?' O lado de '+autor.nome+' ganha +1 no dado de ataque contra ele':''}${nivel===3?' e causa +20% de dano nele':''}${nivel>=2?' até o fim da luta.':''}`);
    return ''}
  if(nome==='Pesos de Treino'){autor.acaoComando=(+autor.acaoComando||0)+1;if(Number.isFinite(autor.acoesT))autor.acoesT++;L(`重 ${autor.nome} tira os pesos: +1 ação neste turno.`);return ''}
  if(nome==='Moeda Viciada'){const d=validaD20(acao.dAtk);L(`銭 Moeda Viciada: ${autor.nome} inverte um dado${nivel===3?' (pode ser de inimigo)':''}: ${d?`${d} vira ${21-d}`:'ele vira 21 − valor'}.`);return ''}
  if(nome==='Provocação'){
    if(!inimigo())return 'Escolha um inimigo.';
    const t=testeContra(13,alvo);
    if(t.passou){L(`挑 Provocação: ${alvo.nome} resiste (${t.txt}).`);return ''}
    if(!poeCond(alvo,'Provocado',nivel===3?2:1,{por:autor.id,mult:nivel===3?.2:0,inimigo:true,obriga:true}))return '';
    if(nivel>=2)poeEfeito(alvo,{n:'Provocação',de:autor.id,t:2,dado:nivel===3?-2:-1});
    L(`挑 Provocação: ${alvo.nome} falha (${t.txt}) e tem que atacar ${autor.nome} no próximo turno${nivel>=2?`, com ${nivel===3?'−2':'−1'} nos dados`:''}${nivel===3?' e recebe +20% de dano do grupo':''}.`);
    return ''}
  if(nome==='Presença Esmagadora'){
    const alvos=A.comb.filter(c=>vivo(c)&&hostil(autor,c));const caiu=[];
    for(const c of alvos){const t=testeContra(13,c);if(!t.passou){poeEfeito(c,{n:'Presença Esmagadora',de:autor.id,t:2,dado:-2});caiu.push(`${c.nome} (${t.d})`)}}
    L(`眼 Presença Esmagadora: ${caiu.length?caiu.join(', ')+' falham e levam −2 por 2 turnos':'ninguém se abala'}.${nivel===3&&caiu.length?' Os fracos podem fugir ou se render (mestre decide).':''}`);
    return ''}
  if(nome==='Falsa Imagem'){autor.copias={n:nivel>=2?2:1,ate:A.rodada+(nivel===3?2:0)};L(`鏡 Falsa Imagem: ${autor.nome} cria ${autor.copias.n} cópia(s) ilusória(s)${nivel===3?' por 3 rodadas':' até o fim da rodada'}.`);return ''}
  if(nome==='Agarrão'){
    if(!inimigo())return 'Escolha um inimigo.';
    if(!poeCond(alvo,'Agarrado',2,{por:autor.id,dano:nivel>=2,inimigo:true}))return '';
    if(nivel===3)poeCond(alvo,'Atordoado',1,{inimigo:true});
    L(`組 Agarrão: ${alvo.nome} fica Agarrado (−2 na esquiva${nivel>=2?', dano de técnica por turno':''}${nivel===3?', Atordoado 1 turno':''}).`);
    return ''}
  if(nome==='Fio de Aço'){
    if(!inimigo())return 'Escolha um inimigo.';
    if(!poeCond(alvo,'Preso',1,{inimigo:true,por:autor.id}))return '';
    if(nivel>=2)poeCond(alvo,'Enrolado no fio',1,{inimigo:true});
    L(`糸 Fio de Aço: ${alvo.nome} fica Preso${nivel>=2?' e perde 1 ação':''}${nivel===3?'. O fio conduz o elemento da sua afinidade (mestre aplica)':''}.`);
    return ''}
  if(nome==='Muralha Viva'){
    if(!vivo(alvo)||hostil(autor,alvo)||alvo.id===autor.id)return 'Escolha um aliado.';
    alvo.muralha={por:autor.id,ate:A.rodada+1,reduz:nivel>=2?.3:0};
    L(`盾 Muralha Viva: ${autor.nome} vai tomar o próximo golpe destinado a ${alvo.nome}${nivel>=2?' com 30% menos dano':''}.${nivel===3?' Inimigos testam DT 14 ou atacam '+autor.nome+' (mestre decide).':''}`);
    return ''}
  return '';
}
/* resolve uma ação inteira */
function agir(A,acao){
  const autor=achar(A,acao.autor);if(!vivo(autor))return {ok:false,erro:'Quem age está fora da luta.'};
  const tipo=acao.tipo,rank=acao.rank||'C';avisosCond.length=0;
  if(acao.assinatura&&!propriedadeAssinatura(autor,tipo,true))return {ok:false,erro:'Equipamento de assinatura indisponível.'};
  if(autor.soCorpo&&(!FISICO.includes(tipo)||acao.distancia))return {ok:false,erro:'O jutsu falhou: nessa ação só dá pra ir na mão (corpo a corpo).'};
  const tatica=regraTatica(acao);
  const requisito=requisitoTecnica(A,autor,acao);
  if(requisito)return {ok:false,erro:requisito};
  if((['jutsu','genjutsu','cura','escudo','controle'].includes(tipo)||tipo==='apoio'&&tatica?.efeito)&&temC(autor,'Chakra bloqueado')&&!acao.forca)return {ok:false,trava:true,erro:`${autor.nome} está com o Chakra bloqueado: sem jutsu, genjutsu, cura ou escudo até a condição passar.`};
  const trava=acao.forca?'':travaCondicao(A,autor,acao);
  if(trava)return {ok:false,erro:trava,trava:true};
  const recarga=acao.eco?0:recargaDe(autor,acao);
  if(recarga)return {ok:false,erro:`${acao.nomeTec} em recarga por ${recarga} turno(s).`};
  const n=acoesDe(autor);
  /* golpe que uma perk deixou de graça */
  const brinde=temC(autor,'Atordoado')&&!furia(autor).imune?'':tipo==='genjutsu'&&autor.instantaneo===2?'instantaneo':tipo==='arma'&&autor.selada?'selada':tipo==='jutsu'&&autor.par&&!autor.par.j&&!acao.eco?'par':'';
  if(tipo==='jutsu'&&autor.par&&!acao.eco){
    if(autor.supremo)return {ok:false,erro:'Jutsu Supremo não entra no par da Natureza Moldada.'};
    const j=autor.par.j;if(j&&j.elem===(acao.elem||'')&&j.forma===(acao.forma||''))return {ok:false,erro:'O segundo jutsu do par precisa de outra forma ou outro elemento.'};
  }
  if(!n&&temC(autor,'Atordoado')&&!acao.livre)return {ok:false,erro:`${autor.nome} está Atordoado: perde as ações deste turno (ainda se defende).`};
  if(autor.seq>=n&&!acao.livre&&!brinde)return {ok:false,erro:`${autor.nome} já usou as ${n} ação(ões) deste turno.`};
  const res={ok:true,quebra:false,linhas:[],fimTurno:false,tipo,eco:!!acao.eco};const L=t=>res.linhas.push(t);
  const conta=()=>{if(acao.eco)return;if(brinde==='par'){autor.par.j={elem:acao.elem||'',forma:acao.forma||''};L('   ↳ Natureza Moldada: o segundo jutsu sai na mesma ação.');return}
    if(tipo==='jutsu'&&autor.par?.j)delete autor.par;
    if(brinde){delete autor[brinde];L(`   ↳ ${brinde==='selada'?'Arma selada':'Genjutsu Instantâneo'}: não gasta ação.`)}else{if(tipo==='genjutsu')delete autor.instantaneo;autor.seq++}};
  const turnoSelo=['jutsu','controle'].includes(tipo)?(perk(autor,'Selo de Domínio')?1:0)+[0,1,2,2][perk(autor,'Jutsu Prolongado')]:0;
  if(tipo==='soltar'){
    const k=autor.cond.find(x=>x.n==='Preso');if(!k)return {ok:false,erro:`${autor.nome} não está Preso.`};
    const quem=vivo(achar(A,k.por))?achar(A,k.por):null,b=perk(autor,'Sangue Grosso')?2:0,d=validaD20(acao.dAtk)||d20(),r=validaD20(acao.dRes)||d20(),ok=d+b>r;
    if(ok)autor.cond=autor.cond.filter(x=>x!==k);
    L(`縛 ${autor.nome} tenta se soltar: d20=${d}${b?' +2 Sangue Grosso':''} contra d20=${r} ${quem?'de '+quem.nome:'da prisão'}. ${ok?'Se soltou.':'Continua Preso.'}`);
    autor.seq++;fecha(A,autor,res,L);return res;
  }
  if(tipo==='tratar'){
    const alvo=achar(A,acao.alvos?.[0])||autor,sabe=trataveis(autor);
    if(!sabe.length)return {ok:false,erro:`${autor.nome} não sabe Medicina (perk Medicina de Campo ou Iyashino).`};
    if(!vivo(alvo)||hostil(autor,alvo))return {ok:false,erro:'Escolha um aliado ou você mesmo.'};
    const k=alvo.cond.find(x=>sabe.includes(x.n)&&(!acao.cond||x.n===acao.cond));
    if(!k)return {ok:false,erro:`${alvo.nome} não tem condição que ${autor.nome} saiba tratar.`};
    alvo.cond=alvo.cond.filter(x=>x!==k);L(`医 ${autor.nome} trata ${alvo.nome}: tira ${k.n}.`);
    autor.seq++;fecha(A,autor,res,L);return res;
  }
  if(tipo==='apoio'&&tatica?.efeito){
    const erro=apoioTatico(A,autor,acao,tatica,L);
    if(erro)return {ok:false,erro};
    autor.seq++;
    (autor.recargas ||= {})[acao.nomeTec]=tatica.recarga+1;
    fecha(A,autor,res,L);
    return res;
  }
  if(tipo==='controle'){
    if(!tatica?.controle)return {ok:false,erro:'Técnica de controle inválida.'};
    const gasto=custo('jutsu',rank,autor,acao.maestria);
    {const erro=pagaChakra(autor,tipo,gasto,L);if(erro)return {ok:false,erro}}
    const alvo=achar(A,acao.alvos[0]), dado=validaD20(acao.dAtk)||d20();
    const acertou=acao.confirmado!=='erro' && dado!==1;
    let pegou=false;
    if(acertou){
      pegou=poeCond(alvo,tatica.controle[0],tatica.controle[1]+turnoSelo,{inimigo:true,por:autor.id});
      if(tatica.tiraAcao)alvo.perdeAcao=(alvo.perdeAcao||0)+tatica.tiraAcao;
      if(tatica.prendeUsuario&&pegou)poeCond(autor,tatica.controle[0],tatica.controle[1]+turnoSelo+(turnoDe(A,autor)?1:0)); /* o turno em que ele usou não conta */
    }
    L(autor.nome+' usa '+acao.nomeTec+' em '+alvo.nome+' (−'+gasto+' chakra, d20 '+dado+'). '+(acertou?(pegou?tatica.controle[0]+' por '+(tatica.controle[1]+turnoSelo)+' turno(s)':'A condição não pega')+(tatica.tiraAcao?' e perde '+tatica.tiraAcao+' ação no próximo turno.':'.'):'Errou.'));
    autor.seq++;
    if(tatica.recarga)(autor.recargas||={})[acao.nomeTec]=tatica.recarga+1;
    fecha(A,autor,res,L);
    return res;
  }
  const ap=apoio(A,autor,acao,L);
  if(ap!==null){if(ap)return {ok:false,erro:ap};if(!acao.livre&&!acao.olho&&!acao.gratis)autor.seq++; /* ligar/desligar o olho não gasta ação */fecha(A,autor,res,L);return res}
  if(tipo==='apoio')return {ok:false,erro:'Técnica de apoio inválida.'};
  const alvos=[...new Set(acao.alvos||[])].map(id=>achar(A,id)).filter(vivo);
  if(!alvos.length)return {ok:false,erro:'Escolha pelo menos um alvo.'};
  if(tipo==='cura'&&alvos.length>1&&!acao.area)return {ok:false,erro:'Cura é em 1 alvo por ação.'};
  if(acao.tipo==='leitura'){if(autor.st.cls!=='chi')return {ok:false,erro:'Leitura de Combate é do Chisei.'};
    for(const a of alvos){poeCond(a,'Lido',2);L(`読 ${autor.nome} lê ${a.nome}: ${Math.round(a.vida/a.st.vidaMax*100)}% de vida, ${a.ck} de chakra${a.cond.length?', '+a.cond.map(k=>k.n).join(', '):''}. Aliados +1 contra ele.`)}
    autor.seq++;fecha(A,autor,res,L);return res}
  if (acao.apiImpacto && !['soco','arma','tecnica','jutsu','genjutsu'].includes(tipo))
    return { ok:false, erro:'Esse comando usa as regras do Kon Fusão.' };
  if(acao.bisturi&&autor.usos.bisturi)return {ok:false,erro:'O Bisturi de Chakra já foi usado nesta luta.'};
  if(acao.folha&&autor.usos.folha)return {ok:false,erro:'A Folha Rodopiante já foi usada neste turno.'};
  if(acao.nomeTec==='Hijutsu: Mushidama'&&autor.st.cla==='aburame'){
    const g0=custo(tipo,rank,autor,acao.maestria);if(g0>autor.ck)return {ok:false,erro:`Chakra insuficiente (${autor.ck} de ${g0}).`};autor.ck-=g0;
    L(`蟲 ${autor.nome} usa Hijutsu: Mushidama${g0?` (−${g0} chakra)`:''} em ${alvos.map(a=>a.nome).join(', ')}.`);
    if(autor.colmeiaOff>0)L(`   ↳ A colmeia está queimada por mais ${autor.colmeiaOff} turno(s). Nada acontece.`);
    else for(const a of alvos){marca(A,autor,a,acao,L);const g=Math.min(a.ck,ABURAME.dreno);a.ck-=g;autor.ck=Math.min(autor.st.ckMax,autor.ck+g);L(`   ↳ Drena ${g} de chakra de ${a.nome} na hora.`)}
    autor.seq++;fecha(A,autor,res,L);return res}
  if(acao.forma&&acao.forma!=='projetil'&&tipo==='jutsu'&&!podeForma(autor,acao.maestria||'Intermediário'))return {ok:false,erro:'Mudar a forma do jutsu pede Avançado, ou Intermediário com Natureza Moldada.'};
  const gasto=acao.eco?0:custo(tipo,rank,autor,acao.maestria,acao.nomeTec);
  {const erro=pagaChakra(autor,tipo,gasto,L);if(erro)return {ok:false,erro}}
  const carga=tipo==='jutsu'&&!acao.eco?(autor.sobrecarga||0):0;
  if(carga){delete autor.sobrecarga;L('Sobrecarga consumida: +'+carga+'% neste jutsu.')}
  if(tatica?.tipo===tipo&&tatica.recarga&&!acao.eco)(autor.recargas ||= {})[acao.nomeTec]=tatica.recarga+1;
  if (acao.apiImpacto) {
    const dados = acao.apiImpacto;
    const alvo = alvos[0];
    const dado=validaD20(acao.dAtk)||d20();
    const ba=bonusAtaque(A,autor,tipo,acao.extra||0,alvo,acao);
    L('賽 Ataque: d20='+dado+' '+(ba.b>=0?'+':'')+ba.b+' = '+Math.max(0,dado+ba.b)+' ('+ba.nota.join(', ')+')'+(acao.criticoConfirmado?' · crítico confirmado':''));
    if (acao.confirmado === 'erro') {
      autor.impeto = 0; autor.apiImpeto = 0; autor.apiCritico = false;
      res.quebra = true;
      L('✗ ' + autor.nome + ' errou o golpe em ' + alvo.nome + ' (Calculadora API).');
    } else if(imuneAoGolpe(alvo,tipo,rank)){
      L(alvo.nome+' resistiu ao genjutsu com Mente Fortaleza III.');
    } else if(sorteDoDiabo(alvo,Math.max(0,Number(dados.total)||0),L)){
      autor.apiImpeto = 0; autor.apiCritico = false; res.quebra = true;
    } else {
      if(tipo==='genjutsu'&&!acao.def?.[alvo.id])aplicaGenjutsu(autor,alvo,L);
      const dano = Math.max(0, Number(dados.total) || 0);
      const abatido = descontaDano(alvo, dano, autor);
      armaInquebravel(alvo,dados.limitado,L);
      refleteGolpe(A,autor,alvo,acao,abatido.vida,L);
      if(abatido.adaptou)L(alvo.nome+' ativou Adaptação contra '+autor.nome+'.');
      autor.apiImpeto = dados.impeto; autor.apiCritico = !!dados.armado;
      L('✔ ' + autor.nome + ' acertou ' + alvo.nome + ' (Calculadora API): ' +
        abatido.vida + ' de dano à vida' + (abatido.escudo ? ' e ' + abatido.escudo + ' ao escudo' : '') + '.');
      zerou(A, alvo, L);
    }
    delete autor.proxGolpe;if(tipo==='jutsu')cobraSupremo(autor,L);
    if(tipo==='jutsu')autor.ultimoJutsu=guardaJutsu(acao,rank);
    conta();
    fecha(A, autor, res, L);
    return res;
  }

  if(tipo==='jutsu'&&acao.forma==='barreira'){
    const v=Math.round(danoBase(autor,'jutsu',rank,acao)*fatorDano(A,autor,{st:{},cond:[],vida:1},{st:{},cond:[],vida:1},acao,{tipo,fis:false,carga}).f),em=alvos.filter(c=>!hostil(autor,c));
    for(const c of em.length?em:[autor]){c.escudo={v:Math.max(c.escudo.v,v),t:3};L(`   ⛨ ${acao.nomeTec||'Jutsu'} em Barreira${gasto?` (−${gasto} chakra)`:''}: ${c.nome} ganha escudo de ${v} por 3 turnos.`)}
    conta();fecha(A,autor,res,L);return res;
  }
  const rotulo=`${TIPOS[tipo]}${['jutsu','genjutsu','tecnica','cura','escudo'].includes(tipo)?' '+rank:''}${acao.nomeTec?' ('+acao.nomeTec+')':''}${acao.elem?' · '+acao.elem:''}${acao.estilo?' · estilo '+ESTILO_KEN[acao.estilo]:''}${tipo==='jutsu'&&FORMAS[acao.forma]?' · '+FORMAS[acao.forma]:''}${acao.maestria&&acao.maestria!=='Intermediário'?' · '+acao.maestria:''}`;
  L(`刃 ${autor.nome} usa ${rotulo}${gasto?` (−${gasto} chakra)`:''} em ${alvos.map(a=>a.nome).join(', ')}.`);
  if(tipo==='cura'||tipo==='escudo'){
    let v=Math.round(danoBase(autor,tipo,rank));
    for(const a of alvos){
      if(tipo==='cura'){let x=v;if(a.id===autor.id&&autor.st.cls==='iya'){x=Math.round(v*.75);L(`   ↳ Juramento: curar a si mesmo rende 75%.`)}
        const cir=perk(autor,'Cirurgião de Campo');
        if(cir===3&&(a.ferida||0)>=2&&!autor.usos.cirurgiao){autor.usos.cirurgiao=true;L(`   ↳ Cirurgião de Campo: trata o ferimento ${feridaDe(a).n} de ${a.nome}, que volta pra Leve (1x por luta).`);a.ferida=1}
        const cv=curaVida(a,x,{cirurgiao:cirurgiaoDe(autor),limpa:perk(autor,'Mãos de Cura')});
        autor.ultimaCura={v:x,alvo:a.id};
        L(`   ✚ ${a.nome} recupera ${cv.v} de vida (${a.vida}/${a.st.vidaMax})${cv.notas.length?' · '+cv.notas.join(', '):''}.`);
        if(autor.st.cls==='iya'&&(autor.st.assin||0)>=1&&acao.limpa){const ruins=['Sangrando','Envenenado','Queimado (Katon)','Paralisado (Raiton)','Cego','Chakra bloqueado','Tenketsu fechados','Amedrontado','Em genjutsu','Bisturi'];const tirou=a.cond.filter(k=>ruins.includes(k.n)).map(k=>k.n);a.cond=a.cond.filter(k=>!ruins.includes(k.n));if(tirou.length)L(`   ↳ Palma Mística tira: ${tirou.join(', ')}.`)}}
      else{a.escudo={v:Math.max(a.escudo.v,v),t:3};L(`   ⛨ ${a.nome} ganha escudo de ${v} por 3 turnos.`)}
    }
    autor.seq++;
  }else{
    const oculto=autor.oculto||(acao.ocultoMarca);
    const atk=validaD20(acao.dAtk)||d20();
    const critMin=criticoMinimo(autor,oculto);
    if(oculto)L(`   影 Sai do Oculto: só Kawarimi defende${critMin<20?', crítico no 18–20':''}.`);
    if(acao.folha){autor.usos.folha=true;for(const a of alvos){poeCond(a,'Guarda quebrada',1);}L(`   葉 Folha Rodopiante: ${alvos.map(a=>a.nome).join(', ')} perde o bônus de defesa.`)}
    const base0=danoBase(autor,tipo,rank,acao);
    for(const a of alvos){
      const crit=!acao.eco&&(atk>=criticoMinimo(autor,oculto,a)||acao.criticoConfirmado===true),noChao=temC(a,'Derrubado');
      const ba=bonusAtaque(A,autor,tipo,acao.extra||0,a,{maestria:acao.maestria,assinatura:acao.assinatura,previa:true,nomeTec:acao.nomeTec,distancia:!!acao.distancia,fixo:!!acao.fixo}),totA=Math.max(0,atk+ba.b);
      L(`   賽 Ataque${alvos.length>1?' em '+a.nome:''}: d20=${atk} ${ba.b>=0?'+':''}${ba.b} = ${totA}${ba.nota.length?' ('+ba.nota.join(', ')+')':''}${crit?' · CRÍTICO':''}${acao.confirmado?' · resultado confirmado':atk===1?' · FALHA':''}`);
      if(atk===1&&perk(achar(A,autor.buffs?.[0]?.de),'Gato Preto')===3&&autor.buffs[0].n==='Gato Preto')L(`   ↳ Gato Preto III: 1 natural, a ação volta contra ${autor.nome} (o mestre decide como).`);
      const df=(acao.def||{})[a.id]||(a.defesaPreparada?{tipo:'bloqueio',d:a.defesaPreparada}:{tipo:'nenhuma'});
      delete a.defesaPreparada;
      let dt=df.tipo||'nenhuma',alvoDano=a;
      if(oculto&&!['nenhuma','kawarimi'].includes(dt)&&!a.olho?.antiOculto){L(`   ↳ Contra o Oculto, ${a.nome} só pode usar Kawarimi.`);dt='nenhuma'}
      else if(oculto&&a.olho?.antiOculto)L(`   ↳ ${a.nome} enxerga através do Oculto (${a.olho.nome}).`);
      if(dt==='negar'&&!['jutsu','genjutsu'].includes(tipo)){dt='nenhuma';L(`   ↳ ${a.nome} não pode negar golpe físico (só jutsu).`)}
      if(dt==='aparar'&&(a.st.cls!=='ken'||!FISICO.includes(tipo))){L(`   ↳ Aparar é do Kenjutsu e só contra golpe físico.`);dt='nenhuma'}
      if(dt==='madeira'){const mar=A.comb.find(m=>m.mestreDe===a.id&&m.parceiro==='marionete'&&vivo(m));if(a.st.cls!=='kug'||!mar){L(`   ↳ ${a.nome} não tem marionete pra jogar na frente.`);dt='nenhuma'}else{alvoDano=mar;L(`   ↳ Escudo de Madeira: ${mar.nome} entra na frente de ${a.nome}.`);dt='nenhuma'}}
      if(dt==='esquiva'&&temC(a,'Preso')){dt='nenhuma';L(`   ↳ ${a.nome} está Preso e não consegue desviar.`)}
      if(dt==='esquiva'&&cegoNaoDesvia(a,df)){dt='nenhuma';L(`   ↳ ${a.nome} está Cego e não desvia do que não ouve nem sente.`)}
      if(dt==='kawarimi'||dt==='negar'){
        const c=dt==='kawarimi'?50:custoNegar(a,tipo,df.rank);
        if(a.ck<c){L(`   ↳ ${a.nome} não tem chakra pra ${DEFS[dt]} (${c}).`);dt='nenhuma'}else a.ck-=c;
      }
      let resultado='acerto',dadoDef=0;
      if(acao.confirmado==='erro')resultado='erro';
      else if(acao.confirmado==='acerto')resultado=dt==='bloqueio'?'bloqueado':'acerto';
      else if(atk===1)resultado='erro';
      else if(dt!=='nenhuma'){
        const dd=validaD20(df.d)||d20();dadoDef=dd;const bd=bonusDefesa(A,a,dt,df.extra||0,autor,{tipoAtaque:tipo,distancia:!!acao.distancia}),totD=Math.max(0,dd+bd.b);
        if(dt==='esquiva'&&dd===20&&a.st.passo>=3){
          a.passoProx=true;
          L('   ↳ Passo Fantasma: '+a.nome+' ganha uma ação no próximo turno.');
        }
        L(`   盾 ${a.nome} — ${DEFS[dt]}: d20=${dd} ${bd.b>=0?'+':''}${bd.b} = ${totD}${bd.nota.length?' ('+bd.nota.join(', ')+')':''}`);
        if(crit)resultado=dt==='bloqueio'?'bloqueado':'acerto';
        else if(totD>totA)resultado=dt==='bloqueio'?'bloqueio-quebra':'evitou';
        else if(totD===totA)resultado='raspao';
        else resultado=dt==='bloqueio'?'bloqueado':'acerto';
        if(noChao&&['evitou','raspao','bloqueio-quebra'].includes(resultado)){resultado={evitou:'raspao',raspao:'acerto','bloqueio-quebra':'bloqueado'}[resultado];L(`   ↳ ${a.nome} está Derrubado: ${resultado==='acerto'?'o empate acerta':resultado==='raspao'?'pega de raspão no mínimo':'o bloqueio não quebra a sequência'}.`)}
      }
      if(noChao)a.cond=a.cond.filter(k=>k.n!=='Derrubado'); /* vale só pro próximo ataque */
      if(resultado==='erro'){L(`   ✗ Errou ${a.nome}.`);res.quebra=true;autor.impeto=0;continue}
      if(resultado==='evitou'){L(`   ✗ ${a.nome} ${dt==='negar'?'negou o jutsu':dt==='kawarimi'?'trocou de lugar (Kawarimi) e pode reaparecer onde quiser':dt==='aparar'?'aparou o golpe':'desviou'}. A sequência quebra.`);res.quebra=true;autor.impeto=0;
        const gato=perk(a,'Reflexo de Gato'),chave=A.rodada+':'+A.vez;
        if(dt==='esquiva'&&gato&&a.usos.gato!==chave&&vivo(a)){a.usos.gato=chave;contraAtaque(A,a,autor,'Reflexo de Gato',[0,.5,1,1][gato],false,L,gato===3?'tecnica':'soco')}
        const espelho=perk(a,'Reflexo da Ilusão');
        if(dt==='negar'&&tipo==='genjutsu'&&espelho&&vivo(a)&&imuneAoGolpe(autor,tipo,rank))L(`   ↳ Reflexo da Ilusão: ${autor.nome} é imune a genjutsu de rank ${rank} (Mente Fortaleza III).`);
        else if(dt==='negar'&&tipo==='genjutsu'&&espelho&&vivo(a)){
          const v0=Math.round(danoBase(a,'genjutsu',rank)*(espelho>=2?1:.5)),[v]=limitaAcertos(autor,[v0]);const {vida}=descontaDano(autor,v,a);armaInquebravel(autor,v<v0,L);
          L(`   ↳ Reflexo da Ilusão: ${a.nome} devolve o genjutsu com ${espelho>=2?'a força inteira':'metade da força'} (${vida} de dano) → ${autor.nome} ${autor.vida}/${autor.st.vidaMax}`);
          aplicaGenjutsu(a,autor,L,turnoDe(A,autor)?1:0);
          if(espelho===3){(a.vant||={})[autor.id]=2;L(`   ↳ ${a.nome} ganha +2 nos dados de ataque e de defesa contra ${autor.nome} até o fim da luta.`)}
          zerou(A,autor,L);
        }
        continue}
      if(imuneAoGolpe(a,tipo,rank)){L(a.nome+' resistiu ao genjutsu com Mente Fortaleza III.');continue}
      if(a.copias&&a.copias.n>0&&A.rodada<=a.copias.ate&&(resultado==='acerto'||resultado==='raspao')){
        const t=d20();if(t>=11){a.copias.n--;L(`   鏡 O golpe acerta uma cópia de ${a.nome} (d20=${t}). Restam ${a.copias.n}.`);continue}
        L(`   鏡 ${autor.nome} acha o verdadeiro ${a.nome} (d20=${t}).`)}
      let reducaoMuralha=0;
      if(a.muralha&&A.rodada<=a.muralha.ate&&alvoDano===a){const m=achar(A,a.muralha.por);if(vivo(m)){alvoDano=m;reducaoMuralha=a.muralha.reduz;L(`   盾 Muralha Viva: ${m.nome} entra na frente de ${a.nome}.`)}delete a.muralha}
      /* dano */
      let d=base0;const passo=[`base ${Math.round(base0)}`];
      const fis=FISICO.includes(tipo);
      const encharcado=acao.elem==='raiton'&&temC(a,'Encharcado (Suiton)');
      const fd=fatorDano(A,autor,a,alvoDano,acao,{tipo,fis,crit,raspao:resultado==='raspao',carga,muralha:reducaoMuralha});
      if(encharcado)a.cond=a.cond.filter(k=>k.n!=='Encharcado (Suiton)');
      d*=fd.f;passo.push(...fd.L.map(([t,v])=>v+' '+t));
      if(fd.L.length)passo.push('= '+Math.round(d));
      const bruto=d;
      const defesa = defesaDosAcertos(A, alvoDano, d, {
        defendendo: resultado==='bloqueado'||resultado==='bloqueio-quebra',
        genjutsu: tipo==='genjutsu', ignora: fis&&autor.st.cls==='iya'?1:ignoraResistencia(autor,acao), autor, fisico:fis,area:alvos.length>1,
      },extrasArremesso(autor,acao));
      passo.push(...defesa.passos.filter(([n])=>!['Após reduções','Resistência efetiva'].includes(n)).map(([n,v]) => n + ' ' + v));
      if (defesa.resistencia) passo.push('−' + Math.round(defesa.resistencia) + ' resist.');
      d = defesa.total;
      if(sorteDoDiabo(alvoDano,d,L)){res.quebra=true;autor.impeto=0;continue}
      const vidaAntes=alvoDano.vida;
      const { escudo: ab, vida: atingiu, adaptou } = descontaDano(alvoDano, d, autor);
      armaInquebravel(alvoDano,defesa.limitado,L);
      refleteGolpe(A,autor,alvoDano,acao,atingiu,L);
      d -= ab;
      const tag={acerto:'✔ Acertou',raspao:'◐ Raspão em',bloqueado:'▣ Bloqueado por','bloqueio-quebra':'▣ Bloqueio firme de'}[resultado];
      L(`   ${tag} ${alvoDano.nome}: ${d} de dano${ab?` (+${ab} no escudo)`:''} · ${passo.join(' ')} → ${alvoDano.vida}/${alvoDano.st.vidaMax}`);
      /* efeitos de classe depois do golpe */
      if(resultado==='acerto'||resultado==='raspao'){
        if(autor.st.cla==='aburame'&&!autor.colmeiaOff){marca(A,autor,alvoDano,acao,L)}
        if(a.st.cla==='aburame'&&acao.elem==='katon'&&d+ab>0){queimaColmeia(A,a,L)}
        {const dr=typeof JT_DRENA==='object'&&Object.hasOwn(JT_DRENA,acao.nomeTec||'')?JT_DRENA[acao.nomeTec]:0;if(dr&&alvoDano.ck>0){const v=Math.min(alvoDano.ck,Math.round(alvoDano.st.ckMax*dr));alvoDano.ck-=v;autor.ck=Math.min(autor.st.ckMax,autor.ck+v);L(`   ↳ ${acao.nomeTec}: drena ${v} de chakra.`)}}
        if(autor.st.cla==='hoshigaki'&&fis&&alvoDano.st.ckMax>0&&alvoDano.ck>0){const v=Math.min(alvoDano.ck,Math.round(alvoDano.st.ckMax*.08));alvoDano.ck-=v;autor.ck=Math.min(autor.st.ckMax,autor.ck+v);L(`   ↳ Fome de Chakra: ${autor.nome} drena ${v} de chakra.`)}
        if(autor.st.cls==='tai'&&fis)autor.impeto++;
        if(autor.st.cls==='kag'){autor.marcas[a.id]=(autor.marcas[a.id]||0)+1;if(autor.marcas[a.id]>=3){L(`   ↳ Ponto Vital: 3 marcas em ${a.nome}. O próximo golpe nele conta como Oculto.`)}}
        if(tipo==='genjutsu')aplicaGenjutsu(autor,alvoDano,L);
      }else if(resultado==='bloqueado'||resultado==='bloqueio-quebra')autor.impeto=0;
      if(adaptou)L(alvoDano.nome+' ativou Adaptação contra '+autor.nome+'.');
      if((resultado==='bloqueado'||resultado==='bloqueio-quebra')&&fis&&perk(autor,'Quebra-Guarda')>=2){const qg=perk(autor,'Quebra-Guarda')===3?2:1;
        (a.buffs||=[]).push({v:-qg,de:autor.id});
        L('   ↳ Quebra-Guarda: −'+qg+' no próximo dado de '+a.nome+'.');
      }
      const retal=perk(a,'Retaliação'),chaveR=A.rodada+':'+A.vez;
      if((resultado==='bloqueado'||resultado==='bloqueio-quebra')&&retal&&a.usos.retal!==chaveR&&vivo(a)&&vivo(autor)){a.usos.retal=chaveR;contraAtaque(A,a,autor,'Retaliação',[0,.5,1,1][retal],retal===3&&dadoDef>=18,L)}
      if(resultado==='bloqueio-quebra'){L(`   ↳ O bloqueio venceu: a sequência de ${autor.nome} quebra.`);res.quebra=true;
        if(a.st.cls==='shi'&&a.postura==='contra'){const pc=[.15,.2,.25][a.st.assin||0],v=Math.round(bruto*pc);const perda=perdeVida(autor,v,hostil(a,autor));if(registraAdaptacao(autor,a,perda))L(autor.nome+' ativou Adaptação contra '+a.nome+'.');L(`   ↳ Contra-golpe de ${a.nome}: devolve ${v} (${pc*100}%) → ${autor.nome} ${autor.vida}/${autor.st.vidaMax}`);zerou(A,autor,L)}}
      if(acao.bisturi&&fis&&autor.st.cls==='iya'&&d+ab>0){poeCond(alvoDano,'Bisturi',3);L(`   ↳ Bisturi de Chakra: ${alvoDano.nome} leva −2 nas ações físicas por 3 turnos.`)}
      const ce=COND_EL[acao.elem];
      if(ce&&d+ab>0&&poeCond(alvoDano,ce[0],ce[1]+turnoSelo,{inimigo:hostil(autor,alvoDano)}))L(`   ↳ ${alvoDano.nome} fica ${ce[0]}.`);
      for(const cn of acao.conds||[]){
        if((tatica?.aoAcertar||acao.fixo)&&(!['acerto','raspao'].includes(resultado)||d+ab<=0))continue;
        if(poeCond(alvoDano,cn,((+tatica?.dura||0)||(typeof COND_DURA==='object'?COND_DURA[cn]:0)||2)+turnoSelo,{inimigo:hostil(autor,alvoDano),por:autor.id}))L(`   ↳ ${alvoDano.nome} fica ${cn}.`);
      }
      if(TENKETSU.golpes[acao.nomeTec]&&['acerto','raspao'].includes(resultado)&&d+ab>0)fechaTenketsu(alvoDano,TENKETSU.golpes[acao.nomeTec],hostil(autor,alvoDano),L);
      /* Golpe Executor III: contra alvo que já estava abaixo de 10% */
      if(fis&&perk(autor,'Golpe Executor')===3&&['acerto','raspao'].includes(resultado)&&alvoDano.vida>0&&vidaAntes<alvoDano.st.vidaMax*.1){
        const dt=(alvoDano.nv||1)>(autor.nv||1)?20:15,x=d20();
        if(x>=dt)alvoDano.execucao={por:autor.id,d:x};
        L(`   ↳ Golpe Executor III: d20=${x} contra ${dt}. ${x>=dt?alvoDano.nome+' cai na hora se o mestre confirmar.':'O alvo aguenta.'}`);
      }
      zerou(A,alvoDano,L);
    }
    if(autor.buffs?.length)autor.buffs.shift();
    delete autor.proxGolpe;
    if(tipo==='jutsu'&&!acao.eco){cobraSupremo(autor,L);if(!acao.fixo)autor.ultimoJutsu=guardaJutsu(acao,rank)}
    if(acao.bisturi)autor.usos.bisturi=true;
    if(oculto){autor.oculto=false;for(const a of alvos)if((autor.marcas[a.id]||0)>=3&&acao.ocultoMarca)autor.marcas[a.id]=0}
    conta();
  }
  fecha(A,autor,res,L);
  return res;
}
/* o que o Eco de Jutsu precisa pra repetir */
const guardaJutsu=(a,rank)=>({tipo:'jutsu',rank,elem:a.elem||'',nomeTec:a.nomeTec||'',maestria:a.maestria||'Intermediário',ignora:+a.ignora||0,conds:[...(a.conds||[])],alvos:[...(a.alvos||[])],forma:a.forma||'',explosao:!!a.explosao});
function cobraSupremo(autor,L){
  if(!autor.supremo)return;
  const tres=autor.supremo===3&&perk(autor,'Jutsu Supremo')===3;delete autor.supremo;
  if(tres){poeEfeito(autor,{n:'Jutsu Supremo',t:3,dado:-2});L('   ↳ Jutsu Supremo cobra o preço: −2 em todos os dados de '+autor.nome+' por 3 turnos.')}
}
/* o mestre confirma a queda do Golpe Executor III */
function executa(A,c){
  if(!vivo(c)||!c.execucao)return 'Nada pra confirmar.';
  const quem=achar(A,c.execucao.por);log(A,`首 Golpe Executor: ${c.nome} cai na hora${quem?' pelas mãos de '+quem.nome:''}.`);
  perdeVida(c,c.vida,hostil(quem,c));zerou(A,c,t=>log(A,t));return '';
}
/* levantar gasta o deslocamento livre do turno (ou 1 ação, se ele já andou) */
function levanta(A,c){
  if(!temC(c,'Derrubado'))return 'Não está Derrubado.';
  if(temC(c,'Preso'))return `${c.nome} está Preso e não se move.`;
  if(typeof movCobra==='function'){const r=movCobra(A,c,0);if(!r.ok)return r.erro}
  c.cond=c.cond.filter(k=>k.n!=='Derrubado');log(A,`起 ${c.nome} se levanta e gasta o movimento.`);return '';
}
function fecha(A,autor,res,L){
  while(avisosCond.length)L('   ↳ '+avisosCond.shift());
  if(res.eco)return; /* o Eco volta pra dentro da ação que o chamou */
  const veio=res.tipo;autor.soCorpo=false;
  /* chain: jutsu de longe que falha não quebra de cara; 1x por turno ainda dá pra ir na mão */
  if(res.quebra&&vivo(autor)&&!autor.par?.j&&veio==='jutsu'&&!autor.chanceMao&&autor.seq<acoesDe(autor)){res.quebra=false;autor.chanceMao=true;autor.soCorpo=true;
    L(`   ↳ O jutsu falhou, mas ${autor.nome} ainda pode ir na mão: a próxima ação só pode ser corpo a corpo (se falhar, quebra).`);
    L(`   → ${autor.nome} ainda tem ${acoesDe(autor)-autor.seq} ação(ões) (a próxima leva −${SEQ.pen*autor.seq}).`);return}
  if(autor.par?.j&&vivo(autor))res.quebra=false; /* o par da Natureza Moldada ainda tem o segundo jutsu */
  if(!vivo(autor)){res.fimTurno=true;L(`   ⟲ ${autor.nome} caiu: o turno passa.`)}
  else if(res.quebra){res.fimTurno=true;L(`   ⟲ Sequência quebrada: o turno passa.`)}
  else if(autor.seq>=acoesDe(autor)){res.fimTurno=true;L(`   ⟲ ${autor.nome} usou todas as ações.`)}
  else L(`   → ${autor.nome} ainda tem ${acoesDe(autor)-autor.seq} ação(ões) (a próxima leva −${SEQ.pen*autor.seq}).`);
  if(autor.mestreDe)res.fimTurno=false;
  res.linhas.forEach(t=>log(A,t));
}
/* ações livres (sem gastar ação) */
function postura(A,c,p){if(c.st.cls!=='shi')return 'Só o Shīrudoāto troca de postura.';if(c.usos.postura===A.rodada+':'+A.vez)return 'Já trocou de postura neste turno.';c.postura=p;c.usos.postura=A.rodada+':'+A.vez;log(A,`盾 ${c.nome} assume a postura ${p==='muralha'?'Muralha':p==='contra'?'Contra-golpe':'neutra'}.`);return ''}
function entraOculto(A,c,dado){if(c.st.cls!=='kag')return 'Só o Kage entra no Oculto.';if(c.oculto)return 'Já está no Oculto.';if(temC(c,'Marcado'))return c.nome+' está Marcado pelos insetos e não consegue se esconder.';const d=dado||d20(),ok=d+2>=10;log(A,`影 ${c.nome} tenta sumir: d20=${d} +2 (classe, furtividade) contra 10 → ${ok?'entrou no Oculto':'foi visto'}.`);if(ok)c.oculto=true;return ''}
function usaPlano(A,c,alvo,v){if(c.st.cls!=='chi'||!c.planos)return 'Nenhum plano pronto.';c.planos--;(alvo.buffs=alvo.buffs||[]).push({v,de:c.id});log(A,`巻 Plano de ${c.nome} dispara: ${alvo.nome} ${v>0?'+2':'−2'} no próximo dado.`);return ''}
/* combo e fadiga (fonte/taticas.js) são anotados depois de cada ação que deu certo */
const agirBase=agir;
function agirComTatica(A,acao){const au=acao&&achar(A,acao.autor);
  if(acao?.item&&acao.tipo!=='habil'&&au){const it=(au.itens||[]).find(x=>x.id===acao.item);if(it&&it.usos!==''&&it.usos!=null&&+it.usos<=0)return {ok:false,erro:`${it.n}: sem usos.`}}
  const r=agirBase(A,acao);if(r&&r.ok&&au&&typeof TATICA!=='undefined')TATICA.registra(A,au,acao);
  /* item de ataque (pergaminho selado) gasta 1 uso */
  if(r&&r.ok&&au&&acao?.item&&acao.tipo!=='habil'){const it=(au.itens||[]).find(x=>x.id===acao.item);if(it&&it.usos!==''&&it.usos!=null){it.usos=Math.max(0,+it.usos-1);log(A,`   ↳ ${it.n}: restam ${it.usos} uso(s).`)}}
  return r}
return {feitas,executa,levanta,trataveis,efeitoItem,vidaPorChakra,podeForma,FORMAS,custoDetalhe,custoTexto,curaVida,previaCura,modCura,feridaDe,marcaFerida,analisado,cirurgiaoDe,FER,tenketsuDe,fechaTenketsu,previa,armaInquebravel,limitaAcertos,imuneAoGolpe,limitePerk,adaptacao,bonusPunho,extrasArremesso,requisitoTecnica,multBloqueio,propriedadeAssinatura,ignoraResistencia,criticoMinimo,furia,bonusExecutor,perk,hostil,recuperaVida,defesaDireta,recargaDe,bonusEfeito,descontaDano,zerou,fimTurno,RKM,TIPOS,DEFS,ESTAGIOS,MAESTRIA,ESTILO_KEN,CLS_TIPO,d20,clone,lutador,novaArena,ordem,achar,daVez,turnoDe,iniciar,proximo,agir:agirComTatica,acoesDe,bonusAtaque,bonusDefesa,danoBase,custo,poeCond,log,comecaTurno,postura,entraOculto,usaPlano,temC,camadas,GEN,dtGenjutsu,testaSaidaGenjutsu,ctrlDe,fatorDano,penalCamadas};
})();
if(typeof module!=='undefined')module.exports=MOTOR;
