/* Ficha: controle de chakra (Refino / Controle Total), árvore de jutsus com requisitos, galeria e relações. */

/* ======================= CONTROLE DE CHAKRA ======================= */
const CK_NOMES=['Iniciante','Intermediário','Avançado'];
function ckPainelHTML(f,k){
  const c=f.ctrl||{},M=ehMestre(),a=k.a||attrs(f),m=+c.m||0,prox=c.ramo&&m<2?CK_SOBE[m+1]:null;
  const card=ramo=>{const R=CONTROLE_CK[ramo],N=CK_NIVEIS[ramo],on=c.ramo===ramo;
    return `<div class="ckCard${on?' on':''}${c.ramo&&!on?' off':''}" data-ck="${ramo}"><header><b>${esc(R.n)}</b>${on?`<span class="ckPips">${[0,1,2].map(i=>`<i class="${i<=m?'on':''}"></i>`).join('')}</span><em>${CK_NOMES[m]}</em>`:''}</header>
      <p class="ckLema">${esc(N.lema)} ${esc(R.txt)}</p><ol class="ckPassos">${N.passos.map(([n,t],i)=>`<li class="${on&&i<=m?'feito':''}${on&&i===m?' atual':''}"><b>${n}</b><span>${esc(t)}</span></li>`).join('')}</ol>
      ${!c.ramo&&!M&&podeIni(f)?`<button type="button" class="bt mini pri" data-ckesc="${ramo}">Escolher ${esc(R.n)}</button>`:''}${M&&!on?`<button type="button" class="bt mini" data-ckesc="${ramo}">Definir ${esc(R.n)}</button>`:''}</div>`};
  const afin=(f.jutsus||[]).map(j=>[nomeJutsu(j.n),ckAfinado(nomeJutsu(j.n))]).filter(x=>x[1]);
  return `<section class="bloco ckSec"><div class="ckTopo"><div><small>MAESTRIA DE CHAKRA</small><h2>Controle de chakra</h2><p class="trv">Todo ninja escolhe um caminho. Jutsu <b class="ckTag refino">◇ refino</b> ou <b class="ckTag total">◆ total</b> rende mais em quem tem o controle certo e custa +10% em quem tem o outro.</p></div>
    ${M&&c.ramo?`<div class="ckM"><button type="button" class="bt mini" data-ckm="-1"${m<=0?' disabled':''}>− maestria</button><button type="button" class="bt mini pri" data-ckm="1"${m>=2?' disabled':''}>+ maestria</button><button type="button" class="bt mini" id="ckTira">Tirar controle</button></div>`:''}</div>
    <div class="ckCards">${card('refino')}${card('total')}</div>
    ${prox?`<div class="ckProx"><b>Pra chegar em ${CK_NOMES[m+1]}:</b> <span class="${(a.cha||0)>=prox.cha?'ok':''}">Chakra ${prox.cha} (tem ${a.cha||0})</span> · <span class="${(+f.nivel||1)>=prox.nv?'ok':''}">Nível ${prox.nv}</span> · <span>treino confirmado pelo mestre</span>${!M&&podeIni(f)&&(a.cha||0)>=prox.cha&&(+f.nivel||1)>=prox.nv?' <button type="button" class="bt mini" id="ckPede">Pedir treino</button>':''}</div>`:''}
    ${afin.length?`<div class="ckAfin"><small>SEUS JUTSUS AFINADOS</small>${afin.map(([n,r])=>{const e=ckEfeito(c,n);return `<span class="ckTag ${r}" title="${esc(e?e.t:'sem controle escolhido')}">${r==='refino'?'◇':'◆'} ${esc(n)}${e?` <em>${e.custo?(e.custo>0?'+':'')+Math.round(e.custo*100)+'% custo':''}${e.dano?' +'+Math.round(e.dano*100)+'% dano':''}${e.dado?' +'+e.dado+' dado':''}</em>`:''}</span>`}).join('')}</div>`:''}
  </section>`;
}
function ckPainelBind(f,re){
  $$('[data-ckesc]').forEach(b=>b.onclick=async()=>{const r=b.dataset.ckesc,n=CONTROLE_CK[r].n;
    if(!ehMestre()&&!await kfConfirma(`Escolher ${n}? A escolha fica: só o mestre troca depois.`))return;
    f.ctrl={ramo:r,m:ehMestre()?(+f.ctrl?.m||0):0};ganho(f,'controle',n,ehMestre()?'Mestre definiu':'Escolheu o caminho');sfx('ok');re()});
  $$('[data-ckm]').forEach(b=>b.onclick=()=>{if(!ehMestre()||!f.ctrl)return;const v=Math.max(0,Math.min(2,(+f.ctrl.m||0)+ +b.dataset.ckm));if(v>(+f.ctrl.m||0))ganho(f,'controle',CK_NOMES[v],'Treino de controle confirmado');f.ctrl.m=v;re()});
  const t=$('#ckTira');if(t)t.onclick=async()=>{if(await kfConfirma('Tirar o controle de chakra desta ficha?')){delete f.ctrl;re()}};
  const p=$('#ckPede');if(p)p.onclick=()=>{(f.pedidos=f.pedidos||[]).push({id:'pd'+Date.now().toString(36),em:Date.now(),tipo:'treino',txt:`Treino de ${CONTROLE_CK[f.ctrl.ramo].n} pra ${CK_NOMES[(+f.ctrl.m||0)+1]}`,st:'pendente'});toast('Pedido de treino enviado ao mestre');re()};
}

