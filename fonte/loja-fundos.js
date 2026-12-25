/* ===== OS FUNDOS DA LOJA =====
   A porta só aparece pra ficha que o velho deixou entrar (regra em loja-estoque.js, conferida no servidor).
   Aqui: a cena da porta abrindo, as encomendas e os recados do velho. */
const FUNDOS_ABAS={mao:{kj:'闇',n:'À mão'},enc:{kj:'探',n:'Sob encomenda'},ped:{kj:'控',n:'Teus pedidos'}};
const FUNDOS_CAT={mao:'Isso aqui não tem etiqueta. Se perguntarem, tu achou no chão.',enc:'Essas eu não tenho. Mas sei pra quem perguntar.',ped:'Tá tudo anotado. Depois a gente queima o papel.'};
const FUNDOS_PISTA='Tem coisa que eu não deixo na vitrine. Se tiver paciência, posso mandar perguntar por aí.';
const fundosVisto=k=>!!segLidos()['f-'+k];
function fundosVai(lado){
  const R=l2R();if(!R)return;const fu=l2Fu();
  if(lado==='fundos'){if(!fu)return;l2.lado='fundos';l2.tipo='';l2.cat=fu.peds.some(n=>n.st==='chegou')?'ped':fu.itens.length?'mao':'enc';l2.pag=0;l2.conf=0;l2.levou='';l2.id=l2Celular()?'':(l2G()[0]?.id||'')}
  else l2Frente('arma');
  sfx('corte');l2Pinta();$('#l2Abas button.on',R)?.focus({preventScroll:true});
  if(lado==='fundos'&&fundosRecado())return;
  l2Fala(lado==='fundos'?FUNDOS_CAT[l2.cat]:'Pronto. Aqui na frente eu sou só um velho que vende kunai.','fala');
}
/* encomenda que mudou desde a última vez que a pessoa olhou */
const fundosNovas=fu=>(fu?.peds||[]).filter(n=>n.st!=='perguntando'&&n.st!=='entregue'&&!fundosVisto(n.id+'-'+n.st));
function fundosRecado(){
  const n=fundosNovas(l2Fu())[0];if(!n)return false;segAcha('f-'+n.id+'-'+n.st);
  l2Fala(`Sobre ${n.n}. ${n.fala}`,n.st==='chegou'?'feliz':'seco');return true;
}
/* ao abrir a loja: primeiro a cena da porta, depois recado, senão a saudação de sempre */
function fundosChega(){
  const f=l2F();if(!f||!l2Fu()||ehMestre())return false;
  if(!fundosVisto(f.id)){fundosCena();return true}
  return fundosRecado();
}
/* a nuvem trouxe novidade com o site aberto */
function fundosAvisa(){
  if(ehMestre())return;const f=l2F();
  if(l2R()){if(f&&l2Fu()&&!fundosVisto(f.id)&&!l2R().classList.contains('abre')&&!lojaIndo)fundosCena();return}
  for(const x of fichasDaLoja()){const n=fundosNovas(lojaFundos(x.id))[0];if(n&&!fundosVisto('t'+n.id+n.st)){segAcha('f-t'+n.id+n.st);toast('O velho da loja mandou recado pra '+l2Nome(x)+'.');return}}
}
/* ---------- encomenda ---------- */
async function fundosEncomenda(f,it){
  const r=await lojaManda({k:'encomenda',ficha:f.id,item:it.id},f);if(!l2R())return;
  if(r?.ok){sfx('ok');l2.cat='ped';l2.id='';l2.pag=0;l2Pinta();$('#l2Abas button.on')?.focus({preventScroll:true});l2Fala(LOJA_ENC_FALA.perguntando,'fala');return}
  l2Pinta();l2Fala(r?.semNuvem?'Sem linha hoje. Coisa dessas eu não anoto em qualquer lugar. Volta depois.':'Assim não dá. Confere e a gente conversa.','seco');
}
async function fundosRetira(id,b){
  const f=l2F(),n=l2Fu()?.peds.find(x=>x.id===id);if(!f||!n||lojaIndo)return;
  if(!b.dataset.ok){b.dataset.ok=1;b.textContent=`Confirmar, −${lojaRyo(n.resto)}`;l2Fala(`Faltam ${lojaRyo(n.resto)} pra essa ser tua.`,'fala');return}
  b.disabled=true;const r=await lojaManda({k:'encomenda',ficha:f.id,enc:id},f);if(!l2R())return;
  if(r?.ok){sfx('gongo');toast(`${n.n} na bolsa de ${f.nome}.`);if(atual==='ficha'&&fAtual===f.id)rFicha()}
  l2Pinta();l2Fala(r?.ok?l2Txt(l2Fu()?.enc.find(i=>i.id===n.item)?.falaCompra)||LOJA_ENC_FALA.entregue:'Hoje não. Resolve isso e volta.',r?.ok?'feliz':'seco');
}
const FUNDOS_KJ={perguntando:'探',pista:'糸',missao:'命',chegou:'着',entregue:'済',recusou:'無'};
function fundosPedidos(fu,f){
  if(!fu.peds.length)return '<p class="l2Vazio">Nada anotado. Escolhe uma peça em Sob encomenda e eu mando perguntar.</p>';
  const ord=n=>['chegou','missao','pista','perguntando','recusou','entregue'].indexOf(n.st);
  return `<ul class="l2Peds">${[...fu.peds].sort((a,b)=>ord(a)-ord(b)).map(n=>{const it=fu.enc.find(i=>i.id===n.item)||{id:n.item,cat:'arma',n:n.n},falta=n.resto-(+f?.ryo||0);
    return `<li class="st-${n.st}"><img src="${esc(lojaArte(it))}" alt="" loading="lazy"><div><h3>${esc(n.n)}</h3><p>${esc(n.fala)}</p>${n.pista?`<p class="l2Pista">${esc(n.pista)}</p>`:''}
      <small>${n.st==='entregue'?'pago':n.st==='recusou'?`sinal de ${lojaRyo(n.sinal)} devolvido`:`sinal pago: ${lojaRyo(n.sinal)}, resta ${lojaRyo(n.resto)}`}${['perguntando','pista'].includes(n.st)?` · ${n.falta?`resposta em ${n.falta} ${n.falta===1?'dia':'dias'}`:'o prazo já venceu'}`:''}</small>
      ${n.st==='chegou'?`<button type="button" class="pri" data-l2ret="${esc(n.id)}" ${falta>0?'disabled':''}>${falta>0?`Faltam ${lojaRyo(falta)}`:`Pagar ${lojaRyo(n.resto)} e levar`}</button>`:''}</div><b class="l2Est8"><i aria-hidden="true">${FUNDOS_KJ[n.st]||'探'}</i>${LOJA_ENC_ST[n.st]||''}</b></li>`}).join('')}</ul>`;
}
/* ---------- a cena: a luz cai, o velho fala baixo, o pano abre ---------- */
const FUNDOS_SVG=`<svg viewBox="0 0 520 640" aria-hidden="true">
  <defs><radialGradient id="fdL" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#e0672a"/><stop offset=".45" stop-color="#8a2618"/><stop offset="1" stop-color="#1c0c10"/></radialGradient></defs>
  <g stroke="#130b0e" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
  <path fill="url(#fdL)" d="M62 70h396v548H62z"/>
  <path fill="#3b1a16" d="M62 618l120-120h156l120 120z"/><path fill="none" stroke-width="4" d="M222 498l-62 120M260 498v120M298 498l62 120"/>
  <path fill="#5a2219" d="M62 70l120 78v350L62 618z"/><path fill="#4a1b16" d="M458 70l-120 78v350l120 120z"/>
  <path fill="#7a2c1b" d="M182 148h156v350H182z"/>
  <g fill="none" stroke-width="5"><path d="M182 250h156M182 340h156"/></g>
  <g fill="#1a1013" stroke-width="3"><path d="M196 236l96-10 34 2-32 10-98 6zM204 322l70-8 52 6-52 4-70 6zM196 420l122-6v10l-122 6z"/></g>
  <g class="fdLamp"><path fill="none" stroke-width="5" d="M260 74v58"/><path fill="#ffb14a" d="M226 142q34-18 68 0 14 42 0 84-34 18-68 0-14-42 0-84z"/><path fill="#2a1410" d="M232 130h56v12h-56zM234 226h52v12h-52z"/><path fill="none" stroke="#c95a1f" stroke-width="3" d="M221 166q39 12 78 0M221 202q39 12 78 0"/><text x="260" y="200" text-anchor="middle" font-size="46" fill="#7d1c10" stroke="none" style="font-family:var(--brush)">裏</text></g>
  <g class="fdGato" fill="#130b0e" stroke="none"><path d="M300 606q-6-52 22-66l-4-26 18 14q12-4 22 0l18-14-2 28q16 12 10 32-4 12-14 16 10 10 8 16z"/><g fill="#ffd45e"><ellipse cx="336" cy="548" rx="5" ry="6"/><ellipse cx="358" cy="548" rx="5" ry="6"/></g></g>
  <path fill="#4a2a1a" d="M26 40h42v584H26zM452 40h42v584h-42z"/><path fill="#5d3622" d="M8 22h504v52H8z"/><path fill="none" stroke-width="3" stroke="#2a160e" d="M30 40h210M280 56h190M46 120v180M474 260v220"/></g></svg>`;
