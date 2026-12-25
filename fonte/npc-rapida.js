/* ===== NPC: ficha rápida do mestre, NPC no mural de ninjas e o cartão que o player vê =====
   A conta é sempre a da arena: com luta aberta usa o combatente de verdade (MOTOR.previa e terminaCombate);
   fora dela monta o mesmo lutador que a arena montaria e usa MOTOR.golpeSolto.
   Referência de NPC: "c:<combatente>", "f:<ficha>", "x:<item do Cofre>", "b:f:<chave>" ou "b:b:<modelo>" do banco. */
const NR={at:null,abertos:[],alvo:{},exp:{},res:null,rolos:[],fala:{},rank:'C',volta:null};

/* ---------- achar o NPC e a ficha dele ---------- */
const nrLimpa=f=>{const {texto,segredo,grupo,tags,...r}=JSON.parse(JSON.stringify(f));return r};
const nrModelo=id=>bancoTodos().find(m=>m.id===id);
/* ficha de um item do Cofre: a que veio nele, a do banco com o mesmo id ou a montada pelo nível */
function npcFichaDeItem(x){
  if(!x||!['ind','ini'].includes(x.pasta))return null;
  if(x.ficha&&typeof x.ficha==='object')return nrLimpa(x.ficha);
  const k=String(x.id||'').replace(/^sem-/,'');
  if(Object.hasOwn(BANCO_FICHAS,k))return nrLimpa(BANCO_FICHAS[k]);
  const m=nrModelo(k),nv=+x.nv||m?.nv;if(!nv)return null;
  return {...fichaDeNpc(x.nome,nv,x.estilo||m?.tipo||'tai',m?.jt),id:'npc-'+(m?m.id:slug(x.nome))};
}
const nrFoto=(f,x,k)=>x?.img||f?.ret||(k&&bancoFoto((Object.hasOwn(BANCO_FICHAS,k)?'f:':'b:')+k))||aparImg(x,'menu')||aparImg(f,'menu')||(k&&aparImg({id:k},'menu'))||'';
/* a ficha que já vive na mesa (a do mural) vale mais que a cópia do Cofre: é nela que a vida e a ferida ficam */
const nrViva=(id,arqId)=>fichas.find(f=>f.npc&&!f.pubNpc&&(arqId&&f.arqId===arqId||id&&f.id===id));
const nrNaLuta=({f,x})=>AR?.comb.find(c=>f&&c.fichaId===f.id||x&&c.cofreId===x.id||f&&f.id!=='npc'&&c.fichaNpc?.id===f.id);
const nrEhNpc=c=>!!c&&tipoLutador(c)[0]!=='pl';
const nrChefe=(L,n,vida)=>{const cn=CHEFE_NIVEIS[(+n||0)-1];if(vida>0)L.st.vidaMax=Math.round(vida);if(cn){L.chefe=true;L.st.vidaMax=Math.round(L.st.vidaMax*cn.vida);if(cn.acao)L.st.acoes=Math.min(4,(L.st.acoes||1)+1)}if(cn||vida>0)L.vida=L.st.vidaMax;return L};
function nrResolve(ref){
  const [t,...r]=String(ref||'').split(':'),id=r.join(':');
  if(t==='c'){const c=AR&&MOTOR.achar(AR,id);if(!c)return null;const f=a7Ficha(c)||c.fichaNpc||null,x=ARQ.itens.find(i=>i.id===c.cofreId)||ARQ.itens.find(i=>f?.arqId&&i.id===f.arqId)||null;
    return {ref,c,luta:true,f,x,nome:c.nome,img:a7Img(c)||nrFoto(f,x),kj:c.kanji}}
  let f=null,x=null,ch=0,vida=0,k='';
  if(t==='f'){f=fichas.find(q=>q.id===id&&!q.pubNpc);x=ARQ.itens.find(i=>f?.arqId&&i.id===f.arqId)||null;ch=f?.chefe}
  else if(t==='x'){x=ARQ.itens.find(i=>i.id===id);f=npcFichaDeItem(x);ch=x?.chefe;vida=x?.ficha?0:+x?.vida||0;k=String(x?.id||'').replace(/^sem-/,'')}
  else if(t==='b'){const [tp,q]=[id[0],id.slice(2)];k=q;if(tp==='f')f=Object.hasOwn(BANCO_FICHAS,q)?nrLimpa(BANCO_FICHAS[q]):null;else{const m=nrModelo(q);if(m){f={...fichaDeNpc(m.nome,m.nv,m.tipo,m.jt),id:'npc-'+m.id,est:{kanji:m.kanji}};ch=m.chefe}}}
  if(!f)return null;
  let c;try{c=nrChefe(lutadorDeFicha(f,'i'),ch,vida)}catch(e){console.error(e);return null}
  if(t!=='f'){c.fichaId=null;c.fichaNpc=f}
  return {ref,c,luta:false,f,x,k,ch,nome:x?.nome||f.nome,img:nrFoto(f,x,k),kj:x?.kanji||f.est?.kanji||c.kanji};
}
/* se o NPC já está lutando, ou já tem ficha viva na mesa, abre essa */
function nrMelhor(ref){
  if(ref.startsWith('c:'))return ref;const o=nrResolve(ref);if(!o)return ref;
  const v=ref.startsWith('f:')?null:nrViva(o.f?.id,o.x?.id),c=nrNaLuta({f:v||o.f,x:o.x});
  return c?'c:'+c.id:v?'f:'+v.id:ref;
}
/* todo NPC que dá pra abrir, sem repetir nome */
function nrTodos(){
  const V=new Set(),L=[],poe=(ref,nome,img,kj,d,busca,alto)=>{const k=semAcento(nome);if(!nome||V.has(k))return;V.add(k);L.push({ref,nome,img,kj:kj||'忍',d,busca:semAcento([nome,d,busca].join(' ')),alto})};
  for(const f of fichas)if(f.npc&&!f.pubNpc)poe('f:'+f.id,f.nome,nrFoto(f),f.est?.kanji,[f.patente,f.time||'sem time'].filter(Boolean).join(' · '),f.vila,3);
  for(const x of ARQ.itens){const f=npcFichaDeItem(x);if(f)poe('x:'+x.id,x.nome,nrFoto(f,x,String(x.id).replace(/^sem-/,'')),x.kanji||f.est?.kanji,[x.pasta==='ini'?'Inimigo':f.patente||'Cofre','nv '+f.nivel].join(' · '),[x.tags,f.vila,CLA(f.cla)?.n].join(' '),x.pasta==='ind'?2:1)}
  for(const [k,f] of Object.entries(BANCO_FICHAS))poe('b:f:'+k,f.nome,nrFoto(f,null,k),f.est?.kanji,[f.patente,'nv '+f.nivel].filter(Boolean).join(' · '),[f.vila,f.tags].join(' '),1);
  for(const m of bancoTodos())poe('b:b:'+m.id,m.nome,nrFoto({id:'npc-'+m.id},null,m.id),m.kanji,`Modelo rank ${m.rank} · nv ${m.nv}`,m.texto,0);
  return L;
}
/* Ctrl+K: o mestre cai na ficha rápida; o player, no cartão público de quem está no mural */
function npcBusca(){
  if(!ehMestre())return fichas.filter(f=>f.npc&&f.time).map(f=>({nome:f.nome,grupo:'NPC da vila',termos:[f.vila,f.time].join(' '),abrir:()=>npcCartao(f)}));
  const luta=(AR?.comb||[]).filter(c=>nrEhNpc(c)&&!c.caido).map(c=>({nome:c.nome,grupo:'Ficha rápida · na luta',termos:'npc',abrir:()=>abreNpcRapida('c:'+c.id)})),ja=new Set(luta.map(x=>semAcento(x.nome)));
  return [...luta,...nrTodos().filter(x=>!ja.has(semAcento(x.nome))).map(x=>({nome:x.nome,grupo:'Ficha rápida · '+x.d,termos:'npc '+x.busca,abrir:()=>abreNpcRapida(x.ref)}))];
}

