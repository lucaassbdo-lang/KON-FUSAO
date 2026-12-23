/* Conta aberta: tocar num número da ficha mostra a fórmula, a fórmula com os seus números, o passo a passo,
   de onde veio cada atributo e uma conferência. A soma daqui é refeita à parte e comparada com calc() e com o motor da arena. */
const contaTecnica=(k,m)=>Math.max(k.soco,k.arma)*Math.max(1,m); /* técnica física: o maior entre soco e arma; rank D não bate menos que ele (igual ao motor) */
const contaN=v=>{const n=Math.round(Number(v)*100)/100;return (n<0?'−':'')+Math.abs(n).toLocaleString('pt-BR',{maximumFractionDigits:2})};
const contaPct=x=>'× '+contaN(1+x);
/* cada parte: {t: o que é, s: na fórmula, c: com número, v: quanto vale, k: atributo usado}. mult multiplica tudo que veio antes. */
function contaPartes(f,id,k=calc(f)){
  const a=k.a,P=[],nv=Number(f.nivel)||0,cl=f.cls,N=q=>AN[q]||q;
  const por=(x,q,t='')=>{if(x)P.push({t:t||`${contaN(x)} por ponto de ${N(q)}`,s:`${contaN(x)} × ${N(q)}`,c:`${contaN(x)} × ${contaN(a[q])}`,v:x*(a[q]||0),k:q})};
  const fixo=(v,t)=>{if(v)P.push({t,s:contaN(v),c:contaN(v),v})},vezes=(m,t)=>{if(m!==1)P.push({t,s:`× ${contaN(m)}`,c:`× ${contaN(m)}`,m})},perk=(n,L,q)=>{const l=pl(f,n);if(l&&L[l])por(L[l],q,`Perk ${n} ${['','I','II','III'][l]}`)};
  const R={partes:P,un:'',nota:[]};
  if(id==='soco'){
    if(f.cla==='kaguya'&&10*(a.agi||0)>=10*(a.tai||0)+(cl==='bar'?10*a.nin:0)+MOTOR.bonusPunho(a.tai,pl(f,'Punho de Aço'))+(cl==='shi'?2*a.con:0)+k.escalaT){por(10,'agi','Shikotsumyaku: usa a Agilidade porque deu mais que o soco comum');R.nome='Soco';return R}
    R.nome='Soco';por(10,'tai');if(cl==='bar')por(10,'nin','Pau pra Toda Obra (Baransu): soma o Ninjutsu');
    perk('Punho de Aço',[0,2,3,3],'tai');if(cl==='shi')por(2,'con','Peso do Escudo (Shinobi)');
    if(k.estT&&k.escalaT)P.push({t:`Estilo da vila: ${k.estT.n}, escala ${k.estT.letra}`,s:`${contaN(k.estT.por)} × ${N(k.estT.at)}`,c:`${contaN(k.estT.por)} × ${contaN(a[k.estT.at])}`,v:k.escalaT,k:k.estT.at});
  }else if(id==='arma'){R.nome='Arma';
    if(k.eqA){const q=k.eqA.at;P.push({t:`${f.equipArma||'Arma vestida'}: peso ${contaN(k.eqA.peso)}`,s:`10 × ${N(q)} × ${contaN(k.eqA.peso)}`,c:`10 × ${contaN(a[q])} × ${contaN(k.eqA.peso)}`,v:Math.round(10*(a[q]||0)*k.eqA.peso),k:q})}else por(10,'agi');
    perk('Gume de Aço',[0,2,3,3],'agi');if(cl==='bar')R.nota.push('O Baransu soma Taijutsu + Ninjutsu no soco e na técnica física. A arma continua na Agilidade.');
  }else if(id==='jut'){R.nome='Ninjutsu rank C';por(18,'nin');perk('Afinidade Primordial',[0,2,3,3],'nin');if(cl==='chi')por(10,'men','Mente Afiada (Chisei)');
  }else if(id==='gen'){R.nome='Genjutsu rank C';por(cl==='gen'?14:12,'gen',cl==='gen'?'14 por ponto (classe Genjutsu; os outros têm 12)':'');if(cl==='chi')por(10,'men','Mente Afiada (Chisei)');
  }else if(id==='cura'){R.nome='Cura rank C';por(15,'nin');perk('Mãos de Cura',[0,2,3,3],'nin');if(cl==='iya')vezes(1.25,'Classe Iyashino: +25%');
  }else if(id==='vida'){R.nome='Vida máxima';fixo(2000,'Todo ninja começa com');P.push({t:'50 por nível',s:'50 × Nível',c:`50 × ${nv}`,v:50*nv});por(50,'con');perk('Coração de Mamute',[0,10,20,25],'con');
    if(pl(f,'Coração de Mamute')===3)vezes(1.05,'Coração de Mamute III: +5%');if(cl==='bar')vezes(1.15,'Mil Faces (Baransu): +15%');
  }else if(id==='ck'){R.nome='Chakra máximo';fixo(500,'Todo ninja começa com');por(100,'cha');const r=pl(f,'Reserva Profunda');if(r)vezes(1+.1*r,`Perk Reserva Profunda ${['','I','II','III'][r]}: +${r*10}%`);
    if(f.cla==='uzumaki')vezes(1.5,'Vitalidade Uzumaki: +50%');if(f.cla==='hoshigaki')vezes(1.25,'Sangue de Tubarão: +25%');if(f.bijuu&&bijuuCk(f))vezes(1+bijuuCk(f),`${bijuuDe(f).n} selada: +${bijuuDe(f).ck}%`);
  }else if(id==='res'){R.nome='Resistência';const l=pl(f,'Pele de Ferro');por(1,'con');if(l)por(l,'con',`Perk Pele de Ferro ${['','I','II','III'][l]}`);if(k.eqR)por(k.eqR.mult,'con',f.equipArmadura||'Armadura vestida');
  }else if(id==='acoes'){R.nome='Ações por turno';fixo(1,'Todo ninja tem');const e=Math.floor((a.agi||0)/SEQ.agi);P.push({t:`1 a cada ${SEQ.agi} de Agilidade (arredonda pra baixo)`,s:`Agilidade ÷ ${SEQ.agi}`,c:`${contaN(a.agi)} ÷ ${SEQ.agi}`,v:e,k:'agi'});
    const so=1+e;if(k.acoes>so)fixo(k.acoes-so,cl==='bar'&&nv<SEQ.jounin?'Mil Faces (Baransu, nível 11): mínimo de 2':cl==='tai'&&nv<SEQ.jounin?'Ritmo do Corpo (nível 26): mínimo de 2':'Nível 46: mínimo de 2');else if(k.acoes<so)fixo(k.acoes-so,'Máximo de 4 por turno');
    if(k.ritmo)R.nota.push('O ½ é o Ritmo do Corpo: +1 ação em turno sim, turno não.');
  }else if(id.startsWith('at:')){const q=id.slice(3),c=CLA(f.cla),x=c?.fx?.[q]||0;R.nome=N(q);const lv=Number(f.livres?.[q])||0,cp=Number(f.clsp?.[q])||0;
    P.push({t:'Pontos livres que você pôs',s:'Pontos livres',c:contaN(lv),v:lv},{t:`Pontos da classe (${CLSF(cl)?.n||'?'})`,s:'pontos da classe',c:contaN(cp),v:cp},{t:x?`Clã ${c.n}: ${contaN(x)} por nível, nível ${nv}`:`Clã ${c?.n||'?'}: não dá ponto fixo aqui`,s:`${contaN(x)} do clã × Nível`,c:`${contaN(x)} × ${nv}`,v:x*nv});
    if(a[q]>=50)R.nota.push(`Cada 50 pontos aqui rendem 1 ponto de proficiência pra perks: hoje são ${Math.floor(a[q]/50)}.`);
  }else return null;
  return R;
}
/* dano de rank ou de um jutsu: parte da base e multiplica pelo rank */
function contaMonta(f,id){
  const k=calc(f),st=estadoDeFicha(f),L={st,cond:[],usos:{},lesoes:[]};let base=id,rank='',tipo='',nome='',p=null,extra=null;
  if(id.startsWith('r:')){const [,r,b]=id.split(':');rank=r;base=b;tipo={jut:'jutsu',gen:'genjutsu',cura:'cura',fis:'tecnica'}[b]}
  else if(id.startsWith('j:')){const j=(f.jutsus||[]).find(x=>x.n===id.slice(2))||{n:id.slice(2),m:'Iniciante'};p=presetJutsu(j);nome=nomeJutsu(j.n);rank=p.rank;tipo=p.tipo;base={jutsu:'jut',genjutsu:'gen',tecnica:'fis',cura:'cura'}[tipo]}
  else tipo={soco:'soco',arma:'arma',jut:'jutsu',gen:'genjutsu',cura:'cura'}[id]||'';
  let R;
  if(base==='fis'){const q=k.arma>k.soco?'arma':'soco';R=contaPartes(f,q,k);if(!R)return null;R.nota.push(`Técnica física usa o maior entre soco (${fmt(Math.round(k.soco))}) e arma (${fmt(Math.round(k.arma))}). Aqui valeu ${q==='arma'?'a arma':'o soco'}.`);
    if(p&&k.juken){const v=MOTOR.danoBase(L,'tecnica','C',{nomeTec:p.nomeTec||''})-Math.max(st.soco,st.arma);if(v>0)R.partes.push({t:`Punho Suave: escala ${k.jukT.letra} em Chakra`,s:`${contaN(k.jukT.por)} × Chakra`,c:`${contaN(k.jukT.por)} × ${contaN(k.a.cha)}`,v,k:'cha'})}
  }else R=contaPartes(f,base,k);
  if(!R)return null;
  if(rank&&rank!=='C'){let m=MOTOR.RKM[rank]?.[0]||1;if(base==='fis'&&m<1){m=1;R.nota.push('Rank D não diminui o golpe físico: ele nunca bate menos que o soco ou a arma.')}if(m!==1)R.partes.push({t:`Rank ${rank}`,s:`× ${contaN(m)}`,c:`× ${contaN(m)}`,m})}
  if(rank)R.nome=nome||({jut:'Ninjutsu',gen:'Genjutsu',cura:'Cura',fis:'Técnica física'})[base]+' rank '+rank;
  if(p){const m=MOTOR.efeitoJutsu(p).mult;if(m&&m!==1)R.partes.push({t:'Cada projétil leva só uma parte do dano',s:`× ${contaN(m)}`,c:`× ${contaN(m)}`,m});extra=p}
  /* soma refeita linha por linha */
  let v=0;for(const x of R.partes){x.antes=v;v=x.m?v*x.m:v+x.v;x.dep=v}
  const bruto=v,total=Math.round(v);
  const daFicha=id.startsWith('at:')?k.a[id.slice(3)]:id.startsWith('r:')||id.startsWith('j:')?null:({soco:k.soco,arma:k.arma,jut:k.jut,gen:k.gen,cura:k.cura,vida:k.vida,ck:k.ck,res:k.res,acoes:k.acoes})[id];
  const daLuta=tipo?MOTOR.danoBase(L,tipo,rank||'C',{nomeTec:p?.nomeTec||''})*(p?MOTOR.efeitoJutsu(p).mult||1:1):({vida:st.vidaMax,ck:st.ckMax,res:st.res,acoes:st.acoes})[id]??(id.startsWith('at:')?st[id==='at:gen'?'genA':id.slice(3)]:null);
  return {...R,id,k,st,tipo,rank:rank||'C',p:extra,bruto,total,daFicha,daLuta};
}
/* fórmula escrita: soma dentro do parêntese quando algo multiplica o conjunto */
function contaFormula(P,c){let t='',n=0;for(const x of P){if(x.m){t=(n>1?`(${t})`:t)+' '+x[c];n=1}else{t+=(t?' + ':'')+x[c].replace(/^−/,'−');n++}}return t.replace(/\+ −/g,'− ').replace(/ ([×÷]) /g,'\u00a0$1\u00a0')}
/* o que pode estar errado: a conta contra a ficha e a arena, e pontos fora do limite */
function contaConfere(f,C){
  const L=[],igual=(a,b)=>Math.abs(Math.round(a)-Math.round(b))<=1;
  if(C.daFicha!=null)L.push(igual(C.bruto,C.daFicha)?['ok','A soma bate com o número da ficha']:['erro',`A soma deu ${fmt(C.total)}, mas a ficha mostra ${fmt(Math.round(C.daFicha))}. Avise o mestre.`]);
  if(C.daLuta!=null)L.push(igual(C.bruto,C.daLuta)?['ok','É o mesmo número que a arena usa']:['erro',`A arena usa ${fmt(Math.round(C.daLuta))}, diferente da ficha (${fmt(C.total)}). Avise o mestre.`]);
  const gl=soma(f.livres||{}),tl=livresTot(f),gc=soma(f.clsp||{}),tc=clsTot(f);
  L.push(gl>tl?['erro',`Pontos livres acima do limite: ${gl} gastos de ${tl}`]:gl<tl?['aviso',`Sobram ${tl-gl} pontos livres sem usar`]:['ok',`Pontos livres certos: ${gl} de ${tl}`]);
  L.push(gc>tc?['erro',`Pontos da classe acima do limite: ${gc} gastos de ${tc}`]:gc<tc?['aviso',`Sobram ${tc-gc} pontos da classe sem usar`]:['ok',`Pontos da classe certos: ${gc} de ${tc}`]);
  if(C.k.fora)L.push(['erro',`${C.k.fora} nível de perk sem proficiência pra pagar`]);
  return L;
}
const contaAtaque=C=>['soco','arma','tecnica','jutsu','genjutsu'].includes(C.tipo);
function abreConta(f,id){
  const C=contaMonta(f,id);if(!C)return;
  const usa=[...new Set(C.partes.map(x=>x.k).filter(Boolean))],conf=contaConfere(f,C),erro=conf.some(x=>x[0]==='erro'),cl=CLSF(f.cls);
  const m=modal(`<div class="ctx"><header><span class="ctxK" aria-hidden="true">算</span><div><small>De onde vem</small><h2>${esc(C.nome)}</h2></div><b class="ctxT">${fmt(C.total)}</b></header>
    <section><h3><i>一</i>A fórmula</h3><p class="ctxF">${esc(contaFormula(C.partes,'s'))}</p></section>
    <section><h3><i>二</i>Com os números de ${esc(f.nome)}</h3><p class="ctxF num">${esc(contaFormula(C.partes,'c'))} <b>= ${fmt(C.total)}</b></p></section>
    <section><h3><i>三</i>Passo a passo</h3><ol class="ctxP">${C.partes.map(x=>`<li><span>${esc(x.t)}<small>${esc(x.m?`${contaN(x.antes)} ${x.c}`:x.c)}</small></span><b>${x.m?'':x.v<0?'−':'+'}${x.m?`= ${contaN(x.dep)}`:contaN(Math.abs(x.v))}</b></li>`).join('')}<li class="tot"><span>Total${Math.abs(C.bruto-C.total)>.001?'<small>arredondado</small>':''}</span><b>${fmt(C.total)}</b></li></ol>
      ${C.nota.map(t=>`<p class="ctxN">${esc(t)}</p>`).join('')}</section>
    ${usa.length?`<section><h3><i>四</i>De onde vem cada atributo</h3><ul class="ctxA">${usa.map(q=>{const x=contaPartes(f,'at:'+q,C.k).partes;return `<li><b>${esc(AN[q])} ${contaN(C.k.a[q])}</b><span>${x.filter(y=>y.v).map(y=>`${contaN(y.v)} ${y.s.includes('clã')?`do clã (${esc(y.c)})`:y.s.includes('classe')?'da classe':'livres'}`).join(' + ')||'nenhum ponto ainda'}</span></li>`}).join('')}</ul></section>`:''}
    ${contaAtaque(C)?`<section class="ctxL"><h3><i>五</i>Na luta</h3><p>O número da ficha é a base. Na luta entram os bônus e a resistência do alvo.</p><div class="ctxS"><label>Resistência do alvo<input type="number" min="0" max="9999" value="20" data-r></label><label class="ck"><input type="checkbox" data-c>Crítico</label>${f.cls==='bar'?'<label class="ck"><input type="checkbox" data-a>Já se adaptou ao alvo</label>':''}</div><ol class="ctxP" data-luta></ol></section>`:''}
    <section class="ctxC"><h3><i>${'四五六'[(usa.length?1:0)+(contaAtaque(C)?1:0)]}</i>Conferência</h3><ul>${conf.map(([k,t])=>`<li class="ctx-${k}"><i aria-hidden="true">${{ok:'済',aviso:'注',erro:'誤'}[k]}</i><span>${esc(t)}</span></li>`).join('')}</ul></section>
    <button type="button" class="bt" data-fecha>Fechar</button></div>`);
  m.classList.add('ctxM');if(erro)m.classList.add('comErro');
  const O=$('[data-luta]',m);if(O){const au={...lutadorDeFicha(f,'a'),vida:C.st.vidaMax,caido:false};delete au.queda;
    const vai=()=>{const G=MOTOR.golpeSolto(au,{...(C.p||{}),tipo:C.tipo,rank:C.rank,nomeTec:C.p?.nomeTec||''},{res:Math.max(0,+$('[data-r]',m).value||0),crit:$('[data-c]',m).checked,adaptado:!!$('[data-a]',m)?.checked});
      const R=Math.max(0,+$('[data-r]',m).value||0),L0=G.passos.filter(([t,v],i,L)=>!(/^após reduç/i.test(t)&&v===L.slice(0,i).reverse().find(x=>typeof x[1]==='number')?.[1])).map(([t,v])=>{const n=Number(String(v).replace(/[^\d]/g,''));return /^resistência/i.test(t)&&R&&n<R?[`${t} (era ${fmt(R)}; seu golpe ignora ${Math.round((1-n/R)*100)}%)`,v]:[t,v]});
      O.innerHTML=L0.map(([t,v],i,L)=>`<li${i===L.length-1?' class="tot"':''}><span>${esc(t?t[0].toUpperCase()+t.slice(1):'')}</span><b>${typeof v==='number'?fmt(v):esc(v)}</b></li>`).join('')};
    $$('.ctxS input',m).forEach(i=>i.oninput=vai);vai()}
}
/* liga nos números da ficha */
function contaLiga(){
  const f=()=>fichas.find(x=>x.id===fAtual),S=$('#ficha'),poe=(e,id,rot)=>{if(!e||e.dataset.conta)return;e.dataset.conta=id;e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label',rot||`Ver a conta de ${e.textContent.trim()}`);e.title='Ver a conta'};
  $$('#fichaCab .fcN').forEach(e=>poe(e,{Ações:'acoes','Resist.':'res',Soco:'soco',Arma:'arma','Jutsu C':'jut','Genjutsu C':'gen'}[$('small',e)?.textContent]));
  $$('#fichaCab .barras .barra>span:first-child').forEach(e=>poe(e,/vida/i.test(e.textContent)?'vida':'ck'));
  $$('#fichaCorpo .attrs .attr').forEach((e,i)=>ATR[i]&&poe(e,'at:'+ATR[i].k));
  $$('#fichaCorpo .stat').forEach(e=>{if($('small',e)?.textContent==='Cura (rank C)')poe(e,'cura')});
  const T=[...$$('#fichaCorpo table')].find(t=>/Ninjutsu/.test(t.rows[0]?.textContent||'')&&/Físico/.test(t.rows[0].textContent));
  if(T)[...T.rows].slice(1).forEach(r=>['jut','gen','fis'].forEach((b,i)=>{const c=r.cells[i+1],k=r.cells[0].textContent.trim();if(!c||$('button',c))return;const v=c.textContent;c.innerHTML=`<button type="button" class="verSo ctxB" data-conta="r:${esc(k)}:${b}" title="Ver a conta" aria-label="${v}, ver a conta de ${['Ninjutsu','Genjutsu','Físico'][i]} rank ${esc(k)}">${esc(v)}</button>`}));
  $$('#fichaCorpo .jPri[data-jn]').forEach(e=>{e.tabIndex=0;e.setAttribute('role','button');e.title='Ver a conta'});
  if(S.dataset.contaOk)return;S.dataset.contaOk=1;
  const vai=e=>{const b=e.target.closest?.('[data-conta]');if(!b||!S.contains(b)||!f())return;if(e.type==='keydown'){if(e.key!=='Enter'&&e.key!==' '||b.tagName==='BUTTON')return;e.preventDefault()}toca('aba');abreConta(f(),b.dataset.conta==='j'?'j:'+b.dataset.jn:b.dataset.conta)};
  S.addEventListener('click',vai);S.addEventListener('keydown',vai);
}
{const r0=rFicha;rFicha=function(){const r=r0.apply(this,arguments);if(atual==='ficha'||!$('#ficha').hidden)try{contaLiga()}catch(e){console.error('conta',e)}return r}}
