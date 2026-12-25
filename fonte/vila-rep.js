/* Reputação na vila, time, lesões que ficam depois da luta e imprevistos de missão B/A/S.
   Campos da ficha (só o mestre grava, ver netlify/functions/dados.mjs): rep {v, hist}, time, lesoes [{n, desc, em}]. */
const REP_NIVEIS=[
  [-100,'Mal visto','Lojas cobram mais caro e ninguém indica missão.'],
  [0,'Desconhecido','Só mais um ninja da vila.'],
  [20,'Conhecido','O pessoal do balcão de missões já sabe o nome.'],
  [40,'Respeitado','Libera missão rank B e a loja de equipamento rara.'],
  [60,'Herói da vila','Libera missão rank A e treino com sensei especial.'],
  [80,'Lenda','Libera missão rank S. As crianças imitam o seu jutsu.']];
const REP_MISSAO={D:3,C:5,B:8,A:12,S:18,'S+':24};
const REP_RANK_MIN={B:40,A:60,S:80,'S+':80};
const repDe=f=>Math.max(-50,Math.min(100,Number(f?.rep?.v)||0));
const repNivel=f=>{const v=repDe(f);let n=REP_NIVEIS[0];for(const x of REP_NIVEIS)if(v>=x[0])n=x;return n};
const repProx=f=>REP_NIVEIS.find(x=>x[0]>repDe(f));
function repGanha(f,d,motivo){
  if(!f||!d)return;const antes=repNivel(f)[1];
  f.rep={v:Math.max(-50,Math.min(100,repDe(f)+d)),hist:[{d,m:String(motivo||'').slice(0,90),em:Date.now()},...(f.rep?.hist||[])].slice(0,20)};
  const depois=repNivel(f)[1];
  if(depois!==antes&&d>0)toast(`${f.nome}: agora é ${depois} na vila`);
}
const missaoLiberada=(f,rank)=>repDe(f)>=(REP_RANK_MIN[rank]||-999);

/* ---------- lesões que ficam depois da luta ---------- */
const LESOES=[
  ['Perna ferida','Anda metade do que a Agilidade deixa sem gastar ação.'],
  ['Braço ferido','−1 pra acertar soco, arma e técnica.'],
  ['Chakra instável','Jutsu, genjutsu, cura e escudo custam +20% de chakra.'],
  ['Costela trincada','−1 em bloqueio e esquiva.']];
const LESAO_DESC=2; /* descansos longos pra sarar sozinha */
const lesaoTxt=n=>(LESOES.find(l=>l[0]===n)||[n,''])[1];
/* chamada ao encerrar a luta: quem saiu com menos de 20% da vida (ou caiu) leva uma lesão nova */
function lesoesDoFim(luta){
  const novas=[];
  for(const c of luta?.comb||[]){
    const f=c.fichaId&&fichas.find(x=>x.id===c.fichaId);if(!f||!c.st?.vidaMax)continue;
    if(!(c.caido||c.vida<=c.st.vidaMax*.2))continue;
    const tem=new Set((f.lesoes||[]).map(l=>l.n)),livres=LESOES.filter(l=>!tem.has(l[0]));if(!livres.length)continue;
    const l=livres[Math.floor(Math.random()*livres.length)];
    (f.lesoes=f.lesoes||[]).push({n:l[0],desc:LESAO_DESC,em:Date.now()});
    ganho(f,'lesao',l[0],'Saiu da luta muito ferido');novas.push(f.nome+': '+l[0]);
  }
  return novas;
}
/* descanso longo (botão Descansar, pelo mestre): cada lesão anda 1 passo pra sarar */
function lesoesDescansa(f){
  if(!f.lesoes?.length)return '';
  const saram=[];f.lesoes.forEach(l=>{l.desc=(l.desc??LESAO_DESC)-1;if(l.desc<=0)saram.push(l.n)});
  f.lesoes=f.lesoes.filter(l=>l.desc>0);if(!f.lesoes.length)delete f.lesoes;
  return saram.length?' · sarou: '+saram.join(', '):'';
}

/* ---------- painel da aba Status ----------
   Player: reputação é só barra, porcentagem e número. Lesões, experiência e notas são seções à parte, só leitura,
   e só existem quando o mestre definiu. Experiência 0 é um valor registrado (f.xp===0); campo ausente é vazio.
   O servidor repete a regra: ver soMestre e fichaPro em netlify/functions/dados.mjs. */
