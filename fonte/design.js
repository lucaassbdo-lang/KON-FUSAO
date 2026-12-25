/* Design: modo leitura (Jornal e Diário), cartaz vertical da ficha, tela de "subiu de nível" e tema da vila. */

/* ---------- modo leitura: coluna única no papel, letra maior, Esc fecha ---------- */
function abreLeitura({sup='',titulo='',blocos=[]}){
  document.getElementById('leitura')?.remove();
  const el=document.createElement('div');el.id='leitura';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',titulo||'Modo leitura');
  const par=t=>esc(t||'').split(/\n\n+/).map(p=>`<p>${p.replace(/\n/g,'<br>')}</p>`).join('');
  el.innerHTML=`<div class="ltBarra"><button type="button" class="bt mini" data-lt="menor" aria-label="Letra menor">A−</button><button type="button" class="bt mini" data-lt="maior" aria-label="Letra maior">A+</button><button type="button" class="bt mini" data-lt="fecha">Fechar (Esc)</button></div>
    <article class="ltPapel">${sup?`<small class="ltSup">${esc(sup)}</small>`:''}<h1>${esc(titulo)}</h1>
    ${blocos.map(b=>`<section>${b.tit?`<h2>${esc(b.tit)}</h2>`:''}${b.sub?`<p class="ltSub">${esc(b.sub)}</p>`:''}${(b.imgs||(b.img?[b.img]:[])).map(u=>`<figure><img src="${esc(u)}" alt="${esc(b.leg||'')}">${b.leg?`<figcaption>${esc(b.leg)}</figcaption>`:''}</figure>`).join('')}${par(b.txt)}</section>`).join('<hr>')||'<p>Nada pra ler ainda.</p>'}
    <footer>${esc(sup)}</footer></article>`;
  document.body.append(el);
  let tam=Number(cfg.ltTam)||20;const aplica=()=>el.style.setProperty('--ltTam',tam+'px');aplica();
  const fecha=()=>{el.remove();document.removeEventListener('keydown',tecla,true)};
  const tecla=e=>{if(e.key==='Escape'){e.stopPropagation();fecha()}};
  document.addEventListener('keydown',tecla,true);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-lt]');if(!b)return;const a=b.dataset.lt;
    if(a==='fecha')return fecha();tam=Math.max(16,Math.min(28,tam+(a==='maior'?2:-2)));cfg.ltTam=tam;salvaCfg();aplica()});
  el.querySelector('[data-lt="fecha"]').focus();
}
/* Jornal: botão no cabeçalho */
{const rJ=rJornal;rJornal=function(){rJ.apply(this,arguments);
  const cab=document.querySelector('.j7Ferr');if(!cab||cab.querySelector('#jrLer'))return;
  const eds=(JORNAL.edicoes||[]).filter(e=>ehMestre()||jorSaiu(e)),ed=eds.find(e=>e.id===jorEd)||eds[0];if(!ed)return;
  const b=document.createElement('button');b.type='button';b.className='bt mini jrLer';b.id='jrLer';b.textContent='Modo leitura';
  b.onclick=()=>abreLeitura({sup:`A Folha · edição nº ${ed.num} · ${ed.data||''}`,titulo:'A FOLHA',blocos:(ed.materias||[]).slice().sort((a,c)=>(c.dest?1:0)-(a.dest?1:0)).map(m=>({tit:m.tit,sub:[m.sec==='boato'?'Boato, não confirmado.':'',m.sub].filter(Boolean).join(' '),img:m.img,leg:m.leg,txt:m.txt+(m.autor?'\n\n'+m.autor:'')}))});
  cab.append(b)}}
/* Diário: botão em cima da lista */
{const dH=EXTRA_ABA.diario.html,dB=EXTRA_ABA.diario.bind;
  EXTRA_ABA.diario.html=(f,k)=>dH(f,k).replace('<h2>Diário de sessões</h2>','<div class="diTopo"><h2>Diário de sessões</h2><button type="button" class="bt mini" id="diLer">Modo leitura</button></div>');
  EXTRA_ABA.diario.bind=(f,re)=>{dB(f,re);const b=$('#diLer');if(b)b.onclick=()=>abreLeitura({sup:'Diário de '+f.nome,titulo:f.nome,blocos:(f.diario||[]).slice().sort((a,c)=>a.em-c.em).map(x=>({tit:x.titulo||'Sem título',sub:new Date(x.em).toLocaleDateString('pt-BR'),imgs:diImgs(x),txt:x.texto}))})};}

