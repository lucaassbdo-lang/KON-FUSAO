/* Pacotes escolhidos na revisão visual (dez/2026): compêndio em capítulos, título com palco, criação em estandarte,
   arena, loja, painel do mestre, mapa e rede. Só visual e organização: nenhuma regra muda aqui. */

/* ======================= GUIA SHINOBI EM CAPÍTULOS ======================= */
const G6_CAPS=[['ini','始','Comece aqui','Nunca joguei. O que eu preciso saber hoje?'],['ninja','己','Seu ninja','Como monto e subo minha ficha?'],['luta','戦','Na luta','É minha vez. O que eu faço, e o que me aconteceu?'],
  ['jutsu','術','Jutsus','O que essa técnica faz, quanto custa e quem usa?'],['perk','技','Perks','Em que gasto minha proficiência?'],['alem','極','Além do Limite','O que é esse poder e qual o preço?'],
  ['vila','里','Vila e missão','O que faço entre uma luta e outra?'],['ap','附','Apêndice','De onde saiu esse número?']];
const G6_EL={katon:['火','Katon','#ff7a4d'],fuuton:['風','Fūton','#8fe09a'],raiton:['雷','Raiton','#ffe14d'],doton:['土','Doton','#d0a76f'],suiton:['水','Suiton','#5cc8ff'],kekkei:['血','Kekkei e raros','#ff8d7a'],cla:['家','De clã','#e0b35a'],corpo:['体','Corpo e arma','#ff7384'],gen:['幻','Genjutsu','#c3a4ff'],med:['医','Medicina','#7fe5ac'],fuu:['封','Fuuinjutsu','#d6b35a'],yy:['陰','Yin-Yang','#9aa7b8'],neutro:['忍','Sem elemento','#ecebd6']};
const G6_KK={mokuton:['木','#8fae5a'],yoton:['熔','#e0562a'],futton:['沸','#d7d2c8'],bakuton:['爆','#ff9d2e'],ranton:['嵐','#6f8cff'],shakuton:['灼','#ff7b4a'],hyoton:['氷','#9fe3ff'],jiton:['磁','#b49a7a']};
const CLA_COR={uchiha:'#a51c30',uzumaki:'#c4481c',senju:'#3f6b35',kaguya:'#8c8874',yuki:'#2f7f9c',chinoike:'#7d1326',hyuuga:'#69639a',namikaze:'#b98a18',sarutobi:'#8a4b22',haruno:'#b3506e',aburame:'#4b5a38',inuzuka:'#7a3a22',nara:'#3a4048',akimichi:'#b0561d',yamanaka:'#6a5296',kazekage:'#a67c3b',hoshigaki:'#2c5d7c',semcla:'#59614f'};
const G6_ATR={tai:'体',con:'耐',agi:'速',nin:'忍',cha:'気',gen:'幻',men:'心',ger:'全'};
const G6_COND={Atordoado:'眩',Preso:'縛',Derrubado:'倒',Sangrando:'血',Envenenado:'毒',Cego:'盲',Exausto:'疲',Selado:'封',Amedrontado:'恐',Queimado:'炎',Paralisado:'雷',Molhado:'濡'};
/* o que já vinha marcado como secreto no próprio texto aparece com lacre pro player; o mestre vê tudo */
/* pro player o guia só traz o que qualquer shinobi formado saberia: os três primeiros estágios dos olhos de clã e as kekkei genkai.
   Mangekyō, Rinnegan, Portões, Sábio, Bijū, selo amaldiçoado e o resto só o mestre lê */
const G6_ALEM_ABERTO=/^Kekkei Genkai/;
const g6Lacre=(a,d)=>d?!d.cla:!G6_ALEM_ABERTO.test(a[0]);
const g6JtSelado=n=>!ehMestre()&&(!!jtReq(n)||jutsuSegredo(null,n)&&!fichas.some(f=>EU()?.id&&f.dono===EU().id&&!jutsuSegredo(f,n)))&&!fichas.some(f=>jtCumpriu(f,n)||(EU()?.id&&f.dono===EU().id&&(f.jutsus||[]).some(j=>nomeJutsu(j.n)===nomeJutsu(n))));
const g6={cap:'ini',g:'katon',rk:'',cla:'',el:'',pk:'tai'};
/* o que não cabe no texto do jutsu novo: alvo, rolagem, defesa, falha e contrajogo (jutsus-novos.js) */
const jtFichaHTML=(n,fora=[])=>{const L=jtFicha(n);return L?`<dl class="jtFx">${L.filter(([k])=>!['Custo','Alcance','Efeito','Recarga',...fora].includes(k)).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`:''};
/* no grupo dos raros dá pra escolher um elemento: aí entram também os de clã daquele elemento */
const g6Mostra=j=>g6.g==='kekkei'&&g6.el?elDoJutsu(j)===g6.el:g6Grupo(j)===g6.g;
const g6Marca=(t,q)=>{t=String(t??'');if(!q)return esc(t);const n=nomeLore(t),i=nomeLore(q)&&n.length===t.length?n.indexOf(nomeLore(q)):t.toLowerCase().indexOf(q.toLowerCase());
  return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length))};
