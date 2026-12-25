/* ===== LOJA NINJA: a cena =====
   Vendedor de um lado, estante do outro, plaquinha do item embaixo. Só imagem e HTML: abre em qualquer celular.
   Preço, saldo e dono continuam sendo conferidos por compraLoja (servidor). Desenhos em assets/loja (gerados por ferramentas/loja-arte). */
const L2_POS={"dono":[17.5,15.56,27.92,60.19],"tigela":[11.25,67.69,9.06,10.56],"carta":[49.64,26.02,5.62,11.39],"mascara":[3.33,10.19,7.08,19.35],"bandana":[42.4,50.65,11.41,11.67],"caixote":[10.05,9.35,9.69,12.59],"gato":[46.04,64.72,16.61,12.96],"retrato":[44.48,35.28,6.04,8.52],"tanuki":[0.0,46.85,11.41,30.28]};
const L2_IDS=new Set(LOJA_BASE.map(i=>i.id));
/* item que o mestre inventou ganha o desenho mais parecido pelo nome */
const L2_PARECE={arma:[[/kunai|shuriken/,'arm-kunai'],[/kusari|foice|corrente/,'arm-kusarigama'],[/soqueira|chakra|garra/,'arm-laminas'],[/bast|\bbo\b|cajado|lanca/,'arm-bo'],[/espadao|larga|machado|martelo/,'arm-espadao'],[/nodachi|odachi/,'arm-nodachi'],[/wakizashi/,'arm-wakizashi'],[/tanto|adaga|faca/,'arm-tanto'],[/lend/,'arm-lendaria'],[/^/,'arm-katana']],
 armadura:[[/manto|capa/,'ard-manto'],[/samurai/,'ard-samurai'],[/lend/,'ard-lendaria'],[/cla\b|guerr/,'ard-cla'],[/iwa|placa|pedra/,'ard-iwa'],[/malha/,'ard-malha'],[/jounin|jonin|anbu/,'ard-jounin'],[/^/,'ard-chunin']],
 livro:[[/katon|fogo/,'liv-gokakyu'],[/suiton|agua/,'liv-mizurappa'],[/fuu?ton|vento/,'liv-daitoppa'],[/raiton|raio/,'liv-raikyu'],[/doton|terra/,'liv-doryuheki'],[/gen|ilus|mirag/,'liv-narakumi'],[/medic|cura/,'liv-shosen'],[/selo|fuin/,'liv-fuuka'],[/tai|punho|port/,'liv-goken'],[/proib|kin/,'liv-kagebunshin'],[/^/,'liv-kawarimi']],
 pergaminho:[[/explos|papel/,'per-explosivo'],[/katon|fogo/,'per-katon'],[/fuu?ton|vento/,'per-futon'],[/raiton|raio/,'per-raiton'],[/invoc|contrat/,'per-invocacao'],[/barreira/,'per-barreira'],[/^/,'per-selamento']],
 ferramenta:[[/luz|clar/,'fer-luz'],[/makibishi|espinho/,'fer-makibishi'],[/fio|corda|arame/,'fer-fio'],[/senbon|agulha/,'fer-senbon'],[/^/,'fer-fumaca']],
 remedio:[[/kit|socorro|bandag/,'rem-kit'],[/soldado|chakra/,'rem-soldado'],[/sangue/,'rem-sangue'],[/^/,'rem-antidoto']]};