/* ---------- cartaz vertical (1080×1920) nas cores da paleta ---------- */
async function cartazFicha(f,cv){
  const x=cv.getContext('2d'),W=cv.width,H=cv.height,k=calc(f),e=est(f),cs=getComputedStyle(document.documentElement);
  const v=n=>cs.getPropertyValue(n).trim()||'#000';
  const fundo=v('--sumi'),selo=e.cor||v('--selo'),sinal=v('--sinal'),papel=v('--washi'),mut=v('--mutd');
  const c=CLA(f.cla)||{n:'?'},cl=CLSF(f.cls)||{n:'?'},vp=vilaInfoF(f.vila),tier=tierDe(f.nivel||1)[2];
  x.fillStyle=fundo;x.fillRect(0,0,W,H);
  const ret=await carregaImg(f.ret);
  if(ret){cobre(x,ret,0,0,W,1180)}else{x.save();x.globalAlpha=.1;txt(x,e.kanji||'忍',90,760,'400 560px "Yuji Syuku",serif',papel,'left');x.restore()}
  let g=x.createLinearGradient(0,620,0,1200);g.addColorStop(0,fundo+'00');g.addColorStop(1,fundo);x.fillStyle=g;x.fillRect(0,600,W,620);
  g=x.createLinearGradient(0,0,0,260);g.addColorStop(0,fundo+'cc');g.addColorStop(1,fundo+'00');x.fillStyle=g;x.fillRect(0,0,W,260);
  x.fillStyle=selo;x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,22);x.lineTo(0,62);x.fill();
  txt(x,'REGISTRO NINJA',64,140,'400 40px "Anton",Impact',papel);txt(x,(f.vila||'').toUpperCase(),W-64,140,'700 34px "Rajdhani",sans-serif',papel,'right');
  if(vp?.vk){x.save();x.globalAlpha=.16;txt(x,vp.vk,W-40,1150,'400 420px "Yuji Syuku",serif',selo,'right');x.restore()}
  /* nível em hexágono */
  const hx=W-150,hy=1000,hr=96;x.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;x[i?'lineTo':'moveTo'](hx+Math.cos(a)*hr,hy+Math.sin(a)*hr)}x.closePath();x.fillStyle=selo;x.fill();
  txt(x,'NÍVEL',hx,hy-40,'700 22px "Rajdhani",sans-serif',fundo,'center');txt(x,String(f.nivel||1),hx,hy+42,'400 70px "Anton",Impact',fundo,'center');
  const nome=(f.nome||'?').toUpperCase();txt(x,nome,64,1250,cabe(x,nome,W-128,'400 150px "Anton",Impact'),papel);
  txt(x,`${c.n} · ${cl.n}`,64,1318,'700 46px "Rajdhani",sans-serif',selo);
  txt(x,[...new Set([f.patente||tier,tier])].join(' · ')+(f.time?' · '+f.time:''),64,1374,'600 38px "Rajdhani",sans-serif',mut);
  /* barras de atributo */
  const mx=Math.max(50,...ATR.map(a=>k.a[a.k]||0));
  ATR.forEach((a,i)=>{const Y=1420+i*48;txt(x,a.n.toUpperCase(),64,Y+30,'700 28px "Rajdhani",sans-serif',papel);
    x.fillStyle=papel+'22';x.fillRect(330,Y+8,560,24);x.fillStyle=i%2?sinal:selo;x.fillRect(330,Y+8,Math.max(8,560*(k.a[a.k]||0)/mx),24);
    txt(x,String(k.a[a.k]||0),W-64,Y+32,'400 40px "Anton",Impact',papel,'right')});
  const rep=typeof repNivel==='function'?repNivel(f)[1]:'';
  txt(x,`VIDA ${fmt(k.vida)}   ·   CHAKRA ${fmt(k.ck)}${rep?'   ·   '+rep.toUpperCase():''}`,W/2,H-110,'700 32px "Rajdhani",sans-serif',papel,'center');
  x.fillStyle=selo;x.fillRect(64,H-78,W-128,4);
  txt(x,'KON//FUSÃO',64,H-30,'400 32px "Anton",Impact',mut);txt(x,new Date().toLocaleDateString('pt-BR'),W-64,H-30,'600 28px "Rajdhani",sans-serif',mut,'right');
}
{const cH=EXTRA_ABA.cartao.html,cB=EXTRA_ABA.cartao.bind;
  EXTRA_ABA.cartao.html=(f,k)=>cH(f,k).replace(/<\/div>$/,`<section class="bloco czSec"><h2>Cartaz pro grupo</h2><p>Formato de story (1080×1920), nas cores da paleta que você está usando.</p><canvas id="cvCartaz" width="1080" height="1920" class="cdPrev czPrev"></canvas><button class="bt pri" id="czBaixa">Baixar cartaz</button></section></div>`);
  EXTRA_ABA.cartao.bind=(f,re)=>{cB(f,re);const cv=$('#cvCartaz');if(!cv)return;
    const pronto=Promise.all(['400 92px Anton','400 60px "Yuji Syuku"','700 40px Rajdhani'].map(q=>document.fonts?.load(q).catch(()=>0))).then(()=>cv.isConnected&&cartazFicha(f,cv));
    $('#czBaixa').onclick=async()=>{await pronto;baixaCanvas(cv,`cartaz-${slug(f.nome)}.png`)}};}

