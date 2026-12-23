/* ======================= ÁRVORE v6 · PERGAMINHO DE SELAMENTO =======================
   Um pergaminho só: a raiz (controle de chakra, dois caminhos), o selo da natureza e os degraus D C B A S.
   O fio do meio é a progressão de rank, que é a única ligação que a regra tem. Não existe jutsu que peça outro jutsu,
   então nenhum fio liga dois jutsus. Na Linhagem os fios são pré-requisito de verdade (linhagem-regras.js).
   Toda conta vem de arvoreReq, arvEstado, ckEfeito e MOTOR: aqui só tem desenho e organização. */
const av6={sel:{},filtro:'todos',busca:'',ligado:null};
/* imagem opcional pro selo grande: {katon:'assets/selo-katon.webp'}. Sem imagem, fica o kanji. */
const AV6_ARTE={};
const AV6_EST={tem:'Aprendido',pode:'Pronto pra aprender',mestre:'Falta só o mestre',falta:'Travado'};
const AV6_M=['Iniciante','Intermediário','Avançado'];
/* forma e kanji por papel do jutsu */
const AV6_FORMA={ataque:'M28 2 54 28 28 54 2 28Z',golpe:'M15 4H41L52 15V41L41 52H15L4 41V15Z',ilusao:'M28 3A25 25 0 1 1 27.9 3Z',
  apoio:'M28 2 51 15V41L28 54 5 41V15Z',defesa:'M28 3 50 10V29C50 42 39 50 28 54 17 50 6 42 6 29V10Z',tatica:'M11 3H45V46L28 54 11 46Z'};
const AV6_TIPO={jutsu:['ataque','攻','Ataque'],tecnica:['golpe','拳','Golpe'],genjutsu:['ilusao','幻','Ilusão'],cura:['apoio','癒','Cura'],apoio:['apoio','助','Apoio'],
  escudo:['defesa','守','Defesa'],controle:['tatica','縛','Controle'],habil:['tatica','技','Utilidade']};
const av6Tipo=j=>AV6_TIPO[presetJutsu({n:j[1]}).tipo]||AV6_TIPO.jutsu;
const av6Forma=k=>`<svg viewBox="0 0 56 56" aria-hidden="true"><path class="av6Halo" d="${AV6_FORMA[k]}"/><path class="av6Cor" d="${AV6_FORMA[k]}"/></svg>`;

/* ---------- leitura do estado: uma passada só por desenho ---------- */
function av6Dados(f,k){
  const a=k?.a||attrs(f),M=ehMestre(),meus=[...(f.jutsus||[]),...jutsusLinhagem(f)],mae=new Map(meus.map(j=>[nomeJutsu(j.n),j.m||'Iniciante'])),tem=new Set(mae.keys());
  const pend=new Set((f.pedidos||[]).filter(p=>p.st==='pendente').map(p=>p.txt)),porNv=Math.max(1,livresTot({...f,nivel:1}));
  const L=arvJutsus(f).map(j=>{
    const st0=arvEstado(j,f,a,tem),sec=(!!jtReq(j[1])&&!jtCumpriu(f,j[1])||jtSegredo(f,j[1])&&!(f.jutLib||[]).includes(j[1]))&&st0!=='tem',st=sec?'falta':st0,oculto=sec&&!M,R=arvoreReq(j,f,a).map(r=>av6Req(r,f,a)),falta=R.filter(r=>!r.ok&&!r.mestre);
    /* só pra ordenar "mais perto": quantos níveis de caminho faltam, mais ou menos */
    const dist=Math.max(0,...falta.map(r=>r.alvo?(r.nome==='Nível'?r.dif:r.dif/porNv):6))+falta.length*.1;
    return {i:JT.indexOf(j),j,cat:j[0],rank:j[2],st,sec,oculto,R,falta,dist,mae:mae.get(j[1]),nome:oculto?'???':j[1],tipo:oculto?['tatica','封','Secreto']:av6Tipo(j),af:oculto?'':ckAfinado(j[1]),pend:pend.has(av6TxtPedido(j,oculto))}});
  return {f,a,M,L,cats:[...new Set(L.map(x=>x.cat))]};
}
const av6TxtPedido=(j,oculto)=>oculto?`Descobrir a técnica secreta de ${EL[j[0]]||j[0]} (rank ${j[2]})`:`Aprender ${j[1]} (rank ${j[2]})`;
/* o texto do requisito vem pronto da regra; aqui só se lê o número pra desenhar a barra */
function av6Req(r,f,a){
  const m=/^(Ninjutsu|Taijutsu|Genjutsu|Nível|Chakra) (\d+)$/.exec(r.t);if(!m)return r;
  const at=m[1]==='Nível'?(+f.nivel||1):(+a[{Ninjutsu:'nin',Taijutsu:'tai',Genjutsu:'gen',Chakra:'cha'}[m[1]]]||0),alvo=+m[2];
  return {...r,nome:m[1],at:Math.floor(at),alvo,dif:Math.max(0,Math.ceil(alvo-at))};
}
const av6Curto=r=>r.nome?`${({Ninjutsu:'Nin',Taijutsu:'Tai',Genjutsu:'Gen',Nível:'Nv',Chakra:'Cha'})[r.nome]} +${r.dif}`:/ontrole|Refino/.test(r.t)?'controle':r.t;
const av6Longo=r=>r.nome==='Nível'?`${r.dif} ${r.dif>1?'níveis':'nível'}`:r.nome?`${r.dif} de ${r.nome}`:r.t.replace(/^Controle de chakra escolhido ou .*/,'escolher um controle de chakra');
function av6Resumo(x){
  if(x.st==='tem')return x.mae||'Aprendido';
  if(x.pend)return 'Pedido feito';
  if(x.st==='pode')return 'Pronto';
  if(x.st==='mestre')return 'Falta o mestre';
  if(!x.falta.length)return 'Segredo';
  return x.falta.slice(0,2).map(av6Curto).join(' · ')+(x.falta.length>2?'…':'');
}
function av6ReqLi(r){
  if(!r.nome)return `<li class="${r.ok?'ok':'nao'}"><span class="av6V" aria-hidden="true">${r.ok?'✓':'✕'}</span><span>${esc(r.t)}</span><em>${r.ok?'feito':'falta'}</em></li>`;
  return `<li class="${r.ok?'ok':'nao'}"><span class="av6V" aria-hidden="true">${r.ok?'✓':'✕'}</span><span>${esc(r.nome)} ${r.alvo}</span><em>${r.ok?`tem ${r.at}`:`tem ${r.at}, ${r.dif>1?'faltam':'falta'} ${r.dif}`}</em><i class="av6Bar" aria-hidden="true"><b style="width:${Math.min(100,Math.round(r.at/r.alvo*100))}%"></b></i></li>`;
}

