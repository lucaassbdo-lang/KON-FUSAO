/* Sons sintetizados (Web Audio, nada baixado): um por elemento de jutsu, ambiente do clima na arena,
   camada de tensão (chefe, vida baixa, segunda fase) e sons de interface (pergaminho, carimbo, kunai).
   Volumes: cfg.vol (efeitos), cfg.vmus (música, também a camada de tensão) e cfg.vamb (ambiente). */
const SOM={ruido:null,amb:null,ambK:'',tens:null,tensK:''};
const somPode=()=>cfg.som&&AC&&AC.state!=='closed';
function ruidoBuf(){if(SOM.ruido)return SOM.ruido;const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return SOM.ruido=b}
/* pedaço de ruído filtrado com envelope */
function ruido(t,dur,{tipo='bandpass',f0=1000,f1=f0,q=1,vol=.3,ataque=.01,destino=AC.destination}={}){
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=ruidoBuf();s.loop=true;f.type=tipo;f.Q.value=q;
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+ataque);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(destino);s.start(t,Math.random());s.stop(t+dur+.05);return g;
}
function tom(t,dur,{tipo='sine',f0=220,f1=f0,vol=.3,destino=AC.destination}={}){
  const o=AC.createOscillator(),g=AC.createGain();o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(destino);o.start(t);o.stop(t+dur+.05);
}
/* ---------- um som por elemento ---------- */
function somElem(el){
  if(!somPode())return;const t=AC.currentTime+.01,v=(+cfg.vol||.6)*.5;
  if(el==='katon'){ruido(t,.9,{tipo:'lowpass',f0:400,f1:3200,q:.7,vol:v*.9,ataque:.12});for(let i=0;i<9;i++)ruido(t+.15+Math.random()*.6,.03,{tipo:'highpass',f0:3000,vol:v*.35})}
  else if(el==='suiton'||el==='hyoton'){ruido(t,.7,{tipo:'bandpass',f0:2400,f1:300,q:2,vol:v*.8,ataque:.05});tom(t+.05,.25,{f0:600,f1:180,vol:v*.25});if(el==='hyoton')tom(t+.3,.4,{tipo:'triangle',f0:2600,f1:2400,vol:v*.15})}
  else if(el==='fuuton'){ruido(t,.8,{tipo:'bandpass',f0:500,f1:2600,q:6,vol:v*.7,ataque:.2});ruido(t+.1,.6,{tipo:'bandpass',f0:900,f1:3800,q:8,vol:v*.4,ataque:.15})}
  else if(el==='raiton'){for(let i=0;i<14;i++)tom(t+i*.025,.03,{tipo:'square',f0:1200+Math.random()*1800,vol:v*.18});ruido(t,.35,{tipo:'highpass',f0:4000,vol:v*.4})}
  else if(el==='doton'){tom(t,.6,{f0:90,f1:40,vol:v*1.2});ruido(t,.7,{tipo:'lowpass',f0:600,f1:120,vol:v*.8});for(let i=0;i<4;i++)ruido(t+.2+i*.09,.06,{tipo:'bandpass',f0:900,q:3,vol:v*.4})}
  else if(el==='mokuton'){[0,.12,.22].forEach((d,i)=>{tom(t+d,.18,{tipo:'triangle',f0:320-i*40,f1:180,vol:v*.5});ruido(t+d,.05,{tipo:'bandpass',f0:1500,q:4,vol:v*.3})})}
  else if(el==='arma')somUi('kunai');
  else if(el==='gen'){[0,.15,.3].forEach((d,i)=>tom(t+d,.9,{f0:660*(1+i*.25),f1:330,vol:v*.15}))}
  else{ruido(t,.4,{tipo:'bandpass',f0:800,f1:1800,q:1.5,vol:v*.6})}
}
window.__somElem=somElem;
/* ---------- interface ---------- */
function somUi(k){
  if(!somPode())return;const t=AC.currentTime+.01,v=(+cfg.vol||.6)*.45;
  if(k==='pergaminho')ruido(t,.45,{tipo:'bandpass',f0:1800,f1:900,q:.8,vol:v*.35,ataque:.08});
  else if(k==='carimbo'){tom(t,.25,{f0:140,f1:60,vol:v*1.3});ruido(t,.12,{tipo:'lowpass',f0:900,vol:v*.7})}
  else if(k==='kunai'){ruido(t,.18,{tipo:'highpass',f0:2500,f1:6000,vol:v*.5,ataque:.05});tom(t+.16,.35,{tipo:'triangle',f0:3100,f1:2900,vol:v*.22});tom(t+.16,.3,{tipo:'sine',f0:4700,vol:v*.1})}
}
/* ---------- ambiente do clima (loop) ---------- */
function ambiente(k){
  if(k===SOM.ambK)return;SOM.ambK=k;
  if(SOM.amb){const a=SOM.amb;a.g.gain.setTargetAtTime(.0001,AC.currentTime,.4);setTimeout(()=>a.parar(),1500);SOM.amb=null}
  if(!k||!somPode())return;
  const g=AC.createGain(),vol=(cfg.vamb??.5)*.25;g.gain.value=.0001;g.connect(AC.destination);g.gain.setTargetAtTime(vol,AC.currentTime,.8);
  const fontes=[];const loop=(tipo,f,q,v)=>{const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),gg=AC.createGain();s.buffer=ruidoBuf();s.loop=true;fl.type=tipo;fl.frequency.value=f;fl.Q.value=q;gg.gain.value=v;s.connect(fl);fl.connect(gg);gg.connect(g);s.start();fontes.push(s);return {fl,gg}};
  let timer=0;
  if(k==='chuva'||k==='tempestade'){loop('highpass',1200,.5,.8);loop('bandpass',500,.8,.4)}
  if(k==='nevoa'||k==='neve'){const w=loop('bandpass',400,3,.9);const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.08;lg.gain.value=220;lfo.connect(lg);lg.connect(w.fl.frequency);lfo.start();fontes.push(lfo)}
  if(k==='noite'){/* grilos */timer=setInterval(()=>{if(!somPode())return;const t=AC.currentTime;for(let i=0;i<3;i++)tom(t+i*.06,.04,{f0:4200,vol:vol*.5,destino:g})},1400)}
  if(k==='tempestade')timer=setInterval(()=>{if(Math.random()<.35&&somPode()){const t=AC.currentTime;tom(t,2.5,{f0:55,f1:30,vol:1,destino:g});ruido(t,2.2,{tipo:'lowpass',f0:300,f1:60,vol:1.2,ataque:.05,destino:g})}},6000);
  SOM.amb={g,parar:()=>{fontes.forEach(s=>{try{s.stop()}catch(e){}});clearInterval(timer);try{g.disconnect()}catch(e){}}};
}
/* ---------- camada de tensão: taiko quando tem chefe, coração quando alguém está quase caindo ---------- */
function tensao(k){
  if(k===SOM.tensK)return;SOM.tensK=k;if(SOM.tens){clearInterval(SOM.tens);SOM.tens=null}
  if(!k||!somPode()||!cfg.mus)return;
  const vm=(+cfg.vmus||.5)*.5,bpm=k==='fase2'?132:k==='chefe'?96:70,ms=60000/bpm;let n=0;
  SOM.tens=setInterval(()=>{if(!somPode())return;const t=AC.currentTime;
    if(k==='coracao'){tom(t,.14,{f0:70,f1:45,vol:vm*1.1});tom(t+.2,.12,{f0:62,f1:40,vol:vm*.8})}
    else{const forte=n%4===0||(k==='fase2'&&n%2===0);tom(t,.5,{f0:forte?95:120,f1:45,vol:vm*(forte?1.3:.7)});ruido(t,.15,{tipo:'lowpass',f0:500,vol:vm*(forte?.6:.3)});if(k==='fase2'&&n%8===7)ruido(t,.4,{tipo:'highpass',f0:3000,vol:vm*.4})}
    n++},ms);
}
function somArena(){
  const naArena=atual==='arena'&&AR;
  ambiente(naArena?(AR.mesa?.clima?.t&&AR.mesa.clima.t!=='limpo'?AR.mesa.clima.t:AR.mesa?.clima?.h==='noite'?'noite':''):'');
  let k='';if(naArena&&AR.ordem?.length){const vivos=AR.comb.filter(c=>c.vida>0&&!c.caido);
    if(AR.comb.some(c=>c.fase2&&c.vida>0))k='fase2';else if(vivos.some(c=>c.lado==='i'&&c.chefe))k='chefe';else if(vivos.some(c=>c.fichaId&&c.lado==='a'&&c.vida<=c.st.vidaMax*.2))k='coracao'}
  tensao(k);
}
{const rA=rArena;rArena=function(){const r=rA.apply(this,arguments);try{somArena()}catch(e){}return r}}
{const mo=new MutationObserver(()=>{try{somArena()}catch(e){}});document.querySelectorAll('.cena').forEach(c=>mo.observe(c,{attributes:true,attributeFilter:['hidden']}))}
/* carimbo no "subiu de nível" e no fim da luta, pergaminho ao abrir janela */
{const mn=mostraNivel;mostraNivel=function(){const r=mn.apply(this,arguments);setTimeout(()=>somUi('carimbo'),400);return r}}
{const af=abreFimLuta;abreFimLuta=function(){const r=af.apply(this,arguments);setTimeout(()=>somUi('carimbo'),150);return r}}
{const md=modal;modal=function(){const r=md.apply(this,arguments);somUi('pergaminho');return r}}
/* volume do ambiente nas Configurações */
{const vm=document.getElementById('cfVMus')?.closest('label');
  if(vm&&!document.getElementById('cfVAmb')){const l=document.createElement('label');l.style.cssText='display:grid;gap:6px;font-weight:700';l.innerHTML='Volume do ambiente (chuva, vento, noite)<input type="range" id="cfVAmb" min="0" max="1" step=".05" style="accent-color:var(--ora)">';vm.after(l);
    const i=l.querySelector('input');i.value=cfg.vamb??.5;i.oninput=()=>{cfg.vamb=+i.value;salvaCfg();if(SOM.amb)SOM.amb.g.gain.setTargetAtTime(cfg.vamb*.25,AC.currentTime,.2)}}}
