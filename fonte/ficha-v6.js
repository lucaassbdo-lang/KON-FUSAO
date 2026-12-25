/* ficha · v6: dossiê de registro ninja + painel de luta.
   Tudo aqui é montagem: rFicha (app.js) desenha e liga os botões como sempre; depois f6Monta muda os
   mesmos nós de lugar. Nenhuma conta nova: os números vêm de calc() e dos nós que já existiam. */
{
const F6_PAT={academia:'生徒',genin:'下忍',chunin:'中忍',jounin:'上忍',elite:'暗部',kage:'影'};
const F6_CLS={ken:'剣',tai:'体',nin:'忍',gen:'幻',shi:'盾',chi:'知',iya:'癒',bar:'衡',kag:'影',kug:'傀'};
const F6_ITEM={arma:'刃',ferramenta:'具',selo:'札',remedio:'薬',suprimento:'糧',armadura:'鎧',livro:'書',pergaminho:'巻'};
const F6_CURTO={alem:'Além',estilo:'Estilo'};
const F6_LARGO=matchMedia('(min-width:1100px)');
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const S=$('#ficha');
let gaveta='';/* '', 'vida' ou 'abas': o que está aberto na barra presa */
let ultimoId=null,alturaLuta=0;

/* ---------- barra presa: vida, chakra e troca de aba quando o cabeçalho sai da tela ---------- */
const presa=el('div','f6Presa');presa.id='f6Presa';presa.inert=true;
S.prepend(presa);
function f6Prende(on){
  if(S.classList.contains('f6Preso')===on)return;
  S.classList.toggle('f6Preso',on);presa.inert=!on;
  if(!on&&gaveta){gaveta='';f6Presa()}
}
const olho=()=>{const a=$('#fichaCab .barras');if(!a||S.hidden)return;
  const r=a.getBoundingClientRect(),t=S.getBoundingClientRect().top;f6Prende(r.height>0&&r.bottom<t+8)};
S.addEventListener('scroll',olho,{passive:true});
function f6Presa(){
  const f=fichas.find(x=>x.id===fAtual);if(!f)return;const k=calc(f);
  const p=(v,m)=>Math.max(0,Math.min(100,v/m*100)),at=$('#fichaAbas .aba.on'),alheia=S.classList.contains('alheia');
  /* a barrinha de botões volta pro lugar antes de redesenhar, pra não sumir com o innerHTML */
  const v=$('#vrap');if(v&&presa.contains(v))$('#fichaAjustes').append(v);
  presa.innerHTML=`<div class="f6PLin">
    <button type="button" class="f6PVit" aria-expanded="${gaveta==='vida'}" aria-label="Vida ${f.vidaAt} de ${Math.round(k.vida)}, chakra ${f.ckAt} de ${Math.round(k.ck)}.${alheia?'':' Gastar ou curar'}"${alheia?' disabled':''}>
      <img src="${esc(retratoDe(f,'ficha'))}" alt=""><span class="f6PBs"><span class="f6PB"><i style="width:${p(f.vidaAt,k.vida)}%"></i><b>${fmt(f.vidaAt)}</b></span><span class="f6PB ck"><i style="width:${p(f.ckAt,k.ck)}%"></i><b>${fmt(f.ckAt)}</b></span></span>${alheia?'':'<em aria-hidden="true">±</em>'}</button>
    <button type="button" class="f6PAba" aria-expanded="${gaveta==='abas'}" aria-label="Trocar de aba. Agora em ${esc($('span',at)?.textContent||'')}">${at?`<i aria-hidden="true">${$('i',at).textContent}</i><span>${esc(F6_CURTO[at.dataset.fa]||$('span',at).textContent)}</span>`:''}</button></div>
    <div class="f6PGav"${gaveta?'':' hidden'}></div>`;
  const G=$('.f6PGav',presa);
  $('.f6PVit',presa).onclick=()=>{gaveta=gaveta==='vida'?'':'vida';f6Presa();f6Botoes();$('.f6PVit',presa).focus({preventScroll:true})};
  $('.f6PAba',presa).onclick=()=>{gaveta=gaveta==='abas'?'':'abas';f6Presa();f6Botoes();$('.f6PAba',presa).focus({preventScroll:true})};
  if(gaveta==='abas'){
    G.classList.add('f6PAbas');
    $$('#fichaAbas [data-fa]').forEach(b=>{const n=el('button','f6PIr'+(b.classList.contains('on')?' on':''),b.innerHTML);n.type='button';
      n.onclick=()=>{gaveta='';if(b.classList.contains('on')){f6Presa();return}b.click();$('.f6PAba',presa)?.focus({preventScroll:true})};G.append(n)});
  }
}
presa.addEventListener('keydown',e=>{if(e.key==='Escape'&&gaveta){e.stopPropagation();const q=gaveta;gaveta='';f6Presa();f6Botoes();$(q==='vida'?'.f6PVit':'.f6PAba',presa).focus()}});

/* ---------- botões de vida e chakra: ao lado de cada barra, ou juntos na barra presa ---------- */
function f6Botoes(){
  const v=$('#vrap');if(!v)return;
  const nome={'v-':['−','Vida'],'v+':['+','Vida'],'c-':['−','Chakra'],'c+':['+','Chakra']};
  $$('[data-vr]').forEach(b=>{const n=nome[b.dataset.vr];if(!n)return;b.innerHTML=`${n[0]}<span> ${n[1]}</span>`;
    b.setAttribute('aria-label',({'v-':'Tirar vida','v+':'Curar vida','c-':'Gastar chakra','c+':'Recuperar chakra'})[b.dataset.vr])});
  const junta=()=>['v-','v+','c-','c+'].forEach(d=>{const b=$(`[data-vr="${d}"]`);if(b)v.insertBefore(b,$('[data-vr="cheio"]',v))});
  if(!$('.f6Qt',v)){const l=el('label','f6Qt','<span>Quantia</span>');l.htmlFor='vrV';$('#vrV',v).before(l);l.append($('#vrV',v))}
  if(gaveta==='vida'){const l=$('#fichaCab .f6Luta');if(l&&alturaLuta)l.style.minHeight=alturaLuta+'px';junta();$('.f6PGav',presa).append(v);return}
  if(S.dataset.layout!=='registro'){junta();$('#fichaAjustes').append(v);return}
  const Bs=$$('#fichaCab .barra');
  Bs.forEach((b,i)=>{const q=i?'c':'v',menos=$(`[data-vr="${q}-"]`),mais=$(`[data-vr="${q}+"]`);if(menos&&mais){b.append(menos,mais)}});
  $('#fichaCab .barras')?.after(v);
  const l=$('#fichaCab .f6Luta');if(l){l.style.minHeight='';alturaLuta=l.offsetHeight}
}

/* ---------- cabeçalho: o dossiê ---------- */
function f6Cab(f,k){
  const cab=$('#fichaCab'),reg=S.dataset.layout==='registro',ret=$('.ret',cab),h1=$('.placa',cab),vp=vilaInfoF(f.vila);
  S.style.setProperty('--f6v',vp?.cor||'var(--selo)');
  ret.classList.add('f6Ret');h1.classList.add('f6Nome');cab.classList.add('f6Cab');
  h1.dataset.t=h1.textContent;
  const cam=typeof vzCamadas==='function'?vzCamadas(f):'';if(cam&&!$('.f6Cam',ret))ret.append(el('div','f6Cam',cam));
  const tit=typeof vzTitulo==='function'?vzTitulo(f):'';if(tit)h1.after(Object.assign(el('p','f6Titulo'),{textContent:tit}));
  if(!reg)return;
  const pega=s=>$(s,cab),num=(pega('.fcId')?.textContent||'').trim(),pat=PAT_K(f),nuk=/nuken/i.test(f.patente||'');
  const partes={sub:pega('.sub2'),dados:pega('#fDados'),selos:pega('.selosCab'),nivel:pega('.fcNivel'),barras:pega('.barras'),nums:pega('.fcNums')};
  const n=(h1.textContent||'').trim().length;
  cab.className='f6Cab f6Reg';cab.dataset.nome=n>22?'gg':n>13?'g':'';
  h1.classList.remove('placa');
  const banda=el('div','f6Banda'+(nuk?' riscada':''),`<span class="f6Metal"><i></i><b>${esc(vp?.vk||'忍')}</b><i></i></span>`);banda.setAttribute('aria-hidden','true');
  const dos=el('div','f6Dossie');
  dos.append(el('span','f6Vk',esc(vp?.vk||'忍')),el('div','f6Tarja',`<b>忍者登録票</b><span>${esc(num)}</span>`));
  $('.f6Vk',dos).setAttribute('aria-hidden','true');$('.f6Tarja',dos).setAttribute('aria-hidden','true');
  const foto=el('div','f6Foto');foto.append(ret);
  if(f.morto){const s=$('.seloEstado',partes.selos);if(s){s.classList.add('f6Caido');foto.append(s)}}
  const id=el('div','f6Id');
  partes.nivel.classList.add('f6Nv');
  partes.nivel.insertAdjacentHTML('afterbegin',`<i class="f6Pat" aria-hidden="true">${nuk?'抜忍':F6_PAT[pat]||'下忍'}</i>`);
  const patTag=f.patente&&f.patente!==k.t[2]&&$$('.tag.b',partes.selos).find(t=>t.textContent===f.patente);
  if(patTag){patTag.remove();$(':scope>span',partes.nivel).innerHTML=`${esc(f.patente)}<u>tier ${esc(k.t[2])}</u>`}
  id.append(h1,...(pega('.f6Titulo')?[pega('.f6Titulo')]:[]),partes.sub,partes.nivel);
  dos.append(foto,id);
  const luta=el('div','f6Luta');luta.append(partes.barras,partes.nums);
  const tags=el('div','f6Tags');tags.append(partes.selos,partes.dados);if(!partes.selos.children.length)partes.selos.remove();
  luta.append(tags);
  cab.replaceChildren(banda,dos,luta);
}
/* coluna mais alta que a tela: gruda pelo pé, sem rolagem dentro de rolagem */
const f6Altura=()=>{const c=$('#fichaCab');if(!c||S.hidden)return;c.style.setProperty('--f6top',Math.min(12,S.clientHeight-c.offsetHeight-14)+'px')};
new ResizeObserver(()=>{f6Altura();olho()}).observe($('#fichaCab'));
addEventListener('resize',f6Altura);

/* ---------- Status: luta, atributos, classe e clã, vila, laços, história ---------- */
function f6Status(f){
  const B=$('#fichaCorpo'),ps=s=>$(s,B),blocos=$$(':scope>.bloco',B),titulo=t=>blocos.find(b=>($(':scope>h2',b)?.textContent||'').startsWith(t));
  const dadosB=ps('.blocoDados'),rank=titulo('Jutsu por rank'),cls=titulo('Classe:'),cla=titulo('Clã:'),radarB=ps('.radarBox'),stats=ps('.statsF');
  /* 1. na luta */
  if(dadosB&&rank){
    const L=el('section','f6Sec f6NaLuta');dadosB.before(L);
    dadosB.classList.add('f6Dados');rank.classList.add('f6Rank');$(':scope>h2',rank).textContent='Dano por rank';
    $$('.linha',dadosB).forEach(l=>{const c=$('code',l);if(!c)return;const nome=$('b',l).textContent,t=c.textContent;
      const sp=$('span',l),nota=sp.textContent.replace(t,'').trim(),b=el('button','f6Dado verSo');b.type='button';
      b.innerHTML=`<code>${esc(t)}</code><span><b>${esc(nome)}</b><small>${esc(nota)}</small></span><em>Copiar</em>`;b.setAttribute('aria-label',`Copiar ${t}, ${nome}`);
      b.onclick=async()=>{try{await navigator.clipboard.writeText(`${t} ${nome}`);toast(`Copiado: ${t}`)}catch(e){toast(`${t} · ${nome}`)}};
      l.replaceWith(b)});
    L.append(dadosB,rank);
    if(stats){$$('.stat',stats).forEach(s=>{if($('small',s)?.textContent==='Jutsu por rank')s.classList.add('f6Rep')});rank.append(stats)}
    const aviso=ps('.trAviso');if(aviso)aviso.after(L);else B.prepend(L);
    if(radarB)L.after(radarB);
  }
  if(radarB){radarB.classList.add('f6Atr');radarB.setAttribute('role','group');radarB.setAttribute('aria-label','Atributos')}
  /* 2. classe e clã viram cartas */
  const carta=(b,kj,rot)=>{if(!b)return;const h=$(':scope>h2',b),nome=h.textContent.replace(/^[^:]+:\s*/,'');h.innerHTML=`<small>${rot}</small>${esc(nome)}`;b.classList.add('f6Carta');
    const k=el('i','f6CKj',esc(kj));k.setAttribute('aria-hidden','true');b.prepend(k)};
  carta(cls,F6_CLS[f.cls]||'忍','Classe');carta(cla,(typeof CLA_KJ!=='undefined'&&CLA_KJ[f.cla])||'族','Clã');
  if(cls&&cla){const g=el('section','f6Sec f6Cartas');cls.before(g);g.append(cls,cla)}
}
/* ---------- Inventário: bolsa em grade ---------- */
function f6Bolsa(f){
  const G=$('#fichaCorpo .itens');if(!G)return;const its=f.itens||[],bl=G.closest('.bloco');bl.classList.add('f6Bolsa');$(':scope>h2',bl).textContent='Bolsa ninja';
  const els=$$(':scope>.item',G);
  els.forEach((e,i)=>{const x=its[i]||{},t=semAcento(x.loja?.cat||x.t||'').toLowerCase(),c=Object.keys(F6_ITEM).find(k=>t.includes(k));
    const ic=el('i','f6It',c?F6_ITEM[c]:'物');ic.setAttribute('aria-hidden','true');e.prepend(ic);e.classList.toggle('zerado',!(+x.q>0))});
  if(!els.length)G.replaceChildren();
  for(let i=els.length;i<Math.max(4,Math.ceil(els.length/4)*4);i++){const v=el('div','f6Vazio');v.setAttribute('aria-hidden','true');G.append(v)}
  if(!els.length)G.after(el('p','trv',ehMestre()?'Bolsa vazia. Adicione um item ali em cima.':'Bolsa vazia. O mestre põe os itens, ou você compra na loja.'));
}
/* ---------- Diário: carimbo de data em cada entrada ---------- */
function f6Diario(){
  $$('#fichaCorpo .diEnt').forEach(a=>{const t=$('time',a),[d,m,y]=(t?.textContent||'').split('/');if(!y)return;
    t.innerHTML=`<b>${d}</b><span>${['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'][m-1]||m} ${y}</span>`;a.prepend(t)});
}

/* ---------- junta tudo ---------- */
const rF0=rFicha;
rFicha=function(){
  const foco=document.activeElement?.dataset?.vr,abaAntes=S.dataset.f6aba,preso=S.classList.contains('f6Preso');
  const v0=$('#vrap');if(v0&&presa.contains(v0))gaveta='vida';
  const r=rF0.apply(this,arguments);
  const f=fichas.find(x=>x.id===fAtual);if(!f||S.hidden&&atual!=='ficha')return r;
  if(ultimoId!==f.id){ultimoId=f.id;gaveta=''}
  S.dataset.f6aba=aba;
  const al=S.classList.contains('alheia');
  f6Cab(f,calc(f));
  $('#fichaAbas').classList.add('f6Abas');
  $$('#fichaAbas .aba').forEach(b=>{const s=$('span',b),c=F6_CURTO[b.dataset.fa];if(c){b.setAttribute('aria-label',s.textContent);s.dataset.curto=c}});
  if(al)$$('#fichaCab input').forEach(i=>i.disabled=true);
  try{if(aba==='status')f6Status(f);else if(aba==='inv')f6Bolsa(f);else if(aba==='diario')f6Diario()}catch(e){console.error('ficha v6',e)}
  f6Presa();f6Botoes();f6Altura();
  /* troca de aba com o cabeçalho fora da tela: começa do topo da aba nova */
  if(abaAntes&&abaAntes!==aba&&(preso||F6_LARGO.matches)){const alvo=preso?$('#rolo'):$('#fichaAbas'),y=alvo.getBoundingClientRect().top-S.getBoundingClientRect().top;
    if(preso)S.scrollTop+=y-presa.firstElementChild.offsetHeight-10;else if(y<0)S.scrollTop+=y-8}
  olho();
  if(foco)$(`[data-vr="${foco}"]`)?.focus({preventScroll:true});
  return r;
};
}
