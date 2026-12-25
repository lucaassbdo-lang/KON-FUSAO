
/* =====================================================================
   EXTRA 4: qualidade de vida — espaço, desfazer, dado rápido,
   vida rápida, abas lembradas, atalhos e tutorial
   ===================================================================== */

/* ---------- aviso com botão (desfazer) ---------- */
function avisoAcao(txt,rotulo,fn,ms){
  const e=$('#toast');e.innerHTML='';const s=document.createElement('span');s.textContent=txt;e.append(s);
  const b=document.createElement('button');b.className='bt mini';b.textContent=rotulo;b.style.marginLeft='12px';b.onclick=()=>{clearTimeout(e._t);e.classList.remove('on');fn()};e.append(b);
  e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms||8000);
}
/* apagar ficha agora tem 8 segundos pra desfazer */
$('#fApaga').onclick=()=>{if(!ehMestre())return toast('Só o mestre apaga fichas.');const f=fichas.find(x=>x.id===fAtual);if(!f)return;
  const m=modal(`<h2>Apagar ${esc(f.nome)}?</h2><p>A ficha vai para a lixeira do mestre.</p><button class="bt red" data-apagar-ficha>Apagar ficha</button> <button class="bt" data-fecha>Cancelar</button>`);
  $('[data-apagar-ficha]',m).onclick=()=>{
    const i=fichas.indexOf(f);
    if(i<0){m.remove();return}
    m.remove();fichas.splice(i,1);salvar();ir('fichas');sfx('corte');
    avisoAcao(`${f.nome} foi apagado.`,'Desfazer',()=>{fichas.splice(Math.min(i,fichas.length),0,f);salvar();rFichas2();toast('Voltou')});
  };
};
/* sair da criação no meio pergunta antes */
$('#pCancel').onclick=()=>{if(rasc&&passo>0){const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">LARGAR ESSA FICHA?</h2><p style="color:var(--mut)">O que você preencheu até aqui se perde.</p><div style="display:flex;gap:8px"><button class="bt red" data-ok>Largar</button><button class="bt" data-fecha>Continuar criando</button></div>`);$('[data-ok]',m).onclick=()=>{m.remove();rasc=null;ir('titulo')};return}rasc=null;ir('titulo')};

/* ---------- espaço no navegador ---------- */
function espacoUsado(){let t=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('konfusao'))t+=(localStorage.getItem(k)||'').length*2}return t}
const ESPACO_MAX=5*1024*1024;
let avisouEspaco=0;
function confereEspaco(){const u=espacoUsado();if(u>ESPACO_MAX*.8&&Date.now()-avisouEspaco>120000){avisouEspaco=Date.now();avisoAcao(`O navegador está quase cheio (${(u/1048576).toFixed(1)} de ~5 MB). Faça um backup ou tire imagens pesadas.`,'Configurações',()=>ir('config'),10000)}}
window.__salvaHook=()=>confereEspaco();
function rEspaco(){const B=$('#cfEspaco');if(!B)return;const u=espacoUsado(),p=Math.min(100,u/ESPACO_MAX*100);
  const por=['fichas','cronica','mapa','arquivos','arena'].map(k=>[k,(localStorage.getItem('konfusao.'+k)||'').length*2]).filter(x=>x[1]);
  B.innerHTML=`<h2>Espaço neste navegador</h2><div class="esp"><i style="width:${p}%;background:${p>80?'var(--red)':p>55?'#ffcf3a':'var(--ok)'}"></i></div><p>${(u/1048576).toFixed(2)} MB de ~5 MB · ${por.map(([k,v])=>`${k} ${(v/1048576).toFixed(2)}`).join(' · ')}</p><p class="trv">Imagens são o que mais pesa. Quem passou de 80% deve baixar um backup.</p><button class="bt" id="espEnx">Encolher imagens já salvas</button>`;
  $('#espEnx').onclick=encolheTudo;}
