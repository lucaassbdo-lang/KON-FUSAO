/* ---------- BRASÕES DE CLÃ E SÍMBOLOS DE VILA ----------
   Os desenhos vêm de brasoes-dados.js (recortados das folhas do Lucas). Dois ajudantes servem o site todo:
   brasaoCla(id,cls)      brasão com as cores dele e um contorno claro em volta: lê em papel e em fundo escuro
   simboloVila(nome,cls)  uma tinta só, a cor do texto onde ele está (aceita 'Konoha', 'Konohagakure' ou '木')
   Quem não tem desenho devolve '' e quem chama mostra o que já mostrava. */
const BS_VILA={konoha:'konoha',suna:'suna',kiri:'kiri',kumo:'kumo',iwa:'iwa',ame:'ame',oto:'oto',taki:'taki',kusa:'kusa',yu:'yu',yuga:'yu',yuki:'yuki',yuri:'yuki',hoshi:'hoshi',kemuri:'kemuri',getsu:'getsu',tsuki:'getsu',takumi:'takumi',
  木:'konoha',砂:'suna',霧:'kiri',雲:'kumo',岩:'iwa',雨:'ame',音:'oto',滝:'taki',草:'kusa',湯:'yu',雪:'yuki',星:'hoshi',煙:'kemuri',月:'getsu',匠:'takumi'};
/* layout antigo (layouts.js): sem brasão, cada tela volta pro kanji */
const bsOff=()=>typeof cfg!=='undefined'&&!!cfg.antigo?.brasoes;
const bsVilaId=n=>{if(bsOff())return '';const s=semAcento(String(n||'')).trim().replace(/gakure.*$/,'');return Object.hasOwn(BS_VILA,s)?BS_VILA[s]:''};
/* o sprite entra na página uma vez só, na primeira vez que alguém pede um símbolo */
const bsSimbolos=D=>{const cor={t:'var(--bs-tinta,#17130f)',p:'var(--bs-papel,#fffdf6)'},d=x=>x.replace('|','');
  return `<svg width="0" height="0">${Object.entries(D).filter(([,L])=>Array.isArray(L)).map(([k,L])=>{const vila=k.startsWith('v-');
    return `<symbol id="bs-${k}" viewBox="${vila?'0 0 600 600':'-14 -14 628 628'}">${vila?'':`<path class="bsB" d="${L.map(l=>l[1].split('|')[0]).join('')}"/>`}${L.map(([c,t])=>`<path fill="${vila?'currentColor':cor[c]||c}" d="${d(t)}"/>`).join('')}</symbol>`}).join('')}</svg>`};
/* no site publicado os desenhos de clã chegam depois, num arquivo à parte (minificar.mjs põe o endereço em BRASOES._url) */
function bsPede(n=1){
  window.__bsCla=D=>{window.__bsCla=null;document.getElementById('bsSprite')?.insertAdjacentHTML('beforeend',bsSimbolos(D))};
  const s=document.createElement('script');s.async=true;s.src=BRASOES._url+(n>1?'?t='+n:'');s.onerror=()=>{s.remove();if(n<5)setTimeout(bsPede,1500*n,n+1)};document.head.append(s);
}
function bsSprite(){
  if(document.getElementById('bsSprite'))return;
  const s=document.createElement('div');s.id='bsSprite';s.setAttribute('aria-hidden','true');
  s.innerHTML=bsSimbolos(BRASOES);
  document.body.append(s);if(BRASOES._url)bsPede();
}
const bsUsa=(k,cls,rot)=>{bsSprite();return `<svg class="bs${cls?' '+esc(cls):''}" viewBox="0 0 100 100" ${rot?`role="img" aria-label="${esc(rot)}"`:'aria-hidden="true"'} focusable="false"><use href="#bs-${k}"/></svg>`};
function brasaoCla(id,cls='',rot=''){return !bsOff()&&typeof id==='string'&&!id.startsWith('v-')&&id[0]!=='_'&&Object.hasOwn(BRASOES,id)?bsUsa(id,'bsCla '+cls,rot):''}
function simboloVila(nome,cls='',rot=''){const v=bsVilaId(nome);return v?bsUsa('v-'+v,'bsVila '+cls,rot):''}
/* traço solto, pra desenho que vira imagem (retrato padrão, cartão): lá dentro o sprite não alcança */
function bsVilaTraco(nome,x,y,t,cor){const v=bsVilaId(nome);return v?`<g transform="translate(${x} ${y}) scale(${t/600})" fill="${cor}"><path d="${BRASOES['v-'+v][0][1].replace('|','')}"/></g>`:''}

