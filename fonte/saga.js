/* ===== START DE SAGAS (só o mestre) =====
   Uma saga é uma sequência de fases importada do arquivo do mestre. Entra como rascunho inativo; o mestre inicia, pausa e retoma.
   A tela da fase abre na gaveta do Guia, do lado da arena. O texto mora no Cofre (ARQ.arcos) e o servidor nunca manda pro player.
   Regras puras em saga-regras.js e saga-chaves.js. */
const SAGA_ABAS=[['fase','今','Fase'],['fases','巻','Fases'],['chaves','対','Chaves'],['times','忍','Times'],['pessoas','人','Pessoas'],['lutas','戦','Lutas'],['docs','書','Docs'],['reg','記','Registro']];
let sagaAba='fase',sagaVendo='',sagaAberto={};
const ehSaga=a=>a?.c?.tipo==='saga';
const sagas=()=>Object.entries(arcos()).filter(([,v])=>ehSaga(v)).map(([id,v])=>({id,...v}));
const sgDe=a=>sagaEstado(a.c,a.e);
const sgGente=a=>sagaElenco(a.c,sgDe(a),fichas);
const sgVale1=(a,avisa=true)=>{const st=sgDe(a).st;if(st==='ativa')return true;if(avisa)toast(st==='rascunho'?'A saga ainda não começou. Toque em Iniciar.':st==='pausada'?'A saga está pausada. Retome antes de disparar.':'A saga já foi encerrada.');return false};
const sgQuando=t=>new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});

/* ---------- importação ---------- */
{const gA=guardaArco;guardaArco=function(c){
  if(c?.formato==='konfusao-arco'&&c.tipo==='saga-jornal'){ /* só as edições de uma saga que já está no Cofre */
    if(!ehMestre())return toast('Só o mestre importa saga.');if(!editaCofre())return toast('O Cofre ainda está carregando. Tenta de novo em uns segundos.');
    const a=arcos()[c.saga];if(!ehSaga(a))return toast('Importe a saga antes das edições do jornal dela.');
    const er=sagaValida({...a.c,edicoes:c.edicoes||[]}).filter(x=>/edição/.test(x)&&!/^gatilho/.test(x));if(er.length){sgErros(er);return false}
    a.jor=c.edicoes||[];salvaArco(true);toast(a.jor.length+' edições prontas entraram na saga. Nada foi publicado.');return true}
  if(c?.tipo!=='saga')return gA(c);
  if(ehMestre()&&c.formato==='konfusao-arco'){const er=sagaValida(c);if(er.length){sgErros(er);return false}}
  const antes=[guiaArcoId,cfg.arcoAtual],velho=arcos()[c.id],r=gA(c);
  if(r){if(velho?.jor)ARQ.arcos[c.id].jor=velho.jor;sagaEstado(c,ARQ.arcos[c.id].e);
    /* saga nova não toma o lugar do arco que já está aberto no Guia */
    if(antes[1]&&arcos()[antes[1]]&&antes[1]!==c.id){guiaArcoId=antes[0]||antes[1];cfg.arcoAtual=antes[1];salvaCfg()}salvaArco(true)}
  return r}}
function sgErros(er){const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 6px">ESSE ARQUIVO TEM FUROS</h2><p>Nada foi importado. Falta acertar:</p><ul class="gaUl">${er.slice(0,20).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${er.length>20?`<p>E mais ${er.length-20}.</p>`:''}<button class="bt" data-fecha>Fechar</button>`);return m}
/* a ficha completa do rival vai junto pro Cofre (escondida) */
{const iA=itensDoArco;itensDoArco=function(id,c){const L=iA(id,c);if(c.tipo!=='saga')return L;
  const F=new Map((c.pessoas||[]).filter(p=>p.cofre?.ficha).map(p=>[arcoIdItem(id,'p',p.id),p.cofre]));
  return L.filter(x=>x.pasta!=='mis').map(x=>{const q=F.get(x.id);if(!q)return x;const f=JSON.parse(JSON.stringify(q.ficha));return {...x,ficha:f,nv:q.nv||f.nivel,rank:q.rank||x.rank}})}}

/* ---------- lista: Start de Sagas ---------- */
function abreSagas(){
  if(!ehMestre())return;$$('.sgModal').forEach(x=>x.remove());
  const m=modal('<div id="sgRaiz"></div>');m.classList.add('sgModal');m.firstElementChild.classList.add('larga');
  const pinta=()=>{
    const L=sagas(),O=Object.entries(arcos()).filter(([,v])=>!ehSaga(v)),R=$('#sgRaiz',m);
    R.innerHTML=`<header class="sgCab"><i aria-hidden="true">巻</i><div><h2>Start de Sagas</h2><p>Só você vê. Uma saga importada fica parada até você iniciar.</p></div><button type="button" class="bt" data-sgimp>Importar saga</button></header>
    ${L.map(a=>{const s=sgDe(a),p=sagaProgresso(a.c,s),f=sagaFase(a.c,s.fase);return `<article class="sgSaga st-${s.st}">
      <div class="sgSelo"><i aria-hidden="true">${{rascunho:'未',ativa:'進',pausada:'休',encerrada:'了'}[s.st]}</i></div>
      <div class="sgTx"><h3>${esc(a.c.nome)}</h3><p class="sgSt">${SAGA_ST[s.st]}</p>${a.c.frase?`<p>${esc(a.c.frase)}</p>`:''}
        <div class="sgBarra" role="img" aria-label="Fase ${p.i} de ${p.n}"><i style="width:${p.pct}%"></i></div>
        <p class="sgOnde">${s.st==='rascunho'?`${p.n} fases prontas. Começa em <b>${esc(f?.n||'')}</b>.`:s.st==='encerrada'?`As ${p.n} fases ficam aqui pra consulta.`:`Fase ${p.i} de ${p.n}: <b>${esc(f?.n||'')}</b>.${s.mudou?` Última mudança em ${sgQuando(s.mudou)}.`:''}`}</p></div>
      <div class="sgBts">${s.st==='rascunho'?`<button type="button" class="bt pri" data-sgst="${esc(a.id)}|ativa">Iniciar a saga</button><button type="button" class="bt" data-sgabre="${esc(a.id)}">Ler antes</button>`
        :s.st==='ativa'?`<button type="button" class="bt pri" data-sgabre="${esc(a.id)}">Abrir a fase</button><button type="button" class="bt" data-sgst="${esc(a.id)}|pausada">Pausar</button><button type="button" class="bt" data-sgst="${esc(a.id)}|encerrada">Encerrar</button>`
        :s.st==='pausada'?`<button type="button" class="bt pri" data-sgst="${esc(a.id)}|ativa">Retomar</button><button type="button" class="bt" data-sgabre="${esc(a.id)}">Só ler</button>`
        :`<button type="button" class="bt" data-sgabre="${esc(a.id)}">Rever</button><button type="button" class="bt" data-sgst="${esc(a.id)}|ativa">Reabrir</button>`}</div></article>`}).join('')||`<div class="sgVazio"><b aria-hidden="true">巻</b><h3>Nenhuma saga importada</h3><p>Escolha o arquivo da saga (<code>.konfusao.json</code>). Ele vai pro teu Cofre e nenhum player recebe.</p></div>`}
    ${O.length?`<h3 class="sgSub">Arcos do Guia</h3><ul class="sgArcos">${O.map(([id,v])=>`<li><b>${esc(v.c.nome)}</b><span>${esc([v.c.arco,v.c.time].filter(Boolean).join(', '))}${v.e?.final?`, final ${esc(v.e.final)} marcado`:''}</span><button type="button" class="bt mini" data-sgguia="${esc(id)}">Abrir no Guia</button></li>`).join('')}</ul>`:''}
    <div class="sgPe"><button type="button" class="bt" data-fecha>Fechar</button></div>`;
  };
  m.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if('sgimp' in d){m.remove();importaArco()}
    else if(d.sgabre){m.remove();abreSaga(d.sgabre)}
    else if(d.sgguia){m.remove();cfg.arcoAtual=d.sgguia;salvaCfg();abreGuiaArco(d.sgguia)}
    else if(d.sgst){const [id,st]=d.sgst.split('|');if(await mudaSaga(id,st)){if(st==='ativa'){m.remove();abreSaga(id)}else pinta()}}});
  pinta();return m;
}
async function mudaSaga(id,st){
  const a=arcos()[id];if(!ehSaga(a)||!ehMestre())return false;if(!editaCofre()){toast('O Cofre ainda está carregando.');return false}
  const s=sgDe(a),de=s.st;
  if(st==='encerrada'&&!await kfConfirma(`Encerrar "${a.c.nome}"? O texto e o registro continuam aqui.`,{ok:'Encerrar',nao:'Continuar jogando'}))return false;
  if(!sagaMuda(s,st))return false;
  marcaArco(a,{ativa:de==='rascunho'?'Saga iniciada':de==='pausada'?'Saga retomada':'Saga reaberta',pausada:'Saga pausada',encerrada:'Saga encerrada'}[st]);salvaArco(true);
  if(st==='ativa'){sfx?.('gongo');toast(de==='rascunho'?'Saga iniciada. Os players ainda não veem nada.':'De volta à fase em que parou.')}else toast(st==='pausada'?'Pausada. O progresso está salvo.':'Saga encerrada.');
  desenhaGuia();return true;
}
function abreSaga(id){guiaArcoId=id;cfg.arcoAtual=id;salvaCfg();sagaAba='fase';sagaVendo='';sagaAberto={};abreGuiaArco(id)}

