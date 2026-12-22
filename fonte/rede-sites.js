/* ---------- Rede v2: navegador ninja (abas, endereço, início com atalhos) e os sites novos ----------
   Corvo: textos curtos, perfis oficiais com selo e "em alta". Mural de Boatos: anônimo pros players (o mestre vê quem foi).
   Bingo Book: os procurados do Cofre que os players podem ver. A Folha abre o jornal. */
const REDE_SITES=[
  {id:'zap',url:'konohazap.nin',kj:'話',c:'#2fbf71',d:'conversa do time e missões'},
  {id:'insta',url:'shinogram.nin',kj:'写',c:'#ff4f8b',d:'fotos da vila'},
  {id:'corvo',n:'Corvo',url:'corvo.nin',kj:'鴉',c:'#5fb8ff',d:'o que a vila está dizendo agora'},
  {id:'boatos',n:'Mural de Boatos',url:'muro.anon',kj:'噂',c:'#d9a400',d:'ninguém assina, todo mundo lê'},
  {id:'bingo',n:'Bingo Book',url:'bingo.book',kj:'賞',c:'#d7263d',d:'os procurados e quanto valem'},
  {id:'folha',n:'A Folha',url:'afolha.jor',kj:'報',c:'#e8dcc0',d:'o jornal da vila'}];
