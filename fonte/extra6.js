/* ===== Doujutsus: montador do mestre, aba da ficha e casas (ramos) do clã ===== */
const djItens=()=>DJ_BASE.map(base=>Array.isArray(DJS?.itens)?DJS.itens.find(d=>d.id===base.id)||base:base);
const djPorId=id=>djItens().find(d=>d.id===id);
const olhoConcedido=f=>(f.dj&&djPorId(f.dj))||djItens().find(d=>d.cla&&d.cla===f.cla);
const ramoDe=f=>CLA(f.cla)?.ramos?.find(r=>r.id===f.ramo)||null;
function olhosDaFicha(f){
  const concedido=olhoConcedido(f);
  return djItens().map(d=>({d,n:Math.min(d.est.length,Math.max(
    d.id===concedido?.id?Math.trunc(+f.djEst||0):0,patamarOcular(f,d)))})).filter(x=>x.n>0);
}
const djTem=f=>olhosDaFicha(f).length>0;
/* números do modo ligado: o que o mestre ajustou no montador, senão o padrão de data.js */
const olhoTab=id=>(DJS&&DJS.modos&&Array.isArray(DJS.modos[id])&&DJS.modos[id].length?DJS.modos[id]:OLHO_MODOS[id])||null;
/* modo básico do olho (ligar/desligar na arena): números de OLHO_MODOS conforme estágio e maestria */
function modoOlho(f,d,n){
  const tab=olhoTab(d.id);if(!tab||!n)return null;
  const i=Math.min(n,tab.length)-1,e=tab[i],m=Math.max(0,Math.min(2,Math.trunc(+(f.djM||{})[d.id]||0)));
  const v=k=>Array.isArray(e[k])?e[k][m]:0;
  const r=ramoDe(f),nerf=d.id==='byakugan'&&r?.selo&&!f.seloOff?OLHO_SECUNDARIA:null;
  const b=x=>Math.max(0,x+(nerf&&x>0?nerf.bonus:0));
  return {id:d.id,nome:d.n.split(' →')[0],est:d.est[i]?.n||('Estágio '+(i+1)),maestria:OLHO_MAESTRIA[m],
    custo:Math.round(v('custo')*(nerf?nerf.custo:1)),custoVida:v('custoVida'),def:b(v('def')),atk:b(v('atk')),gen:b(v('gen')),
    ign:+(v('ign')*(nerf?nerf.ign:1)).toFixed(2),dano:v('dano'),defGen:b(v('defGen')),antiOculto:!!e.antiOculto,cega:/cegueira/i.test(d.est[i]?.f||''),txt:e.txt+(nerf?' (Casa Secundária: rende menos com o selo)':'')};
}
function alemLinhas(){
  const nomeCla=id=>{const c=CLA(id);return c?c.n+(id==='namikaze'?' (oculto)':''):'Livre'};
  return [...djItens().map(d=>[d.n,nomeCla(d.cla),d.est.map(e=>e.n+(e.ef?': '+e.ef:'')).join(' · ')+(d.obs?' '+d.obs:'')]),...ALEM.slice(3)];
}
function ramoPick(f){
  const c=CLA(f.cla);if(!c||!c.ramos)return '';
  return `<div class="bloco" style="margin-top:14px"><h2>Escolha a casa do ${c.n}</h2><p>Vale pra vida toda. Só o mestre muda depois.</p><div class="grade">${c.ramos.map(r=>`<div class="carta escolha${f.ramo===r.id?' on':''}" data-ramo="${r.id}" tabindex="0" role="button" aria-pressed="${f.ramo===r.id}"><h3>${esc(r.n)}</h3><p class="frase">${esc(r.t)}</p>${r.p.map(p=>`<p><b>${esc(p[0])}</b>: ${esc(p[1])}</p>`).join('')}</div>`).join('')}</div></div>`;
}
function djSalva(itens,modos){
  DJS={itens,...(modos&&Object.keys(modos).length?{modos}:{})};try{localStorage.setItem(DJ_KEY,JSON.stringify(DJS))}catch(e){}
  nuvemSobe(DJ_KEY,DJS);
}
function djModoTxt(f,d,n){const o=modoOlho(f,d,n);if(!o)return '';
  const p=[o.custo?o.custo+' chakra por turno':'',o.custoVida?Math.round(o.custoVida*100)+'% da vida por turno':'',o.atk?'+'+o.atk+' no seu dado de ataque':'',o.def?'+'+o.def+' no seu dado de defesa':'',o.gen?'+'+o.gen+' no ataque com genjutsu':'',o.defGen?'+'+o.defGen+' na defesa contra genjutsu':'',o.dano?'+'+Math.round(o.dano*100)+'% de dano':'',o.ign?'golpe físico ignora '+Math.round(o.ign*100)+'% da resistência':'',o.antiOculto?'anula Oculto e Furtivo':''].filter(Boolean);
  return `<p class="djModo"><b>Ligado (${esc(o.est)} · ${esc(o.maestria)}):</b> ${p.join(' · ')}. Ligar ou desligar não gasta ação.</p>`}
