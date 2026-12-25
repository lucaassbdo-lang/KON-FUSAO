/* =====================================================================
   VISUAL v6: camarim do ninja. Catálogo de peças (SVG/CSS/kanji), prévia
   viva, conjuntos, código do estilo e aplicação na ficha.
   Tudo mora em f.est. Campo vazio = ficha igual à de antes.
   ORDEM DAS LISTAS: só acrescente no fim (o código do estilo usa a posição).
   ===================================================================== */
const VZ_MOLDURA=[['','Da patente','a moldura de sempre'],['madeira','Madeira','cantoneira de metal'],['ferro','Ferro','chapa rebitada'],['laca','Laca','filete dourado'],['kunai','Kunai','uma de cada lado'],['shuriken','Shuriken','nos quatro cantos'],['corda','Corda sagrada','papel dobrado'],['bambu','Bambu','varas amarradas'],['rolo','Rolo','varas em cima e embaixo'],['selos','Selos','papéis colados'],['chamas','Chamas','sobe pelos lados'],['ondas','Ondas','quebra embaixo'],['raio','Raio','borda quebrada'],['rocha','Rocha','pedra empilhada'],['vento','Vento','espirais'],['pincel','Pincel','um traço só'],['trelica','Treliça','porta de papel']];
const VZ_FUNDO=[['d-lua','Lua cheia','pinheiros e noite'],['d-monte','Montanhas','camadas de névoa'],['d-bambu','Bambuzal','luz entre as varas'],['d-ondas','Mar de escamas','ondas em arco'],['d-chuva','Telhados na chuva','janelas acesas'],['d-dunas','Dunas','sol baixo'],['d-portal','Portal no lago','reflexo na água'],['d-trovao','Tempestade','raio ao longe'],['d-brasa','Montanha de fogo','brasas no ar'],['d-selo','Círculo de selamento','traço de tinta'],['d-tinta','Círculo de pincel','papel e tinta'],['d-petala','Cerejeira','galho e pétalas']];
const VZ_EFEITO=[['','Nenhum','parado'],['folhas','Folhas','caem de lado'],['raios','Raios','piscam'],['nevoa','Névoa','passa devagar'],['areia','Areia','corre no vento'],['brasas','Brasas','sobem'],['corvos','Corvos','cruzam a cena'],['tinta','Tinta','mancha e some'],['chakra','Chakra','anéis de energia'],['petalas','Pétalas','caem girando'],['chuva','Chuva','fina'],['neve','Neve','lenta']];
const VZ_ONDE=[['ret','No retrato'],['cab','No cabeçalho'],['dois','Nos dois']];
const VZ_CARIMBO=[['','Da ficha','o selo de sempre'],['quadro','Quadrado','seu kanji'],['redondo','Redondo','seu kanji'],['hexa','Hexágono','seu kanji'],['losango','Losango','seu kanji'],['flor','Flor','seu kanji'],['gota','Gota','seu kanji'],['nuvem','Nuvem','seu kanji'],['octo','Octógono','seu kanji'],['pincel','Pincelada','seu kanji'],['segredo','Ultrassecreto','極秘'],['selado','Selado','封印'],['treino','Em treino','修行'],['semigual','Sem igual','無双']];
const VZ_CAR_TX={segredo:'極秘',selado:'封印',treino:'修行',semigual:'無双'};
const VZ_PLACA=[['','Pergaminho','a de sempre'],['tabua','Tábua','madeira pendurada'],['metal','Chapa','metal rebitado'],['pincel','Pincelada','tinta na sua cor'],['faixa','Faixa de luta','corte inclinado'],['cortina','Cortina','pano com fendas'],['laca','Laca','filete dourado'],['limpa','Só letra','sem fundo']];
const VZ_BANDA=[['','Sem protetor',''],['normal','Na testa','reto, no topo'],['riscado','Riscado','quem largou a vila'],['lado','Na lateral','pendurado no canto'],['ladorisco','Lateral riscado','torto e cortado'],['baixo','No pescoço','solto embaixo']];
const VZ_PANO=[['azul','Azul','#27406b'],['preto','Preto','#24222b'],['vermelho','Vermelho','#8e1f2d'],['verde','Verde','#2f5a3a'],['cor','Sua cor','']];
const VZ_ABAS=[['','Blocos','a de sempre'],['etiqueta','Etiqueta','papel de selo'],['lamina','Lâmina','inclinada'],['madeira','Plaquinha','madeira'],['selo','Selo redondo','kanji grande'],['linha','Linha','limpa']];
const VZ_PAPEL=[['','Liso','o de sempre'],['fibra','Fibra','fios do papel'],['quadro','Quadriculado','folha de treino'],['pauta','Pautado','linhas verticais'],['mancha','Manchado','chá derramado'],['escama','Ondas','arcos claros'],['queimado','Queimado','borda escura'],['nuvem','Nuvens','listras soltas']];
const VZ_TOM=[['','Do rolo',''],['arroz','Arroz','#fbf8ee'],['palha','Palha','#f0e0b4'],['cha','Chá verde','#dfe6c8'],['rosa','Pétala','#f3dcd8'],['ceu','Garoa','#dbe5ea'],['cinza','Cinza','#dedad4'],['barro','Barro','#e8cdb0']];
const VZ_TINTAS=['#1a1612','#16284a','#4a1220','#1c3a24','#4a2f12','#33204d'];
const VZ_DUPLAS=[['#ff6a13','#1e4e8c','Sol e mar'],['#d7263d','#e0b14a','Laca'],['#4cc3ff','#efe5cf','Gelo'],['#6fe0a0','#7a5230','Mata'],['#ffcf3a','#6a4bbf','Trovão'],['#b48cff','#d7263d','Ilusão'],['#e8b765','#a3402a','Deserto'],['#efe5cf','#d7263d','Papel e selo'],['#ff79c6','#8fd39a','Primavera'],['#9aa6b2','#4cc3ff','Aço']];
/* EST0 ganha os campos novos: assim "Voltar ao padrão" e est(f) já conhecem todos */
const VZ0={moldura:'',efeito:'',efeOnde:'ret',carimbo:'',placa:'',banda:'',pano:'azul',abas:'',cor2:'',papel:'',tom:'',tinta:'',zoom:100,px:50,py:50,titulo:'',frase:''};
Object.assign(EST0,VZ0);