/* ---------- a gaveta ---------- */
{const dG=desenhaGuia;desenhaGuia=function(){const a=arcoAtual();return ehSaga(a)?desenhaSaga(a):dG.apply(this,arguments)}}
function desenhaSaga(a){
  const g=$('#guiaArco');if(!g||g.hidden)return;
  const c=a.c,s=sgDe(a),L=Object.entries(arcos()),chave=sagaAba+'|'+(sagaVendo||s.fase),sc=g.dataset.aba===chave?$('.gaCorpo',g)?.scrollTop||0:0;
  $$('details[data-sgd]',g).forEach(d=>sagaAberto[d.dataset.sgd]=d.open);
  g.innerHTML=`<header class="gaTopo"><span class="gaKan" aria-hidden="true">${esc(c.kanji||'巻')}</span><div><small>${SAGA_ST[s.st]}</small><h2>${esc(c.nome)}</h2></div>
    <span class="gaTopoAc">${L.length>1?`<select id="gaQual" aria-label="Arco ou saga">${L.map(([k,v])=>`<option value="${esc(k)}"${k===a.id?' selected':''}>${esc(v.c.nome)}</option>`).join('')}</select>`:''}${s.st==='ativa'?'<button class="bt mini" data-sgmuda="pausada">Pausar</button>':`<button class="bt mini pri" data-sgmuda="ativa">${s.st==='rascunho'?'Iniciar':s.st==='pausada'?'Retomar':'Reabrir'}</button>`}<button class="bt mini" data-gafecha aria-label="Fechar">×</button></span></header>
    <nav class="gaAbas" role="tablist">${SAGA_ABAS.map(([k,kj,n])=>`<button role="tab" aria-selected="${k===sagaAba}" class="${k===sagaAba?'on':''}" data-sgaba="${k}"><i aria-hidden="true">${kj}</i>${n}</button>`).join('')}</nav>
    <div class="gaCorpo sgCorpo">${SAGA_TELA[sagaAba](a,s)}</div>`;
  g.dataset.aba=chave;$('.gaCorpo',g).scrollTop=sc;ligaGuia(g,a);ligaSaga(g,a,s);
}
const sgDet=(k,t,n,h,aberto=false)=>h?`<details class="gaAto sgDet" data-sgd="${esc(k)}"${(sagaAberto[k]??aberto)?' open':''}><summary><b>${esc(t)}</b>${n?`<small>${esc(n)}</small>`:''}</summary><div>${h}</div></details>`:'';
const sgUl=L=>`<ul class="gaUl">${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
const sgDl=L=>`<dl class="gaOp">${L.map(([t,x])=>`<dt>${esc(t)}</dt><dd>${esc(x)}</dd>`).join('')}</dl>`;
const sgLer=(t,rot)=>`<blockquote class="gaLer">${rot?`<small class="sgRot">${esc(rot)}</small>`:''}${String(t).split(/\n\n+/).map(p=>`<p>${esc(p)}</p>`).join('')}<button class="bt mini" data-gacp="${esc(t)}">Copiar narração</button></blockquote>`;
const sgTimeN=(c,id)=>id==='*'?'Pra todo mundo':(c.times||[]).find(t=>t.id===id)?.n||id;
const SAGA_TELA={
  fase(a,s){
    const c=a.c,F=c.fases,f=sagaFase(c,sagaVendo)||sagaFase(c,s.fase)||F[0],i=F.indexOf(f),aqui=f.id===s.fase,E=sgGente(a),k='f:'+f.id;
    const LV=(f.lerV||[]).map(([r,t,se])=>[r,t,sagaVale(s,se)]),sim=LV.filter(x=>x[2]===true),talvez=LV.filter(x=>x[2]===null);
    const D=s.des[f.id]||{},prox=sagaFase(c,sagaProxima(c,s,f.id)),lug=(c.lugares||[]).find(l=>l.id===f.local);
    const v=(c.vinculos||[]).filter(x=>x.fase===f.id).map(x=>{const o=arcos()[x.arco],fi=o?.e?.final,d=fi&&x.mapa?.[fi];return {x,o,fi,d:d&&(f.desfechos||[]).find(y=>y.id===d)}});
    return `<div class="sgFaseTopo"><button class="bt mini" data-sgve="${esc(F[i-1]?.id||'')}"${i?'':' disabled'} aria-label="Ver a fase anterior">←</button><span>Fase ${i+1} de ${F.length}${aqui?s.st==='rascunho'?'':', a mesa está aqui':', só olhando'}</span><button class="bt mini" data-sgve="${esc(F[i+1]?.id||'')}"${i<F.length-1?'':' disabled'} aria-label="Ver a fase seguinte">→</button></div>
    <h3 class="sgTit">${esc(f.n)}</h3>
    <p class="sgMeta">${[lug?.n,f.quando,f.dura].filter(Boolean).map(esc).join('<i> / </i>')}</p>
    ${!aqui?`<div class="gaBts"><button class="bt mini" data-sgve="${esc(s.fase)}">Voltar pra fase da mesa</button>${s.st!=='rascunho'?`<button class="bt mini" data-sgpula="${esc(f.id)}">Pôr a mesa nesta fase</button>`:''}</div>`:''}
    ${f.se&&sagaVale(s,f.se)===false?'<p class="gaDica">Pelos desfechos marcados, esta fase não é necessária. Ela é pulada sozinha.</p>':''}
    ${v.map(({x,o,fi,d})=>d&&!D[x.time]?`<p class="gaDica">No Guia, ${esc(o.c.nome)} está com o final ${esc(fi)} marcado. ${esc(d.n)} pro ${esc(sgTimeN(c,x.time))}? <button class="bt mini" data-sgdes="${esc(f.id)}|${esc(x.time)}|${esc(d.id)}">Usar esse desfecho</button></p>`:!fi&&!D[x.time]?`<p class="gaDica">${esc(x.nota||`O desfecho do ${sgTimeN(c,x.time)} ainda não está marcado no Guia. Escolha aqui embaixo.`)}</p>`:'').join('')}
    ${f.ler?sgLer(f.ler):''}${sim.map(([r,t])=>sgLer(t,r)).join('')}
    ${talvez.length?sgDet(k+':var',sim.length||f.ler?'Outras aberturas':'Escolha a abertura',`${talvez.length} variantes`,talvez.map(([r,t])=>sgLer(t,r)).join(''),!sim.length&&!f.ler):''}
    <p class="sgObj"><b>Objetivo.</b> ${esc(f.objetivo||'')}</p>
    ${(f.participantes||[]).length?`<div class="gaChips">${f.participantes.map(id=>gaPessoaChip(a,id)).join('')}</div>`:''}
    <h4>Checklist</h4><div class="gaCks">${(f.checklist||[]).map((x,j)=>gaCheck(a,`${f.id}:c:${j}`,x)).join('')}</div>
    ${(f.gatilhos||[]).length?`<h4>Disparar</h4><div class="sgGats">${f.gatilhos.map(x=>sgGatHTML(a,s,f,x)).join('')}</div>`:''}
    ${(f.desfechos||[]).length?`<h4>Como terminou</h4>${sagaDecide(c,f).map(q=>`<div class="sgDes" role="group" aria-label="${esc(sgTimeN(c,q))}"><b>${esc(sgTimeN(c,q))}</b><div>${f.desfechos.map(d=>`<button class="bt mini${D[q]===d.id?' on':''}" aria-pressed="${D[q]===d.id}" data-sgdes="${esc(f.id)}|${esc(q)}|${esc(d.id)}">${esc(d.n)}</button>`).join('')}</div>${D[q]?`<p>${esc(f.desfechos.find(d=>d.id===D[q])?.efeito||'')}</p>`:''}</div>`).join('')}`:''}
    ${f.pontos?sgPontos(c,s):''}
    ${aqui?`<div class="sgProx">${prox?`<span><small>Depois desta</small><b>${esc(prox.n)}</b></span><button class="bt pri" data-sgvai="${esc(prox.id)}"${s.st==='ativa'?'':' disabled'}>Ir pra próxima fase</button>`:`<span><small>Última fase</small><b>Fim da saga</b></span><button class="bt pri" data-sgmuda="encerrada"${s.st==='ativa'?'':' disabled'}>Encerrar a saga</button>`}</div>`:''}
    <h4 class="sgMais">Pra consultar</h4>
    ${sgDet(k+':tes','Testes',conta7((f.testes||[]).length,'teste','testes'),(f.testes||[]).length?`<p class="trv">1d20 + bônus do atributo (1 a cada 25 pontos, no máximo 5) contra a DT. 20 é crítico e 1 é desastre.</p>${f.testes.map((t,j)=>sgTesteHTML(a,f,t,j,E)).join('')}`:'')}
    ${sgDet(k+':dia','Falas prontas',conta7((f.dialogos||[]).length,'fala','falas'),(f.dialogos||[]).map(([q,t])=>gaFala(q,t)).join('')+((f.perguntas||[]).length?`<h4>Se perguntarem</h4>${sgDl(f.perguntas)}`:''))}
    ${sgDet(k+':rot','Rotas e escolhas',conta7((f.rotas||[]).length,'caminho','caminhos'),(f.rotas||[]).length?sgDl(f.rotas):'')}
    ${sgDet(k+':pis','Pistas',conta7((f.pistas||[]).length,'pista','pistas'),(f.pistas||[]).length?`<div class="gaCks">${f.pistas.map((x,j)=>gaCheck(a,`${f.id}:p:${j}`,x)).join('')}</div>`:'')}
    ${sgDet(k+':ris','Riscos e itens','',((f.riscos||[]).length?`<h4>Riscos</h4>${sgUl(f.riscos)}`:'')+((f.itens||[]).length?`<h4>Itens</h4><div class="gaCks">${f.itens.map((x,j)=>gaCheck(a,`${f.id}:i:${j}`,x)).join('')}</div>`:''))}
    ${sgDet(k+':riv','Se ninguém intervier',conta7((f.rivais||[]).length,'passo','passos'),(f.rivais||[]).length?`<ol class="gaUl">${f.rivais.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:'')}
    ${sgDet(k+':dsf','Desfechos por inteiro',conta7((f.desfechos||[]).length,'desfecho','desfechos'),(f.desfechos||[]).length?`<dl class="gaOp">${f.desfechos.map(d=>`<dt>${esc(d.n)}</dt><dd>${d.cond?`<b>Quando:</b> ${esc(d.cond)}<br>`:''}${esc(d.efeito||'')}</dd>`).join('')}</dl>`:'')}
    ${(f.detalhe||[]).map(([t,x],j)=>sgDet(`${k}:d${j}`,t,'',Array.isArray(x)?Array.isArray(x[0])?gaTabela(x):sgUl(x):String(x).split(/\n\n+/).map(p=>`<p>${esc(p)}</p>`).join(''))).join('')}`;
  },
  fases(a,s){
    return `<ol class="sgLista">${a.c.fases.map((f,i)=>{const D=s.des[f.id]||{},fora=sagaVale(s,f.se)===false,tot=(f.checklist||[]).length,ok=(f.checklist||[]).filter((_,j)=>a.e.check?.[`${f.id}:c:${j}`]).length;
      return `<li class="${f.id===s.fase&&s.st!=='rascunho'?'aqui':s.feitas[f.id]?'feita':''}${fora?' fora':''}"><button type="button" data-sgve="${esc(f.id)}"><i>${i+1}</i><span><b>${esc(f.n)}</b><small>${[f.quando,fora?'não precisa':'',Object.entries(D).map(([q,d])=>`${q==='*'?'':sgTimeN(a.c,q)+': '}${f.desfechos.find(x=>x.id===d)?.n||''}`).join(', ')].filter(Boolean).map(esc).join('. ')}</small></span><em>${ok}/${tot}</em></button></li>`}).join('')}</ol>`;
  },
  chaves(a,s){
    const E=sgGente(a),K=Object.entries(s.chaves);
    return `${K.map(([k,x])=>sgChaveHTML(a,s,k,x)).join('')||'<p class="trv">Nenhuma chave sorteada ainda. Ela nasce no botão da fase ou aqui embaixo, com quem você quiser.</p>'}
      <section class="gaBloco"><h3>Sortear uma chave</h3><p class="trv">Serve pra qualquer número a partir de 2. Marque quem entra.</p>
      <div class="sgQuem">${E.filter(x=>x.situ!=='fora').map(x=>`<label><input type="checkbox" data-sgcq="${esc(x.id)}"${x.situ==='ativo'?' checked':''}> <span><b>${esc(x.n)}</b><small>${esc(sgTimeN(a.c,x.time))}</small></span></label>`).join('')}</div>
      <div class="campos"><div class="campo"><label>Nome da chave<input id="sgCn" maxlength="40" value="Chave ${K.length+1}"></label></div><div class="campo"><label>Formato<select id="sgCm"><option value="solo">Um contra um</option><option value="dupla">Dupla contra dupla</option></select></label></div><div class="campo"><label>Se der ímpar<select id="sgCi"><option value="folga">Um passa de folga</option><option value="trio">Uma luta vira de três</option></select></label></div></div>
      <button class="bt pri" data-sgcria>Sortear</button></section>`;
  },
  times(a,s){
    const E=sgGente(a),CR=a.c.criterios||[];
    return `${sgPontos(a.c,s)}${(a.c.times||[]).map(t=>{const M=E.filter(x=>x.time===t.id);return `<article class="gaPes sgTime"><header><span class="gaPesK">${esc(t.kanji||'忍')}</span><div><h3>${esc(t.n)}</h3><small>${[t.vila,t.sensei?'sensei '+t.sensei:''].filter(Boolean).map(esc).join(', ')}</small></div></header>${t.nota?`<p>${esc(t.nota)}</p>`:''}
      ${M.map(x=>`<div class="sgMem"><b>${esc(x.n)}</b><select data-sgsitu="${esc(x.id)}" aria-label="Situação de ${esc(x.n)}">${Object.entries(SAGA_SITU).map(([k,n])=>`<option value="${k}"${x.situ===k?' selected':''}>${n}</option>`).join('')}</select>${x.pid?`<button class="bt mini" data-gapes="${esc(x.pid)}">Quem é</button>`:''}
        ${x.jog&&CR.length&&x.situ!=='fora'?`<div class="sgCrit">${CR.map(k=>{const v=+s.av[x.id]?.[k.id]||0;return `<span title="${esc(k.d||'')}"><small>${esc(k.n)}</small>${[0,1,2].map(n=>`<button type="button" class="${v===n?'on':''}" aria-pressed="${v===n}" aria-label="${esc(k.n)} ${n}" data-sgav="${esc(x.id)}|${esc(k.id)}|${n}">${n}</button>`).join('')}</span>`}).join('')}<p>${(()=>{const t=CR.reduce((q,k)=>q+(+s.av[x.id]?.[k.id]||0),0),min=+a.c.promove||Math.ceil(CR.length*1.2);return `Soma ${t} de ${CR.length*2}. ${t>=min?'O júri recomenda a promoção.':`O júri pede ${min}.`}`})()}${sagaFeito(s,'promove|'+x.id)?' <b>Promovido nesta saga.</b>':` <button class="bt mini" data-sgpromove="${esc(x.fid)}|${esc(x.id)}">Promover a Chūnin</button>`}</p></div>`:''}</div>`).join('')||'<p class="trv">Ninguém aqui. O time vem do campo Time da ficha.</p>'}</article>`}).join('')}
      <section class="gaBloco"><h3>Nível dos rivais</h3><p class="trv">As fichas prontas sobem ou descem juntas na hora de entrar na arena. Zero usa como estão no arquivo.</p><label class="sgNv">Ajuste <input type="number" min="-5" max="8" step="1" id="sgNv" value="${s.nv}"></label></section>
      <section class="gaBloco"><h3>Encaixar mais alguém</h3><div class="campos"><div class="campo"><label>Nome<input id="sgEn" maxlength="40"></label></div><div class="campo"><label>Time<select id="sgEt">${(a.c.times||[]).map(t=>`<option value="${esc(t.id)}">${esc(t.n)}</option>`).join('')}</select></label></div><div class="campo"><label>Nível<input id="sgEv" type="number" min="1" max="100" value="14"></label></div></div><button class="bt" data-sgextra>Encaixar</button></section>`;
  },
  pessoas:a=>ABA_GUIA.pessoas(a),
  lutas(a){
    return `<p class="trv">Cada luta abre com cenário, terreno e quem você marcar. Se tiver arena aberta, ela vai pra Guardadas.</p>${(a.c.lutas||[]).map(L=>`<article class="gaLuta"><header><h3>${esc(L.n)}</h3><small>${esc((a.c.lugares||[]).find(l=>l.id===L.lugar)?.n||'')}${L.amistosa?', com juiz: ninguém morre':''}</small></header>
      ${(L.inimigos||[]).length?`<p><b>Do outro lado:</b> ${L.inimigos.map(i=>`${i.qtd>1?i.qtd+'× ':''}${esc(sgNomeDe(a,i))}${i.escondido?' (escondido)':''}`).join(', ')}</p>`:''}${L.nota?`<p class="gaDica">${esc(L.nota)}</p>`:''}${L.teste?`<p class="gaBal">${esc(L.teste)}</p>`:''}
      <button class="bt mini pri" data-sgluta="${esc(L.id)}">Escolher quem entra</button></article>`).join('')}`;
  },
  docs:a=>ABA_GUIA.docs(a),
  reg(a,s){
    const R=Object.entries(s.reg).sort((x,y)=>y[1].em-x[1].em),nome=k=>{const [t,g]=k.split('|'),x=a.c.fases.flatMap(f=>f.gatilhos||[]).find(y=>y.id===g);return t==='promove'?'Promoção de '+(sgGente(a).find(y=>'promove|'+y.id===k)?.n||'ninja'):x?.n||g||k};
    return `<section class="gaBloco"><h3>Notas da saga</h3><textarea class="gaNotas" data-ganotas placeholder="O que rolou, quem deve o quê, o que lembrar na próxima.">${esc(a.e.notas||'')}</textarea></section>
      <section class="gaBloco"><h3>Já disparado</h3><p class="trv">Cada coisa sai uma vez só, mesmo pausando, recarregando ou importando de novo.</p>${R.length?`<ul class="gaHist">${R.map(([k,v])=>`<li><time>${sgQuando(v.em)}</time> ${esc(nome(k))}${v.txt?': '+esc(v.txt):''}</li>`).join('')}</ul>`:'<p class="trv">Nada ainda.</p>'}</section>
      ${(a.e.hist||[]).length?`<section class="gaBloco"><h3>Últimas mudanças</h3><ul class="gaHist">${a.e.hist.slice(0,20).map(x=>`<li><time>${sgQuando(x.t)}</time> ${esc(x.x)}</li>`).join('')}</ul></section>`:''}
      ${a.c.verdade?sgDet('verdade','O que está por trás','só o mestre',`<p class="gaVerd">${esc(a.c.verdade)}</p>`):''}${(a.c.conselho||[]).length?sgDet('conselho','Conselhos','',a.c.conselho.map(x=>`<p>${esc(x)}</p>`).join('')):''}
      <section class="gaBloco"><h3>Arquivo</h3><div class="gaBts"><button class="bt mini" data-gabaixa>Baixar a saga com o andamento</button><button class="bt mini" data-sgzera>Zerar o andamento</button></div></section>`;
  }
};
function sgPontos(c,s){return c.pontos===false?'':`<section class="gaBloco"><h3>Pontos dos times</h3><div class="sgPts">${(c.times||[]).map(t=>`<div><span>${esc(t.n)}</span><button class="bt mini" data-sgpt="${esc(t.id)}|-1" aria-label="Tirar 1 de ${esc(t.n)}">−</button><b>${+s.pts[t.id]||0}</b><button class="bt mini" data-sgpt="${esc(t.id)}|1" aria-label="Dar 1 a ${esc(t.n)}">+</button></div>`).join('')}</div></section>`}
function sgTesteHTML(a,f,t,j,E){
  const J=E.filter(x=>x.fid&&x.situ!=='fora').map(x=>({x,f:fichas.find(y=>y.id===x.fid)})).filter(y=>y.f),r=sagaAberto['r:'+f.id+':'+j];
  return `<div class="sgTeste"><p><b>${esc(t.n||AN[t.atr])}</b><span class="sgDt">${esc(AN[t.atr])} DT ${+t.dt}</span></p>${t.ok?`<p><b>Passou:</b> ${esc(t.ok)}</p>`:''}${t.erro?`<p><b>Falhou:</b> ${esc(t.erro)}</p>`:''}
    ${J.length?`<div class="sgRola">${J.map(({x,f:q})=>`<button class="bt mini" data-sgrola="${esc(f.id)}|${j}|${esc(x.fid)}">${esc(x.n)} +${bonusTreino(q,t.atr)}</button>`).join('')}</div>`:''}${r?`<p class="sgRes r-${r.r}">${esc(r.t)}</p>`:''}</div>`;
}

