/* ===================== MENU CINEMATOGRÁFICO =====================
   O menu dentro do bondinho do teleférico da Folha. Não cria botão nenhum: pega o título que já existe (v5 + t6)
   e deita cada pedaço no lugar certo da cena, com a mesma câmera do desenho (ferramentas/menu/cena.py).
   O fundo de sempre (.tArte: Wind, Kyuubi, arte da Kurama) continua tocando, agora do lado de fora da janela.
   Liga: menuCenaAplica(). Volta pro menu antigo: cfg.menuCena=0;salvaCfg();menuCenaAplica(). */
const MC_CAM={
  /* w,h: quadro do desenho. ax,hor: centro da câmera e linha do horizonte. x,y,z em cm. yaw em graus. */
  pc:{w:2400,h:1350,f:1410,ax:1200,hor:640,x:0,y:100,z:292,yaw:40,img:'assets/menu/bondinho.webp'},
  cel:{w:1100,h:1900,f:1180,ax:520,hor:800,x:0,y:128,z:300,yaw:27,img:'assets/menu/bondinho-cel.webp'}
};
/* onde cada pedaço do menu encosta: x,y = canto de cima à esquerda; z = distância da parede; w,h em cm */
const MC_PLANOS={
  pc:{'.logo':{x:57,y:167,z:1,w:98,h:30},'.menu':{x:53,y:95,z:15.2,w:232,h:27},'.t5Sec':{x:54,y:66,z:15.2,w:140,h:14},'.menuBusca':{x:196,y:66,z:15.2,w:60,h:14},
    '.slogan':{x:58,y:37,z:54,w:190,h:12},'.menuTeclas':{x:58,y:22,z:54,w:190,h:9},'.mSub':{x:48,y:41,z:54,w:236,h:25},'.t5Ninja':{x:285,y:99,z:42,w:43,h:52},'.t6Quadro':{x:318,y:192,z:3,w:62,h:88}},
  cel:{'.logo':{x:27,y:253,z:12,w:168,h:40},'.menu':{x:29,y:125,z:15.2,w:142,h:88},'.mSub':{x:26,y:232,z:20,w:146,h:102},'.t5Sec':{x:24,y:32,z:53,w:140,h:24},
    '.t5Ninja':{x:18,y:33,z:128,w:92,h:19},'.menuBusca':{x:19,y:12,z:128,w:56,h:13}}
};
/* tela baixa (celular deitado): as plaquinhas não cabem na saia do banco, então descem do alto da janela */
const MC_BAIXO={'.mSub':{x:54,y:176,z:20,w:236,h:72}};
/* a janela no mundo (batente direito, peitoril e topo) e o tamanho da "tela" de fora, em px */
const MC_VISTA={pc:{x:300,y0:98,y1:205,lw:1040,lh:570},cel:{x:150,y0:128,y1:238,lw:620,lh:600}};
const mc={on:false,modo:'',k:1,ox:0,oy:0,nos:[]};

/* ---------- conta da perspectiva ---------- */
const mcMul=(a,b)=>[0,1,2].flatMap(i=>[0,1,2].map(j=>a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]));
const mcInv=m=>{const [a,b,c,d,e,f,g,h,i]=m,A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,D=a*A+b*B+c*C;return [A,c*h-b*i,b*f-c*e,B,a*i-c*g,c*d-a*f,C,b*g-a*h,a*e-b*d].map(v=>v/D)};
const mcCss=m=>{const n=m.map(v=>v/m[8]),q=v=>+v.toFixed(8);return `matrix3d(${[n[0],n[3],0,n[6],n[1],n[4],0,n[7],0,0,1,0,n[2],n[5],0,1].map(q).join()})`};
/* ponto do mundo -> pixel do desenho; d = distância até a câmera */
function mcPonto(c,x,y,z){const t=c.yaw*Math.PI/180,co=Math.cos(t),si=Math.sin(t),X=x-c.x,Z=z-c.z,d=X*si-Z*co;return {x:c.ax+c.f*(X*co+Z*si)/d,y:c.hor-c.f*(y-c.y)/d,e:c.f/d}}
/* plano de pé, paralelo à parede: devolve a matriz e quantos px reais ele tem de largura */
function mcPlano(c,p){
  const t=c.yaw*Math.PI/180,co=Math.cos(t),si=Math.sin(t),meio=mcPonto(c,p.x+p.w*.42,p.y,p.z),s=1/(mc.k*meio.e),X=p.x-c.x,Z=p.z-c.z,d0=X*si-Z*co,r0=X*co+Z*si,y0=p.y-c.y,{k,ox,oy}=mc;
  const W=[s*si,0,d0],U=[c.ax*W[0]+c.f*s*co,0,c.ax*d0+c.f*r0],V=[c.hor*W[0],c.f*s,c.hor*d0-c.f*y0];
  return {m:[k*U[0]+ox*W[0],0,k*U[2]+ox*W[2],k*V[0]+oy*W[0],k*V[1],k*V[2]+oy*W[2],...W],w:p.w/s,h:p.h/s};
}
/* retângulo w×h -> quatro cantos quaisquer da tela */
function mcQuad(w,h,[a,b,c,d]){
  const dx1=b[0]-c[0],dx2=d[0]-c[0],sx=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],sy=a[1]-b[1]+c[1]-d[1],D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,i=(dx1*sy-sx*dy1)/D;
  return mcMul([b[0]-a[0]+g*b[0],d[0]-a[0]+i*d[0],a[0],b[1]-a[1]+g*b[1],d[1]-a[1]+i*d[1],a[1],g,i,1],[1/w,0,0,0,1/h,0,0,0,1]);
}

