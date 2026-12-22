{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('pt-BR');
const CLA=id=>CLAS.find(c=>c.id===id), CLSF=id=>CLS.find(c=>c.id===id);
const KEY='konfusao.fichas', CFG='konfusao.cfg';
let fichas=[], cfg={som:1,vol:.6,mus:1,vmus:.45};
try{fichas=JSON.parse(localStorage.getItem(KEY)||'[]');fichas.forEach(f=>numeraFicha(f))}catch(e){fichas=[]}
try{cfg=Object.assign(cfg,JSON.parse(localStorage.getItem(CFG)||'{}'))}catch(e){}
const midiaMovimento=matchMedia('(prefers-reduced-motion: reduce)');
const comEfeitos=()=>!cfg.calmo&&!cfg.zineCalmo&&!midiaMovimento.matches;
function aplicaMovimento(){document.documentElement.classList.toggle('zineCalmo',!!cfg.zineCalmo);document.documentElement.classList.toggle('calmo',!comEfeitos());window.menuVid?.(atual==='titulo')}
midiaMovimento.addEventListener('change',aplicaMovimento);
document.documentElement.classList.toggle('calmo',!comEfeitos());
document.documentElement.classList.toggle('zineCalmo',!!cfg.zineCalmo);
const salvar=()=>{try{const fa=fichas.find(x=>x.id===fAtual);if(fa)fa.em=Date.now();localStorage.setItem(KEY,JSON.stringify(fichas));nuvemSobe('konfusao.fichas',fichas);window.__salvaHook&&__salvaHook()}catch(e){toast('Não deu pra salvar neste navegador. Use Exportar.')}};
const salvaCfg=()=>{try{localStorage.setItem(CFG,JSON.stringify(cfg))}catch(e){}};
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}

/* ---------- som (Web Audio, sintetizado) ---------- */
let AC=null;
function sfx(tipo){
  if(!cfg.som||!AC)return;
  const t=AC.currentTime,g=AC.createGain();g.connect(AC.destination);
  const o=AC.createOscillator();o.connect(g);
  const v=cfg.vol*.25;
  if(tipo==='hover'){o.type='triangle';o.frequency.setValueAtTime(880,t);g.gain.setValueAtTime(v*.25,t);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.start(t);o.stop(t+.07)}
  else if(tipo==='ok'){o.type='sine';o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(660,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.35);o.start(t);o.stop(t+.36)}
  else if(tipo==='corte'){const b=AC.createBuffer(1,AC.sampleRate*.25,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3;const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=1800;s.connect(f);f.connect(g);g.gain.setValueAtTime(v*1.4,t);s.start(t);o.disconnect()}
  else if(tipo==='dado'){o.type='square';o.frequency.setValueAtTime(220,t);o.frequency.setValueAtTime(330,t+.08);o.frequency.setValueAtTime(440,t+.16);g.gain.setValueAtTime(v*.4,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.start(t);o.stop(t+.31)}
  else if(tipo==='gongo'){o.type='sine';o.frequency.setValueAtTime(110,t);g.gain.setValueAtTime(v*1.6,t);g.gain.exponentialRampToValueAtTime(.0001,t+2.2);o.start(t);o.stop(t+2.3);const o2=AC.createOscillator();o2.type='sine';o2.frequency.value=166;o2.connect(g);o2.start(t);o2.stop(t+2.3)}
}
/* ---------- áudios gravados (efeitos e trilha) ---------- */
const BUF={},carrega=async u=>{if(BUF[u]!==undefined)return BUF[u];BUF[u]=null;try{const r=await fetch(u);if(!r.ok)throw 0;BUF[u]=await AC.decodeAudioData(await r.arrayBuffer())}catch(e){BUF[u]=null}return BUF[u]};
const SFX_ARQ={aba:['assets/sfx-aba.mp3',.55],menu:['assets/sfx-menu.mp3',.6],entra:['assets/sfx-entra.mp3',.8]};
function toca(tipo){
  if(!cfg.som||!AC)return;const [u,k]=SFX_ARQ[tipo],b=BUF[u];
  if(!b){sfx(tipo==='aba'?'hover':'corte');return}
  const ult=toca.ult||(toca.ult={});if(ult[tipo]){const o=ult[tipo];o.g.gain.setTargetAtTime(0,AC.currentTime,.02);try{o.s.stop(AC.currentTime+.1)}catch(e){}}
  const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=cfg.vol*k;s.connect(g);g.connect(AC.destination);s.start();ult[tipo]={s,g};
}
const FAIXA={titulo:'titulo',fichas:'menu',ficha:'menu',compendio:'menu',config:'menu',novo:'criacao',arena:'criacao',cronica:'menu',creditos:'menu',mapa:'menu',jornal:'menu',conta:'menu',rede:'menu'};
const MUS={titulo:'assets/bgm-titulo.mp3',menu:'assets/bgm-menu.mp3',criacao:'assets/bgm-criacao.mp3'};
let musG=null,tocando=null;const fx={};
function volMus(){if(musG)musG.gain.setTargetAtTime(cfg.mus?cfg.vmus*.6:0,AC.currentTime,.15)}
async function trilha(nome){
  if(!AC||!cfg.mus)return;if(!musG){musG=AC.createGain();musG.connect(AC.destination);volMus()}
  if(tocando===nome)return;const antes=tocando;tocando=nome;const t=AC.currentTime;
  if(antes&&fx[antes]){const o=fx[antes];o.g.gain.cancelScheduledValues(t);o.g.gain.setValueAtTime(o.g.gain.value,t);o.g.gain.linearRampToValueAtTime(0,t+.8);setTimeout(()=>{if(tocando!==antes)o.parar()},900)}
  if(!nome)return;
  let o=fx[nome];
  if(!o){
    const g=AC.createGain();g.connect(musG);
    if(nome==='wind'&&window.windVid){ /* Wind: o som vem do próprio clipe, em sincronia */
      const V=window.windVid;if(!V._ac){V._ac=AC.createMediaElementSource(V);}V._ac.connect(g);
      o={g,parar:()=>{V.muted=true},tocar:()=>{V.muted=false}};
    }else if(nome==='menu'){ /* faixa longa: tocada por streaming, guarda a posição */
      const a=new Audio(MUS[nome]);a.loop=true;a.preload='auto';AC.createMediaElementSource(a).connect(g);
      o={g,parar:()=>a.pause(),tocar:()=>a.play().catch(()=>{})};
    }else{
      const b=await carrega(MUS[nome]);if(tocando!==nome)return;
      if(!b){const a=new Audio(MUS[nome]);a.loop=true;AC.createMediaElementSource(a).connect(g);o={g,parar:()=>{a.pause();a.currentTime=0},tocar:()=>a.play().catch(()=>{})}}
      else{let src=null;o={g,parar:()=>{try{src&&src.stop()}catch(e){}src=null},tocar:()=>{if(src)return;src=AC.createBufferSource();src.buffer=b;src.loop=true;src.connect(g);src.start()}}}
    }
    fx[nome]=o;
  }
  const t2=AC.currentTime;o.g.gain.cancelScheduledValues(t2);o.g.gain.setValueAtTime(0,t2);o.g.gain.linearRampToValueAtTime(1,t2+1.2);o.tocar();
}
document.addEventListener('visibilitychange',()=>{if(!AC)return;document.hidden?AC.suspend():AC.resume()});
document.addEventListener('pointerover',e=>{if(e.target.closest('.mItem,.aba,.ninja,.escolha,.bt'))sfx('hover')});

/* ---------- cenas ---------- */
const CENAS=['titulo','fichas','compendio','novo','ficha','config','arena','cronica','creditos','mapa','mesa','jornal','conta','rede'];
let atual=null, trocaCena;
function ir(nome,semCorte,somCorte){
  document.querySelectorAll('body>.modal').forEach(m=>m.remove());
  if(!CENAS.includes(nome))nome='titulo';
  if(!semCorte&&atual&&atual!==nome&&comEfeitos()){const c=$('#cortina');c.classList.remove('vai');void c.offsetWidth;c.classList.add('vai');somCorte?toca(somCorte):sfx('corte')}
  const destinoMesa=nome==='mapa'?'mapa':'arena';
  if(nome==='mesa')nome='mapa';
  trilha(nome==='titulo'&&window.faixaTitulo?faixaTitulo():FAIXA[nome]);
  clearTimeout(trocaCena);
  trocaCena=setTimeout(()=>{
    $$('.cena').forEach(c=>c.hidden=c.id!==nome);
    const el=$('#'+nome);el.classList.remove('entra');void el.offsetWidth;el.classList.add('entra');el.scrollTop=0;
    atual=nome;marcaMestre();window.menuVid&&menuVid(nome==='titulo');
    if(nome!=='arena'&&location.hash.slice(1)!==nome)history.replaceState(null,'','#'+nome);
    ({titulo:()=>{$('#mCont').textContent=fichas.length?fichas.length+' ninja(s)':'';rTituloExtra()},jornal:rJornal,conta:rConta,rede:rRede,fichas:rFichas2,compendio:rComp,novo:()=>{rNovo();introNovo()},ficha:rFicha,config:()=>{rConfig();rMestreCfg();rEspaco()},arena:()=>abreArena(destinoMesa),mapa:()=>{rMapa();abreMapaCampanha()},cronica:rCronica,creditos:rCreditos})[nome]();
  },semCorte||!comEfeitos()?0:120);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ir]');if(b){e.preventDefault();ir(b.dataset.ir,false,b.classList.contains('mItem')?'menu':b.classList.contains('voltar')?'aba':null)}});
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h&&$('#portao').hidden&&(h!==atual||h==='arena'&&painelMesaAt!=='arena'))ir(h,true)});


/* ---------- menu: ciclo Wind → montagem da Kyuubi → arte da Kurama → Wind ---------- */
{
  const T=$('.tArte'),V=$('#tVid'),W=$('#tWind'),L=$('#tLeg'),AMB=$('.tAmb'),ax=AMB.getContext('2d');
  let vivo=false;
  const temWind=()=>!window.__semWind&&!window.__lento;
  window.windVid=W;
  const ARTE_MS=26000;let fase=temWind()?'wind':'filme',tArte=0,tAmb=0;
  /* qual faixa toca no título: no Wind, o som do próprio clipe; no resto, a trilha do título */
  window.faixaTitulo=()=>fase==='wind'&&temWind()?'wind':'titulo';
  const noTitulo=()=>!$('#titulo').hidden&&comEfeitos();
  function hist(){const v=innerWidth/innerHeight<.9?'assets/hist-v.mp4':'assets/hist-h.mp4';if(!V.src.endsWith(v))V.src=v}
  /* fundo ambiente: o próprio clipe, minúsculo e desfocado, preenchendo as laterais */
  function amb(){if(!vivo||fase!=='wind')return;try{ax.drawImage(W,0,0,36,48)}catch(e){}tAmb=setTimeout(amb,90)}
  function mostra(q){T.classList.toggle('wind',q==='wind');T.classList.toggle('vid',q==='wind'||q==='filme');T.classList.toggle('filmeK',q==='filme');if(q!=='arte')T.classList.remove('arte')}
  function vaiWind(){if(!temWind())return vaiFilme();fase='wind';clearTimeout(tArte);V.pause();mostra('wind');trilha(faixaTitulo());if(!noTitulo())return;
    if(W.ended)W.currentTime=0;if(!W.src)W.src='assets/wind.mp4';W.play().then(()=>{clearTimeout(tAmb);amb()}).catch(()=>{})}
  function vaiFilme(){if(window.__lento)return vaiArte();fase='filme';clearTimeout(tArte);W.pause();hist();mostra('filme');trilha(faixaTitulo());if(!noTitulo())return;V.currentTime=0;V.play().catch(()=>vaiArte())}
  function vaiArte(){fase='arte';V.pause();mostra('arte');void T.offsetWidth;T.classList.add('arte');clearTimeout(tArte);tArte=setTimeout(()=>{if(noTitulo())vaiWind();else fase=temWind()?'wind':'filme'},ARTE_MS)}
  W.addEventListener('ended',()=>{W.currentTime=0;vaiFilme()});
  V.addEventListener('ended',vaiArte);
  W.addEventListener('error',()=>{window.__semWind=true;if(fase==='wind'){fase='filme';if(noTitulo())vaiFilme()}});
  V.addEventListener('error',()=>{if(fase==='filme')vaiArte()});
  window.menuVid=on=>{
    if(on&&comEfeitos()){vivo=true;({wind:vaiWind,filme:()=>{if(window.__lento)return vaiArte();hist();mostra('filme');V.play().catch(vaiArte)},arte:()=>{if(!T.classList.contains('arte'))vaiArte()}})[fase]()}
    else{vivo=false;W.pause();V.pause();clearTimeout(tArte);clearTimeout(tAmb);L.classList.remove('on')}};
  addEventListener('resize',()=>{if(fase==='filme'&&noTitulo()){const p=!V.paused,t=V.currentTime;hist();V.currentTime=t;if(p)V.play().catch(()=>{})}});
}
/* dono do site entra como mestre */
(async()=>{try{if(typeof window.claude?.use==='function'){const u=await claude.use('user');if(u&&await u.isOwner()){window.__dono=true}}}catch(e){}})();
/* ---------- portão e céu ---------- */
$('#portao').addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  if (!e.repeat) e.currentTarget.click();
});
$('#portao').addEventListener('click',()=>{
  try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
  sfx('gongo');$('#portao').hidden=true;if(cfg.som)Object.values(SFX_ARQ).forEach(([u])=>carrega(u));
  const h=location.hash.slice(1);bootAbre(()=>ir(CENAS.includes(h)&&h!=='ficha'?h:'titulo',true));
});
{
  const cv=$('#ceu'),cx=cv.getContext('2d');let W,H,P=[];
  const rs=()=>{W=cv.width=innerWidth*devicePixelRatio;H=cv.height=innerHeight*devicePixelRatio};rs();addEventListener('resize',rs);
  const novo=y=>({x:Math.random()*W,y:y??-20,s:(Math.random()*.8+.4)*devicePixelRatio,vy:Math.random()*.6+.35,vx:Math.random()*.6-.1,r:Math.random()*6.28,vr:(Math.random()-.5)*.04,f:Math.random()<.55,c:['#ff6a13','#d7263d','#ffb072','#8a3b16'][Math.random()*4|0]});
  for(let i=0;i<70;i++)P.push(novo(Math.random()*innerHeight*devicePixelRatio));

  const loop=()=>{
    if(!$('#titulo').hidden){
      cx.clearRect(0,0,W,H);
      for(const p of comEfeitos()?P:[]){
        p.y+=p.vy*p.s*1.4;p.x+=p.vx*p.s+Math.sin(p.y/60)*.4;p.r+=p.vr;
        if(p.y>H+20)Object.assign(p,novo());
        cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);
        if(p.f){cx.fillStyle=p.c;cx.globalAlpha=.75;cx.beginPath();cx.ellipse(0,0,7*p.s,3*p.s,0,0,6.28);cx.fill()}
        else{cx.fillStyle='#d8cfc0';cx.globalAlpha=.35;cx.fillRect(-1*p.s,-1*p.s,2*p.s,2*p.s)}
        cx.restore();
      }
    }
    requestAnimationFrame(loop);
  };loop();
}

