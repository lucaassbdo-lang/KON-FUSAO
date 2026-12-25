/* ===== Tela do equipamento que acompanha o personagem =====
   Escolher modelo, personalizar, ver a peça e evoluir. A regra mora em equip-modelos.js; o número vem do motor (golpeSolto). */
let eqTela={};
const eqEstado=(f,cria)=>eqTela.id===f.id&&eqTela.cria===cria&&eqTela.cls===f.cls?eqTela:(eqTela={id:f.id,cria,cls:f.cls,modo:'',passo:0,r:null});
const eqNomeTipo=t=>t==='marionete'?'Marionete de assinatura':'Arma de assinatura';
const eqNum=v=>fmt(Math.round(v)),eqSinal=b=>(b<0?'−':'+')+Math.abs(b),eqImg=(art,g,cl='')=>`<img src="${eqArteSrc(art,g)}" alt=""${cl?` class="${cl}"`:''} width="${g?320:96}" height="${g?320:96}" loading="lazy" decoding="async">`;
const eqArteDe=e=>e.art||eqArtes(e)[0];
/* a mesma conta da arena, com a ficha de agora: comandos, dado, dano, vida */
function eqConta(f,e){
  const v=validaEquipamento(f,e);if(!v)return null;
  try{
    const g={...f,equipamento:v,vidaAt:null,ckAt:null,ferida:0,perks:f.perks||{},livres:f.livres||{},clsp:f.clsp||{},nivel:+f.nivel||1},L=lutadorDeFicha(g,'a');
    const quem=v.tipo==='marionete'?lutadorDeParceiro(g,{nome:v.nome,tipo:'marionete',nv:g.nivel,at:{},ret:'',equipamento:v},L):L;
    const cmds=golpesDoEquip(v).map(c=>{const ac={...c,rank:'C',maestria:'Intermediário'},r=MOTOR.golpeSolto(quem,ac),d=MOTOR.golpeSolto(quem,ac,{res:60});return {...c,dano:r.total,dano60:d.total,bonus:r.atk.b,nota:r.atk.nota}});
    return {e:v,cmds,vida:quem.st.vidaMax,res:quem.st.res,acoes:quem.st.acoes};
  }catch(x){console.warn('equipamento',x);return {e:v,cmds:[],vida:0,res:0,acoes:1}}
}
const eqProp=p=>`<b>${esc(propriedadesEquipamento[p][0])}.</b> ${esc(propriedadesEquipamento[p][1])}`;
/* como o comando aparece na luta */
function eqComandosHTML(f,e,tit='Na arena, em Atacar'){
  const k=eqConta(f,e);if(!k)return '';
  return `<div class="eqvArena" aria-label="Prévia do comando da arena"><h4>${tit}</h4>${k.cmds.map(c=>`<div class="eqvCmd"><i aria-hidden="true">${c.ic}</i><span><b data-eqnome="${c.k}">${esc(c.n)}</b><small>${esc(c.sub)}</small></span><u><b>${eqNum(c.dano)}</b><small>de dano</small></u><u><b>d20 ${eqSinal(c.bonus)}</b><small>no ataque</small></u></div>`).join('')}
    ${k.cmds[0]?`<p>Dado: ${esc(k.cmds[0].nota.join(', ')||'sem bônus')}. Em alvo com 60 de resistência: <b>${eqNum(k.cmds[0].dano60)}</b> de dano.${e.tipo==='marionete'?` Manter os fios custa ${EQ_FIOS} de chakra por turno; os golpes não gastam chakra.`:' O golpe não gasta chakra.'} A propriedade vale só ${k.cmds.length>1?'nesses comandos':'nesse comando'}.</p>`:''}</div>`;
}
function eqNumerosHTML(k){
  const e=k.e,c=k.cmds[0]||{dano:0,bonus:0},alc=[...new Set(k.cmds.filter(x=>!x.item&&x.alc).map(x=>x.alc))].sort((a,b)=>a-b).join(' / ');
  const L=[['Dano',eqNum(c.dano)],['Dado','d20 '+eqSinal(c.bonus)],['Alcance',alc?alc+' m':e.alcance||'livre']];
  if(e.tipo==='marionete')L.push(['Vida',eqNum(k.vida)],['Resist.',eqNum(k.res)],['Ações',k.acoes]);
  return `<dl class="eqvN">${L.map(([t,v])=>`<div><dt>${t}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
}
const eqPecasHTML=(e)=>e.pecas?`<ul class="eqvPecas">${EQ_ETAPAS.map(([g,n])=>{const L=eqDoGrupo(e.pecas,g);return L.length?`<li><b>${n}</b> ${L.map(p=>`${esc(EQ_PECAS[p].n)}`).join(', ')}</li>`:''}).join('')}<li><b>Espaço</b> ${eqUsado(e.pecas)} de ${eqCapacidade(e.pecas,e.evo)}</li></ul>`:'';

