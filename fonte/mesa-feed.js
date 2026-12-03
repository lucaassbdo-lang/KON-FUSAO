/* Chat da mesa e rolagens. A API do Netlify é a fonte das mesas online. */
const PROVA_MESA='konfusao.provaMesa';
const FEED_LOCAL='konfusao.feed.demo';
const CHAT_MESA=[['geral','Geral'],['cena','Em cena'],['avisos','Avisos']];
let painelMesaAt='mapa', painelMesaPedido='arena', chatMesaAt='geral';
const PREFERENCIA_CHAT='konfusao.chatVisivel';
let chatMesaVisivel=pega(PREFERENCIA_CHAT,null)??false;
let eventosMesa=[], revMesa=-1, lendoMesa=false, canalMesa=null, relogioMesa=null;
const perfilMesa=()=>{
  const eu=EU();
  let prova='';
  try{prova=localStorage.getItem(PROVA_MESA)||''}catch{}
  return {perfil:eu?.id,apelido:eu?.apelido,prova};
};
const turnoMesa=(c,luta=AR)=>[luta?.id,luta?.rodada,luta?.vez,c?.id,c?.seq||0].join('|');
const dadoMesaAtual=c=>eventosMesa.findLast(e=>e.tipo==='dado'&&e.lados===20&&e.turno===turnoMesa(c));
const formatoDadoMesa=e=>`${e.valores.length}d${e.lados}${e.bonus?' '+(e.bonus>0?'+':'')+e.bonus:''} · ${e.valores.join(', ')} = ${e.total}`;

function atualizaFeed(lista,rev){
  if(!Array.isArray(lista))return;
  const novos=lista.filter(e=>e.tipo!=='dado'||ehMestre()||
    e.perfil===EU()?.id);
  const mudou=rev!==revMesa || JSON.stringify(novos)!==JSON.stringify(eventosMesa);
  if(!mudou)return;
  eventosMesa=novos;revMesa=rev;
  pintaFeedMesa();
  if(atual==='arena'){atualizaControlesChat();recebeRolagemArena();}
}
function leFeedLocal(){
  try{return JSON.parse(localStorage.getItem(FEED_LOCAL)||'{"rev":0,"eventos":[]}')}catch{return {rev:0,eventos:[]}}
}
function abreCanalMesa(){
  if(canalMesa||typeof BroadcastChannel==='undefined')return;
  canalMesa=new BroadcastChannel(FEED_LOCAL);
  canalMesa.onmessage=()=>puxaFeedMesa();
}
async function puxaFeedMesa(){
  if(lendoMesa)return;
  if(window.__loreDemo||location.protocol==='file:'){
    abreCanalMesa();
    const f=leFeedLocal();atualizaFeed(f.eventos,f.rev);return;
  }
  lendoMesa=true;
  try{
    const identidade=perfilMesa(),headers=arqHeaders(arqToken());
    if(identidade.perfil&&identidade.prova){
      headers['x-mesa-perfil']=identidade.perfil;
      headers['x-mesa-prova']=identidade.prova;
    }
    const r=await fetch('/api/mesa-feed',{headers,cache:'no-store'});
    const f=await r.json();
    if(!r.ok)throw new Error(f.erro||'Chat indisponível.');
    atualizaFeed(f.eventos,f.rev);
    const aviso=$('[data-feed-aviso]');
    if(aviso&&aviso.dataset.erro==='conexao'){aviso.textContent='';delete aviso.dataset.erro}
  }catch(e){
    const aviso=$('[data-feed-aviso]');
    if(aviso){aviso.dataset.erro='conexao';aviso.textContent=e.message||'Aguardando conexão com a mesa.'}
  }finally{lendoMesa=false}
}
function agendaFeedMesa(){
  if(relogioMesa)return;
  relogioMesa=setInterval(()=>{
    if(!document.hidden&&atual==='arena'&&AR&&painelMesaAt==='arena')puxaFeedMesa();
  },1400);
}
window.addEventListener('storage',e=>{if(e.key===FEED_LOCAL&&atual==='arena')puxaFeedMesa()});