/* ---------- cálculos ---------- */
const tierDe=nv=>TIERS.find(t=>nv>=t[0]&&nv<=t[1])||TIERS[TIERS.length-1];
/* rank acima da patente: precisa de mestre ou pergaminho proibido (Genin até C, Chunin até B, Jounin até A) */
const RK_ORD=['D','C','B','A','S'],PAT_RK={academia:'D',genin:'C',chunin:'B',jounin:'A'};
function rankAcimaPatente(j,f){const pat=String(f?.patente||tierDe(Number(f?.nivel)||1)[2]).trim(),lim=PAT_RK[pat.toLowerCase()];if(!lim)return '';return RK_ORD.indexOf(j[2])>RK_ORD.indexOf(lim)?pat:''}
const pl=(f,n)=>Math.max(0,Math.min(3,Math.trunc(Number(f?.perks?.[n])||0)));
function attrs(f){
  const c=CLA(f.cla)||{fx:{}},a={};
  for(const {k} of ATR)a[k]=(Number(f.livres?.[k])||0)+(Number(f.clsp?.[k])||0)+(c.fx[k]||0)*f.nivel;
  return a;
}
function calc(f){
  const a=attrs(f),cl=CLSF(f.cls)||{},c=CLA(f.cla)||{};
  let vida=2000+50*(Number(f.nivel)+a.con)+[0,10,20,25][pl(f,'Coração de Mamute')]*a.con;
  if(pl(f,'Coração de Mamute')===3)vida*=1.05;
  if(f.cls==='bar')vida*=1.15; /* Mil Faces */
  const milFaces=(f.cls==='bar'&&Number(f.nivel)>=11)||(f.cls==='tai'&&Number(f.nivel)>=26); /* Mil Faces (Baransu, 11) e Ritmo do Corpo (Taijutsu, 26) */
  let ck=(500+100*a.cha)*(1+.1*pl(f,'Reserva Profunda'));
  if(f.cla==='uzumaki')ck*=1.5;if(f.cla==='hoshigaki')ck*=1.25;
  if(f.bijuu)try{ck*=1+bijuuCk(f)}catch(e){} /* reserva da bijū selada */
  let res=a.con*[1,2,3,4][pl(f,'Pele de Ferro')];
  const estT=estiloTaiDe(f),escalaT=estT?Math.round(estT.por*(a[estT.at]||0)):0; /* estilo de luta da vila: segunda escala do soco */
  const jukT=jukenDe(f,a);
  const soco=10*(a.tai+(f.cls==='bar'?a.nin:0))+MOTOR.bonusPunho(a.tai,pl(f,'Punho de Aço'))+(f.cls==='shi'?2*a.con:0)+escalaT; /* Peso do Escudo */
  const socoK=f.cla==='kaguya'?Math.max(soco,10*a.agi):soco; /* Shikotsumyaku: ossos são lâminas */
  const mente=f.cls==='chi'?10*(a.men||0):0; /* Chisei: Mente Afiada */
  /* arma e armadura compradas na loja (só vale o que está vestido e veio da loja) */
  const eqA=typeof equipLoja==='function'?equipLoja(f,'arma'):null,eqR=typeof equipLoja==='function'?equipLoja(f,'armadura'):null;
  const arma=(eqA?Math.round(10*(a[eqA.at]||0)*eqA.peso):10*a.agi)+[0,2,3,3][pl(f,'Gume de Aço')]*a.agi, jut=18*a.nin+[0,2,3,3][pl(f,'Afinidade Primordial')]*a.nin+mente, gen=(f.cls==='gen'?14:12)*a.gen+mente, /* Arte da Miragem: o genjutsu de quem é da classe bate 14 por ponto */ cura=(15+[0,2,3,3][pl(f,'Mãos de Cura')])*a.nin*(f.cls==='iya'?1.25:1);
  /* mínimo de ações: Baransu (Mil Faces) a partir do 11, Taijutsu (Ritmo do Corpo) a partir do 26, todo mundo a partir do Jounin (46) */
  const acoes=Math.min(4,Math.max(1+Math.floor(a.agi/SEQ.agi),milFaces||(Number(f.nivel)>=SEQ.jounin&&f.cls!=='shi')?2:1));
  // proficiência (igual ao API//CULTURA): 3 da classe + 1 a cada 50 em qualquer atributo + 1 por Rompimento.
  // Ela só compra perks dos atributos da classe. Os pontos extras do mestre compram qualquer perk.
  const alvo=[...(cl.at||[]),...(PK_GER.includes(cl.id)?['ger']:[])];
  const doStatus=ATR.reduce((s,x)=>s+Math.floor((a[x.k]||0)/50),0);
  // Mente também paga: 1 a cada 25 de Mente, só em perks Gerais e de Mente (qualquer classe).
  const pools={classe:cl.id?3:0,status:doStatus,romp:Number(f.romp)||0,mente:Math.floor((a.men||0)/25),extra:Math.max(0,+f.pkExtra||0)};
  const profTot=pools.classe+pools.status+pools.romp,total=profTot+pools.mente+pools.extra;
  const usado={};for(const ct in PKCAT)usado[ct]=0;
  const ordem=Object.entries(f.perks||{}).flatMap(([n,l])=>{const p=PK.find(x=>x[1]===n);return p?Array(pl(f,n)).fill(p[0]):[]});
  for(const ct of ordem)usado[ct]=(usado[ct]||0)+1;
  let profUso=0,menUso=0,extUso=0,fora=0;
  for(const ct in usado){let r=usado[ct];
    if(alvo.includes(ct)){const n=Math.min(r,profTot-profUso);profUso+=n;r-=n}
    if(r&&(ct==='ger'||ct==='men')){const n=Math.min(r,pools.mente-menUso);menUso+=n;r-=n}
    if(r){const n=Math.min(r,pools.extra-extUso);extUso+=n;r-=n}
    fora+=r}
  const pk={alvo,profTot,profUso,menTot:pools.mente,menUso,extTot:pools.extra,extUso,usado};
  const gasto=ordem.length;
  const t=tierDe(f.nivel);
  /* Ritmo do Corpo: Taijutsu de 11 a 25 ganha +1 ação em turnos alternados, por cima das que a Agilidade dá (o máximo segue 4) */
  const ritmo=f.cls==='tai'&&Number(f.nivel)>=11&&Number(f.nivel)<26&&acoes<4;
  if(eqR)res+=eqR.mult*a.con;
  return {a,vida,ck,res,esqPen:eqR?.pesada?1:0,eqA,eqR,soco:socoK,arma,jut,gen,cura,acoes,ritmo,prof:total,gasto,fora,pools,pk,t,estT,escalaT,jukT,juken:jukT?jukT.v:0};
}
const livresTot=f=>(CLA(f.cla)?.livre?5:3)*f.nivel;
const clsTot=f=>CLSF(f.cls)?.pts||30;
const soma=o=>Object.values(o||{}).reduce((s,v)=>s+(Number(v)||0),0);

/* ---------- títulos e fichas ---------- */
/* progresso do jutsu (19/12): o player vê o rank de maestria em degraus e duas barras;
   os controles (rank, barras arrastáveis, remover) só aparecem pro mestre */
const JT_RANKS=['Iniciante','Intermediário','Avançado','Oculto I','Oculto II'];
function jtProgressoHTML(j,i){
  const M=ehMestre(),at=Math.max(0,JT_RANKS.indexOf(j.m||'Iniciante')),a=Math.max(0,Math.min(100,+j.a||0)),ma=Math.max(0,Math.min(100,+j.ma||0));
  const degraus=`<ol class="jtDegraus" aria-label="Rank de maestria: ${esc(j.m||'Iniciante')}">${JT_RANKS.map((r,k)=>`<li class="${k<at?'feito':k===at?'aqui':''}${k>2?' oculto':''}"><i></i><span>${r}</span></li>`).join('')}</ol>`;
  const barra=(n,v,cls,dica)=>`<div class="jtBarra ${cls}"><p><span>${n}</span><b>${v}%</b></p><div role="progressbar" aria-label="${n}" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100"><i style="width:${v}%"></i></div>${dica?`<small>${dica}</small>`:''}</div>`;
  const ver=`<div class="jtVer">${degraus}${barra('Aprendizagem',a,'apr',a>=100?'Pronta pra virar maestria: fala com o mestre.':'Quando chega em 100%, vira maestria.')}${barra('Maestria no rank',ma,'mae',ma>=100?'Pronto pro próximo rank.':'')}</div>`;
  if(!M)return `<div class="jtLado">${ver}</div>`;
  return `<div class="jtLado">${ver}<details class="jtMestre"><summary><span>Ajustar</span><em>só o mestre vê</em></summary>
    <div class="campo"><label for="jr${i}">Rank de maestria</label><select id="jr${i}" data-jr="${i}">${JT_RANKS.map(r=>`<option${r===j.m?' selected':''}>${r}</option>`).join('')}</select></div>
    <div class="campo"><label for="ja${i}">Aprendizagem · ${a}%</label><input id="ja${i}" type="range" min="0" max="100" value="${a}" data-ja="${i}"></div>
    <div class="campo"><label for="jm${i}">Maestria no rank · ${ma}%</label><input id="jm${i}" type="range" min="0" max="100" value="${ma}" data-jm="${i}" class="azul"></div>
    <button class="bt mini" data-jx="${i}" aria-label="Tirar ${esc(j.n)} da ficha">Tirar da ficha</button></details></div>`;
}
function rFichas(){
  const g=$('#selGrade');
  g.innerHTML=fichas.map(f=>{const c=CLA(f.cla),cl=CLSF(f.cls);const e=est(f);return `<button class="ninja${f.morto?' morto':''}" data-abre="${esc(f.id)}" aria-label="Abrir ${esc(f.nome)}" style="--c:${esc(e.cor||'#ff6a13')}">
    <img src="${esc(retratoDe(f))}" alt="">${f.ret&&e.kanji?`<span class="kjC">${esc(e.kanji)}</span>`:''}${f.teste?'<span class="tTeste">TESTE</span>':''}
    <span class="nv">${f.nivel}</span>${iniPendente(f)&&podeIni(f)?'<span class="tAviso">escolher jutsus</span>':''}
    <span class="rot"><b>${esc(f.nome)}</b><span>${esc(c?c.n:'?')} · ${esc(cl?cl.n:'?')}${f.morto?' · caído':''}${f.dono?(cfg.perfil&&f.dono===cfg.perfil.id?' · sua':(f.donoNome?' · '+esc(f.donoNome):'')):''}</span></span></button>`}).join('')+
    `<button class="ninja novo" data-ir="novo">+ Novo ninja</button>`;
  $$('[data-abre]',g).forEach(b=>b.onclick=()=>{fAtual=b.dataset.abre;aba='status';desenrolar=true;abrindo=true;ir('ficha',false,'entra')});
  $('#selVazio').hidden=fichas.length>0;
  const pend=fichas.filter(f=>iniPendente(f)&&podeIni(f));if(pend.length&&!window.__avisoIni){window.__avisoIni=1;setTimeout(()=>toast(pend.length===1?pend[0].nome+' pode escolher os jutsus iniciais':pend.length+' fichas podem escolher os jutsus iniciais'),600)}
}
const podeIni=f=>ehMestre()||!f.dono||(cfg.perfil&&f.dono===cfg.perfil.id);
/* o jogador abre a própria ficha com jutsus iniciais pendentes: a janela de escolha abre sozinha (uma vez por visita) */
const iniVisto=new Set();
function iniAuto(f){
  if(!f||!iniPendente(f)||iniVisto.has(f.id)||f.teste)return;
  const meu=cfg.perfil&&f.dono===cfg.perfil.id, local=!f.dono&&typeof nuvemOn!=='undefined'&&!nuvemOn;
  if(!meu&&!local)return;
  iniVisto.add(f.id);setTimeout(()=>{if(atual==='ficha'&&fAtual===f.id&&!document.querySelector('body>.modal'))abreIniFicha(f,true)},450);
}
/* ficha criada antes da escolha de jutsus iniciais: aviso + janela de escolha */
function abreIniFicha(f,auto){
  const g={cla:f.cla,afin:f.afin,_ja:(f.jutsus||[]).map(j=>j.n),_jx:{esc:[],ext:''}};
  const m=modal((auto?'<div class="iniTopo"><b>Falta escolher seus jutsus iniciais</b><span>'+esc(f.nome)+' ainda não tem os jutsus de começo. Escolha agora; leva um minuto.</span></div>':'')+'<div id="iniC"></div><div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="bt pri" data-ok>Guardar jutsus</button><button class="bt" id="iniDisp">Dispensar aviso</button><button class="bt" data-fecha>Depois</button></div>');
  const C=$('#iniC',m);
  const pinta=()=>{const y=C.scrollTop;C.innerHTML=jutsusIniHTML(g);bindIni(C,g,pinta);C.scrollTop=y};pinta();C.style.cssText='max-height:68vh;overflow:auto';
  $('#iniDisp',m).onclick=()=>{f.iniOk=1;salvar();m.remove();rFichas();if($('#ficha')&&!$('#ficha').hidden)rFicha();toast('Aviso dispensado')};
  $('[data-ok]',m).onclick=()=>{const falta=iniFalta(g);if(falta)return toast(falta);
    /* ficha sem dono na nuvem: quem escolhe os jutsus vira o dono (senão o servidor descarta a mudança) */
    if(!ehMestre()&&!f.dono&&typeof nuvemOn!=='undefined'&&nuvemOn){const eu=typeof EU==='function'&&EU();if(!eu){m.remove();toast('Entre na sua conta pra guardar os jutsus.');return login(()=>abreIniFicha(f))}f.dono=eu.id;f.donoNome=eu.apelido}
    f.jutsus=f.jutsus||[];montaJutsus(g).forEach(j=>{if(!f.jutsus.some(x=>nomeJutsu(x.n)===j.n))f.jutsus.push(j)});f.iniOk=1;salvar();m.remove();sfx('gongo');toast('Jutsus iniciais guardados');rFichas();if($('#ficha')&&!$('#ficha').hidden)rFicha()};
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const m=[...document.querySelectorAll('.modal')].pop();
  if(!m)return;
  e.preventDefault();e.stopImmediatePropagation();m.remove();
});
const alvosFoco='button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex="0"]';
function gestoFechar(raiz,fecha){
  const alca=raiz.querySelector('.alcaPainel');
  let inicio;
  alca.onpointerdown=e=>{inicio=e.clientY;alca.setPointerCapture(e.pointerId)};
  alca.onpointercancel=()=>inicio=undefined;
  alca.onpointerup=e=>{if(inicio!==undefined&&e.clientY-inicio>48)fecha();inicio=undefined};
}
function modal(html){
  const anterior=document.activeElement;
  const m=document.createElement('div');
  m.className='modal';
  m.innerHTML='<div class="caixa" role="dialog" aria-modal="true" tabindex="-1"><div class="alcaPainel" aria-hidden="true"></div>'+html+'</div>';
  const caixa=m.firstElementChild, titulo=caixa.querySelector('h1,h2,h3');
  caixa.setAttribute('aria-label',titulo?.textContent||'Opções');
  document.body.append(m);
  m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-fecha]'))m.remove()});
  gestoFechar(caixa,()=>m.remove());
  m.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();m.remove();return}
    if(e.key!=='Tab')return;
    const itens=$$(alvosFoco,caixa).filter(n=>n.getClientRects().length), primeiro=itens[0],ultimo=itens.at(-1);
    if(!primeiro||(e.shiftKey&&(document.activeElement===primeiro||document.activeElement===caixa))||(!e.shiftKey&&document.activeElement===ultimo)){
      e.preventDefault();(e.shiftKey?ultimo||caixa:primeiro||caixa).focus();
    }
  });
  const fim=new MutationObserver(()=>{
    if(m.isConnected)return;
    fim.disconnect();
    if(anterior?.isConnected&&!$('.modal')&&document.activeElement===document.body)anterior.focus({preventScroll:true});
  });
  fim.observe(document.body,{childList:true});
  caixa.focus({preventScroll:true});
  return m;
}
if(window.visualViewport){
  const atualizaJanela=()=>{
    const v=window.visualViewport, estilos=document.documentElement.style;
    estilos.setProperty('--oculto-teclado',Math.max(0,innerHeight-v.height-v.offsetTop)+'px');
    estilos.setProperty('--area-visivel',v.height+'px');
  };
  visualViewport.addEventListener('resize',atualizaJanela);
  visualViewport.addEventListener('scroll',atualizaJanela);
  atualizaJanela();
}
$('#btExport').onclick=()=>{const txt=JSON.stringify(ehMestre()?fichas:fichas.map(fichaPublica));const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">EXPORTAR FICHAS</h2><p style="color:var(--mut)">Copie o texto e guarde, ou cole no Importar de outro navegador.</p><textarea readonly>${esc(txt)}</textarea><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-cp>Copiar</button><button class="bt" data-fecha>Fechar</button></div>`);
  $('[data-cp]',m).onclick=async()=>{try{await navigator.clipboard.writeText(txt);toast('Copiado')}catch(e){$('textarea',m).select();toast('Selecionado: copie com Ctrl+C')}}};
