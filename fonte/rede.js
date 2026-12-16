/* ===== Rede ninja: Shinogram (fotos) + Konohazap (conversa do time, onde as missões chegam) =====
   Na nuvem tudo passa por /api/rede (o servidor confere quem pode o quê). Sem nuvem, fica neste aparelho. */
const REDE_LOCAL='konfusao.rede';
let REDE=(()=>{try{return JSON.parse(localStorage.getItem(REDE_LOCAL)||'null')||redeVazia()}catch(e){return redeVazia()}})();
let redeAba='zap',redeGrupo=null,redeImgPost='',redeImgMsg='',redeComo='',redeTimer=0,redeVistas=(()=>{try{return JSON.parse(localStorage.getItem('konfusao.redeVistas')||'{}')}catch(e){return {}}})();
const redeQuem=()=>({id:EU()?.id||(ehMestre()?'mestre':''),mestre:ehMestre(),nome:EU()?.apelido||'Mestre'});
const redeEuId=()=>redeQuem().id;
const redeNuvem=()=>typeof nuvemOn!=='undefined'&&nuvemOn;
function redeHeaders(){const p=perfilMesa(),h={'content-type':'application/json',...arqHeaders(arqToken())};if(p.perfil){h['x-mesa-perfil']=p.perfil;h['x-mesa-prova']=p.prova||''}return h}
async function redePuxa(forca){
  if(!redeNuvem())return false;
  if(!EU()&&!ehMestre())return false;
  try{const r=await fetch('/api/rede'+(forca?'':'?rev='+(REDE.rev||0)),{headers:redeHeaders()});const v=await r.json();
    if(!r.ok)return false;if(v.igual)return false;REDE=v.v;redeAvisos();return true}catch(e){return false}
}
async function redeFaz(a){
  if(redeNuvem()){
    try{const r=await fetch('/api/rede',{method:'POST',headers:redeHeaders(),body:JSON.stringify({...a,...perfilMesa()})});const v=await r.json().catch(()=>({}));
      if(!r.ok){toast(v.erro||'A rede não respondeu.');return null}REDE=v.v;return v}catch(e){toast('Sem conexão com a rede.');return null}
  }
  const r=aplicaRede(REDE,a,redeQuem());if(!r.ok){toast(r.erro);return null}
  REDE=r.R;try{localStorage.setItem(REDE_LOCAL,JSON.stringify(REDE))}catch(e){toast('Sem espaço no aparelho: use fotos menores.')}
  return r;
}
const redeConta=id=>REDE.contas?.[id]||(id==='mestre'?{id:'mestre',nome:'Mestre',h:'mestre',av:''}:{id,nome:'Ninja',h:'ninja',av:''});
const redeAv=(c,cls='')=>`<span class="rdAv ${cls}">${c.av?`<img src="${esc(c.av)}" alt="">`:`<b>${esc((c.nome||'?').slice(0,1).toUpperCase())}</b>`}</span>`;
const redeQuando=t=>{const s=(Date.now()-t)/1000;if(s<60)return 'agora';if(s<3600)return Math.floor(s/60)+' min';if(s<86400)return Math.floor(s/3600)+' h';return new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})};
const redeFmt=t=>esc(t||'').replace(/(#[\wÀ-ú]+|@[\w.]+)/g,'<span class="rdTag">$1</span>').replace(/\n/g,'<br>');
/* avisos: mensagem nova nos meus times (o ponto no menu e um toque quando chega missão) */
function redeAvisos(){
  let novas=0,missao=null;
  for(const g of REDE.grupos||[]){const L=REDE.msgs?.[g.id]||[],vi=redeVistas[g.id]||0;
    for(const m of L)if(m.em>vi&&m.de!==redeEuId()){novas++;if(m.missao)missao={g,m}}}
  const b=document.querySelector('[data-ir="rede"] small');if(b)b.textContent=novas?novas+' nova(s)':'times, fotos e missões';
  document.querySelector('[data-ir="rede"]')?.classList.toggle('temNovo',!!novas);
  if(missao&&atual!=='rede'&&redeAvisos.ult!==missao.m.id){redeAvisos.ult=missao.m.id;toast('Missão nova no '+(REDE.cfg?.zap||'Konohazap')+': '+missao.m.missao.nome)}
}
function redeMarcaVisto(gid){redeVistas[gid]=Date.now();try{localStorage.setItem('konfusao.redeVistas',JSON.stringify(redeVistas))}catch(e){}redeAvisos()}
function redeLoop(){clearTimeout(redeTimer);const rapido=atual==='rede';
  redeTimer=setTimeout(async()=>{if(await redePuxa()&&atual==='rede'&&!redeDigitando())redePinta(false);redeLoop()},rapido?5000:30000)}
const redeDigitando=()=>{const a=document.activeElement;return !!a&&a.closest&&a.closest('#rede')&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!!a.value};

function rRede(){redePinta(true);redePuxa(true).then(m=>{if(m&&atual==='rede')redePinta(false)});redeLoop()}
function redePinta(topo){
  const B=$('#rdCorpo');if(!B)return;const Q=redeQuem(),eu=Q.id&&REDE.contas?.[Q.id],M=Q.mestre;
  const nomes=REDE.cfg||{insta:'Shinogram',zap:'Konohazap'};
  $('#rdAcoes').innerHTML=`${Q.id||M?`<button class="bt" id="rdPerfil">${eu?'Meu perfil':'Criar perfil'}</button>`:''}${M?'<button class="bt" id="rdNpcs">Perfis de NPC</button><button class="bt" id="rdNomes">Nomes</button>':''}`;
  if(!Q.id&&!M){B.innerHTML=`<div class="rdVazio"><b>${esc(nomes.zap)} · ${esc(nomes.insta)}</b><p>Entre na sua conta pra ver o seu time, as missões e as fotos da vila.</p><button class="bt pri" id="rdEntra">Entrar</button></div>`;$('#rdEntra').onclick=()=>login(()=>rRede());return}
  B.innerHTML=`<nav class="rdApps" role="tablist"><button class="rdApp zap${redeAba==='zap'?' on':''}" data-rda="zap" role="tab"><i>話</i>${esc(nomes.zap)}</button><button class="rdApp insta${redeAba==='insta'?' on':''}" data-rda="insta" role="tab"><i>写</i>${esc(nomes.insta)}</button></nav><div id="rdApp"></div>`;
  $$('[data-rda]',B).forEach(b=>b.onclick=()=>{redeAba=b.dataset.rda;redePinta(true)});
  if(redeAba==='insta')redeInsta();else redeZap();
  const pf=$('#rdPerfil');if(pf)pf.onclick=()=>redeEditaPerfil();
  const np=$('#rdNpcs');if(np)np.onclick=()=>redeNpcs();
  const nm=$('#rdNomes');if(nm)nm.onclick=()=>{const m=modal(`<h2>Nomes da rede</h2><div class="campos"><div class="campo"><label for="rnI">App de fotos</label><input id="rnI" maxlength="24" value="${esc(nomes.insta)}"></div><div class="campo"><label for="rnZ">App de conversa</label><input id="rnZ" maxlength="24" value="${esc(nomes.zap)}"></div></div><div class="loreAcoes"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
    $('[data-ok]',m).onclick=async()=>{if(await redeFaz({acao:'cfg',insta:$('#rnI',m).value,zap:$('#rnZ',m).value})){m.remove();redePinta(true)}}};
}
/* quem o mestre está "sendo" ao postar */
function redeComoSel(){
  if(!ehMestre())return '';
  const ops=[['mestre','Mestre'],...(EU()&&REDE.contas?.[EU().id]?[[EU().id,REDE.contas[EU().id].nome+' (você)']]:[]),...Object.values(REDE.contas||{}).filter(c=>c.npc).map(c=>[c.id,c.nome+' · npc'])];
  if(!ops.some(o=>o[0]===redeComo))redeComo=ops[0][0];
  return `<label class="rdComo">como <select id="rdComo">${ops.map(([k,n])=>`<option value="${esc(k)}"${k===redeComo?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
}
const redeLigaComo=R=>{const s=$('#rdComo',R);if(s)s.onchange=()=>{redeComo=s.value}};

/* ---------- Shinogram ---------- */
function redeInsta(){
  const A=$('#rdApp'),Q=redeQuem(),eu=REDE.contas?.[Q.id];
  const P=REDE.posts||[];
  A.innerHTML=`<div class="rdInsta">
    ${eu||Q.mestre?`<div class="rdComp"><div class="rdCompL">${redeAv(redeConta(Q.mestre?redeComo||'mestre':Q.id))}<textarea id="rdTxt" rows="2" maxlength="600" placeholder="O que está rolando na vila? (Ctrl+V cola uma foto)"></textarea></div>
      <div id="rdPrevP">${redeImgPost?`<span class="rdAnx"><img src="${redeImgPost}" alt=""><button type="button" id="rdTiraP" aria-label="Tirar foto">✕</button></span>`:''}</div>
      <div class="rdCompPe"><label class="bt mini">Foto<input type="file" accept="image/*" id="rdFotoP" hidden></label>${redeComoSel()}${Q.mestre?`<select id="rdMesa" class="mini" title="Quem vê o post">${mesaOps('')}</select>`:''}<button class="bt pri" id="rdPosta">Postar</button></div></div>`
      :`<div class="rdAviso">Crie seu perfil pra postar e curtir. <button class="bt mini" id="rdCriaP">Criar perfil</button></div>`}
    <div class="rdFeed">${P.length?P.map(redePostCard).join(''):'<p class="rdVazioP">Ninguém postou ainda. A primeira foto da vila é sua.</p>'}</div></div>`;
  const cp=$('#rdCriaP',A);if(cp)cp.onclick=()=>redeEditaPerfil();
  redeLigaComo(A);
  const fp=$('#rdFotoP',A);if(fp)fp.onchange=e=>{const f=e.target.files[0];if(f)miniImg(f,900,u=>{redeImgPost=u;redeInsta()})};
  const tp=$('#rdTiraP',A);if(tp)tp.onclick=()=>{redeImgPost='';redeInsta()};
  const po=$('#rdPosta',A);if(po)po.onclick=async()=>{const txt=$('#rdTxt',A).value;if(!txt.trim()&&!redeImgPost)return toast('Escreva algo ou mande uma foto.');
    po.disabled=true;if(await redeFaz({acao:'post',txt,img:redeImgPost,como:Q.mestre?redeComo:undefined,mesa:Q.mestre?($('#rdMesa',A)?.value||''):undefined})){redeImgPost='';sfx('ok');redeInsta()}else po.disabled=false};
  $$('[data-rdlk]',A).forEach(b=>b.onclick=async()=>{if(await redeFaz({acao:'curte',id:b.dataset.rdlk}))redeInsta()});
  $$('[data-rdap]',A).forEach(b=>b.onclick=async()=>{if(confirm('Apagar esse post?')&&await redeFaz({acao:'apagaPost',id:b.dataset.rdap}))redeInsta()});
  $$('[data-rdcm]',A).forEach(f=>f.onsubmit=async e=>{e.preventDefault();const i=f.querySelector('input');if(!i.value.trim())return;if(await redeFaz({acao:'comenta',id:f.dataset.rdcm,txt:i.value,como:Q.mestre?redeComo:undefined}))redeInsta()});
  $$('[data-rdzoom]',A).forEach(i=>i.onclick=()=>{const m=modal(`<img src="${esc(i.dataset.rdzoom)}" alt="" style="width:100%;height:auto;display:block"><div class="loreAcoes"><button class="bt" data-fecha>Fechar</button></div>`);m.classList.add('rdZoom')});
}
/* vila do perfil: NPC traz a dele; player herda da ficha ligada. Cor e kanji vêm do mapa. */
const VILA_PAIS={Konoha:'fogo',Suna:'vento',Kiri:'agua',Kumo:'raio',Iwa:'terra'};
function redeVila(c){if(!c)return null;const v=c.vila||fichas.find(f=>f.id===c.ficha)?.vila||(!c.npc&&fichas.find(f=>f.dono===c.id)?.vila);const p=typeof PAIS_INFO!=='undefined'&&PAIS_INFO[VILA_PAIS[v]];return p?{v,cor:p.cor,kj:p.vk}:null}
const redeSelo=c=>{const x=redeVila(c);return x?`<i class="rdVila" style="--vc:${x.cor}" title="${esc(x.v)}">${esc(x.kj)}</i>`:''};
function redePostCard(p){
  const c=redeConta(p.de),Q=redeQuem(),me=Q.id||'mestre',lk=(p.lk||[]).includes(me);
  return `<article class="rdPost"${redeVila(c)?` style="--vc:${redeVila(c).cor}"`:''}><header>${redeAv(c)}<div><b>${esc(c.nome)}${redeSelo(c)}</b><u>@${esc(c.h)}</u></div><time>${redeQuando(p.em)}</time>${Q.mestre||p.de===Q.id?`<button class="rdX" data-rdap="${esc(p.id)}" aria-label="Apagar post">✕</button>`:''}</header>
    ${p.img?`<img class="rdFoto" src="${esc(p.img)}" alt="" loading="lazy" data-rdzoom="${esc(p.img)}">`:''}
    <div class="rdPostC"><button class="rdLk${lk?' on':''}" data-rdlk="${esc(p.id)}" aria-pressed="${lk}">♥ <b>${(p.lk||[]).length}</b></button>
    ${p.txt?`<p><b>${esc(c.h)}</b> ${redeFmt(p.txt)}</p>`:''}
    ${(p.coms||[]).map(x=>{const cc=redeConta(x.de);return `<p class="rdCom"><b>${esc(cc.h)}</b> ${redeFmt(x.txt)}</p>`}).join('')}
    <form class="rdComF" data-rdcm="${esc(p.id)}"><input maxlength="300" placeholder="Comentar…" aria-label="Comentar"><button class="bt mini">Enviar</button></form></div></article>`;
}

/* ---------- Konohazap ---------- */
function redeZap(){
  const A=$('#rdApp'),Q=redeQuem(),G=REDE.grupos||[];
  if(!G.some(g=>g.id===redeGrupo))redeGrupo=innerWidth>760?G[0]?.id||null:null;
  const g=G.find(x=>x.id===redeGrupo);if(g)redeVistas[g.id]=Date.now();
  const naoLidas=gr=>(REDE.msgs?.[gr.id]||[]).filter(m=>m.em>(redeVistas[gr.id]||0)&&m.de!==Q.id).length;
  A.innerHTML=`<div class="rdZap${g?' abre':''}">
    <aside class="rdLista"><div class="rdListaCab"><b>Times</b>${Q.mestre?'<button class="bt mini" id="rdNovoG">+ Time</button>':''}</div>
      ${G.length?G.map(x=>{const L=REDE.msgs?.[x.id]||[],u=L[L.length-1],n=naoLidas(x);return `<button class="rdG${x.id===redeGrupo?' on':''}" data-rdg="${esc(x.id)}" style="--c:${esc(x.cor||'#ff7a1a')}">${x.av?`<span class="rdAv"><img src="${esc(x.av)}" alt=""></span>`:`<span class="rdAv g"><b>${esc(x.nome.slice(0,1))}</b></span>`}<span class="rdGTx"><b>${esc(x.nome)}</b><small>${u?esc(u.missao?'📜 '+u.missao.nome:(redeConta(u.de).nome+': '+(u.txt||'foto')).slice(0,48)):'sem mensagens'}</small></span>${n?`<i class="rdN">${n}</i>`:''}</button>`}).join('')
        :`<p class="rdVazioP">${Q.mestre?'Crie um time e coloque os perfis dos players nele.':'Você ainda não está em nenhum time. O mestre te coloca quando o time for formado.'}</p>`}
    </aside>
    <section class="rdChat">${g?redeChatHTML(g):'<div class="rdChatVazio"><b>話</b><p>Escolha um time</p></div>'}</section></div>`;
  $$('[data-rdg]',A).forEach(b=>b.onclick=()=>{redeGrupo=b.dataset.rdg;redeZap()});
  const ng=$('#rdNovoG',A);if(ng)ng.onclick=()=>redeEditaGrupo();
  if(!g)return;
  redeMarcaVisto(g.id);
  const L=$('.rdMsgs',A);if(L)L.scrollTop=L.scrollHeight;
  redeLigaComo(A);
  const vt=$('#rdVolta',A);if(vt)vt.onclick=()=>{redeGrupo=null;redeZap()};
  const eg=$('#rdEdG',A);if(eg)eg.onclick=()=>redeEditaGrupo(g);
  const mm=$('#rdMis',A);if(mm)mm.onclick=()=>redeMandaMissao(g);
  const fm=$('#rdFotoM',A);if(fm)fm.onchange=e=>{const f=e.target.files[0];if(f)miniImg(f,900,u=>{redeImgMsg=u;redeZap()})};
  const tm=$('#rdTiraM',A);if(tm)tm.onclick=()=>{redeImgMsg='';redeZap()};
  const F=$('#rdEnvia',A);if(F)F.onsubmit=async e=>{e.preventDefault();const i=$('#rdMsgTx',A);if(!i.value.trim()&&!redeImgMsg)return;
    const bt=F.querySelector('button[type=submit]');bt.disabled=true;
    if(await redeFaz({acao:'msg',g:g.id,txt:i.value,img:redeImgMsg,como:Q.mestre?redeComo:undefined})){redeImgMsg='';sfx('ok');redeZap();$('#rdMsgTx')?.focus()}else bt.disabled=false};
  $$('[data-rdace]',A).forEach(b=>b.onclick=async()=>{if(await redeFaz({acao:'aceita',g:g.id,id:b.dataset.rdace})){sfx('gongo');toast('Missão aceita');redeZap()}});
  $$('[data-rdam]',A).forEach(b=>b.onclick=async()=>{if(confirm('Apagar essa mensagem?')&&await redeFaz({acao:'apagaMsg',g:g.id,id:b.dataset.rdam}))redeZap()});
  $$('[data-rdzoom]',A).forEach(i=>i.onclick=()=>{const m=modal(`<img src="${esc(i.dataset.rdzoom)}" alt="" style="width:100%;height:auto;display:block"><div class="loreAcoes"><button class="bt" data-fecha>Fechar</button></div>`);m.classList.add('rdZoom')});
}
function redeChatHTML(g){
  const Q=redeQuem(),L=REDE.msgs?.[g.id]||[];
  const membros=(g.membros||[]).map(redeConta).map(c=>c.nome).join(', ');
  let dia='';
  const msgs=L.map(m=>{const c=redeConta(m.de),meu=m.de===Q.id||(Q.mestre&&m.de===redeComo),d=new Date(m.em).toLocaleDateString('pt-BR',{day:'2-digit',month:'long'});
    const sep=d!==dia?`<div class="rdDia"><span>${dia=d}</span></div>`:'';
    if(m.missao){const x=m.missao,aceitei=x.aceitos.includes(Q.id);return sep+`<div class="rdMsg missao"><div class="rdMissao"><header><span class="rdRank r-${esc(x.rank)}">${esc(x.rank)}</span><small>MISSÃO RANK ${esc(x.rank)} · de ${esc(c.nome)}</small></header><h4>${esc(x.nome)}</h4>${m.txt?`<p class="rdMisNota">${redeFmt(m.txt)}</p>`:''}<p>${redeFmt(x.texto)}</p>
      <footer>${x.ryo?`<b class="rdRyo">${fmt(x.ryo)} ryō</b>`:''}<span class="rdAce">${x.aceitos.length?'Aceita por '+x.aceitos.map(i=>esc(redeConta(i).nome)).join(', '):'Ninguém aceitou ainda'}</span>${!Q.mestre&&(g.membros||[]).includes(Q.id)&&!aceitei?`<button class="bt pri mini" data-rdace="${esc(m.id)}">Aceitar missão</button>`:aceitei?'<span class="rdOk">✓ você aceitou</span>':''}</footer>
      <time>${new Date(m.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</time>${Q.mestre?`<button class="rdX" data-rdam="${esc(m.id)}" aria-label="Apagar">✕</button>`:''}</div></div>`}
    return sep+`<div class="rdMsg${meu?' meu':''}">${meu?'':redeAv(c,'p')}<div class="rdBolha">${meu?'':`<b style="--c:${esc(g.cor||'#ff7a1a')}">${esc(c.nome)}</b>`}${m.img?`<img src="${esc(m.img)}" alt="" data-rdzoom="${esc(m.img)}">`:''}${m.txt?`<p>${redeFmt(m.txt)}</p>`:''}<time>${new Date(m.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</time>${meu||Q.mestre?`<button class="rdX" data-rdam="${esc(m.id)}" aria-label="Apagar">✕</button>`:''}</div></div>`}).join('');
  return `<header class="rdChatCab" style="--c:${esc(g.cor||'#ff7a1a')}"><button class="rdVolta" id="rdVolta" aria-label="Voltar aos times">←</button>${g.av?`<span class="rdAv"><img src="${esc(g.av)}" alt=""></span>`:`<span class="rdAv g"><b>${esc(g.nome.slice(0,1))}</b></span>`}<div><b>${esc(g.nome)}</b><small>${esc(membros||'sem membros')}</small></div>${Q.mestre?'<button class="bt mini" id="rdMis">📜 Missão</button><button class="bt mini" id="rdEdG">Editar</button>':''}</header>
    <div class="rdMsgs">${msgs||'<p class="rdVazioP">Nenhuma mensagem ainda.</p>'}</div>
    <div id="rdPrevM">${redeImgMsg?`<span class="rdAnx"><img src="${redeImgMsg}" alt=""><button type="button" id="rdTiraM" aria-label="Tirar foto">✕</button></span>`:''}</div>
    <form class="rdEnvia" id="rdEnvia">${redeComoSel()}<label class="rdClip" title="Foto">📷<input type="file" accept="image/*" id="rdFotoM" hidden></label><input id="rdMsgTx" maxlength="800" placeholder="Mensagem (Ctrl+V cola foto)" autocomplete="off"><button class="bt pri" type="submit">Enviar</button></form>`;
}
/* ---------- perfis ---------- */
function redeEditaPerfil(npc){
  const Q=redeQuem(),c=npc||REDE.contas?.[Q.id]||{};let av=c.av||'';
  const minhas=fichas.filter(f=>f.ret&&(ehMestre()||f.dono===Q.id));
  const m=modal(`<h2>${npc?'Perfil de NPC':'Meu perfil'}</h2>
    <div class="rdPerfEd"><span class="rdAv g" id="peAv">${av?`<img src="${esc(av)}" alt="">`:'<b>?</b>'}</span><div class="loreAcoes"><label class="bt mini">Foto<input type="file" accept="image/*" id="peF" hidden></label>${minhas.length?`<select id="peFi"><option value="">Usar a foto de uma ficha…</option>${minhas.map(f=>`<option value="${esc(f.id)}">${esc(f.nome)}</option>`).join('')}</select>`:''}</div></div>
    <div class="campos"><div class="campo"><label for="peN">Nome</label><input id="peN" maxlength="40" value="${esc(c.nome||(npc?'':EU()?.apelido||''))}"></div><div class="campo"><label for="peH">@</label><input id="peH" maxlength="20" value="${esc(c.h||'')}" placeholder="kyomi.kaguya"></div></div>
    <div class="campo"><label for="peB">Bio</label><input id="peB" maxlength="160" value="${esc(c.bio||'')}"></div>${npc?`<div class="campo"><label for="peVila">Vila</label><select id="peVila"><option value="">Sem selo</option>${Object.keys(VILA_PAIS).map(v=>`<option${c.vila===v?' selected':''}>${v}</option>`).join('')}</select></div>`:''}${npc?`<div class="campo"><label for="peMesa">Mesa <small>(quem vê esse perfil)</small></label><select id="peMesa">${mesaOps(c.mesa)}</select></div>`:''}
    <p class="trv">Dica: Ctrl+V cola uma foto aqui.</p>
    <div class="loreAcoes"><button class="bt pri" data-ok>Salvar</button>${npc?'<button class="bt red" id="peDel">Apagar perfil</button>':''}<button class="bt" data-fecha>Cancelar</button></div>`);
  const poe=u=>{av=u;$('#peAv',m).innerHTML=u?`<img src="${esc(u)}" alt="">`:'<b>?</b>'};
  $('#peF',m).onchange=e=>{const f=e.target.files[0];if(f)miniImg(f,220,poe)};
  const fi=$('#peFi',m);if(fi)fi.onchange=async()=>{const f=fichas.find(x=>x.id===fi.value);if(f?.ret){const im=await carregaImg(f.ret);if(!im)return;const cv=document.createElement('canvas'),s=Math.min(1,220/Math.max(im.width,im.height));cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);poe(cv.toDataURL('image/jpeg',.78));if(!$('#peN',m).value)$('#peN',m).value=f.nome}};
  m.addEventListener('rdcola',e=>miniImg(e.detail,220,poe));
  $('[data-ok]',m).onclick=async()=>{const r=await redeFaz({acao:npc?'npc':'conta',id:npc?.id,mesa:npc?($('#peMesa',m)?.value||''):undefined,vila:npc?($('#peVila',m)?.value||''):undefined,nome:$('#peN',m).value,h:$('#peH',m).value,bio:$('#peB',m).value,av});if(r){m.remove();toast('Perfil salvo');if(npc!==undefined&&typeof redeNpcs.depois==='function')redeNpcs.depois();redePinta(true)}};
  const d=$('#peDel',m);if(d)d.onclick=async()=>{if(confirm('Apagar o perfil de '+(c.nome||'NPC')+'?')&&await redeFaz({acao:'apagaNpc',id:c.id})){m.remove();redePinta(true)}};
}
function redeNpcs(){
  const pinta=()=>{const L=Object.values(REDE.contas||{}).filter(c=>c.npc);
    m.querySelector('.rdNpcL').innerHTML=L.length?L.map(c=>`<button class="rdNpcB" data-rdnpc="${esc(c.id)}">${redeAv(c)}<span><b>${esc(c.nome)}</b><u>@${esc(c.h)}</u></span></button>`).join(''):'<p class="trv">Nenhum ainda. Crie perfis pra Reina, Arthur, NPCs da vila, a loja de lámen…</p>';
    $$('[data-rdnpc]',m).forEach(b=>b.onclick=()=>redeEditaPerfil(REDE.contas[b.dataset.rdnpc]))};
  const m=modal(`<h2>Perfis de NPC</h2><p class="trv">Você posta e fala no time como qualquer um deles.</p><div class="rdNpcL"></div><div class="loreAcoes"><button class="bt pri" id="rnNovo">+ Novo perfil</button><button class="bt" data-fecha>Fechar</button></div>`);
  redeNpcs.depois=()=>{if(document.body.contains(m))pinta()};
  $('#rnNovo',m).onclick=()=>redeEditaPerfil({});pinta();
}
function redeEditaGrupo(g){
  const C=Object.values(REDE.contas||{});let av=g?.av||'';
  const m=modal(`<h2>${g?'Editar time':'Novo time'}</h2><div class="campos"><div class="campo"><label for="gN">Nome</label><input id="gN" maxlength="40" value="${esc(g?.nome||'')}" placeholder="Time Reina"></div><div class="campo"><label for="gC">Cor</label><input id="gC" type="color" value="${esc(g?.cor||'#ff7a1a')}"></div></div>
    <div class="campo"><label>Quem está no time</label><div class="rdMembros">${C.length?C.map(c=>`<label><input type="checkbox" data-gm="${esc(c.id)}"${(g?.membros||[]).includes(c.id)?' checked':''}> ${redeAv(c,'p')} ${esc(c.nome)} <small>@${esc(c.h)}${c.npc?' · npc':''}</small></label>`).join(''):'<p class="trv">Ninguém tem perfil ainda. Os players criam o perfil deles na rede (botão "Criar perfil"); os NPCs você cria em "Perfis de NPC".</p>'}</div></div>
    <div class="campo"><label>Foto do time</label><div class="loreAcoes"><span class="rdAv g" id="gAv">${av?`<img src="${esc(av)}" alt="">`:'<b>?</b>'}</span><label class="bt mini">Escolher<input type="file" accept="image/*" id="gF" hidden></label></div></div>
    <div class="loreAcoes"><button class="bt pri" data-ok>Salvar</button>${g?'<button class="bt red" id="gDel">Apagar time</button>':''}<button class="bt" data-fecha>Cancelar</button></div>`);
  const poe=u=>{av=u;$('#gAv',m).innerHTML=u?`<img src="${esc(u)}" alt="">`:'<b>?</b>'};
  $('#gF',m).onchange=e=>{const f=e.target.files[0];if(f)miniImg(f,220,poe)};m.addEventListener('rdcola',e=>miniImg(e.detail,220,poe));
  $('[data-ok]',m).onclick=async()=>{const r=await redeFaz({acao:'grupo',id:g?.id,nome:$('#gN',m).value,cor:$('#gC',m).value,av,membros:$$('[data-gm]',m).filter(c=>c.checked).map(c=>c.dataset.gm)});if(r){m.remove();redeGrupo=r.id||g?.id;redeAba='zap';redePinta(true)}};
  const d=$('#gDel',m);if(d)d.onclick=async()=>{if(confirm('Apagar o time e toda a conversa?')&&await redeFaz({acao:'apagaGrupo',g:g.id})){m.remove();redeGrupo=null;redePinta(true)}};
}
/* missão: do Cofre (pasta Missões) ou escrita na hora */
function redeMandaMissao(g,pre){
  const L=(typeof ARQ!=='undefined'?ARQ.itens:[]).filter(x=>x.pasta==='mis');
  if(!g){const G=REDE.grupos||[];if(!G.length)return toast('Crie um time na rede primeiro.');
    const m0=modal(`<h2>Mandar pra qual time?</h2><div class="lista">${G.map(x=>`<button class="bt" data-mg="${esc(x.id)}">${esc(x.nome)}</button>`).join('')}</div><button class="bt" data-fecha>Cancelar</button>`);
    $$('[data-mg]',m0).forEach(b=>b.onclick=()=>{m0.remove();redeMandaMissao(G.find(x=>x.id===b.dataset.mg),pre)});return}
  const m=modal(`<h2>Missão pro ${esc(g.nome)}</h2>
    ${L.length?`<div class="campo"><label for="mmC">Do Cofre</label><select id="mmC"><option value="">Escrever agora</option>${L.map(x=>`<option value="${esc(x.id)}"${pre&&pre.id===x.id?' selected':''}>${esc(x.rank||'D')} · ${esc(x.nome)}</option>`).join('')}</select></div>`:''}
    <div class="campos"><div class="campo"><label for="mmN">Nome</label><input id="mmN" maxlength="80"></div><div class="campo"><label for="mmR">Rank</label><select id="mmR">${['D','C','B','A','S'].map(r=>`<option>${r}</option>`).join('')}</select></div><div class="campo"><label for="mmY">Pagamento (ryō)</label><input id="mmY" type="number" min="0"></div></div>
    <div class="campo"><label for="mmT">Briefing (o que o time recebe)</label><textarea id="mmT" style="min-height:110px"></textarea></div>
    <div class="campo"><label for="mmX">Recado junto <small>(opcional)</small></label><input id="mmX" maxlength="300" placeholder="Portão leste, amanhã às 7. Sem atraso."></div>
    <div class="loreAcoes">${redeComoSel()}<button class="bt pri" data-ok>Mandar pro time</button><button class="bt" data-fecha>Cancelar</button></div>`);
  const enche=x=>{$('#mmN',m).value=x?.nome||'';$('#mmR',m).value=x?.rank||'D';$('#mmY',m).value=x?.ryo||'';$('#mmT',m).value=x?.texto||''};
  const s=$('#mmC',m);if(s){s.onchange=()=>enche(L.find(x=>x.id===s.value));if(s.value)enche(L.find(x=>x.id===s.value))}else if(pre)enche(pre);
  redeLigaComo(m);
  $('[data-ok]',m).onclick=async()=>{const nome=$('#mmN',m).value.trim();if(!nome)return toast('Dê um nome pra missão.');
    const r=await redeFaz({acao:'missao',g:g.id,como:redeComo==='mestre'?undefined:redeComo,txt:$('#mmX',m).value,m:{nome,rank:$('#mmR',m).value,texto:$('#mmT',m).value,ryo:+$('#mmY',m).value||0,cofre:s?.value||pre?.id||''}});
    if(r){m.remove();sfx('gongo');toast('Missão enviada pro '+g.nome);redeAba='zap';redeGrupo=g.id;if(atual==='rede')redePinta(true)}};
}
/* colar foto (Ctrl+V) na rede: vai pro post ou pra mensagem, conforme a aba aberta */
document.addEventListener('paste',e=>{
  if(atual!=='rede'||document.querySelector('body>.modal'))return;
  const it=[...(e.clipboardData?.items||[])].find(i=>i.type.startsWith('image/'));if(!it)return;
  e.preventDefault();const f=it.getAsFile();
  miniImg(f,900,u=>{if(redeAba==='insta'){redeImgPost=u;const t=$('#rdTxt')?.value||'';redeInsta();if($('#rdTxt'))$('#rdTxt').value=t}else{redeImgMsg=u;const t=$('#rdMsgTx')?.value||'';redeZap();if($('#rdMsgTx'))$('#rdMsgTx').value=t}toast('Foto colada')});
});
redeAvisos();setTimeout(redeLoop,4000);
