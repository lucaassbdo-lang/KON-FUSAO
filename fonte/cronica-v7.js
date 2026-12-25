/* Crônica, Cofre, Jornal e pedidos com a cara da ficha nova. Os editores continuam em extra2/extra3/jornal/lore;
   aqui mora o que desenha as telas. São funções declaradas, então as camadas antigas que embrulham rCronica, verArq
   e rJornal seguem funcionando iguais. */
const LORE_KJ7={nota:'記',personagem:'人',inimigo:'敵',local:'場',faccao:'党',item:'物',sessao:'話',missao:'任'};
const VER_KJ7={oculto:['秘','Oculto'],nome:['名','Só o nome'],tudo:['公','Aberto']};
const n27=v=>String(Math.max(0,Math.trunc(Number(v)||0))).padStart(2,'0');
const cor7=c=>/^#[0-9a-f]{3,8}$/i.test(c||'')?c:'#ff6a13';
const conta7=(n,um,varios)=>`${n} ${n===1?um:varios}`;
const sessoes7=A=>(A?.sessoes||[]).slice().sort((x,y)=>x.num-y.num);

/* apagou sem querer: 9 segundos pra voltar atrás */
function desfaz7(msg,volta){
  $('#c7Desfaz')?.remove();const d=document.createElement('div');d.id='c7Desfaz';d.setAttribute('role','status');
  d.innerHTML=`<span>${esc(msg)}</span><button type="button">Desfazer</button>`;document.body.append(d);
  const t=setTimeout(()=>d.remove(),9000);
  $('button',d).onclick=()=>{clearTimeout(t);d.remove();volta();toast('Voltou pro lugar')};
}
/* grava no lugar do item, qualquer que seja a gaveta aberta na tela */
function salvaArq7(x){const a=arqPasta;arqPasta=x.pasta==='meu'?'meu':a==='meu'?'ind':a;salvaArq();arqPasta=a}

/* botões que escrevem as marcas do log: ninguém precisa decorar # || :: !! */
function marcas7(T){
  const M=[['Cena','# '],['Narração','|| '],['Fala','Nome:: '],['Alerta','!! '],['Corte','---'],['Negrito','**'],['Destaque','=='],['Citar página','[[']];
  const d=document.createElement('div');d.className='c7Marcas';d.setAttribute('role','group');d.setAttribute('aria-label','Marcas do texto');
  d.innerHTML=M.map(([n],i)=>`<button type="button" class="bt mini" data-mk="${i}">${n}</button>`).join('')+'<button type="button" class="bt mini" data-mkp aria-expanded="false">Prévia</button>';
  const p=document.createElement('div');p.className='crTxt c7Previa';p.hidden=true;T.before(d);T.after(p);
  const pinta=()=>{if(!p.hidden)p.innerHTML=logHTML(T.value)||'<p>Escreva algo pra ver a prévia.</p>'};T.addEventListener('input',pinta);
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.mkp!==undefined){p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden));return pinta()}
    const k=M[b.dataset.mk][1],a=T.selectionStart,z=T.selectionEnd;
    if(/^(\*\*|==|\[\[)$/.test(k)){const f=k==='[['?']]':k,s=T.value.slice(a,z);T.setRangeText(k+s+f,a,z,'end');if(!s)T.setSelectionRange(a+k.length,a+k.length)}
    else{const i=T.value.lastIndexOf('\n',a-1)+1;if(k==='---')T.setRangeText((T.value.slice(i,a)?'\n':'')+'---\n',a,a,'end');else{T.setRangeText(k,i,i,'end');if(k==='Nome:: ')T.setSelectionRange(i,i+4);else T.setSelectionRange(a+k.length,z+k.length)}}
    T.focus();T.dispatchEvent(new Event('input',{bubbles:true}))};
}

