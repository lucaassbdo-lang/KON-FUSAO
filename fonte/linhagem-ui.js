const jutsusLinhagem = f => trilhasLinhagem.filter(t=>temLinhagem(f,t)).flatMap(t=>
  t.nos.filter(([id,n])=>etapasDaLinhagem(f,t).has(id)&&infoJutsu(n)).map(([,n])=>({n,m:'Iniciante',a:0,ma:0})));
function patamarOcular(f,d) {
  const itens=chavesLinhagem(f);
  const niveis=etapasOculares[d?.id]||[];
  const rank=niveis.reduce((v,id,i)=>itens.includes(id)?i+1:v,0);
  return rank;
}
function modosDaLinhagem(f) {
  const tem=id=>chavesLinhagem(f).includes(id);
  const modos=[];
  const add=(trilha, mapa)=>{for(const [id,est] of mapa)if(tem(id))modos.push({est,n:nosLinhagem.get(id).n[1],trilha})};
  add('portoes',[['portao1','I'],['portao3','II'],['portao5','III'],['portao6','III'],['portao7','IV']]);
  add('sabio',[['senjutsu','III']]);
  add('jinchuriki',[['manto','I'],['manto2','III'],['controle','IV']]);
  return modos;
}
const usoNarrativoLinhagem=f=>trilhasLinhagem
  .filter(t=>t.natureza||['ossos','rinnegan','portoes'].includes(t.id))
  .flatMap(t=>t.nos.filter(([id,n])=>chavesLinhagem(f).includes(id)&&!infoJutsu(n)&&
    !modosDaLinhagem(f).some(m=>m.n===n)).map(([,n,,,,,txt])=>({n,txt,trilha:t.nome})));
/* ---------- árvore de linhagem: nós hexagonais, linhas de pré-requisito e painel de detalhe ---------- */
const LH_VISUAL={sharingan:['写','#e0383e'],byakugan:['白','#b9c7ff'],ketsuryugan:['血','#c22a45'],mokuton:['木','#79c26a'],
  hyoton:['氷','#9fe3ff'],jiton:['磁','#b49a7a'],ossos:['骨','#efe5cf'],rinnegan:['輪','#a58cff'],portoes:['門','#4fd17f'],
  sabio:['仙','#f0a83a'],jinchuriki:['獣','#ff7a1a'],yoton:['熔','#ff8a3d'],futton:['沸','#d6d0c2'],bakuton:['爆','#ffcf3d'],
  ranton:['嵐','#7fd6ff'],shakuton:['灼','#ff5a3d'],fuin:['封','#e0574f'],senju:['千','#79c26a'],hiraishin:['閃','#ffd23d'],byakugo:['桜','#ff8fb1'],
  kikai:['蟲','#8fbf6a'],ninken:['牙','#d9a35b'],sombra:['影','#9aa0bb'],baika:['蝶','#ff9e4a'],mente:['心','#c79bff'],tubarao:['鮫','#4fa3d1'],sarutobi:['猿','#ff7a3d']};
