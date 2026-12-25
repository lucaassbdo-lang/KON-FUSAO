/* ===== CRIAR ARENA =====
   Escolhe o tipo de luta, o lugar e quem entra. Luta que já está aberta vai pra guardada (servidor), não se perde. */
const HUB_TIPOS=[
  ['livre','戦','Luta livre','Escolhe o mapa e chama quem quiser, na hora.'],
  ['sino','鈴','Teste do sino','O time tenta tirar os sinos do sensei antes do meio-dia. Ninguém se machuca de verdade.'],
  ['duelo','対','Duelo amistoso','Um contra um. Quem cai, cai vivo, e a ficha sai como entrou.'],
  ['chefe','鬼','Contra chefe','O grupo contra um inimigo forte, que age entre um player e outro.'],
  ['bando','群','Emboscada','O grupo contra vários inimigos do mesmo nível.'],
  ['pronto','巻','Cenário da história','Mapa, inimigos e falas já montados.']];
const HUB_LUGAR=[['treino','Campo de treino',30,20],['floresta','Floresta',34,22],['ponte','Ponte na névoa',34,16],['exame','Arena do Exame',34,24],['desfiladeiro','Desfiladeiro',36,20],['santuario','Santuário',30,20],['cemiterio','Cemitério',30,20],['hospedaria','Hospedaria',28,18],['hospital','Hospital',28,18]];
const hubSrc=k=>'assets/bm-'+k+'.webp';
/* ---------- arenas guardadas ---------- */
const HUB_LOCAL='konfusao.arenasGuardadas';
const hubLocal=()=>{try{const v=JSON.parse(localStorage.getItem(HUB_LOCAL)||'[]');return Array.isArray(v)?v.filter(x=>x&&x.id&&x.s):[]}catch(e){return []}};
const hubResumo=A=>({id:A.id,nome:A.nome,n:A.comb.filter(c=>!c.mestreDe).length,rodada:(A.ordem||[]).length?A.rodada:0,sino:!!A.sino,em:Date.now()});
async function hubPede(met,q,corpo){const r=await fetch('/api/arena'+q,{method:met,headers:{'content-type':'application/json',...arqHeaders(arqToken())},...(corpo?{body:JSON.stringify(corpo)}:{})}),v=await r.json().catch(()=>({}));if(!r.ok)throw new Error(v.erro||'O servidor não respondeu.');return v}
async function hubLista(){return NUVEM.modo==='netlify'?(await hubPede('GET','?guardadas=1')).lista||[]:hubLocal().map(({s,...x})=>x)}
/* copia primeiro, só depois tira da mesa: se cair no meio, a luta não some */
async function hubGuarda(){
  if(!AR)return;const id=AR.id;
  if(NUVEM.modo==='netlify'){await NUVEM.envio;if(NUVEM.sujo)throw new Error('Ainda tem coisa da luta subindo. Tenta de novo em instantes.');await hubPede('POST','',{acao:'guarda',luta:id,base:NUVEM.rev})}
  else{const L=hubLocal().filter(x=>x.id!==id);L.unshift({...hubResumo(AR),s:JSON.stringify(AR)});try{localStorage.setItem(HUB_LOCAL,JSON.stringify(L.slice(0,8)))}catch(e){throw new Error('Não coube neste aparelho. Feche a luta atual antes.')}}
  await NUVEM.apaga(id);AR=null;arHist=[];
}
async function hubAbre(id){
  let s;if(NUVEM.modo==='netlify')s=(await hubPede('GET','?guardada='+encodeURIComponent(id))).s;else s=hubLocal().find(x=>x.id===id)?.s;
  const nova=leArena(s||'null');if(!nova)throw new Error('Essa arena não abriu.');if(AR)await hubGuarda();
  AR=nova;arHist=[];await NUVEM.salva();if(NUVEM.sujo||AR?.id!==id)throw new Error('Não deu pra confirmar no servidor. A cópia guardada continua lá.');await hubApaga(id);hubEntra();
}
async function hubApaga(id){if(NUVEM.modo==='netlify')return hubPede('POST','',{acao:'tiraGuardada',id});try{localStorage.setItem(HUB_LOCAL,JSON.stringify(hubLocal().filter(x=>x.id!==id)))}catch(e){}}
function hubEntra(){fechaGuia?.();A7.foco=null;if(atual!=='arena')ir('arena',true);mostraPainelMesa('arena');rArena()}