/* ---------- gatilhos ---------- */
const sgChaveGat=x=>x.tipo+'|'+x.id;
const SG_GKJ={noticia:'報',arena:'戦',chave:'対',doc:'書',pessoa:'人',recompensa:'賞'};
const sgEdAberta=(a,g)=>{const r=sagaFeito(sgDe(a),sgChaveGat(g)),u=sagaCodigo(a.id,g.id);return JORNAL.edicoes.find(e=>e.u===u||r&&e.id===r.alvo)||null};
function sgGatHTML(a,s,f,g){
  const v=sagaVale(s,g.se);if(v===false)return '';const r=sagaFeito(s,sgChaveGat(g)),ed=g.tipo==='noticia'?sgEdAberta(a,g):null,ch=g.tipo==='chave'?s.chaves[g.ch]:null;
  const bt={noticia:ed?(ed.pub?'Ver no jornal':'Abrir o rascunho'):r?'Já saiu':'Deixar em rascunho',arena:'Escolher quem entra',chave:ch?'Ver a chave':'Sortear',doc:r?'Já entregue':'Entregar',pessoa:r?'Já apareceu':'Mostrar',recompensa:'Conferir e pagar'}[g.tipo];
  return `<div class="sgGat${r||ed||ch?' foi':''}"><i aria-hidden="true">${SG_GKJ[g.tipo]||'印'}</i><span><b>${esc(g.n)}</b><small>${esc([g.d||'',r?'Feito em '+sgQuando(r.em)+(r.vezes>1?`, ${r.vezes} vezes`:''):'',v===null?'Depende de um desfecho que ainda não foi marcado':''].filter(Boolean).join('. '))}</small></span><button class="bt mini${r||ed||ch?'':' pri'}" data-sggat="${esc(f.id)}|${esc(g.id)}"${r&&['doc','pessoa'].includes(g.tipo)||r&&g.tipo==='noticia'&&!ed?' disabled':''}>${bt}</button></div>`;
}
function sgDispara(a,fid,gid,b){
  const s=sgDe(a),g=(sagaFase(a.c,fid)?.gatilhos||[]).find(x=>x.id===gid);if(!g)return;
  const ch=g.tipo==='chave'&&s.chaves[g.ch];if(ch){sagaAba='chaves';return desenhaGuia()}
  if(g.tipo==='noticia'){const ed=sgEdAberta(a,g);if(ed)return sgVeEdicao(ed.id)}
  if(!sgVale1(a))return;
  return {noticia:()=>sgNoticia(a,g),arena:()=>sgEscolheLuta(a,g.luta,{gat:g}),chave:()=>sgSorteia(a,g.ch,{n:g.nch||g.n,luta:g.luta,impar:g.impar,modo:g.modo,time:g.time,origem:g.de}),
    doc:()=>{const k=sgChaveGat(g);if(sagaFeito(s,k))return;const x=itemDoArco(a,'d',g.doc);if(!x)return toast('Esse documento não está no Cofre. Importe a saga de novo.');sagaMarca(s,k);disparaDoc(a,g.doc)},
    pessoa:()=>{const x=itemDoArco(a,'p',g.p),k=sgChaveGat(g);if(!x)return toast('Essa pessoa não está no Cofre. Importe a saga de novo.');if(!sagaMarca(s,k))return;x.ver=g.ver==='tudo'?'tudo':'nome';delete x.oculto;salvaArco(true);enviaFeedMesa('chat',{canal:'avisos',texto:`人 Novo no Cofre: ${x.nome}`}).catch(()=>{});marcaArco(a,'Mostrado: '+x.nome);desenhaGuia()},
    recompensa:()=>sgPaga(a,g)}[g.tipo]?.();
}
function sgVeEdicao(id){jorEd=id;if(innerWidth<1180)fechaGuiaArco();if(atual==='jornal')rJornal();else ir('jornal')}
/* auto:1 marca o que veio do arquivo: refazer troca só isso e deixa o que o mestre escreveu à mão */
const sgMats=(x,t)=>x.materias.map((y,i)=>({...y,id:'m'+t+i,sec:JOR_SEC[y.sec]?y.sec:'vila',img:y.img||'',dest:!!y.dest,auto:1}));
/* de qual saga e gatilho veio essa edição (a marca não diz, então confere uma por uma) */
function sgOrigem(ed){if(!ed?.u)return null;for(const a of sagas())for(const f of a.c.fases||[])for(const g of f.gatilhos||[])if(g.tipo==='noticia'&&sagaCodigo(a.id,g.id)===ed.u)return {a,g};return null}
const sgPodeRefazer=ed=>ehMestre()&&!ed.pub&&!!sgOrigem(ed);
async function sgRefaz(ed){
  const o=sgOrigem(ed);if(!o||ed.pub)return;const x=sagaEdicao(o.a.c,sgDe(o.a),o.g.ed,sgGente(o.a),arcos()[o.a.id].jor);
  if(!x?.materias.length)return toast('Nenhuma matéria combina com os desfechos marcados agora.');
  if(!await kfConfirma('Montar de novo com os desfechos de agora? As matérias que vieram da saga são trocadas, inclusive as que você editou. As que você criou ficam.',{ok:'Refazer',nao:'Manter'})||ed.pub)return;
  const antes=ed.materias,minhas=antes.filter(m=>!m.auto),novas=sgMats(x,Date.now().toString(36));if(minhas.some(m=>m.dest))novas.forEach(m=>{m.dest=false});
  ed.materias=[...novas,...minhas];salvaJornal();rJornal();desfaz7('Rascunho refeito',()=>{const d=JORNAL.edicoes.find(y=>y.id===ed.id);if(!d||d.pub)return;d.materias=antes;salvaJornal();if(atual==='jornal')rJornal()});
}
/* a edição nasce em rascunho, com uma marca sem significado: publicar é sempre na tela do jornal, na mão */
function sgNoticia(a,g){
  const s=sgDe(a),k=sgChaveGat(g),u=sagaCodigo(a.id,g.id),x=sagaEdicao(a.c,s,g.ed,sgGente(a),arcos()[a.id].jor);
  if(!x)return toast('A edição desse gatilho não está no arquivo.');
  if(sagaFeito(s,k)||JORNAL.edicoes.some(e=>e.u===u)){toast('Essa edição já foi criada.');return desenhaGuia()}
  const nomeF=id=>sagaFase(a.c,id)?.n||id;
  if(!x.materias.length)return toast(x.falta.length?'Marque antes como terminou: '+x.falta.map(nomeF).join(', ')+'.':'Nenhuma matéria combina com o que aconteceu.');
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">EDIÇÃO PRO RASCUNHO</h2><p>Só entra o que combina com os desfechos marcados. Os players não veem até você publicar no jornal.</p>
    <ol class="sgPrev">${x.materias.map(y=>`<li><small>${esc((JOR_SEC[y.sec]||[y.sec])[0])}${y.dest?', manchete':''}</small><b>${esc(y.tit)}</b><span>${esc(y.sub||'')}</span></li>`).join('')}</ol>
    ${x.nao?`<p class="gaDica">${x.nao===1?'1 variante não combina':x.nao+' variantes não combinam'} com o que aconteceu e não ${x.nao===1?'entra':'entram'}.</p>`:''}${x.falta.length?`<p class="gaDica">Ficaram de fora matérias que dependem de: ${esc(x.falta.map(nomeF).join(', '))}.</p>`:''}${x.buraco.length?`<p class="gaDica">Complete no texto antes de publicar: ${esc(x.buraco.join(', '))}.</p>`:''}
    <div class="sgPe"><button class="bt pri" data-ok>Criar o rascunho</button><button class="bt" data-fecha>Agora não</button></div>`);
  $('[data-ok]',m).onclick=()=>{m.remove();if(!sagaMarca(s,k)||JORNAL.edicoes.some(e=>e.u===u))return;
    const num=JORNAL.edicoes.reduce((t,e)=>Math.max(t,+e.num||0),0)+1,t=Date.now().toString(36),ed={id:'ed'+t,num,data:x.data||new Date().toLocaleDateString('pt-BR'),pub:false,preco:x.preco,u,materias:sgMats(x,t)};
    JORNAL.edicoes.push(ed);s.reg[k].alvo=ed.id;s.reg[k].txt='rascunho da edição '+num;salvaJornal();marcaArco(a,`Jornal: edição ${num} em rascunho`);salvaArco(true);toast(`Edição ${num} em rascunho. Revise e publique quando quiser.`);desenhaGuia();if(atual==='jornal')rJornal()};
}
/* prêmio: cada ficha recebe uma vez só, e a marca fica também na ficha */
const sgRecebeu=(f,u)=>(f.unico||[]).includes(u);
function sgPaga(a,g){
  const s=sgDe(a),E=sgGente(a).filter(x=>x.jog&&x.situ!=='fora'),D=[g.ryo?fmt(g.ryo)+' ryō':'',g.nivel?`+${g.nivel} nível${g.nivel>1?'s':''}`:'',g.rep?`+${g.rep} de reputação`:'',g.item?'item: '+g.item:''].filter(Boolean).join(', ');
  if(!E.length)return toast('Nenhuma ficha de player nos times desta saga.');
  const u=x=>sagaCodigo(a.id,g.id,x.fid),L=E.map(x=>({x,f:fichas.find(y=>y.id===x.fid)})).filter(y=>y.f);
  const marca=x=>!g.para||g.para==='todos'||g.para===x.time||g.para===x.situ;
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">RECOMPENSA</h2><p>${esc(g.n)}: ${esc(D||'sem valor marcado')} pra cada um.</p>${g.d?`<p class="trv">${esc(g.d)}</p>`:''}
    <div class="sgQuem">${L.map(({x,f})=>{const ja=sgRecebeu(f,u(x));return `<label${ja?' class="ja"':''}><input type="checkbox" value="${esc(x.fid)}"${ja?' disabled':marca(x)?' checked':''}> <span><b>${esc(x.n)}</b><small>${ja?'já recebeu':esc(sgTimeN(a.c,x.time))}</small></span></label>`}).join('')}</div>
    <div class="sgPe"><button class="bt pri" data-ok>Pagar</button><button class="bt" data-fecha>Cancelar</button></div>`);
  $('[data-ok]',m).onclick=()=>{const Q=new Set($$('.sgQuem input:checked',m).map(i=>i.value)),quem=L.filter(({x,f})=>Q.has(x.fid)&&!sgRecebeu(f,u(x)));m.remove();if(!quem.length)return;const por=a.c.nome+': '+g.n;
    for(const {x,f} of quem){f.unico=[...(f.unico||[]),u(x)].slice(-80);
      if(g.ryo){f.ryo=(f.ryo||0)+ +g.ryo;ganho(f,'ryo',g.ryo,por)}if(g.nivel){f.nivel=Math.min(100,(f.nivel||1)+ +g.nivel);ganho(f,'nivel',g.nivel,por)}
      if(g.item){f.inv=((f.inv||'').trim()+'\n'+g.item).trim();ganho(f,'item',g.item,por)}if(g.rep)repGanha(f,+g.rep,por);f.em=Date.now()}
    const k=sgChaveGat(g),n=quem.map(q=>q.x.n).join(', ');if(!sagaMarca(s,k))s.reg[k].txt+=', '+n;else s.reg[k].txt=n;
    salvar();marcaArco(a,'Recompensa: '+g.n+' ('+n+')');salvaArco(true);toast('Pago pra '+n+'.');desenhaGuia();if(atual==='ficha')rFicha()};
}
async function sgPromove(a,fid,pid){
  const s=sgDe(a),f=fichas.find(x=>x.id===fid);if(!f||!sgVale1(a))return;
  if(sagaFeito(s,'promove|'+pid))return;if(!await kfConfirma(`Promover ${f.nome} a Chūnin? A patente muda na ficha e abre técnica de rank B.`,{ok:'Promover',nao:'Ainda não'}))return;
  if(!sagaMarca(s,'promove|'+pid))return;const de=f.patente||'Genin';if(!/chunin|jounin|anbu|kage/i.test(semAcento(de))){f.patente='Chunin';f.em=Date.now();ganho(f,'patente','Chunin','Promoção')}
  salvar();marcaArco(a,'Promoção: '+f.nome);salvaArco(true);toast(f.nome+' agora é Chūnin.');desenhaGuia();
}

