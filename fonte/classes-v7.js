/* Classes na luta: os golpes e botões que cada classe tem, num lugar só.
   A regra mora no motor; aqui é só a tela. Os botões funcionam onde quer que sejam desenhados (cartão, painel ou outro lugar). */
const ESTILO_KEN_TX={final:['Golpe final','1x por luta · os 2 estilos juntos, +30% de dano'],rapido:['Corte rápido','+1 golpe com metade do dano'],pesado:['Corte pesado','+30% de dano'],defensivo:['Corte defensivo','apara o próximo golpe físico'],elemental:['Corte elemental','leva a sua natureza']};
/* golpes prontos que entram na lista de ataques */
function golpesDeClasse(c){
  const s=c?.st,L=[];if(!s||c.mestreDe)return L;
  if(s.cls==='ken'&&(s.assin||0)>=1&&!MOTOR.temC(c,'Desarmado'))
    for(const [k,[n,sub]] of Object.entries(ESTILO_KEN_TX))if(k==='final'?(s.assin||0)>=2&&s.lamina?.length===2&&!c.usos?.golpeFinal:!s.lamina?.length||s.lamina.includes(k))
      L.push({k:'ken-'+k,tipo:'arma',nomeTec:'',n,ic:'剣',sub:k==='elemental'&&s.els?.length?'leva '+EL[s.els[0]]:sub,estilo:k});
  if(s.cls==='tai'&&!c.usos?.folha)L.push({k:'folha',tipo:'soco',nomeTec:'',n:'Folha Rodopiante',ic:'葉',sub:'soco que quebra a guarda · 1x por turno',folha:true});
  if(s.cls==='iya'&&!c.usos?.bisturi)L.push({k:'bisturi',tipo:'soco',nomeTec:'',n:'Bisturi de Chakra',ic:'医',sub:'−2 nas ações físicas do alvo por 3 turnos · 1x por luta',bisturi:true});
  if(s.cls==='kug')L.push({k:'armadilha',tipo:'arma',nomeTec:'',n:'Armadilha',ic:'罠',sub:'+2 de classe · à distância',armadilha:true,distancia:true});
  return L;
}
/* o que o texto da classe promete e só o mestre pode julgar */
const lembretesDeClasse=autor=>autor?.mestreDe?[]:lembretesCls(autor?.st?.cls,autor?.st?.assin);
/* botões que não gastam ação (ou que o mestre marca), pro lutador c */
function botoesDeClasse(c){
  if(!AR||!ehMestre()||!c||c.caido)return '';
  const s=c.st,b=[],vez=MOTOR.turnoDe(AR,c),bt=(k,t,ti)=>b.push(`<button type="button" class="bt mini" data-clh="${k}" data-clid="${esc(c.id)}" title="${esc(ti)}">${t}</button>`);
  if(!c.mestreDe){
    if(s.cls==='shi')b.push(`<select class="mini" data-clpo="${esc(c.id)}" aria-label="Postura de ${esc(c.nome)}">${[['','Sem postura'],['muralha','Muralha'],['contra','Contra-golpe']].map(([k,n])=>`<option value="${k}"${(c.postura||'')===k?' selected':''}>${n}</option>`).join('')}</select>`);
    if(s.cls==='kag'){
      if(c.oculto)bt('descobre','Foi descoberto','Achado sem ter atacado: −2 na defesa até o próximo turno dele');
      else{if(vez&&!c.seq&&!c.usos?.oculto)bt('oculto','Entrar no Oculto','Teste de sumir no começo do turno, sem gastar ação');
        if(!c.usos?.fumaca)bt('fumaca','Bomba de Fumaça','Some sem teste, 1x por luta')}
    }
    if(s.cls==='chi'){if(c.planos)bt('plano',`Usar plano (${c.planos})`,'+2 num aliado, −2 num inimigo, ou um aliado age na hora');
      if((c.nTurno||0)<=1&&!c.usos?.surpresa)bt('surpresa','Pego de surpresa','Pensa Demais: perde 1 ação no primeiro turno')}
    if(s.cls==='ken')bt('arma',MOTOR.temC(c,'Desarmado')?'Pegar arma':'Desarmar','Desarmado perde o +2 da classe, não apara e o dano físico cai pela metade');
    if(s.cls==='nin'&&(s.assin||0)>=2&&!c.usos?.semSelos)bt('selos',c.semSelosProx?'Cancelar sem selos':'Jutsu sem selos','O próximo jutsu é ação livre, 1x por luta');
  }
  if(vez&&c.seq<MOTOR.acoesDe(c)&&AR.comb.some(m=>m.parceiro==='marionete'&&!m.caido&&MOTOR.hostil(c,m)&&!MOTOR.temC(m,'Fios cortados')))bt('fios','Cortar fios','Teste contra o Chakra do dono, gasta 1 ação');
  return b.join('');
}
/* pede o d20 (a mesa rola no Discord): vazio, o site rola */
function dadoDeClasse(titulo,texto,faz,extra=''){
  const m=modal(`<form><h2>${esc(titulo)}</h2><p>${esc(texto)}</p>${extra}<label class="campo">d20 <small>(vazio: o site rola)</small><input name="d" type="number" min="1" max="20" inputmode="numeric"></label><button class="bt pri">Confirmar</button> <button type="button" class="bt" data-fecha>Cancelar</button></form>`);
  $('form',m).onsubmit=e=>{e.preventDefault();const F=e.currentTarget.elements,d=+F.d.value||0,alvo=F.alvo?.value;m.remove();faz(d,alvo)};
}
function fazDeClasse(id,fn){
  const c=AR&&MOTOR.achar(AR,id);if(!ehMestre()||!c)return;
  snapshot();const e=fn(c);if(e){arHist.pop();toast(e);rArena();return}
  if(MOTOR.daVez(AR)?.id===id&&c.seq>0&&c.seq>=MOTOR.acoesDe(c))passaVez();
  salvaAR();toca('aba');rArena();
}
const CLASSE_FAZ={
  descobre:id=>fazDeClasse(id,c=>MOTOR.descobre(c,t=>MOTOR.log(AR,t))),
  fumaca:id=>fazDeClasse(id,c=>MOTOR.fumaca(AR,c)),
  selos:id=>fazDeClasse(id,c=>MOTOR.semSelos(AR,c)),
  surpresa:id=>fazDeClasse(id,c=>MOTOR.surpresa(AR,c)),
  arma:id=>fazDeClasse(id,c=>{if(MOTOR.temC(c,'Desarmado'))c.cond=c.cond.filter(k=>k.n!=='Desarmado');else MOTOR.poeCond(c,'Desarmado',99);MOTOR.log(AR,`刃 ${c.nome} ${MOTOR.temC(c,'Desarmado')?'perdeu a arma':'pegou a arma de volta'}.`)}),
  oculto:id=>dadoDeClasse('Entrar no Oculto','d20 +2 da classe +1 do turno, contra 10. Uma tentativa por turno.',d=>fazDeClasse(id,c=>MOTOR.entraOculto(AR,c,d))),
  fios(id){
    const c=MOTOR.achar(AR,id),L=AR.comb.filter(m=>m.parceiro==='marionete'&&!m.caido&&MOTOR.hostil(c,m));if(!L.length)return;
    dadoDeClasse('Cortar os fios','Gasta 1 ação. Se passar, a marionete não age nem protege até o fim do próximo turno do dono.',(d,alvo)=>fazDeClasse(id,x=>MOTOR.cortaFios(AR,x,MOTOR.achar(AR,alvo),d)),
      `<label class="campo">Marionete<select name="alvo">${L.map(m=>{const dono=MOTOR.achar(AR,m.mestreDe);return `<option value="${esc(m.id)}">${esc(m.nome)} · DT ${MOTOR.dtFios(dono)}</option>`}).join('')}</select></label>`);
  },
  plano(id){
    const c=MOTOR.achar(AR,id),L=AR.comb.filter(x=>!x.caido&&visivelArena(x));
    const m=modal(`<h2>Usar plano</h2><p>Conte o gatilho e escolha quem ele pega. O dado é o próximo que a pessoa rolar, de ataque ou de defesa.</p><div class="aAlvos">${L.map(x=>x.lado===c.lado?`<button type="button" data-clpl="${esc(x.id)}|2">${esc(x.nome)} (+2)</button>${x.id!==c.id&&!x.mestreDe&&AR.ordem.indexOf(x.id)>AR.vez?`<button type="button" data-clpl="${esc(x.id)}|age">${esc(x.nome)} age na hora</button>`:''}`:`<button type="button" data-clpl="${esc(x.id)}|-2">${esc(x.nome)} (−2)</button>`).join('')}</div><button class="bt" data-fecha style="margin-top:10px">Cancelar</button>`);
    $$('[data-clpl]',m).forEach(b=>b.onclick=()=>{const [al,v]=b.dataset.clpl.split('|');m.remove();fazDeClasse(id,x=>MOTOR.usaPlano(AR,x,MOTOR.achar(AR,al),v==='age'?v:+v))});
  },
};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-clh]');if(!b)return;e.stopPropagation();CLASSE_FAZ[b.dataset.clh]?.(b.dataset.clid)},true);
document.addEventListener('change',e=>{const s=e.target.closest?.('[data-clpo]');if(s)fazDeClasse(s.dataset.clpo,c=>MOTOR.postura(AR,c,s.value))},true);
/* escolha dos 2 estilos na ficha do Kenjutsu */
function laminaHTML(f){
  if(f?.cls!=='ken')return '';const tem=laminaDe(f),abre=(+f.assin||0)>=1,ed=podeIni(f);
  return `<section class="bloco equipFicha"><h2>Estilo da Lâmina</h2><p>${abre?'Monte o seu estilo com 2 dos 4. Na luta, cada golpe de arma usa um deles.':'Abre quando a maestria da assinatura chega no Intermediário. Você já pode deixar escolhido.'}</p>
    <fieldset class="fichaCampos"${ed?'':' disabled'}>${Object.entries(ESTILO_KEN_TX).map(([k,[n,sub]])=>`<label class="aChk" style="min-height:44px"><input type="checkbox" style="flex:none;width:20px;height:20px" name="lamina" value="${k}"${tem.includes(k)?' checked':''}> <span><b>${n}</b> · ${sub}</span></label>`).join('')}</fieldset></section>`;
}
{const base=EXTRA_ABA.equip,h0=base.html,b0=base.bind;
 base.html=f=>h0(f).replace('</form>','</form>'+laminaHTML(f));
 base.bind=(f,re)=>{b0(f,re);for(const i of $$('[name="lamina"]'))i.onchange=()=>{
   const L=$$('[name="lamina"]').filter(x=>x.checked).map(x=>x.value);if(L.length>2){i.checked=false;return toast('São 2 estilos. Tire um antes.')}
   f.lamina=L;salvar();toast(L.length===2?'Estilo montado.':'Falta escolher '+(2-L.length)+'.')}}}