$('#btImport').onclick=()=>{const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">IMPORTAR FICHAS</h2><p style="color:var(--mut)">Cole aqui o texto exportado. As fichas entram junto com as que já existem.</p><textarea></textarea><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Importar</button><button class="bt" data-fecha>Cancelar</button></div>`);
  $('[data-ok]',m).onclick=()=>{try{const v=JSON.parse($('textarea',m).value);const arr=Array.isArray(v)?v:[v];let n=0;for(const f of arr){if(f&&f.nome&&f.cla){numeraFicha(f);f.id=f.id&&!fichas.some(x=>x.id===f.id)?f.id:'f'+Date.now()+Math.random().toString(36).slice(2,6);fichas.push(f);n++}}salvar();m.remove();rFichas2();toast(n+' ficha(s) importada(s)')}catch(e){toast('Texto inválido')}}};

/* ---------- compêndio ---------- */
let compAba='sistema',compQ='';
const ABAS=[['sistema','Sistema'],['clas','Clãs'],['classes','Classes'],['perks','Perks'],['jutsus','Jutsus'],['cond','Condições'],['alem','Além do Limite']];
function rComp(){
  $('#compAbas').innerHTML=ABAS.map(([k,n])=>`<button class="aba${k===compAba?' on':''}" data-ca="${k}">${n}</button>`).join('');
  $$('[data-ca]').forEach(b=>b.onclick=()=>{compAba=b.dataset.ca;toca('aba');rComp()});
  const q=nomeLore(compQ),has=(...t)=>!q||nomeLore(t.join(' ')).includes(q);
  const B=$('#compCorpo');let h='';
  const CAP={sistema:['則','As regras da mesa: dado, pontos, fórmulas e combate.'],clas:['族','Cada clã dá pontos fixos por nível e duas passivas.'],classes:['道','O jeito de lutar: atributos, dado e técnica-assinatura.'],perks:['技','Três níveis por perk. Quem compra e com quais pontos.'],jutsus:['術','Todos os jutsus por natureza, com rank e efeito.'],cond:['状','O que cada condição faz e como sair dela.'],alem:['極','Kekkei genkai, estágios e o que fica fora da progressão.']};
  const capN=ABAS.findIndex(a=>a[0]===compAba),cap=CAP[compAba]||['書',''];
  const capa=`<header class="gCap"><i aria-hidden="true">${cap[0]}</i><div><small>CAPÍTULO ${String(capN+1).padStart(2,'0')} / ${String(ABAS.length).padStart(2,'0')}</small><h2>${esc(ABAS[capN]?.[1]||'')}</h2><p>${esc(cap[1])}</p></div></header>`;
  if(compAba==='sistema'){
    h=`<div class="gSis"><div class="bloco"><h2>O dado</h2><p>Tudo é <b>d20 + bônus fixos</b>: +1 pro dono do turno, +2 da classe no tipo de teste dela e os perks. <b>O atributo não soma no dado</b>, ele pesa no dano, na vida e no chakra. O teto de bônus é <b>+5</b>.</p></div>
    <div class="bloco"><h2>Pontos</h2><p><b>3 livres por nível</b> · <b>+2 fixos de clã por nível</b> · <b>30 pontos da classe</b> na criação (Baransu: 40 em qualquer atributo) · Sem clã: 5 livres por nível. Nenhum atributo fica negativo.</p></div>
    <div class="bloco"><h2>Fórmulas</h2><div class="scroll"><table><tr><th>O quê</th><th>Fórmula</th></tr>
    <tr><td>Vida</td><td>2.000 + 50 × (nível + Constituição)</td></tr><tr><td>Chakra</td><td>500 + 100 × Chakra</td></tr><tr><td>Soco</td><td>10 × Taijutsu</td></tr><tr><td>Arma</td><td>10 × Agilidade</td></tr><tr><td>Jutsu</td><td>18 × Ninjutsu × rank</td></tr><tr><td>Genjutsu</td><td>12 × Genjutsu × rank (mental) · 14 × Genjutsu pra classe Genjutsu</td></tr><tr><td>Cura</td><td>15 × Ninjutsu × rank</td></tr><tr><td>Resistência</td><td>Constituição, até metade do golpe</td></tr><tr><td>Ações</td><td>1 + 1 a cada 50 de Agilidade (máx. 4), mínimo 2 a partir do nível 46, −2 acumulado por ação extra</td></tr></table></div></div>
    <div class="bloco"><h2>Ranks</h2><div class="scroll"><table><tr><th>Rank</th><th class="n">×</th><th class="n">Chakra</th><th>Acesso</th></tr>${Object.entries(RK).map(([r,v])=>`<tr><td>${r}</td><td class="n">${String(v[0]).replace('.',',')}</td><td class="n">${fmt(v[1])}</td><td>${v[2]}</td></tr>`).join('')}</table></div><h3>Quantas ações gasta</h3><p>D, C e B saem em 1 ação. A e S pedem 2, uma de preparo e uma de disparo, até a maestria chegar no ponto. Quem só tem 1 ação no turno gasta o turno inteiro.</p><div class="scroll"><table><tr><th>Jutsu</th><th>2 ações até</th><th>1 ação a partir de</th></tr><tr><td>Rank A</td><td>Intermediário</td><td>Avançado</td></tr><tr><td>Rank S</td><td>Avançado</td><td>ranks ocultos</td></tr><tr><td>Técnica física A (não forma selo)</td><td>Iniciante</td><td>Intermediário</td></tr><tr><td>Hiraishin no Jutsu</td><td>Iniciante</td><td>Intermediário</td></tr></table></div><p>O mestre pode liberar um jutsu em 1 ação na hora. Técnica física usa o mesmo multiplicador e custa metade do chakra.</p></div>
    <div class="bloco"><h2>Combate</h2><p><b>Ordem por lado:</b> quem puxou a briga age primeiro; o chefe tem turnos intercalados. <b>Sequência:</b> se uma ação falha, a sequência quebra e o turno passa. Exceção: se um jutsu falhar, 1x por turno você ainda pode ir na mão (a próxima ação só pode ser corpo a corpo; se ela falhar, aí quebra). Fora do turno, só defesa ou contra-ataque.</p><p><b>Esquiva</b>: venceu, não toma nada. <b>Bloqueio</b>: sempre toma algo, resistência dobra, e se vencer quebra a sequência inimiga. <b>Kawarimi</b>: como esquiva, gasta chakra e reposiciona. <b>Contra-jutsu</b>: choque de técnicas. Empate é raspão (metade).</p><p><b>Queda:</b> ao zerar, d20 contra uma DT que sobe +1 a cada nova queda (teto 20).</p><p><b>Ferimento:</b> marca o ponto mais baixo da vida na luta, e curar não apaga. <b>Leve</b> (abaixo de 75%): nada muda. <b>Médio</b> (abaixo de 50%): a cura que você recebe rende 90%. <b>Grave</b> (abaixo de 25%): rende 80% e não leva sua vida acima de 90%. <b>Mortal</b> (chegou a 0): rende 75% e não passa de 70% até o fim da luta. A cura do Iyashino conta 1 grau a menos. Sai fora da luta, com médico ou descanso.</p><p><b>Corta-cura:</b> quem está Sangrando ou Queimado recebe 20% menos cura; Envenenado, 35% menos. Os cortes multiplicam com o ferimento, mas a cura nunca cai abaixo de 50%. Cura de jutsu é em 1 alvo por ação.</p></div>
    <div class="bloco"><h2>Progressão</h2><div class="scroll"><table><tr><th>Tier</th><th>Níveis</th></tr>${TIERS.map(t=>`<tr><td>${t[2]}</td><td>${t[0]}–${t[1]}</td></tr>`).join('')}</table></div><p>Nível é recompensa do mestre. No teto do tier (25, 45, 65, 80) só sobe com <b>Rompimento</b>. Maestria: Iniciante → Intermediário (treino) → Avançado e ocultos (Rompimento). Sozinho ×1, pergaminho ×1,5, mestre ×2 de aprendizagem.</p></div>
    ${typeof BALANCO!=='undefined'?`<div class="bloco gTetos"><h2>Tetos (testados)</h2>
      <p>Esses limites saíram de um teste que roda o próprio motor com as fichas da mesa (${esc(BALANCO.fichas.join(', '))}), os genins do cânone e inimigos gerados. Ninguém chuta número: quando a regra muda, o teste roda de novo e os tetos se ajustam.</p>
      <h3>Bônus de situação no dado</h3><p>Terreno alto, combo de time, noite, clima e jutsu afinado somam <b>por cima</b> do teto de +5 dos bônus fixos. Pra não virar bola de neve, essa soma tem teto próprio que <b>abre com a patente</b>, de tico em tico. O critério: com tudo a favor, o ninja acerta no máximo uns pontos a mais do que acertaria parado.</p>
      <div class="scroll"><table><tr><th>Patente</th><th class="n">Teto</th><th class="n">Acerto normal</th><th class="n">Com o teto cheio</th></tr>${['Genin','Chūnin','Jōnin','Kage'].map(t=>{const L=Object.values(BALANCO.curva[t])[0],k=BALANCO.teto[t];return `<tr><td>${t}</td><td class="n">+${k}</td><td class="n">${String(L[0]).replace('.',',')}%</td><td class="n">${String(L[k]).replace('.',',')}%</td></tr>`}).join('')}</table></div>
      ${(()=>{const D=BALANCO.duelos?.['Genin do site × Genin (nv 16)'];if(!D)return '';const v=x=>String((D.find(d=>d.extra===x)||{}).vitoria??'?').replace('.',',');return `<p>Em ${D.length?'mil':''} lutas de genin contra genin, quem tem a situação a favor vence <b>${v(0)}%</b> sem bônus, <b>${v(BALANCO.teto.Genin)}%</b> com o teto de Genin e chegaria a <b>${v(6)}%</b> se não tivesse teto.</p>`})()}
      <p>Bônus que o mestre dá na mão (ajuste do mestre) não entra nesse teto. Penalidade (névoa, lesão, noite) sempre conta inteira.</p>
      <h3>Controle de chakra</h3><p>Refino economiza; Controle Total bate mais. No teste, o Refino rende <b>+${Math.round(BALANCO.ganhoRefino[0]*100)}% / +${Math.round(BALANCO.ganhoRefino[1]*100)}% / +${Math.round(BALANCO.ganhoRefino[2]*100)}%</b> de dano por chakra (Iniciante / Intermediário / Avançado). Pra os dois caminhos valerem o mesmo, o bônus de dano do Controle Total (geral + afinado) para em <b>+${Math.round(BALANCO.tetoTotal[0]*100)}% / +${Math.round(BALANCO.tetoTotal[1]*100)}% / +${Math.round(BALANCO.tetoTotal[2]*100)}%</b>.</p>
      <h3>Custo de chakra</h3><p>Fadiga (jutsu repetido), Chakra instável, jutsu fora do seu controle e tenketsu fechados juntos mudam o custo no máximo de <b>−40% a +60%</b>. No pior caso testado, sem o teto, um jutsu chegava a <b>${String(BALANCO.custoPior.vezes).replace('.',',')}×</b> o custo. A conta aparece linha por linha na prévia da arena.</p>
      <h3>Experiência e nível</h3><p>O nível para no teto do patamar (25, 45, 65, 80). A experiência que passar disso fica guardada na ficha e vira nível quando o mestre der o Rompimento.</p>
      ${typeof BAL_CLASSES!=='undefined'?`<h3>Classe contra classe</h3><p>Lutas automáticas de um contra um, mesmo nível, sem clã, com a ficha típica de cada classe. O número é quanto ela vence na média contra as outras nove: perto de 50% é equilíbrio.</p>
      <div class="scroll"><table><tr><th>Classe</th>${BAL_CLASSES.niveis.map(n=>`<th class="n">${n[0]} (nv ${n[1]})</th>`).join('')}</tr>${CLS.map(c=>`<tr><td>${esc(c.n)}</td>${BAL_CLASSES.niveis.map(n=>`<td class="n">${n[2][c.id]}%</td>`).join('')}</tr>`).join('')}</table></div>
      <p><b>Como ler:</b> o forte do Iyashino é curar o time, e duelo não mede isso. O Kugutsu começa fraco e cresce quando ganha a 2ª marionete, no Chūnin. Kenjutsu e Taijutsu se destacam no Chūnin e voltam pra perto das outras no nível alto. Grupo, terreno e a cabeça do player também contam, e o teste não vê nada disso.</p>`:''}
      <p class="trv">Teste de ${esc(BALANCO.quando)}.</p></div>`:''}
    <div class="bloco"><h2>Atributos</h2><div class="lista">${ATR.map(x=>`<div class="linha"><b>${x.n}</b><span>${x.d}</span></div>`).join('')}</div></div></div>`;
  }else if(compAba==='clas'){
    h=`<div class="gCls">${CLAS.map(claVisto).filter(c=>has(c.n,c.t,c.p.flat().join(' '),c.h||'')).map(cartaCla2).join('')}</div>`;
  }else if(compAba==='classes'){
    h=`<div class="gCls">${CLS.filter(c=>has(c.n,c.f,c.as.join(' '),c.hb.join(' '))).map(c=>cartaCls(c)).join('')}</div>`;
  }else if(compAba==='perks'){
    h=Object.entries(PKCAT).map(([k,n])=>{const l=PK.filter(p=>p[0]===k&&has(...p));return l.length?`<div class="bloco"><h2>${n}</h2><div class="lista">${l.map(p=>`<div class="linha niv"><b>${esc(p[1])}</b><span data-n="I">${esc(p[2])}</span><span data-n="II">${esc(p[3])}</span><span data-n="III">${esc(p[4])}</span></div>`).join('')}</div></div>`:''}).join('');
  }else if(compAba==='jutsus'){
    h=jutsusHTML(has);
  }else if(compAba==='cond'){
    h=`<div class="bloco"><h2>Condições</h2><div class="scroll"><table><tr><th>Condição</th><th>Efeito</th><th>Como sai</th></tr>${COND.filter(c=>has(...c)).map(c=>`<tr><td><b>${c[0]}</b></td><td>${c[1]}</td><td>${c[2]}</td></tr>`).join('')}</table></div></div>`;
  }else{
    h=`<div class="bloco"><h2>Estágios</h2><p>Todo poder é um modo que se liga: custa 1 ação, dura 3 a 5 turnos, rola Controle a cada turno e deixa Exausto no fim, pelo tempo que o mestre disser.</p><p>O dano do estágio soma com os outros bônus até +100%. No estágio V, o limite sobe pra +150%.</p><div class="scroll"><table><tr><th>Estágio</th><th>Dano</th><th>Escudo</th><th>Extra</th><th class="n">DT</th></tr>${ESTAGIO.map(e=>`<tr><td>${e[0]}</td><td>${e[1]}</td><td>${e[2]}</td><td>${e[3]}</td><td class="n">${e[4]}</td></tr>`).join('')}</table></div></div><div class="lista">${alemLinhas().filter(a=>has(...a)).map(a=>`<div class="linha"><b>${a[0]}<br><span class="tag r">${a[1]}</span></b><span>${a[2]}</span></div>`).join('')}</div>`;
  }
  B.innerHTML=capa+(h||'<p style="color:var(--mut)">Nada encontrado.</p>');
  $$('[data-vcla]',B).forEach(el=>{const v=()=>{sfx('ok');detalheCla(el.dataset.vcla)};el.onclick=v;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();v()}}});
  $$('[data-vcls]',B).forEach(el=>{const v=()=>{sfx('ok');detalheCls(el.dataset.vcls)};el.onclick=v;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();v()}}});
}
$('#compBusca').addEventListener('input',e=>{compQ=e.target.value;rComp()});
const fxTxt=c=>c.livre?'5 livres por nível':Object.entries(c.fx).map(([k,v])=>`+${v} ${AN[k]}`).join(', ')+' por nível';
function cartaCla(c){c=claVisto(c);return `<div class="carta">${c.u?'<span class="selo">ÚNICO</span>':''}<h3>${c.n}</h3><p class="frase">${esc(c.t)}</p><p><span class="tag">${fxTxt(c)}</span></p>${c.p.map(p=>`<p><b>${p[0]}:</b> ${p[1]}</p>`).join('')}${c.h?`<p><b>Hiden:</b> ${c.h}</p>`:''}${c.w?`<p><span class="tag r">Peso</span> ${c.w}</p>`:''}</div>`}
function cartaCls(c,sel){const u=CLS_UI[c.id]||['忍',''];return `<div class="cCls${sel===c.id?' on':''}" ${sel!==undefined?`data-cls="${c.id}"`:`data-vcls="${c.id}"`} tabindex="0" role="button"${sel!==undefined?` aria-pressed="${sel===c.id}"`:''}>
  <i class="kj" aria-hidden="true">${u[0]}</i><h3>${c.n}</h3><p>${u[1]}</p>
  <div class="ats">${c.id==='bar'?'<span>Qualquer</span>':c.at.map(k=>`<span>${k.toUpperCase()}</span>`).join('')}</div>
  ${sel!==undefined?`<button class="info" data-vcls="${c.id}" aria-label="Detalhes de ${c.n}">Detalhes</button>`:''}</div>`}
