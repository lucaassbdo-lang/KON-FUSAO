
/* =====================================================================
   EXTRA 3: mapa, arquivos da mesa, pedidos e ganhos, narrador da
   criação, compêndio em cartas e nuvem do Netlify
   ===================================================================== */

/* ---------- armazenamento local simples ---------- */
const guarda=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));nuvemSobe(k,v)}catch(e){toast('Sem espaço neste navegador: use imagens menores.')}};
const pega=(k,pad)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v??pad}catch(e){return pad}};

/* ---------- MAPA ---------- */
const MAPAS=[['mundo','Mundo ninja','assets/mapa-mundo2.webp'],['konoha','Konoha','assets/vila-konoha.webp'],['suna','Suna','assets/vila-suna.webp'],['kiri','Kiri','assets/vila-kiri.webp'],['kumo','Kumo','assets/vila-kumo.webp'],['iwa','Iwa','assets/vila-iwa.webp']];
const PIN_T={mesa:['A mesa está aqui','#ff6a13','忍'],missao:['Missão','#4cc3ff','任'],perigo:['Perigo','#d7263d','危'],nota:['Nota','#efe5cf','記'],npc:['Pessoa','#6fe0a0','人']};
const MAPA_KEY='konfusao.mapa';
let MAPA=pega(MAPA_KEY,null);
if(!MAPA)MAPA={pins:{mundo2:[{id:'p1',x:47.9,y:53.8,t:'mesa',n:'Konoha',d:'A história começa aqui.'}],konoha:[{id:'p2',x:17.6,y:51.7,t:'missao',n:'Academia Ninja',d:'Onde os genin recebem as missões.'}],suna:[]}};
/* o mundo ganhou mapa novo em dez/2026: os pontos dele ficam em 'mundo2' (os antigos seguem guardados em 'mundo') */
/* as plantas de Konoha e Suna também são novas: os pontos delas ficam em 'konoha2' e 'suna2' */
const pinK=()=>mapaAt==='mundo'?'mundo2':(mapaAt==='konoha'||mapaAt==='suna')?mapaAt+'2':mapaAt;
if(MAPA&&MAPA.pins&&!MAPA.pins.konoha2)MAPA.pins.konoha2=[{id:'p2',x:46.35,y:61.5,t:'missao',n:'Academia Ninja',d:'Onde os genin recebem as missões.'}];
if(MAPA&&MAPA.pins&&!MAPA.pins.mundo2)MAPA.pins.mundo2=[{id:'p1',x:47.9,y:53.8,t:'mesa',n:'Konoha',d:'A história começa aqui.'}];
let mapaAt='mundo',mapaZ={s:1,x:0,y:0},pinModo=false;
function rMapa(){
  const B=$('#mpCorpo'),M=ehMestre(),m=MAPAS.find(x=>x[0]===mapaAt),pins=MAPA.pins[pinK()]||[];
  $('#mpAbas').innerHTML=MAPAS.map(x=>`<button class="aba${x[0]===mapaAt?' on':''}" data-mp="${x[0]}">${x[1]}</button>`).join('');
  B.innerHTML=`<div class="mpBarra">${M?`<button class="bt${pinModo?' pri':''}" id="mpPin">${pinModo?'Toque no mapa pra marcar':'+ Marcar ponto'}</button>`:''}<button class="bt" id="mpMais" aria-label="Aproximar">＋</button><button class="bt" id="mpMenos" aria-label="Afastar">－</button><button class="bt" id="mpCentro">Centralizar</button>
  <span class="mpLeg">${Object.entries(PIN_T).map(([k,v])=>`<span><i style="--c:${v[1]}">${v[2]}</i>${v[0]}</span>`).join('')}</span></div>
  <div class="mpVista${pinModo?' marcando':''}" id="mpVista"><div class="mpPlano" id="mpPlano"><img src="${m[2]}" alt="Mapa: ${esc(m[1])}" draggable="false" id="mpImg">
  <div class="mpPins"></div></div></div>`;
  $$('[data-mp]').forEach(b=>b.onclick=()=>{mapaAt=b.dataset.mp;mapaZ={s:1,x:0,y:0};pinModo=false;toca('aba');rMapa()});
  const V=$('#mpVista'),P=$('#mpPlano');
  const pinos=$('.mpPins',P);
  let ultimoZoom=-1;
  const pintaPinos=()=>{
    if(ultimoZoom===mapaZ.s)return;
    ultimoZoom=mapaZ.s;
    const largura=P.clientWidth*mapaZ.s,altura=P.clientHeight*mapaZ.s,grupos=[];
    for(const pin of pins){
      const grupo=grupos.find(([p])=>Math.hypot((pin.x-p.x)*largura/100,(pin.y-p.y)*altura/100)<43);
      if(grupo)grupo.push(pin);else grupos.push([pin]);
    }
    pinos.innerHTML=grupos.map((grupo,i)=>{
      const [p]=grupo, cor=grupo.length>1?'#efe5cf':PIN_T[p.t]?.[1]||'#efe5cf';
      const nome=grupo.length>1?grupo.length+' pontos':p.n;
      return `<button class="pin p-${esc(p.t)}" data-pin="${i}" style="left:${Number(p.x)}%;top:${Number(p.y)}%;--c:${cor}" aria-label="${esc(nome)}"><i>${grupo.length===1?esc(PIN_T[p.t]?.[2]||'忍'):grupo.length}</i><span>${esc(nome)}</span></button>`;
    }).join('');
    $$('[data-pin]',pinos).forEach((b,i)=>b.onclick=e=>{
      e.stopPropagation();
      if(moveu)return;
      const grupo=grupos[i];
      if(grupo.length===1){verPin(grupo[0]);return}
      const m=modal('<h2>Pontos próximos</h2><div class="lista">'+grupo.map((pin,j)=>`<button class="bt" data-ponto="${j}">${esc(pin.n)}</button>`).join('')+'</div><button class="bt" data-fecha>Fechar</button>');
      $$('[data-ponto]',m).forEach(bt=>bt.onclick=()=>{m.remove();verPin(grupo[Number(bt.dataset.ponto)])});
    });
  };
  const aplica=()=>{
    P.style.transform=`translate(${mapaZ.x}px,${mapaZ.y}px) scale(${mapaZ.s})`;
    P.style.setProperty('--z',mapaZ.s);P.classList.toggle('perto',mapaZ.s>1.6);
    pintaPinos();
  };
  $('#mpImg').addEventListener('load',()=>{ultimoZoom=-1;pintaPinos()});
  const zoom=(f,cx,cy)=>{const r=V.getBoundingClientRect();cx??=r.width/2;cy??=r.height/2;const s=Math.max(1,Math.min(5,mapaZ.s*f)),k=s/mapaZ.s;mapaZ.x=cx-(cx-mapaZ.x)*k;mapaZ.y=cy-(cy-mapaZ.y)*k;mapaZ.s=s;limita();aplica()};
  const limita=()=>{const r=V.getBoundingClientRect(),w=r.width*mapaZ.s,h=P.offsetHeight*mapaZ.s;mapaZ.x=Math.min(0,Math.max(r.width-w,mapaZ.x));mapaZ.y=Math.min(0,Math.max(Math.min(0,r.height-h),mapaZ.y))};
  V.onwheel=e=>{e.preventDefault();const r=V.getBoundingClientRect();zoom(e.deltaY<0?1.15:1/1.15,e.clientX-r.left,e.clientY-r.top)};
  $('#mpMais').onclick=()=>zoom(1.3);$('#mpMenos').onclick=()=>zoom(1/1.3);$('#mpCentro').onclick=()=>{mapaZ={s:1,x:0,y:0};aplica()};
  const pts=new Map();let arr=null,pinch=null,moveu=false;
  V.onpointerdown=e=>{if(e.target.closest('.pin')){moveu=false;return}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});V.setPointerCapture(e.pointerId);moveu=false;if(pts.size===1)arr={x:e.clientX-mapaZ.x,y:e.clientY-mapaZ.y,sx:e.clientX,sy:e.clientY};if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)}}};
  V.onpointermove=e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2&&pinch){const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y),r=V.getBoundingClientRect();zoom(d/pinch.d,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);pinch.d=d;moveu=true;return}
    if(arr){if(Math.hypot(e.clientX-arr.sx,e.clientY-arr.sy)>5)moveu=true;mapaZ.x=e.clientX-arr.x;mapaZ.y=e.clientY-arr.y;limita();aplica()}};
  V.onpointerup=V.onpointercancel=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(!pts.size){arr=null;
    if(e.type!=='pointercancel'&&!moveu&&ehMestre()&&pinModo&&!e.target.closest('.pin')){const r=$('#mpImg').getBoundingClientRect();const x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;if(x>=0&&x<=100&&y>=0&&y<=100)editaPin(null,x,y)}}};
  aplica();
  const bp=$('#mpPin');if(bp)bp.onclick=()=>{pinModo=!pinModo;rMapa()};
  if(typeof mapaExtra==='function')mapaExtra({B,V,P,zoom,aplica,foca:(x,y,s)=>{const r=V.getBoundingClientRect();mapaZ.s=s;mapaZ.x=r.width/2-x/100*P.clientWidth*s;mapaZ.y=r.height/2-y/100*P.offsetHeight*s;limita();aplica()}});
}
function verPin(p){const t=PIN_T[p.t]||['Ponto','#fff','•'];const m=modal(`<h2 style="font:400 28px var(--disp);margin:0 0 4px">${esc(p.n)}</h2><p class="tag" style="--c:${t[1]}">${t[0]}</p><p style="white-space:pre-wrap">${esc(p.d||'')}</p><div style="display:flex;gap:8px;margin-top:10px">${ehMestre()?'<button class="bt" id="pEd">Editar</button>':''}<button class="bt" data-fecha>Fechar</button></div>`);const e=$('#pEd',m);if(e)e.onclick=()=>{m.remove();editaPin(p)}}
function editaPin(p,x,y){
  if(!ehMestre())return;
  const n=p||{id:'p'+Date.now().toString(36),x,y,t:'nota',n:'',d:''};
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">${p?'EDITAR':'NOVO'} PONTO</h2><div class="campos"><div class="campo"><label for="pN">Nome</label><input id="pN" value="${esc(n.n)}"></div><div class="campo"><label for="pT">Tipo</label><select id="pT">${Object.entries(PIN_T).map(([k,v])=>`<option value="${k}"${k===n.t?' selected':''}>${v[0]}</option>`).join('')}</select></div></div><div class="campo"><label for="pD">Descrição</label><textarea id="pD">${esc(n.d)}</textarea></div>
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" data-ok>Salvar</button>${p?'<button class="bt red" id="pDel">Apagar</button>':''}<button class="bt" data-fecha>Cancelar</button></div>`);
  $('#pN',m).focus();
  $('[data-ok]',m).onclick=()=>{n.n=$('#pN',m).value.trim()||'Ponto';n.t=$('#pT',m).value;n.d=$('#pD',m).value;MAPA.pins[pinK()]||=[];
    if(n.t==='mesa')for(const k in MAPA.pins)MAPA.pins[k]=MAPA.pins[k].filter(q=>q.t!=='mesa'||q===n);if(!p)MAPA.pins[pinK()].push(n);guarda(MAPA_KEY,MAPA);m.remove();pinModo=false;sfx('ok');rMapa()};
  const d=$('#pDel',m);if(d)d.onclick=()=>{MAPA.pins[pinK()]=MAPA.pins[pinK()].filter(q=>q!==p);guarda(MAPA_KEY,MAPA);m.remove();rMapa()};
}

