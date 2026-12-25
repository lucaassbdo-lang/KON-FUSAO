/* ===== Batalha da ficha (a calculadora fora da arena, no molde da aba Arena do API//CULTURA) =====
   Ataques à esquerda, alvo e resultado no meio, defesa e vida à direita. Guarda vida, chakra, turno e ímpeto da ficha. */
const BTL={fid:'',acao:'soco',alvo:{res:'',red:'',pct:100,def:false},crit:false,d20:'',receb:{v:'',def:false},cura:'',aba:'atq',conta:false};
function btlEstado(f){cfg.lutas=cfg.lutas||{};const k=calc(f);
  const e=cfg.lutas[f.id]||(cfg.lutas[f.id]={turno:1,usadas:0,impeto:0,escudo:0,log:[]});
  e.vida=Math.min(k.vida,f.vidaAt??e.vida??k.vida);e.ck=Math.min(k.ck,f.ckAt??e.ck??k.ck);return e}
function btlGuarda(f,e){if(typeof podeEditarFicha!=='function'||podeEditarFicha(f)){f.vidaAt=e.vida;f.ckAt=e.ck;salvar()}e.log=e.log.slice(0,40);salvaCfg()}
function btlHabs(L){const ant=typeof arHabs!=='undefined'?arHabs:null;const g=habsDe(L);if(ant!==null)arHabs=ant;return g}
/* custo de chakra da carta: o mesmo da arena, também pra apoio, controle e utilidade (antes saíam de graça aqui) */
const btlCusto=(L,p)=>p.tipo==='habil'?(+p.custo||0):['jutsu','genjutsu','cura','escudo','tecnica','apoio','controle'].includes(p.tipo)?custoPreset(L,{...p,rank:p.rank||'C',maestria:p.maestria||'Intermediário'}):0;
function btlValor(L,p){if(['cura','escudo'].includes(p.tipo))return Math.round(MOTOR.danoBase(L,p.tipo,p.rank||'C'));
  if(!['soco','arma','tecnica','jutsu','genjutsu'].includes(p.tipo))return 0;return Math.round(MOTOR.danoBase(L,p.tipo,p.rank||'C',{distancia:!!p.distancia,nomeTec:p.nomeTec||'',assinatura:!!p.assinatura})*(MOTOR.efeitoJutsu(p).mult||1))}
