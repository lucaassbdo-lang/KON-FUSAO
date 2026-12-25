/* ---------- Treino entre sessões e missões solo ----------
   Só existem quando o mestre libera. O mestre libera na ficha (campos treinoLib/soloLib, travados pro player),
   o player rola pelo site e o resultado fica esperando o mestre aprovar a recompensa. */
const TREINO_DT=12;
const SOLO_ATR=[['tai','Taijutsu'],['agi','Agilidade'],['con','Constituição'],['cha','Chakra'],['nin','Ninjutsu'],['gen','Genjutsu'],['men','Mente']];
/* bônus no d20: +1 a cada 25 no atributo, teto +5 (mesmo teto dos dados da ficha) */
function bonusTreino(f,atr,treino){let a=0;try{a=calc(f).a[atr]||0}catch(e){}return Math.max(0,Math.min(5,Math.floor(a/25)+(treino?treinoCla(f):0)))}
/* Trabalho Duro (sem clã) e Disciplina Hyuuga: +2 no teste de treino, dentro do teto. Sem clã aprende 25% a mais por treino */
const treinoCla=f=>['semcla','hyuuga'].includes(f?.cla)?2:0,treinoRende=(f,v)=>f?.cla==='semcla'?Math.round(v*1.25):v;
const d20=()=>1+Math.floor(Math.random()*20);
function resTeste(d,tot,dt){return d===20?'critico':d===1?'desastre':tot>=dt?'ok':'falha'}
const RES_TXT={critico:'Sucesso crítico',ok:'Sucesso',falha:'Falha',desastre:'Desastre'};
const treinoPendente=f=>!!(f.treinoLib&&(!f.treinoRes||f.treinoRes.lib!==f.treinoLib.id));
const soloPendente=f=>!!(f.soloLib&&(!f.soloRes||f.soloRes.lib!==f.soloLib.id||!f.soloRes.fim));
const esperaMestre=f=>[f.treinoRes&&!f.treinoRes.visto?'treino':'',f.soloRes?.fim&&!f.soloRes.visto?'solo':''].filter(Boolean);

/* aviso no topo do Status */
function treinoAvisoHTML(f){
  if(!podeIni(f)&&!ehMestre())return '';
  const tp=treinoPendente(f),sp=soloPendente(f),ag=esperaMestre(f);
  if(!tp&&!sp&&!ag.length)return '';
  return `<div class="trAviso">${tp?`<button type="button" class="trCard" data-tr-abre="treino"><i aria-hidden="true">修</i><span><small>LIBERADO PELO MESTRE</small><b>Treino da semana</b><em>Escolha o que treinar e role o dado.</em></span></button>`:''}
    ${sp?`<button type="button" class="trCard solo" data-tr-abre="solo"><i aria-hidden="true">任</i><span><small>MISSÃO SOLO · ${esc(f.soloLib.rank||'D')}</small><b>${esc(f.soloLib.nome||'Missão')}</b><em>${f.soloRes&&f.soloRes.lib===f.soloLib.id?'Continuar de onde parou.':'Toque pra começar.'}</em></span></button>`:''}
    ${ag.length?`<p class="trEspera">Esperando o mestre: ${ag.map(x=>x==='treino'?'resultado do treino':'resultado da missão solo').join(' e ')}.</p>`:''}</div>`;
}
function ligaTreinoAviso(f){
  $$('[data-tr-abre]').forEach(b=>b.onclick=()=>b.dataset.trAbre==='treino'?abreTreino(f):abreSolo(f));
}