const g6Rk=r=>`<span class="rk6 r-${r}">${r}</span>`;
const g6Li=(kj,cor,nome,dir,corpo,q,rank)=>`<details class="g6Li"><summary style="--e:${cor}"><i aria-hidden="true">${kj}</i><b>${g6Marca(nome,q)}</b><small>${esc(dir)}</small>${rank?g6Rk(rank):'<span></span>'}</summary><div>${corpo}</div></details>`;
const g6Cd=(kj,nome,txt,sai,q,cls='')=>`<article class="g6Cd ${cls}">${kj?`<i aria-hidden="true">${kj}</i>`:''}<b>${g6Marca(nome,q)}</b><p>${g6Marca(txt,q)}</p>${sai?`<u><em>Como sai</em>${g6Marca(sai,q)}</u>`:''}</article>`;
const g6Grupo=j=>G6_KK[j[0]]?'kekkei':G6_EL[j[0]]?j[0]:'neutro';
/* o multiplicador do rank só vale pra quem tira vida */
const g6Bate=j=>['jutsu','genjutsu','tecnica','arma'].includes(presetJutsu({n:j[1]}).tipo)&&!JT_EFEITOS[j[1]]?.semDano;
function g6Jutsu(j,q){
  const kk=G6_KK[j[0]],g=G6_EL[g6Grupo(j)],s=SELOS[j[1]],c=j[4]&&CLA(j[4]);
  return g6Li(j[0]==='cla'?CLA_KJ[j[4]]||'家':kk?kk[0]:g[0],kk?kk[1]:g[2],j[1],fmt((RK[j[2]]?.[1]||0)*(presetJutsu({n:j[1]}).tipo==='tecnica'?.5:1))+' chakra',
    `<p>${g6Marca(j[3],q)}</p>${jtFichaHTML(j[1])}<p class="g6Mt">${g6Bate(j)?'Dano ×'+String(RK[j[2]]?.[0]||1).replace('.',','):'Sem dano direto'}${c?` · ${esc(c.n)} · ${esc(rotuloNaturezaJutsu(j))}`:''}</p>${s?`<div class="g6Selos" aria-label="Selos de mão">${[...s].map(x=>`<span>${esc(x)}<small>${SELO_N[x]||'Cruz'}</small></span>`).join('')}</div>`:''}`,q,j[2]);
}
/* troca o quadrado do jutsu pelo selo do elemento */
{const _j=g6Jutsu;g6Jutsu=(j,q)=>{const n=elDoJutsu(j),s=j[0]==='cla'&&n==='cla'?'':elSelo(n);return s?_j(j,q).replace(/<i aria-hidden="true">[^<]*<\/i>/,()=>s):_j(j,q)}}
const g6Perk=(p,q)=>g6Li(G6_ATR[p[0]]||'技','var(--selo2)',p[1],PKCAT[p[0]]||'',`<ol>${[2,3,4].map(i=>`<li><b>Nível ${'I'.repeat(i-1)}</b>${g6Marca(p[i],q)}</li>`).join('')}</ol>`,q);
function g6Cla(c,q){c=claVisto(c);
  return `<details class="g6Cla" style="--h:${CLA_COR[c.id]||'#555'}"><summary><i aria-hidden="true">${CLA_KJ[c.id]||'族'}</i><span>${c.u?'<em class="un">Único</em>':''}<b>${g6Marca(c.n,q)}</b><em>${esc(fxTxt(c))}</em><small>${esc(c.p.map(p=>p[0]).join(' e '))}</small></span></summary>
    <div><p class="g6Hist">${esc(c.t)}</p>${c.p.map(p=>`<p><b>${esc(p[0])}:</b> ${g6Marca(p[1],q)}</p>`).join('')}${c.h?`<p><b>Hiden:</b> ${esc(c.h)}</p>`:''}${c.w?`<p><b>Peso:</b> ${esc(c.w)}</p>`:''}${(c.ramos||[]).map(r=>`<section class="g6Casa"><h4>${esc(r.n)}</h4><p>${esc(r.t)}</p>${r.p.map(p=>`<p><b>${esc(p[0])}:</b> ${esc(p[1])}</p>`).join('')}</section>`).join('')}</div></details>`;
}
const g6Cls=(c,q)=>g6Li((CLS_UI[c.id]||['道'])[0],'var(--selo2)',c.n,c.id==='bar'?'Qualquer':c.at.map(k=>AN[k]).join(', '),
  `<p class="g6Hist">${esc(c.f||'')}</p>${c.dado?`<p><b>Dado:</b> ${esc(c.dado)}</p>`:''}<ol><li><b>${esc(c.as[0])}</b>${g6Marca(c.as[1],q)}</li><li><b>${esc(c.hb[0])}</b>${g6Marca(c.hb[1],q)}</li><li class="fr"><b>Fraqueza: ${esc(c.fr[0])}</b>${esc(c.fr[1])}</li></ol>`,q);