/* ---------- ARQUIVOS DA MESA (dentro da Crônica) ---------- */
const ARQ_KEY='konfusao.arquivos';
const PASTAS=[['ind','Indivíduos','quem a jornada conheceu','#4cc3ff','人'],['ini','Inimigos','quem é perigoso, e o quanto','#d7263d','敵'],['tec','Técnicas vistas','jutsus que a mesa já viu','#ffcf3a','術'],['not','Notas','anotações da mesa','#9ad06a','記'],['loc','Locais','lugares e cenários','#b58cff','場'],['ite','Itens','relíquias e recompensas','#ff9a3c','物'],['mis','Missões','o que a mesa fez e vai fazer','#ffb02e','任'],['meu','Meu caderno','só neste aparelho, só seu','#e8e0cf','私']];
const CAD_KEY='konfusao.caderno';let CAD=pega(CAD_KEY,null);if(!CAD||!Array.isArray(CAD.itens))CAD={itens:[]};
/* revelação: escondido (players não veem), só o nome (nome, imagem, rank) ou completo (tudo menos o segredo) */
const VER_ARQ=[['oculto','Escondido','os players não veem'],['nome','Só o nome','nome, imagem e rank'],['tudo','Completo','tudo menos o segredo']];
const verDe=x=>x.ver||(x.oculto?'oculto':'tudo');
function publicoArq(x){if(!x||x.pasta==='meu')return null;const v=verDe(x);if(v==='oculto')return null;const {segredo,oculto,rec,ver,...r}=x;
  return v==='nome'?{id:r.id,pasta:r.pasta,nome:r.nome,img:r.img,rank:r.rank,tags:r.tags,texto:'',ver:'nome'}:{...r,ver:'tudo'}}
const filtraArq=v=>({itens:v.itens.map(publicoArq).filter(Boolean)});
const arqFonte=()=>arqPasta==='meu'?CAD.itens:ehMestre()?ARQ.itens:filtraArq(ARQ).itens;
function cacheArq(){try{localStorage.setItem(ARQ_KEY,JSON.stringify(filtraArq(ARQ)))}catch(e){toast('Sem espaço: use imagens menores.')}}
const arqToken=()=>{try{return ehMestre()?(localStorage.getItem('konfusao.mestreTk')||''):''}catch(e){return ''}};
const arqHeaders=t=>{const h=t?{authorization:'Bearer '+t}:{};
  /* a nuvem só manda pro player o que é da mesa dele: ela precisa saber quem pergunta */
  if(!t)try{const p=perfilMesa();if(p.perfil&&p.prova){h['x-mesa-perfil']=p.perfil;h['x-mesa-prova']=p.prova}}catch(e){}
  return h};
/* fichas que a nuvem escondeu (outra mesa) saem deste aparelho, menos as minhas */
function tiraOcultas(L){if(!Array.isArray(L)||!L.length||ehMestre())return;const me=EU()?.id;const antes=fichas.length;fichas=fichas.filter(f=>!L.includes(f.id)||me&&f.dono===me);if(fichas.length!==antes)salvar()}
/* mesas (tags invisíveis): nomes guardados no aparelho do mestre */
const mesasNomes=()=>cfg.mesasNomes||{'1':'Mesa 1','2':'Mesa 2'};
const mesaOps=v=>`<option value="">Todas as mesas</option>${Object.entries(mesasNomes()).map(([k,n])=>`<option value="${esc(k)}"${k===(v||'')?' selected':''}>${esc(n)}</option>`).join('')}`;
let arqSessao=null,arqEnvio=false,arqMestre=false,arqCarregando=false;
const editaCofre=()=>ehMestre()&&!arqCarregando&&(!nuvemOn||(arqMestre&&arqSessao===arqToken()));
async function atualizaCofre(){
  if(!nuvemOn)return;
  const t=arqToken();
  const r=await fetch('/api/dados?k=arquivos',{headers:arqHeaders(t)});
  if(!r.ok)throw new Error('Cofre indisponível');
  const d=await r.json();
  if(t!==arqToken())return;
  if(aplicaOutra('arquivos',d.v)||!NUV.pend.arquivos)NUV.revs.arquivos=d.rev;
  arqSessao=t;arqMestre=d.mestre;
  if(atual==='cronica'&&crAba==='arq'&&!digitando())rCronica();
}
const salvaArq=()=>{if(arqPasta==='meu'){try{localStorage.setItem(CAD_KEY,JSON.stringify(CAD))}catch(e){toast('Sem espaço: use imagens menores.')}}else if(nuvemOn){cacheArq();nuvemSobe(ARQ_KEY,ARQ)}else guarda(ARQ_KEY,ARQ)};
let ARQ=pega(ARQ_KEY,null);
if(!ARQ||!Array.isArray(ARQ.itens))ARQ={itens:[{id:'i1',pasta:'ind',nome:'Examinador da Academia',img:'',tags:'Konoha · chunin',texto:'Aplica o exame de formatura. Fala pouco, anota tudo.',segredo:''},{id:'i2',pasta:'ini',nome:'O Mascarado',img:'assets/silhueta.webp',tags:'??? · rank S',texto:'Visto na noite da Kyuubi. Ninguém sabe o rosto.',segredo:'Ligado aos olhos azuis. Não revelar antes do arco 3.',rank:'S',nv:90,estilo:'nin',rec:0}]};
let crAba='linha',arqPasta='ind',arqBusca='';
const ARQ_FILTRO={tags:new Set(),todas:false,ord:''};
try{Object.defineProperty(window,'__ARQ',{get(){return ARQ},configurable:true})}catch(e){} /* gancho pros testes */
function rArquivos(B){
  const secaoAtiva = ['lore','meu'].includes(arqPasta) ? arqPasta : 'ind';
  B.innerHTML = `<nav class="loreNav" aria-label="Seções do Cofre">${[['lore','Notas ligadas'],['ind','Arquivos'],['meu','Meu caderno']].map(([id,nome]) =>
    `<button type="button" class="bt${secaoAtiva === id ? ' on' : ''}" data-secao-cofre="${id}" aria-pressed="${secaoAtiva === id}">${nome}</button>`).join('')}
    </nav><div data-cofre-conteudo></div>`;
  const painel = B;
  for (const secao of $$('[data-secao-cofre]', B)) secao.onclick = () => {
    arqPasta = secao.dataset.secaoCofre;
    arqBusca = '';
    rArquivos(painel);
  };
  B = $('[data-cofre-conteudo]', B);
  if (arqPasta === 'lore') return rLore(B);
  const M=editaCofre()||arqPasta==='meu',P=PASTAS.find(p=>p[0]===arqPasta);
  const tx=x=>semAcento([x.nome,x.tags,x.texto,x.ficha?.vila,x.ficha?.cla&&CLA(x.ficha.cla)?.n,x.ficha?.patente,x.rank].join(' '));
  const tagsDe=x=>String(x.tags||'').split(/[,·;]/).map(t=>t.trim()).filter(Boolean);const temTag=(x,t)=>tagsDe(x).some(y=>semAcento(y)===semAcento(t));
  const daPasta=arqFonte().filter(x=>arqPasta==='meu'||x.pasta===arqPasta);
  const conta={},forma={};for(const x of daPasta)for(const t of new Set(tagsDe(x).map(t=>{const k=semAcento(t);if(!forma[k]||forma[k][0]!==forma[k][0].toUpperCase())forma[k]=t[0].toUpperCase()+t.slice(1);return forma[k]})))conta[t]=(conta[t]||0)+1;
  const tagsTop=Object.entries(conta).filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,18);
  for(const t of ARQ_FILTRO.tags)if(!tagsTop.some(([k])=>k===t))tagsTop.push([t,conta[t]||0]);
  const busca=semAcento(arqBusca);
  let L=(ARQ_FILTRO.todas&&busca&&arqPasta!=='meu'?arqFonte().filter(x=>x.pasta!=='meu'):daPasta).filter(x=>(!busca||tx(x).includes(busca))&&[...ARQ_FILTRO.tags].every(t=>temTag(x,t)));
  if(ARQ_FILTRO.ord==='nome')L=[...L].sort((a,b)=>a.nome.localeCompare(b.nome));
  else if(ARQ_FILTRO.ord==='nivel')L=[...L].sort((a,b)=>(+(b.ficha?.nivel||b.nv)||0)-(+(a.ficha?.nivel||a.nv)||0));
  B.innerHTML=`<div class="axPastas">${PASTAS.filter(p=>p[0]!=='meu'&&arqPasta!=='meu').map(p=>`<button class="axPasta${p[0]===arqPasta?' on':''}" data-ap="${p[0]}" style="--c:${p[3]}"><i>${p[4]}</i><b>${p[1]}</b><small>${p[2]} · ${p[0]==='meu'?CAD.itens.length:(ehMestre()?ARQ:filtraArq(ARQ)).itens.filter(x=>x.pasta===p[0]).length}</small></button>`).join('')}</div>
  <div class="axBarra"><input class="busca" id="axBusca" placeholder="${ARQ_FILTRO.todas?'Buscar em todo o Cofre':'Buscar em '+esc(P[1])} (nome, vila, clã, tag)" value="${esc(arqBusca)}">${arqPasta!=='meu'?`<label class="aChk axTodas"><input type="checkbox" id="axTodas"${ARQ_FILTRO.todas?' checked':''}> Todas as pastas</label>`:''}<select id="axOrd" aria-label="Ordenar"><option value="">Ordem de criação</option><option value="nome"${ARQ_FILTRO.ord==='nome'?' selected':''}>Nome (A–Z)</option><option value="nivel"${ARQ_FILTRO.ord==='nivel'?' selected':''}>Nível (maior primeiro)</option></select>${M?`<button class="bt pri" id="axNovo">+ ${{tec:'Técnica',ini:'Inimigo',not:'Nota',loc:'Local',ite:'Item',mis:'Missão',meu:'Anotação'}[P[0]]||'Pessoa'}</button>${['ini','ind'].includes(P[0])?'<button class="bt" id="axCria">Criador rápido</button>':''}`:''}</div>
  ${tagsTop.length?`<div class="axTags" aria-label="Filtrar por tag">${tagsTop.map(([t,n])=>`<button type="button" class="bt mini${ARQ_FILTRO.tags.has(t)?' on':''}" data-axt="${esc(t)}" aria-pressed="${ARQ_FILTRO.tags.has(t)}">${esc(t)} <small>${n}</small></button>`).join('')}${ARQ_FILTRO.tags.size?'<button type="button" class="bt mini" id="axTagLimpa">Limpar filtro</button>':''}</div>`:''}
  ${busca||ARQ_FILTRO.tags.size?`<p class="trv axConta">${L.length} resultado${L.length===1?'':'s'}${ARQ_FILTRO.todas&&busca?' em todas as pastas':''}</p>`:''}
  <div class="axGrade">${L.map(x=>{const P=PASTAS.find(p=>p[0]===x.pasta)||PASTAS.find(p=>p[0]===arqPasta);return `<button class="axFicha" data-ax="${esc(x.id)}" style="--c:${P[3]}">${x.img?`<img src="${esc(x.img)}" alt="">`:`<span class="kj">${P[4]}</span>`}${M&&verDe(x)!=='tudo'&&x.pasta!=='meu'?`<small>${verDe(x)==='oculto'?'Escondido':'Só o nome'}</small>`:''}${x.pasta==='mis'&&x.st?`<small class="axSt st-${esc(x.st)}">${esc((MIS_ST.find(z=>z[0]===x.st)||['',''])[1])}</small>`:''}${x.rank?`<span class="rk">${esc(x.rank)}</span>`:''}<b>${esc(x.nome)}</b><small>${esc(x.tags||'')}</small>${x.ficha?.nivel?`<small class="axNv">nv ${x.ficha.nivel}</small>`:''}</button>`}).join('')||(busca||ARQ_FILTRO.tags.size?vazioHTML('探','Nada com esse filtro','Tira uma tag ou muda a busca.'):vazioHTML('蔵','Pasta vazia',editaCofre()?'Use “+ Novo” pra guardar o primeiro.':'O mestre ainda não guardou nada aqui.'))}</div>`;
  $$('[data-axt]').forEach(b=>b.onclick=()=>{const t=b.dataset.axt;ARQ_FILTRO.tags.has(t)?ARQ_FILTRO.tags.delete(t):ARQ_FILTRO.tags.add(t);toca('aba');rCronica()});
  {const l=$('#axTagLimpa');if(l)l.onclick=()=>{ARQ_FILTRO.tags.clear();rCronica()}}
  {const t=$('#axTodas');if(t)t.onchange=()=>{ARQ_FILTRO.todas=t.checked;rCronica()}}
  {const o=$('#axOrd');if(o)o.onchange=()=>{ARQ_FILTRO.ord=o.value;rCronica()}}
  $$('[data-ap]').forEach(b=>b.onclick=()=>{arqPasta=b.dataset.ap;arqBusca='';ARQ_FILTRO.tags.clear();toca('aba');rCronica()});
  const bu=$('#axBusca');bu.oninput=()=>{arqBusca=bu.value;clearTimeout(bu._t);bu._t=setTimeout(()=>{rCronica();const n=$('#axBusca');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)};
  const nv=$('#axNovo');if(nv)nv.onclick=()=>editaArq(null);
  const cr=$('#axCria');if(cr)cr.onclick=()=>abreCriadorRapido('npc');
  if(editaCofre()&&arqPasta!=='meu'){const br=$('.axBarra');if(br&&!$('#axExp',br)){br.insertAdjacentHTML('beforeend','<button class="bt" id="axExp">Exportar</button><button class="bt" id="axImp">Importar</button>');$('#axExp').onclick=exportaCofre;$('#axImp').onclick=importaCofre}}
  $$('[data-ax]').forEach(b=>b.onclick=()=>verArq(arqFonte().find(x=>x.id===b.dataset.ax)));
}
/* ---------- Cofre do Mestre: ver, editar, missões e inimigos prontos pra arena ---------- */
const MIS_ST=[['aberta','Aberta'],['andamento','Em andamento'],['concluida','Concluída'],['falhou','Falhou']];
const RANKS_ARQ=['D','C','B','A','S','S+'];
function inimigoPraArena(x,{qtd=1,chefe=x.chefe||0,lado='i',nv=x.nv||30,escondido=false}={}){
  if(!AR){toast('Abra uma luta na Arena primeiro.');return 0}
  for(let i=1;i<=qtd;i++){
    let L;
    if(x.ficha&&typeof x.ficha==='object'){ /* ficha completa (canônicos importados): atributos, perks e jutsus de verdade */
      const f=JSON.parse(JSON.stringify(x.ficha));f.id=f.id||'cofre-'+x.id;f.ret=x.img||f.ret||'';
      L=lutadorDeFicha(f,lado);L.fichaId=null;L.fichaNpc=f;L.ret=f.ret;if(qtd>1)L.nome=`${L.nome} ${i}`;
      if(+chefe){const cn=CHEFE_NIVEIS[chefe-1];if(cn){L.chefe=true;L.st.vidaMax=Math.round(L.st.vidaMax*cn.vida);L.vida=L.st.vidaMax;if(cn.acao)L.st.acoes=Math.min(4,(L.st.acoes||1)+1)}}
    }else L=npc(qtd>1?`${x.nome} ${i}`:x.nome,nv,x.estilo||'tai',lado,+chefe||0);
    if(!x.ficha&&x.vida>0){L.st.vidaMax=Math.round(x.vida*(+chefe?(CHEFE_NIVEIS[chefe-1]?.vida||1):1));L.vida=L.st.vidaMax}
    if(x.img)L.ret=x.img;if(x.kanji)L.kanji=x.kanji;
    L.cofreId=x.id;if(escondido)L.escondido=true;
    AR.comb.push(L);
  }
  if(!escondido)MOTOR.log(AR,(qtd>1?`＋ ${qtd}× ${x.nome} (do Cofre) entraram na luta`:`＋ ${x.nome} (do Cofre) entrou na luta`)+' e entra na ordem na próxima rodada.');
  salvaAR();return qtd;
}
/* resumo da ficha completa guardada num inimigo do Cofre */
function fichaCofreTxt(x){let k;try{k=calc(x.ficha)}catch(e){return ''}
  const f=x.ficha,n=v=>fmt(Math.round(v||0));
  return `<p class="axFicha2">Ficha completa · nível ${f.nivel} · ${esc(CLA(f.cla)?.n||'sem clã')} · ${esc(CLSF(f.cls)?.n||'')} · vida ${n(k.vida)} · chakra ${n(k.ck)} · soco ${n(k.soco)} · arma ${n(k.arma)} · jutsu ${n(k.jut)} · genjutsu ${n(k.gen)} · resistência ${n(k.res)} · ${k.acoes} ação(ões)${x.chefe?' · chefe '+esc(CHEFE_NIVEIS[x.chefe-1]?.n||''):''}</p>
  ${(f.jutsus||[]).length?`<p class="axFicha2">Jutsus: ${f.jutsus.map(j=>esc(j.n)).join(', ')}</p>`:''}${Object.keys(f.perks||{}).length?`<p class="axFicha2">Perks: ${Object.entries(f.perks).map(([p,v])=>esc(p)+' '+['','I','II','III'][v]).join(', ')}</p>`:''}${f.dj?`<p class="axFicha2">Olho: ${esc(djPorId(f.dj)?.n||f.dj)} · estágio ${f.djEst} · ${OLHO_MAESTRIA[(f.djM||{})[f.dj]||0]}</p>`:''}`}