/* ----- player: treino ----- */
function abreTreino(f){
  if(!treinoPendente(f))return toast('Nenhum treino liberado agora.');
  if(!podeIni(f))return toast('Só o dono da ficha treina.');
  const jts=(f.jutsus||[]).map(j=>j.n);
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">TREINO DA SEMANA</h2>
    <p class="trv">${f.treinoLib.nota?esc(f.treinoLib.nota)+' · ':''}Escolha um foco e role 1d20 + bônus contra DT ${TREINO_DT}. O mestre vê o resultado e decide a recompensa.${treinoCla(f)?' Seu clã dá +2 (já contado).':''}</p>
    <div class="campo"><label for="trTipo">O que treinar</label><select id="trTipo"><option value="atr">Um atributo</option>${jts.length?'<option value="jut">Um jutsu (maestria)</option>':''}<option value="laco">Laço com alguém (sensei, colega)</option></select></div>
    <div class="campo" id="trAlvoBox"></div>
    <div class="campo"><label for="trNota">Como foi o treino <small>(opcional, o mestre lê)</small></label><textarea id="trNota" style="min-height:70px" placeholder="Treinou com a Reina no campo 3 até cair de cansaço…"></textarea></div>
    <div class="trRola" id="trRola" hidden></div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" id="trVai">Rolar o treino</button><button class="bt" data-fecha>Fechar</button></div>`);
  const alvo=()=>{const t=$('#trTipo',m).value,B=$('#trAlvoBox',m);
    B.innerHTML=t==='atr'?`<label for="trAlvo">Atributo</label><select id="trAlvo">${SOLO_ATR.map(([k,n])=>`<option value="${k}">${n} (+${bonusTreino(f,k,true)})</option>`).join('')}</select>`
      :t==='jut'?`<label for="trAlvo">Jutsu</label><select id="trAlvo">${jts.map(n=>`<option>${esc(n)}</option>`).join('')}</select>`
      :`<label for="trAlvo">Com quem</label><input id="trAlvo" placeholder="Sensei, colega de time…" maxlength="60">`};
  $('#trTipo',m).onchange=alvo;alvo();
  $('#trVai',m).onclick=()=>{
    const tipo=$('#trTipo',m).value,av=($('#trAlvo',m).value||'').trim().slice(0,60);
    if(!av)return toast('Escolha o foco do treino.');
    const atr=tipo==='atr'?av:tipo==='jut'?'nin':'men',bn=bonusTreino(f,atr,true),d=d20(),tot=d+bn,r=resTeste(d,tot,TREINO_DT);
    f.treinoRes={lib:f.treinoLib.id,tipo,alvo:av,d,bn,tot,dt:TREINO_DT,r,nota:($('#trNota',m).value||'').trim().slice(0,600),em:Date.now()};
    ganho(f,'treino',`${RES_TXT[r]} (${d}+${bn}=${tot})`,'Treino: '+(tipo==='atr'?AN[av]:av));
    salvar();
    const R=$('#trRola',m);R.hidden=false;R.className='trRola r-'+r;
    R.innerHTML=`<b class="trD">${d}</b><span>+${bn} = <b>${tot}</b> contra DT ${TREINO_DT}</span><strong>${RES_TXT[r]}</strong><small>O mestre vai ver e decidir a recompensa.</small>`;
    $('#trVai',m).remove();if(cfg.som)sfx(r==='falha'||r==='desastre'?'erro':'ok');rFicha();
  };
}

