/* ===== VENDEDOR ANIMADO =====
   Corpo, cabeça (11 giros), olhos, barba e braço do cachimbo (12 passos) são desenhos separados, juntados a cada quadro num canvas.
   As posições vêm em fração da cena (ferramentas/loja-arte/dono.py). Sem movimento ligado, fica só o desenho parado. */
const L2_D={"corpo":[0.18854,0.4213,0.25052,0.33611,385,290,1],"cab":[0.16979,0.15648,0.29063,0.32963,446,285,4],"olhos":[0.25833,0.31389,0.11354,0.04352,174,38,11],"barba":[0.26302,0.43148,0.10312,0.1537,158,133,11],"bd":[0.28437,0.31111,0.15208,0.42685,234,369,6],"eixos":{"cab":[0.315,0.42855],"bd":[0.40359,0.54506]},"cach":[[0.35888,0.52058],[0.3534,0.49766],[0.34798,0.47524],[0.34263,0.45347],[0.33736,0.43252],[0.33218,0.41251],[0.32711,0.39359],[0.32215,0.37587],[0.31733,0.35946],[0.31264,0.34446],[0.30809,0.33094],[0.30369,0.31897]]};
const L2_CX=[.155,.03,.32,.73]; /* pedaço da cena que o canvas cobre: x, y, largura, altura */
let l2Img=null;
const l2Partes=()=>l2Img||(l2Img=Promise.all(['corpo','cab','olhos','barba','bd'].map(n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok([n,i]);i.onerror=no;i.src='assets/loja/dono-'+n+'.webp'}))).then(Object.fromEntries,e=>{l2Img=null;throw e}));
function l2Boneco(B){
  const cv=B.querySelector('canvas'),x=cv.getContext('2d');let I=null,vivo=true,raf=0,t0=performance.now(),W=0,H=0;
  /* cada junta persegue o alvo com mola: nada pula de uma pose pra outra */
  const J={giro:0,tomba:0,braco:0,boca:0,desce:0,ri:0},V={giro:0,tomba:0,braco:0,boca:0,desce:0,ri:0},A={giro:0,tomba:0,braco:0,boca:0,desce:0,ri:0},RIG={giro:52,tomba:46,braco:38,boca:260,desce:60,ri:70};
  let pose='normal',ate=0,falaAte=0,pisca=1.6,fechado=0,olhar=0,vagar=0,prox=2,fum=[],puxa=3;
  const tam=()=>{const r=B.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(w&&(w!==W||h!==H)){W=cv.width=w;H=cv.height=h}};
  const EX=v=>(v-L2_CX[0])/L2_CX[2]*W,EY=v=>(v-L2_CX[1])/L2_CX[3]*H;
  const poe=(n,k)=>{const [a,b,w,h,pw,ph,c]=L2_D[n];x.drawImage(I[n],k%c*pw,(k/c|0)*ph,pw,ph,EX(a),EY(b),w/L2_CX[2]*W,h/L2_CX[3]*H)};
  function passo(dt,t){
    ate-=dt;falaAte-=dt;pisca-=dt;fechado-=dt;prox-=dt;puxa-=dt;if(ate<=0)pose='normal';
    if(pisca<=0){fechado=.13;pisca=Math.random()<.18?.28:2.2+Math.random()*3.4}
    if(prox<=0){vagar=(Math.random()-.5)*.7;prox=2.5+Math.random()*3}
    const f=falaAte>0,s=Math.sin;
    A.giro=Math.max(-1,Math.min(1,olhar||vagar))+(f?s(t*2.1)*.12:0);A.tomba=s(t*.7)*.012+(f?s(t*5.3)*.022:0);A.braco=puxa<1.5&&!f?.82*Math.min(1,(1.5-puxa)*2)*(puxa>0?1:0):.03+s(t*1.1)*.03;A.boca=f?Math.max(0,s(t*17)*.6+s(t*11.3)*.5):0;A.desce=s(t*1.75)*.5;A.ri=0;
    if(pose==='fala')A.braco=.42+s(t*4.2)*.16;
    if(pose==='feliz'){A.braco=.9+s(t*6)*.08;A.ri=1;A.tomba+=-.03}
    if(pose==='seco'){A.giro=-.55;A.tomba=.06;A.braco=.02;A.desce+=.7}
    if(puxa<=0){puxa=6+Math.random()*5;for(let i=0;i<4;i++)fum.push({v:-i*.28,g:Math.random()*6})}
    /* para no centro de um desenho */
    A.giro=Math.round(A.giro*5)/5;
    for(const k in J){const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){V[k]+=((A[k]-J[k])*RIG[k]-V[k]*2*Math.sqrt(RIG[k])*.82)*h;J[k]+=V[k]*h}}
    fum=fum.filter(p=>(p.v+=dt)<2.6);
  }
  function desenha(t){
    x.clearRect(0,0,W,H);const u=H/540,ri=J.ri*Math.sin(t*19)*2.2*u,resp=1+Math.sin(t*1.75)*.007,base=EY(.757);
    x.save();x.translate(EX(.315),base);x.scale(1+(1-resp)*.5,resp);x.translate(-EX(.315),-base+ri*.5);
    poe('corpo',0);
    /* cabeça: gira nos desenhos e balança no pescoço */
    const [cx,cy]=[EX(L2_D.eixos.cab[0]),EY(L2_D.eixos.cab[1])],g=Math.max(0,Math.min(10,(J.giro+1)*5)),k=Math.round(g),fr=g-k,ol=pose==='feliz'?11:fechado>0?0:-1;
    x.save();x.translate(cx+(J.giro*2+fr*5)*u,cy+(J.desce*2.4+J.boca*1.6)*u+ri);x.rotate(J.tomba);x.translate(-cx,-cy);
    const cara=i=>{poe('cab',i);if(ol>=0)poe('olhos',ol+i);x.save();x.translate(0,Math.max(0,J.boca)*9*u);poe('barba',i);x.restore()};
    cara(k);
    x.restore();
    const b=Math.max(0,Math.min(11,J.braco*11)),bi=Math.round(b);x.save();x.translate(0,ri*.8);poe('bd',bi);x.restore();
    x.restore();
    const c=L2_D.cach[bi];for(const p of fum){if(p.v<0)continue;const q=p.v/2.6,r=(5+q*17)*u;x.globalAlpha=.34*(1-q)*Math.min(1,p.v*4);x.fillStyle='#f6ead2';x.beginPath();x.arc(EX(c[0])+Math.sin(p.v*2.2+p.g)*9*u*q-q*14*u,EY(c[1])-q*120*u,r,0,7);x.fill()}x.globalAlpha=1;
  }
  let ult=0;const quadro=a=>{if(!vivo)return;if(!B.isConnected){vivo=false;return}raf=requestAnimationFrame(quadro);if(document.hidden||a-ult<15)return;const dt=Math.min(.05,(a-ult)/1000);ult=a;tam();if(!W)return;passo(dt,(a-t0)/1000);desenha((a-t0)/1000)};
  l2Partes().then(p=>{if(!vivo||!B.isConnected)return;I=p;tam();B.classList.add('vivo');ult=performance.now();raf=requestAnimationFrame(quadro)},()=>{});
  return {pose(p,ms){pose=p==='pisca'?'normal':p;ate=(ms||1500)/1000;if(p==='pisca')fechado=.13},fala(ms){falaAte=ms/1000},olha(v){olhar=v},fecha(){vivo=false;cancelAnimationFrame(raf)},
    /* pros testes: anda no tempo sem relógio */ pula(s){for(let i=0;i<s*60;i++)passo(1/60,i/60);tam();I&&desenha(s);return {...J}}};
}