/* ---------- leitura segura: a ficha de um player abre na tela dos outros ---------- */
function vzHex(v){return typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():''}
function vzTexto(v,n){return typeof v==='string'?[...v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()].slice(0,n).join(''):''}
function vzLimpa(bruto){
  const b=bruto&&typeof bruto==='object'&&!Array.isArray(bruto)?bruto:{},e={};
  /* campo que esta versão não conhece passa só se for inofensivo */
  for(const k of Object.keys(b)){const v=b[k];if(k==='__proto__')continue;
    if(typeof v==='boolean'||Number.isFinite(v)||(typeof v==='string'&&/^[\w .#%:-]{0,60}$/.test(v)))e[k]=v}
  const L=(k,lista,pad)=>{const v=b[k];e[k]=typeof v==='string'&&lista.some(x=>x[0]===v)?v:pad};
  const N=(k,a,z,pad)=>{const v=b[k];e[k]=typeof v==='number'&&Number.isFinite(v)?Math.max(a,Math.min(z,Math.round(v))):pad};
  L('rolo',ROLOS,'sapo');L('mus',TRILHAS,'menu');L('fonte',FONTES,'anton');L('layout',FICHA_LAYOUT,'registro');L('barra',FICHA_BARRA,'segmentada');
  e.retLado=b.retLado==='dir'?'dir':'esq';
  e.esconde=Array.isArray(b.esconde)?b.esconde.filter(x=>typeof x==='string'&&/^[\w-]{1,20}$/.test(x)).slice(0,20):[];
  e.img=typeof b.img==='string'&&(/^data:image\/(webp|png|jpeg|gif);base64,[a-z0-9+/=]+$/i.test(b.img)||/^assets\/[\w./-]+$/.test(b.img))?b.img:'';
  e.fundo=b.fundo==='img'?(e.img?'img':'padrao'):[...FUNDOS,...VZ_FUNDO].some(x=>x[0]===b.fundo)?b.fundo:'padrao';
  N('luz',20,120,70);N('blur',0,14,0);N('vin',0,90,40);N('zoom',100,250,100);N('px',0,100,50);N('py',0,100,50);
  e.kanji=vzTexto(b.kanji,2);e.titulo=vzTexto(b.titulo,40);e.frase=vzTexto(b.frase,120);
  e.cor=vzHex(b.cor);e.cor2=vzHex(b.cor2);e.tinta=vzHex(b.tinta);
  L('moldura',VZ_MOLDURA,'');L('efeito',VZ_EFEITO,'');L('efeOnde',VZ_ONDE,'ret');L('carimbo',VZ_CARIMBO,'');L('placa',VZ_PLACA,'');
  L('banda',VZ_BANDA,'');L('pano',VZ_PANO,'azul');L('abas',VZ_ABAS,'');L('papel',VZ_PAPEL,'');L('tom',VZ_TOM,'');
  return e;
}
const vzEst=f=>vzLimpa(Object.assign({},EST0,f?.est||{}));
function vzTitulo(f){return vzEst(f).titulo}
function vzFrase(f){return vzEst(f).frase}

/* ---------- cor ---------- */
const vzRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const vzMix=(a,b,t)=>{const A=vzRGB(a),B=vzRGB(b);return '#'+A.map((x,i)=>Math.round(x+(B[i]-x)*t).toString(16).padStart(2,'0')).join('')};
const vzLum=h=>{const [r,g,b]=vzRGB(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const vzContr=(a,b)=>{const x=vzLum(a),y=vzLum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const vzSobre=h=>vzContr(h,'#14110d')>=vzContr(h,'#fff8ea')?'#14110d':'#fff8ea';
const vzTomHex=e=>VZ_TOM.find(x=>x[0]===e.tom)?.[2]||'#f3eedc';
/* tinta clara demais no papel vira ilegível: escurece até dar 7:1 */
function vzTintaOk(h,papel){let t=h;for(let i=0;i<20&&vzContr(t,papel)<7;i++)t=vzMix(t,'#000000',.15);return t}
const vzCores=e=>[e.cor||'#ff6a13',e.cor2||'#e0b14a'];
const vzSorteio=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};
const vzN=n=>Math.round(n*10)/10;

/* ---------- molduras: 330×440, a foto ocupa 15..315 × 20..420 ---------- */
const VZ_SVG_CACHE=new Map();
function vzMoldura(id,c1,c2){
  if(!id)return '';
  const chave=id+c1+c2;if(VZ_SVG_CACHE.has(chave))return VZ_SVG_CACHE.get(chave);
  const anel=(o,i,cor,x='')=>`<path fill-rule="evenodd" fill="${cor}" ${x} d="M${o} ${o}H${330-o}V${440-o}H${o}ZM${i} ${i+4}V${436-i}H${330-i}V${i+4}Z"/>`;
  const fio=(m,cor,w=3)=>`<rect x="${m}" y="${m+3}" width="${330-2*m}" height="${434-2*m}" fill="none" stroke="${cor}" stroke-width="${w}"/>`;
  const cantos=(d)=>[[0,0,1,1],[330,0,-1,1],[0,440,1,-1],[330,440,-1,-1]].map(([x,y,a,b])=>`<g transform="translate(${x} ${y}) scale(${a} ${b})">${d}</g>`).join('');
  const esc1=vzMix(c1,'#000000',.45),cl1=vzMix(c1,'#ffffff',.4),r=vzSorteio(id.length*977+13);
  let d='';
  if(id==='madeira'){d=anel(4,30,'#6d4526')+fio(6,'#2c1a0d',5)+fio(28,'#2c1a0d',4);
    for(let i=0;i<9;i++){const y=50+i*40;d+=`<path d="M12 ${y}q6 ${10+r()*12} 1 ${24}M${312+r()*5} ${y+8}q-5 12 1 26" stroke="#3f2614" stroke-width="2.5" fill="none"/>`}
    for(let i=0;i<5;i++)d+=`<path d="M${50+i*48} ${13+r()*5}q14 4 30 0M${54+i*46} ${424+r()*4}q14 -4 30 0" stroke="#3f2614" stroke-width="2.5" fill="none"/>`;
    d+=cantos(`<path d="M0 0H74L62 34H36V60L0 76Z" fill="${c2}" stroke="#1d130a" stroke-width="4"/><circle cx="17" cy="17" r="5" fill="#1d130a"/><circle cx="51" cy="17" r="4" fill="#1d130a"/><circle cx="17" cy="53" r="4" fill="#1d130a"/>`)}
  else if(id==='ferro'){d=anel(2,30,'#59636d')+fio(5,'#1b2026',4)+fio(28,'#20262c',4)+fio(10,'#a9b4be',2.5);
    for(let i=0;i<5;i++)d+=[17,313].map(x=>`<circle cx="${x}" cy="${40+i*90}" r="6.5" fill="#c5ced6" stroke="#20262c" stroke-width="3"/>`).join('');
    d+=cantos(`<path d="M0 0H66L0 70Z" fill="#7f8b96" stroke="#1b2026" stroke-width="4"/><path d="M10 10H40L10 42Z" fill="${c1}"/>`)+'<path d="M302 130l22 26M300 142l14 18M8 300l20 -24" stroke="#d9e0e6" stroke-width="3"/>'}
  else if(id==='laca'){d=anel(2,30,vzMix(c1,'#200508',.38))+fio(4,'#160507',4)+fio(12,c2,4)+fio(28,c2,3);
    d+=cantos(`<path d="M0 0H80Q78 22 56 22Q54 44 34 40Q38 62 22 62Q20 84 0 84Z" fill="${vzMix(c1,'#200508',.6)}" stroke="${c2}" stroke-width="4"/><circle cx="20" cy="22" r="8" fill="${c2}"/>`)}
  else if(id==='kunai'){const k=`<path d="M0 -150L17 -62L6 -34H-6L-17 -62Z" fill="#454c57" stroke="#111318" stroke-width="4"/><path d="M0 -150V-38L-17 -62Z" fill="#8d97a4"/><rect x="-6" y="-34" width="12" height="82" fill="#e9dcc0" stroke="#111318" stroke-width="3"/><path d="M-6 -20l12 10M-6 -4l12 10M-6 12l12 10M-6 28l12 10" stroke="${c1}" stroke-width="5"/><circle cx="0" cy="63" r="12" fill="none" stroke="#454c57" stroke-width="7"/>`;
    d=anel(8,19,'#16161c')+fio(18,c1,4)+`<g transform="translate(17 235) scale(1.25)">${k}</g><g transform="translate(313 205) rotate(180) scale(1.25)">${k}</g>`}
  else if(id==='shuriken'){const s=`<g transform="translate(24 28) rotate(14)"><path d="M0 -46L10 -10L46 0L10 10L0 46L-10 10L-46 0L-10 -10Z" fill="#4b5360" stroke="#0f1115" stroke-width="4"/><path d="M0 -46L0 0L46 0L10 -10ZM0 46L0 0L-46 0L-10 10Z" fill="#a3adba"/><circle r="8" fill="#0f1115"/><circle r="4" fill="${c1}"/></g>`;
    d=anel(8,20,'#17171d')+fio(8,c2,3)+fio(20,c1,4)+cantos(s)}
  else if(id==='corda'){const c=(p,w)=>`<path d="${p}" fill="none" stroke="#4d3815" stroke-width="${w+6}" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#d3b06a" stroke-width="${w}" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#7d5f28" stroke-width="${w}" stroke-dasharray="4 12"/>`;
    const papel=(x,y)=>`<path d="M${x} ${y}h22l-8 24h16l-8 24h14l-20 34l2 -24h-16l8 -24h-16z" fill="#fbf7ea" stroke="#6d6250" stroke-width="2.5"/>`;
    d=c('M15 22V424',12)+c('M315 22V424',12)+c('M15 424H315',12)+papel(62,40)+papel(150,54)+papel(236,40)+c('M4 14Q165 72 326 14',22)+`<circle cx="12" cy="18" r="17" fill="${c1}" stroke="#4d3815" stroke-width="4"/><circle cx="318" cy="18" r="17" fill="${c1}" stroke="#4d3815" stroke-width="4"/>`}
  else if(id==='bambu'){const v=(x,y,w,h,vert)=>{let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#6f9a4b" stroke="#22351a" stroke-width="4"/>`+(vert?`<rect x="${x+5}" y="${y+4}" width="4" height="${h-8}" fill="#b9d58a"/>`:`<rect x="${x+4}" y="${y+5}" width="${w-8}" height="4" fill="#b9d58a"/>`);
      for(let i=1;i<(vert?6:4);i++)s+=vert?`<path d="M${x-2} ${y+h*i/6+(x>99?18:0)}h${w+4}" stroke="#22351a" stroke-width="5"/>`:`<path d="M${x+w*i/4} ${y-2}v${h+4}" stroke="#22351a" stroke-width="5"/>`;return s};
    d=v(0,12,330,20)+v(0,408,330,20)+v(8,0,20,440,1)+v(302,0,20,440,1)+cantos(`<path d="M2 6L36 38M36 6L2 38M2 14L28 40M10 4L38 30" stroke="${c1}" stroke-width="6"/>`)}
  else if(id==='rolo'){const v=y=>`<rect x="12" y="${y}" width="306" height="28" fill="${vzMix(c1,'#1a0f08',.35)}" stroke="#1a0f08" stroke-width="4"/><rect x="12" y="${y+5}" width="306" height="5" fill="${cl1}" opacity=".6"/>${[0,306].map(x=>`<rect x="${x}" y="${y-5}" width="24" height="38" rx="5" fill="${c2}" stroke="#1a0f08" stroke-width="4"/>`).join('')}`;
    d='<path d="M10 28H30V412H10ZM300 28H320V412H300Z" fill="#eadfc2" stroke="#8d7a52" stroke-width="3"/>'+Array.from({length:12},(_,i)=>`<path d="M14 ${46+i*31}l12 14M304 ${60+i*31}l12 -14" stroke="${c1}" stroke-width="4"/>`).join('')+v(4)+v(408)}
  else if(id==='selos'){const s=(x,y,g)=>`<g transform="translate(${x} ${y}) rotate(${g})"><rect x="-19" y="-48" width="38" height="96" fill="#f6edd4" stroke="#54442c" stroke-width="3"/><path d="M-10 -36H10M0 -36V-20L-9 -8L9 2L-9 13L9 24L0 36" fill="none" stroke="${c1}" stroke-width="5"/></g>`;
    d=anel(11,17,'#1a1612')+fio(18,c1,3)+s(26,52,-14)+s(305,46,11)+s(20,384,9)+s(306,390,-12)+s(16,220,-3)+s(315,214,4)}
  else if(id==='chamas'){const L=(cor,k,s)=>{const q=vzSorteio(s);let p='M8 436';for(let i=0;i<9;i++){const x=8+i*35,h=(i<2||i>6?150:58)*k*(.75+q()*.5);p+=`Q${vzN(x-6)} ${vzN(436-h*.5)} ${vzN(x+17+(i<4?-8:8))} ${vzN(430-h)}Q${vzN(x+20)} ${vzN(436-h*.35)} ${x+35} ${vzN(428-h*.15)}`}return `<path d="${p}V438H8Z" fill="${cor}"/>`};
    d=anel(8,18,esc1)+fio(18,c1,3)+L(esc1,1.25,71)+L(c1,1,99)+L(c2,.55,45)+`<path d="M8 10Q30 40 20 86Q8 70 6 50ZM322 10Q300 40 310 86Q322 70 324 50Z" fill="${c1}"/>`}
  else if(id==='ondas'){const o=(y,cor,des)=>{let s='';for(let i=-1;i<6;i++){const x=i*66+des;s+=`<path d="M${x} ${y+60}Q${x+6} ${y} ${x+42} ${y}Q${x+66} ${y+2} ${x+60} ${y+22}Q${x+50} ${y+10} ${x+40} ${y+18}Q${x+36} ${y+44} ${x+70} ${y+60}Z" fill="${cor}" stroke="#fbf7ea" stroke-width="3"/>`}return s};
    d=anel(8,18,esc1)+fio(18,c1,3)+`<svg x="6" y="330" width="318" height="106" viewBox="6 330 318 106">${o(352,esc1,-20)}${o(382,c1,10)}<rect y="430" width="330" height="20" fill="${c1}"/></svg>`+`<path d="M8 72Q44 66 40 34Q34 14 18 26Q30 30 24 42Q16 48 8 40ZM322 72Q286 66 290 34Q296 14 312 26Q300 30 306 42Q314 48 322 40Z" fill="${c1}" stroke="#fbf7ea" stroke-width="3"/>`}
  else if(id==='raio'){const z=(m,am,s)=>{const q=vzSorteio(s),P=[];const lado=(x0,y0,x1,y1,n,nx,ny)=>{for(let i=0;i<n;i++){const t=i/n,a=(i%2?am:-am)*(.5+q());P.push(vzN(x0+(x1-x0)*t+nx*a)+' '+vzN(y0+(y1-y0)*t+ny*a))}};lado(m,m,330-m,m,11,0,1);lado(330-m,m,330-m,440-m,15,1,0);lado(330-m,440-m,m,440-m,11,0,1);lado(m,440-m,m,m,15,1,0);return 'M'+P.join('L')+'Z'};
    d=`<path d="${z(16,9,31)}" fill="none" stroke="${esc1}" stroke-width="20" stroke-linejoin="bevel"/><path d="${z(16,9,31)}" fill="none" stroke="${c1}" stroke-width="10" stroke-linejoin="bevel"/><path d="${z(16,9,31)}" fill="none" stroke="#fffbe8" stroke-width="3.5"/>`+`<path d="M276 -4L322 0L300 46L330 44L268 128L286 72L258 74Z" fill="${c2}" stroke="#16120a" stroke-width="4"/>`}
  else if(id==='rocha'){const p=(x,y,w,h)=>{const q=()=>vzN(r()*9);return `<path d="M${x+q()} ${y+q()}L${x+w-q()} ${y+q()}L${x+w-q()/2} ${y+h-q()}L${x+q()} ${y+h-q()/2}Z" fill="${vzMix('#8a7a66',r()>.5?'#4d4338':'#b3a28a',r()*.7)}" stroke="#231d17" stroke-width="4"/>`};
    for(let i=0;i<8;i++)d+=p(-1,i*54,30+r()*9,58)+p(294-r()*3,i*54,36,58);
    for(let i=0;i<5;i++)d+=p(26+i*56,-1,60,28+r()*9)+p(26+i*56,404-r()*6,60,36);
    d+=`<path d="M20 300l14 20l-8 18M306 90l-12 22l10 14" fill="none" stroke="${c1}" stroke-width="5"/>`}
  else if(id==='vento'){const s=`<path d="M4 96C4 30 32 6 78 8C112 10 112 46 84 46C64 46 62 26 78 26M14 130C16 70 40 48 60 58C74 68 60 84 50 74" fill="none" stroke="#10151a" stroke-width="15" stroke-linecap="round"/><path d="M4 96C4 30 32 6 78 8C112 10 112 46 84 46C64 46 62 26 78 26" fill="none" stroke="${c1}" stroke-width="8" stroke-linecap="round"/><path d="M14 130C16 70 40 48 60 58C74 68 60 84 50 74" fill="none" stroke="${c2}" stroke-width="7" stroke-linecap="round"/>`;
    d=fio(14,'#10151a',9)+fio(14,c1,3)+cantos(s)}
  else if(id==='pincel'){d=`<path fill-rule="evenodd" fill="#12100e" d="M6 22Q60 2 170 8T326 6Q332 120 324 230T328 436Q230 430 150 436T4 430Q12 330 6 220T6 22ZM24 34Q22 150 27 230T22 412Q110 418 180 412T308 416Q304 320 309 220T306 26Q210 32 150 28T24 34Z"/><path d="M322 60l12 -4M324 80l14 2M2 380l-10 6M4 400l-12 0" stroke="#12100e" stroke-width="5"/><path d="M34 424Q120 432 210 422" stroke="${c1}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="300" cy="24" r="8" fill="${c1}"/><circle cx="318" cy="42" r="5" fill="${c1}"/><circle cx="40" cy="404" r="6" fill="#12100e"/>`}
  else if(id==='trelica'){d=anel(4,24,'#3a2618')+fio(24,'#1b110a',3);
    d+=cantos(`<path d="M22 24H104V38H36V120H22Z" fill="#f4ecd6" opacity=".92"/><path d="M22 60H60V24M22 92H36M88 24V38M44 38V76H36M60 48H74V38" stroke="#3a2618" stroke-width="6" fill="none"/><path d="M106 24V40H38V122H22" stroke="${c1}" stroke-width="4" fill="none"/>`)}
  VZ_SVG_CACHE.set(chave,d);return d;
}
const vzMolduraSVG=(e,x='')=>{const d=vzMoldura(e.moldura,...vzCores(e));return d?`<svg xmlns="http://www.w3.org/2000/svg" class="vzMold" viewBox="0 0 330 440" preserveAspectRatio="none" aria-hidden="true"${x}>${d}</svg>`:''};

/* ---------- carimbos: 100×100 ---------- */
const VZ_CAR_D={quadro:'M8 10L91 7L94 90L10 93Z',redondo:'M50 5A45 45 0 1 1 49.9 5Z',hexa:'M50 4L91 27V73L50 96L9 73V27Z',losango:'M50 2L98 50L50 98L2 50Z',
  flor:'M50 14C58 -4 84 6 78 26C98 24 104 50 86 58C98 74 78 94 62 82C58 100 34 98 36 82C18 92 0 72 14 58C-4 48 4 24 22 27C16 6 42 -4 50 14Z',
  gota:'M50 2C64 26 90 42 90 64A40 34 0 0 1 10 64C10 42 36 26 50 2Z',nuvem:'M22 78C-2 78 0 48 18 46C14 20 46 12 54 28C74 14 96 32 86 50C104 56 98 80 78 78Z',
  octo:'M30 5H70L95 30V70L70 95H30L5 70V30Z',pincel:'M4 26Q30 8 60 14T97 18Q90 34 96 50T92 84Q70 94 44 88T6 92Q12 70 5 56T4 26Z'};
function vzCarimbo(id,c1){
  if(!id)return '';const cor=vzMix(c1,'#000000',.12),tx=vzSobre(cor);
  if(VZ_CAR_TX[id])return `<path d="M24 4L78 6L76 96L22 94Z" fill="${cor}"/><path d="M30 11L71 12L70 89L29 88Z" fill="none" stroke="${tx}" stroke-width="3"/>`;
  return `<path d="${VZ_CAR_D[id]}" fill="${cor}"/>`+(id==='pincel'?'':`<path d="${VZ_CAR_D[id]}" transform="translate(50 50) scale(.86) translate(-50 -50)" fill="none" stroke="${tx}" stroke-width="3"/>`);
}
function vzCarimboSVG(e){
  if(!e.carimbo)return '';const cor=vzMix(vzCores(e)[0],'#000000',.12),tx=vzSobre(cor),k=[...(VZ_CAR_TX[e.carimbo]||e.kanji||'忍')];
  const vert=!!VZ_CAR_TX[e.carimbo],t=k.length>1?(vert?k.map((c,i)=>`<text x="50" y="${43+i*37}" font-size="34">${esc(c)}</text>`).join(''):k.map((c,i)=>`<text x="${31+i*38}" y="63" font-size="35">${esc(c)}</text>`).join('')):`<text x="50" y="${e.carimbo==='gota'?78:69}" font-size="52">${esc(k[0])}</text>`;
  return `<svg class="vzCar" viewBox="0 0 100 100" aria-hidden="true">${vzCarimbo(e.carimbo,vzCores(e)[0])}<g fill="${tx}" text-anchor="middle" style="font-family:'Yuji Syuku','Shippori Mincho',serif">${t}</g></svg>`;
}

/* ---------- protetor de testa: 330×100, placa lisa com o kanji da vila ---------- */
const vzVilaK=f=>vilaInfoF(f?.vila)?.vk||'忍';
function vzBanda(e){
  if(!e.banda)return '';const p=e.pano==='cor'?vzMix(vzCores(e)[0],'#000000',.25):VZ_PANO.find(x=>x[0]===e.pano)?.[2]||VZ_PANO[0][2],es=vzMix(p,'#000000',.5),risco=/risc/.test(e.banda);
  return `<path d="M2 32Q165 12 328 32L326 78Q165 60 4 78Z" fill="${p}" stroke="${es}" stroke-width="4"/><path d="M4 66Q165 48 326 66" stroke="${es}" stroke-width="3" fill="none"/><path d="M20 34l10 40M44 31l4 40M286 31l-4 40M310 34l-10 40" stroke="${es}" stroke-width="3"/>
  <path d="M88 14Q165 4 242 14Q250 45 242 78Q165 68 88 78Q80 45 88 14Z" fill="#aeb7c0" stroke="#23282e" stroke-width="5"/><path d="M94 20Q165 10 236 20L234 34Q165 24 96 34Z" fill="#e6ebef"/>${[[97,45],[233,45],[104,66],[226,66],[104,26],[226,26]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#4b535c"/>`).join('')}`+(risco?'<!--k-->':'');
}
const VZ_RISCO='<path d="M96 52Q160 34 238 42L236 48Q165 42 97 60Z" fill="#15181b"/><path d="M98 53Q160 38 232 44" stroke="#f4f7f9" stroke-width="2" fill="none"/>';
function vzBandaSVG(e,k){if(!e.banda)return '';return `<svg class="vzBanda" data-b="${e.banda}" viewBox="0 0 330 90" aria-hidden="true">${vzBanda(e)}<text x="165" y="60" text-anchor="middle" font-size="42" fill="#23282e" style="font-family:'Yuji Syuku','Shippori Mincho',serif">${esc(k)}</text>${/risc/.test(e.banda)?VZ_RISCO:''}</svg>`}

/* ---------- efeitos: poucas peças, só transform e opacity ---------- */
const VZ_PECA={
  folhas:[7,(c1,c2)=>`<svg viewBox="0 0 20 20"><path d="M2 18Q0 4 18 2Q18 18 2 18Z" fill="${c1}"/><path d="M2 18L14 6" stroke="#0005" stroke-width="1.5"/></svg>`],
  petalas:[8,c1=>`<svg viewBox="0 0 20 20"><path d="M10 2Q20 8 12 19Q0 14 10 2Z" fill="${vzMix(c1,'#ffd9e4',.6)}"/></svg>`],
  neve:[9,()=>'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="5" fill="#f4f9ff"/></svg>'],
  chuva:[9,()=>'<svg viewBox="0 0 20 60" preserveAspectRatio="none"><path d="M10 0V60" stroke="#cfe6f5" stroke-width="3"/></svg>'],
  brasas:[9,(c1,c2)=>`<svg viewBox="0 0 20 20"><path d="M10 2L16 11L9 18L4 9Z" fill="${c1}"/><path d="M10 7L13 11L9 14L7 10Z" fill="#fff0c0"/></svg>`],
  areia:[8,()=>'<svg viewBox="0 0 80 20" preserveAspectRatio="none"><path d="M0 11Q30 2 80 9Q40 13 0 11Z" fill="#e8c98c"/></svg>'],
  nevoa:[3,()=>''],
  raios:[4,(c1,c2)=>`<svg viewBox="0 0 40 80"><path d="M24 0L8 36L19 35L6 80L34 28L21 30L34 0Z" fill="${c2}"/><path d="M26 4L14 32L24 31L14 62L29 31L18 33L31 4Z" fill="#fffdf0"/></svg>`],
  corvos:[4,()=>'<svg viewBox="0 0 60 30"><path d="M0 9Q14 2 26 14Q30 9 34 14Q46 1 60 7Q48 9 42 19Q36 24 33 21L30 28L27 21Q22 24 18 18Q12 10 0 9Z" fill="#08080b" stroke="#c9ced855" stroke-width="1"/></svg>'],
  tinta:[5,(c1)=>`<svg viewBox="0 0 60 60"><path d="M30 8Q44 4 48 18Q60 26 48 36Q50 52 34 48Q22 58 16 44Q2 38 13 26Q12 10 30 8Z" fill="#0b0a0d"/><circle cx="53" cy="48" r="4" fill="#0b0a0d"/><circle cx="6" cy="12" r="3" fill="${c1}"/></svg>`],
  chakra:[4,(c1,c2)=>`<svg viewBox="0 0 60 60"><path d="M30 5A25 25 0 1 1 6 36" fill="none" stroke="${c1}" stroke-width="4" stroke-linecap="round"/><path d="M30 14A16 16 0 1 0 45 36" fill="none" stroke="#f4fbff" stroke-width="2.5" stroke-linecap="round"/></svg>`]};
function vzEfeito(e,onde){
  const P=VZ_PECA[e.efeito];if(!P)return '';const r=vzSorteio(e.efeito.length*7919+(onde==='cab'?5:3)),[n,des]=P,[c1,c2]=vzCores(e);
  return `<span class="vzEf vzEf-${e.efeito} em-${onde}" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i style="--x:${Math.round((i+.15+r()*.7)/n*100)}%;--y:${Math.round(8+r()*80)}%;--t:${vzN(r()*3+1)};--a:${vzN(-r()*9)}s;--s:${vzN(.6+r()*.7)}">${des(c1,c2)}</i>`).join('')}</span>`;
}

/* ---------- camadas do retrato: contrato com o layout da ficha ----------
   Sempre devolve o invólucro .vzCam (vazio quando está tudo no padrão). O pai precisa de position:relative. */
function vzCamadasE(e,k){return `<span class="vzCam" aria-hidden="true">${e.efeito&&e.efeOnde!=='cab'?vzEfeito(e,'ret'):''}${vzMolduraSVG(e)}${vzBandaSVG(e,k)}${vzCarimboSVG(e)}</span>`}
function vzCamadas(f){return vzCamadasE(vzEst(f),vzVilaK(f))}
/* zoom e posição sem invólucro: corta a sobra da imagem no próprio clip-path */
function vzFoto(e){
  if(e.zoom===100&&e.px===50&&e.py===50)return '';
  const s=1-100/e.zoom,p=v=>vzN(v*s);
  return `object-position:${e.px}% ${e.py}%;transform-origin:${e.px}% ${e.py}%;transform:scale(${e.zoom/100});clip-path:inset(${p(e.py)}% ${p(100-e.px)}% ${p(100-e.py)}% ${p(e.px)}%)`;
}

/* ---------- cenários desenhados (1600×900) ---------- */
const VZ_FUNDO_CACHE=new Map();
function vzFundo(id,c1,c2){
  const chave=id+c1+c2;if(VZ_FUNDO_CACHE.has(chave))return VZ_FUNDO_CACHE.get(chave);
  const r=vzSorteio(id.length*3571+id.charCodeAt(2)*31),de=(t,cor='#000000')=>vzMix(c1,cor,t),G=(id2,a,b,m)=>`<linearGradient id="${id2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${m?`<stop offset=".55" stop-color="${m}"/>`:''}<stop offset="1" stop-color="${b}"/></linearGradient>`;
  const ceu=(a,b,m)=>`<defs>${G('g',a,b,m)}</defs><rect width="1600" height="900" fill="url(#g)"/>`;
  const serra=(y,am,n,cor)=>{let p=`M0 900V${y}`;for(let i=1;i<=n;i++)p+=`L${Math.round(1600*i/n-1600/n/2)} ${Math.round(y-am*(.35+r()*.65))}L${Math.round(1600*i/n)} ${Math.round(y+am*(r()-.5)*.4)}`;return `<path d="${p}V900Z" fill="${cor}"/>`};
  let d='';
  if(id==='d-lua'){d=ceu('#0a0d1a',de(.55,'#0a0d1a'),'#141a30')+`<circle cx="1120" cy="300" r="190" fill="${vzMix(c1,'#fff6dd',.78)}"/><circle cx="1070" cy="250" r="34" fill="#0001"/><circle cx="1190" cy="350" r="52" fill="#0001"/>`;for(let i=0;i<40;i++)d+=`<circle cx="${r()*1600|0}" cy="${r()*480|0}" r="${vzN(1+r()*2)}" fill="#fff" opacity="${vzN(.3+r()*.6)}"/>`;
    d+=serra(690,130,7,'#0d1322');for(let i=0;i<15;i++){const x=i*114+r()*50|0,h=190+r()*230|0;d+=`<path d="M${x} ${900-h}l${h*.1|0} ${h*.3|0}h${-h*.04|0}l${h*.12|0} ${h*.32|0}h${-h*.05|0}l${h*.13|0} ${h*.4|0}H${x-h*.26|0}l${h*.13|0} ${-h*.4|0}h${-h*.05|0}l${h*.12|0} ${-h*.32|0}h${-h*.04|0}z" fill="#05070d"/>`}}
  else if(id==='d-monte'){d=ceu(vzMix(c1,'#1c2430',.6),'#e9dcc4',vzMix(c1,'#f1dfc3',.55))+`<circle cx="430" cy="270" r="86" fill="${c1}"/>`;[[470,190,5,.35],[590,190,6,.52],[710,180,6,.7],[830,150,8,.87]].forEach(([y,a,n,t],i)=>{d+=serra(y,a,n,vzMix('#c8c6c0','#10151c',t))+(i<3?`<rect y="${y+26}" width="1600" height="60" fill="#f3ead8" opacity=".16"/>`:'')})}
  else if(id==='d-bambu'){d=ceu('#d7e4a8','#13250f',vzMix(c1,'#55803c',.8));for(let l=0;l<3;l++)for(let i=0;i<11-l*2;i++){const x=i*(150+l*40)+r()*80|0,w=14+l*17,cor=['#7ea35a','#456f35','#152c14'][l];d+=`<rect x="${x}" width="${w}" height="900" fill="${cor}"/>`;for(let y=r()*120|0;y<900;y+=130+l*30)d+=`<rect x="${x-3}" y="${y}" width="${w+6}" height="${5+l*2}" fill="${['#5c7f41','#2c4d22','#0a180a'][l]}"/>`+(l&&r()>.4?`<path d="M${x+w} ${y}q70 -26 130 20q-70 6 -130 -20zM${x} ${y}q-60 0 -100 56q62 -8 100 -56z" fill="${cor}"/>`:'')}}
  else if(id==='d-ondas'){const a=de(.72,'#0b1b2c'),b=de(.5,'#15334c');d=`<defs><pattern id="p" width="160" height="80" patternUnits="userSpaceOnUse">${[[0,80],[160,80],[80,40],[0,0],[160,0],[80,120]].sort((x,y)=>x[1]-y[1]).map(([x,y])=>[78,58,38,18].map((q,i)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${i%2?b:a}" stroke="#e8f1f4" stroke-opacity=".45" stroke-width="3"/>`).join('')).join('')}</pattern>${G('g','#000','#0000')}</defs><rect width="1600" height="900" fill="url(#p)"/><rect width="1600" height="900" fill="#06101a" opacity=".25"/>`}
  else if(id==='d-chuva'){d=ceu('#141c28','#2b3645',vzMix(c1,'#1d2836',.82));for(let l=0;l<2;l++)for(let i=-1;i<6;i++){const x=i*310+l*150+r()*40|0,y=520+l*150+r()*70|0,cor=l?'#080b11':'#131b27';d+=`<path d="M${x-20} ${y+40}Q${x+60} ${y+20} ${x+110} ${y-50}H${x+220}Q${x+270} ${y+20} ${x+350} ${y+40}L${x+330} ${y+62}H${x}Z" fill="${cor}"/><rect x="${x+20}" y="${y+60}" width="290" height="420" fill="${cor}"/>`+(r()>.3?`<rect x="${x+110}" y="${y+100}" width="80" height="58" fill="${vzMix(c1,'#ffd98a',.5)}"/><path d="M${x+150} ${y+100}v58M${x+110} ${y+129}h80" stroke="${cor}" stroke-width="6"/>`:'')}
    for(let i=0;i<90;i++){const x=r()*1700|0,y=r()*900|0;d+=`<path d="M${x} ${y}l-14 60" stroke="#cfe0ee" stroke-width="2" opacity=".35"/>`}}
  else if(id==='d-dunas'){d=ceu(vzMix(c1,'#54213a',.6),'#f4c987',vzMix(c1,'#e78a4c',.6))+`<circle cx="1080" cy="430" r="120" fill="#fff0cb"/>`;[['#d79a5b',500],['#b87542',600],['#8a4f2e',700],['#4a2719',800]].forEach(([cor,y],i)=>{const a=i%2?1:-1;d+=`<path d="M0 ${y+40*a}Q400 ${y-130*a} 800 ${y}T1600 ${y-40*a}V900H0Z" fill="${cor}"/><path d="M800 ${y}Q1000 ${y+60*a} 1180 ${y+170}H760Q900 ${y+80} 800 ${y}Z" fill="#0002"/>`})}
  else if(id==='d-portal'){const p=`<path d="M560 200Q800 236 1040 200L1050 240Q800 272 550 240Z"/><rect x="600" y="300" width="400" height="26"/><path d="M640 240L625 640H665L672 240ZM960 240L975 640H935L928 240Z"/><rect x="785" y="258" width="30" height="46"/>`;
    d=ceu(vzMix(c1,'#191527',.7),vzMix(c1,'#f7d9b0',.6),vzMix(c1,'#7c3a4a',.4)).replace('height="900" fill="url(#g)"','height="640" fill="url(#g)"')+`<circle cx="800" cy="470" r="160" fill="#fff1d2" opacity=".9"/>`+`<path d="M0 640V560Q200 500 420 580T900 600T1300 540T1600 580V640Z" fill="#241a2b"/><rect y="640" width="1600" height="260" fill="${vzMix(c1,'#1c1626',.78)}"/><g fill="${vzMix(c1,'#3a0b0b',.45)}">${p}</g><g fill="#0d0a14" opacity=".55" transform="translate(0 1100) scale(1 -.72)">${p}</g>`;for(let i=0;i<26;i++)d+=`<rect x="${r()*1500|0}" y="${655+r()*230|0}" width="${60+r()*200|0}" height="3" fill="#ffe9c8" opacity=".25"/>`}
  else if(id==='d-trovao'){d=ceu('#0b0b16','#2b2740',vzMix(c1,'#241f38',.75));for(let l=0;l<3;l++)for(let i=0;i<10;i++)d+=`<ellipse cx="${i*180+r()*90|0}" cy="${60+l*95+r()*50|0}" rx="${150+r()*80|0}" ry="${56+r()*30|0}" fill="${['#1a1828','#262338','#34304c'][l]}"/>`;
    d+=[[1050,300,1],[380,330,.6]].map(([x,y,s])=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 0L-60 160L-10 150L-90 330L-40 320L-150 560L20 270L-30 280L60 110L10 120L50 0Z" fill="${vzMix(c1,'#fffbe0',.6)}" stroke="${c1}" stroke-width="6"/>`).join('')+serra(810,120,9,'#07060d')}
  else if(id==='d-brasa'){d=ceu('#12080a',vzMix(c1,'#5a130c',.55),'#2a0d0e')+`<path d="M330 900L690 330Q720 352 760 336T850 338L1290 900Z" fill="#150809"/><path d="M690 330Q720 352 760 336T850 338L880 392Q850 470 868 560Q836 500 826 430Q800 520 806 640Q770 540 772 430Q740 480 730 560Q716 460 662 380Z" fill="${c1}"/><path d="M712 344Q760 352 836 346L846 392Q800 420 786 500Q768 420 700 396Z" fill="#ffd98a"/>`+serra(860,110,8,'#0a0405');for(let i=0;i<60;i++)d+=`<path d="M${r()*1600|0} ${r()*860|0}l6 8l-7 9l-5 -9z" fill="${r()>.4?c1:'#ffd98a'}" opacity="${vzN(.35+r()*.6)}"/>`}
  else if(id==='d-selo'){const t=vzMix(c1,'#efe3c4',.35),cx=800,cy=450;d=`<rect width="1600" height="900" fill="${vzMix(c1,'#0d0b10',.92)}"/><g fill="none" stroke="${t}" opacity=".8">${[400,372,270,250,120].map((q,i)=>`<circle cx="${cx}" cy="${cy}" r="${q}" stroke-width="${i%2?4:10}"/>`).join('')}`;
    for(let i=0;i<8;i++){const a=i*Math.PI/4;d+=`<path d="M${vzN(cx+Math.cos(a)*120)} ${vzN(cy+Math.sin(a)*120)}L${vzN(cx+Math.cos(a)*250)} ${vzN(cy+Math.sin(a)*250)}M${vzN(cx+Math.cos(a)*400)} ${vzN(cy+Math.sin(a)*400)}L${vzN(cx+Math.cos(a)*980)} ${vzN(cy+Math.sin(a)*980)}" stroke-width="7"/>`}
    for(let i=0;i<40;i++){const a=i*9;d+=`<g transform="rotate(${a} ${cx} ${cy}) translate(${cx} ${cy-320})"><path d="M-14 -22H14M0 -22V22M${r()>.5?-14:0} ${r()*16-6|0}H14M${r()>.5?'-14 22H14':'-12 8L-14 24'}" stroke-width="6"/></g>`}
    d+=`<path d="M740 390H860V510H740ZM800 365L885 450L800 535L715 450Z" stroke-width="8"/></g>`}
  else if(id==='d-tinta'){d=`<rect width="1600" height="900" fill="#e9dfc6"/><path d="M1130 620A330 330 0 1 1 1150 300" fill="none" stroke="#17130f" stroke-width="92" stroke-linecap="round"/><path d="M1108 640A330 330 0 0 1 560 610" fill="none" stroke="#e9dfc6" stroke-width="7" opacity=".6"/><path d="M1160 250A372 372 0 0 0 560 230" fill="none" stroke="#e9dfc6" stroke-width="5" opacity=".6"/>`;for(let i=0;i<26;i++)d+=`<circle cx="${1080+r()*330|0}" cy="${200+r()*480|0}" r="${2+r()*13|0}" fill="#17130f"/>`;d+=`<path d="M1290 690h86v88h-86z" fill="${c1}"/><path d="M1306 706h54M1333 706v56M1308 762h50M1310 734h46" stroke="#fff4e0" stroke-width="7"/>`}
  else if(id==='d-petala'){d=ceu(vzMix(c1,'#27213a',.75),vzMix(c1,'#f6cfd3',.75),vzMix(c1,'#a3708a',.7))+'<path d="M-20 120Q300 190 560 150T1010 250M330 178Q420 300 560 330M620 150Q700 70 860 60M800 190Q880 300 980 340" fill="none" stroke="#24161a" stroke-width="24" stroke-linecap="round"/>';
    const fl=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" d="M0 0Q-17 -20 -5 -36L0 -30L5 -36Q17 -20 0 0Z" fill="${vzMix(c1,'#ffe3ea',.82)}" stroke="#b9617c" stroke-width="1.5"/>`).join('')}<circle r="5" fill="#8e2f4a"/></g>`;
    for(let i=0;i<44;i++){const t=r();d+=fl(t*1050|0,130+Math.sin(t*5)*50+r()*200-60|0,vzN(.7+r()*.8))}for(let i=0;i<30;i++)d+=`<path transform="translate(${r()*1600|0} ${250+r()*640|0}) rotate(${r()*360|0})" d="M0 0Q-14 -14 0 -28Q14 -14 0 0Z" fill="#ffe3ea" opacity=".85"/>`}
  if(!d)return '';
  const u=`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${d}</svg>`).replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29')}`;
  if(VZ_FUNDO_CACHE.size>40)VZ_FUNDO_CACHE.clear();VZ_FUNDO_CACHE.set(chave,u);return u;
}
const vzFundoURL=e=>e.fundo==='img'?e.img:e.fundo.startsWith('d-')?vzFundo(e.fundo,...vzCores(e)):(FUNDOS.find(x=>x[0]===e.fundo)?.[3]||'');

