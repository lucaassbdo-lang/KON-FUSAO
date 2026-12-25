/* ===================== mundo v7 =====================
   Mapa, mural de ninjas, rede, conta, login, configurações, créditos, treino e dado no nível da ficha nova.
   Só desenho e atalhos: nenhuma regra de jogo mora aqui. */

/* ---------- MAPA: pergaminho de campanha ---------- */
const m7ChavePins=id=>({mundo:'mundo2',konoha:'konoha2',suna:'suna2'})[id]||id;
/* onde a mesa está: o ponto do tipo "mesa" num dos mapas que aparecem hoje */
function m7Mesa(){for(const [id,nome] of MAPAS){const p=(MAPA.pins?.[m7ChavePins(id)]||[]).find(q=>q.t==='mesa');if(p)return {p,id,nome}}return null}
function m7IrMesa(){
  const o=m7Mesa();if(!o)return;
  if(mapaAt!==o.id||localSel||paisSel){mapaAt=o.id;mapaZ={s:1,x:0,y:0};pinModo=false;localSel=null;paisSel=null;rMapa()}
  const P=mpCtl?.P;if(!P)return;
  P.classList.add('voa');mpCtl.foca(Number(o.p.x),Number(o.p.y),2);toca('aba');setTimeout(()=>P.classList.remove('voa'),1100);
}
/* painel do mundo sem país escolhido: a lista inteira, pra ninguém depender de acertar o toque */
function m7PaisesHTML(){
  const G=['fogo','vento','terra','raio','agua'],L=MUNDO_REG.filter(r=>PAIS_INFO[r.id]),nota=id=>MAPA.notas?.[id]?'<em title="Tem nota da mesa">記</em>':'';
  const bt=r=>{const i=PAIS_INFO[r.id];return `<button type="button" class="m7Pais" data-mpl="${esc(r.id)}" style="--c:${i.cor}"><i aria-hidden="true">${i.kj}</i><span><b>${esc(i.n)}</b><small>${esc(i.v)}</small></span>${nota(r.id)}</button>`};
  return `<div class="mpPaisVazio"><b>O mundo ninja</b>Toque num país no mapa ou na lista.</div>
    <section class="m7Paises"><h3>Cinco grandes</h3>${G.map(id=>L.find(r=>r.id===id)).filter(Boolean).map(bt).join('')}</section>
    <section class="m7Paises peq"><h3>Países menores</h3>${L.filter(r=>!G.includes(r.id)).map(bt).join('')}</section>`;
}
{const mE=mapaExtra;mapaExtra=function(ctl){
  mE.apply(this,arguments);
  const {B,V}=ctl,barra=$('.mpBarra',B),mundo=mapaAt==='mundo',M=ehMestre();
  /* o mapa entra num rolo: varas, papel e os botões de zoom em cima dele */
  const R=document.createElement('div');R.className='m7Rolo '+(mundo?'mundo':'vila');V.before(R);R.append(V);
  const z=document.createElement('div');z.className='m7Zoom';z.setAttribute('role','group');z.setAttribute('aria-label','Zoom do mapa');
  z.append($('#mpMais',barra),$('#mpMenos',barra),$('#mpCentro',barra));$('#mpCentro',z).textContent='全';$('#mpCentro',z).setAttribute('aria-label','Ver o mapa inteiro');$('#mpCentro',z).title='Ver o mapa inteiro';
  const pe=document.createElement('div');pe.className='m7RoloPe';pe.append(z);{const c=$('.mpCamadas',barra);if(c)pe.append(c)}pe.append($('.mpLeg',barra));R.append(pe);
  /* ferramentas do mestre juntas e marcadas */
  if(M){const g=document.createElement('div');g.className='m7Mestre';g.setAttribute('role','group');g.setAttribute('aria-label','Só do mestre');g.innerHTML='<small>Mestre</small>';
    for(const e of [$('#mpPin',barra),$('#mpHoraSel',barra)])if(e)g.append(e);barra.append(g)}
  const o=m7Mesa();
  if(o){const b=document.createElement('button');b.type='button';b.className='m7Aqui';b.innerHTML=`<i aria-hidden="true">忍</i><span><small>Vocês estão aqui</small><b>${esc(o.p.n||o.nome)}</b></span>`;b.title='Mostrar no mapa';b.onclick=m7IrMesa;
    const s=$('#mpSobe',barra);s?s.after(b):barra.prepend(b)}
  /* o rolo mudou a largura do mapa: refaz a posição guardada */
  ctl.aplica();
}}

