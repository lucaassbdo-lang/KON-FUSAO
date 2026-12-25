/* ---------- Guia do arco (só o mestre) ----------
   Um arco é um roteiro de campanha importado de um arquivo .json (formato "konfusao-arco").
   Ele NÃO fica no código do site (que é público): fica no Cofre do mestre, em ARQ.arcos, que a nuvem
   nunca manda pros players. Na importação, os NPCs, documentos, lugares e a missão entram no Cofre
   escondidos; o mestre dispara cada um quando chegar a hora.
   A gaveta do guia abre do lado da tela e não atrapalha a arena: dá pra mestrar com ela aberta. */
let guiaArcoId=null,guiaAba='agora',guiaSalvaT=0;
const ARCO_ABAS=[['agora','Agora'],['roteiro','Roteiro'],['pessoas','Pessoas'],['lutas','Lutas'],['docs','Documentos'],['sessoes','Sessões'],['finais','Finais'],['extras','Extras']];
function arcos(){return (typeof ARQ!=='undefined'&&ARQ&&ARQ.arcos&&typeof ARQ.arcos==='object')?ARQ.arcos:{}}
function arcoAtual(){const L=arcos();const id=guiaArcoId&&L[guiaArcoId]?guiaArcoId:(cfg.arcoAtual&&L[cfg.arcoAtual]?cfg.arcoAtual:Object.keys(L)[0]);return id?{id,...L[id]}:null}
function arcoFundos(){const out=[];for(const a of Object.values(arcos()))for(const l of a.c?.lugares||[])if(l.fundo)out.push({n:l.n,u:l.fundo});return out}
/* guarda no Cofre (mesmo truque do semeiaCofre: salvaArq olha a pasta aberta) */
function salvaArco(ja){
  clearTimeout(guiaSalvaT);
  const vai=()=>{if(!editaCofre()){guiaSalvaT=setTimeout(vai,3000);return}const a=arqPasta;if(arqPasta==='meu')arqPasta='ind';salvaArq();arqPasta=a};
  if(ja)vai();else guiaSalvaT=setTimeout(vai,700);
}
function estadoInicial(c){
  const e={cont:{},horas:0,seloRompido:false,estado:{},check:{},disp:{},cena:'',final:'',notas:'',hist:[],rota:''};
  for(const k of c.contadores||[])e.cont[k.id]=k.ini??0;
  for(const [n,v] of c.estado||[])e.estado[n]=v;
  return e;
}
const arcoIdItem=(aid,tipo,id)=>`arco-${aid}-${tipo}-${id}`;
/* pessoa com "banco" já mora no Cofre (personagem do site): o arco usa a mesma ficha, sem criar outra */
function itemDoArco(a,tipo,id){const L=ARQ.itens||[],x=L.find(x=>x.id===arcoIdItem(a.id,tipo,id));if(x||tipo!=='p')return x;
  const b=(a.c?.pessoas||[]).find(p=>p.id===id)?.banco;return b?L.find(x=>x.id==='sem-c2-'+b):undefined}
/* o que entra no Cofre na importação (tudo escondido) */
function itensDoArco(id,c){
  const tag=`${c.arco||'Arco'} · ${c.nome}`,L=[];
  L.push({id:arcoIdItem(id,'mis','missao'),pasta:'mis',nome:c.nome,rank:c.rank||'D',st:'aberta',data:'',img:'',tags:tag+(c.time?' · '+c.time:''),ver:'oculto',ryo:30000,niveis:0,part:[],
    texto:(c.docs||[]).find(d=>d.id==='contrato')?.texto||c.frase||'',segredo:`Rank real: ${c.rankReal||'?'}. Abra o Guia do arco (Painel do mestre) pra mestrar.`});
  for(const p of c.pessoas||[])if(p.cofre){const q=p.cofre;
    L.push({id:arcoIdItem(id,'p',p.id),pasta:q.pasta||'ind',nome:p.n,img:'',kanji:p.kanji||'',tags:`${tag} · ${q.tags||p.papel||''}`,ver:'oculto',texto:q.texto||'',segredo:q.segredo||'',
      ...(q.pasta==='ini'?{rank:q.rank||'C',nv:q.nv||20,estilo:q.estilo||'tai',...(q.qtd?{qtd:q.qtd}:{})}:{}),...(q.ficha&&typeof q.ficha==='object'?{ficha:q.ficha}:{})})}
  for(const d of c.docs||[])L.push({id:arcoIdItem(id,'d',d.id),pasta:'not',nome:d.n,img:'',kanji:d.kanji||'',tags:tag+' · documento',ver:'oculto',texto:d.texto||'',segredo:d.quando?'Entregar em: '+d.quando:''});
  for(const l of c.lugares||[])L.push({id:arcoIdItem(id,'l',l.id),pasta:'loc',nome:l.n,img:'',tags:tag+' · lugar',ver:'oculto',texto:l.desc||'',segredo:''});
  return L;
}
function guardaArco(c){
  if(!ehMestre())return toast('Só o mestre importa arco.');
  if(c?.formato==='konfusao-formas')return importaFormas(c);
  if(!c||c.formato!=='konfusao-arco'||!c.id||!c.nome)return toast('Esse arquivo não é um arco do KON//FUSÃO.');
  if(!editaCofre())return toast('O Cofre ainda está carregando. Tenta de novo em uns segundos.');
  ARQ.arcos=ARQ.arcos&&typeof ARQ.arcos==='object'?ARQ.arcos:{};
  const velho=ARQ.arcos[c.id];
  ARQ.arcos[c.id]={c,e:velho?.e||estadoInicial(c),em:Date.now()};
  /* itens novos entram; os que já existem ficam como o mestre deixou (revelados, editados) */
  const ids=new Set(ARQ.itens.map(x=>x.id));let n=0;
  for(const x of itensDoArco(c.id,c))if(!ids.has(x.id)){ARQ.itens.push(x);n++}
  guiaArcoId=c.id;cfg.arcoAtual=c.id;salvaCfg();salvaArco(true);
  toast(`${velho?'Arco atualizado':'Arco importado'}: ${c.nome}.${n?` ${n} itens novos no Cofre, escondidos dos players.`:''}`);
  return true;
}
/* pacote de segredos: preenche só o campo segredo, por id do item. Item que o mestre já escreveu fica como está.
   antes: textos que o site ou o arco plantaram e que o pacote pode trocar. */
