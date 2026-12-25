/* ===================== menus v6 =====================
   Um sistema só de navegação e peças gerais: tira de selos (PC), barra de baixo (celular), roda de selos,
   painel Mais, toasts com tipo, kfConfirma/kfPergunta, carregando, abas com teclado, janela com fechar no topo.
   Item de mestre nem entra no HTML quando quem olha é player. */
const M6_PC=matchMedia('(min-width:901px) and (min-height:560px)');
const m6Arcos=()=>{try{return ehMestre()&&Object.keys(arcos()).length>0}catch(e){return false}};
/* a mesma trava do menu principal decide se a Arena aparece */
const m6TemArena=()=>{const b=$('#titulo [data-ir="arena"]');return !!b&&!b.hidden};
function m6MinhaFicha(){
  const eu=EU(),vivas=fichas.filter(f=>!f.teste&&!f.npc),L=ehMestre()?vivas:vivas.filter(f=>eu&&f.dono===eu.id);
  return L.find(f=>f.id===cfg.ultimo)||[...L].sort((a,b)=>(b.em||0)-(a.em||0))[0]||null;
}
function m6AbreDado(rolar){
  const P=$('#dadoP');if(!P)return;P.hidden=false;
  if(rolar){$('[data-dl="20"]',P)?.click();$('#dadoQ',P).value=1;$('#dadoB',P).value=0;
    /* na arena a rolagem vai pra mesa inteira: abre pronto e a pessoa confirma */
    if(atual!=='arena')$('#dadoVai',P).click()}
  $('#dadoVai',P).focus({preventScroll:true});
}
const M6={
  titulo:{kj:'混',n:'Início',d:'Volta pra tela de título',ir:'titulo'},
  fichas:{kj:'忍',n:'Ninjas',d:'As fichas da mesa, por time',ir:'fichas'},
  novo:{kj:'新',n:'Novo ninja',d:'Cria uma ficha com o Examinador',ir:'novo'},
  arena:{kj:'闘',n:'Arena',d:'A luta que está aberta agora',ir:'arena',se:m6TemArena},
  mapa:{kj:'図',n:'Mapa',d:'O mundo e onde a mesa está',ir:'mapa'},
  compendio:{kj:'書',n:'Guia',d:'Clãs, classes, jutsus e regras',ir:'compendio'},
  cronica:{kj:'録',n:'Crônica',d:'Sessões, arquivos e pedidos',ir:'cronica'},
  jornal:{kj:'報',n:'Jornal',d:'Notícias do mundo ninja',ir:'jornal'},
  rede:{kj:'話',n:'Rede',d:'Conversas, fotos e boatos',ir:'rede'},
  loja:{kj:'商',n:'Loja',d:'Armas, livros e pergaminhos',f:()=>abreLoja()},
  cofre:{kj:'蔵',n:'Cofre',d:'Lore, missões e inimigos',mestre:1,f:()=>{crAba='arq';arqBusca='';arqPasta='lore';ir('cronica',false,'menu')}},
  painel:{kj:'師',n:'Painel',d:'Grupo, pedidos, encontros e notas',mestre:1,f:()=>abrePainelMestre()},
  arco:{kj:'巻',n:'Arco',d:'O roteiro da missão aberto do lado',mestre:1,se:m6Arcos,f:()=>{const g=$('#guiaArco');g&&!g.hidden?fechaGuiaArco():abreGuiaArco()}},
  nota:{kj:'記',n:'Nota rápida',d:'Anota no Lore sem sair da tela',mestre:1,se:()=>!!marcaLore(),f:()=>notaRapidaLore()},
  conta:{kj:'名',n:'Conta',d:'Login e donos das fichas',ir:'conta'},
  config:{kj:'設',n:'Ajustes',d:'Som, paleta, fonte e backup',ir:'config'},
  creditos:{kj:'終',n:'Créditos',d:'Quem fez a mesa',ir:'creditos'},
  buscar:{kj:'探',n:'Buscar',d:'Ficha, jutsu, tela ou nota (Ctrl+K)',f:()=>buscaGlobalLore()},
  avisos:{kj:'告',n:'Avisos',d:'O que mudou na mesa',conta:1,f:()=>abreQuadro()},
  d20:{kj:'賽',n:'Rolar d20',d:'Um d20 na hora. Na arena, abre pra confirmar',f:()=>m6AbreDado(true)},
  dado:{kj:'骰',n:'Dados',d:'d4 a d100, com bônus (D)',f:()=>m6AbreDado(false)},
  minha:{kj:'札',n:'Minha ficha',d:'Abre o seu ninja direto',f:()=>{const f=m6MinhaFicha();f?abreNinja(f.id):ir('fichas')}},
  mesa:{kj:'場',n:'Mesa',d:'A arena aberta ou o mapa',f:()=>ir(m6TemArena()&&(AR||!ehMestre())?'arena':'mapa')},
  selos:{kj:'印',n:'Selos',d:'Ações rápidas (Q)'},
  mais:{kj:'他',n:'Mais',d:'Todas as telas'}
};
const m6Pode=k=>{const x=M6[k];return !!x&&(!x.mestre||ehMestre())&&(!x.se||x.se())};
/* sair da criação no meio pergunta antes, igual ao Cancelar */
async function m6Vai(k){
  const x=M6[k];if(!x||!m6Pode(k))return;
  const troca=x.ir||['cofre','minha','mesa'].includes(k);
  if(troca&&atual==='novo'&&k!=='novo'&&rasc&&passo>0){
    if(!await kfConfirma('Largar essa ficha? O que você preencheu até aqui se perde.',{ok:'Largar',nao:'Continuar criando'}))return;
    rasc=null}
  if(x.ir){if(x.ir!==atual)ir(x.ir,false,'aba')}else x.f?.();
}