/* ======================= CRÔNICA: corredor de arcos ======================= */
function ultima7(){let r=null;for(const a of CRON.arcos)for(const s of sessoes7(a))if(!r||s.num>=r.s.num)r={a,s};return r}
const capa7=(src,kj)=>src?`<img src="${esc(src)}" alt="" loading="lazy">`:`<i class="c7SemCapa" aria-hidden="true">${kj}</i>`;
function rCronica(){
  const B=$('#crCorpo'),M=ehMestre(),U=ultima7();
  $('#crAcoes').innerHTML=`${M?'<button class="bt" id="crCena">Cena rápida</button><button class="bt pri" id="crNovoArco">+ Arco</button>':''}<details class="grupoAcoes"><summary class="bt">Mais</summary><div class="grupoAcoesLista"><button class="bt" id="crExp">Exportar</button>${M?'<button class="bt" id="crImp">Importar</button>':''}</div></details>`;
  if(!cronArco||!CRON.arcos.some(a=>a.id===cronArco))cronArco=(U?.a||CRON.arcos[0])?.id||null;
  const A=CRON.arcos.find(a=>a.id===cronArco);
  if(cronSes&&A){const S=A.sessoes.find(s=>s.id===cronSes);if(S)return leitor(A,S)}
  cronSes=null;
  if(!A){B.innerHTML=vazioHTML('巻','A história ainda não começou',M?'Crie o primeiro arco e registre a primeira sessão nele.':'Quando o mestre registrar a primeira sessão, ela aparece aqui.',M?'<button class="bt pri" data-c7arco>Criar o primeiro arco</button>':'');bindCron(null);const b=$('[data-c7arco]',B);if(b)b.onclick=()=>editaArco(null);return}
  const L=sessoes7(A),iA=CRON.arcos.indexOf(A),ult=L.at(-1),prox=MURAL().sessao;
  const lombada=(a,i)=>`<button type="button" class="crArco" data-carco="${esc(a.id)}" style="--c:${cor7(a.cor)}" aria-label="Arco ${i}: ${esc(a.titulo)}, ${conta7(a.sessoes.length,'sessão','sessões')}">${capa7(a.capa,'巻')}<span class="crN">${n27(i)}</span><b>${esc(a.titulo)}</b></button>`;
  const painel=`<article class="c7Painel" style="--c:${cor7(A.cor)}">${capa7(A.capa,'巻')}<span class="c7Num" aria-hidden="true">${n27(iA)}</span>
    <div><small>${esc(A.sub||'Arco '+iA)}</small><h2>${esc(A.titulo)}</h2><p>${L.length?`${conta7(L.length,'capítulo','capítulos')}${ult.data?` · último em ${esc(ult.data)}`:''}`:'Nenhum capítulo ainda'}</p>
    ${L.length?`<ol class="c7Prog" aria-hidden="true">${L.slice(-24).map(s=>`<li${U?.s===s?' class="on"':''}></li>`).join('')}</ol>`:''}</div></article>`;
  const atual7=U?`<section class="c7Atual" style="--c:${cor7(U.a.cor)}"><div class="c7AtCapa">${capa7(U.s.capa||U.a.capa,'話')}<b>${n27(U.s.num)}</b></div>
    <div class="c7AtTx"><small>A história parou aqui</small><h3>${esc(U.s.titulo||'Sem título')}</h3><p class="c7Onde">${esc(U.a.titulo)}${U.s.data?' · '+esc(U.s.data):''}</p>${U.s.resumo?`<p>${esc(U.s.resumo)}</p>`:''}
    <div class="c7Bts"><button class="bt pri" data-c7ler>Ler o capítulo</button><button class="bt" data-c7ver>Assistir a cena</button></div></div>
    ${prox?.quando?`<aside class="c7Prox"><i aria-hidden="true">次</i><small>Próxima sessão</small><b>${esc(prox.quando)}</b>${prox.txt?`<p>${esc(prox.txt)}</p>`:''}</aside>`:''}</section>`:'';
  B.innerHTML=`<div class="c7Corredor">${CRON.arcos.map((a,i)=>a===A?painel:lombada(a,i)).join('')}</div>
  ${M?`<div class="c7Mestre" role="group" aria-label="Ferramentas do arco"><i aria-hidden="true">師</i><span>Este arco</span><button class="bt pri" data-nova>+ Sessão</button><button class="bt" data-eda>Editar arco</button><button class="bt" data-mva="-1" aria-label="Mover o arco pra antes"${iA?'':' disabled'}>← Antes</button><button class="bt" data-mva="1" aria-label="Mover o arco pra depois"${iA<CRON.arcos.length-1?'':' disabled'}>Depois →</button></div>`:''}
  ${atual7}
  <section class="c7Caps" style="--c:${cor7(A.cor)}"><h2 class="c7H">Capítulos <small>${esc(A.titulo)}</small></h2>
  ${L.length?`<ol class="crSes">${L.map(s=>`<li${U?.s===s?' class="on"':''}><button data-cs="${esc(s.id)}"><span class="c7CapImg">${capa7(s.capa,'話')}<b class="num">${n27(s.num)}</b>${U?.s===s?'<em>Mais recente</em>':''}</span><span class="c7CapTx"><b>${esc(s.titulo||'Sem título')}</b>${s.data?`<time>${esc(s.data)}</time>`:''}${s.resumo?`<span>${esc(s.resumo)}</span>`:''}</span></button></li>`).join('')}</ol>`:vazioHTML('話','Arco sem capítulos',M?'Registre a sessão depois da mesa: título, resumo e o log.':'O primeiro capítulo chega depois da próxima sessão.')}</section>`;
  bindCron(A);
  const abre=(a,s)=>{cronArco=a.id;cronSes=s.id;toca('entra');rCronica()};
  $$('.crSes [data-cs]',B).forEach(b=>b.onclick=()=>abre(A,A.sessoes.find(s=>s.id===b.dataset.cs)));
  const l=$('[data-c7ler]',B);if(l){l.onclick=()=>abre(U.a,U.s);$('[data-c7ver]',B).onclick=()=>cena(U.s.log,U.s.capa||U.a.capa,U.s.titulo)}
}
let c7Topo='';
function leitor(A,S){
  const B=$('#crCorpo'),M=ehMestre(),i=CRON.arcos.indexOf(A),todas=CRON.arcos.flatMap(a=>sessoes7(a).map(s=>({a,s}))),k=todas.findIndex(x=>x.s===S),ant=todas[k-1],pro=todas[k+1];
  B.innerHTML=`<article class="crLog" style="--c:${cor7(A.cor)}">
  <nav class="c7Nav" aria-label="Capítulos"><button class="bt" id="crVolta">← ${esc(A.titulo)}</button><span><button class="bt" data-c7ir="${k-1}"${ant?'':' disabled'}>Anterior</button><button class="bt" data-c7ir="${k+1}"${pro?'':' disabled'}>Próximo</button></span></nav>
  <header class="crLogCapa">${capa7(S.capa||A.capa,'話')}<b class="c7Num" aria-hidden="true">${n27(S.num)}</b><div><em>${esc(A.titulo)} · sessão ${n27(S.num)}</em><h2>${esc(S.titulo||'Sem título')}</h2></div></header>
  <div class="c7Leitura"><div class="crTxt">${logHTML(S.log)||'<p class="trv">Log em branco.</p>'}</div>
  <aside class="c7Lado"><div class="c7Bts"><button class="bt pri" id="crPlay">Assistir a cena</button>${M?'<button class="bt" id="crEdS">Editar</button>':''}</div>
    ${S.resumo?`<p class="crRes7">${esc(S.resumo)}</p>`:''}
    <dl class="crLogCab"><div><dt>Data</dt><dd>${esc(S.data||'Sem data')}</dd></div><div><dt>Arquivo</dt><dd>LOG-${String(Number(S.num)||0).padStart(3,'0')}/A${n27(i)}</dd></div><div><dt>Redigido por</dt><dd>mestre</dd></div></dl><div data-lore-aqui></div></aside></div>
  ${pro?`<button type="button" class="c7Seg" data-c7ir="${k+1}"><small>Próximo capítulo</small><b>${n27(pro.s.num)} ${esc(pro.s.titulo||'Sem título')}</b></button>`:''}</article>`;
  $('#crVolta').onclick=()=>{cronSes=null;toca('aba');rCronica();$('#cronica').scrollTop=0};
  $('#crPlay').onclick=()=>cena(S.log,S.capa||A.capa,S.titulo);
  const ed=$('#crEdS');if(ed)ed.onclick=()=>editaSessao(A,S);
  $$('[data-c7ir]',B).forEach(b=>b.onclick=()=>{const x=todas[+b.dataset.c7ir];if(!x)return;cronArco=x.a.id;cronSes=x.s.id;toca('aba');rCronica()});
  if(c7Topo!==S.id)$('#cronica').scrollTop=0;c7Topo=S.id;
}

