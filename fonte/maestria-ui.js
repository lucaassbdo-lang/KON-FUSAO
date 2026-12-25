/* ===== MAESTRIA POR USO: ligação com a arena e telas =====
   Regra em fonte/maestria.js. Só o aparelho do mestre anota e credita; o servidor recusa esses campos vindos do player. */
const maePar=()=>maeCfg(ARQ?.mural?.mae);
const maeFichaDe=id=>id&&fichas.find(f=>f.id===id&&!f.npc)||null;
/* toda ação resolvida passa por aqui, venha do painel, da folha da arena ou do comando antigo */
{const ag=MOTOR.agir;MOTOR.agir=function(A,acao){
  if(A!==AR||!ehMestre()||!acao)return ag.apply(this,arguments);
  const ctx=maeAntes(A,acao),r=ag.apply(this,arguments);
  try{if(r?.ok){const P=maePar(),N=maeAnota(A,acao,r,ctx,maeFichaDe,P);maeLinha(A,N,maeFichaDe,P).forEach(t=>MOTOR.log(A,t))}}catch(e){console.error('maestria',e)}
  return r}}

/* ---------- luta fechou: caderno vira maestria ---------- */
/* cadernos já fechados que o servidor ainda não confirmou. Se outra gravação passar por cima da ficha, entram de novo (cada execução uma vez só). */
const MAE_PEND='konfusao.pratPend';
const maePend=()=>{try{const v=JSON.parse(localStorage.getItem(MAE_PEND)||'[]');return Array.isArray(v)?v.filter(x=>x?.id&&Array.isArray(x.prat)&&Date.now()-x.em<3*864e5):[]}catch(e){return []}};
const maePendGuarda=L=>{try{L.length?localStorage.setItem(MAE_PEND,JSON.stringify(L.slice(-8))):localStorage.removeItem(MAE_PEND)}catch(e){}};
const maeFalta=(f,l)=>l.prat.some(x=>x.f===f.id&&!(f.pratX||[]).includes(x.x));
function maeAnuncia(f,S){for(const s of S||[])ganho(f,'maestria',`${s.de} → ${s.pra}`,s.nome+(s.sobra?`: sobrou ${s.sobra} de prática pro próximo grau`:''));return (S||[]).length}
function maeCredita(f,luta){
  const r=maeFecha(f,luta,maePar(),attrs(f));if(!r)return null;
  for(const s of r.saldo)ganho(f,'prática','+'+s.g+s.u,`${s.nome}: ${s.n} uso${s.n>1?'s':''} em ${luta.nome||'luta'}. Saldo ${s.apr<100?'aprendizagem '+s.apr:s.p}${s.u}`);
  maeAnuncia(f,r.subiu);return r;
}
function maeFechaLuta(luta){
  if(!ehMestre()||!luta?.prat?.length)return;const sobe=[];
  for(const f of fichas)if(!f.npc){const r=maeCredita(f,luta);for(const s of r?.subiu||[])sobe.push(`${f.nome}: ${s.nome} ${s.pra}`)}
  if(nuvemOn)maePendGuarda([...maePend().filter(x=>x.id!==luta.id),{id:luta.id,nome:luta.nome,em:Date.now(),prat:luta.prat}]);
  if(sobe.length)setTimeout(()=>toast('修 '+sobe.slice(0,3).join(' · ')+(sobe.length>3?` e mais ${sobe.length-3}`:'')),900);
}
/* confere quem já pode subir (nível novo, ponto novo, treino confirmado) */
function maeReavalia(f){return maeAnuncia(f,maeSobe(f,maePar(),attrs(f)))}
let maeRodando=false;
function maeVarre(){
  if(maeRodando||!ehMestre())return false;maeRodando=true;let mudou=0;
  try{
    const L=maePend();if(L.length){const fica=[];for(const l of L){let falta=false;
      for(const f of fichas){if(!l.prat.some(x=>x.f===f.id))continue;if(fSuja(f)){falta=true;continue} /* ainda subindo */
        if(maeFalta(f,l)){maeCredita(f,l);mudou++;falta=true}}
      if(falta)fica.push(l)}maePendGuarda(fica)}
    for(const f of fichas)if(!f.npc&&!f.morto&&!f.teste)mudou+=maeReavalia(f);
  }catch(e){console.error('maestria',e)}finally{maeRodando=false}
  return mudou>0;
}
{const h=window.__salvaHook;window.__salvaHook=()=>{h&&h();if(!maeRodando&&maeVarre())salvar()}}
{const m0=mesclaFichas;mesclaFichas=function(){const r=m0.apply(this,arguments);if(maeVarre())setTimeout(salvar,0);return r}}

