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
function mapaExtra({B,V,P,foca}){
  if(mapaAt!=='mundo'||typeof MUNDO_REG==='undefined'){B.classList.remove('mpMundo');return}
  B.classList.add('mpMundo');
  const M=ehMestre();
  MAPA.notas||={};
  const caminho=pts=>'M'+pts.map(p=>p[0]+' '+p[1]).join('L')+'Z';
  const regs=MUNDO_REG.map(r=>`<g class="mpReg${paisSel===r.id?' on':''}" data-pais="${r.id}" style="--c:${PAIS_INFO[r.id]?.cor||'#fff'}"><path d="${r.p.map(caminho).join('')}"/></g>`).join('');
  const centro=r=>{let x=0,y=0,n=0;const maior=r.p.reduce((a,b)=>b.length>a.length?b:a,[]);for(const q of maior){x+=q[0];y+=q[1];n++}return [x/n,y/n]};
  const lbl=MUNDO_REG.map(r=>{const i=PAIS_INFO[r.id];if(!i)return '';const [x,y]=r.id==='agua'?[88,36]:r.id==='ondas'?[65,88]:centro(r);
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
    if(!i){painel.innerHTML=`<p class="mpPaisVazio"><b>Toque num país</b>pra ver a vila, quem governa e as notas da mesa.</p>`;painel.classList.remove('aberto');return}
    const pins=pinsDoPais(paisSel),nota=MAPA.notas[paisSel]||'';
    painel.classList.add('aberto');painel.style.setProperty('--c',i.cor);
    painel.innerHTML=`<button class="mpPaisFecha" aria-label="Fechar">✕</button><header><i>${i.kj}</i><div><small>PAÍS</small><h2>${esc(i.n)}</h2></div></header>
    <dl><div><dt>Vila</dt><dd><b class="vk">${i.vk}</b>${esc(i.v)}</dd></div><div><dt>Quem manda</dt><dd>${esc(i.l)}</dd></div><div><dt>Terreno</dt><dd>${esc(i.t)}</dd></div>${i.c!=='—'?`<div><dt>Clãs</dt><dd>${esc(i.c)}</dd></div>`:''}</dl>
    <section class="mpNota"><h3>Notas da mesa</h3>${nota?`<p>${esc(nota)}</p>`:`<p class="trv">${M?'Nada anotado ainda.':'O mestre ainda não escreveu nada aqui.'}</p>`}${M?`<button class="bt" id="mpNotaEd">${nota?'Editar nota':'Escrever nota'}</button>`:''}</section>
    ${pins.length?`<section class="mpNota"><h3>Pontos marcados</h3><div class="mpPinLista">${pins.map((p,k)=>`<button class="bt" data-pfoco="${k}" style="--c:${PIN_T[p.t]?.[1]||'#fff'}"><i>${PIN_T[p.t]?.[2]||'•'}</i>${esc(p.n)}</button>`).join('')}</div></section>`:''}`;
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
    if(!ini||Math.hypot(e.clientX-ini.x,e.clientY-ini.y)>6||e.target.closest('.pin'))return;
    const v=e.target.closest('[data-vila]');if(v){escolhe(v.dataset.vila);return}
    const r=P.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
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