function passos(t){const p=t.split(/(Iniciante:|Intermediário:|Avançado:)/);if(p.length<4)return `<p>${t}</p>`;let o='';for(let i=1;i<p.length;i+=2)o+=`<li><b>${p[i].slice(0,-1)}</b><span>${p[i+1].trim()}</span></li>`;return (p[0].trim()?`<p>${p[0].trim()}</p>`:'')+`<ol class="degraus">${o}</ol>`}
function detalheCls(id,escolher){const c=CLSF(id),u=CLS_UI[id]||['忍',''];
  const m=modal(`<div class="dCls"><button class="fecha" data-fecha aria-label="Fechar">✕</button>
  <header><i class="kj" aria-hidden="true">${u[0]}</i><div><h2>${c.n}</h2><p class="frase">${esc(c.f)}</p></div></header>
  <p class="papel">${u[1]}</p>
  <div class="ats grande">${c.id==='bar'?'<span>40 pts em qualquer atributo</span>':`<span>${c.pts||30} pts</span>`+c.at.map(k=>`<span>${AN[k]}</span>`).join('')}<span class="b">${c.dado}</span></div>
  <section><h4>Assinatura · ${c.as[0]}</h4>${passos(c.as[1])}</section>
  <section><h4>Habilidade · ${c.hb[0]}</h4><p>${c.hb[1]}</p></section>
  <section class="fraca"><h4>Fraqueza · ${c.fr[0]}</h4><p>${c.fr[1]}</p></section>
  <details><summary>Evolução e variantes</summary><p><b>Evolução (Chunin):</b> ${c.ev}</p><p><b>Variantes (Jounin):</b> ${c.va}</p></details>
  ${escolher?`<button class="bt pri" data-esc style="width:100%;margin-top:14px">Escolher ${c.n}</button>`:''}</div>`);
  m.classList.add('folha');const e=$('[data-esc]',m);if(e)e.onclick=()=>{m.remove();escolher()};return m}

/* ---------- criação ---------- */
const PASSOS=['Identidade','Clã','Classe','Nível','Pontos','Jutsus','Fim'];
let rasc=null,passo=0;
const novaF=()=>({id:'f'+Date.now().toString(36),nome:'',idade:'',vila:'Konoha',ret:'',cla:'',cls:'',nivel:null,patente:'Genin',afin:'',livres:{},clsp:{},perks:{},jutsus:[],romp:0,vidaAt:null,ckAt:null,inv:'',hist:'',parc:'',alem:'',morto:false});
const unicoOcupado=(id,eu)=>fichas.some(f=>f.cla===id&&!f.morto&&f.id!==eu);
const rotuloNaturezaJutsu = j => ({hyoton:'Hyōton',jiton:'Jiton',...EL})[naturezaJutsu(j)] || 'Técnica';
function selosFicha(f) {
  const outros = new Map();
  for (const e of [herancaElemental(f), ...afinidadesEscritas(f)]) {
    const k=chaveElemento(e);
    if(e&&!ELEM_JT.includes(k)&&!outros.has(k))outros.set(k,e);
  }
  return elsDe(f).map(seloAfinidade).join('')+[...outros.values()].map(e=>`<span class="claHeranca">${esc(e)}</span>`).join('');
}
function seloAfinidade(e) {
  return `<span class="el el-${e}">${EL[e]}</span>`;
}
function cartaClaCriacao(c, f) {
  const ocupado = c.u && unicoOcupado(c.id,f.id);
  const heranca = herancaElemental({cla:c.id});
  const fixas = afinidadesGarantidas({cla:c.id});
  const alternativas = afinidadesAlternativas({cla:c.id});
  return `<button type="button" class="claOpcao" data-cla="${c.id}" aria-pressed="${f.cla===c.id}"${ocupado?' disabled':''}>
    <span class="claTopo"><strong>${esc(c.n)}</strong>${c.u?`<small class="claUnico">${ocupado?'Ocupado':'Clã único'}</small>`:''}</span>
    <span class="claDescricao">${esc(c.t)}</span>
    <span class="claAtributos">${esc(fxTxt(c))}</span>
    ${fixas.length || alternativas.length || heranca ? `<span class="claElementos">
      ${fixas.map(seloAfinidade).join('')}
      ${alternativas.length?`<span class="claHeranca">${alternativas.map(e=>EL[e]).join(' ou ')}</span>`:''}
      ${heranca?`<span class="claHeranca">${heranca}</span>`:''}
    </span>`:''}
    <span class="claPassivas">${c.p.map(([n])=>esc(n)).join(' · ')}</span>
  </button>`;
}
function rNovo(){
  if(!rasc){rasc=novaF();passo=0}
  $('#trilha').innerHTML=PASSOS.map((p,i)=>`<span class="${i===passo?'on':i<passo?'ok':''}">${i+1}. ${p}</span>`).join('');
  const C=$('#passo');const f=rasc;let h='';
  if(passo===0){h=`<h2>Quem é você?</h2><p>O básico do personagem. O retrato é opcional e fica só neste navegador.</p>
    <div class="campos"><div class="campo"><label for="nNome">Nome</label><input id="nNome" value="${esc(f.nome)}" autocomplete="off"></div>
    <div class="campo"><label for="nIdade">Idade</label><input id="nIdade" value="${esc(f.idade)}" inputmode="numeric"></div>
    <div class="campo"><label for="nVila">Vila</label><select id="nVila">${['Konoha','Suna','Kiri','Kumo','Iwa','Sem vila'].map(v=>`<option${v===f.vila?' selected':''}>${v}</option>`).join('')}</select></div>
    <div class="campo"><label>Retrato</label><div class="crImg"><span class="crPrev" ${f.ret?`style="background-image:url('${esc(f.ret)}')"`:''}></span><label class="bt">${f.ret?'Trocar imagem':'Escolher imagem'}<input id="nRet" type="file" accept="image/*" hidden></label></div></div></div>
    ${f.ret?`<img src="${esc(f.ret)}" alt="Retrato" style="width:120px;aspect-ratio:3/4;object-fit:cover;border:2px solid var(--ora)">`:''}`}
  else if(passo===1){
    const c=CLA(f.cla);
    h=`<h2>Escolha o clã</h2><p>Cada opção mostra os pontos por nível, as afinidades de saída e as passivas. Um clã único comporta um ninja ativo.</p>
      <div class="claGrade">${CLAS.map(c=>cartaClaCriacao(c,f)).join('')}</div>
      ${c?`<details class="bloco claDetalhes" open><summary>Passivas de ${esc(c.n)}</summary>
        <dl>${claVisto(c).p.map(([n,d])=>`<dt>${esc(n)}</dt><dd>${esc(d)}</dd>`).join('')}</dl></details>`:''}
      ${ramoPick(f)}`;
  }
  else if(passo===2){h=`<h2>Escolha a classe</h2><p>A classe dá <b>30 pontos</b> nos atributos dela e <b>+2 no seu dado de ataque</b> do tipo dela. Toque em Detalhes pra ver tudo.</p><div class="gCls">${CLS.map(c=>cartaCls(c,f.cls||'')).join('')}</div>`}
  else if(passo===3){const r=rolaEstado(f),A=r.af,pc=proxChance(f);
    h=`<h2>Nível e afinidade</h2><p>Role o nível e complete as afinidades. As naturezas fixas já vêm do clã.</p>
    <div class="rolaBox"><h3>Nível <small>1d${ROLA.nvLados} · ${ROLA.nvTent} tentativas · vale a última</small></h3>
      <div class="rolaLinha"><span class="dado" id="dNv">${f.nivel??'?'}</span><div class="rolaCol">
      <button class="bt pri" id="rolaNv"${r.nv.length>=ROLA.nvTent?' disabled':''}>${r.nv.length?'Rolar de novo':'Rolar 1d'+ROLA.nvLados} (${ROLA.nvTent-r.nv.length} restante${ROLA.nvTent-r.nv.length===1?'':'s'})</button>
      <div class="hist">${r.nv.map((v,i)=>`<span class="${i===r.nv.length-1?'on':''}">${v}</span>`).join('')||'<em>Nenhuma rolagem ainda</em>'}</div>
      ${f.nivel!=null?`<small>Tier: <b>${tierDe(f.nivel)[2]}</b></small>`:''}</div></div></div>
    <div class="rolaBox"><h3>Afinidades <small>quantos elementos e quais</small></h3>
      <div class="rolaRegra">${afRegra(f)}</div>
      <div class="afinResumo">${painelAfinidades(f,A)}</div>
        </div>`}
  else if(passo===4){h=`<h2>Distribua os pontos</h2><p>Os fixos do clã já entram sozinhos. Você distribui os livres em qualquer atributo e os da classe nos atributos dela.</p>${distHTML(f)}`}
  else if(passo===5){h=kitInicialHTML(f)}
  else{const k=calc(f),c=CLA(f.cla),cl=CLSF(f.cls),fl=livresTot(f)-soma(f.livres),fc=clsTot(f)-soma(f.clsp);
    h=`<h2>${esc(f.nome)||'Sem nome'}</h2><p>${c?c.n:'?'} · ${cl?cl.n:'?'} · nível ${f.nivel} (${k.t[2]}) · afinidade ${elsDe(f).map(e=>EL[e]).join(' · ')||'—'}${herancaElemental(f)?' · '+herancaElemental(f):''}</p>
    ${fl||fc?`<div class="aviso">Ainda sobram ${fl} livres e ${fc} da classe. Dá pra terminar e distribuir depois na ficha.</div>`:'<div class="okk">Pontos distribuídos.</div>'}
    <div class="stats">${statsHTML(k)}</div>${classeEquipamento(f)?equipamentoHTML(f):''}` }
  C.innerHTML=h;
  $('#navSt').textContent=passo===4?`Livres: ${livresTot(f)-soma(f.livres)} · Classe: ${clsTot(f)-soma(f.clsp)}`:'';
  $('#pAnt').disabled=passo===0;$('#pProx').textContent=passo===6?'Criar ninja':'Próximo';
  bindNovo();window.narraNovo&&narraNovo(passo,rasc);
}