/* ---------- quem pode ser sensei ou adversário ---------- */
function hubGente(){
  const V=new Set(),L=[],poe=(ref,n,d,img,alto)=>{const k=semAcento(n);if(!n||V.has(k))return;V.add(k);L.push({ref,n,d,img,alto})};
  for(const t of Object.values(MURAL().times||{}))if(t?.sensei){const k=semAcento(t.sensei),x=ARQ.itens.find(i=>['ind','ini'].includes(i.pasta)&&semAcento(i.nome)===k),f=fichas.find(q=>!q.teste&&semAcento(q.nome)===k);poe(f?'f:'+f.id:x&&(x.ficha||x.nv)?'c:'+x.id:'n:'+t.sensei,t.sensei,'sensei de time',t.img||x?.img||'',3)}
  for(const f of fichas)if(!f.teste&&!f.morto)poe('f:'+f.id,f.nome,`ficha, nv ${f.nivel}`,aparImg(f,'menu'),1);
  for(const x of ARQ.itens)if(['ind','ini'].includes(x.pasta)&&(x.ficha||x.nv))poe('c:'+x.id,x.nome,`${x.pasta==='ini'?'inimigo':'Cofre'}, nv ${x.ficha?.nivel||x.nv}`,aparImg(x,'menu'),x.pasta==='ind'?2:0);
  return L;
}
/* põe alguém na arena a partir da escolha acima */
function hubPoe(ref,lado,{chefe=0,nv=40,estilo='nin',vez=0}={}){
  const [k,...r]=String(ref).split(':'),id=r.join(':');let L=null;
  if(k==='f'){const f=fichas.find(x=>x.id===id);if(!f)return null;L=lutadorDeFicha(f,lado);encheLutador(L);AR.comb.push(L)}
  else if(k==='c'){const x=ARQ.itens.find(i=>i.id===id);if(!x)return null;const n=AR.comb.length;inimigoPraArena(x,{lado,chefe});L=AR.comb[n]}
  else{L=npc(id||'Adversário',nv,estilo,lado,chefe);AR.comb.push(L)}
  if(L&&vez)L.chefe=true;return L;
}
/* ---------- montagem: regra da luta ---------- */
function lobbyRegras(){
  const S=AR.sino,s=S&&sinoSensei(AR);
  return `<div class="lbRg"><label>Regra<select data-lb="regra">${[['','Luta de verdade'],['sino','Teste do sino'],['ami','Treino amistoso']].map(([k,n])=>`<option value="${k}"${(S?'sino':AR.amistosa?'ami':'')===k?' selected':''}>${n}</option>`).join('')}</select></label>
    ${S?`${s?`<span class="lbSen"><small>Sensei</small><b>${esc(s.nome)}</b></span>`:`<label class="falta">Falta o sensei<select data-lb="sensei"><option value="">Escolher…</option>${hubGente().sort((a,b)=>b.alto-a.alto).filter(x=>!AR.comb.some(c=>semAcento(c.nome)===semAcento(x.n))).map(x=>`<option value="${esc(x.ref)}">${esc(x.n)} (${esc(x.d)})</option>`).join('')}</select></label>`}
      <label>Sinos<input type="number" min="1" max="9" data-lb="n" value="${S.n}"></label><label>Rodadas<input type="number" min="1" max="60" data-lb="prazo" value="${S.prazo}"></label><label>Dificuldade<select data-lb="dt">${[['leve','Leve'],['normal','Normal'],['duro','Pesada']].map(([k,n])=>`<option value="${k}"${S.dt===k?' selected':''}>${n}</option>`).join('')}</select></label>`:`<p>${AR.amistosa?'Quem cai não morre nem se fere, e a ficha sai como entrou.':'Dano, ferida e chakra gastos vão pra ficha no fim.'}</p>`}</div>`;
}
document.addEventListener('change',e=>{const t=e.target,k=t.dataset?.lb;if(!k||!AR||!ehMestre())return;snapshot();
  if(k==='regra'){delete AR.sino;delete AR.amistosa;if(t.value==='sino'){const n=AR.comb.filter(c=>c.lado==='a'&&!c.mestreDe).length;AR.sino=sinoNovo({n:Math.max(1,n-1)})}else if(t.value==='ami')AR.amistosa=true}
  else if(k==='sensei'){const L=t.value&&hubPoe(t.value,'i',{vez:1});if(L){AR.sino.dono=L.id;L.chefe=true}}
  else if(AR.sino){const q=sinoNovo({...AR.sino,[k]:t.value});AR.sino[k]=q[k]}
  salvaAR();rArena()});