function mandaPraArena(x){
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">MANDAR PRA ARENA</h2><p class="trv">${esc(x.nome)} · nível ${x.ficha?.nivel||x.nv||30} · ${x.ficha?'ficha completa (atributos, perks e jutsus próprios)':esc((NPC_TIPO[x.estilo]||NPC_TIPO.tai)[0])}</p>
  <div class="campos"><div class="campo"><label for="maQ">Quantos</label><input id="maQ" type="number" min="1" max="20" value="${x.qtd||1}"></div>
  ${x.ficha?'':`<div class="campo"><label for="maN">Nível</label><input id="maN" type="number" min="1" max="100" value="${x.nv||30}"></div>`}
  <div class="campo"><label for="maC">Chefe</label><select id="maC"><option value="0">Não é chefe</option>${CHEFE_NIVEIS.map((c,i)=>`<option value="${i+1}"${+x.chefe===i+1?' selected':''}>${c.n} · vida ×${String(c.vida).replace('.',',')}${c.acao?' e +1 ação':''}</option>`).join('')}</select></div>
  <div class="campo"><label for="maL">Lado</label><select id="maL"><option value="i">Inimigos</option><option value="a">Aliados</option></select></div></div>
  <label style="display:flex;gap:8px;align-items:center;min-height:40px"><input type="checkbox" id="maE"${verDe(x)==='oculto'?' checked':''}> Chega escondido (os players só veem quando você revelar ou quando ele agir)</label>
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" data-ok>Mandar</button><button class="bt" data-fecha>Cancelar</button></div>`);
  $('[data-ok]',m).onclick=()=>{const q=inimigoPraArena(x,{qtd:Math.max(1,Math.min(20,+$('#maQ',m).value||1)),nv:Math.max(1,Math.min(100,+($('#maN',m)?.value)||x.nv||30)),chefe:+$('#maC',m).value||0,lado:$('#maL',m).value,escondido:$('#maE',m).checked});
    if(q){m.remove();toast(q>1?`${q} foram pra arena`:x.nome+' foi pra arena');if(typeof rArena==='function'&&atual==='arena')rArena()}};
}
function pagaMissao(x){
  if(!ehMestre())return;
  const quem=fichas.filter(f=>(x.part||[]).includes(f.id));
  if(!quem.length){toast('Marque quem participou da missão primeiro.');return}
  const ryo=Math.max(0,+x.ryo||0),niv=Math.max(0,+x.niveis||0),it=(x.itensRec||'').trim();
  const resumo=[ryo?fmt(ryo)+' ryō':'',niv?'+'+niv+' nível'+(niv>1?'s':''):'',it?'itens: '+it:''].filter(Boolean).join(' · ')||'sem recompensa marcada';
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">DAR RECOMPENSA</h2><p>${esc(x.nome)}: ${esc(resumo)} pra cada um.</p><ul>${quem.map(f=>`<li>${esc(f.nome)}</li>`).join('')}</ul>
  <div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Aplicar nas fichas</button><button class="bt" data-fecha>Cancelar</button></div>`);
  $('[data-ok]',m).onclick=()=>{
    for(const f of quem){
      if(ryo){f.ryo=(f.ryo||0)+ryo;ganho(f,'ryo',ryo,'Missão: '+x.nome)}
      if(niv){f.nivel=Math.min(100,(f.nivel||1)+niv);ganho(f,'nivel',niv,'Missão: '+x.nome)}
      if(it){f.inv=((f.inv||'').trim()+'\n'+it).trim();ganho(f,'item',it,'Missão: '+x.nome)}
      if(typeof repGanha==='function')repGanha(f,REP_MISSAO[x.rank]||3,'Missão '+(x.rank||'')+': '+x.nome);
    }
    x.pago=Date.now();x.st='concluida';const ednum=noticiaDaMissao(x,quem);salvaArq();salvar();m.remove();toast('Recompensa aplicada em '+quem.length+' ficha'+(quem.length>1?'s':'')+(ednum?` · matéria pronta no jornal (rascunho da edição nº ${ednum})`:''));rCronica();
  };
}
function verArq(x){
  if(!x||(verDe(x)==='oculto'&&!ehMestre()))return;
  const P=PASTAS.find(p=>p[0]===x.pasta)||PASTAS[0],M=editaCofre()||x.pasta==='meu',mis=x.pasta==='mis',ini=x.pasta==='ini';
  const st=MIS_ST.find(z=>z[0]===x.st);
  const part=fichas.filter(f=>(x.part||[]).includes(f.id)).map(f=>f.nome);
  const rec=[x.ryo?fmt(x.ryo)+' ryō':'',x.niveis?'+'+x.niveis+' nível'+(x.niveis>1?'s':''):'',x.itensRec||''].filter(Boolean);
  const m=modal(`<div class="axVer${x.img?"":" semImg"}" style="--c:${P[3]}">${x.img?`<img src="${esc(x.img)}" alt="">`:''}<div><small>${esc(P[1])}${x.rank?' · rank '+esc(x.rank):''}${st?' · '+st[1]:''}${x.data?' · '+esc(x.data):''}</small><h2>${esc(x.nome)}</h2><p class="tags">${esc(x.tags||'')}</p>
  ${(ini||x.ficha)&&M&&x.ficha?fichaCofreTxt(x):''}${ini&&M&&!x.ficha?`<p class="axFicha2">Nível ${x.nv||30} · ${esc((NPC_TIPO[x.estilo]||NPC_TIPO.tai)[0])}${x.chefe?' · chefe '+esc(CHEFE_NIVEIS[x.chefe-1]?.n||''):''}${x.vida?' · vida '+fmt(x.vida):''}${x.qtd>1?' · em grupo de '+x.qtd:''}</p>`:''}
  ${ini&&x.tecs?`<p><b>Técnicas:</b> ${esc(x.tecs)}</p>`:''}
  ${mis&&part.length?`<p><b>Quem foi:</b> ${esc(part.join(', '))}</p>`:''}${mis&&rec.length?`<p><b>Recompensa:</b> ${esc(rec.join(' · '))}${x.pago?' (já entregue)':''}</p>`:''}
  <p style="white-space:pre-wrap">${esc(x.texto||'')}</p>${mis&&x.relatorio?`<h3>Relatório</h3><p style="white-space:pre-wrap">${esc(x.relatorio)}</p>`:''}${M&&x.segredo?`<p class="axSeg"><b>Só o mestre vê:</b> ${esc(x.segredo)}</p>`:''}</div></div>
  ${M&&x.pasta!=='meu'?`<div class="axRevela" role="group" aria-label="Quem vê"><span>Os players veem:</span>${VER_ARQ.map(([k,n,d])=>`<button class="bt mini${verDe(x)===k?' on':''}" data-av="${k}" title="${d}">${n}</button>`).join('')}</div>`:''}
  <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">${ini&&M?'<button class="bt pri" id="axAr">Mandar pra arena</button><button class="bt" id="axBB">Bingo Book</button>':M&&x.ficha?'<button class="bt pri" id="axAr">Mandar pra arena</button>':''}${mis&&ehMestre()?'<button class="bt pri" id="axTime">Mandar pro time</button>':''}${mis&&M&&!x.pago?'<button class="bt pri" id="axPaga">Dar recompensa</button>':''}${M?'<button class="bt" id="axEd">Editar</button>':''}<button class="bt" data-fecha>Fechar</button></div>`);
  m.classList.add('folha');
  $$('[data-av]',m).forEach(b=>b.onclick=()=>{x.ver=b.dataset.av;delete x.oculto;salvaArq();toast(x.ver==='oculto'?'Escondido dos players':x.ver==='nome'?'Players veem só o nome':'Players veem tudo (menos o segredo)');m.remove();rCronica();verArq(x)});
  const bb=$('#axBB',m);if(bb)bb.onclick=async()=>{if(!ehMestre())return;const cv=document.createElement('canvas');cv.width=1080;cv.height=1440;const f={nome:x.nome,ret:x.img,vila:(x.tags||'?').split('·')[0].trim(),nivel:x.nv||40,bbRec:x.rec,bbCond:'Vivo ou morto',bbTx:x.texto,est:{kanji:'敵'}};await Promise.all(['400 92px Anton','400 60px "Yuji Syuku"','700 40px Rajdhani'].map(q=>document.fonts.load(q).catch(()=>0)));await bingoBook(f,cv);const v=modal(`<canvas class="cdPrev"></canvas><div style="display:flex;gap:8px"><button class="bt pri" data-b>Baixar</button><button class="bt" data-fecha>Fechar</button></div>`);const c2=$('canvas',v);c2.width=cv.width;c2.height=cv.height;c2.getContext('2d').drawImage(cv,0,0);$('[data-b]',v).onclick=()=>baixaCanvas(cv,`bingo-book-${slug(x.nome)}.png`)};
  const ar=$('#axAr',m);if(ar)ar.onclick=()=>{m.remove();mandaPraArena(x)};
  const tm=$('#axTime',m);if(tm)tm.onclick=()=>{m.remove();redeMandaMissao(null,x)};
  const pg=$('#axPaga',m);if(pg)pg.onclick=()=>{m.remove();pagaMissao(x)};
  const ed=$('#axEd',m);if(ed)ed.onclick=()=>{m.remove();editaArq(x)};
}
function editaArq(x){
  if(arqPasta!=='meu'&&!editaCofre())return;
  const pasta=x?.pasta||(arqPasta==='meu'?'meu':arqPasta);
  const n=x||{id:'a'+Date.now().toString(36),pasta,nome:'',img:'',tags:'',texto:'',segredo:'',ver:pasta==='meu'?'tudo':'oculto'};let img=n.img;
  const ini=n.pasta==='ini',mis=n.pasta==='mis';
  const sel=(id,ops,v)=>`<select id="${id}">${ops.map(([k,t])=>`<option value="${k}"${String(k)===String(v)?' selected':''}>${t}</option>`).join('')}</select>`;
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">${x?'EDITAR':'NOVO'} ${mis?'MISSÃO':ini?'INIMIGO':'ARQUIVO'}</h2><div class="campos"><div class="campo"><label for="xN">Nome</label><input id="xN" value="${esc(n.nome)}"></div><div class="campo"><label for="xT">Tags</label><input id="xT" value="${esc(n.tags||'')}" placeholder="Vila · grupo · onde"></div><div class="campo"><label for="xMesa">Mesa <small>(quem vê)</small></label><select id="xMesa">${mesaOps(n.mesa)}</select></div></div>
  ${ini||mis?`<div class="campos"><div class="campo"><label for="xR">Rank</label>${sel('xR',RANKS_ARQ.map(r=>[r,r]),n.rank||'C')}</div>
    ${ini?`<div class="campo"><label for="xV">Nível (pra arena)</label><input id="xV" type="number" min="1" max="100" value="${n.nv||30}"></div><div class="campo"><label for="xE">Estilo de luta</label>${sel('xE',Object.entries(NPC_TIPO).map(([k,v])=>[k,v[0]]),n.estilo||'tai')}</div>
      <div class="campo"><label for="xC">Chefe</label>${sel('xC',[[0,'Não é chefe'],...CHEFE_NIVEIS.map((c,i)=>[i+1,c.n])],n.chefe||0)}</div><div class="campo"><label for="xQ">Vem em grupo de</label><input id="xQ" type="number" min="1" max="20" value="${n.qtd||1}"></div>
      <div class="campo"><label for="xHP">Vida <small>(vazio = automática)</small></label><input id="xHP" type="number" min="1" value="${n.vida||''}" placeholder="auto"></div><div class="campo"><label for="xK">Kanji</label><input id="xK" maxlength="2" value="${esc(n.kanji||'')}" placeholder="敵"></div>
      <div class="campo"><label for="xRc">Recompensa no Bingo Book (ryō)</label><input id="xRc" type="number" min="0" value="${n.rec||0}"></div>`:''}
    ${mis?`<div class="campo"><label for="xSt">Situação</label>${sel('xSt',MIS_ST,n.st||'aberta')}</div><div class="campo"><label for="xD">Data</label><input id="xD" value="${esc(n.data||'')}" placeholder="Sessão 12 · 03/12"></div>`:''}</div>`:''}
  ${ini?`<div class="campo"><label for="xTc">Técnicas que usa</label><input id="xTc" value="${esc(n.tecs||'')}" placeholder="Suiton: Mizurappa, Kirigakure, kunai envenenada"></div>`:''}
  ${mis?`<div class="campo"><label>Quem foi</label><div class="axPart">${fichas.filter(f=>!f.morto).map(f=>`<label><input type="checkbox" data-xp="${esc(f.id)}"${(n.part||[]).includes(f.id)?' checked':''}> ${esc(f.nome)}</label>`).join('')||'<span class="trv">Nenhuma ficha ainda.</span>'}</div></div>
    <div class="campos"><div class="campo"><label for="xRy">Recompensa: ryō pra cada</label><input id="xRy" type="number" min="0" value="${n.ryo||0}"></div><div class="campo"><label for="xNv">Recompensa: níveis</label><input id="xNv" type="number" min="0" max="10" value="${n.niveis||0}"></div><div class="campo"><label for="xIt">Recompensa: itens</label><input id="xIt" value="${esc(n.itensRec||'')}" placeholder="Pergaminho de Kuchiyose, 3 pílulas"></div></div>`:''}
  ${n.pasta!=='meu'?`<div class="campo"><label for="xVer">Os players veem</label>${sel('xVer',VER_ARQ.map(([k,t,d])=>[k,t+' · '+d]),verDe(n))}</div>`:''}
  ${campoImg('xI',img)}<div class="campo"><label for="xTx">${mis?'Briefing (o que foi pedido)':'O que a mesa sabe'}</label><textarea id="xTx">${esc(n.texto)}</textarea></div>
  ${mis?`<div class="campo"><label for="xRel">Relatório (o que aconteceu)</label><textarea id="xRel" style="min-height:90px">${esc(n.relatorio||'')}</textarea></div>`:''}
  ${mis?soloEditorHTML(n):''}
  <div class="campo"><label for="xS">Segredo (só o mestre vê)</label><textarea id="xS" style="min-height:70px">${esc(n.segredo||'')}</textarea></div>
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" data-ok>Salvar</button>${x?'<button class="bt red" id="xDel">Apagar</button>':''}<button class="bt" data-fecha>Cancelar</button></div>`);
  ligaImg(m,'xI',u=>img=u);if(mis)ligaSoloEditor(m);
  const v=id=>$('#'+id,m)?.value;
  $('[data-ok]',m).onclick=()=>{n.nome=v('xN').trim()||'Sem nome';n.tags=v('xT').trim();if(v('xMesa'))n.mesa=v('xMesa');else delete n.mesa;n.texto=v('xTx');n.segredo=v('xS');n.img=img;
    if(n.pasta!=='meu'){n.ver=v('xVer')||'oculto';delete n.oculto}
    if(ini||mis)n.rank=v('xR');
    if(ini){n.nv=Math.max(1,Math.min(100,+v('xV')||30));n.estilo=v('xE');n.chefe=+v('xC')||0;n.qtd=Math.max(1,Math.min(20,+v('xQ')||1));n.vida=Math.max(0,+v('xHP')||0);n.kanji=(v('xK')||'').trim();n.rec=Math.max(0,+v('xRc')||0);n.tecs=v('xTc').trim()}
    if(mis){n.st=v('xSt');n.data=v('xD').trim();n.part=$$('[data-xp]',m).filter(c=>c.checked).map(c=>c.dataset.xp);n.ryo=Math.max(0,+v('xRy')||0);n.niveis=Math.max(0,Math.min(10,+v('xNv')||0));n.itensRec=v('xIt').trim();n.relatorio=v('xRel');const so=leSoloEditor(m);if(so.length)n.solo=so;else delete n.solo}
    if(!x)arqFonte().push(n);salvaArq();m.remove();rCronica()};
  const d=$('#xDel',m);if(d)d.onclick=async()=>{if(!await kfConfirma('Apagar '+(n.nome||'este arquivo')+'?'))return;if(arqPasta==='meu')CAD.itens=CAD.itens.filter(q=>q!==x);else ARQ.itens=ARQ.itens.filter(q=>q!==x);salvaArq();m.remove();rCronica()};
}
/* importar e exportar o Cofre (tudo, uma pasta), com ou sem segredos */
function exportaCofre(){
  if(!editaCofre())return;
  const P=PASTAS.find(p=>p[0]===arqPasta);
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">EXPORTAR DO COFRE</h2>
  <div class="campo"><label for="exQ">O que levar</label><select id="exQ"><option value="pasta">Só ${esc(P?.[1]||'esta pasta')}</option><option value="tudo">O Cofre inteiro</option></select></div>
  <label style="display:flex;gap:8px;align-items:center;min-height:40px"><input type="checkbox" id="exS"> Levar os segredos do mestre</label>
  <p class="trv">Sai um arquivo .json. Dá pra importar em outra mesa ou guardar de backup.</p>
  <div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Baixar</button><button class="bt" data-fecha>Cancelar</button></div>`);
  $('[data-ok]',m).onclick=()=>{
    const tudo=$('#exQ',m).value==='tudo',seg=$('#exS',m).checked;
    const itens=ARQ.itens.filter(x=>tudo||x.pasta===arqPasta).map(x=>seg?x:(({segredo,...r})=>r)(x));
    const blob=new Blob([JSON.stringify({formato:'konfusao-cofre',versao:1,em:new Date().toISOString(),itens},null,1)],{type:'application/json'});
    baixaMesa(blob,`cofre-${tudo?'completo':slug(P?.[1]||arqPasta)}.json`);m.remove();toast(itens.length+' arquivo'+(itens.length>1?'s':'')+' exportado'+(itens.length>1?'s':''));
  };
}
function importaCofre(){
  if(!editaCofre())return;
  const inp=document.createElement('input');inp.type='file';inp.accept='application/json,.json';
  inp.onchange=()=>{const fl=inp.files[0];if(!fl)return;const r=new FileReader();r.onload=()=>{
    let d;try{d=JSON.parse(r.result)}catch(e){toast('Esse arquivo não é um Cofre válido.');return}
    const itens=Array.isArray(d?.itens)?d.itens.filter(x=>x&&typeof x.nome==='string'&&PASTAS.some(p=>p[0]===x.pasta&&p[0]!=='meu')):[];
    if(d?.formato!=='konfusao-cofre'||!itens.length){toast('Nada pra importar nesse arquivo.');return}
    const nomes=new Set(ARQ.itens.map(x=>x.pasta+'|'+x.nome.toLowerCase()));
    const repetidos=itens.filter(x=>nomes.has(x.pasta+'|'+x.nome.toLowerCase())).length;
    const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">IMPORTAR PRO COFRE</h2><p>${itens.length} arquivo${itens.length>1?'s':''} no arquivo.${repetidos?` ${repetidos} já existe${repetidos>1?'m':''} com o mesmo nome.`:''}</p>
    ${repetidos?`<div class="campo"><label for="imR">Os repetidos</label><select id="imR"><option value="pula">Pular</option><option value="troca">Substituir</option><option value="dup">Importar como cópia</option></select></div>`:''}
    <label style="display:flex;gap:8px;align-items:center;min-height:40px"><input type="checkbox" id="imE" checked> Chegar escondido dos players</label>
    <div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Importar</button><button class="bt" data-fecha>Cancelar</button></div>`);
    $('[data-ok]',m).onclick=()=>{
      const modo=$('#imR',m)?.value||'pula',esconde=$('#imE',m).checked;let n=0;
      for(const x of itens){
        const k=x.pasta+'|'+x.nome.toLowerCase(),novo={...x,id:'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)};
        if(esconde){novo.ver='oculto';delete novo.oculto}
        if(nomes.has(k)){if(modo==='pula')continue;if(modo==='troca'){const i=ARQ.itens.findIndex(y=>y.pasta+'|'+y.nome.toLowerCase()===k);novo.id=ARQ.itens[i].id;ARQ.itens[i]=novo;n++;continue}novo.nome+=' (cópia)'}
        ARQ.itens.push(novo);n++;
      }
      const antes=arqPasta;arqPasta=itens[0].pasta;salvaArq();arqPasta=antes;m.remove();toast(n+' importado'+(n!==1?'s':''));rCronica();
    };
  };r.readAsText(fl)};inp.click();
}

