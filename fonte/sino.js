/* ===== TESTE DO SINO: a tela ===== */
const SINO_SVG='<svg viewBox="0 0 48 56" aria-hidden="true"><path class="fita" d="M24 2c-7 0-8 8 0 12 8-4 7-12 0-12z"/><path class="corpo" d="M24 13c11 0 18 8 18 19S35 52 24 52 6 43 6 32s7-19 18-19z"/><path class="risco" d="M7 31h34M24 34v12"/><circle class="furo" cx="24" cy="36" r="3.6"/><path class="luz" d="M13 25c2-4 5-6 8-6"/></svg>';
{const ag=MOTOR.agir;MOTOR.agir=function(A,acao){const r=ag.apply(this,arguments);if(r?.ok&&A?.sino)sinoAgiu(A,acao);return r}}
{const p=document.createElement('section');p.id='a7Sino';p.hidden=true;p.setAttribute('aria-label','Teste do sino');$('#arena .arWorkspace').append(p);
 p.addEventListener('click',e=>{const b=e.target.closest('[data-sn]');if(!b||!AR?.sino)return;const k=b.dataset.sn;
  if(k==='pega')return sinoAbre();if(k==='fecha'){sinoVi=AR.id+AR.sino.fim;return sinoPinta(null)}
  if(!ehMestre())return;if(k==='fim')return sinoEncerra();if(k==='sino')return sinoMexe();
  if(k==='volta'){snapshot();AR.sino.fim='';delete AR.sino.fala;MOTOR.log(AR,'鈴 O mestre reabriu o teste.');salvaAR();rArena();return}
  if(k==='sai')return sinoFechaArena(b)})}