/* ---------- aplica na ficha ---------- */
function aplicaVisual(f){
  const S=$('#ficha'),cab=$('#fichaCab');if(!S||!cab||!f)return;const e=vzEst(f),[c1]=vzCores(e);
  /* sem escolha o atributo sai: [data-vz-x] presente = peça escolhida */
  for(const [k,v] of Object.entries({vzMoldura:e.moldura,vzFundo:e.fundo==='padrao'?'':e.fundo,vzEfeito:e.efeito,vzCarimbo:e.carimbo,vzNome:e.placa,vzBanda:e.banda,vzAba:e.abas,vzPapel:e.papel,vzTom:e.tom,vzTinta:e.tinta?'1':''}))v?S.dataset[k]=v:delete S.dataset[k];
  const papel=vzTomHex(e),P=(k,v)=>S.style.setProperty(k,v);
  P('--vz-cor',e.cor||'var(--afinidade,var(--sinal))');P('--vz-cor2',e.cor2||'var(--ouro)');P('--vz-papel',e.tom?papel:'var(--washi)');P('--vz-tinta',e.tinta?vzTintaOk(e.tinta,papel):'var(--tintaPapel)');
  P('--vz-c',c1);P('--vz-c2',vzCores(e)[1]);P('--vz-sobre',vzSobre(c1));
  const camadas=vzCamadas(f),velha=$('.vzCam',cab),ret=$('.f6Ret',cab)||$('.ret',cab);
  if(velha)velha.outerHTML=camadas;else ret?.insertAdjacentHTML('beforeend',camadas);
  const img=ret&&$('img',ret);if(img){for(const p of ['object-position','transform-origin','transform','clip-path'])img.style.removeProperty(p);const s=retEnq(f,'ficha')?vzFoto(e):'';if(s)img.style.cssText+=';'+s}
  $$('.vzEf.em-cab',cab).forEach(x=>x.remove());
  const alvo=$('.f6Cab',cab.parentNode)||cab;$$('.vzEf.em-cab',alvo).forEach(x=>x.remove());
  if(e.efeito&&e.efeOnde!=='ret')alvo.insertAdjacentHTML('afterbegin',vzEfeito(e,'cab'));
  /* título e frase: no layout novo quem escreve é a ficha; aqui só entra o que ainda não estiver lá */
  $$('.vzTit,.vzFrase',cab).forEach(x=>x.remove());
  const nome=$('.f6Nome',cab)||$('.placa',cab),tem=t=>cab.textContent.includes(t);
  if(nome){if(e.frase&&!tem(e.frase))nome.insertAdjacentHTML('afterend',`<p class="vzFrase">“${esc(e.frase)}”</p>`);
    if(e.titulo&&!tem(e.titulo))nome.insertAdjacentHTML('afterend',`<p class="vzTit">${esc(e.titulo)}</p>`)}
}
{const base=aplicaEstilo;
  aplicaEstilo=function(f){
    const e=vzEst(f),des=e.fundo.startsWith('d-');
    /* cor da patente/natureza segue valendo quando o player não escolheu cor */
    base({...f,est:des?{...e,fundo:'padrao'}:e});
    if(des){const F=$('#fFundo');F.style.backgroundImage=`url("${vzFundoURL(e)}")`;F.classList.add('on')}
    aplicaVisual(f);
  };}
