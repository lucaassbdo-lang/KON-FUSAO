/* ---------- MAPA DO MUNDO v2: países clicáveis, vilas e ficha de cada país ----------
   A pintura (assets/mapa-mundo2.webp) e os contornos (mapa-regioes.js) saem do mesmo script,
   ferramentas/mapa_mundo.py. O mestre escreve notas por país (MAPA.notas), que todo mundo lê. */
const PAIS_INFO={
 fogo:{n:'País do Fogo',kj:'火',vk:'木',v:'Konohagakure',l:'Hiruzen Sarutobi, o Terceiro Hokage',t:'Florestas fechadas, rios e vilas de comércio. O maior dos cinco grandes e o mais rico.',c:'Uchiha, Hyuuga, Senju, Nara, Akimichi, Yamanaka, Aburame, Inuzuka, Sarutobi, Haruno',cor:'#ff7a3d'},
 vento:{n:'País do Vento',kj:'風',vk:'砂',v:'Sunagakure',l:'Rasa, o Quarto Kazekage',t:'Deserto quase todo. Pouca chuva, rotas de caravana e uma vila escondida atrás de paredões de pedra.',c:'Kazekage, Kaguya (sobreviventes)',cor:'#e8b765'},
 terra:{n:'País da Terra',kj:'土',vk:'岩',v:'Iwagakure',l:'Ōnoki, o Terceiro Tsuchikage',t:'Cordilheiras e vales de rocha. Vila dura, desconfiada de Konoha desde a última guerra.',c:'—',cor:'#b9a07c'},
 raio:{n:'País do Raio',kj:'雷',vk:'雲',v:'Kumogakure',l:'A, o Quarto Raikage',t:'Picos altos, neve e tempestades. Força militar enorme e fome de kekkei genkai.',c:'—',cor:'#c7b3ff'},
 agua:{n:'País da Água',kj:'水',vk:'霧',v:'Kirigakure',l:'Yagura, o Quarto Mizukage',t:'Arquipélago coberto de névoa. A Névoa Sangrenta ainda persegue quem tem kekkei genkai.',c:'Yuki, Hoshigaki',cor:'#7fd0e8'},
 chuva:{n:'País da Chuva',kj:'雨',vk:'雨',v:'Amegakure',l:'Hanzō da Salamandra (é o que se diz)',t:'Chove o ano inteiro. Pequeno, espremido entre três grandes e marcado por todas as guerras.',c:'—',cor:'#8fb0ad'},
 som:{n:'País do Som',kj:'音',vk:'音',v:'Otogakure',l:'ninguém sabe ao certo',t:'Antigo País dos Arrozais. Campos alagados e uma vila nova que ninguém viu ser fundada.',c:'—',cor:'#c9cf7a'},
 cachoeira:{n:'País da Cachoeira',kj:'滝',vk:'滝',v:'Takigakure',l:'Shibuki, líder da vila',t:'Vales úmidos e quedas d\'água que escondem a vila atrás da correnteza.',c:'—',cor:'#8fd39a'},
 grama:{n:'País da Grama',kj:'草',vk:'草',v:'Kusagakure',l:'conselho da vila',t:'Campos abertos e vilas pequenas. Fronteira que muda de dono conforme a guerra.',c:'—',cor:'#a9d77a'},
 fontes:{n:'País das Fontes Termais',kj:'湯',vk:'湯',v:'Yugakure',l:'vila que largou o caminho ninja',t:'Termas, turismo e uma vila que trocou a guerra pela paz e pelos hóspedes.',c:'—',cor:'#e3a3a3'},
 rios:{n:'País dos Rios',kj:'川',vk:'谷',v:'Tanigakure',l:'senhor feudal, sem kage',t:'Corredor de rios entre o Fogo e o Vento. Passagem de quem foge ou de quem caça.',c:'—',cor:'#8cc9b9'},
 ondas:{n:'País das Ondas',kj:'波',vk:'波',v:'sem vila ninja',l:'Gatō controla o porto',t:'Ilha pobre, presa pelo bloqueio do mar. Uma ponte em construção pode mudar tudo.',c:'—',cor:'#9cc6d8'},
};
let paisSel=null,mapaCamadas={nomes:true,vilas:true};
let mpCtl=null;
function mapaExtra(ctl){
  const {B,V,P,foca}=ctl;mpCtl=ctl;
  B.classList.remove('mpMundo','mpVilaModo');
  if(typeof VILA_MAPA!=='undefined'&&VILA_MAPA[mapaAt])return vilaExtra(ctl);
  if(mapaAt!=='mundo'||typeof MUNDO_REG==='undefined')return;
  B.classList.add('mpMundo');
  const M=ehMestre();
  MAPA.notas||={};
  const caminho=pts=>'M'+pts.map(p=>p[0]+' '+p[1]).join('L')+'Z';
  const regs=MUNDO_REG.map(r=>`<g class="mpReg${paisSel===r.id?' on':''}" data-pais="${r.id}" style="--c:${PAIS_INFO[r.id]?.cor||'#fff'}"><path d="${r.p.map(caminho).join('')}"/></g>`).join('');
  const centro=r=>{let x=0,y=0,n=0;const maior=r.p.reduce((a,b)=>b.length>a.length?b:a,[]);for(const q of maior){x+=q[0];y+=q[1];n++}return [x/n,y/n]};
  const lbl=MUNDO_REG.map(r=>{const i=PAIS_INFO[r.id];if(!i)return '';const [x,y]={agua:[88,37],ondas:[65,88.5],terra:[13,32],raio:[68,29],fogo:[53,65],vento:[19,79]}[r.id]||centro(r);
    return `<span class="mpNomePais${['fogo','vento','terra','raio','agua'].includes(r.id)?'':' peq'}" style="left:${x}%;top:${y}%">${esc(i.n.replace('País d','').replace(/^[oa]s? /,''))}</span>`}).join('');
  const vilas=MUNDO_REG.map(r=>{const i=PAIS_INFO[r.id];if(!i)return '';return `<button class="mpVila${['fogo','vento','terra','raio','agua'].includes(r.id)?' grande':''}" data-vila="${r.id}" style="left:${r.v[0]}%;top:${r.v[1]}%" aria-label="${esc(i.v)}"><i>${i.vk}</i><span>${esc(i.v)}</span></button>`}).join('');
  P.insertAdjacentHTML('afterbegin',`<svg class="mpRegioes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${regs}</svg>`);
  P.insertAdjacentHTML('beforeend',`<div class="mpRotulos${mapaCamadas.nomes?'':' some'}">${lbl}</div><div class="mpVilas${mapaCamadas.vilas?'':' some'}">${vilas}</div><div class="mpRosa" aria-hidden="true">N</div>`);
  /* camadas */
  const barra=$('.mpBarra',B);
  barra.insertAdjacentHTML('beforeend',`<span class="mpCamadas"><button class="bt${mapaCamadas.nomes?' on':''}" data-cam="nomes" aria-pressed="${mapaCamadas.nomes}">Nomes</button><button class="bt${mapaCamadas.vilas?' on':''}" data-cam="vilas" aria-pressed="${mapaCamadas.vilas}">Vilas</button></span>`);
  $$('[data-cam]',barra).forEach(b=>b.onclick=()=>{mapaCamadas[b.dataset.cam]=!mapaCamadas[b.dataset.cam];rMapa()});
  /* painel do país */
  const vista=$('#mpVista');
  const pinsDoPais=id=>{const r=MUNDO_REG.find(x=>x.id===id);if(!r)return [];return (MAPA.pins.mundo2||[]).filter(p=>r.p.some(poly=>dentro(p.x,p.y,poly)))};
  const painel=document.createElement('aside');painel.className='mpPais';painel.setAttribute('aria-live','polite');
  const desenha=()=>{
    const i=PAIS_INFO[paisSel];
    if(!i){painel.innerHTML=m7PaisesHTML();painel.classList.remove('aberto');painel.style.removeProperty('--c');$$('[data-mpl]',painel).forEach(b=>b.onclick=()=>escolhe(b.dataset.mpl));return}
    const pins=pinsDoPais(paisSel),nota=MAPA.notas[paisSel]||'';
    painel.classList.add('aberto');painel.style.setProperty('--c',i.cor);
    painel.innerHTML=`<button class="mpPaisFecha" aria-label="Fechar">✕</button><header><i>${i.kj}</i><div><small>PAÍS</small><h2>${esc(i.n)}</h2></div></header>
    <dl><div><dt>Vila</dt><dd><b class="vk">${i.vk}</b>${esc(i.v)}</dd></div><div><dt>Quem manda</dt><dd>${esc(i.l)}</dd></div><div><dt>Terreno</dt><dd>${esc(i.t)}</dd></div>${i.c!=='—'?`<div><dt>Clãs</dt><dd>${esc(i.c)}</dd></div>`:''}</dl>
    <section class="mpNota"><h3>Notas da mesa</h3>${nota?`<p>${esc(nota)}</p>`:`<p class="trv">${M?'Nada anotado ainda.':'O mestre ainda não escreveu nada aqui.'}</p>`}${M?`<button class="bt" id="mpNotaEd">${nota?'Editar nota':'Escrever nota'}</button>`:''}</section>
    ${VILA_DO_PAIS[paisSel]?`<button class="bt pri mpDesce" id="mpDesce">Descer até ${esc(i.v)} ↓</button>`:''}
    ${pins.length?`<section class="mpNota"><h3>Pontos marcados</h3><div class="mpPinLista">${pins.map((p,k)=>`<button class="bt" data-pfoco="${k}" style="--c:${PIN_T[p.t]?.[1]||'#fff'}"><i>${PIN_T[p.t]?.[2]||'•'}</i>${esc(p.n)}</button>`).join('')}</div></section>`:''}`;
    const dsc=$('#mpDesce',painel);if(dsc)dsc.onclick=()=>{const r=MUNDO_REG.find(x=>x.id===paisSel);mergulha(VILA_DO_PAIS[paisSel],r.v[0],r.v[1])};
    $('.mpPaisFecha',painel).onclick=()=>{paisSel=null;$$('.mpReg',P).forEach(g=>g.classList.remove('on'));desenha()};
    $$('[data-pfoco]',painel).forEach(b=>b.onclick=()=>{const p=pins[+b.dataset.pfoco];foca(p.x,p.y,2.6);verPin(p)});
    const ed=$('#mpNotaEd',painel);if(ed)ed.onclick=()=>{const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">NOTA · ${esc(i.n.toUpperCase())}</h2><div class="campo"><label for="mnT">O que a mesa sabe deste país</label><textarea id="mnT" style="min-height:160px">${esc(nota)}</textarea></div><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
      $('[data-ok]',m).onclick=()=>{const t=$('#mnT',m).value.trim();if(t)MAPA.notas[paisSel]=t;else delete MAPA.notas[paisSel];guarda(MAPA_KEY,MAPA);m.remove();sfx('ok');desenha()}};
  };
  vista.after(painel);desenha();
  const escolhe=id=>{if(pinModo)return;paisSel=paisSel===id?null:id;$$('.mpReg',P).forEach(g=>g.classList.toggle('on',g.dataset.pais===paisSel));toca('aba');desenha();if(paisSel&&matchMedia('(max-width:900px)').matches)painel.scrollIntoView({behavior:'smooth',block:'nearest'})};
  /* toque no país: só se não foi arrasto (o rMapa marca 'moveu' no próprio V) */
  let ini=null;
  V.addEventListener('pointerdown',e=>{ini={x:e.clientX,y:e.clientY}},true);
  V.addEventListener('click',e=>{
    if(pinModo||!ini||Math.hypot(e.clientX-ini.x,e.clientY-ini.y)>6||e.target.closest('.pin'))return;
    const v=e.target.closest('[data-vila]');if(v){escolhe(v.dataset.vila);return}
    const r=P.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
    if(mapaCamadas.vilas){const raio=2.6/Math.max(1,mapaZ.s)*1.6;const vg=MUNDO_REG.find(g=>VILA_DO_PAIS[g.id]&&Math.hypot((g.v[0]-x)*1.5,g.v[1]-y)<raio*1.5);if(vg){paisSel=vg.id;mergulha(VILA_DO_PAIS[vg.id],vg.v[0],vg.v[1]);return}}
    const achou=MUNDO_REG.find(g=>g.p.some(poly=>dentro(x,y,poly)));
    if(achou)escolhe(achou.id);
  });
  /* passar o mouse acende o país (só com mouse) */
  let ultHover=null,raf=0;
  V.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)return;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
    const r=P.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
    const achou=MUNDO_REG.find(g=>g.p.some(poly=>dentro(x,y,poly)))?.id||null;
    if(achou!==ultHover){ultHover=achou;$$('.mpReg',P).forEach(g=>g.classList.toggle('hover',g.dataset.pais===achou));V.style.cursor=achou?'pointer':''}})});
  V.addEventListener('pointerleave',()=>{ultHover=null;$$('.mpReg.hover',P).forEach(g=>g.classList.remove('hover'))});
}
function dentro(x,y,poly){let d=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))d=!d}return d}

