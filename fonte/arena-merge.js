function fundeAR(b,l,r){
  if(!l||!r||l.id!==r.id)return r||l;
  if(!b||b.id!==l.id)return l;
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const out=JSON.parse(JSON.stringify(r)),bm=new Map((b.comb||[]).map(c=>[c.id,c])),lm=new Map((l.comb||[]).map(c=>[c.id,c])),vistos=new Set(),comb=[];
  for(const c of r.comb||[]){vistos.add(c.id);const bc=bm.get(c.id),lc=lm.get(c.id);
    if(!lc){if(!bc)comb.push(c);continue}        /* eu tirei da luta (tinha na base): sai; o outro pôs agora: fica */
    if(!bc){comb.push(lc);continue}
    const mesclado={...c};
    for(const k of new Set([...Object.keys(bc),...Object.keys(lc)])){if(!eq(bc[k],lc[k]))mesclado[k]=lc[k]}
    comb.push(mesclado)}                /* eu não mexi: vale o do servidor; eu mexi: vale o meu */
  for(const c of l.comb||[])if(!vistos.has(c.id)&&!bm.has(c.id))comb.push(c); /* entrou por mim */
  out.comb=comb;
  for(const k of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])){
    if(k==='mesa'&&l.mesa&&r.mesa){out.mesa=fundeMesa(b.mesa,l.mesa,r.mesa);continue}
    if(k==='camadas'&&Array.isArray(l.camadas)&&Array.isArray(r.camadas)){ /* cada lugar junta a mesa dele: ninguém volta de posição porque o mestre mexeu em outro */
      const bc=new Map((b.camadas||[]).map(x=>[x.id,x])),lc=new Map(l.camadas.map(x=>[x.id,x])),v=[];
      for(const x of r.camadas){const x0=bc.get(x.id),x1=lc.get(x.id);if(!x1){if(!x0)v.push(x);continue}
        v.push(x0?{...x,nome:eq(x0.nome,x1.nome)?x.nome:x1.nome,mesa:x.mesa&&x1.mesa?fundeMesa(x0.mesa,x1.mesa,x.mesa):x1.mesa||x.mesa}:x1)}
      for(const x of l.camadas)if(!bc.has(x.id)&&!v.some(y=>y.id===x.id))v.push(x);
      out.camadas=v;continue}
    if(k==='prat'){out.prat=maeUne(b.prat,l.prat,r.prat);continue} /* prática: junta por execução, não perde nem repete */
    if(k==='comb'||k==='log'||k==='rev')continue;
    if(!eq(b[k],l[k]))out[k]=l[k]}
  const turno=(!eq(b.vez,l.vez)||!eq(b.ordem,l.ordem)?l:r);const ativo=turno.ordem?.[turno.vez];
  const ids=new Set(comb.map(c=>c.id));out.ordem=(out.ordem||[]).filter(x=>ids.has(x));
  /* chefe aparece mais de uma vez na ordem: a vez é a posição, não a primeira aparição do nome */
  if(out.ordem[turno.vez]===ativo&&ativo)out.vez=turno.vez;else if(out.ordem.includes(ativo))out.vez=out.ordem.indexOf(ativo);else out.vez=Math.max(0,Math.min(out.vez||0,out.ordem.length-1));
  const chave=x=>x.em+'|'+x.t,ja=new Set((r.log||[]).map(chave)),bl=new Set((b.log||[]).map(chave));
  /* linha que eu desfiz não volta (o que só caiu por passar das 400 não conta como desfeito) */
  const lk=(l.log||[]).map(chave),meu=new Set(lk),desde=lk.length?(b.log||[]).findIndex(x=>chave(x)===lk[0]):0;
  const tirei=new Set(desde<0?[]:(b.log||[]).slice(desde).map(chave).filter(x=>!meu.has(x)));
  out.log=(r.log||[]).filter(x=>!tirei.has(chave(x))).concat((l.log||[]).filter(x=>!bl.has(chave(x))&&!ja.has(chave(x)))).sort((x,y)=>x.em-y.em).slice(-400);
  out.rev=r.rev;return out;
}

function fundeMesa(base,local,remoto){
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const junta=(b,l,r)=>{const v={...r};
    for(const campo of new Set([...Object.keys(b||{}),...Object.keys(l||{})]))
      if(!eq(b?.[campo],l?.[campo])){if(Object.hasOwn(l||{},campo))v[campo]=l[campo];else delete v[campo]}
    return v};
  const out=junta(base,local,remoto);
  out.pos=junta(base?.pos,local?.pos,remoto?.pos);
  return out;
}