/* ---------- navegação ---------- */
const m6Nav=document.createElement('nav');m6Nav.id='m6Nav';m6Nav.setAttribute('aria-label','Telas do site');m6Nav.hidden=true;
document.body.insertBefore(m6Nav,$('#ordemAnuncio'));
const m6Bt=(k,cl='')=>{const x=M6[k];return `<button type="button" class="m6It ${cl}" data-m6="${k}" title="${esc(x.d)}"${k==='selos'||k==='mais'?' aria-haspopup="dialog"':''}><i aria-hidden="true">${x.kj}</i><span>${x.n}</span>${x.conta?'<b class="sinoN" hidden></b>':''}</button>`};
let m6Ass='';
function m6Pinta(){
  const pc=M6_PC.matches,on=!!atual&&atual!=='titulo'&&$('#portao').hidden,luta=m6TemArena()&&(!!AR||!ehMestre());
  document.documentElement.classList.toggle('m6On',on);m6Nav.hidden=!on;
  const tira=['fichas','arena','mapa','compendio','cronica','jornal','rede','loja'].filter(m6Pode),mst=['painel','cofre','arco'].filter(m6Pode);
  const barra=['fichas',luta?'arena':'mapa','selos','avisos','mais'];
  const ass=[pc,ehMestre(),tira,mst,barra].join('|');
  if(ass!==m6Ass){
    const foco=m6Nav.contains(document.activeElement)&&document.activeElement.dataset.m6;m6Ass=ass;
    m6Nav.className=pc?'m6Tira':'m6Barra';
    m6Nav.innerHTML=pc?`${m6Bt('titulo','m6Marca')}<div class="m6Meio">${tira.map(k=>m6Bt(k)).join('')}${mst.length?`<div class="m6Mestre" role="group" aria-label="Só do mestre"><small>Mestre</small>${mst.map(k=>m6Bt(k)).join('')}</div>`:''}</div><div class="m6Pe">${m6Bt('avisos')}${m6Bt('selos','m6Selo')}${m6Bt('mais')}</div>`
      :barra.map(k=>m6Bt(k,k==='selos'?'m6Selo':'')).join('')+(ehMestre()?'<em class="m6Tag">mestre</em>':'');
    if(foco)$(`[data-m6="${foco}"]`,m6Nav)?.focus();
    atualizaSinos();
  }
  const aqui=atual==='ficha'?'fichas':atual;
  let achou=false;
  for(const b of $$('.m6It',m6Nav)){const eh=b.dataset.m6===aqui;achou=achou||eh;eh?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
    b.classList.toggle('viva',b.dataset.m6==='arena'&&luta)}
  $('[data-m6="mais"]',m6Nav)?.classList.toggle('dentro',!achou);
}
m6Nav.addEventListener('click',e=>{const b=e.target.closest('[data-m6]');if(!b)return;const k=b.dataset.m6;
  if(k==='selos'){if(!m6Arrasto.pulou)m6AbreRoda();m6Arrasto.pulou=false}else if(k==='mais')m6AbreMais();else m6Vai(k)});
