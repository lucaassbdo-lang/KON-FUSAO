/* Telas: mural de fichas por time, quadro de avisos no início, lugares da vila com gente/missão/loja e linha do tempo completa.
   Dados do mestre que os players leem ficam em ARQ.mural (sobe junto do Cofre e passa no filtro público). */
const MURAL=()=>{if(!ARQ.mural||typeof ARQ.mural!=='object')ARQ.mural={};const M=ARQ.mural;M.avisos=M.avisos||[];M.times=M.times||{};M.lojas=M.lojas||{};M.locItens=M.locItens||{};return M};
const quando=t=>{const d=Date.now()-t;if(d<36e5)return 'agora há pouco';if(d<864e5)return 'hoje';if(d<1728e5)return 'ontem';if(d<6048e5)return Math.floor(d/864e5)+' dias atrás';return new Date(t).toLocaleDateString('pt-BR')};
const vazioHTML=(kj,tit,txt,bt)=>`<div class="vazio"><b aria-hidden="true">${kj}</b><h3>${esc(tit)}</h3>${txt?`<p>${esc(txt)}</p>`:''}${bt||''}</div>`;

/* ======================= MURAL DE FICHAS ======================= */
const MF={busca:'',vila:'',time:''};
function cartazHTML(f,i){
  const e=est(f),c=CLA(f.cla),cl=CLSF(f.cls),vp=vilaInfoF(f.vila),les=(f.lesoes||[]).length,rep=typeof repNivel==='function'?repNivel(f)[1]:'';
  return `<button type="button" class="mfCartaz${f.morto?' morto':''}" data-mf="${esc(f.id)}" style="--c:${esc(e.cor||'var(--selo)')};--i:${i}">
    <span class="mfFaixa"><span>${esc(f.vila||'?')}</span><span>${esc(f.patente||tierDe(f.nivel||1)[2])}</span></span>
    <span class="mfRet" data-pat="${PAT_K(f)}"><img src="${esc(retratoDe(f,'menu'))}" alt="" loading="lazy">${vp?`<i class="mfVk" aria-hidden="true">${esc(vp.vk)}</i>`:''}<span class="mfNv">${Number(f.nivel)||1}</span></span>
    <span class="mfNome">${esc(f.nome||'Sem nome')}</span>
    <span class="mfSub">${esc(c?.n||'?')} · ${esc(cl?.n||'?')}</span>
    <span class="mfRodape">${rep?`<em>${esc(rep)}</em>`:''}${les?`<em class="mfLes" title="${les} lesão(ões)">✚ ${les}</em>`:''}${f.morto?'<em>caído</em>':''}</span></button>`;
}
/* sensei do time: placa com foto (ou kanji), que o mestre escolhe no Cofre ou nas fichas */
const mfRosto=(img,kj)=>img?`<img src="${esc(img)}" alt="" loading="lazy">`:`<i aria-hidden="true">${esc((kj||'師').slice(0,2))}</i>`;
const mfSenseiHTML=(t,M)=>t?.sensei?`<span class="mfSensei"><span class="mfRosto">${mfRosto(t.img,t.kanji)}</span><span><small>Sensei</small><b>${esc(t.sensei)}</b></span></span>`:M?'<span class="mfSensei vazio"><span class="mfRosto"><i aria-hidden="true">師</i></span><span><small>Sensei</small><b>Ninguém ainda</b></span></span>':'';
const SEN_PAT=/jounin|jōnin|kage\b|sannin|anbu|sensei/i;
/* quem pode ser sensei: indivíduos do Cofre e fichas da mesa. Jounin pra cima vem primeiro */
function senseisPossiveis(){
  const L=[],visto=new Set(),poe=x=>{const k=semAcento(x.n);if(!x.n||visto.has(k))return;visto.add(k);L.push(x)};
  for(const f of fichas)if(!f.teste&&SEN_PAT.test(f.patente||''))poe({n:f.nome,img:aparImg(f,'menu'),kj:f.est?.kanji,d:[f.patente,CLA(f.cla)?.n].filter(Boolean).join(' · '),alto:1,busca:f.vila});
  for(const i of ARQ.itens)if(i.pasta==='ind')poe({n:i.nome,img:aparImg(i,'menu'),kj:i.kanji||i.ficha?.est?.kanji,d:i.ficha?.patente?[i.ficha.patente,i.ficha.vila].filter(Boolean).join(' · '):String(i.tags||''),
    alto:/\bsensei\b/i.test(i.tags||'')?2:SEN_PAT.test([i.ficha?.patente,i.tags,String(i.texto||'').slice(0,60)].join(' '))?1:0,busca:i.tags});
  return L.sort((a,b)=>b.alto-a.alto||a.n.localeCompare(b.n,'pt'));
}
/* a foto vai menor junto com o time: o player vê o sensei mesmo se o item do Cofre estiver escondido */
async function fotoSensei(u){
  if(!u||!u.startsWith('data:image'))return u||'';
  try{const im=await carregaImg(u);if(!im)return '';const cv=document.createElement('canvas');cv.width=cv.height=120;const s=Math.max(120/im.width,120/im.height),w=im.width*s,h=im.height*s;cv.getContext('2d').drawImage(im,(120-w)/2,Math.min(0,(120-h)*.2),w,h);return cv.toDataURL('image/webp',.82)}catch(e){return ''}
}
function editaTime(t){
  if(!ehMestre())return;const T=MURAL().times,at=T[t]||{},todos=senseisPossiveis();let foto={img:at.img||'',kj:at.kanji||''},q='';
  const m=modal(`<h2>Editar time</h2><div class="campo"><label for="mtN">Nome do time</label><input id="mtN" maxlength="24" value="${esc(t)}"></div>
    <div class="campo"><label for="mfS">Nome do sensei</label><div class="mtNome"><span class="mfRosto" id="mtRosto"></span><input id="mfS" maxlength="40" value="${esc(at.sensei||'')}" placeholder="Escolha abaixo ou escreva"></div></div>
    <div class="campo"><label for="mtQ">Escolher do Cofre</label><input id="mtQ" class="busca" type="search" placeholder="Buscar por nome, vila ou patente"></div><div class="mtLista" id="mtL"></div>
    <div class="mtPe"><button type="button" class="bt pri" data-ok>Salvar</button><button type="button" class="bt" data-fecha>Cancelar</button>${at.sensei?'<button type="button" class="bt red" data-tira>Tirar sensei</button>':''}</div>`);
  const nm=$('#mfS',m),rosto=()=>{$('#mtRosto',m).innerHTML=mfRosto(foto.img,foto.kj)};
  const lista=()=>{const L=todos.map((x,i)=>[x,i]).filter(([x])=>!q||semAcento([x.n,x.d,x.busca].join(' ')).includes(q));
    $('#mtL',m).innerHTML=L.slice(0,60).map(([x,i])=>`<button type="button" data-i="${i}" aria-pressed="${x.n===nm.value}"><span class="mfRosto">${mfRosto(x.img,x.kj)}</span><span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span></button>`).join('')||'<p>Ninguém com esse nome. Você pode escrever o nome no campo de cima.</p>'};
  $('#mtL',m).onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const x=todos[+b.dataset.i];nm.value=x.n.slice(0,40);foto={img:x.img,kj:x.kj||''};toca('aba');rosto();$$('[data-i]',m).forEach(o=>o.setAttribute('aria-pressed',o===b))};
  nm.oninput=()=>{if(!nm.value.trim()){foto={img:'',kj:''};rosto()}};
  $('#mtQ',m).oninput=e=>{q=semAcento(e.target.value.trim());lista()};
  const grava=async tira=>{
    const novo=$('#mtN',m).value.trim().slice(0,24)||t,sen=tira?'':nm.value.trim();
    const dados=sen?{sensei:sen,...(foto.img?{img:await fotoSensei(foto.img)}:{}),...(foto.kj?{kanji:String(foto.kj).slice(0,2)}:{})}:null,TT=MURAL().times;
    if(novo!==t){delete TT[t];let n=0;for(const f of fichas)if(f.time===t){f.time=novo;n++}if(MF.time===t)MF.time=novo;salvar();toast(`${t} agora é ${novo} (${n} ficha${n===1?'':'s'})`)}
    if(dados)TT[novo]=dados;else if(novo===t||tira)delete TT[novo];
    salvaArq();m.remove();rMuralFichas()};
  $('[data-ok]',m).onclick=()=>grava(false);const ti=$('[data-tira]',m);if(ti)ti.onclick=()=>grava(true);
  rosto();lista();
}
function rMuralFichas(){
  const sec=$('#fichas');if(!sec)return;
  let box=$('#muralFichas');if(!box){box=document.createElement('div');box.id='muralFichas';box.className='wrap wide';$('.selWrap',sec).after(box)}
  const todas=fichas.filter(f=>!f.teste&&(!f.npc||f.time)),M=ehMestre(),T=MURAL().times;
  const vilas=[...new Set(todas.map(f=>f.vila).filter(Boolean))],times=[...new Set(todas.map(f=>f.time||'Sem time'))].sort((a,b)=>a==='Sem time'?1:b==='Sem time'?-1:a.localeCompare(b,'pt',{numeric:true}));
  const q=semAcento(MF.busca);
  const L=todas.filter(f=>(!MF.vila||f.vila===MF.vila)&&(!MF.time||(f.time||'Sem time')===MF.time)&&(!q||semAcento([f.nome,CLA(f.cla)?.n,CLSF(f.cls)?.n,f.vila,f.time].join(' ')).includes(q)));
  const grupos=times.filter(t=>!MF.time||t===MF.time).map(t=>[t,L.filter(f=>(f.time||'Sem time')===t)]).filter(([,l])=>l.length);
  box.innerHTML=`<div class="mfFiltros"><input class="busca" id="mfBusca" type="search" placeholder="Buscar por nome, clã, classe" value="${esc(MF.busca)}" aria-label="Buscar ficha">
    <div class="mfChips" role="group" aria-label="Vila"><button class="chip${!MF.vila?' on':''}" data-mfv="">Todas as vilas</button>${vilas.map(v=>`<button class="chip${MF.vila===v?' on':''}" data-mfv="${esc(v)}">${esc(v)}</button>`).join('')}</div>
    <div class="mfChips" role="group" aria-label="Time"><button class="chip${!MF.time?' on':''}" data-mft="">Todos os times</button>${times.map(t=>`<button class="chip${MF.time===t?' on':''}" data-mft="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>
    ${grupos.length?grupos.map(([t,l])=>`<section class="mfTime" style="--n:${Math.min(5,l.length+(t===grupos.at(-1)[0]&&!q?1:0))}"><header><h2>${esc(t)}</h2>${t!=='Sem time'?mfSenseiHTML(T[t],M)+(M?`<button type="button" class="mfEdita" data-mfsen="${esc(t)}" aria-label="Editar ${esc(t)}" title="Editar time e sensei"><i aria-hidden="true">筆</i>Editar</button><button type="button" class="mfEdita" data-mfnpc="${esc(t)}" aria-label="NPCs de ${esc(t)}" title="Colocar ou tirar NPC do time"><i aria-hidden="true">加</i>NPC</button>`:''):''}<span class="mfQt">${l.length} ninja${l.length>1?'s':''}</span></header>
      <div class="mfGrade">${l.map((f,i)=>cartazHTML(f,i)).join('')}${t===grupos.at(-1)[0]&&!q?'<button type="button" class="m7Novo" data-ir="novo"><i aria-hidden="true">新</i><b>Registrar ninja</b><small>Abre a criação de ficha</small></button>':''}</div></section>`).join('')
      :vazioHTML('忍',todas.length?'Ninguém com esse filtro':'Nenhum ninja ainda',todas.length?'Tira um filtro ou muda a busca.':'Crie a primeira ficha pra começar o mural.',`<button class="bt pri" data-ir="novo">+ Novo ninja</button>`)}`;
  const bu=$('#mfBusca',box);bu.oninput=()=>{MF.busca=bu.value;const c=bu.selectionStart;rMuralFichas();const b2=$('#mfBusca');b2.focus();b2.setSelectionRange(c,c)};
  $$('[data-mfv]',box).forEach(b=>b.onclick=()=>{MF.vila=b.dataset.mfv;toca('aba');rMuralFichas()});
  $$('[data-mft]',box).forEach(b=>b.onclick=()=>{MF.time=b.dataset.mft;toca('aba');rMuralFichas()});
  $$('[data-mf]',box).forEach(b=>b.onclick=()=>abreNinja(b.dataset.mf));
  $$('[data-mfnpc]',box).forEach(b=>b.onclick=()=>npcNoTime(b.dataset.mfnpc));
  $$('[data-mfsen]',box).forEach(b=>b.onclick=()=>editaTime(b.dataset.mfsen));
}
function poeVistaFichas(){
  const sec=$('#fichas');if(!sec)return;const ac=$('.topo .acoes',sec);
  if(ac&&!$('#mfVista',sec)){const g=document.createElement('div');g.id='mfVista';g.className='mfVista';g.setAttribute('role','group');g.setAttribute('aria-label','Jeito de ver');
    g.innerHTML='<button class="bt" data-vista="mural">Mural</button><button class="bt" data-vista="vitrine">Vitrine</button>';ac.prepend(g);
    $$('[data-vista]',g).forEach(b=>b.onclick=()=>{cfg.fichasVista=b.dataset.vista;salvaCfg();toca('aba');rFichas2()})}
  const v=cfg.fichasVista||'mural';$$('#mfVista [data-vista]').forEach(b=>b.classList.toggle('pri',b.dataset.vista===v));
  $('.selWrap',sec).hidden=v==='mural';
  if(v==='mural')rMuralFichas();else $('#muralFichas')?.remove();
}
{const rF2=rFichas2;rFichas2=function(){const r=rF2.apply(this,arguments);poeVistaFichas();return r}}

/* ======================= QUADRO DE AVISOS ======================= */
function avisosDoQuadro(){
  const A=[],M=MURAL(),dias=d=>Date.now()-d*864e5,eu=EU();
  for(const a of M.avisos)A.push({k:'fixo',kj:'告',tit:a.t,txt:a.txt,em:a.em,fixo:!0,id:a.id});
  if(M.sessao?.quando)A.push({k:'sessao',kj:'会',tit:'Próxima sessão: '+M.sessao.quando,txt:M.sessao.txt||'',em:Date.now(),fixo:!0});
  const eds=(JORNAL?.edicoes||[]).filter(e=>jorSaiu(e)).sort((a,b)=>b.num-a.num);
  if(eds[0]){const e=eds[0],m=(e.materias||[]).find(x=>x.dest)||e.materias?.[0];A.push({k:'jornal',kj:'報',tit:`A Folha nº ${e.num} saiu`,txt:m?m.tit:'',em:e.em||Number(e.sai)||Date.now()-1,ir:'jornal'})}
  for(const x of (ARQ.itens||[]).filter(x=>x.pasta==='mis'&&x.st!=='concluida'&&(x.ver||'tudo')!=='oculto').slice(-4))
    A.push({k:'missao',kj:'任',tit:`Missão rank ${x.rank||'?'}: ${x.nome}`,txt:(x.texto||'').slice(0,110),em:x.em||0,arq:x.id,aberta:1});
  try{for(const p of (REDE?.posts||[]).filter(p=>p.site==='boato'&&p.em>dias(3)).sort((a,b)=>(b.lk||[]).length-(a.lk||[]).length).slice(0,2))
    A.push({k:'boato',kj:'噂',tit:'Boato no mural',txt:'“'+String(p.txt||'').slice(0,110)+'”',em:p.em,ir:'rede'})}catch(e){}
  for(const f of fichas.filter(f=>!f.teste))for(const g of (f.ganhos||[]).filter(g=>g.em>dias(14))){
    if(g.tipo==='nivel')A.push({k:'nivel',kj:'昇',tit:`${f.nome} subiu ${g.valor} nível${+g.valor>1?'s':''}`,txt:g.motivo||'',em:g.em,ficha:f.id});
    else if(g.tipo==='lesao'&&!String(g.valor).startsWith('−'))A.push({k:'lesao',kj:'傷',tit:`${f.nome} se machucou`,txt:g.valor,em:g.em,ficha:f.id});
    else if(g.tipo==='maestria'&&/ → /.test(g.valor))A.push({k:'nivel',kj:'修',tit:`${f.nome}: ${g.valor}`,txt:g.motivo||'',em:g.em,ficha:f.id});
    else if(g.tipo==='xp')A.push({k:'xp',kj:'経',tit:`${f.nome} ganhou ${g.valor} de experiência`,txt:g.motivo||'',em:g.em,ficha:f.id});
  }
  return A.sort((a,b)=>(b.fixo?1:0)-(a.fixo?1:0)||b.em-a.em).slice(0,30);
}
function abreQuadro(){
  const M=ehMestre(),A=avisosDoQuadro();cfg.quadroVisto=Date.now();salvaCfg();rQuadroInicio();
  const m=modal(`<div class="qdCab"><b aria-hidden="true">告</b><div><small>VILA OCULTA DA FOLHA</small><h2>QUADRO DE AVISOS</h2></div></div>
    ${M?`<div class="qdMestre"><button class="bt mini pri" id="qdNovo">+ Aviso</button><button class="bt mini" id="qdSessao">Próxima sessão</button></div>`:''}
    <div class="qdLista">${A.length?A.map((a,i)=>`<article class="qdItem qd-${a.k}${a.fixo?' fixo':''}" style="--i:${i}"><b class="qdKj" aria-hidden="true">${a.kj}</b><div><h3>${esc(a.tit)}</h3>${a.txt?`<p>${esc(a.txt)}</p>`:''}<small>${a.fixo&&a.k==='fixo'?'Fixado pelo mestre':a.aberta&&!a.em?'Missão aberta':quando(a.em)}</small></div>
      <span class="qdAc">${a.ir||a.arq||a.ficha?`<button class="bt mini" data-qd="${i}">Ver</button>`:''}${M&&a.k==='fixo'?`<button class="bt mini" data-qdx="${esc(a.id)}" aria-label="Tirar aviso">✕</button>`:''}${M&&a.k==='sessao'?`<button class="bt mini" data-qdsx aria-label="Tirar sessão">✕</button>`:''}</span></article>`).join('')
      :vazioHTML('静','Tudo quieto na vila','Quando sair jornal, missão, boato ou alguém subir de nível, aparece aqui.')}</div>
    <div style="margin-top:12px"><button class="bt" data-fecha>Fechar</button></div>`);
  m.classList.add('qdModal');
  $$('[data-qd]',m).forEach(b=>b.onclick=()=>{const a=A[+b.dataset.qd];m.remove();if(a.ir)ir(a.ir);else if(a.ficha)abreNinja(a.ficha);else if(a.arq){const x=ARQ.itens.find(y=>y.id===a.arq);crAba='arq';ir('cronica');if(x)setTimeout(()=>verArq(x),400)}});
  $$('[data-qdx]',m).forEach(b=>b.onclick=()=>{MURAL().avisos=MURAL().avisos.filter(a=>a.id!==b.dataset.qdx);salvaArq();m.remove();abreQuadro()});
  const sx=$('[data-qdsx]',m);if(sx)sx.onclick=()=>{delete MURAL().sessao;salvaArq();m.remove();abreQuadro()};
  const nv=$('#qdNovo',m);if(nv)nv.onclick=()=>{const k=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">NOVO AVISO</h2><div class="campo"><label for="qaT">Título</label><input id="qaT" maxlength="80"></div><div class="campo"><label for="qaX">Texto</label><textarea id="qaX" maxlength="400"></textarea></div><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Fixar no quadro</button><button class="bt" data-fecha>Cancelar</button></div>`);
    $('[data-ok]',k).onclick=()=>{const t=$('#qaT',k).value.trim();if(!t)return toast('Dá um título');MURAL().avisos.unshift({id:'av'+Date.now().toString(36),t,txt:$('#qaX',k).value.trim(),em:Date.now()});salvaArq();k.remove();m.remove();abreQuadro()}};
  const ss=$('#qdSessao',m);if(ss)ss.onclick=()=>{const s=MURAL().sessao||{},k=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">PRÓXIMA SESSÃO</h2><div class="campo"><label for="qsQ">Quando</label><input id="qsQ" maxlength="60" placeholder="sábado, 20h" value="${esc(s.quando||'')}"></div><div class="campo"><label for="qsT">Recado</label><textarea id="qsT" maxlength="300" placeholder="Tragam a ficha atualizada.">${esc(s.txt||'')}</textarea></div><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
    $('[data-ok]',k).onclick=()=>{const q=$('#qsQ',k).value.trim();if(q)MURAL().sessao={quando:q,txt:$('#qsT',k).value.trim()};else delete MURAL().sessao;salvaArq();k.remove();m.remove();abreQuadro()}};
}
function rQuadroInicio(){
  const jr=$('.tJornal');if(!jr)return;let q=$('#tQuadro');
  if(!q){q=document.createElement('button');q.type='button';q.id='tQuadro';q.className='tQuadro';jr.before(q);q.onclick=e=>{e.preventDefault();e.stopPropagation();abreQuadro()}}
  const A=avisosDoQuadro(),novos=A.filter(a=>a.em>(cfg.quadroVisto||0)&&!a.fixo).length,top=A.slice(0,2);
  q.innerHTML=`<span class="tqCab"><i aria-hidden="true">告</i>QUADRO DE AVISOS${novos?`<em>${novos} novo${novos>1?'s':''}</em>`:''}</span>${top.length?top.map(a=>`<span class="tqLinha"><b>${a.kj}</b>${esc(a.tit)}</span>`).join(''):'<span class="tqLinha">Tudo quieto na vila.</span>'}<span class="tjLer">Abrir o quadro →</span>`;
}
{const rT=rTituloExtra;rTituloExtra=function(){const r=rT.apply(this,arguments);try{rQuadroInicio()}catch(e){}return r}}