/* ---------- enquadramento ---------- */
function mcEnquadra(){
  const T=$('#titulo');if(!T||!mc.on)return;
  const W=innerWidth,H=innerHeight,modo=W/H<.9?'cel':'pc',c=MC_CAM[modo],troca=modo!==mc.modo;mc.modo=modo;
  if(modo==='pc'){let k=Math.min(W/1720,H/968);if(H<600)k=Math.max(k,W/1720);k=Math.max(k,W/c.w,H/c.h);const vw=W/k,vh=H/k;mc.k=k;
    mc.ox=-k*Math.min(c.w-vw,Math.max(0,340-(vw-1720)*.4));mc.oy=-k*Math.min(c.h-vh,Math.max(0,238-(vh-968)*(vh<968?-.12:.5)))}
  else{const k=Math.max(W/1080,H/1880,Math.min(W/810,H/1590)),vw=W/k,vh=H/k;mc.k=k;mc.ox=-k*Math.max(0,Math.min(30,c.w-vw));mc.oy=-k*Math.max(0,Math.min(c.h-vh,150-(vh-1590)*.36))}
  T.classList.toggle('mcPc',modo==='pc');T.classList.toggle('mcCel',modo==='cel');const rasa=modo==='pc'&&H<600;T.classList.toggle('mcBaixo',rasa);
  const {k,ox,oy}=mc;for(const e of T.querySelectorAll('.mcEsp')){e.style.width=c.w+'px';e.style.height=c.h+'px';e.style.transform=`translate(${ox}px,${oy}px) scale(${k})`}
  /* peças do menu nos planos */
  let menu=null;
  for(const s of ['.logo','.menu','.mSub','.t5Sec','.menuBusca','.slogan','.menuTeclas','.t5Ninja','.t6Quadro']){
    const e=$(s,T),p=rasa&&MC_BAIXO[s]||MC_PLANOS[modo][s];if(!e)continue;
    if(!p){e.style.removeProperty('transform');continue}
    const q=mcPlano(c,p);if(s==='.menu')menu=q;
    e.style.setProperty('--mw',q.w.toFixed(1)+'px');e.style.setProperty('--mh',q.h.toFixed(1)+'px');
    e.style.transform=mcCss(s==='.mSub'?mcMul(mcInv(menu.m),q.m):q.m);
  }
  /* o fundo de sempre, na tela de fora da janela */
  const v=MC_VISTA[modo],x0=-ox/k-24,px=(x,y)=>[x*k+ox,y*k+oy],A=mcPonto(c,v.x,v.y1,0),B=mcPonto(c,v.x,v.y0,0),x1=A.x+30,A2=mcPonto(c,v.x-60,v.y1,0),B2=mcPonto(c,v.x-60,v.y0,0),
    li=(P,Q,x)=>P.y+(Q.y-P.y)*(x-P.x)/(Q.x-P.x),alto=x=>Math.max(li(A,A2,x)-16,-oy/k-40),baixo=x=>li(B,B2,x)+16;
  const m=mcQuad(v.lw,v.lh,[px(x0,alto(x0)),px(x1,alto(x1)),px(x1,baixo(x1)),px(x0,baixo(x0))]);
  for(const e of [$('.tArte',T),$('.mcFora',T)]){e.style.width=v.lw+'px';e.style.height=v.lh+'px';e.style.transform=mcCss(m)}
  if(troca)mcPovoa(modo,c);
}
/* ---------- o que mora no bondinho ---------- */
function mcPovoa(modo,c){
  const T=$('#titulo'),V=$('.mcVivo',T),pc=modo==='pc';
  const sala=$('.mcSala',T);sala.onerror=()=>{if(sala.getAttribute('src'))menuCenaDesmonta()};
  if(sala.getAttribute('src')!==c.img)sala.src=c.img;
  const peca=(cls,x,y,z,alt,razao,extra='')=>{const p=mcPonto(c,x,y,z),h=alt*p.e,w=h*razao;return `<i class="${cls}" style="left:${(p.x-w/2).toFixed(1)}px;top:${p.y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;${extra}"></i>`};
  let h='';
  const fila=pc?[[190,214,96],[232,214,96],[276,214,96],[322,214,96],[370,214,96],[422,214,96],[478,214,96],[540,214,96]]:[[96,270,96],[132,270,96],[170,270,96],[210,270,96],[254,270,96]];
  fila.forEach(([x,y,z],i)=>{h+=peca('mcSelo',x,y,z,pc?34:40,.3,`--i:${i}`)});
  h+=pc?peca('mcLant',352,222,40,46,.485):peca('mcLant',176,280,60,58,.485);
  const [nx,nz,na]=pc?[268,140,150]:[171,86,150],p=mcPonto(c,nx,na,nz),nh=na*p.e,nw=nh*320/770;
  h+=`<div class="mcNinja" style="left:${(p.x-nw/2).toFixed(1)}px;top:${p.y.toFixed(1)}px;width:${nw.toFixed(1)}px;height:${nh.toFixed(1)}px"><i class="mcChao"></i><i class="mcPonta a"></i><i class="mcPonta b"></i><i class="mcCorpo"></i></div>`;
  V.innerHTML=h;
  /* poeira e folhas só onde a luz passa. Posição fixa por índice: a cena parada também fica composta */
  const D=$('.mcPo',T),n=pc?16:11,f=(i,a)=>{const v=Math.sin(i*a+3.7)*4375.85;return v-Math.floor(v)};
  D.innerHTML=Array.from({length:n},(_,i)=>{const folha=i%4===3;return `<i class="${folha?'fo':'po'}" style="left:${(pc?30+f(i,12.9)*62:18+f(i,12.9)*74).toFixed(1)}%;top:${(pc?24+f(i,78.2)*62:30+f(i,78.2)*52).toFixed(1)}%;--e:${(.6+f(i,37.7)*.9).toFixed(2)};--d:${(-f(i,51.3)*14).toFixed(1)}s;--t:${(9+f(i,91.1)*8).toFixed(1)}s"></i>`}).join('');
}

