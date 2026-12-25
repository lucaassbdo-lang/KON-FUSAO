/* Mesa: backups (tela do mestre), tutorial por tela, d20 que a mesa inteira vê e modo espectador. */

/* ======================= BACKUPS ======================= */
async function abreBackups(){
  const t=chaveMestre();
  const m=modal(`<h2 style="font:400 28px var(--disp);margin:0 0 4px">BACKUPS DA MESA</h2><p class="trv">Todo dia, antes da primeira gravação, a mesa inteira (fichas, Cofre, crônica, mapa, jornal) é copiada. Ficam 14 dias. Restaurar guarda antes um backup do jeito que está agora, então dá pra desfazer.</p><div id="bkLista">${carregaHTML('Buscando os backups','蔵')}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="bt pri" id="bkAgora">Fazer backup agora</button><button class="bt" data-fecha>Fechar</button></div>`);
  m.classList.add('bkModal');
  const L=$('#bkLista',m);
  if(!t||t==='local'||!nuvemOn){L.innerHTML=vazioHTML('蔵','Sem nuvem neste aparelho','Backup automático só roda no site online, no aparelho guardado como do mestre.');$('#bkAgora',m).disabled=true;return}
  const carrega=async()=>{
    try{const r=await fetch('/api/dados?k=backups',{cache:'no-store',headers:arqHeaders(t)});const v=await r.json();if(!r.ok)throw new Error(v.erro||'erro');
      L.innerHTML=v.v.length?`<ol class="bkL">${v.v.map(x=>`<li><div><b>${/^\d{4}-\d{2}-\d{2}$/.test(x.k)?new Date(x.k+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'short'}):esc(x.motivo||'avulso')}</b><small>${new Date(x.em).toLocaleString('pt-BR',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})} · ${x.fichas} fichas · ${x.cofre} itens no Cofre · ${x.kb} KB</small></div><span><button class="bt mini" data-bkb="${esc(x.k)}">Baixar</button><button class="bt mini red" data-bkr="${esc(x.k)}">Restaurar</button></span></li>`).join('')}</ol>`:vazioHTML('蔵','Nenhum backup ainda','O primeiro sai sozinho na próxima vez que alguém salvar algo hoje.');
      $$('[data-bkb]',L).forEach(b=>b.onclick=async()=>{b.disabled=true;try{const r=await fetch('/api/dados?k=backups&baixar='+encodeURIComponent(b.dataset.bkb),{cache:'no-store',headers:arqHeaders(t)});const blob=new Blob([await r.text()],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='konfusao-backup-'+b.dataset.bkb+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}catch(e){toast('Não deu pra baixar.')}b.disabled=false});
      $$('[data-bkr]',L).forEach(b=>b.onclick=async()=>{const k=b.dataset.bkr;if(await kfPergunta(`Isso troca a mesa inteira pelo backup "${k}". Pra confirmar, digite RESTAURAR:`)!=='RESTAURAR')return;b.disabled=true;
        try{const r=await fetch('/api/dados',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({k:'backup',restaurar:k,mestre:t})});const v=await r.json();if(!r.ok||!v.ok)throw new Error(v.erro);toast(`Backup restaurado (${v.fichas} fichas). Recarregando…`);setTimeout(()=>location.reload(),1200)}
        catch(e){toast('Não deu pra restaurar: '+(e.message||'erro'));b.disabled=false}})}
    catch(e){L.innerHTML=`<p class="trv">Não deu pra listar: ${esc(e.message||'erro')}.</p>`}};
  $('#bkAgora',m).onclick=async e=>{e.target.disabled=true;try{const r=await fetch('/api/dados',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({k:'backup',agora:true,mestre:t})});if(!r.ok)throw 0;toast('Backup feito');await carrega()}catch(err){toast('Não deu pra fazer o backup.')}e.target.disabled=false};
  carrega();
}