/* ---------- jutsus iniciais e jutsu extra (criação) ---------- */
const jtInfo = infoJutsu;
const jtTag = n => jtInfo(n)?.[2] || '?';
function iniPendente(f) {
  if (f.iniOk || f.morto) return false;
  const L = f.jutsus || [];
  if (L.some(j => j.ini || j.ext)) return false;
  const nomes = new Set(L.map(j => nomeJutsu(j.n)));
  const fixos = fixosIniciais(f);
  return !(fixos.length && fixos.every(n => nomes.has(n)));
}
const jtIniciais = f => fixosIniciais(f).map(n=>({n,m:'Iniciante',a:0,ma:0,ini:1}));
function iniFalta(f) {
  return revisaEscolhasIniciais(f).esc.includes('') ? 'Escolha todos os jutsus iniciais' : '';
}
function montaJutsus(f) {
  const { esc: iniciais, ext } = revisaEscolhasIniciais(f);
  const out = jtIniciais(f);
  for (const n of iniciais) if (n) out.push({ n, m:'Iniciante', a:0, ma:0, ini:1 });
  if (ext) out.push({ n:ext, m:'Iniciante', a:0, ma:0, ext:1 });
  return out;
}
function jutsusIniHTML(f) {
  const x = f._jx = revisaEscolhasIniciais(f);
  const fixos = fixosIniciais(f), vagas = vagasIniciais(f);
  const linha = n => {
    const j=jtInfo(n);
    return `<div class="linha"><b>${esc(n)} <span class="tag">${jtTag(n)} · ${esc(rotuloNaturezaJutsu(j))}</span></b><span>${esc(j?.[3])}</span></div>`;
  };
  const opcao = (j, selecionado) => `<option value="${esc(j[1])}"${selecionado===j[1]?' selected':''}>${esc(j[1])} · ${esc(rotuloNaturezaJutsu(j))}</option>`;
  const selVaga = (rank,i) => {
    const usados = [...x.esc.filter((_,k)=>i!==k), ...(f._ja||[]), x.ext];
    return `<div class="campo"><label for="iE${i}">Jutsu ${i+1} · Rank ${rank}</label><select id="iE${i}" data-ie="${i}">
      <option value="">Escolha</option>${opcoesJutsuInicial(f,rank,usados).map(j=>opcao(j,x.esc[i])).join('')}</select>
      ${x.esc[i]?`<small>${esc(jtInfo(x.esc[i])?.[3])}</small>`:''}</div>`;
  };
  const extras = opcoesJutsuInicial(f,'',[...x.esc,...(f._ja||[])]);
  return `<h2>Jutsus iniciais</h2><div class="claElementos">${elsDe(f).map(seloAfinidade).join('')}
    ${herancaElemental(f)?`<span class="claHeranca">${herancaElemental(f)}</span>`:''}</div>
    <p>As técnicas do clã começam no Iniciante. Kawarimi já faz parte das defesas da arena.</p>
    ${fixos.length?`<div class="lista jutsuIniciais">${fixos.map(linha).join('')}</div>`:''}
    ${vagas.length?`<div class="bloco"><h3>Escolhas iniciais</h3><div class="campos">${vagas.map(selVaga).join('')}</div></div>`:''}
    <div class="bloco"><h3>Jutsu extra <small>opcional</small></h3><p>Escolha até uma técnica de rank D ou C. A lista combina as suas afinidades com as técnicas gerais.</p>
    <div class="campo"><label for="iX">Técnica extra</label><select id="iX"><option value="">Nenhum por enquanto</option>
      ${['D','C'].map(r=>`<optgroup label="Rank ${r}">${extras.filter(j=>j[2]===r).map(j=>opcao(j,x.ext)).join('')}</optgroup>`).join('')}</select>
      ${x.ext?`<small>${esc(jtInfo(x.ext)?.[3])}</small>`:''}</div></div>`;
}
function kitInicialHTML(f){
  const kit=selecaoKit(f);
  f._kit=kit.nomes;
  const fixos=new Set(fixosIniciais(f));
  const candidatos=jutsusKit(f).sort((a,b)=>Number(fixos.has(b[1]))-Number(fixos.has(a[1]))||a[1].localeCompare(b[1],'pt-BR'));
  const rot=['Apoio · inicial','Ofensivo do seu elemento · inicial','Apoio · opcional'];
  return `<h2>Jutsus iniciais</h2><div class="claElementos">${elsDe(f).map(seloAfinidade).join('')}</div>
    <p>Você começa com <b>1 técnica de apoio</b> e <b>1 ataque da sua natureza</b>. Dá pra levar mais um apoio se quiser.</p>
    <div class="campos">${kit.papeis.map((papel,i)=>`<div class="campo"><label for="kit${i}">${rot[i]}</label>
    <select id="kit${i}" data-kit="${i}"><option value="">${i===2?'Sem terceiro jutsu':'Escolha'}</option>
    ${candidatos.filter(j=>cabeNoKit(j,papel,f)&&!kit.nomes.some((n,k)=>k!==i&&n===j[1])).map(j=>`<option value="${esc(j[1])}" ${kit.nomes[i]===j[1]?'selected':''}>${esc(j[1])} · ${j[2]}${fixos.has(j[1])?' · do clã':''}</option>`).join('')}</select>
    ${kit.nomes[i]?cartaJutsu(null,{n:kit.nomes[i],m:'Iniciante'}):''}</div>`).join('')}</div>`;
}
function ligaEscolhaJutsu(C){
  for(const select of C.querySelectorAll('#iX,[data-ie],[data-kit]')){
    const abrir=document.createElement('button');
    abrir.type='button';abrir.className='bt escolheJutsu';
    const rotulo=select.labels[0]?.textContent||'Jutsu';
    abrir.textContent=select.value||'Escolher jutsu';
    abrir.setAttribute('aria-label',rotulo+' · '+abrir.textContent);
    select.hidden=true;select.after(abrir);
    abrir.onclick=()=>{
      const d=document.createElement('dialog');
      d.className='jutsuEscolha';
      d.innerHTML=`<h2>${esc(rotulo)}</h2><div class="jBusca"><input type="search" aria-label="Buscar jutsu" placeholder="Buscar nome, natureza ou efeito"><select aria-label="Filtrar rank"><option value="">Todos os ranks</option></select></div><div class="jResultados"></div><button type="button" class="bt jFecha">Voltar</button>`;
      document.body.append(d);
      const busca=d.querySelector('input'),rank=d.querySelector('select'),lista=d.querySelector('.jResultados');
      const opcoes=Array.from(select.options,o=>{
        const j=o.value&&jtInfo(o.value);
        return {nome:o.value,titulo:o.value||o.textContent,rank:j?.[2]||'',natureza:j?rotuloNaturezaJutsu(j):'',efeito:j?.[3]||''};
      });
      for(const r of [...new Set(opcoes.map(o=>o.rank).filter(Boolean))].sort((a,b)=>'DCBAS'.indexOf(a)-'DCBAS'.indexOf(b)))rank.add(new Option('Rank '+r,r));
      const normal=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
      function mostra(){
        lista.replaceChildren();
        for(const o of opcoes){
          if(rank.value&&o.rank!==rank.value||!normal([o.titulo,o.natureza,o.efeito].join(' ')).includes(normal(busca.value)))continue;
          const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(select.value===o.nome));
          b.innerHTML=`<strong>${esc(o.titulo)}</strong><small>${esc(o.rank?'Rank '+o.rank+' · '+o.natureza:'')}</small><span>${esc(o.efeito)}</span>`;
          b.onclick=()=>{d.close();select.value=o.nome;select.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById(select.id)?.nextElementSibling?.focus()};
          lista.append(b);
        }
        if(!lista.children.length)lista.textContent='Nenhum jutsu encontrado.';
      }
      busca.oninput=rank.onchange=mostra;d.querySelector('.jFecha').onclick=()=>d.close();
      d.onclose=()=>d.remove();mostra();d.showModal();busca.focus();
    };
  }
}
function ligaKitInicial(C,f){
  ligaEscolhaJutsu(C);
  for(const el of $$('[data-kit]',C))el.onchange=()=>{f._kit[+el.dataset.kit]=el.value;rNovo();document.getElementById(el.id)?.focus()};
}
function bindIni(C,f,cb){ligaEscolhaJutsu(C);const rr=cb||rNovo;
  const x=f._jx=f._jx||{esc:[],ext:''};
  $$('[data-ie]',C).forEach(s=>s.onchange=()=>{x.esc=x.esc||[];x.esc[+s.dataset.ie]=s.value;if(x.ext&&x.esc.includes(x.ext))x.ext='';sfx('ok');rr()});
  const ex=$('#iX',C);if(ex)ex.onchange=()=>{x.ext=ex.value;sfx('ok');rr()};
}
function faixaPontos(f, tipo, atributo) {
  const anterior = Number(f[tipo]?.[atributo]) || 0;
  const cl = CLSF(f.cls);
  const elegivel = tipo==='livres' || cl?.id==='bar' || cl?.at.includes(atributo);
  const teto = tipo==='livres' ? livresTot(f) : clsTot(f);
  const minimo = podeTirar(f,tipo,atributo) ? Math.min(anterior,ehMestre()||f.libera?0:f.trava?.[tipo]?.[atributo]||0) : anterior;
  const maximo = anterior + (elegivel ? Math.max(0,teto-soma(f[tipo]||{})) : 0);
  return { anterior, minimo, maximo, elegivel };
}
function distHTML(f) {
  const c=CLA(f.cla), cl=CLSF(f.cls);
  const a=attrs(f), fl=livresTot(f)-soma(f.livres), fc=clsTot(f)-soma(f.clsp);
  const classe=cl?.id==='bar'?'qualquer atributo':(cl?.at||[]).map(k=>AN[k]).join(', ');
  return `<div class="bolsos"><div class="bolso"><b>${fl}</b>livres de ${livresTot(f)}</div><div class="bolso cl"><b>${fc}</b>da classe de ${clsTot(f)}</div></div>
    <p class="distRegra"><b>${esc(cl?.n||'Classe')}</b> · pontos da classe em ${esc(classe||'atributos da classe')}. Digite o total ou use os atalhos.</p>
    <div class="dist distRapida">${ATR.map(x=>{
      const grupo=(tipo, titulo)=>{
        const {anterior,minimo,maximo,elegivel}=faixaPontos(f,tipo,x.k);
        const k=x.k, off=minimo===maximo;
        const bot=(delta,nome)=>`<button type="button" class="bt mini" data-delta="${delta}" data-pool="${tipo}" data-atr="${k}" ${delta<0?minimo===anterior?'disabled':'':maximo===anterior?'disabled':''} aria-label="${nome} em ${x.n} · ${titulo}">${nome}</button>`;
        return `<div class="distPool"><label for="pt-${tipo}-${k}">${titulo}${elegivel?'':' · fora da classe'}</label><div>
          ${bot(-1,'−1')}<input id="pt-${tipo}-${k}" type="number" min="${minimo}" max="${maximo}" value="${anterior}" data-total-pts data-pool="${tipo}" data-atr="${k}" ${off?'disabled':''}>
          ${bot(1,'+1')}${bot(10,'+10')}</div></div>`;
      };
      return `<section class="distAtributo" style="--p:${Math.min(100,a[x.k])}%"><div class="distNome"><i aria-hidden="true">${({tai:'体',agi:'速',con:'耐',cha:'気',nin:'忍',gen:'幻',men:'心'})[x.k]||'力'}</i><div><h3>${x.n}</h3><small>${x.d}</small></div></div>
        <div class="distFixo"><span>Clã</span><b>${(c?.fx?.[x.k]||0)*f.nivel}</b></div>
        ${grupo('clsp','Classe')}${grupo('livres','Livres')}
        <div class="distFixo total"><span>Total</span><b>${a[x.k]}</b></div><em class="attrBar" aria-hidden="true"></em></section>`;
    }).join('')}</div>`;
}
function bindDist(root,f,depois) {
  const aplica=(el,editar)=>{
    const {pool,atr}=el.dataset;
    const {anterior,minimo,maximo}=faixaPontos(f,pool,atr);
    const v=editar?Number(el.value):anterior+Number(el.dataset.delta);
    const alvo=el.value===''&&editar||!Number.isFinite(v)?anterior:Math.max(minimo,Math.min(maximo,Math.trunc(v)));
    if(alvo===anterior){if(editar)el.value=anterior;return;}
    if(f.trava)regPonto(f,pool,atr,alvo-anterior);
    if(alvo)(f[pool]||={})[atr]=alvo;else delete f[pool][atr];
    const id=el.id;sfx('hover');depois();
    if(id)document.getElementById(id)?.focus({preventScroll:true});
  };
  for(const b of $$('[data-delta]',root))b.onclick=()=>aplica(b,false);
  for(const i of $$('[data-total-pts]',root)) {
    i.onchange=()=>aplica(i,true);
    i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();aplica(i,true)}};
  }
}
function bindNovo(){
  const f=rasc,C=$('#passo');
  if(passo===0){
    $('#nNome').oninput=e=>f.nome=e.target.value;$('#nIdade').oninput=e=>f.idade=e.target.value;$('#nVila').onchange=e=>f.vila=e.target.value;
    $('#nRet').onchange=e=>lerRetrato(e.target.files[0],u=>{f.ret=u;rNovo()});
  }
  $$('[data-ramo]',C).forEach(el=>{el.onclick=()=>{f.ramo=el.dataset.ramo;sfx('ok');rNovo()}});
  for (const botao of $$('[data-cla]',C)) botao.onclick=()=>{
    if(botao.disabled)return;
    const id=botao.dataset.cla;
    if(f.cla!==id){ f.ramo=''; f._jx=null; }
    f.cla=id;
    sfx('ok');
    rNovo();
    $('[data-cla="'+id+'"]',C)?.focus({preventScroll:true});
  };
  $$('[data-cls]',C).forEach(el=>{const go=()=>{if(f.cls!==el.dataset.cls)f.clsp={};f.cls=el.dataset.cls;sfx('ok');rNovo()};el.onclick=e=>{if(e.target.closest('.info')){e.stopPropagation();sfx('ok');detalheCls(el.dataset.cls,go);return}go()};el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  if(passo===5)ligaKitInicial(C,f);
  if(passo===3){
    const r=rolaEstado(f),A=r.af,gira=id=>{const d=$(id);if(d){d.classList.remove('gira');void d.offsetWidth;d.classList.add('gira')}};
    $('#rolaNv').onclick=()=>{if(r.nv.length>=ROLA.nvTent)return;const v=1+Math.floor(Math.random()*ROLA.nvLados);r.nv.push(v);f.nivel=v;ajustaLivres(f);sfx('dado');rNovo();gira('#dNv')};
    const ch=$('#rolaCh');if(ch)ch.onclick=()=>{const pct=proxChance(f),d=1+Math.floor(Math.random()*100),ok=d<=pct;A.ch.push({alvo:A.n+1,pct,d,ok});sfx('dado');if(ok){A.n++;if(A.n>=4)A.fim=true;toast(`Saiu! ${A.n}º elemento liberado`)}else{A.fim=true}rNovo()};
    const kg=$('#rolaKg');if(kg)kg.onclick=()=>{const k=kgSorte(f),d=1+Math.floor(Math.random()*100);A.kg={d,ok:d<=k.chance};f.afin=afinTexto(f,A);sfx('dado');if(A.kg.ok)toast(k.n+' despertou!');rNovo()};
    const lv=$('#afLivre');if(lv)lv.onchange=e=>{A.livre=e.target.value;rNovo()};
    const re=$('#rolaEl');if(re)re.onclick=()=>{
      Object.assign(A,sorteiaAfinidades(f,A));
      A.giros++;
      f.afin=afinTexto(f,A);
      sfx('dado');rNovo();
    };
  }
  if(passo===4)bindDist(C,f,rNovo);
  const equip=$('.equipFicha',C);
  if(equip)equip.oninput=equip.onchange=()=>{f.equipamento=leEquipamento(f,equip)};
}

/* ===== rolagem de nível e afinidades ===== */
function rolaEstado(f){
  if(!f._r)f._r={nv:[],af:null};
  const chave=f.cla+'|'+f.cls;
  if(!f._r.af||f._r.af.chave!==chave){
    const n=inicioAfinidades(f);
    f._r.af={chave,n,ch:[],fim:n>=4,els:[],giros:0,livre:'',herdado:''};
    f.afin='';
  }
  const A=f._r.af;
  const fixas=afinidadesGarantidas(f);
  const automaticas=f.cla==='semcla'&&A.livre?[A.livre]:fixas;
  if(A.fim && automaticas.length===A.n && !A.giros){
    A.els=[...automaticas];
    f.afin=afinTexto(f,A);
  }
  return f._r;
}
/* kekkei genkai por sorte (Senju → Mokuton) */
const kgSorte=f=>Object.hasOwn(ROLA.kg||{},f?.cla)?ROLA.kg[f.cla]:null;
const afinTexto=(f,A)=>[...A.els.map(e=>EL[e]),...(A.kg?.ok?[kgSorte(f).n]:[])].join(' · ');
function proxChance(f){
  const i=f._r.af.n-1;
  return ROLA.chance[i]+(ROLA.nat.includes(f.cla)?ROLA.natBonus[i]:0);
}
function afRegra(f){
  const n=inicioAfinidades(f);
  const livres=f.cla==='semcla'?' Escolha uma natureza.':'';
  return `Começa com <b>${n} ${n===1?'natureza básica':'naturezas básicas'}</b>.${livres} Cada sucesso no d100 libera a próxima natureza, até quatro.`;
}
function painelAfinidades(f,A){
  const fixas=afinidadesGarantidas(f);
  const alternativas=afinidadesAlternativas(f);
  const heranca=herancaElemental(f);
  const visiveis=A.els.length?A.els:fixas;
  const escolhaPendente=f.cla==='semcla'&&!A.livre;
  const podeGirar=A.fim&&A.giros<2&&(!A.els.length||A.giros>0&&A.n<4);
  return `${heranca?`<div class="afinHeranca"><span class="claHeranca">${heranca}</span><span>Kekkei genkai do clã</span></div>`:''}
    ${fixas.length||alternativas.length?`<p class="afinFixas">Do clã <b>${fixas.map(e=>EL[e]).join(' e ')||alternativas.map(e=>EL[e]).join(' ou ')}</b></p>`:''}
    ${A.ch.length?`<div class="hist chances">${A.ch.map(c=>`<span class="${c.ok?'ok':'no'}">${c.alvo}º · ${c.pct}% · tirou ${c.d} ${c.ok?'✓':'✗'}</span>`).join('')}</div>`:''}
    ${!A.fim?`<button class="bt pri" id="rolaCh">Rolar chance do ${A.n+1}º elemento (${proxChance(f)}%)</button>`:''}
    ${A.fim&&f.cla==='semcla'?`<label class="campo afinLivre">Natureza escolhida<select id="afLivre"${A.giros?' disabled':''}>
      <option value="">Escolha</option>${ELEM_JT.map(e=>`<option value="${e}"${A.livre===e?' selected':''}>${EL[e]}</option>`).join('')}</select></label>`:''}
    <div class="elsRes">${visiveis.map(seloAfinidade).join('')}${A.fim?`<span class="trv">${A.n} ${A.n===1?'natureza':'naturezas'}</span>`:''}</div>
    ${kgSorte(f)&&A.els.length?(A.kg?`<div class="hist chances"><span class="${A.kg.ok?'ok':'no'}">${kgSorte(f).n} · ${kgSorte(f).chance}% · tirou ${A.kg.d} ${A.kg.ok?'✓ despertou':'✗'}</span></div>`:`<button class="bt" id="rolaKg">Rolar ${kgSorte(f).n} (${kgSorte(f).chance}%)</button>`):''}
    ${podeGirar?`<button class="bt pri" id="rolaEl"${escolhaPendente?' disabled':''}>${A.giros?'Sortear novamente':'Revelar afinidades'}</button>`:''}`;
}
function ajustaLivres(f){let sobra=soma(f.livres)-livresTot(f);for(const k of Object.keys(f.livres).reverse()){if(sobra<=0)break;const t=Math.min(sobra,f.livres[k]);f.livres[k]-=t;sobra-=t;if(!f.livres[k])delete f.livres[k]}}
function lerRetrato(file,cb){
  if(!file)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const W=360,H=480,cv=document.createElement('canvas');cv.width=W;cv.height=H;const s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s;cv.getContext('2d').drawImage(im,(W-w)/2,(H-h)/2*0.4,w,h);cb(cv.toDataURL('image/jpeg',.82))};im.src=r.result};r.readAsDataURL(file);
}
$('#pAnt').onclick=()=>{if(passo>0){passo--;toca('aba');rNovo()}};
$('#pProx').onclick=()=>{
  const f=rasc;
  if(passo===0&&!f.nome.trim())return toast('Dê um nome ao ninja');
  if(passo===1&&!f.cla)return toast('Escolha um clã');
  if(passo>=1&&CLA(f.cla)?.u&&unicoOcupado(f.cla,f.id))return toast('Esse clã único já está ocupado. Volte à etapa Clã.');if(passo===1&&CLA(f.cla)?.ramos&&!f.ramo)return toast('Escolha a casa do clã');
  if(passo===2&&!f.cls)return toast('Escolha uma classe');
  if(passo===3){if(f.nivel==null)return toast('Role o nível');const A=rolaEstado(f).af;if(!A.fim)return toast('Termine as chances de elemento');if(!A.els.length)return toast('Gire os elementos')}
  if(passo===5&&selecaoKit(f).nomes.slice(0,2).includes(''))return toast('Escolha o apoio e o ataque da sua natureza.');
  if(passo<6){passo++;sfx('ok');rNovo();$('#novo').scrollTop=0;return}
  if(classeEquipamento(f)){
    const equipado=leEquipamento(f,$('.equipFicha',$('#passo')));
    if(!equipado)return toast('Dê um nome ao seu equipamento de assinatura.');
    f.equipamento=equipado;
  }else delete f.equipamento;
  f.jutsus=selecaoKit(f).nomes.filter(Boolean).map(n=>({n,m:'Iniciante',a:0,ma:0,ini:1}));
  f.iniModelo=2;f.iniOk=1;delete f._jx;delete f._kit;delete f._papelKit;
  f.vidaAt=null;f.ckAt=null;delete f._r;travar(f);f.hp=[];{const eu=cfg.perfil;if(eu&&!ehMestre()){f.dono=eu.id;f.donoNome=eu.apelido}}fichas.push(f);salvar();sfx('gongo');fAtual=f.id;rasc=null;aba='status';ir('ficha');toast('Ninja registrado');
};
$('#pCancel').onclick=()=>{rasc=null;ir('titulo')};