async function enviaFeedMesa(tipo,dados){
  const identidade=perfilMesa();
  if(window.__loreDemo||location.protocol==='file:'){
    const feed=leFeedLocal();
    const {localDado,...dadosPublicos}=dados;
    if(tipo==='chat'&&dadosPublicos.canal==='avisos'&&!ehMestre())throw new Error('Somente o mestre publica avisos.');
    const e={id:uuidLore(),em:Date.now(),autor:ehMestre()?'Mestre':EU()?.apelido||'Jogador',tipo,
      perfil:EU()?.id,...dadosPublicos};
    if(tipo==='dado')Object.assign(e,localDado());
    const repetido=feed.eventos.find(x=>tipo==='dado'&&e.lados===20&&x.lados===20&&x.turno===e.turno);
    if(repetido)return repetido;
    feed.eventos=[...feed.eventos,e].slice(-180);feed.rev++;
    localStorage.setItem(FEED_LOCAL,JSON.stringify(feed));
    abreCanalMesa();canalMesa?.postMessage(feed.rev);
    atualizaFeed(feed.eventos,feed.rev);return e;
  }
  if(!ehMestre()&&!identidade.prova)throw new Error('Entre novamente com seu apelido e PIN para usar a mesa.');
  const {localDado,...publicos}=dados;
  const r=await fetch('/api/mesa-feed',{method:'POST',headers:{'content-type':'application/json',...arqHeaders(arqToken())},
    body:JSON.stringify({tipo,...identidade,...publicos,operacao:uuidLore()})});
  const f=await r.json().catch(()=>({}));
  if(!r.ok||!f.evento)throw new Error(f.erro||'A mesa está indisponível.');
  atualizaFeed([...eventosMesa.filter(e=>e.id!==f.evento.id),f.evento],f.rev);
  puxaFeedMesa();
  return f.evento;
}

