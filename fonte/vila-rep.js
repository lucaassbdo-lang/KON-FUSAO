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
  f.lesoes=f.lesoes.filter(l=>l.desc>0);
  return saram.length?' · sarou: '+saram.join(', '):'';
}

/* ---------- painel da aba Status ---------- */
const painelVila={
  html(f){
    const M=ehMestre(),v=repDe(f),[,nome,txt]=repNivel(f),prox=repProx(f),les=f.lesoes||[];
    const pct=Math.round((v+50)/150*100);
    return `<section class="bloco vlSec">
      <div class="vlTopo"><div><small>REPUTAÇÃO NA VILA${f.vila?' · '+esc(f.vila).toUpperCase():''}</small><h2>${esc(nome)}</h2><p class="trv">${esc(txt)}</p></div>
        <div class="vlNum"><b>${v>0?'+':''}${v}</b><span>${prox?`faltam ${prox[0]-v} pra ${esc(prox[1])}`:'topo da vila'}</span></div></div>
      <div class="vlBarra" aria-hidden="true"><i style="width:${pct}%"></i>${REP_NIVEIS.slice(1).map(([m])=>`<u style="left:${(m+50)/150*100}%"></u>`).join('')}</div>
      ${M?`<div class="vlM"><button type="button" class="bt mini" data-vlr="-5">−5</button><button type="button" class="bt mini" data-vlr="5">+5</button>
        <label class="vlTime">Time <input id="vlTime" maxlength="24" value="${esc(f.time||'')}" placeholder="ex.: Time 7"></label></div>`:f.time?`<p class="vlTimeTx">${esc(f.time)}</p>`:''}
      ${f.rep?.hist?.length?`<details class="vlHist"><summary>O que mexeu na reputação</summary><ul>${f.rep.hist.slice(0,8).map(h=>`<li><b class="${h.d>0?'up':'down'}">${h.d>0?'+':''}${h.d}</b> ${esc(h.m)}</li>`).join('')}</ul></details>`:''}
      ${les.length||M||+f.ferida>=2?`<div class="vlLes"><small>LESÕES</small>${+f.ferida>=2?`<div class="vlLe"><b>Ferimento ${esc(MOTOR.feridaDe({ferida:+f.ferida}).n)}</b><span>Veio da última luta. ${esc(feridaTxt({ferida:+f.ferida}))} Sai com descanso ou ninja médico.</span>${M?'<button type="button" class="bt mini" id="vlFerida">Tratar</button>':''}</div>`:''}${les.length?les.map((l,i)=>`<div class="vlLe"><b>${esc(l.n)}</b><span>${esc(lesaoTxt(l.n))} Sara em ${l.desc} descanso${l.desc>1?'s':''} longo${l.desc>1?'s':''} ou com ninja médico.</span>${M?`<button type="button" class="bt mini" data-vltrata="${i}">Tratar</button>`:''}</div>`).join(''):'<p class="trv">Nenhuma. Quem sai da luta com menos de 20% da vida leva uma.</p>'}
        ${M?`<div class="vlLeAdd"><select id="vlLesSel" aria-label="Lesão">${LESOES.map(l=>`<option>${esc(l[0])}</option>`).join('')}</select><button type="button" class="bt mini" id="vlLesAdd">Dar lesão</button></div>`:''}</div>`:''}
    </section>`;
  },
  bind(f,re){
    if(!ehMestre())return;
    $$('[data-vlr]').forEach(b=>b.onclick=()=>{repGanha(f,+b.dataset.vlr,'Ajuste do mestre');re()});
    const t=$('#vlTime');if(t)t.onchange=()=>{f.time=t.value.trim().slice(0,24);re()};
    $$('[data-vltrata]').forEach(b=>b.onclick=()=>{const l=f.lesoes.splice(+b.dataset.vltrata,1)[0];if(l)ganho(f,'lesao','−'+l.n,'Tratada');re()});
    const fe=$('#vlFerida');if(fe)fe.onclick=()=>{delete f.ferida;re()};
    const a=$('#vlLesAdd');if(a)a.onclick=()=>{const n=$('#vlLesSel').value;if((f.lesoes||[]).some(l=>l.n===n))return toast('Já tem essa lesão.');(f.lesoes=f.lesoes||[]).push({n,desc:LESAO_DESC,em:Date.now()});re()};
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
    if(ini&&AR){snapshot();ini.forEach(n=>AR.comb.push(npc(n,nv,n.includes('Assassino')||n.includes('ANBU')?'ken':n.includes('Akatsuki')?'nin':'tai','i',n.includes('Akatsuki')?2:0)));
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
