/* ---------- MENU v4: tela de abertura (boot) e destaques do título ---------- */
function rTituloExtra(){
  const eds=(typeof JORNAL!=='undefined'&&JORNAL?.edicoes||[]).filter(e=>e.pub&&!(Number(e.sai)>Date.now())).sort((a,b)=>b.num-a.num);
  const ed=eds[0],m=ed&&((ed.materias||[]).find(x=>x.dest)||ed.materias?.[0]);
  const tm=$('#tjManchete'),tl=$('#tjLinha'),te=$('#tjEd');
  if(tm){tm.textContent=m?m.tit:'A banca está vazia';tl.textContent=m?(m.sub||(m.txt||'').split('\n')[0]).slice(0,110):'O jornal sai quando o mestre publicar.';te.textContent=ed?'Nº '+ed.num+' · '+ed.data:''}
  {const mc=$('#mConta');if(mc)mc.textContent=EU()?.apelido||'entrar'}
  const u=$('#tUltimo');if(!u)return;
  const f=[...fichas].filter(x=>!x.teste&&!x.npc).sort((a,b)=>(b.em||0)-(a.em||0))[0];
  if(!f){u.hidden=true;return}
  const e=est(f),c=CLA(f.cla),cl=CLSF(f.cls);
  u.hidden=false;u.style.setProperty('--c',e.cor||'#ff6a13');
  u.innerHTML=`<span class="tuRet">${aparImg(f,'menu')?`<img src="${esc(aparImg(f,'menu'))}" alt="">`:`<b>${esc(e.kanji||'忍')}</b>`}</span><span class="tuTx"><small>ÚLTIMO NINJA</small><b>${esc(f.nome||'Sem nome')}</b><span>${esc(c?.n||'')}${cl?' · '+esc(cl.n):''} · Nv ${Number(f.nivel)||1}</span></span><span class="tuSeta" aria-hidden="true">→</span>`;
  u.onclick=e2=>{e2.stopPropagation();e2.preventDefault();fAtual=f.id;aba='status';desenrolar=true;abrindo=true;ir('ficha',false,'entra')};
}
{
  const h=$('#tHora');
  const tic=()=>{if(!h)return;const d=new Date();h.textContent=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})};
  tic();setInterval(tic,20000);
}
/* boot: tela de carregamento estilo jogo: arte do título ao fundo, selo, passo atual, barra e uma dica */
const BOOT_DICAS=[
  'Errou uma ação na corrente? A vez acaba. Se foi um jutsu, ainda dá pra ir na mão uma vez.',
  'Cada ação depois da primeira leva −2 no dado. Às vezes vale parar antes de errar.',
  'Você anda de graça 5 m + 1 m a cada 10 de Agilidade. Passou disso, gasta uma ação.',
  'Defender dobra a resistência. Bloqueio bom é o que deixa o inimigo sem ação.',
  'Ferimento grave e mortal dificultam a cura. Não deixe chegar lá.',
  'Sangrando e Envenenado cortam a cura. Ninja médico primeiro, ataque depois.',
  'Perks só redistribuem quando o mestre libera. Pense antes de gastar.',
  'A Biografia salva sozinha enquanto você escreve.',
  'No Cofre, a busca acha por nome, vila, clã e tag. Marque "Todas as pastas" pra procurar em tudo.',
  'O custo do jutsu na carta já mostra o bruto, o desconto e o adicionado.',
  'Mente dá 1 ponto de perk Geral a cada 25. Em qualquer classe.',
  'Linhagem dá 1 ponto a cada 10 níveis. Toque num nó pra ver o que falta.',
  'Na arena, toque na peça pra ver vida, chakra e quanto ela ainda anda.',
  'Combo de dupla funciona melhor quando os dois agem na mesma rodada.'];
function bootAbre(depois){
  const B=$('#boot');if(!B){depois();return}
  const curto=!comEfeitos()||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eds=(typeof JORNAL!=='undefined'&&JORNAL?.edicoes||[]).filter(e=>e.pub);
  const nf=fichas.filter(f=>!f.teste&&!f.npc).length;
  const linhas=[['Selo','Carimbando o selo da mesa'],['Fichas',nf?`${nf} ninja${nf>1?'s':''} no registro`:'Registro ninja vazio'],['Mapa','Desenrolando o mapa do mundo'],
    ['Jornal',eds.length?`A Folha · edição nº ${Math.max(...eds.map(e=>e.num))}`:'A Folha · banca vazia'],['Mesa',ehMestre()?'Porta do mestre aberta':'Mesa pronta']];
  const L=$('#btLog'),bar=$('#btBarra'),ag=$('#btAgora'),pct=$('#btPct'),dica=$('#btDica p'),volta=$('#btVolta');
  L.innerHTML=linhas.map(([k])=>`<li>${esc(k)}</li>`).join('');bar.style.width='0%';if(pct)pct.textContent='0%';if(ag)ag.textContent='Abrindo o portão…';
  if(dica)dica.textContent=BOOT_DICAS[Math.floor(Math.random()*BOOT_DICAS.length)];
  {const f=[...fichas].filter(x=>!x.teste&&(!x.dono||x.dono===EU()?.id)).sort((a,b)=>(b.em||0)-(a.em||0))[0];
    if(volta){if(f){const e=est(f);volta.hidden=false;volta.style.setProperty('--c',e.cor||'var(--selo)');
      volta.innerHTML=`<span class="bvRet">${aparImg(f,'menu')?`<img src="${esc(aparImg(f,'menu'))}" alt="">`:`<b>${esc(e.kanji||'忍')}</b>`}</span><span><small>BEM-VINDO DE VOLTA</small><b>${esc(f.nome||'Sem nome')}</b></span>`}else volta.hidden=true}}
  B.hidden=false;B.classList.remove('sai','vai');void B.offsetWidth;B.classList.add('vai');
  let i=0,acabou=false,tm=[];
  const fim=()=>{if(acabou)return;acabou=true;tm.forEach(clearTimeout);bar.style.width='100%';if(pct)pct.textContent='100%';B.classList.add('sai');depois();setTimeout(()=>{B.hidden=true;B.classList.remove('sai','vai')},curto?200:900)};
  if(curto){tm.push(setTimeout(fim,250));return}
  const itens=[...L.children];
  const passo=()=>{if(acabou)return;if(i>=linhas.length){tm.push(setTimeout(fim,420));return}
    if(ag){ag.textContent=linhas[i][1];ag.classList.remove('troca');void ag.offsetWidth;ag.classList.add('troca')}
    itens.forEach((li,k)=>{li.classList.toggle('ok',k<i);li.classList.toggle('agora',k===i)});
    i++;const v=Math.round(i/linhas.length*100);bar.style.width=v+'%';if(pct)pct.textContent=v+'%';if(cfg.som&&i===1)sfx('gongo');
    if(i===linhas.length)itens.forEach(li=>{li.classList.add('ok');li.classList.remove('agora')});
    tm.push(setTimeout(passo,300))};
  tm.push(setTimeout(passo,560));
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