/* ---------- PEDIDOS E GANHOS ---------- */
function ganho(f,tipo,valor,motivo,u){(f.ganhos=f.ganhos||[]).push({em:Date.now(),tipo,valor:String(valor),motivo:motivo||'',...(u?{u}:{})});if(f.ganhos.length>300)f.ganhos.splice(0,f.ganhos.length-300)}
function rPedidosTodos(B){
  const M=ehMestre(),L=fichas.flatMap(f=>(f.pedidos||[]).map(p=>({f,p}))).sort((a,b)=>(a.p.st==='pendente'?0:1)-(b.p.st==='pendente'?0:1)||b.p.em-a.p.em);
  B.innerHTML=`<p class="trv">${M?'Pedidos dos jogadores. Aprovar ou negar fica registrado na ficha.':'Os pedidos que você fez ao mestre, de todas as suas fichas.'} Por enquanto eles ficam neste aparelho; com a nuvem, chegam no aparelho do mestre.</p>
  <div class="pdLista">${L.map(({f,p})=>pedidoHTML(f,p,M)).join('')||vazioHTML('願','Nenhum pedido','Pedidos de jutsu, treino e itens aparecem aqui.')}</div>`;
  bindPedidos(B,()=>rCronica());
}
const PD_T={perk:'Perk',jutsu:'Jutsu',item:'Item',nivel:'Nível',treino:'Treino',redis:'Redistribuir pontos',outro:'Outro'};
function pedidoHTML(f,p,M){return `<article class="pd st-${p.st}"><header><b>${esc(f.nome)}</b><span class="tag">${PD_T[p.tipo]||'Outro'}</span><span class="pdSt">${p.st}</span><time>${new Date(p.em).toLocaleDateString('pt-BR')}</time></header><p>${esc(p.txt)}</p>${p.resp?`<p class="pdResp"><b>Mestre:</b> ${esc(p.resp)}</p>`:''}
  ${M&&p.st==='pendente'?`<div class="pdBt"><input placeholder="Resposta (opcional)" data-pr="${esc(f.id)}|${esc(p.id)}"><button class="bt pri mini" data-pa="${esc(f.id)}|${esc(p.id)}">Aprovar</button><button class="bt red mini" data-pn="${esc(f.id)}|${esc(p.id)}">Negar</button></div>`:''}</article>`}