const lhSel={};
function lhProfundidade(t){
  const memo={},por=new Map(t.nos.map(n=>[n[0],n]));
  const d=id=>memo[id]??=((por.get(id)?.[4]||[]).reduce((m,a)=>Math.max(m,d(a)+1),0));
  return t.nos.map(n=>({n,d:d(n[0])}));
}
function lhEstado(f,t,id){
  const tem=etapasDaLinhagem(f,t);
  if(tem.has(id))return 'on';
  const motivo=motivoLinhagem(f,id);
  return motivo?'off':'pronto';
}
function lhDetalhe(f,t,id){
  const no=nosLinhagem.get(id);if(!no)return '';
  const [,nome,custo,nivel,antes,marco,efeito]=no.n,tem=etapasDaLinhagem(f,t),est=lhEstado(f,t,id);
  const req=[[`Nível ${nivel}`,(f.nivel||0)>=nivel],...antes.map(a=>[lhNome(f,a),tem.has(a)]),
    ...(marco?[[reqVisivel(f,id,marco),marcosLinhagemValidos(f).includes(id)]]:[]),[`${custo} ponto${custo>1?'s':''} de linhagem`,est==='on'||saldoLinhagem(f)>=custo]];
  const aberto=lhVisto(f,id),jt=aberto&&infoJutsu(nome),tx=!aberto?'Alguém na vila sabe o que precisa pra chegar aqui.':ehMestre()||est==='on'||marcosLinhagemValidos(f).includes(id)?efeito:semSegredo(efeito);
  return `<div class="lhDet lh-${est}"><div class="lhDetTop"><span class="lhDetSt">${est==='on'?'Liberado':est==='pronto'?'Pronto pra liberar':'Travado'}</span><h4>${esc(aberto?nome:'???')}</h4><p>${esc(tx)}</p></div>
    ${jt&&typeof cartaJutsu==='function'?cartaJutsu(f,{n:nome,m:'Iniciante'}):''}
    ${est==='on'?'':`<ul class="lhReq">${req.map(([t,ok])=>`<li class="${ok?'ok':''}"><span aria-hidden="true">${ok?'✓':'✕'}</span>${esc(t)}</li>`).join('')}</ul>
    <button class="bt pri" data-compra-linhagem="${id}" ${est!=='pronto'||!podeIni(f)?'disabled':''}>Desbloquear · ${custo} pt</button>`}${est==='on'?'':reqMestreHTML(f,id,marco)}</div>`;
}
const painelLinhagem = {
  html(f){
    const total=creditoLinhagem(f),saldo=Math.max(0,saldoLinhagem(f));
    const trilhas=trilhasDaFicha(f).map(t=>{
      const [kan,cor]=LH_VISUAL[t.id]||['系','var(--selo)'];
      const nos=lhProfundidade(t),cols=Math.max(...nos.map(x=>x.d))+1,tem=etapasDaLinhagem(f,t);
      const feitos=t.nos.filter(([id])=>tem.has(id)).length;
      if(!lhSel[t.id]||!nosLinhagem.has(lhSel[t.id]))
        lhSel[t.id]=(t.nos.find(([id])=>lhEstado(f,t,id)==='pronto')||[...t.nos].reverse().find(([id])=>tem.has(id))||t.nos[0])[0];
      const colunas=[...Array(cols)].map((_,c)=>`<div class="lhCol">${nos.filter(x=>x.d===c).map(({n:[id,nome,custo,nivel]})=>{
        const st=lhEstado(f,t,id);
        return `<button type="button" class="lhNo lh-${st}${lhSel[t.id]===id?' sel':''}" data-lh="${id}" data-tr="${t.id}" aria-pressed="${lhSel[t.id]===id}">
          <span class="lhHex"><i>${st==='off'?'封':kan}</i></span><b>${esc(lhNome(f,id))}</b><small>Nv ${nivel} · ${custo} pt</small></button>`}).join('')}</div>`).join('');
      return `<section class="lhTrilha" style="--lh:${cor}" data-trilha="${t.id}">
        <header><span class="lhKan" aria-hidden="true">${kan}</span><div><h3>${esc(lhTrilhaNome(f,t))}</h3><small>${feitos} de ${t.nos.length} etapas</small></div>
          <div class="lhProg" aria-hidden="true"><i style="width:${Math.round(feitos/t.nos.length*100)}%"></i></div></header>
        <div class="lhArv"><svg class="lhFios" aria-hidden="true"></svg>${colunas}</div>
        <div class="lhDetBox" data-det="${t.id}">${lhDetalhe(f,t,lhSel[t.id])}</div>
      </section>`;
    });
    return `<div class="lhTopo"><div><h2>Linhagem</h2><p>Ganhe 1 ponto a cada 10 níveis. Toque num nó pra ver o que ele faz e o que falta.</p></div>
      <div class="lhPts" aria-label="${saldo} de ${total} pontos livres"><b>${saldo}</b><span>de ${total} pontos</span><div>${[...Array(total)].map((_,i)=>`<i class="${i<saldo?'on':''}"></i>`).join('')}</div></div></div>
      ${trilhas.join('')||'<p class="bloco">Nenhuma linhagem ainda. Herança de clã, natureza rara ou treino com o mestre abrem as árvores.</p>'}
      <div class="lhLegenda"><span class="lh-on">Liberado</span><span class="lh-pronto">Pronto</span><span class="lh-off">Travado</span></div>`;
  },
  bind(f,re){
    const fios=()=>{for(const arv of $$('.lhArv')){
      const svg=arv.querySelector('.lhFios'),R=arv.getBoundingClientRect(),t=trilhasLinhagem.find(x=>x.id===arv.parentElement.dataset.trilha);if(!t)continue;
      svg.setAttribute('viewBox',`0 0 ${R.width} ${R.height}`);svg.setAttribute('width',R.width);svg.setAttribute('height',R.height);
      const box=id=>{const e=arv.querySelector(`[data-lh="${id}"] .lhHex`);if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left-R.left,t:r.top-R.top,w:r.width,h:r.height}};
      const vert=getComputedStyle(arv).flexDirection==='column',tem=etapasDaLinhagem(f,t);
      svg.innerHTML=t.nos.flatMap(([id,,,,antes])=>antes.map(a=>{const A=box(a),B=box(id);if(!A||!B)return '';
        const lbl=arv.querySelector(`[data-lh="${a}"]`).getBoundingClientRect().bottom-R.top;
        const p=vert?{x:A.l+A.w/2,y:lbl+2}:{x:A.l+A.w,y:A.t+A.h/2},q=vert?{x:B.l+B.w/2,y:B.t}:{x:B.l,y:B.t+B.h/2};
        const d=vert?`M${p.x},${p.y} C${p.x},${(p.y+q.y)/2} ${q.x},${(p.y+q.y)/2} ${q.x},${q.y}`:`M${p.x},${p.y} C${(p.x+q.x)/2},${p.y} ${(p.x+q.x)/2},${q.y} ${q.x},${q.y}`;
        return `<path d="${d}" class="${tem.has(id)?'on':tem.has(a)?'meio':''}"/>`})).join('');
    }};
    requestAnimationFrame(fios);
    if(window.ResizeObserver){const ro=new ResizeObserver(fios);for(const a of $$('.lhArv'))ro.observe(a)}
    for(const b of $$('[data-lh]'))b.onclick=()=>{
      const t=trilhasLinhagem.find(x=>x.id===b.dataset.tr);lhSel[t.id]=b.dataset.lh;
      for(const o of $$(`[data-tr="${t.id}"]`)){o.classList.toggle('sel',o===b);o.setAttribute('aria-pressed',String(o===b))}
      const box=$(`[data-det="${t.id}"]`);box.innerHTML=lhDetalhe(f,t,b.dataset.lh);liga(box);ligaReqMestre(f,box,re);
      if(typeof sfx==='function')try{sfx('aba')}catch{}
    };
    const liga=raiz=>{for(const b of raiz.querySelectorAll('[data-compra-linhagem]'))b.onclick=()=>{
      if(!podeIni(f))return toast('Esta ficha pertence a outro ninja.');
      if(!ehMestre()&&nuvemOn&&!perfilMesa().prova)return login();
      const id=b.dataset.compraLinhagem;
      const motivo=motivoLinhagem(f,id);
      if(motivo)return toast(motivo);
      f.linhagem=[...chavesLinhagem(f),id];
      re();toast('Etapa desbloqueada.');
      requestAnimationFrame(()=>$(`[data-lh="${id}"]`)?.classList.add('acende'));
    }};
    liga(document);ligaReqMestre(f,document,re);
  }
};
EXTRA_ABA.linhagem=painelLinhagem;