/* ======================= TUDO JUNTO ======================= */
const lt7={mais:new Set()};
function rLinhaTempo(B){
  const E=eventosTempo().filter(e=>(!LT.quem||(e.quem||[]).includes(LT.quem))&&(!LT.tipos.size||LT.tipos.has(e.k)));
  const meses={};for(const e of E){const d=new Date(e.em),k=d.getFullYear()+'-'+n27(d.getMonth()+1);(meses[k]||=[]).push(e)}
  const K=Object.fromEntries(LT_TIPOS.map(t=>[t[0],t])),max=14;
  const item=e=>{const d=new Date(e.em);return `<li class="tl-${e.k}"><span class="tlPonto" aria-hidden="true">${K[e.k][2]}</span><div class="tlCx">${e.img?`<img src="${esc(e.img)}" alt="" loading="lazy">`:''}<small>${d.toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})} · ${K[e.k][1]}${e.sub?' · '+esc(e.sub):''}</small><h3>${esc(e.tit)}</h3>${e.txt?`<p>${esc(e.txt)}</p>`:''}${e.arq?`<button class="bt mini" data-ltarq="${esc(e.arq)}">Abrir missão</button>`:e.ses?`<button class="bt mini" data-ltses="${esc(e.ses)}">Ler capítulo</button>`:e.ed?`<button class="bt mini" data-lted="${esc(e.ed)}">Ler edição</button>`:''}</div></li>`};
  B.innerHTML=`<div class="ltFiltro"><select id="ltQuem" aria-label="Personagem"><option value="">Todo mundo</option>${fichas.filter(f=>!f.teste).map(f=>`<option value="${esc(f.id)}"${LT.quem===f.id?' selected':''}>${esc(f.nome)}</option>`).join('')}</select>
    <div class="mfChips" data-rola>${LT_TIPOS.map(([k,n,kj])=>`<button class="chip${LT.tipos.has(k)?' on':''}" aria-pressed="${LT.tipos.has(k)}" data-ltk="${k}"><i>${kj}</i> ${n}</button>`).join('')}</div></div>
    ${E.length?Object.entries(meses).map(([m,L])=>{const [y,mm]=m.split('-'),tudo=lt7.mais.has(m);return `<section class="tlMes"><h2><b>${mm}</b><span>${new Date(+y,+mm-1,1).toLocaleDateString('pt-BR',{month:'long'})}</span><small>${y}</small></h2><ol class="tlLista">${(tudo?L:L.slice(0,max)).map(item).join('')}</ol>${!tudo&&L.length>max?`<button class="bt c7Mais" data-ltm="${m}">Ver mais ${L.length-max} de ${esc(new Date(+y,+mm-1,1).toLocaleDateString('pt-BR',{month:'long'}))}</button>`:''}</section>`}).join('')
    :LT.quem||LT.tipos.size?vazioHTML('探','Nada com esse filtro','Troque o personagem ou tire um dos tipos.'):vazioHTML('時','Nada nessa linha ainda','Sessões com data, missões pagas, edições do jornal, níveis e diários aparecem aqui sozinhos.')}`;
  $('#ltQuem',B).onchange=e=>{LT.quem=e.target.value;rLinhaTempo(B)};
  $$('[data-ltk]',B).forEach(b=>b.onclick=()=>{const k=b.dataset.ltk;LT.tipos.has(k)?LT.tipos.delete(k):LT.tipos.add(k);toca('aba');const x=$('.mfChips',B).scrollLeft;rLinhaTempo(B);$('.mfChips',B).scrollLeft=x;$(`[data-ltk="${k}"]`,B).focus({preventScroll:true})});
  $$('[data-ltm]',B).forEach(b=>b.onclick=()=>{lt7.mais.add(b.dataset.ltm);rLinhaTempo(B)});
  $$('[data-ltarq]',B).forEach(b=>b.onclick=()=>{const x=ARQ.itens.find(y=>y.id===b.dataset.ltarq);if(x)verArq(x)});
  $$('[data-ltses]',B).forEach(b=>b.onclick=()=>{const [a,s]=b.dataset.ltses.split('|');crAba='linha';cronArco=a;cronSes=s;rCronica()});
  $$('[data-lted]',B).forEach(b=>b.onclick=()=>{jorEd=b.dataset.lted;ir('jornal')});
}

/* ======================= PEDIDOS ======================= */
function rPedidosTodos(B){
  const M=ehMestre(),eu=EU()?.id,L=fichas.filter(f=>M||!f.dono||f.dono===eu).flatMap(f=>(f.pedidos||[]).map(p=>({f,p}))).sort((a,b)=>b.p.em-a.p.em);
  const esp=L.filter(x=>x.p.st==='pendente'),feitos=L.filter(x=>x.p.st!=='pendente'),bloco=(t,n,X,c)=>X.length?`<section class="c7Ped ${c}"><h2 class="c7H">${t} <small>${n}</small></h2><div class="pdLista">${X.map(({f,p})=>pedidoHTML(f,p,M)).join('')}</div></section>`:'';
  B.innerHTML=`<p class="trv">${M?'Aprovar ou negar fica registrado na ficha de quem pediu.':'O que suas fichas pediram ao mestre. Pra pedir algo novo, abra a ficha e vá em Diário.'}</p>
  ${bloco('Esperando resposta',esp.length,esp,'pend')}${bloco('Respondidos',feitos.length,feitos.slice(0,60),'resp')}${L.length?(M&&!esp.length?'<p class="trv">Nada esperando você.</p>':''):vazioHTML('願','Nenhum pedido','Pedidos de jutsu, treino e itens aparecem aqui.')}`;
  bindPedidos(B,()=>rCronica());
}