function bindPedidos(R,depois){
  const acha=k=>{const [fi,pi]=k.split('|'),f=fichas.find(x=>x.id===fi);return [f,f?.pedidos?.find(x=>x.id===pi)]};
  const decide=(k,st)=>{const [f,p]=acha(k);if(!p)return;p.st=st;p.resp=($(`[data-pr="${CSS.escape(k)}"]`,R)?.value||'').trim();if(st==='aprovado'&&p.tipo==='redis'){f.libera=true;toast('Redistribuição liberada pra '+f.nome)}ganho(f,'pedido',`${PD_T[p.tipo]} ${st}`,p.txt.slice(0,80));salvar();sfx(st==='aprovado'?'ok':'hover');depois()};
  $$('[data-pa]',R).forEach(b=>b.onclick=()=>decide(b.dataset.pa,'aprovado'));$$('[data-pn]',R).forEach(b=>b.onclick=()=>decide(b.dataset.pn,'negado'));
}
/* seção dentro do Diário */
const diarioOrig=EXTRA_ABA.diario.html,diarioBindOrig=EXTRA_ABA.diario.bind;
EXTRA_ABA.diario.html=(f,k)=>diarioOrig(f,k)+`<div class="bloco"><h2>Pedidos ao mestre</h2><div class="pdNovo"><select id="pdT">${Object.entries(PD_T).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><input id="pdX" placeholder="Ex.: quero aprender o Gōkakyū com o meu pai"><button class="bt pri" id="pdAdd">Pedir</button></div><div class="pdLista">${(f.pedidos||[]).slice().reverse().map(p=>pedidoHTML(f,p,ehMestre())).join('')||'<p class="trv">Nenhum pedido feito.</p>'}</div></div>
${ehMestre()?`<div class="bloco gnMestre"><h2>Dar ou tirar</h2><p class="trv">Só o mestre vê. Aplica na hora na ficha e fica no registro, com opção de desfazer.</p>
<div class="gnForm"><select id="gnT" aria-label="O que dar"><option value="nivel">Nível</option><option value="ryo">Ryō</option><option value="romp">Rompimento</option><option value="pkExtra">Ponto de perk do mestre</option><option value="item">Item</option></select><input id="gnV" type="number" step="1" placeholder="+1, −1, +500…" aria-label="Quantidade"><input id="gnN" placeholder="Nome do item" aria-label="Nome do item" hidden><input id="gnM" placeholder="Motivo (opcional)" aria-label="Motivo"><button class="bt pri" id="gnDar">Aplicar</button></div></div>
<div class="bloco"><h2>Anotações do mestre</h2><p class="trv">Escondidas na tela dos players. (Elas viajam com a ficha, então não é um cofre: não escreva aqui o que ninguém pode descobrir mexendo no navegador.)</p><textarea id="gnNota" rows="4" placeholder="Segredos, ganchos, o que o ninja não sabe…">${esc(f.notaM||'')}</textarea></div>`:''}
<div class="bloco"><h2>Registro de ganhos</h2>${(f.ganhos||[]).length?`<div class="gnLista">${f.ganhos.map((g,i)=>[g,i]).slice(-40).reverse().map(([g,i])=>`<div class="${g.desf?'desf':''}"><time>${new Date(g.em).toLocaleDateString('pt-BR')}</time><b>${esc(g.tipo)}</b><span>${esc(g.valor)}</span><small>${esc(g.motivo)}</small>${ehMestre()&&g.u&&!g.desf?`<button class="bt mini" data-gnu="${i}" title="Desfazer isso">↶ desfazer</button>`:g.desf?'<small>desfeito</small>':''}</div>`).join('')}</div>`:'<p class="trv">Cada nível, ryō, item e Rompimento que o mestre der aparece aqui.</p>'}</div>`;
EXTRA_ABA.diario.bind=(f,re)=>{diarioBindOrig(f,re);$('#pdAdd').onclick=()=>{const t=$('#pdX').value.trim();if(!t)return toast('Escreva o pedido');(f.pedidos=f.pedidos||[]).push({id:'pd'+Date.now().toString(36),em:Date.now(),tipo:$('#pdT').value,txt:t,st:'pendente'});sfx('ok');toast('Pedido enviado ao mestre');re()};bindPedidos($('#fichaCorpo'),re);
  if(!ehMestre())return;
  const gt=$('#gnT');if(gt)gt.onchange=()=>{$('#gnN').hidden=gt.value!=='item'};
  const dar=$('#gnDar');if(dar)dar.onclick=()=>{
    const t=$('#gnT').value,v=Math.trunc(+$('#gnV').value),mt=$('#gnM').value.trim(),nm=$('#gnN').value.trim();
    if(!v)return toast('Coloque uma quantidade (negativa pra tirar)');
    if(t==='nivel')f.nivel=Math.max(1,Math.min(100,f.nivel+v));
    else if(t==='ryo')f.ryo=Math.max(0,(f.ryo||0)+v);
    else if(t==='romp')f.romp=Math.max(0,(f.romp||0)+v);
    else if(t==='pkExtra')f.pkExtra=Math.max(0,Math.min(99,(+f.pkExtra||0)+v));
    else{
      if(!nm)return toast('Escreva o nome do item');
      f.itens=f.itens||[];const ja=f.itens.find(x=>x.n===nm);
      if(v>0){if(ja)ja.q+=v;else f.itens.push({n:nm,q:v,t:(FERRAMENTAS.find(x=>x[0]===nm)||[0,'item'])[1]})}
      else{if(!ja)return toast('A ficha não tem esse item');ja.q+=v;if(ja.q<=0)f.itens=f.itens.filter(x=>x!==ja)}
    }
    window.__motivoGn=mt;salvar();sfx('ok');toast('Aplicado');re()};
  $$('[data-gnu]',$('#fichaCorpo')).forEach(b=>b.onclick=()=>{window.__gnPula=true;const ok=desfazGanho(f,+b.dataset.gnu);if(ok){salvar();sfx('ok');toast('Desfeito')}re();window.__gnPula=false});
  const nt=$('#gnNota');if(nt)nt.onchange=()=>{f.notaM=nt.value;salvar();toast('Anotação salva')};
};
function desfazGanho(f,i){
  const g=(f.ganhos||[])[i];if(!g||!g.u||g.desf)return false;const u=g.u;
  if(u.c==='nivel')f.nivel=Math.max(1,Math.min(100,f.nivel-u.d));
  else if(u.c==='ryo')f.ryo=Math.max(0,(f.ryo||0)-u.d);
  else if(u.c==='romp')f.romp=Math.max(0,(f.romp||0)-u.d);
  else if(u.c==='pkExtra')f.pkExtra=Math.max(0,(+f.pkExtra||0)-u.d);
  else if(u.c==='item'){const x=(f.itens||[]).find(q=>q.n===u.n);if(x){x.q-=u.d;if(x.q<=0)f.itens=f.itens.filter(q=>q!==x)}}
  else if(u.c==='patente')f.patente=u.de;
  else if(u.c==='cla')f.cla=u.de;
  else if(u.c==='afin')f.afin=u.de;
  else return false;
  g.desf=true;ganho(f,'desfeito',`${g.tipo} ${g.valor}`,'');return true}