/* ---------- chaves ---------- */
function sgSorteia(a,k,{n='',luta='',impar='folga',modo='solo',ids=null,time='',origem=''}={}){
  const s=sgDe(a);let P=sgGente(a).filter(x=>ids?ids.has(x.id):x.situ==='ativo'&&(!time||x.time===time));
  if(!ids&&origem&&s.chaves[origem]){const V=new Set(chVivos(s.chaves[origem]));P=P.filter(x=>V.has(x.id))}
  if(P.length<2)return toast('Precisa de pelo menos dois. Marque a situação de cada um na aba Times.');
  let sobra=null,L=P;if(modo==='dupla'){const d=chDuplas(P);L=d.duplas;sobra=d.sobra;if(L.length<2)return toast('Dupla contra dupla pede pelo menos quatro.')}
  const K=chNova(L,{id:k,semente:Date.now()%1e9,impar,modo});K.n=n||'Chave';K.luta=luta||'';if(sobra)K.sobra=sobra.n;s.chaves[k]=K;marcaArco(a,'Chave sorteada: '+K.n);salvaArco(true);sfx?.('dado');sagaAba='chaves';desenhaGuia();
}
const sgLados=(K,id)=>{const p=K.parts.find(x=>x.id===id);return p?.membros||[id]};
function sgChaveHTML(a,s,k,K){
  const parado=s.st!=='ativa'?' disabled':'',nome=id=>esc(chNome(K,id)),como={desistencia:'por desistência',duplo:'ninguém ficou de pé',empate:'empate, seguem todos'},ar=s.arena&&AR?.id===s.arena.ar&&s.arena.k===k?s.arena:null;
  const caiu=ar?ar.lados.map(L=>L.ids.every(id=>AR.comb.find(c=>c.id===id)?.caido)):[],pe=ar&&caiu.filter(x=>!x).length===1?ar.lados[caiu.indexOf(false)].p:'';
  return `<section class="gaBloco sgCh"><header><h3>${esc(K.n||k)}</h3><small>${conta7(K.parts.length,K.modo==='dupla'?'dupla':'ninja',K.modo==='dupla'?'duplas':'ninjas')}${K.sobra?`, ${esc(K.sobra)} ficou sem par`:''}</small></header>
    ${K.fim?`<p class="sgCamp">${K.fim==='campeao'?`Venceu <b>${esc(sgLista(K.campeao.map(id=>chNome(K,id))))}</b>`:'A chave acabou sem ninguém de pé.'}</p>`:''}
    <div class="sgRods">${K.rod.map((R,i)=>{const ult=i===K.rod.length-1&&!K.fim;return `<div class="sgRod${ult?' ult':''}"><h4>${chNomeRodada(K,i)}</h4>${R.lutas.map(x=>`<div class="sgLu${x.v?' ok':''}">${x.l.map(id=>{const fo=K.fora[id],des=fo?.como==='desistencia';return `<div class="${x.v?.includes(id)?'v':x.v?'p':''}"><span>${nome(id)}${des?'<small>desistiu</small>':''}</span>${ult?des&&fo.r===i+1?`<button class="bt mini" data-sgch="volta|${esc(k)}|${esc(id)}"${parado}>Voltar</button>`:!x.v&&!des?`<button class="bt mini${pe===id&&ar.l===x.id?' pri':''}" data-sgch="venceu|${esc(k)}|${x.id}|${esc(id)}"${parado}>Venceu</button><button class="bt mini" data-sgch="desiste|${esc(k)}|${esc(id)}" aria-label="${nome(id)} desiste"${parado}>Desiste</button>`:x.v?.includes(id)?`<button class="bt mini" data-sgch="desiste|${esc(k)}|${esc(id)}" aria-label="${nome(id)} não segue"${parado}>Não segue</button>`:'':''}</div>`}).join('')}
        ${x.v?`<p>${como[x.como]||''}${ult?` <button class="linkBt" data-sgch="reabre|${esc(k)}|${x.id}"${parado}>Corrigir</button>`:''}</p>`:ult?`${ar&&ar.l===x.id?`<p class="sgAr">${pe?`Na arena, só ${nome(pe)} ficou de pé.`:'Esta luta está aberta na arena.'}</p>`:''}<div class="gaBts"><button class="bt mini" data-sgch="arena|${esc(k)}|${x.id}"${parado}>Abrir na arena</button><button class="bt mini" data-sgch="duplo|${esc(k)}|${x.id}"${parado}>Os dois caíram</button><button class="bt mini" data-sgch="empate|${esc(k)}|${x.id}"${parado}>Empate</button></div>`:''}</div>`).join('')}${R.folga?`<p class="sgFolga"><b>${nome(R.folga)}</b> passa de folga.${ult&&!chFora(K,R.folga)?` <button class="linkBt" data-sgch="desiste|${esc(k)}|${esc(R.folga)}"${parado}>Não segue</button>`:''}</p>`:''}</div>`}).join('')}</div>
    <div class="gaBts">${!K.fim?`<button class="bt pri" data-sgch="proxima|${esc(k)}"${chPronta(K)?parado:' disabled'}>${chPronta(K)&&chVivos(K).length<2?'Fechar a chave':'Sortear a próxima rodada'}</button>`:''}${!chComecou(K)?`<button class="bt" data-sgch="denovo|${esc(k)}"${parado}>Sortear de novo</button>`:''}<button class="bt" data-sgch="elimina|${esc(k)}"${parado}>Passar os eliminados pra aba Times</button><button class="bt" data-sgch="apaga|${esc(k)}"${parado}>Apagar a chave</button></div></section>`;
}
async function sgChaveAcao(a,d){
  const s=sgDe(a),[ac,k,x,y]=d.split('|'),K=s.chaves[k];if(!K||!sgVale1(a))return;let r=null;
  if(ac==='venceu')r=chResultado(K,x,y);else if(ac==='duplo')r=chResultado(K,x,[]);else if(ac==='empate')r=chResultado(K,x,chAtual(K).lutas.find(l=>l.id===x).l.filter(id=>!chFora(K,id)));
  else if(ac==='reabre')r=chReabre(K,x);else if(ac==='desiste')r=chDesiste(K,x);else if(ac==='volta')r=chVolta(K,x);else if(ac==='proxima')r=chProxima(K);
  else if(ac==='denovo'){if(chComecou(K))return;const N=chNova(K.parts,{id:k,semente:Date.now()%1e9,impar:K.impar,modo:K.modo});s.chaves[k]={...N,n:K.n,luta:K.luta,...(K.sobra?{sobra:K.sobra}:{})};sfx?.('dado')}
  else if(ac==='elimina'){let n=0;for(const id of Object.keys(K.fora))for(const p of sgLados(K,id)){s.situ[p]=K.fora[id].como==='desistencia'?'desistiu':'eliminado';n++}toast(n?conta7(n,'ninja saiu','ninjas saíram')+' da lista de quem segue.':'Ninguém saiu desta chave ainda.')}
  else if(ac==='apaga'){if(!await kfConfirma(`Apagar "${K.n}"? O sorteio e os resultados dela somem.`,{ok:'Apagar',nao:'Manter'}))return;delete s.chaves[k]}
  else if(ac==='arena'){const l=chAtual(K)?.lutas.find(z=>z.id===x);if(!l)return;const E=sgGente(a),G=l.l.filter(id=>!chFora(K,id)).map(id=>({p:id,q:sgLados(K,id).map(i=>E.find(e=>e.id===i)).filter(Boolean)}));return sgArenaChave(a,k,l.id,G)}
  if(r?.erro)return toast(r.erro);if(ac==='venceu'||ac==='proxima')sfx?.('ok');salvaArco(true);desenhaGuia();
}