m6Nav.addEventListener('keydown',e=>{
  const p={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!p)return;
  const L=$$('.m6It',m6Nav),i=L.indexOf(document.activeElement);if(i<0)return;e.preventDefault();L[(i+p+L.length)%L.length].focus()});
M6_PC.addEventListener('change',()=>{m6FechaRoda();m6Pinta()});
{const mo=new MutationObserver(()=>{m6Pinta();setTimeout(m6Arruma,60)});$$('.cena').forEach(c=>mo.observe(c,{attributes:true,attributeFilter:['hidden']}));
  const a=$('#titulo [data-ir="arena"]');if(a)mo.observe(a,{attributes:true,attributeFilter:['hidden']})}
{const mm=marcaMestre;marcaMestre=function(){const r=mm.apply(this,arguments);m6Pinta();return r}}
setInterval(m6Pinta,2500);
/* aviso de conexão: o texto continua vindo do estadoSync que já existia */
{const s=$('[data-estado-sync]',acoesMesa);
  const muda=()=>{const v=s.hidden?'':s.textContent;m6Nav.dataset.sync=v;m6Nav.classList.toggle('m6Alerta',v==='Sem conexão'||v==='Revisar fila')};
  if(s){new MutationObserver(muda).observe(s,{attributes:true,childList:true,characterData:true,subtree:true});muda()}
  addEventListener('offline',()=>toast('Sem conexão. O que você mudar fica neste aparelho e sobe quando voltar.','aviso'))}

/* ---------- painel Mais: lista vertical com descrição ---------- */
function m6AbreMais(){
  const G=[['Mesa',['arena','mapa','rede','jornal','loja']],['Registro',['fichas','minha','novo','compendio','cronica']],['Mestre',['painel','cofre','arco','sagas','nota']],['Sistema',['buscar','dado','conta','config','creditos','titulo']]];
  const aqui=atual==='ficha'?'fichas':atual,s=m6Nav.dataset.sync;
  const m=modal(`<h2>Pra onde agora?</h2>${s?`<p class="m6Sync">${esc(s)}</p>`:''}<div class="m6Lista">${G.map(([t,L])=>{L=L.filter(m6Pode);return L.length?`<section><h3>${t}</h3>${L.map(k=>{const x=M6[k];return `<button type="button" class="m6Op" data-m6v="${k}"${k===aqui?' aria-current="page"':''}><i aria-hidden="true">${x.kj}</i><span><b>${x.n}</b><small>${esc(x.d)}</small></span></button>`}).join('')}</section>`:''}).join('')}</div>`);
  m.classList.add('m6Mais');
  const L=$$('.m6Op',m);
  m.addEventListener('click',e=>{const b=e.target.closest('[data-m6v]');if(b){m.remove();m6Vai(b.dataset.m6v)}});
  m.addEventListener('keydown',e=>{const p={ArrowDown:1,ArrowUp:-1}[e.key];
    if(p||e.key==='Home'||e.key==='End'){e.preventDefault();const i=L.indexOf(document.activeElement);(e.key==='Home'?L[0]:e.key==='End'?L.at(-1):i<0?L[0]:L[(i+p+L.length)%L.length]).focus()}});
  (L.find(b=>b.hasAttribute('aria-current'))||L[0]).focus({preventScroll:true});
}

