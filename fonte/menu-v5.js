/* Menu principal v5: limpo como Sekiro, com a energia do Persona.
   Três opções grandes (Continuar, Novo ninja, Campanha), Conta e Configurações pequenas embaixo,
   o último ninja de corpo inteiro em tinta à direita, e o quadro de avisos virou um sino (aqui e em todas as telas). */
{
  const T=$('#titulo');
  if(T){
    T.classList.add('v5');
    /* figura do ninja à direita */
    const fig=document.createElement('button');fig.type='button';fig.className='t5Ninja';fig.id='t5Ninja';fig.hidden=true;
    $('.tMolde',T).append(fig);
    /* sino no topo do título */
    const sino=document.createElement('button');sino.type='button';sino.className='t5Sino sinoBt';sino.setAttribute('aria-label','Quadro de avisos');
    sino.innerHTML='<i aria-hidden="true">告</i><span>Avisos</span><b class="sinoN" hidden></b>';
    $('.tTopo',T).append(sino);sino.onclick=e=>{e.stopPropagation();abreQuadro()};
    /* Conta e Configurações viram uma linha pequena embaixo */
    const nav=$('.menu',T),sec=document.createElement('div');sec.className='t5Sec';
    nav.querySelectorAll(':scope>[data-ir="conta"],:scope>[data-ir="config"]').forEach(b=>sec.append(b));
    nav.after(sec);
    /* ordem de entrada pra animação */
    nav.querySelectorAll(':scope>.mItem,:scope>.menuExtra').forEach((b,i)=>b.style.setProperty('--n',i));
  }
}
/* o sino de todas as telas (fora do título) */
const sinoGlobal=(()=>{const b=document.createElement('button');b.type='button';b.id='sinoAvisos';b.className='sinoBt sinoFixo';b.setAttribute('aria-label','Quadro de avisos');
  b.innerHTML='<i aria-hidden="true">告</i><b class="sinoN" hidden></b>';b.onclick=()=>abreQuadro();document.body.append(b);return b})();
function atualizaSinos(){
  let A=[];try{A=avisosDoQuadro()}catch(e){}
  const n=A.filter(a=>a.em>(cfg.quadroVisto||0)&&!a.fixo).length;
  $$('.sinoN').forEach(x=>{x.hidden=!n;x.textContent=n>9?'9+':String(n)});
  $$('.sinoBt').forEach(x=>{x.classList.toggle('novo',!!n);x.setAttribute('aria-label',n?`Quadro de avisos: ${n} novo${n>1?'s':''}`:'Quadro de avisos')});
  const vis=[...document.querySelectorAll('.cena')].find(c=>!c.hidden)?.id||atual;sinoGlobal.hidden=!vis||vis==='titulo'||vis==='boot';
  /* jornal novo: selo na Campanha e no item Jornal */
  const eds=(JORNAL?.edicoes||[]).filter(e=>jorSaiu(e)).sort((a,b)=>b.num-a.num),ult=eds[0]?.num||0,jn=ult>(Number(cfg.jornalVisto)||0);
  $$('#titulo .menuExtra>summary,#titulo [data-ir="jornal"]').forEach(x=>x.classList.toggle('t5Novo',jn));
}
/* o quadro antigo do início sai; o sino toma o lugar */
rQuadroInicio=function(){$('#tQuadro')?.remove();atualizaSinos()};
{const aq=abreQuadro;abreQuadro=function(){const r=aq.apply(this,arguments);atualizaSinos();return r}}
{const rj=rJornal;rJornal=function(){const r=rj.apply(this,arguments);const eds=(JORNAL?.edicoes||[]).filter(e=>jorSaiu(e));const n=Math.max(0,...eds.map(e=>e.num));if(n>(Number(cfg.jornalVisto)||0)){cfg.jornalVisto=n;salvaCfg()}return r}}
{const irS=ir;ir=function(nome){const r=irS.apply(this,arguments);setTimeout(atualizaSinos,60);setTimeout(atualizaSinos,900);return r}}
/* figura do último ninja */
{const rt=rTituloExtra;rTituloExtra=function(){const r=rt.apply(this,arguments);
  const fig=$('#t5Ninja');if(fig){const f=[...fichas].filter(x=>!x.teste).sort((a,b)=>(b.em||0)-(a.em||0))[0];
    if(!f)fig.hidden=true;else{const e=est(f),c=CLA(f.cla),vp=vilaInfoF(f.vila);fig.hidden=false;fig.style.setProperty('--c',e.cor||'var(--ora)');
      fig.innerHTML=`<span class="t5Fig">${f.ret?`<img src="${esc(f.ret)}" alt="">`:`<b aria-hidden="true">${esc(e.kanji||'忍')}</b>`}</span>${vp?`<i class="t5Vk" aria-hidden="true">${esc(vp.vk)}</i>`:''}
        <span class="t5Cap"><small>Último ninja</small><b>${esc(f.nome||'Sem nome')}</b><span>${esc(c?.n||'')} · Nv ${Number(f.nivel)||1}</span><em>Abrir ficha →</em></span>`;
      fig.onclick=e2=>{e2.stopPropagation();fAtual=f.id;aba='status';desenrolar=true;abrindo=true;ir('ficha',false,'entra')}}}
  atualizaSinos();return r}}
setInterval(atualizaSinos,60000);
{let t=0;const mo=new MutationObserver(()=>{clearTimeout(t);t=setTimeout(atualizaSinos,80)});document.querySelectorAll('.cena').forEach(c=>mo.observe(c,{attributes:true,attributeFilter:['hidden']}))}