/* ======================= ÁRVORE DE JUTSUS ======================= */
let arvCat=null;
const ARV_CAT_KJ={cla:'家',mokuton:'木',yoton:'熔',futton:'沸',bakuton:'爆',ranton:'嵐',shakuton:'灼',katon:'火',fuuton:'風',raiton:'雷',doton:'土',suiton:'水',neutro:'忍',corpo:'体',gen:'幻',med:'医',fuu:'封',yy:'陰'};
function arvJutsus(f){
  return JT.filter(j=>j[0]==='cla'?j[4]===f.cla:jtLiberado(j,f));
}
function arvEstado(j,f,a,tem){
  if(tem.has(j[1]))return 'tem';
  const R=arvoreReq(j,f,a),sec=jtReq(j[1])&&!jtCumpriu(f,j[1]);
  return R.every(r=>r.ok)&&!sec?'pode':R.filter(r=>!r.mestre).every(r=>r.ok)&&!sec?'mestre':'falta';
}
function arvoreHTML(f,k){
  const a=k.a||attrs(f),L=arvJutsus(f),cats=[...new Set(L.map(j=>j[0]))];
  if(!cats.length)return '';
  if(!cats.includes(arvCat))arvCat=cats.includes(elsDe(f)[0])?elsDe(f)[0]:cats[0];
  const tem=new Set([...(f.jutsus||[]),...jutsusLinhagem(f)].map(j=>nomeJutsu(j.n))),col=L.filter(j=>j[0]===arvCat);
  const n=s=>L.filter(j=>arvEstado(j,f,a,tem)===s).length;
  return `<section class="bloco arvSec"><div class="arvTopo"><div><small>ÁRVORE DE JUTSUS</small><h2>O que dá pra aprender</h2></div><p class="arvLeg"><span class="tem">● aprendido</span><span class="pode">● pronto</span><span class="mestre">● falta o mestre</span><span class="falta">● ainda não</span></p></div>
    <div class="arvCats" role="tablist">${cats.map(c=>`<button type="button" role="tab" class="arvCat${c===arvCat?' on':''}" data-arvc="${c}" aria-selected="${c===arvCat}">${icoElem(c)}${esc(EL[c]||c)}<small>${L.filter(j=>j[0]===c&&tem.has(j[1])).length}/${L.filter(j=>j[0]===c).length}</small></button>`).join('')}</div>
    <div class="arvGrade">${ARV_RANK.map((r,i)=>{const js=col.filter(j=>j[2]===r);return `<div class="arvCol"><h3><b>${r}</b><small>${esc(RK[r]?.[2]||'')}</small></h3>${js.map(j=>{const st=arvEstado(j,f,a,tem),af=ckAfinado(j[1]),sec=jtReq(j[1])&&!jtCumpriu(f,j[1])&&!ehMestre()&&st!=='tem';
      return `<button type="button" class="arvNo ${st}" data-arvj="${esc(j[1])}"><span>${sec?'???':esc(j[1])}</span>${af?`<i class="ckTag ${af}" aria-label="${af}">${af==='refino'?'◇':'◆'}</i>`:''}</button>`}).join('')||'<span class="arvVazio">—</span>'}</div>${i<4?'<span class="arvSeta" aria-hidden="true">›</span>':''}`}).join('')}</div>
    <p class="arvRes">${n('tem')} aprendidos · ${n('pode')} prontos pra aprender · ${n('mestre')} esperando o mestre</p></section>`;
}
function abreNoJutsu(f,nome,re){
  const j=infoJutsu(nome);if(!j)return;const k=calc(f),a=k.a||attrs(f),tem=new Set([...(f.jutsus||[]),...jutsusLinhagem(f)].map(x=>nomeJutsu(x.n)));
  const st=arvEstado(j,f,a,tem),R=arvoreReq(j,f,a),M=ehMestre(),af=ckAfinado(j[1]),e=ckEfeito(f.ctrl,j[1]),sec=jtReq(j[1]),cumpriu=jtCumpriu(f,j[1]),acima=rankAcimaPatente(j,f);
  const hb=presetJutsu({n:j[1],m:'Iniciante'}),tipo=['apoio','controle','habil'].includes(hb.tipo)?'jutsu':hb.tipo,quem={st:{cls:f.cls,cla:f.cla,assin:f.assin,perks:f.perks,ctrl:f.ctrl}};
  const m=modal(`<div class="arvDet"><small>${esc(EL[j[0]]||j[0])} · rank ${j[2]}${af?` · <b class="ckTag ${af}">${af==='refino'?'◇ refino':'◆ total'}</b>`:''}</small><h2>${!M&&sec&&!cumpriu&&st!=='tem'?'???':esc(j[1])}</h2>
    <p>${!M&&sec&&!cumpriu&&st!=='tem'?'Alguém na vila sabe o que precisa pra liberar isso.':esc(j[3])}</p>
    ${(()=>{const ms=['Iniciante','Intermediário','Avançado'],cs=ms.map(x=>MOTOR.custo(tipo,hb.rank,quem,x,j[1]));if(!cs[0])return `<p class="arvCusto">Não gasta chakra${e?` · ${esc(e.t)}`:''}</p>`;
      return `<div class="ckNiveis" aria-label="Custo de chakra por maestria">${ms.map((x,i)=>`<div${i===0?' class="on"':''}><small>${x}</small><b>${fmt(cs[i])}</b></div>`).join('<span aria-hidden="true">→</span>')}</div>${e?`<p class="arvCusto">${esc(e.t)}</p>`:''}${contaCustoHTML(MOTOR.custoDetalhe(tipo,hb.rank,quem,'Iniciante',j[1]),{titulo:'Conta no Iniciante'})}`})()}
    <h3>Requisitos</h3><ul class="arvReq">${!R.length&&!sec?'<li class="ok">✓ Só o rank e a afinidade: nada mais</li>':''}${R.map(r=>`<li class="${r.ok?'ok':''}">${r.ok?'✓':'✗'} ${esc(r.t)}</li>`).join('')}${sec?`<li class="${cumpriu?'ok':''}">${cumpriu?'✓':'✗'} ${M?'Secreto: '+esc(sec):'??? · requisito secreto'}</li>`:''}${acima?`<li>警 Acima da patente ${esc(acima)}: só com mestre ou pergaminho proibido</li>`:''}</ul>
    ${st==='tem'?'<p class="arvJa">Já aprendido.</p>':''}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${M&&st!=='tem'?`<button class="bt pri" id="arvEns">Ensinar</button>`:''}${M&&R.some(r=>r.mestre)?`<button class="bt" id="arvLib">${(f.jutLib||[]).includes(j[1])?'Tirar liberação':'Liberar (mestre)'}</button>`:''}${!M&&st!=='tem'&&podeIni(f)?`<button class="bt pri" id="arvPede">Pedir ao mestre</button>`:''}<button class="bt" data-fecha>Fechar</button></div>`);
  const en=$('#arvEns',m);if(en)en.onclick=async()=>{const falta=R.filter(r=>!r.ok&&!r.mestre).map(r=>r.t);if(falta.length&&!await kfConfirma(`Ainda falta: ${falta.join(', ')}.\nEnsinar mesmo assim?`))return;
    if(R.some(r=>r.mestre)&&!(f.jutLib||[]).includes(j[1]))(f.jutLib=f.jutLib||[]).push(j[1]);if(sec&&!cumpriu)(f.jutLib=f.jutLib||[]).includes(j[1])||(f.jutLib.push(j[1]));
    (f.jutsus=f.jutsus||[]).push({n:j[1],m:'Iniciante',a:0,ma:0});ganho(f,'jutsu',j[1],'Aprendeu pela árvore');sfx('gongo');m.remove();re()};
  const lb=$('#arvLib',m);if(lb)lb.onclick=()=>{f.jutLib=f.jutLib||[];if(f.jutLib.includes(j[1]))f.jutLib=f.jutLib.filter(x=>x!==j[1]);else{f.jutLib.push(j[1]);ganho(f,'requisito',j[1],'Mestre liberou')}m.remove();re()};
  const pd=$('#arvPede',m);if(pd)pd.onclick=()=>{(f.pedidos=f.pedidos||[]).push({id:'pd'+Date.now().toString(36),em:Date.now(),tipo:'jutsu',txt:`Aprender ${j[1]} (rank ${j[2]})`,st:'pendente'});toast('Pedido enviado ao mestre');m.remove();re()};
}
function arvoreBind(f,re){
  $$('[data-arvc]').forEach(b=>b.onclick=()=>{arvCat=b.dataset.arvc;toca('aba');re()});
  $$('[data-arvj]').forEach(b=>b.onclick=()=>abreNoJutsu(f,b.dataset.arvj,re));
}
const painelJutsus={html:(f,k)=>ckPainelHTML(f,k)+arvoreHTML(f,k),bind:(f,re)=>{ckPainelBind(f,re);arvoreBind(f,re)}};

