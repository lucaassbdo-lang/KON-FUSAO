/* ===== LOJA NINJA (tela) =====
   Player compra fora de luta com o ryō da ficha. Com a nuvem, quem confere preço, saldo e dono é o servidor.
   O mestre edita tudo: nome, rank, preço, texto, estoque, nível mínimo, e cria item novo.
   As regras ficam em loja-regras.js (escala, preço) e loja-estoque.js (dia, compra, encomenda), que o servidor também usa. */
var LOJA_KEY='konfusao.loja';
var LOJA=(()=>{try{const v=JSON.parse(localStorage.getItem(LOJA_KEY)||'null');if(v&&Array.isArray(v.itens))return v}catch(e){}return null})();
NUV_K[LOJA_KEY]='loja';NUV_LOCAL.loja=LOJA_KEY;
/* LOJA = catálogo do mestre (ou, no aparelho do player, a vitrine de hoje já filtrada pelo servidor: tem `srv`).
   LOJA_E = estado (dia, vendidos, histórico, encomendas). Com nuvem ele vem do servidor; sem nuvem fica neste aparelho. */
var LOJA_E_KEY='konfusao.lojaEstado';
var LOJA_E=(()=>{try{const v=JSON.parse(localStorage.getItem(LOJA_E_KEY)||'null');return v&&typeof v==='object'?v:null}catch(e){return null}})();
if(typeof BK_K!=='undefined'&&!BK_K.includes(LOJA_E_KEY))BK_K.push(LOJA_E_KEY);
function guardaLojaE(e){LOJA_E=e;try{localStorage.setItem(LOJA_E_KEY,JSON.stringify(e))}catch(x){}}
const lojaEstado=()=>estadoLoja(LOJA_E,Date.now());
/* catálogo inteiro (tela do mestre) */
const lojaLista=()=>LOJA?.srv?LOJA.itens:lojaCatalogo(LOJA);
/* o que está na prateleira hoje */
const lojaFrente=()=>LOJA?.srv?LOJA.itens:lojaPrateleira(LOJA,lojaEstado());
/* os fundos, só pra ficha que abriu: {itens, enc, peds} ou null */
function lojaFundos(fid){
  if(!fid)return null;
  if(LOJA?.srv){const n=LOJA.neg;return n&&Array.isArray(n.f?.[fid])?{itens:n.itens||[],enc:n.enc||[],peds:n.f[fid]}:null}
  const n=lojaPublica(LOJA,LOJA_E,[{id:fid}],Date.now()).neg;
  return n?{itens:n.itens,enc:n.enc,peds:n.f[fid]}:null;
}
function salvaLoja(){if(LOJA?.srv)return;try{localStorage.setItem(LOJA_KEY,JSON.stringify(LOJA))}catch(e){}nuvemSobe(LOJA_KEY,LOJA)}
/* o aparelho do mestre só edita com a loja inteira na mão, nunca em cima da vitrine do player */
const lojaPodeEditar=()=>ehMestre()&&!LOJA?.srv;
/* o mestre mexe numa cópia do catálogo; item novo de fábrica entra nela na primeira edição */
const lojaEditavel=()=>{
  if(LOJA?.srv)return {itens:[]};
  const L=lojaCatalogo(LOJA),tinha=Array.isArray(LOJA?.itens)&&LOJA.itens.length,ids=new Set((LOJA?.itens||[]).map(i=>i?.id));
  const tirados=Array.isArray(LOJA?.tirados)?LOJA.tirados:[];
  LOJA={...(LOJA||{}),itens:L.map(i=>LOJA_BASE.includes(i)?ljCopia(i):i),tirados:tinha&&!(+LOJA.cat>=2)?[...tirados,...LOJA_ANTIGOS.filter(x=>!ids.has(x))]:tirados,cat:2};
  return LOJA;
};
const lojaEst={cat:'arma',fid:null,editar:false,conf:''};
const lojaRyo=v=>fmt(Math.max(0,Math.round(+v||0)))+' ryō';
function fichasDaLoja(){
  const eu=typeof EU==='function'?EU():null;
  return fichas.filter(f=>!f.teste&&!f.npc&&!f.morto&&(ehMestre()||(eu&&f.dono===eu.id)));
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
      ${typeof it.estoque==='number'?`<small class="ljEst">${M?it.estoque+' por dia':it.estoque>0?'restam '+it.estoque+' hoje':'acabou por hoje'}</small>`:''}
      ${M&&lojaCanal(it)!=='vitrine'?`<small class="ljEst ljCanal">${lojaCanal(it)==='negro'?(lojaPorEncomenda(it)?'fundos, por encomenda':'fundos'):'só o mestre'}</small>`:''}${M&&it.fixo?'<small class="ljEst ljCanal">todo dia</small>':''}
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
      <label>Estoque por dia<input data-lf="estoque" type="number" min="0" placeholder="o velho decide" value="${typeof it.estoque==='number'?it.estoque:''}"></label>
      <label>Nível mínimo<input data-lf="nvMin" type="number" min="0" max="100" placeholder="qualquer" value="${+it.nvMin||''}"></label>
      <label>Onde vende${sel('canal',[['vitrine','Na frente'],['negro','Nos fundos'],['mestre','Só o mestre']],lojaCanal(it))}</label>
      <label>Raridade${sel('raridade',[['comum','Comum'],['incomum','Incomum'],['rara','Rara'],['lendária','Lendária']],lojaRaridade(it)==='lendaria'?'lendária':lojaRaridade(it))}</label>
      <label class="ljChk"><input type="checkbox" data-lf="fixo"${it.fixo?' checked':''}> Na prateleira todo dia</label>
      <label class="ljChk"><input type="checkbox" data-lf="unica"${lojaUnica(it)?' checked':''}> Só existe uma</label>
      ${lojaCanal(it)==='negro'?`<label class="ljChk"><input type="checkbox" data-lf="encomenda"${lojaPorEncomenda(it)?' checked':''}> Só por encomenda</label><label>Prazo da encomenda (dias)<input data-lf="prazo" type="number" min="1" max="60" placeholder="${lojaPrazo({rank:it.rank})}" value="${+it.prazo||''}"></label>`:''}
      <label class="ljLargo">O velho diz quando olham<textarea data-lf="fala" rows="2" maxlength="300">${esc(it.fala||'')}</textarea></label>
      <label class="ljLargo">O velho diz quando compram<textarea data-lf="falaCompra" rows="2" maxlength="300">${esc(it.falaCompra||'')}</textarea></label>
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
  lojaEst.editar=!!editar&&lojaPodeEditar();lojaEst.conf='';
  $('#ljModal')?.remove();
  const m=modal(`<div id="ljCorpo"></div>`);m.id='ljModal';m.classList.add('ljModal');
  pintaLoja();return m;
}
function pintaLoja(){
  const R=$('#ljCorpo');if(!R)return;
  const M=ehMestre(),L=fichasDaLoja(),f=fichas.find(x=>x.id===lojaEst.fid)||null;
  const fu=lojaEst.editar?null:lojaFundos(lojaEst.fid);if(lojaEst.cat==='fundos'&&!fu)lojaEst.cat='arma';
  const lista=lojaEst.editar?lojaLista():lojaFrente(),porCat=k=>k==='fundos'?fu?.itens||[]:lista.filter(it=>it.cat===k),CATS=fu?{...LOJA_CATS,fundos:{n:'Fundos',kj:'裏'}}:LOJA_CATS;
  const editId=lojaEst.editId;
  R.innerHTML=`<header class="ljTopo"><i class="ljSelo" aria-hidden="true">商</i><div><h2>Loja ninja</h2><p class="trv">Compra fora de luta. O ryō sai da ficha na hora${M?'':' e o mestre vê no registro de ganhos'}. Livro vira pedido de aprendizado pro mestre.</p></div>
    ${lojaPodeEditar()?`<button type="button" class="bt" id="ljBalcao">Balcão do mestre</button><button type="button" class="bt ${lojaEst.editar?'pri':''}" id="ljEd">${lojaEst.editar?'Ver como player':'Editar loja'}</button>`:''}</header>
    <div class="ljQuem">${L.length?L.map(x=>`<button type="button" class="chip${x.id===lojaEst.fid?' on':''}" data-ljf="${esc(x.id)}">${esc(x.nome)}</button>`).join(''):`<p class="trv">${M?'Nenhuma ficha na mesa.':'Você ainda não tem ficha vinculada. Vincule em Conta → "É meu".'}</p>`}
      ${f?`<span class="ljSaldo"><small>Ryō de ${esc(f.nome)}</small><b>${lojaRyo(f.ryo)}</b></span>`:''}</div>
    <nav class="ljCats" aria-label="Seções da loja">${Object.entries(CATS).map(([k,v])=>`<button type="button" class="chip${k===lojaEst.cat?' on':''}" data-ljk="${k}"><i>${v.kj}</i> ${v.n} <small>${porCat(k).length}</small></button>`).join('')}</nav>
    <div class="ljGrade">${porCat(lojaEst.cat).map(it=>lojaEst.editar&&it.id===editId?lojaForm(it):lojaCard(it,f,lojaEst.editar)).join('')||vazioHTML(CATS[lojaEst.cat].kj,'Nada nessa seção',lojaEst.editar?'Crie um item novo aqui.':'Hoje não tem. O velho troca a prateleira todo dia.')}</div>
    ${lojaEst.editar?`<div class="ljPe ljRodape"><button type="button" class="bt pri" id="ljNovo">＋ Item novo em ${esc(LOJA_CATS[lojaEst.cat].n)}</button><button type="button" class="bt" id="ljFab">Voltar pra loja de fábrica</button></div>`:''}
    <div class="ljPe ljRodape"><button type="button" class="bt" data-fecha>Fechar</button></div>`;
  $$('[data-fecha]',R).forEach(b=>b.onclick=()=>$('#ljModal')?.remove());
  $$('[data-ljf]',R).forEach(b=>b.onclick=()=>{lojaEst.fid=b.dataset.ljf;lojaEst.conf='';pintaLoja()});
  $$('[data-ljk]',R).forEach(b=>b.onclick=()=>{lojaEst.cat=b.dataset.ljk;lojaEst.conf='';lojaEst.editId='';pintaLoja()});
  const bl=$('#ljBalcao',R);if(bl)bl.onclick=()=>abreBalcao();
  const ed=$('#ljEd',R);if(ed)ed.onclick=()=>{lojaEst.editar=!lojaEst.editar;lojaEst.editId='';pintaLoja()};
  $$('[data-ljc]',R).forEach(b=>b.onclick=async()=>{
    const it=[...lojaFrente(),...(fu?.itens||[])].find(x=>x.id===b.dataset.ljc);if(!it||!f||lojaIndo)return;
    if(lojaEst.conf!==it.id){lojaEst.conf=it.id;pintaLoja();return}
    lojaEst.conf='';b.disabled=true;await compraLoja(f,[{id:it.id,q:1}],[it]);pintaLoja();
  });
  $$('[data-lje]',R).forEach(b=>b.onclick=()=>{lojaEst.editId=b.dataset.lje;pintaLoja()});
  if(!lojaEst.editar)return;
  const acha=id=>lojaEditavel().itens.find(x=>x.id===id);
  $$('[data-ljform]',R).forEach(F=>{
    const it=acha(F.dataset.ljform);if(!it)return;
    $$('[data-lf]',F).forEach(inp=>inp.onchange=()=>{
      const k=inp.dataset.lf;
      if(k==='vende'){if(inp.checked)delete it.off;else it.off=true}
      else if(['pesada','selado','fixo'].includes(k)){if(inp.checked)it[k]=true;else delete it[k]}
      else if(['unica','encomenda'].includes(k))it[k]=inp.checked;
      else if(k==='canal'){if(inp.value==='vitrine')delete it.canal;else it.canal=inp.value}
      else if(['preco','q','nvMin','prazo'].includes(k)){const v=Math.max(0,Math.round(+inp.value||0));if(v)it[k]=v;else delete it[k]}
      else if(k==='estoque'){if(inp.value==='')delete it.estoque;else it.estoque=Math.max(0,Math.round(+inp.value||0))}
      else it[k]=String(inp.value).slice(0,['txt','fala','falaCompra'].includes(k)?300:80);
      if(k==='cat'){lojaEst.cat=it.cat}
      salvaLoja();if(['cat','rank','at','prop','pesada','selado','cond','jt','canal','raridade','unica'].includes(k))pintaLoja();
    });
  });
  $$('[data-ljok]',R).forEach(b=>b.onclick=()=>{lojaEst.editId='';pintaLoja()});
  $$('[data-ljdup]',R).forEach(b=>b.onclick=()=>{const L2=lojaEditavel().itens,i=L2.findIndex(x=>x.id===b.dataset.ljdup);if(i<0)return;const c={...L2[i],id:'it'+Date.now().toString(36),n:L2[i].n+' (cópia)'};L2.splice(i+1,0,c);lojaEst.editId=c.id;salvaLoja();pintaLoja()});
  $$('[data-ljx]',R).forEach(b=>b.onclick=()=>{const L2=lojaEditavel().itens,i=L2.findIndex(x=>x.id===b.dataset.ljx);if(i<0)return;const [x]=L2.splice(i,1);LOJA.tirados=[...new Set([...(LOJA.tirados||[]),x.id])];lojaEst.editId='';salvaLoja();pintaLoja();toast(x.n+' saiu da loja')});
  const nv=$('#ljNovo',R);if(nv)nv.onclick=()=>{const k=lojaEst.cat,r='D';const it={id:'it'+Date.now().toString(36),cat:k,n:'Item novo',rank:r,preco:LOJA_PRECO[r],txt:''};if(k==='arma')it.at='agi';if(['pergaminho','ferramenta','remedio'].includes(k))it.q=1;lojaEditavel().itens.push(it);lojaEst.editId=it.id;salvaLoja();pintaLoja()};
  const fab=$('#ljFab',R);if(fab)fab.onclick=async()=>{if(!await kfConfirma('Voltar pra loja de fábrica? Os itens que você criou ou mudou somem. Falas, fotos e o histórico de compras ficam.'))return;LOJA={...(LOJA||{}),itens:ljCopia(LOJA_BASE),tirados:[],cat:2};lojaEst.editId='';salvaLoja();pintaLoja();toast('Loja de fábrica de volta')};
}
/* ---------- falar com o velho (compra, encomenda, retirada e mestre) ----------
   Uma conversa por vez. O id da transação nasce no toque e só troca quando o servidor responde:
   se a internet cair no meio, tentar de novo não cobra duas vezes. */