const xpDefinida=f=>f.xp!==undefined&&f.xp!==null&&f.xp!=='';
const temLesao=f=>!!f.lesoes?.length||+f.ferida>=2;
const painelVila={
  html(f){
    const M=ehMestre(),v=repDe(f),[,nome,txt]=repNivel(f),prox=repProx(f),les=f.lesoes||[],pct=Math.round((v+50)/150*100),num=(v>0?'+':'')+v;
    const S=[`<section class="bloco vlSec"><div class="vlTopo"><div><h2>Reputação na vila</h2>${M?`<p class="trv"><b>${esc(nome)}.</b> ${esc(txt)} ${prox?`Faltam ${prox[0]-v} pra ${esc(prox[1])}.`:''}</p>`:''}</div></div>
      <div class="vlMed"><div class="vlBarra" role="img" aria-label="Reputação ${num}, ${pct}% da barra"><i style="width:${pct}%"></i>${REP_NIVEIS.slice(1).map(([m])=>`<u style="left:${(m+50)/150*100}%"></u>`).join('')}</div><b class="vlPct">${pct}%</b><b class="vlNum1">${num}</b></div>
      ${M&&f.rep?.hist?.length?`<details class="vlHist"><summary>O que mexeu na reputação</summary><ul>${f.rep.hist.slice(0,8).map(h=>`<li><b class="${h.d>0?'up':'down'}">${h.d>0?'+':''}${h.d}</b> ${esc(h.m)}</li>`).join('')}</ul></details>`:''}
      ${M?`<div class="vlMestre" role="group" aria-label="Só do mestre"><small>Mestre</small><div class="vlM"><button type="button" class="bt mini" data-vlr="-5" aria-label="Tirar 5 de reputação">−5</button><button type="button" class="bt mini" data-vlr="5" aria-label="Dar 5 de reputação">+5</button><label class="vlTime">Time <input id="vlTime" maxlength="24" value="${esc(f.time||'')}" placeholder="Time 7"></label></div>
        <div class="vlM"><select id="vlLesSel" aria-label="Lesão">${LESOES.map(l=>`<option>${esc(l[0])}</option>`).join('')}</select><button type="button" class="bt mini" id="vlLesAdd">Dar lesão</button><button type="button" class="bt mini" id="vlXp">Dar experiência</button><button type="button" class="bt mini" id="vlNota">Nota do mestre</button></div></div>`:''}</section>`];
    if(temLesao(f))S.push(`<section class="bloco vlLes" data-vl="lesoes"><header><h2><i aria-hidden="true">傷</i>Lesões</h2>${M?'<button type="button" class="bt mini" id="vlLesLimpa">Limpar</button>':''}</header>${+f.ferida>=2?`<div class="vlLe"><b>Ferimento ${esc(MOTOR.feridaDe({ferida:+f.ferida}).n)}</b><span>Veio da última luta. ${esc(feridaTxt({ferida:+f.ferida}))} Sai com descanso ou ninja médico.</span>${M?'<button type="button" class="bt mini" id="vlFerida">Tratar</button>':''}</div>`:''}${les.map((l,i)=>{const d=Number(l.desc)||1;return `<div class="vlLe"><b>${esc(l.n)}</b><span>${esc(lesaoTxt(l.n))} Sara em ${d} descanso${d>1?'s':''} longo${d>1?'s':''} ou com ninja médico.</span>${M?`<button type="button" class="bt mini" data-vltrata="${i}">Tratar</button>`:''}</div>`}).join('')}</section>`);
    if(xpDefinida(f)){const xp=Number(f.xp)||0,need=xpProx(f.nivel||1),teto=(+f.nivel||1)>=tetoNivel(f);
      S.push(`<section class="bloco vlXp" data-vl="xp"><header><h2><i aria-hidden="true">験</i>Experiência</h2>${M?'<button type="button" class="bt mini" id="vlXpLimpa">Limpar</button>':''}</header><div class="xpBarra" role="img" aria-label="Experiência ${xp} de ${need}"><i style="width:${Math.min(100,xp/need*100)}%"></i></div><p>${teto?`No teto do nível ${tetoNivel(f)}. ${fmt(xp)} guardada até o Rompimento.`:`<b>${fmt(xp)}</b> de ${fmt(need)} pro nível ${(+f.nivel||1)+1}`}</p></section>`)}
    const N=f.notasMestre||[];
    if(N.length)S.push(`<section class="bloco vlNotas" data-vl="notas"><header><h2><i aria-hidden="true">記</i>Notas do mestre</h2></header><ul>${N.slice(0,6).map((n,i)=>`<li><p>${esc(n.t)}</p><small>${n.luta?esc(n.luta)+' · ':''}${new Date(n.em).toLocaleDateString('pt-BR')}</small>${M?`<button type="button" class="bt mini" data-ntx="${i}" aria-label="Apagar nota">✕</button>`:''}</li>`).join('')}</ul></section>`);
    return S.join('');
  },
  bind(f,re){
    if(!ehMestre())return;const on=(id,fn)=>{const b=$(id);if(b)b.onclick=fn};
    $$('[data-vlr]').forEach(b=>b.onclick=()=>{repGanha(f,+b.dataset.vlr,'Ajuste do mestre');re()});
    const t=$('#vlTime');if(t)t.onchange=()=>{f.time=t.value.trim().slice(0,24);re()};
    $$('[data-vltrata]').forEach(b=>b.onclick=()=>{const l=f.lesoes.splice(+b.dataset.vltrata,1)[0];if(!f.lesoes.length)delete f.lesoes;if(l)ganho(f,'lesao','−'+l.n,'Tratada');re()});
    on('#vlFerida',()=>{delete f.ferida;re()});
    on('#vlLesLimpa',()=>{const v=[f.lesoes,f.ferida];delete f.lesoes;delete f.ferida;re();avisoAcao('Lesões limpas','Desfazer',()=>{if(v[0])f.lesoes=v[0];if(v[1])f.ferida=v[1];re()},7000)});
    on('#vlLesAdd',()=>{const n=$('#vlLesSel').value;if((f.lesoes||[]).some(l=>l.n===n))return toast('Já tem essa lesão.');(f.lesoes=f.lesoes||[]).push({n,desc:LESAO_DESC,em:Date.now()});re()});
    on('#vlXp',async()=>{const r=await kfPergunta('Quanta experiência dar pra '+f.nome+'? Com 0 a barra aparece zerada pro player.','100');if(r===null||String(r).trim()==='')return;const v=Math.max(0,Math.round(+r||0)),s=aplicaXp(f,v,'Dada pelo mestre');toast(v?`+${v} de experiência`+(s?` · subiu ${s} nível${s>1?'s':''}`:''):'Experiência zerada, à vista do player');re()});
    on('#vlXpLimpa',()=>{const v=f.xp;delete f.xp;re();avisoAcao('Experiência limpa','Desfazer',()=>{f.xp=v;re()},7000)});
    $$('[data-ntx]').forEach(b=>b.onclick=()=>{f.notasMestre.splice(+b.dataset.ntx,1);if(!f.notasMestre.length)delete f.notasMestre;re()});
    on('#vlNota',()=>{const m=modal(`<h2>Nota do mestre</h2><div class="campo"><label for="ntT">O player vê isto na ficha</label><textarea id="ntT" maxlength="600"></textarea></div><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
      $('[data-ok]',m).onclick=()=>{const t=$('#ntT',m).value.trim();if(!t)return;(f.notasMestre=f.notasMestre||[]).unshift({t,em:Date.now()});m.remove();re()}});
  }
};

/* ---------- imprevistos de missão (rank B pra cima), o mestre aprova antes de cair na mesa ---------- */
const IMPREVISTOS={
  B:[['Emboscada na estrada','Dois chūnin renegados esperam no ponto mais estreito do caminho.',['Chūnin renegado','Chūnin renegado'],26],
     ['Chuva de três dias','A trilha alaga. A viagem atrasa um dia e todo mundo começa a próxima luta com −10% de chakra.',null],
     ['Cliente mentiu','O que era escolta vira proteção contra alguém que já sabe onde vocês estão.',null],
     ['Mercenários contratados','Um bando de três mercenários foi pago pra atrasar a missão.',['Mercenário','Mercenário','Mercenário'],20]],
  A:[['Ninja da Névoa no rastro','Um jōnin desertor de Kiri segue o grupo desde a fronteira.',['Jōnin desertor'],48],
     ['Traição no contato','O informante vendeu a rota. O ponto de encontro é uma armadilha.',['Assassino contratado','Assassino contratado'],40],
     ['Ponte sabotada','A única passagem cai. Atravessar pelo rio leva meio dia e expõe o grupo.',null],
     ['Selo de rastreio','Alguém do grupo foi marcado com um selo. Enquanto não tirarem, o inimigo sabe onde estão.',null]],
  S:[['Membro da Akatsuki','Um manto preto com nuvens vermelhas aparece no caminho. Ele não veio por vocês… ainda.',['Membro da Akatsuki'],70],
     ['Esquadrão ANBU de outra vila','Quatro máscaras. Ordem de não deixar ninguém voltar.',['ANBU estrangeiro','ANBU estrangeiro','ANBU estrangeiro','ANBU estrangeiro'],45],
     ['Guerra na fronteira','A missão cruza com um conflito entre vilas. Escolher um lado muda tudo.',null]]};
/* de qual modelo do banco sai a ficha de cada um */
const IMPREVISTO_FICHA={'Chūnin renegado':'ninja-desertor','Mercenário':'ronin','Jōnin desertor':'nevoa','Assassino contratado':'fl-assassino','Membro da Akatsuki':'fl-desertorS','ANBU estrangeiro':'kn-anbu'};
const imprevistosDe=r=>IMPREVISTOS[r==='S+'?'S':r]||null;
function sorteiaImprevisto(x){
  const L=imprevistosDe(x.rank);if(!L)return;
  const e=L[Math.floor(Math.random()*L.length)],[t,txt,ini,nv]=e;
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">IMPREVISTO · RANK ${esc(x.rank)}</h2><p class="trv">${esc(x.nome)}. Só você vê até aprovar.</p>
    <div class="ipCarta"><b>${esc(t)}</b><p>${esc(txt)}</p>${ini?`<small>Na mesa: ${esc(ini.join(', '))} · nível ${nv}</small>`:''}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="bt pri" data-ip="ok">${ini&&AR?'Aprovar e mandar pra arena':'Aprovar'}</button><button class="bt" data-ip="outro">Sortear outro</button><button class="bt" data-fecha>Descartar</button></div>`);
  $('[data-ip="outro"]',m).onclick=()=>{m.remove();sorteiaImprevisto(x)};
  $('[data-ip="ok"]',m).onclick=()=>{
    (x.imprevistos=x.imprevistos||[]).push({t,txt,em:Date.now()});salvaArq();
    if(ini&&AR){snapshot();ini.forEach(n=>{const f=fichaDoModelo({id:IMPREVISTO_FICHA[n]},nv);if(f)f.nome=n;AR.comb.push(f?lutadorNpc(f,'i',n.includes('Akatsuki')?2:0):npc(n,nv,'tai','i',0))});
      MOTOR.log(AR,`警 Imprevisto: ${t}. ${txt}`);salvaAR();if(atual==='arena')rArena()}
    else if(AR){MOTOR.log(AR,`警 Imprevisto: ${t}. ${txt}`);salvaAR()}
    m.remove();toast(ini&&!AR?'Anotado na missão. Abra uma luta pra mandar os inimigos.':'Imprevisto aprovado');
  };
}
/* botão no cartão da missão */
{const verOrig=verArq;verArq=function(x){verOrig.apply(this,arguments);
  if(!x||x.pasta!=='mis')return;
  const m=[...document.querySelectorAll('.modal')].pop();if(!m)return;
  const min=REP_RANK_MIN[x.rank];
  if(min!=null){const eu=EU(),minhas=fichas.filter(f=>eu&&f.dono===eu.id),nv=REP_NIVEIS.find(n=>n[0]===min)[1];
    const p=document.createElement('p');p.className='ipTrava';
    if(ehMestre()){const fora=fichas.filter(f=>(x.part||[]).includes(f.id)&&!missaoLiberada(f,x.rank));p.textContent=`Rank ${x.rank} pede reputação ${nv} (${min}).`+(fora.length?' Ainda não chegaram lá: '+fora.map(f=>f.nome).join(', ')+'.':'');}
    else{const ok=minhas.some(f=>missaoLiberada(f,x.rank));p.textContent=ok?`Liberada pra você: reputação ${nv} ou mais.`:`Trancada: precisa ser ${nv} na vila (${min} de reputação).`;if(!ok)p.classList.add('trancada')}
    m.querySelector('h2')?.after(p)}
  if(!ehMestre())return;
  const fim=[...m.querySelectorAll('div')].reverse().find(d=>d.querySelector('[data-fecha]'));
  if(x.imprevistos?.length){const p=document.createElement('div');p.className='ipLista';p.innerHTML='<h3>Imprevistos</h3>'+x.imprevistos.map(i=>`<p><b>${esc(i.t)}</b> ${esc(i.txt)}</p>`).join('');fim?.before(p)}
  if(imprevistosDe(x.rank)&&fim){const b=document.createElement('button');b.className='bt';b.textContent='Sortear imprevisto';b.onclick=()=>{m.remove();sorteiaImprevisto(x)};fim.prepend(b)}
}}
