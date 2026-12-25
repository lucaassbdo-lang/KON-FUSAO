/* ---------- seção da ficha (aba Além do Limite) ---------- */
const painelBijuu={
  html(f,k){
    const b=bijuuDe(f),M=ehMestre();
    if(!b&&!M)return '';
    if(!b)return `<details class="bloco bjMestre"><summary>Bijū (só o mestre vê)</summary><p class="trv">Selar uma bijū nesta ficha libera a seção de jinchūriki pro player: regeneração, chakra extra, elemento, técnica da bijū, modos e laço.</p>
      <div class="campos"><div class="campo"><label for="bjSel">Bijū</label><select id="bjSel"><option value="">Nenhuma</option>${BIJUUS.map(x=>`<option value="${x.id}">${x.n} · ${x.caudas} cauda${x.caudas>1?'s':''}</option>`).join('')}</select></div></div>
      <button type="button" class="bt pri" id="bjSela">Selar na ficha</button></details>`;
    const l=lacoDe(f),[,nv,txt]=lacoNivel(f),est=bijuuEstagios(b),jaI=Math.max(-1,...modosDaLinhagem(f).filter(m=>m.trilha==='jinchuriki').map(m=>['I','II','III','IV','V'].indexOf(m.est)));
    return `<section class="bloco bjSec" style="--bj:${b.cor}"><span class="bjKj" aria-hidden="true">${b.kj}</span>
      <header><small>JINCHŪRIKI · ${b.caudas} CAUDA${b.caudas>1?'S':''}</small><h2>${esc(b.n)}</h2></header>
      <div class="bjGrade">
        <div class="bjBox"><b>+${b.ck}%</b><span>reserva de chakra<br><small>${fmt(Math.round(k.ck))} com a bijū</small></span></div>
        <div class="bjBox"><b>${bijuuRegen(f)}%</b><span>da vida regenera<br><small>no começo de cada turno</small></span></div>
        <div class="bjBox"><b>${esc(b.elTxt)}</b><span>manipulação elemental<br><small>conta como afinidade</small></span></div>
      </div>
      <div class="bjSkill"><small>TÉCNICA DA BIJŪ</small><b>${esc(b.skill.n)}</b><p>${esc(b.skill.txt)}</p></div>
      <p class="bjPass"><b>Passiva:</b> ${esc(b.passiva)}</p>
      <div class="bjLaco"><div class="bjLacoT"><small>LAÇO COM ${esc(b.n.toUpperCase())}</small><b>${nv}</b><span>${l}/100</span></div>
        <div class="bjBarra"><i style="width:${l}%"></i>${BIJUU_LACO.slice(1).map(([m])=>`<u style="left:${m}%"></u>`).join('')}</div><p>${esc(txt)}</p>
        ${M?`<div class="bjLacoM"><input type="range" min="0" max="100" step="5" value="${l}" id="bjLaco" aria-label="Laço com a bijū"><button type="button" class="bt mini" id="bjLacoMenos">−10</button><button type="button" class="bt mini" id="bjLacoMais">+10</button></div>`:''}</div>
      <div class="bjModos"><small>MODOS (Além do Limite)</small><ol>${est.map((n,i)=>{const e=ESTAGIO[i];if(!M&&i>jaI)return `<li><b>${['I','II','III','IV','V'][i]} · ???</b><span>Ainda selado</span></li>`;return `<li><b>${['I','II','III','IV','V'][i]} · ${esc(n)}</b><span>${e?esc(e[1])+' dano · '+esc(e[2])+' escudo'+(e[3]&&e[3]!=='sem extra'?' · '+esc(e[3]):''):''}</span></li>`}).join('')}</ol></div>
      ${M?`<div class="bjM"><button type="button" class="bt mini red" id="bjTira">Tirar a bijū da ficha</button></div>`:''}</section>`;
  },
  bind(f,re){
    const s=$('#bjSela');if(s)s.onclick=()=>{const id=$('#bjSel').value;if(!id)return toast('Escolha a bijū.');
      f.bijuu={id,laco:20,em:Date.now()};const M=new Set(f.marcosLinhagem||[]);M.add('manto');f.marcosLinhagem=[...M];
      ganho(f,'bijuu',bijuuDe(f).n,'Bijū selada pelo mestre');re()};
    const t=$('#bjTira');if(t)t.onclick=async()=>{if(!await kfConfirma('Tirar a bijū desta ficha? A seção some pro player.'))return;delete f.bijuu;
      {const fora=new Set(['manto','manto2','controle']);f.linhagem=chavesLinhagem(f).filter(x=>!fora.has(x));f.marcosLinhagem=marcosLinhagemValidos(f).filter(x=>!fora.has(x))}re()};
    const muda=v=>{f.bijuu.laco=Math.max(0,Math.min(100,v));if(f.bijuu.laco>=80)f.marcosLinhagem=[...new Set([...(f.marcosLinhagem||[]),'controle'])];re()};
    const r=$('#bjLaco');if(r)r.onchange=()=>muda(+r.value);
    const a=$('#bjLacoMais');if(a)a.onclick=()=>muda(lacoDe(f)+10);
    const m=$('#bjLacoMenos');if(m)m.onclick=()=>muda(lacoDe(f)-10);
  }};