/* as regras continuam escritas num lugar só (rComp antigo, app.js): daqui só pego os blocos prontos e mudo de lugar */
let g6Sis=null;
const g6RegraAntiga=rComp;
function g6Blocos(){
  if(g6Sis)return g6Sis;const a=compAba,q=compQ;compAba='sistema';compQ='';g6RegraAntiga();g6Sis={};
  for(const b of $$('#compCorpo .bloco')){const h=$('h2',b);if(!h)continue;const n=h.textContent.trim();h.remove();g6Sis[n]=b.innerHTML}
  compAba=a;compQ=q;return g6Sis;
}
const g6Folha=(n,mini='')=>{const h=g6Blocos()[n];return h?`<section class="g6Regra">${mini?`<h3>${mini}</h3>`:`<h3>${n}</h3>`}${h}</section>`:''};
/* quebra o texto corrido de Combate nos seus próprios títulos em negrito, sem mudar palavra */
let g6CbMemo=null;
function g6Combate(){
  if(g6CbMemo)return g6CbMemo;const d=document.createElement('div');d.innerHTML=g6Blocos().Combate||'';const o=[];
  const chaves=['Ordem por lado','Sequência','Esquiva','Bloqueio','Kawarimi','Contra-jutsu','Queda','Ferimento','Corta-cura'];
  for(const p of d.querySelectorAll('p')){let at=null;for(const n of [...p.childNodes]){const t=n.textContent.replace(/:$/,'').trim();if(n.nodeName==='B'&&chaves.includes(t)){at=[t,''];o.push(at)}else if(at)at[1]+=n.nodeName==='B'?n.outerHTML:esc(n.textContent)}}
  return g6CbMemo=new Map(o.map(([k,v])=>[k,v.replace(/^[\s:.]+/,'').trim().replace(/^./,c=>c.toUpperCase())]));
}
const G6_CBK={'Ordem por lado':'順','Sequência':'連',Esquiva:'避',Bloqueio:'守',Kawarimi:'替','Contra-jutsu':'衝',Queda:'落',Ferimento:'傷','Corta-cura':'断'};
const g6Cb=L=>`<div class="g6Cds">${L.map(k=>{const t=g6Combate().get(k);return t?`<article class="g6Cd reg"><i aria-hidden="true">${G6_CBK[k]}</i><b>${k}</b><p>${t}</p></article>`:''}).join('')}</div>`;
const g6CondKj=c=>G6_COND[c[0]]||G6_COND[Object.keys(G6_COND).find(k=>c[0].startsWith(k.slice(0,5)))]||'状';
const g6H=(t,s='')=>`<h3 class="g6H">${t}${s!==''?` <small>${s}</small>`:''}</h3>`;
const G6_CORPO={
  ini:()=>`<div class="g6Cola"><div><b>O dado</b><span>Tudo é d20 mais bônus fixos. O atributo não soma no dado: ele pesa no dano, na vida e no chakra.</span></div><div><b>Seu turno</b><span>Cada ação que acerta deixa você continuar. Errou, a vez passa.</span></div><div><b>Se atacarem você</b><span>Esquiva, bloqueio, Kawarimi ou contra-jutsu.</span></div><div><b>Se der ruim</b><span>Cada condição diz como sai. <button type="button" class="g6Lk" data-g6cap="luta">Abrir Na luta</button></span></div></div>
    ${g6Folha('O dado')}${g6H('Os 7 atributos')}<div class="g6Cds">${ATR.map(a=>g6Cd(G6_ATR[a.k],a.n,a.d,'','','reg')).join('')}</div>
    ${g6H('Leia nessa ordem')}<ol class="g6Ordem">${[['ninja','Escolha clã e classe'],['luta','Seu turno e as 4 defesas'],['jutsu','Seus primeiros jutsus'],['perk','Perks, depois da primeira sessão'],['alem','Além do Limite, quando a história pedir']].map(([k,t])=>`<li><button type="button" data-g6cap="${k}">${t}</button></li>`).join('')}</ol>`,
  ninja:()=>`${g6H('Clãs',CLAS.length+', toque pra abrir')}<div class="g6Clas">${CLAS.map(c=>g6Cla(c)).join('')}</div>${g6H('Classes',CLS.length)}${CLS.map(c=>g6Cls(c)).join('')}${g6Folha('Pontos')}${g6Folha('Fórmulas')}${g6Folha('Progressão')}${g6H('Linhagem')}<div class="g6Cds">${g6Cd('系','Pontos de linhagem','Você começa com 1 ponto e ganha mais 1 a cada 10 níveis. Gasta na árvore, dentro de Além do Limite na ficha.','','','reg')}</div>`,
  luta:()=>`${g6H('Turno')}${g6Cb(['Ordem por lado','Sequência']).replace(/<\/div>$/,'')}${g6Cd('歩','Andar na luta',`No seu turno, ${MOV_BASE} m mais 1 m a cada ${MOV_AGI} de Agilidade saem de graça. Passou disso, cada trecho igual gasta 1 ação.`,'','','reg')}</div>${g6H('As 4 defesas')}${g6Cb(['Esquiva','Bloqueio','Kawarimi','Contra-jutsu'])}
    ${g6H('Ferimento','pelo ponto mais baixo da sua vida na luta')}<div class="g6Fer"><div style="--f:#8fd16a"><b>Leve</b>Abaixo de 75%. Nada muda.</div><div style="--f:#e8c54a"><b>Médio</b>Abaixo de 50%. Cura rende 90%.</div><div style="--f:#ff8a2b"><b>Grave</b>Abaixo de 25%. Rende 80%, até 90% da vida.</div><div style="--f:#d7263d"><b>Mortal</b>Chegou a 0. Rende 75%, até 70% da vida.</div></div>${g6Cb(['Ferimento','Queda','Corta-cura'])}
    ${g6H('Lesões',`saram em ${LESAO_DESC} descansos longos`)}<p class="g6Mt">Quem sai da luta com 20% da vida ou menos, ou caído, pode levar uma.</p><div class="g6Cds">${LESOES.map(l=>g6Cd('傷',l[0],l[1])).join('')}</div>
    ${g6H('Condições',COND.length)}<div class="g6Pula" aria-label="Pular pra condição">${COND.map((c,i)=>`<button type="button" data-g6cond="${i}" title="${esc(c[0])}" aria-label="${esc(c[0])}">${g6CondKj(c)}</button>`).join('')}</div><div class="g6Cds">${COND.map((c,i)=>g6Cd(g6CondKj(c),c[0],c[1],c[2]).replace('<article ',`<article id="g6cond${i}" tabindex="-1" `)).join('')}</div>${g6Folha('Ranks','Ranks de jutsu')}`,
  jutsu:()=>{const n={};for(const j of JT){if(g6JtSelado(j[1]))continue;const g=g6Grupo(j);n[g]=(n[g]||0)+1}const sel=JT.filter(j=>g6Mostra(j)&&g6JtSelado(j[1])).length,L=JT.filter(j=>!g6JtSelado(j[1])&&g6Mostra(j)&&(!g6.rk||j[2]===g6.rk)&&(g6.g!=='cla'||!g6.cla||j[4]===g6.cla)).sort((a,b)=>'DCBAS'.indexOf(a[2])-'DCBAS'.indexOf(b[2]));
    const cl=[...new Set(JT.filter(j=>j[0]==='cla').map(j=>j[4]))];
    return `<div class="g6Selecao" role="group" aria-label="Natureza">${Object.entries(G6_EL).filter(([k])=>n[k]).map(([k,v])=>`<button type="button" data-g6g="${k}" aria-pressed="${k===g6.g}" style="--e:${v[2]}">${elSelo(k)}${v[1]}<small>${n[k]}</small></button>`).join('')}</div>
      <div class="g6Fil"><span role="group" aria-label="Rank">${['','D','C','B','A','S'].map(r=>`<button type="button" data-g6r="${r}" aria-pressed="${r===g6.rk}">${r||'Todos'}</button>`).join('')}</span>${g6.g==='cla'?`<select id="g6SelCla" aria-label="Clã"><option value="">Todos os clãs</option>${cl.map(c=>`<option value="${c}"${c===g6.cla?' selected':''}>${esc(CLA(c)?.n||c)}</option>`).join('')}</select>`:''}${g6.g==='kekkei'?`<select id="g6SelEl" aria-label="Elemento"><option value="">Todos os elementos</option>${ELEMENTOS.filter(e=>JT.some(j=>j[0]===e.id&&G6_KK[e.id])).map(e=>`<option value="${e.id}"${e.id===g6.el?' selected':''}>${esc(e.jp&&e.jp!==e.n?e.n+' · '+e.jp:e.n)}</option>`).join('')}</select>`:''}</div>${L.map(j=>g6Jutsu(j)).join('')||'<p class="g6Nada">Nenhum jutsu com esse rank aqui.</p>'}${sel?`<div class="g6Lacre"><i aria-hidden="true">封</i><b>${sel===1?'1 técnica selada':sel+' técnicas seladas'}</b><span>Você descobre jogando.</span></div>`:''}`},
  perk:()=>`<div class="g6Selecao" role="group" aria-label="Atributo">${Object.entries(PKCAT).map(([k,n])=>`<button type="button" data-g6k="${k}" aria-pressed="${k===g6.pk}" style="--e:var(--selo2)"><i aria-hidden="true">${G6_ATR[k]||'技'}</i>${esc(n)}<small>${PK.filter(p=>p[0]===k).length}</small></button>`).join('')}</div><div class="g6Lista">${PK.filter(p=>p[0]===g6.pk).map(p=>g6Perk(p)).join('')}</div>`,
  alem:()=>`<p class="g6Mt">Todo poder é um modo que se liga: custa 1 ação, dura 3 a 5 turnos, rola Controle a cada turno e deixa Exausto no fim, pelo tempo que o mestre disser. O dano do estágio soma com os outros bônus até +100%; no estágio V, o limite sobe pra +150%.</p>${g6H('Os cinco estágios')}<div class="g6Est">${ESTAGIO.map(e=>`<div><i>${e[0]}</i><b>Dano ${e[1]}</b><span>Escudo ${e[2]}</span><span>${e[3]==='—'?'Sem extra':esc(e[3])}</span><small>DT ${e[4]}</small></div>`).join('')}</div>${g6H('Os poderes')}${g6Poderes()}`,
  vila:()=>`${g6H('Reputação','o que cada nível abre')}<div class="g6Trilho">${REP_NIVEIS.map(r=>`<div><i>${r[0]<0?'−':r[0]}</i><b>${esc(r[1])}</b><span>${esc(r[2])}</span></div>`).join('')}</div>
    <div class="g6Tab"><table><tr><th>Missão rank</th>${Object.keys(REP_MISSAO).map(r=>`<th>${r}</th>`).join('')}</tr><tr><td>Reputação que rende</td>${Object.values(REP_MISSAO).map(v=>`<td>+${v}</td>`).join('')}</tr><tr><td>Reputação que pede</td>${Object.keys(REP_MISSAO).map(r=>`<td>${REP_RANK_MIN[r]||'livre'}</td>`).join('')}</tr></table></div>
    ${g6H('Treino e missão solo')}<div class="g6Cds">${g6Cd('修','Treino da semana',`O mestre libera na sua ficha. Você escolhe o que treinar e rola d20 contra DT ${TREINO_DT}, com +1 a cada 25 no atributo (teto +5). A recompensa sai quando o mestre aprova.`,'','','reg')}${g6Cd('任','Missão solo','Também depende do mestre liberar. Você joga pelo site, e o resultado espera a aprovação dele.','','','reg')}</div>
    ${g6H('Loja','como o rank muda o equipamento')}<div class="g6Tab"><table><tr><th>Rank</th>${LOJA_RANKS.map(r=>`<th>${g6Rk(r)}</th>`).join('')}</tr><tr><td>Dano da arma</td>${LOJA_RANKS.map(r=>`<td>×${String(LOJA_PESO_ARMA[r]).replace('.',',')}</td>`).join('')}</tr><tr><td>Armadura: Constituição ×</td>${LOJA_RANKS.map(r=>`<td>${LOJA_ARMADURA[r]}</td>`).join('')}</tr></table></div>`,
  ap:()=>`<details class="g6Ap" open><summary><i aria-hidden="true">測</i><b>Tetos (testados)</b></summary><div class="g6Regra">${g6Blocos()['Tetos (testados)']||''}</div></details>`,
};
function g6Poderes(q){
  const olhos=djItens(),M=ehMestre();let selados=0;
  const h=alemLinhas().map(a=>{const d=olhos.find(x=>x.n===a[0]),fechado=g6Lacre(a,d);
    if(fechado&&!M){selados++;return ''}
    const nome=M?a[0]:a[0].split(' →')[0],est=d?(M?d.est:d.est.slice(0,3)):null,obs=d?.obs&&(M||!/mangeky|susanoo|história/i.test(d.obs))?d.obs:'';
    if(q&&!nomeLore([nome,a[1],...(est?est.flatMap(e=>[e.n,e.ef]):[a[2]]),obs].join(' ')).includes(nomeLore(q)))return '';
    return g6Li(fechado?'秘':d?'眼':'極',d&&!fechado?`color-mix(in srgb,${/^#[0-9a-f]{3,8}$/i.test(d.cor||'')?d.cor:'#d33'} 60%,#fff)`:'var(--selo2)',nome,fechado?a[1]+' · só o mestre vê':a[1],
      d?`<ol>${est.map(e=>`<li><b>${esc(e.n)}</b>${g6Marca(e.ef||'',q)}</li>`).join('')}${!M&&d.est.length>3?'<li><b>封</b>Dizem que há mais. Ninguém na Academia confirma.</li>':''}</ol>${obs?`<p class="g6Mt">${esc(obs)}</p>`:''}`:`<p>${g6Marca(a[2],q)}</p>`,q)}).join('');
  return h+(selados&&!q?`<div class="g6Lacre"><i aria-hidden="true">封</i><b>Arquivo selado</b><span>Existem outros poderes. Quem abre é a história.</span></div>`:'');
}
function g6Busca(q){
  const n=nomeLore(q),ac=(...t)=>nomeLore(t.flat(3).join(' ')).includes(n),pr=(L,nm)=>L.sort((a,b)=>nomeLore(nm(b)).startsWith(n)-nomeLore(nm(a)).startsWith(n));
  const pod=document.createElement('div');pod.innerHTML=g6Poderes(q);
  const B=[['Condição','g6Cds',pr(COND.filter(c=>ac(c)),c=>c[0]).map(c=>g6Cd(g6CondKj(c),c[0],c[1],c[2],q))],
    ['Regra','g6Cds',[...g6Combate()].filter(([k,v])=>ac(k,v)).map(([k,v])=>`<article class="g6Cd reg"><i aria-hidden="true">${G6_CBK[k]}</i><b>${g6Marca(k,q)}</b><p>${v}</p></article>`).concat(['O dado','Pontos','Fórmulas','Ranks','Progressão'].filter(k=>ac(k,(g6Blocos()[k]||'').replace(/<[^>]+>/g,' '))).map(k=>g6Folha(k)))],
    ['Jutsu','',pr(JT.filter(j=>!g6JtSelado(j[1])&&ac(j[1],j[3],CLA(j[4])?.n||'')),j=>j[1]).map(j=>g6Jutsu(j,q))],['Perk','',pr(PK.filter(p=>ac(p.slice(1))),p=>p[1]).map(p=>g6Perk(p,q))],
    ['Clã','g6Clas',pr(CLAS.map(claVisto).filter(c=>ac(c.n,c.t,c.p,c.h||'')),c=>c.n).map(c=>g6Cla(c,q))],['Classe','',pr(CLS.filter(c=>ac(c.n,c.f,c.as,c.hb)),c=>c.n).map(c=>g6Cls(c,q))],
    ['Poder','',[...pod.children].map(x=>x.outerHTML)],['Vila','g6Cds',[...LESOES.map(l=>['傷',l[0],l[1]+' Lesão.']),...REP_NIVEIS.map(r=>['名',r[1],r[2]])].filter(x=>ac(x[1],x[2])).map(x=>g6Cd(x[0],x[1],x[2],'',q))]].filter(b=>b[2].length);
  return B.map(([t,c,L])=>`${g6H(t,L.length)}<div class="${c}">${L.slice(0,4).join('')}</div>${L.length>4?`<details class="g6Mais"><summary>Ver mais ${L.length-4}</summary><div class="${c}">${L.slice(4).join('')}</div></details>`:''}`).join('')||vazioHTML('探','Nada com esse nome','Tente uma palavra só, ou parte dela.');
}
rComp=function(){
  g6Blocos();const q=compQ.trim(),busca=q.length>1,cena=$('#compendio');cena.classList.add('g6');
  $('#compBusca').placeholder='Buscar no guia inteiro';
  $('#compAbas').innerHTML=G6_CAPS.map(c=>`<button type="button" data-g6cap="${c[0]}" ${!busca&&c[0]===g6.cap?'aria-current="page"':''}><i aria-hidden="true">${c[1]}</i><span>${c[2]}</span></button>`).join('');
  const c=G6_CAPS.find(x=>x[0]===g6.cap),i=G6_CAPS.indexOf(c),px=G6_CAPS[i+1];
  $('#compCorpo').innerHTML=busca?`<header class="g6Capa"><i aria-hidden="true">探</i><div><h2>Busca</h2><p>Resultados pra “${esc(q)}” no guia inteiro.</p></div></header>`+g6Busca(q)
    :`<header class="g6Capa"><i aria-hidden="true">${c[1]}</i><div><h2>${c[2]}</h2><p>${c[3]}</p></div></header>${G6_CORPO[c[0]]()}${px?`<button type="button" class="g6Px" data-g6cap="${px[0]}"><small>Próximo capítulo</small><b>${px[1]} ${px[2]}</b></button>`:''}`;
  const on=$('#compAbas [aria-current]'),fa=$('#compAbas');if(on&&fa.scrollWidth>fa.clientWidth)fa.scrollLeft=on.offsetLeft-(fa.clientWidth-on.offsetWidth)/2;
};
$('#compendio').addEventListener('click',e=>{
  const b=e.target.closest('[data-g6cap],[data-g6g],[data-g6r],[data-g6k],[data-g6cond]');if(!b)return;const d=b.dataset;let foco='';
  if(d.g6cond!==undefined){const a=$('#g6cond'+d.g6cond);a.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});a.focus({preventScroll:true});return}
  if(d.g6cap){g6.cap=d.g6cap;compQ='';$('#compBusca').value='';foco=`#compAbas [data-g6cap="${d.g6cap}"]`}
  else if(d.g6g){g6.g=d.g6g;g6.rk='';foco=`[data-g6g="${d.g6g}"]`}else if(d.g6k){g6.pk=d.g6k;foco=`[data-g6k="${d.g6k}"]`}else{g6.rk=d.g6r;foco=`[data-g6r="${d.g6r}"]`}
  toca('aba');rComp();$('#compendio '+foco)?.focus({preventScroll:true});if(d.g6cap)$('#compendio').scrollTop=0;
});
$('#compendio').addEventListener('change',e=>{if(e.target.id==='g6SelEl'){g6.el=e.target.value;rComp();$('#g6SelEl')?.focus({preventScroll:true})}if(e.target.id==='g6SelCla'){g6.cla=e.target.value;rComp();$('#g6SelCla')?.focus({preventScroll:true})}});

