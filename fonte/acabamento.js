/* Acabamento: música própria por tela e por vila (MP3 do aparelho, guardado no IndexedDB). */
const SONS_SLOTS=[['titulo','Tela de título'],['menu','Menu, fichas e guias'],['arena','Arena'],['mapa','Mapa da campanha'],['jornal','Jornal e redes'],['criacao','Criar ninja'],
  ['vila:Konoha','Ficha de Konoha'],['vila:Suna','Ficha de Suna'],['vila:Kiri','Ficha de Kiri'],['vila:Kumo','Ficha de Kumo'],['vila:Iwa','Ficha de Iwa']];
const SONS={url:{},info:{}};
const sonsDB=()=>new Promise((ok,erro)=>{try{const r=indexedDB.open('konfusao-sons',1);r.onupgradeneeded=()=>r.result.createObjectStore('sons');r.onsuccess=()=>ok(r.result);r.onerror=()=>erro(r.error)}catch(e){erro(e)}});
async function sonsOp(modo,k,v){const db=await sonsDB();return new Promise((ok,erro)=>{const t=db.transaction('sons',modo==='get'||modo==='all'?'readonly':'readwrite'),s=t.objectStore('sons');
  const r=modo==='get'?s.get(k):modo==='put'?s.put(v,k):modo==='del'?s.delete(k):s.getAllKeys();r.onsuccess=()=>ok(r.result);r.onerror=()=>erro(r.error)})}
async function sonsCarrega(){try{for(const k of await sonsOp('all')){const b=await sonsOp('get',k);if(b){SONS.url[k]=URL.createObjectURL(b.blob||b);SONS.info[k]={n:b.n||'arquivo',t:b.blob?.size||b.size||0}}}}catch(e){}}
sonsCarrega();
/* qual faixa própria vale pra tela que está abrindo */
function slotDaTela(nome){
  if(nome==='ficha'||nome==='fichas'){const f=fichas.find(x=>x.id===fAtual);if(nome==='ficha'&&f&&SONS.url['vila:'+f.vila])return 'vila:'+f.vila;return 'menu'}
  if(nome==='novo')return 'criacao';if(nome==='rede')return 'jornal';
  return ['titulo','arena','mapa','jornal'].includes(nome)?nome:'menu';
}
let __indo='';
{const irO=ir;ir=function(nome){__indo=nome;return irO.apply(this,arguments)}}
{const trO=trilha;trilha=function(nome){const s=__indo&&slotDaTela(__indo);
  if(s&&SONS.url[s]&&nome!=='wind'){const k='u:'+s;MUS[k]=SONS.url[s];return trO(k)}return trO(nome)}}
const telaSons=document.createElement('div');telaSons.className='bloco somSec';
function desenhaSons(){
  telaSons.innerHTML=`<h2>Música</h2><p class="trv">Suba um MP3 pra tocar no lugar da trilha daquela tela. Fica só neste aparelho; cada player escolhe a sua. Até 15 MB por faixa.</p>
  <div class="somLista">${SONS_SLOTS.map(([k,n])=>{const i=SONS.info[k];return `<div class="somLin"><b>${esc(n)}</b><span class="trv">${i?esc(i.n)+' · '+(i.t/1048576).toFixed(1).replace('.',',')+' MB':'trilha do site'}</span>
    <span class="somAc"><label class="bt mini">${i?'Trocar':'Subir MP3'}<input type="file" accept="audio/*" data-som="${esc(k)}" hidden></label>${i?`<button type="button" class="bt mini" data-somt="${esc(k)}">▶ Testar</button><button type="button" class="bt mini" data-somx="${esc(k)}" aria-label="Voltar pra trilha do site">✕</button>`:''}</span></div>`}).join('')}</div>`;
}
let somTeste=null;
telaSons.addEventListener('change',async e=>{const i=e.target.closest('[data-som]');if(!i)return;const fl=i.files[0];if(!fl)return;
  if(fl.size>15*1048576)return toast('Arquivo grande demais (até 15 MB).');
  try{await sonsOp('put',i.dataset.som,{blob:fl,n:fl.name.slice(0,60)});if(SONS.url[i.dataset.som])URL.revokeObjectURL(SONS.url[i.dataset.som]);SONS.url[i.dataset.som]=URL.createObjectURL(fl);SONS.info[i.dataset.som]={n:fl.name,t:fl.size};delete fx['u:'+i.dataset.som];toast('Música salva neste aparelho');desenhaSons()}
  catch(err){toast('Não deu pra guardar a música neste navegador.')}});
telaSons.addEventListener('click',async e=>{const t=e.target.closest('[data-somt]'),x=e.target.closest('[data-somx]');
  if(t){if(somTeste){somTeste.pause();somTeste=null;t.textContent='▶ Testar';return}somTeste=new Audio(SONS.url[t.dataset.somt]);somTeste.volume=.6;somTeste.play().catch(()=>{});t.textContent='■ Parar';somTeste.onended=()=>{somTeste=null;desenhaSons()}}
  if(x){const k=x.dataset.somx;await sonsOp('del',k).catch(()=>{});if(SONS.url[k])URL.revokeObjectURL(SONS.url[k]);delete SONS.url[k];delete SONS.info[k];delete fx['u:'+k];toast('Voltou pra trilha do site');desenhaSons()}});
setTimeout(()=>{desenhaSons();const ap=document.querySelector('#cfEspaco');if(ap)ap.before(telaSons)},800);
