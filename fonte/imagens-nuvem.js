/* Imagens de verdade na nuvem: encolhe aqui, guarda no servidor e devolve o endereço.
   Sem servidor (teste local ou artefato) a imagem fica dentro da ficha, menor e com limite. */
const IMG_OK=/^(data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+|\/api\/img\/[a-f0-9]{32}\.(jpg|png|webp|gif)|https:\/\/[^\s"'<>]+|assets\/[\w./-]+)$/;
const imgOk=u=>typeof u==='string'&&IMG_OK.test(u)?u:'';
const leArq=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});
async function encolheImg(arq,max,q=.82){
  const u=await leArq(arq);
  if(arq.type==='image/gif'&&arq.size<1100000)return u; /* gif pequeno continua animado */
  const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Não deu pra abrir essa imagem.'));i.src=u});
  const s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));
  const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);
  const w=c.toDataURL('image/webp',q);if(w.startsWith('data:image/webp'))return w;
  x.globalCompositeOperation='destination-over';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);return c.toDataURL('image/jpeg',q);
}
async function guardaImg(arq,max=1280){
  if(!arq||!/^image\//.test(arq.type))throw new Error('Isso não é uma imagem.');
  if(nuvemOn){
    const eu=perfilMesa(),h={'content-type':'application/json',...arqHeaders(arqToken())};
    if(eu.perfil&&eu.prova){h['x-mesa-perfil']=eu.perfil;h['x-mesa-prova']=eu.prova}
    let r;try{r=await fetch('/api/img',{method:'POST',headers:h,body:JSON.stringify({d:await encolheImg(arq,max)})})}catch(e){throw new Error(/abrir/.test(e.message)?e.message:'Sem conexão pra guardar a imagem. Tenta de novo.')}
    const v=await r.json().catch(()=>({}));if(r.ok&&v.u)return v.u;
    throw new Error(v.erro||'O servidor não guardou a imagem.');
  }
  const u=await encolheImg(arq,640,.7);if(u.length>400000)throw new Error('Imagem grande demais pra guardar só neste aparelho.');return u;
}
/* faixa de imagens com pôr, tirar, colar e soltar. L é a lista (muda no lugar) */
function faixaImgs(B,L,max=10){
  let indo=0;
  const pinta=()=>{B.classList.add('fxImgs');B.innerHTML=L.map((u,i)=>`<span class="fxImg"><img src="${esc(imgOk(u))}" alt="Imagem ${i+1}"><button type="button" data-tira="${i}" aria-label="Tirar imagem ${i+1}">✕</button></span>`).join('')
    +(indo?`<span class="fxImg fxIndo" role="status">guardando ${indo}…</span>`:'')+(L.length+indo<max?`<label class="fxMais"><b aria-hidden="true">+</b>${L.length?'Mais imagens':'Imagens'}<input type="file" accept="image/*" multiple></label>`:'');
    const i=$('input',B);if(i)i.onchange=()=>poe(i.files);
    $$('[data-tira]',B).forEach(b=>b.onclick=()=>{L.splice(+b.dataset.tira,1);pinta()})};
  const poe=async fs=>{const F=[...fs].filter(f=>/^image\//.test(f.type));if(!F.length)return;const vai=F.slice(0,Math.max(0,max-L.length-indo));if(vai.length<F.length)toast(`Até ${max} imagens aqui.`);
    indo+=vai.length;pinta();for(const f of vai){try{L.push(await guardaImg(f))}catch(e){toast(e.message)}indo--;pinta()}};
  pinta();return {poe,ocupado:()=>indo>0};
}
const colaImgs=(el,fx)=>{el.addEventListener('paste',e=>{const F=[...(e.clipboardData?.files||[])];if(F.some(f=>/^image\//.test(f.type))){e.preventDefault();fx.poe(F)}});
  el.addEventListener('dragover',e=>{if([...(e.dataTransfer?.types||[])].includes('Files'))e.preventDefault()});el.addEventListener('drop',e=>{if(e.dataTransfer?.files?.length){e.preventDefault();fx.poe(e.dataTransfer.files)}})};
/* imagem grande, com setas quando tem mais de uma */
function veImgs(L,i=0){
  L=L.map(imgOk).filter(Boolean);if(!L.length)return;const volta=document.activeElement,el=document.createElement('div');el.className='veImg';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Imagem');
  el.innerHTML=`<img alt=""><button type="button" class="veX" aria-label="Fechar">✕</button>${L.length>1?'<button type="button" class="veA" aria-label="Anterior">‹</button><button type="button" class="veP" aria-label="Próxima">›</button><span class="veN"></span>':''}`;
  const vai=d=>{i=(i+d+L.length)%L.length;$('img',el).src=L[i];const n=$('.veN',el);if(n)n.textContent=`${i+1} de ${L.length}`};
  const fecha=()=>{el.remove();document.removeEventListener('keydown',tecla,true);volta?.focus?.({preventScroll:true})};
  const tecla=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fecha()}else if(L.length>1&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();e.stopPropagation();vai(e.key==='ArrowLeft'?-1:1)}};
  document.addEventListener('keydown',tecla,true);
  el.onclick=e=>{const b=e.target.closest('button');if(b?.className==='veA')vai(-1);else if(b?.className==='veP')vai(1);else if(!e.target.closest('img')||L.length<2)fecha();else vai(1)};
  document.body.append(el);vai(0);$('.veX',el).focus();
}

/* diário: registro antigo tem uma imagem (img), o novo tem várias (imgs) */
const diImgs=x=>(Array.isArray(x?.imgs)?x.imgs:x?.img?[x.img]:[]).map(imgOk).filter(Boolean);
const DI_NOVO={}; /* rascunho por ficha: trocar de aba não perde o que foi escrito */