/* ---------- contas de cada linha ---------- */
const nrSinal=b=>(b<0?'−':'+')+Math.abs(b);
const nrLados=(c,q)=>MOTOR.dadoDe?MOTOR.dadoDe(c,q):20,nrDado=(c,q)=>MOTOR.rolaDado?MOTOR.rolaDado(c,q):MOTOR.d20();
const nrAcaoSolta=(c,p)=>({...p,autor:c.id,rank:p.nomeTec?p.rank||'C':p.rank||NR.rank,maestria:p.maestria||'Intermediário',alvos:[]});
/* a mesma chamada que a folha da arena faz (a7Conta), com o mesmo pacote de opções */
const nrBonus=(o,p,alvo)=>MOTOR.bonusAtaque(o.luta?AR:{rodada:1,vez:0,ordem:[],comb:[o.c],mesa:{}},o.c,p.tipo,0,alvo||undefined,{maestria:p.maestria||'Intermediário',assinatura:!!p.assinatura,previa:true,nomeTec:p.nomeTec||'',distancia:!!p.distancia,armadilha:!!p.armadilha,fixo:!!p.fixo});
function nrInfo(o,p){
  const q={...p,...(!p.nomeTec?{rank:p.rank||NR.rank}:{})};
  if(o.luta)return a7Info(o.c,q);
  const ac=nrAcaoSolta(o.c,q),ef=MOTOR.efeitoJutsu(ac);
  return {ck:MOTOR.custoAcao(o.c,ac),pede:p.livre?0:MOTOR.acoesPede(o.c,ac),vida:MOTOR.vidaPaga(o.c,ac)||0,trava:'',kj:JT_KAN[naturezaJutsu(infoJutsu(p.nomeTec))]||p.ic||'術',
    num:[...A7_ATQ,'cura','escudo'].includes(p.tipo)&&!ef.semDano?Math.round((MOTOR.danoBase(o.c,p.tipo,ac.rank,p)||0)*(ef.mult||1)):0,rk:p.nomeTec&&p.rank||''};
}
function nrAlvoTxt(p){
  const ef=MOTOR.efeitoJutsu(p),d=infoJutsu(p.nomeTec),area=/área/i.test(d?.[3]||p.txt||'');
  if([...A7_ATQ,'controle','leitura'].includes(p.tipo)||a7Mira(p))return ef.distintos?'Até 3 inimigos':area?'Área':'Inimigo';
  if(p.tipo==='apoio')return JT_TATICOS[p.nomeTec]?.soProprio?'Ele mesmo':'Aliado';
  if(['cura','tratar'].includes(p.tipo))return 'Aliado';if(p.tipo==='escudo')return 'Aliados';
  return a7SemAlvo(p)?'Ele mesmo':'Livre';
}
function nrEfeito(o,p){
  if(p.nomeTec&&infoJutsu(p.nomeTec)){let c=null;try{c=dadosCartaJutsu(null,{n:p.nomeTec,m:p.maestria})}catch(e){}
    if(c){const L=c.chips.filter(([k,t])=>k!=='al'&&k!=='area'&&!(k==='dado'&&/no seu ataque \(/.test(t))).map(x=>x[1]);const t=JT_TATICOS[p.nomeTec]?.controle;if(t)L.unshift(t[0]+' '+t[1]+(t[1]>1?' turnos':' turno'));if(L.length)return L}
    const ta=JT_TATICOS[p.nomeTec]?.efeito;if(ta?.escudo)return ['Escudo de '+ta.escudo+'% da vida'];if(ta?.reducao)return ['−'+ta.reducao+'% de dano sofrido'];
    const tx=String(infoJutsu(p.nomeTec)[3]||'').split('. ')[0];return tx?[tx.length>70?tx.slice(0,68).trim()+'…':tx]:[]}
  if(p.perkNome)return [String(PK.find(e=>e[1]===p.perkNome)?.[1+MOTOR.perk(o.c,p.perkNome)]||p.txt||'').split(/(?<=\.) /)[0].slice(0,90)];
  return [p.sub||''].filter(Boolean);
}
const NR_GR=[['atq','Golpes','拳'],['jut','Jutsus','術'],['apo','Apoio','癒'],['util','Utilidade','技'],['alem','Além do Limite','極'],['perk','Perks de ação','技'],['item','Itens','具'],['livre','Livres','巻']];
function nrAcoes(o){
  const G=a7Grupos(o.c),out=Object.fromEntries(NR_GR.map(x=>[x[0],[]])),livre=p=>!p.nomeTec&&!p.item&&!p.perkNome&&['jutsu','genjutsu','cura','escudo','habil'].includes(p.tipo);
  for(const g of ['atq','jut','apo','alem','hab'])for(const p of G[g]){
    if(p.perkNome&&usoPerk(p.perkNome,MOTOR.perk(o.c,p.perkNome))==='p')continue;
    out[livre(p)?'livre':g!=='hab'?g:p.perkNome?'perk':p.item?'item':a7Util(p)?'util':'alem'].push({...p,id:g+'|'+(p.k&&!/^h\d+$/.test(p.k)?p.k:p.n)})}
  return out;
}

/* ---------- a tela ---------- */
function abreNpcRapida(ref){
  if(!ehMestre())return;
  ref=nrMelhor(ref);const o=nrResolve(ref);if(!o)return toast('Esse NPC não tem ficha pra abrir.');
  if(!ref.startsWith('c:')){NR.abertos=NR.abertos.filter(r=>r!==ref);NR.abertos.push(ref);if(NR.abertos.length>8)NR.abertos.shift()}
  if(NR.at!==ref)NR.res=null;NR.at=ref;
  let E=$('#npcR');
  if(!E){
    NR.volta=document.activeElement;E=document.createElement('aside');E.id='npcR';E.tabIndex=-1;E.setAttribute('role','dialog');E.setAttribute('aria-label','Ficha rápida de NPC');document.body.append(E);
    E.addEventListener('click',nrClique);E.addEventListener('change',nrMuda);
    /* some se a pessoa sair do modo mestre com ela aberta */
    document.documentElement.classList.add('comNpcR');
  }
  nrPinta(true);E.focus({preventScroll:true});sfx('aba');
}
function nrFecha(){const E=$('#npcR');if(!E)return;E.remove();NR.res=null;document.documentElement.classList.remove('comNpcR');if(NR.volta?.isConnected)NR.volta.focus({preventScroll:true})}
/* abas: quem está na luta e depois quem foi aberto à mão */
function nrAbas(){
  const L=(AR?.comb||[]).filter(nrEhNpc).map(c=>({ref:'c:'+c.id,nome:c.nome,img:a7Img(c),kj:c.kanji,c}));
  NR.abertos=NR.abertos.filter(r=>nrResolve(r));
  for(const r of NR.abertos){if(L.some(x=>x.ref===r)||nrMelhor(r)!==r)continue;const o=nrResolve(r);L.push({ref:r,nome:o.nome,img:o.img,kj:o.kj,solto:1})}
  return L;
}
const nrRosto=(img,kj)=>img?`<img src="${esc(img)}" alt="">`:`<i aria-hidden="true">${esc((kj||'忍').slice(0,2))}</i>`;
const nrBarra=(v,mx,cl)=>`<span class="nrBar ${cl}" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,v/Math.max(1,mx)*100))}%"></i></span>`;
function nrLinha(o,p,alvo){
  const f=nrInfo(o,p),tem=a7TemDado(p),b=tem?nrBonus(o,p,alvo):null,ab=!!NR.exp[p.id],ef=nrEfeito(o,p),on=NR.res?.ref===o.ref&&NR.res.id===p.id;
  const dano=f.num?`<b>${fmt(f.num)}</b><small>${p.tipo==='cura'?'cura':p.tipo==='escudo'?'escudo':'dano'}</small>`:'<small>sem dano</small>';
  return `<li class="nrL${ab?' ab':''}${on?' on':''}${f.trava?' trava':''}">
    <button type="button" class="nrN" data-nr="exp" data-id="${esc(p.id)}" aria-expanded="${ab}"><i aria-hidden="true">${esc(f.kj)}</i><span><b>${esc(p.n)}</b><small>${[f.rk&&'Rank '+f.rk,p.nomeTec&&!p.item&&!p.perkNome&&p.maestria].filter(Boolean).map(esc).join(' · ')||esc(p.perkNome?['','I','II','III'][MOTOR.perk(o.c,p.perkNome)]:p.item?'item':'golpe')}</small></span></button>
    <span class="nrC"><b>${f.ck?fmt(f.ck):'0'}</b><small>chakra${f.pede!==1?f.pede?' · '+f.pede+' ações':' · livre':''}</small></span>
    <span class="nrD">${tem?`<b>d${nrLados(o.c,'atk')}${nrSinal(b.b)}</b>`:'<b>–</b>'}<small>${tem?'dado':'sem dado'}</small></span>
    <span class="nrV">${dano}</span>
    <span class="nrA"><b>${esc(nrAlvoTxt(p))}</b><small>${f.trava?`<em>${esc(f.trava)}</em>`:ef.slice(0,2).map(esc).join(' · ')||'golpe simples'}</small></span>
    <button type="button" class="bt mini pri nrR" data-nr="rola" data-id="${esc(p.id)}" aria-label="${tem?'Rolar':'Usar'} ${esc(p.n)}">${tem?'Rolar':'Usar'}</button>
    ${ab?`<div class="nrDet">${p.txt||infoJutsu(p.nomeTec)?`<p>${esc(infoJutsu(p.nomeTec)?.[3]||p.txt)}</p>`:''}${ef.length>2?`<p>${ef.slice(2).map(esc).join(' · ')}</p>`:''}${b?.nota.length?`<p><b>No dado:</b> ${b.nota.map(esc).join(', ')}</p>`:''}${f.vida?`<p>Custa ${fmt(f.vida)} da própria vida.</p>`:''}${MOTOR.lembreteJutsu(p)?`<p>${esc(MOTOR.lembreteJutsu(p))}</p>`:''}</div>`:''}</li>`;
}
function nrPinta(topo){
  const E=$('#npcR');if(!E)return;
  if(!ehMestre())return nrFecha();
  let o=nrResolve(NR.at);
  if(!o){const L=nrAbas();if(!L.length)return nrFecha();NR.at=L[0].ref;NR.res=null;o=nrResolve(NR.at)}
  const c=o.c,f=o.f,ab=nrAbas(),G=nrAcoes(o),h=npcHistoria(o.k||f||o.x)||npcHistoria(o.x),rol=$('.nrCorpo',E)?.scrollTop||0,foco=E.contains(document.activeElement)&&document.activeElement.dataset;
  NR.lista=Object.values(G).flat();
  const A0=o.luta?AR:{rodada:1,vez:0,ordem:[],comb:[c],mesa:{}},def=k=>MOTOR.bonusDefesa(A0,c,k,0,null,{previa:true,tipoAtaque:'soco'}).b,vez=o.luta&&MOTOR.daVez(AR)?.id===c.id;
  const alvos=o.luta?AR.comb.filter(x=>x.id!==c.id&&!x.caido&&!x.mestreDe):[];let al=o.luta?a7C(NR.alvo[c.id]):null;
  if(o.luta&&(!al||al.caido)){al=(a7C(A7.foco)&&MOTOR.hostil(c,a7C(A7.foco))&&!a7C(A7.foco).caido?a7C(A7.foco):null)||alvos.find(x=>MOTOR.hostil(c,x))||null;if(al)NR.alvo[c.id]=al.id}
  const perks=PK.filter(e=>MOTOR.perk(c,e[1])).map(e=>[e[1],MOTOR.perk(c,e[1]),e.slice(2,2+MOTOR.perk(c,e[1])).join(' '),usoPerk(e[1],MOTOR.perk(c,e[1]))==='p']);
  const cla=CLA(f?.cla),cls=CLSF(c.st.cls),falas=h?.fala||[],fi=(NR.fala[o.ref]||0)%Math.max(1,falas.length);
  const est=[c.caido&&['Caído','Fora de combate'],MOTOR.feridaDe(c).n&&c.ferida&&['Ferimento '+MOTOR.feridaDe(c).n,feridaTxt(c)],c.modo&&['Estágio '+c.modo.est,c.modo.t+' turnos'],c.escudo?.v&&['Escudo '+fmt(c.escudo.v),''],...c.cond.map(k=>[k.n+(k.t<90?' '+k.t+'t':''),condTxt(k.n)]),...(c.lesoes||[]).map(n=>[n,lesaoTxt(n)]),...(c.efeitos||[]).filter(e=>e.t>0).map(e=>[e.n+' '+e.t+'t',''])].filter(Boolean);
  E.innerHTML=`<nav class="nrAbas" role="tablist" aria-label="NPCs abertos">${ab.map((x,i)=>`<button type="button" role="tab" data-nr="aba" data-ref="${esc(x.ref)}" aria-selected="${x.ref===o.ref}" class="${x.ref===o.ref?'on':''}${x.c?.caido?' caiu':''}" title="Alt+${i+1}"><span class="nrF">${nrRosto(x.img,x.kj)}</span><b>${esc(x.nome)}</b>${x.c?`<u style="width:${Math.max(0,Math.min(100,x.c.vida/x.c.st.vidaMax*100))}%"></u>`:''}${x.c&&MOTOR.daVez(AR)?.id===x.c.id?'<em>vez</em>':''}</button>`).join('')}</nav><button type="button" class="nrX" data-nr="fecha" aria-label="Fechar ficha rápida">✕</button>
  <div class="nrCorpo"><header class="nrCab"><span class="nrRet">${nrRosto(o.img,o.kj)}</span>
    <div class="nrId"><h2>${esc(o.nome)}</h2><p>${[c.chefe&&'Chefe',f?.patente,'Nível '+(c.nv||f?.nivel||1),cla&&f.cla!=='semcla'&&cla.n,cls?.n,f?.vila].filter(Boolean).map(esc).join(' · ')}</p>
      <div class="nrEst">${est.map(([n,t])=>`<span${t?` title="${esc(t)}"`:''}>${esc(n)}</span>`).join('')||'<small>Sem condição</small>'}</div></div>
    <dl class="nrNum"><div class="v"><dt>Vida</dt><dd><b>${fmt(c.vida)}</b> / ${fmt(c.st.vidaMax)}</dd>${nrBarra(c.vida,c.st.vidaMax,'v')}</div><div class="k"><dt>Chakra</dt><dd><b>${fmt(c.ck)}</b> / ${fmt(c.st.ckMax)}</dd>${nrBarra(c.ck,c.st.ckMax,'k')}</div></dl>
    <div class="nrDf"><div><small>Resistência</small><b>${fmt(c.st.res||0)}</b></div><button type="button" data-nr="def" data-k="esquiva" aria-label="Rolar desvio"><small>Desviar</small><b>${nrSinal(def('esquiva'))}</b></button><button type="button" data-nr="def" data-k="bloqueio" aria-label="Rolar defesa"><small>Defender</small><b>${nrSinal(def('bloqueio'))}</b></button><div><small>Ações</small><b>${vez?a7Restam(c)+' de ':''}${MOTOR.acoesDe(c)}</b></div></div></header>
  ${o.luta?`<div class="nrAlvos" role="group" aria-label="Alvo"><small>${vez?'Na vez. Alvo':'Alvo'}</small>${alvos.map(x=>`<button type="button" data-nr="alvo" data-id="${esc(x.id)}" aria-pressed="${al?.id===x.id}" class="${MOTOR.hostil(c,x)?'h':'a'}">${esc(x.nome)}<em>${Math.max(0,Math.round(x.vida/x.st.vidaMax*100))}%</em></button>`).join('')||'<span>Ninguém de pé.</span>'}</div>`:''}
  <div class="nrDuas"><div class="nrAcoes">${NR_GR.filter(([k])=>G[k].length).map(([k,n,kj])=>{const corpo=`<ul>${G[k].map(p=>nrLinha(o,p,al)).join('')}</ul>`;
      return k==='livre'?`<details class="nrG"${NR.livre?' open':''} data-nrlivre><summary><i aria-hidden="true">${kj}</i>${n}</summary><label class="nrRk">Rank<select data-nr="rank">${Object.keys(MOTOR.RKM).map(r=>`<option${r===NR.rank?' selected':''}>${r}</option>`).join('')}</select></label>${corpo}</details>`:`<section class="nrG"><h3><i aria-hidden="true">${kj}</i>${n}</h3>${corpo}</section>`}).join('')}</div>
    <div class="nrLado">
      ${h?`<section><h3>Tática</h3><p>${esc(h.tatica||h.habito||'')}</p>${falas.length?`<blockquote>${esc(falas[fi])}</blockquote>${falas.length>1?'<button type="button" class="bt mini" data-nr="fala">Outra fala</button>':''}`:''}</section>`:''}
      <section><h3>Perks e passivas</h3>${perks.map(([n,l,t,p])=>`<details><summary><b>${esc(n)}</b> ${['','I','II','III'][l]}${p?'<small>passiva</small>':''}</summary><p>${esc(t)}</p></details>`).join('')}${cla&&f.cla!=='semcla'?(cla.p||[]).map(p=>`<details><summary><b>${esc(p[0])}</b><small>clã</small></summary><p>${esc(p[1])}</p></details>`).join(''):''}${!perks.length&&(!cla||f?.cla==='semcla')?'<p>Nenhuma.</p>':''}</section>
      ${h?.gancho||h?.pub||o.x?.segredo?`<details class="nrMais"><summary>Quem é</summary>${h?.pub?`<p>${esc(h.pub)}</p>`:''}${h?.gancho?`<p><b>Gancho:</b> ${esc(h.gancho)}</p>`:''}${o.x?.segredo?`<p class="nrSeg"><b>Só você vê:</b> ${esc(o.x.segredo)}</p>`:''}</details>`:''}
    </div></div></div>
  <div class="nrRes${NR.res?.ref===o.ref?' tem':''}" aria-live="polite">${nrResHTML(o)}</div>
  <footer class="nrPe">${o.luta?(atual==='arena'?'<button type="button" class="bt" data-nr="px" data-k="lv">Vida e chakra</button><button type="button" class="bt" data-nr="px" data-k="lk">Condição</button>':'<button type="button" class="bt" data-nr="vai">Ir pra arena</button>'):AR?'<button type="button" class="bt pri" data-nr="manda">Mandar pra arena</button>':''}${!o.luta&&o.ref.startsWith('f:')?'<button type="button" class="bt" data-nr="vida">Vida e chakra</button>':''}${f?.npc&&f.time?`<button type="button" class="bt" data-nr="tira">Tirar do ${esc(f.time)}</button>`:''}${apNrDono(o)?`<button type="button" class="bt" data-apnr="${esc(o.ref)}">Imagens e formas</button>`:''}<button type="button" class="bt" data-nr="cheia">Ficha completa</button></footer>`;
  $('.nrCorpo',E).scrollTop=topo?0:rol;
  {const on=$('.nrAbas .on',E),N=$('.nrAbas',E);if(on&&N.scrollWidth>N.clientWidth)N.scrollLeft=on.offsetLeft-60}
  $('[data-nrlivre]',E)?.addEventListener('toggle',e=>{NR.livre=e.target.open});
  if(foco?.nr)[...$$(`[data-nr="${foco.nr}"]`,E)].find(b=>b.dataset.id===foco.id&&b.dataset.k===foco.k&&b.dataset.ref===foco.ref)?.focus({preventScroll:true});
}

/* ---------- rolar ---------- */
/* pacote que a folha da arena usaria: a7Acao monta a ação igual, com o alvo e a defesa daqui */
const nrPacote=(o,R)=>({a:o.c.id,cmd:R.p,rank:R.p.nomeTec?'':NR.rank,alvos:R.alvo?[R.alvo]:[],def:R.alvo?{[R.alvo]:{tipo:R.def||'nenhuma',d:R.dd||'',rank:'C'}}:{},d:R.d||'',bx:0});
function nrRola(o,p){
  const c=o.c,tem=a7TemDado(p),R={ref:o.ref,id:p.id,p,em:Date.now()};
  if(o.luta){let al=a7C(NR.alvo[c.id]);
    if(a7SemAlvo(p))al=null;else if(!al||!a7Pode(c,p,al)){al=a7Pode(c,p,c)?c:AR.comb.filter(x=>a7Pode(c,p,x)).length===1?AR.comb.find(x=>a7Pode(c,p,x)):null;if(!al&&!a7AlvoLivre(p))return toast('Ninguém ao alcance desse comando.')}
    if(al){R.alvo=al.id;const pd=a7ReacaoPedida(al),x=pd||(al.defesaPreparada?{tipo:'bloqueio',d:al.defesaPreparada}:null);if(x&&tem){R.def=x.tipo;R.dd=x.d;R.pedida=pd?.id}}}
  if(tem)R.d=nrDado(c,'atk');
  NR.res=R;nrGuarda(o,R);sfx('dado');nrPinta();
  const D=$('#npcR .nrDado');if(D&&a7Anima())D.animate([{transform:'scale(1.3) rotate(10deg)'},{transform:'none'}],{duration:240,easing:'cubic-bezier(.2,1.6,.4,1)'});
}
function nrGuarda(o,R){if(!R.d)return;const b=R.b??nrBonus(o,R.p,R.alvo?a7C(R.alvo):null).b;NR.rolos.unshift(`${o.nome}, ${R.p.n}: ${Math.max(0,R.d+b)}`);NR.rolos.length=Math.min(4,NR.rolos.length)}
function nrResHTML(o){
  const R=NR.res;if(!R||R.ref!==o.ref)return `<p class="nrDica">${NR.rolos.length?'Últimos: '+NR.rolos.map(esc).join(' · '):'Toque em Rolar: o dado, o bônus e o dano saem com a conta da arena.'}</p>`;
  const p=R.p,c=o.c;
  if(R.defesa)return `<div class="nrPlaca"><b class="nrDado${R.d===20?' n20':R.d===1?' n1':''}">${R.d}</b><div class="nrTot"><small>${esc(p.n)} de ${esc(o.nome)}</small><b>${Math.max(0,R.d+R.b)}</b><span>${R.d} ${nrSinal(R.b)}${R.nota.length?' ('+R.nota.map(esc).join(', ')+')':''}</span></div></div><div class="nrBts"><button type="button" class="bt mini" data-nr="def" data-k="${R.defesa}">Rolar de novo</button></div>`;
  const f=nrInfo(o,p),tem=a7TemDado(p),alvo=R.alvo?a7C(R.alvo):null,atq=A7_ATQ.includes(p.tipo);let meio='',b=null;
  if(tem)b=nrBonus(o,p,alvo);
  if(o.luta){
    const ac=a7Acao(nrPacote(o,R));
    if(atq&&alvo){const v=MOTOR.previa(AR,c,ac,alvo),k=v.fim?.k,ad=a7C(v.alvoDano)||alvo,dn=v.fim?.dano||0,cai=Math.max(0,ad.vida-Math.max(0,dn-v.escudo));R.calc=dn;
      meio=`<div class="nrDn ${k?'ok':'nao'}"><small>${k?{crit:'Crítico',critBloq:'Crítico bloqueado',bloq:'Bloqueado',raspao:'Raspão',acerto:'Acerta'}[k]:R.d===1?'Falha natural':'Escapa'} · ${esc(alvo.nome)}</small><b>${fmt(dn)}</b><span>${dn?cai?'sobra '+fmt(cai)+' de vida':'derruba':'sem dano'}</span></div>`;
      if(v.avisos.length)meio+=`<p class="nrAv">${esc(v.avisos.join(' · '))}</p>`}
    else if(p.tipo==='cura'&&alvo){const v=MOTOR.previaCura(c,alvo,ac.rank);meio=`<div class="nrDn ok"><small>Cura · ${esc(alvo.nome)}</small><b>+${fmt(v.v)}</b><span>vai a ${fmt(Math.min(alvo.st.vidaMax,alvo.vida+v.v))}</span></div>`}
    else if(p.tipo==='escudo')meio=`<div class="nrDn ok"><small>Escudo · ${esc(alvo?.nome||'')}</small><b>${fmt(f.num)}</b><span>3 turnos</span></div>`;
    else meio=`<div class="nrDn"><small>${esc(p.n)}${alvo?' · '+esc(alvo.nome):''}</small><span>${esc(nrEfeito(o,p).join(' · ')||'O efeito vai pro registro da luta.')}</span></div>`;
  }else if(atq){const ac=nrAcaoSolta(c,p),g0=MOTOR.golpeSolto(c,ac),crit=R.d>=g0.critMin,g=crit?MOTOR.golpeSolto(c,ac,{crit:true}):g0;R.calc=R.d===1?0:g.total;
    meio=`<div class="nrDn ${R.d===1?'nao':'ok'}"><small>${R.d===1?'Falha natural':crit?'Crítico':'Se acertar'}</small><b>${fmt(R.calc)}</b><span>antes da resistência</span></div>`}
  else meio=`<div class="nrDn"><small>${esc(p.n)}</small>${f.num?`<b>${fmt(f.num)}</b>`:''}<span>${esc(nrEfeito(o,p).join(' · '))}</span></div>`;
  const vez=o.luta&&MOTOR.turnoDe(AR,c),porque=!o.luta?'':!vez?'Não é a vez dele':f.trava;
  const defs=o.luta&&tem&&alvo?MOTOR.defesasDe(AR,alvo,a7Acao({...nrPacote(o,R),def:{}}),c):[];
  const bts=`<div class="nrBts">${o.luta?`<button type="button" class="bt mini pri" data-nr="aplica"${porque?' disabled':''}>${porque?esc(porque):'Aplicar na luta'}</button>`:''}${tem?`<button type="button" class="bt mini" data-nr="rola" data-id="${esc(p.id)}">Rolar de novo</button>`:''}${vez&&atual==='arena'&&!f.trava?'<button type="button" class="bt mini" data-nr="guia">Ajustar na arena</button>':''}</div>`;
  return `<div class="nrPlaca">${tem?`<b class="nrDado${R.d===nrLados(c,'atk')?' n20':R.d===1?' n1':''}">${R.d}</b><div class="nrTot"><small>${esc(p.n)}</small><b>${Math.max(0,R.d+b.b)}</b><span>${R.d} ${nrSinal(b.b)}</span></div>`:''}${meio}${bts}</div>
    ${defs.length>1?`<div class="nrDefs" role="group" aria-label="Defesa de ${esc(alvo.nome)}"><small>Defesa de ${esc(alvo.nome)}${R.pedida?', pedida pelo player':''}</small>${defs.map(k=>`<button type="button" data-nr="dk" data-k="${k}" aria-pressed="${(R.def||'nenhuma')===k}">${esc(k==='nenhuma'?'Nada':A7_DEF[k]?.[1]||MOTOR.DEFS[k])}${(R.def===k&&R.dd)?` <em>${R.dd}</em>`:''}</button>`).join('')}</div>`:''}`;
}
async function nrAplica(o){
  const R=NR.res;if(!R||!o.luta||!MOTOR.turnoDe(AR,o.c))return;
  const ac=a7Acao(nrPacote(o,R));
  if(R.p.perkNome&&perkNoMestre(o.c,R.p.perkNome))return abreResolucaoPerk(ac);
  if(R.pedida)A7.usados.add(R.pedida);
  const marca='npcR:'+Date.now();await terminaCombate(ac,marca);
  if(estadoCombate.ultimo!==marca){if(R.pedida)A7.usados.delete(R.pedida);return}
  estadoCombate.ultimo='Golpe registrado na luta.';NR.res=null;toast(R.p.n+' aplicado');
  /* a vez passou pra outro NPC: a ficha acompanha */
  const v=MOTOR.daVez(AR);if(v&&v.id!==o.c.id&&nrEhNpc(v))NR.at='c:'+v.id;nrPinta();
}
function nrClique(e){
  const b=e.target.closest('[data-nr]');if(!b||b.tagName==='SELECT')return;const k=b.dataset.nr,o=nrResolve(NR.at),p=NR.lista?.find(x=>x.id===b.dataset.id);
  if(k==='fecha')return nrFecha();if(!o)return nrPinta();
  if(k==='aba'){NR.at=b.dataset.ref;NR.res=null;sfx('aba');return nrPinta(true)}
  if(k==='exp'){NR.exp[b.dataset.id]=!NR.exp[b.dataset.id];return nrPinta()}
  if(k==='alvo'){NR.alvo[o.c.id]=b.dataset.id;NR.res=null;return nrPinta()}
  if(k==='rola')return p&&nrRola(o,p);
  if(k==='def'){const q=b.dataset.k,A=o.luta?AR:{rodada:1,vez:0,ordem:[],comb:[o.c],mesa:{}},x=MOTOR.bonusDefesa(A,o.c,q,0,null,{previa:true,tipoAtaque:'soco'});
    const R=NR.res={ref:o.ref,id:'def',defesa:q,p:{n:q==='esquiva'?'Desvio':'Defesa'},d:nrDado(o.c,'def'),b:x.b,nota:x.nota};nrGuarda(o,R);sfx('dado');return nrPinta()}
  if(k==='dk'){const R=NR.res,al=a7C(R?.alvo);if(!al)return;R.def=b.dataset.k;R.pedida=null;R.dd=['nenhuma','madeira','muralha'].includes(R.def)?'':nrDado(al,'def');sfx('dado');return nrPinta()}
  if(k==='aplica')return nrAplica(o);
  if(k==='fala'){NR.fala[o.ref]=(NR.fala[o.ref]||0)+1;return nrPinta()}
  if(k==='px'){const x=$(`#arCorpo .arCampo [data-${b.dataset.k}="${CSS.escape(o.c.id)}"]`);return x?x.click():toast('Abra a arena pra mexer nisso.')}
  if(k==='vai'){nrFecha();return ir('arena')}
  if(k==='guia'){const R=NR.res,tp=[...A7_ATQ,'controle'].includes(R.p.tipo)?['soco','arma','tecnica'].includes(R.p.tipo)&&!R.p.nomeTec||R.id.startsWith('atq')?'soco':'jutsu':R.id.startsWith('apo')?'cura':'item';
    nrFecha();const v=MOTOR.daVez(AR);iniciaGuia(tp);const g=escolhaGuia;if(!g||v?.id!==o.c.id)return;const cmd=g.opcoes?.find(q=>q.n===R.p.n&&q.tipo===R.p.tipo);if(cmd){g.cmd=cmd;g.escolheu=true}
    if(R.alvo)selecionaGuia(R.alvo);if(R.d){g.d=R.d;g.passo='dado'}if(R.alvo&&R.def)g.def[R.alvo]={tipo:R.def,d:R.dd||'',rank:'C'};a7Guia();return}
  if(k==='vida')return nrVida(o);
  if(k==='tira'){npcTira(o.f);return nrPinta()}
  if(k==='manda')return nrManda(o);
  if(k==='cheia'){if(o.luta){editaLutador(o.c);return}if(o.ref.startsWith('f:')){nrFecha();return abreNinjaCheia(o.f.id)}if(o.x){nrFecha();return verArq(o.x)}
    return toast('Modelo do banco: guarde no Cofre ou ponha num time pra ter ficha própria.')}
}
function nrMuda(e){if(e.target.dataset.nr==='rank'){NR.rank=e.target.value;NR.res=null;NR.livre=true;nrPinta()}}
function nrVida(o){
  const f=o.f,k=calc(f),m=modal(`<h2>Vida e chakra</h2><div class="campos"><div class="campo"><label for="nrVd">Vida (máx. ${fmt(k.vida)})</label><input id="nrVd" type="number" min="0" max="${Math.round(k.vida)}" value="${f.vidaAt??Math.round(k.vida)}"></div><div class="campo"><label for="nrCk">Chakra (máx. ${fmt(k.ck)})</label><input id="nrCk" type="number" min="0" max="${Math.round(k.ck)}" value="${f.ckAt??Math.round(k.ck)}"></div></div><div class="nrBts"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-cheio>Encher</button><button class="bt" data-fecha>Cancelar</button></div>`);
  const poe=(v,c)=>{f.vidaAt=v;f.ckAt=c;f.em=Date.now();salvar();m.remove();nrPinta()},n=(id,mx)=>Math.max(0,Math.min(Math.round(mx),Math.round(+$(id,m).value)||0));
  $('[data-ok]',m).onclick=()=>poe(n('#nrVd',k.vida),n('#nrCk',k.ck));$('[data-cheio]',m).onclick=()=>{delete f.ferida;poe(null,null)};
}
function nrManda(o){
  if(!AR)return toast('Abra uma luta na arena primeiro.');
  if(o.x&&!o.ref.startsWith('f:'))return mandaPraArena(o.x);
  snapshot();const L=o.c;L.lado=o.f.time?'a':'i';if(o.img)L.ret=o.img;AR.comb.push(L);MOTOR.log(AR,`＋ ${L.nome} entrou na luta.`);salvaAR();rArena();toast(L.nome+(L.lado==='a'?' entrou do lado dos aliados':' entrou do lado dos inimigos'));
  NR.abertos=NR.abertos.filter(r=>r!==o.ref);NR.at='c:'+L.id;NR.res=null;nrPinta(true);
}
/* Esc fecha, [ e ] trocam, Alt+número vai direto. Com janela aberta por cima, as teclas são dela */
document.addEventListener('keydown',e=>{
  if(!$('#npcR')||$('.modal'))return;const dig=e.target.closest?.('input,textarea,select,[contenteditable]');
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();return nrFecha()}
  const L=nrAbas(),i=L.findIndex(x=>x.ref===NR.at);let j=-1;
  if(!dig&&!e.ctrlKey&&!e.metaKey&&(e.key==='['||e.key===']'))j=(i+(e.key===']'?1:-1)+L.length)%L.length;
  else if(e.altKey&&/^Digit[1-9]$/.test(e.code))j=+e.code.slice(5)-1;
  if(j<0||!L[j])return;e.preventDefault();e.stopImmediatePropagation();NR.at=L[j].ref;NR.res=null;sfx('aba');nrPinta(true);
},true);