/* ---------- raiz: controle de chakra, dois caminhos ---------- */
ckPainelHTML=function(f,k){
  const c=f.ctrl||{},M=ehMestre(),a=k.a||attrs(f),m=+c.m||0,prox=c.ramo&&m<2?CK_SOBE[m+1]:null;
  const lado=ramo=>{const R=CONTROLE_CK[ramo],N=CK_NIVEIS[ramo],on=c.ramo===ramo,off=!!c.ramo&&!on;
    return `<div class="av6Via ${ramo}${on?' on':''}${off?' off':''}">
      <header><span class="av6ViaK" aria-hidden="true">${ramo==='refino'?'◇':'◆'}</span><div><h4>${esc(R.n)}</h4><p>${esc(N.lema)} ${esc(R.txt)}</p></div></header>
      <ol>${N.passos.map(([n,t],i)=>`<li class="${on&&i<=m?'feito':''}${on&&i===m?' atual':''}${on&&i===m+1?' prox':''}"><span class="av6Med e-${on&&i<=m?'tem':on&&i===m+1?'mestre':c.ramo?'falta':'pode'}">${av6Forma(ramo==='refino'?'ataque':'golpe')}<i aria-hidden="true">${off?'封':'初中上'[i]}</i></span><div><b>${n}</b><span>${esc(t)}</span></div></li>`).join('')}</ol>
      ${!c.ramo&&!M&&podeIni(f)?`<button type="button" class="bt pri" data-ckesc="${ramo}">Escolher ${esc(R.n)}</button>`:''}${M&&!on?`<button type="button" class="bt" data-ckesc="${ramo}">Definir ${esc(R.n)}</button>`:''}</div>`};
  const reqs=prox?[`Chakra ${prox.cha}`,`Nível ${prox.nv}`].map(t=>av6Req({t},f,a)).map(r=>({...r,ok:!r.dif})):[],pronto=prox&&reqs.every(r=>r.ok);
  const afin=(f.jutsus||[]).map(j=>[nomeJutsu(j.n),ckAfinado(nomeJutsu(j.n))]).filter(x=>x[1]);
  return `<section class="av6 av6Tok av6Raiz ckSec" aria-label="Controle de chakra"><div class="av6Topo"><div><small>Raiz da árvore</small><h2>Controle de chakra</h2></div>
      <p>${c.ramo?`Seu caminho: <b>${esc(CONTROLE_CK[c.ramo]?.n||'')} ${AV6_M[m]}</b>.`:'Todo ninja escolhe um caminho.'} Jutsu com ◇ é de Refino e com ◆ é de Controle Total. Rende mais com o controle certo e custa +10% com o outro.</p></div>
    <div class="av6Vias${c.ramo?' escolheu':''}">${lado('refino')}<span class="av6Nucleo${c.ramo?' aceso '+c.ramo:''}" aria-hidden="true"><b>気</b></span>${lado('total')}</div>
    ${prox?`<div class="av6Prox"><h3>Pra chegar em ${AV6_M[m+1]}</h3><ul class="av6Reqs">${reqs.map(av6ReqLi).join('')}<li class="nao"><span class="av6V" aria-hidden="true">師</span><span>Treino confirmado pelo mestre</span><em>${pronto?'pode pedir':'depois'}</em></li></ul>${!M&&podeIni(f)&&pronto?'<button type="button" class="bt pri" id="ckPede">Pedir treino</button>':''}</div>`:''}
    ${M&&c.ramo?`<div class="av6Acoes"><button type="button" class="bt" data-ckm="-1"${m<=0?' disabled':''}>− maestria</button><button type="button" class="bt pri" data-ckm="1"${m>=2?' disabled':''}>+ maestria</button><button type="button" class="bt" id="ckTira">Tirar controle</button></div>`:''}
    ${afin.length?`<details class="av6Afin"><summary>Seus jutsus afinados <b>${afin.length}</b></summary><ul>${afin.map(([n,r])=>{const e=ckEfeito(c,n);return `<li class="${r}"><b>${r==='refino'?'◇':'◆'} ${esc(n)}</b><span>${e?`${e.custo?(e.custo>0?'+':'−')+Math.abs(Math.round(e.custo*100))+'% custo':''}${e.dano?' +'+Math.round(e.dano*100)+'% dano':''}${e.dado?' +'+e.dado+' no dado':''}`:'sem controle escolhido'}</span></li>`}).join('')}</ul></details>`:''}
  </section>`;
};

