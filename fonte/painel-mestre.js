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
    <section class="pmBloco"><h3>Visão da mesa</h3><p class="trv">Todas as fichas numa tela: vida, chakra, dono, o que está pendente e o histórico de cada uma (com botão de voltar versão).</p><div class="loreAcoes"><button class="bt pri" id="pmVisao">Abrir</button></div></section>
    <section class="pmBloco"><h3>Treinos e missões solo</h3><p class="trv">Libera treino da semana ou missão solo pras fichas marcadas e aprova as recompensas. Nada aparece pros players sem tu liberar.</p><div class="loreAcoes"><button class="bt pri" id="pmTreinos">Abrir${(()=>{const n=fichas.filter(f=>esperaMestre(f).length).length;return n?` <b class="pmConta">${n}</b>`:''})()}</button></div></section>
    <section class="pmBloco"><h3>Maestrias</h3><p class="trv">Sobem sozinhas com o uso na arena. Aqui tu confirma treino, vê quem está perto e muda o ritmo.</p><div class="loreAcoes"><button class="bt pri" id="pmMae">Abrir${(()=>{const n=maeEsperando().length;return n?` <b class="pmConta">${n}</b>`:''})()}</button></div></section>
    <section class="pmBloco"><h3>Criador rápido</h3><p class="trv">Ficha completa de NPC (clã, classe, perks e jutsus no rank do nível) ou invocação pra uma ficha, em um toque.</p><div class="loreAcoes"><button class="bt pri" id="pmCriaNpc">NPC</button><button class="bt" id="pmCriaInv">Invocação</button></div></section>
    <section class="pmBloco"><h3>Mesas</h3><p class="trv">Tag invisível por conta: quem é da Mesa 1 só vê ficha, Cofre e rede da Mesa 1. O que não tem mesa, todo mundo vê.</p><button class="bt pri" id="pmMesas">Organizar mesas</button></section>
    <section class="pmBloco"><h3>Loja ninja</h3><p class="trv">O que os players compram com ryō fora de luta: armas, armaduras, livros e pergaminhos. Preço, rank, texto e estoque são seus.</p><div class="loreAcoes"><button class="bt pri" id="pmLoja">Editar a loja</button></div></section>
    <section class="pmBloco"><h3>Guia do arco</h3><p class="trv">O roteiro da missão aberto do lado enquanto tu mestra: cenas, falas prontas, contadores, documentos pra disparar e lutas montadas.</p><div class="loreAcoes"><button class="bt pri" id="pmArco">Abrir guia</button><button class="bt" id="pmArcoImp">Importar arco</button></div></section>
    <section class="pmBloco"><h3>Backups e espectadores</h3><p class="trv">A mesa inteira é copiada todo dia (14 dias guardados). Daqui tu baixa, restaura ou faz um na hora. E pega o link de espectador: quem abre só olha, não mexe.</p><div class="loreAcoes"><button class="bt pri" id="pmBackup">Backups</button><button class="bt" id="pmEspect">Copiar link de espectador</button></div></section>
    <section class="pmBloco larga"><h3>Notas da sessão</h3><textarea id="pmNotas" placeholder="O que rolou hoje, ganchos, quem deve o quê. Fica salvo neste aparelho.">${esc(cfg.notasSessao||'')}</textarea></section>
  </div><div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="bt" data-fecha>Fechar</button></div>`);
  m.classList.add('pmModal');
  $$('[data-pm-f]',m).forEach(b=>b.onclick=()=>{m.remove();fAtual=b.dataset.pmF;aba='status';ir('ficha')});
  $$('[data-pm-ir]',m).forEach(b=>b.onclick=()=>{m.remove();ir('arena')});
  const pd=$('[data-pm-ped]',m);if(pd)pd.onclick=()=>{m.remove();crAba='ped';ir('cronica')};
  const cf=$('[data-pm-cofre]',m);if(cf)cf.onclick=()=>{m.remove();crAba='arq';arqPasta='mis';ir('cronica')};
  $$('[data-pm-mis]',m).forEach(b=>b.onclick=()=>{const x=ARQ.itens.find(y=>y.id===b.dataset.pmMis);if(x){m.remove();verArq(x)}});
  $('#pmMesas',m).onclick=()=>abreMesas();
  $('#pmBackup',m).onclick=()=>{m.remove();abreBackups()};
  $('#pmLoja',m).onclick=()=>{m.remove();abreLoja(null,true)};
  $('#pmArco',m).onclick=()=>{m.remove();abreGuiaArco()};$('#pmArcoImp',m).onclick=()=>{m.remove();importaArco()};
  $('#pmEspect',m).onclick=async()=>{const u=location.origin+location.pathname+'?espectador';try{await navigator.clipboard.writeText(u);toast('Link copiado: '+u)}catch(e){kfPergunta('Copie o link de espectador:',u)}};
  $('#pmVisao',m).onclick=()=>{m.remove();abreVisaoMesa()};
  $('#pmTreinos',m).onclick=()=>{m.remove();abreTreinosMestre()};
  $('#pmMae',m).onclick=()=>{m.remove();abreMaestrias()};
  $('#pmCriaNpc',m).onclick=()=>abreCriadorRapido('npc');$('#pmCriaInv',m).onclick=()=>abreCriadorRapido('inv');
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

/* ---------- Mesas: tag invisível que o mestre dá pra cada conta (a nuvem filtra o que cada um recebe) ---------- */
async function abreMesas(){
  if(!ehMestre())return;
  let D;
  try{const r=await fetch('/api/mesas',{headers:arqHeaders(arqToken())});D=await r.json();if(!r.ok)throw new Error(D.erro||'')}
  catch(e){toast('Mesas precisam da nuvem ligada'+(e.message?': '+e.message:'.'));return}
  const nomes={...D.nomes},perfis=JSON.parse(JSON.stringify(D.perfis||{}));
  /* contas: as cadastradas na nuvem + donos de ficha que o aparelho conhece */
  const contas=new Map((D.contas||[]).map(c=>[c.perfil,c.apelido]));
  for(const f of fichas)if(f.dono&&!contas.has(f.dono))contas.set(f.dono,f.donoNome||f.nome);
  const fichasDe=id=>fichas.filter(f=>f.dono===id).map(f=>f.nome).join(', ');
  const m=modal(`<h2>MESAS</h2><p class="trv">Ninguém vê a própria tag. Ficha sem mesa marcada segue a mesa do dono; item do Cofre e perfil de NPC sem mesa aparecem pra todo mundo.</p>
    <div id="msNomes"></div><button class="bt mini" id="msAdd">+ Mesa</button>
    <h3 style="margin-top:14px">Contas</h3><div id="msContas"></div>
    <div class="loreAcoes" style="margin-top:12px"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
  const pinta=()=>{
    $('#msNomes',m).innerHTML=Object.entries(nomes).map(([k,n])=>`<div class="campo" style="display:flex;gap:6px;align-items:center"><input data-msn="${esc(k)}" value="${esc(n)}" maxlength="30"><button class="bt mini red" data-msx="${esc(k)}" title="Tirar mesa">×</button></div>`).join('');
    $('#msContas',m).innerHTML=contas.size?[...contas].map(([id,ap])=>`<div class="msConta" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #fff2"><b style="min-width:130px">${esc(ap)}</b><small style="flex:1 1 140px;opacity:.7">${esc(fichasDe(id)||'sem ficha')}</small>${Object.entries(nomes).map(([k,n])=>`<label><input type="checkbox" data-msp="${esc(id)}" data-msk="${esc(k)}"${(perfis[id]||[]).includes(k)?' checked':''}> ${esc(n)}</label>`).join('')}</div>`).join(''):'<p class="trv">Nenhuma conta ainda.</p>';
    $$('[data-msn]',m).forEach(i=>i.oninput=()=>{nomes[i.dataset.msn]=i.value});
    $$('[data-msx]',m).forEach(b=>b.onclick=()=>{if(Object.keys(nomes).length<2)return toast('Precisa de pelo menos uma mesa.');delete nomes[b.dataset.msx];for(const p in perfis)perfis[p]=perfis[p].filter(x=>x!==b.dataset.msx);pinta()});
    $$('[data-msp]',m).forEach(c=>c.onchange=()=>{const L=new Set(perfis[c.dataset.msp]||[]);c.checked?L.add(c.dataset.msk):L.delete(c.dataset.msk);perfis[c.dataset.msp]=[...L]});
  };
  $('#msAdd',m).onclick=()=>{let i=1;while(nomes[String(i)])i++;nomes[String(i)]='Mesa '+i;pinta()};
  $('[data-ok]',m).onclick=async()=>{
    try{const r=await fetch('/api/mesas',{method:'POST',headers:{'content-type':'application/json',...arqHeaders(arqToken())},body:JSON.stringify({nomes,perfis})});const v=await r.json();if(!r.ok)throw new Error(v.erro||'');
      cfg.mesasNomes=v.nomes;salvaCfg();m.remove();sfx('ok');toast('Mesas salvas. Os players veem a mudança quando o site deles atualizar.')}
    catch(e){toast('Não salvou'+(e.message?': '+e.message:''))}
  };
  cfg.mesasNomes=nomes;salvaCfg();pinta();
}