/* ---------- MURAL: registro de cada ninja com a customização dele ---------- */
cartazHTML=function(f,i){
  const e=vzEst(f),c=CLA(f.cla),cl=CLSF(f.cls),vp=vilaInfoF(f.vila),les=(f.lesoes||[]).length,rep=typeof repNivel==='function'?repNivel(f)[1]:'',tit=vzTitulo(f);
  return `<button type="button" class="mfCartaz m7Reg${f.morto?' morto':''}" data-mf="${esc(f.id)}" style="${e.cor?`--c:${e.cor};`:''}--i:${Number(i)||0}">
    <span class="m7Tarja" aria-hidden="true"><b>忍者登録票</b><i>${esc(vp?.vk||'忍')}</i></span>
    <span class="m7Vk" aria-hidden="true">${esc(e.kanji||vp?.vk||'忍')}</span>
    <span class="mfRet${e.moldura?' comMold':''}" data-pat="${PAT_K(f)}"><img src="${esc(retratoDe(f,'menu'))}" alt="" loading="lazy" style="${retEnq(f,'menu')?vzFoto(e):''}">${vzCamadas(f)}</span>
    <span class="mfNv"><small>Nível</small><b>${Number(f.nivel)||1}</b></span>
    <span class="mfNome">${esc(f.nome||'Sem nome')}</span>
    ${tit?`<span class="m7Tit">${esc(tit)}</span>`:''}
    <span class="mfSub">${esc(c?.n||'?')} · ${esc(cl?.n||'?')}<br>${esc(f.vila||'?')} · ${esc(f.patente||tierDe(f.nivel||1)[2])}</span>
    <span class="mfRodape">${rep?`<em>${esc(rep)}</em>`:''}${les?`<em class="mfLes" title="${les} ${les>1?'lesões':'lesão'}">傷 ${les}</em>`:''}${f.morto?'<em class="m7Caido">caído</em>':''}</span></button>`;
};

/* ---------- REDE: letreiro próprio de cada site ---------- */
const M7_SITE={zap:['話','Falcão que leva, falcão que traz.'],insta:['写','Álbum de fotos da vila.'],corvo:['鴉','O recado curto voa mais longe.']};
function m7Letreiro(id){
  const A=$('#rdApp'),S=REDE_SITES.find(s=>s.id===id);if(!A||!S||$('.m7Site',A))return;
  const n=id==='zap'?(REDE.grupos||[]).length:(REDE.posts||[]).filter(p=>(p.site||'insta')===id).length;
  const u=id==='zap'?(n===1?'time':'times'):id==='insta'?(n===1?'publicação':'publicações'):(n===1?'corvo da mesa':'corvos da mesa');
  A.insertAdjacentHTML('afterbegin',`<header class="m7Site"><i aria-hidden="true">${M7_SITE[id][0]}</i><div><b>${esc(siteNome(S,REDE.cfg||{insta:'Shinogram',zap:'Konohazap'}))}</b><span>${M7_SITE[id][1]}</span></div><small>${n} ${u}</small></header>`);
}
{const a=redeInsta;redeInsta=function(){const r=a.apply(this,arguments);m7Letreiro('insta');return r}}
{const a=redeCorvo;redeCorvo=function(){const r=a.apply(this,arguments);m7Letreiro('corvo');return r}}
{const a=redeZap;redeZap=function(){const r=a.apply(this,arguments);m7Letreiro('zap');const L=$('#rdApp .rdMsgs');if(L)L.scrollTop=L.scrollHeight;return r}}
/* aba aberta sempre à vista, mesmo com muitas abas no celular */
{const a=redePinta;redePinta=function(){const r=a.apply(this,arguments),T=$('#rede .kAbas'),b=$('.kAba.on',T||document);if(T&&b)T.scrollLeft=b.offsetLeft-T.offsetLeft-(T.clientWidth-b.offsetWidth)/2;return r}}
/* início do navegador: as últimas publicações da mesa, com atalho pro site */
function m7UltimasHTML(nomes){
  const L=[...(REDE.posts||[])].sort((a,b)=>b.em-a.em).slice(0,4);if(!L.length)return '';
  return `<section class="m7Ult"><h3>Agora na rede</h3>${L.map(p=>{const id=p.site==='boato'?'boatos':p.site==='corvo'?'corvo':'insta',s=REDE_SITES.find(x=>x.id===id),anon=p.site==='boato';
    return `<button type="button" data-kvai="${id}" style="--c:${s.c}"><i aria-hidden="true">${s.kj}</i><span><b>${anon?'Boato':esc(redeConta(p.de).nome)}</b><small>${esc((p.txt||'Mandou uma foto').slice(0,90))}</small></span><time>${esc(redeQuando(p.em))}</time></button>`}).join('')}</section>`;
}