async function rolaDadoDaMesa(lados=20,qtd=1,bonus=0,manual=null){
  const atual=AR;
  const c=personagemCombate(estadoCombate.autor)||MOTOR.daVez(atual||{comb:[],ordem:[]});
  if(!atual||!c||!podeAgir(c))throw new Error('Aguarde a vez do seu combatente na arena.');
  const localDado=()=>{
    const q=lados===20?1:qtd;
    const b=lados===20?0:bonus;
    const valores=manual!==null?[manual]:Array.from({length:q},()=>1+Math.floor(Math.random()*lados));
    return {autor:c.nome,turno:turnoMesa(c,atual),valores,bonus:b,total:valores.reduce((n,v)=>n+v,b)};
  };
  const e=await enviaFeedMesa('dado',{lados,qtd,bonus,luta:atual.id,combatente:c.id,manual,localDado});
  if(AR?.id===atual.id&&lados===20)aplicaRolagemArena(c,e);
  return e;
}
function recebeRolagemArena(){
  const c=personagemCombate(estadoCombate.autor);
  const e=c&&dadoMesaAtual(c);
  if(e)aplicaRolagemArena(c,e);
}
function aplicaRolagemArena(c,e){
  if(estadoCombate.autor===c.id){
    estadoCombate.dados.d20=e.valores[0];
    estadoCombate.dados.critico=e.valores[0]===20;
    if($('[data-comb-saida]'))refazResultadosCombate();
    const b=$('[data-comb-rola]');
    if(b)b.textContent='d20 da mesa · '+e.valores[0];
  }
  if(arAcao.autor===c.id){
    arAcao.dAtk=e.valores[0];
    const input=$('#aDado');
    if(input)input.value=e.valores[0];
  }
}
function pintaFeedMesa(){
  const chat=$('[data-mesa-mensagens]');
  if(chat){
    const pertoDoFim=chat.scrollHeight-chat.scrollTop-chat.clientHeight<48;
    const mudouCanal=chat.dataset.canal!==chatMesaAt;
    chat.dataset.canal=chatMesaAt;
    const partes=eventosMesa.filter(e=>e.tipo!=='dado'&&(e.canal||(e.tipo==='nota'?'avisos':'geral'))===chatMesaAt).slice(-80);
    chat.innerHTML=partes.map(e=>`<li class="${e.tipo==='nota'?'mesaNota':''}"><div><b>${esc(e.autor)}</b>
      <time>${esc(new Date(e.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))}</time></div>
      ${e.nome?`<h3>${esc(e.nome)}</h3>`:''}<p>${esc(e.texto)}</p></li>`).join('')||'<li>A mesa ainda está em silêncio.</li>';
    if(pertoDoFim||mudouCanal)chat.scrollTop=chat.scrollHeight;
  }
  const dados=$('[data-mesa-dados]');
  if(dados)dados.innerHTML=eventosMesa.filter(e=>e.tipo==='dado'&&e.luta===AR?.id).slice(-30).reverse().map(e=>
    `<li><b>${esc(e.autor)}</b> · ${esc(formatoDadoMesa(e))}</li>`).join('')||'<li>Nenhuma rolagem nesta luta.</li>';
}
function abreHistoricoMesa(){
  if(!ehMestre())return;
  modal('<h2>Rolagens da arena</h2><ol class="mesaDados" data-mesa-dados></ol><button class="bt" data-fecha>Fechar</button>');
  pintaFeedMesa();agendaFeedMesa();puxaFeedMesa();
}
let mestreNoMapa;
function atualizaPainelMesa(){
  const ativa=!!AR;
  const entrada=document.querySelector('#titulo [data-ir="arena"]');if(entrada)entrada.hidden=!ativa&&!ehMestre();
  const antes=painelMesaAt;
  painelMesaAt=ativa&&painelMesaPedido==='arena'?'arena':'mapa';
  const mostraArena=painelMesaAt==='arena';
  $('#arena').classList.toggle('emBatalha',mostraArena);$('#nomeCampo').textContent=mostraArena?'Arena':'Mapa da campanha';
  $('#arenaPrincipal').hidden=!mostraArena;
  $('#entrarBatalha').hidden=!ativa;
  $('#arCombCalc').hidden=!mostraArena;
  $('#arNova').hidden=ativa||!arenaPronta||!ehMestre();
  for(const b of $$('[data-mesa-painel]')){
    if(b.dataset.mesaPainel==='arena')b.hidden=!ativa;
    b.setAttribute('aria-pressed',String(b.dataset.mesaPainel===painelMesaAt));
  }
  const hash='#'+painelMesaAt;
  if(atual==='arena'&&!ativa&&arenaPronta){ir('mapa',true);return}
  if(atual==='arena'&&location.hash!==hash)history.replaceState(null,'',hash);
  if(atual==='mapa'&&!mostraArena&&(antes!=='mapa'||!$('#mpImg')||mestreNoMapa!==ehMestre())){mestreNoMapa=ehMestre();rMapa();}
  if(mostraArena)montaChatMesa();
  atualizaVisibilidadeChat();
}
function mostraPainelMesa(painel){
  painelMesaPedido=painel==='mapa'?'mapa':'arena';
  atualizaPainelMesa();
  if(painelMesaAt==='arena')puxaFeedMesa();
}
function atualizaVisibilidadeChat(){
  const botao=$('[data-mesa-chat]');
  const disponivel=!!AR&&painelMesaAt==='arena';
  const aberto=disponivel&&chatMesaVisivel;
  botao.hidden=!disponivel;
  botao.setAttribute('aria-expanded',String(aberto));
  botao.textContent=aberto?'Ocultar chat':'Mostrar chat';
  $('#mesaChatLateral').hidden=!aberto;
  $('.mesaConjunto').classList.toggle('comChat',aberto);
}
function mudaVisibilidadeChat(visivel){
  chatMesaVisivel=visivel;
  try{localStorage.setItem(PREFERENCIA_CHAT,JSON.stringify(visivel))}catch{}
  atualizaVisibilidadeChat();
}
function abreChatMesa(canal=chatMesaAt){
  chatMesaAt=canal;
  if(!AR)return toast('Publicado em Avisos. A mensagem aparece quando a arena abrir.');
  const mostra=()=>{
    mostraPainelMesa('arena');
    rArena();
    mudaVisibilidadeChat(true);
    atualizaControlesChat();
    pintaFeedMesa();
    $('#mesaChatTitulo')?.focus();
  };
  if(atual!=='arena'){ir('arena',true);setTimeout(mostra,0)}
  else mostra();
}
function atualizaControlesChat(){
  const form=$('#mesaChatLateral form');
  if(!form)return;
  const b=$('[type=submit]',form);
  const loginBt=$('[data-login-chat]',form);
  const entrar=!ehMestre()&&!EU();
  const restrito=chatMesaAt==='avisos'&&!ehMestre();
  $('#mesaChatOrientacao').textContent=restrito?'Somente o mestre publica avisos.':'';
  form.elements.texto.disabled=restrito;
  b.disabled=restrito||form.dataset.enviando==='sim';
  loginBt.hidden=!entrar;
  for(const btn of $$('[data-canal-mesa]'))
    btn.setAttribute('aria-pressed',String(btn.dataset.canalMesa===chatMesaAt));
}
function montaChatMesa(){
  const lateral=$('#mesaChatLateral');
  if($('form',lateral))return;
  lateral.innerHTML=`<h2 id="mesaChatTitulo" tabindex="-1">Chat da mesa</h2>
    <div class="mesaCanais" role="group" aria-label="Canais do chat">${CHAT_MESA.map(([id,nome])=>
      `<button class="bt mini" type="button" data-canal-mesa="${id}">${nome}</button>`).join('')}</div>
    <ul class="mesaMensagens" data-mesa-mensagens aria-live="polite"></ul>
    <form class="mesaEnvia"><p class="trv" id="mesaChatOrientacao"></p>
      <label>Mensagem<textarea name="texto" maxlength="800" rows="2" required></textarea></label>
      <p class="trv" data-feed-aviso role="status"></p><div><button class="bt pri" type="submit">Enviar</button>
      <button class="bt" data-login-chat type="button">Entrar</button></div></form>`;
  const form=$('form',lateral),aviso=$('[data-feed-aviso]',form);
  $('[data-login-chat]',form).onclick=login;
  for(const b of $$('[data-canal-mesa]',lateral))b.onclick=()=>{
    chatMesaAt=b.dataset.canalMesa;
    atualizaControlesChat();pintaFeedMesa();puxaFeedMesa();
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    if(form.dataset.enviando==='sim'||chatMesaAt==='avisos'&&!ehMestre())return;
    const campo=form.elements.texto, texto=campo.value.trim();
    if(!texto)return;
    if(!ehMestre()&&!EU())return login();
    form.dataset.enviando='sim';atualizaControlesChat();
    try{await enviaFeedMesa('chat',{texto,canal:chatMesaAt});if(campo.value.trim()===texto)campo.value='';aviso.textContent=''}
    catch(err){aviso.textContent=err.message}
    finally{delete form.dataset.enviando;atualizaControlesChat();campo.focus()}
  };
  atualizaControlesChat();pintaFeedMesa();
}
function compartilharNotaMesa(p){
  if(!ehMestre())return;
  const m=modal(`<h2>Enviar ao chat da mesa</h2><form class="mesaEnvia"><label>Título<input name="nome" required maxlength="120" value="${esc(p.nome)}"></label>
    <label>Trecho para os jogadores<textarea rows="6" name="texto" required maxlength="3000">${esc(p.visibilidade==='mestre'?'':String(p.texto||'').slice(0,3000))}</textarea></label>
    <p class="trv" role="status"></p><div><button type="submit" class="bt pri">Publicar no chat</button><button class="bt" type="button" data-fecha>Cancelar</button></div></form>`);
  const f=$('form',m),b=$('[type="submit"]',f);
  f.onsubmit=async e=>{
    e.preventDefault();if(b.disabled||!ehMestre())return;
    b.disabled=true;
    try{
      await enviaFeedMesa('nota',{nome:f.elements.nome.value,texto:f.elements.texto.value});
      m.remove();abreChatMesa('avisos');
    }catch(err){$('[role=status]',f).textContent=err.message;b.disabled=false}
  };
}
document.addEventListener('click',e=>{
  const botao=e.target.closest('[data-mesa-chat]');
  if(botao&&AR&&painelMesaAt==='arena'){
    mudaVisibilidadeChat(!chatMesaVisivel);
    if(chatMesaVisivel)puxaFeedMesa();
  }
  const painel=e.target.closest('[data-mesa-painel]');
  if(painel){mostraPainelMesa(painel.dataset.mesaPainel);rArena();}
  if(e.target.closest('[data-mesa-hist]'))abreHistoricoMesa();
});

