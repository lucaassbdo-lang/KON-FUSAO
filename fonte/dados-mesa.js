/* Dados da arena: escolher se o d20 sai do site ou do Discord, rolar na hora, pôr bônus rápido.
   A escolha fica na luta (AR.dadoOrigem) pra mesa inteira saber de onde veio o dado. */
function dadoOrigem(){return (AR&&AR.dadoOrigem)||cfg.dadoOrigem||'site'}
function poeOrigem(o){cfg.dadoOrigem=o;salvaCfg();if(AR){AR.dadoOrigem=o;try{salvaAR()}catch(e){}}rArena()}
const D20_MINI='<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,3 93,27 93,73 50,97 7,73 7,27"/><polygon points="50,18 79,66 21,66" fill="#0003"/></svg>';
function rolaNoCampo(inp,bt){
  const anima=comEfeitos()&&!matchMedia('(prefers-reduced-motion: reduce)').matches,v=1+Math.floor(Math.random()*20);
  const fim=()=>{inp.value=v;bt.classList.remove('gira');try{sfx('dado')}catch(e){}inp.dispatchEvent(new Event('change'))};
  if(!anima)return fim();
  bt.classList.add('gira');let n=0;const tm=setInterval(()=>{inp.value=1+Math.floor(Math.random()*20);if(++n>7){clearInterval(tm);fim()}},55);
}
function faltaDadoDC(){
  if(dadoOrigem()!=='dc'||!AR)return '';const A=arAcao;
  if(!document.getElementById('aDado'))return '';
  if(!(+A.dAtk))return 'o d20 do ataque';
  const sem=A.alvos.map(id=>MOTOR.achar(AR,id)).filter(a=>a&&(A.def[a.id]?.tipo||'nenhuma')!=='nenhuma'&&!(+A.def[a.id]?.d));
  return sem.length?'o d20 da defesa de '+sem.map(a=>a.nome).join(', '):'';
}
function enfeitaDados(){
  const dado=document.getElementById('aDado');if(!dado||dado.dataset.dz)return;dado.dataset.dz=1;
  const dc=dadoOrigem()==='dc',campos=dado.closest('.campos'),extra=document.getElementById('aExtra');
  /* origem */
  const orig=document.createElement('div');orig.className='dzOrig';orig.setAttribute('role','group');orig.setAttribute('aria-label','De onde sai o dado');
  orig.innerHTML=`<span>Dados</span><button type="button" data-dzo="site" class="${dc?'':'on'}" aria-pressed="${!dc}">賽 Pelo site</button><button type="button" data-dzo="dc" class="${dc?'on':''}" aria-pressed="${dc}">Pelo Discord</button>
    <small>${dc?'Rola no Discord e digita aqui o que saiu. O bônus o site soma.':'Toca no dado pra rolar agora, digita um valor ou deixa vazio que rola ao resolver.'}</small>`;
  campos.before(orig);
  orig.querySelectorAll('[data-dzo]').forEach(b=>b.onclick=()=>poeOrigem(b.dataset.dzo));
  /* d20 do ataque */
  const lab=document.querySelector('label[for="aDado"]');if(lab)lab.textContent=dc?'d20 do ataque (Discord)':'d20 do ataque';
  dado.placeholder=dc?'o que saiu':'auto';
  const linha=document.createElement('div');linha.className='dzCampo';dado.before(linha);linha.append(dado);
  if(!dc){const bt=document.createElement('button');bt.type='button';bt.className='dzRola';bt.title='Rolar o d20 agora';bt.setAttribute('aria-label','Rolar o d20 do ataque');bt.innerHTML=D20_MINI;bt.onclick=()=>rolaNoCampo(dado,bt);linha.append(bt)}
  else{const t=document.createElement('span');t.className='dzTag';t.textContent='DC';linha.append(t)}
  /* bônus rápido */
  if(extra){const ch=document.createElement('div');ch.className='dzChips';ch.setAttribute('aria-label','Bônus rápido');
    ch.innerHTML=[-2,-1,1,2,3].map(n=>`<button type="button" data-dzb="${n}">${n>0?'+':'−'}${Math.abs(n)}</button>`).join('')+`<button type="button" data-dzb="0" title="Zerar bônus">0</button>`;
    extra.after(ch);ch.querySelectorAll('[data-dzb]').forEach(b=>b.onclick=()=>{const n=+b.dataset.dzb;extra.value=n?(+extra.value||0)+n:0;extra.dispatchEvent(new Event('change'))})}
  /* dados das defesas */
  document.querySelectorAll('[data-dd]').forEach(inp=>{
    inp.placeholder=dc?'d20 DC':'d20 auto';
    if(!dc){const bt=document.createElement('button');bt.type='button';bt.className='dzRola mini';bt.title='Rolar a defesa agora';bt.setAttribute('aria-label','Rolar o d20 da defesa');bt.innerHTML=D20_MINI;bt.onclick=()=>rolaNoCampo(inp,bt);inp.after(bt)}
  });
  /* no Discord, não resolve sem os dados */
  const vai=document.getElementById('aVai'),falta=faltaDadoDC();
  if(vai&&falta){vai.disabled=true;const p=document.createElement('p');p.className='dzFalta';p.textContent='Falta '+falta+' que saiu no Discord.';vai.before(p)}
}
{const rA=rArena;rArena=function(){const r=rA.apply(this,arguments);try{enfeitaDados()}catch(e){console.error(e)}return r}}
/* a rolagem que a mesa vê leva de onde veio o dado */
{const ag=MOTOR.agir;MOTOR.agir=function(A){const t=A&&A.rolagem&&A.rolagem.t,r=ag.apply(this,arguments);try{if(A===AR&&A.rolagem&&A.rolagem.t!==t)A.rolagem.origem=dadoOrigem()}catch(e){}return r}}
/* mesma coisa na bandeja do turno (Atacar/Jutsu → alvo → "Qual o d20?") */
function guiaOrigemHTML(){const dc=dadoOrigem()==='dc';return `<div class="dzOrig dzGuia" role="group" aria-label="De onde sai o dado"><button type="button" data-dzo="site" class="${dc?'':'on'}" aria-pressed="${!dc}">賽 Site</button><button type="button" data-dzo="dc" class="${dc?'on':''}" aria-pressed="${dc}">Discord</button></div>`}
function guiaChipsHTML(){return `<div class="dzChips" aria-label="Bônus rápido">${[-2,-1,1,2,3].map(n=>`<button type="button" data-dzb="${n}">${n>0?'+':'−'}${Math.abs(n)}</button>`).join('')}<button type="button" data-dzb="0" title="Zerar bônus">0</button></div>`}
function ligaGuiaDados(form,refaz,conta){
  form.querySelectorAll('[data-dzo]').forEach(b=>b.onclick=()=>{const d=form.elements.d.value,bx=form.elements.bx?.value;cfg.dadoOrigem=b.dataset.dzo;salvaCfg();if(AR){AR.dadoOrigem=b.dataset.dzo;try{salvaAR()}catch(e){}}
    refaz();const f=document.querySelector('#guiaTurno form, .bandeja form')||form;if(f.elements?.d&&d)f.elements.d.value=d;if(f.elements?.bx&&bx)f.elements.bx.value=bx;f.oninput?.()});
  const bx=form.elements.bx;form.querySelectorAll('[data-dzb]').forEach(b=>b.onclick=()=>{const n=+b.dataset.dzb;bx.value=n?(+bx.value||0)+n:0;conta()});
}