/* ---------- subiu de nível: carimbo na tela quando o nível que este aparelho viu sobe ---------- */
const NV_VISTO=pega('konfusao.nvVisto',{});
function checaNivel(f){
  if(!f||!f.id||!f.nivel)return;const antes=NV_VISTO[f.id];NV_VISTO[f.id]=f.nivel;
  try{localStorage.setItem('konfusao.nvVisto',JSON.stringify(NV_VISTO))}catch(e){}
  if(antes==null||f.nivel<=antes)return;
  const eu=EU();if(!ehMestre()&&!(eu&&f.dono===eu.id))return;
  mostraNivel(f,antes);
}
function mostraNivel(f,antes){
  document.getElementById('nvSobe')?.remove();
  const t0=tierDe(antes)[2],t1=tierDe(f.nivel)[2],e=est(f),ganhos=(f.ganhos||[]).filter(g=>g.tipo==='nivel').slice(-1)[0];
  const el=document.createElement('div');el.id='nvSobe';el.setAttribute('role','status');
  el.innerHTML=`<div class="nvCaixa" style="--nvCor:${esc(e.cor||'var(--selo)')}"><span class="nvKj" aria-hidden="true">昇</span>
    <small>${esc(f.nome)}</small><div class="nvCarimbo"><b>${f.nivel}</b><span>NÍVEL</span></div>
    <p class="nvDe">${antes} → ${f.nivel}${f.nivel-antes>1?` · +${f.nivel-antes} níveis`:''}</p>
    ${t1!==t0?`<p class="nvTier">Agora no patamar <b>${esc(t1)}</b></p>`:''}
    <p class="nvTx">Pontos novos pra distribuir na aba Pontos.${ganhos?.motivo?` <i>${esc(ganhos.motivo)}</i>`:''}</p>
    <button type="button" class="bt pri" id="nvOk">Bora</button></div>`;
  document.body.append(el);sfx('gongo');
  if(typeof comEfeitos==='function'&&comEfeitos())el.classList.add('anima');
  const fecha=()=>el.remove();$('#nvOk',el).onclick=fecha;el.onclick=e=>{if(e.target===el)fecha()};setTimeout(()=>$('#nvOk',el)?.focus(),50);
}

/* ---------- tema da vila: paleta 'vila' segue a vila da ficha aberta (ou a sua) ---------- */
function marcaVila(){
  let m=document.getElementById('vilaMarca');
  if(cfg.pal&&cfg.pal!=='vila'){m?.remove();return}
  const vp=vilaInfoF(vilaDoTema());if(!vp){m?.remove();return}
  if(!m){m=document.createElement('div');m.id='vilaMarca';m.setAttribute('aria-hidden','true');document.body.prepend(m)}
  m.textContent=vp.vk;
}
{const rF=rFicha;rFicha=function(){const r=rF.apply(this,arguments);const f=fichas.find(x=>x.id===fAtual);if(f){checaNivel(f);if(!cfg.pal||cfg.pal==='vila'){temaMesa();marcaVila()}}return r}}
setTimeout(()=>{marcaVila();const eu=EU();fichas.filter(f=>eu&&f.dono===eu.id).forEach(checaNivel)},1200);
window.__VR={ver:x=>verArq(x),imprev:x=>sorteiaImprevisto(x),nivel:(f,a)=>mostraNivel(f,a),lesoesDoFim};
