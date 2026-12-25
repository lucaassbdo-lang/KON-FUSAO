/* Recortes tipográficos e tira de iniciativa do Kon//Fusão. */
function recorta(texto){
  const palavras=texto.trim().split(/\s+/);
  if(palavras.length>3)return esc(texto);
  let i=0;
  return '<span class="recorte" role="img" aria-label="'+esc(texto)+'">'+palavras.map(palavra=>
    '<span class="recortePalavra" aria-hidden="true">'+Array.from(palavra).map(letra=>{
      const n=(letra.codePointAt(0)+i++)%9;
      return '<span class="recorteLetra r'+n%3+'" style="--giro:'+(n-4)+'deg">'+esc(letra)+'</span>';
    }).join('')+'</span>'
  ).join(' ')+'</span>';
}
const seloShuriken='<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 0l5 14 15 6-14 5-6 15-5-14L0 20l14-5z"/><circle cx="20" cy="20" r="3.4" fill="var(--z-papel)"/></svg>';
const seloImpacto='<svg viewBox="0 0 90 35" preserveAspectRatio="none" aria-hidden="true"><path d="M1 17l14-5-3-8 16 4 7-7 10 5 17-5 4 8 20-3-5 9 8 8-18 2-4 9-15-5-12 5-7-6-16 4 2-8z" fill="none" stroke="currentColor"/></svg>';

function retratoTurno(c,ativo,local,prox){
  const f=fichas.find(f=>f.id===c.fichaId);
  const foto=aparViva(c)||aparImg(f,'arena');
  const percentual=Math.max(0,Math.min(100,Math.round(c.vida/Math.max(1,c.st?.vidaMax||100)*100)))||0;
  const condicoes=(c.cond||[]).map(x=>x.n);
  const rotulo=[c.nome,'Vida '+percentual+'%',c.caido?'Caído':'',ativo?'Da vez':'',local?'Sua vez':'',...condicoes].filter(Boolean).join(', ');
  return `<li data-turno-id="${esc(c.id)}" class="turnoFicha ${c.lado==='a'?'aliado':'inimigo'}${ativo?' atual':''}${prox?' prox':''}${local?' local':''}${c.caido?' caido':''}">
    <button type="button" class="turnoRetrato" aria-label="${esc(rotulo)}"${ativo?' aria-current="step"':''}>
      <span class="turnoFoto">${foto?`<img src="${esc(foto)}" alt="">`:esc(c.kanji||f?.est?.kanji||'忍')}</span>
      <span class="turnoRotulo"><span class="turnoNome">${esc(c.nome)}</span>
      ${ativo?`<span class="turnoVez">${local?'Sua vez':'Agora'}</span>`:''}${prox?'<span class="turnoVez prox">Próx</span>':''}
      ${c.caido?'<span class="turnoCaido" aria-hidden="true">×</span>':''}
      ${condicoes.length?`<span class="turnoCond" title="${esc(condicoes.join(', '))}">◆ ${condicoes.length}</span>`:''}
      <span class="turnoVida" aria-hidden="true" style="--vida:${percentual}%"></span></span>
    </button></li>`;
}

function atualizaOrdemAtaque(host, anterior, foco){
  let tira=$('.ordemAtaque',host);
  if(!tira){
    tira=document.createElement('aside');
    tira.className='ordemAtaque';
    tira.setAttribute('aria-label','Ordem de ataque');
    tira.innerHTML='<button class="ordemRodada" type="button" title="Voltar ao início da fila"></button><ol></ol>';
    tira.firstElementChild.onclick=()=>tira.querySelector('ol').scrollTo({top:0,left:0,behavior:comEfeitos()?'smooth':'auto'});
    host.prepend(tira);
  }
  const ativo=MOTOR.daVez(AR),ids=AR.ordem||[];
  const fila=[...ids.slice(AR.vez),...ids.slice(0,AR.vez)].map(id=>MOTOR.achar(AR,id)).filter(c=>c&&vePlayer(c)&&(!c.oculto||ehMestre()||podeMexer(c)));
  const lista=$('ol',tira), virada=tira.dataset.luta===AR.id&&tira.dataset.rodada!==String(AR.rodada);
  const mudou=tira.dataset.luta===AR.id&&tira.dataset.ativo!==(ativo?.id||'');
  tira.firstElementChild.innerHTML='<small>Rodada</small><b>'+AR.rodada+'</b>'+(virada?'<span aria-hidden="true"> ↶</span>':'');
  tira.firstElementChild.setAttribute('aria-label','Rodada '+AR.rodada+', voltar ao início da fila');
  const proxC=fila.find(c=>c!==ativo&&!c.caido);
  lista.innerHTML=fila.map(c=>retratoTurno(c,c===ativo,c===ativo&&!ehMestre()&&podeAgir(c),c===proxC)).join('');
  if(mudou||virada){lista.scrollTop=0;lista.scrollLeft=0}
  for(const li of lista.children){
    const id=li.dataset.turnoId,bt=li.firstElementChild;
    bt.onclick=()=>arMesa.focaPeca(id);
    if(id===foco)bt.focus({preventScroll:true});
    const de=anterior.get(id);
    if(!de||!mudou||!comEfeitos())continue;
    const dx=de[0]-li.offsetLeft,dy=de[1]-li.offsetTop;
    if(dx||dy)li.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.7,.3,1)'});
  }
  if(mudou||tira.dataset.luta!==AR.id){
    const visivel=fila.includes(ativo);
    $('#ordemAnuncio').textContent=ativo?(visivel?'Vez de '+ativo.nome:'Turno em andamento'):'Luta não iniciada';
  }
  tira.dataset.luta=AR.id;
  tira.dataset.ativo=ativo?.id||'';
  tira.dataset.rodada=AR.rodada;
}