/* ======================= TUTORIAL POR TELA ======================= */
/* cada tela mostra o seu na primeira vez; "Rever tutorial" nas Configurações zera tudo */
const TOURS={
  titulo:[[null,'Bem-vindo ao KON//FUSÃO','Aqui ficam as fichas, as regras e a história da mesa. Leva um minuto. Cada tela nova mostra a própria dica na primeira vez.'],
    ['#titulo .menu>[data-ir="fichas"]','Continuar','As fichas da mesa, no mural de cada time. Toque na sua pra abrir.'],
    ['#titulo .menu>[data-ir="novo"]','Novo ninja','Cria a sua ficha com o Examinador da Academia. Nível e afinidade são no dado; o mestre ajusta depois.'],
    ['#titulo .menuExtra>summary','Campanha','Mapa, jornal, rede ninja, Guia Shinobi (todas as regras) e a crônica das sessões.'],
    ['#titulo .t5Sino','Avisos','O sino conta o que mudou: jornal novo, missão, boato, quem subiu de nível. Ele aparece em todas as telas.'],
    [null,'Atalhos','Dado rápido no canto (ou tecla D). Esc volta uma tela. Na ficha, as teclas 1 a 0 trocam de aba. Boa sorte, ninja.']],
  fichas:[['#mfVista','Mural ou vitrine','O mural mostra todo mundo por time, com o sensei. A vitrine é o jeito antigo, uma ficha grande por vez.'],
    ['.mfFiltros','Filtros','Busque pelo nome ou filtre por vila e time.'],
    ['.mfCartaz','Cartaz','Toque pra abrir a ficha. A moldura mostra a patente.']],
  ficha:[['[data-fa="status"]','Status','Vida, chakra, reputação na vila, experiência, lesões, notas do mestre e relações.'],
    ['[data-fa="jutsus"]','Jutsus','Controle de chakra (Refino ou Controle Total) e a árvore: o que dá pra aprender e o que falta.'],
    ['[data-fa="diario"]','Diário','Escreva o que rolou na sessão. Pedido de jutsu, treino e item ao mestre também sai daqui.'],
    ['[data-fa="estilo"]','Estilo e cartão','Galeria de imagens, cartão e cartaz pra mandar no grupo.']],
  arena:[['.msBarra','A mesa','Mova o seu token, meça distância e marque o mapa. Andar mais que a Agilidade deixa gasta uma ação.'],
    ['.turnoRapido','Suas ações','Atacar, jutsu, defender e curar. A prévia mostra a chance e o dano antes de rolar.'],
    [null,'O dado é de todo mundo','Quando alguém rola, a mesa inteira vê o d20 girando e o resultado. Terreno, combo, clima e noite mudam a conta (o Guia Shinobi explica os tetos).']]};
function tour(nome,i=0){
  const T=TOURS[nome];if(!T)return;$$('.tutoAlvo').forEach(x=>x.classList.remove('tutoAlvo'));$('#tuto')?.remove();
  const fim=()=>{cfg.tours={...(cfg.tours||{}),[nome]:1};if(nome==='titulo')cfg.tutorial=1;salvaCfg()};
  while(i<T.length&&T[i][0]&&!$(T[i][0]))i++; /* pula alvo que não existe nesta tela */
  if(i>=T.length)return fim();
  const [sel,tit,tx]=T[i],alvo=sel&&$(sel);if(alvo){alvo.classList.add('tutoAlvo');alvo.scrollIntoView?.({block:'center',behavior:'smooth'})}
  const ult=!T.slice(i+1).some(x=>!x[0]||$(x[0]));
  const D=document.createElement('div');D.id='tuto';D.className='tuto'+(alvo?' comAlvo':'');
  D.innerHTML=`<div class="tutoCaixa" role="dialog" aria-label="${esc(tit)}"><small>${i+1} de ${T.length}</small><h3>${esc(tit)}</h3><p>${esc(tx)}</p><div class="tutoBt"><button class="bt" id="tuPula">Pular</button>${i?'<button class="bt" id="tuVolta">Voltar</button>':''}<button class="bt pri" id="tuVai">${ult?'Entendi':'Próximo'}</button></div></div>`;
  document.body.append(D);$('#tuVai').focus();
  $('#tuVai').onclick=()=>{toca('aba');tour(nome,i+1)};$('#tuPula').onclick=()=>{$$('.tutoAlvo').forEach(x=>x.classList.remove('tutoAlvo'));D.remove();fim()};
  const v=$('#tuVolta');if(v)v.onclick=()=>{let j=i-1;while(j>0&&T[j][0]&&!$(T[j][0]))j--;tour(nome,Math.max(0,j))};
}
tutorial=function(i){if(!i){cfg.tours={};salvaCfg()}tour('titulo',i||0)};
function tourDaTela(){
  if(window.__ESPECT||$('#tuto')||document.querySelector('.modal'))return;
  const vis=[...document.querySelectorAll('.cena')].find(c=>!c.hidden)?.id;if(!vis||!TOURS[vis])return;
  if(vis==='titulo'&&!cfg.tutorial&&!(cfg.tours||{}).titulo)return tour('titulo');
  if(vis!=='titulo'&&!(cfg.tours||{})[vis]&&(cfg.tours||{}).titulo)tour(vis);
}
{let t=0;const mo=new MutationObserver(()=>{clearTimeout(t);t=setTimeout(tourDaTela,1400)});document.querySelectorAll('.cena').forEach(c=>mo.observe(c,{attributes:true,attributeFilter:['hidden']}))}
/* quem já tinha visto o tutorial antigo não ganha o do menu de novo, só os das telas */
if(cfg.tutorial&&!(cfg.tours||{}).titulo){cfg.tours={...(cfg.tours||{}),titulo:1};salvaCfg()}

