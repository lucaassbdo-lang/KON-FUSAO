/* ===== BALCÃO DO MESTRE =====
   Tudo que o mestre manda na loja sem editar o catálogo: o dia, o que está na prateleira, quem entra nos fundos,
   as compras de cada ficha e as encomendas. Cada toque vai pro servidor (k:'loja-mestre') e volta o estado novo. */
const bal={aba:'dia',enc:'',ficha:'',busca:''};
function abreBalcao(){
  if(!ehMestre())return;if(!lojaPodeEditar())return toast('A loja inteira ainda está chegando da nuvem. Tenta de novo em uns segundos.');
  $('#balcao')?.remove();const m=modal('<div id="balCorpo"></div>');m.id='balcao';m.classList.add('l2Folha');m.firstElementChild.classList.add('larga');pintaBalcao();return m;
}
const balManda=async(op,f)=>{const r=await lojaManda({k:'loja-mestre',...op},f);pintaBalcao();if(typeof l2Pinta==='function')l2Pinta();return r};
const balData=t=>new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
function balDia(e){
  const hoje=lojaPrateleira(LOJA,e),fund=lojaPrateleira(LOJA,e,'negro'),ids=new Set([...hoje,...fund].map(i=>i.id)),cat=lojaCatalogo(LOJA),q=ljSemAcento(bal.busca);
  const fora=cat.filter(i=>!i.off&&!ids.has(i.id)&&lojaCanal(i)!=='mestre'&&!lojaPorEncomenda(i)&&(!q||ljSemAcento(i.n).includes(q)));
  const linha=(i,tem)=>`<li><img src="${esc(lojaArte(i))}" alt="" loading="lazy"><span><b>${esc(i.n)}</b><small>${lojaRyo(i.preco)}${lojaCanal(i)==='negro'?' · fundos':''}${i.fixo||LOJA_BASICO.includes(i.id)?' · todo dia':''}</small></span>
    ${tem?`<label class="balQ">Resta<input type="number" min="0" max="999" inputmode="numeric" data-bq="${esc(i.id)}" value="${i.estoque}"></label><button type="button" class="bt mini" data-bh="${esc(i.id)}" data-p="0">Tirar hoje</button>`:`<button type="button" class="bt mini" data-bh="${esc(i.id)}" data-p="1">Pôr hoje</button>`}
    <button type="button" class="bt mini${i.fixo?' pri':''}" data-bf="${esc(i.id)}" aria-pressed="${!!i.fixo}">${i.fixo?'Fixo':'Fixar'}</button></li>`;
  return `<div class="balDia"><p><b>${diaLojaReal(Date.now()).split('-').reverse().join('/')}</b>${e.vira?` <small>${e.vira} ${e.vira===1?'dia adiantado':'dias adiantados'} por você</small>`:''}<br><small>A prateleira troca à meia-noite de Brasília. Virar o dia também anda o prazo das encomendas.</small></p><button type="button" class="bt pri" id="balVira">Virar o dia</button></div>
    <h3>Na prateleira hoje <small>${hoje.length}</small></h3><ul class="balL">${hoje.map(i=>linha(i,1)).join('')}</ul>
    ${fund.length?`<h3>Nos fundos hoje <small>${fund.length}</small></h3><ul class="balL">${fund.map(i=>linha(i,1)).join('')}</ul>`:''}
    <h3>Guardado <small>${fora.length}</small></h3><label class="balB">Procurar no guardado<input id="balBusca" value="${esc(bal.busca)}"></label><ul class="balL">${fora.slice(0,40).map(i=>linha(i,0)).join('')}</ul>${fora.length>40?`<p class="trv">Mais ${fora.length-40}. Procure pelo nome.</p>`:''}`;
}
function balFichas(e){
  const cat=lojaCatalogo(LOJA),L=fichas.filter(f=>!f.teste&&!f.npc);if(!L.length)return vazioHTML('客','Nenhuma ficha na mesa','');
  return `<p class="trv">Conta itens diferentes comprados na frente da loja. Presente, equipamento inicial, compra desfeita e repetida não contam. O player não vê este número.</p><ul class="balF">${L.map(f=>{
    const n=lojaIdsValidos(e,f,cat).size,ab=lojaFundosAberto(e,f.id),R=[...lojaRegistro(e,f.id)].reverse(),aberta=bal.ficha===f.id;
    return `<li><header><img src="${esc(retratoDe(f))}" alt=""><span><b>${esc(f.nome)}</b><small>${ab?`fundos abertos ${e.neg[f.id].por==='mestre'?'por você':'pelas compras'}`:ljTem(e.fecha,f.id)?'fundos fechados por você':`${Math.min(n,LOJA_ABRE_EM)} de ${LOJA_ABRE_EM} itens diferentes`}</small></span>
      <span class="balPt" aria-hidden="true">${Array.from({length:LOJA_ABRE_EM},(_,k)=>`<i class="${k<n?'on':''}"></i>`).join('')}</span>
      <button type="button" class="bt mini${ab?'':' pri'}" data-bn="${esc(f.id)}" data-p="${ab?0:1}">${ab?'Fechar fundos':'Abrir fundos'}</button><button type="button" class="bt mini" data-bv="${esc(f.id)}" aria-expanded="${aberta}">Compras (${R.length})</button></header>
      ${aberta?`<ul class="balR">${R.slice(0,30).map(r=>`<li class="${r.st?'canc':''}"><span>${r.q}× ${esc(r.n)}<small>${balData(r.em)} · ${lojaRyo(r.t)}${r.c==='negro'?' · fundos':''}${r.st?' · desfeita':''}</small></span>${r.st||r.enc?'':`<button type="button" class="bt mini" data-bx="${esc(r.x)}" data-i="${esc(r.id)}" data-f="${esc(f.id)}">Desfazer</button>`}</li>`).join('')||'<li>Nada registrado.</li>'}</ul>`:''}</li>`}).join('')}</ul>`;
}
function balEnc(e){
  const nomeF=id=>fichas.find(f=>f.id===id)?.nome||'ficha apagada',cat=lojaCatalogo(LOJA),rel=Object.entries(e.rel);
  const L=[...e.enc].sort((a,b)=>lojaEncTerminou(a)-lojaEncTerminou(b)||b.em-a.em);
  return `${L.length?`<ul class="balE">${L.map(n=>{const st=lojaEncSt(n,e.num),fim=lojaEncTerminou(n),falta=n.prazo-e.num;
    return `<li class="${fim?'fim':''}"><header><img src="${esc(lojaArte(n.it||{id:n.item,cat:'arma',n:n.n}))}" alt=""><span><b>${esc(n.n)}</b><small>${esc(nomeF(n.f))} · sinal ${lojaRyo(n.sinal)} de ${lojaRyo(n.total)} · ${fim?LOJA_ENC_ST[st]:falta>0?`vence em ${falta} ${falta===1?'dia':'dias'}`:falta===0?'vence hoje':`venceu faz ${-falta} ${falta===-1?'dia':'dias'}`}</small>${n.it?.epoca?`<small>${esc([n.it.epoca.portador&&'Com quem está: '+n.it.epoca.portador,n.it.epoca.nota].filter(Boolean).join('. '))}</small>`:''}</span></header>
      ${fim?'':`<div class="balForm" data-be="${esc(n.id)}"><label>Estado<select data-k="st">${Object.entries(LOJA_ENC_ST).filter(([k])=>k!=='entregue').map(([k,v])=>`<option value="${k}"${k===st?' selected':''}>${v}</option>`).join('')}</select></label>
        <label>Resposta em (dias)<input type="number" min="0" max="365" data-k="dias" value="${Math.max(0,falta)}"></label>
        <label class="larga">O velho diz (vazio usa a fala dele)<textarea rows="2" maxlength="300" data-k="fala" placeholder="${esc(LOJA_ENC_FALA[st])}">${esc(n.fala||'')}</textarea></label>
        <label class="larga">Pista que o player lê (aparece em pista, missão e chegou)<textarea rows="2" maxlength="600" data-k="pista">${esc(n.pista||'')}</textarea></label>
        ${n.unica?`<label class="larga">O que aconteceu pra peça sair de quem estava com ela (só você vê, obrigatório pra chegar)<input maxlength="300" data-k="evento" value="${esc(ljTem(e.rel,n.item)&&e.rel[n.item].evento||'')}"></label>`:''}
        <label class="larga">Nota sua<input maxlength="600" data-k="nota" value="${esc(n.nota||'')}"></label>
        <div class="ljPe larga"><button type="button" class="bt pri mini" data-bs>Salvar</button><button type="button" class="bt mini" data-bm>Criar missão no Cofre</button></div></div>`}</li>`}).join('')}</ul>`:vazioHTML('探','Nenhuma encomenda','Quando alguém encomendar uma peça dos fundos, ela aparece aqui e só anda quando você mandar.')}
    ${rel.length?`<h3>Peças únicas soltas ou entregues</h3><ul class="balL">${rel.map(([id,r])=>`<li><span><b>${esc(cat.find(i=>i.id===id)?.n||id)}</b><small>${r.com?'com '+esc(nomeF(r.com)):'liberada: '+esc(r.evento||'')}</small></span><button type="button" class="bt mini" data-bl="${esc(id)}">Voltar pro mundo</button></li>`).join('')}</ul>`:''}`;
}
function pintaBalcao(){
  const R=$('#balCorpo');if(!R)return;const e=lojaEstado(),n=e.enc.filter(x=>!lojaEncTerminou(x)).length,cx=R.closest('.caixa'),y=cx?.scrollTop||0;
  R.innerHTML=`<h2>Balcão do mestre</h2><nav class="balN" aria-label="Partes do balcão">${[['dia','Prateleira'],['fichas','Fichas'],['enc',`Encomendas${n?` (${n})`:''}`]].map(([k,t])=>`<button type="button" class="chip${bal.aba===k?' on':''}" data-ba="${k}" aria-pressed="${bal.aba===k}">${t}</button>`).join('')}</nav>
    <div class="balC">${bal.aba==='dia'?balDia(e):bal.aba==='fichas'?balFichas(e):balEnc(e)}</div><div class="ljPe"><button type="button" class="bt" id="balItens">Editar itens</button><button type="button" class="bt" id="balFalas">Fotos e falas</button><button type="button" class="bt" data-fecha>Fechar</button></div>`;
  if(cx)cx.scrollTop=y;
  const on=(s,g)=>$$(s,R).forEach(b=>b.onclick=()=>g(b,b.dataset));
  on('[data-ba]',(b,d)=>{bal.aba=d.ba;pintaBalcao();$(`[data-ba="${d.ba}"]`,R)?.focus({preventScroll:true})});
  on('#balItens',()=>{$('#balcao')?.remove();$('#l2X')?.click();abreLojaLista(lojaEst.fid,true)});on('#balFalas',()=>{$('#balcao')?.remove();l2Editor()});
  on('#balVira',async b=>{b.disabled=true;if(await balManda({op:'virar',de:e.num}))toast('Dia virado. Prateleira nova.')});
  on('[data-bh]',(b,d)=>balManda({op:'hoje',item:d.bh,poe:d.p==='1'}));
  on('[data-bf]',(b,d)=>{const it=lojaEditavel().itens.find(i=>i.id===d.bf);if(!it)return;if(it.fixo)delete it.fixo;else it.fixo=true;salvaLoja();pintaBalcao();l2Pinta()});
  $$('[data-bq]',R).forEach(i=>i.onchange=()=>balManda({op:'estoque',item:i.dataset.bq,q:Math.max(0,Math.round(+i.value||0))}));
  const bs=$('#balBusca',R);if(bs)bs.oninput=()=>{bal.busca=bs.value;const p=bs.selectionStart;pintaBalcao();const x=$('#balBusca',R);x.focus();x.setSelectionRange(p,p)};
  on('[data-bn]',async(b,d)=>{if(d.p==='0'&&!await kfConfirma('Fechar os fundos pra essa ficha? A aba some da tela dela. As encomendas ficam guardadas.'))return;balManda({op:'fundos',ficha:d.bn,abre:d.p==='1'})});
  on('[data-bv]',(b,d)=>{bal.ficha=bal.ficha===d.bv?'':d.bv;pintaBalcao()});
  on('[data-bx]',async(b,d)=>{if(!await kfConfirma('Desfazer essa compra? O ryō volta, o item sai da bolsa e ela para de contar.'))return;if(await balManda({op:'cancela',ficha:d.f,tx:d.bx,item:d.i},fichas.find(f=>f.id===d.f)))toast('Compra desfeita')});
  on('[data-bl]',async(b,d)=>{if(!await kfConfirma('Soltar essa peça? Ela volta a poder ser encomendada. A ficha de quem tem não muda sozinha.'))return;balManda({op:'solta',item:d.bl})});
  on('[data-bs]',async b=>{const F=b.closest('[data-be]'),op={op:'encomenda',enc:F.dataset.be};$$('[data-k]',F).forEach(i=>op[i.dataset.k]=i.dataset.k==='dias'?+i.value:i.value);
    const x=e.enc.find(y=>y.id===op.enc);if(!x)return;if(op.dias===Math.max(0,x.prazo-e.num))delete op.dias;if(op.st===lojaEncSt(x,e.num)&&op.st!==x.st)delete op.st;
    if(op.st==='recusou'&&!await kfConfirma('Recusar a encomenda? O sinal volta pra ficha e ela termina aqui.'))return;
    if(op.st&&op.st!==x.st&&op.fala===(x.fala||''))op.fala='';
    if(await balManda(op,fichas.find(f=>f.id===x.f)))toast('Encomenda atualizada')});
  on('[data-bm]',b=>{const x=e.enc.find(y=>y.id===b.closest('[data-be]').dataset.be);if(!x)return;if(!editaCofre())return toast('O Cofre ainda está carregando.');const id='enc-mis-'+x.id;
    if(ARQ.itens.some(i=>i.id===id))return toast('Essa missão já está no Cofre.');
    ARQ.itens.push({id,pasta:'mis',nome:`Atrás de: ${x.n}`,rank:lojaRank(x.it?.rank),st:'aberta',data:'',img:'',tags:'Encomenda do velho',ver:'oculto',ryo:0,niveis:0,part:[],texto:x.pista||'O velho da loja achou um rastro. Falta alguém com coragem de seguir.',segredo:x.nota||''});
    const p=arqPasta;if(arqPasta==='meu')arqPasta='mis';salvaArq();arqPasta=p;toast('Missão no Cofre, escondida dos players.')});
}