/* ---------- a janela ---------- */
novaLuta=function(){
  if(!ehMestre())return;
  const E={tipo:'',lugar:'treino',time:'',quem:new Set(),adv:'',nome:'',nv:20,estilo:'tai',qtd:3,ch:1,cen:'',ini:'a',S:{n:2,prazo:8,dt:'normal'},q:''};
  const m=modal('<div id="hub"></div>');m.classList.add('a7M','hubM');const R=$('#hub',m),FF=fichas.filter(f=>!f.teste&&!f.morto),times=[...new Set(FF.map(f=>f.time).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt',{numeric:true})),G=hubGente();let guard=null;
  /* sem luta aberta o site sai da arena e fecha as janelas: abre a janela de novo, já atualizada */
  const hubVolta=()=>{if(atual==='arena')rArena();if(m.isConnected&&!m.classList.contains('modalSaindo')){guard=null;passo1()}else novaLuta()};
  const passo1=()=>{
    R.innerHTML=`<h2>Nova arena</h2>${AR?`<section class="hbAberta"><div><small>Aberta agora</small><b>${esc(AR.nome)}</b><span>${AR.comb.filter(c=>!c.mestreDe).length} dentro, ${(AR.ordem||[]).length?'rodada '+AR.rodada:'ainda não começou'}</span></div><button type="button" class="bt" data-h="entra">Entrar nela</button><button type="button" class="bt" data-h="guarda">Guardar</button><button type="button" class="bt red" data-h="fecha">Apagar</button><p>Criar outra guarda essa aqui. Nada se perde.</p></section>`:''}
      <h3>Como vai ser essa luta?</h3><div class="hbTipos">${HUB_TIPOS.map(([k,kj,n,d])=>`<button type="button" data-tipo="${k}"><i aria-hidden="true">${kj}</i><b>${n}</b><span>${d}</span></button>`).join('')}</div>
      <div id="hbG"></div>`;pintaG()};
  const pintaG=()=>{const B=$('#hbG',R);if(!B)return;if(guard===null){B.innerHTML='';hubLista().then(L=>{guard=L;pintaG()},()=>{guard=[]});return}
    B.innerHTML=guard.length?`<h3>Guardadas</h3><ul class="hbGu">${guard.map(x=>`<li><div><b>${esc(x.nome)}</b><span>${+x.n||0} dentro, ${x.rodada?'rodada '+(+x.rodada):'não começou'} · ${quando(+x.em||0)}</span></div><button type="button" class="bt mini pri" data-abre="${esc(x.id)}">Abrir</button><button type="button" class="bt mini red" data-apaga="${esc(x.id)}">Apagar</button></li>`).join('')}</ul>`:''};
  const T=()=>HUB_TIPOS.find(x=>x[0]===E.tipo),time=()=>MURAL().times?.[E.time];
  const escTime=t=>{E.time=t;E.quem=new Set(FF.filter(f=>f.time===t).map(f=>f.id));E.S.n=Math.max(1,E.quem.size-1);const s=time()?.sensei;if(E.tipo==='sino'&&s)E.adv=G.find(x=>semAcento(x.n)===semAcento(s))?.ref||E.adv};
  const passo2=()=>{
    const t=T(),k=E.tipo,adv=['sino','duelo','chefe'].includes(k),q=semAcento(E.q),L=adv?G.filter(x=>!E.quem.has(x.ref.slice(2))||x.ref[0]!=='f').filter(x=>!q||semAcento(x.n+' '+x.d).includes(q)).sort((a,b)=>(b.ref===E.adv)-(a.ref===E.adv)||(k==='sino'?b.alto-a.alto:0)).slice(0,40):[];
    const y=m.firstElementChild.scrollTop;
    R.innerHTML=`<h2><button type="button" class="hbVolta" data-h="volta" aria-label="Voltar">←</button><i aria-hidden="true">${t[1]}</i>${t[2]}</h2>
      ${k==='pronto'?`<div class="hbCen">${CENARIOS.map(c=>`<button type="button" data-cen="${c.id}" aria-pressed="${E.cen===c.id}"><img src="${esc(c.fundo)}" alt="" loading="lazy"><b>${esc(c.n)}</b><small>${esc(c.arco)}</small></button>`).join('')}</div>${E.cen?`<p class="trv">${esc(CENARIOS.find(c=>c.id===E.cen).nota)}</p>`:''}`
      :`<h3>Onde</h3><div class="hbLug">${HUB_LUGAR.map(([v,n])=>`<button type="button" data-lug="${v}" aria-pressed="${E.lugar===v}"><img src="${hubSrc(v)}" alt="" loading="lazy"><span>${n}</span></button>`).join('')}<button type="button" data-lug="" aria-pressed="${!E.lugar}"><span class="vz">Mesa vazia</span></button></div>`}
      <h3>${k==='duelo'?'Quem luta':'Quem entra'}</h3>${times.length?`<div class="hbTimes">${times.map(x=>`<button type="button" class="chip${E.time===x?' on':''}" data-time="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:''}
      <div class="hbQuem">${FF.map(f=>`<button type="button" data-quem="${esc(f.id)}" aria-pressed="${E.quem.has(f.id)}"><img src="${esc(retratoDe(f,'menu'))}" alt=""><span>${esc(f.nome)}<small>nv ${+f.nivel||1}</small></span></button>`).join('')||'<p class="trv">Nenhuma ficha na mesa.</p>'}</div>
      ${adv?`<h3>${{sino:'Quem é o sensei',duelo:'Contra quem',chefe:'Quem é o chefe'}[k]}</h3><input type="search" class="busca" data-hq placeholder="Buscar nas fichas e no Cofre" value="${esc(E.q)}"><div class="hbQuem adv">${L.map(x=>`<button type="button" data-adv="${esc(x.ref)}" aria-pressed="${E.adv===x.ref}">${x.img?`<img src="${esc(x.img)}" alt="">`:'<i aria-hidden="true">忍</i>'}<span>${esc(x.n)}<small>${esc(x.d)}</small></span></button>`).join('')}<button type="button" data-adv="n:" aria-pressed="${E.adv==='n:'}"><i aria-hidden="true">新</i><span>Criar na hora<small>só nome e nível</small></span></button></div>`:''}
      ${E.adv==='n:'&&adv||k==='bando'?`<div class="campos"><div class="campo"><label>${k==='bando'?'Nome dos inimigos':'Nome'}<input data-e="advN" maxlength="40" value="${esc(E.advN||(k==='bando'?'Ninja renegado':'Adversário'))}"></label></div><div class="campo"><label>Nível<input type="number" min="1" max="100" data-e="nv" value="${E.nv}"></label></div><div class="campo"><label>Estilo<select data-e="estilo">${Object.entries(NPC_TIPO).map(([v,n])=>`<option value="${v}"${E.estilo===v?' selected':''}>${n[0]}</option>`).join('')}</select></label></div>${k==='bando'?`<div class="campo"><label>Quantos<input type="number" min="1" max="12" data-e="qtd" value="${E.qtd}"></label></div>`:''}</div>`:''}
      ${k==='chefe'?`<div class="campo"><label>Força do chefe<select data-e="ch">${CHEFE_NIVEIS.map((c,i)=>`<option value="${i+1}"${+E.ch===i+1?' selected':''}>${c.n}: vida ×${String(c.vida).replace('.',',')}${c.acao?' e +1 ação':''}</option>`).join('')}</select></label></div>`:''}
      ${k==='sino'?`<h3>Regras do teste</h3><div class="campos">${sinoCampos(E.S)}</div><p class="trv">Pegar o sino gasta 1 ação e pede estar a até ${SINO_PERTO} m. Cada colega que agiu contra o sensei há pouco dá +${SINO_AJUDA} no dado: sozinho é quase impossível, em time dá.</p>`:''}
      <div class="campos"><div class="campo"><label>Nome da arena<input data-e="nome" maxlength="60" value="${esc(E.nome)}" placeholder="${esc(k==='pronto'?CENARIOS.find(c=>c.id===E.cen)?.n||'Escolha o cenário':t[2])}"></label></div><div class="campo"><label>Quem começa<select data-e="ini"><option value="a"${E.ini==='a'?' selected':''}>Os players</option><option value="i"${E.ini==='i'?' selected':''}>${k==='sino'?'O sensei':'O outro lado'}</option></select></label></div></div>
      <div class="ljPe"><button type="button" class="bt pri" data-h="cria">Montar a arena</button><button type="button" class="bt" data-fecha>Cancelar</button>${AR?`<small class="hbAviso">${esc(AR.nome)} vai pra Guardadas.</small>`:''}</div>`;m.firstElementChild.scrollTop=y};
  const cria=async b=>{
    const k=E.tipo;if(k==='pronto'&&!E.cen)return toast('Escolha o cenário.');if(['sino','duelo','chefe'].includes(k)&&!E.adv)return toast({sino:'Escolha o sensei.',duelo:'Escolha o adversário.',chefe:'Escolha o chefe.'}[k]);if(k==='duelo'&&E.quem.size!==1)return toast('No duelo entra um ninja só do seu lado.');
    b.disabled=true;try{if(AR)await hubGuarda()}catch(x){b.disabled=false;return toast(x.message)}
    AR=MOTOR.novaArena(E.nome.trim()||(k==='pronto'?CENARIOS.find(c=>c.id===E.cen).n:T()[2]));AR.ini=E.ini;arHist=[];
    if(k!=='pronto'){const l=HUB_LUGAR.find(x=>x[0]===E.lugar),M=mesaDoAR();Object.assign(M,{fundo:l?hubSrc(l[0]):'',w:l?l[2]:30,h:l?l[3]:20,m:1.5,escuro:0});if(E.lugar==='ponte')M.clima={t:'nevoa',h:'dia'}}
    for(const id of E.quem)hubPoe('f:'+id,'a');const nm=(E.advN||'').trim(),ref=E.adv==='n:'?'n:'+(nm||'Adversário'):E.adv;
    if(k==='pronto')aplicaCenario(E.cen);
    if(k==='sino'){const L=hubPoe(ref,'i',{nv:+E.nv,estilo:E.estilo,vez:1});AR.sino=sinoNovo({...E.S,dono:L?.id})}
    if(k==='duelo'){hubPoe(ref,'i',{nv:+E.nv,estilo:E.estilo});AR.amistosa=true}
    if(k==='chefe')hubPoe(ref,'i',{chefe:+E.ch||1,nv:+E.nv,estilo:E.estilo,vez:1});
    if(k==='bando')for(let i=1,n=Math.max(1,Math.min(12,+E.qtd||1));i<=n;i++)hubPoe('n:'+(nm||'Ninja renegado')+(n>1?' '+i:''),'i',{nv:Math.max(1,Math.min(100,+E.nv||20)),estilo:E.estilo});
    salvaAR();m.remove();sfx('gongo');hubEntra()};
  R.addEventListener('input',e=>{const t=e.target;if(t.dataset.e)E[t.dataset.e]=t.value;if(t.dataset.sc)Object.assign(E.S,sinoLe(R));if(t.dataset.hq!==undefined){E.q=t.value;const c=t.selectionStart;passo2();const n=$('[data-hq]',R);n.focus();n.setSelectionRange(c,c)}});
  R.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.tipo){E.tipo=d.tipo;E.adv='';if(times.length===1)escTime(times[0]);if(d.tipo==='pronto')E.cen='';sfx('hover');passo2();m.firstElementChild.scrollTop=0;return}
    if(d.lug!==undefined&&b.hasAttribute('data-lug')){E.lugar=d.lug;return passo2()}if(d.cen){E.cen=d.cen;return passo2()}
    if(d.time){escTime(d.time);return passo2()}
    if(d.quem){if(E.tipo==='duelo')E.quem=new Set([d.quem]);else{E.quem.has(d.quem)?E.quem.delete(d.quem):E.quem.add(d.quem);E.S.n=Math.max(1,E.quem.size-1)}if(E.adv==='f:'+d.quem)E.adv='';E.time='';return passo2()}
    if(d.adv){E.adv=d.adv;return passo2()}
    if(d.abre){b.disabled=true;try{await hubAbre(d.abre);m.remove();toast('Arena de volta na mesa')}catch(x){b.disabled=false;toast(x.message)}return}
    if(d.apaga){if(!await kfConfirma('Apagar essa arena guardada? Não dá pra desfazer.'))return;try{await hubApaga(d.apaga);guard=guard.filter(x=>x.id!==d.apaga);pintaG()}catch(x){toast(x.message)}return}
    if(d.h==='volta')return passo1();if(d.h==='entra'){m.remove();return hubEntra()}if(d.h==='cria')return cria(b);
    if(d.h==='guarda'){b.disabled=true;try{await hubGuarda();hubVolta();toast('Guardada. Dá pra abrir de novo aqui.')}catch(x){b.disabled=false;toast(x.message)}return}
    if(d.h==='fecha'){if(!await kfConfirma(`Apagar "${AR.nome}"? O que rolou nela não vai pras fichas.`))return;try{await NUVEM.apaga(AR.id);AR=null;arHist=[];hubVolta()}catch(x){toast(x.message)}}
  });
  passo1();return m;
};
