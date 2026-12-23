/* ===== LOJA NINJA (tela) =====
   Player compra fora de luta com o ryō da ficha. Com a nuvem, quem confere preço, saldo e dono é o servidor.
   O mestre edita tudo: nome, rank, preço, texto, estoque, nível mínimo, e cria item novo.
   As regras (escala, preço, compra) ficam em loja-regras.js, que o servidor também usa. */
var LOJA_KEY='konfusao.loja';
var LOJA=(()=>{try{const v=JSON.parse(localStorage.getItem(LOJA_KEY)||'null');if(v&&Array.isArray(v.itens))return v}catch(e){}return null})();
NUV_K[LOJA_KEY]='loja';NUV_LOCAL.loja=LOJA_KEY;
const lojaLista=()=>lojaItens(LOJA);
function salvaLoja(){try{localStorage.setItem(LOJA_KEY,JSON.stringify(LOJA))}catch(e){}nuvemSobe(LOJA_KEY,LOJA)}
/* o mestre mexe numa cópia da loja de fábrica na primeira edição */
const lojaEditavel=()=>{if(!LOJA||!Array.isArray(LOJA.itens)||!LOJA.itens.length)LOJA={itens:JSON.parse(JSON.stringify(LOJA_BASE))};return LOJA};
const lojaEst={cat:'arma',fid:null,editar:false,conf:''};
const lojaRyo=v=>fmt(Math.max(0,Math.round(+v||0)))+' ryō';
function fichasDaLoja(){
  const eu=typeof EU==='function'?EU():null;
  return fichas.filter(f=>!f.teste&&!f.morto&&(ehMestre()||(eu&&f.dono===eu.id)));
}
/* o que o livro pede pra essa ficha, em uma linha */
function lojaLivroNota(f,it){
  if(!f||it.cat!=='livro'||!it.jt)return '';
  if((f.jutsus||[]).some(j=>nomeJutsu(j.n)===it.jt))return 'Você já sabe essa técnica.';
  const j=JT.find(x=>x[1]===it.jt);if(!j)return 'Técnica fora do catálogo: o mestre resolve.';
  try{if(!jtLiberado(j,f))return 'Sua ficha ainda não pode aprender essa (afinidade ou clã). O mestre decide.'}catch(e){}
  return '';
}
function lojaCard(it,f,M){
  const c=LOJA_CATS[it.cat]||{kj:'品',n:'Item'},a=f?attrs(f):null,ef=lojaEfeito({loja:lojaSnap(it)},a);
  const motivo=f?motivoCompra(f,it,1):'Escolha uma ficha.';
  const qd=Math.max(1,Math.round(+it.q||1)),nota=lojaLivroNota(f,it);
  const conf=lojaEst.conf===it.id;
  return `<article class="ljCard${it.off?' off':''}" data-lj="${esc(it.id)}">
    <header><i class="ljKj" aria-hidden="true">${c.kj}</i><b>${esc(it.n)}</b><span class="ljRk r-${esc(lojaRank(it.rank))}" title="Rank ${esc(lojaRank(it.rank))}">${esc(lojaRank(it.rank))}</span></header>
    <p class="ljTx">${esc(it.txt||'')}</p>
    ${ef?`<p class="ljEf">${esc(ef)}</p>`:''}
    ${nota?`<p class="ljNota">${esc(nota)}</p>`:''}
    <div class="ljPe">
      <span class="ljPreco">${lojaRyo(it.preco)}${qd>1?` <small>· vem ${qd}</small>`:''}</span>
      ${typeof it.estoque==='number'?`<small class="ljEst">${it.estoque>0?it.estoque+' no estoque':'esgotado'}</small>`:''}
      ${+it.nvMin?`<small class="ljEst">nível ${+it.nvMin}+</small>`:''}
      ${it.off?'<small class="ljEst">fora da vitrine</small>':''}
      <button type="button" class="bt ${conf?'pri':''} mini ljCompra" data-ljc="${esc(it.id)}" ${motivo?'disabled':''} title="${esc(motivo||'')}">${conf?'Confirmar · −'+lojaRyo(it.preco):'Comprar'}</button>
      ${M?`<button type="button" class="bt mini" data-lje="${esc(it.id)}" aria-label="Editar ${esc(it.n)}">Editar</button>`:''}
    </div>
    ${motivo&&f?`<small class="ljPor">${esc(motivo)}</small>`:''}
  </article>`;
}
function lojaForm(it){
  const sel=(k,ops,v)=>`<select data-lf="${k}">${ops.map(([x,n])=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(n)}</option>`).join('')}</select>`;
  const jts=JT.filter(j=>j[0]!=='cla').map(j=>[j[1],j[1]+' ('+j[2]+')']);
  return `<article class="ljCard ljForm" data-ljform="${esc(it.id)}">
    <div class="ljCampos">
      <label>Nome<input data-lf="n" maxlength="80" value="${esc(it.n||'')}"></label>
      <label>Tipo${sel('cat',Object.entries(LOJA_CATS).map(([k,v])=>[k,v.n]),it.cat)}</label>
      <label>Rank${sel('rank',LOJA_RANKS.map(r=>[r,r]),lojaRank(it.rank))}</label>
      <label>Preço (ryō)<input data-lf="preco" type="number" min="0" step="50" value="${Math.round(+it.preco||0)}"><small>sugerido: ${fmt(LOJA_PRECO[lojaRank(it.rank)])}</small></label>
      ${it.cat==='arma'?`<label>Escala no${sel('at',Object.entries(LOJA_ATR),it.at||'agi')}</label><label>Propriedade${sel('prop',[['','Nenhuma'],...Object.entries(LOJA_PROP).map(([k,v])=>[k,v[0]])],it.prop||'')}</label>`:''}
      ${it.cat==='armadura'?`<label class="ljChk"><input type="checkbox" data-lf="pesada"${it.pesada?' checked':''}> Pesada (−1 no Desviar)</label>`:''}
      ${it.cat==='livro'?`<label class="ljLargo">Técnica que ensina${sel('jt',[['','Escolha…'],...jts],it.jt||'')}</label>`:''}
      ${it.cat==='pergaminho'?`<label class="ljChk"><input type="checkbox" data-lf="selado"${it.selado?' checked':''}> Jutsu selado (ataque de dano fixo)</label><label>Efeito ao acertar${sel('cond',LOJA_CONDS.map(c=>[c,c||'Nenhum']),it.cond||'')}</label>`:''}
      ${['pergaminho','ferramenta','remedio'].includes(it.cat)?`<label>Vem quantos<input data-lf="q" type="number" min="1" max="99" value="${Math.max(1,Math.round(+it.q||1))}"></label>`:''}
      <label>Estoque<input data-lf="estoque" type="number" min="0" placeholder="sem limite" value="${typeof it.estoque==='number'?it.estoque:''}"></label>
      <label>Nível mínimo<input data-lf="nvMin" type="number" min="0" max="100" placeholder="qualquer" value="${+it.nvMin||''}"></label>
      <label class="ljLargo">Texto<textarea data-lf="txt" rows="2" maxlength="300">${esc(it.txt||'')}</textarea></label>
      <label class="ljChk"><input type="checkbox" data-lf="vende"${it.off?'':' checked'}> À venda</label>
    </div>
    <p class="ljEf">${esc(lojaEfeito({loja:lojaSnap(it)},null))}</p>
    <div class="ljPe"><button type="button" class="bt pri mini" data-ljok="${esc(it.id)}">Pronto</button><button type="button" class="bt mini" data-ljdup="${esc(it.id)}">Duplicar</button><button type="button" class="bt red mini" data-ljx="${esc(it.id)}">Tirar da loja</button></div>
  </article>`;
}
/* a lista (com editor do mestre); a cena desenhada fica em loja-cena.js */
function abreLojaLista(fid,editar){
  const L=fichasDaLoja();
  if(fid)lojaEst.fid=fid;if(!L.some(f=>f.id===lojaEst.fid))lojaEst.fid=L[0]?.id||null;
  lojaEst.editar=!!editar&&ehMestre();lojaEst.conf='';
  $('#ljModal')?.remove();
  const m=modal(`<div id="ljCorpo"></div>`);m.id='ljModal';m.classList.add('ljModal');
  pintaLoja();return m;
}
function pintaLoja(){
  const R=$('#ljCorpo');if(!R)return;
  const M=ehMestre(),L=fichasDaLoja(),f=fichas.find(x=>x.id===lojaEst.fid)||null;
  const lista=lojaLista().filter(it=>M||!it.off),porCat=k=>lista.filter(it=>it.cat===k);
  const editId=lojaEst.editId;
  R.innerHTML=`<header class="ljTopo"><i class="ljSelo" aria-hidden="true">商</i><div><h2>Loja ninja</h2><p class="trv">Compra fora de luta. O ryō sai da ficha na hora${M?'':' e o mestre vê no registro de ganhos'}. Livro vira pedido de aprendizado pro mestre.</p></div>
    ${M?`<button type="button" class="bt ${lojaEst.editar?'pri':''}" id="ljEd">${lojaEst.editar?'Ver como player':'Editar loja'}</button>`:''}</header>
    <div class="ljQuem">${L.length?L.map(x=>`<button type="button" class="chip${x.id===lojaEst.fid?' on':''}" data-ljf="${esc(x.id)}">${esc(x.nome)}</button>`).join(''):`<p class="trv">${M?'Nenhuma ficha na mesa.':'Você ainda não tem ficha vinculada. Vincule em Conta → "É meu".'}</p>`}
      ${f?`<span class="ljSaldo"><small>Ryō de ${esc(f.nome)}</small><b>${lojaRyo(f.ryo)}</b></span>`:''}</div>
    <nav class="ljCats" aria-label="Seções da loja">${Object.entries(LOJA_CATS).map(([k,v])=>`<button type="button" class="chip${k===lojaEst.cat?' on':''}" data-ljk="${k}"><i>${v.kj}</i> ${v.n} <small>${porCat(k).length}</small></button>`).join('')}</nav>
    <div class="ljGrade">${porCat(lojaEst.cat).map(it=>lojaEst.editar&&it.id===editId?lojaForm(it):lojaCard(it,f,lojaEst.editar)).join('')||vazioHTML(LOJA_CATS[lojaEst.cat].kj,'Nada nessa seção',M?'Crie um item novo aqui.':'O mestre ainda não colocou nada à venda aqui.')}</div>
    ${lojaEst.editar?`<div class="ljPe ljRodape"><button type="button" class="bt pri" id="ljNovo">＋ Item novo em ${esc(LOJA_CATS[lojaEst.cat].n)}</button><button type="button" class="bt" id="ljFab">Voltar pra loja de fábrica</button></div>`:''}
    <div class="ljPe ljRodape"><button type="button" class="bt" data-fecha>Fechar</button></div>`;
  $$('[data-fecha]',R).forEach(b=>b.onclick=()=>$('#ljModal')?.remove());
  $$('[data-ljf]',R).forEach(b=>b.onclick=()=>{lojaEst.fid=b.dataset.ljf;lojaEst.conf='';pintaLoja()});
  $$('[data-ljk]',R).forEach(b=>b.onclick=()=>{lojaEst.cat=b.dataset.ljk;lojaEst.conf='';lojaEst.editId='';pintaLoja()});
  const ed=$('#ljEd',R);if(ed)ed.onclick=()=>{lojaEst.editar=!lojaEst.editar;lojaEst.editId='';pintaLoja()};
  $$('[data-ljc]',R).forEach(b=>b.onclick=async()=>{
    const it=lojaLista().find(x=>x.id===b.dataset.ljc);if(!it||!f)return;
    if(lojaEst.conf!==it.id){lojaEst.conf=it.id;pintaLoja();return}
    lojaEst.conf='';b.disabled=true;await compraLoja(f,it,1);pintaLoja();
  });
  $$('[data-lje]',R).forEach(b=>b.onclick=()=>{lojaEst.editId=b.dataset.lje;pintaLoja()});
  if(!M)return;
  const acha=id=>lojaEditavel().itens.find(x=>x.id===id);
  $$('[data-ljform]',R).forEach(F=>{
    const it=acha(F.dataset.ljform);if(!it)return;
    $$('[data-lf]',F).forEach(inp=>inp.onchange=()=>{
      const k=inp.dataset.lf;
      if(k==='vende'){if(inp.checked)delete it.off;else it.off=true}
      else if(['pesada','selado'].includes(k)){if(inp.checked)it[k]=true;else delete it[k]}
      else if(['preco','q','nvMin'].includes(k)){const v=Math.max(0,Math.round(+inp.value||0));if(v)it[k]=v;else delete it[k]}
      else if(k==='estoque'){if(inp.value==='')delete it.estoque;else it.estoque=Math.max(0,Math.round(+inp.value||0))}
      else it[k]=String(inp.value).slice(0,k==='txt'?300:80);
      if(k==='cat'){lojaEst.cat=it.cat}
      salvaLoja();if(['cat','rank','at','prop','pesada','selado','cond','jt'].includes(k))pintaLoja();
    });
  });
  $$('[data-ljok]',R).forEach(b=>b.onclick=()=>{lojaEst.editId='';pintaLoja()});
  $$('[data-ljdup]',R).forEach(b=>b.onclick=()=>{const L2=lojaEditavel().itens,i=L2.findIndex(x=>x.id===b.dataset.ljdup);if(i<0)return;const c={...L2[i],id:'it'+Date.now().toString(36),n:L2[i].n+' (cópia)'};L2.splice(i+1,0,c);lojaEst.editId=c.id;salvaLoja();pintaLoja()});
  $$('[data-ljx]',R).forEach(b=>b.onclick=()=>{const L2=lojaEditavel().itens,i=L2.findIndex(x=>x.id===b.dataset.ljx);if(i<0)return;const [x]=L2.splice(i,1);lojaEst.editId='';salvaLoja();pintaLoja();toast(x.n+' saiu da loja')});
  const nv=$('#ljNovo',R);if(nv)nv.onclick=()=>{const k=lojaEst.cat,r='D';const it={id:'it'+Date.now().toString(36),cat:k,n:'Item novo',rank:r,preco:LOJA_PRECO[r],txt:''};if(k==='arma')it.at='agi';if(['pergaminho','ferramenta','remedio'].includes(k))it.q=1;lojaEditavel().itens.push(it);lojaEst.editId=it.id;salvaLoja();pintaLoja()};
  const fab=$('#ljFab',R);if(fab)fab.onclick=async()=>{if(!await kfConfirma('Voltar pra loja de fábrica? Os itens que você criou ou mudou somem.'))return;LOJA={itens:JSON.parse(JSON.stringify(LOJA_BASE))};lojaEst.editId='';salvaLoja();pintaLoja();toast('Loja de fábrica de volta')};
}
async function compraLoja(f,it,qtd){
  const motivo=motivoCompra(f,it,qtd);if(motivo){toast(motivo);return false}
  const total=Math.round(+it.preco||0)*qtd;
  if(typeof nuvemOn!=='undefined'&&nuvemOn&&f.id!==TESTE_ID){
    try{
      const limpa=!fSuja(f);
      const r=await nuvPost({k:'compra',ficha:f.id,item:it.id,qtd,mestre:ehMestre()?chaveMestre():undefined,...perfilMesa()});
      const n=r.ficha;Object.assign(f,{ryo:n.ryo,itens:n.itens,ganhos:n.ganhos,pedidos:n.pedidos,em:n.em});
      NUV.base[f.id]=n.em;guardaBase();if(limpa)NUV.fsig[f.id]=fSig(f);if(r.rev)NUV.revs.fichas=r.rev;
      try{localStorage.setItem(KEY,JSON.stringify(fichas))}catch(e){}
      if(typeof it.estoque==='number'&&LOJA?.itens){const x=LOJA.itens.find(y=>y.id===it.id);if(x)x.estoque=Math.max(0,x.estoque-qtd);try{localStorage.setItem(LOJA_KEY,JSON.stringify(LOJA))}catch(e){}}
    }catch(e){toast(e.message||'A compra não passou.');return false}
  }else if(ehMestre()||f.id===TESTE_ID){
    Object.assign(f,aplicaCompra(f,it,qtd,Date.now()));
    if(typeof it.estoque==='number'){const x=lojaEditavel().itens.find(y=>y.id===it.id);if(x){x.estoque=Math.max(0,x.estoque-qtd);salvaLoja()}}
    salvar();
  }else{
    (f.pedidos=f.pedidos||[]).push({id:'pd'+Date.now().toString(36),em:Date.now(),tipo:'item',txt:`Comprar ${qtd}× ${it.n} na loja (${fmt(total)} ryō)`,st:'pendente'});salvar();
    toast('Sem nuvem agora: a compra virou pedido pro mestre.');return true;
  }
  sfx('ok');toast(`${it.n} na bolsa de ${f.nome}. Sobrou ${lojaRyo(f.ryo)}.`);
  if(typeof festeja==='function')try{festeja($(`[data-lj="${CSS.escape(it.id)}"]`))}catch(e){}
  if(atual==='ficha'&&fAtual===f.id&&typeof rFicha==='function')rFicha();
  return true;
}
/* inventário: botão da loja, efeito do item e equipar */
{
  const html0=EXTRA_ABA.inv.html,bind0=EXTRA_ABA.inv.bind;
  EXTRA_ABA.inv.html=(f,k)=>{
    const a=attrs(f),eqA=equipLoja(f,'arma'),eqR=equipLoja(f,'armadura');
    const usando=[eqA&&`${esc(f.equipArma)} (arma)`,eqR&&`${esc(f.equipArmadura)} (armadura)`].filter(Boolean);
    return `<div class="bloco ljInv"><h2>Loja ninja</h2><p class="trv">Arma, armadura, livro e pergaminho com o ryō da ficha. ${usando.length?'Equipado: '+usando.join(' · ')+'.':'Nada da loja equipado.'}</p><button type="button" class="bt pri" id="ljAbre"><i aria-hidden="true">商</i> Abrir a loja</button></div>`+html0(f,k);
  };
  EXTRA_ABA.inv.bind=(f,re)=>{
    bind0(f,re);
    const b=$('#ljAbre');if(b)b.onclick=()=>abreLoja(f.id);
    const a=attrs(f);
    $$('#fichaCorpo .itens .item').forEach((el,i)=>{
      const x=(f.itens||[])[i];if(!x?.loja)return;
      const ef=lojaEfeito(x,a);if(ef){const p=document.createElement('small');p.className='ljItEf';p.textContent=ef;el.append(p)}
      const cat=x.loja.cat;if(!['arma','armadura'].includes(cat))return;
      const campo=cat==='arma'?'equipArma':'equipArmadura',on=f[campo]===x.n&&(+x.q||0)>0;
      const bt=document.createElement('button');bt.type='button';bt.className='bt mini ljEq'+(on?' pri':'');bt.textContent=on?(cat==='arma'?'Na mão · tirar':'Vestida · tirar'):(cat==='arma'?'Empunhar':'Vestir');
      bt.setAttribute('aria-pressed',on?'true':'false');
      bt.onclick=()=>{if(on)delete f[campo];else f[campo]=x.n;salvar();sfx('ok');re()};
      el.append(bt);
    });
  };
}
/* nuvem: a loja do mestre chega pra todo mundo */
{
  const ap0=aplicaOutra;aplicaOutra=function(nome,v){
    if(nome!=='loja')return ap0.apply(this,arguments);
    if(NUV.pend.loja)return false;
    if(v!==null&&!(v&&Array.isArray(v.itens)))return false;
    LOJA=v;try{localStorage.setItem(LOJA_KEY,JSON.stringify(v))}catch(e){}nuvUlt[LOJA_KEY]=nuvSig(JSON.stringify(v));
    if($('#ljModal'))pintaLoja();if(typeof l2Pinta==='function')l2Pinta();return true;
  };
}
$$('[data-loja]').forEach(b=>b.onclick=()=>abreLoja());