/* o mestre mexeu: vira ganho */
{const antes=new WeakMap(),nome=(L,id)=>(L.find(x=>x.id===id)||{n:id}).n;
 window.marcaGanhos=f=>{const a=antes.get(f),n0=(f.ganhos||[]).length;if(a&&ehMestre()&&!window.__gnPula){
   const mt=window.__motivoGn||'';window.__motivoGn='';const sg=n=>(n>0?'+':'−')+fmt(Math.abs(n));
   if(f.nivel!==a.nivel)ganho(f,'nível',`${a.nivel} → ${f.nivel}`,mt||'recompensa do mestre',{c:'nivel',d:f.nivel-a.nivel});
   if((f.ryo||0)!==(a.ryo||0))ganho(f,'ryō',sg((f.ryo||0)-(a.ryo||0)),mt,{c:'ryo',d:(f.ryo||0)-(a.ryo||0)});
   if((f.romp||0)!==(a.romp||0))ganho(f,'Rompimento',`${a.romp||0} → ${f.romp||0}`,mt,{c:'romp',d:(f.romp||0)-(a.romp||0)});
   if((+f.pkExtra||0)!==(+a.pkExtra||0))ganho(f,'ponto de perk',sg((+f.pkExtra||0)-(+a.pkExtra||0)),mt||'ponto do mestre',{c:'pkExtra',d:(+f.pkExtra||0)-(+a.pkExtra||0)});
   const ai=Object.fromEntries((a.itens||[]).map(x=>[x.n,x.q]));for(const x of f.itens||[]){const d=x.q-(ai[x.n]||0);if(d>0)ganho(f,'item',`+${d} ${x.n}`,mt,{c:'item',n:x.n,d})}
   if(f.patente!==a.patente)ganho(f,'patente',`${a.patente} → ${f.patente}`,mt,{c:'patente',de:a.patente});
   if(window.__gnEd){ /* só quando veio do editor do mestre: o player mexendo na própria criação não entra aqui */
     if(f.cla!==a.cla)ganho(f,'clã',`${nome(CLAS,a.cla)} → ${nome(CLAS,f.cla)}`,mt,{c:'cla',de:a.cla});
     if(f.cls!==a.cls)ganho(f,'classe',`${nome(CLS,a.cls)} → ${nome(CLS,f.cls)}`,mt);
     if((f.afin||'')!==(a.afin||''))ganho(f,'elementos',f.afin||'nenhum',mt,{c:'afin',de:a.afin||''});
   }
 }if((f.ganhos||[]).length!==n0)salvar();antes.set(f,{nivel:f.nivel,ryo:f.ryo,romp:f.romp,pkExtra:f.pkExtra,patente:f.patente,cla:f.cla,cls:f.cls,afin:f.afin,itens:(f.itens||[]).map(x=>({n:x.n,q:x.q}))})};}

/* crônica ganha abas: linha do tempo, arquivos e pedidos */
const rCronicaOrig=rCronica;
rCronica=function(){
  const T=$('#crTabs');T.innerHTML=[['linha','Linha do tempo'],['arq',ehMestre()?'Cofre':'Arquivos'],['ped','Pedidos']].map(([k,n])=>`<button class="aba${k===crAba?' on':''}" data-cra="${k}">${n}${k==='ped'&&ehMestre()?(()=>{const q=fichas.reduce((s,f)=>s+(f.pedidos||[]).filter(p=>p.st==='pendente').length,0);return q?` <span class="pdQ">${q}</span>`:''})():''}</button>`).join('');
  $$('[data-cra]').forEach(b=>b.onclick=()=>{crAba=b.dataset.cra;cronSes=null;toca('aba');rCronica()});
  if(crAba==='linha')return rCronicaOrig();
  $('#crAcoes').innerHTML='';
  if(crAba==='arq')return rArquivos($('#crCorpo'));
  rPedidosTodos($('#crCorpo'));
};

/* ---------- NARRADOR DA CRIAÇÃO ---------- */
const NARRA_CLA={uchiha:'Uchiha... achei que não tinha sobrado nenhum. Não comenta isso lá fora.',uzumaki:'Uzumaki. Cabelo vermelho, chakra que não acaba. Cuidado com o que você sela.',senju:'Sangue Senju. O Primeiro ia gostar de ver isso.',kaguya:'Kaguya? Ossos são armas, eu sei. Só não quebra a mesa.',yuki:'Gelo. Faz tempo que não aparece um de vocês por aqui.',chinoike:'Chinoike... esse nome não devia estar na minha prancheta.',hyuuga:'Hyuuga. Byakugan sempre aberto, imagino.',namikaze:'Namikaze. Nome raro. Rápido, pelo jeito.',sarutobi:'Sarutobi. Família de Hokage. Sem pressão.',haruno:'Haruno. Controle de chakra é o que separa quem vive de quem vira estatística.',aburame:'Aburame. Os insetos podem ficar no pote durante a prova?',inuzuka:'Inuzuka. O cachorro vem junto, né.',nara:'Nara. Vai dormir na prova ou resolver ela em dez segundos?',akimichi:'Akimichi. Tem churrasco depois, se passar.',yamanaka:'Yamanaka. Fica fora da minha cabeça, por favor.',kazekage:'Família do Kazekage? Longe de casa.',hoshigaki:'Hoshigaki. Dentes afiados e muito chakra. Anotado.',semcla:'Sem clã. Tudo que você conseguir vai ser seu mérito.'};
const NARRA_CLS={ken:'Espada. Então você corta antes de perguntar.',tai:'Só punho e perna? Gosto de gente teimosa.',nin:'Ninjutsu. Selos rápidos, chakra no talo.',gen:'Genjutsu. Vou fingir que estou vendo você de verdade.',shi:'Escudo. Alguém tem que ficar na frente.',chi:'Estrategista. A cabeça é a arma.',iya:'Ninja médico. A equipe vai te amar.',bar:'Um pouco de tudo. Perigoso, se fizer direito.',kag:'Sombra. Se eu não te vi entrar, você passou.',kug:'Marionetes. Fios invisíveis, dedos rápidos.'};
let narraUlt='';
window.narraNovo=(passo,f)=>{
  let t='',quem='Examinador da Academia';
  if(passo===0)t=f.nome?`${f.nome}. Escrevi. Agora me diz de onde você veio.`:'Nome, idade e vila. A Academia não aceita ninguém sem nome.';
  else if(passo===1)t=f.cla?(NARRA_CLA[f.cla]||'Anotado.'):'Clã. Ou nenhum. Os dois têm peso.';
  else if(passo===2)t=f.cls?(NARRA_CLS[f.cls]||'Hm.'):'Agora o jeito que você luta.';
  else if(passo===3){const r=f._r,A=r?.af;const v=f.nivel;
    if(A?.n===4&&A?.els?.length)t='Quatro elementos?! Vou ter que chamar o Hokage.';
    else if(r&&r.nv.length&&v>=18)t=`${v}? A sala inteira ouviu esse dado.`;
    else if(r&&r.nv.length&&v<=3)t=`${v}... todo mundo começa de algum lugar.`;
    else if(A?.els?.length)t=`${A.els.join(', ')}. É o que o seu chakra quer ser.`;
    else t='Agora é com o dado. Eu só anoto.'}
  else if(passo===4)t='Distribui os pontos. Não adianta pôr tudo num lugar só... ou adianta.';
  else t=f.nome?`Bem-vindo, ${f.nome}. A bandana é sua.`:'Bem-vindo.';
  const C=$('#passo');if(!C)return;
  let N=$('#narrador');if(!N){N=document.createElement('div');N.id='narrador';N.className='narrador';N.innerHTML=`<i aria-hidden="true">師</i><div><b></b><p></p></div><span class="nrPasso" aria-hidden="true"></span><i class="nrSeta" aria-hidden="true">▼</i>`;C.parentNode.insertBefore(N,C);N.addEventListener('click',()=>{if(N._t){clearInterval(N._t);N._t=0;$('p',N).textContent=N._tx;N.classList.remove('fala')}})}
  $('.nrPasso',N).textContent=`${String(passo+1).padStart(2,'0')} / ${String(PASSOS.length).padStart(2,'0')} · ${PASSOS[passo]||''}`;
  $('b',N).textContent=quem;const p=$('p',N);if(narraUlt===t)return;narraUlt=t;
  clearInterval(N._t);let k=0;p.textContent='';N._tx=t;N.classList.add('fala');N._t=setInterval(()=>{k+=2;p.textContent=t.slice(0,k);if(k>=t.length){clearInterval(N._t);N._t=0;N.classList.remove('fala')}},20);
};
let introVista=false;
window.introNovo=()=>{if(introVista||cfg.semIntro)return;introVista=true;
  cena('# Academia Ninja de Konoha\n|| Sala 3. O giz ainda está no quadro, e alguém esqueceu uma kunai na carteira.\nExaminador da Academia:: Mais um? Senta aí.\nExaminador da Academia:: Nome, clã, o que você sabe fazer. Eu anoto, o dado decide o resto.\n|| Ele puxa um pergaminho em branco e molha o pincel.\nExaminador da Academia:: Vamos fazer a sua ficha.','assets/academia.webp','Academia')};

