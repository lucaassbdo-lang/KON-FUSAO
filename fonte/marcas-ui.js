/* ===== MARCAS ESPECIAIS · comando do mestre =====
   As marcas entram por importação (formato "konfusao-marcas", ou dentro de um arco) e ficam em ARQ.marcas, no Cofre,
   que o servidor nunca manda pros players. Na arena, só o mestre vê o botão. A regra mora em marcas.js. */
const marcasDoCofre=()=>typeof ARQ!=='undefined'&&ARQ&&ARQ.marcas&&typeof ARQ.marcas==='object'?ARQ.marcas:{};
const mkMolde=x=>x?.regra?limpaEstigma({...x.regra,id:x.id,nome:x.nome}):null;
function guardaMarcas(L,quieto){
  if(!ehMestre()||!editaCofre())return toast('O Cofre ainda está carregando. Tenta de novo em uns segundos.');
  const M={...marcasDoCofre()},ids=new Set(ARQ.itens.map(x=>x.id));let n=0;
  for(const x of L){
    const id=alId(x?.id);if(!id||!x.nome)continue;n++;
    /* importar de novo troca o texto, mas não mexe no que o mestre já ajustou */
    M[id]={...x,id,...(M[id]?.ajustada?{regra:M[id].regra,ajustada:true}:{})};
    const it={id:'marca-'+id,pasta:'not',nome:String(x.nome).slice(0,120),img:'',kanji:'印',tags:'marca · arquivo do mestre',ver:'oculto',texto:'',segredo:String(x.ficha||'')};
    if(!ids.has(it.id)){ids.add(it.id);ARQ.itens.push(it)} /* o que já existe fica como o mestre deixou */
  }
  if(!n)return toast('Esse arquivo não tem marca nenhuma.');
  ARQ.marcas=M;salvaArco(true);if(!quieto)toast(`${n} marca${n>1?'s':''} no Cofre, só pra você.`);return true;
}
{const _g=guardaArco;guardaArco=function(c){
  if(c?.formato==='konfusao-marcas'){if(!ehMestre())return toast('Só o mestre importa marca.');return guardaMarcas(Array.isArray(c.marcas)?c.marcas:[])}
  const r=_g.apply(this,arguments);if(r&&Array.isArray(c.marcas)&&c.marcas.length)guardaMarcas(c.marcas,true);return r}}

/* selo no dossiê: o mestre vê o contador; o player vê só o nome e o texto liberados */
{const _e=a7Estados;a7Estados=function(c){
  const L=_e.apply(this,arguments),m=c?.estigma;if(!m)return L;
  if(m.pub)return [...L,['印',m.nome||'Efeito','',m.txt]];
  if(ehMestre())return [...L,['印',m.t>0?m.seg.nome:m.nome,m.t>0?m.t:m.h,m.t>0?`Segunda etapa ligada, ${m.t} turno(s).`:`${m.rec.nome} ${m.h} de ${m.rec.max}.`]];
  return m.vis.on?[...L,['印',m.vis.nome||'Efeito','',m.t>0?m.vis.txt2||m.vis.txt:m.vis.txt]]:L}}
{const _b=a7Botoes;a7Botoes=function(c){
  const h=_b.apply(this,arguments);if(!ehMestre()||c.caido&&!c.estigma||c.mestreDe||!c.estigma&&!Object.values(marcasDoCofre()).some(mkMolde))return h;
  return h.replace('<span class="a7Mais"></span>',`<button type="button" class="bt mini" data-a7="marca" data-mkabre="${esc(c.id)}"><i aria-hidden="true">印</i><small aria-hidden="true">Marca</small><span>Marca especial</span></button><span class="a7Mais"></span>`)}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-mkabre]');if(b)abreMarca(b.dataset.mkabre)});

const MK_EM={ambos:'nos dados de ataque e de defesa',atk:'no dado de ataque',def:'no dado de defesa'};
const MK_NUM=[['passiva.dado','Lados a mais no dado',0,5],['passiva.bonus','Bônus no dado',0,5],['rec.max','Máximo guardado',1,99],['rec.ferida','Ganho por ferimento',0,9],['rec.queda','Ganho por queda',0,9],['rec.expira','Apaga em (turnos)',0,20],
  ['seg.limiar','Liga com',1,99],['seg.gasto','Gasta',0,99],['seg.dura','Dura (turnos)',0,20],['seg.dado','Lados a mais na 2ª etapa',0,5],['seg.bonus','Bônus na 2ª etapa',0,5],['seg.dano','Dano a mais (%)',0,100],['seg.vida','Vida por turno (%)',0,50],['seg.ck','Chakra por turno',0,99999],['seg.exausto','Exausto no fim (turnos)',0,20],['seg.porLuta','Vezes por luta (0 = livre)',0,9]];
