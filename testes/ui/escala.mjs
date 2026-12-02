export function medeEscala(){
 const falhas=[];
 const raiz=document.querySelector('dialog[open],.modal:last-of-type')||document.querySelector('.cena:not([hidden])')||document.body;
 const rect=el=>el.getBoundingClientRect();
 const vis=el=>el.getClientRects().length&&getComputedStyle(el).visibility==='visible'&&!el.closest('details:not([open]) > :not(summary)');
 const alvo=innerWidth<=640||innerHeight<=500&&innerWidth>innerHeight?44:32;
 const sobrepoe=(a,b)=>{
   const x=rect(a),y=rect(b);
   return Math.min(x.right,y.right)-Math.max(x.left,y.left)>2&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2;
 };
 const fixos=[...document.querySelectorAll('.mesaAtalhos,#dadoR,#toast.on,#guiaTurno:not([hidden])')].filter(vis);
 for(const [i,a] of fixos.entries()){
   for(const b of fixos.slice(i+1))if(sobrepoe(a,b))falhas.push('sobreposição '+(a.id||a.className)+' com '+(b.id||b.className));
   const turno=raiz.querySelector('.turnoRapido');
   if(a.id!=='guiaTurno'&&turno&&vis(turno)&&sobrepoe(a,turno))falhas.push('sobreposição '+(a.id||a.className)+' com ações da arena');
 }

 if(document.documentElement.scrollWidth>innerWidth+1||raiz.scrollWidth>raiz.clientWidth+1)falhas.push('largura da página');
 for(const el of raiz.querySelectorAll('button,a[href],input,select,textarea,summary,label')){
   if(!vis(el))continue;
   const n=el.id||el.textContent.trim().slice(0,28)||el.getAttribute('aria-label')||el.tagName;
   if(el.tagName!=='LABEL'&&rect(el).height+1<alvo)falhas.push(n+' altura '+Math.round(rect(el).height));
   if(el.matches('button,label,summary')&&el.clientWidth&&el.scrollWidth>el.clientWidth+1)falhas.push(n+' texto cortado');
 }
 for(const pai of raiz.querySelectorAll('*')){
   if(!vis(pai)||!['flex','grid','inline-grid','inline-flex'].includes(getComputedStyle(pai).display))continue;
   const filhos=Array.from(pai.children).filter(el=>vis(el)&&el.getAttribute('aria-hidden')!=='true'&&!['absolute','fixed'].includes(getComputedStyle(el).position));
   filhos.forEach((a,i)=>{for(const b of filhos.slice(i+1)){if(sobrepoe(a,b))falhas.push('sobreposição '+pai.className)}});
 }
 return [...new Set(falhas)];
}