/* ---------- COMPÊNDIO EM CARTAS ---------- */
const CLA_KJ={uchiha:'扇',uzumaki:'渦',senju:'千',kaguya:'骨',yuki:'氷',chinoike:'血',hyuuga:'眼',namikaze:'閃',sarutobi:'猿',haruno:'春',aburame:'蟲',inuzuka:'牙',nara:'影',akimichi:'蝶',yamanaka:'心',kazekage:'砂',hoshigaki:'鮫',semcla:'人'};
const EL_COR={katon:'#ff6a3d',fuuton:'#7fdc8a',raiton:'#ffe14d',doton:'#c9a06b',suiton:'#4cc3ff',neutro:'#efe5cf',corpo:'#d7263d',gen:'#b48cff',med:'#6fe0a0',fuu:'#c9a24a',yy:'#9aa7b8'};
const EL_KJ={katon:'火',fuuton:'風',raiton:'雷',doton:'土',suiton:'水',neutro:'忍',corpo:'体',gen:'幻',med:'医',fuu:'封',yy:'陰陽'};
function cartaCla2(c){return `<div class="cCls cCla" data-vcla="${c.id}" tabindex="0" role="button"><i class="kj" aria-hidden="true">${CLA_KJ[c.id]||'族'}</i>${c.u?'<span class="selo">ÚNICO</span>':''}<h3>${esc(c.n)}</h3><p>${esc(c.t)}</p><div class="ats">${c.livre?'<span>5 livres/nível</span>':Object.entries(c.fx).map(([k,v])=>`<span>+${v} ${k.toUpperCase()}</span>`).join('')}</div></div>`}
function detalheCla(id){const c=CLA(id);const m=modal(`<div class="dCls"><button class="fecha" data-fecha aria-label="Fechar">✕</button><header><i class="kj">${CLA_KJ[c.id]||'族'}</i><div><h2>${esc(c.n)}</h2><p class="frase">${c.u?'Clã único · só um player':'Clã comum'}</p></div></header><p class="papel">${esc(c.t)}</p><div class="ats grande"><span>${esc(fxTxt(c))}</span></div>${c.p.map((p,i)=>`<section${i?'':''}><h4>${esc(p[0])}</h4><p>${esc(p[1])}</p></section>`).join('')}${c.h?`<section><h4>Hiden</h4><p>${esc(c.h)}</p></section>`:''}${c.w?`<section class="fraca"><h4>Peso</h4><p>${esc(c.w)}</p></section>`:''}</div>`);m.classList.add('folha')}
function jutsusHTML(has){return Object.entries(EL).map(([e,n])=>{const L=JT.filter(j=>j[0]===e&&has(...j,CLA(j[4])?.n || '',rotuloNaturezaJutsu(j),naturezaJutsu(j)));if(!L.length)return '';return `<section class="jtSec" style="--c:${EL_COR[e]||'#888'}"><h2><i>${EL_KJ[e]||''}</i>${esc(n)}<small>${L.length}</small></h2><div class="jtCartas">${L.map(j=>{const s=SELOS[j[1]];return `<article class="jtCarta"><header><b>${esc(j[1])}</b><span class="rk r-${j[2]}">${j[2]}</span></header><p>${esc(j[3])}</p>${j[4]?`<small class="trv">${esc(CLA(j[4])?.n || '')} · ${esc(rotuloNaturezaJutsu(j))}</small>`:''}${s?`<div class="selos">${[...s].slice(0,8).map(c=>`<span>${esc(c)}<small>${SELO_N[c]||'Cruz'}</small></span>`).join('')}${s.length>8?'<span>…</span>':''}</div>`:''}<footer><small>${fmt(RK[j[2]]?.[1]||0)} chakra · ×${String(RK[j[2]]?.[0]||1).replace('.',',')}</small></footer></article>`}).join('')}</div></section>`}).join('')}

/* ---------- NUVEM (Netlify): fichas, crônica, mapa e arquivos ----------
   Fichas sobem uma por uma e o servidor mescla: ninguém apaga a ficha do outro.
   Pra ver o que os outros mudaram, o site pergunta só as versões (consulta pequena)
   e baixa o conteúdo apenas quando alguma versão mudou. */
const DJ_KEY='konfusao.doujutsus';let DJS=null;try{DJS=JSON.parse(localStorage.getItem(DJ_KEY)||'null')}catch(e){}
var NUV_K={'konfusao.fichas':'fichas','konfusao.cronica':'cronica','konfusao.mapa':'mapa','konfusao.arquivos':'arquivos','konfusao.doujutsus':'doujutsus','konfusao.jornal':'jornal'};
var NUV_LOCAL={fichas:'konfusao.fichas',cronica:CRON_KEY,mapa:MAPA_KEY,arquivos:ARQ_KEY,doujutsus:DJ_KEY,jornal:'konfusao.jornal'};
var nuvemOn=false,nuvT={},nuvUlt={};
var NUV={revs:{},fsig:{},falhas:0,avisou:0,pend:{},puxando:false,ultPuxa:0,apaguei:new Set()};
/* versão do servidor em que cada ficha daqui se baseia (o carimbo é do relógio do servidor, não do aparelho) */
NUV.base=(()=>{try{return JSON.parse(localStorage.getItem('konfusao.nuvBase')||'{}')||{}}catch(e){return {}}})();
function guardaBase(){try{localStorage.setItem('konfusao.nuvBase',JSON.stringify(NUV.base))}catch(e){}}
var nuvSig=s=>{let h=0;for(let i=0;i<s.length;i+=3)h=(h*31+s.charCodeAt(i))|0;return s.length+':'+h};
var fSig=f=>nuvSig(JSON.stringify(Object.assign({},f,{em:0})));
var fSuja=f=>NUV.fsig[f.id]!==fSig(f);
function nuvAviso(t){if(Date.now()-NUV.avisou<60000)return;NUV.avisou=Date.now();toast(t)}
async function nuvPost(corpo,manter){
  const body=JSON.stringify(corpo);
  const r=await fetch('/api/dados',{method:'POST',headers:{'content-type':'application/json'},body,keepalive:!!manter&&body.length<60000});
  let v={};try{v=await r.json()}catch(e){}
  if(!r.ok){const e=new Error(v.erro||('erro '+r.status));e.st=r.status;throw e}
  return v;
}
/* fichas: manda só as que mudaram (e as que o mestre apagou) */
async function sobeFichas(manter){
  if(!nuvemOn||NUV.fichasEnviando)return;
  const mudou=fichas.filter(f=>f.id!==TESTE_ID&&fSuja(f));
  const ids=new Set(fichas.map(f=>f.id));
  const apagar=ehMestre()?Object.keys(NUV.fsig).filter(id=>!ids.has(id)):[];
  if(!mudou.length&&!apagar.length){delete NUV.pend.fichas;return}
  const agora=Date.now();for(const f of mudou)f.em=Math.max(agora,(f.em||0)+1);
  try{localStorage.setItem(KEY,JSON.stringify(fichas))}catch(e){}
  const sigs=mudou.map(f=>[f.id,fSig(f)]);
  NUV.fichasEnviando=true;
  try{
    const desapagar=mudou.filter(f=>NUV.apaguei.has(f.id)).map(f=>f.id); /* o mestre tocou em Desfazer */
    const v=await nuvPost({k:'fichas',fichas:mudou.map(f=>NUV.base[f.id]!==undefined?{...f,_base:NUV.base[f.id]}:f),apagar,desapagar,mestre:ehMestre()?chaveMestre():undefined,...perfilMesa()},manter);
    if(v.jutsusBarrados)nuvAviso(ehMestre()?'A nuvem barrou o jutsu: este aparelho não está guardado como do mestre. Entre pela porta do mestre de novo.':'Só o mestre ensina jutsu. O que você mexeu nos jutsus voltou ao que o mestre deu.');
    if(v.djBarrados)nuvAviso(ehMestre()?'A nuvem barrou o doujutsu: entre pela porta do mestre de novo.':'Doujutsu, estágio e selo são do mestre. O que você mexeu voltou ao que ele deu.');
    if(v.alheias)nuvAviso('Uma ficha que você mexeu não é sua ou ainda não tem dono, então a mudança não foi salva. Vincule em Conta → "É meu".');
    if(v.negado)nuvAviso('A nuvem não aceitou apagar: este aparelho não está guardado como do mestre. Entre pela porta do mestre de novo.');
    for(const [id,sg] of sigs)NUV.fsig[id]=sg;
    /* o servidor carimbou com a hora dele: guarda como base e na ficha daqui */
    if(v.ems&&typeof v.ems==='object'){for(const [id,em] of Object.entries(v.ems)){NUV.base[id]=em;const f=fichas.find(x=>x.id===id);if(f)f.em=em}guardaBase();try{localStorage.setItem(KEY,JSON.stringify(fichas))}catch(e){}}
    const recusadas=Array.isArray(v.recusadas)?v.recusadas:[];
    if(recusadas.length){const nomes=recusadas.map(id=>fichas.find(f=>f.id===id)?.nome).filter(Boolean).join(', ');
      toast((nomes||'Uma ficha')+' foi mexida em outro aparelho antes de você salvar. Puxei a versão mais nova; refaça a sua mudança.');}
    for(const id of apagar){delete NUV.fsig[id];NUV.apaguei.add(id)}
    for(const id of desapagar)NUV.apaguei.delete(id);
    if(v.rev&&!v.jutsusBarrados&&!v.djBarrados&&!recusadas.length)NUV.revs.fichas=v.rev;NUV.falhas=0;
    if(fichas.some(f=>f.id!==TESTE_ID&&fSuja(f)))nuvemSobe(KEY,fichas);else delete NUV.pend.fichas;
    if(recusadas.length&&typeof nuvemPuxa==='function')setTimeout(()=>nuvemPuxa(true),300);
  }catch(e){
    NUV.falhas++;
    nuvAviso(e.st===413?'A ficha ficou grande demais pra nuvem (imagem pesada). Ela está salva neste aparelho: troque o retrato por um menor.':'Não consegui mandar a ficha pra nuvem. Ela está salva neste aparelho e sobe sozinha quando a conexão voltar.');
    clearTimeout(nuvT.fichasRe);nuvT.fichasRe=setTimeout(()=>sobeFichas(),Math.min(60000,5000*NUV.falhas));
  }finally{NUV.fichasEnviando=false}
}
async function sobeCofre(manter){
  if(arqEnvio||!NUV.pend.arquivos||!editaCofre())return;
  arqEnvio=true;clearTimeout(nuvT.arquivosRe);
  const v=structuredClone(ARQ);
  try{
    const r=await nuvPost({k:'arquivos',v,base:NUV.revs.arquivos||0,mestre:arqToken()},manter);
    NUV.revs.arquivos=r.rev;
    if(JSON.stringify(ARQ)===JSON.stringify(v))delete NUV.pend.arquivos;
    else nuvT.arquivosRe=setTimeout(()=>sobeCofre(),0);
  }catch(e){
    if(e.st===409)toast('O Cofre mudou em outro aparelho. Copie suas alterações antes de recarregar a página.');
    else if(e.st===403)toast('Entre pela porta do mestre para sincronizar o Cofre.');
    else if(e.st===413)toast('O Cofre ficou grande demais. Reduza o tamanho das imagens.');
    else{nuvAviso('O Cofre está aguardando conexão.');nuvT.arquivosRe=setTimeout(()=>sobeCofre(),5000)}
  }finally{arqEnvio=false}
}
async function sobeOutra(k,v,manter){
  const nome=NUV_K[k];
  if(nome==='arquivos')return sobeCofre(manter);const body=JSON.stringify(v);const sg=nuvSig(body);if(nuvUlt[k]===sg){delete NUV.pend[nome];return}
  try{const r=await nuvPost({k:nome,v,mestre:ehMestre()?chaveMestre():undefined},manter);nuvUlt[k]=sg;delete NUV.pend[nome];if(r.rev)NUV.revs[nome]=r.rev;NUV.falhas=0}
  catch(e){if(e.st===403){delete NUV.pend[nome];if(ehMestre())nuvAviso(e.message);return} /* só o mestre grava isso: não adianta insistir */
    NUV.falhas++;nuvAviso('Não consegui salvar na nuvem. Fica salvo neste aparelho e tento de novo.');clearTimeout(nuvT[k+'Re']);nuvT[k+'Re']=setTimeout(()=>sobeOutra(k,v),Math.min(60000,5000*NUV.falhas))}
}
function nuvemSobe(k,v){
  if(!NUV||!NUV_K[k])return; /* chamado antes da nuvem carregar: a mescla inicial cuida */const nome=NUV_K[k];NUV.pend[nome]=true;
  if(!nuvemOn)return;
  clearTimeout(nuvT[k]);nuvT[k]=setTimeout(()=>{nuvT[k]=0;nome==='fichas'?sobeFichas():sobeOutra(k,v)},1500);
}
/* fechar a aba, trocar de app ou bloquear o celular: manda na hora o que ainda não subiu */
function nuvemDescarrega(){
  if(!nuvemOn)return;
  for(const k in nuvT){if(!nuvT[k]||!NUV_K[k])continue;clearTimeout(nuvT[k]);nuvT[k]=0;const nome=NUV_K[k];
    if(nome==='fichas')sobeFichas(true);else{let v;try{v=nome==='arquivos'?ARQ:JSON.parse(localStorage.getItem(k)||'null')}catch(e){}sobeOutra(k,v,true)}}
}
addEventListener('pagehide',nuvemDescarrega);
document.addEventListener('visibilitychange',()=>{if(document.hidden)nuvemDescarrega();else nuvemPuxa(true)});
addEventListener('focus',()=>nuvemPuxa(true));

