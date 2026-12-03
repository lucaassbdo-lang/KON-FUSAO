/* ---------- MENU v4: tela de abertura (boot) e destaques do título ---------- */
function rTituloExtra(){
  const eds=(typeof JORNAL!=='undefined'&&JORNAL?.edicoes||[]).filter(e=>e.pub&&!(Number(e.sai)>Date.now())).sort((a,b)=>b.num-a.num);
  const ed=eds[0],m=ed&&((ed.materias||[]).find(x=>x.dest)||ed.materias?.[0]);
  const tm=$('#tjManchete'),tl=$('#tjLinha'),te=$('#tjEd');
  if(tm){tm.textContent=m?m.tit:'A banca está vazia';tl.textContent=m?(m.sub||(m.txt||'').split('\n')[0]).slice(0,110):'O jornal sai quando o mestre publicar.';te.textContent=ed?'Nº '+ed.num+' · '+ed.data:''}
  {const mc=$('#mConta');if(mc)mc.textContent=EU()?.apelido||'entrar'}
  const u=$('#tUltimo');if(!u)return;
  const f=[...fichas].filter(x=>!x.teste).sort((a,b)=>(b.em||0)-(a.em||0))[0];
  if(!f){u.hidden=true;return}
  const e=est(f),c=CLA(f.cla),cl=CLSF(f.cls);
  u.hidden=false;u.style.setProperty('--c',e.cor||'#ff6a13');
  u.innerHTML=`<span class="tuRet">${f.ret?`<img src="${esc(f.ret)}" alt="">`:`<b>${esc(e.kanji||'忍')}</b>`}</span><span class="tuTx"><small>ÚLTIMO NINJA</small><b>${esc(f.nome||'Sem nome')}</b><span>${esc(c?.n||'')}${cl?' · '+esc(cl.n):''} · Nv ${Number(f.nivel)||1}</span></span><span class="tuSeta" aria-hidden="true">→</span>`;
  u.onclick=e2=>{e2.stopPropagation();e2.preventDefault();fAtual=f.id;aba='status';desenrolar=true;abrindo=true;ir('ficha',false,'entra')};
}
{
  const h=$('#tHora');
  const tic=()=>{if(!h)return;const d=new Date();h.textContent=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})};
  tic();setInterval(tic,20000);
}
/* boot: o selo carimba, o log roda e a cortina abre pro título */
function bootAbre(depois){
  const B=$('#boot');if(!B){depois();return}
  const curto=!comEfeitos()||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eds=(typeof JORNAL!=='undefined'&&JORNAL?.edicoes||[]).filter(e=>e.pub);
  const linhas=[['selo','SELO//SINAL v4'],['fichas',`${fichas.filter(f=>!f.teste).length} ninja(s) no registro`],['mapa','mapa do mundo pintado'],['jornal',eds.length?`A Folha · edição nº ${Math.max(...eds.map(e=>e.num))}`:'A Folha · banca vazia'],['mesa',ehMestre()?'porta do mestre aberta':'mesa pronta']];
  const L=$('#btLog'),bar=$('#btBarra');L.innerHTML='';bar.style.width='0%';
  B.hidden=false;B.classList.remove('sai','vai');void B.offsetWidth;B.classList.add('vai');
  let i=0,acabou=false,tm=[];
  const fim=()=>{if(acabou)return;acabou=true;tm.forEach(clearTimeout);bar.style.width='100%';B.classList.add('sai');depois();setTimeout(()=>{B.hidden=true;B.classList.remove('sai','vai')},curto?200:900)};
  if(curto){tm.push(setTimeout(fim,250));return}
  const passo=()=>{if(acabou)return;if(i>=linhas.length){tm.push(setTimeout(fim,380));return}
    const [k,t]=linhas[i];const li=document.createElement('li');li.innerHTML=`<span>${esc(k)}</span>${esc(t)}<b>ok</b>`;L.append(li);
    i++;bar.style.width=Math.round(i/linhas.length*100)+'%';if(cfg.som&&i===1)sfx('gongo');tm.push(setTimeout(passo,240))};
  tm.push(setTimeout(passo,620));
  B.onclick=fim;
  const tecla=e=>{if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();document.removeEventListener('keydown',tecla,true);fim()}};
  document.addEventListener('keydown',tecla,true);
}
/* esconde os atalhos flutuantes enquanto rola pra baixo */
{
  let ult=0,quem=null;
  document.addEventListener('scroll',e=>{
    const c=e.target;if(!(c instanceof Element)||!c.classList.contains('cena'))return;
    if(quem!==c){quem=c;ult=c.scrollTop}
    const y=c.scrollTop,d=y-ult;
    if(Math.abs(d)<8)return;
    document.documentElement.classList.toggle('rolaBaixo',d>0&&y>120&&c.scrollHeight-c.clientHeight-y>40);
    ult=y;
  },true);
  addEventListener('hashchange',()=>document.documentElement.classList.remove('rolaBaixo'));
}