/* ======================= TÍTULO COM PALCO ======================= */
{
  const T=$('#titulo');
  if(T){
    T.classList.add('t6');
    const q=document.createElement('div');q.className='t6Quadro';q.id='t6Quadro';q.setAttribute('aria-hidden','true');q.innerHTML='<span class="t6Arte"></span><i></i><b></b>';
    $('.tMolde',T).append(q);
    /* o que cada item mostra no quadro. Sem arte própria ainda? usa a que o site já tem (dá pra trocar o arquivo aqui) */
    const CENA6={fichas:['続','Seus ninjas',''],novo:['新','A Academia abre a porta','assets/academia.webp'],mapa:['図','O mundo e onde a mesa está','assets/mapa-mundo2.webp'],loja:['商','Armas, livros e pergaminhos','assets/vila-konoha.webp'],
      jornal:['報','Notícias do mundo ninja','assets/vila.webp'],rede:['話','Times, fotos e missões','assets/vila-kumo.webp'],compendio:['書','Clãs, classes, jutsus e regras','assets/hagoromo.webp'],cronica:['録','Sessões, arquivos e lore','assets/titulo.webp'],cofre:['蔵','Só o mestre vê','assets/vila-iwa.webp'],campanha:['巻','A mesa inteira num lugar','assets/vila.webp']};
    const chave=b=>b.matches('summary')?'campanha':b.dataset.loja!==undefined?'loja':b.dataset.cofre?'cofre':b.dataset.ir;
    let some=0;
    const mostra=k=>{const c=CENA6[k];if(!c)return;clearTimeout(some);let src=c[2];
      if(k==='fichas'){const f=[...fichas].filter(x=>!x.teste&&!x.npc).sort((a,b)=>(b.em||0)-(a.em||0))[0];src=f?.ret||'assets/academia.webp'}
      if(q.dataset.k===k&&q.classList.contains('on'))return;q.dataset.k=k;$('.t6Arte',q).style.backgroundImage=`url("${String(src).replace(/"/g,'')}")`;$('i',q).textContent=c[0];$('b',q).textContent=c[1];
      q.classList.remove('on');void q.offsetWidth;q.classList.add('on');T.classList.add('t6Cena')};
    const tira=()=>{clearTimeout(some);some=setTimeout(()=>{q.classList.remove('on');T.classList.remove('t6Cena')},260)};
    $('.menu',T).addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('.mItem');b?mostra(chave(b)):0});
    $('.menu',T).addEventListener('pointerleave',tira);
    $('.menu',T).addEventListener('focusin',e=>{const b=e.target.closest('.mItem');if(b&&b.matches(':focus-visible'))mostra(chave(b))});
    $('.menu',T).addEventListener('focusout',tira);
    /* arte de cada cartão do submenu */
    for(const b of T.querySelectorAll('.mSub .mItem')){const c=CENA6[chave(b)];if(c)b.style.setProperty('--arte',`url("${new URL(c[2],document.baseURI)}")`)}
  }
}