/* ---------- roda de selos ---------- */
const m6Arrasto={id:null,pulou:false};
let m6Volta=null;
const m6ItensRoda=()=>(ehMestre()?['d20','dado','buscar','mesa','avisos',m6Arcos()?'arco':'minha','painel']:['d20','dado','buscar','minha','mesa','avisos','loja']).filter(m6Pode);
function m6FechaRoda(semFoco){const R=$('#m6Roda');if(!R)return;R.remove();$('[data-m6="selos"]',m6Nav)?.setAttribute('aria-expanded','false');if(!semFoco&&m6Volta?.isConnected)m6Volta.focus({preventScroll:true});m6Volta=null}
function m6Mira(R,b){$$('.m6Rd',R).forEach(x=>x.classList.toggle('mira',x===b));const x=b&&M6[b.dataset.m6r];$('.m6Miolo b',R).textContent=x?x.n:'Selos';$('.m6Miolo small',R).textContent=x?x.d:'Toque num selo'}
function m6AbreRoda(porArrasto){
  if($('#m6Roda')||m6Nav.hidden)return;
  const pc=M6_PC.matches,L=m6ItensRoda(),r=pc?132:Math.min(150,innerWidth/2-42),bt=$('[data-m6="selos"]',m6Nav).getBoundingClientRect();
  /* sempre no mesmo lugar, perto do selo: a mão decora a direção */
  const cx=pc?bt.right+r+64:innerWidth/2,cy=pc?innerHeight-r-64:bt.top-44;
  const R=document.createElement('div');R.id='m6Roda';R.className=pc?'cheia':'leque';R.style.cssText=`--cx:${cx}px;--cy:${cy}px;--r:${r}px`;
  R.innerHTML=`<div class="m6Disco" role="dialog" aria-modal="true" aria-label="Ações rápidas">${L.map((k,i)=>{
    const a=pc?-Math.PI/2+i/L.length*Math.PI*2:Math.PI+(L.length>1?i/(L.length-1):.5)*Math.PI,x=M6[k];
    return `<button type="button" class="m6Rd${k==='d20'?' pri':''}" data-m6r="${k}" aria-label="${esc(x.n)}" style="--x:${(Math.cos(a)*r).toFixed(1)}px;--y:${(Math.sin(a)*r).toFixed(1)}px;--i:${i}"><i aria-hidden="true">${x.kj}</i><span aria-hidden="true">${x.n==='Minha ficha'?'Ficha':x.n==='Rolar d20'?'d20':x.n}</span></button>`}).join('')}
    <p class="m6Miolo" aria-live="polite"><b></b><small></small></p></div>`;
  m6Volta=document.activeElement;document.body.append(R);$('[data-m6="selos"]',m6Nav).setAttribute('aria-expanded','true');toca('aba');
  const B=$$('.m6Rd',R);m6Mira(R,null);
  const vai=b=>{const k=b.dataset.m6r;m6FechaRoda(true);m6Vai(k)};
  R.escolhe=vai;
  R.addEventListener('click',e=>{const b=e.target.closest('.m6Rd');b?vai(b):m6FechaRoda()});
  R.addEventListener('focusin',e=>{if(e.target.matches('.m6Rd'))m6Mira(R,e.target)});
  R.addEventListener('pointerover',e=>{const b=e.target.closest('.m6Rd');if(b&&e.pointerType==='mouse')m6Mira(R,b)});
  if(!porArrasto)B[0].focus({preventScroll:true});
}
/* teclado da roda e do dado, antes dos atalhos da tela */
document.addEventListener('keydown',e=>{
  const R=$('#m6Roda');
  if(R){
    const B=$$('.m6Rd',R),i=B.indexOf(document.activeElement),p={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]||(e.key==='Tab'?(e.shiftKey?-1:1):0);
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Enter'||e.key===' ')return e.stopPropagation();
    e.preventDefault();e.stopImmediatePropagation();
    if(e.key==='Escape'||e.key==='q'||e.key==='Q')m6FechaRoda();
    else if(p)B[(i+p+B.length)%B.length].focus();
    else if(/^[1-9]$/.test(e.key)&&B[+e.key-1])R.escolhe(B[+e.key-1]);
    return;
  }
  const P=$('#dadoP');
  if(e.key==='Escape'&&P&&!P.hidden&&P.getClientRects().length&&!$('.modal')){e.preventDefault();e.stopImmediatePropagation();P.hidden=true;return}
  if((e.key==='q'||e.key==='Q')&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest?.('input,textarea,select,[contenteditable]')&&!$('.modal,.cena-play,.mxCena,#tuto,#leitura')&&!m6Nav.hidden&&m6Nav.getClientRects().length){e.preventDefault();m6AbreRoda()}
},true);
/* segurar o selo e arrastar até a ação: soltou, fez */
m6Nav.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-m6="selos"]');if(!b||e.button)return;
  Object.assign(m6Arrasto,{id:e.pointerId,x:e.clientX,y:e.clientY,abriu:false,pulou:false});b.setPointerCapture(e.pointerId)});