/* ---------- galeria ---------- */
function eqGaleriaHTML(f,S,atual){
  const tipo=classeEquipamento(f),trava=!S.cria&&eqFechado(atual)&&!ehMestre(),pend=new Set(eqPedidos(f).map(p=>p.eqv.k+':'+p.eqv.v));
  return `<div class="eqvGal">${EQ_MODELOS.filter(m=>m.tipo===tipo).map(m=>{
    const e=usaModelo(f,m.id,null),k=eqConta(f,e),on=atual?.mid===m.id;
    return `<article class="eqvM${on?' on':''}"><figure>${eqImg(m.art,1)}</figure><div><small class="eqvEst">${esc(m.estilo)}</small><h3>${esc(m.nome)}</h3>
      <p class="eqvTipo">${e.tipo==='marionete'?'Marionete de '+m.papel.toLowerCase():esc(e.modelo+' · '+EQ_MATS[e.mat].n)}</p>${eqNumerosHTML(k)}
      <p>${eqProp(e.propriedade)}</p>${eqPecasHTML(e)}${e.pecas?e.pecas.filter(p=>EQ_PECAS[p].g==='comp').map(p=>`<p><b>${esc(EQ_PECAS[p].n)}.</b> ${esc(EQ_PECAS[p].tx)}</p>`).join(''):EQ_ARMAS[e.ta].arr?`<p><b>Arremesso.</b> Vai até ${EQ_ARMAS[e.ta].arr} m com a propriedade junto.</p>`:''}
      <p class="eqvJeito">${esc(m.jeito)}</p></div>
      <button type="button" class="bt${on?'':' pri'}" data-q="${trava?'pede':'usa'}" data-k="modelo" data-v="${m.id}"${on||trava&&pend.has('modelo:'+m.id)?' disabled':''}>${on?'É a sua':trava?(pend.has('modelo:'+m.id)?'Pedido enviado':'Pedir ao mestre'):'Usar este modelo'}</button></article>`}).join('')}</div>`;
}
/* ---------- personalizar ---------- */
const eqEscolha=(q,v,on,tit,tx,barra='')=>`<button type="button" class="eqvOp${on?' on':''}" data-q="${q}" data-v="${v}" aria-pressed="${!!on}"${barra&&!on?' aria-disabled="true"':''}><b>${tit}</b><span>${tx}</span>${barra&&!on?`<em>${esc(barra)}</em>`:''}</button>`;
function eqAcabamentoHTML(e){
  const A=eqArtes(e),at=eqArteDe(e);
  return `<label class="campo">Nome<input name="eqNome" maxlength="60" value="${esc(e.nome)}" autocomplete="off"></label>
    ${A.length>1?`<fieldset class="eqvArt"><legend>Aparência</legend>${A.map(a=>`<button type="button" data-q="art" data-v="${a}" class="${a===at?'on':''}" aria-pressed="${a===at}" aria-label="${esc((typeof LOJA_ARTES!=='undefined'&&LOJA_ARTES[a]?.nome)||EQ_MODELOS.find(m=>m.art===a)?.nome||'Desenho')}">${eqImg(a)}</button>`).join('')}</fieldset>`:''}
    <label class="campo">História e detalhes<textarea name="eqHist" maxlength="500" rows="3">${esc(e.detalhes)}</textarea></label>`;
}
function eqArmaHTML(e){
  const A=EQ_ARMAS[e.ta],P=eqProps(e.ta,e.mat);
  return `<fieldset><legend>Tipo</legend><div class="eqvTipos">${Object.entries(EQ_ARMAS).map(([k,a])=>`<button type="button" data-q="ta" data-v="${k}" class="${k===e.ta?'on':''}" aria-pressed="${k===e.ta}">${eqImg(a.arts[0])}<b>${esc(a.n)}</b><small>${a.alc} m${a.arr?' · arremessa':''}</small></button>`).join('')}</div><p class="eqvTx">${esc(A.uso)}</p>
    ${e.ta==='outra'?`<label class="campo">Que arma é?<input name="eqModelo" maxlength="60" value="${esc(e.modelo==='Outra arma'?'':e.modelo)}" placeholder="Outra arma"></label>`:''}</fieldset>
    <fieldset><legend>Material</legend><div class="eqvOps">${A.mats.map(m=>eqEscolha('mat',m,m===e.mat,esc(EQ_MATS[m].n),esc(EQ_MATS[m].tx))).join('')}</div></fieldset>
    <fieldset><legend>Propriedade</legend><div class="eqvOps">${Object.entries(propriedadesEquipamento).map(([k,[n,t]])=>eqEscolha('prop',k,k===e.propriedade,esc(n),esc(t),P.includes(k)?'':A.props.includes(k)?`${EQ_MATS[e.mat].n} não aceita.`:`${A.n} não aceita.`)).join('')}</div></fieldset>`;
}
const EQ_PASSOS=[...EQ_ETAPAS.map(x=>x[1]),'Acabamento'];
function eqBonecoHTML(S,e,soPecas){
  const L=e.pecas||[],cap=eqCapacidade(L,e.evo),usa=eqUsado(L),n=EQ_PASSOS.length-(soPecas?1:0),i=Math.min(S.passo,n-1),falta=eqFalta(L);
  const nav=`<nav class="eqvPassos" aria-label="Etapas da montagem">${EQ_PASSOS.slice(0,n).map((t,j)=>{const g=EQ_ETAPAS[j]?.[0],q=g?eqDoGrupo(L,g).length:0;return `<button type="button" data-q="passo" data-v="${j}" class="${j===i?'on':''}" aria-current="${j===i?'step':'false'}"><i aria-hidden="true">${EQ_ETAPAS[j]?.[2]||'名'}</i><span>${t}</span>${q?`<small>${q}</small>`:''}</button>`}).join('')}</nav>
    <div class="eqvCap" role="status"><span aria-hidden="true">${Array.from({length:cap},(_,j)=>`<i class="${j<usa?'on':''}"></i>`).join('')}</span><b>${cap?`${usa} de ${cap} espaços`:'Sem casco'}</b><small>${cap?(cap-usa?`Sobra ${cap-usa}`:'Cheio'):''}${falta?`${cap?'. ':''}${falta}`:''}</small></div>`;
  if(i>=EQ_ETAPAS.length)return nav+eqAcabamentoHTML(e);
  const [g,,,tx]=EQ_ETAPAS[i];
  return nav+`<p class="eqvTx">${esc(tx)}</p><div class="eqvOps">${Object.entries(EQ_PECAS).filter(([,p])=>p.g===g).map(([k,p])=>eqEscolha('peca',k,L.includes(k),`${esc(p.n)}${p.e?` <small>${p.e} espaço${p.e>1?'s':''}</small>`:''}`,esc(p.prop?p.tx+' '+propriedadesEquipamento[p.prop][1]:p.tx),eqBarra(L,k,e.evo))).join('')}</div>
    <div class="eqvIr">${i?'<button type="button" class="bt" data-q="passo" data-v="'+(i-1)+'">Voltar</button>':''}${i<n-1?`<button type="button" class="bt" data-q="passo" data-v="${i+1}">Seguir: ${EQ_PASSOS[i+1]}</button>`:''}</div>`;
}
/* rascunho de quem começa do zero */
const eqVazio=f=>classeEquipamento(f)==='marionete'?{tipo:'marionete',nome:'',modelo:'',material:'',alcance:'',propriedade:'precisa',detalhes:'',pecas:['medio','mola'],art:'mar-corvo'}
  :{tipo:'arma',nome:'',modelo:'Katana',material:'',alcance:'',propriedade:'precisa',detalhes:'',ta:'katana',mat:'aco',art:'arm-katana'};