/* ======================= CRIAÇÃO EM ESTANDARTE ======================= */
const G6_PASSO_KJ=['名','族','技','段','点','術','完'];
cartaClaCriacao=function(c,f){c=claVisto(c);
  const ocupado=c.u&&unicoOcupado(c.id,f.id),on=f.cla===c.id,heranca=herancaElemental({cla:c.id}),fixas=afinidadesGarantidas({cla:c.id}),alt=afinidadesAlternativas({cla:c.id});
  return `<button type="button" class="claOpcao cl6${on?' on':''}" data-cla="${c.id}" aria-pressed="${on}" style="--h:${CLA_COR[c.id]||'#555'}"${ocupado?' disabled':''}>
    <i class="cl6Fx" aria-hidden="true">${CLA_KJ[c.id]||'族'}</i><span class="cl6Tx">
    <span class="claTopo"><strong>${esc(c.n)}</strong>${c.u&&!ocupado?'<small class="claUnico">Único</small>':''}</span>
    <span class="claAtributos">${esc(fxTxt(c))}</span>
    <span class="claDescricao">${esc(c.t)}</span>
    ${fixas.length||alt.length||heranca?`<span class="claElementos">${fixas.map(seloAfinidade).join('')}${alt.length?`<span class="claHeranca">${alt.map(e=>EL[e]).join(' ou ')}</span>`:''}${heranca?`<span class="claHeranca">${heranca}</span>`:''}</span>`:''}
    ${on?`<span class="cl6Pass">${c.p.map(([n,d])=>`<span><b>${esc(n)}</b> ${esc(d)}</span>`).join('')}${c.h?`<span><b>Hiden</b> ${esc(c.h)}</span>`:''}</span>`:`<span class="claPassivas">${c.p.map(([n])=>esc(n)).join(' · ')}</span>`}
    </span>${ocupado?'<em class="cl6Oc" aria-hidden="true">済</em><span class="cl6OcTx">Já tem dono</span>':''}</button>`;
};
{const rN=rNovo;rNovo=function(){const antes=$('#novo').scrollTop,r=rN.apply(this,arguments);
  const t=$('#trilha');t.className='trilha tr6';
  t.innerHTML=PASSOS.map((p,i)=>`<span class="${i===passo?'on':i<passo?'ok':''}"${i===passo?' aria-current="step"':''}><i aria-hidden="true">${G6_PASSO_KJ[i]}</i><b>${p}</b></span>`).join('');
  /* passo do clã: as passivas agora abrem dentro da carta escolhida */
  if(passo===1)$('#passo .claDetalhes')?.remove();
  if(passo===6&&rasc)$('#passo').classList.add('fim6');else $('#passo').classList.remove('fim6');
  if(antes&&passo===1)$('#novo').scrollTop=antes;return r}}