const m6Perto=(R,e)=>{let q=null,d0=62;for(const b of $$('.m6Rd',R)){const r=b.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);if(d<d0){d0=d;q=b}}return q};
m6Nav.addEventListener('pointermove',e=>{if(m6Arrasto.id!==e.pointerId)return;
  if(!m6Arrasto.abriu&&Math.hypot(e.clientX-m6Arrasto.x,e.clientY-m6Arrasto.y)>18){m6Arrasto.abriu=true;m6AbreRoda(true)}
  const R=$('#m6Roda');if(R&&m6Arrasto.abriu)m6Mira(R,m6Perto(R,e))});
for(const t of ['pointerup','pointercancel'])m6Nav.addEventListener(t,e=>{if(m6Arrasto.id!==e.pointerId)return;m6Arrasto.id=null;if(!m6Arrasto.abriu)return;
  m6Arrasto.pulou=true;setTimeout(()=>{m6Arrasto.pulou=false},60);
  const R=$('#m6Roda'),b=R&&t==='pointerup'&&m6Perto(R,e);if(b)R.escolhe(b);else if(R)$('.m6Rd',R).focus({preventScroll:true})});

/* ---------- troca de tela: um corte curto com o kanji do destino ---------- */
{const i0=ir;ir=function(nome){m6FechaRoda(true);const c=$('#cortina');if(c)c.dataset.kj=M6[nome==='ficha'?'minha':nome==='mesa'?'mapa':nome]?.kj||'忍';const r=i0.apply(this,arguments);return r}}

/* ---------- toasts com tipo ---------- */
const M6_TOAST={ok:'済',erro:'禁',ganho:'得',aviso:'注',mestre:'師'};
function tipoToast(t){
  t=String(t);
  if(/^(não (deu|foi|salvou)|sem (conex|espaço|chakra|aç|nuvem)|servidor|as duas senhas|.*\binválid|.*está carregando|.*grande demais|arena com alterações)/i.test(t))return 'erro';
  if(/^modo mestre|liberad[ao]s?\b/i.test(t)&&!/^(nenhum|nada|o mestre ainda|o combatente ainda|só )/i.test(t))return 'mestre';
  if(/^\+\s?\d|^recompensa aplicada|experiência.*subiu|^saiu!|etapa desbloqueada|na bolsa de/i.test(t))return 'ganho';
  if(/^(escolh|escrev|dê |dá |digit|coloqu|marqu|inform|abra|crie|precis|aguard|só |sem |selecione|inclua|termine|role |gire |entre |peça|travad|pontos travados|esse |essa |esta |este |nenhum|nada |já |você está|o turno|a luta|o teste|a arena mudou|a ficha|a missão não|deixe|até \d|mesas precisam|as ações|chakra insuf|a senha|a porta|a cena)/i.test(t)&&!/(copiad|salv[ao]|foi pra|agora é)/i.test(t))return 'aviso';
  return 'ok';
}
const m6Tempo=t=>Math.min(9000,Math.max(2200,1300+String(t).length*52));
function m6Mostra(e,tipo,ms){
  e.dataset.tipo=M6_TOAST[tipo]?tipo:'ok';e.dataset.kj=M6_TOAST[tipo]||M6_TOAST.ok;
  e.setAttribute('aria-live',tipo==='erro'?'assertive':'polite');
  e.classList.remove('on');void e.offsetWidth;e.classList.add('on');
  clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms);
}
/* toast(msg) continua igual; o segundo argumento escolhe o tipo quando o texto não basta */
toast=function(t,tipo,ms){const e=$('#toast');e.textContent=t;m6Mostra(e,tipo||tipoToast(t),ms||m6Tempo(t))};
{const av=avisoAcao;avisoAcao=function(txt,rot,fn,ms){av.apply(this,arguments);m6Mostra($('#toast'),tipoToast(txt),ms||8000)}}