/* ---------- LOGIN: portão da vila ---------- */
function m7Portao(){
  const telha=(x,y,w,n)=>Array.from({length:n},(_,i)=>`<path d="M${x+i*w/n} ${y}v13a${w/n/2} 5 0 0 0 ${w/n} 0v-13z"/>`).join('');
  return `<svg class="m7Portao" viewBox="0 0 420 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="m7Ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc6e4"/><stop offset="1" stop-color="#f6e6c0"/></linearGradient></defs>
    <path fill="url(#m7Ceu)" d="M0 0h420v200H0z"/><circle cx="318" cy="52" r="20" fill="#fff6d8"/>
    <path d="M-10 122q50-46 104-20 40-44 96-14 60-38 112-2 66-30 130 34v90H-10z" fill="#7fae72"/><path d="M-10 146q70-34 140-10 90-30 160 2 80-26 140 14v60H-10z" fill="#3f7f4b"/>
    <path d="M182 200l16-58h24l16 58z" fill="#e6cf9c"/>
    <path d="M0 110h70v90H0zM350 110h70v90h-70z" fill="#d9c79c"/><path d="M0 106h70v9H0zM350 106h70v9h-70z" fill="#4f6b57"/>
    <path d="M94 88l52 12v100H94zM326 88l-52 12v100h52z" fill="#3f7a5c"/><path d="M100 98l40 9v93M320 98l-40 9v93M100 146l40 3M320 146l-40 3" fill="none" stroke="#24493a" stroke-width="3"/>
    <g fill="#fff4df" font-family="'Yuji Syuku',serif" font-size="34" text-anchor="middle"><text x="120" y="140">あ</text><text x="300" y="140">ん</text></g>
    <path d="M70 60h24v140H70zM326 60h24v140h-24z" fill="#a63a24"/><path d="M70 60h7v140h-7zM326 60h7v140h-7z" fill="#c95a3c"/><path d="M66 186h32v14H66zM322 186h32v14h-32z" fill="#3a2a20"/>
    <path d="M60 66h300v16H60z" fill="#8a2c1b"/><path d="M60 66h300v4H60z" fill="#d06a48"/>
    <path d="M30 40Q210 26 390 40l-16 20H46z" fill="#2f5a48"/><g fill="#3f7560">${telha(46,42,328,22)}</g><path d="M24 36Q210 18 396 36l-4 8Q210 28 28 44z" fill="#22382f"/>
  </svg>`;
}

/* ---------- CONFIGURAÇÕES: a seção que está na tela fica marcada ---------- */
{const C=$('#config'),N=$('.cf6Nav',C),K=$('.cf6Corpo',C);
  if(C&&N&&K){const RE=[/^(Som|Música)/,/^(Tela|Movimento|Aparência|Visual|Cores|Paleta|Letra)/,/^(Mestre|Espaço|Backup|Onde)/,/^Ajuda/];let raf=0;
    const marcaSec=()=>{raf=0;const topo=C.getBoundingClientRect().top+140,fim=C.scrollTop+C.clientHeight>=C.scrollHeight-8;let at=0;
      for(const b of $$('.bloco',K)){if(!b.getClientRects().length)continue;const h=$('h2',b)?.textContent.trim()||'',k=RE.findIndex(r=>r.test(h));if(k>=0&&(b.getBoundingClientRect().top<=topo))at=k}
      if(fim&&C.scrollTop>40){const u=$$('.bloco',K).filter(b=>b.getClientRects().length).at(-1),k=RE.findIndex(r=>r.test($('h2',u)?.textContent.trim()||''));if(k>=0)at=k}
      $$('button',N).forEach((b,i)=>i===at?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))};
    C.addEventListener('scroll',()=>{raf||=requestAnimationFrame(marcaSec)},{passive:true});marcaSec()}}

/* ---------- TREINO: o foco vira placa pra tocar; o seletor continua valendo por baixo ---------- */
{const aT=abreTreino;abreTreino=function(){
  const antes=new Set($$('.modal')),r=aT.apply(this,arguments),m=$$('.modal').find(x=>!antes.has(x)&&$('#trAlvoBox',x));if(!m)return r;
  m.classList.add('m7Treino');
  const placas=()=>{const s=$('#trAlvo',m);if(!s||s.tagName!=='SELECT'||$('.m7Placas',m))return;
    const g=document.createElement('div');g.className='m7Placas';g.setAttribute('role','group');g.setAttribute('aria-label','Foco do treino');
    g.innerHTML=[...s.options].map((o,i)=>{const [,n,b]=/^(.*?)(?: \((\+\d+)\))?$/.exec(o.textContent)||[0,o.textContent];return `<button type="button" data-m7p="${i}" aria-pressed="${i===s.selectedIndex}"><b>${esc(n)}</b>${b?`<span>${esc(b)}</span>`:''}</button>`}).join('');
    s.hidden=true;s.after(g);
    g.onclick=e=>{const b=e.target.closest('[data-m7p]');if(!b)return;s.selectedIndex=+b.dataset.m7p;$$('button',g).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));sfx('hover')}};
  placas();$('#trTipo',m).addEventListener('change',placas);return r}}