let lojaIndo=false,lojaTxAt=null;
const lojaTxNova=()=>'tx-'+Date.now().toString(36)+'-'+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
function lojaRecebeFicha(f,n,limpa){
  for(const k of ['ryo','itens','ganhos','pedidos','equipArma','equipArmadura','em'])if(n[k]!==undefined)f[k]=n[k];else if(!['ryo','em'].includes(k))delete f[k];
  if(!nuvemOn||f.id===TESTE_ID)return;
  NUV.base[f.id]=n.em;guardaBase();if(limpa)NUV.fsig[f.id]=fSig(f);
  try{localStorage.setItem(KEY,JSON.stringify(fichas))}catch(e){}
}
function lojaRecebe(v){
  if(v?.srv){LOJA=v;if(LOJA_E)guardaLojaE(null);try{localStorage.setItem(LOJA_KEY,JSON.stringify(v))}catch(e){}nuvUlt[LOJA_KEY]=nuvSig(JSON.stringify(v))}
  else if(v?.est)guardaLojaE(v.est);
}
/* pedido = {k, ficha, ...}. Devolve o resultado ou null (já avisou o motivo) */
async function lojaManda(pedido,f){
  if(lojaIndo)return null;lojaIndo=true;
  try{
    if(typeof nuvemOn!=='undefined'&&nuvemOn&&f?.id!==TESTE_ID){
      const sig=JSON.stringify(pedido);if(lojaTxAt?.sig!==sig)lojaTxAt={sig,tx:lojaTxNova()};
      const limpa=f&&!fSuja(f);
      let r;try{r=await nuvPost({...pedido,...(pedido.k==='loja-mestre'?{}:{tx:lojaTxAt.tx}),mestre:ehMestre()?chaveMestre():undefined,...perfilMesa()});lojaTxAt=null}
      catch(e){if(e.st)lojaTxAt=null;toast(e.st?e.message:'A conexão caiu no meio. Tenta de novo: se já passou, não cobra outra vez.');return null}
      const alvo=r.ficha&&fichas.find(x=>x.id===r.ficha.id);if(alvo)lojaRecebeFicha(alvo,r.ficha,alvo===f?limpa:!fSuja(alvo));
      if(r.rev)NUV.revs.fichas=r.rev;if(r.revLoja)NUV.revs.loja=r.revLoja;
      lojaRecebe(r.loja);return r;
    }
    if(!ehMestre()&&f?.id!==TESTE_ID)return {semNuvem:true};
    const agora=Date.now(),ped={...pedido,tx:lojaTxNova()};
    const x=pedido.k==='compra'?lojaCompra(LOJA,LOJA_E,f,{tx:ped.tx,linhas:pedido.itens,total:pedido.total},agora)
      :pedido.k==='encomenda'?(pedido.enc?lojaRetira(LOJA,LOJA_E,f,ped,agora):lojaEncomenda(LOJA,LOJA_E,f,ped,agora)):lojaMestre(LOJA,LOJA_E,fichas,pedido,agora);
    if(x.erro){toast(x.erro);return null}
    guardaLojaE(x.e);const alvo=x.f&&fichas.find(y=>y.id===x.f.id);if(alvo){lojaRecebeFicha(alvo,x.f);salvar()}
    return {ok:true,abriu:x.abriu,repetida:x.repetida};
  }finally{lojaIndo=false}
}
/* linhas = [{id,q}] (um item ou a cesta). Devolve false, 'pedido' ou {ok, abriu} */
async function compraLoja(f,linhas,itens){
  const total=linhas.reduce((n,l)=>n+Math.max(0,Math.round(+itens.find(i=>i.id===l.id)?.preco||0))*l.q,0),nomes=linhas.map(l=>`${l.q}× ${itens.find(i=>i.id===l.id)?.n||l.id}`).join(', ');
  if(linhas.length===1){const m=motivoCompra(f,itens.find(i=>i.id===linhas[0].id),linhas[0].q);if(m){toast(m);return false}}
  const r=await lojaManda({k:'compra',ficha:f.id,itens:linhas,total},f);if(!r)return false;
  if(r.semNuvem){
    (f.pedidos=f.pedidos||[]).push({id:'pd'+Date.now().toString(36),em:Date.now(),tipo:'item',txt:`Comprar ${nomes} na loja (${fmt(total)} ryō)`,st:'pendente'});salvar();
    toast('Sem nuvem agora: a compra virou pedido pro mestre.');return 'pedido';
  }
  sfx('ok');toast(`${linhas.length>1?linhas.length+' itens':itens.find(i=>i.id===linhas[0].id).n} na bolsa de ${f.nome}. Sobrou ${lojaRyo(f.ryo)}.`);
  if(typeof festeja==='function')try{festeja($(`[data-lj="${CSS.escape(linhas[0].id)}"]`))}catch(e){}
  if(atual==='ficha'&&fAtual===f.id&&typeof rFicha==='function')rFicha();
  return r;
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
function lojaRepinta(antes){
  if($('#ljModal')&&!digitando())pintaLoja();if(typeof l2Pinta==='function')l2Pinta();
  if(typeof pintaBalcao==='function'&&!digitando())pintaBalcao();if(typeof fundosAvisa==='function')fundosAvisa(antes);
}
/* nuvem: a loja do mestre chega pra todo mundo */
{
  const ap0=aplicaOutra;aplicaOutra=function(nome,v){
    if(nome!=='loja')return ap0.apply(this,arguments);
    if(v&&v.srv&&Array.isArray(v.itens)){ /* player: a vitrine de hoje */
      if(ehMestre()&&LOJA&&!LOJA.srv)return false;
      delete NUV.pend.loja;const antes=LOJA;lojaRecebe(v);lojaRepinta(antes);return true;
    }
    const {est,...doc}=v||{};if(est)guardaLojaE(est);
    if(NUV.pend.loja&&!LOJA?.srv){lojaRepinta();return false}
    LOJA=Object.keys(doc).length?doc:null;try{localStorage.setItem(LOJA_KEY,JSON.stringify(LOJA))}catch(e){}nuvUlt[LOJA_KEY]=nuvSig(JSON.stringify(LOJA));
    lojaRepinta();return true;
  };
}
$$('[data-loja]').forEach(b=>b.onclick=()=>abreLoja());