/* junta o que veio do servidor com o que está aqui, ficha por ficha */
function mesclaFichas(srv,apagadas){
  apagadas=apagadas||{};const porId=new Map(srv.map(f=>[f.id,f]));const out=[];let mudouAberta=false;
  for(const l of fichas){
    if(l.id===TESTE_ID){out.push(l);continue}
    const s=porId.get(l.id);
    if(s){porId.delete(l.id);
      const daquiNova=NUV.base[l.id]!==undefined?NUV.base[l.id]>=(s.em||0):(l.em||0)>(s.em||0); /* o servidor não mudou desde a base daqui */
      if(fSuja(l)&&daquiNova){out.push(l)}            /* a daqui é mais nova e ainda não subiu */
      else{const sg=fSig(s);if(l.id===fAtual&&fSig(l)!==sg)mudouAberta=true;
        /* atualiza o MESMO objeto: modais e formulários abertos (jutsus iniciais, biografia) seguram essa referência;
           trocar por outro objeto fazia o "Guardar" gravar numa cópia que ninguém mais via */
        if(fSig(l)!==sg){for(const k of Object.keys(l))if(!(k in s))delete l[k];Object.assign(l,s)}else l.em=s.em;
        out.push(l);NUV.fsig[s.id]=sg;NUV.base[s.id]=s.em||0}
    }else if(apagadas[l.id]&&(l.em||0)<=apagadas[l.id]){delete NUV.fsig[l.id];if(l.id===fAtual)mudouAberta=true}  /* o mestre apagou */
    else if(NUV.fsig[l.id]&&!fSuja(l)){delete NUV.fsig[l.id];if(l.id===fAtual)mudouAberta=true}                     /* sumiu do servidor */
    else out.push(l);                                                                                                  /* nova, ainda não subiu */
  }
  for(const s of porId.values()){out.push(s);NUV.fsig[s.id]=fSig(s);NUV.base[s.id]=s.em||0}
  guardaBase();
  fichas=out;try{localStorage.setItem(KEY,JSON.stringify(fichas))}catch(e){}
  if(fichas.some(f=>f.id!==TESTE_ID&&fSuja(f)))nuvemSobe('konfusao.fichas',fichas);
  return mudouAberta;
}
function aplicaOutra(nome,v){
  if(NUV.pend[nome])return false; /* tem mudança daqui esperando pra subir: não atropela */
  const ok={cronica:x=>x&&Array.isArray(x.arcos),mapa:x=>x&&x.pins,arquivos:x=>x&&Array.isArray(x.itens),doujutsus:x=>x&&Array.isArray(x.itens),jornal:x=>x&&Array.isArray(x.edicoes)}[nome];
  if(!ok||!ok(v))return false;
  if(nome==='cronica')CRON=v;else if(nome==='jornal')JORNAL=v;else if(nome==='mapa')MAPA=v;else if(nome==='doujutsus')DJS=v;else ARQ=v;
  const k=NUV_LOCAL[nome];if(nome==='arquivos')cacheArq();else try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}nuvUlt[k]=nuvSig(JSON.stringify(v));return true;
}
const digitando=()=>{const a=document.activeElement;return !!a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!$('#portao')?.contains(a)};
function nuvRedesenha(quais,aberta){
  if(digitando())return;
  if(quais.fichas){if(atual==='fichas')rFichas2();else if(atual==='titulo')$('#mCont').textContent=fichas.length?fichas.length+' ninja(s)':'';
    else if(atual==='ficha'&&aberta){if(fichas.some(f=>f.id===fAtual))rFicha();else{toast('Essa ficha foi apagada pelo mestre.');ir('fichas')}}}
  if((quais.cronica||quais.arquivos)&&atual==='cronica')rCronica();
  if(quais.mapa&&atual==='arena'&&painelMesaAt==='mapa')rMapa();
  if(quais.jornal){if(atual==='jornal')rJornal();else if(atual==='titulo')rTituloExtra()}
  if(quais.doujutsus&&atual==='ficha'&&typeof aba!=='undefined'&&aba==='dj')rFicha();
}
/* pergunta só as versões; baixa o que mudou */
let fichasSessao=null;
async function nuvemPuxa(agora){
  if(NUV.puxando||document.hidden)return;
  if(!nuvemOn){if(agora||Date.now()-NUV.ultPuxa>30000)nuvemLiga();return}
  if(agora&&Date.now()-NUV.ultPuxa<2000)return;
  NUV.puxando=true;NUV.ultPuxa=Date.now();
  try{
    if(arqToken()!==arqSessao)await atualizaCofre();
    const r=await fetch('/api/dados?k=revs');if(!r.ok)throw 0;const rv=await r.json();
    const token=arqToken();
    const mudou=Object.keys(rv).filter(k=>rv[k]&&rv[k]!==NUV.revs[k]);
    if(fichasSessao!==token&&!mudou.includes('fichas'))mudou.push('fichas');
    const quais={};let aberta=false;
    for(const k of mudou){
      if(k==='arquivos'){await atualizaCofre();continue}
      const d=await (await fetch('/api/dados?k='+k,{headers:arqHeaders(token)})).json();
      if(k==='fichas'){if(Array.isArray(d.v)){aberta=mesclaFichas(d.v.map(numeraFicha),d.apagadas);tiraOcultas(d.ocultas);quais.fichas=1;fichasSessao=token}}
      else if(aplicaOutra(k,d.v))quais[k]=1;
      NUV.revs[k]=rv[k];
    }
    if(mudou.length)nuvRedesenha(quais,aberta);
  }catch(e){}
  NUV.puxando=false;
}
async function nuvemLiga(){
  if(typeof window.claude?.use==='function'||location.protocol==='file:')return;
  NUV.ultPuxa=Date.now();
  let r;const t=arqToken();arqCarregando=true;
  try{r=await fetch('/api/dados?k=tudo',{headers:{accept:'application/json',...arqHeaders(t)}})}catch(e){nuvAviso('Sem conexão com a nuvem: por enquanto tudo fica salvo só neste aparelho.');return}finally{arqCarregando=false}
  if(!(r.headers.get('content-type')||'').includes('json'))return;   /* site sem servidor (teste local): fica só no aparelho */
  if(!r.ok){nuvAviso('A nuvem da mesa não respondeu: por enquanto tudo fica salvo só neste aparelho.');return}
  try{
    const T=await r.json();nuvemOn=true;arqSessao=t;arqMestre=T.arquivosMestre;cacheArq();NUV.revs=Object.assign({},T.revs||{});
    if(Array.isArray(T.fichas)){mesclaFichas(T.fichas,T.apagadas);tiraOcultas(T.ocultas);fichasSessao=t}
    for(const n of ['cronica','mapa','arquivos','doujutsus','jornal','loja']){if(NUV.pend[n]){const k=NUV_LOCAL[n];let v;try{v=n==='arquivos'?ARQ:JSON.parse(localStorage.getItem(k)||'null')}catch(e){}nuvemSobe(k,v)}else if(n!=='arquivos'||arqToken()===t)aplicaOutra(n,T[n])}
    sobeFichas();
    toast('Mesa sincronizada com a nuvem');if(t!==arqToken())atualizaCofre().catch(()=>{});
    nuvRedesenha({fichas:1,cronica:1,mapa:1,jornal:1},true);
  }catch(e){}
}
nuvemLiga();
setInterval(()=>nuvemPuxa(false),10000);

/* ---------- backup completo ---------- */
const BK_K=['konfusao.fichas','konfusao.cronica','konfusao.mapa','konfusao.jornal','konfusao.loja','konfusao.arquivos','konfusao.caderno','konfusao.arena','konfusao.cfg'];
$('#bkExp').onclick=async()=>{const o={kf:1,em:new Date().toISOString()};for(const k of BK_K){try{o[k]=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}}if(o['konfusao.cfg']){delete o['konfusao.cfg'].pinM;delete o['konfusao.cfg'].perfil}
  if(!ehMestre()&&Array.isArray(o[KEY]))o[KEY]=o[KEY].map(fichaPublica);
  const t=JSON.stringify(o),nome=`konfusao-backup-${new Date().toISOString().slice(0,10)}.json`;
  try{const d=window.claude?.use?await claude.use('downloads'):null;if(d){await d.save({filename:nome,data:t});toast('Backup salvo');return}}catch(e){if(e&&e.code==='declined')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=nome;document.body.append(a);a.click();a.remove()};
$('#bkImp').onclick=()=>{const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">RESTAURAR BACKUP</h2><p style="color:var(--mut)">Escolha o arquivo .json ou cole o texto. Substitui o que está neste aparelho.</p><input type="file" accept=".json,application/json" id="bkF"><textarea id="bkT" style="min-height:160px;margin-top:8px" placeholder="ou cole aqui"></textarea><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Restaurar</button><button class="bt" data-fecha>Cancelar</button></div>`);
  $('#bkF',m).onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#bkT',m).value=r.result};r.readAsText(f)};
  $('[data-ok]',m).onclick=()=>{try{const o=JSON.parse($('#bkT',m).value);if(!o.kf)throw 0;for(const k of BK_K){if(o[k]!==undefined&&o[k]!==null){if(k==='konfusao.cfg'){const c=Object.assign({},cfg,o[k]);localStorage.setItem(k,JSON.stringify(c))}else localStorage.setItem(k,JSON.stringify(o[k]))}}toast('Backup restaurado. Recarregando…');setTimeout(()=>location.reload(),900)}catch(e){toast('Arquivo inválido')}}};

/* Cofre: atalho do menu principal pro Arquivos (pastas da mesa + caderno pessoal) */
document.addEventListener('click',e=>{const b=e.target.closest('[data-cofre]');if(b){e.preventDefault();if(!ehMestre())return;crAba='arq';arqBusca='';arqPasta=b.dataset.cofre==='arquivos'?'meu':'lore';toca&&toca('aba');ir('cronica',false,'menu')}});