let sinoVi='';
function sinoPinta(){
  const E=$('#a7Sino');if(!E)return;if(!AR?.sino||!(AR.ordem||[]).length){E.hidden=true;E.__h='';return}
  E.hidden=false;const S=AR.sino,M=ehMestre(),s=sinoSensei(AR),falta=sinoFalta(AR),pr=sinoPronto(AR),v=MOTOR.daVez(AR);
  E.classList.toggle('fim',!!S.fim);
  if(S.fim){
    if(sinoVi===AR.id+S.fim&&!M){E.hidden=true;return}
    const ok=S.fim==='ok',L=AR.comb.filter(c=>s&&c.lado!==s.lado&&!c.mestreDe);
    a7Poe(E,`<div class="snRes ${ok?'ok':'nao'}"><b class="snKj" aria-hidden="true">${ok?'合格':'失格'}</b><h2>${ok?'Time aprovado':'Time reprovado'}</h2>${S.fala?`<p>“${esc(S.fala)}”<small>${esc(s?.nome||'Sensei')}</small></p>`:''}
      <ul>${L.map(c=>{const t=S.stat[c.id]||{t:0,a:0};return `<li>${a7Foto(c)}<b>${esc(c.nome)}</b><small>${S.com.includes(c.id)?'pegou o sino':c.caido?'foi pro toco':'sem sino'}${t.a?` · ajudou ${t.a}×`:''}</small></li>`}).join('')}</ul>
      <div>${M?'<button type="button" class="bt pri" data-sn="sai">Fechar a arena</button><button type="button" class="bt" data-sn="volta">Voltar pro teste</button>':'<button type="button" class="bt pri" data-sn="fecha">Continuar</button>'}</div></div>`);return}
  const pode=v&&podeAgir(v)&&s&&v.lado!==s.lado,k=pode?sinoConta(AR,v):null;
  a7Poe(E,`<div class="snSol${falta<=2?' quase':''}" style="--p:${Math.max(0,Math.min(1,1-falta/S.prazo))}"><i aria-hidden="true"></i><span><b>${falta||0}</b><small>${falta===1?'rodada':'rodadas'} até<br>o meio-dia</small></span></div>
    <ul class="snSinos">${Array.from({length:S.n},(_,i)=>{const c=a7C(S.com[i]);return `<li class="${c?'pego':''}">${SINO_SVG}${c?a7Foto(c):''}<small>${c?esc(a7Nome(c)):'no cinto'}</small></li>`}).join('')}</ul>
    ${pr?`<p class="snAv">${{todos:'Acabaram os sinos.',tempo:'Deu meio-dia.',caiu:'Ninguém mais de pé.'}[pr]}</p>`:pode&&!k.erro?`<button type="button" class="bt pri" data-sn="pega">Pegar o sino <em>${k.chance}%</em></button>`:''}
    ${M?`<div class="snM"><button type="button" class="bt mini${pr?' pri':''}" data-sn="fim">Dar o resultado</button><button type="button" class="bt mini" data-sn="sino">Mexer</button></div>`:''}`);
}
/* folha pra tentar: o player manda o dado pro mestre, o mestre resolve na hora */
function sinoAbre(ped){
  const a=MOTOR.daVez(AR);if(!a||!podeAgir(a))return toast('Espere a sua vez.');const k=sinoConta(AR,a);if(k.erro)return toast(k.erro);
  if(a7Restam(a)<1)return toast('Sem ações neste turno.');const dm=a7Dist(a,k.s),longe=Number.isFinite(dm)&&dm>SINO_PERTO,M=ehMestre();
  if(longe&&!M)return toast(`Chega mais perto: tá a ${a7Metros(a,k.s)} (o máximo é ${SINO_PERTO} m).`);
  const m=modal(`<h2>Pegar o sino</h2><div class="snFolha">${SINO_SVG}<div><p><b>${esc(a.nome)}</b> contra <b>${esc(k.s.nome)}</b>. Gasta 1 ação.</p>${longe?`<p class="snLonge">Tá a ${a7Metros(a,k.s)}: pela regra seria até ${SINO_PERTO} m.</p>`:''}
    <p class="snConta">d20 <b>${k.b<0?'−':'+'}${Math.abs(k.b)}</b> contra <b>DT ${k.dt}</b><em>${k.chance}% de chance</em></p>${k.notas.length?`<ul>${k.notas.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}
    ${k.ajudas.length?'':`<p class="trv">Ninguém distraiu o sensei ainda. Cada colega que agir contra ele antes soma +${SINO_AJUDA}.</p>`}</div></div>
    <div class="snDado"><label>d20 que saiu<input id="snD" type="number" inputmode="numeric" min="1" max="20" value="${ped?.d||''}" placeholder="${dadoOrigem()==='dc'?'do Discord':'vazio rola'}"></label><button type="button" class="bt pri" id="snVai">${ped?.d?'Resolver':'Rolar e tentar'}</button><button type="button" class="bt" data-fecha>Cancelar</button></div>`);
  m.classList.add('a7M');const D=$('#snD',m),V=$('#snVai',m);D.oninput=()=>{V.textContent=D.value?(M?'Resolver':'Tentar com esse dado'):'Rolar e tentar'};
  V.onclick=async()=>{
    let d=Math.trunc(+D.value)||0;if(D.value&&(d<1||d>20))return toast('O d20 vai de 1 a 20.');if(!d&&dadoOrigem()==='dc')return D.focus(),toast('Digite o d20 que saiu no Discord.');
    V.disabled=true;const id=a.id,luta=AR.id;
    try{
      if(!M){const r=await rolaDadoDaMesa(20,1,0,d||undefined);d=r?.valores?.[0]||d;await enviaFeedMesa('chat',{canal:'geral',texto:`${a.nome} · Pegar o sino → ${k.s.nome} · d20 ${d}. Aguardando resolução do mestre.`});A7.enviado={turno:turnoMesa(a),txt:'Pegar o sino'};m.remove();toast('Jogada enviada à mesa.');a7Pinta();return}
      if(!d)d=1+Math.floor(Math.random()*20);if(AR?.id!==luta||MOTOR.daVez(AR)?.id!==id){m.remove();return toast('O turno mudou.')}
      snapshot();const r=sinoTenta(AR,id,d);if(!r.ok){V.disabled=false;return toast(r.erro)}
      if(ped)A7.usados.add(ped.id);AR.rolagem={t:Date.now(),quem:a.nome,tec:'Pegar o sino',atk:{d,b:r.b,tot:r.tot},def:null,alvo:r.s.nome,res:r.pegou?'acertou':'falha',origem:dadoOrigem()};
      m.remove();if(r.pegou){sfx('ok');if(typeof fxLetreiro==='function')fxLetreiro(a.nome,'PEGOU O SINO!','')}
      const c=MOTOR.achar(AR,id);if(c&&a7Restam(c)<1)passaVez();salvaAR();rArena();
    }catch(x){V.disabled=false;toast(x.message)}};
  if(!ped)V.focus();
}
/* mestre muda com quem está cada sino, o prazo e a dificuldade no meio do teste */
function sinoMexe(){
  const S=AR.sino,s=sinoSensei(AR),G=AR.comb.filter(c=>s&&c.lado!==s.lado&&!c.mestreDe);
  const m=modal(`<h2>Mexer no teste</h2><div class="campos">${Array.from({length:S.n},(_,i)=>`<div class="campo"><label for="snQ${i}">Sino ${i+1}</label><select id="snQ${i}" data-q><option value="">No cinto do sensei</option>${G.map(c=>`<option value="${esc(c.id)}"${S.com[i]===c.id?' selected':''}>${esc(c.nome)}</option>`).join('')}</select></div>`).join('')}</div>
    <div class="campos">${sinoCampos(S)}</div><div class="ljPe"><button type="button" class="bt pri" data-ok>Salvar</button><button type="button" class="bt" data-fecha>Cancelar</button></div>`);
  $('[data-ok]',m).onclick=()=>{snapshot();const novo=sinoLe(m);S.com=[...new Set($$('[data-q]',m).map(x=>x.value).filter(Boolean))].slice(0,novo.n);Object.assign(S,novo);MOTOR.log(AR,'鈴 O mestre mexeu no teste do sino.');salvaAR();m.remove();rArena()};
}
const sinoCampos=S=>`<div class="campo"><label>Quantos sinos<input type="number" min="1" max="9" data-sc="n" value="${S.n}"></label></div><div class="campo"><label>Meio-dia na rodada<input type="number" min="1" max="60" data-sc="prazo" value="${S.prazo}"></label></div><div class="campo"><label>Sensei pega<select data-sc="dt">${[['leve','Leve (DT 16)'],['normal','Normal (DT 18)'],['duro','Pesado (DT 20)']].map(([k,n])=>`<option value="${k}"${S.dt===k?' selected':''}>${n}</option>`).join('')}</select></label></div>`;
const sinoLe=m=>{const v=k=>$(`[data-sc="${k}"]`,m)?.value;const n=sinoNovo({n:v('n'),prazo:v('prazo'),dt:v('dt')});return {n:n.n,prazo:n.prazo,dt:n.dt}};
function sinoEncerra(){
  const S=AR.sino,s=sinoSensei(AR),G=AR.comb.filter(c=>s&&c.lado!==s.lado&&!c.mestreDe),aj=G.reduce((t,c)=>t+(S.stat[c.id]?.a||0),0),n=S.com.length;
  const m=modal(`<h2>Dar o resultado</h2><p>${n?`${n} de ${S.n} sino${S.n>1?'s':''} na mão do time`:'Ninguém pegou sino'}, ${aj?`${aj} brecha${aj>1?'s':''} aberta${aj>1?'s':''} pelos colegas`:'cada um por si'}. Quem decide é você: pegar o sino nunca foi o teste inteiro.</p>
    <ul class="snLista">${G.map(c=>{const t=S.stat[c.id]||{t:0,a:0};return `<li>${a7Foto(c)}<b>${esc(c.nome)}</b><span>${t.t} tentativa${t.t===1?'':'s'}</span><span>${t.a} ajuda${t.a===1?'':'s'}</span><span>${S.com.includes(c.id)?'com sino':c.caido?'no toco':'sem sino'}</span></li>`}).join('')}</ul>
    <div class="campo"><label for="snF">O que ${esc(s?.nome||'o sensei')} diz <small>(opcional, o time lê)</small></label><textarea id="snF" rows="2" maxlength="400"></textarea></div>
    <label class="aChk"><input type="checkbox" id="snJ" checked> Se passar, deixar a matéria pronta no rascunho do jornal</label>
    <div class="ljPe"><button type="button" class="bt pri" data-r="ok">Aprovar o time</button><button type="button" class="bt red" data-r="nao">Reprovar</button><button type="button" class="bt" data-fecha>Continuar o teste</button></div>`);
  $$('[data-r]',m).forEach(b=>b.onclick=()=>{if(!AR?.sino)return m.remove();snapshot();const ok=b.dataset.r==='ok',f=$('#snF',m).value.trim();AR.sino.fim=b.dataset.r;if(f)AR.sino.fala=f;MOTOR.log(AR,`鈴 ${ok?'合格 O time passou no teste do sino!':'失格 O time não passou desta vez.'}`);
    if(ok&&$('#snJ',m).checked){const q=G.map(c=>fichas.find(x=>x.id===c.fichaId)).filter(Boolean);try{noticiaDaMissao(MISSOES_ARCO.find(x=>x.id==='arco-guizos'),q)}catch(e){}}
    salvaAR();m.remove();sfx(ok?'gongo':'corte');rArena()});
}
async function sinoFechaArena(b){b.disabled=true;try{await encerraLuta(AR);toast('Arena fechada. As fichas ficaram como estavam antes do teste.')}catch(e){b.disabled=false;toast(e.message||'Não deu pra fechar a arena.')}}