/* ---------- confirmação e pergunta do próprio site ----------
   Assíncronas: if(!await kfConfirma('Apagar a sessão?'))return;   const n=await kfPergunta('Nome da ficha','Ryuu'); (null se cancelar) */
function m6Dialogo(msg,o,campo){
  return new Promise(res=>{
    const txt=String(msg??'').trim(),q=txt.match(/^[^?\n]{3,70}\?/),tit=o.titulo||(q?q[0]:campo?txt:'Tem certeza?'),resto=o.titulo?txt:q?txt.slice(q[0].length).trim():campo?'':txt;
    const verbo=/^([A-ZÀ-Ú][a-zà-ú]+[aei]r)\b/.exec(txt)?.[1],ok=o.ok||verbo||'Confirmar';
    const perigo=o.perigo??/^(apagar|arrancar|jogar fora|tirar|remover|largar|zerar|excluir)/i.test(txt);
    const m=modal(`<div class="m6Perg"><i aria-hidden="true">${esc(o.kanji||(campo?'記':perigo?'断':'問'))}</i><div><h2>${esc(tit)}</h2>${resto?`<p>${esc(resto).replace(/\n+/g,'<br>')}</p>`:''}${campo?`<input class="m6Campo" maxlength="${o.max||200}" aria-label="${esc(tit)}">`:''}</div></div><div class="m6Resp"><button type="button" class="bt" data-m6nao>${esc(o.nao||'Cancelar')}</button><button type="button" class="bt ${perigo?'red':'pri'}" data-m6ok>${esc(ok)}</button></div>`);
    m.classList.add('m6Conf');m.firstElementChild.setAttribute('role','alertdialog');
    const I=$('.m6Campo',m);let feito=false;
    const fim=v=>{if(feito)return;feito=true;mo.disconnect();res(v)};
    /* Esc, toque fora ou troca de tela = cancelar */
    const mo=new MutationObserver(()=>{if(!m.isConnected)fim(campo?null:false)});mo.observe(document.body,{childList:true});
    const sim=()=>{const v=campo?I.value:true;fim(v);m.remove()};
    $('[data-m6ok]',m).onclick=sim;$('[data-m6nao]',m).onclick=()=>{fim(campo?null:false);m.remove()};
    if(I){I.value=o.valor??'';I.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();sim()}};I.focus();I.select()}
    else $(perigo?'[data-m6nao]':'[data-m6ok]',m).focus({preventScroll:true});
  });
}
function kfConfirma(msg,o={}){return m6Dialogo(msg,o,false)}
function kfPergunta(msg,valor='',o={}){return m6Dialogo(msg,{ok:'Confirmar',perigo:false,...o,valor},true)}

/* ---------- carregando ---------- */
const carregaHTML=(txt='Carregando',kj='印')=>`<div class="m6Carrega" role="status"><i aria-hidden="true">${esc(kj)}</i><span>${esc(txt)}</span></div>`;