/* ======================= GALERIA ======================= */
function galeriaHTML(f){
  const G=f.galeria||[],pode=podeIni(f)||ehMestre();
  return `<section class="bloco glSec"><div class="glTopo"><div><small>GALERIA</small><h2>Imagens de ${esc(f.nome)}</h2></div>${pode&&G.length<12?`<label class="bt">+ Imagem<input type="file" accept="image/*" id="glAdd" hidden multiple></label>`:''}</div>
    ${G.length?`<div class="glGrade">${G.map((g,i)=>`<figure class="glItem${f.ret===g.img?' principal':''}"><button type="button" class="glVer" data-glv="${i}" aria-label="Ver ${esc(g.leg||'imagem')}"><img src="${esc(g.img)}" alt="${esc(g.leg||'')}" loading="lazy"></button>
      <figcaption>${pode?`<input data-gll="${i}" value="${esc(g.leg||'')}" maxlength="60" placeholder="Legenda (ex.: timeskip)" aria-label="Legenda">`:esc(g.leg||'')}${f.ret===g.img?'<em>principal</em>':''}</figcaption>
      ${pode?`<div class="glAc"><button type="button" class="bt mini" data-glp="${i}"${f.ret===g.img?' disabled':''}>Usar como principal</button><button type="button" class="bt mini" data-glx="${i}" aria-label="Apagar">✕</button></div>`:''}</figure>`).join('')}</div>`
      :vazioHTML('画','Nenhuma imagem ainda',pode?'Outfit, timeskip, modo bijū: suba até 12 e escolha uma como principal.':'O player ainda não colocou imagens.')}</section>`;
}
function galeriaBind(f,re){
  const ad=$('#glAdd');if(ad)ad.onchange=e=>{const fs=[...e.target.files].slice(0,12-(f.galeria||[]).length);let n=fs.length;if(!n)return;
    fs.forEach(fl=>miniImg(fl,900,u=>{(f.galeria=f.galeria||[]).push({img:u,leg:''});if(!f.ret)f.ret=u;if(--n===0){sfx('ok');re()}}))};
  $$('[data-gll]').forEach(i=>i.onchange=()=>{f.galeria[+i.dataset.gll].leg=i.value.trim();salvar()});
  $$('[data-glp]').forEach(b=>b.onclick=()=>{f.ret=f.galeria[+b.dataset.glp].img;toast('Imagem principal trocada');re()});
  $$('[data-glx]').forEach(b=>b.onclick=async()=>{if(!await kfConfirma('Apagar esta imagem?'))return;const g=f.galeria.splice(+b.dataset.glx,1)[0];if(g&&f.ret===g.img)f.ret=f.galeria[0]?.img||'';re()});
  $$('[data-glv]').forEach(b=>b.onclick=()=>{const L=f.galeria;let i=+b.dataset.glv;const m=modal(`<figure class="glZoom"><img alt=""><figcaption></figcaption></figure><div style="display:flex;gap:8px;justify-content:center"><button class="bt" data-gz="-1" aria-label="Anterior">←</button><button class="bt" data-fecha>Fechar</button><button class="bt" data-gz="1" aria-label="Próxima">→</button></div>`);
    const mostra=()=>{$('img',m).src=L[i].img;$('figcaption',m).textContent=L[i].leg||''};mostra();m.classList.add('glModal');
    $$('[data-gz]',m).forEach(x=>x.onclick=()=>{i=(i+ +x.dataset.gz+L.length)%L.length;mostra()});
    m.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){i=(i+(e.key==='ArrowRight'?1:-1)+L.length)%L.length;mostra()}})});
}