const siteNome=(s,nomes)=>s.n||(s.id==='zap'?nomes.zap:nomes.insta);
function redeNavegador(nomes){
  const S=REDE_SITES.find(s=>s.id===redeAba);
  const url=redeAba==='inicio'?'kunai://inicio':'kunai://'+S.url+(redeAba==='zap'&&redeGrupo?'/time':'');
  return `<div class="kNav"><div class="kAbas" role="tablist">${redeAbas.map(a=>{const s=REDE_SITES.find(x=>x.id===a);
      return `<button type="button" class="kAba${a===redeAba?' on':''}" data-kaba="${a}" role="tab" aria-selected="${a===redeAba}">${a==='inicio'?'<i>⌂</i>Início':`<i style="--c:${s.c}">${s.kj}</i>${esc(siteNome(s,nomes))}`}${a!=='inicio'?`<span class="kFecha" data-kfecha="${a}" aria-label="Fechar aba">✕</span>`:''}</button>`}).join('')}
      <button type="button" class="kAba mais" data-kaba="inicio" aria-label="Nova aba">+</button></div>
    <div class="kBarra"><button type="button" class="kB" data-kaba="inicio" aria-label="Início">⌂</button><button type="button" class="kB" id="kRec" aria-label="Recarregar">↻</button>
      <div class="kUrl"><span aria-hidden="true">封</span>${esc(url)}</div><span class="kSinal" title="${redeNuvem()?'conectado à rede da mesa':'só neste aparelho'}"><i></i><i></i><i></i><i></i></span></div></div>
    <div id="rdApp" class="kPag" data-site="${redeAba}"></div>`;
}
function redeVai(id){if(id==='folha'){ir('jornal');return}if(!redeAbas.includes(id))redeAbas.push(id);redeAba=id;redePinta(true)}
function redeLigaNavegador(B){
  $$('[data-kaba]',B).forEach(b=>b.onclick=e=>{if(e.target.closest('[data-kfecha]'))return;redeAba=b.dataset.kaba;redePinta(true)});
  $$('[data-kfecha]',B).forEach(x=>x.onclick=e=>{e.stopPropagation();const a=x.dataset.kfecha;redeAbas=redeAbas.filter(y=>y!==a);if(redeAba===a)redeAba=redeAbas.at(-1)||'inicio';redePinta(true)});
  const r=$('#kRec',B);if(r)r.onclick=async()=>{r.classList.add('gira');await redePuxa(true);redePinta(false)};
}
function redeInicio(nomes){
  const A=$('#rdApp'),n=(REDE.posts||[]).length,boatos=(REDE.posts||[]).filter(p=>p.site==='boato').length;
  A.innerHTML=`<div class="kIni"><b class="kLogo">KUNAI<span>://</span></b><p class="kLema">navegador ninja · ${redeNuvem()?'conectado à rede da mesa':'rede local, só neste aparelho'}</p>
    <label class="kBusca"><input id="kQ" placeholder="buscar na rede: pessoas, @, #assunto" autocomplete="off"><span aria-hidden="true">⌕</span></label>
    <div id="kRes"></div>
    <div class="kDial">${REDE_SITES.map(s=>`<button type="button" class="kTile" data-kvai="${s.id}" style="--c:${s.c}"><span class="kTk">${s.kj}</span><b>${esc(siteNome(s,nomes))}</b><u>${esc(s.url)}</u><small>${esc(s.d)}</small>${s.id==='boatos'&&boatos?`<em>${boatos}</em>`:''}</button>`).join('')}</div>
    ${m7UltimasHTML(nomes)}
    <p class="kRod">${n} publicações na rede · ${Object.keys(REDE.contas||{}).length} perfis</p></div>`;
  $$('[data-kvai]',A).forEach(b=>b.onclick=()=>redeVai(b.dataset.kvai));
  const q=$('#kQ',A);q.oninput=()=>{const t=semAcento(q.value.trim().replace(/^[@#]/,''));const R=$('#kRes',A);if(t.length<2){R.innerHTML='';return}
    const pessoas=Object.values(REDE.contas||{}).filter(c=>semAcento(c.nome+' '+c.h).includes(t)).slice(0,6);
    const posts=(REDE.posts||[]).filter(p=>p.site!=='boato'&&semAcento(p.txt||'').includes(t)).slice(0,6);
    R.innerHTML=`<div class="kResL">${pessoas.map(c=>`<div class="kResP">${redeAv(c)}<b>${esc(c.nome)}</b><u>@${esc(c.h)}</u></div>`).join('')}${posts.map(p=>{const c=redeConta(p.de);return `<button type="button" class="kResT" data-kvai="${p.site==='corvo'?'corvo':'insta'}"><b>@${esc(c.h)}</b> ${esc((p.txt||'').slice(0,90))}</button>`}).join('')||(pessoas.length?'':'<p class="trv">Nada na rede com isso.</p>')}</div>`;
    $$('[data-kvai]',R).forEach(b=>b.onclick=()=>redeVai(b.dataset.kvai))};
}

/* ----- Corvo ----- */
const CORVO_CASA=[ /* contas oficiais da vila: posts de ambiente que aparecem por baixo do feed real */
  {id:'of-konoha',nome:'Konoha Oficial',h:'konoha',kj:'木',c:'#ff7a1a',seg:48210},
  {id:'of-academia',nome:'Academia Ninja',h:'academia',kj:'学',c:'#4cc3ff',seg:12904},
  {id:'of-ichiraku',nome:'Ichiraku Ramen',h:'ichiraku',kj:'麺',c:'#ffcf3a',seg:20411},
  {id:'of-yamanaka',nome:'Floricultura Yamanaka',h:'flores.yamanaka',kj:'花',c:'#ff6fae',seg:6120},
  {id:'of-hospital',nome:'Hospital de Konoha',h:'hospital',kj:'医',c:'#5fe08a',seg:9310}];
const CORVO_AMB=[['of-konoha','Lembrete do Escritório do Hokage: pedidos de missão rank C e acima passam pela mesa de missões, não pelo portão. #Konoha',3],
  ['of-academia','Formatura desta turma confirmada. Os times saem na lista do quadro da Academia. Boa sorte, novos genin! #Genin',7],
  ['of-ichiraku','Hoje tem promoção: segundo prato de missô pela metade pra quem chegar de bandana.',10],
  ['of-hospital','Campanha de doação de sangue no hospital até o fim da semana. Ninja médico de plantão o dia todo.',20],
  ['of-yamanaka','Chegaram crisântemos e lírios. Pra visita no memorial ou pra pedir desculpa pro time.',27],
  ['of-konoha','Treinos com explosivo só nos campos 3, 7 e 44 (o 44 por sua conta e risco). #Konoha',41],
  ['of-academia','Aula aberta de controle de chakra: subir em árvore sem as mãos. Tragam sapato velho.',55],
  ['of-ichiraku','Quem pediu 7 tigelas ontem e saiu correndo: o professor da Academia pagou. Agradeça ele.',70]];
const corvoSeg=c=>c.seg||(([...String(c.id||'')].reduce((a,x)=>a*31+x.charCodeAt(0)>>>0,7)%1900)+40+((REDE.posts||[]).filter(p=>p.de===c.id).length*13));
const corvoNum=n=>n>=1e4?Math.round(n/1e3)+' mil':n>=1e3?(n/1e3).toFixed(1).replace('.',',')+' mil':String(n);
function redeCorvo(){
  const A=$('#rdApp'),Q=redeQuem(),eu=REDE.contas?.[Q.id];
  const reais=(REDE.posts||[]).filter(p=>p.site==='corvo');
  const amb=CORVO_AMB.map(([de,txt,h],i)=>({id:'amb'+i,de,txt,em:Date.now()-h*36e5,casa:1,lk:Array(((i*37)%90)+12).fill('x'),coms:[]}));
  const feed=[...reais,...amb].sort((a,b)=>b.em-a.em);
  const tags={};for(const p of reais.concat(amb))for(const m of (p.txt||'').match(/#[\wÀ-ú]+/g)||[])tags[m]=(tags[m]||0)+1;
  const alta=Object.entries(tags).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const contaC=id=>CORVO_CASA.find(c=>c.id===id)||redeConta(id);
  const card=p=>{const c=contaC(p.de),of=!!CORVO_CASA.find(x=>x.id===p.de),me=Q.id||'mestre',lk=(p.lk||[]).includes(me);
    return `<article class="cvPost${p.casa?' casa':''}"><span class="cvAv" style="--c:${c.c||'var(--selo)'}">${c.av?`<img src="${esc(c.av)}" alt="">`:`<b>${esc(c.kj||(c.nome||'?')[0])}</b>`}</span>
      <div><header><b>${esc(c.nome)}</b>${of||c.npc?'<i class="cvV" title="perfil verificado">✓</i>':''}${redeSelo(c)}<u>@${esc(c.h)} · ${redeQuando(p.em)}</u>${!p.casa&&(Q.mestre||p.de===Q.id)?`<button class="rdX" data-rdap="${esc(p.id)}" aria-label="Apagar">✕</button>`:''}</header>
      <p>${redeFmt(p.txt)}</p>
      ${(p.coms||[]).map(x=>{const cc=redeConta(x.de);return `<p class="cvResp"><b>@${esc(cc.h)}</b> ${redeFmt(x.txt)}</p>`}).join('')}
      <footer>${p.casa?`<span>返 ${(p.lk.length%9)}</span><span>♥ ${p.lk.length}</span>`:`<button class="cvLk${lk?' on':''}" data-rdlk="${esc(p.id)}">♥ ${(p.lk||[]).length}</button><form class="cvRF" data-rdcm="${esc(p.id)}"><input maxlength="300" placeholder="Responder…" aria-label="Responder"></form>`}</footer></div></article>`};
  A.innerHTML=`<div class="cvGrade"><div class="cvFeed">
    ${eu||Q.mestre?`<div class="cvComp">${redeAv(redeConta(Q.mestre?redeComo||'mestre':Q.id))}<div><textarea id="cvTxt" maxlength="280" rows="2" placeholder="O que está rolando? (#assunto, @alguém)"></textarea>
      <div class="cvCompPe"><span id="cvConta">280</span>${redeComoSel()}<button class="bt pri" id="cvPosta">Corvar</button></div></div></div>`:`<div class="rdAviso">Crie seu perfil pra corvar. <button class="bt mini" id="rdCriaP">Criar perfil</button></div>`}
    ${feed.map(card).join('')}</div>
    <aside class="cvLado"><h3>Em alta na vila</h3>${alta.length?alta.map(([t,n])=>`<p><b>${esc(t)}</b><small>${n} corvo${n>1?'s':''}</small></p>`).join(''):'<p class="trv">Nada em alta ainda.</p>'}
      <h3>Perfis oficiais</h3>${CORVO_CASA.map(c=>`<p class="cvOf"><span class="cvAv mini" style="--c:${c.c}"><b>${c.kj}</b></span><b>${esc(c.nome)}</b><small>${corvoNum(c.seg)} seguidores</small></p>`).join('')}
      ${Object.values(REDE.contas||{}).length?`<h3>Na rede</h3>${Object.values(REDE.contas).slice(0,8).map(c=>`<p class="cvOf">${redeAv(c)}<b>${esc(c.nome)}</b><small>${corvoNum(corvoSeg(c))} seguidores</small></p>`).join('')}`:''}</aside></div>`;
  const cp=$('#rdCriaP',A);if(cp)cp.onclick=()=>redeEditaPerfil();
  redeLigaComo(A);
  const tx=$('#cvTxt',A);if(tx)tx.oninput=()=>{$('#cvConta',A).textContent=280-tx.value.length};
  const po=$('#cvPosta',A);if(po)po.onclick=async()=>{if(!tx.value.trim())return toast('Escreva alguma coisa.');po.disabled=true;
    if(await redeFaz({acao:'post',site:'corvo',txt:tx.value,como:Q.mestre?redeComo:undefined})){sfx('ok');redeCorvo()}else po.disabled=false};
  $$('[data-rdlk]',A).forEach(b=>b.onclick=async()=>{if(await redeFaz({acao:'curte',id:b.dataset.rdlk}))redeCorvo()});
  $$('[data-rdap]',A).forEach(b=>b.onclick=async()=>{if(await kfConfirma('Apagar?')&&await redeFaz({acao:'apagaPost',id:b.dataset.rdap}))redeCorvo()});
  $$('[data-rdcm]',A).forEach(f=>f.onsubmit=async e=>{e.preventDefault();const i=f.querySelector('input');if(!i.value.trim())return;if(await redeFaz({acao:'comenta',id:f.dataset.rdcm,txt:i.value,como:Q.mestre?redeComo:undefined}))redeCorvo()});
}

/* ----- Mural de Boatos ----- */
function redeBoatos(){
  const A=$('#rdApp'),Q=redeQuem(),L=(REDE.posts||[]).filter(p=>p.site==='boato');
  const cores=['#fff3a8','#ffd1e0','#c8f2d0','#cfe6ff','#ffe0b8'],gira=i=>((i*53)%7)-3;
  A.innerHTML=`<div class="bmMuro"><header class="bmTopo"><b>MURAL DE BOATOS</b><span>${Q.mestre?'Você é o mestre: vê quem escreveu cada um.':'Ninguém assina. Nem você.'}</span></header>
    ${Q.id||Q.mestre?`<div class="bmComp"><textarea id="bmTxt" maxlength="280" rows="2" placeholder="Ouvi dizer que…"></textarea><button class="bt pri" id="bmVai">Pregar no mural</button></div>`:''}
    <div class="bmGrade">${L.map((p,i)=>`<article class="bmNota" style="--n:${cores[i%cores.length]};--r:${gira(i)}deg"><p>${redeFmt(p.txt)}</p>
      ${(p.coms||[]).map(c=>`<p class="bmResp">↳ ${redeFmt(c.txt)}${Q.mestre&&c.de!=='anon'?` <small>(${esc(redeConta(c.de).nome)})</small>`:''}</p>`).join('')}
      <footer><time>${redeQuando(p.em)}</time>${Q.mestre&&p.de!=='anon'?`<small class="bmQuem">por ${esc(redeConta(p.de).nome||p.de)}</small>`:''}<button class="bmLk" data-rdlk="${esc(p.id)}">聞 ${(p.lk||[]).length}</button>${Q.mestre?`<button class="bmRep" data-bmrep="${esc(p.id)}" title="Mexer na reputação de quem o boato cita">± fama</button>`:''}${Q.mestre?`<button class="rdX" data-rdap="${esc(p.id)}" aria-label="Apagar boato">✕</button>`:''}</footer>
      <form data-rdcm="${esc(p.id)}"><input maxlength="200" placeholder="responder anônimo…" aria-label="Responder anônimo"></form></article>`).join('')||'<p class="bmVazio">O mural está limpo. Por enquanto.</p>'}</div></div>`;
  const v=$('#bmVai',A);if(v)v.onclick=async()=>{const t=$('#bmTxt',A).value;if(!t.trim())return toast('Escreva o boato.');v.disabled=true;if(await redeFaz({acao:'post',site:'boato',txt:t})){sfx('ok');redeBoatos()}else v.disabled=false};
  $$('[data-rdlk]',A).forEach(b=>b.onclick=async()=>{if(await redeFaz({acao:'curte',id:b.dataset.rdlk}))redeBoatos()});
  $$('[data-bmrep]',A).forEach(b=>b.onclick=()=>{const p=(REDE.posts||[]).find(x=>x.id===b.dataset.bmrep);if(!p)return;const tx=semAcento(p.txt||''),L=fichas.filter(f=>f.dono&&f.nome),cit=L.filter(f=>tx.includes(semAcento(f.nome)));const lista=cit.length?cit:L;
    const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">BOATO E REPUTAÇÃO</h2><p class="trv">“${esc((p.txt||'').slice(0,140))}”</p><p class="trv">${cit.length?'Quem o boato cita:':'Ninguém citado pelo nome. Escolha quem ele atinge:'}</p><div class="bmRepL">${lista.map(f=>`<div><b>${esc(f.nome)}</b> <small>${repDe(f)>0?'+':''}${repDe(f)}</small><button class="bt mini" data-br="${esc(f.id)}" data-v="2">Pegou bem +2</button><button class="bt mini red" data-br="${esc(f.id)}" data-v="-2">Pegou mal −2</button></div>`).join('')}</div><div style="margin-top:10px"><button class="bt" data-fecha>Fechar</button></div>`);
    $$('[data-br]',m).forEach(x=>x.onclick=()=>{const f=fichas.find(z=>z.id===x.dataset.br);if(!f)return;repGanha(f,+x.dataset.v,'Boato no mural');salvar();x.closest('div').querySelector('small').textContent=(repDe(f)>0?'+':'')+repDe(f);sfx('ok')})});
  $$('[data-rdap]',A).forEach(b=>b.onclick=async()=>{if(await kfConfirma('Arrancar esse boato do mural?')&&await redeFaz({acao:'apagaPost',id:b.dataset.rdap}))redeBoatos()});
  $$('[data-rdcm]',A).forEach(f=>f.onsubmit=async e=>{e.preventDefault();const i=f.querySelector('input');if(!i.value.trim())return;if(await redeFaz({acao:'comenta',id:f.dataset.rdcm,txt:i.value}))redeBoatos()});
}

/* ----- Bingo Book: inimigos do Cofre que os players podem ver ----- */
function redeBingo(){
  const A=$('#rdApp');
  const L=(typeof ARQ!=='undefined'&&ARQ?.itens||[]).filter(x=>x.pasta==='ini'&&(ehMestre()||verDe(x)!=='oculto')).sort((a,b)=>(+b.rec||0)-(+a.rec||0));
  A.innerHTML=`<div class="bbLivro"><header><b>BINGO BOOK</b><span>${L.length} procurado${L.length===1?'':'s'}${ehMestre()?' · o mestre vê também quem está escondido':''}</span></header>
    <div class="bbGrade">${L.map(x=>`<article class="bbFicha${verDe(x)==='oculto'?' oc':''}">${x.img?`<img src="${esc(x.img)}" alt="">`:`<span class="bbKj">${esc(x.kanji||'敵')}</span>`}
      <div><small>${esc(x.rank?'RANK '+x.rank:'PROCURADO')}${x.ficha?.vila?' · '+esc(x.ficha.vila):''}</small><b>${esc(x.nome)}</b><p>${esc((x.texto||'').slice(0,140))}${(x.texto||'').length>140?'…':''}</p>
      <em>${+x.rec?fmt(+x.rec)+' ryō':'recompensa a combinar'}</em>${verDe(x)==='oculto'?'<i class="bbOc">escondido dos players</i>':''}</div></article>`).join('')||'<p class="trv">Nenhum procurado publicado. O mestre libera no Cofre (pasta Inimigos, "Os players veem").</p>'}</div></div>`;
}