/* ----- player: missão solo, etapa por etapa ----- */
function abreSolo(f){
  const L=f.soloLib;if(!L)return toast('Nenhuma missão solo liberada.');
  if(!podeIni(f))return toast('Só o dono da ficha joga a missão.');
  if(!f.soloRes||f.soloRes.lib!==L.id)f.soloRes={lib:L.id,nome:L.nome,etapas:[],em:Date.now()};
  const R=f.soloRes,E=L.etapas||[];
  const m=modal('<div id="soCorpo"></div>');
  const desenha=()=>{
    const i=R.etapas.length,fim=i>=E.length||R.fim;
    const hist=R.etapas.map((x,k)=>`<li class="r-${x.r}"><b>Etapa ${k+1}</b> · ${esc(AN[E[k]?.atr]||'')} ${x.d}+${x.bn}=${x.tot} vs DT ${x.dt} · <strong>${RES_TXT[x.r]}</strong><p>${esc(x.r==='ok'||x.r==='critico'?E[k]?.ok||'':E[k]?.erro||'')}</p></li>`).join('');
    $('#soCorpo',m).innerHTML=`<h2 style="font:400 26px var(--disp);margin:0 0 4px">${esc(L.nome||'MISSÃO SOLO')}</h2><p class="trv">Rank ${esc(L.rank||'D')} · ${E.length} etapa${E.length>1?'s':''}</p>
      <ol class="m7Trilho" aria-label="Etapas">${E.map((x,k)=>`<li class="${R.etapas[k]?'r-'+R.etapas[k].r:k===i&&!R.fim?'agora':''}"${k===i&&!R.fim?' aria-current="step"':''}><i>${k+1}</i><span>${esc(AN[x.atr]||'Teste')}</span></li>`).join('')}</ol>
      ${i===0&&L.texto?`<div class="soBrief">${esc(L.texto).replace(/\n/g,'<br>')}</div>`:''}
      ${hist?`<ol class="soHist">${hist}</ol>`:''}
      ${fim?`<div class="soFim"><b>Missão encerrada.</b><p>${R.etapas.filter(x=>x.r==='ok'||x.r==='critico').length} de ${E.length} etapas deram certo. O mestre vai ver o relatório e dar a recompensa.</p></div><button class="bt" data-fecha>Fechar</button>`
      :`<div class="soEtapa"><small>ETAPA ${i+1} DE ${E.length}</small><p>${esc(E[i].t||'').replace(/\n/g,'<br>')}</p>
        <p class="trv">Teste de ${esc(AN[E[i].atr]||'atributo')}: 1d20 +${bonusTreino(f,E[i].atr)} contra DT ${E[i].dt||12}.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="bt pri" id="soRola">Rolar</button><button class="bt" data-fecha>Parar e continuar depois</button></div></div>`}`;
    const b=$('#soRola',m);if(b)b.onclick=()=>{
      const e=E[i],bn=bonusTreino(f,e.atr),d=d20(),tot=d+bn,dt=+e.dt||12,r=resTeste(d,tot,dt);
      R.etapas.push({d,bn,tot,dt,r,em:Date.now()});
      if(R.etapas.length>=E.length){R.fim=Date.now();ganho(f,'missao',`${R.etapas.filter(x=>x.r==='ok'||x.r==='critico').length}/${E.length}`,'Missão solo: '+(L.nome||''))}
      salvar();if(cfg.som)sfx(r==='falha'||r==='desastre'?'erro':'ok');desenha();rFicha()};
    $$('[data-fecha]',m).forEach(x=>x.onclick=()=>m.remove());
  };
  desenha();
}