// No título basta consultar a revisão da luta, sem iniciar o editor da arena.
let revisaoMenuArena=-1, consultaMenuArena=false;
async function sincronizaEntradaArena(){
  if(atual==='arena'||document.hidden||consultaMenuArena)return;
  const entrada=$('#titulo [data-ir="arena"]');
  if(ehMestre()&&AR){entrada.hidden=false;return}
  if(window.__loreDemo||location.protocol==='file:'){entrada.hidden=!(AR||pega(ARENA_KEY,null));return}
  consultaMenuArena=true;
  try{
    const resposta=await fetch('/api/arena?rev='+revisaoMenuArena,{cache:'no-store',headers:arqHeaders(arqToken())});
    if(!resposta.ok)return;
    const v=await resposta.json();
    if(!v.igual){
      const luta=JSON.parse(v.s||'null'),eu=EU();
      entrada.hidden=!luta;
      const liberado=luta?.comb?.some(c=>eu&&c.dono===eu.id&&luta.lib?.includes(c.id));
      let aviso=$('#conviteArena');
      if(!ehMestre()&&liberado&&!aviso){aviso=document.createElement('button');aviso.id='conviteArena';aviso.className='bt pri';aviso.textContent='Luta aberta · Entrar na arena';aviso.onclick=()=>{aviso.remove();ir('arena')};document.body.append(aviso)}
      else if(!liberado)aviso?.remove();
      revisaoMenuArena=v.rev;
    }
  }catch{}finally{consultaMenuArena=false}
}
setTimeout(sincronizaEntradaArena,0);setInterval(sincronizaEntradaArena,4500);

function abreMapaCampanha(){
  $('#arNova').hidden=!ehMestre()||!!AR;
  $('#entrarBatalha').hidden=!AR;
  if(!nuvemPronta)nuvemPronta=NUVEM.init();
  nuvemPronta.then(()=>{arenaPronta=true;if(atual==='mapa'){$('#arNova').hidden=!ehMestre()||!!AR;$('#entrarBatalha').hidden=!AR}});
}