/* recomprime retratos, cenários e capas que já estão salvos */
async function encolhe(u,max,q){if(!u||!u.startsWith('data:image'))return u;return new Promise(r=>{const im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);const n=cv.toDataURL('image/jpeg',q);r(n.length<u.length?n:u)};im.onerror=()=>r(u);im.src=u})}
async function encolheTudo(){const antes=espacoUsado();toast('Encolhendo…');
  for(const f of fichas){f.ret=await encolhe(f.ret,480,.75);if(f.est?.img)f.est.img=await encolhe(f.est.img,1280,.68);for(const d of f.diario||[]){if(d.img)d.img=await encolhe(d.img,720,.68);if(d.imgs)for(let i=0;i<d.imgs.length;i++)d.imgs[i]=await encolhe(d.imgs[i],720,.68)}for(const r of f.rel||[])if(r.img)r.img=await encolhe(r.img,480,.7);for(const p of f.parceiros||[])p.ret=await encolhe(p.ret,360,.72)}
  for(const a of CRON.arcos){a.capa=await encolhe(a.capa,960,.68);for(const s of a.sessoes)s.capa=await encolhe(s.capa,960,.68)}
  for(const x of ARQ.itens)x.img=await encolhe(x.img,600,.7);
  salvar();salvaCron();guarda(ARQ_KEY,ARQ);rEspaco();toast(`Liberou ${((antes-espacoUsado())/1024).toFixed(0)} KB`)}

/* ---------- dado rápido (flutuante) ---------- */
const DADO_H=[];
function dadoRapido(){
  const B=document.createElement('div');B.id='dadoR';B.innerHTML=`<button class="dadoBt" id="dadoAbre" aria-label="Dado rápido" title="Dado rápido (D)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 9 5v10l-9 5-9-5V7zm0 0L7 16h10L12 2m-9 5 4 9 5 6 5-6 4-9M3 17l4-1m14 1-4-1"/></svg></button><div class="dadoPainel" id="dadoP" hidden>
  <div class="dadoTopo"><b>Dado rápido</b><button class="bt mini" id="dadoFecha" aria-label="Fechar">✕</button></div>
  <div class="dadoTipos">${[4,6,8,10,12,20,100].map(n=>`<button class="bt mini${n===20?' on':''}" data-dl="${n}">d${n}</button>`).join('')}</div>
  <div class="dadoLinha"><label>Qtd<input id="dadoQ" type="number" min="1" max="20" value="1"></label><label>Bônus<input id="dadoB" type="number" value="0"></label><button class="bt pri" id="dadoVai">Rolar</button></div>
  <div class="dadoRes" id="dadoRes" aria-live="polite">?</div><div class="dadoH" id="dadoH"></div><button class="bt mini" id="dadoCp">Copiar pro Discord</button></div>`;
  document.body.append(B);let lados=20;
  const P=$('#dadoP',B);
  $('#dadoAbre',B).onclick=()=>{P.hidden=!P.hidden;if(!P.hidden)$('#dadoVai',B).focus();toca('aba')};$('#dadoFecha',B).onclick=()=>{P.hidden=true};
  $$('[data-dl]',B).forEach(b=>b.onclick=()=>{lados=+b.dataset.dl;$$('[data-dl]',B).forEach(x=>x.classList.toggle('on',x===b))});
  const rola=async()=>{const q=Math.max(1,Math.min(20,+$('#dadoQ',B).value||1)),bo=+$('#dadoB',B).value||0,rs=Array.from({length:q},()=>1+Math.floor(Math.random()*lados));
    if(atual==='arena'&&AR){
      const b=$('#dadoVai',B);if(b.disabled)return;b.disabled=true;
      try{const e=await rolaDadoDaMesa(lados,Math.trunc(q),Math.trunc(bo));DADO_H.unshift(formatoDadoMesa(e));DADO_H.length=Math.min(6,DADO_H.length);$('#dadoRes',B).textContent=e.total;$('#dadoH',B).innerHTML=DADO_H.map(t=>'<p>'+esc(t)+'</p>').join('');sfx('dado')}catch(e){toast(e.message)}finally{b.disabled=false}
      return;
    }
    let tot=rs.reduce((s,v)=>s+v,0)+bo;if(lados===20&&q===1)tot=Math.max(0,tot);
    const txt=`${q}d${lados}${bo?(bo>0?'+':'')+bo:''} → [${rs.join(', ')}] = ${tot}${lados===20&&q===1&&rs[0]===20?' · CRÍTICO':lados===20&&q===1&&rs[0]===1?' · FALHA':''}`;
    DADO_H.unshift(txt);DADO_H.length=Math.min(DADO_H.length,6);
    const R=$('#dadoRes',B);R.textContent=tot;R.className='dadoRes'+(rs[0]===20&&lados===20?' crit':rs[0]===1&&lados===20?' falha':'');if(comEfeitos())R.animate([{transform:'scale(1.6) rotate(-12deg)',opacity:0},{transform:'none',opacity:1}],{duration:350,easing:'cubic-bezier(.2,.9,.3,1.3)'});
    $('#dadoH',B).innerHTML=DADO_H.map(t=>`<p>${esc(t)}</p>`).join('');sfx('dado')};
  $('#dadoVai',B).onclick=rola;
  $('#dadoCp',B).onclick=async()=>{if(!DADO_H[0])return;try{await navigator.clipboard.writeText(`🎲 ${DADO_H[0]}`);toast('Copiado')}catch(e){}};
  document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey)return;if(e.key==='d'||e.key==='D'){if(atual==='titulo'||atual==='arena'&&AR)return;P.hidden=!P.hidden;e.preventDefault()}});
}
dadoRapido();