/* ---------- controle do mestre na luta (regras puras; a tela fica em mestre-plus.js) ---------- */
/* tira alguém (e o que ele invocou) sem embaralhar a ordem: se era a vez dele, passa pro próximo antes */
function tiraDaLuta(A,id){
  const c=MOTOR.achar(A,id);if(!c)return false;
  const vao=new Set([id,...A.comb.filter(x=>x.mestreDe===id).map(x=>x.id)]);
  if(A.ordem[A.vez]===id&&A.ordem.some(x=>!vao.has(x)&&!MOTOR.achar(A,x)?.caido)){let n=A.ordem.length+1;do MOTOR.proximo(A);while(vao.has(A.ordem[A.vez])&&n-->0)}
  const antes=A.ordem.slice(0,A.vez).filter(x=>vao.has(x)).length;
  A.comb=A.comb.filter(x=>!vao.has(x.id));A.ordem=A.ordem.filter(x=>!vao.has(x));
  A.vez=Math.max(0,Math.min(A.vez-antes,A.ordem.length-1));
  if(A.ordemFixa)A.ordemFixa=A.ordemFixa.filter(x=>!vao.has(x));
  if(A.lib)A.lib=A.lib.filter(x=>!vao.has(x));
  for(const M of [A.mesa,...(A.camadas||[]).map(l=>l.mesa)])if(M)for(const x of vao){if(M.pos)delete M.pos[x];if(M.rastro)delete M.rastro[x]}
  if(A.ultGolpe&&(vao.has(A.ultGolpe.alvo)||vao.has(A.ultGolpe.autor)))delete A.ultGolpe;
  MOTOR.log(A,`－ ${c.nome} saiu da luta.`);return true;
}
/* devolve o que o lutador gastou neste turno (ação, passo) */
function devolveAcoes(A,id){const c=MOTOR.achar(A,id);if(!c)return false;c.seq=0;c.mov=0;c.movAcoes=0;c.soCorpo=false;MOTOR.log(A,`✎ Mestre devolveu as ações de ${c.nome}.`);return true}
/* passa a vez pra uma posição da ordem. Quem já começou turno nesta rodada não sofre veneno nem recarga de novo. */
function daVezPra(A,i){
  const c=MOTOR.achar(A,A.ordem[i]);if(!c||c.caido)return false;
  A.vez=i;MOTOR.log(A,`▶ Mestre passou a vez pra ${c.nome}.`);
  if(c.rodT===A.rodada){c.seq=0;c.mov=0;c.movAcoes=0;c.soCorpo=false;c.acoesT=MOTOR.acoesDe(c)}else MOTOR.comecaTurno(A,c);
  A.comb.filter(m=>m.mestreDe===c.id).forEach(m=>{m.seq=0});
  return true;
}
/* sobe ou desce alguém na ordem sem mudar de quem é a vez. A ordem arrumada na mão vale pras próximas rodadas. */
function moveNaOrdem(A,i,passo){
  const j=i+passo;if(!A.ordem[i]||!A.ordem[j])return false;
  [A.ordem[i],A.ordem[j]]=[A.ordem[j],A.ordem[i]];
  if(A.vez===i)A.vez=j;else if(A.vez===j)A.vez=i;
  A.ordemFixa=[...A.ordem];return true;
}
/* quem entrou no meio da rodada pode agir já nela; extra = mais um turno pra quem já está (chefe) */
function poeNaOrdem(A,id,extra){
  const c=MOTOR.achar(A,id);if(!c||c.caido||c.mestreDe)return false;
  A.ordem.push(id);if(A.ordemFixa)A.ordemFixa=[...A.ordem];MOTOR.log(A,`✎ ${c.nome} ${extra?'ganha mais um turno':'entra na ordem'} nesta rodada.`);return true;
}
/* volta um passo. O que outro aparelho fez depois daquele passo (andar, rolar a queda) é reaplicado por cima. */
function desfazArena(){
  const h=arHist.pop();if(!h||!AR)return false;
  const agora=AR;let luta=leArena(h.s);
  for(const r of arRemotos)if(r.n>h.n){const de=leArena(r.de),pra=leArena(r.pra);if(de&&pra&&luta)luta=fundeAR(de,luta,pra)}
  if(!luta)return false;
  luta.rev=agora.rev;AR=luta;
  if(!arHist.length)arRemotos=[];
  /* experiência que tinha ido pro pote por causa do que foi desfeito volta atrás, senão contaria duas vezes */
  const volta=agora.comb.filter(c=>c.xpDado&&!MOTOR.achar(luta,c.id)?.xpDado);
  if(volta.length&&typeof XPG==='function'){const G=XPG();for(const c of volta){G.pote=Math.max(0,G.pote-c.xpDado);const i=G.fontes.findIndex(x=>x.n===c.nome&&x.xp===c.xpDado);if(i>=0)G.fontes.splice(i,1)}salvaPote()}
  return true;
}