function preparaZine(){
  $('.logoTexto').classList.add('nzLogo');
  $('.logoTexto').innerHTML=`<svg class="nzRisco" viewBox="0 0 640 220" aria-hidden="true" preserveAspectRatio="none"><ellipse cx="320" cy="112" rx="300" ry="78" transform="rotate(-7 320 112)" stroke-dasharray="1500 200" stroke-dashoffset="120"/><ellipse cx="330" cy="118" rx="288" ry="66" transform="rotate(-7 320 112)" class="f" stroke-dasharray="900 900" stroke-dashoffset="-500"/></svg><span class="nzTit" data-t="KON//FUSÃO">KON//FUSÃO</span><span class="nzSub" data-t="O início de tudo">O início de tudo</span>`;
  for(const h of $$('.cena:not(#ficha) > .topo h1')){
    if(h.id!=='nomeCampo'){h.classList.add('nzH1');h.dataset.t=h.textContent.trim()}
  }
  $('#zineGuia').onclick=abreGuiaZine;
  const menu=$('#titulo .menu');
  for(const item of $$('.mItem',menu)){
    const texto=[...item.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
    if(!texto)continue;
    const rotulo=document.createElement('span');
    rotulo.className='zineItemRotulo';
    rotulo.innerHTML=recorta(texto.textContent.trim());
    texto.replaceWith(rotulo);
  }
  menu.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    const itens=$$('.mItem',menu).filter(el=>el.getClientRects().length);
    if(!itens.length)return;
    const atual=itens.indexOf(document.activeElement),passo=e.key==='ArrowDown'?1:-1;
    itens[(atual+passo+itens.length)%itens.length].focus();
    e.preventDefault();
  });
  const calmo=$('#cfZineCalmo');
  calmo.checked=!!cfg.zineCalmo;
  calmo.onchange=()=>{cfg.zineCalmo=calmo.checked;salvaCfg();aplicaMovimento()};
}
function abreGuiaZine(){
  if(!ehMestre())return;
  const amostras=[
    {id:'local',nome:'Mensageiro',lado:'a',vida:90,kanji:'伝'},
    {id:'aliado',nome:'Vigia',lado:'a',vida:78,kanji:'見'},
    {id:'oponente',nome:'Batedor',lado:'i',vida:53,kanji:'先',cond:[{n:'Exausto'}]},
    {id:'caido',nome:'Sentinela',lado:'i',vida:0,kanji:'守',caido:true},
  ].map(c=>({...c,st:{vidaMax:100}}));
  const m=modal(`<h2>${recorta('Zine Shinobi')}</h2><div class="zineAmostras"><span class="zTinta">Tinta</span><span class="zPapel">Papel</span><span class="zCarimbo">Carimbo</span><span class="zOuro">Ouro</span></div>
  <section class="bloco"><h3>Tipografia e controles</h3><p>${recorta('Dossiê Shinobi')}</p><p>Texto corrido e campos usam tipografia contínua.</p>
  <button class="bt pri" type="button">Primário</button> <button class="bt" type="button">Secundário</button> <button class="bt red" type="button">Perigo</button></section>
  <section class="bloco"><h3>Selos e balões</h3><div class="zineAmostras"><span class="seloEstado">Caído</span><span class="seloEstado">Aprovado</span><span class="seloEstado">Pendente</span><strong class="zineNumero">20</strong></div></section>
  <section class="bloco"><h3>Ordem de ataque</h3><div class="ordemAtaque ordemAmostra"><ol>${amostras.map((c,i)=>retratoTurno(c,i===0,i===0)).join('')}</ol></div></section>
  <button class="bt" data-fecha>Fechar</button>`);
  for(const b of $$('.turnoRetrato',m))b.disabled=true;
}
preparaZine();