/* ======================= LOJA: vitrine larga ======================= */
/* desenho simples por categoria, em traço, até as artes chegarem (assets/loja/<id>.webp entra sozinha quando existir em LOJA_ARTE) */
const LOJA_ARTE={};
const LJ6_SVG={arma:'<path d="M46 6 26 34l-8-6L10 54l22-14-6-6L58 14z"/><circle cx="12" cy="56" r="5"/>',armadura:'<path d="M14 12 26 8q6 8 12 0l12 4 4 16-8 4v24H18V32l-8-4z"/><path d="M18 40h28M18 48h28M32 16v36"/>',livro:'<path d="M12 10h36a4 4 0 0 1 4 4v42H16a4 4 0 0 1-4-4zM12 50a4 4 0 0 1 4-4h36M22 10v36"/>',pergaminho:'<path d="M12 14h40v8H12zM16 22v26h32V22M12 48h40v8H12zM24 30h16M24 38h16"/>',ferramenta:'<path d="m32 4 6 20 20 8-20 6-6 20-6-20-20-6 20-8z"/><circle cx="32" cy="32" r="5"/>',remedio:'<path d="M24 6h16v10l8 10v32H16V26l8-10zM16 36h32M32 40v12M26 46h12"/>'};
{const lc=lojaCard;lojaCard=function(it,f,M){const a=LOJA_ARTE[it.id]||lojaArte(it);
  return lc(it,f,M).replace('<header><i class="ljKj"',`<span class="lj6Arte" aria-hidden="true">${a?`<img src="${esc(a)}" alt="">`:`<svg viewBox="0 0 64 64">${LJ6_SVG[it.cat]||LJ6_SVG.ferramenta}</svg>`}</span><header><i class="ljKj"`)}}