/* f.est torto (tipo trocado, valor fora da lista) não pode derrubar a ficha de quem abre */
{const base=rFicha;
  rFicha=function(){
    const f=fichas.find(x=>x.id===fAtual);
    if(f&&f.est!=null){const l=vzLimpa(f.est);if(typeof f.est!=='object'||Array.isArray(f.est)||Object.keys(f.est).some(k=>JSON.stringify(f.est[k])!==JSON.stringify(l[k])))f.est=l}
    return base();
  };}
/* aba do navegador escondida: tudo para */
document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('vzPausa',document.hidden));

/* ---------- conjuntos ---------- */
const vzSet=o=>({rolo:'sapo',cor:'',cor2:'',fundo:'padrao',luz:75,blur:0,vin:40,fonte:'anton',barra:'segmentada',...Object.fromEntries(['moldura','efeito','efeOnde','carimbo','placa','banda','pano','abas','papel','tom','tinta'].map(k=>[k,VZ0[k]])),...o});
const VZ_SET_NAT={
  katon:['火','Fogo',{cor:'#ff6a13',cor2:'#ffcf3a',fundo:'d-brasa',moldura:'chamas',efeito:'brasas',carimbo:'gota',placa:'pincel',abas:'lamina',papel:'queimado',tinta:'#4a1220',barra:'pincel'}],
  suiton:['水','Água',{rolo:'lesma',cor:'#4cc3ff',cor2:'#efe5cf',fundo:'d-ondas',moldura:'ondas',efeito:'chuva',carimbo:'gota',placa:'cortina',abas:'etiqueta',papel:'escama',tom:'ceu',tinta:'#16284a',barra:'lisa'}],
  raiton:['雷','Raio',{rolo:'cobra',cor:'#ffcf3a',cor2:'#8f73e6',fundo:'d-trovao',moldura:'raio',efeito:'raios',carimbo:'losango',placa:'faixa',abas:'lamina',papel:'quadro',tinta:'#33204d'}],
  fuuton:['風','Vento',{cor:'#6fe0a0',cor2:'#efe5cf',fundo:'d-monte',moldura:'vento',efeito:'folhas',carimbo:'nuvem',placa:'limpa',abas:'linha',papel:'nuvem',tom:'cha',tinta:'#1c3a24',barra:'pincel'}],
  doton:['土','Terra',{rolo:'proibido',cor:'#d9a066',cor2:'#8a5a34',fundo:'d-dunas',moldura:'rocha',efeito:'areia',carimbo:'octo',placa:'tabua',abas:'madeira',papel:'fibra',tom:'barro',tinta:'#4a2f12'}],
  '':['気','Chakra',{cor:'#4cc3ff',cor2:'#ff6a13',fundo:'d-selo',moldura:'pincel',efeito:'chakra',carimbo:'redondo',placa:'faixa',abas:'selo',papel:'fibra'}]};