function aplicaSegredos(itens,p){
  const r={postos:0,iguais:0,mantidos:[],faltam:[]},P=p?.segredos&&typeof p.segredos==='object'?p.segredos:{};
  for(const [id,s] of Object.entries(P)){
    const novo=typeof s?.segredo==='string'?s.segredo.trim():'';if(!novo)continue;
    const x=itens.find(y=>y?.id===id);if(!x){r.faltam.push(id);continue}
    const ja=String(x.segredo||'').trim();
    if(ja===novo)r.iguais++;
    else if(!ja||(Array.isArray(s.antes)?s.antes:[]).some(t=>String(t).trim()===ja)){x.segredo=novo;r.postos++}
    else r.mantidos.push(x.nome);
  }
  return r;
}
function guardaSegredos(c){
  if(!ehMestre())return toast('Só o mestre importa segredos.');
  if(c?.formato!=='konfusao-segredos'||!c.segredos)return toast('Esse arquivo não é um pacote de segredos.');
  if(!editaCofre())return toast('O Cofre ainda está carregando. Tenta de novo em uns segundos.');
  migraItensCofre(ARQ.itens);
  const r=aplicaSegredos(ARQ.itens,c);if(r.postos)salvaArco(true);
  modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">SEGREDOS NO COFRE</h2><p><b>${r.postos}</b> ${r.postos===1?'item recebeu':'itens receberam'} o segredo.${r.iguais?` ${r.iguais} já estavam iguais.`:''}</p>
    ${r.mantidos.length?`<p>Ficaram com o texto que você escreveu: ${r.mantidos.map(esc).join(', ')}.</p>`:''}${r.faltam.length?`<p class="trv">${r.faltam.length} ${r.faltam.length===1?'item do pacote não está':'itens do pacote não estão'} no seu Cofre. Se são do arco, importe o arco e depois este arquivo de novo.</p>`:''}
    <p class="trv">Só você vê esse campo. O servidor tira ele antes de mandar o Cofre pros players.</p><button class="bt pri" data-fecha>Fechar</button>`);
  if(atual==='cronica')rCronica();return true;
}
function importaArco(){
  if(!ehMestre())return;
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">IMPORTAR ARCO</h2>
    <p class="trv">Escolha o arquivo do arco (<code>.konfusao.json</code>). Ele fica guardado no teu Cofre, que só tu vê. Os NPCs, documentos, lugares e a missão entram no Cofre escondidos. Importar de novo um arco que já existe atualiza o texto e mantém o andamento. O pacote de segredos entra por aqui também: ele só preenche o campo Segredo dos itens que você não editou.</p>
    <label class="bt pri" style="display:inline-block;cursor:pointer">Escolher arquivo<input type="file" accept=".json,application/json" id="arcoArq" hidden></label>
    <div class="campo" style="margin-top:10px"><label for="arcoTx">Ou cola o conteúdo aqui</label><textarea id="arcoTx" style="min-height:90px" placeholder='{"formato":"konfusao-arco", ...}'></textarea></div>
    <div style="display:flex;gap:8px"><button class="bt" data-ok>Importar o colado</button><button class="bt" data-fecha>Cancelar</button></div>`);
  const usa=t=>{let c;try{c=JSON.parse(t)}catch(e){return toast('Não deu pra ler: o arquivo não é JSON válido.')}if(c?.formato==='konfusao-segredos'){if(guardaSegredos(c))m.remove();return}if(guardaArco(c)){m.remove();if(/^saga/.test(c.tipo||''))abreSagas();else if(!['konfusao-marcas','konfusao-formas'].includes(c.formato))abreGuiaArco()}};
  $('#arcoArq',m).onchange=e=>{const f=e.target.files[0];if(!f)return;const fr=new FileReader();fr.onload=()=>usa(fr.result);fr.readAsText(f)};
  $('[data-ok]',m).onclick=()=>usa($('#arcoTx',m).value);
}
/* ---------- gaveta ---------- */
function abreGuiaArco(id){
  if(!ehMestre())return;
  if(id)guiaArcoId=id;
  let g=$('#guiaArco');
  if(!g){g=document.createElement('aside');g.id='guiaArco';g.setAttribute('aria-label','Guia do arco');document.body.append(g)}
  g.hidden=false;document.body.classList.add('comGuia');desenhaGuia();ajustaTela();
}
function fechaGuiaArco(){const g=$('#guiaArco');if(g)g.hidden=true;document.body.classList.remove('comGuia');ajustaTela()}
function ajustaTela(){setTimeout(()=>{window.dispatchEvent(new Event('resize'));if(atual==='arena'&&AR)rArena()},60)}
function marcaArco(a,txt){a.e.hist=[{t:Date.now(),x:txt},...(a.e.hist||[])].slice(0,40)}
const cop=t=>navigator.clipboard?.writeText(t).then(()=>toast('Copiado.'),()=>kfPergunta('Copie:',t));
const falaDc=(q,t)=>`**${q}:** “${t.replace(/^\(([^)]*)\)\s*/,'*($1)* ')}”`;
function desenhaGuia(){
  const g=$('#guiaArco');if(!g||g.hidden)return;
  const a=arcoAtual();
  if(!a){g.innerHTML=`<header class="gaTopo"><div><small>Guia do arco</small><h2>NENHUM ARCO</h2></div><button class="bt mini" data-gafecha aria-label="Fechar">×</button></header>
    <div class="gaCorpo"><p class="trv">Importe o arquivo do arco (<code>.konfusao.json</code>) pra ter o roteiro, as falas, os contadores e as lutas prontas aqui do lado.</p><button class="bt pri" data-gaimp>Importar arco</button></div>`;
    $('[data-gafecha]',g).onclick=fechaGuiaArco;$('[data-gaimp]',g).onclick=importaArco;return}
  const c=a.c,L=Object.entries(arcos());
  const sc=$('.gaCorpo',g)?.scrollTop||0,mesmaAba=g.dataset.aba===guiaAba;
  g.innerHTML=`<header class="gaTopo"><span class="gaKan" aria-hidden="true">巻</span><div><small>${esc(c.arco||'')} · ${esc(c.time||'')} · rank ${esc(c.rank||'?')} (real ${esc(c.rankReal||'?')})</small><h2>${esc(c.nome)}</h2></div>
    <span class="gaTopoAc">${L.length>1?`<select id="gaQual" aria-label="Arco">${L.map(([k,v])=>`<option value="${esc(k)}"${k===a.id?' selected':''}>${esc(v.c.nome)}</option>`).join('')}</select>`:''}<button class="bt mini" data-gaimp title="Importar ou atualizar arco">Importar</button><button class="bt mini" data-gafecha aria-label="Fechar">×</button></span></header>
    <nav class="gaAbas" role="tablist">${ARCO_ABAS.map(([k,n])=>`<button role="tab" aria-selected="${k===guiaAba}" class="${k===guiaAba?'on':''}" data-gaaba="${k}">${n}</button>`).join('')}</nav>
    <div class="gaCorpo">${ABA_GUIA[guiaAba](a)}</div>`;
  g.dataset.aba=guiaAba;
  if(mesmaAba)$('.gaCorpo',g).scrollTop=sc;else if(!(typeof calmo==='function'&&calmo())){const cp=$('.gaCorpo',g);cp.classList.add('entrando');setTimeout(()=>cp.classList.remove('entrando'),900)}
  $('[data-gafecha]',g).onclick=fechaGuiaArco;$('[data-gaimp]',g).onclick=importaArco;
  const q=$('#gaQual',g);if(q)q.onchange=()=>{guiaArcoId=q.value;cfg.arcoAtual=q.value;salvaCfg();desenhaGuia()};
  $$('[data-gaaba]',g).forEach(b=>b.onclick=()=>{guiaAba=b.dataset.gaaba;desenhaGuia();$('.gaCorpo',g).scrollTop=0});
  ligaGuia(g,a);
}
/* ---------- blocos ---------- */
const gaFala=(q,t)=>`<div class="gaFala">${aparRosto(q)}<p><b>${esc(q)}</b> ${esc(t)}</p><span><button class="bt mini" data-gacp="${esc(falaDc(q,t))}" title="Copiar pro Discord">Copiar</button>${AR?`<button class="bt mini" data-gaan="${esc(q)}|${esc(t)}" title="Anunciar no registro da luta">Arena</button>`:''}</span></div>`;
const gaCheck=(a,k,txt)=>`<label class="gaCk"><input type="checkbox" data-gack="${esc(k)}"${a.e.check?.[k]?' checked':''}> <span>${esc(txt)}</span></label>`;
const gaLista=(t,L)=>L&&L.length?`<h4>${esc(t)}</h4><ul class="gaUl">${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
const gaTabela=T=>T&&T.length?`<table class="gaTab"><thead><tr>${T[0].map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${T.slice(1).map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'';
function gaDocBt(a,id){const d=(a.c.docs||[]).find(x=>x.id===id);if(!d)return '';const x=itemDoArco(a,'d',id),vis=x&&(x.ver||'tudo')!=='oculto';
  return `<span class="gaDoc${vis?' vis':''}"><span class="gaDocK">${esc(d.kanji||'書')}</span><b>${esc(d.n)}</b>${vis?'<small>já com os players</small>':`<button class="bt mini pri" data-gadisp="${esc(id)}">Disparar</button>`}<button class="bt mini" data-gadoc="${esc(id)}">Ler</button></span>`}
function gaPessoaChip(a,id){const p=(a.c.pessoas||[]).find(x=>x.id===id);return p?`<button class="gaChip" data-gapes="${esc(id)}"><i>${esc(p.kanji||'人')}</i>${esc(p.n)}</button>`:''}
function cenaHTML(a,s){
  const k=s.id,ehAqui=a.e.cena===k;
  return `<article class="gaCena${ehAqui?' aqui':''}" id="ga-${esc(k)}"><header><h3>${esc(s.n)}</h3>${s.lugar?`<small>${esc(s.lugar)}</small>`:''}<button class="bt mini${ehAqui?' on':''}" data-gaaqui="${esc(k)}">${ehAqui?'Estamos aqui':'Marcar: estamos aqui'}</button></header>
    ${(s.pessoas||[]).length?`<div class="gaChips">${s.pessoas.map(id=>gaPessoaChip(a,id)).join('')}</div>`:''}
    ${s.tempo?`<p class="gaTempo">⏱ ${esc(s.tempo)}</p>`:''}
    ${s.ler?`<blockquote class="gaLer"><p>${esc(s.ler)}</p><button class="bt mini" data-gacp="${esc(s.ler)}">Copiar narração</button></blockquote>`:''}
    ${s.privado?`<div class="gaPriv"><h4>Mensagem privada (Discord)</h4><pre>${esc(s.privado)}</pre><button class="bt mini pri" data-gacp="${esc(s.privado)}">Copiar pro privado</button></div>`:''}
    ${(s.falas||[]).length?`<h4>Falas</h4>${s.falas.map(([q,t])=>gaFala(q,t)).join('')}`:''}
    ${(s.perguntas||[]).length?`<h4>Se perguntarem</h4><dl class="gaPerg">${s.perguntas.map(([q,r])=>`<dt>${esc(q)}</dt><dd>${esc(r)}</dd>`).join('')}</dl>`:''}
    ${s.confissao?gaLista('O que ele admite',s.confissao)+`<p class="gaDica"><b>Omite:</b> ${esc(s.omite||'')}</p>`:''}
    ${s.ler2?`<blockquote class="gaLer"><p>${esc(s.ler2)}</p><button class="bt mini" data-gacp="${esc(s.ler2)}">Copiar narração</button></blockquote>`:''}
    ${(s.eventos||[]).length?`<h4>Eventos da estrada <button class="bt mini" data-gad6="${esc(k)}">Rolar d6</button></h4><ol class="gaEv">${s.eventos.map(([d,t])=>`<li data-d6="${d}"><b>${d}</b> ${esc(t)}</li>`).join('')}</ol>`:''}
    ${gaTabela(s.tabela)}
    ${(s.listas||[]).map(([t,L])=>/equipamento|achar|levar/i.test(t)?`<h4>${esc(t)}</h4><div class="gaCks">${L.map((x,i)=>gaCheck(a,`${k}:l:${t}:${i}`,x)).join('')}</div>`:gaLista(t,L)).join('')}
    ${(s.pistas||[]).length?`<h4>Pistas <small>(marque quando entregar)</small></h4><div class="gaCks">${s.pistas.map((x,i)=>gaCheck(a,`${k}:p:${i}`,x)).join('')}</div>`:''}
    ${(s.opcoes||[]).length?`<h4>Caminhos</h4><dl class="gaOp">${s.opcoes.map(([t,r])=>`<dt>${esc(t)}</dt><dd>${esc(r)}</dd>`).join('')}</dl>`:''}
    ${(s.objetivos||[]).length?`<h4>Objetivos</h4><div class="gaCks">${s.objetivos.map((x,i)=>gaCheck(a,`${k}:o:${i}`,x)).join('')}</div>`:''}
    ${(s.fases||[]).map(([t,x])=>`<h4>${esc(t)}</h4><p>${esc(x)}</p>`).join('')}
    ${s.campo?`<h4>Campo de batalha</h4>${gaTabela([['Elemento','Pra quê'],...s.campo])}`:''}
    ${gaLista('Formas de vencer',s.formas)}${gaLista('Regras da luta',s.regras)}
    ${s.balanco?`<p class="gaBal"><b>Balanceamento:</b> ${esc(s.balanco)}</p>`:''}
    ${(s.resultados||[]).length?`<h4>Resultados</h4>${gaTabela([['Resultado','Consequência'],...s.resultados])}`:''}
    ${(s.caixao||[]).length?gaLista('O caixão ainda serve pra',s.caixao):''}
    ${(s.loot||[]).length?`<h4>Loot</h4><div class="gaCks">${s.loot.map((x,i)=>gaCheck(a,`${k}:loot:${i}`,x)).join('')}</div>`:''}
    ${s.vantagem?`<p class="gaVant"><b>Vantagem exclusiva:</b> ${esc(s.vantagem)}</p>`:''}
    ${(s.falas2||[]).map(([q,t])=>gaFala(q,t)).join('')}
    ${s.dica?`<p class="gaDica">${esc(s.dica)}</p>`:''}${s.dica2?`<p class="gaDica">${esc(s.dica2)}</p>`:''}
    ${(s.docs||[]).length?`<h4>Documentos desta cena</h4><div class="gaDocs">${s.docs.map(id=>gaDocBt(a,id)).join('')}</div>`:''}
    ${s.luta?lutaBtHTML(a,s.luta):''}
    ${(s.check||[]).length?`<h4>Checklist</h4><div class="gaCks">${s.check.map((x,i)=>gaCheck(a,`${k}:c:${i}`,x)).join('')}</div>`:''}
  </article>`;
}
function lutaBtHTML(a,lid){const L=(a.c.lutas||[]).find(x=>x.id===lid);if(!L)return '';
  return `<div class="gaLutaBt"><span>戦 <b>${esc(L.n)}</b></span>${AR?`<button class="bt mini pri" data-galuta="${esc(lid)}" data-gacam="1">Abrir como lugar nesta luta</button>`:`<button class="bt mini pri" data-galuta="${esc(lid)}">Montar luta</button>`}</div>`}
function todasCenas(a){return (a.c.atos||[]).flatMap(t=>t.cenas.map(s=>({...s,ato:t})))}
const ABA_GUIA={
  agora(a){
    const c=a.c,e=a.e,R=c.relogio||{selo:36,marcos:[]},h=e.horas||0,selo=Math.max(0,(R.selo||36)-h);
    const prox=(R.marcos||[]).find(([hh])=>hh>h),passou=[...(R.marcos||[])].reverse().find(([hh])=>hh<=h);
    const cena=todasCenas(a).find(s=>s.id===e.cena);
    return `<section class="gaBloco"><h3>Relógio da missão</h3>
      <div class="gaRel"><div><b>${Math.floor(h/24)+1}</b><small>dia</small></div><div><b>${h}</b><small>horas desde Konoha</small></div><div class="${e.seloRompido?'ok':selo<=6?'quente':''}"><b>${e.seloRompido?'—':selo}</b><small>${e.seloRompido?'selo rompido':'horas de selo'}</small></div></div>
      ${!e.seloRompido?`<div class="gaSelo"><i style="width:${Math.min(100,h/(R.selo||36)*100)}%"></i></div>${passou?`<p class="gaMarco"><b>${passou[0]} h:</b> ${esc(passou[1])}</p>`:''}${prox?`<p class="gaMarco prox"><b>Em ${prox[0]-h} h:</b> ${esc(prox[1])}</p>`:''}`:''}
      <div class="gaBts">${(R.saltos||[[1,'+1 h'],[6,'+6 h']]).map(([n,t])=>`<button class="bt mini" data-gah="${n}">${esc(t)}</button>`).join('')}<button class="bt mini" data-gah="-1">−1 h</button><button class="bt mini${e.seloRompido?' on':''}" data-gaselo>${e.seloRompido?'Selo rompido':'Romper selo'}</button></div>
      ${R.dica?`<p class="trv">${esc(R.dica)}</p>`:''}</section>
    ${(c.contadores||[]).map(k=>{const v=e.cont[k.id]??k.ini??0,niv=(k.niveis||[]).find(([n])=>n===v);
      return `<section class="gaBloco gaCont"><h3>${esc(k.n)} <span class="gaNum">${v}<small>/${k.max}</small></span></h3>
        <div class="gaPips">${Array.from({length:k.max-k.min+1},(_,i)=>`<button class="${i+k.min<=v&&i+k.min>0?'on':''}${i+k.min===v?' at':''}" data-gaset="${esc(k.id)}|${i+k.min}" aria-label="${i+k.min}">${i+k.min}</button>`).join('')}</div>
        ${niv?`<p class="gaNiv">${esc(niv[1])}</p>`:''}
        <details><summary>O que mexe nisso</summary><div class="gaGat">${(k.gatilhos||[]).map(([t,d],i)=>`<button class="bt mini" data-gagat="${esc(k.id)}|${i}">${d>0?'+':'−'}${Math.abs(d)} · ${esc(t)}</button>`).join('')}</div><p class="trv">${esc(k.desc||'')}</p></details></section>`}).join('')}
    <section class="gaBloco"><h3>Onde estamos</h3>${cena?`<p><b>${esc(cena.ato.n)}</b><br>${esc(cena.n)}</p><div class="gaBts"><button class="bt mini" data-gaircena="${esc(cena.id)}">Abrir no roteiro</button><button class="bt mini" data-gaprox="-1">← Cena anterior</button><button class="bt mini pri" data-gaprox="1">Próxima cena →</button></div>`:`<p class="trv">Nenhuma cena marcada. No roteiro, toque em “Marcar: estamos aqui”.</p><button class="bt mini pri" data-gaprox="1">Começar pela primeira cena</button>`}</section>
    <section class="gaBloco"><h3>Painel</h3><div class="gaEstado">${(c.estado||[]).map(([n,,ops])=>`<label><span>${esc(n)}</span><select data-gaest="${esc(n)}">${(ops||[]).map(o=>`<option${o===e.estado[n]?' selected':''}>${esc(o)}</option>`).join('')}</select></label>`).join('')}</div></section>
    <section class="gaBloco"><h3>A missão</h3><div class="gaBts">${(()=>{const x=itemDoArco(a,'mis','missao'),vis=x&&(x.ver||'tudo')!=='oculto';return `<button class="bt mini pri" data-gamis>${vis?'Mandar de novo pro time':'Disparar a missão pros players'}</button>${vis?'<small class="trv">Já aparece no Cofre dos players.</small>':''}`})()}</div></section>
    <section class="gaBloco"><h3>Notas da sessão</h3><textarea class="gaNotas" data-ganotas placeholder="O que rolou, quem decidiu o quê, o que lembrar na próxima…">${esc(e.notas||'')}</textarea></section>
    ${(e.hist||[]).length?`<section class="gaBloco"><h3>Últimas mudanças</h3><ul class="gaHist">${e.hist.slice(0,12).map(x=>`<li><time>${new Date(x.t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</time> ${esc(x.x)}</li>`).join('')}</ul></section>`:''}`;
  },
  roteiro(a){
    return (a.c.atos||[]).map(t=>{const feitas=t.cenas.filter(s=>(s.check||[]).length&&s.check.every((_,i)=>a.e.check?.[`${s.id}:c:${i}`])).length;
      const aberto=t.cenas.some(s=>s.id===a.e.cena)||(!a.e.cena&&t===a.c.atos[0]);
      return `<details class="gaAto"${aberto?' open':''}><summary><b>${esc(t.n)}</b><small>Sessão ${esc(t.sessao||'?')}${feitas?` · ${feitas} cena(s) fechada(s)`:''}</small></summary>${t.resumo?`<p class="gaRes">${esc(t.resumo)}</p>`:''}${t.cenas.map(s=>cenaHTML(a,s)).join('')}</details>`}).join('');
  },
  pessoas(a){
    return `<div class="gaPessoas">${(a.c.pessoas||[]).map(p=>pessoaHTML(a,p)).join('')}</div>`;
  },
  lutas(a){
    return `<p class="trv">Cada luta já vem com lugar, terreno, clima e inimigos no nível certo (testado no motor do site com as fichas do Time 4). ${AR?'Tem uma luta aberta: dá pra abrir qualquer uma como <b>lugar novo</b> dentro dela (alguém correu pra floresta? é aqui).':'Sem luta aberta: “Montar luta” abre a arena já montada.'}</p>
      ${(a.c.lutas||[]).map(L=>`<article class="gaLuta"><header><h3>${esc(L.n)}</h3><small>${esc((a.c.lugares||[]).find(l=>l.id===L.lugar)?.n||'')}${L.clima?` · ${esc(L.clima.t)} · ${esc(L.clima.h)}`:''}</small></header>
        <p><b>Inimigos:</b> ${L.inimigos.map(i=>`${i.qtd>1?i.qtd+'× ':''}${esc(i.cofre||i.n)} (nv ${i.nv}${i.oculto?', escondido':''}${i.se?', se '+esc(i.se):''})`).join(' · ')}</p>
        ${(L.aliados||[]).length?`<p><b>Do lado de vocês:</b> ${L.aliados.map(x=>esc(x.n)+(x.fora?' (cuidando de outra ameaça, fora da luta)':'')).join(' · ')}</p>`:''}
        ${(L.civis||[]).length?`<p><b>Civis na mesa:</b> ${L.civis.map(x=>esc(x.n)+(x.se?' ('+esc(x.se)+')':'')).join(' · ')}</p>`:''}
        <p class="gaDica">${esc(L.nota||'')}</p>${L.teste?`<p class="gaBal"><b>Teste:</b> ${esc(L.teste)}</p>`:''}
        <div class="gaBts">${AR?`<button class="bt mini pri" data-galuta="${esc(L.id)}" data-gacam="1">Abrir como lugar nesta luta</button>`:`<button class="bt mini pri" data-galuta="${esc(L.id)}">Montar luta</button>`}</div></article>`).join('')}`;
  },
  docs(a){
    return `<p class="trv">“Disparar” mostra o documento no Cofre dos players e avisa a mesa. “Ler” abre o texto pra tu ler ou copiar.</p><div class="gaDocs col">${(a.c.docs||[]).map(d=>gaDocBt(a,d.id)+`<small class="gaQuando">${esc(d.quando||'')}</small>`).join('')}</div>
      <h3 class="gaSub">Lugares</h3><div class="gaDocs col">${(a.c.lugares||[]).map(l=>{const x=itemDoArco(a,'l',l.id),vis=x&&(x.ver||'tudo')!=='oculto';return `<span class="gaDoc${vis?' vis':''}"><span class="gaDocK">地</span><b>${esc(l.n)}</b>${vis?'<small>já com os players</small>':`<button class="bt mini" data-galug="${esc(l.id)}">Mostrar</button>`}</span>`}).join('')}</div>`;
  },
  sessoes(a){
    return (a.c.sessoes||[]).map((s,i)=>{const tot=s.check.length,f=s.check.filter((_,j)=>a.e.check?.[`s${i}:${j}`]).length;
      return `<details class="gaAto"${f>0&&f<tot?' open':''}><summary><b>${esc(s.n)}</b><small>${f}/${tot}</small></summary><div class="gaCks">${s.check.map((x,j)=>gaCheck(a,`s${i}:${j}`,x)).join('')}</div></details>`}).join('');
  },
  finais(a){
    return (a.c.finais||[]).map(f=>`<article class="gaFinal${a.e.final===f.id?' on':''}"><header><h3>${f.id==='S'?'':'Final '+esc(f.id)+' · '}${esc(f.n)}</h3><button class="bt mini${a.e.final===f.id?' on':''}" data-gafinal="${esc(f.id)}">${a.e.final===f.id?'Este foi o final':'Marcar como o final'}</button></header>
      <p><b>Quando:</b> ${esc(f.cond)}</p><p>${esc(f.txt)}</p>${(f.falas||[]).map(([q,t])=>gaFala(q,t)).join('')}${gaLista('Consequências',f.consequencias)}${f.nota?`<p class="gaDica">${esc(f.nota)}</p>`:''}</article>`).join('');
  },
  extras(a){
    const c=a.c,R=c.recompensas||{},T=c.time12;
    return `<details class="gaAto" open><summary><b>A verdade por trás da missão</b><small>só o mestre</small></summary><p class="gaVerd">${esc(c.verdade||'')}</p></details>
      ${T?`<details class="gaAto"><summary><b>Ligação com o ${esc(T.time)}</b></summary><p class="trv">${esc(T.nota||'')}</p>${gaTabela([['Evento do Time 4','Impacto no Time 12'],...(T.eventos||[])])}<p class="gaDica">${esc(T.gancho||'')}</p></details>`:''}
      ${R.itens?`<details class="gaAto"><summary><b>Recompensas</b></summary>${gaTabela([['Item','Pra que serve depois'],...R.itens])}${gaTabela([['Consumível','Qtd','Efeito'],...(R.consumiveis||[]).map(r=>r.map(String))])}<h4>Perks possíveis</h4><dl class="gaOp">${(R.perks||[]).map(([n,t])=>`<dt>${esc(n)}</dt><dd>${esc(t)}</dd>`).join('')}</dl>${R.nota?`<p class="gaDica">${esc(R.nota)}</p>`:''}</details>`:''}
      ${c.imagens?`<details class="gaAto"><summary><b>Imagens pra preparar</b></summary>${Object.entries(c.imagens).map(([t,L])=>`<h4>${esc(t)}</h4><div class="gaCks">${L.map((x,i)=>gaCheck(a,`img:${t}:${i}`,x)).join('')}</div>`).join('')}</details>`:''}
      ${(c.conselho||[]).length?`<details class="gaAto"><summary><b>Conselhos</b></summary>${c.conselho.map(x=>`<p>${esc(x)}</p>`).join('')}</details>`:''}
      <details class="gaAto"><summary><b>Arquivo</b></summary><div class="gaBts"><button class="bt mini" data-gabaixa>Baixar o arco com o andamento</button><button class="bt mini" data-gazera>Zerar o andamento</button></div></details>`;
  }
};
function pessoaHTML(a,p){
  const x=itemDoArco(a,'p',p.id),ver=x?(x.ver||'tudo'):null;
  return `<article class="gaPes" id="gp-${esc(p.id)}"><header><span class="gaPesK">${esc(p.kanji||'人')}</span><div><h3>${esc(p.n)}</h3><small>${esc(p.papel||'')}${p.idade?' · '+esc(p.idade)+' anos':''}</small></div></header>
    ${p.aparencia?`<p>${esc(p.aparencia)}</p>`:''}${p.quer?`<p><b>Quer:</b> ${esc(p.quer)}${p.medo?` · <b>Medo:</b> ${esc(p.medo)}`:''}</p>`:''}
    ${gaLista('Jeito',p.jeito)}
    ${(p.falas||[]).length?`<h4>Falas</h4>${p.falas.map(t=>gaFala(p.n.split(' ')[0],t)).join('')}`:''}
    ${gaLista('Sabe',p.sabe)}${gaLista('Não sabe',p.naoSabe)}${gaLista('Se interrogado',p.interrogatorio)}
    ${p.segredoTxt?`<p class="gaDica"><b>Segredo:</b> ${esc(p.segredoTxt)}</p>`:''}${gaLista('Inventário',p.inventario)}
    ${x?`<div class="gaBts"><span class="trv">Players veem:</span>${[['oculto','Nada'],['nome','Só o nome'],['tudo','Ficha']].map(([k,n])=>`<button class="bt mini${ver===k?' on':''}" data-gaver="${esc(p.id)}|${k}">${n}</button>`).join('')}${AR?`<button class="bt mini" data-gapl="${esc(p.id)}">Pôr na luta</button>`:''}</div>`:''}</article>`;
}
/* ---------- ações ---------- */
function disparaItem(a,x,aviso){
  if(!x)return;x.ver='tudo';delete x.oculto;salvaArco(true);
  if(aviso)enviaFeedMesa('chat',{canal:'avisos',texto:aviso}).catch(()=>{});
}
async function montaLutaArco(a,lid,emCamada){
  if(!ehMestre())return;if(!arenaPronta){const tinha=!!AR;await arenaLiga();if(!tinha&&AR&&!emCamada){toast(`${AR.nome} já está aberta na mesa. Abra como lugar nesta luta ou guarde a atual antes.`);return desenhaGuia()}}
  const L=(a.c.lutas||[]).find(x=>x.id===lid);if(!L||!ehMestre())return;
  const lug=(a.c.lugares||[]).find(l=>l.id===L.lugar)||{},e=a.e;
  const pula=w=>{const m=/^(.+?) (ainda ativo|acordado|fora)$/.exec(w||'');if(!m)return false;const sumiu=(m[2]==='acordado'?['Adormecido','Morto','Fugiu']:['Abandonou o contrato','Derrotado']).includes(e.estado[m[1]]);return m[2]==='fora'?!sumiu:sumiu}; /* nomes vêm do arquivo do arco, nunca daqui: este código é público */
  let cam=null;
  if(!AR){AR=MOTOR.novaArena(L.n);AR.ini='i';arHist=[]}
  else{snapshot();cam=emCamada?criaCamada({nome:lug.n||L.n,fundo:lug.fundo||'',w:L.w,h:L.h,escuro:L.escuro,clima:L.clima}):null}
  const M=cam?mesaDaCamada(cam):mesaDaCamada(CAM_BASE);
  if(!cam)Object.assign(M,{fundo:lug.fundo||M.fundo,w:L.w||M.w,h:L.h||M.h,escuro:L.escuro??M.escuro,tracos:[],areas:[],rastro:{},pos:{}});
  if(L.clima)M.clima={...L.clima};
  const cel=M.cel||50;M.terreno=(L.terreno||[]).map(([k,fx,fy,rc])=>({k,x:Math.round(fx*M.w*cel),y:Math.round(fy*M.h*cel),r:Math.round(rc*cel)}));
  const antes=new Set(AR.comb.map(c=>c.id)),tem=n=>AR.comb.some(c=>semAcento(c.nome)===semAcento(n));
  const poe=(spec,lado)=>{
    if(spec.se&&pula(spec.se))return;
    const qtd=spec.qtd||1,nome=spec.cofre||spec.n;
    if(lado==='a'&&tem(spec.n||nome))return;
    const x=achaCofre(nome,`arco-${a.id}-`);
    /* banco: o arco pode pedir a ficha completa de alguém do banco do site; chefe: quanto a luta foi testada pra aguentar */
    const doBanco=x&&!x.ficha&&spec.banco?fichaDoItem({id:'sem-'+spec.banco,pasta:'ind'}):null;
    if(x)inimigoPraArena(doBanco?{...x,ficha:doBanco}:x,{qtd,lado,nv:spec.nv||x.nv,chefe:spec.chefe??x.chefe??0,escondido:!!spec.oculto});
    else for(let i=0;i<qtd;i++){const c=npc(qtd>1?`${spec.n} ${i+1}`:spec.n,spec.nv,spec.t||'tai',lado,spec.chefe||0);if(spec.kanji)c.kanji=spec.kanji;if(spec.oculto)c.escondido=true;AR.comb.push(c)}
    const meus=AR.comb.filter(c=>!antes.has(c.id)&&!c.mestreDe&&semAcento(c.nome).startsWith(semAcento(spec.n||nome)));
    /* vidaX: aguenta mais sem virar chefe (chefe age depois de cada um do outro lado). civil: não puxa turno do chefe */
    if(spec.vidaX>0)meus.forEach(c=>{c.st.vidaMax=Math.round(c.st.vidaMax*spec.vidaX);c.vida=c.st.vidaMax});
    if(spec.civil)meus.forEach(c=>{c.civil=1});
  };
  for(const s of L.inimigos||[])poe(s,'i');
  for(const s of L.aliados||[])if(!s.fora)poe(s,'a');
  for(const s of L.civis||[])poe({...s},'a');
  const novos=AR.comb.filter(c=>!antes.has(c.id));
  if(cam)novos.forEach(c=>{if(!c.mestreDe)c.camada=cam});
  MOTOR.log(AR,`地 ${L.n}${cam?' (lugar novo na luta)':''}.`);
  if(L.nota)AR.log.push({t:'✎ Só mestre: '+L.nota,em:Date.now(),r:AR.rodada,mestre:true}); /* o servidor tira esta linha do que manda pro player */
  marcaArco(a,`Luta montada: ${L.n}${cam?' (como lugar novo)':''}`);salvaArco();
  salvaAR();
  if(atual!=='arena')ir('arena',true);
  if(cam){vaiPraCamada(cam);escolheQuemVai(cam)}else{mostraPainelMesa?.('arena');rArena();addLutador()}
  sfx('gongo');
}
function escolheQuemVai(cam){
  const L=AR.comb.filter(c=>!c.mestreDe&&camadaDe(c)!==cam);if(!L.length)return;
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">QUEM VAI PRA ${esc(nomeCamada(cam).toUpperCase())}?</h2><p class="trv">Os inimigos dessa luta já estão lá. Marque quem da luta atual corre pra esse lugar.</p>
    <fieldset class="cmQuem">${L.map(c=>`<label><input type="checkbox" value="${esc(c.id)}"> <span class="tag lt-${tipoLutador(c)[0]}">${tipoLutador(c)[1]}</span> ${esc(c.nome)} <small>${esc(nomeCamada(camadaDe(c)))}</small></label>`).join('')}</fieldset>
    <div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Levar</button><button class="bt" data-fecha>Ninguém por agora</button></div>`);
  $('[data-ok]',m).onclick=()=>{const ids=$$('.cmQuem input:checked',m).map(i=>i.value);if(ids.length)poeNaCamada(ids,cam);m.remove();rArena()};
}
function leDoc(a,id){
  const d=(a.c.docs||[]).find(x=>x.id===id);if(!d)return;const x=itemDoArco(a,'d',id),vis=x&&(x.ver||'tudo')!=='oculto';
  const m=modal(`<div class="gaPapel"><small>${esc(d.quando||'')}</small><h2>${esc(d.n)}</h2><pre>${esc(d.texto)}</pre></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${vis?'':`<button class="bt pri" data-d>Disparar pros players</button>`}<button class="bt" data-c>Copiar texto</button><button class="bt" data-fecha>Fechar</button></div>`);
  m.firstElementChild.classList.add('larga');
  const dd=$('[data-d]',m);if(dd)dd.onclick=()=>{disparaDoc(a,id);m.remove()};
  $('[data-c]',m).onclick=()=>cop(d.texto);
}
function disparaDoc(a,id){const d=(a.c.docs||[]).find(x=>x.id===id),x=itemDoArco(a,'d',id);if(!d)return;
  if(!x)return toast('Esse documento não está no Cofre. Importe o arco de novo.');
  disparaItem(a,x,`巻 Novo documento no Cofre: ${d.n}`);a.e.disp[id]=Date.now();marcaArco(a,`Documento disparado: ${d.n}`);salvaArco();toast(`${d.n}: agora os players veem no Cofre.`);desenhaGuia()}
function ligaGuia(g,a){
  const e=a.e,re=()=>{salvaArco();desenhaGuia()};
  $$('[data-gacp]',g).forEach(b=>b.onclick=()=>cop(b.dataset.gacp));
  $$('[data-gaan]',g).forEach(b=>b.onclick=()=>{if(!AR)return;const [q,t]=b.dataset.gaan.split('|');MOTOR.log(AR,`言 ${q}: “${t}”`);salvaAR();rArena();toast('Anunciado no registro da luta.')});
  $$('[data-gack]',g).forEach(i=>i.onchange=()=>{e.check=e.check||{};if(i.checked)e.check[i.dataset.gack]=1;else delete e.check[i.dataset.gack];salvaArco()});
  $$('[data-gaaqui]',g).forEach(b=>b.onclick=()=>{e.cena=e.cena===b.dataset.gaaqui?'':b.dataset.gaaqui;if(e.cena)marcaArco(a,'Cena: '+(todasCenas(a).find(s=>s.id===e.cena)?.n||''));re()});
  $$('[data-gad6]',g).forEach(b=>b.onclick=()=>{const n=1+Math.floor(Math.random()*6),ol=b.closest('.gaCena').querySelector('.gaEv');ol.querySelectorAll('li').forEach(li=>li.classList.toggle('on',+li.dataset.d6===n));toast('d6: '+n);sfx('dado')});
  $$('[data-gah]',g).forEach(b=>b.onclick=()=>{const R=a.c.relogio||{};const antes=e.horas||0;e.horas=Math.max(0,antes+ +b.dataset.gah);
    const cruzou=(R.marcos||[]).filter(([h])=>h>antes&&h<=e.horas);marcaArco(a,`Relógio: ${e.horas} h`);
    if(cruzou.length&&!e.seloRompido)toast(`Selo · ${cruzou.at(-1)[0]} h: ${cruzou.at(-1)[1]}`);re()});
  const sl=$('[data-gaselo]',g);if(sl)sl.onclick=()=>{e.seloRompido=!e.seloRompido;if(e.seloRompido)for(const k in e.estado)if(e.estado[k]==='Adormecido')e.estado[k]='Acordado e fraco';marcaArco(a,e.seloRompido?'Selo rompido':'Selo de volta');re()};
  const mudaCont=(id,v,porque)=>{const k=(a.c.contadores||[]).find(x=>x.id===id);if(!k)return;const antes=e.cont[id]??k.ini;e.cont[id]=Math.max(k.min,Math.min(k.max,v));
    if(e.cont[id]!==antes){marcaArco(a,`${k.n}: ${antes} → ${e.cont[id]}${porque?' ('+porque+')':''}`);const niv=(k.niveis||[]).find(([n])=>n===e.cont[id]);if(niv&&e.cont[id]>antes&&id==='perseg')toast(`${k.n} ${e.cont[id]}: ${niv[1]}`)}re()};
  $$('[data-gaset]',g).forEach(b=>b.onclick=()=>{const [id,v]=b.dataset.gaset.split('|');mudaCont(id,+v)});
  $$('[data-gagat]',g).forEach(b=>b.onclick=()=>{const [id,i]=b.dataset.gagat.split('|'),k=(a.c.contadores||[]).find(x=>x.id===id),[t,d]=k.gatilhos[+i];mudaCont(id,(e.cont[id]??k.ini)+d,t)});
  $$('[data-gaest]',g).forEach(s=>s.onchange=()=>{e.estado[s.dataset.gaest]=s.value;marcaArco(a,`${s.dataset.gaest}: ${s.value}`);re()});
  const nt=$('[data-ganotas]',g);if(nt)nt.oninput=()=>{e.notas=nt.value;salvaArco()};
  $$('[data-gaprox]',g).forEach(b=>b.onclick=()=>{const L=todasCenas(a),i=L.findIndex(s=>s.id===e.cena),j=Math.max(0,Math.min(L.length-1,i<0?0:i+ +b.dataset.gaprox));e.cena=L[j].id;marcaArco(a,'Cena: '+L[j].n);re()});
  $$('[data-gaircena]',g).forEach(b=>b.onclick=()=>{guiaAba='roteiro';desenhaGuia();const el=$('#ga-'+CSS.escape(b.dataset.gaircena));if(el)el.scrollIntoView({block:'start'})});
  $$('[data-gadisp]',g).forEach(b=>b.onclick=()=>disparaDoc(a,b.dataset.gadisp));
  $$('[data-gadoc]',g).forEach(b=>b.onclick=()=>leDoc(a,b.dataset.gadoc));
  $$('[data-galug]',g).forEach(b=>b.onclick=()=>{const l=a.c.lugares.find(x=>x.id===b.dataset.galug);disparaItem(a,itemDoArco(a,'l',l.id),`地 Novo lugar no Cofre: ${l.n}`);marcaArco(a,'Lugar mostrado: '+l.n);re()});
  $$('[data-gapes]',g).forEach(b=>b.onclick=()=>{guiaAba='pessoas';desenhaGuia();$('#gp-'+CSS.escape(b.dataset.gapes))?.scrollIntoView({block:'start'})});
  $$('[data-gaver]',g).forEach(b=>b.onclick=()=>{const [id,v]=b.dataset.gaver.split('|'),x=itemDoArco(a,'p',id);if(!x)return;x.ver=v;delete x.oculto;salvaArco(true);
    if(v!=='oculto')enviaFeedMesa('chat',{canal:'avisos',texto:`人 Novo no Cofre: ${x.nome}`}).catch(()=>{});marcaArco(a,`${x.nome}: players veem ${v==='oculto'?'nada':v==='nome'?'só o nome':'a ficha'}`);re()});
  $$('[data-gapl]',g).forEach(b=>b.onclick=()=>{const x=itemDoArco(a,'p',b.dataset.gapl);if(!x||!AR)return;snapshot();const antes=new Set(AR.comb.map(c=>c.id));
    if(x.pasta==='ini'||x.ficha)inimigoPraArena(x,{lado:'i'});else{const p=a.c.pessoas.find(y=>y.id===b.dataset.gapl);const c=npc(x.nome,+(x.nv||5),'shi','a');c.kanji=p?.kanji||'人';AR.comb.push(c);MOTOR.log(AR,`＋ ${x.nome} entrou na luta.`)}
    const v=camadaVista();if(v!==CAM_BASE)AR.comb.filter(c=>!antes.has(c.id)).forEach(c=>c.camada=v);salvaAR();rArena();toast(x.nome+' na luta.')});
  $$('[data-galuta]',g).forEach(b=>b.onclick=()=>montaLutaArco(a,b.dataset.galuta,!!b.dataset.gacam));
  $$('[data-gafinal]',g).forEach(b=>b.onclick=()=>{e.final=e.final===b.dataset.gafinal?'':b.dataset.gafinal;marcaArco(a,'Final: '+(e.final||'nenhum'));if(e.final&&typeof festeja==='function')festeja(b);re()});
  const mis=$('[data-gamis]',g);if(mis)mis.onclick=()=>{const x=itemDoArco(a,'mis','missao');if(!x)return toast('A missão não está no Cofre. Importe o arco de novo.');
    const novo=(x.ver||'tudo')==='oculto';disparaItem(a,x,novo?`巻 Nova missão: ${x.nome} (rank ${x.rank})`:'');if(novo&&typeof festeja==='function')festeja(mis);marcaArco(a,'Missão disparada');desenhaGuia();
    if(typeof REDE!=='undefined'&&(REDE?.grupos||[]).length)redeMandaMissao(null,x);else toast('A missão já aparece no Cofre dos players.')};
  const bx=$('[data-gabaixa]',g);if(bx)bx.onclick=()=>{const blob=new Blob([JSON.stringify({...a.c,andamento:a.e},null,1)],{type:'application/json'});const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=a.c.id+'.konfusao.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)};
  const zr=$('[data-gazera]',g);if(zr)zr.onclick=async()=>{if(!await kfConfirma('Zerar contadores, relógio, checklists e notas deste arco? O Cofre não muda.'))return;ARQ.arcos[a.id].e=estadoInicial(a.c);salvaArco(true);desenhaGuia()};
}
/* botão flutuante do guia: aparece pro mestre quando tem arco */
function botaoGuia(){
  let b=$('#guiaBt');const tem=ehMestre()&&Object.keys(arcos()).length;
  if(!tem){b?.remove();return}
  if(!b){b=document.createElement('button');b.id='guiaBt';b.type='button';b.title='Guia do arco';b.setAttribute('aria-label','Abrir o guia do arco');b.innerHTML='<span aria-hidden="true">巻</span>';b.onclick=()=>{const g=$('#guiaArco');if(g&&!g.hidden)fechaGuiaArco();else abreGuiaArco()};document.body.append(b)}
}
setInterval(botaoGuia,2500);
/* a arena mudou (luta aberta/fechada): os botões do guia mudam junto */
{const rA=rArena;rArena=function(){const r=rA.apply(this,arguments);try{const g=$('#guiaArco');if(g&&!g.hidden&&!g.contains(document.activeElement)&&((!!AR)!==(g.dataset.ar==='1'))){g.dataset.ar=AR?'1':'0';desenhaGuia()}}catch(e){}return r}}
/* arco pré-carregado (só no artefato de teste) */
{setTimeout(function preArco(){if(!window.__ARCO_PRE||!ehMestre()||!editaCofre()){setTimeout(preArco,3000);return}if(!arcos()[window.__ARCO_PRE.id])guardaArco(window.__ARCO_PRE)},2500)}