/* ======================= PAINEL DO MESTRE EM TRÊS FAIXAS ======================= */
{const ap=abrePainelMestre;abrePainelMestre=function(){const r=ap.apply(this,arguments),g=$('.pmModal .pmGrade');if(!g)return r;
  const F={agora:['今','Agora','quem está na mesa e o que espera você'],prep:['備','Preparar','missão, encontro e gente nova'],mesa:['卓','Mesa','ferramentas de vez em quando']},caixa={};
  for(const [k,v] of Object.entries(F)){const s=document.createElement('section');s.className='pm6 pm6-'+k;s.innerHTML=`<header><i aria-hidden="true">${v[0]}</i><h3>${v[1]}</h3><small>${v[2]}</small></header><div></div>`;caixa[k]=s;}
  const onde=t=>/^(Grupo|Luta agora|Pedidos)/.test(t)?'agora':/^(Missões|Gerador|Treinos|Criador)/.test(t)?'prep':'mesa';let notas=null;
  for(const b of [...g.children]){const t=$('h3',b)?.textContent||'';if(t.startsWith('Notas')){notas=b;continue}$('div',caixa[onde(t)]).append(b)}
  const col=document.createElement('div');col.className='pm6Col';col.append(caixa.agora,caixa.prep,caixa.mesa);g.classList.add('pm6Grade');g.append(col);if(notas){notas.classList.add('pm6Notas');g.append(notas)}
  /* missões: quatro à vista, o resto no toque */
  const ul=$('.pm6-prep .pmLista',g);if(ul&&ul.children.length>4){[...ul.children].slice(4).forEach(li=>li.hidden=true);const bt=document.createElement('button');bt.type='button';bt.className='linkBt pm6Mais';bt.textContent=`Ver todas (${ul.children.length})`;bt.onclick=()=>{[...ul.children].forEach(li=>li.hidden=false);bt.remove()};ul.after(bt)}
  /* laranja cheio só no botão principal */
  $$('.pm6-mesa .bt.pri,.pm6-prep .bt.pri:not(#pmGera)',g).forEach(b=>b.classList.remove('pri'));return r}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-painel-mestre]');if(b&&!$('.pmModal')){e.preventDefault()}},true);