EXTRA_ABA.dj={html(f){
  return olhosDaFicha(f).map(({d,n})=>{
    const preta=d.id==='rinnegan'&&chavesLinhagem(f).includes('preta');
    return `<div class="bloco djCab" style="--dj:${esc(d.cor||'#d33')}"><h2>${esc(ehMestre()||n>3?d.n:d.n.split(' →')[0])}</h2>
      <div class="lista">${d.est.slice(0,n).map(e=>`<div class="linha djEst lib"><b>${esc(e.n)}</b><span>${esc(e.ef||'')}${e.c?` <i>· ${esc(e.c)}</i>`:''}${e.f?` <i class="djPreco">· ${esc(e.f)}</i>`:''}</span></div>`).join('')}
      ${preta?'<div class="linha djEst lib"><b>Caminho Preta</b><span>Absorve ninjutsu que contém chakra.</span></div>':''}</div>${djModoTxt(f,d,n)}</div>`;
  }).join('');
},bind(){}};

function editaHerancas(f){
  if(!ehMestre())return;
  const olhos=djItens(),c=CLA(f.cla);
  const opt=(v,t,s)=>`<option value="${esc(v)}"${String(v)===String(s)?' selected':''}>${esc(t)}</option>`;
  const m=modal(`<h2>Gerenciar heranças</h2><p>Registre os poderes despertados e confirme os marcos desta ficha.</p>
    <form class="campos">
      <div class="campo"><label for="herOlho">Dōjutsu</label><select id="herOlho">${opt('','Herança do clã',f.dj||'')}${olhos.map(d=>opt(d.id,d.n,f.dj||'')).join('')}</select></div>
      <div class="campo"><label for="herEst">Estágios concedidos</label><select id="herEst"></select></div>
      <div class="campo"><label for="herM">Maestria do olho</label><select id="herM">${OLHO_MAESTRIA.map((n,i)=>opt(i,n,(f.djM||{})[f.dj]??0)).join('')}</select></div>
      <div class="campo"><label for="herCk">Controle de chakra</label><select id="herCk">${opt('','Básico',f.ctrl?.ramo||'')}${Object.entries(CONTROLE_CK).map(([k,v])=>opt(k,v.n,f.ctrl?.ramo||'')).join('')}</select></div>
      <div class="campo"><label for="herCkM">Maestria do controle</label><select id="herCkM">${OLHO_MAESTRIA.map((n,i)=>opt(i,n,f.ctrl?.m??0)).join('')}</select></div>
      ${c?.ramos?`<div class="campo"><label for="herCasa">Casa Hyūga</label><select id="herCasa">${opt('','Sem casa',f.ramo||'')}${c.ramos.map(q=>opt(q.id,q.n,f.ramo||'')).join('')}</select></div>
      <label><input type="checkbox" id="herSelo"${f.seloOff?' checked':''}> Selo removido</label>`:''}
      <details class="herMarcos"><summary>Marcos de linhagem e treino</summary>${trilhasLinhagem.filter(t=>t.nos.some(n=>n[5])).map(t=>`<fieldset><legend>${esc(t.nome)}</legend>
        ${t.nos.filter(n=>n[5]).map(([id,,,,,marco])=>`<label><input type="checkbox" value="${id}" name="marco"${marcosLinhagemValidos(f).includes(id)?' checked':''}> ${esc(marco)}</label>`).join('')}</fieldset>`).join('')}</details>
      <div class="acoes"><button class="bt pri" type="submit">Salvar</button><button class="bt" type="button" data-fecha>Cancelar</button></div>
    </form>`);
  const q=sel=>$(sel,m),olho=q('#herOlho'),estagio=q('#herEst');
  const atualizaEstagio=n=>{
    const d=olhoConcedido({...f,dj:olho.value});
    estagio.disabled=!d;
    estagio.innerHTML=opt(0,'Nenhum estágio concedido',n)+(d?.est||[]).map((e,i)=>opt(i+1,e.n,n)).join('');
  };
  atualizaEstagio(+f.djEst||0);
  olho.onchange=()=>atualizaEstagio(0);
  q('form').onsubmit=e=>{
    e.preventDefault();
    if(!ehMestre())return;
    if(olho.value)f.dj=olho.value;else delete f.dj;
    f.djEst=+estagio.value||0;
    if(f.dj)maeMao(f,'dj:'+f.dj,+q('#herM').value||0);
    const ck=q('#herCk').value;
    if(ck){maeRamo(f,ck);maeMao(f,'ctrl',+q('#herCkM').value||0)}else maeTiraCtrl(f);
    if(q('#herCasa')){
      f.ramo=q('#herCasa').value;
      f.seloOff=!!ramoDe(f)?.selo&&q('#herSelo').checked;
    }
    f.marcosLinhagem=$$('input[name=marco]:checked',m).map(x=>x.value);
    salvar();m.remove();rFicha();
  };
}

