/* ---------- arena viva: tremida no crítico, letreiro do jutsu e aviso de "sua vez" (o número de dano já existe em extra5.js) ---------- */
const FX={luta:null,logEm:0,ultEm:0};
function arenaFx(){
  if(!AR||atual!=='arena')return;
  const anima=comEfeitos()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const novaLuta=FX.luta!==AR.id;
  const ultimoLog=(AR.log||[]).at(-1)?.em||0;
  if(novaLuta){FX.luta=AR.id;FX.logEm=ultimoLog;FX.ultEm=AR.ult?.em||0;return}
  const novos=(AR.log||[]).filter(l=>l.em>FX.logEm);FX.logEm=ultimoLog;
  if(anima&&novos.some(l=>/CRÍTICO/.test(l.t))){const h=$('.arMesa')||$('#arena');if(h){h.classList.remove('fxTreme');void h.offsetWidth;h.classList.add('fxTreme');setTimeout(()=>h.classList.remove('fxTreme'),500)}}
  const u=AR.ult;
  if(u&&u.em>FX.ultEm){FX.ultEm=u.em;if(anima&&['jutsu','genjutsu'].includes(u.tipo)&&u.nome)fxLetreiro(u.autor,u.nome,u.tipo)}
}
function fxLetreiro(autor,nome,tipo){
  $$('.fxJutsu').forEach(x=>x.remove());
  const el=document.createElement('div');el.className='fxJutsu'+(tipo==='genjutsu'?' gen':'');el.setAttribute('aria-hidden','true');
  el.innerHTML=`<small>${esc(autor)}</small><b>${esc(nome)}</b>`;
  document.body.append(el);setTimeout(()=>el.remove(),1500);
}
function fxSuaVez(c,anima){
  $$('.fxVez').forEach(x=>x.remove());
  const el=document.createElement('div');el.className='fxVez'+(anima?'':' quieto');el.setAttribute('role','status');
  el.innerHTML=`<span>${aparViva(c)?`<img src="${esc(aparViva(c))}" alt="">`:`<b>${esc(c.kanji||'忍')}</b>`}</span><div><small>${esc(c.nome)}</small><strong>SUA VEZ</strong></div>`;
  document.body.append(el);setTimeout(()=>el.remove(),anima?1900:2600);
  try{navigator.vibrate?.(120)}catch(e){}
}
/* marca a última técnica que deu certo, pro letreiro (só quando a ação passou) */
{const agirOrig=MOTOR.agir;MOTOR.agir=(A,acao)=>{const r=agirOrig(A,acao);if(r&&r.ok){const a=MOTOR.achar(A,acao.autor);A.ult={tipo:acao.tipo,nome:acao.nomeTec||'',autor:a?.nome||'',em:Date.now()}}return r}}