/* ---------- setas: anda pra onde o olho vai, porque o menu agora é uma fila ---------- */
function mcTecla(e){
  const T=$('#titulo');if(!mc.on||!T||T.hidden||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('.modal,.cena-play,.mxCena'))return;
  const a=document.activeElement,dentro=T.contains(a),sub=$('.menuExtra',T);
  if(e.key==='Escape'&&sub?.open){e.preventDefault();e.stopPropagation();sub.open=false;$('summary',sub).focus();return}
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d||a&&a!==document.body&&!dentro)return;
  const L=[...T.querySelectorAll('.t5Sino,.mItem,.menuBusca,.t5Ninja')].filter(b=>b.getClientRects().length&&!b.closest('.menuExtra:not([open]) .mSub'));if(!L.length)return;
  e.preventDefault();e.stopPropagation();
  const foca=b=>b.focus({preventScroll:true});if(!L.includes(a))return foca($('.menu .mItem',T)||L[0]);
  const c=b=>{const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r]},[x,y,ra]=c(a),gr=b=>b.closest('.mSub')?'sub':b.closest('.menu')?'menu':b.closest('.t5Sec,.menuBusca')?'sec':'solto',ga=gr(a);
  /* primeiro dentro da mesma fileira; só depois sai dela */
  const acha=F=>{let m=null,mv=1e9;for(const b of F){if(b===a)continue;const [u,v,r]=c(b),dx=u-x,dy=v-y,av=dx*d[0]+dy*d[1];if(av<8)continue;
    const fora=d[0]?Math.max(0,Math.max(r.top,ra.top)-Math.min(r.bottom,ra.bottom)):Math.max(0,Math.max(r.left,ra.left)-Math.min(r.right,ra.right)),n=av+fora*4+(d[0]?Math.abs(dy)*2:Math.abs(dx)*.6);if(n<mv){mv=n;m=b}}return m};
  const m=acha(L.filter(b=>gr(b)===ga&&(ga!=='sub'||!d[1]||Math.abs(c(b)[0]-x)<ra.width*.6)))||acha(L.filter(b=>gr(b)!==ga));
  /* fim da fila: segue pro próximo (ou volta), nunca trava */
  foca(m||L[(L.indexOf(a)+(d[0]+d[1])+L.length)%L.length]);
}
/* o mouse mexe a cabeça um tiquinho: fora vai menos, a coluna da frente vai mais */
let mcRaf=0;
function mcOlha(e){if(e.pointerType!=='mouse'||!comEfeitos()||mcRaf||!mc.on)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
  mcRaf=requestAnimationFrame(()=>{mcRaf=0;const T=$('#titulo');if(!T||T.hidden)return;$('.mcFora',T).style.translate=`${(x*12).toFixed(1)}px ${(y*6).toFixed(1)}px`;$('.mcFrente',T).style.translate=`${(x*-26).toFixed(1)}px ${(y*-8).toFixed(1)}px`})}

