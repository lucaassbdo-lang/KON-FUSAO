/* ===== NPCs na tela do mestre: jeito de brigar na arena e no Cofre, e o que cada civil resolve ===== */
const NP_TAT=[['abre','Abre'],['pressiona','Pressiona'],['recua','Recua']];
function taticaHTML(x){
  const t=taticaNpc(x);if(!t)return '';
  return `<dl class="npTat" aria-label="Jeito de brigar">${NP_TAT.filter(([k])=>t[k]).map(([k,n])=>`<div><dt>${n}</dt><dd>${esc(t[k])}</dd></div>`).join('')}</dl>`;
}
function civilHTML(x){
  const c=civilNpc(x);if(!c)return '';
  return `<section class="npCivil"><h3>O que dá pra conseguir</h3><ul>${c.pede.map(([o,at,dt,preco,falha])=>`<li><b>${esc(o)}</b><span>${dt?`${esc(ATR.find(a=>a.k===at)?.n||'')} · DT ${dt}`:'Sem teste'} · ${esc(preco)}</span>${falha?`<small>Se falhar: ${esc(falha)}</small>`:''}</li>`).join('')}</ul></section>`;
}
/* o comando da arena com esse nome: [aba, comando] */
function comandoNpc(c,nome){
  const G=a7Grupos(c);
  for(const tipo of ['soco','jutsu','cura','item']){const p=A7_TP[tipo].g.flatMap(k=>G[k]||[]).concat(tipo==='jutsu'?G.hab.filter(a7Util):[]).find(p=>(p.nomeTec||p.n)===nome);if(p)return [tipo,p]}
  return null;
}
/* botão 策 na barra da vez: abre a tática em cima dela e deixa o golpe de abertura a um toque. Fica como o mestre deixou.
   O painel é irmão da barra, porque ela é recortada em diagonal e cortaria o que saísse pra fora. */
function pintaTaticaNpc(){
  const E=$('#a7Vez');if(!E)return;
  const v=ehMestre()&&AR&&(AR.ordem||[]).length?MOTOR.daVez(AR):null,t=v&&!v.fichaId&&!v.mestreDe?taticaNpc(v):null;
  let b=$('.npBt',E),P=$('#npPainel');
  if(!t){b?.remove();P?.remove();return}
  const abre=cfg.npTat===1&&!escolhaGuia;
  if(!b){b=document.createElement('button');b.type='button';b.className='bt mini npBt';b.innerHTML='<i aria-hidden="true">策</i>';b.setAttribute('aria-controls','npPainel');E.append(b);
    b.onclick=()=>{cfg.npTat=cfg.npTat===1?0:1;salvaCfg();pintaTaticaNpc()}}
  b.setAttribute('aria-expanded',String(abre));b.setAttribute('aria-label','Jeito de brigar de '+v.nome);b.title='Jeito de brigar';
  if(!P){P=document.createElement('section');P.id='npPainel';P.setAttribute('aria-label','Jeito de brigar');E.after(P)}
  P.hidden=!abre;if(!abre)return;
  const cmd=podeAgir(v)&&comandoNpc(v,t.golpe);
  a7Poe(P,taticaHTML(v)+(cmd?`<button type="button" class="bt mini pri" data-npgolpe>Abrir com ${esc(t.golpe)}</button>`:''));
  const g=$('[data-npgolpe]',P);if(g)g.onclick=()=>{const c=MOTOR.daVez(AR),x=c&&comandoNpc(c,taticaNpc(c)?.golpe||'');if(!x)return toast('Esse golpe não está disponível agora.');A7.ultCmd[c.id+x[0]]=x[1].k+x[1].n;a7GuiaDe(c,x[0])};
  const pai=P.offsetParent?.getBoundingClientRect(),r=E.getBoundingClientRect();
  if(pai&&r.width){P.style.left=Math.round(r.left-pai.left)+'px';P.style.width=Math.round(r.width)+'px';P.style.bottom=Math.round(pai.bottom-r.top+8)+'px'}
}
{const pinta=a7Pinta;a7Pinta=function(){const r=pinta.apply(this,arguments);try{pintaTaticaNpc()}catch(e){console.error(e)}return r}}