/* ---------- mão do mestre: tudo com registro ---------- */
function maeMao(f,t,g){
  if(!ehMestre())return;if(t.startsWith('dj:')&&!f.djM?.[t.slice(3)]&&!g){f.djM={...(f.djM||{}),[t.slice(3)]:0};return}
  const r=maeAjusta(f,t,g,maePar(),attrs(f));if(r)ganho(f,'maestria',`${r.de} → ${r.pra}`,r.nome+': ajuste do mestre');
}
function maeSaldo(f,j,k,v){if(!ehMestre()||!j)return;const de=maeN(j[k]);j[k]=v;if(de!==v)ganho(f,'prática',`${de}% → ${v}%`,nomeJutsu(j.n)+(k==='a'?', aprendizagem':'')+': ajuste do mestre')}
function maeRamo(f,ramo){const c=f.ctrl||{};if(c.ramo===ramo)return;const era=c.ramo&&CONTROLE_CK[c.ramo]?.n;f.ctrl=ehMestre()?{...c,ramo,m:+c.m||0}:{ramo,m:0};delete f.ctrl.tr;
  if(era)ganho(f,'maestria',`${era} → ${CONTROLE_CK[ramo].n}`,'Controle de chakra: o mestre trocou o caminho')}
function maeTiraCtrl(f){const c=f.ctrl;delete f.ctrl;if(c?.ramo)ganho(f,'maestria','retirado',`${CONTROLE_CK[c.ramo]?.n||'Controle'} ${MAE_GRAUS[+c.m||0]}, ${maeN(c.p)} de prática: retirado pelo mestre`)}
function maeConfirma(f,t){
  if(!ehMestre())return;const P=maePar(),E=maeEstado(f,t,P,attrs(f));if(!E||E.fim)return;const tinha=E.req.some(r=>r.k==='tr'&&r.ok);
  maeTreino(f,t,tinha?0:E.g+1);ganho(f,'maestria',tinha?'treino desmarcado':'treino confirmado',`${E.nome}, pro ${E.prox}`);
  if(!tinha)for(const p of f.pedidos||[])if(p.st==='pendente'&&p.txt===maePedTxt(E))p.st='aprovado';
  const n=tinha?0:maeReavalia(f);toast(n?`${E.nome}: ${maeEstado(f,t,P,attrs(f)).grau}`:tinha?'Confirmação retirada':'Treino confirmado. Sobe quando o resto estiver pronto.');if(n)sfx('gongo');
}
const maePedTxt=E=>`Treino de ${E.nome} pra ${E.prox}`;