/* ---------- nó, degrau e selo ---------- */
/* dentro da escola o prefixo ("Raiton: ") só ocupa lugar; o nome inteiro fica no detalhe e no leitor de tela */
const av6Nome=x=>x.oculto?x.nome:x.nome.replace(/^[A-ZŌō][a-zūō]+ton: /,'');
function av6No(x,sel){
  return `<button type="button" class="av6No verSo e-${x.st}${x.oculto?' oculto':''}${sel?' sel':''}" data-av6j="${x.i}" aria-pressed="${!!sel}" aria-label="${esc(`${x.oculto?'Técnica secreta':x.nome}, ${x.tipo[2]}, rank ${x.rank}: ${AV6_EST[x.st]}${x.st==='falta'?', '+(x.falta.length?'falta '+x.falta.map(av6Longo).join(' e '):'requisito secreto'):''}`)}">
    <span class="av6Med e-${x.st}">${av6Forma(x.tipo[0])}<i aria-hidden="true">${x.st==='falta'||x.oculto?'封':x.tipo[1]}</i>${x.af?`<em class="${x.af}" aria-hidden="true">${x.af==='refino'?'◇':'◆'}</em>`:''}${x.pend?'<u aria-hidden="true">願</u>':''}</span>
    <span class="av6Tx"><b>${esc(av6Nome(x))}</b><small>${esc(av6Resumo(x))}</small></span></button>`;
}
/* requisito do degrau: o que TODO jutsu daquele rank pede nesta escola */
function av6Porta(D,cat,r,xs){
  let R;
  if(cat!=='cla')R=arvoreReq([cat,'',r],D.f,D.a).map(q=>av6Req(q,D.f,D.a));
  else R=xs.length?xs[0].R.filter(q=>xs.every(x=>x.R.some(p=>p.t===q.t))):[];
  R=R.filter(q=>!q.mestre);const num=R.filter(q=>q.nome);
  return {R,ok:R.every(q=>q.ok),p:num.length?num.reduce((s,q)=>s+Math.min(1,q.at/q.alvo),0)/num.length:1};
}
function av6Selo(cat,xs){
  const n=xs.filter(x=>x.st==='tem').length,p=xs.length?n/xs.length:0,arte=AV6_ARTE[cat];
  return `<div class="av6Selo" aria-hidden="true"><svg viewBox="0 0 200 200"><defs><path id="av6Roda" d="M100 24A76 76 0 1 1 99.9 24Z"/></defs>
    <circle class="av6S1" cx="100" cy="100" r="96"/><circle class="av6S2" cx="100" cy="100" r="67"/><text class="av6Zod"><textPath href="#av6Roda" textLength="462">子丑寅卯辰巳午未申酉戌亥子丑寅卯辰巳午未申酉戌亥</textPath></text>
    <circle class="av6S3" cx="100" cy="100" r="60" pathLength="100" stroke-dasharray="${(p*100).toFixed(1)} 100" transform="rotate(-90 100 100)"/></svg>${arte?`<img src="${esc(arte)}" alt="">`:`<b>${ARV_CAT_KJ[cat]||'忍'}</b>`}</div>
    <p class="av6SeloT"><b>${esc(EL[cat]||cat)}</b><span>${n} de ${xs.length} aprendidos</span></p>`;
}
function av6ArvHTML(D,cat){
  const xs=D.L.filter(x=>x.cat===cat),sel=av6.sel[D.f.id+cat];
  return `<div class="av6Arv" data-av6arv style="--el:${ELEM_COR[cat]||'#e8b54a'}"><svg class="av6Aneis" aria-hidden="true"></svg><svg class="av6Fios" aria-hidden="true"></svg>
    <div class="av6Cume">${av6Selo(cat,xs)}</div>
    ${ARV_RANK.map(r=>{const js=xs.filter(x=>x.rank===r),P=av6Porta(D,cat,r,js),falta=P.R.filter(q=>!q.ok);
      const nos=s=>js.filter((_,i)=>i%2===s).map(x=>av6No(x,x.i===sel)).join('');
      return `<section class="av6Deg${P.ok?' aberto':''}${js.length?'':' vazio'}" data-p="${P.p.toFixed(3)}" aria-label="Rank ${r}">
        <div class="av6Porta"><b>${r}</b><span>${js.length?`${falta.length?falta.map(av6Curto).join(' · '):P.R.length?'aberto':'livre'}`:'sem técnica'}</span></div>
        <div class="av6Lado esq">${nos(0)}</div><div class="av6Lado dir">${nos(1)}</div></section>`}).join('')}
  </div>`;
}
/* resultado de busca ou filtro: todas as naturezas de uma vez, por escola */
const av6Norma=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
function av6Filtra(D){
  const q=av6Norma(av6.busca.trim());
  return D.L.filter(x=>(av6.filtro==='todos'||x.st===av6.filtro)&&(!q||av6Norma(x.oculto?'??? secreto':`${x.nome} ${EL[x.cat]||''} ${x.tipo[2]} rank ${x.rank}`).includes(q)));
}
function av6ListaHTML(D){
  const L=av6Filtra(D),sel=av6.sel[D.f.id+arvCat];
  if(!L.length)return `<div class="av6Nada"><b aria-hidden="true">無</b><p>${av6.busca.trim()?'Nenhuma técnica com esse nome entre as que a ficha pode aprender.':({pode:'Nada pronto agora. Veja em "Mais perto de abrir" o que falta menos.',mestre:'Nenhuma técnica esperando o mestre.',tem:'Nenhum jutsu desta árvore aprendido ainda.'})[av6.filtro]||'Nada aqui.'}</p><button type="button" class="bt verSo" data-av6limpa>Ver a árvore toda</button></div>`;
  return `<div class="av6Lista">${D.cats.filter(c=>L.some(x=>x.cat===c)).map(c=>`<section style="--el:${ELEM_COR[c]||'#e8b54a'}"><h3><i aria-hidden="true">${ARV_CAT_KJ[c]||'忍'}</i>${esc(EL[c]||c)}</h3><div>${L.filter(x=>x.cat===c).sort((a,b)=>ARV_RANK.indexOf(a.rank)-ARV_RANK.indexOf(b.rank)).map(x=>av6No(x,x.i===sel&&c===arvCat).replace('<small>',`<small><span>${x.rank}</span> `)).join('')}</div></section>`).join('')}</div>`;
}