function lojaArte(it){
  if(imgOk(it.img))return it.img; /* foto que o mestre pôs vale mais que o desenho */
  const pre={arma:'arm',armadura:'ard',livro:'liv',pergaminho:'per',ferramenta:'fer',remedio:'rem'}[it.cat]||'fer';
  if((L2_IDS.has(it.id)||typeof LOJA_ARTES!=='undefined'&&Object.hasOwn(LOJA_ARTES,it.id))&&it.id.startsWith(pre+'-'))return 'assets/loja/'+it.id+'.webp';
  const s=String(it.n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),L=L2_PARECE[it.cat]||L2_PARECE.ferramenta;
  return 'assets/loja/'+L.find(x=>x[0].test(s))[1]+'.webp';
}
/* o desenho grande (640 px), pra ver de perto. Foto do mestre já é grande */
const lojaArteG=it=>imgOk(it.img)||lojaArte(it).replace('assets/loja/','assets/loja/g/');
/* ---------- o que o vendedor fala (o mestre troca nome, saudação e segredos) ---------- */
const L2_SEG={
  gato:['O gato','O nome dele é Fiado. Porque só aparece quando ninguém tá pagando.'],
  tigela:['O lámen','Meu almoço. Já é a terceira vez que esfria hoje por tua causa.'],
  tanuki:['O tanuki','Dizem que traz cliente. Trouxe você, então ainda tô avaliando.'],
  mascara:['A máscara','Quem usava não vem mais buscar. E eu não pergunto.'],
  carta:['A carta','Chegou sem remetente. Tá aí até o dono ter coragem de abrir.'],
  retrato:['O retrato','Time antigo. O do chapéu sou eu, com cabelo por baixo. Acredite se quiser.'],
  bandana:['A bandana','O risco já veio nela. Tem gente que larga a vila e esquece a testa.'],
  caixote:['O caixote','Encomenda atrasada. Se fizer barulho de noite, eu finjo que é o gato.']
};
const L2_CORVO=['Um corvo te encarou como se soubesse teu nome.','Alguém passou por aqui antes de você. As pegadas somem no meio.','Tem um selo rabiscado neste canto. Não é seu.','O vento mudou de lado. Os velhos da vila odeiam quando isso acontece.','Doze anos depois, ainda tem gente que não dorme em noite de lua cheia.','Um pedaço de papel queimado. Só sobrou uma palavra: "volta".'];
const l2Txt=v=>typeof v==='string'?v.trim():'';
const l2Dono=()=>l2Txt(LOJA?.dono?.nome)||'Velho Genpachi';
const l2SegTxt=k=>l2Txt(LOJA?.seg?.[k])||L2_SEG[k][1];
const SEG_KEY='konfusao.segredos';
const segLidos=()=>{try{const v=JSON.parse(localStorage.getItem(SEG_KEY)||'{}');return v&&typeof v==='object'?v:{}}catch(e){return {}}};
const segAcha=k=>{const v=segLidos(),novo=!v[k];v[k]=1;try{localStorage.setItem(SEG_KEY,JSON.stringify(v))}catch(e){}return novo};
const l2Um=L=>L[Math.floor(Math.random()*L.length)];
const l2Nome=f=>f?String(f.nome||'').trim().split(/\s+/)[0]:'';
function l2Oi(f){
  const meu=l2Txt(LOJA?.dono?.oi),n=l2Nome(f)||'forasteiro';if(meu)return meu.replace(/\{nome\}/g,n);
  const h=new Date().getHours();
  if(h<5)return `${n}? A essa hora? Entra logo e fecha a porta.`;
  if(+f?.ryo<200&&f)return `${n}! Pode olhar à vontade. Olhar é de graça, o resto não.`;
  return l2Um([`Ora, ${n}. Limpa o pé e olha com o olho, não com a mão.`,`${n}! Chegou coisa nova. Chegou coisa velha também, mas essa eu não conto.`,`Bem-vindo de volta, ${n}. Teu ryō tava com saudade de mim.`]);
}
const L2_CAT={arma:'Todas afiadas hoje cedo. Conta os dedos antes e depois.',armadura:'Prova sem pressa. Quem erra o tamanho só reclama uma vez.',livro:'Ler é a parte fácil. Teu sensei cuida da difícil.',pergaminho:'Não abre aqui dentro. É sério, já troquei o teto duas vezes.',ferramenta:'Coisa pequena que tira gente grande de problema.',remedio:'Amargo é sinal de que presta.'};
function l2Comenta(it,f,mot){
  if(typeof it.estoque==='number'&&it.estoque<=0)return 'Esse acabou por hoje. Amanhã eu abro outra caixa.';
  if(l2Txt(it.fala))return l2Txt(it.fala);
  if(/^Faltam/.test(mot))return l2Um([`Bonito, né? ${mot} Faz uma missão e volta.`,`Eu guardo pra você. Mentira, não guardo. ${mot}`]);
  if(/nível/.test(mot))return 'Isso aí ainda te derruba. Cresce mais um pouco.';
  const r=lojaRank(it.rank);if(r==='S')return 'Fala baixo. Esse aí não era nem pra estar na prateleira.';if(r==='A')return 'Olho bom. Desse aí eu só arrumo um por ano.';
  return it.cat==='livro'?'Leva e mostra pro teu mestre. Sem ele, é só um peso de porta bonito.':l2Um(['Esse sai bastante. Dono vivo voltando pra elogiar.','Preço justo. Pergunta pra qualquer um que ainda tá de pé.','Simples e não te deixa na mão. Queria dizer o mesmo dos clientes.']);
}
/* imagem que o mestre trocou: vendedor, cenário e objetos (LOJA.fotos) */
const l2Foto=k=>imgOk(LOJA?.fotos?.[k]);
/* foto sem transparência entra emoldurada; PNG recortado entra solto. Olha os quatro cantos da imagem */
function l2Molda(img){
  const ve=()=>{let ch=true;try{const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,8,8);ch=[[0,0],[7,0],[0,7],[7,7]].filter(([a,b])=>x.getImageData(a,b,1,1).data[3]>240).length>=2}catch(e){}img.classList.toggle('l2Mold',ch)};
  img.complete&&img.naturalWidth?ve():img.addEventListener('load',ve,{once:true});
}
/* ---------- tela ---------- */
const l2={cat:'arma',id:'',pag:0,conf:0,txt:'',tt:0,pt:0,pose:'normal',levou:'',tipo:'',lado:'frente',cesta:{}};
const l2R=()=>document.getElementById('l2');
const l2F=()=>fichas.find(x=>x.id===lojaEst.fid)||null;
const l2Fu=()=>lojaFundos(l2F()?.id);
/* tudo que dá pra olhar no lado em que a pessoa está (frente da loja ou fundos) */
const l2Itens=()=>{if(l2.lado==='fundos'){const n=l2Fu();return n?[...n.itens.map(i=>({...i,_a:'mao'})),...n.enc.map(i=>({...i,_a:'enc'}))]:[]}return lojaFrente().filter(i=>i&&!i.off&&LOJA_CATS[i.cat])};
const l2RarN={comum:'comum',incomum:'incomum',rara:'rara',lendaria:'lendária'};
/* o que está na estante agora */
const l2G=(T=l2Itens())=>T.filter(i=>l2.lado==='fundos'?i._a===l2.cat:i.cat===l2.cat&&(!l2.tipo||lojaDaFamilia([i],i.cat,l2.tipo).length));
/* loja aberta de novo ou pessoa trocada: volta pra frente */
function l2Frente(cat){l2.lado='frente';l2.tipo='';const T=l2Itens();l2.cat=T.some(i=>i.cat===(cat||l2.cat))?cat||l2.cat:T[0]?.cat||'arma';l2.pag=0;l2.conf=0;l2.levou='';l2.id=l2Celular()?'':(l2G(T)[0]?.id||'')}
const l2Celular=()=>innerWidth<860||innerHeight>innerWidth;
/* o desenho parado do vendedor, em % do botão dele */
const l2Rel=k=>{const [x,y,w,h]=L2_POS[k].map(v=>v/100),[a,b,c,d]=L2_CX,p=v=>(v*100).toFixed(2)+'%';return `left:${p((x-a)/c)};top:${p((y-b)/d)};width:${p(w/c)};height:${p(h/d)}`};
function abreLoja(fid,editar){
  if(editar)return abreLojaLista(fid,editar);
  const L=fichasDaLoja();if(fid)lojaEst.fid=fid;if(!L.some(f=>f.id===lojaEst.fid))lojaEst.fid=L[0]?.id||null;
  l2R()?.remove();const antes=document.activeElement,R=document.createElement('div');R.id='l2';R.className='l2 abre';R.setAttribute('role','dialog');R.setAttribute('aria-modal','true');R.setAttribute('aria-label','Loja ninja');R.tabIndex=-1;
  const cx=k=>{const [x,y,w,h]=L2_POS[k];return `left:${x}%;top:${y}%;width:${w}%;height:${h}%`};
  R.innerHTML=`<div class="l2Palco"><img class="l2Fundo" src="${esc(l2Foto('fundo')||'assets/loja/fundo.webp')}" alt="">
      ${['caixote','retrato','carta','mascara','bandana'].map(k=>`<button type="button" class="l2Seg" data-l2s="${k}" style="${cx(k)}" aria-label="${L2_SEG[k][0]}"><img src="${esc(l2Foto(k)||'assets/loja/seg-'+k+'.webp')}" alt=""></button>`).join('')}
      <button type="button" class="l2Dono${l2Foto('dono')?' foto':''}" id="l2Dono" aria-label="Falar com ${esc(l2Dono())}">${l2Foto('dono')?`<img src="${esc(l2Foto('dono'))}" alt="">`:`<img style="${l2Rel('dono')}" src="assets/loja/dono-normal.webp" alt="">${comEfeitos()?'<canvas aria-hidden="true"></canvas>':''}`}</button>
      ${['tanuki','gato','tigela'].map(k=>`<button type="button" class="l2Seg ${k}" data-l2s="${k}" style="${cx(k)}" aria-label="${L2_SEG[k][0]}"><img src="${esc(l2Foto(k)||'assets/loja/seg-'+k+'.webp')}" alt=""></button>`).join('')}</div>
    <div class="l2Noite" aria-hidden="true"></div><div class="l2Fala" id="l2Fala"><b id="l2Quem">${esc(l2Dono())}</b><p id="l2Tx" aria-live="polite"></p></div>
    <section class="l2Loja"><header class="l2Topo" id="l2Topo"></header><nav class="l2Abas" id="l2Abas" aria-label="Seções da loja"></nav><div class="l2Tipos" id="l2Tipos" role="group" aria-label="Tipo de arma" hidden></div><div class="l2Est" id="l2Est"></div><div class="l2Item" id="l2Item"></div></section>
    <div class="l2Pano" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`;
  document.body.append(R);
  for(const b of R.querySelectorAll('.l2Seg,.l2Dono'))if(l2Foto(b.dataset.l2s||'dono'))l2Molda(b.querySelector('img'));
  l2.cesta={};l2Frente();
  l2.boneco=$('#l2Dono canvas',R)?l2Boneco($('#l2Dono',R)):null;l2Pinta();R.focus({preventScroll:true});
  R.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&l2.boneco&&!e.target.closest('.l2Item')){const b=$('#l2Dono').getBoundingClientRect();l2.boneco.olha(Math.max(-1,Math.min(1,(e.clientX-b.left-b.width/2)/(b.width*.9)))||.01)}});
  const fecha=()=>{clearInterval(l2.tt);l2.boneco?.fecha();l2.boneco=null;removeEventListener('resize',rs);R.remove();if(antes?.isConnected)antes.focus({preventScroll:true})};
  let cel=l2Celular();const rs=()=>{const c=l2Celular();if(c!==cel){cel=c;l2.pag=0;l2Pinta()}};addEventListener('resize',rs);
  R.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(b.id==='l2X')return fecha();
    if(b.id==='l2Lista'){fecha();return abreLojaLista(lojaEst.fid)}
    if(b.id==='l2Ed'){fecha();return abreLojaLista(lojaEst.fid,true)}
    if(b.id==='l2Falas')return l2Editor();
    if(d.l2fx){const it=lojaEditavel().itens.find(i=>i.id===d.l2fx);if(it){delete it.img;salvaLoja();l2Pinta();toast('Voltou pro desenho')}return}
    if(b.id==='l2Dono')return l2Fala(l2Um([l2Oi(l2F()),'Se não vai comprar, pelo menos espanta as moscas.','Trinta anos atrás eu também corria em telhado. Aí veio o joelho.','Já olhou direito a loja? Tem coisa aqui que não tem etiqueta.']),'fala');
    if(d.l2s){const novo=segAcha('loja-'+d.l2s),n=Object.keys(L2_SEG).filter(k=>segLidos()['loja-'+k]).length,T=Object.keys(L2_SEG).length;b.classList.remove('pula');void b.offsetWidth;b.classList.add('pula');sfx('hover');
      l2Fala(l2SegTxt(d.l2s)+(novo&&n===T?' ...Pronto, agora tu mexeu em tudo. Satisfeito?':''),d.l2s==='gato'||n===T?'feliz':'seco');l2.cont=novo?`${n} de ${T} curiosidades da loja`:'';const q=$('#l2Quem');if(q)q.innerHTML=esc(l2Dono())+(l2.cont?`<small>${l2.cont}</small>`:'');return}
    if(b.id==='l2Balc')return abreBalcao();
    if(b.id==='l2Cesta')return l2AbreCesta();
    if(b.id==='l2PoeC')return l2PoeCesta();
    if(b.id==='l2Lupa')return l2Lupa();
    if(d.l2lado)return fundosVai(d.l2lado);
    if(d.l2ret)return fundosRetira(d.l2ret,b);
    if(d.l2t!==undefined){l2.tipo=d.l2t;l2.pag=0;l2.conf=0;l2.levou='';l2.id=l2Celular()?'':(l2G()[0]?.id||'');sfx('hover');l2Pinta();$(`[data-l2t="${CSS.escape(l2.tipo)}"]`,R)?.focus({preventScroll:true});return}
    if(d.l2c){l2.cat=d.l2c;l2.tipo='';l2.pag=0;l2.conf=0;l2.levou='';l2.id=l2Celular()?'':(l2G()[0]?.id||'');sfx('hover');l2Pinta();l2Fala(L2_CAT[l2.cat]||FUNDOS_CAT[l2.cat],'fala');$(`[data-l2c="${l2.cat}"]`,R)?.focus({preventScroll:true});return}
    if(d.l2p){l2.pag+=+d.l2p;l2Pinta();return}
    if(d.l2i){l2Escolhe(d.l2i);return}
    if(b.id==='l2Volta'){l2.id='';l2.conf=0;l2Pinta();return}
    if(b.id==='l2Compra')return l2Compra(b);
    if(b.id==='l2Equipa'){const f=l2F(),it=l2Itens().find(i=>i.id===l2.id);if(!f||!it)return;f[it.cat==='arma'?'equipArma':'equipArmadura']=it.n;salvar();sfx('ok');l2.levou='';l2Pinta();l2Fala(it.cat==='arma'?'Ficou bem na mão. Não aponta pra mim.':'Caiu bem. Agora vê se não volta com buraco.','feliz');if(atual==='ficha'&&fAtual===f.id&&typeof rFicha==='function')rFicha();return}
  });
  R.addEventListener('change',async e=>{const tf=e.target.dataset?.l2f;if(tf){const a=e.target.files[0];if(!a)return;toast('Guardando a foto…');try{const u=await guardaImg(a,640),it=lojaEditavel().itens.find(i=>i.id===tf);if(it){it.img=u;salvaLoja();l2.novo=1;l2Pinta();toast('Foto trocada')}}catch(x){toast(x.message)}return}if(e.target.id==='l2Quem2'){lojaEst.fid=e.target.value;l2.cesta={};l2Frente();l2Pinta();l2Fala(l2Oi(l2F()),'fala')}});
  R.addEventListener('keydown',e=>{
    if(document.querySelector('.modal'))return;
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(l2.id&&l2Celular()){l2.id='';l2Pinta()}else fecha();return}
    const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s&&!e.target.closest('select')){const G=l2G();if(!G.length||e.target.closest('.l2Tipos'))return;e.preventDefault();const i=G.findIndex(x=>x.id===l2.id);l2Escolhe(G[(i+s+G.length)%G.length].id);return}
    if(e.key==='Tab'){const A=$$('button:not([disabled]),select',R).filter(n=>n.getClientRects().length);if(!A.length)return;if(e.shiftKey&&(document.activeElement===A[0]||document.activeElement===R)){e.preventDefault();A.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===A.at(-1)){e.preventDefault();A[0].focus()}}
  });
  setTimeout(()=>{R.classList.remove('abre');if(!fundosChega())l2Fala(l2Oi(l2F()),'fala')},comEfeitos()?620:0);
  return R;
}
function l2Pose(p,ms){l2.pose=p;l2.boneco?.pose(p,ms)}
function l2Fala(t,pose='fala'){
  const e=$('#l2Tx');if(!e)return;clearInterval(l2.tt);const q=$('#l2Quem');if(q)q.textContent=l2Dono();{const ms=Math.max(1500,t.length*32);l2Pose(pose,ms);l2.boneco?.fala(Math.max(500,t.length*13))}
  if(!comEfeitos()){e.textContent=t;return}
  /* o texto inteiro já ocupa o espaço; as letras só vão aparecendo */
  e.innerHTML=`<span></span><span class="l2Oculta"></span>`;const [a,b]=e.children;let i=0;b.textContent=t;l2.tt=setInterval(()=>{i=Math.min(t.length,i+2);a.textContent=t.slice(0,i);b.textContent=t.slice(i);if(i>=t.length)clearInterval(l2.tt)},26);
}
function l2Escolhe(id){const it=l2Itens().find(i=>i.id===id);if(!it)return;l2.id=id;l2.conf=0;l2.levou='';l2.novo=1;const G=l2G();l2.pag=Math.floor(G.findIndex(x=>x.id===id)/l2Grade(G.length)[1]);l2.boneco?.olha(l2Celular()?.2:.8);sfx('hover');l2Pinta();$(`[data-l2i="${CSS.escape(id)}"]`)?.focus({preventScroll:true});const f=l2F();l2Fala(it.foi?'Essa já saiu da minha mão. Não tem outra, e eu não digo com quem tá.':l2Comenta(it,f,f?l2Motivo(f,it):''),lojaRank(it.rank)==='S'?'seco':'fala')}
/* motivo de não poder levar. Encomenda cobra só o sinal na hora */
const l2Motivo=(f,it)=>it._a==='enc'?(it.foi?'Já saiu daqui.':motivoCompra(f,{...it,preco:it.sinal,estoque:1},1)):motivoCompra(f,it,1);
function l2Grade(n){const c=Math.max(2,Math.min(l2Celular()?4:6,Math.ceil(n/3)));return [c,c*3]}
/* quanto o item muda na ficha, pra barra: [antes, depois, nome] */
function l2Muda(f,it){
  if(!f)return null;const a=attrs(f),s=lojaSnap(it);
  if(lojaVeste(it)==='arma'){const e=equipLoja(f,'arma');return [Math.round(10*(a[e?e.at:'agi']||0)*(e?e.peso:1)),Math.round(10*(a[s.at]||0)*s.peso),'Dano de arma',e?f.equipArma:'arma comum']}
  if(it.cat==='armadura'){const e=equipLoja(f,'armadura');return [(e?e.mult:0)*(a.con||0),s.mult*(a.con||0),'Resistência da armadura',e?f.equipArmadura:'sem armadura']}
  return null;
}
function l2Barra(m){if(!m)return '';const [a,b,n,de]=m,T=Math.max(a,b,1)*1.08,mi=Math.min(a,b),d=b-a;
  return `<div class="l2Bar ${d<0?'cai':d>0?'sobe':''}"><span>${n}</span><i><u style="width:${mi/T*100}%"></u><s style="left:${mi/T*100}%;width:${Math.abs(d)/T*100}%"></s></i><b>${fmt(b)} <em>${d>0?'+':''}${d?fmt(d):'igual'}</em></b><small>hoje: ${fmt(a)}, ${esc(de)}</small></div>`}