const VZ_SET_VILA={
  Konoha:{cor:'#6fb35a',cor2:'#d7263d',fundo:'vila',moldura:'madeira',efeito:'folhas',carimbo:'quadro',placa:'tabua',banda:'normal',pano:'azul',abas:'madeira',papel:'fibra'},
  Suna:{rolo:'proibido',cor:'#e8b765',cor2:'#a3402a',fundo:'d-dunas',moldura:'corda',efeito:'areia',carimbo:'octo',placa:'cortina',banda:'normal',pano:'preto',abas:'etiqueta',papel:'mancha',tom:'palha',tinta:'#4a2f12'},
  Kiri:{rolo:'lesma',cor:'#7fd0e8',cor2:'#9aa6b2',fundo:'d-monte',luz:60,moldura:'ondas',efeito:'nevoa',efeOnde:'dois',carimbo:'nuvem',placa:'metal',banda:'normal',pano:'preto',abas:'linha',papel:'escama',tom:'ceu',tinta:'#16284a'},
  Kumo:{rolo:'cobra',cor:'#c7b3ff',cor2:'#ffcf3a',fundo:'d-trovao',moldura:'raio',efeito:'raios',carimbo:'losango',placa:'metal',banda:'normal',pano:'preto',abas:'lamina',papel:'nuvem',tinta:'#33204d'},
  Iwa:{rolo:'proibido',cor:'#c99b6d',cor2:'#9a3b2b',fundo:'d-monte',moldura:'rocha',carimbo:'hexa',placa:'metal',banda:'normal',pano:'vermelho',abas:'madeira',papel:'fibra',tom:'barro',tinta:'#4a2f12'},
  '':{cor:'#9aa6b2',cor2:'#d7263d',fundo:'d-lua',moldura:'ferro',efeito:'nevoa',carimbo:'quadro',placa:'metal',banda:'normal',pano:'preto',abas:'linha',papel:'mancha'}};
const VZ_SET_CLS={
  ken:{cor:'#d7263d',cor2:'#c5ced6',fundo:'d-petala',moldura:'ferro',efeito:'petalas',carimbo:'losango',placa:'faixa',abas:'lamina',papel:'pauta'},
  tai:{cor:'#4fae5b',cor2:'#ff6a13',fundo:'d-bambu',moldura:'corda',efeito:'folhas',carimbo:'redondo',placa:'faixa',abas:'madeira',papel:'quadro',tinta:'#1c3a24'},
  nin:{cor:'#ff6a13',cor2:'#1e4e8c',fundo:'d-selo',moldura:'rolo',efeito:'chakra',carimbo:'quadro',placa:'',abas:'etiqueta',papel:'pauta'},
  gen:{rolo:'cobra',cor:'#b48cff',cor2:'#d7263d',fundo:'d-lua',moldura:'pincel',efeito:'corvos',carimbo:'nuvem',placa:'pincel',abas:'selo',papel:'nuvem',tinta:'#33204d',fonte:'pincel'},
  shi:{cor:'#9aa6b2',cor2:'#e0b14a',fundo:'d-monte',moldura:'ferro',carimbo:'hexa',placa:'metal',abas:'madeira',papel:'fibra',tom:'cinza'},
  chi:{cor:'#efe5cf',cor2:'#d7263d',fundo:'d-tinta',luz:60,moldura:'trelica',efeito:'tinta',carimbo:'quadro',placa:'limpa',abas:'linha',papel:'quadro',fonte:'serif'},
  iya:{rolo:'lesma',cor:'#8fd39a',cor2:'#efe5cf',fundo:'d-portal',moldura:'trelica',efeito:'chakra',carimbo:'flor',placa:'cortina',abas:'etiqueta',papel:'escama',tom:'cha',tinta:'#1c3a24',barra:'lisa'},
  bar:{cor:'#e0b14a',cor2:'#4cc3ff',fundo:'d-ondas',moldura:'laca',carimbo:'redondo',placa:'laca',abas:'selo',papel:'fibra'},
  kag:{rolo:'cobra',cor:'#8b93a6',cor2:'#d7263d',fundo:'d-lua',luz:55,moldura:'kunai',efeito:'nevoa',carimbo:'segredo',placa:'pincel',banda:'lado',pano:'preto',abas:'linha',papel:'queimado'},
  kug:{rolo:'proibido',cor:'#c06be0',cor2:'#e8b765',fundo:'d-chuva',moldura:'selos',carimbo:'selado',placa:'tabua',abas:'madeira',papel:'mancha',tom:'palha',tinta:'#33204d'}};
const VZ_SET_FIXO=[
  ['exilio','逃','Exílio',{rolo:'cobra',cor:'#d7263d',cor2:'#9aa6b2',fundo:'d-chuva',luz:60,moldura:'pincel',efeito:'corvos',carimbo:'segredo',placa:'pincel',banda:'riscado',pano:'preto',abas:'lamina',papel:'queimado',tinta:'#4a1220',fonte:'pincel',barra:'pincel'}],
  ['festival','祭','Festival',{cor:'#ff79c6',cor2:'#ffcf3a',fundo:'d-petala',moldura:'laca',efeito:'petalas',efeOnde:'dois',carimbo:'flor',placa:'cortina',abas:'etiqueta',papel:'escama',tom:'rosa',tinta:'#4a1220'}],
  ['santuario','社','Santuário',{rolo:'proibido',cor:'#d7263d',cor2:'#efe5cf',fundo:'d-portal',moldura:'corda',carimbo:'selado',placa:'laca',abas:'etiqueta',papel:'pauta',fonte:'serif'}],
  ['inverno','冬','Inverno',{rolo:'lesma',cor:'#cfe4f2',cor2:'#4c78c9',fundo:'d-lua',moldura:'bambu',efeito:'neve',efeOnde:'dois',carimbo:'redondo',placa:'limpa',abas:'linha',papel:'nuvem',tom:'ceu',tinta:'#16284a',barra:'lisa'}],
  ['arsenal','刃','Arsenal',{cor:'#ff6a13',cor2:'#9aa6b2',fundo:'d-tinta',luz:50,moldura:'shuriken',carimbo:'hexa',placa:'metal',banda:'baixo',pano:'preto',abas:'lamina',papel:'quadro',fonte:'raj'}],
  ['aprendiz','学','Aprendiz',{cor:'#ffcf3a',cor2:'#4cc3ff',fundo:'academia',moldura:'madeira',carimbo:'treino',placa:'tabua',banda:'normal',pano:'azul',abas:'madeira',papel:'quadro'}],
  ['lenda','無','Lenda',{rolo:'proibido',cor:'#e0b14a',cor2:'#d7263d',fundo:'d-selo',moldura:'laca',efeito:'chakra',efeOnde:'dois',carimbo:'semigual',placa:'laca',abas:'selo',papel:'nuvem',tom:'palha',barra:'lisa'}]];
