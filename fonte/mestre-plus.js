/* ---------- Modo mestre: histórico da ficha (voltar versão) e visão da mesa ---------- */
const HIST_ROT={nome:'nome',nivel:'nível',patente:'patente',livres:'pontos livres',clsp:'pontos da classe',perks:'perks',jutsus:'jutsus',vidaAt:'vida atual',ckAt:'chakra atual',
  hist:'história',bio:'biografia',idade:'idade',inv:'inventário',ryo:'ryō',pkExtra:'pontos de perk do mestre',equipamento:'equipamento',parc:'parceiros',linh:'linhagem',
  ret:'retrato',cla:'clã',cls:'classe',vila:'vila',afin:'afinidade',romp:'rompimentos',dono:'dono',iniOk:'jutsus iniciais',treinoRes:'treino',soloRes:'missão solo',ganhos:'registro de ganhos',est:'estilo'};
function difFicha(a,b){
  const ks=new Set([...Object.keys(a||{}),...Object.keys(b||{})]);ks.delete('em');
  return [...ks].filter(k=>JSON.stringify(a?.[k])!==JSON.stringify(b?.[k])).map(k=>HIST_ROT[k]||k);
}
async function abreHistorico(f){
  if(!ehMestre()||!f)return;
  const t=typeof chaveMestre==='function'?chaveMestre():null;
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">HISTÓRICO · ${esc(f.nome||'')}</h2><p class="trv">As últimas 15 versões salvas na nuvem. Voltar uma versão troca a ficha inteira por ela; a versão de agora também entra no histórico, então dá pra desfazer.</p><div id="hsLista"><p class="trv">Carregando…</p></div><div style="margin-top:10px"><button class="bt" data-fecha>Fechar</button></div>`);
  m.firstElementChild.classList.add('larga');
  const L=$('#hsLista',m);
  if(!t||t==='local'||!nuvemOn){L.innerHTML='<p class="trv">O histórico fica na nuvem. Conecte o modo mestre online pra ver.</p>';return}
  let v=[];
  try{const r=await fetch('/api/dados?k=historico&id='+encodeURIComponent(f.id),{cache:'no-store',headers:arqHeaders(t)});const j=await r.json();if(!r.ok)throw new Error(j.erro||r.status);v=j.v||[]}
  catch(e){L.innerHTML=`<p class="trv">Não deu pra carregar o histórico (${esc(String(e.message||e))}).</p>`;return}
  if(!v.length){L.innerHTML='<p class="trv">Ainda sem versões antigas. Elas começam a aparecer depois da próxima alteração salva.</p>';return}
  const quando=ms=>new Date(ms).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  L.innerHTML=`<ol class="hsLista">${v.map((x,i)=>{const depois=i===0?f:v[i-1].f,mud=difFicha(x.f,depois);
    return `<li><div><b>${quando(x.em||x.salvo)}</b><small>trocada por <i>${esc(x.quem||'?')}</i> em ${quando(x.salvo)}</small>
      <p>${mud.length?'Depois disso mudou: '+esc(mud.slice(0,8).join(', '))+(mud.length>8?'…':''):'Sem diferença visível.'}</p>
      <p class="trv">Nível ${x.f.nivel||'?'} · ${(x.f.jutsus||[]).length} jutsus · ${Object.keys(x.f.perks||{}).length} perks${x.f.hist?` · história com ${x.f.hist.length} letras`:''}</p></div>
      <button class="bt mini" data-hsv="${i}">Voltar pra esta</button></li>`}).join('')}</ol>`;
  $$('[data-hsv]',L).forEach(b=>b.onclick=async()=>{
    const x=v[+b.dataset.hsv];if(!x||!await kfConfirma(`Voltar ${f.nome} pra versão de ${quando(x.em||x.salvo)}?`))return;
    const atual=fichas.find(y=>y.id===f.id);if(!atual)return;
    const ret=atual.ret;for(const k of Object.keys(atual))delete atual[k];Object.assign(atual,JSON.parse(JSON.stringify(x.f)));
    if(atual.ret==='(imagem)')atual.ret=ret;
    ganho(atual,'historico',quando(x.em||x.salvo),'Mestre voltou a ficha pra uma versão antiga');
    salvar();m.remove();toast('Ficha voltou pra versão de '+quando(x.em||x.salvo)+'.');if(fAtual===f.id)rFicha();
  });
}
/* visão da mesa: todo mundo numa tabela, com o que está pendente */
function abreVisaoMesa(){
  if(!ehMestre())return;
  const vivas=fichas.filter(f=>!f.teste&&!f.npc).sort((a,b)=>(b.em||0)-(a.em||0));
  const pend=f=>{const p=[];try{if(typeof iniPendente==='function'&&iniPendente(f))p.push('jutsus iniciais')}catch(e){}
    if(esperaMestre(f).length)p.push(...esperaMestre(f).map(x=>x==='treino'?'treino p/ aprovar':'missão solo p/ aprovar'));
    if(treinoPendente(f))p.push('treino liberado');if(soloPendente(f))p.push('missão solo em andamento');if(f.morto)p.push('caído');return p};
  const quando=ms=>ms?new Date(ms).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—';
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">VISÃO DA MESA</h2><p class="trv">Todas as fichas, quem é dono, como estão e o que espera por ti.</p>
    <input class="busca" id="vmBusca" placeholder="Filtrar por nome, dono, clã…" style="margin:6px 0 10px">
    <div class="vmTab" role="table">${vivas.map(f=>{let k={};try{k=calc(f)}catch(e){}const p=pend(f),vp=Math.round(Math.max(0,Math.min(100,(f.vidaAt??k.vida)/(k.vida||1)*100))),cp=Math.round(Math.max(0,Math.min(100,(f.ckAt??k.ck)/(k.ck||1)*100)));
      return `<div class="vmL" role="row" data-vmb="${esc(((f.nome||'')+' '+(f.donoNome||'')+' '+(CLA(f.cla)?.n||'')+' '+(f.vila||'')).toLowerCase())}">
        <div class="vmN"><b>${esc(f.nome||'Sem nome')}</b><small>${esc(CLA(f.cla)?.n||'')} · ${esc(CLSF(f.cls)?.n||'')} · Nv ${f.nivel||1}${f.donoNome?' · de '+esc(f.donoNome):f.dono?'':' · sem dono'}</small></div>
        <div class="vmB"><span><i style="width:${vp}%"></i></span><span class="ck"><i style="width:${cp}%"></i></span></div>
        <div class="vmP">${p.length?p.map(x=>`<em>${esc(x)}</em>`).join(''):'<small>em dia</small>'}<small>salva ${quando(f.em)}</small></div>
        <div class="vmA"><button class="bt mini" data-vmo="${esc(f.id)}">Abrir</button><button class="bt mini" data-vmh="${esc(f.id)}">Histórico</button></div></div>`}).join('')||'<p class="trv">Nenhuma ficha.</p>'}</div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" id="vmTreinos">Treinos e missões solo</button><button class="bt" data-fecha>Fechar</button></div>`);
  m.firstElementChild.classList.add('larga');
  $('#vmBusca',m).oninput=e=>{const q=e.target.value.toLowerCase().trim();$$('.vmL',m).forEach(l=>l.hidden=!!q&&!l.dataset.vmb.includes(q))};
  $$('[data-vmo]',m).forEach(b=>b.onclick=()=>{m.remove();ir('fichas');setTimeout(()=>abreNinja(b.dataset.vmo),300)});
  $$('[data-vmh]',m).forEach(b=>b.onclick=()=>abreHistorico(fichas.find(f=>f.id===b.dataset.vmh)));
  $('#vmTreinos',m).onclick=()=>{m.remove();abreTreinosMestre()};
}
/* ---------- arena: ordem da luta, de quem é a vez, devolver ação e pausar (regras em arena-merge.js) ---------- */
function abreOrdem(){
  if(!AR||!ehMestre())return;const luta=AR.id;
  const m=modal('<div id="orRaiz"></div>');m.firstElementChild.classList.add('larga');
  const pinta=()=>{
    if(!AR||AR.id!==luta){m.remove();return}
    const fora=AR.comb.filter(c=>!c.caido&&!c.mestreDe&&!AR.ordem.includes(c.id)),R=$('#orRaiz',m);
    R.innerHTML=`<h2 style="font:400 26px var(--disp);margin:0 0 4px">ORDEM E TURNO</h2><p class="trv">Rodada ${AR.rodada}${AR.pausa?' · luta pausada':''}. Mudar a ordem não muda de quem é a vez, e a ordem arrumada aqui vale pras próximas rodadas.</p>
      ${AR.ordem.length?`<div class="orLista">${AR.ordem.map((id,i)=>{const c=MOTOR.achar(AR,id);if(!c)return '';const vez=i===AR.vez;
        return `<div class="mApar" data-orl="${i}"><div><b>${i+1}. ${esc(c.nome)}</b><small>${vez?'é a vez · ':''}${c.lado==='i'?'inimigo':'aliado'}${c.caido?' · caído':''} · ${vez?Math.max(0,MOTOR.acoesDe(c)-c.seq):MOTOR.acoesDe(c)} ação(ões)</small></div>
          <span class="loreAcoes"><button class="bt mini" data-orm="${i}|-1"${i?'':' disabled'} aria-label="Subir ${esc(c.nome)}">▲</button><button class="bt mini" data-orm="${i}|1"${i<AR.ordem.length-1?'':' disabled'} aria-label="Descer ${esc(c.nome)}">▼</button>${vez?`<button class="bt mini" data-ord="${esc(id)}">Devolver ações</button>`:`<button class="bt mini" data-orv="${i}"${c.caido?' disabled':''}>Age agora</button>`}<button class="bt mini" data-orx="${esc(id)}"${c.caido?' disabled':''} title="Age mais uma vez no fim desta rodada">＋ turno</button></span></div>`}).join('')}</div>`:'<p class="trv">A luta ainda não começou.</p>'}
      ${AR.ordem.length&&fora.length?`<h3 class="mAparT">Fora desta rodada</h3><div class="loreAcoes">${fora.map(c=>`<button class="bt mini" data-orp="${esc(c.id)}">Pôr ${esc(c.nome)} na ordem</button>`).join('')}</div>`:''}
      <div class="loreAcoes" style="margin-top:12px"><button class="bt" data-orpausa>${AR.pausa?'Continuar a luta':'Pausar a luta'}</button>${AR.ordemFixa?'<button class="bt" data-orauto>Voltar pra ordem automática</button>':''}<button class="bt pri" data-fecha>Pronto</button></div>`;
    const faz=fn=>{if(!AR||AR.id!==luta){m.remove();return toast('A luta mudou.')}snapshot();if(fn()===false){arHist.pop();return}salvaAR();rArena();pinta()};
    $$('[data-orm]',R).forEach(b=>b.onclick=()=>faz(()=>{const [i,d]=b.dataset.orm.split('|').map(Number);return moveNaOrdem(AR,i,d)}));
    $$('[data-orv]',R).forEach(b=>b.onclick=()=>faz(()=>{if(!daVezPra(AR,+b.dataset.orv))return false;ajustaLib();vezMudou()}));
    $$('[data-ord]',R).forEach(b=>b.onclick=()=>faz(()=>devolveAcoes(AR,b.dataset.ord)));
    $$('[data-orx]',R).forEach(b=>b.onclick=()=>faz(()=>poeNaOrdem(AR,b.dataset.orx,true)));
    $$('[data-orp]',R).forEach(b=>b.onclick=()=>faz(()=>poeNaOrdem(AR,b.dataset.orp)));
    const au=$('[data-orauto]',R);if(au)au.onclick=()=>faz(()=>{delete AR.ordemFixa;MOTOR.log(AR,'✎ A ordem volta a ser automática na próxima rodada.')});
    $('[data-orpausa]',R).onclick=()=>faz(alternaPausa);
  };pinta();
}
function vezMudou(){arAcao.autor=MOTOR.daVez(AR)?.id||arAcao.autor;arAcao.alvos=[];arAcao.def={};aplicaPreset({tipo:'soco'});selecionaAutorCombate(arAcao.autor)}
/* com a luta pausada os players não andam, não rolam e não agem; o mestre continua mexendo em tudo */
function alternaPausa(){if(AR.pausa)delete AR.pausa;else AR.pausa=true;MOTOR.log(AR,AR.pausa?'‖ O mestre pausou a luta.':'▶ A luta continua.')}
document.addEventListener('click',e=>{
  if(e.target.closest('#arOrdem'))abreOrdem();
  else if(e.target.closest('#arPausa')&&AR&&ehMestre()){snapshot();alternaPausa();salvaAR();rArena()}
});
