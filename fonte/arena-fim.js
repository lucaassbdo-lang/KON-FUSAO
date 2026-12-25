/* Arena: placar da luta, experiência dos inimigos (guardada até o mestre aplicar), clima e hora, e a tela de fim de luta
   com notas do mestre nas fichas, "continuar a luta" e "segunda fase". */

/* ---------- experiência ---------- */
const xpProx=nv=>100+25*(Number(nv)||1);              /* quanto falta do nível nv pro próximo */
const xpPadrao=(nv,chefe)=>Math.round(10*(Number(nv)||1)*(chefe?2:1));
function xpDe(c){
  const x=c.cofreId&&(ARQ.itens||[]).find(y=>y.id===c.cofreId);
  if(x&&Number(x.xp)>=0&&x.xp!==''&&x.xp!=null)return Number(x.xp);
  return xpPadrao(c.nv||c.st?.nivel||1,c.chefe);
}
const XPG=()=>{if(!ARQ.xp||typeof ARQ.xp!=='object')ARQ.xp={pote:0,fontes:[]};return ARQ.xp};
/* o pote mora no Cofre: grava lá mesmo que a pasta aberta seja o caderno pessoal */
function salvaPote(){const a=arqPasta;arqPasta='ini';try{salvaArq()}finally{arqPasta=a}}
/* inimigo que caiu na luta vai pro pote (uma vez só) */
function xpColhe(){
  if(!AR||!ehMestre())return 0;let n=0;
  for(const c of AR.comb){if(c.lado!=='i'||c.xpDado||c.mestreDe)continue;if(!(c.caido||c.vida<=0))continue;
    const v=xpDe(c),G=XPG(),k=AR.id+'|'+c.id;c.xpDado=v;
    if(G.fontes.some(x=>x.k===k))continue; /* outro aparelho do mestre já guardou */
    n+=v;G.pote+=v;G.fontes.unshift({n:c.nome,xp:v,em:Date.now(),luta:AR.nome||'',k});G.fontes=G.fontes.slice(0,60);
    AR.xpLuta=(AR.xpLuta||0)+v}
  if(n){salvaPote();MOTOR.log(AR,`✦ +${n} de experiência guardada (total ${XPG().pote}).`)}
  return n;
}
/* Desfazer uma queda devolve a experiência que ela tinha posto no pote */
function xpDesfaz(antes,depois){
  if(!antes||!depois||antes.id!==depois.id)return;const G=XPG();let n=0;
  for(const c of antes.comb){if(!c.xpDado||depois.comb.find(x=>x.id===c.id)?.xpDado)continue;
    const i=G.fontes.findIndex(x=>x.k===antes.id+'|'+c.id);if(i<0)continue;G.pote=Math.max(0,G.pote-G.fontes[i].xp);G.fontes.splice(i,1);n++}
  if(n)salvaArq();
}
/* a experiência entra na luta antes de salvar: assim o outro aparelho já recebe marcada */
{const s0=salvaAR;salvaAR=function(){try{xpColhe()}catch(e){}return s0.apply(this,arguments)}}
/* teto do nível: 25, 45, 65, 80 e 100. Cada Rompimento (f.romp) libera o próximo. Experiência que passa do teto fica guardada na ficha. */
const TETOS_NV=[25,45,65,80,100];
const tetoNivel=f=>Math.max(+f.nivel||1,TETOS_NV[Math.min(4,Math.max(0,+f.romp||0))]);
function aplicaXp(f,v,motivo){
  if(v)ganho(f,'xp',v,motivo);f.xp=(Number(f.xp)||0)+(v||0);let sobe=0;
  while(f.nivel<tetoNivel(f)&&f.xp>=xpProx(f.nivel)){f.xp-=xpProx(f.nivel);f.nivel++;sobe++}
  if(sobe)ganho(f,'nivel',sobe,motivo||'Experiência');
  return sobe;
}
function abreXp(){
  if(!ehMestre())return;const G=XPG(),L=fichas.filter(f=>!f.teste&&!f.morto&&f.dono),naLuta=new Set((AR?.comb||[]).map(c=>c.fichaId).filter(Boolean));
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">EXPERIÊNCIA GUARDADA</h2><p class="trv">Cada inimigo que cai soma aqui. Fica guardado até você aplicar, quando quiser.</p>
    <div class="xpPote"><b>${G.pote}</b><span>de experiência no pote</span></div>
    ${G.fontes.length?`<details class="xpFontes"><summary>De onde veio</summary><ul>${G.fontes.slice(0,20).map(x=>`<li><b>+${x.xp}</b> ${esc(x.n)}${x.luta?' · '+esc(x.luta):''} <small>${quando(x.em)}</small></li>`).join('')}</ul></details>`:''}
    <div class="campos"><div class="campo"><label for="xpV">Quanto aplicar</label><input id="xpV" type="number" min="0" value="${G.pote}"></div>
    <div class="campo"><label for="xpModo">Como</label><select id="xpModo"><option value="divide">Dividir entre os marcados</option><option value="cada">Cada um recebe tudo</option></select></div></div>
    <div class="xpQuem">${L.map(f=>`<label><input type="checkbox" value="${esc(f.id)}"${naLuta.size?naLuta.has(f.id)?' checked':'':' checked'}> ${esc(f.nome)} <small>Nv ${f.nivel} · ${Number(f.xp)||0}/${xpProx(f.nivel)}</small></label>`).join('')||'<p class="trv">Nenhuma ficha de player.</p>'}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="bt pri" data-ok>Aplicar</button><button class="bt" id="xpZera">Zerar o pote</button><button class="bt" data-fecha>Fechar</button></div>`);
  $('#xpZera',m).onclick=async()=>{if(!await kfConfirma('Jogar fora a experiência guardada?'))return;G.pote=0;salvaPote();m.remove();abreXp()};
  $('[data-ok]',m).onclick=()=>{const v=Math.max(0,Math.round(+$('#xpV',m).value||0)),ids=$$('.xpQuem input:checked',m).map(c=>c.value),modo=$('#xpModo',m).value;
    if(!v||!ids.length)return toast('Marque quem recebe e quanto.');
    const cada=modo==='cada'?v:Math.floor(v/ids.length),subiu=[];
    for(const id of ids){const f=fichas.find(x=>x.id===id);if(!f)continue;const s=aplicaXp(f,cada,'Experiência da missão');if(s)subiu.push(f.nome+' +'+s)}
    G.pote=Math.max(0,G.pote-(modo==='cada'?v:cada*ids.length));salvaPote();salvar();m.remove();
    toast(`+${cada} de experiência pra ${ids.length} ninja${ids.length>1?'s':''}`+(subiu.length?' · subiu: '+subiu.join(', '):''));sfx('gongo')};
}

/* ---------- placar: dano e nocaute por lutador ---------- */
{const ag=MOTOR.agir;MOTOR.agir=function(A,acao){
  const antes=new Map((A?.comb||[]).map(c=>[c.id,[c.vida,c.caido]]));const r=ag.apply(this,arguments);
  if(r?.ok&&A){const au=MOTOR.achar(A,acao.autor);if(au){const P=(A.placar||={}),p=(P[au.id]||={d:0,k:0,c:0});
    for(const c of A.comb){const [v0,k0]=antes.get(c.id)||[c.vida,c.caido];const dv=(v0||0)-(c.vida||0);
      if(c.lado!==au.lado&&dv>0)p.d+=dv;if(c.lado===au.lado&&dv<0)p.c+=-dv;if(c.lado!==au.lado&&!k0&&c.caido)p.k++}}
    if(A===AR)xpColhe()}
  return r}}
{const rA=rArena;rArena=function(){try{xpColhe()}catch(e){}return rA.apply(this,arguments)}}

/* ---------- clima e hora ---------- */
const CLIMAS=[['limpo','Céu limpo','Nada muda.'],['chuva','Chuva','Suiton +15%, Raiton +10%, Katon −15%.'],['tempestade','Tempestade','Raiton +20%, Fūton +10%, Katon −20%. −1 pra acertar de longe.'],['nevoa','Névoa','−2 pra acertar de longe (dōjutsu ligado ignora).'],['neve','Neve','Anda 2 m a menos de graça. Suiton +10%, Katon −10%.']];
const HORAS=[['dia','Dia','Nada muda.'],['tarde','Fim de tarde','Só o clima da cena.'],['noite','Noite','−1 pra acertar de longe sem dōjutsu. Kage +1 em tudo.']];
function abreClima(cam){
  if(!AR||!ehMestre())return toast('Abra uma luta primeiro.');const lugar=cam||camadaVista(),c=mesaDaCamada(lugar).clima||{t:'limpo',h:'dia'};
  const op=(L,k,v)=>L.map(([id,n,d])=>`<button type="button" class="clOp${v===id?' on':''}" data-${k}="${id}"><b>${n}</b><small>${d}</small></button>`).join('');
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">CLIMA E HORA</h2><h3 class="clT">Clima</h3><div class="clGrade">${op(CLIMAS,'clt',c.t)}</div><h3 class="clT">Hora</h3><div class="clGrade">${op(HORAS,'clh',c.h)}</div><div style="margin-top:12px"><button class="bt pri" data-fecha>Pronto</button></div>`);
  const muda=(k,v)=>{if(!AR){m.remove();return}snapshot();const M=mesaDaCamada(lugar);M.clima={...(M.clima||{t:'limpo',h:'dia'}),[k]:v};if(M.clima.t==='limpo'&&M.clima.h==='dia')delete M.clima;
    const tx=(CLIMAS.find(x=>x[0]===(M.clima?.t||'limpo'))||[])[1]+' · '+(HORAS.find(x=>x[0]===(M.clima?.h||'dia'))||[])[1];
    MOTOR.log(AR,`☁ O tempo muda${camadas().length?' em '+nomeCamada(lugar):''}: ${tx}.`);salvaAR();m.remove();abreClima(lugar);if(atual==='arena')rArena()};
  $$('[data-clt]',m).forEach(b=>b.onclick=()=>muda('t',b.dataset.clt));$$('[data-clh]',m).forEach(b=>b.onclick=()=>muda('h',b.dataset.clh));
}
document.addEventListener('click',e=>{if(e.target.closest('#aMestreClima'))abreClima();else if(e.target.closest('#aMestreXp'))abreXp()});