/* ---------- vida rápida no cabeçalho da ficha ---------- */
function vidaRapida(f){
  const H=$('#fichaAjustes');if(!H)return;H.replaceChildren();const k=calc(f);
  const d=document.createElement('div');d.id='vrap';d.className='vrap';
  d.innerHTML=`<input type="number" min="0" id="vrV" inputmode="numeric" placeholder="100" aria-label="Valor"><button class="bt mini red" data-vr="v-">− Vida</button><button class="bt mini" data-vr="v+">+ Vida</button><button class="bt mini" data-vr="c-">− Chakra</button><button class="bt mini" data-vr="c+">+ Chakra</button><button class="bt mini" data-vr="cheio" title="Descanso longo">Descansar</button>`;
  H.append(d);
  if(f.teste){
    const avis=document.createElement('small');
    avis.className='trv';avis.textContent='Ficha de teste deste navegador';H.append(avis);
  }
  $$('[data-vr]',d).forEach(b=>b.onclick=()=>{const v=Math.max(1,Math.round(+$('#vrV',d).value)||100),t=b.dataset.vr, antes=[f.vidaAt,f.ckAt];
    if(t==='cheio'){delete f.ferida;f.vidaAt=Math.round(k.vida);f.ckAt=Math.round(k.ck);toast('Vida e chakra cheios'+(ehMestre()?lesoesDescansa(f):''))}
    else{if(!v)return toast('Digite um valor');if(t[0]==='v')f.vidaAt=Math.max(0,Math.min(Math.round(k.vida),f.vidaAt+(t[1]==='+'?v:-v)));else f.ckAt=Math.max(0,Math.min(Math.round(k.ck),f.ckAt+(t[1]==='+'?v:-v)))}
    sfx(t.includes('-')?'corte':'ok');vidaUndo(f,...antes)});
}

/* ---------- abas lembradas, último ninja, atalhos ---------- */
const ABA_LEMBRA=pega('konfusao.abas',{});
function lembraAba(f){ABA_LEMBRA[f.id]=aba;try{localStorage.setItem('konfusao.abas',JSON.stringify(ABA_LEMBRA))}catch(e){}cfg.ultimo=f.id;salvaCfg()}
const abreNinjaOrig=abreNinja;
abreNinja=function(id){fAtual=id;aba=ABA_LEMBRA[id]||'status';desenrolar=true;abrindo=true;ir('ficha',false,'entra')};
if(cfg.ultimo&&fichas.some(f=>f.id===cfg.ultimo))selFoco=cfg.ultimo;
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;
  if($('.modal')||$('.cena-play')||$('.mxCena'))return;
  if(e.key==='Escape'){const v=$(`#${atual} .voltar`);if(v&&atual!=='titulo'){e.preventDefault();v.click()}return}
  if(atual==='ficha'&&/^[0-9]$/.test(e.key)){const i=e.key==='0'?9:+e.key-1,b=$$('#fichaAbas [data-fa]')[i];if(b){e.preventDefault();b.click()}}
});

