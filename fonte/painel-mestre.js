/* ---------- Painel do Mestre: grupo, luta, pedidos, missões, gerador de encontro e notas da sessão ---------- */
const ENCONTRO_DIF=[['facil','Tranquilo',.6,'aquecimento, o grupo vence fácil'],['normal','Normal',.85,'gasta recurso, ninguém deveria cair'],['dificil','Difícil',1.05,'alguém pode cair'],['brutal','Brutal',1.4,'luta de arco, pode dar ruim']];
const CHEFE_PESO=[1,2.2,3,5]; /* quanto um inimigo vale em "players do mesmo nível" (simulação: ferramentas/balanco.mjs chefe2) */
const custoInimigo=(nv,nivelG,chefe)=>Math.pow(Math.max(1,nv)/Math.max(1,nivelG),1.5)*(CHEFE_PESO[+chefe||0]||1);
function grupoDaMesa(){return fichas.filter(f=>!f.morto&&!f.npc)}
function geraEncontro({tam,nivel,dif,usarCofre=true}){
  const D=ENCONTRO_DIF.find(d=>d[0]===dif)||ENCONTRO_DIF[1],orc=tam*D[2];
  const cofre=usarCofre?(ARQ?.itens||[]).filter(x=>x.pasta==='ini'&&Math.abs((x.nv||30)-nivel)<=15):[];
  const genericos=Object.keys(NPC_TIPO).map(k=>({nome:NPC_TIPO[k][0]+' inimigo',estilo:k,nv:nivel,generico:true}));
  const pool=[...cofre,...(cofre.length<3?genericos:[])].sort(()=>Math.random()-.5);
  const escolha=[];let gasto=0;
  /* chefe primeiro, se a dificuldade pede e o Cofre tem um */
  if(['dificil','brutal'].includes(dif)){const ch=pool.find(x=>x.chefe&&custoInimigo(x.nv||nivel,nivel,x.chefe)<=orc);if(ch){escolha.push({x:ch,chefe:ch.chefe});gasto+=custoInimigo(ch.nv||nivel,nivel,ch.chefe)}}
  for(let volta=0;volta<40&&gasto<orc*.92;volta++){
    const cands=pool.filter(x=>gasto+custoInimigo(x.nv||nivel,nivel,0)<=orc*1.05&&escolha.filter(e=>e.x===x).length<Math.max(2,x.qtd||1));
    if(!cands.length)break;
    const x=cands[volta%cands.length];escolha.push({x,chefe:0});gasto+=custoInimigo(x.nv||nivel,nivel,0);
  }
  return {itens:escolha,gasto,orc,dif:D};
}
function abrePainelMestre(){
  if(!ehMestre())return;
  const G=grupoDaMesa(),nivelG=G.length?Math.round(G.reduce((s,f)=>s+(+f.nivel||1),0)/G.length):20;
  const pend=fichas.flatMap(f=>(f.pedidos||[]).filter(p=>p.st==='pendente').map(p=>({f,p})));
  const mis=(ARQ?.itens||[]).filter(x=>x.pasta==='mis'&&['aberta','andamento'].includes(x.st||'aberta'));
  const vivosI=AR?AR.comb.filter(c=>c.lado==='i'&&!c.caido):[];
  const barra=(v,m,cl)=>`<span class="pmBar ${cl}"><i style="width:${Math.max(0,Math.min(100,v/Math.max(1,m)*100))}%"></i></span>`;
  const m=modal(`<div class="pmTopo"><span class="pmKan" aria-hidden="true">師</span><div><small>Modo mestre</small><h2>PAINEL DO MESTRE</h2></div></div>
  <div class="pmGrade">
    <section class="pmBloco larga"><h3>Grupo · nível médio ${nivelG}</h3><div class="pmGrupo">${G.map(f=>{const k=calc(f);const v=f.vidaAt??k.vida,c=f.ckAt??k.ck;return `<button class="pmNinja" data-pm-f="${esc(f.id)}"><b>${esc(f.nome)}</b><small>Nv ${f.nivel} · ${esc(CLSF(f.cls)?.n||'')}${f.donoNome?' · '+esc(f.donoNome):''}</small>${barra(v,k.vida,'v')}${barra(c,k.ck,'c')}<small>${fmt(v)}/${fmt(k.vida)} · ${fmt(c)}/${fmt(k.ck)} · ${fmt(f.ryo||0)} ryō</small></button>`}).join('')||'<p class="trv">Nenhuma ficha ainda.</p>'}</div></section>
    <section class="pmBloco"><h3>Luta agora</h3>${AR?`<p><b>${esc(AR.nome||'Arena')}</b> · rodada ${AR.rodada||1}</p><ul class="pmLista">${vivosI.map(c=>`<li>${esc(c.nome)}${c.escondido?' <span class="tag esc">ESCONDIDO</span>':''} ${barra(c.vida,c.st.vidaMax,'v')}</li>`).join('')||'<li class="trv">Nenhum inimigo de pé.</li>'}</ul><button class="bt" data-pm-ir="arena">Ir pra arena</button>`:'<p class="trv">Nenhuma luta aberta.</p><button class="bt" data-pm-ir="arena">Abrir a arena</button>'}</section>
    <section class="pmBloco"><h3>Pedidos pendentes · ${pend.length}</h3>${pend.length?`<ul class="pmLista">${pend.slice(0,6).map(({f,p})=>`<li><b>${esc(f.nome)}</b>: ${esc((PD_T[p.tipo]||'Outro'))} · ${esc(String(p.txt||'').slice(0,60))}</li>`).join('')}</ul>`:'<p class="trv">Nada esperando você.</p>'}<button class="bt" data-pm-ped>Abrir pedidos</button></section>
    <section class="pmBloco"><h3>Missões abertas · ${mis.length}</h3>${mis.length?`<ul class="pmLista">${mis.map(x=>`<li><button class="linkBt" data-pm-mis="${esc(x.id)}">${esc(x.nome)}</button> · rank ${esc(x.rank||'?')} · ${esc((MIS_ST.find(z=>z[0]===(x.st||'aberta'))||['',''])[1])}</li>`).join('')}</ul>`:'<p class="trv">Nenhuma missão aberta no Cofre.</p>'}<button class="bt" data-pm-cofre>Abrir o Cofre</button></section>
    <section class="pmBloco larga"><h3>Gerador de encontro</h3>
      <div class="campos"><div class="campo"><label for="pmT">Players</label><input id="pmT" type="number" min="1" max="10" value="${Math.max(1,G.length||3)}"></div><div class="campo"><label for="pmN">Nível do grupo</label><input id="pmN" type="number" min="1" max="100" value="${nivelG}"></div>
      <div class="campo"><label for="pmD">Dificuldade</label><select id="pmD">${ENCONTRO_DIF.map(d=>`<option value="${d[0]}"${d[0]==='normal'?' selected':''}>${d[1]} · ${d[3]}</option>`).join('')}</select></div></div>
      <label class="aChk"><input type="checkbox" id="pmC" checked> Usar inimigos do Cofre</label> <label class="aChk"><input type="checkbox" id="pmE"> Mandar escondidos</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="bt pri" id="pmGera">Gerar encontro</button><button class="bt" id="pmManda" hidden>Mandar tudo pra arena</button></div>
      <div id="pmRes" class="pmRes" aria-live="polite"></div></section>
    <section class="pmBloco larga"><h3>Notas da sessão</h3><textarea id="pmNotas" placeholder="O que rolou hoje, ganchos, quem deve o quê. Fica salvo neste aparelho.">${esc(cfg.notasSessao||'')}</textarea></section>
  </div><div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="bt" data-fecha>Fechar</button></div>`);
  m.classList.add('pmModal');
  $$('[data-pm-f]',m).forEach(b=>b.onclick=()=>{m.remove();fAtual=b.dataset.pmF;aba='status';ir('ficha')});
  $$('[data-pm-ir]',m).forEach(b=>b.onclick=()=>{m.remove();ir('arena')});
  const pd=$('[data-pm-ped]',m);if(pd)pd.onclick=()=>{m.remove();crAba='ped';ir('cronica')};
  const cf=$('[data-pm-cofre]',m);if(cf)cf.onclick=()=>{m.remove();crAba='arq';arqPasta='mis';ir('cronica')};
  $$('[data-pm-mis]',m).forEach(b=>b.onclick=()=>{const x=ARQ.itens.find(y=>y.id===b.dataset.pmMis);if(x){m.remove();verArq(x)}});
  const nt=$('#pmNotas',m);nt.oninput=()=>{clearTimeout(nt._t);nt._t=setTimeout(()=>{cfg.notasSessao=nt.value;salvaCfg()},400)};
  let ultimo=null;
  $('#pmGera',m).onclick=()=>{
    const tam=Math.max(1,+$('#pmT',m).value||3),nivel=Math.max(1,Math.min(100,+$('#pmN',m).value||20));
    ultimo={...geraEncontro({tam,nivel,dif:$('#pmD',m).value,usarCofre:$('#pmC',m).checked}),nivel};
    const agrupa=new Map();for(const e of ultimo.itens){const k=(e.x.id||e.x.nome)+'|'+e.chefe;agrupa.set(k,{...e,q:(agrupa.get(k)?.q||0)+1})}
    $('#pmRes',m).innerHTML=ultimo.itens.length?`<ul class="pmLista">${[...agrupa.values()].map(e=>`<li><b>${e.q}× ${esc(e.x.nome)}</b> · nv ${e.x.nv||nivel} · ${esc((NPC_TIPO[e.x.estilo]||NPC_TIPO.tai)[0])}${e.chefe?' · chefe '+esc(CHEFE_NIVEIS[e.chefe-1]?.n||''):''}${e.x.generico?' <small>(genérico)</small>':''}</li>`).join('')}</ul><p class="trv">Peso ${ultimo.gasto.toFixed(1)} de ${ultimo.orc.toFixed(1)} (${esc(ultimo.dif[1])}: ${esc(ultimo.dif[3])}). Gere de novo pra outra combinação.</p>`:'<p class="trv">Não achei inimigos que caibam. Desmarque "Usar inimigos do Cofre" ou mude o nível.</p>';
    $('#pmManda',m).hidden=!ultimo.itens.length;
  };
  $('#pmManda',m).onclick=()=>{
    if(!ultimo)return;if(!AR){toast('Abra uma luta na Arena primeiro.');return}
    const esc2=$('#pmE',m).checked;let n=0;
    for(const e of ultimo.itens){n+=inimigoPraArena(e.x.generico?{...e.x,id:''}:e.x,{qtd:1,chefe:e.chefe,nv:e.x.nv||ultimo.nivel,escondido:esc2})}
    toast(n+' inimigo'+(n>1?'s':'')+' na arena');m.remove();ir('arena');
  };
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-painel-mestre]');if(b){e.preventDefault();abrePainelMestre()}});