/* ---------- arena ---------- */
const sgNomeDe=(a,i)=>i.p?(a.c.pessoas||[]).find(p=>p.id===i.p)?.n||i.p:i.n;
/* põe alguém do elenco na luta: ficha da mesa, rival do arquivo (com o ajuste de nível) ou nome e nível */
function sgPoe(a,x,lado,{escondido=false,qtd=1,chefe=0}={}){
  const s=sgDe(a),n0=AR.comb.length;
  if(x.fid){const f=fichas.find(y=>y.id===x.fid);if(f){const L=lutadorDeFicha(f,lado);encheLutador(L);AR.comb.push(L)}}
  else if(x.pid){const it=itemDoArco(a,'p',x.pid),p=(a.c.pessoas||[]).find(y=>y.id===x.pid),f=it?.ficha||p?.cofre?.ficha,b=it||{id:'',nome:p?.n||x.n,estilo:p?.cofre?.estilo,kanji:p?.kanji,nv:p?.cofre?.nv||12};
    inimigoPraArena(f?{...b,ficha:sagaNivela(f,s.nv)}:b,{lado,escondido,qtd,chefe,...(f?{}:{nv:Math.max(1,(+b.nv||12)+s.nv)})})}
  else for(let i=1;i<=qtd;i++){const L=npc(qtd>1?x.n+' '+i:x.n,Math.max(1,(+x.nv||12)+s.nv),x.t||'tai',lado,chefe);if(x.kanji)L.kanji=x.kanji;if(escondido)L.escondido=true;AR.comb.push(L)}
  return AR.comb.slice(n0).map(c=>c.id);
}
async function sgMonta(a,L,nome,A,I){
  if(!ehMestre())return null;await arenaLiga();if(AR)try{await hubGuarda()}catch(e){toast(e.message);return null}
  const lug=(a.c.lugares||[]).find(l=>l.id===L.lugar)||{};AR=MOTOR.novaArena(nome);AR.ini=L.ini||'a';arHist=[];if(L.amistosa)AR.amistosa=true;
  const M=mesaDoAR();Object.assign(M,{fundo:lug.fundo||M.fundo,w:L.w||30,h:L.h||20,m:1.5,escuro:L.escuro||0});if(L.clima)M.clima={...L.clima};
  const cel=M.cel||50;M.terreno=(L.terreno||[]).map(([k,x,y,r])=>({k,x:Math.round(x*M.w*cel),y:Math.round(y*M.h*cel),r:Math.round(r*cel)}));
  const lados=[A,I].map((G,i)=>G.flatMap(({x,...o})=>sgPoe(a,x,i?'i':'a',o)));
  if(L.aviso)MOTOR.log(AR,'地 '+L.aviso); /* só o texto público: a nota do mestre fica na gaveta */
  salvaAR();sfx?.('gongo');if(innerWidth<1180)fechaGuiaArco();hubEntra();return lados;
}
function sgEscolheLuta(a,lid,{gat=null}={}){
  const L=(a.c.lutas||[]).find(x=>x.id===lid);if(!L)return;const E=sgGente(a),T=L.times||null;
  const I=(L.inimigos||[]).map((i,j)=>({i,j})),dentro=new Set(I.map(y=>'p:'+y.i.p));
  const linha=(v,n,sub,on)=>`<label><input type="checkbox" value="${esc(v)}"${on?' checked':''}> <span><b>${esc(n)}</b><small>${esc(sub)}</small></span></label>`;
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">${esc(L.n).toUpperCase()}</h2>${L.nota?`<p class="gaDica">${esc(L.nota)}</p>`:''}
    <h3>Do lado dos players</h3><div class="sgQuem" data-l="a">${E.filter(x=>x.situ!=='fora'&&!dentro.has(x.id)).map(x=>linha(x.id,x.n,sgTimeN(a.c,x.time),x.situ==='ativo'&&(x.jog||x.fid||sagaTimesJog(a.c).some(t=>t.id===x.time))&&(!T||T.includes(x.time)))).join('')}</div>
    <h3>Do outro lado</h3><div class="sgQuem" data-l="i">${I.map(({i,j})=>linha('#'+j,(i.qtd>1?i.qtd+'× ':'')+sgNomeDe(a,i),i.escondido?'chega escondido':i.se||'',!i.opcional)).join('')||'<p class="trv">Ninguém fixo. Marque dois ou mais do outro lado aqui embaixo.</p>'}${!I.length?E.filter(x=>x.situ==='ativo'&&!x.fid).map(x=>linha(x.id,x.n,sgTimeN(a.c,x.time),false)).join(''):''}</div>
    ${AR?`<p class="trv">${esc(AR.nome)} vai pra Guardadas.</p>`:''}<div class="sgPe"><button class="bt pri" data-ok>Abrir a arena</button><button class="bt" data-fecha>Cancelar</button></div>`);m.firstElementChild.classList.add('larga');
  $('[data-ok]',m).onclick=async e=>{const v=l=>$$(`.sgQuem[data-l=${l}] input:checked`,m).map(i=>i.value),A=v('a').map(id=>({x:E.find(x=>x.id===id)}));
    const B=v('i').map(id=>{if(id[0]!=='#')return {x:E.find(x=>x.id===id)};const i=L.inimigos[+id.slice(1)];return {x:i.p?{pid:i.p,n:sgNomeDe(a,i)}:i,escondido:!!i.escondido,qtd:i.qtd||1,chefe:i.chefe||0}});
    if(!A.length&&!B.length)return toast('Marque quem entra.');const Bi=new Set(B.map(b=>b.x.id).filter(Boolean));e.target.disabled=true;
    const r=await sgMonta(a,L,L.titulo||L.n,A.filter(q=>!Bi.has(q.x.id)),B);if(!r){e.target.disabled=false;return}m.remove();
    if(gat){const s=sgDe(a),k=sgChaveGat(gat);if(!sagaMarca(s,k)){s.reg[k].vezes=(s.reg[k].vezes||1)+1;s.reg[k].em=Date.now()}}
    marcaArco(a,'Arena aberta: '+L.n);salvaArco(true);desenhaGuia()};
}
/* luta da chave: o primeiro nome fica do lado de cá, o resto do outro. Trio entra com dois contra um só no lugar: o juiz avisa que é cada um por si */
async function sgArenaChave(a,k,lid,G){
  if(G.length<2)return toast('Falta gente nessa luta.');const s=sgDe(a),K=s.chaves[k],L=(a.c.lutas||[]).find(x=>x.id===K.luta)||{lugar:'',w:28,h:20,amistosa:true};
  if(AR&&!await kfConfirma(`${AR.nome} está aberta e vai pra Guardadas. Abrir a luta da chave?`,{ok:'Abrir',nao:'Cancelar'}))return;
  G=[...G].sort((x,y)=>y.q.some(e=>e.fid)-x.q.some(e=>e.fid));const nome=G.map(g=>chNome(K,g.p)).join(' × ').slice(0,60),poe=g=>g.q.map(x=>({x})),r=await sgMonta(a,{...L,aviso:G.length>2?'Luta de três: cada um por si.':L.aviso||''},nome,poe(G[0]),G.slice(1).flatMap(poe));if(!r)return;
  let i=0;const resto=G.slice(1).map(g=>({p:g.p,ids:r[1].slice(i,i+=g.q.length)}));s.arena={ar:AR.id,k,l:lid,lados:[{p:G[0].p,ids:r[0]},...resto]};
  marcaArco(a,'Arena da chave: '+nome);salvaArco(true);desenhaGuia();
}

/* ---------- toques ---------- */
function ligaSaga(g,a,s){
  const re=()=>{salvaArco();desenhaGuia()},on=(q,fn)=>$$(q,g).forEach(b=>b.onclick=()=>fn(b));
  on('[data-gafecha]',fechaGuiaArco);const q=$('#gaQual',g);if(q)q.onchange=()=>{guiaArcoId=q.value;cfg.arcoAtual=q.value;salvaCfg();desenhaGuia()};
  on('[data-sgaba]',b=>{sagaAba=b.dataset.sgaba;desenhaGuia()});on('[data-gapes]',b=>{sagaAba='pessoas';desenhaGuia();$('#gp-'+CSS.escape(b.dataset.gapes))?.scrollIntoView({block:'start'})});
  on('[data-sgmuda]',b=>mudaSaga(a.id,b.dataset.sgmuda));
  on('[data-sgve]',b=>{if(!b.dataset.sgve)return;sagaVendo=b.dataset.sgve===s.fase?'':b.dataset.sgve;sagaAba='fase';desenhaGuia()});
  const vai=id=>{if(!sgVale1(a)||!sagaVai(a.c,s,id))return;sagaVendo='';marcaArco(a,'Fase: '+sagaFase(a.c,id).n);salvaArco(true);desenhaGuia();$('.gaCorpo',g).scrollTop=0};
  on('[data-sgvai]',b=>vai(b.dataset.sgvai));on('[data-sgpula]',b=>vai(b.dataset.sgpula));
  on('[data-sgdes]',b=>{if(!sgVale1(a))return;const [f,t,d]=b.dataset.sgdes.split('|');sagaDesfecho(a.c,s,f,t,d);marcaArco(a,`${sagaFase(a.c,f).n}, ${sgTimeN(a.c,t)}: ${sagaFase(a.c,f).desfechos.find(x=>x.id===s.des[f]?.[t])?.n||'sem desfecho'}`);re()});
  on('[data-sggat]',b=>{const [f,x]=b.dataset.sggat.split('|');sgDispara(a,f,x,b)});on('[data-sgluta]',b=>sgVale1(a)&&sgEscolheLuta(a,b.dataset.sgluta));
  on('[data-sgpt]',b=>{const [t,d]=b.dataset.sgpt.split('|');s.pts[t]=(+s.pts[t]||0)+ +d;re()});
  on('[data-sgrola]',b=>{const [fid,j,id]=b.dataset.sgrola.split('|'),t=sagaFase(a.c,fid).testes[+j],f=fichas.find(x=>x.id===id);if(!f)return;const bn=bonusTreino(f,t.atr),d=1+Math.floor(Math.random()*20),r=resTeste(d,d+bn,+t.dt);
    sagaAberto['r:'+fid+':'+j]={r,t:`${f.nome}: ${d} + ${bn} = ${d+bn} contra DT ${t.dt}. ${RES_TXT[r]}.`};sfx?.('dado');marcaArco(a,`${t.n||AN[t.atr]}, ${f.nome}: ${d+bn} contra ${t.dt} (${RES_TXT[r]})`);re()});
  $$('[data-sgsitu]',g).forEach(x=>x.onchange=()=>{if(x.value==='ativo')delete s.situ[x.dataset.sgsitu];else s.situ[x.dataset.sgsitu]=x.value;marcaArco(a,`${sgGente(a).find(y=>y.id===x.dataset.sgsitu)?.n||''}: ${SAGA_SITU[x.value]}`);re()});
  on('[data-sgav]',b=>{const [p,k,n]=b.dataset.sgav.split('|');(s.av[p]=sgObj(s.av[p]))[k]=+n;re()});on('[data-sgpromove]',b=>{const [f,p]=b.dataset.sgpromove.split('|');sgPromove(a,f,p)});
  const nv=$('#sgNv',g);if(nv)nv.onchange=()=>{s.nv=Math.max(-5,Math.min(8,Math.round(+nv.value||0)));re()};
  on('[data-sgextra]',()=>{const n=$('#sgEn',g).value.trim();if(!n)return toast('Escreva o nome.');s.extra.push({id:'x:'+Date.now().toString(36),n,time:$('#sgEt',g).value,nv:Math.max(1,Math.min(100,+$('#sgEv',g).value||14))});re()});
  on('[data-sgcria]',()=>{if(!sgVale1(a))return;const ids=new Set($$('[data-sgcq]:checked',g).map(i=>i.dataset.sgcq));sgSorteia(a,'c'+Date.now().toString(36),{n:$('#sgCn',g).value.trim(),modo:$('#sgCm',g).value,impar:$('#sgCi',g).value,ids,luta:(a.c.lutas||[]).find(l=>l.duelo)?.id||''})});
  on('[data-sgch]',b=>sgChaveAcao(a,b.dataset.sgch));
  on('[data-sgzera]',async()=>{if(!await kfConfirma('Zerar fases, desfechos, chaves e notas desta saga? Ela volta pra rascunho. O que já foi pago ou saiu no jornal continua contado e não repete.',{ok:'Zerar',nao:'Manter'}))return;
    const o=arcos()[a.id];o.e=estadoInicial(a.c);const n=sagaEstado(a.c,o.e);n.reg=s.reg;sagaVendo='';sagaAba='fase';salvaArco(true);desenhaGuia()});
}

/* ---------- entradas ---------- */
{const pM=abrePainelMestre;abrePainelMestre=function(){const r=pM.apply(this,arguments),g=$('.pmModal .pmGrade');if(!g||!ehMestre())return r;
  const L=sagas(),v=L.find(a=>sgDe(a).st==='ativa')||L.find(a=>sgDe(a).st==='pausada')||L[0],s=v&&sgDe(v),p=v&&sagaProgresso(v.c,s),b=document.createElement('section');b.className='pmBloco sgPm';
  b.innerHTML=`<h3>Start de Sagas</h3>${v?`<p><b>${esc(v.c.nome)}</b>. ${SAGA_ST[s.st]}.${['ativa','pausada'].includes(s.st)?` Fase ${p.i} de ${p.n}: ${esc(sagaFase(v.c,s.fase)?.n||'')}.`:''}</p>`:'<p class="trv">Sequências inteiras de sessão, prontas pra iniciar, pausar e retomar.</p>'}<div class="loreAcoes">${s?.st==='ativa'?'<button class="bt pri" data-pmsg="fase">Abrir a fase</button>':''}<button class="bt${s?.st==='ativa'?'':' pri'}" data-pmsg="lista">Ver sagas</button></div>`;
  const onde=$('.pm6-prep>div',g);if(onde)onde.prepend(b);else g.prepend(b);
  b.onclick=e=>{const x=e.target.closest('[data-pmsg]');if(!x)return;$('.pmModal')?.remove();x.dataset.pmsg==='fase'?abreSaga(v.id):abreSagas()};return r}}
M6.sagas={kj:'章',n:'Sagas',d:'Inicia, pausa e retoma uma saga',mestre:1,f:()=>abreSagas()};
/* arena mexeu (alguém caiu, abriu, fechou): a aba Chaves acompanha */
{const rA=rArena;let ult='';rArena=function(){const r=rA.apply(this,arguments);try{const g=$('#guiaArco'),a=g&&!g.hidden&&sagaAba==='chaves'&&arcoAtual();if(ehSaga(a)&&!g.contains(document.activeElement)){const k=(AR?.id||'')+(AR?.comb||[]).filter(c=>c.caido).map(c=>c.id);if(k!==ult){ult=k;desenhaGuia()}}}catch(e){}return r}}