/* ---------- tutorial de primeiros passos ---------- */
const TUTO=[
  [null,'Bem-vindo ao KON//FUSÃO','Aqui ficam as fichas, as regras e a história da mesa. Leva um minuto pra conhecer.'],
  ['[data-ir="novo"]','Novo ninja','Cria a sua ficha com o Examinador da Academia. Nível e afinidade são no dado, e o mestre ajusta depois.'],
  ['[data-ir="fichas"]','Continuar','As suas fichas. Cada aba é um pergaminho: Status, Pontos, Jutsus, Perks, Parceiros, Inventário, Diário, Estilo e Cartão. No Diário você faz pedidos ao mestre.'],
  ['[data-cofre="lore"]','Cofre','Busque notas da campanha, siga ligações e abra várias páginas. Sessões ficam na Crônica.'],
  ['[data-ir="arena"]','Arena','As lutas, com a calculadora fazendo as contas de dano, defesa e condição. O resultado sai pronto pra colar no Discord.'],
  [null,'Atalhos','O dado rápido fica no canto (ou aperte D). Esc volta uma tela. Na ficha, as teclas 1 a 0 trocam de aba. Boa sorte, ninja.']];
function tutorial(i){
  i=i||0;$$('.tutoAlvo').forEach(x=>x.classList.remove('tutoAlvo'));$('#tuto')?.remove();
  if(i>=TUTO.length){cfg.tutorial=1;salvaCfg();return}
  const [sel,tit,tx]=TUTO[i],alvo=sel&&$(sel);if(alvo)alvo.classList.add('tutoAlvo');
  const T=document.createElement('div');T.id='tuto';T.className='tuto'+(alvo?' comAlvo':'');
  T.innerHTML=`<div class="tutoCaixa" role="dialog" aria-label="${esc(tit)}"><small>${i+1} de ${TUTO.length}</small><h3>${esc(tit)}</h3><p>${esc(tx)}</p><div class="tutoBt"><button class="bt" id="tuPula">Pular</button>${i?'<button class="bt" id="tuVolta">Voltar</button>':''}<button class="bt pri" id="tuVai">${i===TUTO.length-1?'Começar':'Próximo'}</button></div></div>`;
  document.body.append(T);$('#tuVai').focus();
  $('#tuVai').onclick=()=>{toca('aba');tutorial(i+1)};$('#tuPula').onclick=()=>tutorial(TUTO.length);const v=$('#tuVolta');if(v)v.onclick=()=>tutorial(i-1);
}
$('#portao').addEventListener('click',()=>{if(!cfg.tutorial)setTimeout(()=>{if(atual==='titulo')tutorial(0)},1200)});

$('#cfTuto').onclick=()=>{ir('titulo');setTimeout(()=>tutorial(0),500)};

/* ---------- tic ao passar o mouse (ou o foco do teclado) no menu principal ---------- */
{let ult=null,tq=0;const tic=b=>{const n=performance.now();if(b===ult&&n-tq<400)return;ult=b;tq=n;toca('aba')};
 $$('.mItem').forEach(b=>{b.addEventListener('mouseenter',()=>{if(matchMedia('(hover:hover)').matches)tic(b)});b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))tic(b)})});
 $('.menu').addEventListener('mouseleave',()=>{ult=null})}

/* a marca de modo mestre (e o botão Apagar) acompanham quem é mestre de verdade: porta, dono do site ou online */
function marcaMestre(){document.documentElement.classList.toggle('mestre',!!ehMestre())}
marcaMestre();addEventListener('hashchange',()=>marcaMestre());setInterval(()=>marcaMestre(),1500);

/* ---------- aparelhos do mestre ----------
   Quem passa pela porta fica guardado: a chave vai pro navegador e o servidor anota IP e navegador.
   Da próxima vez, o mestre entra pelas Configurações, sem a porta. */