/* ---------- janela: fechar sempre à vista e folha que acompanha o dedo ---------- */
{const md=modal;modal=function(){
  const m=md.apply(this,arguments),c=m.firstElementChild,alca=$('.alcaPainel',c);
  const x=document.createElement('button');x.type='button';x.className='m6X';x.setAttribute('aria-label','Fechar janela');x.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg>';
  x.onclick=e=>{e.stopPropagation();m.remove()};alca?alca.after(x):c.prepend(x);
  if(alca){let y0=null;alca.addEventListener('pointerdown',e=>{y0=e.clientY});
    alca.addEventListener('pointermove',e=>{if(y0!==null&&comEfeitos()){c.style.transition='none';c.style.translate=`0 ${Math.max(0,e.clientY-y0)}px`}});
    for(const t of ['pointerup','pointercancel'])alca.addEventListener(t,()=>{y0=null;c.style.transition='';c.style.translate=''})}
  m6Arruma(m);return m}}

/* ---------- abas com teclado e leitor de tela; trilho do controle deslizante ---------- */
const M6_ABAS='#compAbas,#mpAbas,#crTabs,.crAbas,.cena:not(#ficha) .aTabs,.gaAbas';
const m6Risca=r=>{const a=+r.min||0,b=+(r.max||100);r.style.setProperty('--m6v',Math.max(0,Math.min(100,(r.value-a)/(b-a||1)*100))+'%')};
function m6Arruma(raiz){
  const R=raiz instanceof Element?raiz:document;
  for(const T of $$(M6_ABAS,R)){T.setAttribute('role','tablist');let foco=null;
    const L=[...T.querySelectorAll(':scope>button')];
    for(const b of L){const on=b.classList.contains('on');b.setAttribute('role','tab');b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;if(on)foco=b}
    if(!foco&&L[0])L[0].tabIndex=0;
    if(foco&&T.scrollWidth>T.clientWidth+4)T.scrollLeft=foco.offsetLeft-T.offsetLeft-(T.clientWidth-foco.offsetWidth)/2}
  $$('input[type=range]',R).forEach(m6Risca);
}
for(const s of ['#compAbas','#mpAbas','#crTabs']){const T=$(s);if(T)new MutationObserver(()=>m6Arruma(T.parentElement)).observe(T,{childList:true})}
document.addEventListener('input',e=>{if(e.target.matches?.('input[type=range]'))m6Risca(e.target)});
document.addEventListener('keydown',e=>{
  const p={ArrowRight:1,ArrowLeft:-1}[e.key];if(!p)return;const T=e.target.closest?.(M6_ABAS);if(!T||!e.target.matches('button'))return;
  const L=[...T.querySelectorAll(':scope>button')],n=L[(L.indexOf(e.target)+p+L.length)%L.length];if(!n)return;e.preventDefault();
  /* a tela redesenha as abas no clique: acha a mesma aba de novo pelo lugar */
  const i=L.indexOf(n),id=T.id;n.click();setTimeout(()=>{const D=id?document.getElementById(id):T;D?.querySelectorAll(':scope>button')[i]?.focus()},30)});
/* menu Mais (details): setas andam na lista */
document.addEventListener('keydown',e=>{
  const p={ArrowDown:1,ArrowUp:-1}[e.key];if(!p)return;const D=e.target.closest?.('details.grupoAcoes');if(!D||e.target.matches('input,select,textarea'))return;
  if(!D.open){if(p<0)return;D.open=true}e.preventDefault();
  const L=$$('.grupoAcoesLista :is(button,a,input,label.bt)',D).filter(b=>b.getClientRects().length&&!b.disabled),i=L.indexOf(document.activeElement);
  L[(i+p+L.length)%L.length]?.focus()});
{const a=TOURS?.titulo?.at(-1);if(a?.[1]==='Atalhos')a[2]='Fora daqui, a tira do lado (ou a barra de baixo, no celular) leva pra qualquer tela. O selo 印 abre as ações rápidas: dado, busca, sua ficha. No teclado, Q abre os selos, D o dado e Esc volta uma tela. Boa sorte, ninja.'}
m6Arruma();m6Pinta();