function vzConjuntos(f){
  const el=elsDe(f).find(x=>VZ_SET_NAT[x])||'',n=VZ_SET_NAT[el],v=Object.hasOwn(VZ_SET_VILA,f.vila||'')?f.vila:'',cl=CLSF(f.cls);
  return [['nat',n[0],'Natureza: '+n[1],n[2],1],['vila',vzVilaK(f),'Vila: '+(v||'sem vila'),VZ_SET_VILA[v],1],['cls','技','Classe: '+(cl?.n||'livre'),VZ_SET_CLS[f.cls]||VZ_SET_CLS.nin,1],...VZ_SET_FIXO].map(([id,k,nome,o,auto])=>({id,k,nome,auto,est:vzSet(o)}));
}
/* "combina": só uma etiqueta na miniatura, nada trava */
function vzCombina(f){
  const s=new Set(),p=semAcento(f.patente||tierDe(+f.nivel||1)[2]).toLowerCase(),A=(...x)=>x.forEach(i=>s.add(i));
  if(/nukenin/.test(p))A('banda:riscado','banda:ladorisco','moldura:pincel','carimbo:segredo','fundo:d-chuva','placa:pincel');
  else if(/kage/.test(p))A('moldura:laca','placa:laca','carimbo:semigual','fundo:d-selo');
  else if(/anbu/.test(p))A('moldura:kunai','carimbo:segredo','fundo:d-lua','banda:lado','abas:linha');
  else if(/jo?u?nin/.test(p))A('moldura:ferro','placa:metal','carimbo:hexa','banda:normal');
  else if(/chu?u?nin/.test(p))A('moldura:rolo','placa:metal','banda:normal','abas:etiqueta');
  else A('moldura:madeira','placa:tabua','carimbo:treino','banda:normal','abas:madeira');
  const C={uchiha:['efeito:brasas','efeito:corvos','fundo:d-lua'],uzumaki:['moldura:selos','carimbo:selado','fundo:d-selo'],senju:['fundo:d-bambu','moldura:madeira'],kaguya:['moldura:rocha','fundo:d-dunas'],yuki:['efeito:neve','tom:ceu'],chinoike:['efeito:nevoa','moldura:laca'],hyuuga:['moldura:trelica','fundo:d-portal'],namikaze:['efeito:raios','moldura:kunai'],sarutobi:['efeito:brasas','moldura:chamas'],haruno:['efeito:petalas','fundo:d-petala','carimbo:flor'],aburame:['fundo:d-bambu','efeito:tinta'],inuzuka:['fundo:d-monte','moldura:corda'],nara:['fundo:d-lua','efeito:tinta'],akimichi:['moldura:corda','placa:cortina'],yamanaka:['carimbo:flor','efeito:petalas'],kazekage:['efeito:areia','fundo:d-dunas'],hoshigaki:['moldura:ondas','fundo:d-ondas','efeito:chuva']}[f.cla];
  if(C)A(...C);
  const n=VZ_SET_NAT[elsDe(f).find(x=>VZ_SET_NAT[x])||'']?.[2];if(n)A('moldura:'+n.moldura,'efeito:'+n.efeito,'fundo:'+n.fundo);
  return s;
}

/* ---------- código do estilo: KF1-... só peças, nunca foto, título, frase ou kanji ---------- */
const VZ_COD=()=>[['rolo',ROLOS],['fonte',FONTES],['barra',FICHA_BARRA],['fundo',[...FUNDOS.slice(0,4),...VZ_FUNDO]],['moldura',VZ_MOLDURA],['efeito',VZ_EFEITO],['efeOnde',VZ_ONDE],['carimbo',VZ_CARIMBO],['placa',VZ_PLACA],['banda',VZ_BANDA],['pano',VZ_PANO],['abas',VZ_ABAS],['papel',VZ_PAPEL],['tom',VZ_TOM]];
const VZ_COD_N=[['luz',20,120],['blur',0,14],['vin',0,90]],VZ_COD_C=['cor','cor2','tinta'];
const vzSoma=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%1296;return h.toString(36).padStart(2,'0')};
function vzCodigo(e){
  const s=(VZ_COD().map(([k,l])=>Math.max(0,l.findIndex(x=>x[0]===e[k])).toString(36)).join('')+VZ_COD_N.map(([k])=>e[k].toString(36).padStart(2,'0')).join('')+VZ_COD_C.map(k=>e[k]?parseInt(e[k].slice(1),16).toString(36).padStart(5,'0'):'zzzzz').join('')).toLowerCase();
  return ('KF1-'+(s+vzSoma(s)).match(/.{1,8}/g).join('-')).toUpperCase();
}
function vzLeCodigo(t){
  const s=String(t||'').toLowerCase().replace(/[^a-z0-9]/g,''),L=VZ_COD(),n=L.length+6+15;
  if(!s.startsWith('kf1')||s.length!==3+n+2)return null;const c=s.slice(3,3+n);if(vzSoma(c)!==s.slice(3+n))return null;
  const o={};let i=0;
  for(const [k,l] of L){const x=l[parseInt(c[i++],36)];if(!x)return null;o[k]=x[0]}
  for(const [k,a,z] of VZ_COD_N){const v=parseInt(c.slice(i,i+2),36);i+=2;if(!(v>=a&&v<=z))return null;o[k]=v}
  for(const k of VZ_COD_C){const q=c.slice(i,i+5);i+=5;if(q==='zzzzz'){o[k]='';continue}const v=parseInt(q,36);if(!(v<=0xffffff))return null;o[k]='#'+v.toString(16).padStart(6,'0')}
  return o;
}

