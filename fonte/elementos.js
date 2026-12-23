/* ===== GUIA: RODA DOS ELEMENTOS ===== */
const EL_GRUPO=[['b','Os cinco básicos','Todo shinobi nasce puxando pra um deles.'],['p','Energias primordiais','O que existia antes das cinco.'],['k','Kekkei genkai','Duas naturezas viram uma no sangue. Poeira pede três.'],['r','Raros','Quase ninguém viu de perto.'],['s','Sagrados, malignos e das trevas','Um elemento tocado por luz, sombra ou trevas.'],['c','Fora da roda','']];
const EL_CLA={hyoton:'yuki',mokuton:'senju',jiton:'kazekage'};
const elLacrado=e=>e.g==='c'&&!ehMestre();
/* jutsu de clã com o elemento no nome (Hyōton: ...) também conta */
const elDoJutsu=j=>{const n=naturezaJutsu(j);if(n!=='cla')return n;const e=j[1].includes(':')&&EL_NOME.get(elChave(j[1].split(':')[0]));return e?e.id:n};
const elJutsus=id=>JT.filter(j=>elDoJutsu(j)===(id==='yinyang'?'yy':id)&&!g6JtSelado(j[1]));
const elQuem=e=>fichas.filter(f=>!f.teste&&!f.morto&&(elsDe(f).includes(e.id)||[...afinidadesEscritas(f),herancaElemental(f)].some(x=>x&&elAcha(x)===e)));
const elFilhos=id=>ELEMENTOS.filter(x=>x.de.includes(id));
let elSelAt='katon';
function elDetalhe(e){
  if(elLacrado(e))return `<div class="elD"><header><i class="elB g-c esc" style="--c1:#3a3a22;--c2:#0c0c08" aria-hidden="true"><span>封</span></i><div><h3>Arquivo selado</h3></div></header><p>Quem abre é a história.</p></div>`;
  const js=elJutsus(e.id),q=elQuem(e),F=elFilhos(e.id),c=EL_CLA[e.id]&&CLA(EL_CLA[e.id]),bt=x=>`<button type="button" class="elIr" data-el6="${x.id}">${elSelo(x)}<span>${x.n}</span></button>`;
  return `<div class="elD"><header>${elSelo(e)}<div><h3>${e.n}</h3>${e.jp&&e.jp!==e.n?`<small>${e.jp}</small>`:''}</div></header><p>${e.t}</p>
    ${e.id==='caos'?'<h4>Feito de</h4><p class="elTxt">Todas.</p>':e.de.length?`<h4>Feito de</h4><div class="elSoma">${e.de.map(k=>bt(EL_MAPA.get(k))).join('')}</div>`:''}
    ${F.length?`<h4>Dá origem a</h4><div class="elSoma peq">${F.map(bt).join('')}</div>`:''}
    ${c?`<p class="elTxt"><b>Clã:</b> ${esc(c.n)}</p>`:''}${q.length?`<p class="elTxt"><b>Na mesa:</b> ${q.map(f=>esc(f.nome)).join(', ')}</p>`:''}
    ${js.length&&!G6_EL[e.id]&&e.id!=='yinyang'?`<p class="elTxt"><b>Jutsus:</b> ${js.map(j=>esc(j[1].replace(/^[^:]+: /,''))).join(', ')}.</p>`:js.length?`<button type="button" class="bt mini pri" data-el6j="${e.id}">Ver ${js.length===1?'1 jutsu':js.length+' jutsus'}</button>`:'<p class="elTxt fraco">Nenhum jutsu registrado ainda.</p>'}</div>`;
}
const elNo=e=>`<button type="button" class="elNo${e.g==='b'?' b':''}" data-el6="${e.id}" aria-pressed="${e.id===elSelAt}" aria-label="${elLacrado(e)?'Arquivo selado':e.n}">${elLacrado(e)?elSelo({...e,sp:null,kj:'封'}):elSelo(e)}<span>${elLacrado(e)?'Selado':e.n}</span></button>`;
function elRoda(){
  const li=[];for(const e of ELEMENTOS){const de=e.id==='caos'?['katon','fuuton','raiton','doton','suiton','luz','sombra','treva']:e.de;for(const k of de){const p=EL_MAPA.get(k);
    /* linha curva pra fora do centro: não passa por cima do Caos */
    const mx=(e.x+p.x)/2,my=(e.y+p.y)/2,dx=mx-520,dy=my-520,d=Math.hypot(dx,dy)||1,f=e.id==='caos'?0:Math.max(0,250-d)*.9;
    li.push(`<path d="M${p.x} ${p.y}Q${Math.round(mx+dx/d*f)} ${Math.round(my+dy/d*f)} ${e.x} ${e.y}" data-a="${k}" data-b="${e.id}" style="stroke:${elLacrado(e)?'#777':EL_ESCURO(p)?p.c1:p.c2}"/>`)}}
  return `<div class="elRoda" id="elRoda"><svg viewBox="0 0 1040 1040" aria-hidden="true"><circle cx="520" cy="520" r="205"/><circle cx="520" cy="520" r="342"/><circle cx="520" cy="520" r="470"/>${li.join('')}</svg>${ELEMENTOS.map(e=>elNo(e).replace('<button ',`<button style="left:${(e.x/10.4).toFixed(2)}%;top:${(e.y/10.4).toFixed(2)}%" `)).join('')}</div>`;
}
function elPinta(){
  const R=$('#el6');if(!R)return;const e=EL_MAPA.get(elSelAt),lig=new Set([e.id,...e.de,...elFilhos(e.id).map(x=>x.id)]);if(e.id==='caos')['katon','fuuton','raiton','doton','suiton','luz','sombra','treva'].forEach(k=>lig.add(k));
  for(const b of $$('.elNo',R)){b.setAttribute('aria-pressed',String(b.dataset.el6===elSelAt));b.classList.toggle('lig',lig.has(b.dataset.el6))}
  for(const p of $$('path',R))p.classList.toggle('on',p.dataset.a===elSelAt||p.dataset.b===elSelAt);
  const h=elDetalhe(e);$('#elDet',R).innerHTML=h;
  /* no celular o cartão abre logo depois da seção tocada */
  $('.elDetC',R)?.remove();const s=$(`.elSec [data-el6="${elSelAt}"]`,R)?.closest('.elSec');if(s){const d=document.createElement('div');d.className='elDetC';d.innerHTML=h;s.append(d)}
}
G6_CAPS.splice(G6_CAPS.findIndex(c=>c[0]==='jutsu'),0,['elem','性','Elementos','De onde sai cada natureza, e no que ela vira?']);
G6_CORPO.elem=()=>`<div id="el6"><div class="elPc">${elRoda()}<aside id="elDet" aria-live="polite"></aside></div>
  <div class="elCel">${EL_GRUPO.map(([g,n,t])=>`<section class="elSec"><h3 class="g6H">${n}</h3>${t?`<p class="g6Mt">${t}</p>`:''}<div class="elGr">${ELEMENTOS.filter(e=>e.g===g).map(elNo).join('')}</div></section>`).join('')}</div></div>`;
{const _r=rComp;rComp=function(){const r=_r.apply(this,arguments);elPinta();return r}}
{const _b=g6Busca;g6Busca=function(q){const n=nomeLore(q),L=ELEMENTOS.filter(e=>!elLacrado(e)&&nomeLore([e.n,e.jp,e.kj].join(' ')).includes(n)),h=_b(q);
  return L.length?`${g6H('Elemento',L.length)}<div class="elGr">${L.map(elNo).join('')}</div>${/class="vazio/.test(h)?'':h}`:h}}
$('#compendio').addEventListener('click',ev=>{
  const b=ev.target.closest('[data-el6],[data-el6j]');if(!b)return;
  if(b.dataset.el6j){const id=b.dataset.el6j;g6.cap='jutsu';g6.rk='';g6.g=id==='yinyang'?'yy':id;toca('aba');rComp();$('#compendio').scrollTop=0;return}
  elSelAt=b.dataset.el6;toca('aba');
  if(!$('#el6')){g6.cap='elem';compQ='';$('#compBusca').value='';rComp();$('#compendio').scrollTop=0;return}
  const dentro=b.closest('.elD');elPinta();
  if($('.elCel',$('#el6')).offsetParent){if(dentro)$('.elDetC')?.closest('.elSec').scrollIntoView({block:'start'});else $('.elDetC')?.scrollIntoView({block:'nearest'})}
});
/* passar o mouse já acende as linhas */
$('#compendio').addEventListener('pointerover',ev=>{if(ev.pointerType!=='mouse')return;const b=ev.target.closest('.elRoda .elNo'),R=$('#elRoda');if(!R)return;
  for(const p of $$('path',R))p.classList.toggle('hov',!!b&&(p.dataset.a===b.dataset.el6||p.dataset.b===b.dataset.el6))});