/* ---------- onde aparecem ---------- */
/* troca o miolo de um elemento que hoje mostra só um kanji */
const bsTroca=(el,svg)=>{if(el&&svg){el.innerHTML=svg;el.classList.add('comBs')}};
const bsMiolo=(html,re,svg)=>svg?html.replace(re,(m,a,b)=>a.replace(/<(\w+)([^<>]*)>$/,(t,n,at)=>/ class="/.test(at)?`<${n}${at.replace(' class="',' class="comBs ')}>`:`<${n} class="comBs"${at}>`)+svg+b):html;

/* bandana do retrato, do retrato padrão e da ficha */
{const b=vzBandaSVG;vzBandaSVG=function(e,k){const s=b.apply(this,arguments),t=s&&bsVilaTraco(k,141,20,48,'#23282e');return t?s.replace(/<text[^>]*>[^<]*<\/text>/,()=>t):s}}
{const b=retratoPadrao,C=new Map();retratoPadrao=function(f){const u=b.apply(this,arguments),v=bsVilaId(f.vila);if(!v)return u;const k=v+u;if(C.has(k))return C.get(k);
  const t=bsVilaTraco(v,137,94,26,'#1a1a1a'),i=u.indexOf(',')+1,n=u.slice(0,i)+encodeURIComponent(decodeURIComponent(u.slice(i)).replace(/<text x="150" y="115"[^>]*>[^<]*<\/text>/,()=>t));C.set(k,n);return n}}
function bsFicha(f){
  const cab=$('#fichaCab');if(!cab||!f)return;const v=()=>simboloVila(f.vila);
  bsTroca($('.f6Metal>b',cab),v());bsTroca($('.f6Vk',cab),v());bsTroca($('.fcVilaKj',cab),v());
  const sub=$('.sub2',cab),br=brasaoCla(f.cla,'bsSub');if(sub&&br&&!$('.bsSub',sub)){sub.innerHTML=`<span>${sub.innerHTML}</span>`;sub.insertAdjacentHTML('afterbegin',br);sub.classList.add('comBsSub')}
  if(aba==='status'){const c=$$('#fichaCorpo .f6CKj');if(c.length===2)bsTroca(c[1],brasaoCla(f.cla))}
}
{const b=rFicha;rFicha=function(){const r=b.apply(this,arguments);bsFicha(fichas.find(x=>x.id===fAtual));return r}}

/* mural: brasão no pé da foto, vila na tarja e na marca d'água (se o player não escolheu kanji) */
{const b=cartazHTML;cartazHTML=function(f){let h=b.apply(this,arguments);const v=simboloVila(f.vila),c=brasaoCla(f.cla,'bsMural');
  h=bsMiolo(h,/(<span class="m7Tarja"[^>]*><b>[^<]*<\/b><i>)[^<]*(<\/i>)/,v);
  if(!vzEst(f).kanji)h=bsMiolo(h,/(<span class="m7Vk"[^>]*>)[^<]*(<\/span>)/,v);
  return c?h.replace(/(<span class="mfNv">.*?)(<\/span>)/,(m,a,z)=>a+c+z):h}}

/* clãs: Guia, compêndio antigo, criação e ficha */
{const b=g6Cla;g6Cla=function(c){return bsMiolo(b.apply(this,arguments),/(<summary><i aria-hidden="true">)[^<]*(<\/i>)/,brasaoCla(c.id))}}
{const b=cartaClaCriacao;cartaClaCriacao=function(c){return bsMiolo(b.apply(this,arguments),/(<i class="cl6Fx"[^>]*>)[^<]*(<\/i>)/,brasaoCla(c.id))}}
{const b=cartaCla2;cartaCla2=function(c){return bsMiolo(b.apply(this,arguments),/(<i class="kj"[^>]*>)[^<]*(<\/i>)/,brasaoCla(c.id))}}
{const b=detalheCla;detalheCla=function(id){const r=b.apply(this,arguments);bsTroca($$('.dCls header .kj').at(-1),brasaoCla(id));return r}}
{const b=kitFichaHTML;kitFichaHTML=function(f){return bsMiolo(b.apply(this,arguments),/(<div class="kfM kf-l"><header><i class="kfK"[^>]*>)[^<]*(<\/i>)/,brasaoCla(f.cla))}}
/* linhagem: brasão no título, e no selo da trilha que é a herança do próprio clã */
/* o olho do Byakugan, como na referência do Lucas: disco lilás e três arcos no centro */
const OLHO_BYAKUGAN='<svg class="bsOlho" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="gByk"><stop offset="0" stop-color="#f7f4ff"/><stop offset="1" stop-color="#cfc6ea"/></radialGradient></defs><circle cx="50" cy="50" r="45" fill="url(#gByk)" stroke="#120e18" stroke-width="6"/><g fill="none" stroke="#120e18" stroke-width="3" stroke-linecap="round"><path d="M52 38a12.500 12.500 0 0 1 8 21"/><path d="M44 39a12.500 12.500 0 0 0-6 12"/><path d="M40 57a12.500 12.500 0 0 0 9 5.500"/></g></svg>';
const BS_TRILHA={sharingan:'uchiha',byakugan:'hyuuga',ketsuryugan:'chinoike',ossos:'kaguya',senju:'senju',hiraishin:'namikaze',kikai:'aburame',ninken:'inuzuka',sombra:'nara',baika:'akimichi',mente:'yamanaka',tubarao:'hoshigaki',sarutobi:'sarutobi',hyoton:'yuki',fuin:'uzumaki',jiton:'kazekage'};
{const b=painelLinhagem.html;painelLinhagem.html=function(f){const h=b.apply(this,arguments),c=brasaoCla(f.cla,'bsLinhagem');if(!c)return h;
  return h.replace('<h2>',m=>m+c).replace(/data-trilha="(\w+)"[\s\S]*?<b>[^<]*<\/b><\/div>/g,(m,t)=>BS_TRILHA[t]===f.cla?m.replace(/<b>[^<]*<\/b><\/div>$/,()=>`<b class="comBs">${t==='byakugan'?OLHO_BYAKUGAN:brasaoCla(f.cla)}</b></div>`):m)}}

/* mapas: marcador das vilas, abas, painel e o letreiro do mergulho */
{const b=mapaExtra;mapaExtra=function(ctl){const r=b.apply(this,arguments),{B,P}=ctl;
  $$('.mpVila',P).forEach(x=>bsTroca($('i',x),simboloVila(PAIS_INFO[x.dataset.vila]?.v)));
  $$('#mpAbas [data-mp]').forEach(x=>{const s=!$('.bs',x)&&simboloVila(x.dataset.mp,'bsAba');if(s){x.insertAdjacentHTML('afterbegin',s);x.classList.add('comBsAba')}});
  const pinta=()=>{const p=$('.mpPais',B);if(!p)return;
    if(p.classList.contains('mpLocalInfo')){const i=$('header>i:not(.comBs)',p);if(i)bsTroca(i,simboloVila(mapaAt))}
    else{const i=$('.vk:not(.comBs)',p);if(i)bsTroca(i,simboloVila(PAIS_INFO[paisSel]?.v))}};
  pinta();const p=$('.mpPais',B);if(p)new MutationObserver(pinta).observe(p,{childList:true});
  return r}}
{const b=cartaoVila;cartaoVila=function(V,k){const r=b.apply(this,arguments),c=$('.mpCartao:last-child',V);if(c)c.insertAdjacentHTML('afterbegin',simboloVila(k));return r}}

/* jornal: o selo da Folha no lema */
{const b=rJornal;rJornal=function(){const r=b.apply(this,arguments),l=$('#jornal .j7Lema');if(l&&!$('.bs',l))l.insertAdjacentHTML('afterbegin',simboloVila('konoha'));return r}}
/* menu: a vila no canto da foto */
{const b=typeof rTituloExtra==='function'?rTituloExtra:null;if(b)rTituloExtra=function(){const r=b.apply(this,arguments);const i=$('.t5Vk:not(.comBs)');if(i)bsTroca(i,simboloVila(i.textContent));return r}}