/* ---------- camarim ---------- */
const VZ_CATS=[['conj','揃','Conjuntos'],['ret','顔','Retrato'],['mold','枠','Moldura'],['nome','名','Placa do nome'],['cor','色','Cores'],['cen','景','Cenário'],['efe','気','Efeito'],['car','印','Carimbo'],['ban','額','Protetor'],['per','巻','Pergaminho'],['mon','組','Montagem'],['mus','音','Música']];
let vzCat='conj';const VZ_HIST=new Map();
const vzVars=e=>{const [a,b]=vzCores(e),p=vzTomHex(e);return `--vz-c:${a};--vz-c2:${b};--vz-sobre:${vzSobre(a)};--vzP:${p};--vzT:${e.tinta?vzTintaOk(e.tinta,p):'#1a1612'}`};
const vzFonte=e=>(FONTES.find(x=>x[0]===e.fonte)||FONTES[0])[3].replace(/"/g,"'");
const vzRetHTML=(f,e,cam=1)=>`<span class="vzRet"><img src="${esc(retratoDe(f,'ficha'))}" alt=""${retEnq(f,'ficha')?` style="${vzFoto(e)}"`:''}>${cam?vzCamadasE(e,vzVilaK(f)):''}</span>`;
const vzPlacaHTML=(f,e,id=e.placa)=>`<span class="vzPlaca" data-p="${id||'padrao'}" style="--fNome:${vzFonte(e)}"><b>${esc(f.nome||'Ninja')}</b></span>`;
const vzAbasHTML=(id,L=[['状','Status',1],['術','Jutsus'],['具','Bolsa']])=>`<span class="vzAbasM" data-p="${id||'padrao'}">${L.map(([k,n,on])=>`<span class="vzAbaM${on?' on':''}"><i>${k}</i><span>${n}</span></span>`).join('')}</span>`;
const vzCeu=e=>{const u=vzFundoURL(e);return `<span class="vzCeu" style="${u?`background-image:url(&quot;${esc(u)}&quot;);`:''}filter:brightness(${e.luz}%)${e.blur?` blur(${Math.round(e.blur/3)}px)`:''};--vin:${e.vin/100}"></span>`};
function vzPrevia(f,e){
  const c=CLA(f.cla),cl=CLSF(f.cls),suf=(ROLOS.find(x=>x[0]===e.rolo)||ROLOS[0])[3];
  return `<div class="vzPalco" data-ret="${e.retLado}" style="${vzVars(e)}">${vzCeu(e)}${e.efeito&&e.efeOnde!=='ret'?vzEfeito(e,'cab'):''}
    ${vzRetHTML(f,e)}<div class="vzTx">${vzPlacaHTML(f,e)}${e.titulo?`<p class="vzTit">${esc(e.titulo)}</p>`:''}<small>${esc([c?.n,cl?.n].filter(Boolean).join(' · '))}</small>${e.frase?`<p class="vzFrase">“${esc(e.frase)}”</p>`:''}
    <span class="esBarra b-${e.barra}"><i></i></span></div>
    ${vzAbasHTML(e.abas)}<span class="vzFolha" data-vzp="${e.papel}" style="border-image-source:url(assets/rolo-papel${suf}.png)"><b>${esc(e.kanji||'忍')}</b><span>A tinta conta quem ele é.</span></span></div>`;
}
const vzPeca=(f,k,x,on,sug,mini,cls='')=>`<button type="button" class="vzPeca ${cls}${on?' on':''}" data-vk="${k}" data-vv="${esc(x[0])}" aria-pressed="${!!on}"><span class="vzMini" aria-hidden="true">${mini}</span><b>${esc(x[1])}</b>${x[2]?`<u>${esc(x[2])}</u>`:''}${sug.has(k+':'+x[0])?'<em>combina</em>':''}</button>`;
function vzPainel(f,cat){
  const e=vzEst(f),sug=vzCombina(f),v=vzVars(e),G=(k,L,mini,cls='')=>`<div class="vzGrade ${cls}" style="${v}" role="group">${L.map(x=>vzPeca(f,k,x,e[k]===x[0],sug,mini(x))).join('')}</div>`;
  const sl=(k,n,a,b,u)=>`<label class="vzSl"><span>${n}</span><input type="range" min="${a}" max="${b}" value="${e[k]}" data-vs="${k}" data-u="${u}"><output>${e[k]}${u}</output></label>`;
  const cor=(k,L,n)=>`<div class="vzCores" role="group" aria-label="${n}">${L.map(c=>`<button type="button" class="${(e[k]||'')===c?'on':''}" data-vk="${k}" data-vv="${c}" style="--c:${c||'transparent'}" aria-pressed="${(e[k]||'')===c}" aria-label="${c?'Cor '+c:'Padrão'}">${c?'':'×'}</button>`).join('')}<label class="vzLivre"><input type="color" data-vc="${k}" value="${e[k]||(k==='cor2'?'#e0b14a':k==='tinta'?'#1a1612':'#ff6a13')}"><span>Outra cor</span></label></div>`;
  const op=(k,L)=>`<div class="vzOps" role="group">${L.map(x=>`<button type="button" class="${e[k]===x[0]?'on':''}" data-vk="${k}" data-vv="${esc(x[0])}" aria-pressed="${e[k]===x[0]}"><b>${esc(x[1])}</b>${x[2]&&!x[2].startsWith('#')?`<u>${esc(x[2])}</u>`:''}</button>`).join('')}</div>`;
  const ret0=o=>vzRetHTML(f,{...e,moldura:'',efeito:'',carimbo:'',banda:'',...o});
  if(cat==='conj')return `<p class="vzNota">Troca tudo de uma vez. Foto, título, frase e kanji continuam os seus.</p><div class="vzGrade conj">${vzConjuntos(f).map(c=>{const x={...e,...c.est};return `<button type="button" class="vzPeca conj" data-vconj="${c.id}" style="${vzVars(x)}"><span class="vzMini" aria-hidden="true">${vzCeu(x)}${vzRetHTML(f,x)}<span class="vzCjK">${esc(c.k)}</span></span><b>${esc(c.nome)}</b>${c.auto?'<em>do seu ninja</em>':''}</button>`}).join('')}</div>`;
  if(cat==='ret')return `<h3>Foto principal</h3><label class="bt vzFotoBt">Trocar foto<input type="file" accept="image/*" id="vzFoto"></label><button type="button" class="bt vzFotoBt" data-apar="ficha">Imagens e formas</button>
    ${f.ret?`<h3>Enquadramento</h3><p class="vzNota">Arraste a foto na prévia ou use os controles.</p>${sl('zoom','Zoom',100,250,'%')}${sl('px','Lados',0,100,'%')}${sl('py','Altura',0,100,'%')}<button type="button" class="bt mini" data-vcentra>Centralizar</button>`:'<p class="vzNota">Suba uma foto pra ajustar zoom e posição.</p>'}`;
  if(cat==='mold')return G('moldura',VZ_MOLDURA,x=>ret0({moldura:x[0]}));
  if(cat==='nome')return `<h3>Placa</h3>${G('placa',VZ_PLACA,x=>vzPlacaHTML(f,e,x[0]),'larga')}<h3>Letra</h3><div class="vzOps">${FONTES.map(x=>`<button type="button" class="${e.fonte===x[0]?'on':''}" data-vk="fonte" data-vv="${x[0]}" aria-pressed="${e.fonte===x[0]}"><b style="font-family:${x[3].replace(/"/g,"'")}">${esc(f.nome||'Ninja')}</b><u>${x[2]}</u></button>`).join('')}</div>
    <h3>Título e frase</h3><label class="vzCampo"><span>Título do ninja <small data-vconta="titulo">${[...e.titulo].length}/40</small></span><input data-vt="titulo" maxlength="40" value="${esc(e.titulo)}" placeholder="Ex.: Lâmina da Névoa"></label><label class="vzCampo"><span>Frase <small data-vconta="frase">${[...e.frase].length}/120</small></span><input data-vt="frase" maxlength="120" value="${esc(e.frase)}" placeholder="Ex.: Quem corre primeiro, cansa primeiro."></label>`;
  if(cat==='cor')return `<h3>Duplas prontas</h3><div class="vzDuplas">${VZ_DUPLAS.map((d,i)=>`<button type="button" class="${e.cor===d[0]&&e.cor2===d[1]?'on':''}" data-vdupla="${i}" aria-pressed="${e.cor===d[0]&&e.cor2===d[1]}"><span style="--a:${d[0]};--b:${d[1]}"></span><b>${d[2]}</b></button>`).join('')}</div><h3>Cor principal</h3><p class="vzNota">Sem escolha, o cabeçalho usa a cor da sua natureza.</p>${cor('cor',['',...CORES],'Cor principal')}<h3>Segunda cor</h3>${cor('cor2',['','#e0b14a','#efe5cf','#9aa6b2','#d7263d','#1e4e8c','#4cc3ff','#6a4bbf','#7a5230','#8fd39a'],'Segunda cor')}`;
  if(cat==='cen')return `<div class="vzGrade cen" style="${v}">${[...FUNDOS,...VZ_FUNDO].map(x=>vzPeca(f,'fundo',x,e.fundo===x[0],sug,(()=>{const u=vzFundoURL({...e,fundo:x[0]});return `<span class="vzCeu" style="${u?`background-image:url(&quot;${esc(u)}&quot;)`:''}"></span>`})())).join('')}<label class="vzPeca${e.fundo==='img'?' on':''}"><span class="vzMini" aria-hidden="true"><span class="vzCeu" ${e.img?`style="background-image:url(&quot;${esc(e.img)}&quot;)"`:''}></span>${e.img?'':'<span class="vzMais">+</span>'}</span><b>Imagem minha</b><u>${e.img?'toque pra trocar':'sobe do aparelho'}</u><input type="file" accept="image/*" id="vzImg"></label></div>
    ${e.img&&e.fundo!=='img'?'<button type="button" class="bt mini" data-vk="fundo" data-vv="img">Usar minha imagem</button>':''}<h3>Ajuste</h3>${sl('luz','Luz',20,120,'%')}${sl('blur','Desfoque',0,14,'px')}${sl('vin','Vinheta',0,90,'%')}`;
  if(cat==='efe')return `${G('efeito',VZ_EFEITO,x=>ret0({efeito:x[0],efeOnde:'ret'}))}<h3>Onde aparece</h3>${op('efeOnde',VZ_ONDE)}<p class="vzNota">Para sozinho com movimento reduzido ou com a janela escondida.</p>`;
  if(cat==='car')return `${G('carimbo',VZ_CARIMBO,x=>x[0]?vzCarimboSVG({...e,carimbo:x[0]}):`<span class="vzHanko">${esc(e.kanji||'忍')}</span>`)}<h3>Seu kanji</h3><p class="vzNota">Vai no carimbo, na etiqueta do pergaminho e na carta da galeria.</p><label class="vzCampo curto"><span>Até 2 letras</span><input data-vt="kanji" maxlength="2" value="${esc(e.kanji)}" placeholder="忍"></label><div class="vzKjs" role="group" aria-label="Kanji">${KANJIS.map(k=>`<button type="button" class="${e.kanji===k?'on':''}" data-vk="kanji" data-vv="${k}" aria-pressed="${e.kanji===k}">${k}</button>`).join('')}</div>`;
  if(cat==='ban')return `${G('banda',VZ_BANDA,x=>ret0({banda:x[0]}))}<h3>Pano</h3><div class="vzOps">${VZ_PANO.map(x=>`<button type="button" class="${e.pano===x[0]?'on':''}" data-vk="pano" data-vv="${x[0]}" aria-pressed="${e.pano===x[0]}"><i class="vzAmostra" style="background:${x[2]||vzCores(e)[0]}"></i><b>${x[1]}</b></button>`).join('')}</div><p class="vzNota">O kanji da placa vem da vila do ninja.</p>`;
  if(cat==='per')return `<h3>Rolo</h3><div class="vzGrade larga">${ROLOS.map(r=>vzPeca(f,'rolo',r,e.rolo===r[0],sug,`<span class="vzRolo" style="background-image:url(assets/rolo-papel${r[3]}.png)"></span>`)).join('')}</div><h3>Textura</h3>${G('papel',VZ_PAPEL,x=>`<span class="vzFolha" data-vzp="${x[0]}"><b>${esc(e.kanji||'忍')}</b></span>`)}<h3>Tom do papel</h3><div class="vzOps">${VZ_TOM.map(x=>`<button type="button" class="${e.tom===x[0]?'on':''}" data-vk="tom" data-vv="${x[0]}" aria-pressed="${e.tom===x[0]}"><i class="vzAmostra" style="background:${x[2]||'#f3eedc'}"></i><b>${x[1]}</b></button>`).join('')}</div><h3>Cor da tinta</h3>${cor('tinta',['',...VZ_TINTAS],'Cor da tinta')}<p class="vzNota">Tinta clara é escurecida sozinha pra continuar legível.</p>`;
  if(cat==='mon')return `<h3>Layout</h3>${op('layout',FICHA_LAYOUT)}<h3>Abas</h3>${G('abas',VZ_ABAS,x=>vzAbasHTML(x[0],[['状','Status',1],['術','Jutsus']]),'larga')}<h3>Barras de vida e chakra</h3><div class="vzOps">${FICHA_BARRA.map(x=>`<button type="button" class="${e.barra===x[0]?'on':''}" data-vk="barra" data-vv="${x[0]}" aria-pressed="${e.barra===x[0]}"><span class="esBarra b-${x[0]}"><i></i></span><b>${x[1]}</b><u>${x[2]}</u></button>`).join('')}</div><h3>Lado do retrato</h3>${op('retLado',[['esq','À esquerda'],['dir','À direita']])}<h3>No Status, mostrar</h3><div class="vzChecks">${FICHA_BLOCOS.map(([k,n])=>`<label><input type="checkbox" data-vh="${k}"${e.esconde.includes(k)?'':' checked'}><span>${n}</span></label>`).join('')}</div>`;
  return op('mus',TRILHAS);
}
/* o papel da ficha inverte a paleta (--sumi vira claro): o camarim é escuro, então traz as cores da raiz */
const vzNoite=()=>{const c=getComputedStyle(document.documentElement);return ['--sumi','--sumi2','--sumi3','--risco','--washi','--washi2','--tintaPapel','--selo','--selo2','--sinal','--ouro','--vida','--chakra'].map(k=>[k,c.getPropertyValue(k).trim()]).filter(x=>x[1]).map(x=>x.join(':')).join(';')};
const vzPode=f=>typeof podeEditarFicha==='function'?podeEditarFicha(f):true;
EXTRA_ABA.estilo={html(f){
  const e=vzEst(f);
  if(!vzPode(f))return `<section class="vz so" id="vzCam" style="${esc(vzNoite())}" aria-label="Estilo do ninja"><div class="vzLado"><div id="vzPrev">${vzPrevia(f,e)}</div><div class="vzAcoes"><button type="button" class="bt verSo" data-va="codigo">Copiar código do estilo</button></div></div></section>`;
  return `<section class="vz" id="vzCam" style="${esc(vzNoite())}" aria-label="Camarim do ninja"><div class="vzLado"><div id="vzPrev">${vzPrevia(f,e)}</div>
    <div class="vzAcoes"><button type="button" class="bt" data-va="desfaz"${VZ_HIST.get(f.id)?.length?'':' disabled'}>Desfazer</button><button type="button" class="bt" data-va="sorte">Sortear</button><button type="button" class="bt" data-va="codigo">Código</button><button type="button" class="bt" data-va="zera">Padrão</button></div></div>
    <div class="vzCats" role="tablist" aria-label="Partes do estilo">${VZ_CATS.map(([id,k,n])=>`<button type="button" role="tab" id="vzT-${id}" aria-controls="vzPainel" aria-selected="${id===vzCat}" tabindex="${id===vzCat?0:-1}" data-vcat="${id}"><i aria-hidden="true">${k}</i><span>${n}</span></button>`).join('')}</div>
    <div class="vzPainel" role="tabpanel" aria-labelledby="vzT-${vzCat}"><h2 id="vzPTit"></h2><div id="vzPainel"></div><div id="vzGal" hidden></div></div></section>`},
 bind(f){
  const V=$('#vzCam'),S=$('#ficha');if(!V)return;
  const copia=async t=>{try{await navigator.clipboard.writeText(t);toast('Código copiado')}catch(_){toast('Não deu pra copiar. Selecione o código e copie na mão.')}};
  if(!vzPode(f)){$('[data-va=codigo]',V).onclick=()=>copia(vzCodigo(vzEst(f)));return}
  const gal=$('#fichaCorpo .glSec');if(gal)$('#vzGal').append(gal);
  const painel=$('#vzPainel');
  const desenha=()=>{const c=VZ_CATS.find(x=>x[0]===vzCat)||VZ_CATS[0];$('#vzPTit').textContent=c[2];painel.innerHTML=vzPainel(f,c[0]);$('#vzGal').hidden=c[0]!=='ret';
    $$('[data-vcat]',V).forEach(b=>{const on=b.dataset.vcat===c[0];b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});$('.vzPainel',V).setAttribute('aria-labelledby','vzT-'+c[0])};
  const cartoes=()=>{clearTimeout(V._c);V._c=setTimeout(()=>{if(!V.isConnected)return;const a=$('#cvCard'),b=$('#cvCartaz');if(a)cartaoNinja(f,a);if(b)cartazFicha(f,b)},700)};
  const previa=()=>{$('#vzPrev').innerHTML=vzPrevia(f,vzEst(f));$('[data-va=desfaz]',V).disabled=!VZ_HIST.get(f.id)?.length};
  const guarda=()=>{const H=VZ_HIST.get(f.id)||[];H.push(vzEst(f));if(H.length>40)H.shift();VZ_HIST.set(f.id,H)};
  /* estes mudam o HTML do cabeçalho ou do corpo: redesenha a ficha e volta pro mesmo lugar */
  const INTEIRO=new Set(['layout','barra','retLado','esconde','kanji','fonte']);
  const refaz=()=>{const y=S.scrollTop,a=document.activeElement?.closest?.('[data-vk],[data-vh],[data-vt],[data-va],[data-vconj]'),q=a&&['vk','vv','vh','vt','va','vconj'].filter(k=>a.dataset[k]!=null).map(k=>`[data-${k}="${CSS.escape(a.dataset[k])}"]`).join('');rFicha();S.scrollTop=y;if(q)$('#vzCam '+q)?.focus({preventScroll:true})};
  /* o foco volta pra peça tocada, porque o painel é redesenhado */
  const muda=(o,{hist=1,som='hover',leve=0}={})=>{
    if(hist)guarda();const antes=vzEst(f);f.est=vzLimpa({...antes,...o});salvar();
    const mudou=k=>JSON.stringify(antes[k])!==JSON.stringify(f.est[k]);
    if(som)sfx(som);if(mudou('mus'))trilha(f.est.mus||null);
    if([...INTEIRO].some(mudou)||(($('.f6Cab')&&(mudou('titulo')||mudou('frase')))))return refaz();
    aplicaEstilo(f);previa();cartoes();
    if(!leve){const a=document.activeElement?.closest?.('[data-vk]'),q=a&&`[data-vk="${a.dataset.vk}"][data-vv="${CSS.escape(a.dataset.vv)}"]`;desenha();if(q)$(q,painel)?.focus({preventScroll:true})}
  };
  desenha();
  const cats=$('.vzCats',V),centra=b=>{if(cats.scrollWidth>cats.clientWidth)cats.scrollLeft=b.offsetLeft-cats.offsetLeft-(cats.clientWidth-b.offsetWidth)/2};
  const troca=b=>{vzCat=b.dataset.vcat;toca('aba');desenha();centra(b);const topo=V.getBoundingClientRect().top;
    /* lista comprida: volta pro começo do painel sem perder a prévia */
    if(topo<S.getBoundingClientRect().top)S.scrollTop+=topo-S.getBoundingClientRect().top};
  cats.onclick=ev=>{const b=ev.target.closest('[data-vcat]');if(b)troca(b)};
  cats.onkeydown=ev=>{const L=$$('[data-vcat]',cats),i=L.indexOf(document.activeElement);if(i<0)return;const j={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:L.length-1}[ev.key];if(j==null)return;ev.preventDefault();const b=L[(j+L.length)%L.length];troca(b);b.focus({preventScroll:true})};
  centra($(`[data-vcat="${vzCat}"]`,cats));
  painel.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.vk){if(vzEst(f)[d.vk]===d.vv)return;return muda({[d.vk]:d.vv})}
    if(d.vconj){const c=vzConjuntos(f).find(x=>x.id===d.vconj);muda(c.est,{som:'ok'});return toast('Conjunto aplicado: '+c.nome)}
    if(d.vdupla){const x=VZ_DUPLAS[+d.vdupla];muda({cor:x[0],cor2:x[1]});return $(`[data-vdupla="${d.vdupla}"]`,painel)?.focus({preventScroll:true})}
    if('vcentra' in d)muda({zoom:100,px:50,py:50})};
  const solta=()=>{clearTimeout(V._s);V._s=setTimeout(salvar,300)};
  painel.oninput=ev=>{const i=ev.target,d=i.dataset;
    if(d.vs){if(!i._h){i._h=1;guarda()}f.est=vzLimpa({...vzEst(f),[d.vs]:+i.value});i.nextElementSibling.textContent=i.value+d.u;aplicaEstilo(f);previa();solta()}
    if(d.vt==='titulo'||d.vt==='frase')$(`[data-vconta="${d.vt}"]`,painel).textContent=`${[...i.value].length}/${i.maxLength}`};
  painel.onchange=ev=>{const i=ev.target,d=i.dataset;
    if(d.vs){i._h=0;salvar();cartoes()}
    else if(d.vt)muda({[d.vt]:i.value},{leve:1,som:'ok'});
    else if(d.vc)muda({[d.vc]:i.value});
    else if(d.vh){const s=new Set(vzEst(f).esconde);i.checked?s.delete(d.vh):s.add(d.vh);muda({esconde:[...s]})}
    else if(i.id==='vzImg'&&i.files[0])miniImg(i.files[0],1280,u=>muda({img:u,fundo:'img'}));
    else if(i.id==='vzFoto'&&i.files[0])lerRetrato(i.files[0],u=>{f.ret=u;salvar();refaz()})};
  /* arrastar a foto na prévia (só com o Retrato aberto, pra não brigar com a rolagem) */
  $('#vzPrev').onpointerdown=ev=>{const r=ev.target.closest('.vzRet');if(!r||vzCat!=='ret'||!f.ret)return;ev.preventDefault();guarda();const cx=r.getBoundingClientRect(),e0=vzEst(f),x0=ev.clientX,y0=ev.clientY,P=$('#vzPrev');P.setPointerCapture(ev.pointerId);
    P.onpointermove=m=>{const k=80/(e0.zoom/100);f.est=vzLimpa({...vzEst(f),px:e0.px-(m.clientX-x0)/cx.width*k,py:e0.py-(m.clientY-y0)/cx.height*k});const im=$('.vzRet img',P);im.style.cssText=vzFoto(f.est);['px','py'].forEach(q=>{const s=$(`[data-vs=${q}]`,painel);if(s){s.value=f.est[q];s.nextElementSibling.textContent=f.est[q]+'%'}})};
    P.onpointerup=P.onpointercancel=()=>{P.onpointermove=P.onpointerup=P.onpointercancel=null;aplicaEstilo(f);previa();salvar();cartoes()}};
  $('.vzAcoes',V).onclick=ev=>{const a=ev.target.closest('[data-va]')?.dataset.va;if(!a)return;
    if(a==='desfaz'){const H=VZ_HIST.get(f.id),x=H?.pop();if(x)muda(x,{hist:0,som:'ok'})}
    if(a==='zera'){muda({...EST0,img:vzEst(f).img},{som:'ok'});toast('Voltou ao padrão. Desfazer traz de volta.')}
    if(a==='sorte'){const R=L=>L[Math.floor(Math.random()*L.length)],d=R(VZ_DUPLAS),i=k=>R(k)[0];muda({cor:d[0],cor2:d[1],rolo:i(ROLOS),fundo:i(VZ_FUNDO),moldura:i(VZ_MOLDURA.slice(1)),efeito:i(VZ_EFEITO),carimbo:i(VZ_CARIMBO.slice(1)),placa:i(VZ_PLACA),banda:Math.random()<.5?'':i(VZ_BANDA),pano:i(VZ_PANO),abas:i(VZ_ABAS),papel:i(VZ_PAPEL),tom:i(VZ_TOM),tinta:R(VZ_TINTAS),fonte:i(FONTES)},{som:'ok'})}
    if(a==='codigo'){const cod=vzCodigo(vzEst(f)),m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">CÓDIGO DO ESTILO</h2><p>Mande pro amigo: ele cola aqui e a ficha dele fica com as suas peças. Foto, título, frase e kanji não vão junto.</p><div class="campo"><label for="vzCodM">Seu código</label><input id="vzCodM" readonly value="${cod}"></div><button type="button" class="bt pri" data-vcopia>Copiar código</button><form class="vzCola"><div class="campo"><label for="vzCodC">Código recebido</label><input id="vzCodC" autocomplete="off" spellcheck="false" maxlength="90" placeholder="KF1-…" aria-describedby="vzCodE"></div><p id="vzCodE" role="alert"></p><button class="bt pri">Aplicar código</button><button type="button" class="bt" data-fecha>Fechar</button></form>`);
      $('#vzCodM',m).onfocus=q=>q.target.select();$('[data-vcopia]',m).onclick=()=>copia(cod);
      $('form',m).onsubmit=q=>{q.preventDefault();const o=vzLeCodigo($('#vzCodC',m).value);if(!o){$('#vzCodE',m).textContent='Esse código está incompleto ou tem letra trocada. Copie de novo e cole inteiro.';return}m.remove();muda(o,{som:'ok'});toast('Estilo aplicado')}}};
 }};