/* ---------- detalhe: o mesmo miolo no painel do lado, na folha de baixo e no modal ---------- */
function av6DetHTML(D,x){
  const {f,M}=D,{j,R,oculto,sec}=x,acima=rankAcimaPatente(j,f),e=ckEfeito(f.ctrl,j[1]),lib=(f.jutLib||[]).includes(j[1]),faltaT=[...x.falta.map(av6Longo),...(sec&&!M?['um requisito secreto']:sec?['o requisito secreto']:[])];
  let c=null;if(!oculto)try{c=dadosCartaJutsu(f,{n:j[1],m:x.mae||'Iniciante'})}catch(err){}
  const hb=presetJutsu({n:j[1],m:'Iniciante'}),tp=['apoio','controle','habil'].includes(hb.tipo)?'jutsu':hb.tipo,quem={st:{cls:f.cls,cla:f.cla,assin:f.assin,perks:f.perks,ctrl:f.ctrl}};
  const custo=()=>{const cs=AV6_M.map(m=>MOTOR.custo(tp,hb.rank,quem,m,j[1])),at=Math.max(0,AV6_M.indexOf(x.mae));
    if(!cs[0])return `<p class="av6Nota">Não gasta chakra${e?` · ${esc(e.t)}`:''}</p>`;
    return `<h4>Custo de chakra por maestria</h4><div class="av6Custo">${AV6_M.map((m,i)=>`<div${i===at?' class="on"':''}><small>${m}</small><b>${fmt(cs[i])}</b></div>`).join('')}</div>${e?`<p class="av6Nota">${esc(e.t[0].toUpperCase()+e.t.slice(1))}</p>`:''}${contaCustoHTML(MOTOR.custoDetalhe(tp,hb.rank,quem,AV6_M[at],j[1]),{titulo:'Conta no '+AV6_M[at]})}`};
  return `<article class="av6Det e-${x.st}" style="--el:${ELEM_COR[x.cat]||'#e8b54a'}">
    <header><span class="av6Med e-${x.st}" aria-hidden="true">${av6Forma(x.tipo[0])}<i>${x.st==='falta'||oculto?'封':x.tipo[1]}</i></span><div><small>${JT_KAN[x.cat]?`<i class="elSel" style="--e:${EL_COR[x.cat]||''}" aria-hidden="true">${JT_KAN[x.cat]}</i> `:''}${esc(EL[x.cat]||x.cat)} · rank ${x.rank} · ${x.tipo[2]}</small><h3>${esc(x.nome)}</h3></div></header>
    <p class="av6Est">${x.pend&&x.st!=='tem'?'Pedido na mão do mestre':AV6_EST[x.st]}${x.st==='tem'&&x.mae?' · '+esc(x.mae):''}</p>
    ${x.st==='falta'&&faltaT.length?`<p class="av6Falta">Falta ${esc(faltaT.join(' e '))}.</p>`:''}
    <p class="av6Efeito">${oculto?'Alguém na vila sabe o que precisa pra liberar isso.':esc(j[3])}</p>
    ${c&&(c.num||c.chips.length)?`<div class="av6Chips">${c.num?`<b>${c.num} <small>${esc(c.numL)}</small></b>`:''}${c.chips.map(([,t])=>`<span>${esc(t)}</span>`).join('')}</div>`:''}
    ${x.af?`<p class="av6Afina ${x.af}">${x.af==='refino'?'◇ Afinado com Refino':'◆ Afinado com Controle Total'}</p>`:''}
    ${x.st==='tem'?'':`<h4>Requisitos</h4><ul class="av6Reqs">${!R.length&&!jtReq(j[1])?'<li class="ok"><span class="av6V" aria-hidden="true">✓</span><span>Só a afinidade</span><em>feito</em></li>':''}${R.map(av6ReqLi).join('')}${jtReq(j[1])?`<li class="${sec?'nao':'ok'}"><span class="av6V" aria-hidden="true">${sec?'✕':'✓'}</span><span>${M?'Secreto: '+esc(jtReq(j[1])):'??? · requisito secreto'}</span><em>${sec?'falta':'feito'}</em></li>`:oculto?'<li class="nao"><span class="av6V" aria-hidden="true">✕</span><span>??? · requisito secreto</span><em>falta</em></li>':''}</ul>${acima?`<p class="av6Aviso"><b aria-hidden="true">警</b> Acima da patente ${esc(acima)}: só com mestre ou pergaminho proibido.</p>`:''}`}
    <div class="av6Acoes">${M&&x.st!=='tem'?'<button type="button" class="bt pri" data-av6a="ensina">Ensinar</button>':''}${M&&(R.some(r=>r.mestre)||jtReq(j[1]))&&x.st!=='tem'?`<button type="button" class="bt" data-av6a="libera">${lib?'Tirar liberação':'Liberar'}</button>`:''}${!M&&x.st!=='tem'&&podeIni(f)?`<button type="button" class="bt pri" data-av6a="pede"${x.pend?' disabled':''}>${x.pend?'Já pedido':'Pedir ao mestre'}</button>`:''}</div>
    ${oculto?'':custo()}</article>`;
}
function av6DetLiga(raiz,D,x,re,fecha){
  const {f}=D,{j,R}=x,n=j[1],b=k=>raiz.querySelector(`[data-av6a="${k}"]`),sec=jtReq(n),cumpriu=jtCumpriu(f,n);
  const libera=()=>{f.jutLib=f.jutLib||[];if(!f.jutLib.includes(n))f.jutLib.push(n)},fim=()=>{fecha?.();re()};
  if(b('ensina'))b('ensina').onclick=async()=>{const falta=x.falta.map(r=>r.t);if(falta.length&&!await kfConfirma(`Ainda falta: ${falta.join(', ')}.\nEnsinar mesmo assim?`,{ok:'Ensinar'}))return;
    if(R.some(r=>r.mestre)||(sec&&!cumpriu))libera();
    (f.jutsus=f.jutsus||[]).push({n,m:'Iniciante',a:0,ma:0});ganho(f,'jutsu',n,'Aprendeu pela árvore');sfx('gongo');av6.acende=x.i;fim()};
  if(b('libera'))b('libera').onclick=()=>{if((f.jutLib||[]).includes(n))f.jutLib=f.jutLib.filter(y=>y!==n);else{libera();ganho(f,'requisito',n,'Mestre liberou')}fim()};
  if(b('pede'))b('pede').onclick=()=>{(f.pedidos=f.pedidos||[]).push({id:'pd'+Date.now().toString(36),em:Date.now(),tipo:'jutsu',txt:av6TxtPedido(j,x.oculto),st:'pendente'});toast('Pedido enviado ao mestre');fim()};
}
abreNoJutsu=function(f,nome,re){
  const j=infoJutsu(nome);if(!j)return;const D=av6Dados(f),x=D.L.find(y=>y.j===j);if(!x)return;
  const m=modal(`<div class="av6 av6Tok">${av6DetHTML(D,x)}</div><p><button class="bt" data-fecha>Fechar</button></p>`);av6DetLiga(m,D,x,re,()=>m.remove());
};

