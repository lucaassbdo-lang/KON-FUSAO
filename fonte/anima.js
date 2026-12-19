/* ---------- Movimento da interface (19/12) ----------
   Os 19 princípios aplicados no site:
   origem do toque (janelas nascem de onde você tocou), profundidade (o fundo recua quando abre janela),
   escalonamento (listas entram uma por uma, só ao entrar na tela: re-render frequente não anima),
   entrada e saída suaves (janela também sai com transição), resposta rápida (aperto em < 50 ms),
   efeito elástico (marcar caixa passa do ponto e volta), regra do pico e do fim (comemoração no que fecha uma jornada).
   Tudo desliga com "Menos movimento" nas Configurações ou com o pedido do sistema. */
const calmo=()=>document.documentElement.classList.contains('calmo')||matchMedia('(prefers-reduced-motion: reduce)').matches;
let ultToque={x:0,y:0,t:0};
addEventListener('pointerdown',e=>{ultToque={x:e.clientX,y:e.clientY,t:Date.now()}},{capture:true,passive:true});
/* origem do toque + profundidade + saída suave */
{const md=modal;modal=function(){
  const m=md.apply(this,arguments);
  try{
    const c=m.firstElementChild;
    if(!calmo()&&Date.now()-ultToque.t<700){const r=c.getBoundingClientRect();
      const ox=Math.max(0,Math.min(r.width,ultToque.x-r.left)),oy=Math.max(0,Math.min(r.height,ultToque.y-r.top));
      c.style.transformOrigin=`${Math.round(ox)}px ${Math.round(oy)}px`;c.classList.add('doToque')}
    atualizaFundo();
  }catch(e){}
  return m}}
/* quando uma janela é tirada, ela sai com transição; a classe muda pra ninguém mais achar ela como ".modal" */
{const rm=Element.prototype.remove;
  Element.prototype.remove=function(){
    if(this.classList&&this.classList.contains('modal')&&this.isConnected&&!calmo()){
      this.classList.remove('modal');this.classList.add('modalSaindo');
      setTimeout(()=>{rm.call(this);atualizaFundo()},170);atualizaFundo();return}
    const era=this.classList?.contains('modal');rm.call(this);if(era)atualizaFundo()}}
function atualizaFundo(){document.body.classList.toggle('temModal',!!document.querySelector('body>.modal'))}
/* escalonamento: só quando a tela acabou de abrir */
{const i0=ir;ir=function(){const r=i0.apply(this,arguments);try{if(!calmo()){const c=[...document.querySelectorAll('.cena')].find(x=>!x.hidden);
  if(c){c.classList.add('entrando');clearTimeout(c._ent);c._ent=setTimeout(()=>c.classList.remove('entrando'),900)}}}catch(e){}return r}}
/* regra do pico e do fim: um estouro de faíscas onde a coisa terminou */
function festeja(alvo,cor='#ff6a13'){
  if(calmo())return;const r=(alvo&&alvo.getBoundingClientRect)?alvo.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0};
  const cx=r.left+r.width/2,cy=r.top+r.height/2,box=document.createElement('div');box.className='festa';box.setAttribute('aria-hidden','true');
  for(let i=0;i<14;i++){const p=document.createElement('i'),a=i/14*Math.PI*2+Math.random()*.4,d=60+Math.random()*70;
    p.style.cssText=`left:${cx}px;top:${cy}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d-20}px;--c:${i%3?cor:'#ffd166'};--r:${Math.random()*360}deg;animation-delay:${Math.random()*60}ms`;box.append(p)}
  document.body.append(box);setTimeout(()=>box.remove(),900);
}
