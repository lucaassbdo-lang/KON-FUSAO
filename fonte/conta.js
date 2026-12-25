/* ---------- CONTA: quem é você na mesa e quais ninjas são seus ----------
   Só o dono edita a ficha (o servidor confere). Ficha sem dono: quem vincular primeiro fica com ela;
   o mestre troca o dono quando precisar. */
const podeEditarFicha=f=>!f||ehMestre()||!!f.teste||(f.dono?!!(EU()&&f.dono===EU().id):!nuvemOn);
function vinculaFicha(f){
  const eu=EU();if(!eu)return login(()=>vinculaFicha(f));
  if(f.dono&&f.dono!==eu.id&&!ehMestre())return toast('Essa ficha já tem dono.');
  f.dono=eu.id;f.donoNome=eu.apelido;f.em=Date.now();salvar();sfx('ok');toast(f.nome+' agora é seu.');
}
function aplicaDonoFicha(f){
  const S=$('#ficha'),A=$('#fichaAjustes');if(!S||!f)return;
  const alheia=!podeEditarFicha(f);
  S.classList.toggle('alheia',alheia);
  $('#fichaDono')?.remove();
  if(!alheia)return;
  const eu=EU();
  A.insertAdjacentHTML('afterbegin',`<div class="aviso fichaDono" id="fichaDono"><b>封 Só leitura.</b> ${f.dono?`Essa ficha é de <b>${esc(f.donoNome||'outro player')}</b>: só o dono edita.`:eu?'Essa ficha ainda não tem dono.':'Entre na sua conta pra editar os seus ninjas.'}${!f.dono?`<button class="bt pri" id="fdVincula">${eu?'É minha: vincular':'Entrar'}</button>`:''}</div>`);
  const b=$('#fdVincula');if(b)b.onclick=()=>{if(eu){vinculaFicha(f);rFicha()}else login(()=>rFicha())};
}
function rConta(){
  const B=$('#ctCorpo'),eu=EU(),M=ehMestre();
  const mn=$('#mConta');if(mn)mn.textContent=eu?eu.apelido:'';
  if(!eu){
    B.innerHTML=`<div class="ctCartao fora">${m7Portao()}<b class="ctKanji" aria-hidden="true">名</b><h2>Quem é você na mesa?</h2><p>Apelido e senha. Se o apelido ainda não existir, a conta é criada na hora. Ela grava quem você é e quais ninjas são seus: só o dono edita a própria ficha.</p>
    <div class="ctBts"><button class="bt pri" id="ctEntra">Entrar</button></div></div>${M?'<section class="bloco"><h2>Mestre</h2><p class="trv">Jogador da conta antiga travou pedindo código? Gere aqui.</p><button class="bt" id="ctCodM">Código de vínculo</button></section>':''}`;
    if(M)$('#ctCodM').onclick=()=>abreVinculo();
    $('#ctEntra').onclick=()=>login();
    return;
  }
  const minhas=fichas.filter(f=>f.dono===eu.id&&!f.teste),livres=fichas.filter(f=>!f.dono&&!f.npc&&!f.teste),outras=fichas.filter(f=>f.dono&&f.dono!==eu.id&&!f.teste);
  const cartao=(f,acao)=>{const c=CLA(f.cla),cl=CLSF(f.cls),e=est(f);return `<div class="ctFicha" style="--c:${esc(e.cor||'#ff7a1a')}"><span class="ctRet"><img src="${esc(retratoDe(f,'menu'))}" alt="" style="${retEnq(f,'menu')?vzFoto(vzEst(f)):''}"></span><span class="ctTx"><b>${esc(f.nome||'Sem nome')}</b><small>${esc(c?.n||'')}${cl?' · '+esc(cl.n):''} · Nv ${Number(f.nivel)||1}${f.dono&&f.dono!==eu.id?' · de '+esc(f.donoNome||'outro player'):''}</small></span>${acao}</div>`};
  B.innerHTML=`<div class="ctCartao eu"><b class="ctKanji" aria-hidden="true">${esc((eu.apelido||'?').slice(0,1).toUpperCase())}</b><div><small>CONECTADO COMO</small><h2>${esc(eu.apelido)}</h2><p>${M?'Este aparelho também é do mestre.':'Só você edita os ninjas da sua lista.'}</p></div><div class="ctBts"><button class="bt" id="ctTroca">Trocar de conta</button><button class="bt" id="ctSai">Sair</button></div></div>
  <section class="bloco"><h2>Meus ninjas</h2>${minhas.length?`<div class="ctLista">${minhas.map(f=>cartao(f,`<button class="bt" data-ctabre="${esc(f.id)}">Abrir</button>`)).join('')}</div>`:'<p class="trv">Nenhum ainda. Crie um ninja novo ou vincule um sem dono.</p>'}<p><button class="bt pri" data-ir="novo">+ Novo ninja</button></p></section>
  ${livres.length?`<section class="bloco"><h2>Sem dono</h2><p class="trv">Se um desses é seu, vincule. Quem vincular primeiro fica com a ficha; o mestre corrige se der errado.</p><div class="ctLista">${livres.map(f=>cartao(f,`<button class="bt pri" data-ctvinc="${esc(f.id)}">É meu</button>`)).join('')}</div></section>`:''}
  ${M&&outras.length?`<section class="bloco"><h2>Ninjas da mesa (mestre)</h2><div class="ctLista">${outras.map(f=>cartao(f,`<button class="bt mini" data-ctcod="${esc(f.dono)}">Código de vínculo</button><button class="bt mini" data-ctlivra="${esc(f.id)}">Tirar dono</button>`)).join('')}</div></section>`:''}`;
  $$('[data-ctcod]',B).forEach(b=>b.onclick=()=>abreVinculo(b.dataset.ctcod));
  $('#ctTroca').onclick=()=>{sairConta();login()};
  $('#ctSai').onclick=()=>sairConta();
  $$('[data-ctabre]',B).forEach(b=>b.onclick=()=>{fAtual=b.dataset.ctabre;aba='status';ir('ficha')});
  $$('[data-ctvinc]',B).forEach(b=>b.onclick=()=>{vinculaFicha(fichas.find(f=>f.id===b.dataset.ctvinc));rConta()});
  $$('[data-ctlivra]',B).forEach(b=>b.onclick=async()=>{const f=fichas.find(x=>x.id===b.dataset.ctlivra);if(!f||!await kfConfirma('Tirar o dono de '+f.nome+'?'))return;delete f.dono;delete f.donoNome;f.em=Date.now();salvar();rConta()});
}