const MTK='konfusao.mestreTk';
function chaveMestre(){try{return localStorage.getItem(MTK)||''}catch(e){return ''}}
const mPost=async o=>{const r=await fetch('/api/mestre',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)});let v={};try{v=await r.json()}catch(e){}return [r,v]};
async function guardaMestre(senha){
  if(typeof window.claude?.use==='function')return;
  try{
    const [r,v]=await mPost({acao:'entra',senha});
    if(!(r.headers.get('content-type')||'').includes('json')){try{localStorage.setItem(MTK,'local')}catch(e){}return}  /* site sem servidor */
    if(r.ok&&v.chave){try{localStorage.setItem(MTK,v.chave)}catch(e){}atualizaCofre().catch(()=>{});setTimeout(()=>toast('Este aparelho ficou guardado. Da próxima vez, entre pelas Configurações.'),8000)}
    else setTimeout(()=>toast(v.erro||'Não consegui guardar este aparelho como do mestre.'),8000);
  }catch(e){setTimeout(()=>toast('Sem conexão: este aparelho não ficou guardado como do mestre.'),8000)}
}
async function entraMestre(quieto){
  const t=chaveMestre();if(!t)return false;
  const liga=()=>{window.__porta=true;try{localStorage.removeItem('konfusao.mestreOff')}catch(e){}marcaMestre();atualizaCofre().catch(()=>{});if(!quieto){sfx('ok');toast('Modo mestre ligado')}else if(atual)ir(atual,true);return true};
  if(t==='local')return liga();
  try{
    const [r,v]=await mPost({acao:'confere',chave:t});
    if(r.ok)return liga();
    if(r.status===403){try{localStorage.removeItem(MTK)}catch(e){}if(quieto)return false;toast('Este aparelho saiu da lista do mestre. Entre pela porta de novo.');return false}
    if(!quieto)toast(v.erro||'O servidor não respondeu. Tente de novo.');
  }catch(e){if(!quieto)toast('Sem conexão com o servidor.')}
  return false;
}
async function esqueceMestre(){
  const t=chaveMestre();
  if(t&&t!=='local'){try{await mPost({acao:'tira',chave:t})}catch(e){}}
  try{localStorage.removeItem(MTK)}catch(e){}
  window.__porta=false;marcaMestre();atualizaCofre().catch(()=>{});toast('Este aparelho foi esquecido');rMestreCfg();
}
function navNome(ua){ua=ua||'';
  const so=/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iPhone/iPad':/Windows/.test(ua)?'Windows':/Mac OS/.test(ua)?'Mac':/Linux/.test(ua)?'Linux':'Aparelho';
  const nv=/Edg\//.test(ua)?'Edge':/OPR\//.test(ua)?'Opera':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'navegador';
  return so+' · '+nv}
const mData=n=>n?new Date(n).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'?';
async function listaAparelhos(){
  const box=$('#cfAparelhos'),t=chaveMestre();if(!box||!t||t==='local')return;
  box.innerHTML=carregaHTML('Carregando aparelhos');
  try{
    const [r,v]=await mPost({acao:'lista',chave:t});
    if(!r.ok){box.innerHTML=`<p class="trv">${esc(v.erro||'Não deu pra ver a lista.')}</p>`;return}
    box.innerHTML=`<h3 class="mAparT">Aparelhos guardados como do mestre</h3>`+v.aparelhos.slice().reverse().map(a=>`<div class="mApar"><div><b>${esc(navNome(a.nav))}${a.id===v.eu?' <em>este aparelho</em>':''}</b><small>IP ${esc(a.ipUlt||a.ip)}${a.ip&&a.ipUlt&&a.ip!==a.ipUlt?` · entrou pelo IP ${esc(a.ip)}`:''}</small><small>entrou ${mData(a.em)} · último acesso ${mData(a.ult)}</small></div>${a.id===v.eu?'':`<button class="bt mini red" data-tira="${esc(a.id)}">Tirar</button>`}</div>`).join('');
    $$('[data-tira]',box).forEach(b=>b.onclick=async()=>{b.disabled=true;try{const [r2]=await mPost({acao:'tira',chave:t,id:b.dataset.tira});toast(r2.ok?'Aparelho tirado da lista':'Não deu pra tirar')}catch(e){toast('Sem conexão com o servidor.')}listaAparelhos()});
  }catch(e){box.innerHTML='<p class="trv">Sem conexão com o servidor.</p>'}
}