/* ======================= RELAÇÕES ======================= */
const REL_T=[['amigo','Amigo','#5fae6b'],['rival','Rival','#e0a73a'],['sensei','Sensei','#3aa6c9'],['aluno','Aluno','#8fd1c3'],['familia','Família','#c58966'],['interesse','Interesse','#fd7299'],['inimigo','Inimigo','#e0303c']];
const relT=k=>REL_T.find(t=>t[0]===k)||REL_T[0];
/* afinidade é número: a ficha de um player abre na tela dos outros */
const relAf=v=>Math.max(-100,Math.min(100,Math.round(Number(v)||0)));
function relacoesHTML(f){
  const R=(f.rel||[]).map(r=>({...r,af:relAf(r.af)})),pode=podeIni(f)||ehMestre(),W=360,H=260,cx=W/2,cy=H/2;
  const nos=R.map((r,i)=>{const ang=-Math.PI/2+i*2*Math.PI/Math.max(1,R.length),rad=R.length>6?108:96;return {...r,x:cx+Math.cos(ang)*rad*1.35,y:cy+Math.sin(ang)*rad*.95}});
  const outro=r=>r.fichaId&&fichas.find(x=>x.id===r.fichaId);
  return `<section class="bloco rlSec"><div class="glTopo"><div><small>RELAÇÕES</small><h2>Quem importa pra ${esc(f.nome)}</h2></div>${pode?'<button type="button" class="bt" id="rlAdd">+ Relação</button>':''}</div>
    ${R.length?`<div class="rlCorpo"><svg class="rlRede" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rede de relações">
      ${nos.map(n=>`<line x1="${cx}" y1="${cy}" x2="${n.x}" y2="${n.y}" stroke="${relT(n.tipo)[2]}" stroke-width="${1+Math.abs(n.af||0)/22}" stroke-opacity=".75"${(n.af||0)<0?' stroke-dasharray="5 4"':''}/>`).join('')}
      <circle cx="${cx}" cy="${cy}" r="26" fill="var(--selo)"/><text x="${cx}" y="${cy+5}" text-anchor="middle" font-size="14" font-weight="800" fill="var(--sobreSelo,#fff)">${esc((f.nome||'?').slice(0,6))}</text>
      ${nos.map(n=>`<g><circle cx="${n.x}" cy="${n.y}" r="16" fill="${relT(n.tipo)[2]}"/><text x="${n.x}" y="${n.y+30}" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${esc(String(outro(n)?.nome||n.nome).slice(0,14))}</text></g>`).join('')}</svg>
      <ul class="rlLista">${R.map((r,i)=>`<li style="--rc:${relT(r.tipo)[2]}"><span class="rlTipo">${esc(relT(r.tipo)[1])}</span><b>${outro(r)?`<button type="button" class="rlLink" data-rlf="${esc(r.fichaId)}">${esc(outro(r).nome)}</button>`:esc(r.nome)}</b>
        <span class="rlAf" title="Afinidade ${r.af||0}"><i style="--v:${Math.abs(r.af||0)}%;--lado:${(r.af||0)<0?'right':'left'}" class="${(r.af||0)<0?'neg':''}"></i></span><small>${(r.af||0)>0?'+':''}${r.af||0}</small>
        ${r.nota?`<p>${esc(r.nota)}</p>`:''}${pode?`<button type="button" class="bt mini" data-rle="${i}">Editar</button>`:''}</li>`).join('')}</ul></div>`
      :vazioHTML('縁','Nenhuma relação anotada',pode?'Amigos, rivais, sensei, família. A afinidade vai de −100 a +100.':'')}</section>`;
}
function relacoesBind(f,re){
  const abre=i=>{const r=i==null?{tipo:'amigo',af:20,nome:'',nota:''}:{...f.rel[i],af:relAf(f.rel[i].af)},outras=fichas.filter(x=>x.id!==f.id&&!x.teste);
    const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">${i==null?'NOVA RELAÇÃO':'RELAÇÃO'}</h2><div class="campos">
      <div class="campo"><label for="rlF">Ficha da mesa</label><select id="rlF"><option value="">Ninguém da mesa (escrever nome)</option>${outras.map(o=>`<option value="${esc(o.id)}"${r.fichaId===o.id?' selected':''}>${esc(o.nome)}</option>`).join('')}</select></div>
      <div class="campo"><label for="rlN">Nome</label><input id="rlN" maxlength="40" value="${esc(r.nome||'')}" placeholder="Kakashi Hatake"></div>
      <div class="campo"><label for="rlT">Tipo</label><select id="rlT">${REL_T.map(([k,n])=>`<option value="${k}"${r.tipo===k?' selected':''}>${n}</option>`).join('')}</select></div>
      <div class="campo"><label for="rlA">Afinidade <output id="rlAo">${r.af||0}</output></label><input id="rlA" type="range" min="-100" max="100" step="5" value="${r.af||0}"></div></div>
      <div class="campo"><label for="rlX">Nota</label><textarea id="rlX" maxlength="300" placeholder="Brigaram na academia, mas ele salvou ela na ponte.">${esc(r.nota||'')}</textarea></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="bt pri" data-ok>Salvar</button>${i!=null?'<button class="bt red" id="rlX2">Apagar</button>':''}<button class="bt" data-fecha>Cancelar</button></div>`);
    $('#rlA',m).oninput=e=>$('#rlAo',m).textContent=e.target.value;
    $('#rlF',m).onchange=e=>{const o=fichas.find(x=>x.id===e.target.value);if(o)$('#rlN',m).value=o.nome};
    const ap=$('#rlX2',m);if(ap)ap.onclick=()=>{f.rel.splice(i,1);m.remove();re()};
    $('[data-ok]',m).onclick=()=>{const n={fichaId:$('#rlF',m).value||'',nome:$('#rlN',m).value.trim(),tipo:$('#rlT',m).value,af:+$('#rlA',m).value||0,nota:$('#rlX',m).value.trim()};
      if(!n.nome&&!n.fichaId)return toast('Escolha alguém ou escreva o nome.');if(!n.fichaId)delete n.fichaId;f.rel=f.rel||[];if(i==null){if(f.rel.length>=16)return toast('Até 16 relações.');f.rel.push(n)}else f.rel[i]=n;m.remove();re()}};
  const a=$('#rlAdd');if(a)a.onclick=()=>abre(null);
  $$('[data-rle]').forEach(b=>b.onclick=()=>abre(+b.dataset.rle));
  $$('[data-rlf]').forEach(b=>b.onclick=()=>abreNinja(b.dataset.rlf));
}

/* ======================= Status: experiência e notas do mestre (junto do painel da vila) ======================= */
{const vH=painelVila.html;painelVila.html=f=>{const base=vH(f),xp=Number(f.xp)||0,need=xpProx(f.nivel||1),N=f.notasMestre||[];
  const extra=`<div class="xpLinha"><small>EXPERIÊNCIA</small><div class="xpBarra"><i style="width:${Math.min(100,xp/need*100)}%"></i></div><span>${(+f.nivel||1)>=tetoNivel(f)?`No teto (nível ${tetoNivel(f)}). ${xp} guardada até o Rompimento`:`${xp} / ${need} pro nível ${(+f.nivel||1)+1}`}</span></div>
    ${N.length?`<details class="vlNotas" open><summary>Notas do mestre</summary><ul>${N.slice(0,6).map((n,i)=>`<li><p>${esc(n.t)}</p><small>${n.luta?esc(n.luta)+' · ':''}${new Date(n.em).toLocaleDateString('pt-BR')}</small>${ehMestre()?`<button type="button" class="bt mini" data-ntx="${i}" aria-label="Apagar nota">✕</button>`:''}</li>`).join('')}</ul></details>`:''}
    ${ehMestre()?`<div class="vlM"><button type="button" class="bt mini" id="vlNota">+ Nota do mestre</button><button type="button" class="bt mini" id="vlXp">Dar experiência</button></div>`:''}`;
  return base.replace(/<\/section>\s*$/,extra+'</section>')};
 const vB=painelVila.bind;painelVila.bind=(f,re)=>{vB(f,re);if(!ehMestre())return;
  $$('[data-ntx]').forEach(b=>b.onclick=()=>{f.notasMestre.splice(+b.dataset.ntx,1);re()});
  const n=$('#vlNota');if(n)n.onclick=()=>{const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">NOTA DO MESTRE</h2><div class="campo"><label for="ntT">O player vê isto na ficha</label><textarea id="ntT" maxlength="600"></textarea></div><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
    $('[data-ok]',m).onclick=()=>{const t=$('#ntT',m).value.trim();if(!t)return;(f.notasMestre=f.notasMestre||[]).unshift({t,em:Date.now()});m.remove();re()}};
  const x=$('#vlXp');if(x)x.onclick=async()=>{const v=Math.round(+await kfPergunta('Quanta experiência dar pra '+f.nome+'?','100')||0);if(v>0){const s=aplicaXp(f,v,'Dada pelo mestre');toast(`+${v} de experiência`+(s?` · subiu ${s} nível${s>1?'s':''}`:''));re()}};
 }}

/* XP do inimigo no cartão do Cofre */
{const vA=verArq;verArq=function(x){vA.apply(this,arguments);if(!x||x.pasta!=='ini'||!ehMestre())return;
  const m=[...document.querySelectorAll('.modal')].pop();if(!m)return;const h=m.querySelector('h2');if(!h)return;
  const auto=x.xp==null||x.xp==='',v=auto?xpPadrao(x.ficha?.nivel||x.nv||30,x.chefe):+x.xp;
  const p=document.createElement('p');p.className='xpCofre';p.innerHTML=`<b>✦ ${v} de experiência</b> ${auto?'(automático pelo nível)':'(definido por você)'} <button type="button" class="bt mini">Mudar</button>`;
  h.after(p);p.querySelector('button').onclick=async()=>{const r=await kfPergunta('Experiência que esse inimigo dá ao cair (vazio = automático):',auto?'':String(v));if(r===null)return;if(r.trim()==='')delete x.xp;else x.xp=Math.max(0,Math.round(+r||0));salvaArq();m.remove();verArq(x)}}}