/* ---------- Cartão Ninja e cartaz ---------- */
const vzImgSVG=(vb,d)=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);const [,,w,h]=vb.split(' ');im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w*3}" height="${h*3}" preserveAspectRatio="none">${d}</svg>`)});
/* foto com zoom e posição, a mesma conta do object-position + scale */
function vzCobre(x,im,X,Y,W,H,e){const s=Math.max(W/im.width,H/im.height)*e.zoom/100,w=im.width*s,h=im.height*s;x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.drawImage(im,X+(W-w)*e.px/100,Y+(H-h)*e.py/100,w,h);x.restore()}
async function vzPecasCanvas(x,f,e,X,Y,W,H){
  const c=vzCores(e),K='"Yuji Syuku","Shippori Mincho",serif';
  if(e.moldura){const m=await vzImgSVG('0 0 330 440',vzMoldura(e.moldura,...c));if(m)x.drawImage(m,X-W*.05,Y-H*.05,W*1.1,H*1.1)}
  if(e.banda){const m=await vzImgSVG('0 0 330 90',vzBanda(e)),r=/risc/.test(e.banda)&&await vzImgSVG('0 0 330 90',VZ_RISCO),lado=/^lado/.test(e.banda),w=W*(lado?.86:1.14),h=w*90/330;
    x.save();x.translate(X+W*(lado?.3:.5),Y+H*(lado?.1:e.banda==='baixo'?.8:.05));if(lado)x.rotate(-.42);if(m)x.drawImage(m,-w/2,-h/2,w,h);txt(x,vzVilaK(f),0,h*.17,`400 ${Math.round(w*42/330)}px ${K}`,'#23282e','center');if(r)x.drawImage(r,-w/2,-h/2,w,h);x.restore()}
  if(e.carimbo)await vzCarimboCanvas(x,e,X+W*.76,Y+H*.8,W*.34);
}
async function vzCarimboCanvas(x,e,X,Y,L){
  const c=vzCores(e)[0],m=await vzImgSVG('0 0 100 100',vzCarimbo(e.carimbo,c)),k=[...(VZ_CAR_TX[e.carimbo]||e.kanji||'忍')],cor=vzSobre(vzMix(c,'#000000',.12)),F=n=>`400 ${Math.round(L*n/100)}px "Yuji Syuku","Shippori Mincho",serif`,u=L/100;
  x.save();x.translate(X,Y);x.rotate(-.12);if(m)x.drawImage(m,-L/2,-L/2,L,L);
  if(VZ_CAR_TX[e.carimbo])k.forEach((q,i)=>txt(x,q,0,(i*37-7)*u,F(34),cor,'center'));else if(k.length>1)k.forEach((q,i)=>txt(x,q,(i*38-19)*u,13*u,F(35),cor,'center'));else txt(x,k[0],0,(e.carimbo==='gota'?28:19)*u,F(52),cor,'center');x.restore();
}
/* canvas é desenhado por partes: se outra chamada começar no meio, a antiga não pisa na nova */
const vzVez=new WeakMap();
async function vzNoCanvas(cv,pinta){const n=(vzVez.get(cv)||0)+1;vzVez.set(cv,n);const t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;await pinta(t);if(vzVez.get(cv)===n){const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.drawImage(t,0,0)}}
{const base=cartaoNinja;
  cartaoNinja=(f,cv)=>vzNoCanvas(cv,async t=>{const e=vzEst(f),g={...f,est:e};await base(g,t);const x=t.getContext('2d');
    if(f.ret&&vzFoto(e)){const im=await carregaImg(f.ret);if(im){vzCobre(x,im,60,170,405,540,e);x.strokeStyle=e.cor||'#ff6a13';x.lineWidth=6;x.strokeRect(60,170,405,540)}}
    await vzPecasCanvas(x,f,e,60,170,405,540);
    if(e.titulo)txt(x,e.titulo,530,160,cabe(x,e.titulo,490,'700 28px "Rajdhani",sans-serif'),e.cor2||'#efe5cf');
    if(e.frase){const q=`“${e.frase}”`;txt(x,q,540,764,cabe(x,q,960,'600 28px "Rajdhani",sans-serif'),'#efe5cf','center')}});}
{const base=cartazFicha;
  cartazFicha=(f,cv)=>vzNoCanvas(cv,async t=>{const e=vzEst(f);await base({...f,est:e},t);const x=t.getContext('2d');
    if(e.carimbo)await vzCarimboCanvas(x,e,170,950,200);
    if(e.titulo)txt(x,e.titulo,64,1096,cabe(x,e.titulo,760,'700 46px "Rajdhani",sans-serif'),e.cor2||'#efe6d2')});}