/* ======================= COFRE: gavetas e fichas de arquivo ======================= */
const cofre7={max:60,ver:'',st:''};
function rArquivos(B){
  const sec=['lore','meu'].includes(arqPasta)?arqPasta:'ind';
  B.innerHTML=`<nav class="loreNav c7Salas" aria-label="Seções do Cofre">${[['lore','綴','Notas ligadas'],['ind','蔵','Arquivos'],['meu','私','Meu caderno']].map(([id,k,nome])=>`<button type="button" class="${sec===id?'on':''}" data-secao-cofre="${id}" aria-pressed="${sec===id}"><i aria-hidden="true">${k}</i>${nome}</button>`).join('')}</nav><div data-cofre-conteudo></div>`;
  const fora=B;
  for(const s of $$('[data-secao-cofre]',B))s.onclick=()=>{arqPasta=s.dataset.secaoCofre;arqBusca='';ARQ_FILTRO.tags.clear();Object.assign(cofre7,{max:60,ver:'',st:''});toca('aba');rArquivos(fora);$(`[data-secao-cofre="${arqPasta}"]`,fora)?.focus({preventScroll:true})};
  B=$('[data-cofre-conteudo]',B);
  if(arqPasta==='lore')return rLore(B);
  const meu=arqPasta==='meu',M=editaCofre()||meu,ME=editaCofre()&&!meu,P=PASTAS.find(p=>p[0]===arqPasta);
  const tx=x=>semAcento([x.nome,x.tags,x.texto,x.ficha?.vila,x.ficha?.cla&&CLA(x.ficha.cla)?.n,x.ficha?.patente,x.rank].join(' '));
  const tagsDe=x=>String(x.tags||'').split(/[,·;]/).map(t=>t.trim()).filter(Boolean),temTag=(x,t)=>tagsDe(x).some(y=>semAcento(y)===semAcento(t));
  const fonte=arqFonte(),daPasta=fonte.filter(x=>meu||x.pasta===arqPasta);
  const conta={},forma={};for(const x of daPasta)for(const t of new Set(tagsDe(x).map(t=>{const k=semAcento(t);if(!forma[k]||forma[k][0]!==forma[k][0].toUpperCase())forma[k]=t[0].toUpperCase()+t.slice(1);return forma[k]})))conta[t]=(conta[t]||0)+1;
  const tagsTop=Object.entries(conta).filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,18);
  for(const t of ARQ_FILTRO.tags)if(!tagsTop.some(([k])=>k===t))tagsTop.push([t,conta[t]||0]);
  const busca=semAcento(arqBusca),geral=ARQ_FILTRO.todas&&busca&&!meu;
  let L=(geral?fonte.filter(x=>x.pasta!=='meu'):daPasta).filter(x=>(!busca||tx(x).includes(busca))&&[...ARQ_FILTRO.tags].every(t=>temTag(x,t))&&(!ME||!cofre7.ver||verDe(x)===cofre7.ver)&&(arqPasta!=='mis'||!cofre7.st||(x.st||'aberta')===cofre7.st));
  if(ARQ_FILTRO.ord==='nome')L=[...L].sort((a,b)=>a.nome.localeCompare(b.nome));
  else if(ARQ_FILTRO.ord==='nivel')L=[...L].sort((a,b)=>(+(b.ficha?.nivel||b.nv)||0)-(+(a.ficha?.nivel||a.nv)||0));
  const filtrado=busca||ARQ_FILTRO.tags.size||cofre7.ver||cofre7.st,qtd=k=>fonte.filter(x=>x.pasta===k).length,quer={tec:'Técnica',ini:'Inimigo',not:'Nota',loc:'Local',ite:'Item',mis:'Missão',meu:'Anotação'}[P[0]]||'Pessoa';
  const chip=(attr,v,on,t,n)=>`<button type="button" class="c7Fil${on?' on':''}" ${attr}="${esc(v)}" aria-pressed="${!!on}">${t}${n!=null?` <small>${n}</small>`:''}</button>`;
  const cartao=x=>{const Q=PASTAS.find(p=>p[0]===x.pasta)||P,v=verDe(x),st=MIS_ST.find(z=>z[0]===x.st),nv=Number(x.ficha?.nivel||(M?x.nv:0))||0;
    return `<button class="axFicha" data-ax="${esc(x.id)}" style="--c:${Q[3]}"><span class="c7Foto">${aparImg(x,'menu')?`<img src="${esc(aparImg(x,'menu'))}" alt="" loading="lazy">`:`<i aria-hidden="true">${esc(x.kanji||Q[4])}</i>`}${x.rank?`<span class="rk">${esc(x.rank)}</span>`:''}</span><span class="c7FTx"><b>${esc(x.nome)}</b><small>${esc(x.tags||'')||'&nbsp;'}</small><span class="c7Meta">${geral?`<em>${Q[1]}</em>`:''}${st&&x.pasta==='mis'?`<em class="st-${st[0]}">${st[1]}</em>`:''}${nv?`<em>Nv ${nv}</em>`:''}</span></span>${ME?`<span class="c7Selo v-${v}"><i aria-hidden="true">${VER_KJ7[v][0]}</i>${VER_KJ7[v][1]}</span>`:!meu&&v==='nome'?`<span class="c7Selo v-nome"><i aria-hidden="true">封</i>Só o nome</span>`:''}</button>`};
  B.innerHTML=`<div class="c7Cofre${meu?' meu':''}">
  ${meu?'':`<nav class="axPastas" aria-label="Gavetas">${PASTAS.filter(p=>p[0]!=='meu').map(p=>`<button class="axPasta${p[0]===arqPasta?' on':''}" data-ap="${p[0]}" style="--c:${p[3]}" aria-pressed="${p[0]===arqPasta}"><i aria-hidden="true">${p[4]}</i><b>${p[1]}</b><small>${qtd(p[0])}</small></button>`).join('')}</nav>`}
  <section class="c7Gav" style="--c:${P[3]}"><header class="c7GavCab"><i aria-hidden="true">${P[4]}</i><div><h2>${P[1]}</h2><p>${P[2]}</p></div>${M?`<div class="c7Bts"><button class="bt pri" id="axNovo">+ ${quer}</button>${ME&&['ini','ind'].includes(P[0])?'<button class="bt" id="axCria">Criador rápido</button>':''}${ME?'<details class="grupoAcoes"><summary class="bt">Mais</summary><div class="grupoAcoesLista"><button class="bt" id="axExp">Exportar</button><button class="bt" id="axImp">Importar</button></div></details>':''}</div>`:''}</header>
  <div class="axBarra"><input class="busca" id="axBusca" type="search" aria-label="Buscar no Cofre" placeholder="${ARQ_FILTRO.todas&&!meu?'Buscar em todas as gavetas':'Buscar em '+esc(P[1])}" value="${esc(arqBusca)}">${meu?'':`<label class="aChk axTodas"><input type="checkbox" id="axTodas"${ARQ_FILTRO.todas?' checked':''}> Todas as gavetas</label>`}<select id="axOrd" aria-label="Ordenar"><option value="">Ordem de criação</option><option value="nome"${ARQ_FILTRO.ord==='nome'?' selected':''}>Nome (A–Z)</option><option value="nivel"${ARQ_FILTRO.ord==='nivel'?' selected':''}>Nível (maior primeiro)</option></select><button type="button" class="bt" id="axLista" aria-pressed="${!!cfg.cofreLista}">${cfg.cofreLista?'Ver em cartões':'Ver em lista'}</button></div>
  ${ME&&daPasta.length?`<div class="c7Fils" role="group" aria-label="Quem vê">${chip('data-axv','',!cofre7.ver,'Tudo',daPasta.length)}${VER_ARQ.map(([k])=>chip('data-axv',k,cofre7.ver===k,`<i aria-hidden="true">${VER_KJ7[k][0]}</i> ${VER_KJ7[k][1]}`,daPasta.filter(x=>verDe(x)===k).length)).join('')}</div>`:''}
  ${arqPasta==='mis'&&daPasta.length?`<div class="c7Fils" role="group" aria-label="Situação">${chip('data-axs','',!cofre7.st,'Qualquer situação')}${MIS_ST.map(([k,n])=>chip('data-axs',k,cofre7.st===k,n,daPasta.filter(x=>(x.st||'aberta')===k).length)).join('')}</div>`:''}
  ${tagsTop.length?`<details class="c7Tags"${cofre7.tags||ARQ_FILTRO.tags.size?' open':''}><summary>Filtrar por tag${ARQ_FILTRO.tags.size?` (${ARQ_FILTRO.tags.size})`:''}</summary><div class="axTags">${tagsTop.map(([t,n])=>chip('data-axt',t,ARQ_FILTRO.tags.has(t),esc(t),n)).join('')}</div></details>`:''}
  ${filtrado?`<p class="axConta">${conta7(L.length,'resultado','resultados')}${geral?' em todas as gavetas':''} <button type="button" class="linkBt" id="axTagLimpa">Limpar filtros</button></p>`:''}
  <div class="axGrade${cfg.cofreLista?' lista':''}">${L.slice(0,cofre7.max).map(cartao).join('')}</div>
  ${L.length>cofre7.max?`<button type="button" class="bt c7Mais" id="axMais">Mostrar mais ${Math.min(60,L.length-cofre7.max)} de ${L.length-cofre7.max}</button>`:''}
  ${L.length?'':filtrado?vazioHTML('探','Nada com esse filtro','Tire um filtro ou mude a busca.'):vazioHTML(P[4],meu?'Caderno em branco':'Gaveta vazia',M?`Use “+ ${quer}” pra guardar o primeiro.`:'O mestre ainda não guardou nada aqui.')}</section></div>`;
  const de=(s,fn)=>$$(s,B).forEach(b=>b.onclick=()=>fn(b)),re=(sel)=>{toca('aba');rCronica();if(sel)$('#crCorpo '+sel)?.focus({preventScroll:true})};
  de('[data-axt]',b=>{const t=b.dataset.axt;ARQ_FILTRO.tags.has(t)?ARQ_FILTRO.tags.delete(t):ARQ_FILTRO.tags.add(t);cofre7.max=60;re(`[data-axt="${CSS.escape(t)}"]`)});
  de('[data-axv]',b=>{cofre7.ver=b.dataset.axv;cofre7.max=60;re(`[data-axv="${b.dataset.axv}"]`)});
  de('[data-axs]',b=>{cofre7.st=b.dataset.axs;cofre7.max=60;re(`[data-axs="${b.dataset.axs}"]`)});
  de('#axTagLimpa',()=>{ARQ_FILTRO.tags.clear();arqBusca='';Object.assign(cofre7,{max:60,ver:'',st:''});re('#axBusca')});
  de('#axMais',()=>{const n=cofre7.max;cofre7.max+=60;rCronica();$$('#crCorpo [data-ax]')[n]?.focus({preventScroll:true})});
  de('#axLista',()=>{cfg.cofreLista=!cfg.cofreLista;salvaCfg();re('#axLista')});
  de('[data-ap]',b=>{arqPasta=b.dataset.ap;arqBusca='';ARQ_FILTRO.tags.clear();Object.assign(cofre7,{max:60,ver:'',st:''});re(`[data-ap="${arqPasta}"]`)});
  de('#axNovo',()=>editaArq(null));de('#axCria',()=>abreCriadorRapido('npc'));de('#axExp',exportaCofre);de('#axImp',importaCofre);
  de('[data-ax]',b=>verArq(arqFonte().find(x=>x.id===b.dataset.ax)));
  const tg=$('.c7Tags',B);if(tg)tg.ontoggle=()=>{cofre7.tags=tg.open};
  const t=$('#axTodas',B);if(t)t.onchange=()=>{ARQ_FILTRO.todas=t.checked;re('#axTodas')};
  const o=$('#axOrd',B);o.onchange=()=>{ARQ_FILTRO.ord=o.value;re('#axOrd')};
  const bu=$('#axBusca',B);bu.oninput=()=>{arqBusca=bu.value;cofre7.max=60;clearTimeout(bu._t);bu._t=setTimeout(()=>{if(!bu.isConnected)return;rCronica();const n=$('#axBusca');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)};
  {const T=$('.axPastas',B),on=T&&$('.on',T);if(on&&T.scrollWidth>T.clientWidth+4)T.scrollLeft=on.offsetLeft-T.offsetLeft-(T.clientWidth-on.offsetWidth)/2}
}
/* mostrar pra mesa: abre o arquivo inteiro (menos o segredo) e avisa no canal de avisos */
async function mostraMesa7(x){
  x.ver='tudo';delete x.oculto;salvaArq7(x);if(atual==='cronica')rCronica();
  try{await enviaFeedMesa('chat',{canal:'avisos',texto:`Arquivo aberto no Cofre: ${x.nome}.`});toast('Aberto pra mesa, e o aviso saiu no chat')}
  catch(e){toast('Aberto pra mesa. O aviso no chat não saiu.')}
}
function verArq(x){
  if(!x||(verDe(x)==='oculto'&&!ehMestre()&&x.pasta!=='meu'))return;
  if(!ehMestre()&&x.pasta!=='meu')x=publicoArq(x);
  const P=PASTAS.find(p=>p[0]===x.pasta)||PASTAS[0],M=x.pasta==='meu'||editaCofre(),ME=M&&x.pasta!=='meu',mis=x.pasta==='mis',ini=x.pasta==='ini',v=verDe(x),st=MIS_ST.find(z=>z[0]===x.st);
  const part=fichas.filter(f=>(x.part||[]).includes(f.id)).map(f=>f.nome);
  const rec=[x.ryo?fmt(x.ryo)+' ryō':'',x.niveis?'+'+(Number(x.niveis)||0)+' nível'+(x.niveis>1?'s':''):'',x.itensRec||''].filter(Boolean);
  const linhas=[ini&&x.tecs&&['Técnicas',x.tecs],mis&&part.length&&['Quem foi',part.join(', ')],mis&&rec.length&&['Recompensa',rec.join(' · ')+(x.pago?' (já entregue)':'')]].filter(Boolean);
  const m=modal(`<div class="axVer" style="--c:${P[3]}"><figure class="c7Foto">${aparImg(x,'ficha')?`<img src="${esc(aparImg(x,'ficha'))}" alt="">`:`<i aria-hidden="true">${esc(x.kanji||P[4])}</i>`}${x.rank?`<span class="rk">${esc(x.rank)}</span>`:''}</figure>
  <div class="c7DosTx"><small>${P[4]} ${esc(P[1])}${x.rank?' · rank '+esc(x.rank):''}${mis&&st?' · '+st[1]:''}${x.data?' · '+esc(x.data):''}</small><h2>${esc(x.nome)}</h2>${x.tags?`<p class="tags">${esc(x.tags)}</p>`:''}
  ${M&&fichaDoItem(x)?fichaCofreTxt(x):''}${M?civilHTML(x):''}${ini&&M&&!fichaDoItem(x)?`<p class="axFicha2">Nível ${Number(x.nv)||30} · ${esc((NPC_TIPO[x.estilo]||NPC_TIPO.tai)[0])}${x.chefe?' · chefe '+esc(CHEFE_NIVEIS[x.chefe-1]?.n||''):''}${x.vida?' · vida '+fmt(x.vida):''}${x.qtd>1?' · em grupo de '+(Number(x.qtd)||1):''}</p>`:''}
  ${linhas.length?`<dl class="c7Dl">${linhas.map(([t,d])=>`<div><dt>${t}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`:''}</div>
  ${ME?`<span class="c7Selo grande v-${v}"><i aria-hidden="true">${VER_KJ7[v][0]}</i>${VER_KJ7[v][1]}</span>`:''}
  <div class="c7DosCorpo">${x.texto?`<p class="c7Pre">${esc(x.texto)}</p>`:!M&&v==='nome'?'<p class="c7Lacre"><i aria-hidden="true">封</i>A mesa só conhece o nome. O resto deste arquivo está lacrado.</p>':'<p class="trv">Nada escrito ainda.</p>'}${mis&&x.relatorio?`<h3>Relatório</h3><p class="c7Pre">${esc(x.relatorio)}</p>`:''}${M&&x.segredo?`<div class="axSeg"><b>${x.pasta==='meu'?'Segredo':'Só o mestre vê'}</b><p class="c7Pre">${esc(x.segredo)}</p></div>`:''}</div></div>
  ${ME?`<div class="axRevela" role="group" aria-label="Quem vê">${VER_ARQ.map(([k,n,d])=>`<button type="button" class="v-${k}${v===k?' on':''}" data-av="${k}" aria-pressed="${v===k}"><i aria-hidden="true">${VER_KJ7[k][0]}</i><span><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>`:''}
  <div class="c7Bts c7Pe">${M&&(ini||fichaDoItem(x))?'<button class="bt pri" id="axAr">Mandar pra arena</button>':''}${mis&&ehMestre()?'<button class="bt pri" id="axTime">Mandar pro time</button>':''}${mis&&M&&!x.pago?'<button class="bt" id="axPaga">Dar recompensa</button>':''}${ME&&v!=='tudo'?'<button class="bt" id="axMostra">Mostrar pra mesa</button>':''}${ME&&(ini||x.pasta==='ind')?'<button class="bt" id="axApar">Imagens e formas</button>':''}${ini&&M?'<button class="bt" id="axBB">Bingo Book</button>':''}${M?'<button class="bt" id="axEd">Editar</button>':''}<button class="bt" data-fecha>Fechar</button></div>`);
  m.classList.add('folha','c7Dos');
  const on=(id,fn)=>{const b=$('#'+id,m);if(b)b.onclick=fn};
  $$('[data-av]',m).forEach(b=>b.onclick=()=>{x.ver=b.dataset.av;delete x.oculto;salvaArq7(x);toast(x.ver==='oculto'?'Escondido dos players':x.ver==='nome'?'Players veem só o nome':'Players veem tudo (menos o segredo)');m.remove();if(atual==='cronica')rCronica();verArq(x)});
  on('axBB',async()=>{if(!ehMestre())return;const cv=document.createElement('canvas');cv.width=1080;cv.height=1440;const f={nome:x.nome,ret:x.img,vila:(x.tags||'?').split('·')[0].trim(),nivel:x.nv||40,bbRec:x.rec,bbCond:'Vivo ou morto',bbTx:x.texto,est:{kanji:'敵'}};await Promise.all(['400 92px Anton','400 60px "Yuji Syuku"','700 40px Rajdhani'].map(q=>document.fonts.load(q).catch(()=>0)));await bingoBook(f,cv);const j=modal(`<canvas class="cdPrev"></canvas><div style="display:flex;gap:8px"><button class="bt pri" data-b>Baixar</button><button class="bt" data-fecha>Fechar</button></div>`);const c2=$('canvas',j);c2.width=cv.width;c2.height=cv.height;c2.getContext('2d').drawImage(cv,0,0);$('[data-b]',j).onclick=()=>baixaCanvas(cv,`bingo-book-${slug(x.nome)}.png`)});
  on('axApar',()=>{m.remove();abreAparencia(x)});on('axAr',()=>{m.remove();mandaPraArena(x)});on('axTime',()=>{m.remove();redeMandaMissao(null,x)});on('axPaga',()=>{m.remove();pagaMissao(x)});
  on('axMostra',()=>{m.remove();mostraMesa7(x)});on('axEd',()=>{m.remove();editaArq(x)});
}
/* notas ligadas: sem página aberta, a estante mostra o que existe por tipo */
function estante7(paginas,mestre){
  if(!paginas.length)return vazioHTML('綴','Nenhuma nota ainda',mestre?'Crie a primeira página. Escreva [[Nome]] pra ligar uma na outra.':'O mestre ainda não publicou nenhuma página.',mestre?'<button class="bt pri" data-estante-nova>Criar página</button>':'');
  const T=Object.entries(LORE_TIPOS).map(([k,n])=>[k,n,paginas.filter(p=>p.tipo===k)]).filter(t=>t[2].length);
  return `<h3 class="c7H">Estante <small>${conta7(paginas.length,'página','páginas')}</small></h3><div class="c7Est">${T.map(([k,n,L])=>`<section><h4><i aria-hidden="true">${LORE_KJ7[k]}</i>${n} <small>${L.length}</small></h4>${L.slice(0,5).map(p=>`<button type="button" data-estante="${esc(p.id)}">${esc(p.nome)}</button>`).join('')}${L.length>5?`<p>e mais ${L.length-5} no índice</p>`:''}</section>`).join('')}</div>`;
}

/* ======================= JORNAL IMPRESSO ======================= */
const J7_LADO=['boato','procurado','tempo','opiniao'],J7_PE=['carta','classificado'];
let j7Aberta=null; /* a pauta começa aberta no PC e fechada no celular, depois fica como o mestre deixou */
function publica7(ed){
  if(!ed.pub){const v=jorVagas(ed)[0];if(v){toast('Falta preencher '+v.v.join(', ')+' em "'+v.tit+'".');return editaMateria(ed,ed.materias.find(m=>m.id===v.id))}
    if(jorRepetida(JORNAL.edicoes,ed))return toast('A notícia desse evento já está publicada em outra edição.')}
  ed.pub=!ed.pub;
  if(ed.pub&&!ed.repDado&&typeof repGanha==='function'){const tx=semAcento(JSON.stringify(ed.materias||ed.mat||ed)).toLowerCase(),cit=fichas.filter(f=>f.dono&&f.nome&&f.nome.length>2&&new RegExp('\\b'+semAcento(f.nome).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(tx));cit.forEach(f=>repGanha(f,3,'Saiu no jornal (nº '+ed.num+')'));if(cit.length){ed.repDado=1;salvar()}}
  salvaJornal();toast(ed.pub?(jorAgenda(ed)?'Edição agendada: sai '+jorAgenda(ed)+'.':'Edição publicada: os players já leem.'):'Voltou a rascunho.');rJornal();rTituloExtra();
}
function rJornal(){
  const B=$('#jrCorpo'),dono=ehMestre(),pv=dono&&jorPrevia&&jorPrevia===jorEd?JORNAL.edicoes.find(e=>e.id===jorPrevia):null,M=dono&&!pv,eds=pv?[jorProPlayer(pv)]:jorPublicas();if(!pv)jorPrevia=null;
  $('#jrAcoes').innerHTML=M?'<button class="bt pri" id="jrNova">+ Nova edição</button>':'';
  if(M)$('#jrNova').onclick=()=>novaEdicao();
  if(!eds.length){B.innerHTML=vazioHTML('報',M?'Nenhuma edição ainda':'A banca está vazia',M?'Monte a primeira. Ela só aparece pros players quando você publicar.':'O jornal sai quando o mestre publicar.');return}
  const ed=eds.find(e=>e.id===jorEd)||eds[0];jorEd=ed.id;
  const mats=ed.materias||[],dest=mats.find(m=>m.dest)||mats[0],resto=mats.filter(m=>m!==dest),lado=resto.filter(m=>J7_LADO.includes(m.sec)),pe=resto.filter(m=>J7_PE.includes(m.sec)),meio=resto.filter(m=>!J7_LADO.includes(m.sec)&&!J7_PE.includes(m.sec));
  const num=e=>Math.trunc(Number(e.num)||0),sec=k=>JOR_SEC[k]||[k,'記'],pars=t=>esc(t||'').split(/\n\s*\n+/).filter(p=>p.trim()).map(p=>`<p>${p.trim().replace(/\n/g,'<br>')}</p>`).join('');
  const mat=(m,c='')=>`<article class="jrMat ${c}">${c&&m.sec==='boato'?'<p class="jrDiz">Boato, não confirmado</p>':''}${m.img?`<figure><span class="jrFoto"><img src="${esc(m.img)}" alt="${esc(m.leg||'')}" loading="lazy"></span>${m.leg?`<figcaption>${esc(m.leg)}</figcaption>`:''}</figure>`:''}<h3>${esc(m.tit)}</h3>${m.sub?`<p class="jrSub">${esc(m.sub)}</p>`:''}${m.autor&&!['carta','boato','classificado'].includes(m.sec)?`<p class="jrPor">${m.sec==='tempo'?'Previsão de':m.sec==='opiniao'?'Coluna de':'Por'} ${esc(m.autor)}</p>`:''}<div class="jrTx">${pars(m.txt)}</div>${m.autor&&['carta','boato','classificado'].includes(m.sec)?`<p class="jrPor fim">${esc(m.autor)}</p>`:''}</article>`;
  const secoes=(L,ordem)=>ordem.filter(k=>L.some(m=>m.sec===k)).map(k=>`<section class="jrSec s-${esc(k)}"><h4><i aria-hidden="true">${esc(sec(k)[1])}</i>${esc(sec(k)[0])}</h4>${k==='boato'?'<p class="jrDiz">Ouvido por aí. A Folha não confirmou.</p>':''}${L.filter(m=>m.sec===k).map(m=>mat(m)).join('')}</section>`).join('');
  const capaEd=e=>{const L=e.materias||[],d=L.find(m=>m.dest)||L[0];return `<button class="jrCapa${e===ed?' on':''}${jorSaiu(e)?'':' rasc'}" data-ed="${esc(e.id)}" aria-pressed="${e===ed}"><span><b>Nº ${num(e)}</b><small>${esc(e.data)}</small></span><strong>${esc(d?.tit||'Sem matérias')}</strong>${!e.pub?'<em>Rascunho</em>':jorAgenda(e)?`<em>Sai ${esc(jorAgenda(e))}</em>`:''}</button>`};
  const estado=!ed.pub?['Rascunho','só você vê']:jorAgenda(ed)?['Agendada','sai '+jorAgenda(ed)]:['Publicada','os players já leem'];
  const mesa=M?`<aside class="j7Mesa" aria-label="Mesa do editor"><header><i aria-hidden="true">師</i><div><h2>Mesa do editor</h2><p><b class="${ed.pub?'ok':''}">${estado[0]}</b> · ${esc(estado[1])}</p></div></header>
    <div class="c7Bts"><button class="bt pri" id="jrAdd">+ Matéria</button><button class="bt" id="jrPub"${mats.length||ed.pub?'':' disabled title="Escreva uma matéria antes"'}>${ed.pub?'Voltar a rascunho':'Publicar'}</button>${mats.length?'<button class="bt" id="jrVer">Ver como player</button>':''}${typeof sgPodeRefazer==='function'&&sgPodeRefazer(ed)?'<button class="bt" id="jrRefaz">Refazer pelos desfechos</button>':''}<button class="bt" id="jrEdEd">Dados da edição</button></div>
    ${mats.length?`<details class="j7Det"${j7Aberta??innerWidth>1180?' open':''}><summary>Pauta <small>${conta7(mats.length,'matéria','matérias')}</small></summary><ol class="j7Pauta">${mats.map((m,i)=>`<li${m===dest?' class="dest"':''}><button type="button" class="j7Ed" data-edmat="${esc(m.id)}"><i aria-hidden="true">${esc(sec(m.sec)[1])}</i><span><b>${esc(m.tit)}</b><small>${m===dest?'Manchete':esc(sec(m.sec)[0])}</small></span></button><span class="j7Mv"><button type="button" data-mvm="${i}|-1" aria-label="Subir ${esc(m.tit)}"${i?'':' disabled'}>↑</button><button type="button" data-mvm="${i}|1" aria-label="Descer ${esc(m.tit)}"${i<mats.length-1?'':' disabled'}>↓</button></span></li>`).join('')}</ol></details>`:''}</aside>`:'';
  B.innerHTML=`${pv?`<div class="jrPrevia" role="status"><p><b>Prévia</b> É isto que o player recebe${pv.pub?'':' quando você publicar'}.</p><button class="bt" id="jrVolta">Voltar à mesa do editor</button></div>`:''}<div class="jrBanca"${pv?' hidden':''} role="group" aria-label="Edições" data-rola>${eds.map(capaEd).join('')}</div>
  <div class="j7Grade${M?' com':''}">${mesa}<div class="j7Folha"><div class="j7Ferr"></div>
  <div class="jrPapel">
    <header class="jrCab"><div class="jrFaixa"><span>Edição nº ${num(ed)}</span><span>${esc(ed.data)}</span><span>${Number(ed.preco)||5} ryō</span></div>
      <h2 class="jrNome">A FOLHA</h2><i class="j7Kj" aria-hidden="true">木ノ葉新報</i><p class="j7Lema">o jornal da Vila Oculta da Folha</p></header>
    ${dest?`<div class="j7Corpo${lado.length?' comLado':''}"><section class="jrManchete${dest.img?'':' semFoto'}">${mat(dest,'dest')}</section>${meio.length?`<div class="jrColunas n${Math.min(3,meio.length)}">${secoes(meio,[...new Set([...Object.keys(JOR_SEC),...meio.map(m=>m.sec)])].filter(k=>!J7_LADO.includes(k)&&!J7_PE.includes(k)))}</div>`:''}${lado.length?`<div class="j7Lado">${secoes(lado,J7_LADO)}</div>`:''}${pe.length?`<div class="jrRodape">${secoes(pe,J7_PE)}</div>`:''}</div>`:`<div class="j7Branco"><b aria-hidden="true">白</b><h3>${M?'Página em branco':'Edição sem matérias'}</h3>${M?'<p>A primeira matéria vira a manchete.</p><button class="bt pri" id="jrPrim">Escrever a manchete</button>':''}</div>`}
    <footer class="jrPe">Impresso na gráfica da Torre · distribuído por clones · não aceitamos reclamações de jounin</footer>
  </div></div></div>`;
  $$('[data-ed]',B).forEach(b=>b.onclick=()=>{jorEd=b.dataset.ed;toca('aba');const x=$('.jrBanca',B).scrollLeft;rJornal();$('.jrBanca',B).scrollLeft=x;$('.jrCapa.on',B)?.focus({preventScroll:true})});
  if(pv)$('#jrVolta').onclick=()=>{jorPrevia=null;rJornal();$('#jrVer')?.focus({preventScroll:true})};
  if(!M)return;
  {const b=$('#jrVer');if(b)b.onclick=()=>{jorPrevia=ed.id;rJornal();$('#jrVolta')?.focus({preventScroll:true});$('.jrPrevia',B)?.scrollIntoView({block:'start'})}}
  {const b=$('#jrRefaz');if(b)b.onclick=()=>sgRefaz(ed)}
  {const d=$('.j7Det',B);if(d)$('summary',d).onclick=()=>{j7Aberta=!d.open}}
  $('#jrAdd').onclick=()=>editaMateria(ed);const pr=$('#jrPrim');if(pr)pr.onclick=()=>editaMateria(ed);
  $('#jrEdEd').onclick=()=>editaEdicao(ed);$('#jrPub').onclick=()=>publica7(ed);
  $$('[data-edmat]',B).forEach(b=>b.onclick=()=>editaMateria(ed,mats.find(m=>m.id===b.dataset.edmat)));
  $$('[data-mvm]',B).forEach(b=>b.onclick=()=>{const [i,d]=b.dataset.mvm.split('|').map(Number);const [x]=mats.splice(i,1);mats.splice(i+d,0,x);salvaJornal();rJornal();($(`[data-mvm="${i+d}|${d}"]:not(:disabled)`,B)||$(`[data-mvm="${i+d}|${-d}"]`,B))?.focus({preventScroll:true})});
}

/* ======================= GUIA DO ARCO: abas com kanji, todas à vista ======================= */
const GA_KJ7={agora:'今',roteiro:'巻',pessoas:'人',lutas:'戦',docs:'書',sessoes:'話',finais:'終',extras:'附'};
{const dg=desenhaGuia;desenhaGuia=function(){const r=dg.apply(this,arguments);$$('#guiaArco [data-gaaba]').forEach(b=>{if(!$('i',b))b.insertAdjacentHTML('afterbegin',`<i aria-hidden="true">${GA_KJ7[b.dataset.gaaba]||'記'}</i>`)});return r}}