/* ======================= LUGARES DA VILA: gente, missões e loja ======================= */
function localExtraHTML(k,l){
  const M=ehMestre(),U=MURAL(),ids=U.locItens[k]||[],nome=semAcento(l[3]);
  const pal=nome.split(/\s+/).filter(w=>w.length>=5),itens=(ARQ.itens||[]).filter(x=>ids.includes(x.id)||pal.some(w=>semAcento(x.tags||'').includes(w)));
  const gente=itens.filter(x=>x.pasta!=='mis'),mis=itens.filter(x=>x.pasta==='mis'),loja=U.lojas[k]||[];
  const chip=x=>`<button class="mlGente" data-mlx="${esc(x.id)}">${x.img?`<img src="${esc(x.img)}" alt="">`:'<b>人</b>'}<span>${esc(x.nome)}</span></button>`;
  return `<section class="mpNota"><h3>Quem está aqui</h3>${gente.length?`<div class="mlGenteL">${gente.map(chip).join('')}</div>`:`<p class="trv">${M?'Ninguém ligado. Use “Ligar do Cofre”.':'Ninguém conhecido por aqui.'}</p>`}</section>
    ${mis.length?`<section class="mpNota"><h3>Missões daqui</h3><div class="mlGenteL">${mis.map(chip).join('')}</div></section>`:''}
    <section class="mpNota mlLoja"><h3>Loja</h3>${loja.length?`<ul>${loja.map(i=>`<li><b>${esc(i.n)}</b><span>${esc(i.p||'')}</span>${i.d?`<small>${esc(i.d)}</small>`:''}</li>`).join('')}</ul>`:`<p class="trv">${M?'Sem loja aqui.':'Nada à venda.'}</p>`}
      ${M?`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="bt mini" id="mlLojaEd">${loja.length?'Editar loja':'Abrir loja'}</button><button class="bt mini" id="mlLiga">Ligar do Cofre</button></div>`:''}</section>`;
}
function localExtraBind(painel,k,re){
  $$('[data-mlx]',painel).forEach(b=>b.onclick=()=>{const x=ARQ.itens.find(y=>y.id===b.dataset.mlx);if(x)verArq(x)});
  const U=MURAL(),le=$('#mlLojaEd',painel);
  if(le)le.onclick=()=>{const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">LOJA</h2><p class="trv">Um item por linha: <b>nome | preço | descrição</b></p><textarea id="mlLj" style="min-height:200px" placeholder="Kunai | 50 ryō | Pacote com 5&#10;Pílula de soldado | 300 ryō | +20% de chakra uma vez">${esc((U.lojas[k]||[]).map(i=>[i.n,i.p,i.d].filter(Boolean).join(' | ')).join('\n'))}</textarea><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
    $('[data-ok]',m).onclick=()=>{const L=$('#mlLj',m).value.split('\n').map(s=>s.split('|').map(x=>x.trim())).filter(a=>a[0]).map(([n,p,d])=>({n:n.slice(0,60),p:(p||'').slice(0,30),d:(d||'').slice(0,120)})).slice(0,40);if(L.length)U.lojas[k]=L;else delete U.lojas[k];salvaArq();m.remove();re()}};
  const lg=$('#mlLiga',painel);
  if(lg)lg.onclick=()=>{const sel=new Set(U.locItens[k]||[]),L=(ARQ.itens||[]).filter(x=>['ind','ini','mis','lore'].includes(x.pasta));
    const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">LIGAR DO COFRE</h2><input class="busca" id="mlB" placeholder="Procurar" style="margin-bottom:8px"><div class="mlLigaL">${L.map(x=>`<label data-nm="${esc(semAcento(x.nome))}"><input type="checkbox" value="${esc(x.id)}"${sel.has(x.id)?' checked':''}> ${esc(x.nome)} <small>${esc(x.pasta)}</small></label>`).join('')}</div><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
    $('#mlB',m).oninput=e=>{const q=semAcento(e.target.value);$$('[data-nm]',m).forEach(l=>l.hidden=!!q&&!l.dataset.nm.includes(q))};
    $('[data-ok]',m).onclick=()=>{const v=$$('.mlLigaL input:checked',m).map(c=>c.value);if(v.length)U.locItens[k]=v;else delete U.locItens[k];salvaArq();m.remove();re()}};
}

