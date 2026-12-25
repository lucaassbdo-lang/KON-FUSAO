/* ===== motor da arena: regras puras, sem tela (dá pra testar no node) ===== */
const MOTOR=(()=>{
const RKM={D:[.7,50],C:[1,150],B:[1.2,300],A:[1.5,600],S:[2,1000]};
const d20=()=>1+Math.floor(Math.random()*20);
const clone=o=>JSON.parse(JSON.stringify(o));
const vivo=c=>c&&!c.caido;
/* qual tipo de ação ganha o +2 da classe */
const CLS_TIPO={ken:['arma'],tai:['soco','tecnica'],nin:['jutsu'],gen:['genjutsu'],iya:['cura'],kug:[],kag:['arma','soco'],chi:[],shi:[],bar:[]};
const TIPOS={soco:'Soco',arma:'Arma',tecnica:'Técnica física',jutsu:'Jutsu',genjutsu:'Genjutsu',cura:'Cura',escudo:'Escudo',plano:'Preparar plano',leitura:'Leitura de combate',alem:'Além do Limite',habil:'Habilidade',controle:'Controle',apoio:'Apoio tático',soltar:'Soltar-se',tratar:'Tratar condição'};
const DEFS={nenhuma:'Sem defesa',esquiva:'Desviar',bloqueio:'Defender',kawarimi:'Kawarimi',negar:'Negar',aparar:'Aparar (Kenjutsu)',madeira:'Escudo de Madeira (Kugutsu)',muralha:'Muralha (Shīrudoāto toma o golpe)'};
const FISICO=['soco','arma','tecnica'];
const ESTAGIOS={I:[.2,.10,0,12],II:[.4,.20,0,14],III:[.7,.35,1,16],IV:[1,.5,1,18],V:[1.5,1,1,20]};/* dano, escudo, ação extra, DT */
const ESTAGIO_LEMBRA={II:'1 imunidade, a condição ele escolhe.',IV:'os golpes podem pegar em área.',V:'o extra do estágio V é decidido na hora.'};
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
  if(Array.isArray(A.ordemFixa)&&A.ordemFixa.length){ /* ordem arrumada pelo mestre: quem segue de pé mantém o lugar, quem é novo entra no fim */
    const {ordemFixa,...resto0}=A,nat=ordem(resto0),falta=new Map();for(const id of nat)falta.set(id,(falta.get(id)||0)+1);
    const o=[];for(const id of ordemFixa)if(falta.get(id)>0){o.push(id);falta.set(id,falta.get(id)-1)}
    for(const id of nat)if(falta.get(id)>0){o.push(id);falta.set(id,falta.get(id)-1)}
    return o;
  }
  if(chefes.length&&al.length){ /* chefe intercalado: P1 → chefe → P2 → chefe… */
    /* civil escoltado joga no fim e não dá turno a mais pro chefe */
    const luta=al.filter(c=>!c.civil),quem=luta.length?luta:al,fora=luta.length?al.filter(c=>c.civil):[];
    const o=[];quem.forEach((p,i)=>{o.push(p.id);o.push(chefes[i%chefes.length].id)});
    if(A.ini==='i'){o.unshift(o.pop())}
    return [...o,...chefes.slice(quem.length).map(c=>c.id),...resto.map(c=>c.id),...fora.map(c=>c.id)];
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
const temC=(c,n)=>!!c.cond?.some(k=>k.n===n);
/* Tenketsu: o Punho Suave fecha pontos de chakra do alvo. Pilhas (máx. 6) duram 3 turnos do alvo depois do último fechamento. */
const golpeTenketsu=n=>typeof TENKETSU!=='undefined'&&Object.hasOwn(TENKETSU.golpes,n||'')?TENKETSU.golpes[n]:0;
const tenketsuDe=c=>{const k=c?.cond?.find(x=>x.n==='Tenketsu fechados');return k?Math.max(0,Math.min(TENKETSU.max,+k.p||0)):0};
function fechaTenketsu(alvo,n,inimigo,L){
  const antes=tenketsuDe(alvo),dura=TENKETSU.dura-(perk(alvo,'Sangue Grosso')>=2?1:0);let p=Math.min(TENKETSU.max,antes+n);
  if(!poeCond(alvo,'Tenketsu fechados',TENKETSU.dura,{p,inimigo}))return;
  const k=alvo.cond.find(x=>x.n==='Tenketsu fechados');k.t=dura;k.p=p;
  L(`   ↳ ${n} tenketsu de ${alvo.nome} fechado(s): ${p} no total (os jutsus dele custam +${Math.round(TENKETSU.custo*p*100)}% de chakra${p>=TENKETSU.penal?' e ele leva −1 no dado de ninjutsu e genjutsu':''}).`);
  if(p>=TENKETSU.max){k.p=TENKETSU.penal;if(poeCond(alvo,'Chakra bloqueado',TENKETSU.bloqueio,{inimigo}))L(`   ↳ ${alvo.nome} fica com o Chakra bloqueado por ${TENKETSU.bloqueio} turno: sem jutsu, genjutsu, cura ou escudo. Os tenketsu voltam pra ${TENKETSU.penal}.`)}
}
const MK=typeof MARCA==='undefined'?null:MARCA;
/* quantos lados tem o dado de ataque ('atk') ou de defesa ('def') deste lutador: 20, ou mais com marca especial */
const dadoDe=(c,lado)=>MK?MK.lados(c,lado):20;
const rolaDado=(c,lado)=>1+Math.floor(Math.random()*dadoDe(c,lado));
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
/* dado maior (marca especial): o crítico continua nas faces mais altas, então sobe junto */
function criticoMinimo(c,oculto=false,alvo=null){return criticoNatural(c,oculto,alvo)+dadoDe(c,'atk')-20}
function criticoNatural(c,oculto,alvo){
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
  const cl=bonusResistir(c);if(cl)b.push([cl,'classe']);
  return b;
}
/* teste de resistir a um efeito: Shīrudoāto +2 (dados de resistência), Baransu +1 (todos os dados) */
const bonusResistir=c=>c?.st?.cls==='shi'?2:c?.st?.cls==='bar'?1:0;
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
  if(c.parceiro==='clone'){c.caido=true;A.comb=A.comb.filter(x=>x.id!==c.id);L(`   煙 ${c.nome} some numa nuvem de fumaça.`);return}
  if(c.byakugo){delete c.byakugo;c.vida=1;L(`癒 Byakugō segura ${c.nome} com 1 de vida.`);return}
  /* treino (teste do sino, duelo amistoso): cai fora, mas não morre, não se fere e não testa queda */
  if((A.sino||A.amistosa)&&!c.mestreDe&&!c.parceiro){c.vida=0;c.caido=true;delete c.execucao;delete c.queda;const sen=A.sino&&c.lado==='i';L(sen?`止 ${c.nome} levanta a mão e para de lutar.`:A.sino?`木 ${c.nome} foi amarrado no toco: fora do teste.`:`止 ${c.nome} não consegue continuar. Fim do duelo.`);return}
  c.vida=0;
  c.caido=true;
  delete c.execucao;
  if(c.parceiro==='marionete'){c.quebrada=true;L('傀 '+c.nome+' quebrou. Só se conserta fora de combate.');return}
  c.ferida=FER.length-1;
  if(c.parceiro==='marionete'){delete c.queda;L(c.nome+' quebrou. Só volta com conserto fora de combate.');return} /* boneco não testa queda */
  c.quedas=(c.quedas||0)+1;
  c.queda={estado:'pendente'};
  if(!c.mestreDe)for(const u of A.comb)if(u.st?.cla==='uchiha'&&u.id!==c.id&&u.lado===c.lado&&!u.mestreDe&&!u.odio){u.odio=true;L('怒 Maldição do Ódio: '+u.nome+' vê '+c.nome+' cair e ganha +1 em todos os dados até o fim da luta.')}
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

/* o que a Leitura de Combate conta além da vida: afinidade e uma fraqueza (a da classe) */
function leituraTexto(a){
  const els=(a.st.els||[]).map(e=>typeof EL==='object'&&EL[e]||e),cl=typeof CLS!=='undefined'&&CLS.find(x=>x.id===a.st.cls);
  return `Afinidade: ${els.length?els.join(', '):'o mestre conta'}. Fraqueza: ${cl?.fr?cl.fr[0]+' ('+cl.fr[1].replace(/\.$/,'')+')':'o mestre conta'}.`;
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
  c.rodT=A.rodada;c.passoTurno=c.passoProx?1:0;delete c.passoProx;
  c.mov=0;c.movAcoes=0;c.acoesT=acoesDe(c); /* deslocamento do turno (movimento.js) */
  if(c.st?.regen>0&&!c.caido&&c.vida<c.st.vidaMax){const v=Math.round(c.st.vidaMax*c.st.regen/100);const ganhou=recuperaVida(c,v);if(ganhou)log(A,`尾 Chakra da bijū regenera ${c.nome}: +${ganhou} vida.`)}
  if(c.byakugo&&!c.caido){const g=curaVida(c,Math.round(c.st.vidaMax*c.byakugo.p));if(g.v)log(A,`癒 Byakugō: ${c.nome} recupera ${g.v} de vida.`);if(--c.byakugo.t<=0)delete c.byakugo}
  c.cond=c.cond.filter(k=>!k.ateTurno);delete c.aparaPronta; /* o que dura até o próximo turno dele acaba aqui */
  c.seq=0;c.perdida=0;c.usosT={};c.usos.folha=false;c.usos.oculto=false;c.usos.shunshin=false;const msgs=[];const L=t=>log(A,t);
  if(c.perdeAcao){c.seq=Math.min(acoesDe(c),c.perdeAcao);c.perdida=c.seq;msgs.push('perde '+c.perdeAcao+' ação neste turno'+(c.perdeAcaoPor?' ('+c.perdeAcaoPor+')':''));delete c.perdeAcao;delete c.perdeAcaoPor}
  if(c.surpresa){delete c.surpresa;if((c.nTurno||0)<=1){c.seq=Math.min(acoesDe(c),c.seq+1);msgs.push('foi pego de surpresa e perde 1 ação (Pensa Demais)')}}
  /* dano por turno em % da vida: soma tudo, para no teto DOT.teto e vale DOT.chefe contra chefe */
  {let usado=0;const teto=(typeof DOT==='object'?DOT.teto:.1),fc=c.chefe?(typeof DOT==='object'?DOT.chefe:.5):1;
  for(const k of c.cond){
    let p=0;if(k.n==='Sangrando'||k.n==='Queimado (Katon)')p=.03;if(k.n==='Envenenado')p=.05;
    if(k.n==='Em genjutsu'&&k.dor)p=k.dor;
    p=Math.min(p,Math.max(0,teto-usado));usado+=p;
    if(p){const d=perdeVida(c,Math.round(c.st.vidaMax*p*fc),k.inimigo===true);msgs.push(`${k.n} −${d}`)}
  }}
  if(c.vida>0)for(const e of c.efeitos||[]){
    if(!(e.t>0))continue;
    if(e.ck){const g=Math.min(c.ck,Math.round((c.st.ckMax||0)*e.ck/100)),de=achar(A,e.de);c.ck-=g;if(vivo(de))de.ck=Math.min(de.st.ckMax,de.ck+g);if(g)msgs.push(`${e.n} −${g} chakra${vivo(de)?' (vai pra '+de.nome+')':''}`)}
    if(e.regen){const g=curaVida(c,Math.round(c.st.vidaMax*e.regen/100));if(g.v)msgs.push(`${e.n} +${g.v} vida`)}
  }
  if(MK)MK.comeca(A,c,MKK,msgs);
  if(c.vida>0)testaSaidaGenjutsu(c,msgs);
  {const p=c.cond.find(k=>k.n==='Preso'&&k.dt);if(p&&c.vida>0){const bn=c.st.bijuu?.id==='saiken'?2:0,d=d20(),ok=d+bn>=p.dt;if(ok)c.cond=c.cond.filter(k=>k!==p);msgs.push(`${ok?'se solta':'continua Preso'}: d20=${d}${bn?' +2 (Corpo viscoso)':''} contra DT ${p.dt}`)}}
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
  /* marionetes custam chakra pra manter */
  const fios=A.comb.filter(m=>m.mestreDe===c.id&&vivo(m)&&m.parceiro==='marionete');
  if(fios.length){let g=0;for(const m of fios){delete m.semFio;if(c.ck>=30){c.ck-=30;g+=30}else{m.semFio=true;msgs.push(`sem chakra pros fios: ${m.nome} fica parada neste turno`)}}
    if(g)msgs.push(`fios −${g} chakra`)}
  if(c.modo){const [,,,dt]=ESTAGIOS[c.modo.est];const bc=c.st.cls==='bar'?1:0,lc=c.st.bijuu?.laco>=60?1:0,d=d20()+bc+lc;msgs.push(`Controle do estágio ${c.modo.est}: d20=${bc||lc?(d-bc-lc)+(bc?' +1 Baransu':'')+(lc?' +1 (laço com a bijū)':'')+' = '+d:d} contra DT ${dt}${d>=dt?' (no controle)':' (FALHOU: o poder escapa, mestre decide)'}`)}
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
  if(MK)MK.observa(A,MKK); /* antes de as condições gastarem o turno */
  const folgou=c.st.cla==='nara'&&!c.mestreDe&&vivo(c)&&!c.seq&&(c.nTurno||0)>0&&acoesDe(c)>0;
  if(c.clones){c.clones.forEach(k=>{if(k.t<90)k.t--});c.clones=clonesDe(c);if(!c.clones.length)delete c.clones}
  const tick=x=>{if(x.efeitos)x.efeitos=x.efeitos.filter(e=>--e.t>0);x.cond.forEach(k=>{if(k.t<90)k.t--});x.cond=x.cond.filter(k=>k.t>0);if(x.escudo.t>0){x.escudo.t--;if(!x.escudo.t)x.escudo.v=0}};
  const fecham=(c.efeitos||[]).filter(e=>e.depois&&e.t<=1);
  tick(c);A.comb.filter(m=>m.mestreDe===c.id).forEach(tick);
  for(const e of fecham){const de=achar(A,e.de);
    if(!vivo(c))break;
    if(!vivo(de)||temC(de,'Chakra bloqueado'))log(A,`✧ ${e.n} se desfaz: quem lançou não sustenta mais.`);
    else if(poeCond(c,e.depois,1,{inimigo:hostil(de,c),por:de.id}))log(A,`✧ ${e.n} se completa: ${c.nome} fica ${e.depois} por 1 turno.`)}
  if(c.colmeiaOff>0){c.colmeiaOff--;if(!c.colmeiaOff)log(A,`蟲 A colmeia de ${c.nome} se recupera.`)}
  {const pv=c.cond.find(k=>k.n==='Provocado');if(pv)pv.obriga=false}
  if(c.modo){c.modo.t--;if(c.modo.t<=0){log(A,`⇣ ${c.nome} sai do estágio ${c.modo.est} e fica Exausto.`);c.modo=null;poeCond(c,'Exausto',99,{pede:true})}} /* o mestre diz quantos turnos; sem dizer, vai até descansar */
  if(c.forma?.t>0&&!--c.forma.t){delete c.forma;log(A,`変 ${c.nome} volta à aparência de antes.`)}
  if(MK)MK.fim(A,c,MKK);
  if(folgou&&c.ck<c.st.ckMax){const v=Math.min(c.st.ckMax-c.ck,Math.round(c.st.ckMax*.1));c.ck+=v;log(A,`影 Preguiça Calculada: ${c.nome} não fez nada e recupera ${v} de chakra.`)}
}
function iniciar(A){delete A.ordemFixa;A.ordem=ordem(A);A.vez=0;A.rodada=1;A.comb.forEach(c=>{c.seq=0});const c=daVez(A);log(A,`戦 Começou a luta. Rodada 1.`);if(c){log(A,`▶ Vez de ${c.nome}.`);comecaTurno(A,c)}return A}
function proximo(A){
  if(!A.ordem.length)return iniciar(A);
  fimTurno(A,daVez(A));
  let i=A.vez+1;
  while(i<A.ordem.length&&!vivo(achar(A,A.ordem[i])))i++;
  if(i>=A.ordem.length){contaPrazoQueda(A);A.rodada++;A.ordem=ordem(A);i=0;log(A,`Rodada ${A.rodada}`)}
  if(!A.ordem.length)return A;
  A.vez=i;
  const c=daVez(A);if(c){log(A,`▶ Vez de ${c.nome}.`);comecaTurno(A,c);if(MK)MK.observa(A,MKK);A.comb.filter(m=>m.mestreDe===c.id).forEach(m=>{m.seq=0})}
  /* caiu no começo do próprio turno (veneno, sangue): a vez segue */
  if(c&&!vivo(c)&&A.ordem.some(id=>vivo(achar(A,id))))return proximo(A);
  return A;
}
/* marionete sem dono puxando: fios cortados ou dono sem chakra pra manter */
const fiosSoltos=m=>!!m.semFio||temC(m,'Fios cortados');
const marioneteDe=(A,c)=>c?.st?.cls==='kug'?A.comb.find(m=>m.mestreDe===c.id&&m.parceiro==='marionete'&&vivo(m)&&!fiosSoltos(m)):null;
/* Exausto: some só a ação que veio da Agilidade. O mínimo de 2 do nível ou da classe fica. */
function acoesFicha(c){
  let n=c.st.acoes||1;
  if(temC(c,'Exausto')&&perk(c,'Estômago de Pedra')<3){
    const nv=+(c.st.nivel||c.nv||1),cls=c.st.cls,min=(nv>=SEQ.jounin&&cls!=='shi')||(cls==='bar'&&nv>=11)||(cls==='tai'&&nv>=26)?2:1;
    n-=Math.max(0,Math.min(n-min,Math.floor((+c.st.agi||0)/SEQ.agi)));
  }
  return n;
}
function acoesDe(c){if(c.mestreDe)return c.parceiro==='marionete'?(fiosSoltos(c)?0:Math.max(1,c.st.acoes||1)):1;let n=acoesFicha(c)+(c.passoTurno||0)+(+c.acaoComando||0);if(c.modo)n+=ESTAGIOS[c.modo.est][2];if(c.st.ritmo&&(c.nTurno||0)%2===0)n++;if(temC(c,'Paralisado (Raiton)'))n--;if(temC(c,'Enrolado no fio'))n--;if(temC(c,'Atordoado')&&!furia(c).imune)n=0;n-=(c.movAcoes||0); /* ações gastas andando além da Agilidade */return Math.max(0,n)}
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
/* o que o texto do jutsu promete além de tipo, condição e recarga (JT_EFEITOS em data.js) */
const efeitoJutsu = (acao) => typeof JT_EFEITOS !== 'undefined' && Object.hasOwn(JT_EFEITOS, acao?.nomeTec || '') ? JT_EFEITOS[acao.nomeTec] : {};
const catalogo = (nome) => typeof JT !== 'undefined' && nome ? JT.find((j) => j[1] === nome) : null;
/* quantas ações a técnica gasta: rank A e S pedem 2; quem só tem 1 no turno gasta o turno todo */
function acoesPede(autor, acao) {
  if (acao?.estilo === 'final') return Math.max(1, acoesDe(autor) - (autor.seq || 0)); /* Golpe final gasta o que sobrou */
  if (!acao || acao.livre || acao.olho || acao.tipo === 'habil' && (acao.item || acao.perkNome)) return acao?.livre || acao?.olho ? 0 : 1;
  const nomeado = catalogo(acao.nomeTec);
  if (acao.tipo === 'habil' ? !nomeado : !['jutsu', 'genjutsu', 'tecnica', 'cura', 'escudo', 'apoio', 'controle'].includes(acao.tipo)) return 1;
  const rank = acao.tipo === 'habil' ? nomeado[2] : acao.rank || 'C';
  let pede = typeof JT_ACOES !== 'undefined' ? JT_ACOES[rank] || 1 : 1;
  if (pede > 1) {
    const grau = { Iniciante: 0, 'Avançado': 2, 'Oculto I': 3, 'Oculto II': 3 }[acao.maestria] ?? 1;
    const precisa = Object.hasOwn(JT_RITMO, acao.nomeTec || '') ? JT_RITMO[acao.nomeTec] : JT_RAPIDO[rank] - (acao.tipo === 'tecnica' ? 1 : 0);
    if (grau >= precisa) pede = 1;
  }
  if (autor.jutsu1) pede = 1; /* o mestre liberou o próximo jutsu em 1 ação */
  if ([1, 2].includes(+acao.acoes)) pede = +acao.acoes; /* o mestre decidiu na hora */
  if (pede === 1) return 1;
  return Math.max(1, Math.min(pede, acoesDe(autor)));
}
/* turnos da condição que esse jutsu põe */
const duraCond = (acao, n) => efeitoJutsu(acao).dura?.[n] ?? (typeof JT_DURA !== 'undefined' && JT_DURA[n] || 2);
/* parcelas do golpe em cada alvo: [1] normal, [1,.5,.5] arremesso com Chuva de Aço, [.5,.5,.5] três projéteis no mesmo alvo */
function parcelasGolpe(autor, acao, alvoId) {
  const e = efeitoJutsu(acao);
  if (e.projeteis) {
    const ids = [...new Set(acao.alvos || [])], n = Math.max(1, ids.length), i = Math.max(0, ids.indexOf(alvoId));
    const tiros = e.distintos ? 1 : Math.max(1, Math.floor(e.projeteis / n) + (i < e.projeteis % n ? 1 : 0));
    return Array(tiros).fill(e.mult);
  }
  return [1, ...Array(extrasArremesso(autor, acao)).fill(estiloKen(autor, acao) === 'final' ? 1 : .5)];
}
const vidaPaga = (c, acao) => Math.ceil((c?.st?.vidaMax || 0) * (efeitoJutsu(acao).custaVida || 0));
/* custo de chakra de verdade, com o que o texto cobra por fora (clones extras, metade do chakra) */
function custoAcao(autor, acao) {
  const e = efeitoJutsu(acao), t = acao.tipo;
  if (e.ckParte) return Math.round((autor?.st?.ckMax || 0) * e.ckParte);
  const base = t === 'habil' ? (e.sombra ? custo('jutsu', acao.rank || catalogo(acao.nomeTec)?.[2], autor, acao.maestria, acao.nomeTec) : Math.max(0, Math.round(+acao.custo || 0)))
    : custo(['apoio', 'controle'].includes(t) ? 'jutsu' : t, acao.rank || 'C', autor, acao.maestria, acao.nomeTec);
  return base + (e.porClone ? e.porClone * (quantosClones(acao) - 1) : 0);
}
const quantosClones = (acao) => { const L = efeitoJutsu(acao).sombra; return L ? L[({ Iniciante: 0, 'Intermediário': 1 })[acao.maestria || 'Intermediário'] ?? 2] : 0; };
/* a parte do texto que só o mestre resolve: vai pro registro como lembrete */
function lembreteJutsu(acao) {
  const j = catalogo(acao?.nomeTec); if (!j) return '';
  const frases = String(j[3]).split(/(?<=\.)\s+/).filter((f) => /\bmestre\b|resolvid[oa] na (mesa|cena)/i.test(f));
  const e = efeitoJutsu(acao); if (e.lembra) frases.push(e.lembra);
  return frases.join(' ');
}
const nevoa = (A, c) => typeof TATICA !== 'undefined' && TATICA.climaDe(A, c).t === 'nevoa';
const jutsuOculto = (A, c, acao) => !!(c.oculto || acao.ocultoMarca || efeitoJutsu(acao).ocultoNevoa && nevoa(A, c));
const usaKatonAntes = (A) => !!A?.katonUsado;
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
  const efj = efeitoJutsu(acao), nAlvos = new Set(acao.alvos || []).size;
  if (autor && efj.custaVida && autor.vida <= vidaPaga(autor, acao)) return `Vida insuficiente: ${acao.nomeTec} custa ${vidaPaga(autor, acao)} de vida.`;
  if (efj.projeteis && nAlvos > efj.projeteis) return `${acao.nomeTec} tem ${efj.projeteis} projéteis: escolha até ${efj.projeteis} alvos.`;
  if (efj.tempestade && A && !usaKatonAntes(A) && !(typeof TATICA !== 'undefined' && autor && TATICA.climaDe(A, autor).t === 'tempestade')) return 'Kirin precisa de tempestade: use um Katon antes, ou o mestre muda o clima.';
  if (efj.copias?.ninken && autor && !A?.comb.some(c => c.mestreDe === autor.id && c.parceiro === 'ninken' && vivo(c))) return 'Exige o ninken do usuário ativo na arena.';
  if ((efj.drena || efj.resiste) && acao.tipo === 'habil' && (nAlvos !== 1 || !vivo(achar(A, acao.alvos[0])) || !hostil(autor, achar(A, acao.alvos[0])))) return 'Escolha um inimigo ativo.';
  const regra = regraTatica(acao);
  if (!regra || !autor) return '';
  if (regra.requerNinken && !A?.comb.some(c => c.mestreDe === autor.id && c.parceiro === 'ninken' && vivo(c))) return acao.nomeTec+' exige o ninken do usuário ativo na arena.';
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
  const gasto = custo('jutsu', acao.rank, autor, acao.maestria, acao.nomeTec);
  if (gasto > autor.ck) return `Chakra insuficiente (${autor.ck} de ${gasto}).`;
  const { limpa, escudo, transfere, ...efeito } = regra.efeito;
  if (transfere && (alvo.id === autor.id || alvo.ck >= alvo.st.ckMax)) return 'Escolha outro aliado com chakra faltando.';
  autor.ck -= gasto;
  L(`✧ ${autor.nome} usa ${acao.nomeTec} em ${alvo.nome} (−${gasto} chakra).`);
  if (transfere) {
    const valor = Math.min(gasto, alvo.st.ckMax - alvo.ck);
    alvo.ck += valor;
    L(`   ↳ ${alvo.nome} recebe ${valor} de chakra.`);
  } else for (const alvo of regra.todos ? A.comb.filter(c => vivo(c) && c.lado === autor.lado && !c.mestreDe && mesmoLugar(A, c, autor)) : [achar(A, ids[0])]) if (limpa) {
    const removidas = alvo.cond.filter(c => limpa.includes(c.n));
    alvo.cond = alvo.cond.filter(c => !limpa.includes(c.n));
    L(removidas.length ? `   ↳ Remove: ${removidas.map(c => c.n).join(', ')}${regra.todos ? ' de ' + alvo.nome : ''}.` : `   ↳ Nenhuma condição compatível${regra.todos ? ' em ' + alvo.nome : ''}.`);
  } else if (escudo) {
    const valor = Math.round(alvo.st.vidaMax * escudo / 100);
    if (valor >= alvo.escudo.v) alvo.escudo = { v: valor, t: Math.max(alvo.escudo.t, efeito.t) };
    L(`   ↳ ${alvo.nome} fica com ${alvo.escudo.v} de escudo por ${alvo.escudo.t} turno(s).`);
  } else {
    alvo.efeitos = (alvo.efeitos || []).filter(e => e.n !== acao.nomeTec);
    /* a cura por turno conta no começo do turno: em quem já está agindo, o turno do uso não conta */
    alvo.efeitos.push({ ...efeito, ...(efeito.regen && turnoDe(A, alvo) ? { t: efeito.t + 1 } : {}), n: acao.nomeTec });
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
/* fraquezas que cortam o próprio golpe. Pergaminho selado (dano fixo) é força de quem selou: não corta. */
function corteClasse(autor,acao){
  const cls=autor?.st?.cls;if(!FISICO.includes(acao.tipo)||acao.fixo>0)return [1,''];
  if(cls==='gen'&&!acao.distancia)return [.5,'Corpo de Suporte'];
  if(cls==='ken'&&temC(autor,'Desarmado'))return [.5,'desarmado'];
  return [1,''];
}
/* Estilo da Lâmina: a partir do Intermediário, 1 dos estilos montados na ficha por golpe de arma */
const estiloKen=(autor,acao)=>{const e=acao.estilo,l=autor?.st?.lamina;
  return e&&autor.st.cls==='ken'&&(autor.st.assin||0)>=1&&acao.tipo==='arma'&&!acao.distancia&&!(acao.fixo>0)&&!temC(autor,'Desarmado')&&Object.hasOwn(ESTILO_KEN,e)&&(e==='final'?(autor.st.assin||0)>=2&&l?.length===2:!l?.length||l.includes(e))?e:''};
/* o golpe leva esse estilo? O Golpe final leva os dois montados na ficha */
const levaEstilo=(autor,acao,k)=>{const e=estiloKen(autor,acao);return e===k||e==='final'&&autor.st.lamina.includes(k)};
/* Kage: conta como saindo do Oculto se está nele ou se tem 3 marcas em todos os alvos */
const contaOculto=(autor,acao)=>!!(autor.oculto||acao.ocultoMarca||autor.st.cls==='kag'&&acao.alvos?.length&&acao.alvos.every(id=>(autor.marcas?.[id]||0)>=3));
/* completa a ação com o que a classe decide: a prévia e o golpe passam pela mesma porta */
function comClasse(autor,acao){
  const estilo=estiloKen(autor,acao),o={...acao,estilo,ocultoMarca:contaOculto(autor,acao)};
  if(levaEstilo(autor,acao,'elemental')&&!o.elem)o.elem=(autor.st.els||[])[0]||'';
  return o;
}
function fatorDano(A,autor,alvo,alvoDano,acao,o){
  const {tipo,fis,crit,raspao,carga=0,muralha=0}=o,L=[];let f=1;
  const corte=(x,t)=>{f*=x;L.push([t,'×'+String(+x.toFixed(2)).replace('.',',')])};
  {const [x,t]=corteClasse(autor,acao);if(x!==1)corte(x,t)}
  const B=[],b=(x,t)=>{if(x)B.push([t,x])};
  if(tipo==='jutsu')b(carga/100,'Sobrecarga');
  if(levaEstilo(autor,acao,'pesado'))b(.3,'estilo Pesado');
  if(estiloKen(autor,acao)==='final')b(.3,'Golpe final');
  if(acao.elem==='doton'||acao.elem==='fuuton')b(.1,'elemento');
  if(acao.elem==='raiton'&&temC(alvo,'Encharcado (Suiton)'))b(.3,'alvo encharcado');
  if(autor.st.cls==='tai'&&fis&&autor.impeto)b(Math.min([.3,.45,.6][autor.st.assin||0],.1*autor.impeto),'Ímpeto');
  {const ad=adaptacao(autor,alvo);if(ad)b(ad/100+(typeof baransuNivel==='function'?baransuNivel(autor.st.nivel):0),'Adaptação')}
  if((alvo?.analise?.[autor.lado]||0)>=3)b(.2,'Olho Analítico');
  if(fis)b(furia(autor).dano||0,'Fúria da Juventude');
  b(bonusExecutor(autor,alvo,tipo)||0,'Golpe Executor');
  if(autor.modo)b(ESTAGIOS[autor.modo.est][0],'estágio '+autor.modo.est);
  if(autor.olho)b(olhoV(autor,'dano'),autor.olho.nome);
  if(MK)b(MK.dano(autor),MK.rotulo(autor));
  b((bonusEfeito(autor,'dano')+(fis?bonusEfeito(autor,'danoFisico'):0))/100,'apoio ofensivo');
  /* controle de chakra: no Controle Total, geral + afinado param no teto testado (fonte/balanco-dados.js) */
  {const ct=ctrlDe(autor);let geral=ct&&tipo==='jutsu'?(ct.r.dano[ct.m]||0):0,af=0,afT='';
   if(typeof TATICA!=='undefined')for(const [t,x] of TATICA.danoExtra(A,autor,acao,tipo)){if(/afinado/.test(t)){af=x;afT=t}else b(x,t)}
   if(ct&&ct.ramo==='total'&&typeof BALANCO!=='undefined'){const teto=BALANCO.tetoTotal[ct.m]??1;
     if(geral+af>teto){const antes=geral+af;geral=Math.min(geral,teto);af=Math.max(0,teto-geral);afT=(afT||'afinado com Controle Total')+' · teto do Controle Total '+pctTxt(teto)+' (somava '+pctTxt(antes)+')'}}
   if(geral)b(geral,ct.r.n);if(af||/teto/.test(afT))b(af,afT)}
  if(perk(autor,'Shunshin')===3&&turnoDe(A,autor)&&!autor.mestreDe&&(autor.mov>0||autor.usosT?.Shunshin||autor.usos?.shunshin))b(.2,'Shunshin III');
  if(autor.proxGolpe)b(autor.proxGolpe,'Explosão de Chakra');
  {const s=efeitoJutsu(acao).seAlvo;if(s&&(s.cond?temC(alvo,s.cond):alvo.st.ckMax>0&&alvo.ck<alvo.st.ckMax*s.ck/100))b(s.dano/100,s.cond?'alvo '+s.cond:'alvo com pouco chakra')}
  {const danca=perk(autor,'Dança das Lâminas');if(tipo==='arma'&&!acao.fixo&&danca>=2)b(danca===3?.4:.2,'Dança das Lâminas')}
  {const prov=alvo.cond.find(k=>k.n==='Provocado'&&k.mult);if(prov&&achar(A,prov.por)?.lado===autor.lado)b(prov.mult,'Provocado')}
  b(sangueDeGuerra(A,autor,fis),'Sangue de Guerra');
  if(autor.st.cla==='chinoike'&&['jutsu','genjutsu'].includes(tipo))b(temC(alvo,'Sangrando')?.2:.1,'Ferro no Sangue');
  if(autor.st.cla==='hoshigaki'&&fis)b(.1,'Dentes de Tubarão');
  if(autor.st.cla==='yamanaka'&&tipo==='genjutsu')b(.1,'Mente Invasora');
  if(autor.st.cla==='sarutobi'&&tipo==='jutsu'&&acao.elem&&!['neutro','med','cla'].includes(acao.elem))b(.1,'Versatilidade Elemental');
  {const dono=autor.mestreDe?achar(A,autor.mestreDe):autor;if(dono?.st?.cla==='kazekage'&&(autor.mestreDe?autor.parceiro==='marionete':tipo==='arma'))b(.1,'Herança Magnética')}
  const soma=B.reduce((t,[,x])=>t+x,0),teto=Math.max(typeof DANO_TETO==='number'?DANO_TETO:1,autor.modo?ESTAGIOS[autor.modo.est][0]:0),usado=Math.min(soma,teto);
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
  if(alvoDano.casco)corte(.5,'Casco de Coral');
  if(vontadeSenju(alvoDano))corte(.9,'Vontade Senju');
  if(crit){const anat=perk(autor,'Anatomia Shinobi')===3&&analisado(autor,alvo);const x=o.mult>0?o.mult:anat?2:1.5;corte(x,anat?'crítico (Anatomia Shinobi)':'crítico')}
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
const odioUchiha=(A,c)=>c?.st?.cla==='uchiha'&&!c.mestreDe&&(!!c.odio||!!A?.comb?.some(x=>x.lado===c.lado&&x.id!==c.id&&!x.mestreDe&&(x.caido||x.vida<=0)));
const sangueDeGuerra=(A,c,fis)=>fis&&c?.st?.cla==='kaguya'?Math.min(.12,.03*Math.max(0,(A?.rodada||1)-1)):0;
const vontadeSenju=c=>c?.st?.cla==='senju'&&c.vida>0&&c.vida<c.st.vidaMax*.25;
const bonusPunho=(tai,nivel)=>[0,2,3,3][Math.min(3,nivel)]*tai||0;
function ignoraResistencia(autor,acao){
  const punho=acao.tipo==='soco'?[0,.10,.20,.35][perk(autor,'Punho de Aço')]:0;
  const ruptura=acao.tipo==='jutsu'?.25*perk(autor,'Ruptura'):0;
  const arma=propriedadeAssinatura(autor,acao.tipo,acao.assinatura)==='perfurante'||propLoja(autor,acao.tipo,acao)==='perfurante'?.10:0;
  const olho=FISICO.includes(acao.tipo)?olhoV(autor,'ign'):0;
  /* Punho Suave: o que o olho ignora soma com o golpe (teto de 75%) */
  if(FISICO.includes(acao.tipo)&&autor?.st?.cls==='iya'&&!(acao.fixo>0))return 1; /* Bisturi de Chakra: corta por dentro */
  const suave=golpeTenketsu(acao.nomeTec)?Math.min(.75,(+acao.ignora||0)+olho):0;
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
  if(autor.naAgua&&autor.st.cla==='hoshigaki'){b+=2;nota.push('+2 Filho do Mar')}
  if(autor.st.bijuu?.id==='kokuo'&&!autor.usos.investida&&!['cura','escudo'].includes(tipo)){b+=1;nota.push('+1 Investida (Kokuō)')}
  if(tipo==='cura'&&autor.st.cla==='haruno'){b+=2;nota.push('+2 Mãos que Curam')}
  if(tipo==='genjutsu'&&autor.st.cla==='yamanaka'){b+=1;nota.push('+1 Mente Invasora')}
  const cls=autor.st.cls,desarmado=temC(autor,'Desarmado');
  if(cls==='bar'){b+=1;nota.push('+1 Baransu')}
  else if(((CLS_TIPO[cls]||[]).includes(tipo)||cls==='kug'&&(autor.parceiro==='marionete'?nota._fis:o.armadilha))&&!(cls==='ken'&&(desarmado||o.fixo))){b+=2;nota.push(cls==='kug'&&o.armadilha?'+2 armadilha':'+2 classe')}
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
  {const v=MK?MK.bonus(autor,'atk'):0;if(v){b+=v;nota.push('+'+v+' '+MK.rotulo(autor))}}
  const ctrl=ctrlDe(autor);if(ctrl&&tipo==='jutsu'&&ctrl.r.dado[ctrl.m]){b+=ctrl.r.dado[ctrl.m];nota.push('+'+ctrl.r.dado[ctrl.m]+' '+ctrl.r.n)}
  {const ej=efeitoJutsu(o);if(ej.atk){b+=ej.atk;nota.push('+'+ej.atk+' '+o.nomeTec)}}
  if(tipo==='jutsu'&&perk(autor,'Clones Sólidos')>=2){b+=1;nota.push('+1 Clones Sólidos')}
  if(tipo==='arma'&&!o.fixo&&perk(autor,'Mão de Gigante')>=2){b+=1;nota.push('+1 Mão de Gigante')}
  if(extra){b+=extra;nota.push((extra>0?'+':'')+extra+' extra')}
  if(cap(b)!==b)nota.push('teto dos bônus: '+b+' → '+cap(b));
  b=cap(b);
  b+=penal(autor,nota);
  {const v=efeitoJutsu(o).semOlho;if(v&&!perk(autor,'Velocidade Cegante')&&!/sharingan/i.test((autor.olho?.id||'')+(autor.olho?.nome||''))){b+=v;nota.push('−'+Math.abs(v)+' '+o.nomeTec+' sem Sharingan')}}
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
  if(alvo.naAgua&&alvo.st.cla==='hoshigaki'){b+=2;nota.push('+2 Filho do Mar')}
  if(temC(alvo,'Guarda quebrada')){nota.push('guarda quebrada')}
  else{
    if(alvo.st.cls==='shi'){b+=2;nota.push('+2 classe')}
    if(alvo.st.cls==='bar'){b+=1;nota.push('+1 Baransu')}
    if(tipo==='aparar'&&alvo.st.cls==='ken'&&!temC(alvo,'Desarmado')){b+=2;nota.push('+2 classe')}
    if(tipo==='bloqueio'&&alvo.st.cla==='akimichi'){b+=2;nota.push('+2 Corpo-Escudo')}
    if(tipo==='esquiva'&&alvo.st.passo){b+=alvo.st.passo;nota.push('+'+alvo.st.passo+' Passo Fantasma')}
    if(adaptacao(alvo,atk)){b++;nota.push('+1 Adaptação')}
    const ol=olhoV(alvo,'def');if(ol){b+=ol;nota.push('+'+ol+' '+alvo.olho.nome)}
    const mk=MK?MK.bonus(alvo,'def'):0;if(mk){b+=mk;nota.push('+'+mk+' '+MK.rotulo(alvo))}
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
/* golpe com a peça de assinatura melhorada pelo mestre (equip-modelos.js): usa o peso do rank dela ou a arma da loja na mão, o que for maior */
function armaAssinada(autor){const s=autor.st,p=typeof LOJA_PESO_ARMA==='undefined'?1:LOJA_PESO_ARMA[s.equipamento?.evo?.rank]||1;if(p===1||!propriedadeAssinatura(autor,'arma',true))return s.arma;
  return s.equipamento.tipo==='marionete'?Math.round(s.arma*p):Math.max(s.arma,Math.round((10*p+[0,2,3,3][perk(autor,'Gume de Aço')])*(s.agi||0)))}
function danoBase(autor,tipo,rank,{distancia=false,nomeTec='',fixo=0,assinatura=false}={}){
  if(fixo>0)return fixo; /* pergaminho selado: o dano é de quem selou */
  const m=RKM[rank]?.[0]??1,s=autor.st;
  if(tipo==='soco')return s.soco;if(tipo==='arma'){const arma=assinatura?armaAssinada(autor):s.arma;return distancia?Math.max(0,arma+([0,0,3,5][perk(autor,'Mira de Agulha')]-[0,2,3,3][perk(autor,'Gume de Aço')])*(s.agi||0)):arma} /* Gume é só corpo a corpo */
  if(tipo==='tecnica')return (Math.max(s.soco,s.arma||0)+(s.juken&&golpeTenketsu(nomeTec)?s.juken:0))*Math.max(1,m); /* técnica física usa o maior entre soco e arma, e nunca bate menos que ele (rank D = soco) */if(tipo==='jutsu')return s.jut*m;if(tipo==='genjutsu')return s.gen*m;
  if(tipo==='cura')return s.cura*m;if(tipo==='escudo')return 12*s.nin*m;return 0;
}
/* Controle de Chakra (Refino / Controle Total) e modo de olho ligado */
const ctrlDe=c=>{const k=c?.st?.ctrl;if(!k||!k.ramo||typeof CONTROLE_CK==='undefined')return null;const r=CONTROLE_CK[k.ramo];if(!r)return null;const m=Math.max(0,Math.min(2,+k.m||0));return {r,m,ramo:k.ramo}};
const olhoV=(c,campo)=>{const o=c?.olho;return o&&Number(o[campo])||0};
const katonDe=n=>n==='Chama Fantasma'||!!n&&typeof infoJutsu==='function'&&naturezaJutsu(infoJutsu(n))==='katon';
/* custo com a conta aberta: bruto do rank, o que desconta e o que soma (mesma ordem do custo) */
function custoDetalhe(tipo,rank,autor,maestria,nomeTec){
  const c=RKM[rank]?.[1]??0;let v=0;const passos=[];
  if(tipo==='tecnica')v=c/2;else if(['jutsu','genjutsu','cura','escudo'].includes(tipo))v=c;
  if(tipo==='arma'&&typeof JT_CUSTO!=='undefined'&&Object.hasOwn(JT_CUSTO,nomeTec||'')){const f=JT_CUSTO[nomeTec];return {bruto:f,final:f,passos,descontado:0,adicionado:0}} /* pistola de chakra: preço fixo por tiro */
  if(!v)return {bruto:0,final:0,passos,descontado:0,adicionado:0};
  const bruto=v;
  const passo=(novo,t)=>{const d=Math.round(novo)-Math.round(v);if(d)passos.push([t,d]);v=novo};
  const m=MAESTRIA[maestria];if(m&&m[0]!==1)passo(v*m[0],'maestria '+maestria);
  if(autor){const cls=autor.st.cls,as=autor.st.assin||0;
    if(autor.st.cla==='haruno'&&(tipo==='cura'||tipo==='tecnica'))passo(v*.8,'Controle Perfeito (Haruno)');
    if(autor.st.bijuu?.id==='matatabi'&&tipo==='jutsu'&&katonDe(nomeTec))passo(v*.9,'Fogo azul (Matatabi)');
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
    /* fadiga, lesão, controle, tenketsu e Exausto juntos mexem no máximo de −40% a +60% (fonte/balanco-dados.js) */
    {const [mn,mx]=typeof BALANCO!=='undefined'&&BALANCO.custoBanda||[-.4,.6];if(v>vSit*(1+mx))passo(vSit*(1+mx),'teto do custo (+'+Math.round(mx*100)+'% de situação)');else if(v<vSit*(1+mn))passo(vSit*(1+mn),'piso do custo ('+Math.round(mn*100)+'% de situação)')}}
  /* os descontos se multiplicam: com tudo no máximo um rank S saía por 30% do preço */
  const pc=typeof CUSTO_PISO!=='undefined'?CUSTO_PISO:0;if(['jutsu','genjutsu','cura','escudo'].includes(tipo)&&v<bruto*pc)passo(bruto*pc,'piso do custo ('+Math.round(pc*100)+'% do preço)');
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
const ESTILO_KEN={final:'Golpe final',rapido:'Rápido',pesado:'Pesado (+0,3x)',defensivo:'Defensivo',elemental:'Elemental'};

/* Aburame: Marca (1 por alvo, 3 turnos) e Katon queimando a colmeia */
function marca(A,ab,alvo,acao,L){
  const grande=acao.nomeTec==='Kidaichū: Mushikui',dr=grande?ABURAME.drenoGrande:ABURAME.dreno;
  const k=alvo.cond.find(x=>x.n==='Marcado');
  if(!poeCond(alvo,'Marcado',ABURAME.dura,{por:ab.id,dreno:Math.max(k?.dreno||0,dr)}))return;
  alvo.cond=alvo.cond.filter(x=>!['Furtivo','Oculto'].includes(x.n));if(alvo.oculto)descobre(alvo,L);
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
const extrasArremesso=(autor,acao)=>acao.tipo==='arma'&&acao.distancia&&!acao.fixo?perk(autor,'Chuva de Aço'):levaEstilo(autor,acao,'rapido')?1:0; /* Rápido: +1 golpe, como os acertos extras do arremesso (metade, e passa pela defesa) */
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
  let parte=.5; /* golpe extra: metade; no Golpe final, inteiro */
  if(Array.isArray(extras)){
    if(extras[0]!==1)return defesaProjeteis(A,alvo,bruto,op,extras);
    parte=extras[1]??.5;extras=extras.length-1;
  }
  const primeiro=defesaDireta(A,alvo,bruto,op);
  const parcelas=[primeiro.total];
  if(extras){
    const extra=defesaDireta(A,alvo,bruto*parte,op);
    parcelas.push(...Array(extras).fill(extra.total));
    primeiro.passos.push([op.rapido?'Estilo Rápido · golpe extra':'Chuva de Aço · acertos extras',extras+' × '+extra.total]);
  }
  const limitados=limitaAcertos(alvo,parcelas);
  primeiro.limitado=limitados.some((v,i)=>v<parcelas[i]);
  primeiro.total=limitados.reduce((a,v)=>a+v,0);
  if(primeiro.limitado)primeiro.passos.push(['Inquebrável · após o limite',primeiro.total]);
  return primeiro;
}
/* cada projétil passa sozinho pela defesa */
function defesaProjeteis(A,alvo,bruto,op,partes){
  const um=defesaDireta(A,alvo,bruto*partes[0],op),n=partes.length;
  const limitados=limitaAcertos(alvo,Array(n).fill(um.total));
  const total=limitados.reduce((a,v)=>a+v,0),limitado=limitados.some(v=>v<um.total);
  const passos=[['Projéteis',n+' de ×'+String(partes[0]).replace('.',',')],...um.passos];
  if(n>1)passos.push(['Cada projétil',um.total]);
  if(limitado)passos.push(['Inquebrável · após o limite',total]);
  return {...um,resistencia:um.resistencia*n,total,limitado,passos};
}
function armaInquebravel(alvo,limitado,L){
  if(limitado&&perk(alvo,'Inquebrável')===3){alvo.inquebravelProx=true;L('Inquebrável: +1 em todos os dados (ataque e defesa) no próximo turno de '+alvo.nome+'.')}
}
const mesmoLugar=(A,a,b)=>typeof TATICA==='undefined'||TATICA.mesaDe(A,a)===TATICA.mesaDe(A,b);
const muralhaDe=(A,alvo)=>A.comb.find(c=>c.lado===alvo.lado&&c.id!==alvo.id&&c.st.cls==='shi'&&c.postura==='muralha'&&vivo(c)&&mesmoLugar(A,c,alvo));
function defesaDireta(A, alvo, bruto, { defendendo = false, genjutsu = false, ignora = 0, autor, fisico = false, area = false } = {}) {
  const passos = [];
  if (alvo.st.cls === 'shi') { bruto *= .8; passos.push(['Bastião', '×0,8']); }
  const muralha = muralhaDe(A, alvo);
  if (muralha) { bruto *= .8; passos.push(['Muralha de ' + muralha.nome, '×0,8']); }
  const reducao = Math.max(0, Math.min(80, bonusEfeito(alvo, 'reducao')));
  if (reducao) { bruto *= 1 - reducao / 100; passos.push(['Apoio defensivo', '−' + reducao + '%']); }
  const pele=area&&perk(alvo,'Pele de Ferro')===3?3*(alvo.st.con||0):0;
  if(pele&&!genjutsu)passos.push(['Pele de Ferro em área','+'+pele]);
  const derrete=genjutsu?0:Math.max(-100,Math.min(0,bonusEfeito(alvo,'resist')));
  if(derrete)passos.push(['Armadura derretida','resistência '+derrete+'%']);
  const base = genjutsu ? alvo.st.cha : ((alvo.st.res||0)+pele)*(1+derrete/100);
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
    else{alvo.perdeAcao=(alvo.perdeAcao||0)+1;alvo.perdeAcaoPor='Ferida na Mente';txt='   ↳ Ferida na Mente: '+alvo.nome+' perde 1 ação no próximo turno.'}
    if(ferida===3){const g=Math.min(alvo.ck,Math.round(alvo.st.ckMax*.1));alvo.ck-=g;txt+=' Perde '+g+' de chakra.'}
    L(txt)}
}
const fisCorpo=(tipo,acao)=>FISICO.includes(tipo)&&!acao.distancia;
function imuneAoGolpe(alvo,tipo,rank){
  return tipo==='genjutsu' && ['C','D'].includes(rank) && perk(alvo,'Mente Fortaleza')===3;
}
function refleteGolpe(A,autor,alvo,acao,vida,L){
  if(hostil(autor,alvo)&&FISICO.includes(acao.tipo)&&!acao.distancia&&vida>0){
    if(alvo.st.bijuu?.id==='songoku'){const p=perdeVida(autor,Math.round(vida*.05),true);registraAdaptacao(autor,alvo,p);if(p)L('   ↳ Pele quente (Son Gokū): '+autor.nome+' leva '+p+' de volta.');zerou(A,autor,L)}
    const brasa=(alvo.efeitos||[]).find(e=>e.queima&&e.t>0);
    if(brasa&&poeCond(autor,'Queimado (Katon)',2,{inimigo:true}))L('   ↳ '+brasa.n+': '+autor.nome+' fica Queimado (Katon).');
  }
  const cova=hostil(autor,alvo)&&fisCorpo(acao.tipo,acao)&&vida>0&&(alvo.efeitos||[]).find(e=>e.revida&&e.t>0);
  if(cova){alvo.efeitos=alvo.efeitos.filter(e=>e!==cova);
    if(poeCond(autor,cova.revida,turnoDe(A,autor)?2:1,{inimigo:true,por:alvo.id}))L('   ↳ '+cova.n+': '+autor.nome+' fica '+cova.revida+'.')}
  const nivel=perk(alvo,'Corpo Endurecido');
  if(!nivel||!hostil(autor,alvo)||!FISICO.includes(acao.tipo)||acao.distancia||vida<=0)return;
  const perda=perdeVida(autor,Math.round(vida*.05*nivel),true);
  registraAdaptacao(autor,alvo,perda);
  L('Corpo Endurecido de '+alvo.nome+': '+perda+' de dano verdadeiro em '+autor.nome+'.');
  zerou(A,autor,L);
}

/* ---------- prévia (não gasta nada): bônus, chances e dano esperado contra UM alvo ---------- */
/* estilo Defensivo: enquanto a guarda está armada, o primeiro golpe físico sem defesa declarada é aparado */
const aparaSozinho=(c,fis,oculto)=>!!c.aparaPronta&&fis&&!oculto&&c.st.cls==='ken'&&!temC(c,'Desarmado')&&!temC(c,'Atordoado');
const validaD20 = (v,max=20) => v==null || v===0 || v==='' || !Number.isFinite(Number(v)) ? 0 : Math.max(1,Math.min(max,Math.trunc(Number(v))));
/* que defesas este alvo pode usar contra este golpe (a tela mostra só essas) */
function defesasDe(A,alvo,acao={},autor=null){
  const fis=FISICO.includes(acao.tipo),L=['nenhuma'];
  const oculto=!!autor&&contaOculto(autor,acao)&&!alvo.olho?.antiOculto;
  if(!oculto){if(!temC(alvo,'Preso'))L.push('esquiva');L.push('bloqueio')}
  if(alvo.ck>=50)L.push('kawarimi');
  if(oculto)return L;
  if(['jutsu','genjutsu'].includes(acao.tipo)&&!efeitoJutsu(acao).semNegar)L.push('negar');
  if(fis&&alvo.st.cls==='ken'&&!temC(alvo,'Desarmado'))L.push('aparar');
  if(marioneteDe(A,alvo))L.push('madeira');
  if(muralhaDe(A,alvo))L.push('muralha');
  return L;
}
/* a conta do dano de um golpe, igual pra prévia da arena, pra Batalha da ficha e pro simulador */
function contaGolpe(A,autor,alvo,alvoDano,acao,{res='acerto',crit=false,mult=0,fixo=0,muralha=0}={}){
  const tipo=acao.tipo,rank=acao.rank||'C',fis=FISICO.includes(tipo),ej=efeitoJutsu(acao),partes=parcelasGolpe(autor,acao,alvo.id);
  if(imuneAoGolpe(alvo,tipo,rank))return {v:0,bruto:0,P:[['Mente Fortaleza III','Imune a genjutsu de rank '+rank]]};
  if(ej.semDano)return {v:0,bruto:0,P:[['Sem dano','só o efeito']]};
  let d=danoBase(autor,tipo,rank,acao);const P=[['dano base',Math.round(d)]];
  if(fixo){d+=fixo;P.push(['dano fixo extra',fixo])}
  const punho=['soco','tecnica'].includes(tipo)&&perk(autor,'Punho de Aço');
  if(punho&&autor.st.tai){
    const acrescimo=bonusPunho(autor.st.tai,punho)*(tipo==='tecnica'?(RKM[rank]?.[0]||1):1);
    P.push(['Punho de Aço '+['','I','II','III'][punho]+' · incluído na base','+'+Math.round(acrescimo)]);
  }
  const fd=fatorDano(A,autor,alvo,alvoDano,acao,{tipo,fis,crit:crit||!!ej.critico,mult,raspao:res==='raspao',muralha,carga:tipo==='jutsu'?(autor.sobrecarga||0):0});
  d*=fd.f;P.push(...fd.L);
  const bruto=Math.round(d*partes.reduce((a,v)=>a+v,0));
  const defesa=defesaDosAcertos(A,alvoDano,d,{defendendo:res==='bloq',genjutsu:tipo==='genjutsu',ignora:ignoraResistencia(autor,acao),autor,fisico:fis,area:acao.alvos?.length>1,rapido:levaEstilo(autor,acao,'rapido')},partes);
  return {v:defesa.total,bruto,limitado:!!defesa.limitado,P:P.concat([['dano antes da resistência',bruto]],defesa.passos)};
}
/* golpe fora da arena: alvo de mentira só com os números digitados. É a mesma conta da arena. */
function golpeSolto(autor,acao0,{res=0,red=0,pct=100,defendendo=false,crit=false,mult=0,bonus=0,fixo=0,adaptado=false}={}){
  const alvo=lutador({id:'alvo-livre',nome:'Alvo livre',lado:autor.lado==='i'?'a':'i',st:{vidaMax:1e9,ckMax:1e9,res,cha:res,agi:0,con:0,perks:{}}});
  alvo.vida=1e9*Math.max(0,Math.min(100,pct))/100;alvo.ferida=0;
  if(red)alvo.aj={reduz:red};
  const au={...autor,adapt:adaptado?{[alvo.id]:true}:{},efeitos:bonus?[...(autor.efeitos||[]),{n:'bônus',t:1,dano:bonus}]:autor.efeitos||[]};
  const A={rodada:1,vez:0,ordem:[au.id],comb:[au,alvo],mesa:{}},acao=comClasse(au,{...acao0,autor:au.id,alvos:[alvo.id]});
  const r=contaGolpe(A,au,alvo,alvo,acao,{res:defendendo?'bloq':'acerto',crit,mult,fixo});
  const atk=bonusAtaque(A,au,acao.tipo,0,alvo,{maestria:acao.maestria,assinatura:acao.assinatura,armadilha:acao.armadilha,previa:true,nomeTec:acao.nomeTec,distancia:!!acao.distancia});
  return {total:r.v,bruto:r.bruto,passos:r.P.map(([t,v])=>[t==='ajuste do mestre (alvo)'?'redução do alvo':t,v]).concat([['Dano final',r.v]]),atk,critMin:criticoMinimo(au,contaOculto(au,acao),alvo)};
}
/* golpe que chega em alguém fora da arena: resistência, Bastião e Inquebrável, e só depois o escudo */
function recebeSolto(c,valor,{defendendo=false}={}){
  const r=defesaDireta({comb:[c],mesa:{}},c,Math.max(0,valor),{defendendo}),[t]=limitaAcertos(c,[r.total]);
  if(t<r.total){r.passos.push(['Inquebrável · após o limite',t]);r.total=t}
  const escudo=Math.min(c.escudo?.v||0,r.total);
  return {total:r.total,escudo,vida:r.total-escudo,passos:r.passos.concat([['Dano final',r.total]])};
}
function previa(A,autor,acao,alvo){
  acao=comClasse(autor,acao);
  const tipo=acao.tipo,rank=acao.rank||'C',fis=FISICO.includes(tipo),r={};
  const ba=bonusAtaque(A,autor,tipo,+acao.extra||0,alvo,{maestria:acao.maestria,assinatura:acao.assinatura,armadilha:acao.armadilha,previa:true,nomeTec:acao.nomeTec,distancia:!!acao.distancia,fixo:!!acao.fixo});
  r.atk=ba;r.base=Math.round(danoBase(autor,tipo,rank,acao));r.custo=custo(tipo,rank,autor,acao.maestria,acao.nomeTec);
  const ej=efeitoJutsu(acao);r.acoes=acoesPede(autor,acao);r.vida=vidaPaga(autor,acao);r.avisos=[];
  if(!['tecnica','soco','arma','jutsu','genjutsu'].includes(tipo))r.custo=custoAcao(autor,acao);
  const df=(acao.def||{})[alvo.id]||(alvo.defesaPreparada?{tipo:'bloqueio',d:alvo.defesaPreparada}:{tipo:'nenhuma'});let dt=df.tipo||'nenhuma';
  const oculto=jutsuOculto(A,autor,acao);
  if(dt==='nenhuma'&&aparaSozinho(alvo,fis,oculto))dt='aparar';
  if(oculto&&!alvo.olho?.antiOculto&&!['nenhuma','kawarimi'].includes(dt))dt='nenhuma';
  if(ej.soKawarimi&&dt!=='kawarimi')dt='nenhuma';
  if(dt==='negar'&&(!['jutsu','genjutsu'].includes(tipo)||ej.semNegar))dt='nenhuma';
  if(dt==='aparar'&&(alvo.st.cls!=='ken'||!fis||temC(alvo,'Desarmado')))dt='nenhuma';
  if(dt==='esquiva'&&(temC(alvo,'Preso')||cegoNaoDesvia(alvo,df)))dt='nenhuma';
  if(dt==='kawarimi'&&alvo.ck<50 || dt==='negar'&&alvo.ck<custoNegar(alvo,tipo,df.rank))dt='nenhuma';
  const frente = dt==='madeira'?marioneteDe(A,alvo):dt==='muralha'?muralhaDe(A,alvo):null;
  if(['madeira','muralha'].includes(dt)&&!frente)dt='nenhuma';
  const semTeste=['nenhuma','madeira','muralha'].includes(dt);
  const muro=!frente&&alvo.muralha&&A.rodada<=alvo.muralha.ate?achar(A,alvo.muralha.por):null; /* Muralha Viva */
  const alvoDano = frente || (vivo(muro)?muro:alvo),noChao=temC(alvo,'Derrubado');
  for(const k of clonesDe(alvo))r.avisos.push(k.n+(k.chance<1?': '+Math.round(k.chance*100)+'% de pegar no clone':': o clone recebe o golpe'));
  if(autor.miragem>0)r.avisos.push((autor.miragemDe||'Kasumi Jūsha')+': 50% de o golpe mirar numa cópia');
  if(alvoDano===muro)r.avisos.push('Muralha Viva: '+muro.nome+' toma o golpe no lugar.');
  if(noChao)r.avisos.push('Derrubado: no mínimo raspão, e empate acerta.');
  if(alvo.copias?.n>0&&A.rodada<=alvo.copias.ate)r.avisos.push('Falsa Imagem: 50% de chance de pegar numa das '+alvo.copias.n+' cópia(s).');
  r.dt=dt;
  r.def=!semTeste?bonusDefesa(A,alvo,dt,df.extra||0,autor,{previa:true,tipoAtaque:tipo,distancia:!!acao.distancia}):null;
  /* chances: enumera o d20 do ataque e o da defesa (ou usa o valor digitado) */
  const critMin=criticoMinimo(autor,oculto,alvo),pr={erro:0,evitou:0,raspao:0,acerto:0,bloq:0};
  const facA=dadoDe(autor,'atk'),facD=dadoDe(alvo,'def'),dadoAtk=validaD20(acao.dAtk,facA),dadoDef=validaD20(df.d,facD);
  let ult=null;
  const ds=dadoAtk?[dadoAtk]:Array.from({length:facA},(_,i)=>i+1),es=dt==='nenhuma'?[0]:(dadoDef?[dadoDef]:Array.from({length:facD},(_,i)=>i+1));
  for(const atk of ds)for(const dd of es){
    const crit=atk>=critMin,totA=Math.max(0,atk+ba.b);let res='acerto';
    if(atk===1)res='erro';
    else if(!semTeste){const totD=Math.max(0,dd+r.def.b);
      if(crit)res=dt==='bloqueio'?'bloq':'acerto';else if(totD>totA)res=dt==='bloqueio'?'bloq':'evitou';else if(totD===totA)res='raspao';else res=dt==='bloqueio'?'bloq':'acerto';
      if(noChao)res=res==='evitou'?'raspao':res==='raspao'?'acerto':res}
    ult=[res,crit];
    pr[res]++}
  const n=ds.length*es.length;for(const k in pr)pr[k]=Math.round(pr[k]/n*100);r.pr=pr;r.critMin=critMin;
  /* dano em cada resultado (mesma ordem do golpe de verdade, sem sorteio) */
  const dano=(res,crit)=>contaGolpe(A,autor,alvo,alvoDano,acao,{res,crit,muralha:alvoDano===muro&&muro?alvo.muralha.reduz:0});
  const D={acerto:dano('acerto',false),raspao:dano('raspao',false),crit:dano('acerto',true),bloq:dano('bloq',false),critBloq:dano('bloq',true)};
  r.dano={acerto:D.acerto.v,raspao:D.raspao.v,crit:D.crit.v,bloq:D.bloq.v,critBloq:D.critBloq.v};
  r.conta={acerto:D.acerto.P,raspao:D.raspao.P,crit:D.crit.P,bloq:D.bloq.P,critBloq:D.critBloq.P};
  r.escudo=Math.max(alvoDano.escudo.v||0,areiaDe(A,alvoDano,autor));
  r.alvoDano=alvoDano.id;
  /* com os dados já digitados só existe um resultado: é ele que a tela mostra */
  if(n===1){const [res,crit]=ult,k=res==='erro'||res==='evitou'?'':res==='raspao'?'raspao':res==='bloq'?crit?'critBloq':'bloq':crit?'crit':'acerto';r.fim={res,crit,k,dano:k?r.dano[k]:0}}
  return r;
}

/* clones que recebem golpe no lugar do dono (Bunshin, Moku Bunshin, Mushi Bunshin, Jūjin Bunshin) */
const clonesDe=c=>(c?.clones||[]).filter(k=>k.q>0&&k.t>0);
function pagaVida(autor,acao,L){
  const v=vidaPaga(autor,acao);if(!v)return;
  const perdeu=perdeVida(autor,v);L(`   血 ${acao.nomeTec} custa ${perdeu} de vida → ${autor.vida}/${autor.st.vidaMax}`);
}
function efeitoHabil(A,autor,acao,L){
  const e=efeitoJutsu(acao),alvo=achar(A,acao.alvos?.[0]);
  if(e.copias){
    const k=e.copias;(autor.clones||=[]);autor.clones=autor.clones.filter(x=>x.n!==acao.nomeTec);
    autor.clones.push({n:acao.nomeTec,q:k.n||99,t:k.t||99,chance:k.chance,...(k.ilusao?{ilusao:true}:{}),...(k.proximo?{proximo:true}:{}),...(k.marca?{marca:true}:{}),...(k.ninken?{ninken:true}:{})});
    L(k.proximo?`   鏡 O próximo ataque contra ${autor.nome} tem 50% de pegar num clone.`:k.ninken?`   鏡 Por ${k.t} turnos, cada ataque contra ${autor.nome} tem 50% de pegar no ninken.`:`   鏡 O clone recebe o próximo golpe que acertaria ${autor.nome}${k.t?' (dura '+k.t+' turnos)':''}.`);
  }
  if(e.sombra){
    const n=quantosClones(acao),st=autor.st,p=e.dano,x=v=>Math.round((v||0)*p);
    A.comb=A.comb.filter(c=>!(c.mestreDe===autor.id&&c.parceiro==='clone'));
    A.nClone=(A.nClone||0)+1;
    for(let i=1;i<=n;i++){
      const c=lutador({id:autor.id+'-k'+A.nClone+'-'+i,nome:autor.nome+' · clone '+i,lado:autor.lado,nv:autor.nv,cor:autor.cor,kanji:'影',ret:autor.ret,dono:autor.dono,mestreDe:autor.id,parceiro:'clone',
        st:{vidaMax:1,ckMax:0,acoes:1,res:0,soco:x(st.soco),arma:x(st.arma),jut:x(st.jut),gen:x(st.gen),cura:0,tai:0,agi:st.agi||0,con:0,cha:0,nin:0,genA:0,men:0,nivel:st.nivel,perks:{},cls:'',cla:''}});
      if(autor.camada)c.camada=autor.camada;
      A.comb.push(c);
    }
    L(`   影 ${n} clone(s) de ${autor.nome} entra(m) na luta: 1 ação cada no turno de quem criou, 30% do dano, some(m) com um acerto.`);
  }
  if(e.drena&&alvo){
    const v=Math.min(alvo.ck,Math.round(alvo.st.ckMax*e.drena)),cabe=Math.min(v,Math.max(0,autor.st.ckMax-autor.ck));
    alvo.ck-=v;autor.ck+=cabe;L(`   ↳ ${autor.nome} absorve ${v} de chakra de ${alvo.nome}.`);
  }
  if(e.resiste&&alvo){
    const d=d20();
    if(d>=e.resiste)L(`   ↳ ${alvo.nome} resiste (d20=${d} contra DT ${e.resiste}).`);
    else{alvo.perdeAcao=(alvo.perdeAcao||0)+e.tiraAcao;L(`   ↳ ${alvo.nome} falha (d20=${d} contra DT ${e.resiste}) e perde ${e.tiraAcao} ação no próximo turno.`)}
  }
  if(e.regen){autor.byakugo={t:e.t,p:e.regen};L(`   癒 Por ${e.t} turnos, ${autor.nome} recupera ${Math.round(e.regen*100)}% da vida no começo do turno, e a primeira queda vira 1 de vida.`)}
}
/* Escudo de Areia (Shukaku): uma vez por rodada, 10% da vida máxima quando um inimigo ataca */
const areiaDe=(A,c,autor)=>c?.st?.bijuu?.id==='shukaku'&&c.usos?.areia!==A.rodada&&hostil(autor,c)&&vivo(c)?Math.round(c.st.vidaMax*.1):0;
function areiaReage(A,c,autor,L){const v=areiaDe(A,c,autor);if(!v)return;c.usos.areia=A.rodada;if(v<=c.escudo.v)return;
  c.escudo={v,t:Math.max(1,c.escudo.t)};L(`   守 Escudo de Areia: a areia protege ${c.nome} (escudo ${v}).`)}
/* golpes de bijū: o que o alvo atingido leva além da condição */
const BIJUU_GOLPE={'Punho de Lava':['resist',-20,2],'Bolhas Corrosivas':['resist',-15,2]};
/* habilidades de clã, da casa Hyūga e da bijū (aba Além e Habil. da arena). Devolve erro ou '' */
function habilClasse(A,autor,acao,L){
  const h=acao.clanHab,bj=autor.st.bijuu?.id,alvo=achar(A,acao.alvos?.[0]);
  if(h==='mar'){if(autor.st.cla!=='hoshigaki')return 'Só Hoshigaki.';autor.naAgua=!autor.naAgua;L(`鮫 Filho do Mar: ${autor.nome} ${autor.naAgua?'luta dentro da água, +2 em todos os dados':'saiu da água'}.`);return ''}
  if(h==='selo'){if(!autor.st.selo)return 'Só quem tem o selo do Pássaro Engaiolado.';if(autor.usos.selo)return 'O selo já foi ativado nesta sessão.';
    autor.usos.selo=true;poeCond(autor,'Atordoado',1);L(`籠 O selo do Pássaro Engaiolado queima: ${autor.nome} fica Atordoado por 1 turno.`);return ''}
  if(h==='escudoCasa'){if(!autor.st.casaSec)return 'Só a Casa Secundária.';if(autor.usos.escudoCasa)return 'Escudo da Casa já usado nesta luta.';
    if(!vivo(alvo)||hostil(autor,alvo)||alvo.id===autor.id)return 'Escolha um aliado.';
    autor.usos.escudoCasa=true;alvo.muralha={por:autor.id,ate:99999,reduz:0,n:'Escudo da Casa'};L(`盾 Escudo da Casa: ${autor.nome} vai tomar o próximo golpe destinado a ${alvo.nome}.`);return ''}
  if(h==='casco'){if(bj!=='isobu')return 'Só com o Isobu.';if(autor.usos.casco)return 'Casco de Coral já usado nesta luta.';autor.usos.casco=true;autor.casco=true;L(`磯 Casco de Coral: o próximo golpe em ${autor.nome} tem o dano cortado pela metade.`);return ''}
  if(h==='vapor'){if(bj!=='kokuo')return 'Só com a Kokuō.';autor.efeitos=(autor.efeitos||[]).filter(e=>e.n!=='Armadura de Vapor');autor.efeitos.push({n:'Armadura de Vapor',t:2,danoFisico:20,queima:1});L(`馬 Armadura de Vapor: ${autor.nome} causa +20% de dano físico por 2 turnos, e quem o acertar corpo a corpo fica Queimado.`);return ''}
  if(h==='tinta'){if(bj!=='gyuki')return 'Só com o Gyūki.';if(autor.usos.tinta)return 'Tinta já usada nesta luta.';const foge=['Preso','Agarrado','Enrolado no fio','Em genjutsu'].filter(n=>temC(autor,n));if(!foge.length)return autor.nome+' não está preso nem em genjutsu.';
    autor.usos.tinta=true;autor.cond=autor.cond.filter(k=>!foge.includes(k.n));L(`牛 Tinta: ${autor.nome} escapa sem teste (${foge.join(', ')}).`);return ''}
  const alvos=[...new Set(acao.alvos||[])].map(id=>achar(A,id)).filter(x=>vivo(x)&&hostil(autor,x));
  if(h==='escamas'){if(bj!=='chomei')return 'Só com o Chōmei.';if(!alvos.length)return 'Escolha os inimigos na área.';for(const x of alvos)(x.buffs||=[]).push({v:-2,de:autor.id,n:'Pó de Escamas'});L(`虫 Pó de Escamas: ${alvos.map(x=>x.nome).join(', ')} leva −2 no próximo dado.`);return ''}
  if(h==='tentaculos'){if(bj!=='gyuki')return 'Só com o Gyūki.';if(!alvos.length||alvos.length>2)return 'Escolha 1 ou 2 inimigos.';for(const x of alvos)poeCond(x,'Preso',98,{dt:14,inimigo:true});L(`牛 Tentáculos da Bijū: ${alvos.map(x=>x.nome).join(' e ')} Preso até passar num teste DT 14 (testa no começo do turno).`);return ''}
  return 'Habilidade desconhecida.';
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
  if(['antidoto','estanca','vida','ck','escudo'].includes(it?.ef))return {e:it.ef,v:Math.max(0,+it.efv||0)}; /* item da loja com efeito marcado */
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
  if(fx.e==='estanca'){
    if(!temC(alvo,'Sangrando'))return alvo.nome+' não está Sangrando.';
    alvo.cond=alvo.cond.filter(k=>k.n!=='Sangrando');L(`   ↳ ${it.n} estanca o Sangrando de ${alvo.nome}.`);return '';
  }
  if(fx.e==='escudo'){
    if((alvo.escudo?.v||0)>=fx.v)return alvo.nome+' já tem um escudo igual ou maior.';
    alvo.escudo={v:fx.v,t:2};L(`   ⛨ ${it.n}: ${alvo.nome} ganha escudo de ${fx.v} por 2 turnos.`);return '';
  }
  const v=Math.max(0,Math.round(+acao.quantia||fx.v||0));
  if(!v)return `O mestre define quanto ${it.n} recupera.`;
  if(fx.e==='ck'){const g=Math.min(v,alvo.st.ckMax-alvo.ck);alvo.ck+=g;L(`   ↳ ${alvo.nome} recupera ${g} de chakra.`)}
  else{const cv=curaVida(alvo,v);L(`   ↳ ${alvo.nome} recupera ${cv.v} de vida${cv.notas.length?' · '+cv.notas.join(', '):''}.`)}
  return '';
}

/* ações de apoio sem alvo inimigo */
function apoio(A,autor,acao,L){
  if(acao.tipo==='habil'){const g=custoAcao(autor,acao);if(g>autor.ck)return `Chakra insuficiente (${autor.ck} de ${g}).`;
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
    if(acao.clanHab&&!['calorias','tatico'].includes(acao.clanHab))return habilClasse(A,autor,acao,L);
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
      if(o.cega&&!autor.usos.cegueira){autor.usos.cegueira=true;L('   ↳ 1 marca de cegueira nesta luta (o mestre anota; o Eterno não marca).')}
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
    if(!acao.item&&!acao.perkNome)pagaVida(autor,acao,L);
    autor.ck-=g;const al=(acao.alvos||[]).map(id=>achar(A,id)).filter(Boolean);
    L(`技 ${autor.nome} usa ${acao.nomeTec||'uma habilidade'}${g?` (−${g} chakra)`:''}${al.length?' em '+al.map(a=>a.nome).join(', '):''}${acao.livre?' (não gasta ação)':''}.`);
    if(!acao.item&&!acao.perkNome)efeitoHabil(A,autor,acao,L);
    if(acao.txt)L(`   ↳ ${acao.txt}`);else{const lb=lembreteJutsu(acao)||catalogo(acao.nomeTec)?.[3];if(lb)L('   ↳ '+lb)}
    for(const t of acao._linhas||[])L(t);
    if(it&&it.usos!=null&&it.usos!==''){it.usos=+it.usos-1;L(`   ↳ ${it.n}: restam ${it.usos} uso(s).`)}
    return ''}
  if(acao.tipo==='plano'){if(autor.st.cls!=='chi')return 'Só o Chisei prepara planos.';const mx=1+(autor.st.assin||0);if(autor.planos>=mx)return `Já tem ${mx} plano(s) pronto(s).`;autor.planos++;L(`巻 ${autor.nome} prepara um plano (${autor.planos}/${mx}).`);return ''}
  if(acao.tipo==='alem'){const est=acao.est||'I';if(!ESTAGIOS[est])return 'Estágio inválido.';const EO=Object.keys(ESTAGIOS);if(autor.modo&&EO.indexOf(est)<=EO.indexOf(autor.modo.est))return `${autor.nome} já está no estágio ${autor.modo.est}: espere acabar ou suba de estágio.`;const [,esc]=ESTAGIOS[est];autor.modo={est,t:acao.dur||4,...(acao.nomeTec?{n:acao.nomeTec}:{})};const v=Math.round(autor.st.vidaMax*esc);autor.escudo={v:Math.max(autor.escudo.v,v),t:acao.dur||4};L(`力 ${autor.nome} libera o estágio ${est}${acao.nomeTec?' ('+acao.nomeTec+')':''}: +${String(ESTAGIOS[est][0]).replace('.',',')}x de dano e escudo de ${v}. Testa Controle a cada turno.`);
    if(ESTAGIO_LEMBRA[est])L('   ↳ O mestre aplica: '+ESTAGIO_LEMBRA[est]);if(acao.txt)L('   ↳ '+acao.txt);
    const bj=autor.st.bijuu,i=EO.indexOf(est);if(bj&&(bj.laco<20&&i>=1||bj.laco<40&&bj.laco>=20&&i>=2)){const dt=bj.laco<20?14:12,d=d20();L(`   ↳ Laço baixo com a bijū: d20=${d} contra DT ${dt}${d>=dt?', mantém o controle':'. FALHOU: a bijū toma a frente, o mestre decide'}.`)}
    return ''}
  return null;
}

/* perks de uso ativo (aba Habil. da arena). Devolve texto de erro ou '' */
function testeContra(dt,c){const b=bonusResistir(c),g=perk(c,'Sangue Grosso')?2:0,n=d20(),d=n+b+g;return {d:b||g?`${n}${b?' +'+b+' classe':''}${g?' +2 Sangue Grosso':''} = ${d}`:d,passou:d>=dt,txt:`d20=${n}${b?' +'+b+' classe':''}${g?' +2 Sangue Grosso':''} contra DT ${dt}`}}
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
    const jura=alvo.id===autor.id&&autor.st.cls==='iya'?.75:1;
    const cv=curaVida(alvo,Math.round(u.v*[0,.5,.75,1][nivel]*jura),{cirurgiao:cirurgiaoDe(autor),limpa:perk(autor,'Mãos de Cura')});
    L(`癒 Mão Dupla: ${autor.nome} repete a cura em ${alvo.nome} com ${[0,50,75,100][nivel]}%: +${cv.v} de vida (${alvo.vida}/${alvo.st.vidaMax})${jura<1?' · Juramento ×0,75':''}${cv.notas.length?' · '+cv.notas.join(', '):''}.`);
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
    L(`組 Agarrão: ${alvo.nome} fica Agarrado (−2 na esquiva${nivel>=2?', dano de técnica por turno':''}).`);
    if(nivel===3){
      if((autor.usos.agarraoAt||=[]).includes(alvo.id))L(`   ↳ ${alvo.nome} já caiu no atordoamento do Agarrão nesta luta.`);
      else{const t=testeContra(13,alvo);
        if(t.passou)L(`   ↳ ${alvo.nome} segura o tranco (${t.txt}).`);
        else if(poeCond(alvo,'Atordoado',1,{inimigo:true})){autor.usos.agarraoAt.push(alvo.id);L(`   ↳ ${alvo.nome} falha (${t.txt}) e fica Atordoado por 1 turno.`)}}
    }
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
const perdeMarca=(autor,a)=>{if(autor.marcas?.[a.id])delete autor.marcas[a.id]};
/* Ponto Vital: marca por acerto; o golpe que sai do Oculto (ou da 3ª marca) gasta as marcas */
function marcaKage(autor,a,oculto,L){
  if(autor.st.cls!=='kag'||oculto)return;const n=((autor.marcas||={})[a.id]||0)+1;autor.marcas[a.id]=Math.min(3,n);
  if(n>=3)L(`   ↳ Ponto Vital: 3 marcas em ${a.nome}. O próximo golpe nele conta como Oculto.`);
}
/* o que a classe guarda depois da ação */
function fechaClasse(autor,alvos,acao,parado,encaixou,L){
  /* Ímpeto conta 1 por ação: um golpe parado zera, mesmo que outro alvo tenha levado */
  if(parado)autor.impeto=0;else if(encaixou&&autor.st.cls==='tai'&&FISICO.includes(acao.tipo))autor.impeto=(autor.impeto||0)+1;
  /* marcas são de acertos seguidos no mesmo alvo: bater em outro apaga as antigas */
  if(autor.st.cls==='kag')for(const id of Object.keys(autor.marcas||{}))if(acao.ocultoMarca||!alvos.some(a=>a.id===id))delete autor.marcas[id];
  if(acao.ocultoMarca)autor.oculto=false;
  if(acao.estilo==='final')autor.usos.golpeFinal=true;
  if(levaEstilo(autor,acao,'defensivo')&&vivo(autor)){autor.aparaPronta=true;L(`   剣 Estilo Defensivo: ${autor.nome} fica com a guarda armada e apara o próximo golpe físico até o turno dele.`)}
}
/* resolve uma ação inteira */
function agir(A,acao){
  const autor=achar(A,acao.autor);if(!vivo(autor))return {ok:false,erro:'Quem age está fora da luta.'};
  if(acao.estilo&&!estiloKen(autor,acao))return {ok:false,erro:autor.st.cls!=='ken'?'Estilo da Lâmina é do Kenjutsu.':temC(autor,'Desarmado')?'Desarmado, não dá pra usar o Estilo da Lâmina.':acao.estilo==='final'?'O Golpe final pede a assinatura no Avançado e os 2 estilos montados na ficha.':(autor.st.assin||0)<1?'O Estilo da Lâmina abre na maestria Intermediária da assinatura.':'Esse estilo não faz parte do Estilo da Lâmina montado na ficha.'};
  if(acao.estilo==='final'&&autor.usos.golpeFinal)return {ok:false,erro:'Golpe final já usado nesta luta.'};
  acao=comClasse(autor,acao);
  const semSelos=!!autor.semSelosProx&&acao.tipo==='jutsu'&&acao.nomeTec!=='Hijutsu: Mushidama';
  if(semSelos)acao.livre=true;
  const tipo=acao.tipo,rank=acao.rank||'C';
  avisosCond.length=0;
  if(acao.assinatura&&!propriedadeAssinatura(autor,tipo,true))return {ok:false,erro:'Equipamento de assinatura indisponível.'};
  if(autor.soCorpo&&(!FISICO.includes(tipo)||acao.distancia))return {ok:false,erro:'O jutsu falhou: nessa ação só dá pra ir na mão (corpo a corpo).'};
  const tatica=regraTatica(acao);
  if(tatica?.soProprio&&!acao.alvos?.length)acao.alvos=[autor.id];
  const requisito=requisitoTecnica(A,autor,acao);
  if(requisito)return {ok:false,erro:requisito};
  if((['jutsu','genjutsu','cura','escudo','controle','apoio'].includes(tipo)||tipo==='habil'&&!acao.item&&!acao.perkNome&&catalogo(acao.nomeTec))&&temC(autor,'Chakra bloqueado')&&!acao.forca)return {ok:false,trava:true,erro:`${autor.nome} está com o Chakra bloqueado: sem jutsu, genjutsu, cura ou escudo até a condição passar.`};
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
  const pede=acoesPede(autor,acao);
  if(pede>1&&!brinde&&!acao.livre&&autor.seq+pede>n)return {ok:false,erro:`${acao.nomeTec||'Rank '+rank} pede ${pede} ações e ${autor.nome} só tem ${n-autor.seq} neste turno.`};
  const res={ok:true,quebra:false,linhas:[],fimTurno:false,tipo,eco:!!acao.eco};const L=t=>res.linhas.push(t);
  const conta=()=>{if(acao.eco)return;if(brinde==='par'){autor.par.j={elem:acao.elem||'',forma:acao.forma||''};L('   ↳ Natureza Moldada: o segundo jutsu sai na mesma ação.');return}
    if(tipo==='jutsu'&&autor.par?.j)delete autor.par;
    if(brinde){delete autor[brinde];L(`   ↳ ${brinde==='selada'?'Arma selada':'Genjutsu Instantâneo'}: não gasta ação.`)}else{if(tipo==='genjutsu')delete autor.instantaneo;autor.seq+=semSelos?0:pede}};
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
    {const lb=lembreteJutsu(acao);if(lb)L('   ↳ '+lb)}
    autor.seq+=pede;
    (autor.recargas ||= {})[acao.nomeTec]=tatica.recarga+1;
    fecha(A,autor,res,L);
    return res;
  }
  if(tipo==='controle'){
    if(!tatica?.controle)return {ok:false,erro:'Técnica de controle inválida.'};
    const gasto=custo('jutsu',rank,autor,acao.maestria,acao.nomeTec);
    {const erro=pagaChakra(autor,tipo,gasto,L);if(erro)return {ok:false,erro}}
    const alvo=achar(A,acao.alvos[0]), dado=validaD20(acao.dAtk,dadoDe(autor,'atk'))||rolaDado(autor,'atk');
    const ba=bonusAtaque(A,autor,'jutsu',+acao.extra||0,alvo,{maestria:acao.maestria,nomeTec:acao.nomeTec}),totA=Math.max(0,dado+ba.b);
    let acertou=acao.confirmado!=='erro' && dado!==1;
    /* quem é alvo pode tentar escapar: desviar, Kawarimi ou negar (bloquear não impede a prisão) */
    {const df=acao.def?.[alvo.id];let dt=df?.tipo||'nenhuma';
      if(acertou&&!acao.confirmado&&['esquiva','kawarimi','negar'].includes(dt)&&!(dt==='esquiva'&&temC(alvo,'Preso'))&&dado<criticoMinimo(autor,false,alvo)){
        const c=dt==='kawarimi'?50:dt==='negar'?(RKM[df.rank||'C']?.[1]??150):0;
        if(alvo.ck<c)L(`   ↳ ${alvo.nome} não tem chakra pra ${DEFS[dt]} (${c}).`);
        else{alvo.ck-=c;(res.defs||=[]).push([alvo.id,dt]);const dd=validaD20(df.d,dadoDe(alvo,'def'))||rolaDado(alvo,'def'),bd=bonusDefesa(A,alvo,dt,+df.extra||0,autor,{tipoAtaque:'jutsu',nomeTec:acao.nomeTec}),totD=Math.max(0,dd+bd.b);
          L(`   盾 ${alvo.nome} com ${DEFS[dt]}: d${dadoDe(alvo,'def')}=${dd} ${bd.b>=0?'+':''}${bd.b} = ${totD} contra ${totA}`);
          if(totD>totA)acertou=false}
      }}
    let pegou=false;
    if(acertou){
      pegou=poeCond(alvo,tatica.controle[0],tatica.controle[1]+turnoSelo,{inimigo:true,por:autor.id});
      if(tatica.tiraAcao)alvo.perdeAcao=(alvo.perdeAcao||0)+tatica.tiraAcao;
      if(tatica.prendeUsuario&&pegou)poeCond(autor,tatica.controle[0],tatica.controle[1]+turnoSelo+(turnoDe(A,autor)?1:0)); /* o turno em que ele usou não conta */
    }
    L(autor.nome+' usa '+acao.nomeTec+' em '+alvo.nome+' (−'+gasto+' chakra, d'+dadoDe(autor,'atk')+' '+dado+' '+(ba.b>=0?'+':'')+ba.b+' = '+totA+'). '+(acertou?(pegou?tatica.controle[0]+' por '+(tatica.controle[1]+turnoSelo)+' turno(s)':'A condição não pega')+(tatica.tiraAcao?' e perde '+tatica.tiraAcao+' ação no próximo turno.':'.'):'Errou.'));
    {const lb=lembreteJutsu(acao);if(lb)L('   ↳ '+lb)}
    autor.seq+=pede;if(!acertou){res.quebra=true;res.fora=1}
    if(tatica.recarga)(autor.recargas||={})[acao.nomeTec]=tatica.recarga+1;
    fecha(A,autor,res,L);
    return res;
  }
  const ap=apoio(A,autor,acao,L);
  if(ap!==null){if(ap)return {ok:false,erro:ap};if(!acao.livre&&!acao.olho&&!acao.gratis)autor.seq+=pede; /* ligar/desligar o olho não gasta ação */fecha(A,autor,res,L);return res}
  if(tipo==='apoio')return {ok:false,erro:'Técnica de apoio inválida.'};
  const alvos=[...new Set(acao.alvos||[])].map(id=>achar(A,id)).filter(vivo);
  if(!alvos.length)return {ok:false,erro:'Escolha pelo menos um alvo.'};
  if(tipo==='cura'&&alvos.length>1&&!acao.area)return {ok:false,erro:'Cura é em 1 alvo por ação.'};
  if(acao.tipo==='leitura'){if(autor.st.cls!=='chi')return {ok:false,erro:'Leitura de Combate é do Chisei.'};
    for(const a of alvos){poeCond(a,'Lido',2);L(`読 ${autor.nome} lê ${a.nome}: ${Math.round(a.vida/a.st.vidaMax*100)}% de vida, ${a.ck} de chakra${a.cond.length?', '+a.cond.map(k=>k.n).join(', '):''}. ${leituraTexto(a)} Aliados +1 contra ele.`)}
    autor.seq++;fecha(A,autor,res,L);return res}
  if (acao.apiImpacto && !['soco','arma','tecnica','jutsu','genjutsu'].includes(tipo))
    return { ok:false, erro:'Esse comando usa as regras do Kon Fusão.' };
  if(acao.bisturi&&autor.usos.bisturi)return {ok:false,erro:'O Bisturi de Chakra já foi usado nesta luta.'};
  if(acao.bisturi&&(autor.st.cls!=='iya'||!FISICO.includes(tipo)))return {ok:false,erro:'O Bisturi de Chakra é do Iyashino, em golpe físico.'};
  if(acao.folha&&(autor.st.cls!=='tai'||!FISICO.includes(tipo)))return {ok:false,erro:'A Folha Rodopiante é do Taijutsu, em golpe físico.'};
  if(acao.folha&&autor.usos.folha)return {ok:false,erro:'A Folha Rodopiante já foi usada neste turno.'};
  if(acao.nomeTec==='Hijutsu: Mushidama'&&autor.st.cla==='aburame'){
    const g0=custo(tipo,rank,autor,acao.maestria,acao.nomeTec);if(g0>autor.ck)return {ok:false,erro:`Chakra insuficiente (${autor.ck} de ${g0}).`};autor.ck-=g0;
    L(`蟲 ${autor.nome} usa Hijutsu: Mushidama${g0?` (−${g0} chakra)`:''} em ${alvos.map(a=>a.nome).join(', ')}.`);
    if(autor.colmeiaOff>0)L(`   ↳ A colmeia está queimada por mais ${autor.colmeiaOff} turno(s). Nada acontece.`);
    else for(const a of alvos){marca(A,autor,a,acao,L);const g=Math.min(a.ck,ABURAME.dreno);a.ck-=g;autor.ck=Math.min(autor.st.ckMax,autor.ck+g);L(`   ↳ Drena ${g} de chakra de ${a.nome} na hora.`)}
    autor.seq++;fecha(A,autor,res,L);return res}
  if(acao.forma&&acao.forma!=='projetil'&&tipo==='jutsu'&&!podeForma(autor,acao.maestria||'Intermediário'))return {ok:false,erro:'Mudar a forma do jutsu pede Avançado, ou Intermediário com Natureza Moldada.'};
  const gasto=acao.eco?0:custo(tipo,rank,autor,acao.maestria,acao.nomeTec);
  {const v=vidaPorChakra(autor,tipo,gasto);if(v&&!acao.eco&&v+vidaPaga(autor,acao)>=autor.vida)return {ok:false,erro:`Chakra insuficiente (${autor.ck} de ${gasto}).`}}
  {const erro=pagaChakra(autor,tipo,gasto,L);if(erro)return {ok:false,erro}}
  const carga=tipo==='jutsu'&&!acao.eco?(autor.sobrecarga||0):0;
  const ej=efeitoJutsu(acao);if(!acao.eco)pagaVida(autor,acao,L);
  if(carga){delete autor.sobrecarga;L('Sobrecarga consumida: +'+carga+'% neste jutsu.')}
  if(tatica?.tipo===tipo&&tatica.recarga&&!acao.eco)(autor.recargas ||= {})[acao.nomeTec]=tatica.recarga+1;
  if(semSelos){delete autor.semSelosProx;autor.usos.semSelos=true;L(`印 Sem selos: este jutsu é ação livre (1x por luta).`)}
  if (acao.apiImpacto) {
    const dados = acao.apiImpacto;
    const alvo = alvos[0];
    const dado=validaD20(acao.dAtk,dadoDe(autor,'atk'))||rolaDado(autor,'atk');
    const ba=bonusAtaque(A,autor,tipo,acao.extra||0,alvo,acao);
    L('賽 Ataque: d'+dadoDe(autor,'atk')+'='+dado+' '+(ba.b>=0?'+':'')+ba.b+' = '+Math.max(0,dado+ba.b)+' ('+ba.nota.join(', ')+')'+(acao.criticoConfirmado?' · crítico confirmado':''));
    if (acao.confirmado === 'erro') {
      autor.apiImpeto = 0; fechaClasse(autor,alvos,acao,true,false,L);perdeMarca(autor,alvo); autor.apiCritico = false;
      res.quebra = true;res.fora = 1;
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
      marcaKage(autor,alvo,acao.ocultoMarca,L);fechaClasse(autor,alvos,acao,false,true,L);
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
  const rotulo=`${TIPOS[tipo]}${['jutsu','genjutsu','tecnica','cura','escudo'].includes(tipo)?' '+rank:''}${acao.nomeTec?' ('+acao.nomeTec+')':tipo==='arma'&&acao.assinatura&&autor.st.equipamento?.nome?' ('+autor.st.equipamento.nome+')':''}${acao.elem?' · '+acao.elem:''}${acao.estilo?' · estilo '+ESTILO_KEN[acao.estilo]:''}${tipo==='jutsu'&&FORMAS[acao.forma]?' · '+FORMAS[acao.forma]:''}${acao.maestria&&acao.maestria!=='Intermediário'?' · '+acao.maestria:''}`;
  L(`刃 ${autor.nome} usa ${rotulo}${gasto?` (−${gasto} chakra)`:''} em ${alvos.map(a=>a.nome).join(', ')}.`);
  if(tipo==='cura'||tipo==='escudo'){
    let v=Math.round(danoBase(autor,tipo,rank));
    for(const a of alvos){
      if(tipo==='cura'){let x=v;if(a.id===autor.id&&autor.st.cls==='iya'){x=Math.round(v*.75);L(`   ↳ Juramento: curar a si mesmo rende 75%.`)}
        const cir=perk(autor,'Cirurgião de Campo');
        if(cir===3&&(a.ferida||0)>=2&&!autor.usos.cirurgiao){autor.usos.cirurgiao=true;L(`   ↳ Cirurgião de Campo: trata o ferimento ${feridaDe(a).n} de ${a.nome}, que volta pra Leve (1x por luta).`);a.ferida=1}
        const cv=curaVida(a,x,{cirurgiao:cirurgiaoDe(autor),limpa:perk(autor,'Mãos de Cura')});
        autor.ultimaCura={v,alvo:a.id};
        L(`   ✚ ${a.nome} recupera ${cv.v} de vida (${a.vida}/${a.st.vidaMax})${cv.notas.length?' · '+cv.notas.join(', '):''}.`);
        if(autor.st.cls==='iya'&&(autor.st.assin||0)>=1&&acao.limpa!==false){const ruins=['Sangrando','Envenenado','Queimado (Katon)','Paralisado (Raiton)','Cego','Chakra bloqueado','Tenketsu fechados','Amedrontado','Em genjutsu','Bisturi'];const tirou=a.cond.filter(k=>ruins.includes(k.n)).map(k=>k.n);if((autor.st.assin||0)>=2&&(a.lesoes||[]).length)L(`   ↳ Palma Mística avançada: pode recuperar membro ou lesão de ${a.nome} (${a.lesoes.join(', ')}). O mestre confirma e tira da ficha.`);a.cond=a.cond.filter(k=>!ruins.includes(k.n));if(tirou.length)L(`   ↳ Palma Mística tira: ${tirou.join(', ')}.`)}}
      else{a.escudo={v:Math.max(a.escudo.v,v),t:3};L(`   ⛨ ${a.nome} ganha escudo de ${v} por 3 turnos.`)}
    }
    {const lb=lembreteJutsu(acao);if(lb)L('   ↳ '+lb)}
    autor.seq+=pede;
  }else{
    const oculto=jutsuOculto(A,autor,acao);
    const atk=validaD20(acao.dAtk,dadoDe(autor,'atk'))||rolaDado(autor,'atk');
    const critMin=criticoMinimo(autor,oculto);
    if(oculto)L(`   影 ${autor.oculto?'Sai do Oculto':'Ponto Vital, conta como Oculto'}: só Kawarimi defende${critMin<20?', crítico no 18–20':''}.`);
    if(acao.folha){autor.usos.folha=true;for(const a of alvos){poeCond(a,'Guarda quebrada',1,{ateTurno:true});}L(`   葉 Folha Rodopiante: ${alvos.map(a=>a.nome).join(', ')} perde o bônus de defesa.`)}
    const base0=danoBase(autor,tipo,rank,acao);let encaixou=false,parado=false;
    for(const a of alvos){
      const crit=!acao.eco&&(atk>=criticoMinimo(autor,oculto,a)||acao.criticoConfirmado===true),noChao=temC(a,'Derrubado');
      const ba=bonusAtaque(A,autor,tipo,acao.extra||0,a,{maestria:acao.maestria,assinatura:acao.assinatura,armadilha:acao.armadilha,previa:true,nomeTec:acao.nomeTec,distancia:!!acao.distancia,fixo:!!acao.fixo}),totA=Math.max(0,atk+ba.b);
      L(`   賽 Ataque${alvos.length>1?' em '+a.nome:''}: d${dadoDe(autor,'atk')}=${atk} ${ba.b>=0?'+':''}${ba.b} = ${totA}${ba.nota.length?' ('+ba.nota.join(', ')+')':''}${crit?' · CRÍTICO':''}${acao.confirmado?' · resultado confirmado':atk===1?' · FALHA':''}`);
      if(atk===1&&perk(achar(A,autor.buffs?.[0]?.de),'Gato Preto')===3&&autor.buffs[0].n==='Gato Preto')L(`   ↳ Gato Preto III: 1 natural, a ação volta contra ${autor.nome} (o mestre decide como).`);
      const df=(acao.def||{})[a.id]||(a.defesaPreparada?{tipo:'bloqueio',d:a.defesaPreparada}:{tipo:'nenhuma'});
      delete a.defesaPreparada;
      let dt=df.tipo||'nenhuma',alvoDano=a;
      if(dt==='nenhuma'&&aparaSozinho(a,FISICO.includes(tipo),oculto)){dt='aparar';df.d=0;L(`   ↳ Estilo Defensivo: ${a.nome} apara sem precisar declarar.`)}
      if(dt==='aparar')delete a.aparaPronta;
      if(oculto&&!['nenhuma','kawarimi'].includes(dt)&&!a.olho?.antiOculto){L(`   ↳ Contra o Oculto, ${a.nome} só pode usar Kawarimi.`);dt='nenhuma'}
      else if(oculto&&a.olho?.antiOculto)L(`   ↳ ${a.nome} enxerga através do Oculto (${a.olho.nome}).`);
      if(ej.soKawarimi&&!['nenhuma','kawarimi'].includes(dt)){L(`   ↳ Contra ${acao.nomeTec}, só Kawarimi defende.`);dt='nenhuma'}
      if(dt==='negar'&&ej.semNegar){dt='nenhuma';L(`   ↳ ${acao.nomeTec} não dá sinal: ${a.nome} não consegue negar.`)}
      if(dt==='negar'&&!['jutsu','genjutsu'].includes(tipo)){dt='nenhuma';L(`   ↳ ${a.nome} não pode negar golpe físico (só jutsu).`)}
      if(dt==='aparar'&&(a.st.cls!=='ken'||!FISICO.includes(tipo))){L(`   ↳ Aparar é do Kenjutsu e só contra golpe físico.`);dt='nenhuma'}
      if(dt==='aparar'&&temC(a,'Desarmado')){L(`   ↳ ${a.nome} está Desarmado e não consegue aparar.`);dt='nenhuma'}
      if(dt==='muralha'){const m=muralhaDe(A,a);if(!m)L(`   ↳ Ninguém em Muralha perto de ${a.nome}.`);else{alvoDano=m;L(`   ↳ Muralha: ${m.nome} toma o golpe por ${a.nome}.`)}dt='nenhuma'}
      if(dt==='madeira'){const mar=marioneteDe(A,a);if(!mar){L(`   ↳ ${a.nome} não tem marionete pra jogar na frente.`);dt='nenhuma'}else{alvoDano=mar;L(`   ↳ Escudo de Madeira: ${mar.nome} entra na frente de ${a.nome}.`);dt='nenhuma'}}
      if(dt==='esquiva'&&temC(a,'Preso')){dt='nenhuma';L(`   ↳ ${a.nome} está Preso e não consegue desviar.`)}
      if(dt==='esquiva'&&cegoNaoDesvia(a,df)){dt='nenhuma';L(`   ↳ ${a.nome} está Cego e não desvia do que não ouve nem sente.`)}
      if(dt==='kawarimi'||dt==='negar'){
        const c=dt==='kawarimi'?50:custoNegar(a,tipo,df.rank);
        if(a.ck<c){L(`   ↳ ${a.nome} não tem chakra pra ${DEFS[dt]} (${c}).`);dt='nenhuma'}else a.ck-=c;
      }
      const dUsou=dt==='nenhuma'&&['madeira','muralha'].includes(df.tipo)&&alvoDano!==a?df.tipo:dt; /* defesa que valeu (fonte/maestria.js) */
      if(dUsou!=='nenhuma'&&!acao.eco)(res.defs||=[]).push([dUsou==='muralha'?alvoDano.id:a.id,dUsou]);
      let resultado='acerto',dadoDef=0;
      if(acao.confirmado==='erro')resultado='erro';
      else if(acao.confirmado==='acerto')resultado=dt==='bloqueio'?'bloqueado':'acerto';
      else if(atk===1)resultado='erro';
      else if(dt!=='nenhuma'){
        const dd=validaD20(df.d,dadoDe(a,'def'))||rolaDado(a,'def');dadoDef=dd;const bd=bonusDefesa(A,a,dt,df.extra||0,autor,{tipoAtaque:tipo,distancia:!!acao.distancia}),totD=Math.max(0,dd+bd.b);
        if(dt==='esquiva'&&dd===20&&a.st.passo>=3){
          a.passoProx=true;
          L('   ↳ Passo Fantasma: '+a.nome+' ganha uma ação no próximo turno.');
        }
        L(`   盾 ${a.nome} com ${DEFS[dt]}: d${dadoDe(a,'def')}=${dd} ${bd.b>=0?'+':''}${bd.b} = ${totD}${bd.nota.length?' ('+bd.nota.join(', ')+')':''}`);
        if(crit)resultado=dt==='bloqueio'?'bloqueado':'acerto';
        else if(totD>totA)resultado=dt==='bloqueio'?'bloqueio-quebra':'evitou';
        else if(totD===totA)resultado='raspao';
        else resultado=dt==='bloqueio'?'bloqueado':'acerto';
        if(noChao&&['evitou','raspao','bloqueio-quebra'].includes(resultado)){resultado={evitou:'raspao',raspao:'acerto','bloqueio-quebra':'bloqueado'}[resultado];L(`   ↳ ${a.nome} está Derrubado: ${resultado==='acerto'?'o empate acerta':resultado==='raspao'?'pega de raspão no mínimo':'o bloqueio não quebra a sequência'}.`)}
      }
      if(noChao)a.cond=a.cond.filter(k=>k.n!=='Derrubado'); /* vale só pro próximo ataque */
      if(resultado!=='erro'&&acao.confirmado!=='acerto'&&autor.miragem>0){autor.miragem--;const t=d20();if(t>=11){L(`   鏡 ${autor.nome} mira numa cópia de ${autor.miragemDe||'Kasumi Jūsha'} (d20=${t}).`);resultado='erro'}}
      {const k=clonesDe(a).find(x=>x.ilusao&&!autor.olho?.antiOculto);
        if(k?.proximo&&resultado==='evitou')a.clones=a.clones.filter(x=>x!==k);
        else if(k&&resultado!=='erro'&&resultado!=='evitou'){
          const t=d20(),pegou=t>=11,cao=k.ninken&&A.comb.find(c=>c.mestreDe===a.id&&c.parceiro==='ninken'&&vivo(c));
          if(k.proximo)a.clones=a.clones.filter(x=>x!==k);
          if(pegou&&cao){alvoDano=cao;L(`   鏡 O golpe pega em ${cao.nome} no lugar de ${a.nome} (d20=${t}).`)}
          else if(pegou&&!k.ninken){L(`   鏡 O golpe acerta um clone de ${a.nome} (d20=${t}).`);resultado='erro'}
        }}
      if(resultado==='erro'||resultado==='evitou')res.fora=(res.fora||0)+1;
      if(resultado==='erro'){L(`   ✗ Errou ${a.nome}.`);res.quebra=true;parado=true;perdeMarca(autor,a);continue}
      if(resultado==='evitou'){L(`   ✗ ${a.nome} ${dt==='negar'?'negou o jutsu':dt==='kawarimi'?'trocou de lugar (Kawarimi) e pode reaparecer onde quiser':dt==='aparar'?'aparou o golpe':'desviou'}. A sequência quebra.`);res.quebra=true;parado=true;perdeMarca(autor,a);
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
      {const k=(resultado==='acerto'||resultado==='raspao')&&tipo!=='genjutsu'&&alvoDano===a&&clonesDe(a).find(x=>!x.ilusao);
        if(k){k.q--;a.clones=clonesDe(a);L(`   鏡 O golpe acerta o clone de ${a.nome} (${k.n}), que se desfaz.`);
          if(k.marca&&!a.colmeiaOff&&fisCorpo(tipo,acao))marca(A,a,autor,{},L);continue}}
      let reducaoMuralha=0;
      if(a.muralha&&A.rodada<=a.muralha.ate&&alvoDano===a){const m=achar(A,a.muralha.por);if(vivo(m)){alvoDano=m;reducaoMuralha=a.muralha.reduz;L(`   盾 ${a.muralha.n||'Muralha Viva'}: ${m.nome} entra na frente de ${a.nome}.`)}delete a.muralha}
      areiaReage(A,alvoDano,autor,L);
      /* dano */
      let d=base0;const passo=[`base ${Math.round(base0)}`];
      const fis=FISICO.includes(tipo);
      const encharcado=acao.elem==='raiton'&&temC(a,'Encharcado (Suiton)');
      const fd=fatorDano(A,autor,a,alvoDano,acao,{tipo,fis,crit:crit||!!ej.critico,raspao:resultado==='raspao',carga,muralha:reducaoMuralha});
      if(alvoDano.casco)delete alvoDano.casco;
      if(encharcado)a.cond=a.cond.filter(k=>k.n!=='Encharcado (Suiton)');
      d*=ej.semDano?0:fd.f;passo.push(...fd.L.map(([t,v])=>v+' '+t));
      if(fd.L.length)passo.push('= '+Math.round(d));
      const partes=parcelasGolpe(autor,{...acao,alvos:alvos.map(x=>x.id)},a.id),bruto=d*partes.reduce((x,v)=>x+v,0);
      const defesa = defesaDosAcertos(A, alvoDano, d, {
        defendendo: resultado==='bloqueado'||resultado==='bloqueio-quebra',
        genjutsu: tipo==='genjutsu', ignora: ignoraResistencia(autor,acao), autor, fisico:fis,area:alvos.length>1,rapido:levaEstilo(autor,acao,'rapido'),
      },partes);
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
        if(alvoDano.st.cla==='aburame'&&!alvoDano.mestreDe&&acao.elem==='katon'&&d+ab>0){queimaColmeia(A,alvoDano,L)}
        {const dr=typeof JT_DRENA==='object'&&Object.hasOwn(JT_DRENA,acao.nomeTec||'')?JT_DRENA[acao.nomeTec]:0;if(dr&&alvoDano.ck>0){const v=Math.min(alvoDano.ck,Math.round(alvoDano.st.ckMax*dr));alvoDano.ck-=v;autor.ck=Math.min(autor.st.ckMax,autor.ck+v);L(`   ↳ ${acao.nomeTec}: drena ${v} de chakra.`)}}
        if(ej.apaga&&alvoDano.ck>0){const v=Math.min(alvoDano.ck,Math.round(alvoDano.st.ckMax*ej.apaga));alvoDano.ck-=v;L(`   ↳ ${acao.nomeTec}: ${v} de chakra de ${alvoDano.nome} some.`)}
        if(ej.engole==='escudo'&&alvoDano.escudo.v>0){L(`   ↳ ${acao.nomeTec}: o escudo de ${alvoDano.nome} (${alvoDano.escudo.v}) some.`);alvoDano.escudo={v:0,t:0}}
        if(ej.engole==='apoio'){const bons=(alvoDano.efeitos||[]).filter(e=>['dado','dano','danoFisico','reducao','regen'].some(k=>e[k]>0)||e.queima||e.revida);if(bons.length){alvoDano.efeitos=alvoDano.efeitos.filter(e=>!bons.includes(e));L(`   ↳ ${acao.nomeTec}: ${alvoDano.nome} perde ${bons.map(e=>e.n).join(', ')}.`)}}
        if(autor.st.cla==='hoshigaki'&&fis&&alvoDano.st.ckMax>0&&alvoDano.ck>0){const v=Math.min(alvoDano.ck,Math.round(alvoDano.st.ckMax*.08));alvoDano.ck-=v;autor.ck=Math.min(autor.st.ckMax,autor.ck+v);L(`   ↳ Fome de Chakra: ${autor.nome} drena ${v} de chakra.`)}
        encaixou=true;
        if(alvoDano===a)marcaKage(autor,a,oculto,L);
        if(tipo==='genjutsu')aplicaGenjutsu(autor,alvoDano,L);
      }else if(resultado==='bloqueado'||resultado==='bloqueio-quebra'){parado=true;perdeMarca(autor,a)}
      if(adaptou)L(alvoDano.nome+' ativou Adaptação contra '+autor.nome+'.');
      if((resultado==='bloqueado'||resultado==='bloqueio-quebra')&&fis&&perk(autor,'Quebra-Guarda')>=2){const qg=perk(autor,'Quebra-Guarda')===3?2:1;
        (a.buffs||=[]).push({v:-qg,de:autor.id});
        L('   ↳ Quebra-Guarda: −'+qg+' no próximo dado de '+a.nome+'.');
      }
      const retal=perk(a,'Retaliação'),chaveR=A.rodada+':'+A.vez;
      if((resultado==='bloqueado'||resultado==='bloqueio-quebra')&&retal&&a.usos.retal!==chaveR&&vivo(a)&&vivo(autor)){a.usos.retal=chaveR;contraAtaque(A,a,autor,'Retaliação',[0,.5,1,1][retal],retal===3&&dadoDef>=18,L)}
      if(resultado==='bloqueio-quebra'){L(`   ↳ O bloqueio venceu: a sequência de ${autor.nome} quebra.`);res.quebra=true;
        if(a.st.cls==='shi'&&a.postura==='contra'){const pc=[.15,.2,.25][a.st.assin||0],v=Math.round(bruto*pc);const perda=perdeVida(autor,v,hostil(a,autor));if(registraAdaptacao(autor,a,perda))L(autor.nome+' ativou Adaptação contra '+a.nome+'.');L(`   ↳ Contra-golpe de ${a.nome}: devolve ${v} (${pc*100}%) → ${autor.nome} ${autor.vida}/${autor.st.vidaMax}`);zerou(A,autor,L)}}
      if(acao.bisturi&&fis&&autor.st.cls==='iya'&&(d+ab>0||['acerto','raspao'].includes(resultado))){poeCond(alvoDano,'Bisturi',3);L(`   ↳ Bisturi de Chakra: ${alvoDano.nome} leva −2 nas ações físicas por 3 turnos.`)}
      const ce=COND_EL[acao.elem];
      if(ce&&d+ab>0&&poeCond(alvoDano,ce[0],(ej.dura?.[ce[0]]??ce[1])+turnoSelo,{inimigo:hostil(autor,alvoDano)}))L(`   ↳ ${alvoDano.nome} fica ${ce[0]}.`);
      for(const cn of acao.conds||[]){
        if((tatica?.aoAcertar||acao.fixo)&&(!['acerto','raspao'].includes(resultado)||d+ab<=0))continue;
        if(d+ab<=0&&!(ej.semDano&&['acerto','raspao'].includes(resultado)))continue;
        if(poeCond(alvoDano,cn,duraCond(acao,cn)+turnoSelo,{inimigo:hostil(autor,alvoDano),por:autor.id}))L(`   ↳ ${alvoDano.nome} fica ${cn}.`);
      }
      if(golpeTenketsu(acao.nomeTec)&&['acerto','raspao'].includes(resultado)&&d+ab>0)fechaTenketsu(alvoDano,golpeTenketsu(acao.nomeTec),hostil(autor,alvoDano),L);
      {const g=Object.hasOwn(BIJUU_GOLPE,acao.nomeTec||'')&&acao.bijuu?BIJUU_GOLPE[acao.nomeTec]:null;if(g&&d+ab>0&&vivo(alvoDano)){alvoDano.efeitos=(alvoDano.efeitos||[]).filter(e=>e.n!==acao.nomeTec);alvoDano.efeitos.push({n:acao.nomeTec,[g[0]]:g[1],t:g[2]});L(`   ↳ ${acao.nomeTec}: ${alvoDano.nome} perde ${-g[1]}% da resistência por ${g[2]} turnos.`)}}
      /* enfraquece o alvo depois do golpe (JT_EFEITOS.noAlvo): resist = % da resistência, dado = todos os dados dele */
      {const g=ej.noAlvo;if(g&&['acerto','raspao'].includes(resultado)&&(d+ab>0||ej.semDano)&&vivo(alvoDano)){poeEfeito(alvoDano,{...g,n:acao.nomeTec,de:autor.id});L(`   ↳ ${acao.nomeTec}: ${alvoDano.nome} fica com ${[g.resist?`−${-g.resist}% de resistência`:'',g.dado?`−${-g.dado} em todos os dados`:'',g.dano?`−${-g.dano}% de dano`:'',g.ck?`${g.ck}% do chakra escorrendo por turno`:'',g.depois?`${g.depois} a caminho`:''].filter(Boolean).join(' e ')} por ${g.t} turno${g.t>1?'s':''}.`)}}
      /* Golpe Executor III: contra alvo que já estava abaixo de 10% */
      if(fis&&perk(autor,'Golpe Executor')===3&&['acerto','raspao'].includes(resultado)&&alvoDano.vida>0&&vidaAntes<alvoDano.st.vidaMax*.1){
        const dt=(alvoDano.nv||1)>(autor.nv||1)?20:15,x=d20();
        if(x>=dt)alvoDano.execucao={por:autor.id,d:x};
        L(`   ↳ Golpe Executor III: d20=${x} contra ${dt}. ${x>=dt?alvoDano.nome+' cai na hora se o mestre confirmar.':'O alvo aguenta.'}`);
      }
      zerou(A,alvoDano,L);
      if(ej.miragem&&['acerto','raspao'].includes(resultado)){alvoDano.miragem=ej.miragem;alvoDano.miragemDe=acao.nomeTec;L(`   鏡 Os ${ej.miragem} próximos ataques de ${alvoDano.nome} têm 50% de mirar numa cópia.`)}
    }
    if(ej.furtivo&&poeCond(autor,'Furtivo',ej.furtivo))L(`   霧 ${autor.nome} fica Furtivo${ej.ocultoNevoa||acao.nomeTec==='Kirigakure'?' na névoa':''}.`);
    if(acao.elem==='katon')A.katonUsado=true;
    {const lb=lembreteJutsu(acao);if(lb)L('   ↳ '+lb)}
    fechaClasse(autor,alvos,acao,parado,encaixou,L);
    if(autor.st.bijuu?.id==='kokuo')autor.usos.investida=true;
    if(autor.buffs?.length)autor.buffs.shift();
    delete autor.proxGolpe;
    if(tipo==='jutsu'&&!acao.eco){cobraSupremo(autor,L);if(!acao.fixo)autor.ultimoJutsu=guardaJutsu(acao,rank)}
    if(acao.bisturi)autor.usos.bisturi=true;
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
  if(res.quebra&&vivo(autor)&&!autor.par?.j&&['jutsu','controle'].includes(veio)&&!autor.chanceMao&&autor.seq<acoesDe(autor)){res.quebra=false;autor.chanceMao=true;autor.soCorpo=true;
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
/* teste de sumir: +2 da classe em furtividade, +1 se é o turno dele, e as penalidades que valem em qualquer dado */
function entraOculto(A,c,dado){
  if(c.st.cls!=='kag')return 'Só o Kage entra no Oculto.';if(c.oculto)return 'Já está no Oculto.';
  if(temC(c,'Marcado'))return 'Marcado pelos insetos: não dá pra se esconder.';
  if(!turnoDe(A,c)||c.seq)return 'O Oculto é tentado no começo do turno, antes de agir.';
  if(c.usos.oculto)return 'Já tentou o Oculto neste turno.';
  c.usos.oculto=true;
  const nota=['+2 classe','+1 dono'],b=3+penal(c,nota),d=dado||d20(),ok=d+b>=10;
  log(A,`影 ${c.nome} tenta sumir: d20=${d} ${b>=0?'+':''}${b} (${nota.join(', ')}) = ${d+b} contra 10 → ${ok?'entrou no Oculto':'foi visto'}.`);if(ok)c.oculto=true;return ''}
/* Bomba de Fumaça do Kage: 1x por luta some sem teste, mesmo no meio do turno */
function fumaca(A,c){
  if(c.st.cls!=='kag')return 'A Bomba de Fumaça de graça é do Kage.';if(!vivo(c))return 'Está fora da luta.';if(c.oculto)return 'Já está no Oculto.';
  if(c.usos.fumaca)return 'Bomba de Fumaça já usada nesta luta.';if(temC(c,'Marcado'))return 'Marcado pelos insetos: não dá pra se esconder.';
  c.usos.fumaca=true;c.oculto=true;log(A,`煙 Bomba de Fumaça: ${c.nome} some e entra no Oculto sem teste (1x por luta).`);return ''}
/* Exposto: achado antes de atacar, −2 na defesa até o próximo turno dele */
function descobre(c,L){
  if(!c.oculto)return 'Não está no Oculto.';c.oculto=false;
  if(c.st.cls==='kag'){poeCond(c,'Exposto',1,{ateTurno:true});L(`   ↳ ${c.nome} foi descoberto sem ter atacado: Exposto, −2 na defesa até o próximo turno dele.`)}
  else L(`   ↳ ${c.nome} foi descoberto.`);
  return ''}
/* plano do Chisei: v é +2, −2 ou 'age' (o aliado que ainda não agiu age na hora) */
function usaPlano(A,c,alvo,v){
  if(c.st.cls!=='chi'||!c.planos)return 'Nenhum plano pronto.';if(!vivo(alvo))return 'Escolha alguém ativo.';
  const aliado=alvo.lado===c.lado;
  if(v==='age'){
    if(!aliado||alvo.id===c.id)return 'Escolha outro aliado pra agir na hora.';
    const i=A.ordem.indexOf(alvo.id);if(i<0)return alvo.nome+' não está na ordem desta rodada.';if(i<=A.vez)return alvo.nome+' já agiu nesta rodada.';
    A.ordem.splice(i,1);A.ordem.splice(A.vez+1,0,alvo.id);c.planos--;
    log(A,`巻 Plano de ${c.nome} dispara: ${alvo.nome} age logo em seguida.`);return ''}
  if(v>0&&!aliado||v<0&&aliado)return v>0?'O +2 vai num aliado.':'O −2 vai num inimigo.';
  c.planos--;(alvo.buffs=alvo.buffs||[]).push({v,de:c.id});log(A,`巻 Plano de ${c.nome} dispara: ${alvo.nome} ${v>0?'+2':'−2'} no próximo dado.`);return ''}
/* Selos Rápidos, Avançado: o próximo jutsu sai sem selos, como ação livre (1x por luta) */
function semSelos(A,c){
  if(c.st.cls!=='nin'||(c.st.assin||0)<2)return 'Jutsu sem selos é do Ninjutsu com assinatura Avançada.';
  if(c.usos.semSelos)return 'Jutsu sem selos já usado nesta luta.';
  if(c.semSelosProx){delete c.semSelosProx;log(A,`印 ${c.nome} desiste do jutsu sem selos.`);return ''}
  c.semSelosProx=true;log(A,`印 ${c.nome} prepara um jutsu sem selos: o próximo jutsu é ação livre.`);return ''}
/* Pensa Demais: o mestre marca o Chisei que foi pego de surpresa; perde 1 ação no primeiro turno */
function surpresa(A,c){
  if(c.st.cls!=='chi')return 'Pensa Demais é a fraqueza do Chisei.';
  if(perk(c,'Vigília')>=3)return 'Vigília III: nunca é pego de surpresa.';
  if(c.st?.bijuu?.id==='kurama')return 'Ódio da raposa (Kurama): nunca é pego de surpresa.';
  if(c.usos.surpresa)return 'Já foi marcado nesta luta.';
  if((c.nTurno||0)>1)return 'Só vale no primeiro turno da luta.';
  c.usos.surpresa=true;
  if(c.nTurno===1&&daVez(A)?.id===c.id)c.seq=Math.min(acoesDe(c),c.seq+1);else if(!c.nTurno)c.surpresa=true;else return 'O primeiro turno dele já passou.';
  log(A,`驚 ${c.nome} foi pego de surpresa: perde 1 ação no primeiro turno (Pensa Demais).`);return ''}
/* Fios Expostos: teste geral de quem corta contra DT 10 +1 a cada 25 de Chakra do dono (teto +5). Gasta 1 ação. */
const dtFios=dono=>10+Math.min(5,Math.floor((dono?.st?.cha||0)/25));
function cortaFios(A,c,mar,dado){
  const dono=mar&&achar(A,mar.mestreDe);
  if(!mar||mar.parceiro!=='marionete'||!vivo(mar)||!dono)return 'Escolha uma marionete ativa.';
  if(!hostil(c,mar))return 'Só um inimigo corta os fios.';if(!vivo(c)||!turnoDe(A,c))return 'Só no turno de quem corta.';
  if(temC(mar,'Fios cortados'))return 'Os fios dela já estão cortados.';if(c.seq>=acoesDe(c))return 'Sem ações neste turno.';
  const nota=['+1 dono'],b=1+(c.st.cls==='bar'?(nota.push('+1 Baransu'),1):0)+penal(c,nota)-SEQ.pen*c.seq,d=validaD20(dado)||d20(),dt=dtFios(dono),ok=d!==1&&d+b>=dt;
  if(c.seq)nota.push('−'+SEQ.pen*c.seq+' sequência');
  c.seq++;if(ok)poeCond(mar,'Fios cortados',1);
  log(A,`糸 ${c.nome} tenta cortar os fios de ${mar.nome}: d20=${d} ${b>=0?'+':''}${b} (${nota.join(', ')}) = ${d+b} contra DT ${dt} → ${ok?'cortou: ela não age nem protege até o fim do próximo turno de '+dono.nome:'os fios aguentam'}.`);return ''}
/* Palma Mística, Avançado: atender um caído baixa a DT do teste de queda dele em 5. Gasta 1 ação do médico. */
function socorre(A,c,alvo){
  if(c.st.cls!=='iya'||(c.st.assin||0)<2)return 'Atender a queda é do Iyashino com assinatura Avançada.';
  if(!vivo(c)||!turnoDe(A,c))return 'Só no turno do médico.';if(c.seq>=acoesDe(c))return 'Sem ações neste turno.';
  if(!alvo?.caido||!['pendente','pronto'].includes(alvo.queda?.estado))return 'Escolha alguém caído que ainda não testou a queda.';
  if(alvo.queda.socorro)return alvo.nome+' já está sendo atendido.';
  c.seq++;alvo.queda.socorro=5;log(A,`癒 Palma Mística: ${c.nome} atende ${alvo.nome}. A DT da queda cai 5.`);return ''}
/* limite de marionetes: 1, e 2 a partir do Chunin */
const maxMarionetes=(nivel,patente)=>{const p=String(patente||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();return +nivel>=26||/chunin|jounin|anbu|kage/.test(p)?2:1};
/* combo e fadiga (fonte/taticas.js) são anotados depois de cada ação que deu certo */
const agirBase=agir;
const MKK={vivo,temC,daVez,acoesDe,poeCond,perdeVida,log}; /* o que a marca especial usa do motor */
function agirComTatica(A,acao){const au=acao&&achar(A,acao.autor);
  const usa1=!!au?.jutsu1&&acoesPede({...au,jutsu1:false,seq:0},{...acao,acoes:0})>1;
  if(acao?.item&&acao.tipo!=='habil'&&au){const it=(au.itens||[]).find(x=>x.id===acao.item);if(it&&it.usos!==''&&it.usos!=null&&+it.usos<=0)return {ok:false,erro:`${it.n}: sem usos.`}}
  if(MK)MK.observa(A,MKK);
  const r=agirBase(A,acao);if(MK&&r?.ok)MK.observa(A,MKK);if(r?.ok&&usa1){delete au.jutsu1;log(A,`   ↳ Liberado pelo mestre: saiu em 1 ação.`)}if(r&&r.ok&&au&&typeof TATICA!=='undefined')TATICA.registra(A,au,acao);
  /* item de ataque (pergaminho selado) gasta 1 uso */
  if(r&&r.ok&&au&&acao?.item&&acao.tipo!=='habil'){const it=(au.itens||[]).find(x=>x.id===acao.item);if(it&&it.usos!==''&&it.usos!=null){it.usos=Math.max(0,+it.usos-1);log(A,`   ↳ ${it.n}: restam ${it.usos} uso(s).`)}}
  return r}
/* a segunda etapa de uma marca, pelo comando do mestre */
const marcaEspecial=(A,c,o)=>o==='liga'?MK.ativa(A,c,MKK):o==='desliga'?MK.encerra(A,c,MKK,'o mestre desligou'):MK.motivo(A,c,MKK);
return {dadoDe,rolaDado,marcaEspecial,feitas,executa,levanta,trataveis,efeitoItem,vidaPorChakra,podeForma,FORMAS,acoesPede,custoAcao,vidaPaga,lembreteJutsu,parcelasGolpe,duraCond,efeitoJutsu,clonesDe,quantosClones,catalogo,custoDetalhe,custoTexto,curaVida,previaCura,modCura,feridaDe,marcaFerida,analisado,cirurgiaoDe,FER,tenketsuDe,fechaTenketsu,previa,contaGolpe,golpeSolto,recebeSolto,defesasDe,corteClasse,estiloKen,contaOculto,marioneteDe,muralhaDe,bonusResistir,fumaca,descobre,semSelos,surpresa,cortaFios,dtFios,socorre,maxMarionetes,armaInquebravel,limitaAcertos,imuneAoGolpe,limitePerk,adaptacao,bonusPunho,extrasArremesso,requisitoTecnica,multBloqueio,propriedadeAssinatura,ignoraResistencia,criticoMinimo,furia,bonusExecutor,perk,hostil,recuperaVida,defesaDireta,recargaDe,bonusEfeito,descontaDano,zerou,fimTurno,RKM,TIPOS,DEFS,ESTAGIOS,MAESTRIA,ESTILO_KEN,CLS_TIPO,d20,clone,lutador,novaArena,ordem,achar,daVez,turnoDe,iniciar,proximo,agir:agirComTatica,acoesDe,bonusAtaque,bonusDefesa,danoBase,custo,poeCond,log,comecaTurno,postura,entraOculto,usaPlano,temC,camadas,GEN,dtGenjutsu,testaSaidaGenjutsu,ctrlDe,fatorDano,penalCamadas,odioUchiha,sangueDeGuerra,vontadeSenju};
})();
if(typeof module!=='undefined')module.exports=MOTOR;