/* ---------- NPC no mural ---------- */
const NR_PATS=['Estudante','Genin','Chunin','Jounin','ANBU','Kage','Nukenin','Civil'];
function npcPoeNoTime(ref,time,{sabe,patente,nome}={}){
  const o=nrResolve(ref);if(!o||!time)return null;let f=ref.startsWith('f:')?o.f:nrViva(o.f.id,o.x?.id);
  if(!f){
    f=JSON.parse(JSON.stringify(o.f));let id=f.id&&f.id!=='npc'?f.id:'npc-'+slug(o.nome);
    if(!/^(npc|canon)-/.test(id))id='npc-'+slug(id);
    for(let i=2,b=id;fichas.some(q=>q.id===id);i++)id=b+'-'+i;
    f.id=id;f.nome=o.nome;if(o.img)f.ret=o.img;if(o.kj)f.est={...(f.est||{}),kanji:o.kj};if(o.x)f.arqId=o.x.id;if(o.ch)f.chefe=+o.ch;f.vila=f.vila||'Konoha';f.iniOk=1;for(const k of ['mesa','dono','donoNome'])delete f[k];
    if(o.x?.mesa)f.mesa=o.x.mesa;fichas.push(f)}
  f.npc=1;f.time=String(time).slice(0,24);if(nome)f.nome=nome.slice(0,60);if(patente)f.patente=patente;if(sabe!==undefined)f.sabe=String(sabe).trim().slice(0,600);f.em=Date.now();
  salvar();return f;
}
function npcTira(f){
  if(!ehMestre()||!f?.npc||!f.time)return;const t=f.time;f.time='';f.em=Date.now();salvar();if(atual==='fichas')rMuralFichas();
  avisoAcao(`${f.nome} saiu do ${t}`,'Desfazer',()=>{f.time=t;f.em=Date.now();salvar();if(atual==='fichas')rMuralFichas();nrPinta()},7000);
}
function npcNoTime(time){
  if(!ehMestre())return;let q='';const sen=semAcento(MURAL().times[time]?.sensei||''),mt=semAcento(time);
  const m=modal(`<h2>NPC no ${esc(time)}</h2><p class="trv">Ele entra no mural junto dos players. A mesa vê retrato, nome, clã, patente e o que a vila sabe. Números e segredo ficam com você.</p><div id="ntJa"></div>
    <div class="campo"><label for="ntQ">Escolher do Cofre ou do banco</label><input id="ntQ" class="busca" type="search" placeholder="Nome, vila, clã ou patente"></div><div class="mtLista" id="ntL"></div>
    <div class="mtPe"><button type="button" class="bt" data-cria>Criar NPC novo</button><button type="button" class="bt" data-fecha>Fechar</button></div>`);
  m.classList.add('ntM');
  const ja=()=>{const J=fichas.filter(f=>f.npc&&f.time===time);$('#ntJa',m).innerHTML=J.length?`<h3>No time agora</h3><ul class="ntJa">${J.map(f=>`<li><span class="mfRosto">${mfRosto(nrFoto(f),f.est?.kanji)}</span><b>${esc(f.nome)}</b><button type="button" class="bt mini" data-ed="${esc(f.id)}">Editar cartão</button><button type="button" class="bt mini" data-tira="${esc(f.id)}">Tirar</button></li>`).join('')}</ul>`:''};
  const todos=nrTodos(),peso=x=>(x.busca.includes(mt)?10:0)+x.alto;
  const lista=()=>{const L=todos.filter(x=>(!q||x.busca.includes(q))&&!fichas.some(f=>f.npc&&f.time===time&&('f:'+f.id===x.ref||semAcento(f.nome)===semAcento(x.nome)))).sort((a,b)=>peso(b)-peso(a)||a.nome.localeCompare(b.nome,'pt'));
    $('#ntL',m).innerHTML=L.slice(0,60).map(x=>{const s=sen&&semAcento(x.nome)===sen;return `<button type="button" data-r="${esc(x.ref)}"${s?' disabled':''}><span class="mfRosto">${mfRosto(x.img,x.kj)}</span><span><b>${esc(x.nome)}</b><small>${s?'Já é o sensei, fica no cabeçalho':esc(x.d)}</small></span></button>`}).join('')||'<p>Ninguém com esse nome. Dá pra criar um novo.</p>'};
  $('#ntQ',m).oninput=e=>{q=semAcento(e.target.value.trim());lista()};
  m.addEventListener('click',e=>{const b=e.target.closest('[data-r],[data-tira],[data-ed],[data-cria]');if(!b)return;
    if(b.dataset.tira){npcTira(fichas.find(f=>f.id===b.dataset.tira));m.remove();return}
    m.remove();if(b.dataset.ed)return npcCartaoEdita('f:'+b.dataset.ed,time);if(b.dataset.r)return npcCartaoEdita(b.dataset.r,time);npcCriaPraTime(time)});
  ja();lista();
}
/* o que a mesa vai ver, conferido antes de entrar */
function npcCartaoEdita(ref,time){
  const o=nrResolve(ref);if(!o)return;const f=o.f,h=npcHistoria(o.k||f)||npcHistoria(o.x),tx=f.sabe??h?.pub??'',novo=!(f.npc&&f.time===time),pats=[...new Set([f.patente||'Genin',...NR_PATS])];
  const m=modal(`<h2>${novo?'Pôr no '+esc(time):'Cartão de '+esc(f.nome)}</h2><div class="ntPrev"><span class="mfRosto">${mfRosto(o.img,o.kj)}</span><div><b>${esc(o.nome)}</b><small>${esc([CLA(f.cla)?.n,f.vila||'Konoha'].filter(Boolean).join(' · '))}</small></div></div>
    <div class="campos"><div class="campo"><label for="ntN">Nome que a mesa vê</label><input id="ntN" maxlength="60" value="${esc(o.nome)}"></div><div class="campo"><label for="ntP">Patente que a mesa vê</label><select id="ntP">${pats.map(p=>`<option>${esc(p)}</option>`).join('')}</select></div></div>
    <div class="campo"><label for="ntS">O que a vila sabe</label><textarea id="ntS" maxlength="600" rows="5">${esc(tx)}</textarea></div>
    <div class="mtPe"><button type="button" class="bt pri" data-ok>${novo?'Pôr no time':'Salvar cartão'}</button><button type="button" class="bt" data-fecha>Cancelar</button></div>`);m.classList.add('ntM');
  $('[data-ok]',m).onclick=()=>{const g=npcPoeNoTime(ref,time,{sabe:$('#ntS',m).value,patente:$('#ntP',m).value,nome:$('#ntN',m).value.trim()});m.remove();if(!g)return;sfx('ok');toast(novo?`${g.nome} entrou no ${time}`:'Cartão salvo');if(atual==='fichas')rMuralFichas();nrPinta()};
}
function npcCriaPraTime(time){
  const nv=fichas.filter(f=>f.time===time&&!f.npc),med=nv.length?Math.round(nv.reduce((s,f)=>s+(+f.nivel||1),0)/nv.length):12,ops=(L,v)=>L.map(([k,n])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(n)}</option>`).join('');
  const m=modal(`<h2>NPC novo pro ${esc(time)}</h2><div class="campos"><div class="campo"><label for="ncN">Nome</label><input id="ncN" maxlength="60" placeholder="Vazio sorteia"></div><div class="campo"><label for="ncV">Nível</label><input id="ncV" type="number" min="1" max="100" value="${med}"></div>
    <div class="campo"><label for="ncC">Clã</label><select id="ncC"><option value="auto">Sorteado</option>${ops(CLAS.map(c=>[c.id,c.n]))}</select></div><div class="campo"><label for="ncS">Classe</label><select id="ncS"><option value="auto">Sorteada</option>${ops(CLS.map(c=>[c.id,c.n]))}</select></div></div>
    <p class="trv">A ficha sai completa, pelas regras dos players, e também fica guardada no Cofre, escondida.</p><div class="mtPe"><button type="button" class="bt pri" data-ok>Criar</button><button type="button" class="bt" data-fecha>Cancelar</button></div>`);
  $('[data-ok]',m).onclick=()=>{const f=gerarFichaNpc({nome:$('#ncN',m).value,nivel:$('#ncV',m).value,vila:nv[0]?.vila||'Konoha',cla:$('#ncC',m).value,cls:$('#ncS',m).value,papel:'elite'}),x={id:'a'+Date.now().toString(36),pasta:'ind',nome:f.nome,img:'',kanji:f.est.kanji,tags:`NPC · ${time}`,ver:'oculto',texto:'',segredo:'',ficha:f,nv:f.nivel};
    m.remove();if(!editaCofre())return toast('O Cofre ainda não abriu. Tente de novo em um instante.');
    ARQ.itens.push(x);const a=arqPasta;arqPasta='ind';salvaArq();arqPasta=a;npcCartaoEdita('x:'+x.id,time)};
}
/* cartão público: é tudo que o player tem do NPC */
function npcCartao(f){
  const tx=f.sabe||npcHistoria(f)?.pub||'',m=modal(`<div class="ntCar"><span class="ntFoto"><img src="${esc(retratoDe(f,'menu'))}" alt=""></span><div><small>NPC${f.time?' · '+esc(f.time):''}</small><h2>${esc(f.nome)}</h2><p class="ntSub">${[CLA(f.cla)?.n,f.vila,f.patente].filter(Boolean).map(esc).join(' · ')}</p>${tx?`<h3>O que a vila sabe</h3><p>${esc(tx)}</p>`:'<p>A vila ainda não sabe nada dele.</p>'}</div></div><div class="mtPe"><button type="button" class="bt" data-fecha>Fechar</button></div>`);
  m.classList.add('ntM');return m;
}
{const base=cartazHTML;cartazHTML=function(f,i){
  if(!f.npc)return base.apply(this,arguments);
  const vp=vilaInfoF(f.vila),sv=simboloVila(f.vila),e=vzEst(f),tx=f.sabe||npcHistoria(f)?.pub||'';
  return `<button type="button" class="mfCartaz m7Reg npc${f.morto?' morto':''}" data-mf="${esc(f.id)}" style="${e.cor?`--c:${e.cor};`:''}--i:${Number(i)||0}">
    <span class="m7Tarja" aria-hidden="true"><b>忍者登録票</b><i${sv?' class="comBs"':''}>${sv||esc(vp?.vk||'忍')}</i></span><span class="m7Vk${sv&&!e.kanji?' comBs':''}" aria-hidden="true">${e.kanji?esc(e.kanji):sv||esc(vp?.vk||'忍')}</span>
    <span class="mfRet" data-pat="${PAT_K(f)}"><img src="${esc(retratoDe(f,'menu'))}" alt="" loading="lazy"></span><span class="mfNv ntSelo"><small>NPC</small></span>
    <span class="mfNome">${esc(f.nome||'Sem nome')}</span><span class="mfSub">${esc(CLA(f.cla)?.n||'Clã desconhecido')}<br>${esc(f.vila||'?')} · ${esc(f.patente||'?')}</span>
    ${tx?`<span class="ntSabe">${esc(tx)}</span>`:''}${f.morto?'<span class="mfRodape"><em class="m7Caido">caído</em></span>':''}</button>`;
}}
/* sensei com ficha: o mestre toca na placa e abre a rápida */
{const rM=rMuralFichas;rMuralFichas=function(){const r=rM.apply(this,arguments);if(!ehMestre())return r;const T=MURAL().times;let todos=null;
  $$('#muralFichas .mfTime').forEach(s=>{const t=$('[data-mfsen]',s)?.dataset.mfsen,n=T[t]?.sensei,P=$('.mfSensei',s);if(!n||!P)return;todos||=nrTodos();const x=todos.find(q=>semAcento(q.nome)===semAcento(n))||todos.find(q=>semAcento(q.nome).split(' ')[0]===semAcento(n));if(!x)return;
    P.setAttribute('role','button');P.tabIndex=0;P.dataset.npcr=x.ref;P.setAttribute('aria-label','Ficha rápida de '+n);P.title='Abrir ficha rápida'});return r}}

/* ---------- portas de entrada ---------- */
const abreNinjaCheia=abreNinja;
abreNinja=function(id){const f=fichas.find(x=>x.id===id);if(!f?.npc)return abreNinjaCheia.apply(this,arguments);return ehMestre()&&!f.pubNpc?abreNpcRapida('f:'+id):npcCartao(f)};
{const barra=()=>{const f=fichas.find(x=>x.id===fAtual);return !!f?.npc&&(!ehMestre()||!!f.pubNpc)},i0=ir,rF=rFicha;
ir=function(nome,...r){return i0.call(this,nome==='ficha'&&barra()?'fichas':nome,...r)};rFicha=function(){if(barra())return;return rF.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-npcr]');if(!b)return;e.preventDefault();b.closest('.modal')?.remove();abreNpcRapida(b.dataset.npcr)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('span[data-npcr]')){e.preventDefault();abreNpcRapida(e.target.dataset.npcr)}});
{const bA=a7Botoes;a7Botoes=function(c){const h=bA.apply(this,arguments);return ehMestre()&&nrEhNpc(c)?h.replace('<span class="a7Mais">',`<button type="button" class="bt mini" data-npcr="c:${esc(c.id)}" aria-label="Ficha rápida de ${esc(c.nome)}" title="Ficha rápida"><i aria-hidden="true">札</i><small aria-hidden="true">Rápida</small></button><span class="a7Mais">`):h}}
{const vA=verArq;verArq=function(x){vA.apply(this,arguments);if(!ehMestre()||!x||!npcFichaDeItem(x))return;const p=$$('.modal').at(-1)?.querySelector('.c7Bts');if(p)p.insertAdjacentHTML('afterbegin',`<button type="button" class="bt pri" data-npcr="x:${esc(x.id)}">Ficha rápida</button>`)}}
{const pM=abrePainelMestre;abrePainelMestre=function(){const r=pM.apply(this,arguments),g=$$('.pmModal').at(-1)?.querySelector('.pmGrade');if(!g)return r;
  const L=[...(AR?.comb||[]).filter(c=>nrEhNpc(c)&&!c.caido).map(c=>['c:'+c.id,c.nome,'na luta']),...fichas.filter(f=>f.npc&&f.time&&!nrNaLuta({f})).map(f=>['f:'+f.id,f.nome,f.time])];
  const lu=$$('.pmBloco',g).find(b=>/^Luta agora/.test($('h3',b)?.textContent||''));if(!lu)return r;
  lu.insertAdjacentHTML('afterend',`<section class="pmBloco"><h3>NPCs à mão</h3>${L.length?`<div class="nrPm">${L.slice(0,12).map(([ref,n,d])=>`<button type="button" class="bt" data-npcr="${esc(ref)}">${esc(n)} <small>${esc(d)}</small></button>`).join('')}</div>`:'<p class="trv">Ninguém na luta nem no mural.</p>'}<button type="button" class="bt" data-nrbusca>Buscar outro NPC</button></section>`);
  $('[data-nrbusca]',g).onclick=()=>{g.closest('.modal').remove();buscaGlobalLore()};return r}}
{const rA=rArena;rArena=function(){const r=rA.apply(this,arguments);if($('#npcR'))try{nrPinta()}catch(e){console.error(e)}return r}}