/* ======================= LINHA DO TEMPO COMPLETA (aba da Crônica) ======================= */
const LT={quem:'',tipos:new Set()};
const LT_TIPOS=[['sessao','Sessões','会'],['missao','Missões','任'],['jornal','Jornal','報'],['nivel','Níveis','昇'],['lesao','Lesões','傷'],['diario','Diários','記'],['rep','Reputação','名']];
const dataBR=s=>{const m=/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(String(s||''));if(!m)return 0;const y=+m[3]<100?2000+ +m[3]:+m[3];return new Date(y,+m[2]-1,+m[1],12).getTime()};
function eventosTempo(){
  const E=[];
  for(const a of CRON?.arcos||[])for(const s of a.sessoes||[]){const t=dataBR(s.data);if(t)E.push({k:'sessao',em:t,tit:`Sessão ${s.num}: ${s.titulo||''}`,txt:s.resumo||'',sub:a.titulo,ses:a.id+'|'+s.id})}
  for(const x of (ARQ.itens||[]).filter(x=>x.pasta==='mis'&&(x.pago||dataBR(x.data))))E.push({k:'missao',em:x.pago||dataBR(x.data),tit:`Missão rank ${x.rank||'?'}: ${x.nome}`,txt:(x.relatorio||x.texto||'').slice(0,160),quem:x.part||[],arq:x.id});
  for(const e of (JORNAL?.edicoes||[]).filter(e=>jorSaiu(e))){const t=e.em||dataBR(e.data);if(t)E.push({k:'jornal',em:t,tit:`A Folha nº ${e.num}`,ed:e.id,txt:((e.materias||[]).find(m=>m.dest)||e.materias?.[0])?.tit||''})}
  for(const f of fichas.filter(f=>!f.teste)){
    for(const g of f.ganhos||[]){const k=g.tipo==='nivel'?'nivel':g.tipo==='lesao'&&!String(g.valor).startsWith('−')?'lesao':null;if(k)E.push({k,em:g.em,tit:k==='nivel'?`${f.nome} ${/^[-−]/.test(g.valor)?g.valor:'+'+g.valor} nível`:`${f.nome}: ${g.valor}`,txt:g.motivo||'',quem:[f.id]})}
    for(const d of f.diario||[])E.push({k:'diario',em:d.em,tit:`${f.nome} · ${d.titulo||'diário'}`,txt:(d.texto||'').slice(0,160),quem:[f.id],img:diImgs(d)[0]});
    for(const h of f.rep?.hist||[])if(Math.abs(h.d)>=5)E.push({k:'rep',em:h.em,tit:`${f.nome} ${h.d>0?'+':''}${h.d} de reputação`,txt:h.m,quem:[f.id]});
  }
  return E.filter(e=>e.em>0).sort((a,b)=>b.em-a.em);
}
{const rC=rCronica;rCronica=function(){
  if(crAba!=='tempo'){const r=rC.apply(this,arguments);poeAbaTempo();return r}
  rC.apply(this,arguments); /* desenha as abas; o corpo é trocado abaixo */
  poeAbaTempo();$('#crAcoes').innerHTML='';rLinhaTempo($('#crCorpo'));
}}
function poeAbaTempo(){
  const T=$('#crTabs');if(!T)return;
  if(!$('[data-cra="tempo"]',T)){const b=document.createElement('button');b.className='aba';b.dataset.cra='tempo';b.textContent='Tudo junto';const l=$('[data-cra="linha"]',T);l?l.after(b):T.append(b);
    b.onclick=()=>{crAba='tempo';toca('aba');rCronica()}}
  $$('[data-cra]',T).forEach(b=>b.classList.toggle('on',b.dataset.cra===crAba));
}