/* ---------- folha de baixo: não tampa a árvore, dá pra tocar em outro nó com ela aberta ---------- */
let av6FolhaAtual=null;
function av6FechaFolha(volta){
  const o=av6FolhaAtual;if(!o)return;av6FolhaAtual=null;o.obs.disconnect();document.removeEventListener('keydown',o.tecla);o.el.remove();o.cena?.classList.remove('av6ComFolha');
  if(volta&&o.origem?.isConnected)o.origem.focus({preventScroll:true});
}
function av6Folha(html,origem,liga){
  const cena=$('#ficha');let o=av6FolhaAtual;
  if(!o){
    const el=document.createElement('aside');el.className='av6Folha av6 av6Tok';el.tabIndex=-1;el.setAttribute('role','region');el.setAttribute('aria-label','Detalhe da técnica');
    el.innerHTML='<div class="alcaPainel" aria-hidden="true"></div><button type="button" class="av6X" aria-label="Fechar detalhe">✕</button><div class="av6FolhaC"></div>';document.body.append(el);
    const tecla=e=>{if(e.key==='Escape'&&!$('.modal')){e.stopPropagation();av6FechaFolha(true)}};document.addEventListener('keydown',tecla);
    /* some sozinha se a aba trocar ou a ficha fechar */
    const obs=new MutationObserver(()=>{if(cena.hidden||!av6FolhaAtual?.origem?.isConnected)av6FechaFolha()});obs.observe(cena,{attributes:true,attributeFilter:['hidden']});obs.observe($('#fichaCorpo'),{childList:true});
    o=av6FolhaAtual={el,obs,tecla,cena};cena.classList.add('av6ComFolha');gestoFechar(el,()=>av6FechaFolha(true));el.querySelector('.av6X').onclick=()=>av6FechaFolha(true);
  }
  o.origem=origem;const c=o.el.querySelector('.av6FolhaC');c.innerHTML=html;c.scrollTop=0;liga(c);o.el.focus({preventScroll:true});
  /* o nó tocado continua à vista acima da folha */
  requestAnimationFrame(()=>{const r=origem.getBoundingClientRect(),lim=innerHeight-o.el.offsetHeight-16;if(r.bottom>lim||r.top<60)cena.scrollBy({top:r.bottom>lim?r.bottom-lim:r.top-90,behavior:comEfeitos()?'smooth':'auto'})});
}