/* ---------- ficha ---------- */
let fAtual=null,aba='status',abrindo=false;
const ABF=[['status','Status'],['bio','Biografia'],['pontos','Pontos'],['jutsus','Jutsus'],['perks','Perks'],['parc','Parceiros'],['alem','Além do Limite'],['dj','Dōjutsu'],['linhagem','Linhagem'],['inv','Inventário'],['diario','Diário'],['estilo','Estilo'],['cartao','Cartão'],['equip','Equipamento']];
function statsHTML(k){return `<div class="stat r"><small>Vida</small><b>${fmt(k.vida)}</b></div><div class="stat b"><small>Chakra</small><b>${fmt(k.ck)}</b></div><div class="stat o"><small>Soco</small><b>${fmt(k.soco)}</b></div><div class="stat o"><small>Arma</small><b>${fmt(k.arma)}</b></div><div class="stat b"><small>Jutsu (rank C)</small><b>${fmt(k.jut)}</b><span>× rank</span></div><div class="stat"><small>Genjutsu (C)</small><b>${fmt(k.gen)}</b></div><div class="stat"><small>Cura (C)</small><b>${fmt(k.cura)}</b></div><div class="stat"><small>Resistência</small><b>${fmt(k.res)}</b><span>até metade do golpe</span></div><div class="stat"><small>Ações</small><b>${k.acoes}</b></div><div class="stat"><small>Proficiência</small><b>${k.gasto}/${k.prof}</b></div>`}
let ultimaVidaFicha;
/* cor e kanji da vila (vêm do mapa); try porque o mapa carrega depois */
function vilaInfoF(v){try{return PAIS_INFO[VILA_PAIS[v]]||null}catch(e){return null}}
function rFicha(){
  const f=fichas.find(x=>x.id===fAtual);if(!f)return ir('fichas');
  const k=calc(f),c=CLA(f.cla)||{n:'?'},cl=CLSF(f.cls)||{n:'?',at:[]};
  if(f.vidaAt==null)f.vidaAt=Math.round(k.vida);if(f.ckAt==null)f.ckAt=Math.round(k.ck);
  const teto=[25,45,65,80].find(x=>f.nivel===x);
  const fichaCena=$('#ficha');
  fichaCena.classList.toggle('fichaCaida',!!f.morto);
  fichaCena.dataset.elemento=elsDe(f)[0]||'';
  {const e=est(f);fichaCena.dataset.layout=e.layout||'registro';fichaCena.dataset.barra=e.barra||'segmentada';fichaCena.dataset.ret=e.retLado||'esq';fichaCena.style.setProperty('--fcCor',e.cor||'');fichaCena.dataset.esconde=(e.esconde||[]).join(' ')}
  $('#fEditaM').hidden=!ehMestre();{const hb=$('#fHistM');if(hb){hb.hidden=!ehMestre();hb.onclick=()=>abreHistorico(fichas.find(x=>x.id===fAtual))}}
  const kanjiF=est(f).kanji||'忍',pctV=Math.max(0,Math.min(100,f.vidaAt/k.vida*100)),pctC=Math.max(0,Math.min(100,f.ckAt/k.ck*100));
  const olhoF=typeof olhosDaFicha==='function'?olhosDaFicha(f).map(({d,n})=>{const md=typeof modoOlho==='function'?modoOlho(f,d,n):null;return md?`${md.nome} · ${md.est.split(' —')[0]} · ${md.maestria}`:d.n.split(' →')[0]}):[];
  const ctrlF=f.ctrl&&CONTROLE_CK[f.ctrl.ramo]?`${CONTROLE_CK[f.ctrl.ramo].n} · ${OLHO_MAESTRIA[f.ctrl.m]||''}`:'';
  const num=(n,v,cls='')=>`<div class="fcN ${cls}"><small>${n}</small><b>${v}</b></div>`;
  $('#fichaCab').className='fCab v3';
  {const cab=$('#fichaCab'),pt=String(k.t?.[2]||f.patente||'Genin').toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');cab.dataset.patente=pt;
    const vp=vilaInfoF(f.vila);cab.style.setProperty('--vilaCor',vp?.cor||'transparent');cab.dataset.vilaKj=vp?.vk||''}
  $('#fichaCab').innerHTML=`<span class="fcVilaKj" aria-hidden="true">${esc(vilaInfoF(f.vila)?.vk||'')}</span><div class="fcFaixa" aria-hidden="true"><span>忍 Registro ninja</span><span>${esc(f.vila||'')}</span><span class="fcId">Nº ${String([...String(f.id||'')].reduce((h,c)=>(h*31+c.charCodeAt(0))%100000,7)).padStart(5,'0')}</span></div>
  <div class="ret" data-pat="${PAT_K(f)}"><img src="${esc(retratoDe(f))}" alt=""${f.ret?'':' class="retPadrao"'}><span class="fcHanko" aria-hidden="true">${esc(kanjiF)}</span><label>Trocar<input type="file" accept="image/*" hidden id="fRet"></label></div>
  <div class="fInfo"><span class="sub2">${esc(c.n)} · ${esc(cl.n)} · ${esc(f.vila)}</span><h1 class="placa">${esc(f.nome)}</h1>
  <div class="selosCab">${f.patente&&f.patente!==k.t[2]?`<span class="tag b">${esc(f.patente)}</span>`: ''}${selosFicha(f)}${olhoF.map(t=>`<span class="fcChip olho">眼 ${esc(t)}</span>`).join('')}${ctrlF?`<span class="fcChip ck">${esc(ctrlF)}</span>`:''}${f.morto?'<span class="seloEstado">Caído</span>':''}${iniPendente(f)&&podeIni(f)?'<button class="chipFicha" id="iniAbre">Jutsus iniciais pendentes</button>':''}${teto?'<span class="tag r">Teto do tier: precisa de Rompimento</span>':''}</div></div>
  <div class="fcNivel" aria-label="Nível ${f.nivel}, ${esc(k.t[2])}"><small>Nível</small><b>${f.nivel}</b><span>${esc(k.t[2])}</span></div>
  <div class="barras"><div class="barra"><span>Vida</span><span class="tr"><i style="width:${pctV}%"></i></span><span class="v"><input id="vAt" type="number" value="${f.vidaAt}" aria-label="Vida atual"> / ${fmt(k.vida)}</span></div>
  <div class="barra ck"><span>Chakra</span><span class="tr"><i style="width:${pctC}%"></i></span><span class="v"><input id="cAt" type="number" value="${f.ckAt}" aria-label="Chakra atual"> / ${fmt(k.ck)}</span></div></div>
  <div class="fcNums">${num('Ações',k.acoes+(k.ritmo?'½':''))}${num('Resist.',fmt(k.res))}${num('Soco',fmt(k.soco),'o')}${num('Arma',fmt(k.arma),'o')}${num('Jutsu C',fmt(k.jut),'b')}${num('Genjutsu C',fmt(k.gen))}</div>`;
  const ia=$('#iniAbre');if(ia)ia.onclick=()=>abreIniFicha(f);
  $('#fRet').onchange=e=>lerRetrato(e.target.files[0],u=>{f.ret=u;salvar();rFicha()});
  $('#vAt').onchange=e=>{const antes=[f.vidaAt,f.ckAt];f.vidaAt=Math.max(0,Math.min(Math.round(k.vida),Math.round(+e.target.value)||0));vidaUndo(f,...antes)};$('#cAt').onchange=e=>{const antes=[f.vidaAt,f.ckAt];f.ckAt=Math.max(0,Math.min(Math.round(k.ck),Math.round(+e.target.value)||0));vidaUndo(f,...antes)};
  const secaoAntiga={bio:'status',dj:'alem',linhagem:'alem',cartao:'estilo',equip:'inv'};
  aba=secaoAntiga[aba]||aba;
  const abas=ABF.filter(([id])=>!secaoAntiga[id]).map(([id,n])=>[id,id==='estilo'?'Estilo e cartão':n]);
  if(!abas.some(([a])=>a===aba))aba='status';
  $('#fHerancas').hidden=!ehMestre();
  $('#fHerancas').onclick=()=>editaHerancas(f);
  const ABA_K={status:'状',pontos:'点',jutsus:'術',perks:'技',parc:'友',alem:'限',inv:'具',diario:'記',estilo:'印'};
  $('#fichaAbas').innerHTML=abas.map(([a,n])=>`<button class="aba${a===aba?' on':''}" data-fa="${a}" aria-current="${a===aba?'page':'false'}"><i aria-hidden="true">${ABA_K[a]||'忍'}</i><span>${n}</span></button>`).join('');
  const faixa=$('#fichaAbas'),ativa=$('.aba.on',faixa);
  if(ativa&&faixa.scrollWidth>faixa.clientWidth)faixa.scrollLeft=ativa.offsetLeft-faixa.offsetLeft-12;
  $$('[data-fa]',faixa).forEach(b=>b.onclick=()=>{if(aba===b.dataset.fa)return;aba=b.dataset.fa;toca('aba');rFicha();$('.aba.on',faixa)?.focus({preventScroll:true})});
  const B=$('#fichaCorpo');let h='';
  if(aba==='status'){
    h=treinoAvisoHTML(f)+`<div class="radarBox"><div class="blocoRadar">${radar(k.a)}</div><div class="attrs" style="margin:0">${ATR.map(x=>`<div class="attr" style="--p:${Math.min(100,k.a[x.k])}%"><i class="attrK" aria-hidden="true">${({tai:'体',agi:'速',con:'耐',cha:'気',nin:'忍',gen:'幻',men:'心'})[x.k]||'力'}</i><small>${x.n}</small><b>${k.a[x.k]}</b><span>${k.a[x.k]>=50?'+'+Math.floor(k.a[x.k]/50)+' prof. ':''}</span><em class="attrBar" aria-hidden="true"></em></div>`).join('')}</div></div><div class="stats statsF"><div class="stat"><small>Cura (rank C)</small><b>${fmt(k.cura)}</b></div><div class="stat"><small>Proficiência</small><b>${k.gasto}/${k.prof}</b></div><div class="stat"><small>Jutsu por rank</small><b>${['D','C','B','A','S'].map(r=>fmt(Math.round(k.jut*MOTOR.RKM[r][0]))).join(' · ')}</b><span>D · C · B · A · S</span></div></div>
    <div class="bloco blocoDados"><h2>Dados pra rolar</h2><p>Copie a linha no Discord. O bônus já respeita o teto de +5, e o resultado nunca fica abaixo de 0.</p><div class="lista">${dados(f,cl,k.acoes).map(d=>`<div class="linha"><b>${d[0]}</b><span><code>d20${d[1]>=0?'+':''}${d[1]}</code> ${d[2]}</span></div>`).join('')}</div></div>
    <div class="bloco"><h2>Jutsu por rank</h2><div class="scroll"><table><tr><th>Rank</th><th class="n">Ninjutsu</th><th class="n">Genjutsu</th><th class="n">Físico</th><th class="n">Custo</th></tr>${Object.entries(RK).map(([r,v])=>`<tr><td>${r}</td><td class="n">${fmt(k.jut*v[0])}</td><td class="n">${fmt(k.gen*v[0])}</td><td class="n">${fmt(k.soco*v[0])}</td><td class="n">${fmt(v[1])}</td></tr>`).join('')}</table></div></div>
    <div class="bloco"><h2>Classe: ${esc(cl.n)}</h2><p class="frase">${esc(cl.f||'')}</p>${cl.as?`<p><b>${cl.as[0]}:</b> ${cl.as[1]}</p><p><b>${cl.hb[0]}:</b> ${cl.hb[1]}</p><p><span class="tag r">${cl.fr[0]}</span> ${cl.fr[1]}</p>`:''}</div>
    <div class="bloco"><h2>Clã: ${esc(c.n)}</h2><p>${esc(c.t||'')}</p>
    ${ramoDe(f)?`<p><b>${esc(ramoDe(f).n)}</b> · ${esc(ramoDe(f).t)}</p>`:c.ramos&&podeIni(f)?'<button class="bt" id="fCasa">Escolher casa do clã</button>':''}
    <h3>Passivas</h3>${(claVisto(c).p||[]).map(p=>`<p><b>${p[0]}:</b> ${p[1]}</p>`).join('')}${claVisto(c).h?`<p><b>Hiden:</b> ${claVisto(c).h}</p>`:''}${claVisto(c).w?`<p><b>Peso:</b> ${esc(claVisto(c).w)}</p>`:''}${ramoDe(f)?claVisto(c).ramos.find(r=>r.id===f.ramo).p.map(p=>`<p><b>${esc(p[0])}:</b> ${esc(p[1])}</p>`).join(''):''}</div>`;
  }else if(aba==='pontos'){
    const M=ehMestre(),ult=(f.hp||[]).slice(-24).reverse();
    h=`${M?'':'<p class="trv">Nível, patente e Rompimento quem mexe é o mestre. Ponto que já estava na ficha fica travado: dá pra tirar só o que você pôs agora.</p>'}
    <div class="campos"><div class="campo"><label for="fNv">Nível</label>${M?`<div class="num"><button id="nvM" aria-label="Diminuir nível">−</button><output style="font-size:28px">${f.nivel}</output><button id="nvP" aria-label="Aumentar nível">+</button></div>`:`<output style="font:400 28px var(--disp)">${f.nivel}</output>`}</div>
    ${M?`<div class="campo"><label for="fMesa">Mesa <small>(só o mestre vê)</small></label><select id="fMesa">${mesaOps(f.mesa)}</select></div>`:''}${M?`<div class="campo"><label for="fPat">Patente</label><select id="fPat">${['Estudante','Genin','Chunin','Jounin','ANBU','Kage','Nukenin'].map(p=>`<option${p===f.patente?' selected':''}>${p}</option>`).join('')}</select></div>
    <div class="campo"><label for="fRomp">Rompimentos</label><input id="fRomp" type="number" min="0" value="${f.romp||0}"></div>
    <div class="campo"><label for="fAf">Afinidades</label><input id="fAf" value="${esc(f.afin)}"></div>
    <div class="campo"><label for="fAs">Maestria da assinatura${CLSF(f.cls)?' ('+esc(CLSF(f.cls).as[0])+')':''}</label><select id="fAs">${['Iniciante','Intermediário','Avançado'].map((r,i)=>`<option value="${i}"${i===(f.assin||0)?' selected':''}>${r}</option>`).join('')}</select></div>`:
    `<div class="ptInfo"><div><small>Patente</small><b>${esc(f.patente||'Genin')}</b></div><div><small>Rompimentos</small><b>${f.romp||0}</b></div>
    <div class="ptAfin"><small>Afinidades</small><span>${String(f.afin||'').split(/[·,\/]+/).map(x=>x.trim()).filter(Boolean).map(x=>`<i>${esc(x)}</i>`).join('')||'<em>nenhuma ainda</em>'}</span></div>
    <div><small>Assinatura${CLSF(f.cls)?' · '+esc(CLSF(f.cls).as[0]):''}</small><b>${['Iniciante','Intermediário','Avançado'][f.assin||0]}</b></div></div>`}</div>
    ${f.libera?`<div class="aviso ok">解 O mestre liberou a redistribuição: tira e põe onde quiser. Toque em Pronto quando acabar e tudo trava de novo. <button class="bt pri" id="ptPronto">Pronto</button></div>`:M?`<p><button class="bt" id="ptLibera">Liberar redistribuição</button></p>`:''}
    ${distHTML(f)}
    <div class="bloco"><h2>Histórico de pontos</h2>${ult.length?`<div class="hpLista">${ult.map(x=>`<span class="${x.v>0?'mais':'menos'}">${x.v>0?'+':'−'}${Math.abs(x.v)} ${AN[x.k]} <small>${x.d==='clsp'?'classe':'livre'} · ${new Date(x.em).toLocaleDateString('pt-BR')}</small></span>`).join('')}</div>`:'<p class="trv">Nada ainda. Cada ponto posto ou tirado entra aqui.</p>'}</div>`;
  }else if(aba==='jutsus'){
    const conhecidos=new Set([...(f.jutsus||[]),...jutsusLinhagem(f)].map(j=>nomeJutsu(j.n)));
    const guia=(GUIA_TECNICAS_CLA[f.cla]||[]).map(n=>{
      const j=infoJutsu(n);if(!j)return '';
      if(!conhecidos.has(n)&&!ehMestre()&&(jtSegredo(f,n)||jtReq(n)&&!jtCumpriu(f,n)))return '<li><strong>???</strong> · técnica selada<br>Alguém na vila sabe o que precisa pra liberar isso.</li>';
      const marco=nosLinhagem.get(TECNICAS_COM_MARCO[n]);
      const acima=rankAcimaPatente(j,f);
      const situacao=conhecidos.has(n)?'Aprendida':jtLiberado(j,f)?(acima?'Rank '+j[2]+': acima de '+acima+', só com mestre ou pergaminho proibido':'Disponível para aprender'):marco?'Requer '+lhNome(f,marco.n[0]):'Requer afinidade '+naturezaJutsu(j);
      const aprendida=(f.jutsus||[]).find(x=>nomeJutsu(x.n)===n);
      const habilidade=presetJutsu(aprendida||{n,m:'Iniciante'});
      const tipo=['apoio','controle','habil'].includes(habilidade.tipo)?'jutsu':habilidade.tipo;
      const quem={st:{...estadoDeFicha(f),perks:f.perks||{}}},custo=custoPreset(quem,habilidade),conta=MOTOR.custoDetalhe(tipo,habilidade.rank,quem,habilidade.maestria,habilidade.nomeTec);
      return '<li><strong>'+esc(n)+'</strong> · '+esc(situacao)+'<br>'+esc(j[3])+'<br><small>'+esc(habilidade.rank)+' · '+esc(habilidade.maestria)+' · '+fmt(custo)+' chakra'+(habilidade.tipo==='habil'?' · Mestre resolve o efeito':'')+'</small>'+(conta&&conta.passos.length?contaCustoHTML(conta):'')+'</li>';
    }).join('');
    const grupos=Object.entries(EL).map(([e,n])=>[n,JT.filter(j=>j[0]===e&&jtLiberado(j,f)&&!conhecidos.has(j[1]))]).filter(([,jt])=>jt.length);
    h=`${ehMestre()?`<div class="bloco"><h2>Aprender</h2><div style="display:flex;gap:8px;flex-wrap:wrap"><select id="jSel" class="busca" style="max-width:420px">${grupos.map(([n,jt])=>`<optgroup label="${n}">${jt.map(j=>`<option value="${esc(j[1])}">${esc(j[1])} (${j[2]})</option>`).join('')}</optgroup>`).join('')||'<option value="">Sem novas técnicas compatíveis</option>'}</select><button class="bt pri" id="jAdd"${grupos.length?'':' disabled'}>Adicionar</button><button class="bt" id="jNovo">Técnica própria</button></div><p>A barra laranja é a aprendizagem (100% vira maestria). A azul é a maestria dentro do rank. Treinar sozinho ×1, pergaminho ×1,5, mestre ×2.</p></div>`:`<div class="bloco"><h2>Jutsus</h2><p>Só o mestre ensina jutsu e muda o rank ou o treino. Pra aprender algo, faça um <b>pedido</b> no Diário da ficha.</p></div>`}
    ${guia?'<details class="bloco"><summary>'+(f.cla==='semcla'?'Treino geral':'Técnicas associadas ao clã')+'</summary><ul>'+guia+'</ul></details>':''}
    ${jtReqBloco(f)}
    <div class="lista">${(f.jutsus||[]).map((j,i)=>{if(JT_RETIRADOS.has(j.n))return '';const nome=nomeJutsu(j.n),d=jtInfo(nome);return `<div class="jt jtV2">${cartaJutsu(f,j,(j.s||SELOS[j.n])?`<div class="selos" aria-label="Selos de mão">${[...(j.s||SELOS[j.n])].map(c=>`<span title="${SELO_N[c]||'Selo cruzado'}">${esc(c)}<small>${SELO_N[c]||'Cruz'}</small></span>`).join('')}</div>`:'')}
    ${jtProgressoHTML(j,i)}</div>`}).join('')||'<p style="color:var(--mut)">Nenhum jutsu ainda.</p>'}</div>`;
  }else if(aba==='perks'&&!EXTRA_ABA.perks){
    const p=k.pools;
    h=`<div class="bolsos"><div class="bolso"><b>${k.prof-k.gasto}</b>proficiência sobrando de ${k.prof}</div><div class="bolso cl"><b>${p.classe}</b>classe</div><div class="bolso cl"><b>${p.origem}</b>origem (gerais)</div><div class="bolso cl"><b>${p.mente}</b>Mente (gerais e Mente)</div><div class="bolso cl"><b>${ATR.reduce((s,x)=>s+p['a_'+x.k],0)}</b>atributos em 50</div><div class="bolso cl"><b>${p.romp}</b>Rompimentos</div></div>
    ${k.fora?`<div class="aviso">${k.fora} nível(is) de perk sem proficiência que possa pagar. Confira a categoria com o mestre.</div>`:''}
    <input class="busca" id="pkBusca" placeholder="Buscar perk" style="margin-bottom:12px">
    ${f.libera?'<div class="aviso ok">解 Redistribuição liberada: dá pra tirar nível de perk. Quando acabar, toque em Pronto na aba de pontos e tudo trava de novo.</div>':Object.keys(f.perks||{}).length&&!ehMestre()?'<p class="aviso">封 Perk que você já tem não dá pra tirar. Pra redistribuir, peça pro mestre liberar.</p>':''}${Object.entries(PKCAT).map(([ct,n])=>`<div class="bloco" data-pkcat><h2>${n}</h2><div class="lista">${PK.filter(x=>x[0]===ct).map(x=>{const l=pl(f,x[1]);return `<div class="pk${l?' tem':''}" data-pkn="${esc(x[1].toLowerCase())}"><div><b>${esc(x[1])}</b><span>${esc(l?x[1+l]:x[2])}</span></div><div style="display:flex;gap:8px;align-items:center"><button class="bt mini" data-pk="${esc(x[1])}" data-v="-1" ${l>pisoPerk(f,x[1])?'':'disabled'}${l&&l<=pisoPerk(f,x[1])?' title="Travado: o mestre precisa liberar a redistribuição"':''} aria-label="Menos">−</button><span class="pips">${[1,2,3].map(i=>`<i class="${i<=l?'on':''}"></i>`).join('')}</span><button class="bt mini" data-pk="${esc(x[1])}" data-v="1" ${l<3?'':'disabled'} aria-label="Mais">+</button></div></div>`}).join('')}</div></div>`).join('')}`;
  }else if(aba==='parc'&&!EXTRA_ABA.parc){
    h=`<div class="bloco"><h2>Parceiros</h2><p>Invocações e companheiros. Ficha própria com as mesmas fórmulas: vida 2.000 + 50 × (nível + Con). Ninken: 1 ponto por nível, vida 600 + 25 × nível. Marionete: vida 1.200 + 60 × Mente, dano 25 × Mente.</p><div class="campo"><label for="fParc">Fichas dos parceiros</label><textarea id="fParc" style="min-height:220px">${esc(f.parc)}</textarea></div></div>`;
  }else if(aba==='alem'){
    const abertos=ehMestre()?5:Math.max(0,...modosDaLinhagem(f).map(m=>ESTAGIO.findIndex(e=>e[0]===m.est)+1));
    h=`<div class="bloco"><h2>Estágios</h2>${abertos?'':'<p>Nenhum poder desperto. Quem abre é a história.</p>'}<div class="scroll"${abertos?'':' hidden'}><table><tr><th>Estágio</th><th>Dano</th><th>Escudo</th><th class="n">Escudo aqui</th><th>Extra</th><th class="n">DT</th></tr>${ESTAGIO.map((e,i)=>i>=abertos?`<tr><td>${e[0]}</td><td colspan="5">???</td></tr>`:`<tr><td>${e[0]}</td><td>${e[1]}</td><td>${e[2]}</td><td class="n">${fmt(k.vida*parseInt(e[2])/100)}</td><td>${e[3]}</td><td class="n">${e[4]}</td></tr>`).join('')}</table></div></div><div class="campo"><label for="fAlem">Poderes do personagem</label><textarea id="fAlem" placeholder="Ex.: Sharingan, Estágio II, Intermediário">${esc(f.alem)}</textarea></div>`;
  }else if(EXTRA_ABA[aba]){h=EXTRA_ABA[aba].html(f,k);
  }else{
    h=`<div class="campos"><div class="campo"><label for="fInv">Inventário e ryō</label><textarea id="fInv" style="min-height:220px">${esc(f.inv)}</textarea></div><div class="campo"><label for="fHist">História e anotações</label><textarea id="fHist" style="min-height:220px">${esc(f.hist)}</textarea></div></div>`;
  }
  const extrasFicha=aba==='alem'?[...(djTem(f)?['dj']:[]),...(trilhasDaFicha(f).length?['linhagem']:[])]:aba==='estilo'?['cartao']:aba==='inv'&&classeEquipamento(f)?['equip']:[];
  if(aba==='status')h+=painelVila.html(f)+relacoesHTML(f);
  if(aba==='status')h+='<details id="sobreFicha"'+(window.__sobreAberto?' open':'')+'><summary>Sobre o personagem</summary>'+EXTRA_ABA.bio.html(f,k)+'</details>';
  for(const id of extrasFicha)h+=EXTRA_ABA[id].html(f,k);
  if(aba==='alem')h=painelBijuu.html(f,k)+h;
  if(aba==='jutsus')h=painelJutsus.html(f,k)+h;
  if(aba==='estilo')h=galeriaHTML(f)+h;
  if(aba==='alem'){
    const c=typeof AR!=='undefined'&&AR?.comb.find(c=>c.fichaId===f.id);
    if(c?.modo){const [d,escudo,acoes,dt]=MOTOR.ESTAGIOS[c.modo.est];h='<section class="bloco"><h2>Modo ativo · '+esc(c.modo.est)+'</h2><p>+'+Math.round(d*100)+'% dano · '+Math.round(escudo*100)+'% escudo · +'+acoes+' ações · DT '+dt+' · '+c.modo.t+' turnos</p></section>'+h;}
  }
  B.innerHTML=h;bindFicha(f);if(typeof aplicaDonoFicha==='function')aplicaDonoFicha(f);iniAuto(f);
  const reFicha=()=>{salvar();rFicha()};
  for(const id of extrasFicha)EXTRA_ABA[id].bind(f,reFicha);
  if(aba==='alem')painelBijuu.bind(f,reFicha);if(aba==='jutsus')painelJutsus.bind(f,reFicha);if(aba==='estilo')galeriaBind(f,reFicha);if(aba==='status'){painelVila.bind(f,reFicha);relacoesBind(f,reFicha);ligaTreinoAviso(f);EXTRA_ABA.bio.bind(f,reFicha);const sd=$('#sobreFicha');if(sd)sd.ontoggle=()=>{window.__sobreAberto=sd.open}}
  const bioBtn=document.createElement('button');
  bioBtn.type='button';
  bioBtn.id='fDados';
  bioBtn.setAttribute('aria-label','Editar dados pessoais');
  const dadosPessoais=[f.idade&&f.idade+' anos',f.bio?.genero,f.bio?.pronomes,f.bio?.altura&&f.bio.altura+' cm',f.bio?.peso&&f.bio.peso+' kg'].filter(Boolean);
  for(const valor of dadosPessoais.length?dadosPessoais:['Dados pessoais']){
    const chip=document.createElement('span');
    chip.className='chipFicha';
    chip.textContent=valor;
    bioBtn.append(chip);
  }
  $('#fichaCab .placa').after(bioBtn);
  bioBtn.onclick=()=>{
    const campos=[['idade','Idade',24],...CAMPOS_BIO.slice(0,4)];
    const m=modal('<h2>Dados pessoais</h2><form><fieldset '+(podeIni(f)?'':'disabled')+'>'+campos.map(([id,n,max])=>campoPessoal(id,n,id==='idade'?f.idade:f.bio?.[id],max,['altura','peso'].includes(id)?'number':'text')).join('')+'<button class="bt pri">Salvar</button></fieldset></form><button class="bt" data-fecha>Fechar</button>');
    m.querySelector('form').onsubmit=e=>{e.preventDefault();if(!podeIni(f))return;const v=new FormData(e.target);f.bio||={};for(const [id] of campos){const valor=v.get(id).trim();if(id==='idade')f.idade=valor;else f.bio[id]=valor}m.remove();reFicha()};
  };
  const barraVida=$('.barra:not(.ck) .tr',fichaCena);
  if(ultimaVidaFicha?.id===f.id&&ultimaVidaFicha.vida>f.vidaAt&&comEfeitos()){
    const rastro=document.createElement('span');
    rastro.className='rastroVida';
    rastro.style.left=(100*f.vidaAt/k.vida)+'%';
    rastro.style.width=(100*(ultimaVidaFicha.vida-f.vidaAt)/k.vida)+'%';
    barraVida.append(rastro);
    rastro.addEventListener('animationend',()=>rastro.remove(),{once:true});
  }
  ultimaVidaFicha={id:f.id,vida:f.vidaAt};
  barraVida.classList.toggle('vidaBaixa',f.vidaAt>0&&f.vidaAt<k.vida/4&&!f.morto);
  aplicaEstilo(f);window.marcaGanhos&&marcaGanhos(f);vidaRapida(f);lembraAba(f);
  if(abrindo){abrindo=false;if(!f.libera)travar(f);trilha(est(f).mus||null)}
  if(desenrolar){desenrolar=false;abreRolo()}
}