/* ---------- telas da ficha ---------- */
const MAE_COMO={ken:'Golpe de arma ou Aparar',tai:'Soco ou técnica física',nin:'Ninjutsu de qualquer tipo',gen:'Genjutsu, ou negar um genjutsu',shi:'Defender, ou tomar o golpe na Muralha',chi:'Preparar plano ou Leitura de Combate',iya:'Cura, técnica médica, tratar condição ou Bisturi',bar:'Trocar de técnica, ou enfrentar quem você já se adaptou',kag:'Golpe físico',kug:'Ação de cada marionete, ou Escudo de Madeira'};
const maeVirg=n=>String(n).replace('.',',');
/* o que trava, em poucas palavras */
function maeTrava(E,luta){
  if(E.fim)return ['fim','No topo'];if(E.sobe)return ['ok','Pronto pra subir'];
  const f=E.req.find(r=>!r.ok&&r.k!=='tr');
  if(!E.pronto)return ['anda',E.apr<100?'Aprendendo':'Praticando'];
  if(f)return ['trava',f.k==='nv'?`Falta nível ${f.alvo}`:`Falta Chakra ${f.alvo}`];
  return ['mestre','Falta o treino do mestre'];
}
function maeReqs(E){
  return E.req.map(r=>r.k==='tr'?`<li class="${r.ok?'ok':'nao'}"><span class="av6V" aria-hidden="true">${r.ok?'✓':'師'}</span><span>${r.t}</span><em>${r.ok?'feito':'falta'}</em></li>`
    :`<li class="${r.ok?'ok':'nao'}"><span class="av6V" aria-hidden="true">${r.ok?'✓':'✕'}</span><span>${r.k==='cha'?'Atributo Chakra':r.t} ${r.alvo}</span><em>tem ${r.tem}${r.ok?'':`, falta${r.alvo-r.tem>1?'m':''} ${r.alvo-r.tem}`}</em><i class="av6Bar" aria-hidden="true"><b style="width:${Math.min(100,Math.round(r.tem/r.alvo*100))}%"></b></i></li>`).join('');
}
/* prática que está no caderno da luta aberta e ainda não entrou */
const maeNaLuta=(f,t)=>{if(!AR?.prat)return 0;const ja=new Set(f.pratX||[]);return AR.prat.reduce((s,l)=>s+(l.f===f.id&&l.t===t&&!ja.has(l.x)?l.g:0),0)};
function maeBotoes(f,E){
  const M=ehMestre(),tr=E.req.find(r=>r.k==='tr');if(!tr)return '';
  if(M)return `<button type="button" class="bt${tr.ok?'':' pri'}" data-mae="conf" data-f="${esc(f.id)}" data-t="${esc(E.t)}">${tr.ok?'Desmarcar treino':'Confirmar treino'}</button>`;
  if(tr.ok||!podeIni(f)||!E.espera)return '';const ja=(f.pedidos||[]).some(p=>p.st==='pendente'&&p.txt===maePedTxt(E));
  return ja?'<p class="maeAv">Pedido feito. Falta o mestre confirmar.</p>':`<button type="button" class="bt pri" data-mae="pede" data-f="${esc(f.id)}" data-t="${esc(E.t)}">Pedir treino</button>`;
}
function maePainelHTML(f,t,a){
  const P=maePar(),E=maeEstado(f,t,P,a);if(!E)return '';
  if(E.fim)return `<div class="mae fim"><div class="maeTit"><h3>${esc(E.nome)} ${E.grau}</h3><span class="maeSt e-fim">No topo</span></div></div>`;
  const pend=maeNaLuta(f,t),[st,stT]=maeTrava(E),pc=Math.min(100,Math.round(E.p/E.meta*100)),pp=Math.min(100-pc,Math.round(pend/E.meta*100)),as=maeEstado(f,'assin',P,a);
  const usos=t==='ctrl'?[['Jutsu afinado',P.cAf],['Outro jutsu com chakra',P.cNe],['Jutsu do outro controle',P.cFo]]:t==='assin'?[[MAE_COMO[f.cls]||'Usar a assinatura',P.as]]:[['Ligar o olho, 1 vez por luta',P.dj]];
  const mx=Math.max(1,...usos.map(u=>u[1])),n=Math.ceil(E.falta/mx),div=t==='ctrl'&&as&&!as.fim&&['nin','gen','iya','bar'].includes(f.cls)||t==='assin'&&f.ctrl?.ramo&&(+f.ctrl.m||0)<2&&['nin','gen','iya','bar'].includes(f.cls);
  return `<div class="mae"><div class="maeTit"><h3>Pra chegar em ${E.prox}</h3><span class="maeSt e-${st}">${stT}</span></div>
    <div class="maeP"><p><b>${E.p}</b> de ${E.meta} de prática<em>${E.falta?`faltam ${E.falta}`:E.sobra?`+${E.sobra} guardados`:'meta cumprida'}</em></p>
      <div class="maeB" role="progressbar" aria-label="Prática pro ${E.prox}" aria-valuemin="0" aria-valuemax="${E.meta}" aria-valuenow="${Math.min(E.p,E.meta)}"><i style="width:${pc}%"></i>${pp?`<u style="width:${pp}%"></u>`:''}</div>
      <small>${E.falta?`Uns ${n} usos com +${mx}.`:E.sobra?'O que passou da meta conta pro grau seguinte.':''}${pend?` <b>+${pend} na luta aberta</b>, entra quando ela fechar.`:''}</small></div>
    <div class="maeC"><section><h4>Precisa ter <small>não gasta</small></h4><ul class="av6Reqs">${maeReqs(E)}</ul></section>
      <section><h4>Será gasto</h4><p><b>${E.meta} de prática.</b> Só isso. Atributo, nível, chakra e ryō ficam como estão.</p></section>
      <section><h4>Cada uso rende</h4><ul class="maeU">${usos.map(([n,g])=>`<li><span>${esc(n)}</span><b>+${g}</b></li>`).join('')}</ul>${div?`<p>Quando a mesma ação treina ${t==='ctrl'?'também a assinatura':'também o controle'}, o ganho se divide entre as duas.</p>`:''}</section></div>
    ${maeBotoes(f,E)}</div>`;
}
function maeOutrasHTML(f,k){
  const a=k.a||attrs(f),L=['assin',...(f.dj?['dj:'+f.dj]:[])].map(t=>[t,maeEstado(f,t,maePar(),a)]).filter(x=>x[1]);if(!L.length)return '';
  return L.map(([t,E])=>`<section class="av6 av6Tok av6Raiz maeSec" aria-label="Maestria: ${esc(E.nome)}"><div class="av6Topo"><div><small>${t==='assin'?'Assinatura da classe':'Dōjutsu'}</small><h2>${esc(E.nome)}</h2></div><p>Grau atual: <b>${E.grau}</b>.${ehMestre()?` <button type="button" class="bt mini" data-mae="menos" data-f="${esc(f.id)}" data-t="${esc(t)}"${E.g?'':' disabled'}>− grau</button> <button type="button" class="bt mini" data-mae="mais" data-f="${esc(f.id)}" data-t="${esc(t)}"${E.fim?' disabled':''}>+ grau</button>`:''}</p></div>${maePainelHTML(f,t,a)}</section>`).join('');
}
painelJutsus.html=(f,k)=>ckPainelHTML(f,k)+maeOutrasHTML(f,k)+arvoreHTML(f,k);
/* frases da carta do jutsu */
function maeJutsuHTML(f,j){
  const t='j:'+nomeJutsu(j.n),P=maePar(),E=maeEstado(f,t,P,attrs(f));if(!E)return null;
  const rk=maeRank(j),g0=P['j0'+rk],g=P['j'+Math.min(3,E.g+1)+rk],pend=maeNaLuta(f,t),pt=pend?` +${pend}% na luta aberta.`:'',u=n=>`${n} uso${n>1?'s':''}`;
  const falta=E.req.filter(r=>!r.ok),[st,stT]=maeTrava(E);
  return {apr:E.apr<100?`+${g0}% por uso. Faltam ${100-E.apr}%, uns ${u(Math.ceil((100-E.apr)/g0))}.${pt}`:'',
    ma:E.fim?'No topo.':E.apr<100?'Começa a subir quando a aprendizagem fechar.':E.falta?`+${g}% por uso. Faltam ${E.falta}%, uns ${u(Math.ceil(E.falta/g))}.${pt}`:`Meta cumprida${E.sobra?`, +${E.sobra}% guardado pro grau seguinte`:''}.${pt}`,
    req:E.fim?'':`<p class="maeJ"><span class="maeSt e-${st}">${stT}</span>${falta.length?`${E.prox} precisa ter: ${falta.map(r=>r.k==='tr'?'treino do mestre':`nível ${r.alvo} (tem ${r.tem})`).join(' e ')}.`:`${E.prox}: só falta praticar.`}</p>${ehMestre()?'':maeBotoes(f,E)}`,
    mestre:ehMestre()&&E.req.some(r=>r.k==='tr')?maeBotoes(f,E).replace('class="bt','class="bt mini'):''};
}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-mae]');if(!b)return;const f=fichas.find(x=>x.id===b.dataset.f),t=b.dataset.t,k=b.dataset.mae;if(!f)return;
  if(k==='pede'){const E=maeEstado(f,t,maePar(),attrs(f));if(!E||!podeIni(f))return;(f.pedidos=f.pedidos||[]).push({id:'pd'+Date.now().toString(36),em:Date.now(),tipo:'treino',txt:maePedTxt(E),st:'pendente'});toast('Pedido de treino enviado ao mestre')}
  else if(!ehMestre())return;
  else if(k==='conf')maeConfirma(f,t);
  else if(k==='mais'||k==='menos')maeMao(f,t,(maeEstado(f,t,maePar(),attrs(f))?.g||0)+(k==='mais'?1:-1));
  salvar();if(b.closest('#maeCorpo'))document.dispatchEvent(new Event('mae-refaz'));if(atual==='ficha')rFicha()});