/* ---------- lixeira de fichas (a nuvem guarda 120 dias) ---------- */
async function listaLixeira(){
  const box=$('#cfLixo'),t=chaveMestre();if(!box||!t||t==='local'||!nuvemOn)return;
  box.innerHTML='<h3 class="mAparT">Lixeira de fichas</h3>'+carregaHTML('Abrindo a lixeira');
  try{
    const r=await fetch('/api/dados?k=lixeira',{cache:'no-store',headers:arqHeaders(t)});const v=await r.json();
    const vivas=new Set(fichas.map(f=>f.id));
    const L=(v.v||[]).filter(x=>x.f&&!vivas.has(x.f.id));
    box.innerHTML='<h3 class="mAparT">Lixeira de fichas</h3>'+(L.length?L.map(x=>`<div class="mApar"><div><b>${esc(x.f.nome||'Sem nome')}</b><small>${esc((CLAS.find(c=>c.id===x.f.cla)||{}).n||'')} · ${esc((CLS.find(c=>c.id===x.f.cls)||{}).n||'')} · nível ${x.f.nivel||1} · apagada em ${esc(mData(x.em))}</small></div><button class="bt mini" data-restaura="${esc(x.f.id)}">Restaurar</button></div>`).join(''):'<p class="trv">Nenhuma ficha apagada nos últimos 120 dias.</p>');
    $$('[data-restaura]',box).forEach(b=>b.onclick=async()=>{b.disabled=true;
      try{
        const [rr,vv]=await (async()=>{const q=await fetch('/api/dados',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({k:'fichas',fichas:[],restaurar:[b.dataset.restaura],mestre:t})});let j={};try{j=await q.json()}catch(e){}return [q,j]})();
        if(!rr.ok||vv.negado){toast('Não deu pra restaurar: este aparelho não está guardado como do mestre.');b.disabled=false;return}
        NUV.apaguei.delete(b.dataset.restaura);await nuvemPuxa(true);sfx('ok');toast('Ficha restaurada');listaLixeira();if(typeof rFichas==='function'&&atual==='fichas')rFichas();
      }catch(e){toast('Sem conexão com o servidor.');b.disabled=false}
    });
  }catch(e){box.innerHTML='<h3 class="mAparT">Lixeira de fichas</h3><p class="trv">Sem conexão com o servidor.</p>'}
}