/* ======================= D20 QUE A MESA INTEIRA VÊ ======================= */
/* quem age grava AR.rolagem (sobe junto da arena); cada aparelho mostra o dado girando quando vê uma rolagem nova */
{const ag=MOTOR.agir;MOTOR.agir=function(A,acao){
  const t0=Date.now(),r=ag.apply(this,arguments);
  try{if(r?.ok&&A===AR){const L=(A.log||[]).filter(x=>x.em>=t0).map(x=>x.t),au=MOTOR.achar(A,acao.autor);
    const at=L.map(l=>/賽 Ataque(?: em ([^:]+))?: d\d+=(\d+) ([+-]\d+) = (\d+)(.*)/.exec(l)).find(Boolean);
    if(at){const df=L.map(l=>/盾 (.+?) (?:—|com) ([^:]+): d\d+=(\d+) ([+-]\d+) = (\d+)/.exec(l)).find(Boolean),crit=/CRÍTICO/.test(at[5]),falha=/FALHA/.test(at[5]);
      const res=falha?'falha':crit?'critico':df?(+df[5]>+at[4]?'evitou':+df[5]===+at[4]?'raspao':/Defender|Bloque/i.test(df[2])?'bloqueou':'acertou'):'acertou';
      A.rolagem={t:Date.now(),quem:au?.nome||'',tec:acao.nomeTec||'',atk:{d:+at[2],b:+at[3],tot:+at[4]},def:df?{nome:df[1],tipo:df[2],d:+df[3],b:+df[4],tot:+df[5]}:null,alvo:at[1]||df?.[1]||'',res}}}}catch(e){}
  return r}}
let rolagemVista=0;
function mostraRolagem(R){
  document.getElementById('d20Mesa')?.remove();
  const anima=R.origem!=='dc'&&comEfeitos()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RES={acertou:['ACERTOU','#ff6a13'],critico:['CRÍTICO!','#ffd166'],evitou:['DESVIOU','#8fd8ff'],raspao:['DE RASPÃO','#e0c27a'],falha:['FALHA','#ff4d4d'],bloqueou:['BLOQUEOU','#9fb6ff']}[R.res]||['','#fff'];
  const dado=(v,cor,lado)=>`<div class="d20Bloco ${lado}"><div class="d20${anima?' gira':''}" style="--c:${cor}"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,3 93,27 93,73 50,97 7,73 7,27" fill="${cor}"/><polygon points="50,18 79,66 21,66" fill="#0003" stroke="#0005" stroke-width="2"/><path d="M50 3 50 18M93 27 79 66M7 27 21 66M50 97 21 66M50 97 79 66M7 73 21 66M93 73 79 66M50 18 93 27M50 18 7 27" stroke="#0004" stroke-width="2"/></svg><b>${v.d}</b></div><span class="d20Tot">${v.b>=0?'+':''}${v.b} = <b>${v.tot}</b></span></div>`;
  const el=document.createElement('div');el.id='d20Mesa';el.className='r-'+(R.res||'');el.setAttribute('role','status');el.setAttribute('aria-live','polite');
  el.innerHTML=`<div class="d20Caixa"><div class="d20Cab"><b>${esc(R.quem)}</b>${R.tec?` · ${esc(R.tec)}`:''}${R.alvo?` <span>→ ${esc(R.alvo)}</span>`:''}</div><span class="d20Orig">${R.origem==='dc'?'rolado no Discord':'rolado no site'}</span>
    <div class="d20Linha">${dado(R.atk,'#ff6a13','esq')}${R.def?`<span class="d20Vs">vs</span>${dado(R.def,'#3a9be6','dir')}`:''}</div>
    ${R.def?`<p class="d20Def">${esc(R.def.nome)} · ${esc(R.def.tipo)}</p>`:''}<p class="d20Res" style="--c:${RES[1]}">${RES[0]}</p></div>`;
  document.body.append(el);el.onclick=()=>el.remove();
  if(anima){const bs=el.querySelectorAll('.d20 b'),fin=[...bs].map(b=>b.textContent);let n=0;const tm=setInterval(()=>{bs.forEach(b=>b.textContent=1+Math.floor(Math.random()*20));if(++n>9){clearInterval(tm);bs.forEach((b,i)=>b.textContent=fin[i]);el.classList.add('pousou');try{sfx('dado')}catch(e){}}},55)}
  else el.classList.add('pousou');
  setTimeout(()=>{el.classList.add('sai');setTimeout(()=>el.remove(),400)},2700);
}
function checaRolagem(){
  if(!AR?.rolagem||cfg.semD20Mesa)return;const R=AR.rolagem;
  if(R.t<=rolagemVista)return;rolagemVista=R.t;if(Date.now()-R.t>20000)return;
  if(atual==='arena'||window.__ESPECT)mostraRolagem(R);
}
{const rA=rArena;rArena=function(){const r=rA.apply(this,arguments);try{checaRolagem()}catch(e){}return r}}

/* ======================= MODO ESPECTADOR ======================= */
if(window.__ESPECT){
  document.documentElement.classList.add('espectador');
  const b=document.createElement('div');b.id='espectBanner';b.innerHTML='<b aria-hidden="true">観</b> Modo espectador: tu só olha, nada aqui salva.';document.body.append(b);
  setTimeout(()=>{document.getElementById('portao')?.click();setTimeout(()=>ir(AR?'arena':'fichas'),1600)},600);
}