/* ======================= ARENA ======================= */
/* o cartão do d20 vira faixa: nomes, dados e resultado carimbado, sem tapar o golpe */
{const mr=mostraRolagem;mostraRolagem=function(R){mr(R);const el=$('#d20Mesa');if(!el)return;el.classList.add('d6');
  const a=$('#arena .msSvg');if(a&&!$('#arena').hidden){const b=a.getBoundingClientRect();if(b.width>200){el.style.setProperty('--dx',Math.round(b.left)+'px');el.style.setProperty('--dw',Math.round(b.width)+'px');el.style.setProperty('--dy',Math.max(8,Math.round(b.top))+'px')}}}}

/* ======================= CONFIGURAÇÕES COM ÍNDICE ======================= */
{const w=$('#config>.wrap');if(w){w.removeAttribute('style');w.classList.add('cf6');
  const G=[['音','Som',/^Som/],['画','Tela',/^(Tela|Movimento)/],['蔵','Dados',/^(Backup|Onde)/],['助','Ajuda',/^Ajuda/]],nav=document.createElement('nav');nav.className='cf6Nav';nav.setAttribute('aria-label','Seções das configurações');
  nav.innerHTML=G.map((g,i)=>`<button type="button" data-cf6="${i}"><i aria-hidden="true">${g[0]}</i>${g[1]}</button>`).join('');const corpo=document.createElement('div');corpo.className='cf6Corpo';corpo.append(...w.children);w.append(nav,corpo);
  nav.onclick=e=>{const b=e.target.closest('button');if(!b)return;const re=G[b.dataset.cf6][2],al=[...corpo.querySelectorAll('.bloco')].find(x=>re.test($('h2',x)?.textContent||''));al?.scrollIntoView({block:'start',behavior:comEfeitos()?'smooth':'auto'})}}}

/* clima e hora com amostra; fim de luta com pódio */
{const ac=abreClima;abreClima=function(){const r=ac.apply(this,arguments);const K={limpo:'晴',chuva:'雨',tempestade:'嵐',nevoa:'霧',neve:'雪',dia:'昼',tarde:'夕',noite:'夜'};$$('.clOp').forEach(b=>b.dataset.kj=K[b.dataset.clt||b.dataset.clh]||'');return r}}
{const af=abreFimLuta;abreFimLuta=function(){const r=af.apply(this,arguments),m=$('.fmModal');if(!m||!AR)return r;
  const P=AR.placar||{},L=AR.comb.filter(c=>!c.mestreDe&&P[c.id]?.d>0).sort((a,b)=>P[b.id].d-P[a.id].d).slice(0,3),ul=$('.fmPlacar',m);if(!L.length||!ul)return r;
  const d=document.createElement('div');d.className='fm6Podio';d.innerHTML=L.map(c=>{const f=c.fichaId&&fichas.find(x=>x.id===c.fichaId),im=f?retratoDe(f):c.img;return `<div>${im?`<img src="${esc(im)}" alt="">`:`<i aria-hidden="true">${esc(c.kanji||'忍')}</i>`}<b>${esc(c.nome)}</b><span>${fmt(P[c.id].d)} de dano${P[c.id].k?` · ${P[c.id].k} fora de combate`:''}</span></div>`}).join('');ul.before(d);return r}}

/* o mesmo letreiro do título no login e nos créditos */
const letreiro6=()=>{for(const e of $$('.lgArte>span,.cdLogo')){if(e.closest('.lt6'))continue;e.innerHTML='<span class="nzTit" data-t="KON//FUSÃO">KON//FUSÃO</span>';e.classList.add('nzLogo','lt6')}};
{const mo=modal;modal=function(){const r=mo.apply(this,arguments);letreiro6();return r}}
{const i6=ir;ir=function(){const r=i6.apply(this,arguments);setTimeout(letreiro6,60);return r}}

/* saiu da arena: a faixa do dado não vai junto */
{const i6=ir;ir=function(n){if(n!=='arena')$('#d20Mesa')?.remove();return i6.apply(this,arguments)}}