/* Exausto que veio do Além do Limite: o mestre diz quantos turnos dura */
function pedeExausto(){
  if(!AR||!ehMestre()||atual!=='arena'||document.querySelector('.modal'))return;
  const c=AR.comb.find(x=>x.cond.some(k=>k.n==='Exausto'&&k.pede));if(!c)return;
  const m=modal(`<h2>${esc(c.nome)} ficou Exausto</h2><p>O estágio acabou. Quantos turnos dura? Enquanto isso, perde a ação extra da Agilidade e os jutsus custam +25%.</p><div class="campo"><label for="exT">Turnos</label><input id="exT" type="number" inputmode="numeric" min="0" max="98" value="2"></div><div class="aBts"><button type="button" class="bt pri" data-ex="n">Aplicar</button><button type="button" class="bt" data-ex="99">Até descansar</button></div>`);
  $$('[data-ex]',m).forEach(b=>b.onclick=()=>{
    const x=MOTOR.achar(AR,c.id),k=x?.cond.find(q=>q.n==='Exausto');if(!k){m.remove();return}
    const n=b.dataset.ex==='99'?99:Math.max(0,Math.min(98,Math.round(+$('#exT',m).value)||0));snapshot();delete k.pede;
    if(n)k.t=n;else x.cond=x.cond.filter(q=>q!==k);
    MOTOR.log(AR,n===99?`疲 ${x.nome} fica Exausto até descansar.`:n?`疲 ${x.nome} fica Exausto por ${n} turno(s).`:`疲 ${x.nome} não ficou Exausto.`);
    salvaAR();m.remove();rArena()});
}
{const rA=rArena;rArena=function(){const r=rA.apply(this,arguments);setTimeout(pedeExausto,900);return r}}