/* ---- montador (só mestre) ---- */
function djCfg(){
  const B=$('#cfDj');if(!B||!ehMestre())return;
  B.innerHTML=`<h2 style="margin-top:18px">Doujutsus</h2><p>Ajuste custos (chakra ou vida por turno), bônus nos dados e efeitos dos dōjutsus. Os desbloqueios de cada ficha ficam em Linhagem.</p><button class="bt pri" id="djAbre">Montar doujutsus</button>`;
  $('#djAbre').onclick=djEditor;
}
function djEditor(){
  if(!ehMestre())return toast('Só o mestre monta doujutsu.');
  let L=JSON.parse(JSON.stringify(djItens())),sel=0;
  let M=JSON.parse(JSON.stringify(Object.fromEntries(L.map(d=>[d.id,olhoTab(d.id)]).filter(x=>x[1]))));
  const CAMPOS=[['custo','Chakra/turno',1],['custoVida','% vida/turno',100],['atk','+ ataque',1],['def','+ defesa',1],['gen','+ ataque genjutsu',1],['defGen','+ defesa vs genjutsu',1],['dano','% dano',100],['ign','% ignora resist.',100]];
  const m=modal('<div id="djEd"></div>');m.classList.add('meModal');
  const T=m.querySelector('#djEd');
  const le=()=>{const d=L[sel];if(!d)return;
    d.cla=$('#dCla',T).value;d.cor=$('#dCor',T).value;d.obs=$('#dObs',T).value.trim();
    d.est=$$('.djE',T).map(r=>({n:$('[data-k=n]',r).value.trim()||'Estágio',ef:$('[data-k=ef]',r).value.trim(),c:$('[data-k=c]',r).value.trim(),f:$('[data-k=f]',r).value.trim()}));
    if(M[d.id])$$('.djE',T).forEach((r,i)=>{const e=M[d.id][i];if(!e)return;$$('[data-mk]',r).forEach(inp=>{const [k,j]=inp.dataset.mk.split(':'),mult=CAMPOS.find(c=>c[0]===k)[2];const v=Math.max(0,+String(inp.value).replace(',','.')||0)/mult;(e[k]=Array.isArray(e[k])?e[k]:[0,0,0])[+j]=+v.toFixed(3)})})};
  const desenha=()=>{
    const d=L[sel];
    T.innerHTML=`<h2 style="font:400 26px var(--disp);margin:0 0 4px">MONTAR DOUJUTSUS</h2><p class="trv" style="margin:0 0 12px">Mexer aqui muda pra todo mundo. O estágio de cada ninja continua o que você deu na ficha dele.</p>
    <div class="elChips">${L.map((x,i)=>`<button type="button" class="elChip${i===sel?' on':''}" data-dsel="${i}">${esc(x.n)}</button>`).join('')}</div>
    ${d?`<div class="campos" style="margin-top:12px"><div class="campo"><label for="dN">Nome</label><input id="dN" readonly value="${esc(d.n)}"></div>
    <div class="campo"><label for="dCla">Clã dono</label><select id="dCla"><option value="">Livre (só por ficha)</option>${CLAS.map(c=>`<option value="${c.id}"${d.cla===c.id?' selected':''}>${esc(c.n)}</option>`).join('')}</select></div>
    <div class="campo"><label for="dCor">Cor</label><input id="dCor" type="color" value="${esc(d.cor||'#d63a3a')}"></div></div>
    <div class="campo"><label for="dObs">Observação</label><input id="dObs" value="${esc(d.obs||'')}"></div>
    <h3 style="margin:14px 0 6px">Estágios</h3>
    ${d.est.map((e,i)=>`<div class="djE bloco" style="padding:10px;margin-bottom:8px"><div class="campos"><div class="campo"><label>Nome</label><input data-k="n" value="${esc(e.n)}"></div><div class="campo"><label>Custo por turno/uso</label><input data-k="c" value="${esc(e.c||'')}"></div></div>
      <div class="campo"><label>Efeito</label><input data-k="ef" value="${esc(e.ef||'')}"></div><div class="campo"><label>Preço / fraqueza</label><input data-k="f" value="${esc(e.f||'')}"></div>
      ${M[d.id]?.[i]?`<div class="djNum"><small>Modo ligado na arena · Iniciante / Intermediário / Avançado</small><div class="djNumG">${CAMPOS.filter(([k])=>Array.isArray(M[d.id][i][k])||(k==='custo'&&!M[d.id][i].custoVida)||(k!=='custoVida'&&k!=='custo')).map(([k,t,mult])=>`<label>${t}${[0,1,2].map(j=>`<input inputmode="decimal" data-mk="${k}:${j}" value="${+(((M[d.id][i][k]||[])[j]||0)*mult).toFixed(1)}">`).join('')}</label>`).join('')}</div></div>`:''}
      <button type="button" class="bt" data-dtira="${i}">Tirar estágio</button></div>`).join('')}
    <button type="button" class="bt" id="dAddE">+ Estágio</button>`:'<p>Nenhum doujutsu.</p>'}
    <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap"><button class="bt pri" id="dSalva">Salvar</button>${d?'<button class="bt" id="dApaga">Apagar este</button>':''}<button class="bt" id="dPadrao">Voltar ao padrão</button><button class="bt" data-fecha>Cancelar</button></div>`;
    $$('[data-dsel]',T).forEach(b=>b.onclick=()=>{le();sel=+b.dataset.dsel;desenha()});
    if(d){
      $('#dAddE',T).onclick=()=>{le();d.est.push({n:'Estágio '+(d.est.length+1),ef:'',c:'',f:''});if(M[d.id]){const u=M[d.id][M[d.id].length-1];if(M[d.id].length<d.est.length)M[d.id].push(JSON.parse(JSON.stringify(u)))}desenha()};
      $$('[data-dtira]',T).forEach(b=>b.onclick=()=>{le();if(d.est.length<2)return toast('Precisa de pelo menos 1 estágio');d.est.splice(+b.dataset.dtira,1);if(M[d.id]&&M[d.id].length>d.est.length)M[d.id].splice(+b.dataset.dtira,1);desenha()});
      $('#dApaga',T).onclick=async()=>{if(!await kfConfirma('Apagar '+d.n+'?'))return;L.splice(sel,1);sel=0;desenha()};
    }
    $('#dPadrao',T).onclick=async()=>{if(!await kfConfirma('Voltar tudo ao padrão do site? Seus doujutsus novos somem.'))return;L=JSON.parse(JSON.stringify(DJ_BASE));M=JSON.parse(JSON.stringify(OLHO_MODOS));sel=0;desenha()};
    $('#dSalva',T).onclick=()=>{le();if(!L.length)return toast('Deixe pelo menos um doujutsu.');const igual=JSON.stringify(Object.fromEntries(Object.keys(M).map(k=>[k,OLHO_MODOS[k]])))===JSON.stringify(M);djSalva(L,igual?null:M);m.remove();sfx('ok');toast('Doujutsus salvos');if(atual==='ficha')rFicha()};
  };
  desenha();
}