function abreBatalha(f){
  if(!f)return;BTL.fid=f.id;
  const m=modal('<div id="btlRaiz"></div>');m.classList.add('btlModal');
  const pinta=()=>{if(!document.body.contains(m))return;btlPinta(m,f,pinta)};pinta();
}
function btlPinta(m,f,pinta){
  const k=calc(f),e=btlEstado(f),L=lutadorDeFicha(f,'a');L.vida=e.vida;L.ck=e.ck;
  const G=btlHabs(L),todas=[...G.atq,...G.jut,...G.apo];
  let p=todas.find(x=>x.k===BTL.acao)||todas[0];BTL.acao=p.k;
  const fis=['soco','arma','tecnica'].includes(p.tipo),ataque=['soco','arma','tecnica','jutsu','genjutsu'].includes(p.tipo);
  const custo=btlCusto(L,p);
  const tetoImp=f.cls==='tai'?[30,45,60][L.st.assin||0]:0;
  L.impeto=e.impeto;L.escudo={v:e.escudo,t:3};
  const acao={tipo:p.tipo,rank:p.rank||'C',nomeTec:p.nomeTec||'',elem:p.elem||'',ignora:p.ignora||0,maestria:p.maestria||'Intermediário',distancia:!!p.distancia,assinatura:!!p.assinatura,fixo:p.fixo||0,estilo:p.estilo||'',folha:!!p.folha,armadilha:!!p.armadilha};
  const op={res:+BTL.alvo.res||0,red:+BTL.alvo.red||0,pct:BTL.alvo.pct===''?100:+BTL.alvo.pct,defendendo:BTL.alvo.def,adaptado:f.cls==='bar'&&!!BTL.alvo.adapt};
  /* a conta é a do motor da arena: o mesmo golpe dá o mesmo número aqui e lá */
  const critMin=ataque?MOTOR.golpeSolto(L,acao,op).critMin:20,crit=BTL.crit||(+BTL.d20>=critMin);
  const base=btlValor(L,p);
  const R=ataque?MOTOR.golpeSolto(L,acao,{...op,crit}):null;
  const multDef=MOTOR.multBloqueio(null,L,true);
  const recebe=+BTL.receb.v>0?MOTOR.recebeSolto(L,+BTL.receb.v,{defendendo:BTL.receb.def}):null;
  const curaMim=p.tipo==='cura'?MOTOR.previaCura(L,L,p.rank||'C'):null;
  const acoesTot=k.acoes+(k.ritmo&&e.turno%2===0?1:0); /* Ritmo do Corpo: a ação a mais vem nos turnos pares, igual na arena */
  const pips=Array.from({length:acoesTot},(_,i)=>`<i class="${i<e.usadas?'gasta':''}"></i>`).join('');
  const card=x=>{const v=btlValor(L,x),cu=btlCusto(L,x);
    const inc=['soco','tecnica'].includes(x.tipo)?[pl(f,'Punho de Aço')?'Punho de Aço +'+fmt(MOTOR.bonusPunho(k.a.tai,pl(f,'Punho de Aço'))):'',k.escalaT?'estilo +'+fmt(k.escalaT):'',k.juken&&x.tipo==='tecnica'&&TENKETSU.golpes[x.nomeTec]?'Punho Suave +'+fmt(k.juken):'',f.cls==='bar'?'Tai+Nin':''].filter(Boolean).join(' · '):'';
    return `<button class="btlAtk${x.k===BTL.acao?' on':''}" data-bk="${esc(x.k)}"><span class="ic">${x.ic||'✦'}</span><b>${esc(x.n)}</b><small>${esc(x.sub||'')}${inc?' · inclui '+esc(inc):''}${x.rank&&x.nomeTec?' · rank '+x.rank:''}</small><em>${v?fmt(v):'0'}${cu?` <u>${fmt(cu)} ck</u>`:''}</em>${cu?`<small class="ctConta">${esc(MOTOR.custoTexto(['apoio','habil','controle'].includes(x.tipo)?'jutsu':x.tipo,x.rank||'C',L,x.maestria||'Intermediário',x.nomeTec))}</small>`:''}</button>`};
  const R0=$('#btlRaiz',m);
  R0.innerHTML=`<header class="btlCab">${aparImg(f,'arena')?`<img class="btlRet" src="${esc(aparImg(f,'arena'))}" alt="">`:`<span class="btlRet kj">${esc(est(f).kanji||'忍')}</span>`}
    <div class="btlId"><h2>${esc(f.nome)} <small>NV ${f.nivel} · ${esc(CLA(f.cla)?.n||'')} · ${esc(CLSF(f.cls)?.n||'')}</small></h2>
      <div class="btlHp"><span>VIDA</span><div class="btlBarra"><i style="width:${Math.round(e.vida/k.vida*100)}%"></i>${e.escudo?`<i class="esc" style="width:${Math.min(100,Math.round(e.escudo/k.vida*100))}%"></i>`:''}</div><b>${fmt(e.vida)}<small>/${fmt(k.vida)}${e.escudo?' · escudo '+fmt(e.escudo):''}</small></b></div>
      <div class="btlHp ck"><span>CHAKRA</span><div class="btlBarra"><i style="width:${Math.round(e.ck/k.ck*100)}%"></i></div><b>${fmt(e.ck)}<small>/${fmt(k.ck)}</small></b></div>
      ${k.estT?`<div class="btlEstilo"><b>${esc(k.estT.n)}</b><span>Soco = Taijutsu × 10 + ${esc(({agi:'Agilidade',nin:'Ninjutsu',men:'Mente',cha:'Chakra',con:'Constituição'})[k.estT.at])} × ${String(k.estT.por).replace('.',',')} <i>scale ${k.estT.letra}</i> (+${fmt(k.escalaT)})</span></div>`:''}${k.jukT?`<div class="btlEstilo"><b>Punho Suave</b><span>Golpes de tenketsu (Jūken, 64 Shō…) somam Chakra × ${String(k.jukT.por).replace('.',',')} <i>scale ${k.jukT.letra}</i> (+${fmt(k.jukT.v)}) antes do rank</span></div>`:''}${f.cls==='bar'?`<div class="btlEstilo"><b>Adaptação · ${['Iniciante','Intermediário','Avançado'][Math.min(2,f.assin||0)]}</b><span>Contra quem já te tirou vida nesta luta: +1 no seu dado de ataque e no de defesa, e +${[10,15,20][Math.min(2,f.assin||0)]+Math.round(baransuNivel(f.nivel)*100)}% de dano (${[10,15,20][Math.min(2,f.assin||0)]}% da maestria + ${Math.round(baransuNivel(f.nivel)*100)}% do nível) contra quem já te tirou vida nesta luta</span></div>`:''}<div class="btlPips"><span>AÇÕES</span>${pips}${f.cls==='tai'?`<span class="btlImp">ÍMPETO ${e.impeto} · +${Math.min(tetoImp,10*e.impeto)}%</span>`:''}</div></div>
    <div class="btlTurno"><button class="bt pri" id="btlProx">Próximo turno ▸</button><button class="bt" id="btlNova">Nova batalha</button><span>TURNO <b>${e.turno}</b></span></div></header>
  <div class="btlGrupo"><div><b>LUTA EM GRUPO</b><span>Pra lutar junto com a mesa (o mestre controla inimigos e ordem), entre na Arena.</span></div><button class="bt" id="btlArena">Ir pra Arena</button></div>
  <div class="btlGrade">
    <section class="btlCol"><nav class="btlAbas">${[['atq','Ataques'],['jut','Jutsus'],['apo','Apoio']].map(([a,n])=>`<button class="${BTL.aba===a?'on':''}" data-ba="${a}">${n} <small>${G[a].length}</small></button>`).join('')}</nav>
      <div class="btlAtks">${G[BTL.aba].map(card).join('')||'<p class="trv">Nada aqui.</p>'}</div></section>
    <section class="btlCol"><h3>◎ Alvo e resultado</h3>
      ${ataque?`<div class="btlCampos"><label><span>${p.tipo==='genjutsu'?'Chakra (atributo) do alvo':'Resistência'}</span><input type="number" min="0" data-bv="alvo.res" value="${esc(BTL.alvo.res)}" placeholder="0"></label><label><span>Redução %</span><input type="number" min="0" max="100" data-bv="alvo.red" value="${esc(BTL.alvo.red)}" placeholder="0"></label><label><span>Vida dele %</span><input type="number" min="0" max="100" data-bv="alvo.pct" value="${esc(BTL.alvo.pct)}"></label></div>
      <label class="btlChk"><input type="checkbox" data-bv="alvo.def"${BTL.alvo.def?' checked':''}> defendendo <small>resistência ×${String(MOTOR.multBloqueio(L,null,fis)).replace('.',',')}</small></label>
      ${f.cls==='bar'?`<label class="btlChk"><input type="checkbox" data-bv="alvo.adapt"${BTL.alvo.adapt?' checked':''}> adaptado a ele <small>já tirou vida sua nesta luta</small></label>`:''}
      <div class="btlCrit"><label class="btlChk"><input type="checkbox" data-bv="crit"${BTL.crit?' checked':''}> crítico <small>no ${critMin}+ natural</small></label><label class="btlD20"><span>d20</span><input type="number" min="1" max="20" data-bv="d20" value="${esc(BTL.d20)}" placeholder="?"></label></div>
      <div class="btlRes"><small>${esc(p.n.toUpperCase())}${crit?' · CRÍTICO':''}</small><b>${fmt(R.total)}</b><span>sai da mão ${fmt(R.bruto)} · chega ${fmt(R.total)}${custo?' · custa '+fmt(custo)+' de chakra':''}</span>
        <span>seu ataque: d20 ${R.atk.b<0?'−':'+'} ${Math.abs(R.atk.b)}${R.atk.nota.length?' ('+esc(R.atk.nota.join(', '))+')':''}</span>
        <div class="btlBts"><button class="bt pri" id="btlAcertou">Acertou ▸ aplicar</button><button class="bt red" id="btlErrou">Errou</button></div>
        <details class="btlConta"${BTL.conta?' open':''}><summary>a conta</summary>${linhaContaCombate(R.passos)}</details></div>`
      :`<div class="btlRes"><small>${esc(p.n.toUpperCase())}</small><b>${fmt(base)}</b><span>${p.tipo==='cura'?'de cura':p.tipo==='escudo'?'de escudo':'efeito de apoio'}${curaMim&&curaMim.base!==base?' · em você, '+fmt(curaMim.base)+' (Juramento)':''}${custo?' · custa '+fmt(custo)+' de chakra':''}</span>
        <div class="btlBts">${['cura','escudo'].includes(p.tipo)?`<button class="bt pri" id="btlEmMim">Usar em mim</button>`:''}<button class="bt" id="btlUsou">Usei (gasta a ação)</button></div><p class="trv">${esc(p.txt||p.sub||'')}</p></div>`}
    </section>
    <section class="btlCol"><h3>◈ Defesa e vida</h3>
      <div class="btlStats"><div><small>VIDA</small><b>${fmt(e.vida)}</b><span>de ${fmt(k.vida)}</span></div><div><small>RESISTÊNCIA</small><b>${fmt(k.res)}</b><span>defendendo ${fmt(Math.floor(k.res*multDef))}</span></div><div><small>ESCUDO</small><b>${fmt(e.escudo)}</b><span>${e.escudo?'some primeiro':'sem escudo'}</span></div></div>
      <div class="btlBloco"><label><span>Dano que chegou</span><input type="number" min="0" data-bv="receb.v" value="${esc(BTL.receb.v)}" placeholder="0"></label>
        <label class="btlChk"><input type="checkbox" data-bv="receb.def"${BTL.receb.def?' checked':''}> defendendo <small>resistência ×${String(multDef).replace('.',',')}</small></label>
        ${recebe?`<p class="btlPrev">Você perde <b>${fmt(recebe.vida)}</b>${recebe.escudo?` (o escudo segura ${fmt(recebe.escudo)})`:''} e fica com ${fmt(Math.max(0,e.vida-recebe.vida))}.${f.cls==='shi'?' Bastião já entrou (×0,8).':''}</p>`:''}
        <button class="bt red" id="btlRecebe">Receber o golpe</button></div>
      <div class="btlBloco"><label><span>Cura / escudo</span><input type="number" min="0" data-bv="cura" value="${esc(BTL.cura)}" placeholder="0"></label>
        <div class="btlBts"><button class="bt" id="btlCura">Curar</button><button class="bt" id="btlEsc">Escudo</button><button class="bt" id="btlCheia">Vida cheia</button><button class="bt" id="btlCk">Chakra cheio</button></div></div>
      <div class="btlBloco"><b class="btlLogT">Registro</b><ol class="btlLog">${e.log.map(l=>`<li>${esc(l)}</li>`).join('')||'<li class="trv">Nada ainda.</li>'}</ol></div>
    </section></div>
  <div class="loreAcoes"><button class="bt" id="btlExp">Calculadora de expressões</button><button class="bt" data-fecha>Fechar</button></div>`;
  const reg=t=>{e.log.unshift(`T${e.turno} · ${t}`)};
  const fim=()=>{btlGuarda(f,e);pinta()};
  $$('[data-bk]',R0).forEach(b=>b.onclick=()=>{BTL.acao=b.dataset.bk;pinta()});
  $$('[data-ba]',R0).forEach(b=>b.onclick=()=>{BTL.aba=b.dataset.ba;const g=G[BTL.aba][0];if(g)BTL.acao=g.k;pinta()});
  $$('[data-bv]',R0).forEach(i=>{const set=()=>{const [a,b]=i.dataset.bv.split('.');const v=i.type==='checkbox'?i.checked:i.value;if(b)BTL[a][b]=v;else BTL[a]=v};
    if(i.type==='checkbox')i.onchange=()=>{set();pinta()};else{i.oninput=()=>{set();clearTimeout(btlPinta.t);btlPinta.t=setTimeout(()=>{const id=i.dataset.bv,pos=i.selectionStart;pinta();const n=$(`[data-bv="${id}"]`,m);if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}},350)}}});
  const cd=$('.btlConta',R0);if(cd)cd.ontoggle=()=>{BTL.conta=cd.open};
  const gasta=()=>{if(e.usadas>=acoesTot)toast('As ações deste turno acabaram. Toque em Próximo turno.');e.usadas=Math.min(acoesTot,e.usadas+MOTOR.acoesPede({...L,seq:0},{...p,rank:p.rank||'C'}));if(custo){if(e.ck<custo)toast('Chakra insuficiente pra esse golpe: confira com o mestre.');e.ck=Math.max(0,e.ck-custo)}};
  const bt=(id,fn)=>{const b=$('#'+id,R0);if(b)b.onclick=fn};
  bt('btlAcertou',()=>{gasta();if(fis&&tetoImp)e.impeto=Math.min(6,e.impeto+1);reg(`${p.n}${crit?' (crítico)':''}: acertou, ${fmt(R.total)} de dano`);BTL.crit=false;BTL.d20='';sfx('ok');fim()});
  bt('btlErrou',()=>{gasta();e.impeto=0;reg(`${p.n}: errou`);BTL.crit=false;BTL.d20='';fim()});
  bt('btlUsou',()=>{gasta();reg(`${p.n}: usado`);fim()});
  bt('btlEmMim',()=>{gasta();if(p.tipo==='cura'){const antes=e.vida;e.vida=Math.min(k.vida,e.vida+curaMim.v);reg(`${p.n}: curou ${fmt(e.vida-antes)}${curaMim.notas.length?' ('+curaMim.notas.join(', ')+')':''}`)}else{e.escudo=Math.max(e.escudo,base);reg(`${p.n}: escudo de ${fmt(base)}`)}sfx('ok');fim()});
  bt('btlRecebe',()=>{const d=+BTL.receb.v||0;if(!d)return toast('Coloque o dano que chegou.');const r=recebe,absorve=r.escudo;e.escudo-=absorve;e.vida=Math.max(0,e.vida-r.vida);
    reg(`recebeu ${fmt(d)}${BTL.receb.def?' defendendo':''}: perdeu ${fmt(r.vida)}${absorve?' (escudo segurou '+fmt(absorve)+')':''}`);BTL.receb.v='';if(!e.vida)toast(f.nome+' caiu. Teste de queda com o mestre.');fim()});
  bt('btlCura',()=>{const v=+BTL.cura||0;if(!v)return;const antes=e.vida;e.vida=Math.min(k.vida,e.vida+v);reg(`curou ${fmt(e.vida-antes)}`);BTL.cura='';fim()});
  bt('btlEsc',()=>{const v=+BTL.cura||0;if(!v)return;e.escudo=Math.max(e.escudo,v);reg(`ganhou escudo de ${fmt(v)}`);BTL.cura='';fim()});
  bt('btlCheia',()=>{e.vida=k.vida;reg('vida cheia');fim()});
  bt('btlCk',()=>{e.ck=k.ck;reg('chakra cheio');fim()});
  bt('btlProx',()=>{e.turno++;e.usadas=0;reg('começou o turno');fim()});
  bt('btlNova',async()=>{if(!await kfConfirma('Começar uma batalha nova? Vida e chakra voltam ao máximo.'))return;Object.assign(e,{turno:1,usadas:0,impeto:0,escudo:0,log:[],vida:k.vida,ck:k.ck});fim()});
  bt('btlArena',()=>{m.remove();ir('arena')});
  bt('btlExp',()=>abreCalc('f:'+f.id));
}
