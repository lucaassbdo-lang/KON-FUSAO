const rotulosQueda={
  pendente:'Aguardando a DT do mestre', pronto:'Teste pronto', estavel:'Estável · incapacitado',
  critico:'Em risco', retirado:'Fora da luta · aguarda resgate',
};
const vistosQueda=new Set(), filaQueda=[];
let animandoQueda=false, travaRolagemQueda=false;

function mostraRolagensQueda(){
  for(const e of AR?.rolagensQueda||[]){
    if(vistosQueda.has(e.id)||Date.now()-e.em>30000)continue;
    vistosQueda.add(e.id);
    filaQueda.push({luta:AR.id,e});
  }
  animaProximaQueda();
}

function animaProximaQueda(){
  if(animandoQueda||!filaQueda.length)return;
  const {luta,e}=filaQueda.shift();
  if(atual!=='arena'||AR?.id!==luta){animaProximaQueda();return}
  const painel=document.createElement('section');
  painel.className='quedaRolagem';
  painel.setAttribute('role','status');
  const tei=(e.bonus||0)-(e.atende||0),bonus=(tei>0?' + '+tei+' de Teimosia':'')+(e.atende?' + '+e.atende+' de Medicina de Campo':'')+(e.classe?' + 1 de Baransu':'')+(e.socorro?' · atendido, −5 na DT':'');
  painel.innerHTML=`<strong>Teste de queda · ${esc(e.nome)}</strong><b class="quedaDado">${e.dado}</b>
    <span>d20 ${e.dado}${bonus} · DT ${e.dt}</span>
    <strong>${e.passou?'Estável · incapacitado':'Em risco · 3 turnos para resgate'}</strong>`;
  document.body.append(painel);
  animandoQueda=true;
  if(comEfeitos())$('.quedaDado',painel).animate([
    {transform:'rotate(-115deg) scale(.5)',opacity:.4},
    {transform:'rotate(12deg) scale(1.14)',opacity:1,offset:.75},
    {transform:'none',opacity:1},
  ],{duration:480,easing:'ease-out'});
  setTimeout(()=>{painel.remove();animandoQueda=false;animaProximaQueda()},2500);
}

function pintaQuedas(){
  const painel=$('#quedasMesa');
  const caidos=(AR?.comb||[]).filter(c=>c.queda&&(!c.oculto||ehMestre()||podeMexer(c)));
  painel.hidden=!caidos.length;
  if(!caidos.length){painel.replaceChildren();return}
  painel.innerHTML='<h3>Testes de queda</h3><ul>'+caidos.map(c=>{
    const q=c.queda, podeRolar=q.estado==='pronto'&&podeMexer(c);
    const detalhe=q.estado==='critico'?' · '+q.turnos+(q.turnos===1?' turno':' turnos')+' para resgate':q.estado==='pronto'?' · DT '+Math.max(1,q.dt-(q.socorro?5:0)):'';
    const med=ehMestre()&&['pendente','pronto'].includes(q.estado)?AR.comb.filter(x=>!x.caido&&x.lado===c.lado&&MOTOR.perk(x,'Medicina de Campo')>=2):[];
    const salva=ehMestre()&&['pendente','pronto','critico'].includes(q.estado)?AR.comb.find(x=>!x.caido&&x.lado===c.lado&&MOTOR.perk(x,'Medicina de Campo')===3&&!x.usos?.['Medicina de Campo']):null;
    return `<li><strong>${esc(c.nome)}</strong> <span>${rotulosQueda[q.estado]||'Caído'}${detalhe}${q.socorro?' · atendido (−5 na DT)':''}</span>
      ${ehMestre()&&q.estado==='pendente'?'<button class="bt mini" data-queda="dt">Definir DT</button>':''}
      ${ehMestre()&&['pendente','pronto'].includes(q.estado)&&!q.socorro&&medicoDaVez(c)?`<button class="bt mini" data-queda="socorre">Atender (${esc(medicoDaVez(c).nome)})</button>`:''}
      ${med.length?`<label class="qAtende">Atendido por <select data-qmed="${esc(c.id)}"><option value="">ninguém</option>${med.map(x=>`<option value="${esc(x.id)}"${q.med===x.id?' selected':''}>${esc(x.nome)}</option>`).join('')}</select></label>`:q.med?`<small>atendido por ${esc(MOTOR.achar(AR,q.med)?.nome||'')}</small>`:''}
      ${salva?`<button class="bt mini" data-queda="medicina" data-qde="${esc(salva.id)}">Estabilizar (${esc(salva.nome)})</button>`:''}
      ${podeRolar?'<button class="bt mini" data-queda="rolar">Rolar d20</button>':''}
      ${ehMestre()&&['critico','retirado'].includes(q.estado)?'<button class="bt mini" data-queda="salvar">Resgatar</button>':''}</li>`;
  }).join('')+'</ul>';
  $$('[data-qmed]',painel).forEach(s=>s.onchange=()=>{const c=MOTOR.achar(AR,s.dataset.qmed);if(!c?.queda)return;snapshot();if(s.value)c.queda.med=s.value;else delete c.queda.med;salvaAR();rArena()});
  [...painel.querySelectorAll('li')].forEach((li,i)=>{
    for(const b of $$('[data-queda]',li)){
      b.onclick=()=>acaoQueda(caidos[i].id,b);
    }
  });
}