/* ----- mestre: liberar, ver resultados e dar recompensa ----- */
function abreTreinosMestre(){
  if(!ehMestre())return;
  const vivas=fichas.filter(f=>!f.morto&&!f.teste&&!f.npc);
  const solos=(typeof ARQ!=='undefined'?ARQ.itens:[]).filter(x=>x.pasta==='mis'&&(x.solo||[]).length);
  const m=modal('<div id="tmCorpo"></div>');m.firstElementChild.classList.add('larga');
  const desenha=()=>{
    const pend=vivas.filter(f=>esperaMestre(f).length);
    $('#tmCorpo',m).innerHTML=`<h2 style="font:400 26px var(--disp);margin:0 0 4px">TREINOS E MISSÕES SOLO</h2>
      <p class="trv">Nada disso aparece pros players até tu liberar. Marque as fichas e escolha o que liberar.</p>
      <div class="tmFichas">${vivas.map(f=>`<label class="tmF"><input type="checkbox" data-tmf="${esc(f.id)}"> <b>${esc(f.nome)}</b><small>${treinoPendente(f)?'treino liberado':''}${soloPendente(f)?(treinoPendente(f)?' · ':'')+'missão: '+esc(f.soloLib.nome):''}</small></label>`).join('')||'<p class="trv">Nenhuma ficha.</p>'}</div>
      <div class="tmAcoes">
        <div class="campo"><label for="tmNota">Recado do treino <small>(opcional)</small></label><input id="tmNota" placeholder="Semana de folga entre as missões"></div>
        <button class="bt pri" id="tmTreino">Liberar treino pros marcados</button>
        <div class="campo"><label for="tmSolo">Missão solo <small>(missões do Cofre com etapas)</small></label><select id="tmSolo">${solos.map(x=>`<option value="${esc(x.id)}">${esc(x.nome)} · ${x.solo.length} etapas</option>`).join('')||'<option value="">Nenhuma missão com etapas ainda</option>'}</select></div>
        <button class="bt" id="tmSoloVai"${solos.length?'':' disabled'}>Liberar missão pros marcados</button>
        <button class="bt mini" id="tmTira">Cancelar o que está liberado nos marcados</button>
      </div>
      <h3 style="margin:16px 0 6px">Esperando tua decisão (${pend.length})</h3>
      ${pend.map(f=>{const t=f.treinoRes&&!f.treinoRes.visto?f.treinoRes:null,s=f.soloRes?.fim&&!f.soloRes.visto?f.soloRes:null;
        return `<div class="tmPend">${t?`<div><b>${esc(f.nome)} · treino</b> ${esc(t.tipo==='atr'?AN[t.alvo]:t.alvo)} · ${t.d}+${t.bn}=${t.tot} · <strong class="r-${t.r}">${RES_TXT[t.r]}</strong>${t.nota?`<p>“${esc(t.nota)}”</p>`:''}
          <div class="tmPrem"><select data-tmp="${esc(f.id)}">${t.tipo==='jut'?`<option value="ma10"${t.r==='ok'?' selected':''}>+${treinoRende(f,10)}% maestria em ${esc(t.alvo)}</option><option value="ma20"${t.r==='critico'?' selected':''}>+${treinoRende(f,20)}% maestria em ${esc(t.alvo)}</option>`:''}
            <option value="pk1"${t.tipo!=='jut'&&t.r==='critico'?' selected':''}>+1 ponto de perk do mestre</option><option value="ryo">+500 ryō</option><option value="nada"${t.r==='falha'||t.r==='desastre'?' selected':''}>Sem recompensa (só registra)</option></select>
            <button class="bt mini pri" data-tmok="${esc(f.id)}">Aplicar</button></div></div>`:''}
          ${s?`<div><b>${esc(f.nome)} · missão solo: ${esc(s.nome||'')}</b> ${s.etapas.map(x=>`<span class="r-${x.r}">${RES_TXT[x.r]}</span>`).join(' · ')}
          <div class="tmPrem"><select data-tms="${esc(f.id)}"><option value="cheia">Recompensa cheia da missão${f.soloLib?.ryo?' ('+fmt(f.soloLib.ryo)+' ryō)':''}</option><option value="metade">Metade</option><option value="nada">Sem recompensa (só registra)</option></select>
            <button class="bt mini pri" data-tmsok="${esc(f.id)}">Aplicar</button></div></div>`:''}</div>`}).join('')||'<p class="trv">Nada pendente.</p>'}
      <div style="margin-top:12px"><button class="bt" data-fecha>Fechar</button></div>`;
    const marcados=()=>$$('[data-tmf]',m).filter(c=>c.checked).map(c=>fichas.find(f=>f.id===c.dataset.tmf)).filter(Boolean);
    $('#tmTreino',m).onclick=()=>{const q=marcados();if(!q.length)return toast('Marque as fichas.');const id='t'+Date.now().toString(36),nota=($('#tmNota',m).value||'').trim().slice(0,140);
      for(const f of q)f.treinoLib={id,em:Date.now(),...(nota?{nota}:{})};salvar();toast('Treino liberado pra '+q.length+' ficha'+(q.length>1?'s':''));desenha()};
    $('#tmSoloVai',m).onclick=()=>{const q=marcados();if(!q.length)return toast('Marque as fichas.');const x=solos.find(y=>y.id===$('#tmSolo',m).value);if(!x)return;
      const id='s'+Date.now().toString(36);
      for(const f of q)f.soloLib={id,nome:x.nome,rank:x.rank||'D',texto:x.texto||'',etapas:x.solo.map(e=>({t:e.t,atr:e.atr,dt:+e.dt||12,ok:e.ok||'',erro:e.erro||''})),ryo:+x.ryo||0,niveis:+x.niveis||0,itensRec:x.itensRec||'',cofre:x.id,em:Date.now()};
      salvar();toast('Missão liberada pra '+q.length+' ficha'+(q.length>1?'s':''));desenha()};
    $('#tmTira',m).onclick=()=>{const q=marcados();if(!q.length)return toast('Marque as fichas.');for(const f of q){delete f.treinoLib;delete f.soloLib}salvar();desenha()};
    $$('[data-tmok]',m).forEach(b=>b.onclick=()=>{const f=fichas.find(x=>x.id===b.dataset.tmok),t=f?.treinoRes;if(!t)return;const v=$(`[data-tmp="${CSS.escape(f.id)}"]`,m).value;
      if(v==='ma10'||v==='ma20'){const j=(f.jutsus||[]).find(j=>j.n===t.alvo);const mais=treinoRende(f,v==='ma10'?10:20);if(j){j.ma=(j.ma||0)+mais;ganho(f,'maestria','+'+mais+'%','Treino: '+t.alvo);maeReavalia(f)}}
      else if(v==='pk1'){f.pkExtra=(f.pkExtra||0)+1;ganho(f,'perk','+1','Treino')}
      else if(v==='ryo'){f.ryo=(f.ryo||0)+500;ganho(f,'ryo',500,'Treino')}
      t.visto=Date.now();t.premio=v;salvar();desenha()});
    $$('[data-tmsok]',m).forEach(b=>b.onclick=()=>{const f=fichas.find(x=>x.id===b.dataset.tmsok),s=f?.soloRes,L=f?.soloLib;if(!s)return;const v=$(`[data-tms="${CSS.escape(f.id)}"]`,m).value;
      if(v!=='nada'&&L){const fat=v==='metade'?.5:1,ryo=Math.round((L.ryo||0)*fat),niv=v==='cheia'?(L.niveis||0):0;
        if(ryo){f.ryo=(f.ryo||0)+ryo;ganho(f,'ryo',ryo,'Missão solo: '+L.nome)}
        if(niv){f.nivel=Math.min(100,(f.nivel||1)+niv);ganho(f,'nivel',niv,'Missão solo: '+L.nome)}
        if(v==='cheia'&&L.itensRec){f.inv=((f.inv||'').trim()+'\n'+L.itensRec).trim();ganho(f,'item',L.itensRec,'Missão solo: '+L.nome)}}
      s.visto=Date.now();s.premio=v;salvar();desenha()});
    $$('[data-fecha]',m).forEach(x=>x.onclick=()=>m.remove());
  };
  desenha();
}