/* ---------- plantas das vilas ---------- */
const VILA_DO_PAIS={fogo:'konoha',vento:'suna',agua:'kiri',raio:'kumo',terra:'iwa'};
const VILA_NOME={konoha:['Konohagakure','木ノ葉隠れの里','fogo'],suna:['Sunagakure','砂隠れの里','vento'],kiri:['Kirigakure','霧隠れの里','agua'],kumo:['Kumogakure','雲隠れの里','raio'],iwa:['Iwagakure','岩隠れの里','terra']};
let localSel=null,localBusca='';
function vilaExtra({B,V,P,foca}){
  const vila=VILA_MAPA[mapaAt],nm=VILA_NOME[mapaAt],M=ehMestre(),cor=PAIS_INFO[vila.pais]?.cor||'#ff7a3d';
  B.classList.add('mpVilaModo');B.style.setProperty('--c',cor);
  MAPA.notasLoc||={};
  const kN=id=>mapaAt+':'+id;
  {const h=horaVila();P.insertAdjacentHTML('beforeend',`<div class="mpHora h-${h}" aria-hidden="true">${h==='noite'?vila.l.map(l=>`<i style="left:${l[1]}%;top:${l[2]}%"></i>`).join(''):''}</div>`)}
  P.insertAdjacentHTML('beforeend',`<div class="mpLocais">${vila.l.map(l=>`<button class="mpLocal${localSel===l[0]?' on':''}${MAPA.notasLoc[kN(l[0])]?' nota':''}" data-local="${esc(l[0])}" style="left:${l[1]}%;top:${l[2]}%" aria-label="${esc(l[3])}"><span>${esc(l[3])}</span></button>`).join('')}</div>`);
  /* barra: voltar ao mundo */
  const barra=$('.mpBarra',B);
  barra.insertAdjacentHTML('afterbegin',`<button class="bt pri mpSobe" id="mpSobe">↑ Voltar ao mundo</button>${M?`<select id="mpHoraSel" aria-label="Hora na vila">${[['dia','Hora: dia'],['tarde','Fim de tarde'],['noite','Noite'],['relogio','Seguir o relógio']].map(([k,n])=>`<option value="${k}"${(!MAPA.hora||MAPA.hora==='auto'?'dia':MAPA.hora)===k?' selected':''}>${n}</option>`).join('')}</select>`:''}`);
  {const hs=$('#mpHoraSel',barra);if(hs)hs.onchange=()=>{MAPA.hora=hs.value;guarda(MAPA_KEY,MAPA);rMapa()}}
  $('#mpSobe',barra).onclick=()=>sobe();
  const painel=document.createElement('aside');painel.className='mpPais mpLocalInfo aberto';painel.style.setProperty('--c',cor);
  const lista=()=>vila.l.filter(l=>!localBusca||nomeLore(l[3]+' '+l[4]).includes(nomeLore(localBusca)));
  const desenha=()=>{
    const l=vila.l.find(x=>x[0]===localSel);
    const cab=`<header><i>${esc(nm[1].slice(0,1))}</i><div><small>VILA</small><h2>${esc(nm[0])}</h2></div></header>`;
    if(!l){painel.innerHTML=`${cab}<p class="mpPaisVazio">Toque num número da planta pra ver o lugar.</p><input class="busca" id="mlBusca" placeholder="Procurar lugar" value="${esc(localBusca)}"><div class="mlLista">${lista().map(x=>`<button class="mlItem" data-ml="${esc(x[0])}"><b>${esc(x[0].replace(/[ab]\d*$/,'').replace(/^a\d+$/,'◎')||'◎')}</b>${esc(x[3])}</button>`).join('')}</div>`;
      const bu=$('#mlBusca',painel);bu.oninput=()=>{localBusca=bu.value;const c=bu.selectionStart;desenha();const b2=$('#mlBusca',painel);b2.focus();b2.setSelectionRange(c,c)};
      $$('[data-ml]',painel).forEach(b=>b.onclick=()=>escolhe(b.dataset.ml,true));return}
    const nota=MAPA.notasLoc[kN(l[0])]||'',pins=(MAPA.pins[pinK()]||[]).filter(p=>Math.hypot(p.x-l[1],p.y-l[2])<6);
    painel.innerHTML=`<button class="mpPaisFecha" aria-label="Fechar">✕</button>${cab}
    <div class="mlTit"><b>${esc(/^\d/.test(l[0])?l[0].replace(/b$/,''):'◎')}</b><h3>${esc(l[3])}</h3></div><p class="mlDesc">${esc(l[4])}</p>
    <section class="mpNota"><h3>Notas da mesa</h3>${nota?`<p>${esc(nota)}</p>`:`<p class="trv">${M?'Nada anotado ainda.':'O mestre ainda não escreveu nada aqui.'}</p>`}${M?`<button class="bt" id="mlNotaEd">${nota?'Editar nota':'Escrever nota'}</button>`:''}</section>
    ${pins.length?`<section class="mpNota"><h3>Pontos marcados aqui</h3><div class="mpPinLista">${pins.map((p,k)=>`<button class="bt" data-pfoco="${k}" style="--c:${PIN_T[p.t]?.[1]||'#fff'}"><i>${PIN_T[p.t]?.[2]||'•'}</i>${esc(p.n)}</button>`).join('')}</div></section>`:''}
    ${typeof localExtraHTML==='function'?localExtraHTML(kN(l[0]),l):''}
    <button class="bt" id="mlVolta">← Todos os lugares</button>`;
    if(typeof localExtraBind==='function')localExtraBind(painel,kN(l[0]),desenha);
    $('.mpPaisFecha',painel).onclick=$('#mlVolta',painel).onclick=()=>{localSel=null;$$('.mpLocal',P).forEach(b=>b.classList.remove('on'));desenha()};
    $$('[data-pfoco]',painel).forEach(b=>b.onclick=()=>verPin(pins[+b.dataset.pfoco]));
    const ed=$('#mlNotaEd',painel);if(ed)ed.onclick=()=>{const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">NOTA · ${esc(l[3].toUpperCase())}</h2><div class="campo"><label for="mlT">O que a mesa sabe deste lugar</label><textarea id="mlT" style="min-height:160px">${esc(nota)}</textarea></div><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
      $('[data-ok]',m).onclick=()=>{const t=$('#mlT',m).value.trim();if(t)MAPA.notasLoc[kN(l[0])]=t;else delete MAPA.notasLoc[kN(l[0])];guarda(MAPA_KEY,MAPA);m.remove();sfx('ok');$$('.mpLocal',P).forEach(b=>b.classList.toggle('nota',!!MAPA.notasLoc[kN(b.dataset.local)]));desenha()}};
  };
  const escolhe=(id,voa)=>{localSel=id;$$('.mpLocal',P).forEach(b=>b.classList.toggle('on',b.dataset.local===id));toca('aba');desenha();
    const l=vila.l.find(x=>x[0]===id);if(voa&&l){P.classList.add('voa');foca(l[1],l[2],Math.max(mapaZ.s,2.2));setTimeout(()=>P.classList.remove('voa'),700)}
    if(matchMedia('(max-width:900px)').matches)painel.scrollIntoView({behavior:'smooth',block:'nearest'})};
  $('#mpVista').after(painel);desenha();
  /* o toque no número: o mapa captura o ponteiro, então acha o lugar pela distância */
  let ini=null;
  V.addEventListener('pointerdown',e=>{ini={x:e.clientX,y:e.clientY}},true);
  V.addEventListener('click',e=>{
    if(pinModo||!ini||Math.hypot(e.clientX-ini.x,e.clientY-ini.y)>6||e.target.closest('.pin'))return;
    const r=P.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
    let melhor=null,dm=1e9;for(const l of vila.l){const d=Math.hypot((l[1]-x)*r.width/100,(l[2]-y)*r.height/100);if(d<dm){dm=d;melhor=l}}
    if(melhor&&dm<Math.max(18,22*mapaZ.s))escolhe(melhor[0]);
  });
}
/* ---------- mergulho pelas nuvens ---------- */
let mergulhando=false;
function nuvens(V,modo){
  const N=document.createElement('div');N.className='mpNuvens '+modo;N.setAttribute('aria-hidden','true');
  let h='';for(let i=0;i<18;i++){const a=i/18*Math.PI*2+Math.random()*.4,r=10+Math.random()*34;
    h+=`<i style="--x:${50+Math.cos(a)*r}%;--y:${50+Math.sin(a)*r*.8}%;--w:${30+Math.random()*40}%;--d:${(Math.random()*.25).toFixed(2)}s;--dx:${Math.round(Math.cos(a)*60)}vw;--dy:${Math.round(Math.sin(a)*50)}vh"></i>`}
  N.innerHTML=h+'<b></b>';V.append(N);return N;
}
function cartaoVila(V,k){
  const nm=VILA_NOME[k];if(!nm)return;
  const c=document.createElement('div');c.className='mpCartao';c.innerHTML=`<small>${esc(nm[1])}</small><b>${esc(nm[0])}</b>`;V.append(c);setTimeout(()=>c.remove(),2600);
}
function mergulha(alvo,x,y){
  if(mergulhando||!mpCtl)return;
  const curto=!comEfeitos()||matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(curto){mapaAt=alvo;mapaZ={s:1,x:0,y:0};localSel=null;rMapa();return}
  mergulhando=true;sfx('gongo');
  const {V,P,foca}=mpCtl;
  P.classList.add('voa','mergulho');foca(x,y,4.5);
  nuvens(V,'entra');
  setTimeout(()=>{
    mapaAt=alvo;localSel=null;paisSel=VILA_NOME[alvo]?.[2]||paisSel;mapaZ={s:1,x:0,y:0};rMapa();
    const c=mpCtl;c.P.classList.remove('voa');c.foca(50,50,1.6);void c.P.offsetWidth;
    const n=nuvens(c.V,'sai');c.P.classList.add('voa','chega');
    requestAnimationFrame(()=>{c.foca(50,50,1);mapaZ={s:1,x:0,y:0}});
    cartaoVila(c.V,alvo);
    setTimeout(()=>{n.remove();c.P.classList.remove('voa','chega');mergulhando=false},1300);
  },1050);
}
function sobe(){
  if(mergulhando||!mpCtl)return;
  const vila=mapaAt,pais=VILA_NOME[vila]?.[2],reg=MUNDO_REG.find(r=>r.id===pais);
  const curto=!comEfeitos()||matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(curto||!reg){mapaAt='mundo';mapaZ={s:1,x:0,y:0};rMapa();return}
  mergulhando=true;
  const {V,P,foca}=mpCtl;
  P.classList.add('voa');foca(50,50,1.5);P.style.opacity='0';
  nuvens(V,'entra');
  setTimeout(()=>{
    mapaAt='mundo';paisSel=pais;rMapa();
    const c=mpCtl;c.P.classList.remove('voa');c.foca(reg.v[0],reg.v[1],4.5);void c.P.offsetWidth;
    const n=nuvens(c.V,'sai');c.P.classList.add('voa');
    requestAnimationFrame(()=>c.foca(reg.v[0],reg.v[1],1));
    setTimeout(()=>{n.remove();c.P.classList.remove('voa');mergulhando=false},1300);
  },900);
}
