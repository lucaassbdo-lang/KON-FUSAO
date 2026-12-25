/* ===== MAESTRIA POR USO: regra pura, sem tela (testes/maestria.mjs) =====
   Cada ação que o motor resolve vira prática de quem agiu e de quem se defendeu com técnica.
   A prática fica no caderno da luta (A.prat) e entra na ficha uma vez só, quando a luta fecha.

   Trilha (t)        Onde mora na ficha                      Graus
   j:<nome>          jutsus[].a (aprendizagem) e .ma, .m     Iniciante, Intermediário, Avançado, Oculto I, Oculto II
   ctrl              ctrl.p e ctrl.m                         Iniciante, Intermediário, Avançado
   assin             assinP e assin                          idem (cada classe treina com a própria assinatura)
   dj:<id>           djP[id] e djM[id]                       idem
   Treino confirmado pelo mestre: jutsus[].tr, ctrl.tr, assinTr, djTr[id] = número do grau liberado.
   Linha do caderno: {x: execução, f: ficha, t: trilha, g: ganho, n: nome da ação}. Não repete x+f+t. */
const MAE_GRAUS=['Iniciante','Intermediário','Avançado'],MAE_RANKS=['Iniciante','Intermediário','Avançado','Oculto I','Oculto II'];
/* tudo que o mestre ajusta: [chave, rótulo, padrão, mínimo, máximo]. O que ele muda fica em ARQ.mural.mae (só a diferença). */
const MAE_GRUPOS=[
  ['Contagem',[['esquiva','Técnica que o alvo evitou conta (1 sim, 0 não)',1,0,1],['treino','Teste do sino e amistosa rendem (%)',50,0,100],
    ['cheio','Usos com ganho cheio por luta, em cada maestria',8,1,99],['teto','Limite de usos por luta, em cada maestria',16,1,99]]],
  ['Jutsu: ganho por uso (%)',[['j0D','Aprender, rank D',10,1,100],['j0C','Aprender, rank C',10,1,100],['j0B','Aprender, rank B',12,1,100],['j0A','Aprender, rank A',16,1,100],['j0S','Aprender, rank S',20,1,100],
    ['j1D','Pro Intermediário, rank D',4,1,100],['j1C','Pro Intermediário, rank C',4,1,100],['j1B','Pro Intermediário, rank B',5,1,100],['j1A','Pro Intermediário, rank A',8,1,100],['j1S','Pro Intermediário, rank S',10,1,100],
    ['j2D','Pro Avançado, rank D',3,1,100],['j2C','Pro Avançado, rank C',3,1,100],['j2B','Pro Avançado, rank B',4,1,100],['j2A','Pro Avançado, rank A',5,1,100],['j2S','Pro Avançado, rank S',8,1,100],
    ['j3D','Pros Ocultos, rank D',2,1,100],['j3C','Pros Ocultos, rank C',2,1,100],['j3B','Pros Ocultos, rank B',2,1,100],['j3A','Pros Ocultos, rank A',3,1,100],['j3S','Pros Ocultos, rank S',4,1,100]]],
  ['Jutsu: o que precisa ter',[['jn1','Nível pro Intermediário',12,1,100],['jn2','Nível pro Avançado',25,1,100],['jn3','Nível pro Oculto I',45,1,100],['jn4','Nível pro Oculto II',65,1,100]]],
  ['Controle de chakra',[['cAf','Prática por jutsu afinado',4,1,50],['cNe','Prática por outro jutsu',2,0,50],['cFo','Prática por jutsu do outro controle',1,0,50],
    ['cp1','Prática pro Intermediário',120,1,9999],['cc1','Atributo Chakra pro Intermediário',CK_SOBE[1].cha,0,300],['cn1','Nível pro Intermediário',CK_SOBE[1].nv,1,100],
    ['cp2','Prática pro Avançado',330,1,9999],['cc2','Atributo Chakra pro Avançado',CK_SOBE[2].cha,0,300],['cn2','Nível pro Avançado',CK_SOBE[2].nv,1,100]]],
  ['Assinatura da classe',[['as','Prática por uso',4,1,50],['ap1','Prática pro Intermediário',120,1,9999],['an1','Nível pro Intermediário',20,1,100],['ap2','Prática pro Avançado',450,1,9999],['an2','Nível pro Avançado',45,1,100]]],
  ['Olho',[['dj','Prática por luta em que o olho foi ligado',4,1,50],['dp1','Prática pro Intermediário',40,1,9999],['dn1','Nível pro Intermediário',25,1,100],['dp2','Prática pro Avançado',120,1,9999],['dn2','Nível pro Avançado',50,1,100]]]];
