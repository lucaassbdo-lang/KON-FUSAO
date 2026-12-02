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
const painelLinhagem = {
  html(f){
    const trilhas=trilhasDaFicha(f).map(t=>{
      const tem=etapasDaLinhagem(f,t);
      const adquiridas=t.nos.filter(([id])=>tem.has(id));
      const seguintes=t.nos.filter(([id,,,,antes])=>!tem.has(id)&&antes.every(x=>tem.has(x)));
      const item=([id,n,custo,nivel,,marco,efeito])=>{
        const aberta=tem.has(id),motivo=aberta?'':motivoLinhagem(f,id);
        return `<li class="${aberta?'on':''}"><h4>${esc(n)}</h4><p>${esc(efeito)}</p>
          ${aberta?'<b>Liberado</b>':`<small>Nível ${nivel} · ${custo} ponto(s)</small>
          ${marco?`<p class="trv">${esc(marco)}</p>`:''}
          <button class="bt" data-compra-linhagem="${id}" ${motivo||!podeIni(f)?'disabled':''}>Desbloquear</button>
          ${motivo?`<small>${esc(motivo)}</small>`:''}`}</li>`;
      };
      return `<section class="bloco linhagemTrilha"><h3>${esc(t.nome)}</h3>
        ${adquiridas.length?`<ol>${adquiridas.map(item).join('')}</ol>`:'<p>Herança ou treino disponível.</p>'}
        ${seguintes.length?`<details><summary>Próximas etapas</summary><ol>${seguintes.map(item).join('')}</ol></details>`:''}
      </section>`;
    });
    return `<div class="bloco"><h2>Linhagem</h2><p><b>${Math.max(0,saldoLinhagem(f))}</b> de ${creditoLinhagem(f)} pontos. Ganhe 1 ponto a cada 10 níveis.</p></div>${trilhas.join('')}`;
  },
  bind(f,re){
    for(const b of $$('[data-compra-linhagem]'))b.onclick=()=>{
      if(!podeIni(f))return toast('Esta ficha pertence a outro ninja.');
      if(!ehMestre()&&nuvemOn&&!perfilMesa().prova)return login();
      const id=b.dataset.compraLinhagem;
      const motivo=motivoLinhagem(f,id);
      if(motivo)return toast(motivo);
      f.linhagem=[...chavesLinhagem(f),id];
      re();toast('Etapa desbloqueada.');
    };

  }
};
EXTRA_ABA.linhagem=painelLinhagem;