/* ---------- monta e desmonta ---------- */
function menuCenaMonta(){
  const T=$('#titulo');if(!T||mc.on||!T.classList.contains('v5'))return;
  const no=(cls,html='')=>{const d=document.createElement('div');d.className=cls;d.setAttribute('aria-hidden','true');d.innerHTML=html;mc.nos.push(d);return d};
  const fora=no('mcFora','<i class="mcCabo"></i><i class="mcLonge"></i><i class="mcPoste"></i><i class="mcPerto"></i>'),
    sala=no('mcEsp mcDentro','<img class="mcSala" alt="" decoding="async" draggable="false"><i class="mcFacho"></i><div class="mcVivo"></div>'),frente=no('mcFrente','<i class="mcEsteio"></i>'),po=no('mcPo');
  const molde=$('.tMolde',T);molde.before(fora,sala);molde.after(frente,po);
  const dica=$('.menuTeclas',T);if(dica){mc.dica=dica.textContent;dica.textContent='← → ↑ ↓ navegar · Enter entrar'}
  mc.on=true;mc.modo='';T.classList.add('mc');
  const img=$('.mcSala',T);img.onload=()=>T.classList.add('mcPronto');
  mcEnquadra();addEventListener('resize',mcEnquadra);T.addEventListener('pointermove',mcOlha);document.addEventListener('keydown',mcTecla,true);
}
function menuCenaDesmonta(){
  const T=$('#titulo');if(!T||!mc.on)return;mc.on=false;
  removeEventListener('resize',mcEnquadra);T.removeEventListener('pointermove',mcOlha);document.removeEventListener('keydown',mcTecla,true);
  {const d=$('.menuTeclas',T);if(d&&mc.dica)d.textContent=mc.dica}
  mc.nos.splice(0).forEach(n=>n.remove());T.classList.remove('mc','mcPc','mcCel','mcBaixo','mcPronto');
  for(const s of ['.logo','.menu','.mSub','.t5Sec','.menuBusca','.slogan','.menuTeclas','.t5Ninja','.t6Quadro','.tArte']){const e=$(s,T);if(e)for(const p of ['transform','width','height','--mw','--mh'])e.style.removeProperty(p)}
}
/* campo ausente = ligado. 0 = menu antigo */
function menuCenaAplica(){(cfg.menuCena??1)?menuCenaMonta():menuCenaDesmonta()}

/* a cena só entra quando o título abre: não pesa a primeira carga */
window.menuCenaLiga=menuCenaAplica;
/* a escolha do menu fica em Configurações > Layout das abas (layouts.js) */
if(typeof atual!=='undefined'&&atual==='titulo')menuCenaAplica();