const MAE_CAMPOS=MAE_GRUPOS.flatMap(g=>g[1]);
/* junta o padrão com o que o mestre mudou; valor torto cai no padrão */
function maeCfg(muda){const P={};for(const [k,,d,mn,mx] of MAE_CAMPOS){const v=muda&&Object.hasOwn(muda,k)?Math.round(Number(muda[k])):NaN;P[k]=Number.isFinite(v)?Math.max(mn,Math.min(mx,v)):d}if(P.teto<P.cheio)P.teto=P.cheio;return P}
const maeN=v=>Math.max(0,Math.round(Number(v)||0));
const maeJut=(f,nome)=>nome?(f?.jutsus||[]).find(j=>j&&nomeJutsu(j.n)===nomeJutsu(nome)):null;
const maeRank=j=>j?.r||infoJutsu(nomeJutsu(j?.n))?.[2]||'C';
/* técnica que usa os dois controles: a prática se divide ao meio, metade pra cada caminho */
const CK_HIBRIDO={'Shuriken Kage Bunshin':1};

/* ---------- estado de uma trilha: grau, prática, meta e o que falta ---------- */
/* a = atributos da ficha (attrs). Devolve null quando a ficha não tem essa trilha. */
function maeEstado(f,t,P,a){
  let nome='',g=0,p=0,meta=0,nv=0,cha=0,tr=0,treino=false,graus=MAE_GRAUS,apr=100,u='';
  if(t.startsWith('j:')){const j=maeJut(f,t.slice(2));if(!j)return null;
    graus=MAE_RANKS;nome=nomeJutsu(j.n);g=Math.max(0,graus.indexOf(j.m||'Iniciante'));p=maeN(j.ma);meta=100;u='%';tr=+j.tr||0;nv=P['jn'+(g+1)]||0;treino=g>=2;if(!g)apr=Math.min(100,maeN(j.a))}
  else if(t==='ctrl'){if(!f?.ctrl?.ramo)return null;nome=CONTROLE_CK[f.ctrl.ramo]?.n||'Controle';g=Math.max(0,Math.min(2,+f.ctrl.m||0));p=maeN(f.ctrl.p);meta=P['cp'+(g+1)];nv=P['cn'+(g+1)];cha=P['cc'+(g+1)]||0;tr=+f.ctrl.tr||0;treino=true}
  else if(t==='assin'){const c=CLS.find(x=>x.id===f?.cls);if(!c)return null;nome=c.as[0];g=Math.max(0,Math.min(2,+f.assin||0));p=maeN(f.assinP);meta=P['ap'+(g+1)];nv=P['an'+(g+1)];tr=+f.assinTr||0;treino=g>=1}
  else if(t.startsWith('dj:')){const id=t.slice(3);if(!id||f?.dj!==id)return null;nome='Olho';g=Math.max(0,Math.min(2,+f.djM?.[id]||0));p=maeN(f.djP?.[id]);meta=P['dp'+(g+1)];nv=P['dn'+(g+1)];tr=+f.djTr?.[id]||0;treino=true}
  else return null;
  const fim=g>=graus.length-1,E={t,nome,g,grau:graus[g],prox:fim?'':graus[g+1],p,meta:fim?0:meta,u,apr,fim,falta:0,sobra:0,req:[],pronto:false,espera:false,sobe:false};
  if(fim)return E;
  E.falta=Math.max(0,meta-p);E.sobra=Math.max(0,p-meta);
  if(cha)E.req.push({k:'cha',t:'Chakra',alvo:cha,tem:Math.floor(+a?.cha||0),ok:(+a?.cha||0)>=cha});
  if(nv)E.req.push({k:'nv',t:'Nível',alvo:nv,tem:+f.nivel||1,ok:(+f.nivel||1)>=nv});
  if(treino)E.req.push({k:'tr',t:'Treino confirmado pelo mestre',ok:tr===g+1});
  E.pronto=!E.falta&&apr>=100;
  E.sobe=E.pronto&&E.req.every(r=>r.ok);
  E.espera=E.pronto&&!E.sobe&&E.req.every(r=>r.ok||r.k==='tr'); /* só falta o mestre */
  return E;
}
/* todas as trilhas que a ficha tem */
const maeTrilhas=f=>[...new Set((f?.jutsus||[]).filter(Boolean).map(j=>'j:'+nomeJutsu(j.n))),...(f?.ctrl?.ramo?['ctrl']:[]),...(f?.cls?['assin']:[]),...(f?.dj?['dj:'+f.dj]:[])];
/* soma prática sem cortar nada: o que passa da meta fica guardado */
function maeSoma(f,t,g){
  g=Math.round(+g||0);if(!g)return;
  if(t.startsWith('j:')){const j=maeJut(f,t.slice(2));if(!j)return;
    if((j.m||'Iniciante')==='Iniciante'&&maeN(j.a)<100){const s=maeN(j.a)+g;j.a=Math.min(100,s);g=Math.max(0,s-100)}
    j.ma=Math.max(0,maeN(j.ma)+g)}
  else if(t==='ctrl'&&f.ctrl)f.ctrl.p=Math.max(0,maeN(f.ctrl.p)+g);
  else if(t==='assin')f.assinP=Math.max(0,maeN(f.assinP)+g);
  else if(t.startsWith('dj:')){const id=t.slice(3);f.djP={...(f.djP||{}),[id]:Math.max(0,maeN(f.djP?.[id])+g)}}
}
/* põe a trilha num grau e num saldo. Treino usado some. */
function maePoe(f,t,g,p){
  if(t.startsWith('j:')){const j=maeJut(f,t.slice(2));if(!j)return;j.m=MAE_RANKS[g];if(g)j.a=100;j.ma=p;delete j.tr}
  else if(t==='ctrl'){f.ctrl.m=g;f.ctrl.p=p;delete f.ctrl.tr}
  else if(t==='assin'){f.assin=g;f.assinP=p;delete f.assinTr}
  else{const id=t.slice(3);f.djM={...(f.djM||{}),[id]:g};f.djP={...(f.djP||{}),[id]:p};if(f.djTr){f.djTr={...f.djTr};delete f.djTr[id]}}
}
function maeTreino(f,t,g){
  if(t.startsWith('j:')){const j=maeJut(f,t.slice(2));if(j){if(g)j.tr=g;else delete j.tr}}
  else if(t==='ctrl'){if(g)f.ctrl.tr=g;else delete f.ctrl.tr}
  else if(t==='assin'){if(g)f.assinTr=g;else delete f.assinTr}
  else{const id=t.slice(3);f.djTr={...(f.djTr||{})};if(g)f.djTr[id]=g;else delete f.djTr[id]}
}
/* sobe todo grau que já cumpriu tudo. Desconta só a prática da meta: atributo e nível são "precisa ter". */
function maeSobe(f,P,a,so){
  const S=[];
  for(const t of so?[so]:maeTrilhas(f))for(let i=0;i<4;i++){const E=maeEstado(f,t,P,a);if(!E?.sobe)break;maePoe(f,t,E.g+1,E.p-E.meta);S.push({t,nome:E.nome,de:E.grau,pra:E.prox,sobra:E.p-E.meta})}
  return S;
}
/* o mestre põe a mão no grau. Baixou: a prática para um ponto antes da meta, senão subia de volta na hora. */
function maeAjusta(f,t,g,P,a){
  const E=maeEstado(f,t,P,a);if(!E||g===E.g||g<0)return null;const p=E.p;maePoe(f,t,g,p);
  const D=maeEstado(f,t,P,a);if(g<E.g&&!D.fim)maePoe(f,t,g,Math.min(p,D.meta-1));
  return {t,nome:E.nome,de:E.grau,pra:D.grau};
}

