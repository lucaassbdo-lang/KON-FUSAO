/* Base mínima do protótipo: o que o site já dá pro título (cfg, som, ciclo do fundo, pétalas, ações). Nada disso vai pra integração. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cfg=(()=>{try{return JSON.parse(localStorage.getItem('konfusao.prototipoMenu'))||{}}catch(e){return {}}})();const salvaCfg=()=>{try{localStorage.setItem('konfusao.prototipoMenu',JSON.stringify(cfg))}catch(e){}};
const midia=matchMedia('(prefers-reduced-motion: reduce)');const comEfeitos=()=>!cfg.calmo&&!midia.matches;
const Q=new URLSearchParams(location.search);for(const k of ['calmo','menuCena','som'])if(Q.has(k))cfg[k]=+Q.get(k);
let AC=null;function som(a){if(!cfg.som)return;const x=new Audio('assets/sfx-'+a+'.mp3');x.volume=.5;x.play().catch(()=>{})}
let av=0;function diz(t){const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(av);av=setTimeout(()=>a.classList.remove('on'),1800)}
function pronto(){
  document.body.insertAdjacentHTML('beforeend','<div id="aviso" role="status"></div><details id="prova"><summary>Testar</summary><div></div></details>');
  const T=$('#titulo'),A=$('.tArte',T),W=$('#tWind'),V=$('#tVid');document.documentElement.classList.toggle('calmo',!comEfeitos());
  /* ciclo igual ao do site: Wind, Kyuubi, arte da Kurama, Wind */
  let fase='',tm=0;const poe=f=>{fase=f;clearTimeout(tm);A.classList.toggle('wind',f==='wind');A.classList.toggle('filmeK',f==='filme');A.classList.toggle('vid',f!=='arte');A.classList.toggle('arte',f==='arte');W.pause();V.pause();if(!comEfeitos())return;
    if(f==='wind'){if(!W.getAttribute('src'))W.src='assets/wind.mp4';W.currentTime=0;W.play().catch(()=>poe('arte'))}else if(f==='filme'){V.src=!T.classList.contains('mc')&&innerWidth/innerHeight<.9?'assets/hist-v.mp4':'assets/hist-h.mp4';V.play().catch(()=>poe('arte'))}else tm=setTimeout(()=>poe('wind'),26000)};
  W.onended=()=>poe('filme');V.onended=()=>poe('arte');
  const cena=()=>{menuCenaAplica();poe(Q.get('fase')||'wind')};
  /* pétalas do site */
  const cv=$('#ceu'),cx=cv.getContext('2d');let P=[];const mede=()=>{cv.width=innerWidth;cv.height=innerHeight};mede();addEventListener('resize',mede);
  const nova=y=>({x:Math.random()*innerWidth,y:y??-20,s:Math.random()*.8+.4,vy:Math.random()*.6+.35,vx:Math.random()*.6-.1,r:Math.random()*6,c:['#ff6a13','#d7263d','#ffb072','#8a3b16'][Math.random()*4|0]});for(let i=0;i<50;i++)P.push(nova(Math.random()*innerHeight));
  (function anda(){cx.clearRect(0,0,cv.width,cv.height);if(comEfeitos())for(const p of P){p.y+=p.vy*p.s*1.4;p.x+=p.vx*p.s;p.r+=.02;if(p.y>innerHeight+20)Object.assign(p,nova());cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.globalAlpha=.75;cx.beginPath();cx.ellipse(0,0,7*p.s,3*p.s,0,0,6.28);cx.fill();cx.restore()}requestAnimationFrame(anda)})();
  const hora=()=>$('#tHora').textContent=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});hora();setInterval(hora,20000);
  /* ações: no site são as de verdade. Aqui só dizem o que abririam */
  T.addEventListener('click',e=>{const b=e.target.closest('[data-ir],[data-loja],[data-cofre],[data-menu-busca],.t5Sino,.t5Ninja');if(!b)return;som('menu');window.__ult=b.dataset.ir||(b.matches('[data-loja]')?'loja':b.dataset.cofre?'cofre':b.matches('.t5Sino')?'avisos':b.matches('.t5Ninja')?'ficha':'busca');diz('Aqui abre: '+({fichas:'Continuar',novo:'Novo ninja',arena:'Arena',mapa:'Mapa',loja:'Loja',jornal:'Jornal',rede:'Rede ninja',compendio:'Guia Shinobi',cronica:'Crônica',cofre:'Cofre',conta:'Conta',config:'Configurações',avisos:'Quadro de avisos',ficha:'Ficha do último ninja',busca:'Buscar na mesa'}[__ult]||__ult))});
  document.addEventListener('pointerover',e=>{if(e.target.closest('.mItem')&&e.pointerType==='mouse')som('aba')});
  /* destaque na pintura da parede, como o site faz */
  const q=$('#t6Quadro'),D={fichas:['続','academia'],novo:['新','academia'],mapa:['図','mapa-mundo2'],jornal:['報','vila'],rede:['話','vila-kumo'],compendio:['書','hagoromo'],cronica:['録','titulo']};
  const mostra=e=>{const b=e.target.closest('.mItem'),d=b&&(b.matches('summary')?['巻','vila']:D[b.dataset.ir]);q.classList.toggle('on',!!d);if(d){$('.t6Arte',q).style.backgroundImage=`url(assets/${d[1]}.webp)`;$('i',q).textContent=d[0]}};
  $('.menu',T).addEventListener('pointerover',mostra);$('.menu',T).addEventListener('focusin',mostra);$('.menu',T).addEventListener('pointerleave',()=>q.classList.remove('on'));
  /* bancada de teste */
  const liga={'Cena do bondinho':[()=>(cfg.menuCena??1),()=>{cfg.menuCena=(cfg.menuCena??1)?0:1;cena()}],'Modo calmo':[()=>cfg.calmo,()=>{cfg.calmo=cfg.calmo?0:1;document.documentElement.classList.toggle('calmo',!comEfeitos());poe('wind');if(!comEfeitos())A.classList.remove('wind','vid')}],'Som':[()=>cfg.som,()=>cfg.som=cfg.som?0:1],
    'Arena aberta':[()=>!$('.menu>[data-ir=arena]').hidden,()=>{const a=$('.menu>[data-ir=arena]');a.hidden=!a.hidden}],'Visão do mestre (Cofre)':[()=>!$('[data-cofre]',T).hidden,()=>{const a=$('[data-cofre]',T);a.hidden=!a.hidden}],
    'Nomes compridos':[()=>T.dataset.longo,()=>{const l=T.dataset.longo=T.dataset.longo?'':'1';$('#mConta').textContent=l?'Maximiliano_do_Vale':'visitante';$('#mCont').textContent=l?'128 ninja(s)':'4 ninja(s)';$('.t5Cap b')&&($('.t5Cap b').textContent=l?'Hatsuharu Kurogane Yamanaka':'Shiro')}],
    'Próximo fundo':[()=>0,()=>poe({wind:'filme',filme:'arte',arte:'wind'}[fase])]};
  const cx2=$('#prova div');const des=()=>{cx2.innerHTML='';for(const [n,[v,f]] of Object.entries(liga)){const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-pressed',!!v());b.onclick=()=>{f();salvaCfg();des()};cx2.append(b)}};des();window.__liga=liga;
  /* sem ficha salva no protótipo: monta a foto igual à do site */
  const n=$('#t5Ninja');if(n&&!$('.t5Cap',n))n.innerHTML='<span class="t5Fig"><img src="assets/silhueta.webp" alt=""></span><i class="t5Vk" aria-hidden="true">木</i><span class="t5Cap"><small>Último ninja</small><b>Shiro</b><span>Sem clã · Nv 14</span><em>Abrir ficha →</em></span>';n.hidden=false;$('#mCont').textContent='4 ninja(s)';
  if(!comEfeitos()){A.classList.remove('wind','vid')}
  cena();if(!comEfeitos())A.classList.remove('wind','vid');
}