/* peça antiga sem tipo da tabela: abre com o tipo mais parecido, sem gravar nada até salvar */
function eqAdivinha(e){
  if(e.tipo==='arma'&&!e.ta){const t=semAcento(e.modelo+' '+e.nome),k=Object.keys(EQ_ARMAS).find(x=>x!=='outra'&&t.includes(semAcento(EQ_ARMAS[x].n)))||'outra',m=EQ_ARMAS[k].mats.find(x=>eqProps(k,x).includes(e.propriedade))||EQ_ARMAS[k].mats[0];return {...e,ta:k,mat:m,propriedade:eqProps(k,m).includes(e.propriedade)?e.propriedade:eqProps(k,m)[0]}}
  if(e.tipo==='marionete'&&!e.pecas)return {...e,pecas:['medio',e.propriedade==='perfurante'?'torcao':'mola','laminas']};
  return {...e,pecas:e.pecas&&[...e.pecas]};
}
function eqPersonalizaHTML(f,S,atual){
  const trava=!S.cria&&eqFechado(atual)&&!ehMestre();
  if(!S.r)S.r=atual?eqAdivinha(atual):eqVazio(f);const e=S.r;
  if(trava)return `<div class="eqvForm"><p class="eqvTx">Nome, aparência e história são seus pra sempre. Propriedade, tipo e peças mudam com o mestre, na aba Evolução.</p>${eqAcabamentoHTML(atual&&S.r)}<div class="eqvIr"><button type="button" class="bt pri" data-q="salva">Salvar</button></div></div>${eqComandosHTML(f,e)}`;
  const falta=e.tipo==='marionete'?eqFalta(e.pecas):'';
  return `<div class="eqvForm">${!S.cria&&atual&&!eqFechado(atual)?`<p class="aviso">Essa peça é de antes dos modelos e continua valendo como está. Se quiser passar pra tabela nova, confira e salve. Depois disso, mudança de regra é com o mestre.</p>`:''}
    ${e.tipo==='marionete'?eqBonecoHTML(S,e):eqArmaHTML(e)+eqAcabamentoHTML(e)}
    ${S.cria?'':`<div class="eqvIr"><button type="button" class="bt pri" data-q="salva"${falta?' disabled':''}>${falta||'Salvar'}</button></div>`}</div>${falta?'':eqComandosHTML(f,{...e,nome:e.nome||'Sua '+(e.tipo==='arma'?'arma':'marionete')})}`;
}
/* ---------- a peça e a evolução ---------- */
function eqPecaHTML(f,e){
  const k=eqConta(f,e),H=(e.hist||[]).slice().reverse();
  return `<div class="eqvPeca"><figure>${eqImg(eqArteDe(e),1)}</figure><div><h3>${esc(e.nome)}</h3><p class="eqvTipo">${esc([e.modelo,e.material].filter(Boolean).join(' · ')||'Sem tipo definido')}${e.evo?.rank?` · <b>rank ${e.evo.rank}</b>`:''}</p>${eqNumerosHTML(k)}<p>${eqProp(e.propriedade)}</p>${eqPecasHTML(e)}${e.detalhes?`<p class="eqvLore">${esc(e.detalhes)}</p>`:''}</div></div>
    ${eqComandosHTML(f,e)}${e.tipo==='marionete'?'<p class="eqvTx">Na luta, o mestre chama a marionete em Chamar pra luta. Ela age no seu turno e já entra com esses comandos.</p>':''}
    ${H.length?`<details class="eqvHist"><summary>Histórico (${H.length})</summary><ol>${H.map(h=>`<li>${h.em?`<time>${new Date(h.em).toLocaleDateString('pt-BR')}</time>`:''}${esc(h.t)}</li>`).join('')}</ol></details>`:''}`;
}
const eqPedidos=f=>(f.pedidos||[]).filter(p=>p.tipo==='equip'&&p.st==='pendente'&&p.eqv&&typeof p.eqv==='object');
function eqCompara(f,a,b){
  const A=eqConta(f,a),B=eqConta(f,b);if(!A||!B)return '';const x=A.cmds[0]||{},y=B.cmds[0]||{};
  const L=[['Dado','d20 '+eqSinal(x.bonus),'d20 '+eqSinal(y.bonus)],['Dano',eqNum(x.dano),eqNum(y.dano)],['Em 60 de resistência',eqNum(x.dano60),eqNum(y.dano60)]];
  if(a.tipo==='marionete')L.push(['Vida',eqNum(A.vida),eqNum(B.vida)],['Resistência',eqNum(A.res),eqNum(B.res)],['Espaços',eqCapacidade(a.pecas,a.evo),eqCapacidade(b.pecas,b.evo)]);
  return `<table class="eqvDif"><tr><th></th><th>Antes</th><th>Depois</th></tr>${L.map(([t,p,q])=>`<tr class="${String(p)===String(q)?'':'muda'}"><th>${t}</th><td>${p}</td><td>${q}</td></tr>`).join('')}</table>`;
}
function eqEvoluiHTML(f,S,e){
  const M=ehMestre(),pend=new Set(eqPedidos(f).map(p=>p.eqv.k+':'+String(p.eqv.v))),ryo=+f.ryo||0;
  const bt=(k,v,custo,falta)=>M?`<button type="button" class="bt pri" data-q="evolui" data-k="${k}" data-v="${esc(v)}">${falta?'Aplicar mesmo assim':'Aplicar'}</button>`:`<button type="button" class="bt pri" data-q="pede" data-k="${k}" data-v="${esc(v)}"${pend.has(k+':'+v)?' disabled':''}>${pend.has(k+':'+v)?'Pedido enviado':'Pedir ao mestre'}</button>`;
  const conta=(c,L)=>`<ul class="eqvReq"><li class="${ryo>=c?'ok':''}"><b>${eqNum(c)} ryō</b> serão gastos <small>(tem ${eqNum(ryo)})</small></li>${L.map(r=>`<li class="${r.ok?'ok':''}"><b>${esc(r.t)}</b> precisa ter <small>(${r.ok?'tem':'ainda não'})</small></li>`).join('')}</ul>`;
  const L=opcoesEvolucao(f,e),muda=e.pecas?(S.mont||(S.mont=[...e.pecas])):null;
  let mont='';
  if(muda){const novas=muda.filter(p=>!e.pecas.includes(p)),igual=String(eqMontagem(muda,e.evo))===String(e.pecas),falta=eqFalta(muda);
    mont=`<article class="eqvEvo larga"><h3>Trocar peças</h3><p>Cada peça nova custa ${EQ_CUSTO.peca} ryō. As que saem ficam guardadas na oficina, sem devolução.</p>${eqBonecoHTML(S,{...e,pecas:muda},true)}${igual||falta?'':conta(novas.length*EQ_CUSTO.peca,[])+eqCompara(f,e,{...e,pecas:muda})}<div class="eqvIr">${igual?'<small>Mexa nas etapas pra ver a comparação.</small>':falta?`<small>${falta}</small>`:bt('pecas',muda.join(','),0)}</div></article>`}
  return `<p class="eqvTx">Nada aqui é obrigatório: a peça original serve até o fim da campanha, e nome, história e identidade continuam os mesmos. Quem decide a melhoria é o mestre.</p>
    ${M?`<label class="eqvChk"><input type="checkbox" name="eqCobra"${S.gratis?'':' checked'}> Descontar o ryō da ficha</label>`:''}
    <div class="eqvEvos">${L.map(o=>{const falta=o.req.some(r=>!r.ok);return `<article class="eqvEvo"><h3>${esc(o.n)}</h3><p>${esc(o.tx)}</p>${conta(o.custo,o.req)}${eqCompara(f,e,o.depois)}<div class="eqvIr">${bt(o.k,o.v,o.custo,falta)}</div></article>`}).join('')}${mont}</div>`;
}
/* ---------- itens do clã e ninken ---------- */
function eqNinkenHTML(f,S,cria){
  const n=cria?(f._nk||(f._nk={mid:'',nome:''})):(S.nk||(S.nk={mid:'',nome:''})),nv=+f.nivel||1;
  return `<section class="bloco eqv eqvNk"><h2>Ninken parceiro</h2><p class="eqvTx">O cão vem do clã Inuzuka e tem ficha própria: 1 ponto por nível. Gatsūga e Jūjin Bunshin só saem com ele na luta. Os pontos podem ser mexidos depois em Parceiros.</p>
    <label class="campo">Nome do ninken<input name="nkNome" maxlength="60" value="${esc(n.nome)}" autocomplete="off"></label>
    <div class="eqvGal tres">${EQ_NINKEN.map(m=>{const p=criaNinken({...f,nivel:nv},m.id,'x'),s=parcStats(f,p),on=n.mid===m.id;return `<article class="eqvM${on?' on':''}"><figure>${eqImg(m.art,1)}</figure><div><small class="eqvEst">${esc(m.estilo)}</small><h3>${esc(m.n)}</h3><dl class="eqvN"><div><dt>Golpe</dt><dd>${eqNum(Math.max(s.soco,s.arma))}</dd></div><div><dt>Vida</dt><dd>${eqNum(s.vidaMax)}</dd></div><div><dt>Resist.</dt><dd>${eqNum(s.res)}</dd></div></dl><p>${esc(m.jeito)}</p></div><button type="button" class="bt${on?'':' pri'}" data-q="nk" data-v="${m.id}" aria-pressed="${on}">${on?'Escolhido':'Usar este modelo'}</button></article>`}).join('')}</div>
    ${cria?'':`<div class="eqvIr"><button type="button" class="bt pri" data-q="nkSalva"${n.mid?'':' disabled'}>${n.mid?'Receber o ninken':'Escolha um ninken'}</button></div>`}</section>`;
}
const eqItemHTML=(f,x,bt='')=>`<section class="bloco eqv eqvKit"><figure>${eqImg(x.art)}</figure><div><h2>Do clã ${esc(CLA(f.cla)?.n||'')}</h2><p><b>${x.q} × ${esc(x.n)}.</b> ${esc(x.t)}.</p><p class="eqvTx">${esc(EQ_ORIGENS[x.origem].regra)}</p></div>${bt}</section>`;