/* ---------- fim da luta ---------- */
/* o que foi gasto na luta sai da bolsa pelo nome: se a bolsa mudou no meio da luta (compra, item novo), nada troca de lugar */
function gastaItensDaLuta(f,c){
  const usadas=new Set();
  for(const it of c.itens||[]){const mm=/^fi(\d+)$/.exec(it.id);if(!mm||it.usos===''||it.usos==null||!f.itens)continue;
    let i=+mm[1];if(f.itens[i]?.n!==it.n||usadas.has(i))i=f.itens.findIndex((x,k)=>x.n===it.n&&!usadas.has(k));
    if(i<0)continue;usadas.add(i);const x=f.itens[i];
    x.q=it.q0==null?+it.usos:Math.max(0,(+x.q||0)-(it.q0-it.usos))}
}
/* o que volta da luta pra ficha: vida, chakra, ferimento e o que foi gasto da bolsa.
    */
function devolveFicha(f,c,k){
  f.vidaAt=Math.max(0,Math.min(Math.round(k.vida),Math.round(+c.vida||0)));
  f.ckAt=Math.max(0,Math.min(Math.round(k.ck),Math.round(+c.ck||0)));
  if((c.ferida||0)>=2)f.ferida=c.ferida;else delete f.ferida;
  gastaItensDaLuta(f,c);
}
function encerraLuta(luta,extras={}){
  const id=luta.id;
  return NUVEM.apaga(id).then(()=>{
    if(AR?.id===id)luta=AR; /* o que chegou da nuvem com a janela aberta vale */
    const feitas=new Set();
    for(const c of luta.comb){const f=c.fichaId&&fichas.find(x=>x.id===c.fichaId);if(!f||feitas.has(f.id)||f.ultLuta===id)continue;
      feitas.add(f.id);if(!luta.sino&&!luta.amistosa)devolveFicha(f,c,calc(f))} /* treino: a ficha sai como entrou */
    for(const [fid,x] of Object.entries(extras)){const f=fichas.find(y=>y.id===fid);if(!f||!feitas.has(fid))continue;
      if(x.nota){(f.notasMestre=f.notasMestre||[]).unshift({t:x.nota.slice(0,600),em:Date.now(),luta:luta.nome||''});f.notasMestre=f.notasMestre.slice(0,30)}
      if(x.ryo){f.ryo=(f.ryo||0)+x.ryo;ganho(f,'ryo',x.ryo,'Fim da luta')}
      if(x.item){const ja=(f.itens=f.itens||[]).find(i=>i.n===x.item&&!i.loja);if(ja)ja.q=(+ja.q||0)+1;else f.itens.push({n:x.item,q:1,t:'item'});ganho(f,'item',x.item,'Fim da luta')}
      for(const n of x.lesoes||[]){if((f.lesoes||[]).some(l=>l.n===n))continue;(f.lesoes=f.lesoes||[]).push({n,desc:LESAO_DESC,em:Date.now()});ganho(f,'lesao',n,'Saiu da luta muito ferido')}}
    for(const fid of feitas){const f=fichas.find(y=>y.id===fid);f.ultLuta=id;f.em=Date.now()} /* a mesma luta não volta duas vezes */
    if(typeof maeFechaLuta==='function')maeFechaLuta(luta); /* prática da luta vira maestria (fonte/maestria-ui.js) */
    salvar();AR=null;arHist=[];rArena();
  });
}
function abreFimLuta(){
  if(!AR)return;let luta=AR;xpColhe();
  const vivos=l=>luta.comb.filter(c=>c.lado===l&&!c.mestreDe&&!c.caido&&c.vida>0).length;
  let res=vivos('i')===0&&vivos('a')>0?'vit':vivos('a')===0&&vivos('i')>0?'der':'fim';
  const P=luta.placar||{},L=luta.comb.filter(c=>!c.mestreDe),top=Math.max(1,...L.map(c=>P[c.id]?.d||0));
  const players=luta.comb.filter(c=>c.fichaId&&fichas.some(f=>f.id===c.fichaId));
  const sugere=c=>{if(!(c.caido||c.vida<=c.st.vidaMax*.2))return '';const tem=new Set((fichas.find(f=>f.id===c.fichaId)?.lesoes||[]).map(l=>l.n)),L=LESOES.filter(l=>!tem.has(l[0]));return L.length?L[Math.floor(Math.random()*L.length)][0]:''};
  const M=ehMestre(),T={vit:['VITÓRIA','勝'],der:['DERROTA','敗'],fim:['FIM DA LUTA','終']};
  const m=modal(`<div class="fmCab fm-${res}"><b class="fmKj" aria-hidden="true">${T[res][1]}</b><div><small>${esc(luta.nome||'Luta')} · ${luta.rodada||1} rodada${(luta.rodada||1)>1?'s':''}</small><h2 id="fmTit">${T[res][0]}</h2>
      ${M?`<div class="fmRes" role="group" aria-label="Resultado">${Object.entries(T).map(([k,[n]])=>`<button type="button" class="chip${k===res?' on':''}" data-fmres="${k}">${n.toLowerCase()}</button>`).join('')}</div>`:''}</div>
      ${luta.xpLuta?`<span class="fmXp"><b>+${luta.xpLuta}</b>experiência guardada</span>`:''}</div>
    <h3 class="fmH">Placar</h3><ol class="fmPlacar">${L.sort((a,b)=>(P[b.id]?.d||0)-(P[a.id]?.d||0)).map(c=>{const p=P[c.id]||{d:0,k:0,c:0};return `<li class="${c.lado==='i'?'ini':''}${c.caido?' caiu':''}"><span class="fmNome">${esc(c.nome)}${c.caido?' <em>caiu</em>':''}</span><span class="fmBarra"><i style="width:${Math.round((p.d||0)/top*100)}%"></i></span><span class="fmN">${fmt(Math.round(p.d||0))}<small>dano${p.k?` · ${p.k} nocaute${p.k>1?'s':''}`:''}${p.c?` · ${fmt(Math.round(p.c))} cura`:''}</small></span></li>`}).join('')}</ol>
    ${M&&players.length?`<h3 class="fmH">Nas fichas</h3><p class="trv">O que você escrever vai pras Notas do mestre da ficha. Lesão marcada entra quando fechar.</p>
    <div class="fmFichas">${players.map(c=>{const s=sugere(c);return `<section class="fmF" data-fmf="${esc(c.fichaId)}"><header><b>${esc(c.nome)}</b><small>${fmt(Math.round(c.vida))}/${fmt(c.st.vidaMax)} de vida</small></header>
      <textarea data-k="nota" maxlength="600" placeholder="Nota do mestre (ex.: ganhou a confiança do Zabuza; perdeu a bandana na ponte)"></textarea>
      <div class="fmLin"><label>Ryō <input type="number" min="0" data-k="ryo" placeholder="0"></label><label>Item <input data-k="item" maxlength="80" placeholder="Espada do Haku"></label></div>
      <div class="fmLes">${LESOES.map(([n])=>`<label><input type="checkbox" value="${esc(n)}"${n===s?' checked':''}> ${esc(n)}</label>`).join('')}</div></section>`}).join('')}</div>`:''}
    <div class="fmAcoes">${M?`<button class="bt pri" id="fmFecha">Fechar a luta</button><button class="bt" data-fecha>Continuar a luta</button><button class="bt red" id="fmFase">Segunda fase 鬼</button>`:'<button class="bt" data-fecha>Voltar</button>'}</div>`);
  m.classList.add('fmModal');
  $$('[data-fmres]',m).forEach(b=>b.onclick=()=>{res=b.dataset.fmres;$('#fmTit',m).textContent=T[res][0];$('.fmKj',m).textContent=T[res][1];$('.fmCab',m).className='fmCab fm-'+res;$$('[data-fmres]',m).forEach(x=>x.classList.toggle('on',x===b))});
  const fs=$('#fmFase',m);if(fs)fs.onclick=()=>{if(AR?.id!==luta.id){m.remove();return toast('A luta mudou.')}luta=AR;snapshot();let n=0;for(const c of luta.comb)if(c.lado==='i'&&!c.mestreDe&&(c.caido||c.vida<=0)){c.caido=false;c.vida=Math.round(c.st.vidaMax*.4);c.cond=[];delete c.queda;n++}
    for(const c of luta.comb)if(c.lado==='i'&&c.chefe&&!c.fase2){c.fase2=true;c.st.acoes=Math.min(4,(c.st.acoes||1)+1)}
    MOTOR.log(luta,`鬼 SEGUNDA FASE! ${n?n+' inimigo'+(n>1?'s':'')+' se levanta'+(n>1?'m':'')+' com 40% da vida':'Os inimigos se reerguem'}${luta.comb.some(c=>c.fase2)?' e os chefes ganham +1 ação':''}.`);
    salvaAR();m.remove();if(typeof fxLetreiro==='function')fxLetreiro('A luta não acabou','SEGUNDA FASE','');rArena()};
  const fc=$('#fmFecha',m);if(fc)fc.onclick=async()=>{fc.disabled=true;const ex={};
    $$('[data-fmf]',m).forEach(s=>{const g=k=>$(`[data-k="${k}"]`,s)?.value?.trim()||'';ex[s.dataset.fmf]={nota:g('nota'),ryo:Math.max(0,Math.round(+g('ryo')||0)),item:g('item'),lesoes:$$('.fmLes input:checked',s).map(c=>c.value)}});
    /* a nuvem pode ter trocado a luta com esta janela aberta: vale a versão de agora */
    try{await encerraLuta(AR?.id===luta.id?AR:luta,ex);m.remove();toast(T[res][0][0]+T[res][0].slice(1).toLowerCase()+'. Luta fechada.'+(XPG().pote?` ${XPG().pote} de experiência no pote.`:''))}catch(err){toast(err.message||'Não deu para encerrar a luta.');fc.disabled=false}};
}