/* editor das etapas no Cofre (missões) */
function soloEditorHTML(n){
  const E=(n.solo||[]).slice(0,6);while(E.length<1)E.push({t:'',atr:'agi',dt:12,ok:'',erro:''});
  return `<details class="soloEd"${(n.solo||[]).length?' open':''}><summary>Missão solo: etapas que o player rola sozinho (opcional)</summary>
    <p class="trv">Cada etapa é um teste. Deixe o texto vazio pra apagar a etapa. Libere no Painel → Treinos e missões solo.</p>
    <div id="soEtapas">${E.map((e,i)=>soloEtapaHTML(e,i)).join('')}</div>
    <button type="button" class="bt mini" id="soMais">+ Etapa</button></details>`;
}
const soloEtapaHTML=(e,i)=>`<fieldset class="soE" data-soe="${i}"><legend>Etapa ${i+1}</legend>
  <div class="campo"><label>O que acontece</label><textarea data-so="t" style="min-height:60px">${esc(e.t||'')}</textarea></div>
  <div class="campos"><div class="campo"><label>Teste de</label><select data-so="atr">${SOLO_ATR.map(([k,nm])=>`<option value="${k}"${e.atr===k?' selected':''}>${nm}</option>`).join('')}</select></div>
  <div class="campo"><label>DT</label><input data-so="dt" type="number" min="5" max="25" value="${+e.dt||12}"></div></div>
  <div class="campos"><div class="campo"><label>Se passar</label><input data-so="ok" value="${esc(e.ok||'')}"></div><div class="campo"><label>Se falhar</label><input data-so="erro" value="${esc(e.erro||'')}"></div></div></fieldset>`;
function ligaSoloEditor(m){
  const mais=$('#soMais',m);if(!mais)return;
  mais.onclick=()=>{const B=$('#soEtapas',m),n=B.children.length;if(n>=6)return toast('Até 6 etapas.');B.insertAdjacentHTML('beforeend',soloEtapaHTML({atr:'agi',dt:12},n))};
}
const leSoloEditor=m=>$$('.soE',m).map(fs=>{const g=k=>$(`[data-so="${k}"]`,fs)?.value||'';return {t:g('t').trim().slice(0,800),atr:g('atr'),dt:Math.max(5,Math.min(25,+g('dt')||12)),ok:g('ok').trim().slice(0,300),erro:g('erro').trim().slice(0,300)}}).filter(e=>e.t);