const FUNDOS_PANO=i=>`<svg viewBox="0 0 100 420" preserveAspectRatio="none"><path fill="${i%2?'#2a3560':'#303d6c'}" stroke="#130b0e" stroke-width="5" vector-effect="non-scaling-stroke" d="M2 2h96l-2 404q-20 12-46 6-26-6-46 4z"/><path fill="none" stroke="#1b2344" stroke-width="3" vector-effect="non-scaling-stroke" d="M30 10l-4 388M68 10l5 390"/></svg>`;
function fundosCena(){
  const R=l2R(),f=l2F();if(!R||$('.l2Breu',R)||!l2Fu())return;if(!ehMestre())segAcha('f-'+f.id);
  const anda=comEfeitos(),B=document.createElement('div');B.className='l2Breu'+(anda?'':' pronto');
  B.innerHTML=`<div class="l2Porta">${FUNDOS_SVG}<div class="l2Noren" aria-hidden="true">${[0,1,2,3].map(i=>`<i>${FUNDOS_PANO(i)}</i>`).join('')}</div></div><div class="l2Conv"><button type="button" class="pri" data-e="1">Entrar</button><button type="button" data-e="0">Depois</button></div>`;
  l2.id='';l2.conf=0;l2Pinta();R.append(B);R.classList.add('noBreu');
  const T=[],em=(ms,g)=>T.push(setTimeout(()=>B.isConnected&&g(),anda?ms:0));
  const pronto=()=>{T.forEach(clearTimeout);B.classList.add('apaga','abre','pronto');$('[data-e="1"]',B)?.focus({preventScroll:true})};
  const sai=entra=>{T.forEach(clearTimeout);removeEventListener('keydown',tecla,true);R.classList.remove('noBreu');B.classList.add('vai');setTimeout(()=>B.remove(),anda?380:0);
    if(entra)fundosVai('fundos');else{l2Pinta();l2Fala('Sem pressa. A porta não sai do lugar. Eu também não.','fala');$('[data-l2lado]',R)?.focus({preventScroll:true})}};
  const tecla=e=>{if(!B.isConnected)return removeEventListener('keydown',tecla,true);
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();B.classList.contains('pronto')?sai(false):pronto()}
    else if(e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();const A=$$('[data-e]',B);A[document.activeElement===A[0]?1:0].focus()}};
  addEventListener('keydown',tecla,true);
  B.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-e]');if(b&&B.classList.contains('pronto'))return sai(b.dataset.e==='1');if(!B.classList.contains('pronto'))pronto()});
  em(30,()=>{B.classList.add('apaga');sfx('corte');l2Fala(`Espera, ${l2Nome(f)||'ninja'}. Fecha a porta aí atrás.`,'seco')});
  em(2100,()=>l2Fala(FUNDOS_PISTA,'fala'));
  em(3000,()=>{B.classList.add('abre');sfx('gongo')});
  em(4600,pronto);
}