/* Palma Mística avançada: o médico da vez pode atender quem caiu do lado dele */
function medicoDaVez(caido){const v=AR&&MOTOR.daVez(AR);return v&&!v.caido&&v.lado===caido.lado&&v.st.cls==='iya'&&(v.st.assin||0)>=2&&v.seq<MOTOR.acoesDe(v)?v:null}
async function acaoQueda(id,botao){
  const luta=AR,c=luta&&MOTOR.achar(luta,id),q=c?.queda;
  if(!q)return;
  if(botao.dataset.queda==='socorre'&&ehMestre()){
    const med=medicoDaVez(c);snapshot();const e=MOTOR.socorre(luta,med,c);if(e){arHist.pop();return toast(e)}
    if(med.seq>=MOTOR.acoesDe(med))passaVez();
    salvaAR();rArena();return;
  }
  if(botao.dataset.queda==='medicina'&&ehMestre())return terminaCombate({tipo:'habil',autor:botao.dataset.qde,alvos:[id],perkNome:'Medicina de Campo',nomeTec:'Medicina de Campo',livre:true},'Caído estabilizado.');
  if(botao.dataset.queda==='dt'&&ehMestre()&&q.estado==='pendente'){
    /* +1 a cada nova queda, até 20 */
    const dtQ=Math.min(20,c.dtQueda?c.dtQueda+1:9+Math.max(1,+c.quedas||1));
    const m=modal('<h2>DT de queda</h2><form><label class="campo">Dificuldade da cena'+(c.quedas>1?' <small>('+c.quedas+'ª queda: +1 por queda, até 20)</small>':'')+'<input name="dt" type="number" min="1" max="20" value="'+dtQ+'" required></label><button class="bt pri">Confirmar DT</button> <button type="button" class="bt" data-fecha>Cancelar</button></form>');
    $('form',m).onsubmit=e=>{
      e.preventDefault();
      const atual=AR?.id===luta.id&&MOTOR.achar(AR,id);
      if(!ehMestre()||atual?.queda?.estado!=='pendente'||atual.quedas!==c.quedas){m.remove();return toast('O teste mudou.')}
      snapshot();
      Object.assign(atual.queda,{dt:Number(e.currentTarget.elements.dt.value),estado:'pronto'});atual.dtQueda=atual.queda.dt;
      MOTOR.log(AR,atual.nome+' recebeu DT '+atual.queda.dt+' no teste de queda.');
      salvaAR();m.remove();rArena();
    };
  }else if(botao.dataset.queda==='salvar'&&ehMestre()&&['critico','retirado'].includes(q.estado)){
    snapshot();
    Object.assign(q,{estado:'estavel',turnos:0});
    MOTOR.log(AR,c.nome+' foi resgatado. Continua incapacitado.');
    salvaAR();rArena();
  }else if(botao.dataset.queda==='rolar'&&q.estado==='pronto'&&podeMexer(c)&&!travaRolagemQueda){
    travaRolagemQueda=true;botao.disabled=true;
    try{
      if(NUVEM.modo==='netlify'){
        await NUVEM.envio;
        if(NUVEM.sujo||AR?.id!==luta.id)throw new Error('Aguarde a sincronização da arena.');
        const base=NUVEM.rev;
        const req=await fetch('/api/arena',{method:'POST',headers:{'content-type':'application/json',...arqHeaders(arqToken())},
          body:JSON.stringify({acao:'queda',base,luta:luta.id,combatente:id,quedas:c.quedas,...perfilMesa()})});
        const v=await req.json();
        if(!req.ok)throw new Error(v.erro||'Não foi possível rolar.');
        if(NUVEM.rev<=v.rev&&!NUVEM.sujo&&!NUVEM.salvando&&AR?.id===luta.id){
          const eraS=JSON.stringify(AR);NUVEM.rev=v.rev;NUVEM.baseS=v.s;AR=leArena(v.s);anotaRemoto(eraS);
        }
        NUVEM.acorda?.();
      }else{
        if(ehMestre())snapshot();
        rolaQueda(luta,c,MOTOR.d20());
        if(ehMestre())salvaAR();
      }
      rArena();
    }catch(err){toast(err.message);NUVEM.acorda?.()}
    finally{travaRolagemQueda=false;botao.disabled=false}
  }
}