/* ---------- da ação pra trilha ---------- */
const MAE_CHAKRA=['jutsu','genjutsu','cura','escudo','controle','apoio'],MAE_BATE=['soco','arma','tecnica','jutsu','genjutsu','controle'];
/* o que cada classe pratica como assinatura (quem age / quem se defende) */
const MAE_ASSIN={
  ken:{t:['arma'],d:['aparar']},tai:{t:['soco','tecnica']},nin:{t:['jutsu','controle','escudo','apoio']},gen:{t:['genjutsu'],n:1},
  shi:{d:['bloqueio','muralha']},chi:{t:['plano','leitura']},iya:{t:['cura','tratar'],b:1},kag:{t:['soco','arma','tecnica']},kug:{d:['madeira']},bar:{adapt:1}};
/* um uso rende no máximo P.as pra controle e assinatura juntos: quando a mesma ação serve às duas, divide */
function maeDivide(ck,as){
  if(!ck||!as)return {ck,as};
  const c=Math.max(1,Math.floor(ck/2));return {ck:c,as:Math.max(1,as-c)};
}
function maeCtrlPts(f,nome,gasta,P){
  if(!f?.ctrl?.ramo)return 0;const af=ckAfinado(nome);
  if(Object.hasOwn(CK_HIBRIDO,nome||''))return Math.max(1,Math.floor(P.cAf/2));
  return af?af===f.ctrl.ramo?P.cAf:P.cFo:gasta?P.cNe:0;
}
/* Baransu também treina a assinatura quando troca de técnica: o último golpe fica no lutador (maeUlt) */
const maeChave=a=>String(a.nomeTec||a.tipo||'').slice(0,60);
/* foto do que a regra precisa ver antes da ação */
function maeAntes(A,acao){
  const c=A.comb.find(x=>x.id===acao?.autor);if(!c)return null;
  return {c,lado:c.lado,olho:c.olho?.id||'',inimigo:A.comb.some(x=>x.lado!==c.lado&&!x.mestreDe&&!x.caido),
    alvos:(acao.alvos||[]).map(id=>A.comb.find(x=>x.id===id)).filter(Boolean).map(x=>({x,vida:x.vida,cond:x.cond?.length||0,ferida:x.ferida||0}))};
}
/* quem ganha o quê com esta ação: [{f, quem, t, g}] ainda sem limite por luta */
function maeMapa(A,acao,r,ctx,fichaDe,P){
  const G=[],{c}=ctx,tipo=acao.tipo;
  const poe=(f,quem,t,g)=>{if(f&&g>0)G.push({f,quem,t,g})};
  const lados=ctx.alvos.map(v=>v.x),hostis=lados.filter(x=>x.lado!==ctx.lado),bate=MAE_BATE.includes(tipo)&&acao.forma!=='barreira';
  const errou=(r.fora||0)>=Math.max(1,lados.length);
  /* não conta: sem ninguém pra enfrentar, bater em aliado, curar quem está inteiro, item, perk e ação do próprio Eco */
  const inutil=!ctx.inimigo||acao.item||acao.perkNome||acao.eco||bate&&lados.length&&!hostis.length&&lados.some(x=>x!==c)||tipo==='cura'&&!ctx.alvos.some(v=>v.x.vida!==v.vida||(v.x.cond?.length||0)!==v.cond||(v.x.ferida||0)!==v.ferida)||errou&&!P.esquiva;
  if(!inutil){
    const dono=c.parceiro==='marionete'&&c.mestreDe?A.comb.find(x=>x.id===c.mestreDe):null,eu=dono||(c.mestreDe?null:c),f=eu&&fichaDe(eu.fichaId);
    if(f&&dono){if(eu.st.cls==='kug'&&bate)poe(f,eu,'assin',P.as)}
    else if(f&&acao.olho){if(c.olho&&c.olho.id!==ctx.olho&&f.dj)poe(f,eu,'dj:'+f.dj,P.dj)} /* ligar conta, manter ligado e desligar não */
    else if(f){
      const nome=nomeJutsu(acao.nomeTec||''),j=maeJut(f,nome),cat=infoJutsu(nome),K=MAE_ASSIN[eu.st.cls]||{};
      if(j)poe(f,eu,'j:'+nomeJutsu(j.n),1);
      const gasta=MAE_CHAKRA.includes(tipo)||tipo==='habil'&&!!(j||cat)&&!acao.clanHab;
      const as=K.t?.includes(tipo)&&(tipo!=='escudo'&&tipo!=='apoio'||j||cat)||K.b&&(acao.bisturi||cat?.[0]==='med')||K.adapt&&(hostis.some(x=>c.adapt?.[x.id])||c.maeUlt&&c.maeUlt!==maeChave(acao))?P.as:0;
      const d=maeDivide(maeCtrlPts(f,nome,gasta,P),as);poe(f,eu,'ctrl',d.ck);poe(f,eu,'assin',d.as);
    }
  }
  /* quem se defendeu com técnica também praticou */
  for(const [id,dt] of r.defs||[]){const a=A.comb.find(x=>x.id===id);if(!a||a.lado===ctx.lado||acao.eco||acao.item)continue;
    const f=!a.mestreDe&&fichaDe(a.fichaId);if(!f)continue;const K=MAE_ASSIN[a.st.cls]||{},nome=dt==='kawarimi'?'Kawarimi':dt==='negar'&&tipo==='genjutsu'?'Kai':'',j=nome&&maeJut(f,nome);
    if(j)poe(f,a,'j:'+nome,1);
    const d=maeDivide(dt==='kawarimi'||dt==='negar'?maeCtrlPts(f,nome,true,P):0,K.d?.includes(dt)||K.n&&dt==='negar'&&tipo==='genjutsu'||K.adapt&&a.adapt?.[c.id]?P.as:0);
    poe(f,a,'ctrl',d.ck);poe(f,a,'assin',d.as)}
  return G;
}
/* quanto a ficha já tem contando o que está no caderno desta luta */
function maeComLuta(f,A){
  const q=JSON.parse(JSON.stringify({id:f.id,cls:f.cls,cla:f.cla,nivel:f.nivel,jutsus:f.jutsus||[],ctrl:f.ctrl,assin:f.assin,assinP:f.assinP,assinTr:f.assinTr,dj:f.dj,djM:f.djM,djP:f.djP,djTr:f.djTr})),ja=new Set(f.pratX||[]);
  for(const l of A?.prat||[])if(l.f===f.id&&!ja.has(l.x))maeSoma(q,l.t,l.g);
  return q;
}
let maeSeq=0;
const maeNovoX=()=>'x'+Date.now().toString(36)+(maeSeq=(maeSeq+1)%1296).toString(36)+Math.random().toString(36).slice(2,5);
/* anota no caderno da luta. Devolve as linhas novas. A mesma execução (acao.x) nunca anota duas vezes. */
function maeAnota(A,acao,r,ctx,fichaDe,P){
  if(!r?.ok||!ctx)return [];
  const treino=!!(A.sino||A.amistosa),pct=treino?P.treino/100:1;if(!pct)return [];
  const x=acao.x||maeNovoX(),L=A.prat||=[],novas=[];if(L.some(l=>l.x===x))return [];
  const cheio=Math.ceil(P.cheio*pct),teto=Math.ceil(P.teto*pct);
  for(const m of maeMapa(A,acao,r,ctx,fichaDe,P)){
    if(novas.some(l=>l.f===m.f.id&&l.t===m.t))continue;
    const q=maeComLuta(m.f,A),E=maeEstado(q,m.t,P,{});if(!E||E.fim)continue;
    const n=L.filter(l=>l.f===m.f.id&&l.t===m.t).length;if(n>=teto)continue;
    let g=m.g;if(m.t.startsWith('j:'))g=P['j'+(E.apr<100?0:Math.min(3,E.g+1))+maeRank(maeJut(m.f,m.t.slice(2)))]||1;
    g=n>=cheio?1:Math.max(1,Math.ceil(g*pct)); /* repetir muito na mesma luta ainda rende, só que o mínimo */
    novas.push({x,f:m.f.id,t:m.t,g,n:String(acao.nomeTec||'').slice(0,60),quem:m.quem.nome});
  }
  ctx.c.maeUlt=maeChave(acao);
  for(const {quem,...l} of novas)L.push(l);
  return novas;
}
/* linha curta do registro */
function maeLinha(A,novas,fichaDe,P){
  const por=new Map();for(const l of novas){const f=fichaDe(l.f),E=f&&maeEstado(maeComLuta(f,A),l.t,P,{});if(!E)continue;
    const s=E.u?` +${l.g}% (${E.apr<100?'aprendendo, '+E.apr:Math.min(100,E.p)}%)`:` +${l.g} (${Math.min(E.p,E.meta)}/${E.meta})`;(por.get(l.quem)||por.set(l.quem,[]).get(l.quem)).push(E.nome+s)}
  return [...por].map(([q,v])=>`修 ${q}: ${v.join(' · ')}`);
}
/* passa o caderno pra ficha. Cada execução entra uma vez (pratX guarda as últimas 400). */
function maeFecha(f,A,P,a){
  const ja=new Set(f.pratX||[]),R=(A?.prat||[]).filter(l=>l.f===f.id&&!ja.has(l.x));if(!R.length)return null;
  const por={};for(const l of R){maeSoma(f,l.t,l.g);const q=por[l.t]||={g:0,n:0};q.g+=l.g;q.n++}
  f.pratX=[...(f.pratX||[]),...new Set(R.map(l=>l.x))].slice(-400);
  const saldo=Object.entries(por).map(([t,q])=>{const E=maeEstado(f,t,P,a);return E&&{t,nome:E.nome,...q,p:E.p,meta:E.meta,u:E.u,apr:E.apr}}).filter(Boolean);
  return {saldo,subiu:maeSobe(f,P,a)};
}
/* caderno que veio torto do aparelho ou do servidor */
function maeUne(b,l,r){ /* junta dois aparelhos: linha que eu desfiz sai, linha nova dos dois fica */
  const k=x=>x.x+'|'+x.f+'|'+x.t,B=new Set((b||[]).map(k)),L=new Set((l||[]).map(k)),R=new Set((r||[]).map(k));
  return [...(r||[]).filter(x=>!B.has(k(x))||L.has(k(x))),...(l||[]).filter(x=>!B.has(k(x))&&!R.has(k(x)))];
}