/* ---------- monta tudo ---------- */
function eqPecaPainelHTML(f,S){
  const atual=validaEquipamento(f,f.equipamento),tipo=classeEquipamento(f);if(!tipo)return '';
  const pode=S.cria||podeIni(f),abas=[...(!S.cria&&atual?[['peca','Sua peça']]:[]),...(pode?[['galeria','Escolher modelo'],['montar','Personalizar']]:[]),...(!S.cria&&atual&&pode?[['evolui','Evolução']]:[])];
  if(!abas.length)return `<h2>${eqNomeTipo(tipo)}</h2><p class="eqvTx">Essa ficha ainda não tem ${tipo==='arma'?'arma':'marionete'} de assinatura.</p>`;
  if(!abas.some(a=>a[0]===S.modo))S.modo=abas[0][0];
  const corpo={peca:()=>eqPecaHTML(f,atual),galeria:()=>eqGaleriaHTML(f,S,atual),montar:()=>eqPersonalizaHTML(f,S,atual),evolui:()=>eqEvoluiHTML(f,S,atual)}[S.modo]();
  return `<h2>${eqNomeTipo(tipo)}</h2><p class="eqvTx">${tipo==='arma'?'Uma arma só sua. Na luta, ela tem comando próprio, e a propriedade vale nesse comando.':'O seu boneco de luta. Age no seu turno e usa a sua Mente pra vida e dano. Você recebe um.'}</p>
    ${!S.cria?conflitosEquip(f).filter(()=>ehMestre()).map(t=>`<p class="aviso">${esc(t)}</p>`).join(''):''}
    ${abas.length>1?`<div class="eqvAbas" role="tablist">${abas.map(([k,n])=>`<button type="button" role="tab" data-q="modo" data-v="${k}" aria-selected="${S.modo===k}" class="${S.modo===k?'on':''}">${n}</button>`).join('')}</div>`:''}
    ${S.cria&&S.modo==='galeria'&&atual?`<div class="eqvEsc" role="status">${eqImg(eqArteDe(atual))}<span><small>Escolhida</small><b>${esc(atual.nome)}</b></span></div>`:''}
    <div class="eqvCorpo" role="tabpanel">${corpo}</div>${S.cria&&S.modo==='galeria'&&atual?eqComandosHTML(f,atual):''}`;
}
function eqTudoHTML(f,cria){
  const S=eqEstado(f,cria),P=kitPendente(f),item=P.find(x=>x.que==='item'),nk=P.find(x=>x.que==='ninken'),dono=cria||podeIni(f),ped=eqPedidos(f).some(p=>p.eqv.k==='item');
  const peca=eqPecaPainelHTML(f,S);
  return `${peca?`<section class="bloco eqv" data-eqv>${peca}</section>`:''}${nk&&dono?eqNinkenHTML(f,S,cria):''}${item?eqItemHTML(f,item,cria?'<p class="eqvSelo">Entra na bolsa</p>':ehMestre()?'<button type="button" class="bt pri" data-q="item">Entregar</button>':dono?`<button type="button" class="bt pri" data-q="pede" data-k="item" data-v="1"${ped?' disabled':''}>${ped?'Pedido enviado':'Pedir ao mestre'}</button>`:''):''}`;
}
const temEquipFicha=f=>!!classeEquipamento(f)||kitPendente(f).length>0&&podeIni(f);
const equipCriacaoHTML=f=>{const h=eqTudoHTML(f,true);return h?`<div class="eqvHost">${h}</div>`:''};
/* o que falta pra terminar a criação */
const equipCriacaoFalta=f=>classeEquipamento(f)&&!validaEquipamento(f,f.equipamento)?(f.cls==='ken'?'Escolha um modelo ou monte a sua arma.':'Escolha um modelo ou feche a montagem da marionete.'):f.cla==='inuzuka'&&!f._nk?.mid?'Escolha o seu ninken.':'';
function equipCriacaoFecha(f,agora){
  if(classeEquipamento(f))concedeEquip(f,agora);else delete f.equipamento;
  entregaItem(f,agora);if(f.cla==='inuzuka')entregaNinken(f,f._nk?.mid,f._nk?.nome);delete f._nk;eqTela={};
}
function ligaEquip(f,cria,re){
  const H=$(cria?'#novo .eqvHost':'#fichaCorpo .eqvHost');if(!H)return;const S=eqEstado(f,cria);
  const pinta=foco=>{const y=[...H.querySelectorAll('.eqvPassos,.eqvAbas')].map(x=>x.scrollLeft);H.innerHTML=eqTudoHTML(f,cria);H.querySelectorAll('.eqvPassos,.eqvAbas').forEach((x,i)=>{x.scrollLeft=y[i]||0;const o=$('.on',x);if(o&&(o.offsetLeft+o.offsetWidth>x.scrollLeft+x.clientWidth||o.offsetLeft<x.scrollLeft))x.scrollLeft=o.offsetLeft-12});if(foco)H.querySelector(foco)?.focus({preventScroll:true})};
  /* na criação o rascunho já é a escolha: não precisa de botão de salvar */
  const grava=()=>{if(!cria)return;const v=S.r?validaEquipamento(f,{...S.r,nome:S.r.nome.trim()||(S.r.tipo==='arma'?EQ_ARMAS[S.r.ta].n+(f.nome?' de '+f.nome:''):'Marionete'+(f.nome?' de '+f.nome:''))}):null;if(v&&!(v.tipo==='marionete'&&!v.pecas))f.equipamento=v;else delete f.equipamento};
  const texto=e=>{const t=e.target;if(t.name==='nkNome'){(cria?f._nk:S.nk).nome=t.value;return}if(t.name==='eqCobra'){S.gratis=!t.checked;return}
    if(!S.r)return;if(t.name==='eqNome'){S.r.nome=t.value;for(const [k,n] of [['assinatura',S.r.tipo==='arma'?t.value:''],['assinatura-arr','Arremessar '+t.value]]){const b=H.querySelector(`[data-eqnome="${k}"]`);if(b&&n)b.textContent=n}}
    else if(t.name==='eqHist')S.r.detalhes=t.value;else if(t.name==='eqModelo')S.r.modelo=t.value;else return;grava()};
  H.oninput=texto;H.onchange=e=>{if(['eqCobra'].includes(e.target.name))texto(e)};
  H.onclick=e=>{
    const b=e.target.closest('[data-q]');if(!b||b.disabled||!(cria||podeIni(f)))return;const {q,v,k}=b.dataset,foco=`[data-q="${q}"][data-v="${CSS.escape(v||'')}"]`,agora=Date.now(),R=S.r;
    if(b.getAttribute('aria-disabled')==='true'){toast($('em',b)?.textContent||'Não dá pra usar aqui.');return}
    if(q==='modo'){S.modo=v;S.passo=0;S.mont=null;if(v==='montar'&&!cria)S.r=null;if(v==='montar'&&cria){S.r=null;const a=validaEquipamento(f,f.equipamento);S.r=a?eqAdivinha(a):eqVazio(f);grava()}toca('aba');return pinta(foco)}
    if(q==='passo'){S.passo=+v;toca('aba');return pinta(`.eqvPassos [data-v="${v}"]`)}
    if(q==='usa'){const n=usaModelo(f,v,cria?null:f.equipamento);if(!n)return;S.r=null;
      if(cria){f.equipamento=n;sfx('ok');return pinta('.eqvAbas .on')}
      trocaEquip(f,n,agora,ehMestre()&&eqFechado(f.equipamento)?'pelo mestre':'');S.modo='peca';sfx('ok');toast(n.nome+' está com você.');return re()}
    if(q==='ta'){const A=EQ_ARMAS[v];R.ta=v;R.mat=A.mats.includes(R.mat)?R.mat:A.mats.includes('aco')?'aco':A.mats[0];const P=eqProps(v,R.mat);if(!P.includes(R.propriedade))R.propriedade=P[0];R.modelo=A.n;R.material=EQ_MATS[R.mat].n;R.art=A.arts[0];delete R.mid;grava();sfx('hover');return pinta(foco)}
    if(q==='mat'){R.mat=v;R.material=EQ_MATS[v].n;const P=eqProps(R.ta,v);if(!P.includes(R.propriedade))R.propriedade=P[0];grava();sfx('hover');return pinta(foco)}
    if(q==='prop'){R.propriedade=v;grava();sfx('hover');return pinta(foco)}
    if(q==='art'){R.art=v;grava();sfx('hover');return pinta(foco)}
    if(q==='peca'){if(S.modo==='evolui')S.mont=eqTroca(S.mont,v,f.equipamento.evo);else{R.pecas=eqTroca(R.pecas,v,R.evo);const m=eqModelo(R.mid);if(m&&String(eqMontagem(m.pecas))!==String(eqMontagem(R.pecas))){delete R.mid;R.modelo='Montagem própria'}const c=eqDoGrupo(R.pecas,'casco')[0];if(c)R.material=EQ_PECAS[c].n;grava()}sfx('hover');return pinta(foco)}
    if(q==='salva'){if(!R.nome.trim()){toast('Dê um nome à peça.');return H.querySelector('[name=eqNome]')?.focus()}const n=trocaEquip(f,R,agora,ehMestre()&&eqFechado(f.equipamento)?'pelo mestre':'');if(!n)return toast('Confira a montagem.');S.r=null;S.modo='peca';sfx('ok');toast('Equipamento salvo.');return re()}
    if(q==='evolui'){if(!ehMestre())return;const o={agora,cobra:!S.gratis,forca:true},r=k==='pecas'?trocaPecas(f,v.split(','),o):evoluiEquip(f,k,v,o);if(r.erro)return toast(r.erro);eqFechaPedido(f,k,v);S.mont=null;S.modo='peca';sfx('gongo');toast(f.equipamento.nome+' evoluiu.');return re()}
    if(q==='pede'){eqPede(f,k,v,agora);sfx('ok');toast('Pedido enviado ao mestre.');return re()}
    if(q==='item'){if(!ehMestre()||!entregaItem(f,agora))return;eqFechaPedido(f,'item','1');sfx('ok');toast('Entregue. Está na bolsa.');return re()}
    if(q==='nk'){(cria?f._nk:S.nk).mid=v;sfx('ok');return pinta(foco)}
    if(q==='nkSalva'){if(!entregaNinken(f,S.nk.mid,S.nk.nome))return;S.nk=null;sfx('ok');toast('O ninken está em Parceiros.');return re()}
  };
}
/* ---------- pedidos: um toque do mestre aplica ---------- */
function eqPedeTxt(f,k,v){
  const n=f.equipamento?.nome||'';if(k==='item')return 'Receber o item do clã: '+(kitPendente(f).find(x=>x.que==='item')?.n||'');
  if(k==='modelo')return `Trocar ${n} pelo modelo ${eqModelo(v)?.nome}`;if(k==='pecas')return `${n}: trocar as peças pra ${v.split(',').map(p=>EQ_PECAS[p]?.n).join(', ')}`;
  const o=opcoesEvolucao(f).find(x=>x.k===k&&String(x.v)===String(v));return `${n}: ${o?.n||'melhoria'} (${eqNum(o?.custo||0)} ryō)`;
}
function eqPede(f,k,v,agora){
  if(eqPedidos(f).some(p=>p.eqv.k===k&&String(p.eqv.v)===String(v)))return;
  (f.pedidos=f.pedidos||[]).push({id:'pd'+agora.toString(36),em:agora,tipo:'equip',txt:eqPedeTxt(f,k,v),st:'pendente',eqv:{k,v:String(v)}});
}
const eqFechaPedido=(f,k,v)=>{for(const p of eqPedidos(f))if(p.eqv.k===k&&String(p.eqv.v)===String(v))p.st='aprovado'};
function pedidoEquip(f,p){
  const {k,v}=p.eqv||{},agora=Date.now();
  if(k==='item')return entregaItem(f,agora)?{ok:true}:{erro:'Esse item já foi entregue.'};
  if(k==='modelo'){const n=usaModelo(f,v,f.equipamento);if(!n)return {erro:'Modelo de outra classe.'};trocaEquip(f,n,agora,'pelo mestre');return {ok:true}}
  if(k==='pecas')return trocaPecas(f,String(v).split(','),{agora});
  return evoluiEquip(f,k,v,{agora});
}
/* ---------- ficha ---------- */
EXTRA_ABA.equip.html=f=>{const h=eqTudoHTML(f,false);return (h?`<div class="eqvHost">${h}</div>`:'')+laminaHTML(f)};
{const b0=EXTRA_ABA.equip.bind;EXTRA_ABA.equip.bind=(f,re)=>{b0(f,re);ligaEquip(f,false,re)}}
/* abre a ficha: liga o que já existia à origem, uma vez, sem duplicar */
{const r0=rFicha;rFicha=function(){const f=fichas.find(x=>x.id===fAtual);if(f&&podeIni(f))vinculaEquip(f);return r0.apply(this,arguments)}}
