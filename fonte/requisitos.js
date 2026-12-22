/* ---------- Requisitos secretos: o player vê "???", o mestre vê o texto e marca quando a ficha cumpre ----------
   Linhagem: nós com marco (Sharingan, Mangekyō, Portões, Sábio, Bijū…). Jutsus: técnicas lendárias que só se ensinam com requisito. */
const LH_REQ={
  tomoe1:'Perigo de morte ou emoção forte protegendo alguém.',
  tomoe2:'Uma luta de vida ou morte contra alguém mais forte.',
  tomoe3:'Perda, rival à altura ou combate decisivo.',
  mangekyo:'Trauma profundo: perder alguém muito próximo.',
  susanoo:'Mangekyō desperto nos dois olhos.',
  sangue1:'Despertar em combate, com sangue derramado.',
  mokuryu:'Domínio do Mokuton provado em batalha.',
  olho:'Evento de história decidido pelo mestre.',
  portao1:'Treino com um mestre dos Oito Portões.',
  portao8:'Sacrifício aceito pelo mestre da mesa.',
  senjutsu:'Treino no local sagrado (sapos, cobras ou lesmas).',
  manto:'Ter uma bijū selada no corpo.',
  controle:'Acordo com a bijū (laço alto).'};
const JT_REQ={
  'Rasengan':'Aprender com Jiraiya ou com quem domina a técnica.',
  'Chidori':'Sharingan ou velocidade extrema, ensinado por quem domina.',
  'Raikiri':'Dominar o Chidori.',
  'Kage Bunshin no Jutsu':'Acesso ao Pergaminho Proibido ou um mestre que ensine.',
  'Tajū Kage Bunshin no Jutsu':'Pergaminho Proibido e reserva de chakra enorme.',
  'Hiraishin no Jutsu':'Fórmula do Quarto Hokage.',
  'Edo Tensei':'Pergaminho de Tobirama ou de Orochimaru.',
  'Shiki Fūjin':'Ritual do clã Uzumaki. Custa a vida.',
  'Kuchiyose no Jutsu':'Contrato assinado com uma espécie.',
  'Kirigakure no Jutsu':'Treino com um espadachim da Névoa.',
  'Rasenshuriken':'Rasengan dominado e natureza Vento.'};
/* o player lê a versão sem segredo do clã, da etapa e da técnica; o mestre lê tudo (fonte/clas-regras.js) */
const claVisto=c=>ehMestre()?c:claPublico(c);
const lhVisto=(f,id)=>ehMestre()||lhAberto(f,id);
const lhNome=(f,id)=>lhVisto(f,id)?nosLinhagem.get(id)?.n[1]||id:'???';
const lhTrilhaNome=(f,t)=>ehMestre()||lhAberto(f,'mangekyo')?t.nome:t.nome.replace(/ e Mangekyō$/,'');
const jtSegredo=(f,n)=>!ehMestre()&&jutsuSegredo(f,n);
const reqTxt=(f,id)=>(f?.reqTxt||{})[id]||LH_REQ[id]||'';
/* o que o player lê */
const reqVisivel=(f,id,marco)=>ehMestre()?`${marco}: ${reqTxt(f,id)||'sem descrição'}`:(marcosLinhagemValidos(f).includes(id)?marco:'??? · requisito secreto');
function jtReq(n){return JT_REQ[n]||JT_REQ[(typeof nomeJutsu==='function'?nomeJutsu(n):n)]||''}
const jtCumpriu=(f,n)=>(f?.jutLib||[]).includes(n);
/* bloco no Jutsus: técnicas lendárias que a ficha pode buscar */
function jtReqBloco(f){
  const L=Object.keys(JT_REQ).filter(n=>typeof jtInfo!=='function'||jtInfo(n));
  if(!L.length)return '';
  return `<details class="bloco jtReq"><summary>Técnicas com requisito secreto</summary><p class="trv">${ehMestre()?'Marque quando a ficha cumprir. Só depois dá pra ensinar sem aviso.':'O mestre sabe o que falta. Descubra jogando.'}</p>
    <ul>${L.map(n=>{const ok=jtCumpriu(f,n);return `<li class="${ok?'ok':''}"><b>${ok||ehMestre()?esc(n):'Técnica selada'}</b><span>${ok?'✓ requisito cumprido':ehMestre()?esc(jtReq(n)):'???'}</span>${ehMestre()?`<button type="button" class="bt mini" data-jreq="${esc(n)}">${ok?'Desmarcar':'Cumpriu'}</button>`:''}</li>`}).join('')}</ul></details>`;
}
function ligaJtReq(f,re){
  $$('[data-jreq]').forEach(b=>b.onclick=()=>{if(!ehMestre())return;const n=b.dataset.jreq;f.jutLib=f.jutLib||[];
    if(f.jutLib.includes(n))f.jutLib=f.jutLib.filter(x=>x!==n);else{f.jutLib.push(n);ganho(f,'requisito',n,'Mestre marcou requisito cumprido')}
    salvar();re()});
}
/* mestre: no detalhe do nó, marcar/desmarcar e trocar o texto do requisito só pra esta ficha */
function reqMestreHTML(f,id,marco){
  if(!ehMestre()||!marco)return '';
  const ok=marcosLinhagemValidos(f).includes(id);
  return `<div class="reqM"><small>Requisito secreto (o player vê ???)</small><input data-reqtxt="${id}" value="${esc(reqTxt(f,id))}" maxlength="140" aria-label="Texto do requisito">
    <button type="button" class="bt mini${ok?'':' pri'}" data-reqmarca="${id}">${ok?'Desmarcar':'Cumpriu: liberar'}</button></div>`;
}
function ligaReqMestre(f,raiz,re){
  if(!ehMestre())return;
  raiz.querySelectorAll('[data-reqtxt]').forEach(i=>i.onchange=()=>{f.reqTxt={...(f.reqTxt||{}),[i.dataset.reqtxt]:i.value.trim().slice(0,140)};salvar()});
  raiz.querySelectorAll('[data-reqmarca]').forEach(b=>b.onclick=()=>{const id=b.dataset.reqmarca,M=new Set(f.marcosLinhagem||[]);
    if(M.has(id))M.delete(id);else{M.add(id);ganho(f,'marco',nosLinhagem.get(id)?.n[1]||id,'Mestre marcou requisito cumprido')}
    f.marcosLinhagem=[...M];salvar();re()});
}