/* ---------- pergaminho da ficha: desenrola a cada aba ---------- */
let desenrolar=false;
function papelSom(){if(!cfg.som||!AC)return;const t=AC.currentTime,d=.55,b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),c=b.getChannelData(0);
  for(let i=0;i<c.length;i++){const p=i/c.length;c[i]=(Math.random()*2-1)*Math.sin(Math.PI*p)*(.6+.4*Math.sin(p*60))}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=2600;f.Q.value=.7;g.gain.value=cfg.vol*.22;s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t)}
function abreRolo(){
  const R=$('#rolo');if(!R)return;const P=$('.rPapel',R),V=$('.rVara',R);
  if(!comEfeitos())return;
  R.getAnimations({subtree:true}).forEach(a=>a.cancel());
  const W=P.offsetWidth,ease='cubic-bezier(.22,.8,.2,1)',dur=Math.min(900,420+W*.45);
  P.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:dur,easing:ease});
  V.animate([{transform:`translateX(${-W}px) rotate(0deg)`},{transform:'translateX(0)'}],{duration:dur,easing:ease});
  $('#fichaCorpo').animate([{opacity:0,transform:'translateX(-12px)'},{opacity:1,transform:'none'}],{duration:dur*.8,delay:dur*.35,easing:'ease-out',fill:'backwards'});
  papelSom();
}
function radar(a){
  const n=ATR.length,R=110,cx=160,cy=140,mx=Math.max(50,...ATR.map(x=>a[x.k]));
  const pt=(i,r)=>{const t=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(t)*r,cy+Math.sin(t)*r]};
  const anel=f=>ATR.map((_,i)=>pt(i,R*f).join(',')).join(' ');
  const poly=ATR.map((x,i)=>pt(i,R*Math.max(.03,a[x.k]/mx)).join(',')).join(' ');
  return `<svg class="radar" viewBox="0 0 320 290" role="img" aria-label="Gráfico dos atributos">${[1,.66,.33].map(f=>`<polygon points="${anel(f)}" fill="none" stroke="var(--line)" stroke-width="1"/>`).join('')}
  ${ATR.map((_,i)=>{const [x,y]=pt(i,R);return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--line)"/>`}).join('')}
  <polygon points="${poly}" fill="color-mix(in srgb,var(--ora) 27%,transparent)" stroke="var(--ora)" stroke-width="2.5"/>
  ${ATR.map((x,i)=>{const [px,py]=pt(i,R+22);return `<text x="${px}" y="${py+5}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="14" fill="var(--paper)">${x.n.slice(0,3).toUpperCase()}</text>`}).join('')}</svg>`;
}
function dados(f,cl,acoes){
  const cap=x=>Math.min(5,x),dono=1,bar=cl.id==='bar',base=bar?1:2,nBase=bar?'Baransu':'classe';
  const L=[];
  if(bar)L.push(['Teste geral (fora do seu turno)',1,'+1 Baransu'],['Teste geral (no seu turno)',cap(1+dono),'+1 Baransu +1 dono do turno']);
  else L.push(['Teste geral (fora do seu turno)',0,'sem bônus'],['Teste geral (no seu turno)',dono,'+1 dono do turno'],[`${cl.n||'Classe'}: ${cl.dado||''}`,cap(base+dono),'+2 classe +1 dono do turno']);
  /* perks, arma e lesão que mexem no dado: a mesma soma do motor */
  const les=n=>(f.lesoes||[]).some(l=>l.n===n),linha=(n,fixos,fora=[])=>{const a=fixos.filter(x=>x[0]),b=fora.filter(x=>x[0]);if(a.length+b.length)L.push([n,cap(a.reduce((s,x)=>s+x[0],0))+b.reduce((s,x)=>s+x[0],0),[...a,...b].map(([v,t])=>(v>0?'+':'−')+Math.abs(v)+' '+t).join(' ')])};
  const passo=pl(f,'Passo Fantasma'),eq=typeof equipLoja==='function'?equipLoja(f,'arma'):null,ard=typeof equipLoja==='function'?equipLoja(f,'armadura'):null,cost=les('Costela trincada')?-1:0,braco=les('Braço ferido')?-1:0,saque=Math.min(2,pl(f,'Saque Relâmpago'));
  if(passo||cost||ard?.pesada)linha('Esquiva',[[passo,'Passo Fantasma'],[cl.id==='shi'?2:0,'classe'],[bar?1:0,'Baransu']],[[ard?.pesada?-1:0,'armadura pesada'],[cost,'costela trincada']]);
  const doDono=[[dono,'dono do turno'],[bar?1:0,'Baransu']],forca=[pl(f,'Mão de Gigante')>=2?1:0,'Mão de Gigante'],precisa=[eq?.prop==='precisa'?1:0,'arma precisa'];
  if(forca[0]||precisa[0]||braco)linha('Ataque com arma',[...doDono,[cl.id==='ken'?2:0,'classe'],forca,precisa],[[braco,'braço ferido']]);
  if(braco)linha('Ataque com soco e técnica física',[...doDono,[cl.id==='tai'?2:0,'classe']],[[braco,'braço ferido']]);
  if(pl(f,'Clones Sólidos')>=2)linha('Ataque com jutsu',[...doDono,[cl.id==='nin'?2:0,'classe'],[1,'Clones Sólidos']]);
  if(saque)L.push(['Primeira ação do turno (soma no ataque)',saque,'+'+saque+' Saque Relâmpago']);
  linha('Negar genjutsu',[[cl.id==='shi'?2:0,'classe'],[bar?1:0,'Baransu']].filter(()=>pl(f,'Mente Fortaleza')||pl(f,'Kai')>=2),[[Math.min(2,pl(f,'Mente Fortaleza'))*2,'Mente Fortaleza'],[pl(f,'Kai')>=2?2:0,'Kai'],[(pl(f,'Mente Fortaleza')||pl(f,'Kai')>=2)&&cl.id==='gen'?2:0,'Olhar Atento']]);
  if(pl(f,'Teimosia'))L.push(['Teste de queda',Math.min(2,pl(f,'Teimosia'))*2,'+'+Math.min(2,pl(f,'Teimosia'))*2+' Teimosia']);
  if(cl.id==='shi')L.push(['Defesa (esquiva, bloqueio, negar) e resistir a efeito',2,'+2 classe']);
  {const ak=f.cla==='akimichi'&&cl.id==='shi'?2:0,cs=cl.id==='shi'?2:0;if(ak||cost)L.push(['Bloqueio',cap(cs+ak+(bar?1:0))+cost,[cs?'+2 classe':'',ak?'+2 Corpo-Escudo':'',bar?'+1 Baransu':'',cost?'−1 costela trincada':''].filter(Boolean).join(' ')])}
  if(cl.id==='ken')L.push(['Aparar (com arma)',2,'+2 classe']);
  const t=cap(base+dono);
  /* só aparecem as ações que a pessoa realmente tem (1 + Agilidade/SEQ.agi, máx. 4) */
  const ORD=['','','Segunda','Terceira','Quarta'];
  for(let n=2;n<=Math.min(4,acoes||1);n++){const p=SEQ.pen*(n-1);L.push([ORD[n]+' ação da sequência',t-p,`já descontado: +${t} (${nBase} + dono) −${p} da sequência`])}
  L.push(...dadosDoCla(f));
  return L;
}
function bindFicha(f){
  const re=()=>{salvar();rFicha()},B=$('#fichaCorpo');
  const casa=$('#fCasa');
  if(casa)casa.onclick=()=>{
    const m=modal(ramoPick(f));
    for(const b of $$('[data-ramo]',m)){
      b.onclick=()=>{if(f.ramo||!podeIni(f))return;f.ramo=b.dataset.ramo;m.remove();re()};
      b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}};
    }
  };
  if(aba==='pontos'){
    const lb=$('#ptLibera');if(lb)lb.onclick=()=>{f.libera=true;toast('Redistribuição liberada');re()};const pr=$('#ptPronto');if(pr)pr.onclick=()=>{f.libera=false;travar(f);toast('Pontos travados');re()};
    if($('#nvM'))$('#nvM').onclick=()=>{if(f.nivel>1){f.nivel--;ajustaLivres(f);re()}};if($('#nvP'))$('#nvP').onclick=()=>{if(f.nivel<100){f.nivel++;sfx('ok');toast('+'+(CLA(f.cla)?.livre?5:3)+' pontos livres');re()}};
    {const x=$('#fPat');if(x)x.onchange=e=>{f.patente=e.target.value;re()}};{const fm=$('#fMesa');if(fm)fm.onchange=e=>{if(e.target.value)f.mesa=e.target.value;else delete f.mesa;re()}}{const x=$('#fRomp');if(x)x.onchange=e=>{f.romp=Math.max(0,+e.target.value||0);{const s=aplicaXp(f,0,'Rompimento');if(s)toast(`A experiência guardada subiu ${s} nível${s>1?'s':''}`)}re()}};{const x=$('#fAf');if(x)x.onchange=e=>{f.afin=e.target.value;re()}};const fas=$('#fAs');if(fas)fas.onchange=e=>{f.assin=+e.target.value;re()};
    bindDist(B,f,re);
  }
  if(aba==='jutsus'&&ehMestre()){
    ligaJtReq(f,()=>{salvar();rFicha()});
    $('#jAdd').onclick=async()=>{const n=$('#jSel').value;if(!jtLiberado(jtInfo(n),f))return toast('Escolha um jutsu compatível com a ficha.');if(jtReq(n)&&!jtCumpriu(f,n)){if(!await kfConfirma(`${n} tem requisito secreto:\n"${jtReq(n)}"\n\n${f.nome} cumpriu?`,{titulo:'Requisito secreto',ok:'Cumpriu, ensinar'}))return;(f.jutLib=f.jutLib||[]).push(n)}if((f.jutsus||[]).some(j=>nomeJutsu(j.n)===n))return toast('Já está na lista');(f.jutsus=f.jutsus||[]).push({n,m:'Iniciante',a:0,ma:0});sfx('ok');re()};
    $('#jNovo').onclick=()=>{const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">TÉCNICA PRÓPRIA</h2><div class="campos"><div class="campo"><label for="tN">Nome</label><input id="tN"></div><div class="campo"><label for="tR">Rank</label><select id="tR">${Object.keys(RK).map(r=>`<option>${r}</option>`).join('')}</select></div></div><div class="campo"><label for="tE">Efeito</label><textarea id="tE"></textarea></div><div class="campo"><label>Selos de mão <small>(toque na ordem)</small></label><div class="selos pick">${Object.entries(SELO_N).map(([c,n])=>`<button type="button" data-sl="${c}">${c}<small>${n}</small></button>`).join('')}</div><div style="display:flex;gap:8px;align-items:center;margin-top:6px"><output id="tS" style="font:400 24px var(--brush);letter-spacing:.2em;min-height:30px"></output><button type="button" class="bt mini" id="tSx">Limpar</button></div></div><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Adicionar</button><button class="bt" data-fecha>Cancelar</button></div>`);
      let sl='';$$('[data-sl]',m).forEach(b=>b.onclick=()=>{if(sl.length<24){sl+=b.dataset.sl;$('#tS',m).textContent=sl;toca('aba')}});$('#tSx',m).onclick=()=>{sl='';$('#tS',m).textContent=''};
      $('[data-ok]',m).onclick=()=>{const n=$('#tN',m).value.trim();if(!n)return;(f.jutsus=f.jutsus||[]).push({n,r:$('#tR',m).value,e:$('#tE',m).value,s:sl,m:'Iniciante',a:0,ma:0});m.remove();re()}};
    $$('[data-jr]',B).forEach(s=>s.onchange=()=>{f.jutsus[+s.dataset.jr].m=s.value;re()});
    $$('[data-ja]',B).forEach(s=>s.onchange=()=>{f.jutsus[+s.dataset.ja].a=+s.value;re()});
    $$('[data-jm]',B).forEach(s=>s.onchange=()=>{f.jutsus[+s.dataset.jm].ma=+s.value;re()});
    $$('[data-jx]',B).forEach(b=>b.onclick=()=>{f.jutsus.splice(+b.dataset.jx,1);re()});
  }
  if(aba==='perks'&&!EXTRA_ABA.perks){
    $$('[data-pk]',B).forEach(b=>b.onclick=()=>{const n=b.dataset.pk,v=+b.dataset.v;f.perks=f.perks||{};if(v<0&&pl(f,n)<=pisoPerk(f,n))return toast('Travado: peça pro mestre liberar a redistribuição.');f.perks[n]=Math.max(0,Math.min(3,pl(f,n)+v));if(!f.perks[n])delete f.perks[n];sfx(v>0?'ok':'hover');const y=$('#ficha').scrollTop;re();$('#ficha').scrollTop=y});
    $('#pkBusca').oninput=e=>{const q=e.target.value.toLowerCase();$$('[data-pkn]',B).forEach(el=>el.hidden=!!q&&!el.dataset.pkn.includes(q));$$('[data-pkcat]',B).forEach(bl=>bl.hidden=!$$('[data-pkn]:not([hidden])',bl).length)};
  }
  if(EXTRA_ABA[aba])EXTRA_ABA[aba].bind(f,re);
  const tx={fParc:'parc',fAlem:'alem',fInv:'inv',fHist:'hist'};
  for(const id in tx){const el=$('#'+id);if(el)el.oninput=()=>{f[tx[id]]=el.value;clearTimeout(el._t);el._t=setTimeout(salvar,400)}}
}
$('#fMorto').onclick=()=>{const f=fichas.find(x=>x.id===fAtual);if(!f)return;f.morto=!f.morto;salvar();toast(f.morto?'Ninja caído. O clã único fica livre.':'De volta à vida');rFicha()};
$('#fApaga').onclick=()=>{if(!ehMestre())return toast('Só o mestre apaga fichas.');const f=fichas.find(x=>x.id===fAtual);if(!f)return;const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">APAGAR ${esc(f.nome)}?</h2><p style="color:var(--mut)">Não tem como desfazer. Exporte antes se quiser guardar.</p><div style="display:flex;gap:8px"><button class="bt red" data-ok>Apagar</button><button class="bt" data-fecha>Cancelar</button></div>`);$('[data-ok]',m).onclick=()=>{fichas=fichas.filter(x=>x.id!==f.id);salvar();m.remove();ir('fichas')}};
$('#fExp').onclick=()=>{const f=fichas.find(x=>x.id===fAtual);if(!f)return;const t=JSON.stringify(ehMestre()?f:fichaPublica(f));const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">EXPORTAR FICHA</h2><textarea readonly>${esc(t)}</textarea><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-cp>Copiar</button><button class="bt" data-fecha>Fechar</button></div>`);$('[data-cp]',m).onclick=async()=>{try{await navigator.clipboard.writeText(t);toast('Copiado')}catch(e){$('textarea',m).select()}}};

/* ---------- configurações ---------- */
function rConfig(){
  $('#cfSom').checked=!!cfg.som;$('#cfVol').value=cfg.vol;$('#cfMus').checked=!!cfg.mus;$('#cfVMus').value=cfg.vmus;$('#cfIntro').checked=!cfg.semIntro;$('#cfCalmo').checked=!cfg.calmo;
}
$('#cfSom').onchange=e=>{cfg.som=e.target.checked?1:0;salvaCfg();sfx('ok')};
$('#cfVol').oninput=e=>{cfg.vol=+e.target.value;salvaCfg()};
$('#cfTeste').onclick=()=>toca('entra');
$('#cfIntro').onchange=e=>{cfg.semIntro=e.target.checked?0:1;salvaCfg();toca('aba')};
$('#cfCalmo').onchange=e=>{cfg.calmo=e.target.checked?0:1;salvaCfg();aplicaMovimento();toca('aba')};
$('#cfMus').onchange=e=>{cfg.mus=e.target.checked?1:0;salvaCfg();volMus();if(cfg.mus)trilha(atual==='titulo'&&window.faixaTitulo?faixaTitulo():FAIXA[atual])};
$('#cfVMus').oninput=e=>{cfg.vmus=+e.target.value;salvaCfg();volMus()};

/* menu: contador */
$('#mCont').textContent=fichas.length?fichas.length+' ninja(s)':'';
}