/* ---------- o pergaminho dos jutsus ---------- */
function av6Escolhe(D,cat){
  const xs=D.L.filter(x=>x.cat===cat),k=D.f.id+cat;
  if(!xs.some(x=>x.i===av6.sel[k])){const p=xs.find(x=>x.st==='pode')||xs.filter(x=>!x.oculto&&x.st!=='tem').sort((a,b)=>a.dist-b.dist)[0]||xs[0];av6.sel[k]=p?.i}
  return xs.find(x=>x.i===av6.sel[k]);
}
arvoreHTML=function(f,k){
  const D=av6Dados(f,k);if(!D.cats.length)return '';
  if(!D.cats.includes(arvCat))arvCat=D.cats.includes(elsDe(f)[0])?elsDe(f)[0]:D.cats[0];
  if(av6.ficha!==f.id){av6.ficha=f.id;av6.filtro='todos';av6.busca=''}
  const n=s=>D.L.filter(x=>x.st===s).length,x=av6Escolhe(D,arvCat),lista=av6.filtro!=='todos'||av6.busca.trim();
  const perto=D.L.filter(y=>y.st==='falta'&&!y.sec&&y.falta.length).sort((a,b)=>a.dist-b.dist).slice(0,3);
  return `<section class="av6 av6Tok arvSec" id="av6" style="--el:${ELEM_COR[arvCat]||'#e8b54a'}" aria-label="Árvore de jutsus">
    <div class="av6Topo"><div><small>Pergaminho de técnicas</small><h2>Árvore de jutsus</h2></div>
      <p>O fio do meio é o seu rank: ele acende até onde o nível e o atributo já chegam. Cada técnica sai do degrau dela.</p></div>
    <div class="av6Cats" role="group" aria-label="Escolas">${D.cats.map(c=>{const xs=D.L.filter(y=>y.cat===c),t=xs.filter(y=>y.st==='tem').length,p=xs.filter(y=>y.st==='pode').length;
      return `<button type="button" class="av6Cat verSo${c===arvCat?' on':''}" data-arvc="${c}" aria-pressed="${c===arvCat}" style="--el:${ELEM_COR[c]||'#e8b54a'};--p:${Math.round(t/xs.length*100)}%"><i aria-hidden="true">${ARV_CAT_KJ[c]||'忍'}</i><span><b>${esc(EL[c]||c)}</b><small>${t}/${xs.length}${p?` · <em>${p} pronto${p>1?'s':''}</em>`:''}</small></span></button>`}).join('')}</div>
    <div class="av6Barra"><label class="av6Busca"><span>Buscar</span><input type="search" class="verSo" id="av6Q" value="${esc(av6.busca)}" placeholder="Nome, tipo ou rank" autocomplete="off"></label>
      <div class="av6Filtros" role="group" aria-label="Filtrar">${[['todos','Árvore',D.L.length],['pode',ehMestre()?'Prontos':'Dá pra pedir',n('pode')],['mestre','Falta o mestre',n('mestre')],['tem','Aprendidos',n('tem')]].map(([id,t,q])=>`<button type="button" class="verSo f-${id}" data-av6f="${id}" aria-pressed="${av6.filtro===id}">${t} <b>${q}</b></button>`).join('')}</div></div>
    ${perto.length?`<div class="av6Perto"><h3>Mais perto de abrir</h3><div>${perto.map(y=>`<button type="button" class="verSo" data-av6vai="${y.i}" style="--el:${ELEM_COR[y.cat]||'#e8b54a'}"><i aria-hidden="true">${ARV_CAT_KJ[y.cat]||'忍'}</i><span><b>${esc(y.nome)}</b><small>${y.rank} · falta ${esc(y.falta.map(av6Longo).join(' e '))}</small></span></button>`).join('')}</div></div>`:''}
    <div class="av6Corpo"><div class="av6Tela">${lista?av6ListaHTML(D):av6ArvHTML(D,arvCat)}</div><aside class="av6Lateral" aria-live="polite">${x?av6DetHTML(D,x):''}</aside></div>
    <details class="av6Leg"><summary>Como ler a árvore</summary><div>
      ${[['tem','Aprendido'],['pode','Pronto'],['mestre','Falta só o mestre'],['falta','Travado']].map(([s,t])=>`<span><span class="av6Med e-${s}">${av6Forma('apoio')}<i>${s==='falta'?'封':'術'}</i></span>${t}</span>`).join('')}
      ${[['ataque','攻','Ataque'],['golpe','拳','Golpe'],['ilusao','幻','Ilusão'],['defesa','守','Defesa'],['apoio','癒','Cura e apoio'],['tatica','縛','Controle e utilidade']].map(([s,kj,t])=>`<span><span class="av6Med e-neutro">${av6Forma(s)}<i>${kj}</i></span>${t}</span>`).join('')}</div></details>
  </section>`;
};
const av6Mostra=e=>!!e&&getComputedStyle(e).display!=='none';
/* seta do teclado anda pro nó mais perto naquela direção */
function av6Setas(raiz,sel){
  raiz.addEventListener('keydown',e=>{const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key],at=e.target.closest?.(sel);if(!d||!at)return;
    const c=n=>{const r=n.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},[x,y]=c(at);let m=null,md=1/0;
    for(const n of raiz.querySelectorAll(sel)){if(n===at)continue;const [a,b]=c(n),f=(a-x)*d[0]+(b-y)*d[1],l=Math.abs((a-x)*d[1])+Math.abs((b-y)*d[0]);if(f<8)continue;const v=f+l*1.6;if(v<md){md=v;m=n}}
    if(m){e.preventDefault();m.focus()}});
}
const av6Obs=(el,fn)=>{requestAnimationFrame(fn);document.fonts?.ready.then(()=>el.isConnected&&fn());if(window.ResizeObserver){let w=0;new ResizeObserver(()=>{const v=el.clientWidth;if(v!==w&&el.isConnected){w=v;fn()}}).observe(el)}};
/* anéis e fios: os degraus são anéis concêntricos em volta do selo; no celular o fio vira tronco reto */
function av6Traca(arv){
  const B=arv.getBoundingClientRect(),W=B.width,H=B.height;if(!W)return;
  const largo=getComputedStyle(arv).getPropertyValue('--modo').trim()==='anel',cx=W/2,raio=i=>350+i*185,an=[],fio={falta:'',mestre:'',pode:'',tem:''};
  const med=e=>{const r=e.getBoundingClientRect();return {x:r.left-B.left+r.width/2,y:r.top-B.top+r.height/2,r:r.height/2}};
  const degs=[...arv.querySelectorAll('.av6Deg')];
  for(const n of arv.querySelectorAll('.av6No'))n.style.translate='';
  const portas=degs.map(d=>med(d.querySelector('.av6Porta>b')));
  degs.forEach((d,i)=>{const R=raio(i),g=portas[i],cy=g.y-R,vazio=d.classList.contains('vazio');
    if(largo&&!vazio)an.push(`<circle cx="${cx}" cy="${cy}" r="${R}" class="${d.classList.contains('aberto')?'on':''}"/><circle cx="${cx}" cy="${cy}" r="${R+5}" class="fino"/>`);
    for(const n of d.querySelectorAll('.av6No')){
      const s=/e-(\w+)/.exec(n.className)[1],m=n.querySelector('.av6Med');let q=med(m);
      if(largo){const dx=Math.min(R*.95,Math.abs(q.x-cx)),dy=R-Math.sqrt(R*R-dx*dx);n.style.translate=`0 ${(-dy+(g.y-q.y)).toFixed(1)}px`;q={...q,y:g.y-dy};
        const r2=R-q.r-14,k=r2/R,x2=cx+(q.x-cx)*k,y2=cy+(q.y-cy)*k;fio[s]+=`<path class="${s}" d="M${cx} ${cy+r2}A${r2} ${r2} 0 0 ${q.x<cx?1:0} ${x2.toFixed(1)} ${y2.toFixed(1)}L${(cx+(q.x-cx)*(R-q.r)/R).toFixed(1)} ${(cy+(q.y-cy)*(R-q.r)/R).toFixed(1)}"/>`}
      else fio[s]+=`<path class="${s}" d="M${cx} ${q.y}H${q.x+(q.x<cx?q.r:-q.r)}"/>`;
    }});
  const S=med(arv.querySelector('.av6Selo'));let t='',y=S.y+S.r,vivo=true;
  degs.forEach((d,i)=>{const g=portas[i],ab=d.classList.contains('aberto'),fim=g.y-g.r;t+=`<path class="tronco" d="M${cx} ${y}V${fim}"/>`;
    if(vivo){const p=ab?1:+d.dataset.p*.92;t+=`<path class="tronco vivo${ab?'':' meio'}" d="M${cx} ${y}V${(y+(fim-y)*p).toFixed(1)}"/>`}
    /* no celular o tronco atravessa os nós do degrau até o próximo */
    vivo=vivo&&ab;y=g.y+g.r});
  if(!largo){const ult=degs.at(-1),nos=ult.querySelectorAll('.av6No');if(nos.length)t+=`<path class="tronco" d="M${cx} ${y}V${Math.max(...[...nos].map(n=>med(n.querySelector('.av6Med')).y))}"/>`}
  const poe=(s,h)=>{s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.innerHTML=h};
  poe(arv.querySelector('.av6Aneis'),an.join(''));poe(arv.querySelector('.av6Fios'),fio.falta+fio.mestre+t+fio.pode+fio.tem);
}
arvoreBind=function(f,re){
  const raiz=$('#av6');if(!raiz)return;const D=av6Dados(f),tela=$('.av6Tela',raiz),lat=$('.av6Lateral',raiz);
  const detalha=(x,b)=>{av6.sel[f.id+x.cat]=x.i;for(const n of $$('.av6No',tela)){const s=n===b;n.classList.toggle('sel',s);n.setAttribute('aria-pressed',String(s))}
    lat.innerHTML=av6DetHTML(D,x);av6DetLiga(lat,D,x,re);if(!av6Mostra(lat))av6Folha(av6DetHTML(D,x),b,c=>av6DetLiga(c,D,x,re,()=>av6FechaFolha()))};
  const ligaTela=()=>{
    $$('.av6No',tela).forEach(b=>b.onclick=()=>{const x=D.L.find(y=>y.i===+b.dataset.av6j);if(!x)return;toca('aba');detalha(x,b)});
    const l=$('[data-av6limpa]',tela);if(l)l.onclick=()=>{av6.filtro='todos';av6.busca='';$('#av6Q').value='';pinta()};
    const arv=$('.av6Arv',tela);if(arv)av6Obs(arv,()=>av6Traca(arv))};
  const pinta=()=>{av6FechaFolha();raiz.style.setProperty('--el',ELEM_COR[arvCat]||'#e8b54a');tela.innerHTML=av6.filtro!=='todos'||av6.busca.trim()?av6ListaHTML(D):av6ArvHTML(D,arvCat);
    let x=av6Escolhe(D,arvCat);
    /* na lista, o detalhe do lado é sempre de algo que está na lista */
    if(av6.filtro!=='todos'||av6.busca.trim()){const L=av6Filtra(D);if(!L.includes(x)){x=L.find(y=>y.cat===arvCat)||L[0];if(x)$(`[data-av6j="${x.i}"]`,tela)?.classList.add('sel')}}
    lat.innerHTML=x?av6DetHTML(D,x):'';if(x)av6DetLiga(lat,D,x,re);
    $$('[data-av6f]',raiz).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.av6f===av6.filtro)));$$('[data-arvc]',raiz).forEach(b=>{const s=b.dataset.arvc===arvCat;b.classList.toggle('on',s);b.setAttribute('aria-pressed',String(s))});ligaTela()};
  $$('[data-arvc]',raiz).forEach(b=>b.onclick=()=>{arvCat=b.dataset.arvc;av6.filtro='todos';av6.busca='';$('#av6Q').value='';toca('aba');pinta()});
  $$('[data-av6f]',raiz).forEach(b=>b.onclick=()=>{av6.filtro=b.dataset.av6f;if(av6.filtro==='todos'){av6.busca='';$('#av6Q').value=''}toca('aba');pinta()});
  $('#av6Q').oninput=e=>{av6.busca=e.target.value;pinta()};
  $$('[data-av6vai]',raiz).forEach(b=>b.onclick=()=>{const x=D.L.find(y=>y.i===+b.dataset.av6vai);arvCat=x.cat;av6.filtro='todos';av6.busca='';$('#av6Q').value='';av6.sel[f.id+x.cat]=x.i;pinta();const n=$(`[data-av6j="${x.i}"]`,tela);if(!n)return;detalha(x,n);if(av6Mostra(lat)){n.focus({preventScroll:true});n.scrollIntoView({block:'center',behavior:comEfeitos()?'smooth':'auto'})}});
  if(av6.filtro!=='todos'||av6.busca.trim())pinta();else{const x=av6Escolhe(D,arvCat);if(x)av6DetLiga(lat,D,x,re)}
  {const c=$('.av6Cats',raiz),o=$('.av6Cat.on',c);if(o&&c.scrollWidth>c.clientWidth)c.scrollLeft=o.offsetLeft-c.offsetLeft-8}
  av6Setas(tela,'.av6No');ligaTela();
  if(av6.acende!=null){const n=$(`[data-av6j="${av6.acende}"]`,tela);n?.classList.add('acende');av6.acende=null}
};