function abreMarca(id){
  if(!ehMestre()||!AR)return;const luta=AR.id;
  const m=modal('<div class="mkCx"></div>');m.classList.add('mkM');
  const alvo=()=>AR?.id===luta?MOTOR.achar(AR,id):null;
  /* toda mudança: guarda o desfazer, muda, salva e redesenha as duas telas */
  const faz=fn=>{const c=alvo();if(!c){m.remove();return toast('Esse lutador saiu da luta.')}snapshot();const e=fn(c);if(e){arHist.pop();toast(e)}else{
    if(MOTOR.daVez(AR)?.id===id&&c.seq>0&&c.seq>=MOTOR.acoesDe(c))passaVez();salvaAR();rArena()}desenha()};
  function desenha(){
    const c=alvo(),B=$('.mkCx',m);if(!c)return m.remove();const k=c.estigma,L=Object.values(marcasDoCofre()).filter(mkMolde);
    if(!k){B.innerHTML=`<h2>Marca em ${esc(c.nome)}</h2>${L.length?`<p>Escolha uma do Cofre. O player não recebe o nome, a regra nem o contador.</p>
      <div class="campo"><label for="mkQ">Marca</label><select id="mkQ">${L.map(x=>`<option value="${esc(x.id)}">${esc(x.nome)}${x.portador?' · '+esc(x.portador):''}</option>`).join('')}</select></div>
      <div class="mkBts"><button type="button" class="bt pri" data-mk="poe">Pôr marca</button><button type="button" class="bt" data-fecha>Cancelar</button></div>`:'<p>Nenhuma marca com regra no Cofre. Importe o arquivo pelo Guia do arco.</p><button type="button" class="bt" data-fecha>Fechar</button>'}`;return}
    const falta=MOTOR.marcaEspecial(AR,c,'motivo'),n=k.t>0?k.seg:k.passiva,on=MARCA.ligada(c);
    B.innerHTML=`<h2>${esc(k.nome)}</h2><p class="mkQuem">${esc(c.nome)}</p>
      <section class="mkSec"><h3>${esc(k.rec.nome)}</h3>
        <div class="mkCont"><button type="button" class="bt" data-mk="menos" aria-label="Tirar 1">−</button><b aria-live="polite">${k.h}<small>/${k.rec.max}</small></b><button type="button" class="bt" data-mk="mais" aria-label="Dar 1">+</button>
        <span class="mkBarra" aria-hidden="true">${Array.from({length:Math.min(20,k.rec.max)},(_,i)=>`<i class="${i<k.h?'on':''}${i+1===k.seg.limiar&&k.seg.dura?' lim':''}"></i>`).join('')}</span></div>
        <p>Sobe sozinho: +${k.rec.ferida} por grau de ferimento de outra pessoa, +${k.rec.queda} se ela cair.${k.rec.expira?` Apaga depois de ${k.rec.expira} turnos dele sem nada novo.`:''}</p></section>
      <section class="mkSec"><h3>${esc(k.passiva.nome||'Passiva')}</h3><p><b class="${on?'mkOn':'mkOff'}">${on?'Valendo':'Parada'}</b> d${20+n.dado} e +${n.bonus} ${MK_EM[k.passiva.em]}.</p></section>
      ${k.seg.dura?`<section class="mkSec"><h3>${esc(k.seg.nome)}</h3>
        <p>Liga com ${k.seg.limiar}, gasta ${k.seg.gasto} e 1 ação. Dura ${k.seg.dura} turnos dele. ${[k.seg.dano?`+${k.seg.dano}% de dano`:'',k.seg.vida?`custa ${k.seg.vida}% da vida por turno`:'',k.seg.ck?`custa ${fmt(k.seg.ck)} de chakra por turno`:'',k.seg.exausto?`depois, Exausto por ${k.seg.exausto}`:''].filter(Boolean).join(', ')}.${k.seg.corta.length?` Corta com: ${esc(k.seg.corta.join(', '))}.`:''}</p>
        <label class="aChk"><input type="checkbox" data-mkb="estreia"${k.estreia?' checked':''}> Autorizo a estreia nesta luta</label>
        ${k.t>0?`<p><b class="mkOn">Ligada</b> por mais ${k.t} turno${k.t>1?'s':''}.</p><button type="button" class="bt" data-mk="desliga">Interromper</button>`:`<button type="button" class="bt pri" data-mk="liga"${falta?' disabled':''}>Ligar</button>${falta?`<p class="mkFalta">${esc(falta)}</p>`:''}`}</section>`:''}
      <section class="mkSec"><h3>O que os players veem</h3><label class="aChk"><input type="checkbox" data-mkb="vis"${k.vis.on?' checked':''}> Mostrar o efeito</label>
        <div class="campos"><div class="campo"><label for="mkVN">Nome na mesa</label><input id="mkVN" maxlength="80" data-mkv="nome" value="${esc(k.vis.nome)}"></div>
        <div class="campo"><label for="mkVT">O que se percebe</label><textarea id="mkVT" maxlength="400" data-mkv="txt">${esc(k.vis.txt)}</textarea></div>
        ${k.seg.dura?`<div class="campo"><label for="mkV2">O que se percebe na segunda etapa</label><textarea id="mkV2" maxlength="400" data-mkv="txt2">${esc(k.vis.txt2)}</textarea></div>`:''}</div>
        <p>Desligado, o registro mostra só “efeito desconhecido” na conta do dado.</p></section>
      <details class="mkSec"${B.dataset.aj?' open':''}><summary>Ajustar os números</summary><div class="eAtr">${MK_NUM.filter(([p])=>k.seg.dura||!p.startsWith('seg.')||p==='seg.dura').map(([p,t,a,z])=>{const [g,x]=p.split('.');return `<label><span>${t}</span><input type="number" min="${a}" max="${z}" data-mkn="${p}" value="${k[g][x]}"></label>`}).join('')}
        <label><span>Em qual dado</span><select data-mkn="passiva.em">${[['ambos','Ataque e defesa'],['atk','Só ataque'],['def','Só defesa']].map(([v,t])=>`<option value="${v}"${v===k.passiva.em?' selected':''}>${t}</option>`).join('')}</select></label></div>
        <button type="button" class="bt" data-mk="cofre">Guardar estes números no Cofre</button></details>
      <div class="mkBts"><button type="button" class="bt" data-fecha>Fechar</button><button type="button" class="bt red" data-mk="tira">Tirar a marca</button></div>`;
  }
  m.addEventListener('click',e=>{
    const k=e.target.closest('[data-mk]')?.dataset.mk;if(!k)return;
    if(k==='poe'){const q=$('#mkQ',m).value;return faz(c=>MARCA.aplica(AR,c,mkMolde(marcasDoCofre()[q])||{}))}
    if(k==='mais'||k==='menos')return faz(c=>MARCA.soma(AR,c,k==='mais'?1:-1,'o mestre')?'':'Já está no limite.');
    if(k==='liga'||k==='desliga')return faz(c=>MOTOR.marcaEspecial(AR,c,k));
    if(k==='tira')return faz(c=>MARCA.tira(AR,c));
    if(k==='cofre'){const c=alvo(),x=c?.estigma&&marcasDoCofre()[c.estigma.id];if(!x||!editaCofre())return toast('Essa marca não está mais no Cofre.');
      const {h,t,sem,usos,ganhou,viu,id:_i,nome:_n,estreia,...regra}=c.estigma;ARQ.marcas[x.id]={...x,regra:JSON.parse(JSON.stringify({...regra,estreia:false})),ajustada:true};salvaArco(true);toast('Guardado no Cofre. A estreia continua pedindo a sua autorização em cada luta.')}
  });
  m.addEventListener('change',e=>{
    const d=e.target.dataset;if(d.mkb)return faz(c=>{if(d.mkb==='estreia')c.estigma.estreia=e.target.checked;else c.estigma.vis.on=e.target.checked});
    if(d.mkv)return faz(c=>{c.estigma.vis[d.mkv]=e.target.value;c.estigma=limpaEstigma(c.estigma)});
    if(d.mkn){$('.mkCx',m).dataset.aj=1;return faz(c=>{const [g,x]=d.mkn.split('.');c.estigma[g][x]=e.target.value;c.estigma=limpaEstigma(c.estigma)})}
  });
  desenha();
}