/* ---------- Painel do mestre ---------- */
const maeEsperando=()=>{const P=maePar();return fichas.filter(f=>!f.npc&&!f.morto&&!f.teste).flatMap(f=>{const a=attrs(f);return maeTrilhas(f).map(t=>({f,E:maeEstado(f,t,P,a)})).filter(x=>x.E?.espera)})};
function maeGuardaCfg(muda){const M=MURAL();if(muda&&Object.keys(muda).length)M.mae=muda;else delete M.mae;const a=arqPasta;arqPasta='ini';try{salvaArq()}finally{arqPasta=a}}
function abreMaestrias(){
  if(!ehMestre())return;const m=modal('<div id="maeCorpo"></div>');m.firstElementChild.classList.add('larga');const R=$('#maeCorpo',m);
  const pinta=()=>{
    const P=maePar(),L=maeEsperando(),muda=ARQ.mural?.mae||{},perto=fichas.filter(f=>!f.npc&&!f.morto&&!f.teste).flatMap(f=>{const a=attrs(f);return maeTrilhas(f).map(t=>({f,E:maeEstado(f,t,P,a)})).filter(x=>x.E&&!x.E.fim&&!x.E.espera&&x.E.apr>=100&&x.E.p/x.E.meta>=.6)}).sort((x,y)=>y.E.p/y.E.meta-x.E.p/x.E.meta).slice(0,8);
    const ab=new Set($$('details[open]',R).map(d=>d.dataset.g));
    R.innerHTML=`<h2 class="maeH">MAESTRIAS</h2><p class="trv">Cada técnica resolvida na arena rende prática. Ela entra na ficha quando a luta fecha. Apagar a luta joga a prática fora.</p>
      <h3>Só falta você confirmar</h3>${L.length?`<ul class="maeL">${L.map(({f,E})=>`<li><div><b>${esc(f.nome)}</b><span>${esc(E.nome)}: ${E.grau} → ${E.prox}</span></div><button type="button" class="bt mini pri" data-mae="conf" data-f="${esc(f.id)}" data-t="${esc(E.t)}">Confirmar treino</button></li>`).join('')}</ul>`:'<p class="trv">Ninguém esperando treino.</p>'}
      ${perto.length?`<h3>Mais perto de subir</h3><ul class="maeL">${perto.map(({f,E})=>`<li><div><b>${esc(f.nome)}</b><span>${esc(E.nome)}, pro ${E.prox}: ${Math.min(E.p,E.meta)}/${E.meta}${E.u}</span></div><span class="maeSt e-${maeTrava(E)[0]}">${maeTrava(E)[1]}</span></li>`).join('')}</ul>`:''}
      <h3>Ritmo</h3><p class="trv">Mudar aqui não tira grau de ninguém. Vale da próxima ação em diante.</p>
      ${MAE_GRUPOS.map(([n,C])=>`<details class="maeG" data-g="${esc(n)}"${ab.has(n)?' open':''}><summary>${esc(n)}${C.some(c=>Object.hasOwn(muda,c[0]))?' <em>mudado</em>':''}</summary><div class="maeF">${C.map(([k,r,d,mn,mx])=>`<label><span>${esc(r)}</span><input type="number" inputmode="numeric" min="${mn}" max="${mx}" data-maek="${k}" value="${P[k]}"><small>padrão ${d}</small></label>`).join('')}</div></details>`).join('')}
      <div class="ljPe"><button type="button" class="bt pri" id="maeOk">Salvar ritmo</button><button type="button" class="bt" id="maePadrao">Voltar ao padrão</button><button type="button" class="bt" data-fecha>Fechar</button></div>`;
    $('#maeOk',R).onclick=()=>{const v={};for(const i of $$('[data-maek]',R)){const c=MAE_CAMPOS.find(x=>x[0]===i.dataset.maek),n=i.value.trim()===''?c[2]:maeCfg({[c[0]]:i.value})[c[0]];if(n!==c[2])v[c[0]]=n}maeGuardaCfg(v);maeVarre()&&salvar();toast('Ritmo salvo');pinta()};
    $('#maePadrao',R).onclick=async()=>{if(!await kfConfirma('Voltar todos os números pro padrão?'))return;maeGuardaCfg(null);toast('Ritmo no padrão');pinta()};
    $$('[data-fecha]',R).forEach(x=>x.onclick=()=>m.remove());
  };
  const refaz=()=>{if(!m.isConnected)return document.removeEventListener('mae-refaz',refaz);pinta()};document.addEventListener('mae-refaz',refaz);pinta();
}