function l2Pinta(){
  const R=l2R();if(!R)return;const f=l2F(),fu=l2Fu();if(l2.lado==='fundos'&&!fu)l2Frente(); /* o mestre fechou a porta com a pessoa lá dentro */
  const L=fichasDaLoja(),M=ehMestre(),T=l2Itens(),FN=l2.lado==='fundos';if(l2.tipo&&!lojaDaFamilia(T,l2.cat,l2.tipo).length)l2.tipo='';
  const G=l2G(T),[cols,porP]=l2Grade(G.length),pgs=Math.max(1,Math.ceil(G.length/porP));l2.pag=Math.max(0,Math.min(pgs-1,l2.pag));
  if(l2.id&&!G.some(i=>i.id===l2.id))l2.id='';const it=G.find(i=>i.id===l2.id)||null;R.classList.toggle('temItem',!!it);R.classList.toggle('fundos',FN);
  $('#l2Topo',R).innerHTML=`<h2>${FN?'Mercado Negro':'Loja ninja'}</h2>${f?`<div class="l2Cart"><img src="${esc(retratoDe(f,'menu'))}" alt=""><span>${L.length>1?`<select id="l2Quem2" aria-label="Quem tá comprando">${L.map(x=>`<option value="${esc(x.id)}"${x.id===f.id?' selected':''}>${esc(x.nome)}</option>`).join('')}</select>`:`<small>${esc(f.nome)}</small>`}<b>${lojaRyo(f.ryo)}</b></span></div>`:''}
    <span class="l2Bts">${l2Conta()?`<button type="button" id="l2Cesta">Cesta <b>${l2Conta()}</b></button>`:''}${M?'<button type="button" id="l2Balc">Balcão</button><button type="button" id="l2Ed">Itens</button><button type="button" id="l2Falas">Falas</button>':'<button type="button" id="l2Lista">Ver em lista</button>'}<button type="button" id="l2X" aria-label="Sair da loja">✕</button></span>`;
  const aba=(k,v,on,x='')=>`<button type="button" ${x||`data-l2c="${k}"`} class="${on?'on':''}" aria-pressed="${!!on}"><i aria-hidden="true">${v.kj}</i><span>${v.n}</span></button>`;
  $('#l2Abas',R).innerHTML=FN?Object.entries(FUNDOS_ABAS).map(([k,v])=>aba(k,k==='ped'&&fu.peds.length?{...v,n:`${v.n} (${fu.peds.filter(n=>!['entregue','recusou'].includes(n.st)).length})`}:v,k===l2.cat)).join('')+aba('',{kj:'表',n:'Voltar'},0,'data-l2lado="frente"')
    :Object.entries(LOJA_CATS).map(([k,v])=>aba(k,v,k===l2.cat)).join('')+(fu?aba('',{kj:'裏',n:'Fundos'},0,`data-l2lado="fundos" aria-label="Fundos: Mercado Negro"${fu.peds.some(n=>n.st==='chegou')?' data-tem':''}`):'');
  {const A=$('#l2Abas',R),o=$('.on',A);if(o&&A.scrollWidth>A.clientWidth)A.scrollLeft=o.offsetLeft-A.clientWidth/2+o.offsetWidth/2}
  {const B=$('#l2Tipos',R),ks=FN?[]:lojaFamilias(T,l2.cat),x=B.scrollLeft;B.hidden=ks.length<2;B.innerHTML=B.hidden?'':[{k:'',n:'Tudo',q:T.filter(i=>i.cat===l2.cat).length},...ks].map(({k,n,q})=>`<button type="button" data-l2t="${esc(k)}" class="${k===l2.tipo?'on':''}" aria-pressed="${k===l2.tipo}">${esc(n)}<small>${q}</small></button>`).join('');B.scrollLeft=x}
  const V=G.slice(l2.pag*porP,(l2.pag+1)*porP);
  $('#l2Est',R).classList.toggle('temPag',pgs>1);$('#l2Est',R).classList.toggle('papeis',FN&&l2.cat==='ped');$('#l2Est',R).innerHTML=FN&&l2.cat==='ped'?fundosPedidos(fu,f):[0,1,2].map(r=>`<div class="l2And" style="--n:${cols}">${V.slice(r*cols,(r+1)*cols).map(x=>{const zero=x.foi||typeof x.estoque==='number'&&x.estoque<=0,rk=lojaRank(x.rank);
    return `<button type="button" class="l2P r-${rk}${x.id===l2.id?' on':''}${zero?' zero':''}" data-l2i="${esc(x.id)}" aria-pressed="${x.id===l2.id}" aria-label="${esc(x.n)}, rank ${rk}, ${x.foi?'já saiu':zero?'acabou por hoje':lojaRyo(x.preco)+(typeof x.estoque==='number'?', restam '+x.estoque:', por encomenda')}"><img src="${esc(lojaArte(x))}" alt="" loading="lazy"><em><i>${rk}</i>${x.foi?'já saiu':zero?'acabou':fmt(Math.round(+x.preco||0))}</em>${!zero&&typeof x.estoque==='number'?`<u class="l2Qt${x.estoque===1?' ult':''}">×${x.estoque}</u>`:''}</button>`}).join('')}</div>`).join('')
    +(G.length?'':`<p class="l2Vazio">${FN?(l2.cat==='enc'?'Ninguém me falou de peça grande ainda. Volta outro dia.':'Hoje não entrou nada por aqui.'):'Prateleira vazia hoje. Amanhã o velho abre outra caixa.'}</p>`)+(pgs>1?`<div class="l2Pag"><button type="button" data-l2p="-1" ${l2.pag?'':'disabled'} aria-label="Prateleira anterior">◀</button><b>${l2.pag+1}/${pgs}</b><button type="button" data-l2p="1" ${l2.pag<pgs-1?'':'disabled'} aria-label="Próxima prateleira">▶</button></div>`:'');
  const B=$('#l2Item',R);if(!it){B.innerHTML=`<p class="l2Nada">${FN&&l2.cat==='ped'?'O velho anota tudo em papel que queima fácil.':'Toca num item da estante pra ver de perto.'}</p>`;return}
  const enc=it._a==='enc',tag=[lojaTipoNome(it),l2RarN[lojaRaridade(it)],LOJA_COLECOES[it.colecao]||''].filter(Boolean).join(' · ');
  const mot=f?l2Motivo(f,it):(M?'Nenhuma ficha na mesa.':'Vincule sua ficha em Conta pra comprar.'),rk=lojaRank(it.rank),q=Math.max(1,Math.round(+it.q||1)),mu=l2Muda(f,it),nota=lojaLivroNota(f,it),pagas=enc?it.sinal:Math.round(+it.preco||0),ef=lojaEfeito({loja:lojaSnap(it)},f?attrs(f):null),preco=Math.round(+it.preco||0),tem=f&&(f.itens||[]).find(x=>x&&x.n===it.n&&x.loja?.id===it.id&&+x.q>0),eq=tem&&lojaVeste(it)&&f[lojaVeste(it)==='arma'?'equipArma':'equipArmadura']!==it.n;
  B.innerHTML=`<button type="button" class="l2Volta" id="l2Volta" aria-label="Voltar pra estante">✕</button><figure class="r-${rk}${l2.novo?' entra':''}"><button type="button" class="l2Ve" id="l2Lupa" aria-label="Ver ${esc(it.n)} de perto"><img src="${esc(lojaArteG(it))}" alt="" onerror="this.onerror=null;this.src='${esc(lojaArte(it))}'"></button><i aria-label="Rank ${rk}">${rk}</i>${l2.levou===it.id?'<b class="l2Carimbo" aria-hidden="true">売<small>vendido</small></b>':''}${M&&lojaPodeEditar()?`<label class="l2Tf">${imgOk(it.img)?'Trocar foto':'Pôr foto'}<input type="file" accept="image/*" data-l2f="${esc(it.id)}" hidden></label>`:''}</figure>${M&&imgOk(it.img)?`<button type="button" class="l2Tx0" data-l2fx="${esc(it.id)}">Voltar pro desenho</button>`:''}
    <div class="l2Tx"><h3>${esc(it.n)}${q>1?` <small>vem ${q}</small>`:''}</h3><small class="l2Tag">${esc(tag)}</small><p>${esc(it.txt||'')}</p>${l2Barra(mu)}${ef?`<p class="l2Ef">${esc(ef)}</p>`:''}${nota?`<p class="l2Nota">${esc(nota)}</p>`:''}</div>
    <div class="l2Caixa"><b class="l2Preco">${lojaRyo(preco)}</b>${enc?`<small>sinal de ${lojaRyo(it.sinal)}, resposta em ${it.dias} ${it.dias===1?'dia':'dias'}</small>`:''}${f&&!mot?`<small>sobra ${lojaRyo((+f.ryo||0)-pagas)}</small>`:`<small class="nao">${esc(mot)}</small>`}${!enc&&it.estoque>0?`<small class="${it.estoque===1?'nao':''}">${it.estoque===1?'última de hoje':`restam ${it.estoque} hoje`}</small>`:''}${tem?`<small>você tem ${+tem.q}</small>`:''}
      ${eq?`<button type="button" id="l2Equipa">${it.cat==='arma'?'Empunhar':'Vestir'}</button>`:''}<button type="button" id="l2Compra" class="pri${l2.conf?' conf':''}" ${mot?'disabled':''}>${l2.conf?(enc?'Pagar o sinal':'Confirmar compra'):enc?'Encomendar':tem?'Comprar outro':'Comprar'}</button>${!enc&&!mot?`<button type="button" class="l2Mais" id="l2PoeC">${l2.cesta[it.id]?`Na cesta: ${l2.cesta[it.id]}. Pôr mais`:'Pôr na cesta'}</button>`:''}</div>`;l2.novo=0;
}
async function l2Compra(b){
  const f=l2F(),it=l2Itens().find(i=>i.id===l2.id&&(l2.lado!=='fundos'||i._a===l2.cat));if(!f||!it||lojaIndo)return;const enc=it._a==='enc';
  if(!l2.conf){l2.conf=1;l2Pinta();$('#l2Compra')?.focus({preventScroll:true});l2Fala(enc?`${lojaRyo(it.sinal)} agora, o resto quando chegar. Se eu não achar, devolvo o sinal. Fechado?`:`${lojaRyo(it.preco)} por ${it.n}. Fechado?`,'fala');return}
  l2.conf=0;b.disabled=true;if(enc)return fundosEncomenda(f,it);
  const r=await compraLoja(f,[{id:it.id,q:1}],[it]);if(!l2R())return;
  if(r?.ok)l2.levou=it.id;l2Pinta();$(l2.levou?'#l2Equipa':'#l2Compra')?.focus({preventScroll:true});
  if(r?.abriu)return setTimeout(fundosCena,comEfeitos()?900:0);
  l2Fala(r?.ok?l2Vendeu(it):r?'Tô sem linha com a vila. Anotei teu pedido, o mestre resolve.':'Ih, deu ruim no caixa. Confere e tenta de novo.',r?.ok?'feliz':'seco');
}
const l2Vendeu=it=>l2Txt(it.falaCompra)||(it.cat==='livro'?'Vendido. Já mandei avisar teu mestre que vem aluno esforçado.':l2Um(['Negócio fechado. Não aceito devolução, nem fantasma reclamando.','Vendido! Usa com juízo. Ou sem, mas longe da minha porta.','Prazer fazer negócio. Volta vivo que eu dou desconto. Mentira.']));
/* ---------- cesta: vários itens, um pagamento só ---------- */
const l2Conta=()=>Object.values(l2.cesta).reduce((a,b)=>a+b,0);
const l2TudoAqui=()=>[...lojaFrente(),...(l2Fu()?.itens||[])];
function l2PoeCesta(){
  const it=l2Itens().find(i=>i.id===l2.id&&i._a!=='enc');if(!it)return;const q=(l2.cesta[it.id]||0)+1;
  if(q>it.estoque)return l2Fala(`Só tem ${it.estoque} hoje. Não adianta me olhar assim.`,'seco');
  if(!l2.cesta[it.id]&&Object.keys(l2.cesta).length>=LOJA_CESTA_MAX)return l2Fala('Essa cesta não é carroça. Fecha essa e pega outra.','seco');
  l2.cesta[it.id]=q;sfx('hover');l2Pinta();$('#l2PoeC')?.focus({preventScroll:true});l2Fala(q>1?`Mais um. ${q} na conta.`:'Separei. Quando terminar de escolher, a gente soma tudo.','fala');
}
function l2AbreCesta(){
  const m=modal('<div id="l2CestaC"></div>');m.classList.add('l2Folha');
  const pinta=()=>{
    const f=l2F(),T=l2TudoAqui();for(const id of Object.keys(l2.cesta)){const i=T.find(x=>x.id===id),q=Math.min(l2.cesta[id],i?.estoque||0);if(q>0)l2.cesta[id]=q;else delete l2.cesta[id]}
    const L=Object.entries(l2.cesta).map(([id,q])=>[T.find(x=>x.id===id),q]),total=L.reduce((n,[i,q])=>n+Math.round(+i.preco||0)*q,0),falta=total-(+f?.ryo||0),C=$('#l2CestaC',m);l2Pinta();
    C.innerHTML=`<h2>Cesta de ${esc(l2Nome(f)||'ninguém')}</h2>${L.length?`<ul class="l2Cs">${L.map(([i,q])=>`<li><img src="${esc(lojaArte(i))}" alt=""><span><b>${esc(i.n)}</b><small>${lojaRyo(i.preco)} cada, restam ${i.estoque}</small></span><span class="l2Mm"><button type="button" class="bt mini" data-c="${esc(i.id)}" data-v="-1" aria-label="Tirar um ${esc(i.n)}">−</button><b>${q}</b><button type="button" class="bt mini" data-c="${esc(i.id)}" data-v="1" ${q>=i.estoque?'disabled':''} aria-label="Mais um ${esc(i.n)}">+</button></span></li>`).join('')}</ul>
      <p class="l2Soma"><b>${lojaRyo(total)}</b><small>${falta>0?`faltam ${lojaRyo(falta)}`:`sobra ${lojaRyo(-falta)}`}</small></p>`:'<p class="trv">Cesta vazia.</p>'}
      <div class="ljPe">${L.length?`<button type="button" class="bt pri" id="l2Paga" ${falta>0||!f?'disabled':''}>Levar tudo</button>`:''}<button type="button" class="bt" data-fecha>Continuar olhando</button></div>`;
    $$('[data-c]',C).forEach(b=>b.onclick=()=>{l2.cesta[b.dataset.c]+=+b.dataset.v;pinta()});
    const p=$('#l2Paga',C);if(p)p.onclick=async()=>{
      p.disabled=true;const r=await compraLoja(f,L.map(([i,q])=>({id:i.id,q})),L.map(x=>x[0]));if(!r){if(m.isConnected)pinta();return}
      l2.cesta={};m.remove();if(!l2R())return;l2Pinta();if(r.abriu)return fundosCena();
      l2Fala(r.ok?(L.length>1?'Fechou a conta. Gosto de cliente que sabe o que quer.':l2Vendeu(L[0][0])):'Tô sem linha com a vila. Anotei teu pedido, o mestre resolve.','feliz');
    };
  };pinta();
}
/* ficha técnica completa, só com o que o item tem */
const l2Ficha=it=>{const f=l2F(),F=lojaFicha(it,f?attrs(f):null);return [['Tipo',F.tipo],['Raridade',F.raridade],['Coleção',F.colecao],['Pede',F.requisito==='Nenhum'?'':F.requisito],['Dado',F.dado],['Efeito',F.efeito],['Alcance',F.alcance],['Custo',F.custo],['Limite',F.limite]].filter(x=>x[1]).map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')};
/* ver de perto: o desenho grande e a ficha técnica */
function l2Lupa(){
  const it=l2Itens().find(i=>i.id===l2.id);if(!it)return;
  const m=modal(`<figure class="l2Perto r-${lojaRank(it.rank)}"><img src="${esc(lojaArteG(it))}" alt="${esc(it.n)}"><figcaption><h2>${esc(it.n)}</h2>${it.txt?`<p>${esc(it.txt)}</p>`:''}<dl class="l2Fic">${l2Ficha(it)}</dl></figcaption></figure><div class="ljPe"><button type="button" class="bt" data-fecha>Voltar</button></div>`);
  m.classList.add('l2Folha');
}
/* ---------- mestre: nome, saudação e o que cada coisa escondida conta ---------- */
function l2Editor(){
  const c=LOJA||{},fotos={...(c.fotos||{})},F=(k,n)=>`<div class="l2Ft" data-ft="${k}"><span></span><div><b>${n}</b><label class="bt mini">Escolher foto<input type="file" accept="image/*" hidden></label><button type="button" class="bt mini" data-tira>Usar o desenho</button></div></div>`;
  const pad=k=>k==='fundo'?'assets/loja/fundo.webp':k==='dono'?'assets/loja/dono-normal.webp':'assets/loja/seg-'+k+'.webp';
  const m=modal(`<h2>Personalizar a loja</h2><p class="trv">Texto vazio e foto vazia usam o padrão. Pra pessoa e objeto, PNG com fundo transparente encaixa melhor; foto comum entra com moldura. A foto de cada item troca clicando nele na loja.</p>
   <div class="l2Form"><section>${F('dono','Vendedor')}<label>Nome<input data-k="nome" maxlength="40" value="${esc(c.dono?.nome||'')}" placeholder="Velho Genpachi"></label><label>Saudação ({nome} vira o nome do ninja)<input data-k="oi" maxlength="200" value="${esc(c.dono?.oi||'')}" placeholder="muda sozinha"></label></section>
   <section>${F('fundo','Cenário')}<label>Corvo do dia (uma frase por linha; ele pousa cada dia numa tela do site)<textarea data-k="corvo" rows="4" maxlength="3000" placeholder="${esc(L2_CORVO.join('\n'))}">${esc((Array.isArray(c.corvo)?c.corvo:[]).join('\n'))}</textarea></label></section>
   ${Object.entries(L2_SEG).map(([k,v])=>`<section>${F(k,v[0])}<label>O que o vendedor conta<textarea data-s="${k}" rows="2" maxlength="300" placeholder="${esc(v[1])}">${esc(c.seg?.[k]||'')}</textarea></label></section>`).join('')}</div>
   <div class="ljPe"><button type="button" class="bt pri" id="l2Salva">Salvar</button><button type="button" class="bt" data-fecha>Fechar</button></div>`);
  m.firstElementChild.classList.add('larga');let indo=0;
  $$('[data-ft]',m).forEach(B=>{const k=B.dataset.ft,p=()=>{$('span',B).innerHTML=`<img src="${esc(imgOk(fotos[k])||pad(k))}" alt="">`;$('[data-tira]',B).hidden=!fotos[k]};p();
    $('input',B).onchange=async e=>{const a=e.target.files[0];if(!a)return;indo++;$('#l2Salva',m).disabled=true;try{fotos[k]=await guardaImg(a,k==='fundo'?1600:900);p()}catch(x){toast(x.message)}indo--;$('#l2Salva',m).disabled=indo>0};
    $('[data-tira]',B).onclick=()=>{delete fotos[k];p()}});
  $('#l2Salva',m).onclick=()=>{const d=lojaEditavel(),v=k=>$(`[data-k="${k}"]`,m).value.trim();d.dono={nome:v('nome'),oi:v('oi')};d.seg={};$$('[data-s]',m).forEach(t=>{if(t.value.trim())d.seg[t.dataset.s]=t.value.trim()});d.corvo=v('corvo').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,30);d.fotos=fotos;salvaLoja();m.remove();const fid=lojaEst.fid;l2.boneco?.fecha();l2R()?.remove();abreLoja(fid);toast('Loja salva')};
}
/* ---------- segredos fora da loja ---------- */
/* o corvo pousa por dia numa tela diferente; tocar nele deixa uma frase e ele some até amanhã */
const CORVO_ONDE=['fichas','mapa','compendio','cronica','rede','jornal','conta'];
const corvoDia=()=>{const d=new Date();return d.getFullYear()*372+d.getMonth()*31+d.getDate()};
function corvoPousa(nome){
  document.getElementById('corvoDia')?.remove();const d=corvoDia();if(nome!==CORVO_ONDE[(d*5+3)%CORVO_ONDE.length]||segLidos()['corvo-'+d])return;
  const b=document.createElement('button');b.type='button';b.id='corvoDia';b.setAttribute('aria-label','Um corvo');b.style.setProperty('--x',(12+d*37%70)+'%');
  b.innerHTML='<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M4 21c5-1 8-4 11-8 4-5 12-6 16-1 2 3 3 6 7 8 8 4 16 8 23 16-8 0-13-1-18-4-3 4-8 6-14 6l1 5 4 1-9 2 1-8c-8-2-13-8-13-15l-9-2z"/><circle cx="18" cy="15" r="1.6" fill="#e8b54a"/></svg>';
  b.onclick=()=>{const L=Array.isArray(LOJA?.corvo)&&LOJA.corvo.length?LOJA.corvo:L2_CORVO;segAcha('corvo-'+d);b.classList.add('voa');sfx('corte');setTimeout(()=>b.remove(),900);segPapel(L[d%L.length])};
  document.body.append(b);
}
function segPapel(t){document.querySelector('.segPapel')?.remove();const p=document.createElement('div');p.className='segPapel';p.setAttribute('role','status');p.textContent=t;document.body.append(p);const f=()=>p.remove();p.onclick=f;setTimeout(f,7500)}
{const i0=ir;ir=function(nome){const r=i0.apply(this,arguments);try{corvoPousa(nome)}catch(e){}return r}}
/* "KAI" desfaz genjutsu: digitando em qualquer tela, ou tocando 5 vezes no selo 混 do título */
function kai(){const R=document.documentElement;if(R.classList.contains('kai'))return;segAcha('kai');sfx('gongo');const k=document.createElement('div');k.className='kaiTela';k.setAttribute('aria-hidden','true');k.textContent='解';document.body.append(k);if(comEfeitos())R.classList.add('kai');setTimeout(()=>{R.classList.remove('kai');k.remove();segPapel('Genjutsu desfeito. Continua tudo igual. Ou era isso que ele queria que você achasse.')},1100)}
{let s='';addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable]')||e.key.length!==1){s='';return}s=(s+e.key.toLowerCase()).slice(-3);if(s==='kai'){s='';kai()}});
 let n=0,t=0;document.querySelector('.tSeloMini')?.addEventListener('click',()=>{const a=Date.now();n=a-t<700?n+1:1;t=a;if(n>=5){n=0;kai()}})}