/* ---------- Linhagem no mesmo pergaminho: aqui o fio é pré-requisito de verdade ---------- */
{const ligaBase=painelLinhagem.bind;
painelLinhagem.html=function(f){
  const total=creditoLinhagem(f),saldo=Math.max(0,saldoLinhagem(f));
  const trilhas=trilhasDaFicha(f).map(t=>{
    const [kan,cor]=LH_VISUAL[t.id]||['系','var(--selo)'],nos=lhProfundidade(t),cols=Math.max(...nos.map(x=>x.d))+1,tem=etapasDaLinhagem(f,t),feitos=t.nos.filter(([id])=>tem.has(id)).length;
    if(!lhSel[t.id]||!nosLinhagem.has(lhSel[t.id]))lhSel[t.id]=(t.nos.find(([id])=>lhEstado(f,t,id)==='pronto')||[...t.nos].reverse().find(([id])=>tem.has(id))||t.nos[0])[0];
    const prox=t.nos.filter(([id])=>!tem.has(id)&&nosLinhagem.get(id).n[4].every(a=>tem.has(a))).sort((a,b)=>a[3]-b[3])[0];
    const dica=!prox?'Trilha completa':lhEstado(f,t,prox[0])==='pronto'?`Pronto: ${lhNome(f,prox[0])}`:`Próximo: ${lhNome(f,prox[0])} · falta ${[(f.nivel||0)<prox[3]&&`${prox[3]-(f.nivel||0)} ${prox[3]-(f.nivel||0)>1?'níveis':'nível'}`,saldoLinhagem(f)<prox[2]&&`${prox[2]-saldo} pt`,prox[5]&&!marcosLinhagemValidos(f).includes(prox[0])&&'o mestre'].filter(Boolean).join(' e ')}`;
    return `<section class="av6Trilha${cols>3?' longa':''}" style="--el:${cor}" data-trilha="${t.id}"><div class="av6LinArv">
        <svg class="av6Fios" aria-hidden="true"></svg><div class="av6LinSelo"><div class="av6Selo" aria-hidden="true"><svg viewBox="0 0 200 200"><circle class="av6S1" cx="100" cy="100" r="96"/><circle class="av6S2" cx="100" cy="100" r="74"/><circle class="av6S3" cx="100" cy="100" r="85" pathLength="100" stroke-dasharray="${(feitos/t.nos.length*100).toFixed(1)} 100" transform="rotate(-90 100 100)"/></svg><b>${kan}</b></div>
          <h3>${esc(lhTrilhaNome(f,t))}</h3><small>${feitos} de ${t.nos.length} etapas</small></div>
        ${[...Array(cols)].map((_,c)=>`<div class="av6LinCol">${nos.filter(x=>x.d===c).map(({n:[id,nome,custo,nivel]})=>{const st=lhEstado(f,t,id),e={on:'tem',pronto:'pode',off:'falta'}[st],s=lhSel[t.id]===id;
          return `<button type="button" class="av6No verSo e-${e}${s?' sel':''}" data-lh="${id}" data-tr="${t.id}" aria-pressed="${s}" aria-label="${esc(`${lhVisto(f,id)?nome:'Etapa secreta'}, nível ${nivel}, ${custo} ponto${custo>1?'s':''}: ${st==='on'?'liberado':st==='pronto'?'pronto pra liberar':'travado'}`)}"><span class="av6Med e-${e}">${av6Forma('apoio')}<i aria-hidden="true">${st==='off'?'封':kan}</i></span><span class="av6Tx"><b>${esc(lhNome(f,id))}</b><small>${st==='on'?'Liberado':`Nv ${nivel} · ${custo} pt`}</small></span></button>`}).join('')}</div>`).join('')}</div>
      <p class="av6Dica">${esc(dica)}</p><div class="av6LinDet" data-det="${t.id}">${lhDetalhe(f,t,lhSel[t.id])}</div></section>`});
  return `<section class="av6 av6Tok av6Linhagem" aria-label="Linhagem"><div class="av6Topo"><div><small>Pergaminho de sangue</small><h2>Linhagem</h2></div><p>Um ponto a cada 10 níveis. Aqui o fio é caminho: a etapa de trás abre a da frente.</p>
      <div class="av6Pts" aria-label="${saldo} de ${total} pontos livres"><b>${saldo}</b><span>de ${total} pontos livres</span><div aria-hidden="true">${[...Array(total)].map((_,i)=>`<i class="${i<saldo?'on':''}"></i>`).join('')}</div></div></div>
    ${trilhas.join('')||'<div class="av6Nada"><b aria-hidden="true">血</b><p>Nenhuma linhagem ainda. Herança de clã, natureza rara ou treino com o mestre abrem as árvores.</p></div>'}</section>`;
};
painelLinhagem.bind=function(f,re){
  ligaBase(f,re); /* escolha do nó, compra e marcos continuam na função original */
  for(const arv of $$('.av6LinArv')){const t=trilhasLinhagem.find(x=>x.id===arv.parentElement.dataset.trilha);if(!t)continue;
    av6Setas(arv,'.av6No');
    av6Obs(arv,()=>{const B=arv.getBoundingClientRect(),vert=getComputedStyle(arv).flexDirection==='column',tem=etapasDaLinhagem(f,t),svg=$('.av6Fios',arv),ox=arv.scrollLeft;
      const cx=e=>{const r=e.getBoundingClientRect();return {l:r.left-B.left+ox,r:r.right-B.left+ox,t:r.top-B.top,b:r.bottom-B.top,x:r.left-B.left+ox+r.width/2,y:r.top-B.top+r.height/2}},no=id=>$(`[data-lh="${id}"] .av6Med`,arv),S=cx($('.av6Selo',arv));
      svg.setAttribute('viewBox',`0 0 ${arv.scrollWidth} ${arv.scrollHeight}`);svg.style.width=arv.scrollWidth+'px';svg.style.height=arv.scrollHeight+'px';
      svg.innerHTML=t.nos.flatMap(([id,,,,antes])=>(antes.length?antes:[null]).map(a=>{const q=cx(no(id)),p=a?cx(no(a)):S,b=a&&vert?cx($(`[data-lh="${a}"]`,arv)).b:p.b,c=lhEstado(f,t,id)==='pronto'?'pode':tem.has(id)?'tem':'falta';
        const y0=vert&&!a?cx($('.av6LinSelo',arv)).b:b;
        return `<path class="${c}" d="${vert?`M${p.x} ${y0}C${p.x} ${(y0+q.t)/2} ${q.x} ${(y0+q.t)/2} ${q.x} ${q.t}`:`M${p.r} ${p.y}C${(p.r+q.l)/2} ${p.y} ${(p.r+q.l)/2} ${q.y} ${q.l} ${q.y}`}"/>`})).join('')})}
  for(const b of $$('.av6LinArv [data-lh]'))b.addEventListener('click',()=>{const box=$(`[data-det="${b.dataset.tr}"]`);if(av6Mostra(box))return;const t=trilhasLinhagem.find(x=>x.id===b.dataset.tr);
    av6Folha(`<div style="--el:${(LH_VISUAL[t.id]||[])[1]||'var(--selo)'}">${lhDetalhe(f,t,b.dataset.lh)}</div>`,b,c=>{ligaReqMestre(f,c,()=>{av6FechaFolha();re()});
      const cp=$('[data-compra-linhagem]',c);if(cp)cp.onclick=()=>{av6FechaFolha();$('[data-compra-linhagem]',box)?.click()}})});
};}