/* ---------- mestre edita a ficha de qualquer player ---------- */
$('#fEditaM').onclick=()=>{
  if(!ehMestre())return toast('Só o mestre edita a ficha por aqui.');
  const f=fichas.find(x=>x.id===fAtual);if(!f)return;
  const raros=ELEMENTOS.filter(e=>e.g!=='b'&&!EL_KG.some(k=>elAcha(k)===e)).map(e=>e.jp||e.n),conhecidas=[...EL_BASE,...EL_KG,...raros];
  const canon=nome=>conhecidas.find(e=>chaveElemento(e)===chaveElemento(nome));
  const escritas=afinidadesEscritas(f);
  const tem=new Set(escritas.map(canon).filter(Boolean));
  const outros=escritas.filter(e=>!canon(e));
  const chip=e=>`<button type="button" class="elChip" data-el="${esc(e)}">${elSelo(e)}${esc(e)}</button>`;
  const opt=(v,t,sel)=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(t)}</option>`;
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">EDITAR ${esc(f.nome||'NINJA')}</h2><p class="trv" style="margin:0 0 14px">Só o mestre vê isso. A mudança sobe pra nuvem e aparece no aparelho do player.</p>
  <div class="campos">
    <div class="campo"><label for="meNome">Nome</label><input id="meNome" value="${esc(f.nome||'')}"></div>
    <div class="campo"><label for="meIdade">Idade</label><input id="meIdade" value="${esc(f.idade||'')}"></div>
    <div class="campo"><label for="meVila">Vila</label><input id="meVila" value="${esc(f.vila||'')}"></div>
    <div class="campo"><label for="meNv">Nível</label><input id="meNv" type="number" min="1" max="100" value="${f.nivel||1}"></div>
    <div class="campo"><label for="meCla">Clã</label><select id="meCla">${CLAS.map(c=>opt(c.id,c.n+(c.u?' (único)':''),f.cla)).join('')}</select></div>
    <div class="campo"><label for="meCls">Classe</label><select id="meCls">${CLS.map(c=>opt(c.id,c.n+' · '+c.f,f.cls)).join('')}</select></div>
    <div class="campo"><label for="mePat">Patente</label><select id="mePat">${['Estudante','Genin','Chunin','Jounin','ANBU','Kage','Nukenin'].map(p=>opt(p,p,f.patente)).join('')}</select></div>
    <div class="campo"><label for="meRomp">Rompimentos</label><input id="meRomp" type="number" min="0" max="20" value="${f.romp||0}"></div>
    ${f.cls==='tai'?`<div class="campo"><label for="meEt">Estilo de luta (Taijutsu)</label><select id="meEt"><option value="">Pela vila (${esc(estiloTaiDe(f).n)})</option>${Object.entries(ESTILO_TAI).map(([k,e])=>opt(k,e.vila+' · '+e.n,f.estiloTai||'')).join('')}</select></div>`:''}
    <div class="campo"><label for="meAs">Maestria da assinatura</label><select id="meAs">${['Iniciante','Intermediário','Avançado'].map((r,i)=>opt(String(i),r,String(f.assin||0))).join('')}</select></div>
    <div class="campo"><label for="mePk">Pontos de perk do mestre</label><input id="mePk" type="number" min="0" max="99" value="${+f.pkExtra||0}"></div>
  </div>
  <div class="campo" style="margin-top:10px"><label for="meMot">Motivo (vai pro registro de ganhos, opcional)</label><input id="meMot" placeholder="Ex.: venceu o chefe da missão"></div>
  <div class="campo"><label>Elementos</label><div class="elChips">${EL_BASE.map(chip).join('')}</div></div>
  <div class="campo" style="margin-top:10px"><label>Kekkei Genkai</label><div class="elChips">${EL_KG.map(chip).join('')}</div><details class="elMaisCh"${raros.some(e=>tem.has(e))?' open':''}><summary>Todos os outros elementos</summary><div class="elChips">${raros.map(chip).join('')}</div></details></div>
  <div class="campo" style="margin-top:10px"><label for="meElOutro">Outros elementos (separe com ·)</label><input id="meElOutro" value="${esc(outros.join(' · '))}" placeholder="Yin · Yang"></div>
  <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
  m.classList.add('meModal');
  const chips=$$('[data-el]',m);
  const pintaChips=()=>{
    const ficha={cla:$('#meCla',m).value};
    const fixos=new Set([...afinidadesGarantidas(ficha),chaveElemento(herancaElemental(ficha))]);
    for(const b of chips){
      const e=b.dataset.el;
      b.disabled=fixos.has(chaveElemento(e));
      b.title=b.disabled?'Garantido pelo clã':'';
      const on=b.disabled||tem.has(e);
      b.classList.toggle('on',on);
      b.setAttribute('aria-pressed',String(on));
    }
  };
  for(const b of chips)b.onclick=()=>{
    const e=b.dataset.el;
    if(tem.has(e))tem.delete(e);else tem.add(e);
    pintaChips();
  };
  $('#meCla',m).onchange=pintaChips;
  pintaChips();
  $('[data-ok]',m).onclick=()=>{
    const v=id=>$('#'+id,m).value;
    const clsAntes=f.cls;
    f.nome=v('meNome').trim()||f.nome;f.idade=v('meIdade').trim();f.vila=v('meVila').trim();
    f.nivel=Math.max(1,Math.min(100,Math.floor(+v('meNv')||1)));
    f.cla=v('meCla');f.cls=v('meCls');f.patente=v('mePat');
    f.romp=Math.max(0,Math.floor(+v('meRomp')||0));maeMao(f,'assin',+v('meAs')||0);if(f.cls==='tai'){const et=v('meEt');if(et)f.estiloTai=et;else delete f.estiloTai}f.pkExtra=Math.max(0,Math.min(99,Math.floor(+v('mePk')||0)));
    const els=[...tem,...v('meElOutro').split(/\s*[·,;]\s*/).map(x=>x.trim()).filter(Boolean)];
    f.afin=[...new Set(els)].join(' · ');
    const avisos=[];
    if(f.cls!==clsAntes){f.clsp={};if(f.trava)f.trava.clsp={};f.libera=true;avisos.push('os pontos da classe voltaram pro banco')}
    if(soma(f.livres)>livresTot(f)){f.libera=true;avisos.push('ficou ponto livre a mais: tire o excesso')}
    if(avisos.length)avisos.push('a redistribuição ficou liberada');
    window.__motivoGn=v('meMot').trim();window.__gnEd=true;
    salvar();m.remove();sfx('ok');rFicha();window.__gnEd=false;
    toast(avisos.length?'Ficha atualizada: '+avisos.join(', ')+'.':'Ficha atualizada');
  };
};

/* aparelho guardado do mestre: o modo mestre volta sozinho quando a página recarrega (a não ser que ele tenha desligado) */
(()=>{let off=false;try{off=!!localStorage.getItem('konfusao.mestreOff')}catch(e){}
  if(chaveMestre()&&!off&&!window.__porta)entraMestre(true);})();
