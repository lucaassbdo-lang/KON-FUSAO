
/* =====================================================================
   EXTRA: estilo da ficha, modo mestre, trava de pontos, inventário,
   diário, selos, Cartão Ninja, Bingo Book, ficha teste e arena
   ===================================================================== */

/* ---------- dados ---------- */
const ROLOS=[['sapo','Sapo','Contrato do Jiraiya',''],['cobra','Cobra','Contrato do Orochimaru','-cobra'],['lesma','Lesma','Contrato da Tsunade','-lesma'],['proibido','Proibido','O pergaminho do Primeiro','-proibido']];
const ROLO_COR={sapo:'#bea98e',cobra:'#bfb3cc',lesma:'#cad8e0',proibido:'#d6bf86'};
const FUNDOS=[['padrao','Escuro','o fundo do menu',''],['vila','Konoha','a vila ao entardecer','assets/vila.webp'],['academia','Academia','a sala de aula','assets/academia.webp'],['kyuubi','Noite da Kyuubi','a arte do título','assets/titulo.webp']];
const CORES=['#ff6a13','#d7263d','#ffcf3a','#6fe0a0','#4cc3ff','#5b8cff','#b48cff','#ff79c6','#efe5cf'];
const FONTES=[['anton','Anton','impacto','"Anton",Impact,sans-serif'],['pincel','Yuji Syuku','pincel','"Yuji Syuku","Shippori Mincho",serif'],['serif','Shippori Mincho','pergaminho','"Shippori Mincho",Georgia,serif'],['raj','Rajdhani','militar','"Rajdhani","Segoe UI",sans-serif']];
const TRILHAS=[['menu','Staff Roll','a do menu'],['titulo','Abertura','a da tela-título'],['criacao','Final Showdown','a da criação'],['','Silêncio','sem música']];
const KANJIS='忍炎水雷風土影光闇龍狼鬼月血夢心剣花雪桜蛇鷹狐獅火氷'.split('');
const EST0={rolo:'sapo',kanji:'',cor:'',fundo:'padrao',img:'',luz:70,blur:0,vin:40,mus:'menu',fonte:'anton',layout:'registro',barra:'segmentada',retLado:'esq',esconde:[]};
/* opções de montagem da ficha (aba Estilo) */
const FICHA_LAYOUT=[['registro','Registro','faixa, nível em selo e números de combate'],['pergaminho','Pergaminho','papel claro, cara de documento antigo'],['compacto','Compacto','cabeçalho baixo, bom pra jogar no celular']];
const FICHA_BARRA=[['segmentada','Segmentada','blocos, cara de jogo de luta'],['lisa','Lisa','barra cheia com brilho'],['pincel','Pincel','borda de tinta']];
const FICHA_BLOCOS=[['radar','Radar'],['attrs','Atributos'],['nums','Cura e jutsu por rank'],['dados','Dados pra rolar']];
/* o estilo vem da ficha de outro player: tudo passa pela lista fechada de vzEst (fonte/visual-v6.js) antes de ir pra tela */
const est=f=>{try{return vzEst(f)}catch(_){return {...EST0}}};
const SELO_N={'子':'Rato','丑':'Boi','寅':'Tigre','卯':'Coelho','辰':'Dragão','巳':'Serpente','午':'Cavalo','未':'Carneiro','申':'Macaco','酉':'Galo','戌':'Cão','亥':'Javali'};
const SELOS={'Gōkakyū':'巳未申亥午寅','Hōsenka':'子寅戌丑卯寅','Chidori':'丑卯申','Raikiri':'丑卯申','Kawarimi':'未亥丑戌巳','Bunshin':'未巳寅','Henge':'戌亥未','Kuchiyose':'亥戌酉申未','Kai':'未','Suiryūdan':'丑申卯子亥酉丑午酉子寅戌寅巳丑未巳亥未子','Doryūheki':'寅卯亥戌','Kirigakure':'未','Mizu Bunshin':'未巳寅','Kage Bunshin':'十','Tajū Kage Bunshin':'十','Narakumi':'巳未'};
const FERRAMENTAS=[['Kunai','arma'],['Shuriken','arma'],['Fūma Shuriken','arma'],['Senbon','arma'],['Fio de aço','ferramenta'],['Papel explosivo','selo'],['Bomba de fumaça','ferramenta'],['Bomba de luz','ferramenta'],['Makibishi','ferramenta'],['Pílula de soldado','remédio'],['Pílula de sangue','remédio'],['Antídoto','remédio'],['Pergaminho de selamento','selo'],['Rações','suprimento']];
const RANK_BB=nv=>nv>80?'S+':nv>65?'S':nv>45?'A':nv>25?'B':nv>10?'C':'D';

/* ---------- ficha teste (pra caçar bug) ---------- */
const TESTE_ID='ficha-teste';
function fichaTeste() {
  const livres = { agi: 50, con: 18, nin: 20, cha: 14, gen: 6 };
  const clsp = { nin: 25, men: 5 };
  const tecnica = (n, m = 'Intermediário') => ({ n, m, a: 100, ma: m === 'Avançado' ? 100 : 50 });
  return {
    id: TESTE_ID, teste: true, nome: 'Ryuu Hyūga', idade: '19', vila: 'Konoha', ret: '',
    cla: 'hyuuga', ramo: 'principal', cls: 'nin', nivel: 36, patente: 'Chunin',
    afin: 'Raiton · Suiton', dj: 'byakugan', djEst: 1, iniOk: 1,
    livres, clsp, pkExtra: 4,
    perks: { 'Punho de Aço': 2, 'Afinidade Primordial': 2, 'Reserva Profunda': 3, 'Passo Fantasma': 1 },
    jutsus: [ ...jtIniciais({cla:'hyuuga'}), tecnica('Raikyū', 'Avançado'), tecnica('Suirō'), tecnica('Chidori'), tecnica('Shōsen'), tecnica('Narakumi'), tecnica('Hakke Kūshō'), tecnica('Raijū Tsuiga'), tecnica('Suijinheki'), tecnica('Saikan Chūshutsu'), tecnica('Transferência de Chakra') ],
    romp: 0, vidaAt: 3550, ckAt: null, inv: '', parc: '', alem: '', morto: false, ryo: 2500,
    hist: 'Chunin de Konoha em treino na Ponte. Use Raijū Tsuiga para testar a paralisia, Suijinheki para proteger um aliado ou Shōsen para curar a escolta.',
    itens: [{ n: 'Kunai', q: 6, t: 'Arremesso de treino' }, { n: 'Shuriken', q: 8, t: 'Arremesso à distância' },
      { n: 'Papel explosivo', q: 2, t: 'Selo explosivo' }, { n: 'Pílula de soldado', q: 1, t: 'Consumível' }],
    diario: [], hp: [], trava: { livres: { ...livres }, clsp: { ...clsp } },
    est: { rolo: 'cobra', kanji: '龍', cor: '#4cc3ff', fundo: 'vila', luz: 60, blur: 2, vin: 50, mus: 'menu', fonte: 'anton' },
  };
}

function abreFichaTeste() {
  let f = fichas.find((x) => x.id === TESTE_ID || (window.__loreDemo && x.id === 'demo-ficha'));
  if (!f) {
    f = fichaTeste();
    fichas.push(f);
    try { localStorage.setItem(KEY, JSON.stringify(fichas)); }
    catch (e) { toast('Sem espaço no navegador. A ficha de teste fica disponível nesta sessão.'); }
  }
  abreNinja(f.id);
}

/* ---------- modo mestre ---------- */
let mestreOnline=false;
const ehMestre=()=>mestreOnline||!!window.__dono||!!window.__porta;

/* ---------- trava de pontos ---------- */
function travar(f){f.trava={livres:{...(f.livres||{})},clsp:{...(f.clsp||{})},perks:{...(f.perks||{})}}}
/* nível de perk que o player não pode mais tirar sem o mestre liberar */
function pisoPerk(f,n){return ehMestre()||f.libera?0:Number(f.trava?.perks?.[n])||0}
function podeTirar(f,d,k){if(ehMestre()||f.libera)return true;return Number(f[d]?.[k]||0)>Number(f.trava?.[d]?.[k]||0)}
function regPonto(f,d,k,v){(f.hp=f.hp||[]).push({em:Date.now(),d,k,v});if(f.hp.length>300)f.hp.splice(0,f.hp.length-300)}

/* ---------- estilo aplicado na tela da ficha ---------- */
function aplicaEstilo(f){
  const e=est(f),S=$('#ficha'),R=$('#rolo'),suf=(ROLOS.find(r=>r[0]===e.rolo)||ROLOS[0])[3];
  const cor=e.cor||'#ff6a13';
  S.style.setProperty('--ora',cor);S.style.setProperty('--ora2',`color-mix(in srgb,${cor} 55%,#fff)`);
  S.style.setProperty('--fNome',(FONTES.find(x=>x[0]===e.fonte)||FONTES[0])[3]);
  R.style.setProperty('--rf',`url(${new URL(`assets/rolo-fim${suf}.png`,document.baseURI)})`);R.style.setProperty('--rp',`url(${new URL(`assets/rolo-papel${suf}.png`,document.baseURI)})`);
  R.style.setProperty('--rvt',`url(${new URL(`assets/rolo-vara-topo${suf}.png`,document.baseURI)})`);R.style.setProperty('--rvm',`url(${new URL(`assets/rolo-vara-meio${suf}.png`,document.baseURI)})`);R.style.setProperty('--rvb',`url(${new URL(`assets/rolo-vara-base${suf}.png`,document.baseURI)})`);
  R.style.setProperty('--rfc',ROLO_COR[e.rolo]||ROLO_COR.sapo);
  $('.rPapel',R).style.setProperty('--ora',`color-mix(in srgb,${cor} 62%,#2b1d10)`);$('.rPapel',R).style.setProperty('--ora2',`color-mix(in srgb,${cor} 45%,#2b1d10)`);
  $('.rVara i',R).textContent=e.kanji||'忍';
  const F=$('#fFundo'),fu=FUNDOS.find(x=>x[0]===e.fundo),src=e.fundo==='img'?e.img:(fu?fu[3]:'');
  F.style.backgroundImage=src?`url("${src}")`:'none';F.style.filter=`blur(${e.blur}px) brightness(${e.luz}%)`;F.style.setProperty('--vin',e.vin/100);F.classList.toggle('on',!!src);
}
function limpaEstilo(){const S=$('#ficha');['--ora','--ora2','--fNome'].forEach(p=>S.style.removeProperty(p))}

/* ---------- abas novas da ficha ---------- */
const EXTRA_ABA={};
EXTRA_ABA.inv={html(f){
  const m=ehMestre(),it=f.itens||[];
  return `<div class="bloco"><h2>Ryō e inventário</h2>${m?'':'<p class="trv">Travado pro jogador: quem adiciona e tira é o mestre. Você pode marcar o uso de um item.</p>'}
  <div class="invTopo"><div class="ryo"><small>Ryō</small>${m?`<input id="iRyo" type="number" min="0" value="${f.ryo||0}">`:`<b>${fmt(f.ryo||0)}</b>`}</div>
  ${m?`<div class="invAdd"><select id="iPre"><option value="">Ferramenta ninja…</option>${FERRAMENTAS.map(x=>`<option>${x[0]}</option>`).join('')}</select><input id="iNome" placeholder="ou outro item"><button class="bt pri" id="iAdd">Adicionar</button></div>`:''}</div>
  <div class="itens">${it.map((x,i)=>`<div class="item"><b>${esc(x.n)}</b><small>${esc(x.t||'item')}</small><span class="q">×${x.q}</span>
    <div class="itBt">${x.q>0?`<button class="bt mini" data-iu="${i}">Usar</button>`:''}${m?`<button class="bt mini" data-iq="${i}" data-v="1" aria-label="Mais">+</button><button class="bt mini" data-iq="${i}" data-v="-1" aria-label="Menos">−</button><button class="bt mini" data-ix="${i}" aria-label="Remover">✕</button>`:''}</div></div>`).join('')||'<p style="color:var(--mut)">Bolsa vazia.</p>'}</div></div>
  ${f.inv?`<div class="bloco"><h2>Anotações antigas</h2><p style="white-space:pre-wrap">${esc(f.inv)}</p></div>`:''}`},
 bind(f,re){
  const r=$('#iRyo');if(r)r.onchange=()=>{f.ryo=Math.max(0,+r.value||0);re()};
  const add=$('#iAdd');if(add)add.onclick=()=>{const n=$('#iPre').value||$('#iNome').value.trim();if(!n)return toast('Escolha ou escreva um item');f.itens=f.itens||[];const t=(FERRAMENTAS.find(x=>x[0]===n)||[0,'item'])[1];const ja=f.itens.find(x=>x.n===n);if(ja)ja.q++;else f.itens.push({n,q:1,t});sfx('ok');re()};
  $$('[data-iu]').forEach(b=>b.onclick=()=>{const x=f.itens[+b.dataset.iu];if(x.q>0){x.q--;toast(`${x.n} usado. Restam ${x.q}.`)}re()});
  $$('[data-iq]').forEach(b=>b.onclick=()=>{const x=f.itens[+b.dataset.iq];x.q=Math.max(0,x.q+(+b.dataset.v));re()});
  $$('[data-ix]').forEach(b=>b.onclick=()=>{f.itens.splice(+b.dataset.ix,1);re()});
 }};
EXTRA_ABA.diario={html(f){
  const pode=podeIni(f),D=(f.diario||[]).slice().sort((a,b)=>b.em-a.em),r=DI_NOVO[f.id]||{};
  const gal=x=>{const I=diImgs(x);return I.length?`<div class="diGal n${Math.min(I.length,4)}">${I.map((u,i)=>`<button type="button" class="verSo" data-dv="${esc(x.id)}" data-i="${i}" aria-label="Ver imagem ${i+1} de ${I.length}"><img src="${esc(u)}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>`:''};
  return `<div class="bloco"><h2>Diário de sessões</h2>${pode?`<div class="diNovo"><input id="dTit" maxlength="120" aria-label="Título" placeholder="Título (ex.: Sessão 3: a ponte)" value="${esc(r.t||'')}"><textarea id="dTx" aria-label="O que aconteceu" placeholder="O que aconteceu">${esc(r.x||'')}</textarea>
  <div id="dFx"></div><div><button type="button" class="bt pri" id="dAdd">Registrar</button></div></div>`:''}
  <div class="diLista">${D.map(x=>`<article class="diEnt"><header><b>${esc(x.titulo||'Sem título')}</b><time>${new Date(x.em).toLocaleDateString('pt-BR')}</time>${pode?`<button type="button" class="bt mini" data-de="${esc(x.id)}">Editar</button><button type="button" class="bt mini" data-dx="${esc(x.id)}" aria-label="Apagar registro">✕</button>`:''}</header>${gal(x)}<p>${esc(x.texto)}</p></article>`).join('')||vazioHTML('記','Diário em branco','Registre o que rolou em cada sessão: o mestre e a linha do tempo leem daqui.')}</div></div>`},
 bind(f,re){
  const acha=id=>(f.diario||[]).find(x=>x.id===id),T=$('#dTit'),X=$('#dTx');
  $$('[data-dv]').forEach(b=>b.onclick=()=>veImgs(diImgs(acha(b.dataset.dv)),+b.dataset.i));
  if(!T)return;
  const r=DI_NOVO[f.id]||={t:'',x:'',imgs:[]},fx=faixaImgs($('#dFx'),r.imgs);
  T.oninput=()=>{r.t=T.value};X.oninput=()=>{r.x=X.value};colaImgs($('.diNovo'),fx);
  $('#dAdd').onclick=()=>{if(fx.ocupado())return toast('Espera a imagem terminar de guardar.');const t=T.value.trim(),x=X.value.trim();if(!t&&!x&&!r.imgs.length)return toast('Escreva algo ou ponha uma imagem');
    (f.diario=f.diario||[]).push({id:'d'+Date.now().toString(36),em:Date.now(),titulo:t,texto:x,...(r.imgs.length?{imgs:[...r.imgs]}:{})});delete DI_NOVO[f.id];sfx('ok');re()};
  $$('[data-dx]').forEach(b=>b.onclick=async()=>{if(await kfConfirma('Apagar este registro do diário?',{ok:'Apagar'})){f.diario=f.diario.filter(x=>x.id!==b.dataset.dx);re()}});
  $$('[data-de]').forEach(b=>b.onclick=()=>{const x=acha(b.dataset.de);if(!x)return;const L=diImgs(x);
    const m=modal(`<h2>Editar registro</h2><div class="diNovo"><input id="deT" maxlength="120" aria-label="Título" value="${esc(x.titulo||'')}"><textarea id="deX" aria-label="Texto" rows="8">${esc(x.texto||'')}</textarea><div id="deF"></div></div><div class="rqPe"><button type="button" class="bt pri" data-ok>Salvar</button><button type="button" class="bt" data-fecha>Cancelar</button></div>`);
    const ex=faixaImgs($('#deF',m),L);colaImgs(m,ex);
    $('[data-ok]',m).onclick=()=>{if(ex.ocupado())return toast('Espera a imagem terminar de guardar.');const y=(fichas.find(z=>z.id===f.id)||f).diario?.find(z=>z.id===x.id);if(!y)return m.remove();
      y.titulo=$('#deT',m).value.trim();y.texto=$('#deX',m).value.trim();delete y.img;if(L.length)y.imgs=L;else delete y.imgs;m.remove();re()}});
 }};
EXTRA_ABA.estilo={html(f){
  const e=est(f);
  return `<div class="esGrade">
  <section class="bloco larga"><h2>Pergaminho</h2><div class="esOps">${ROLOS.map(r=>`<button class="esOp${e.rolo===r[0]?' on':''}" data-er="${r[0]}"><span class="esRolo" style="background-image:url(assets/rolo-papel${r[3]}.png)"></span><b>${r[1]}</b><u>${r[2]}</u></button>`).join('')}</div></section>
  <section class="bloco"><h2>Kanji pessoal</h2><p>Vai na etiqueta do pergaminho, no retrato e na carta da galeria.</p><div class="esKj"><input id="eKj" maxlength="2" value="${esc(e.kanji)}" placeholder="忍" aria-label="Kanji"></div><div class="esKjs">${KANJIS.map(k=>`<button class="${e.kanji===k?'on':''}" data-ek="${k}">${k}</button>`).join('')}</div></section>
  <section class="bloco"><h2>Cor de destaque</h2><div class="esCores">${CORES.map(c=>`<button class="${(e.cor||'#ff6a13')===c?'on':''}" data-ec="${c}" style="--c:${c}" aria-label="Cor ${c}"></button>`).join('')}<label class="esCorLivre" aria-label="Outra cor"><input type="color" id="eCor" value="${e.cor||'#ff6a13'}"></label></div></section>
  <section class="bloco larga"><h2>Cenário</h2><div class="esOps">${FUNDOS.map(x=>`<button class="esOp${e.fundo===x[0]?' on':''}" data-ef="${x[0]}"><span class="esPrev" ${x[3]?`style="background-image:url(${x[3]})"`:''}></span><b>${x[1]}</b><u>${x[2]}</u></button>`).join('')}
    <label class="esOp${e.fundo==='img'?' on':''}"><span class="esPrev up" ${e.img?`style="background-image:url('${esc(e.img)}')"`:''}>${e.img?'':'+'}</span><b>Imagem minha</b><u>sobe do aparelho</u><input type="file" accept="image/*" id="eImg" hidden></label></div>
    <div class="esSl">${[['luz','Luz',20,120,'%'],['blur','Desfoque',0,14,'px'],['vin','Vinheta',0,90,'%']].map(([k,n,a,b,u])=>`<label><span>${n}</span><input type="range" min="${a}" max="${b}" value="${e[k]}" data-es="${k}"><output>${e[k]}${u}</output></label>`).join('')}</div></section>
  <section class="bloco larga"><h2>Montagem da ficha</h2>
    <div class="esFicha"><div><h3>Layout</h3><div class="esLista">${FICHA_LAYOUT.map(x=>`<button class="${e.layout===x[0]?'on':''}" data-el="${x[0]}"><b>${x[1]}</b><u>${x[2]}</u></button>`).join('')}</div></div>
    <div><h3>Barras de vida e chakra</h3><div class="esLista">${FICHA_BARRA.map(x=>`<button class="${e.barra===x[0]?'on':''}" data-eb="${x[0]}"><span class="esBarra b-${x[0]}"><i></i></span><b>${x[1]}</b><u>${x[2]}</u></button>`).join('')}</div></div>
    <div><h3>Retrato</h3><div class="esLista">${[['esq','À esquerda'],['dir','À direita']].map(x=>`<button class="${e.retLado===x[0]?'on':''}" data-ed="${x[0]}"><b>${x[1]}</b></button>`).join('')}</div>
    <h3>No Status, mostrar</h3><div class="esChecks">${FICHA_BLOCOS.map(([k,n])=>`<label><input type="checkbox" data-eh="${k}"${(e.esconde||[]).includes(k)?'':' checked'}> ${n}</label>`).join('')}</div></div></div></section>
  <section class="bloco"><h2>Música da ficha</h2><div class="esLista">${TRILHAS.map(t=>`<button class="${e.mus===t[0]?'on':''}" data-em="${t[0]}"><b>${t[1]}</b><u>${t[2]}</u></button>`).join('')}</div></section>
  <section class="bloco"><h2>Fonte do nome</h2><div class="esLista">${FONTES.map(x=>`<button class="${e.fonte===x[0]?'on':''}" data-eo="${x[0]}" style="font-family:${x[3].replace(/"/g,"'")}"><b>${esc(f.nome)}</b><u>${x[2]}</u></button>`).join('')}</div></section>
  </div><p style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="bt" id="eZera">Voltar ao padrão</button><span class="trv">As mudanças valem na hora e ficam salvas neste ninja.</span></p>`},
 bind(f,re){
  const muda=fn=>{f.est=est(f);fn(f.est);salvar();aplicaEstilo(f);const y=$('#ficha').scrollTop;rFicha();$('#ficha').scrollTop=y};
  $$('[data-er]').forEach(b=>b.onclick=()=>{muda(e=>e.rolo=b.dataset.er);papelSom()});
  $$('[data-ek]').forEach(b=>b.onclick=()=>{muda(e=>e.kanji=b.dataset.ek);sfx('ok')});
  $('#eKj').onchange=e=>muda(x=>x.kanji=e.target.value.trim().slice(0,2));
  $$('[data-ec]').forEach(b=>b.onclick=()=>{muda(e=>e.cor=b.dataset.ec);sfx('hover')});
  $('#eCor').onchange=e=>muda(x=>x.cor=e.target.value);
  $$('[data-ef]').forEach(b=>b.onclick=()=>{muda(e=>e.fundo=b.dataset.ef);toca('aba')});
  $('#eImg').onchange=e=>{const fl=e.target.files[0];if(!fl)return;miniImg(fl,1280,u=>muda(x=>{x.img=u;x.fundo='img'}))};
  $$('[data-es]').forEach(s=>s.oninput=()=>{f.est=est(f);f.est[s.dataset.es]=+s.value;s.nextElementSibling.textContent=s.value+(s.dataset.es==='blur'?'px':'%');aplicaEstilo(f);clearTimeout(s._t);s._t=setTimeout(salvar,300)});
  $$('[data-em]').forEach(b=>b.onclick=()=>{muda(e=>e.mus=b.dataset.em);trilha(b.dataset.em||null)});
  $$('[data-eo]').forEach(b=>b.onclick=()=>{muda(e=>e.fonte=b.dataset.eo);sfx('ok')});
  $$('[data-el]').forEach(b=>b.onclick=()=>{muda(e=>e.layout=b.dataset.el);toca('aba')});
  $$('[data-eb]').forEach(b=>b.onclick=()=>{muda(e=>e.barra=b.dataset.eb);sfx('hover')});
  $$('[data-ed]').forEach(b=>b.onclick=()=>{muda(e=>e.retLado=b.dataset.ed);sfx('hover')});
  $$('[data-eh]').forEach(c=>c.onchange=()=>muda(e=>{const s=new Set(e.esconde||[]);c.checked?s.delete(c.dataset.eh):s.add(c.dataset.eh);e.esconde=[...s]}));
  $('#eZera').onclick=()=>{f.est={...EST0};salvar();aplicaEstilo(f);trilha('menu');rFicha()};
 }};
EXTRA_ABA.cartao={html(f){
  return `<div class="cdGrade"><section class="bloco"><h2>Cartão Ninja</h2><p>O cartão de informação, no estilo dos do Kabuto. Sai como imagem pra mandar no Discord.</p><canvas id="cvCard" width="1080" height="1350" class="cdPrev"></canvas><button class="bt pri" id="cdBaixa">Baixar cartão</button></section>
  ${ehMestre()?`<section class="bloco"><h2>Bingo Book</h2><p>A página de procurado desse ninja.</p><div class="campos"><div class="campo"><label for="bbRec">Recompensa (ryō)</label><input id="bbRec" type="number" min="0" value="${f.bbRec??Math.round(f.nivel*f.nivel*250/1000)*1000}"></div><div class="campo"><label for="bbCond">Condição</label><select id="bbCond">${['Vivo ou morto','Só vivo','Só morto'].map(x=>`<option${x===(f.bbCond||'Vivo ou morto')?' selected':''}>${x}</option>`).join('')}</select></div></div>
  <div class="campo"><label for="bbTx">Descrição</label><textarea id="bbTx" style="min-height:80px" placeholder="Crimes, técnicas conhecidas, aviso pra quem cruzar com ele.">${esc(f.bbTx||'')}</textarea></div>
  <canvas id="cvBB" width="1080" height="1440" class="cdPrev"></canvas><button class="bt pri" id="bbBaixa">Baixar página</button></section>`: ''}</div>`},
 bind(f,re){
  const card=$('#cvCard'),bb=$('#cvBB');
  const fontes=Promise.all(['400 92px Anton','400 60px "Yuji Syuku"','700 40px Rajdhani','600 30px Rajdhani']
    .map(x=>document.fonts?.load(x).catch(()=>0)));
  const pronto=fontes.then(()=>card.isConnected&&cartaoNinja(f,card));
  const prontoBB=bb&&fontes.then(()=>bb.isConnected&&ehMestre()&&bingoBook(f,bb));
  $('#cdBaixa').onclick=async()=>{await pronto;baixaCanvas(card,`cartao-${slug(f.nome)}.png`)};
  if(!bb)return;
  for(const id of camposBingo)if($('#'+id))$('#'+id).onchange=e=>{ /* a lista também guarda campo do mestre que não tem caixa na tela */
    if(!ehMestre())return;
    f[id]=id==='bbRec'?Math.max(0,+e.target.value):e.target.value;
    salvar();bingoBook(f,bb);
  };
  $('#bbBaixa').onclick=async()=>{await prontoBB;if(ehMestre())baixaCanvas(bb,`bingo-book-${slug(f.nome)}.png`)};
 }};

/* ---------- utilitários de imagem ---------- */
const slug=s=>String(s||'ninja').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'ninja';
function miniImg(file,max,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cb(cv.toDataURL('image/jpeg',.72))};im.src=r.result};r.readAsDataURL(file)}
async function baixaCanvas(cv,nome){
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  try{const d=window.claude?.use?await claude.use('downloads'):null;if(d){await d.save({filename:nome,data:blob});toast('Imagem salva');return}}catch(e){if(e&&e.code==='declined')return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
const carregaImg=src=>new Promise(r=>{if(!src)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
function cobre(x,im,X,Y,W,H){const s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s;x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.drawImage(im,X+(W-w)/2,Y+(H-h)/2*.4,w,h);x.restore()}
function txt(x,t,X,Y,font,cor,al){x.font=font;x.fillStyle=cor;x.textAlign=al||'left';x.fillText(t,X,Y)}
function cabe(x,t,max,font){const m=font.match(/^(.*?)(\d+)px(.*)$/);let s=+m[2];while(s>18){x.font=m[1]+s+'px'+m[3];if(x.measureText(t).width<=max)break;s-=2}return m[1]+s+'px'+m[3]}

async function cartaoNinja(f,cv){
  const x=cv.getContext('2d'),W=cv.width,H=cv.height,k=calc(f),e=est(f),cor=e.cor||'#ff6a13',c=CLA(f.cla)||{n:'?'},cl=CLSF(f.cls)||{n:'?'};
  x.fillStyle='#0b0a0d';x.fillRect(0,0,W,H);
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,cor+'40');g.addColorStop(.5,'#0b0a0d00');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.save();x.globalAlpha=.07;txt(x,e.kanji||'忍',W-40,H-60,'700 620px "Yuji Syuku",serif','#fff','right');x.restore();
  x.fillStyle=cor;x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,26);x.lineTo(0,70);x.fill();
  txt(x,'CARTÃO NINJA',60,130,'400 34px "Anton",Impact','#efe5cf');txt(x,'忍者情報カード',W-60,130,'400 30px "Yuji Syuku",serif',cor,'right');
  const ret=await carregaImg(retratoDe(f,'ficha'));const RX=60,RY=170,RW=405,RH=540;
  x.fillStyle='#1d1a22';x.fillRect(RX,RY,RW,RH);if(ret)cobre(x,ret,RX,RY,RW,RH);else txt(x,e.kanji||'忍',RX+RW/2,RY+RH/2+90,'400 260px "Yuji Syuku",serif','#ffffff22','center');
  x.strokeStyle=cor;x.lineWidth=6;x.strokeRect(RX,RY,RW,RH);
  const tx=530;txt(x,f.nome.toUpperCase(),tx,250,cabe(x,f.nome.toUpperCase(),W-tx-60,'400 92px "Anton",Impact'),'#efe5cf');
  txt(x,`${c.n} · ${cl.n}`,tx,310,'700 40px "Rajdhani",sans-serif',cor);
  txt(x,`${f.vila} · ${f.patente}`,tx,360,'600 34px "Rajdhani",sans-serif','#b3abbe');
  txt(x,`Nível ${f.nivel} · ${k.t[2]}`,tx,408,'600 34px "Rajdhani",sans-serif','#b3abbe');
  const afinidades=afinidadesVistas(f);
  let tagX=tx, tagY=470;
  for(const a of afinidades.slice(0,6)){
    x.font='700 28px "Rajdhani",sans-serif';
    const texto=a.length>20?a.slice(0,19)+'…':a, largura=Math.min(W-tx-60,x.measureText(texto).width+30);
    if(tagX+largura>W-60){tagX=tx;tagY+=46}
    if(tagY>525)break;
    x.fillStyle=cor+'33';x.fillRect(tagX,tagY,largura,38);
    txt(x,texto,tagX+15,tagY+27,cabe(x,texto,largura-30,'700 28px "Rajdhani",sans-serif'),'#efe5cf');
    tagX+=largura+10;
  }
  const L=[['Vida',fmt(k.vida)],['Chakra',fmt(k.ck)],['Soco',fmt(k.soco)],['Arma',fmt(k.arma)],['Jutsu C',fmt(k.jut)],['Ações',k.acoes]];
  L.forEach((s,i)=>{const X=tx+(i%3)*170,Y=590+Math.floor(i/3)*96;txt(x,s[0].toUpperCase(),X,Y,'700 22px "Rajdhani",sans-serif','#b3abbe');txt(x,String(s[1]),X,Y+46,'400 46px "Anton",Impact','#efe5cf')});
  /* radar */
  const n=ATR.length,R=175,cx=W/2,cy=1030,mx=Math.max(50,...ATR.map(a=>k.a[a.k]));
  const pt=(i,r)=>{const t=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(t)*r,cy+Math.sin(t)*r]};
  x.strokeStyle='#3a3442';x.lineWidth=2;[1,.66,.33].forEach(fr=>{x.beginPath();ATR.forEach((_,i)=>{const p=pt(i,R*fr);i?x.lineTo(...p):x.moveTo(...p)});x.closePath();x.stroke()});
  x.beginPath();ATR.forEach((a,i)=>{const p=pt(i,R*Math.max(.04,k.a[a.k]/mx));i?x.lineTo(...p):x.moveTo(...p)});x.closePath();x.fillStyle=cor+'55';x.fill();x.strokeStyle=cor;x.lineWidth=5;x.stroke();
  ATR.forEach((a,i)=>{const p=pt(i,R+52);txt(x,a.n.slice(0,3).toUpperCase(),p[0],p[1]-4,'400 30px "Anton",Impact','#efe5cf','center');txt(x,String(k.a[a.k]),p[0],p[1]+28,'700 26px "Rajdhani",sans-serif',cor,'center')});
  txt(x,'KON//FUSÃO',60,H-40,'400 30px "Anton",Impact','#7a7286');txt(x,new Date().toLocaleDateString('pt-BR'),W-60,H-40,'600 26px "Rajdhani",sans-serif','#7a7286','right');
}
async function bingoBook(f,cv){
  const x=cv.getContext('2d'),W=cv.width,H=cv.height,e=est(f),rk=RANK_BB(f.nivel);
  x.fillStyle='#e9dcbf';x.fillRect(0,0,W,H);
  for(let i=0;i<9000;i++){x.fillStyle=`rgba(90,60,20,${Math.random()*.06})`;x.fillRect(Math.random()*W,Math.random()*H,2,2)}
  const v=x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.75);v.addColorStop(0,'#0000');v.addColorStop(1,'#5a3a1455');x.fillStyle=v;x.fillRect(0,0,W,H);
  x.strokeStyle='#3a2410';x.lineWidth=4;x.strokeRect(40,40,W-80,H-80);x.lineWidth=1.5;x.strokeRect(54,54,W-108,H-108);
  txt(x,'ビンゴブック',W/2,150,'400 64px "Yuji Syuku",serif','#2b1d10','center');txt(x,'BINGO BOOK',W/2,205,'400 44px "Anton",Impact','#7a1f1f','center');
  const ret=await carregaImg(retratoDe(f,'ficha'));const RX=W/2-230,RY=250,RW=460,RH=560;
  x.fillStyle='#cdbb96';x.fillRect(RX,RY,RW,RH);if(ret){x.save();x.filter='sepia(.55) contrast(1.1)';cobre(x,ret,RX,RY,RW,RH);x.restore()}else txt(x,e.kanji||'忍',W/2,RY+RH/2+90,'400 260px "Yuji Syuku",serif','#2b1d1033','center');
  x.strokeStyle='#2b1d10';x.lineWidth=8;x.strokeRect(RX,RY,RW,RH);
  txt(x,'PROCURADO',W/2,905,'400 96px "Anton",Impact','#2b1d10','center');
  txt(x,f.nome.toUpperCase(),W/2,985,cabe(x,f.nome.toUpperCase(),W-200,'400 70px "Anton",Impact'),'#7a1f1f','center');
  x.font='700 36px "Rajdhani",sans-serif';const vila=f.vila||'?',vw=x.measureText(vila).width;txt(x,vila,W/2,1035,'700 36px "Rajdhani",sans-serif','#2b1d10','center');x.strokeStyle='#7a1f1f';x.lineWidth=5;x.beginPath();x.moveTo(W/2-vw/2-14,1022);x.lineTo(W/2+vw/2+14,1022);x.stroke();
  txt(x,`RANK ${rk}`,180,1120,'400 54px "Anton",Impact','#2b1d10');txt(x,(f.bbCond||'Vivo ou morto').toUpperCase(),W-180,1120,'700 34px "Rajdhani",sans-serif','#2b1d10','right');
  txt(x,'RECOMPENSA',W/2,1190,'700 30px "Rajdhani",sans-serif','#5a3a14','center');txt(x,(f.bbRec===0?'???':fmt(f.bbRec??Math.round(f.nivel*f.nivel*250/1000)*1000))+' ryō',W/2,1255,'400 66px "Anton",Impact','#2b1d10','center');
  const t=(f.bbTx||'').trim();if(t){x.font='600 28px "Rajdhani",sans-serif';const pal=t.split(/\s+/);let l='',y=1310;for(const p of pal){if(x.measureText(l+p).width>W-220){txt(x,l,W/2,y,'600 28px "Rajdhani",sans-serif','#3a2410','center');l='';y+=34;if(y>1380)break}l+=p+' '}if(y<=1380)txt(x,l,W/2,y,'600 28px "Rajdhani",sans-serif','#3a2410','center')}
  x.save();x.translate(W-190,330);x.rotate(-.25);x.strokeStyle='#b3122bcc';x.lineWidth=8;x.beginPath();x.arc(0,0,92,0,Math.PI*2);x.stroke();txt(x,'手配',0,24,'400 74px "Yuji Syuku",serif','#b3122bcc','center');x.restore();
}

/* =====================================================================
   ARENA
   ===================================================================== */
const ARENA_KEY='konfusao.arena', ARENA_PENDENTE='konfusao.arenaPendente', ARENA_ONLINE='konfusao.arenaOnline';
function pendenciaArena(valor){
  try {
    if (arguments.length===0) {
      const desta=JSON.parse(sessionStorage.getItem(ARENA_PENDENTE)||'null');if(desta)return desta;
      /* a aba fechou (ou caiu) antes de subir: a cópia do aparelho vale por um dia. Uma aba viva regrava a cada jogada, por isso a folga de 20 s. */
      const v=JSON.parse(localStorage.getItem(ARENA_PENDENTE)||'null'),idade=Date.now()-(v?.em||0);
      return v&&idade>20000&&idade<864e5?v:null;
    }
    if (valor) {const t=JSON.stringify({...valor,em:Date.now()});sessionStorage.setItem(ARENA_PENDENTE,t);localStorage.setItem(ARENA_PENDENTE,t)}
    else {sessionStorage.removeItem(ARENA_PENDENTE);localStorage.removeItem(ARENA_PENDENTE)}
  } catch {}
}
let AR=null,arHist=[],arAcao={autor:'',tipo:'soco',rank:'C',elem:'',alvos:[],extra:0,ignora:0,dAtk:'',def:{},conds:[],nomeTec:'',txt:'',custo:0,item:'',livre:false};
try{Object.defineProperty(window,'__AR',{get(){return AR},set(v){AR=v},configurable:true})}catch(e){} /* gancho pros testes */ try{Object.defineProperty(window,'__ARA',{get(){return arAcao},configurable:true})}catch(e){}
const EU=()=>cfg.perfil||null;
const NUVEM={modo:'local',db:null,rev:0,ouvindo:false,
  async init(){
    try{
      if(typeof window.claude?.use==='function'){
        const db=await Promise.race([claude.use('db'),new Promise(r=>setTimeout(()=>r(null),6000))]);
        if(db){const u=await claude.use('user');this.db=db;this.modo='artefato';
          try{const id=await u.id();const me=await u.me?.();cfg.perfil=Object.assign({},cfg.perfil||{},{id,apelido:cfg.perfil?.apelido||me?.name||'Ninja',online:true});salvaCfg()}catch(e){}
          this.ouve();return}
      }
    }catch(e){}
    if(typeof window.claude?.use!=='function')try{const r=await fetch('/api/arena',{headers:{accept:'application/json',...arqHeaders(arqToken())}});if(r.ok&&(r.headers.get('content-type')||'').includes('json')){const v=await r.json();this.mascarada=!!v.mascarada;
      this.modo='netlify';this.esperando=false;
      if(v&&v.s){AR=leArena(v.s);this.rev=v.rev;this.baseS=v.s}
      try{localStorage.setItem(ARENA_ONLINE,'1');localStorage.setItem(ARENA_KEY,this.baseS||'null')}catch(e){}
      const p=pendenciaArena();
      if(ehMestre()&&p?.luta&&(AR?.id===p.luta.id||!AR&&!p.base)){
        AR=fundeAR(leArena(p.base),leArena(p.luta),AR);
        this.sujo=true;this.iniciaEnvio();
      }else if(p)toast('A arena mudou. A cópia pendente está no backup desta aba.');
      this.pollar();return}}catch(e){}
    this.modo='local';
    const p=pendenciaArena();
    try{
      this.esperando=location.protocol!=='file:'&&localStorage.getItem(ARENA_ONLINE)==='1';
      AR=leArena(p?.luta||localStorage.getItem(ARENA_KEY)||'null');
      this.baseS=p?JSON.stringify(p.base):JSON.stringify(AR);
    }catch(e){AR=null}
    if(this.esperando){clearTimeout(this.retoma);this.retoma=setTimeout(()=>this.reconecta(),10000)}
  },
  async reconecta(){
    if(!this.esperando||this.reconectando||navigator.onLine===false)return;
    this.reconectando=true;
    try{await this.init();if(atual==='arena')rArenaSuave()}finally{this.reconectando=false}
  },
  ouve(){if(this.ouvindo||!this.db)return;this.ouvindo=true;
    try{this.db.doc('arena/mesa').onSnapshot(snap=>{const v=snap&&(typeof snap.data==='function'?snap.data():(snap.data!==undefined?snap.data:snap));if(v&&v.s){try{const novo=leArena(v.s);if(!novo){AR=null;if(atual==='arena')rArena()}else if(!AR||novo.rev>=(AR.rev||0)){AR=novo;if(atual==='arena')rArena()}}catch(e){}}})}catch(e){}},
  /* consulta adaptativa: rápida quando a luta mexe, devagar quando parada, nada com a aba escondida */
  pollar(){let espera=1500,quietos=0,buscando=null;
    const vai=()=>buscando||(buscando=busca().finally(()=>{buscando=null}));const busca=async()=>{clearTimeout(this.timer);
      /* não busca enquanto há jogada nossa por salvar: senão a versão velha do servidor atropela a jogada */
      if(!document.hidden&&['arena','mapa'].includes(atual)&&!this.sujo&&!this.salvando&&!this.encerrando){try{const base=this.rev;const r=await fetch('/api/arena?rev='+encodeURIComponent(base),{headers:arqHeaders(arqToken())});if(!r.ok)throw new Error();const v=await r.json();if(!v.igual)this.mascarada=!!v.mascarada;
        if(!this.sujo&&!this.salvando&&!this.encerrando&&base===this.rev&&v&&!v.igual&&v.rev!==this.rev){this.rev=v.rev;this.baseS=v.s||'null';const eraS=AR&&JSON.stringify(AR);AR=leArena(v.s);anotaRemoto(eraS);if(atual==='arena')rArenaSuave();else{$('#entrarBatalha').hidden=!AR;$('#arNova').hidden=!ehMestre()}quietos=0}else quietos++}catch(e){quietos++}}
      espera=quietos<10?1500:quietos<40?4000:10000;this.timer=setTimeout(vai,espera)};
    this.busca=vai;
    this.acorda=()=>{quietos=0;clearTimeout(this.timer);this.timer=setTimeout(vai,400)};
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.acorda()});
    this.timer=setTimeout(vai,espera)},
  async apaga(id){
    if(this.modo==='artefato')await this.db.doc('arena/mesa').set({s:'null',rev:0,em:Date.now()});
    else if(this.modo==='netlify'){
      this.encerrando=true;clearTimeout(this.retry);
      try{
        await this.envio;
        if(this.sujo)throw new Error('Há alterações por salvar. Tente encerrar novamente após a sincronização.');
        if(AR?.id!==id)throw new Error('A luta já mudou no servidor.');
        const [r,v]=await this.post('null',true);
        if(r.ok){this.rev=v.rev;this.baseS='null';this.sujo=false;pendenciaArena(null);try{localStorage.removeItem(ARENA_KEY)}catch(e){}return}
        if(r.status!==409||!v.atual)throw new Error(v.erro||'Não deu para encerrar a luta.');
        const base=leArena(this.baseS),rem=leArena(v.atual.s);
        this.rev=v.atual.rev;this.baseS=v.atual.s;
        if(rem?.id!==id){AR=rem;this.sujo=false;throw new Error('A luta já mudou no servidor.')}
        AR=fundeAR(base,AR,rem);
        throw new Error('A luta recebeu uma atualização. Confira os valores antes de encerrar.');
      }finally{this.encerrando=false;if(this.sujo)this.iniciaEnvio()}
    }else if(this.esperando)throw new Error('Reconecte a arena para encerrar a luta online.');
    else localStorage.removeItem(ARENA_KEY);
  },
  async post(s,apaga=false){
    /* mestre sem a chave deste aparelho recebe a arena sem os escondidos: gravar isso apagaria quem está escondido */
    if(this.mascarada&&ehMestre())throw new Error('Este aparelho não está guardado como do mestre na nuvem. Entre de novo com a senha (Configurações) antes de mexer na luta.');
    const r=await fetch('/api/arena',{method:'POST',headers:{'content-type':'application/json',...arqHeaders(arqToken())},body:JSON.stringify({s,base:this.rev,apaga})});
    return [r,await r.json()];
  },
  iniciaEnvio(){
    if(this.salvando||this.encerrando)return;
    clearTimeout(this.retry);
    this.envio=this.envia();
  },
  async envia(){
    this.salvando=true;let tent=0;
    try{
      while(this.sujo&&AR&&tent++<4){
        this.sujo=false;const s=JSON.stringify(AR);
        let r,v;
        try{[r,v]=await this.post(s)}catch(e){this.sujo=true;if(/guardado como do mestre/.test(e.message))toast(e.message);break}
        if(r.status===409&&v.atual){
          const base=leArena(this.baseS),rem=leArena(v.atual.s),eraS=JSON.stringify(AR);
          this.rev=v.atual.rev;this.baseS=v.atual.s;
          if((base||rem)&&rem?.id!==AR.id){
            AR=rem;this.sujo=false;toast('A luta mudou no servidor.');
          }else{
            AR=fundeAR(base,AR,rem);anotaRemoto(eraS);this.sujo=true;
          }
          rArenaSuave();
        }else if(r.ok&&v.rev!=null){
          this.rev=v.rev;this.baseS=s;
          try{localStorage.setItem(ARENA_KEY,s)}catch(e){}
          pendenciaArena(this.sujo&&AR?{base:JSON.parse(this.baseS),luta:AR}:null);
        }
        else if(r.status>=500){this.sujo=true;break}
        else{toast(v.erro||'Não deu pra salvar a arena.');break}
      }
    }finally{
      this.salvando=false;
      if(this.sujo&&!this.encerrando){
        this.falhas=(this.falhas||0)+1;
        if(this.falhas===1)toast('Arena com alterações por salvar. Tentando novamente…');
        this.retry=setTimeout(()=>this.iniciaEnvio(),Math.min(15000,1000*this.falhas));
      }else this.falhas=0;
    }
  },
  async salva(){
    if(!AR||!ehMestre())return;this.acorda&&this.acorda();AR.rev=(AR.rev||0)+1;const s=JSON.stringify(AR);
    if(this.modo==='artefato'){try{await this.db.doc('arena/mesa').set({s,rev:AR.rev,em:Date.now()})}catch(e){toast('Não deu pra salvar online (só quem foi convidado pode mexer).')}}
    else if(this.modo==='netlify'){this.sujo=true;pendenciaArena({base:JSON.parse(this.baseS||'null'),luta:AR});this.iniciaEnvio();await this.envio}
    else if(this.esperando)pendenciaArena({base:JSON.parse(this.baseS||'null'),luta:AR});
    else{try{localStorage.setItem(ARENA_KEY,s)}catch(e){}}
  }};
/* junta duas versões da luta que partiram da mesma base: o que EU mudei vale, o resto vem do servidor */
const modoTxt=()=>({local:'Neste aparelho',artefato:'Online (Claude)',netlify:'Online (servidor)'}[NUVEM.modo]);
function numerosDeFicha(f,k=calc(f)){
  return Object.fromEntries(Object.entries({
    ...k.a,genA:k.a.gen,acoes:k.acoes,soco:k.soco,arma:k.arma,jut:k.jut,gen:k.gen,cura:k.cura,res:k.res,vidaMax:k.vida,ckMax:k.ck,juken:k.juken||0,nivel:+f.nivel||0,esqPen:k.esqPen||0
  }).map(([campo,valor])=>[campo,Math.round(valor)]));
}
/* o que a classe leva pra luta e que muda no meio dela (subiu de nível, maestria da assinatura, estilo montado) */
function classeDeFicha(f,k=calc(f)){return {cls:f.cls,assin:Math.max(0,Math.min(2,+f.assin||0)),ritmo:!!k.ritmo,els:elsDe(f),lamina:laminaDe(f)}}
function estadoDeFicha(f){
  const k=calc(f);
  return {...k.a,genA:k.a.gen,...numerosDeFicha(f,k),acoes:k.acoes,cla:f.cla,...classeDeFicha(f,k),
    passo:pl(f,'Passo Fantasma'),perks:{...f.perks},armaProp:(typeof equipLoja==='function'&&equipLoja(f,'arma')?.prop)||'',armaGolpe:(typeof equipLoja==='function'&&equipLoja(f,'arma')?.golpe)||'',ctrl:f.ctrl?{...f.ctrl}:null,...herancaDeFicha(f)};
}
/* bijū selada e casa Hyūga entram na luta junto com os números (e se o mestre mexer no meio, atualizam) */
const herancaDeFicha=f=>{const b=typeof bijuuDe==='function'?bijuuDe(f):null,r=ramoDe(f);return {bijuu:b?{id:b.id,n:b.n,laco:lacoDe(f)}:null,regen:b?bijuuRegen(f):0,selo:!!(r?.selo&&!f.seloOff),casaSec:r?.id==='secundaria'}};
function atualizaNumerosFicha(c,f){
  const novo=numerosDeFicha(f),base=c.baseFicha,vida=c.st.vidaMax,ck=c.st.ckMax;
  for(const [campo,valor] of Object.entries(novo)){
    if(!base||!Object.hasOwn(base,campo)||c.st[campo]===base[campo])c.st[campo]=valor;
  }
  /* perk que o mestre mudou só nesta luta (editaLutador) fica; se a ficha mudar depois disso, vale a ficha */
  const pkF=JSON.stringify(f.perks||{});
  if(c.basePerks!==pkF){c.st.perks={...f.perks};c.basePerks=pkF}
  c.baseFicha=novo;
  const cn=classeDeFicha(f),cb=c.baseClasse;
  for(const k of Object.keys(cn))if(!cb||JSON.stringify(c.st[k])===JSON.stringify(cb[k]))c.st[k]=cn[k]; /* o que o mestre trocou na luta fica */
  c.baseClasse=cn;
  Object.assign(c.st,herancaDeFicha(f));
  c.st.passo=+c.st.perks['Passo Fantasma']||0;
  c.st.armaProp=(typeof equipLoja==='function'&&equipLoja(f,'arma')?.prop)||'';c.st.armaGolpe=(typeof equipLoja==='function'&&equipLoja(f,'arma')?.golpe)||'';
  {const les=(f.lesoes||[]).map(l=>l.n);if(JSON.stringify(les)!==JSON.stringify(c.lesoes||[]))c.lesoes=les} /* o mestre deu ou tirou lesão no meio da luta */
  if(c.st.vidaMax!==vida){
    if(c.vida>=vida)MOTOR.recuperaVida(c,c.st.vidaMax-c.vida);
    c.vida=Math.min(c.vida,c.st.vidaMax);
  }
  if(c.st.ckMax!==ck)c.ck=c.ck>=ck?c.st.ckMax:Math.min(c.ck,c.st.ckMax);
}
function lutadorDeFicha(f,lado){
  const st=estadoDeFicha(f),e=est(f);
  const assinatura=validaEquipamento(f,f.equipamento);
  if(assinatura?.tipo==='arma')st.equipamento=typeof equipNaLuta==='function'?equipNaLuta(assinatura):assinatura;
  const L0=MOTOR.lutador({id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),nome:f.nome,lado,fichaId:f.id,nv:f.nivel,st,kanji:e.kanji||'忍',cor:e.cor||'',vida:Math.min(st.vidaMax,f.vidaAt??st.vidaMax),ck:Math.min(st.ckMax,f.ckAt??st.ckMax),dono:f.dono||null,ret:f.ret||''});
  if(st.bijuu)L0.bijuu=st.bijuu.n;
  L0.baseFicha=numerosDeFicha(f);L0.basePerks=JSON.stringify(f.perks||{});L0.baseClasse=classeDeFicha(f);L0.time=f.time||'';L0.lesoes=(f.lesoes||[]).map(l=>l.n);
  /* ferimento que não foi tratado continua; quem está com 0 de vida entra caído e estável */
  L0.ferida=Math.max(L0.ferida||0,Math.min(MOTOR.FER.length-1,+f.ferida||0));
  if(L0.vida<=0){L0.vida=0;L0.caido=true;L0.queda={estado:'estavel',turnos:0}}
  L0.itens=(f.itens||[]).map((i,ix)=>({id:'fi'+ix,n:i.n,nota:i.loja?.ef?lojaEfeito(i):i.loja?LOJA_BASE.find(x=>x.id===i.loja.id)?.txt||'':i.t||'',usos:i.q==null||i.q===''?'':+i.q,q0:i.q==null||i.q===''?'':+i.q,cat:i.loja?.cat||'',...(i.loja?.ef?{ef:i.loja.ef,efv:i.loja.efv||0}:{}),...(i.loja?.cena?{cena:true}:{}),...(i.loja?.dano?{dano:i.loja.dano,rank:i.loja.rank,cond:i.loja.cond||''}:{})})).filter((_,ix)=>!f.itens[ix].fixo);return L0;
}
/* entra na luta descansado: vida e chakra cheios, sem ferimento e de pé */
function encheLutador(L){L.vida=L.st.vidaMax;L.ck=L.st.ckMax;L.ferida=0;L.caido=false;delete L.queda;return L}
const NPC_TIPO={tai:['Taijutsu',{tai:.4,agi:.25,con:.25,cha:.1}],ken:['Espadachim',{agi:.4,tai:.2,con:.25,cha:.15}],nin:['Ninjutsu',{nin:.4,cha:.3,con:.2,agi:.1}],gen:['Genjutsu',{gen:.4,cha:.3,men:.15,con:.15}],shi:['Tanque',{con:.5,tai:.2,cha:.2,agi:.1}]};
/* a ficha por trás do NPC rápido: o mesmo cálculo serve pra arena, pro mural e pra ficha rápida */
function fichaDeNpc(nome,nv,tipo,jt){
  const [_,p]=NPC_TIPO[tipo]||NPC_TIPO.tai,tot=3*nv+30+2*nv,livres={};for(const k in p)livres[k]=Math.round(tot*p[k]);
  return {id:'npc',nome,cla:'semcla',cls:tipo==='shi'?'shi':tipo,nivel:nv,livres,clsp:{},perks:{},jutsus:(jt||[]).filter(n=>JT.some(j=>j[1]===n)).map(n=>({n,m:nv>=45?'Avançado':nv>=20?'Intermediário':'Iniciante',a:0,ma:0}))};
}
function npc(nome,nv,tipo,lado,chefe,jt){
  const f=fichaDeNpc(nome,nv,tipo,jt);
  const L=lutadorDeFicha(f,lado);L.chefe=!!chefe;L.fichaId=null;if(f.jutsus.length)L.fichaNpc=f;if(chefe){const cn=CHEFE_NIVEIS[(chefe===true?1:chefe)-1]||CHEFE_NIVEIS[0];L.st.vidaMax=Math.round(L.st.vidaMax*cn.vida);L.vida=L.st.vidaMax;if(cn.acao)L.st.acoes=Math.min(4,(L.st.acoes||1)+1)}return L;
}
function podeMexer(c){if(!c)return false;if(ehMestre())return true;const eu=EU();return !!(eu&&c.dono&&c.dono===eu.id)}
/* controle do mestre: só age quem ele liberou (AR.lib). A liberação zera quando a vez passa, a menos que "liberar a vez sozinho" esteja ligado. */
const liberado=c=>!!(AR&&c&&((AR.lib||[]).includes(c.id)||(c.mestreDe&&(AR.lib||[]).includes(c.mestreDe))));
function podeAgir(c){if(!c||c.caido)return false;if(ehMestre())return true;return !!AR&&!AR.pausa&&podeMexer(c)&&liberado(c)&&MOTOR.turnoDe(AR,c)}
function ajustaLib(){const v=MOTOR.daVez(AR);AR.lib=AR.auto&&v&&v.lado==='a'?[v.id]:[]}
function passaVez(){const anterior=MOTOR.daVez(AR)?.id;MOTOR.proximo(AR);ajustaLib();segueVezCombate(anterior)}
/* desfazer: 25 passos. Cada passo guarda a luta antes da ação; o que chegou de outro aparelho depois (um player andou, rolou a queda)
   fica anotado em arRemotos e não se perde quando o mestre desfaz (fonte/arena-merge.js). */
let arRemotos=[],arRemotoN=0;
function snapshot(){if(AR){arHist.push({s:JSON.stringify(AR),n:arRemotoN});if(arHist.length>25)arHist.shift();const b=$('#aDesfaz');if(b)b.disabled=false}}
function anotaRemoto(antes){if(!AR)arHist=[];if(!antes||!AR||!arHist.length){arRemotos=[];return}
  if(JSON.parse(antes)?.id!==AR.id){arHist=[];arRemotos=[];return}
  arRemotos.push({n:++arRemotoN,de:antes,pra:JSON.stringify(AR)});if(arRemotos.length>30)arRemotos.shift()}
function salvaAR(){NUVEM.salva()}

/* redesenha sem voltar ao topo: guarda a rolagem da cena e o campo em foco */
let arPend=false, ferramentasArena=false;
function rArena(){
  const cena=$('#arena'),y=cena?cena.scrollTop:0,ae=document.activeElement;let foco=null;
  if(ae&&ae.closest&&ae.closest('#arCorpo,#arHudAvancado,#guiaTurno')&&ae!==document.body){
    const da=Object.keys(ae.dataset||{})[0];
    foco={id:ae.id||'',sel:da?`[data-${da.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())}="${ae.dataset[da]}"]`:'',ini:ae.selectionStart,fim:ae.selectionEnd}}
  for(const c of AR?.comb||[]){
    const f=c.fichaId&&fichas.find(x=>x.id===c.fichaId);
    if(f?.pubNpc)continue; /* player: a cópia pública não tem número, vale o que veio da luta */
    if(f){
      atualizaNumerosFicha(c,f);
      const e=validaEquipamento(f,f.equipamento);
      if(e?.tipo==='arma')c.st.equipamento=equipNaLuta(e);
      else delete c.st.equipamento;
    }else if(c.parceiro==='marionete')atualizaMarionete(c);
  }
  if(atual==='arena'){atualizaPainelMesa();pintaQuedas();mostraRolagensQueda()}
  rArena0();
  if(cena)cena.scrollTop=y;
  if(foco){const el=foco.id?document.getElementById(foco.id):(foco.sel?document.querySelector('#arCorpo '+foco.sel+',#arHudAvancado '+foco.sel):null);
    if(el){try{el.focus({preventScroll:true});if(foco.ini!=null&&el.setSelectionRange)el.setSelectionRange(foco.ini,foco.fim)}catch(x){}}}
  if(cena){cena.scrollTop=y;requestAnimationFrame(()=>{cena.scrollTop=y})}
  setTimeout(()=>{try{arenaFx()}catch(e){}},40); /* depois que o mapa desenhou as peças */
}
/* vindo da nuvem: não atropela quem está digitando */
function rArenaSuave(){if(atual==='arena')mostraRolagensQueda();const ae=document.activeElement;if(ae&&ae.closest&&ae.closest('#arCorpo,#arHudAvancado,#guiaTurno')&&/INPUT|TEXTAREA/.test(ae.tagName)){arPend=true;return}rArena()}
document.addEventListener('focusout',()=>{if(arPend){arPend=false;setTimeout(()=>{if(atual==='arena')rArena()},60)}});
/* o que a condição faz e como sai, pro toque no cartão */
const condTxt=n=>{const k=COND.find(x=>x[0]===n);return k?k[1]+' Sai: '+k[2]:n};
/* texto do ferimento pro card: o que ele faz com a cura */
function feridaTxt(c){const F=MOTOR.feridaDe(c);return 'Cura recebida rende '+Math.round(F.rende*100)+'%'+(F.teto<1?' e não leva a vida acima de '+Math.round(F.teto*100)+'%':'')+' até tratar fora da luta.'}
function rArena0(){
  const B=$('#arCorpo'), Av=$('#arAvancado'), hud=$('#arHudAvancado'),eu=EU();
  Av.hidden=!AR;
  if(!AR){Av.open=false;hud.replaceChildren()}
  $('#arModo').textContent=modoTxt()+(ehMestre()?' · mestre':'');
  $('#arQuem').textContent=eu?.apelido?eu.apelido:'Entrar';
  if(!AR){B.replaceChildren();return}
  const vez=MOTOR.daVez(AR);
  if(!visivelArena(MOTOR.achar(AR,arAcao.autor)))arAcao.autor=(visivelArena(vez)?vez:AR.comb.find(visivelArena))?.id||'';
  if(!ehMestre()&&!podeAgir(MOTOR.achar(AR,arAcao.autor))){const p=AR.comb.find(c=>!c.caido&&podeAgir(c));if(p)arAcao.autor=p.id}
  arAcao.alvos=arAcao.alvos.filter(id=>podeMirar(MOTOR.achar(AR,arAcao.autor),MOTOR.achar(AR,id)));
  const meus=eu?AR.comb.filter(c=>!c.caido&&c.dono&&c.dono===eu.id):[],travado=!ehMestre()&&meus.length&&!meus.some(podeAgir);
  const card=c=>{const v=Math.max(0,c.vida/c.st.vidaMax*100),k=c.st.ckMax?Math.max(0,c.ck/c.st.ckMax*100):0,eu2=EU();
    const tp=tipoLutador(c);return `<div class="luta${c.caido?' caido':''}${vez&&vez.id===c.id?' vez':''}${arAcao.alvos.includes(c.id)?' alvo':''}${arFiltroEsconde(c)?' arFora':''}" data-lc="${c.id}" data-tipo="${tp[0]}" style="--c:${esc(c.cor||(c.lado==='a'?'#4cc3ff':'#d7263d'))}">
      <div class="lTopo">${aparViva(c)?`<img class="lFoto" src="${esc(aparViva(c))}" alt="">`:`<i>${esc(c.kanji||'忍')}</i>`}<b>${esc(c.nome)}</b><span class="tag lt-${tp[0]}">${tp[1]}</span>${c.escondido?'<span class="tag esc" title="Os players não veem">ESCONDIDO</span>':''}${c.chefe?'<span class="tag r">CHEFE</span>':''}${vez&&vez.id===c.id?'<span class="tag">VEZ</span>':''}${c.lado==='a'&&!c.caido?(liberado(c)?'<span class="tag lib">LIBERADO</span>':'<span class="tag trv">封</span>'):''}${c.dono&&eu2&&c.dono===eu2.id?'<span class="tag b">seu</span>':''}</div>
      <div class="lBar"><span class="v" style="width:${v}%"></span>${c.escudo.v?`<span class="e" style="width:${Math.min(100,c.escudo.v/c.st.vidaMax*100)}%"></span>`:''}</div><small>${fmt(c.vida)} / ${fmt(c.st.vidaMax)}${c.escudo.v?` · ⛨ ${fmt(c.escudo.v)}`:''}</small>
      <div class="lBar ck"><span class="v" style="width:${k}%"></span></div><small>${fmt(c.ck)} / ${fmt(c.st.ckMax)} chakra · ${MOTOR.acoesDe(c)-(vez&&vez.id===c.id?c.seq:0)} ação(ões)</small>
      ${c.cond.length||(c.ferida||0)>=2?`<div class="lCond">${(c.ferida||0)>=2?`<span class="fer f${c.ferida}" title="${esc(feridaTxt(c))}">Ferimento ${esc(MOTOR.feridaDe(c).n)}</span>`:''}${c.cond.map(k=>`<span title="${esc(condTxt(k.n))}">${esc(k.n)}${k.c?' ×'+k.c:''}${k.t<90?' '+k.t:''}</span>`).join('')}</div>`:''}
      ${estadoClasse(c)}
      ${ehMestre()?`<details class="arGestao" data-gid="${c.id}"${(window.__gestAberta||new Set()).has(c.id)?' open':''}><summary>Gerenciar</summary><div class="arGestaoBotoes">
        ${livres(c)}${c.lado==='a'&&!c.caido?`<button class="bt mini${liberado(c)?' on':''}" data-lb="${c.id}">${liberado(c)?'Travar':'Liberar'}</button>`:''}
        <button class="bt mini" data-lv="${c.id}">Vida e chakra</button><button class="bt mini" data-lk="${c.id}">Condição</button><button class="bt mini" data-le="${c.id}">Ficha</button><button class="bt mini" data-lx="${c.id}" aria-label="Tirar da luta">Tirar</button>
        ${!c.dono&&eu2?`<button class="bt mini" data-lm="${c.id}">É meu</button>`:''}</div></details>`:''}</div>`};
  const visiveis=AR.comb.filter(c=>!c.oculto||ehMestre()||podeMexer(c)||enxergaOculto(c));
  const al=visiveis.filter(c=>c.lado==='a'),ini=visiveis.filter(c=>c.lado==='i');
  const A=arAcao,autor=MOTOR.achar(AR,A.autor);
  if(A.assinatura&&!MOTOR.propriedadeAssinatura(autor,A.tipo,true))A.assinatura=false;
  const ehDano=!['cura','escudo','plano','alem','leitura','habil','apoio','soltar','tratar'].includes(A.tipo);
  ferramentasArena=$('#arFerramentas')?.open??false;
  const meuNaArena=!ehMestre()&&(vez&&podeMexer(vez)?vez:visiveis.find(podeMexer));
  B.innerHTML=`<div class="arTopoInfo" data-perfil="${ehMestre()?'mestre':'jogador'}">
    <button type="button" class="bt mini" data-ir="titulo" aria-label="Voltar ao menu">←</button><div class="arIdentidade"><b>${esc(AR.nome)}</b><span>${vez?'Vez de '+esc(vePlayer(vez)?vez.nome:'???')+' · '+Math.max(0,MOTOR.acoesDe(vez)-vez.seq)+' ações':'Luta não iniciada'}${AR.pausa?' · PAUSADA':''}</span>${meuNaArena?`<small class="arMinhaFicha">Vida ${fmt(meuNaArena.vida)} · Chakra ${fmt(meuNaArena.ck)}${meuNaArena!==vez?' · 0 ações':''}</small>`:''}</div>
    ${!vez&&ehMestre()?'<button class="bt pri" id="arIniciarAgora">Iniciar</button>':''}<div class="arAcoesLuta">

      
      <details class="grupoAcoes" id="arFerramentas"${ferramentasArena?' open':''}><summary class="bt" aria-label="Mais da luta">Mais</summary><div class="grupoAcoesLista">      ${ehMestre()&&vez?`<button type="button" class="bt pri" id="aProx">Passar a vez</button>`:''}
        ${ehMestre()?'<button class="bt" id="arAdd">+ Lutador</button><button class="bt" type="button" id="abreElenco">Combatentes</button>':''}
        <button class="bt" type="button" id="arLogBt">Registro</button>
        ${ehMestre()?'<button class="bt" type="button" data-mesa-hist>Rolagens</button>':''}
        <button class="bt" id="arCalc">Calculadora de expressões</button>
        ${ehMestre() ? `<button class="bt" type="button" id="arOrdem">Ordem e turno</button><button class="bt" type="button" id="arPausa" aria-pressed="${!!AR.pausa}">${AR.pausa?'Continuar a luta':'Pausar a luta'}</button><button class="bt" id="arIni">${AR.ordem.length ? 'Reiniciar ordem' : 'Começar luta'}</button>
          <button type="button" class="bt" id="aDesfaz"${arHist.length?'':' disabled'}>Desfazer</button>
          <button class="bt" id="arLibTodos">Liberar aliados</button><button class="bt" id="arTravaTodos">Travar todos</button>
          <label class="arAuto"><input type="checkbox" id="arAuto"${AR.auto ? ' checked' : ''}> Liberar a vez automaticamente</label>
          <button class="bt red" id="arFecha">Encerrar luta</button>` : ''}
      </div></details>
    </div>
  </div>
  <div class="arFiltro" role="search"><input class="busca" id="arBusca" placeholder="Buscar lutador pelo nome" value="${esc(AR_FILTRO.q)}">${[['todos','Todos'],['pl','Players'],['npc','NPC aliados'],['ini','Inimigos']].map(([k,n])=>`<button type="button" class="bt mini${AR_FILTRO.t===k?' on':''}" data-arf="${k}" aria-pressed="${AR_FILTRO.t===k}">${n} <small>${k==='todos'?AR.comb.filter(visivelArena).length:AR.comb.filter(c=>visivelArena(c)&&tipoLutador(c)[0]===k).length}</small></button>`).join('')}</div>
  <div class="arCampo">
   <section class="arLado ali${al.length?'':' vz'}"><h3>Aliados</h3><div class="arTira">${al.map(card).join('')||'<p class="trv">Ninguém.</p>'}</div></section>
   <section class="arLado ini${ini.length?'':' vz'}"><h3>Inimigos</h3><div class="arTira">${ini.map(card).join('')||'<p class="trv">Ninguém.</p>'}</div></section>
  </div>`;
  hud.innerHTML=`<div class="arHud">
   <section class="aJan aVoce">${travado?'<div class="arTrava">封 Aguardando o mestre liberar o seu movimento.</div>':''}${autor?cabecaAutor(autor,vez):'<p class="trv">Escolha quem age.</p>'}
     <div class="campo"><label for="aAutor">Quem age</label><select id="aAutor">${AR.comb.filter(visivelArena).map(c=>`<option value="${c.id}"${c.id===A.autor?' selected':''}${podeAgir(c)?'':' disabled'}>${esc(c.nome)}${!ehMestre()&&podeMexer(c)&&!liberado(c)?' 封':''}</option>`).join('')}</select></div></section>
   <section class="aJan aCmd"${podeAgir(autor)?'':' inert'}>${listaComandos(autor)}
     <div class="aRodape">${ehMestre() ? `<details class="grupoAcoes aRodapeMenu"><summary class="bt">Ajustes</summary><div class="grupoAcoesLista">
         <button type="button" id="aMestreVC">Dano / cura</button><button type="button" id="aMestreCd">Efeitos</button><button type="button" id="aMestreCheio">Vida e chakra cheios (time)</button><button type="button" id="aMestreClima">Clima e hora</button><button type="button" id="aMestreXp">Experiência guardada</button><button type="button" id="aMestreFalas">Falas dos NPCs</button><button type="button" id="aMestreCen">Trocar cenário</button><button type="button" id="aMestrePr">Prompt de mapa visto de cima</button>
         <button type="button" id="aEdita"${autor?'':' disabled'}>Editar ficha</button>
       </div></details>` : ''}</div>
   </section>
   <section class="aJan aSub"${podeAgir(autor)?'':' inert'}><h3>${esc(A.nomeTec||MOTOR.TIPOS[A.tipo]||'Ação')}<small>${esc(A.nomeTec?(MOTOR.TIPOS[A.tipo]||''):'')}</small></h3>
     ${A.txt?`<p class="aNota">${esc(A.txt)}</p>`:''}
     <div class="aCols"><div class="aCtl">
     <div class="campos">
      ${['jutsu','genjutsu','tecnica'].includes(A.tipo)?`<div class="campo"><label for="aTipoG">Tipo</label><select id="aTipoG">${[['jutsu','Jutsu'],['genjutsu','Genjutsu'],['tecnica','Técnica física']].map(([k,n])=>`<option value="${k}"${k===A.tipo?' selected':''}>${n}</option>`).join('')}</select></div>`:''}
      ${['jutsu','genjutsu','tecnica','cura','escudo'].includes(A.tipo)?`<div class="campo"><label for="aRank">Rank</label><select id="aRank">${Object.keys(MOTOR.RKM).map(r=>`<option${r===A.rank?' selected':''}>${r}</option>`).join('')}</select></div>`:''}
      ${A.tipo==='jutsu'?`<div class="campo"><label for="aElem">Elemento</label><select id="aElem"><option value="">Nenhum</option>${ELEM_K.map(e=>`<option value="${e}"${e===A.elem?' selected':''}>${EL[e]}</option>`).join('')}</select></div>`:''}
      ${A.tipo==='habil'?`<div class="campo"><label for="aNomeH">Nome</label><input id="aNomeH" value="${esc(A.nomeTec||'')}" placeholder="Habilidade"></div><div class="campo"><label for="aCusto">Custo de chakra</label><input id="aCusto" type="number" min="0" value="${A.custo||0}"></div>`:''}
     </div>
     ${A.tipo==='habil'?`<div class="campo"><label for="aTxt">Efeito / anotação (vai pro registro)</label><textarea id="aTxt" rows="2">${esc(A.txt||'')}</textarea></div><label class="aChk"><input type="checkbox" id="aLivre"${A.livre?' checked':''}> Não gasta ação</label>`:''}
     ${opcoesAcao(autor)}
     ${['plano','alem','soltar'].includes(A.tipo)?'':`<div class="campo"><label>Alvos${A.tipo==='habil'?' (opcional)':''} <small>${A.tipo==='apoio'?'(um aliado)':'(toque nos cartões ou aqui; mais de um = em área)'}</small></label><div class="aAlvos">${AR.comb.filter(c=>podeMirar(autor,c)).map(c=>`<button class="${A.alvos.includes(c.id)?'on':''}" data-aa="${c.id}">${esc(c.nome)}</button>`).join('')}</div></div>`}
     ${ehDano?`<div class="campos"><div class="campo"><label for="aDado">d${MOTOR.dadoDe(autor,'atk')} do ataque</label><input id="aDado" type="number" min="1" max="${MOTOR.dadoDe(autor,'atk')}" placeholder="auto" value="${A.dAtk||''}"></div>
      <div class="campo"><label for="aExtra">Bônus extra</label><input id="aExtra" type="number" value="${A.extra||0}"></div>
</div>
      <details class="aAjustes"${A.tipo==='controle'?' hidden':''}${+A.ignora||A.conds.length?' open':''}><summary>Mais ajustes do golpe${+A.ignora||A.conds.length?' ·  em uso':''}</summary>
      <div class="campo"><label for="aIgn">Ignora resistência</label><select id="aIgn">${[...new Set([0,.25,.5,.75,1,+A.ignora||0])].sort((a,b)=>a-b).map(v=>[v,v?Math.round(v*100)+'%':'Não']).map(([v,n])=>`<option value="${v}"${+A.ignora===v?' selected':''}>${n}</option>`).join('')}</select></div>
      <div class="campo"><label>Condição extra no acerto</label><div class="aAlvos">${[...new Set(['Atordoado','Preso','Derrubado','Sangrando','Envenenado','Cego','Chakra bloqueado','Amedrontado','Em genjutsu',...A.conds])].map(n=>`<button class="${A.conds.includes(n)?'on':''}" data-acn="${n}">${n}</button>`).join('')}</div></div></details>
      `:''}</div>
      ${ehDano?`${A.alvos.length?`<div class="aDefs"><h3>Defesa de cada alvo</h3>${A.alvos.map(id=>{const a=MOTOR.achar(AR,id);if(!a)return '';const d=A.def[id]||{tipo:'nenhuma'};return `<div class="aAl"><div class="aDef"><b>${esc(a.nome)}</b>
        <select data-dt="${id}" aria-label="Defesa de ${esc(a.nome)}">${Object.entries(MOTOR.DEFS).filter(([k])=>k===d.tipo||MOTOR.defesasDe(AR,a,A,autor).includes(k)).map(([k,n])=>`<option value="${k}"${k===d.tipo?' selected':''}>${n}${k==='kawarimi'?' (50 chakra)':k==='negar'?' (só jutsu)':''}</option>`).join('')}</select>
        ${d.tipo!=='nenhuma'?`<input type="number" min="1" max="${MOTOR.dadoDe(MOTOR.achar(AR,id),'def')}" placeholder="d${MOTOR.dadoDe(MOTOR.achar(AR,id),'def')} auto" data-dd="${id}" value="${d.d||''}" aria-label="Dado da defesa"><input type="number" placeholder="bônus" data-dx="${id}" value="${d.extra||''}" aria-label="Bônus extra da defesa">`:''}
        ${d.tipo==='esquiva'&&MOTOR.temC(a,'Cego')&&!MOTOR.perk(a,'Sensor')?`<label class="aChk"><input type="checkbox" data-dsente="${id}"${d.sente?' checked':''}> Cego: ouve ou sente o golpe</label>`:''}${d.tipo==='negar'?`<select data-dr="${id}" aria-label="Rank do jutsu de defesa">${Object.keys(MOTOR.RKM).map(r=>`<option${r===(d.rank||'C')?' selected':''}>${r}</option>`).join('')}</select>`:''}</div>${cartaAlvo(autor,a)}</div>`}).join('')}</div>`:'<div class="aDefs vazio"><span aria-hidden="true">☛</span><p>Toque num inimigo (no campo ou nos cartões) para ver a conta do golpe aqui.</p></div>'}`:''}</div>
     ${autor?`<p class="aPrev">${previa(autor)}</p>${contaCustoArena(autor)}`:''}
     <div class="aBts"><button class="bt pri" id="aVai"${ehMestre()&&autor&&podeAgir(autor)&&!MOTOR.recargaDe(autor,A)&&(A.livre||(autor.seq||0)+MOTOR.acoesPede(autor,A)<=MOTOR.acoesDe(autor))?'':' disabled'}>Resolver</button></div>
   </section>
  </div>`;
  bindArena();
}
const TIPO_IC={soco:'拳',arma:'刃',tecnica:'撃',jutsu:'術',genjutsu:'眼',cura:'✚',escudo:'⛨',plano:'巻',leitura:'読',alem:'✸'};
/* ---------- comandos da arena: tudo que o ninja sabe fazer, direto da ficha ---------- */
let arAba='atq',arHabs={};
const ELEM_K=['katon','fuuton','raiton','doton','suiton'];
const ABAS_AR=[['atq','Ataque','撃'],['jut','Jutsus','術'],['apo','Apoio','✚'],['alem','Além','✸','Além do Limite'],['hab','Habil.','技','Habilidades, perks e itens']];
function presetJutsu(j){
  const nome=nomeJutsu(j.n);
  const d=JT.find(x=>x[1]===nome);
  const fx=Object.hasOwn(JT_TATICOS,nome)?JT_TATICOS[nome]:Object.hasOwn(JT_FX,nome)?JT_FX[nome]:null;let tipo=j.tipo||'jutsu',elem=j.elem||'',ignora=+j.ign||0,conds=[...(j.conds||[])];
  if(fx){tipo=fx.tipo||'apoio';elem=fx.elem||(tipo==='jutsu'&&ELEM_K.includes(naturezaJutsu(d))?naturezaJutsu(d):'');ignora=fx.ignora||0;conds=[...(fx.conds||[])]}
  else if(ELEM_K.includes(naturezaJutsu(d))){tipo='jutsu';elem=naturezaJutsu(d)}
  else if(d&&d[0]==='gen')tipo='genjutsu';else if(d&&d[0]==='corpo')tipo='tecnica';else if(d&&d[0]==='med')tipo='cura';
  const rank=j.r||d?.[2]||'C',maestria=j.m||'Intermediário';
  return {tipo,rank,elem,maestria,ignora,conds,deslocamento:!!fx?.deslocamento,livre:!!fx?.deslocamento,nomeTec:nome,txt:j.e||d?.[3]||''};
}
/* custo que a arena cobra de verdade: com fadiga, controle afinado, clones extras e metade do chakra */
function custoPreset(c,p){
  const e=MOTOR.efeitoJutsu(p);if(c&&(e.sombra||e.ckParte))return MOTOR.custoAcao(c,p);
  return MOTOR.custo(['apoio','habil','controle'].includes(p.tipo)?'jutsu':p.tipo,p.rank,c,p.maestria,p.nomeTec);
}
/* o que o texto promete além de dano e condição, em etiquetas curtas */
function etiquetasEfeito(p){
  const e=MOTOR.efeitoJutsu(p),L=[],n=MOTOR.quantosClones(p);
  if(MOTOR.acoesPede({st:{acoes:9}},p)>1)L.push(['acao','2 ações']);
  if(e.projeteis)L.push(['proj',e.distintos?'Até 3 alvos, metade do dano em cada':e.projeteis+' projéteis de '+(e.mult===.5?'metade':Math.round(e.mult*100)+'%')+' do dano']);
  if(e.noAlvo)L.push(['cond',[e.noAlvo.resist?'−'+-e.noAlvo.resist+'% de resistência':'',e.noAlvo.dado?'−'+-e.noAlvo.dado+' nos dados':''].filter(Boolean).join(' e ')+' no alvo, '+e.noAlvo.t+(e.noAlvo.t>1?' turnos':' turno')]);
  if(e.custaVida)L.push(['preco','Custa '+Math.round(e.custaVida*100)+'% da sua vida']);
  if(n)L.push(['clone',n+(n>1?' clones':' clone')+', 30% do dano']);
  if(e.copias)L.push(['clone',e.copias.chance<1?'50% de pegar no '+(e.copias.ninken?'ninken':'clone'):'Clone leva 1 golpe']);
  if(e.atk)L.push(['dado','+'+e.atk+' no seu ataque']);
  if(e.semOlho)L.push(['dado','−2 no ataque sem Sharingan ou Velocidade Cegante']);
  if(e.critico)L.push(['dado','Acertou, é crítico']);
  if(e.soKawarimi)L.push(['dado','Só Kawarimi defende']);
  if(e.tempestade)L.push(['req','Precisa de tempestade ou de um Katon antes']);
  if(e.semDano)L.push(['dado','Sem dano']);
  return L;
}
/* ---------- carta de jutsu: dano, custo e efeito num relance ---------- */
const JT_KAN={yoton:'熔',futton:'沸',bakuton:'爆',ranton:'嵐',shakuton:'灼',katon:'火',fuuton:'風',raiton:'雷',doton:'土',suiton:'水',mokuton:'木',hyoton:'氷',jiton:'磁',neutro:'術',corpo:'体',gen:'幻',med:'医',fuu:'封',cla:'家',yy:'陰'};
const JT_PAPEL={jutsu:'Ataque',genjutsu:'Ilusão',tecnica:'Golpe',cura:'Cura',escudo:'Defesa',apoio:'Apoio',controle:'Controle',habil:'Utilidade'};
function dadosCartaJutsu(f,j){
  const nome=nomeJutsu(j.n),d=infoJutsu(nome),p=presetJutsu(j);
  const nat=naturezaJutsu(d)||(p.elem||'neutro');
  let st=null;try{st=f?estadoDeFicha(f):null}catch{st=null}
  const au=st?{st,usos:{},olho:null,cond:[],lesoes:(f.lesoes||[]).map(l=>l.n)}:null;
  const ta=Object.hasOwn(JT_TATICOS,nome)?JT_TATICOS[nome]:null,ef=ta?.efeito||{};
  const tipoC=['apoio','habil','controle'].includes(p.tipo)?'jutsu':p.tipo;
  const ck=custoPreset(au,p);
  const m=MOTOR.MAESTRIA[p.maestria]||[1,0];
  let num='',numL='';
  const ehApoio=papelKit(d)==='apoio'&&!['cura'].includes(p.tipo);
  if(!ehApoio&&['jutsu','genjutsu','tecnica','cura'].includes(p.tipo)&&!MOTOR.efeitoJutsu(p).semDano&&au){num=fmt(Math.round(MOTOR.danoBase(au,p.tipo,p.rank,{nomeTec:p.nomeTec||''})*(MOTOR.efeitoJutsu(p).mult||1)));numL=p.tipo==='cura'?'cura':MOTOR.efeitoJutsu(p).mult?'dano por projétil':'dano'}
  else if(ef.escudo){num=st?fmt(Math.round(st.vidaMax*ef.escudo/100)):ef.escudo+'%';numL='escudo'}
  else if(ef.reducao){num='−'+ef.reducao+'%';numL='dano sofrido'}
  else if(ef.danoFisico){num='+'+ef.danoFisico+'%';numL='dano físico'}
  else if(ef.dano){num='+'+ef.dano+'%';numL='dano em tudo'}
  else if(ef.dado){num='+'+ef.dado;numL='em todos os dados'}
  else if(ta?.controle){num=ta.controle[0];numL=ta.controle[1]+(ta.controle[1]>1?' turnos':' turno')}
  const chips=[];
  const condEl={katon:'Queimado',raiton:'Paralisado',suiton:'Encharcado'}[p.elem];
  for(const c of new Set([...(p.conds||[]),...(ta?.conds||[]),...(condEl&&p.tipo==='jutsu'?[condEl]:[])]))chips.push(['cond',c+((MOTOR.efeitoJutsu(p).dura||{})[c]||(c==='Queimado'&&MOTOR.efeitoJutsu(p).dura?.['Queimado (Katon)'])?' '+(MOTOR.efeitoJutsu(p).dura[c]||3)+(MOTOR.efeitoJutsu(p).dura[c]===1?' turno':' turnos'):'')]);
  chips.push(...etiquetasEfeito(p));
  if(p.ignora)chips.push(['ign','Ignora '+Math.round(p.ignora*100)+'% da resistência']);
  if(/área/i.test(d?.[3]||p.txt||''))chips.push(['area','Área']);
  {const al=/Alcance: ([^.]+)\./.exec(d?.[3]||p.txt||'');if(al)chips.unshift(['al',al[1].length>34?al[1].slice(0,32)+'…':al[1]])}
  if(ef.queima)chips.push(['cond','Queima quem encosta']);if(ef.reducao&&ef.danoFisico)chips.push(['dado','+'+ef.danoFisico+'% de dano físico']);
  if(ef.t)chips.push(['dur',ef.t+(ef.t>1?' turnos':' turno')]);
  if(ta?.recarga)chips.push(['rec','Recarga '+ta.recarga]);
  if(m[1]&&['jutsu','genjutsu','tecnica','controle'].includes(p.tipo))chips.push(['dado',(m[1]>0?'+':'')+m[1]+' no seu ataque ('+p.maestria+')']);
  return {nome,rank:p.rank,nat,natN:({hyoton:'Hyōton',jiton:'Jiton',...EL})[nat]||'Técnica',kan:JT_KAN[nat]||'術',cor:EL_COR[nat]||EL_COR[p.elem]||'',
    papel:ehApoio&&!ta?.controle?'Apoio':JT_PAPEL[p.tipo]||'Técnica',maestria:p.maestria,ck,ckConta:ck&&au?MOTOR.custoDetalhe(tipoC,p.rank,au,p.maestria,p.nomeTec||nome):null,num,numL,chips,txt:j.e||d?.[3]||''};
}
/* conta do custo de chakra, igual em todo lugar (19/12): o número grande aparece uma vez só, no topo;
   a conta abre embaixo, uma linha por desconto, com uma barra que mostra o quanto saiu do preço base. */
function contaCustoHTML(d,{aberto=false,titulo='De onde vem esse custo'}={}){
  if(!d||!d.bruto)return '';
  const dif=d.final-d.bruto,lado=dif<0?'menos':dif>0?'mais':'',max=Math.max(d.bruto,d.final),pct=x=>Math.max(3,Math.round(x/max*100));
  const rot=dif<0?`${Math.round(-dif/d.bruto*100)}% mais barato`:dif>0?`${Math.round(dif/d.bruto*100)}% mais caro`:'preço base';
  const cap=t=>t?t[0].toUpperCase()+t.slice(1):t;
  return `<details class="ckConta"${aberto?' open':''}><summary><span>${esc(titulo)}</span><em class="${lado}">${rot}</em></summary>
    <div class="ckBarra" aria-hidden="true"><i class="ckBase" style="width:${pct(d.bruto)}%"></i><i class="ckFim ${lado}" style="width:${pct(d.final)}%"></i></div>
    <ol class="ckLinhas"><li><span>Base do rank</span><b>${fmt(d.bruto)}</b></li>${d.passos.map(([t,x])=>`<li class="${x>0?'mais':'menos'}"><span>${esc(cap(t))}</span><b>${x>0?'+':'−'}${fmt(Math.abs(x))}</b></li>`).join('')}<li class="ckTot"><span>Você paga</span><b>${fmt(d.final)}</b></li></ol></details>`;
}
function cartaJutsu(f,j,extra=''){
  const c=dadosCartaJutsu(f,j);
  return `<article class="jCarta" style="${c.cor?'--el:'+c.cor:''}">
    <header><span class="jKan" aria-hidden="true">${c.kan}</span><div class="jTit"><b>${esc(c.nome)}</b><small>${esc(c.natN)} · ${esc(c.papel)} · ${esc(c.maestria)}</small></div><span class="jRank" aria-label="Rank ${c.rank}">${c.rank}</span></header>
    <div class="jNums">${c.num?`<div class="jPri"${/^(dano|cura)/.test(c.numL)?` data-conta="j" data-jn="${esc(j.n)}"`:''}><b>${c.num}</b><small>${esc(c.numL)}</small></div>`:''}<div><b>${c.ck?fmt(c.ck):'0'}</b><small>chakra</small></div></div>${c.ckConta&&c.ckConta.passos.length?contaCustoHTML(c.ckConta):''}
    ${c.chips.length?`<div class="jChips">${c.chips.map(([k,t])=>`<span class="jc-${k}">${esc(t)}</span>`).join('')}</div>`:''}
    <p>${esc(c.txt)}</p>${extra}</article>`;
}
function habsDe(c){
  arHabs={};const out={atq:[],jut:[],apo:[],alem:[],hab:[]};if(!c)return out;let n=0;
  const f=(c.fichaId&&fichas.find(x=>x.id===c.fichaId))||c.fichaNpc,G={soco:'atq',arma:'atq',tecnica:'atq',jutsu:'jut',genjutsu:'jut',controle:'jut',cura:'apo',escudo:'apo',apoio:'apo',habil:'hab'};
  const add=(g,o)=>{const k=o.k||'h'+(n++);arHabs[k]=o;out[g].push({k,...o})};
  const gen=(tipo,nome,ic,sub)=>({tipo,nomeTec:'',n:nome,ic,sub});
  add('atq',gen('soco','Soco','拳','corpo a corpo'));add('atq',gen('arma','Arma','刃','golpe com arma'));add('atq',gen('tecnica','Técnica física','撃','golpe especial'));
  add('atq',{k:'arremesso',...gen('arma','Arremesso','➶','ataque à distância'),distancia:true});
  for(const x of golpesDeClasse(c))add('atq',x);
  if(MOTOR.propriedadeAssinatura(c,'arma',true)){
    for(const g of golpesDoEquip(c.st.equipamento))if(!g.item||(c.itens||[]).some(i=>i.id===g.item&&+i.usos>0))add('atq',g);
  }
  add('jut',gen('jutsu','Jutsu livre','術','você escolhe rank e elemento'));add('jut',gen('genjutsu','Genjutsu livre','眼','ilusão'));
  add('apo',gen('cura','Cura','✚','recupera vida'));add('apo',gen('escudo','Escudo','⛨','absorve dano'));
  if(c.st.cls==='gen')add('apo',{tipo:'habil',nomeTec:'Olhar Atento',n:'Olhar Atento',ic:'眼',sub:'tira o genjutsu de um aliado (1 ação)',txt:''});
  if(c.st.cls==='chi'){add('apo',gen('plano','Preparar plano','巻','+2 / −2 no próximo dado'));add('apo',gen('leitura','Leitura de combate','読','vida, chakra e condições'))}
  const lista=f?[...(f.jutsus||[]),...jutsusLinhagem(f)]:(c.habs||[]).filter(h=>h.tipo!=='habil');
  const nomes = new Set();
  for(const j of lista){
    if(JT_RETIRADOS.has(j.n))continue;
    const p=presetJutsu(j);
    if(nomes.has(p.nomeTec))continue;
    nomes.add(p.nomeTec);
    const tipoCusto=['apoio','habil','controle'].includes(p.tipo)?'jutsu':p.tipo;
    const cu=custoPreset(c,p),rc=rotuloRecarga(c,p),ac=MOTOR.acoesPede(c,p);
    add(G[p.tipo]||'jut',{...p,n:p.nomeTec,custo:p.tipo==='habil'?cu:0,
      ic:({genjutsu:'眼',cura:'✚',escudo:'⛨',apoio:'✧',tecnica:'撃',habil:'✦'})[p.tipo]||'術',
      cor:EL_COR[p.elem]||'',sub:`${p.rank} · ${p.maestria}${cu?' · '+cu+' chakra':''}${ac>1?' · '+ac+' ações':''}${rc?' · '+rc:''}`,dica:cu?'Custo: '+MOTOR.custoTexto(tipoCusto,p.rank,c,p.maestria,p.nomeTec):''});
  }
  for(const modo of f?modosDaLinhagem(f):[]){
    const x=MOTOR.ESTAGIOS[modo.est];
    add('alem',{tipo:'alem',nomeTec:modo.n,est:modo.est,n:modo.n,ic:'✸',sub:`Estágio ${modo.est} · escudo ${Math.round(x[1]*100)}%`,txt:MODO_LEMBRA[modo.trilha]||''});
  }
  if(f){
    for(const h of comandosBijuu(bijuuDe(f)))add('alem',h);
    if(f.cla==='hoshigaki'&&ehMestre())add('alem',{tipo:'habil',nomeTec:'Filho do Mar',n:'Filho do Mar'+(c.naAgua?' (na água)':''),clanHab:'mar',livre:true,ic:'鮫',sub:'clã · o mestre liga e desliga',txt:'Lutando dentro da água: +2 em todos os dados.'});
    for(const h of usoNarrativoLinhagem(f))add('alem',{tipo:'habil',n:h.n,nomeTec:h.n,ic:'✦',sub:h.trilha,txt:h.txt});
    if(f.cla==='akimichi')add('alem',{tipo:'habil',nomeTec:'Reserva Calórica',n:'Reserva Calórica',clanHab:'calorias',ic:'肉',sub:'clã · 1 ação · 2x por luta',txt:'Come e recupera 20% do chakra máximo.'});
    if(f.cla==='nara')add('alem',{tipo:'habil',nomeTec:'Gênio Tático',n:'Gênio Tático',clanHab:'tatico',livre:true,ic:'♟',sub:'clã · 1x por luta · sem ação',txt:'Um aliado que ainda não agiu age logo depois de você. Escolha o aliado como alvo.'});
    for(const {d,n} of olhosDaFicha(f)){
      const modo=modoOlho(f,d,n);
      if(modo)add('alem',{tipo:'habil',nomeTec:modo.nome+' · ligar/desligar',n:modo.nome+(c.olho?.id===modo.id?' (ligado)':''),ic:'眼',sub:`${modo.est} · ${modo.maestria} · ${modo.custo?modo.custo+' chakra':Math.round(modo.custoVida*100)+'% vida'}/turno`,txt:modo.txt,livre:true,olho:modo});
      d.est.slice(olhoTab(d.id)?.length||0,n).forEach(e=>{add('alem',{tipo:'habil',nomeTec:`${d.n}: ${e.n}`,n:e.n,ic:'眼',sub:`${d.n}${e.c?' · '+e.c:''}`,txt:e.ef||'',livre:true})});
    }
    const r=ramoDe(f);if(r)(r.p||[]).forEach(p=>{const selo=/^Selo do/.test(p[0]);if(selo&&(!ehMestre()||f.seloOff))return;add('hab',{tipo:'habil',nomeTec:p[0],n:p[0],ic:'⛩',sub:r.n+(selo?' · só o mestre ativa':''),txt:p[1],livre:true,clanHab:selo?'selo':p[0]==='Escudo da Casa'?'escudoCasa':''})});
  }
  for(const e of PK){
    const nm=e[1],lv=MOTOR.perk(c,nm);
    if(!lv)continue;
    const uso=usoPerk(nm,lv),lim=MOTOR.limitePerk(c,nm);
    add('hab',{tipo:'habil',perkNome:nm,nomeTec:nm,n:nm,ic:'技',sub:'perk '+['','I','II','III'][lv]+' · '+({p:'passiva, dispara sozinha',a:'1 ação',l:'sem gastar ação',m:'o mestre resolve',c:'na cena'})[uso]+(lim&&uso!=='p'?' · '+(c.usos?.[nm]||0)+'/'+lim:''),txt:e.slice(2,2+lv).join(' / '),livre:uso!=='a'});
  }
  for(const j of (c.habs||[]).filter(h=>h.tipo==='habil'&&!JT_RETIRADOS.has(h.n))){
    /* utilidade conhecida (Henge, Kage Bunshin…) na ficha do NPC: custa e age igual à do jogador */
    const p=infoJutsu(j.n)?presetJutsu({n:j.n,m:j.maestria||j.m}):null,cu=+j.custo||(p?custoPreset(c,p):0);
    if(p&&nomes.has(p.nomeTec))continue;
    add('hab',{...(p?{rank:p.rank,maestria:p.maestria,deslocamento:p.deslocamento}:{}),tipo:'habil',nomeTec:p?.nomeTec||j.n,n:j.n,ic:'技',sub:cu?cu+' chakra':'habilidade',txt:j.e||p?.txt||'',custo:cu,livre:!!(j.livre||p?.livre)})}
  /* saídas de condição */
  if(MOTOR.temC(c,'Preso'))add('hab',{tipo:'soltar',nomeTec:'',n:'Soltar-se',ic:'縛',sub:'1 ação · teste contra quem prendeu',txt:'d20 contra d20 de quem prendeu. Empate continua Preso.'});
  if(MOTOR.trataveis(c).length)add('apo',{tipo:'tratar',nomeTec:'',n:'Tratar condição',ic:'医',sub:'1 ação · '+MOTOR.trataveis(c).slice(0,2).join(', ')+(MOTOR.trataveis(c).length>2?'…':''),txt:'Tira uma condição de um aliado ou sua: '+MOTOR.trataveis(c).join(', ')+'.'});
  /* lâmina lendária na mão: o golpe próprio dela (loja-catalogo.js), com recarga */
  {const g=c.st?.armaGolpe,T=g&&Object.values(LOJA_GOLPES).find(x=>x.n===g);if(T&&!MOTOR.temC(c,'Desarmado'))add('atq',{tipo:'arma',nomeTec:g,n:g,ic:'刀',sub:(T.dist?`até ${T.dist} m · ${T.ck} ck`:'golpe da lâmina')+' · recarga '+T.recarga,...(T.dist?{distancia:true,alc:T.dist}:{}),txt:(T.dist?`Dano normal da arma, a até ${T.dist} m. `:'Dano normal da arma, corpo a corpo. ')+T.d[0].toUpperCase()+T.d.slice(1)+'.',conds:[...(T.conds||[])]})}
  for(const it of (c.itens||[])){
    if(it.cat==='mecanismo')continue; /* compartimento da marionete: já virou comando de ataque */
    if(it.cena||['armadura','livro'].includes(it.cat)||it.cat==='arma'&&!(it.dano>0))continue; /* arma, armadura, livro e item de cena não se gastam na luta */
    /* pergaminho selado da loja: ataque de dano fixo, sem chakra, gasta 1 uso */
    if(it.dano>0){if(+it.usos>0||it.usos===''||it.usos==null)add('atq',{tipo:'arma',rank:it.rank||'C',fixo:it.dano,distancia:true,nomeTec:it.n,n:it.n,ic:'巻',sub:'pergaminho · dano '+it.dano+' · '+(it.usos===''||it.usos==null?'ilimitado':it.usos+' uso(s)'),txt:(it.cond?it.cond+' se acertar. ':'')+'Dano fixo de quem selou: não soma o seu atributo.',item:it.id,conds:it.cond?[it.cond]:[]});continue}
    /* kunai, shuriken e senbon: arremesso que gasta 1 da bolsa */
    if(it.cat!=='arma'&&/kunai|shuriken|senbon/i.test(it.n)&&!/explosiv/i.test(it.n)){if(+it.usos>0||it.usos===''||it.usos==null)add('atq',{tipo:'arma',distancia:true,nomeTec:it.n,n:it.n,ic:'➶',sub:'arremesso · '+(it.usos===''||it.usos==null?'ilimitado':it.usos+' na bolsa'),txt:it.nota||'',item:it.id});continue}
    add('hab',{tipo:'habil',nomeTec:it.n,n:it.n,ic:'具',sub:'item · '+(it.usos===''||it.usos==null?'ilimitado':it.usos+' uso(s)'),txt:it.nota||'',item:it.id,livre:false});
  }
  add('hab',{tipo:'habil',nomeTec:'',n:'Habilidade livre',ic:'＋',sub:'anuncia no registro',txt:''});
  return out;
}
const rotuloRecarga=(c,p)=>{
  const restante=MOTOR.recargaDe(c,p);
  return restante ? 'Recarga · '+Math.min(restante,JT_TATICOS[p.nomeTec].recarga)+' turno(s)' : '';
};
/* escondido: o mestre colocou na luta mas os players ainda não sabem (aparece quando o mestre revela ou quando ele age) */
const vePlayer=c=>!!c&&(!c.escondido||ehMestre());
/* Byakugan, Rinnegan e Tenseigan ligados: o dono vê quem está no Oculto */
const enxergaOculto=c=>!!AR?.comb.some(x=>!x.caido&&x.olho?.antiOculto&&x.lado!==c.lado&&podeMexer(x));
const visivelArena=c=>c&&!c.caido&&vePlayer(c)&&(!c.oculto||ehMestre()||podeMexer(c)||enxergaOculto(c));
const podeMirar=(autor,alvo)=>visivelArena(alvo)&&(arAcao.tipo!=='apoio'||autor?.lado===alvo.lado)&&(!JT_TATICOS[arAcao.nomeTec]?.soProprio||autor?.id===alvo.id)&&(arAcao.tipo!=='controle'||MOTOR.hostil(autor,alvo));
function marcaAlvoArena(id) {
  const A=arAcao, alvo=MOTOR.achar(AR,id);
  if(!$('#arAvancado').open){marcaAlvoCombate(id);return;}
  if(!podeMirar(MOTOR.achar(AR,A.autor),alvo))return;
  A.alvos=A.alvos.includes(id)?A.alvos.filter(x=>x!==id):['apoio','controle'].includes(A.tipo)?[id]:[...A.alvos,id];
  toca('aba');rArena();
}
function aplicaPreset(p){
  const A=arAcao;A.tipo=p.tipo;if(p.rank)A.rank=p.rank;A.elem=p.elem||'';A.maestria=p.maestria||'Intermediário';A.ignora=p.ignora||0;A.conds=[...(p.conds||[])];A.nomeTec=p.nomeTec||'';
  if(['apoio','controle'].includes(p.tipo))A.alvos=A.alvos.filter(id=>podeMirar(MOTOR.achar(AR,A.autor),MOTOR.achar(AR,id))).slice(0,1);
  A.perkNome=p.perkNome||'';A.deslocamento=!!p.deslocamento;A.assinatura=!!p.assinatura;A.distancia=!!p.distancia;A.txt=p.txt||'';A.custo=p.custo||0;A.item=p.item||'';A.fixo=+p.fixo||0;A.condsItem=[...(p.conds||[])];A.livre=!!p.livre;A.folha=!!p.folha;A.bisturi=!!p.bisturi;A.estilo=p.estilo||'';A.armadilha=!!p.armadilha;A.olho=p.olho||null;A.clanHab=p.clanHab||'';A.bijuu=!!p.bijuu;A.forma='';A.explosao=true;A.quantia=0;if(p.est)A.est=p.est;
}
const presetOn=p=>{const A=arAcao;return A.tipo===p.tipo&&!!A.assinatura===!!p.assinatura&&!!A.distancia===!!p.distancia&&!!A.folha===!!p.folha&&!!A.bisturi===!!p.bisturi&&(A.estilo||'')===(p.estilo||'')&&!!A.armadilha===!!p.armadilha&&(A.nomeTec||'')===(p.nomeTec||'')&&(p.tipo!=='alem'||A.est===p.est)&&(A.item||'')===(p.item||'')};
function listaComandos(autor){
  const H=habsDe(autor),it=o=>`<button type="button" class="aIt${presetOn(o)?' on':''}" data-ht="${o.k}"${o.dica?` title="${esc(o.dica)}"`:''}${o.cor?` style="--ec:${o.cor}"`:''}><em aria-hidden="true">${o.ic}</em><span><b>${esc(o.n)}</b><small>${esc(o.sub||'')}</small></span></button>`;
  const tabs=ABAS_AR.map(([k,n,ic,tt])=>`<button type="button" role="tab" aria-selected="${k===arAba}" title="${tt||n}" class="${k===arAba?'on':''}" data-ab="${k}">${ic} ${n}${H[k].length>3||k==='alem'||k==='hab'?` <i>${H[k].length-(k==='hab'?1:0)}</i>`:''}</button>`).join('');
  return `<div class="aTabs" role="tablist">${tabs}</div><div class="aLista">${H[arAba].map(it).join('')}</div>`;
}
/* ---------- cartões da calculadora da arena ---------- */
const pct=n=>`${n}%`;
function cabecaAutor(c,vez){
  const n=MOTOR.acoesDe(c),usadas=vez&&vez.id===c.id?c.seq:0,pen=vez&&vez.id===c.id?SEQ.pen*MOTOR.feitas(c):0;
  const k=[...c.cond.map(x=>x.n+(x.c?' ×'+x.c:'')),...(c.efeitos||[]).map(e=>e.n+' · '+e.t+'t')].join(', ');
  return `<div class="aQuem" style="--c:${esc(c.cor||(c.lado==='a'?'#4cc3ff':'#d7263d'))}"><i>${esc(c.kanji||'忍')}</i><div><b>${esc(c.nome)}</b><small>${fmt(c.vida)}/${fmt(c.st.vidaMax)} vida · ${fmt(c.ck)}/${fmt(c.st.ckMax)} chakra</small></div>
    <div class="aChips"><span>${n-usadas} de ${n} ação(ões)</span>${pen?`<span class="r">−${pen} na próxima</span>`:''}${vez&&vez.id===c.id?'<span class="on">É a vez</span>':'<span>Fora da vez</span>'}${k?`<span class="r">${esc(k)}</span>`:''}</div></div>`;
}
function cartaAlvo(autor,a){
  const A=arAcao;
  if(A.tipo==='cura'){const c=MOTOR.previaCura(autor,a,A.rank);return `<div class="aPv"><span>Cura <b>${fmt(c.v)}</b> de vida em ${esc(a.nome)}${c.notas.length?' ('+esc(c.notas.join(', '))+')':''}</span></div>`}
  if(A.tipo==='escudo'){const b=Math.round(MOTOR.danoBase(autor,A.tipo,A.rank,A));return `<div class="aPv"><span>${A.tipo==='cura'?'Cura':'Escudo'} de <b>${fmt(b)}</b> em ${esc(a.nome)}</span></div>`}
  if(A.nomeTec==='Hijutsu: Mushidama')return `<div class="aPv"><span>Sem dano. Marca ${esc(a.nome)} e drena <b>${ABURAME.dreno}</b> de chakra na hora (tem ${fmt(a.ck)}).</span></div>`;
  const p=MOTOR.previa(AR,autor,{...A,alvos:A.alvos},a),pr=p.pr,d=p.dano;
  if(A.tipo==='controle')return `<div class="aPv"><div class="aPvLn"><span>Ataque <b>d20 ${p.atk.b>=0?'+':''}${p.atk.b}</b></span>${p.def?`<span>Defesa <b>d20 ${p.def.b>=0?'+':''}${p.def.b}</b></span>`:'<span>Sem defesa</span>'}<span>Sem dano: ${esc((JT_TATICOS[A.nomeTec]?.controle||[''])[0])} por ${(JT_TATICOS[A.nomeTec]?.controle||['',1])[1]} turno(s)</span></div><small class="aNota">Bloquear não impede a prisão. Desviar, Kawarimi e Negar impedem.</small></div>`;
  const receptor=MOTOR.achar(AR,p.alvoDano)||a;
  const depois=x=>Math.max(0,receptor.vida-Math.max(0,x-p.escudo));
  const barra=[['erro',pr.erro,'#8a8f98'],['evitou',pr.evitou,'#4cc3ff'],['bloq',pr.bloq,'#7d6cff'],['raspao',pr.raspao,'#ffb020'],['acerto',pr.acerto,'#e5384f']].filter(x=>x[1]>0);
  return `<div class="aPv">
    <div class="aPvLn"><span>Ataque <b>d20 ${p.atk.b>=0?'+':''}${p.atk.b}</b></span>${p.def?`<span>Defesa <b>d20 ${p.def.b>=0?'+':''}${p.def.b}</b></span>`:`<span>${p.dt==='madeira'?'Escudo de Madeira · '+esc(receptor.nome):'Sem defesa'}</span>`}<span>Resist. <b>${fmt(A.tipo==='genjutsu'?a.st.cha:a.st.res)}</b></span>${p.escudo?`<span>⛨ <b>${fmt(p.escudo)}</b></span>`:''}</div>
    <div class="aPvBar" role="img" aria-label="Chances do golpe">${barra.map(([k,v,c])=>`<i style="width:${v}%;background:${c}" title="${k} ${v}%"></i>`).join('')}</div>
    <div class="aPvLn leg">${pr.acerto?`<span style="--c:#e5384f">Acerta ${pct(pr.acerto)}</span>`:''}${pr.raspao?`<span style="--c:#ffb020">Raspão ${pct(pr.raspao)}</span>`:''}${pr.bloq?`<span style="--c:#7d6cff">Bloqueado ${pct(pr.bloq)}</span>`:''}${pr.evitou?`<span style="--c:#4cc3ff">Evita ${pct(pr.evitou)}</span>`:''}${pr.erro?`<span style="--c:#8a8f98">Erro ${pct(pr.erro)}</span>`:''}</div>
    <div class="aPvLn dn"><span>Acerto <b>${fmt(d.acerto)}</b> → ${fmt(depois(d.acerto))}</span><span>Raspão <b>${fmt(d.raspao)}</b></span><span>Crítico <b>${fmt(d.crit)}</b> → ${fmt(depois(d.crit))}</span></div>
    ${contaDano(receptor,p,depois)}
    ${p.avisos.length?`<small class="aNota">${esc(p.avisos.join(' · '))}</small>`:''}
    ${p.atk.nota.length?`<small class="aNota">${esc(p.atk.nota.join(' · '))}${p.def?.nota.length?' | defesa: '+esc(p.def.nota.join(' · ')):''}</small>`:''}</div>`;
}
/* quadro do golpe: total, o que sobra de vida e a conta passo a passo (como na arena do Api-Cultura) */
function contaDano(a,p,depois){
  const crit=+arAcao.dAtk>=p.critMin,k=crit?'crit':'acerto',v=p.dano[k],sobra=depois(v),mx=a.st.vidaMax||1,pv=Math.max(0,a.vida/mx*100),ps=Math.max(0,sobra/mx*100);
  const passos=(p.conta[k]||[]).map(([n,x])=>`<span>${esc(String(n))} <b>${esc(String(x))}</b></span>`).join('');
  return `<div class="aDet"><div class="aDetTot"><small>em ${esc(a.nome)}</small><b class="${crit?'crit':''}">${fmt(v)}</b><u>${crit?'CRÍTICO · ':''}se acertar</u>
    <i class="aDetBar"><s style="width:${pv.toFixed(1)}%"></s><em style="left:${ps.toFixed(1)}%;width:${Math.max(0,pv-ps).toFixed(1)}%"></em></i><u>${sobra<=0?'derruba':'sobra '+fmt(sobra)+' de vida'}</u></div>
    <details class="aDetConta"${arConta?' open':''}><summary>ver a conta<u>${p.escudo?'⛨ '+fmt(p.escudo)+' de escudo':''}</u></summary><div class="aPassos">${passos}<span class="fim">= <b>${fmt(v)}</b></span></div></details>
    <div class="aDetCrit" role="group" aria-label="crítico"><button type="button" class="${crit?'':'on'}" data-crit="0">golpe normal</button><button type="button" class="c ${crit?'on':''}" data-crit="1">✸ crítico</button></div></div>`;
}
let arConta=false;
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('aDetConta'))arConta=e.target.open},true);
/* conta do custo de chakra aberta: bruto, o que desconta e o que soma */
function contaCustoArena(autor){
  const A=arAcao,t=['apoio','controle'].includes(A.tipo)?'jutsu':A.tipo;
  if(!['jutsu','genjutsu','cura','escudo','tecnica'].includes(t))return '';
  const d=MOTOR.custoDetalhe(t,A.rank,autor,A.maestria,A.nomeTec);if(!d.bruto)return '';
  return `<div class="ctConta"><p class="ckLinha1"><span>Custo de chakra</span><b>${fmt(d.final)}</b></p>${d.passos.length?contaCustoHTML(d):''}</div>`;
}
function previa(autor){
  const A=arAcao;const ba=MOTOR.bonusAtaque(AR,autor,A.tipo,+A.extra||0,MOTOR.achar(AR,A.alvos[0]),{maestria:A.maestria,assinatura:A.assinatura,armadilha:A.armadilha,previa:true,nomeTec:A.nomeTec,distancia:!!A.distancia}),b=Math.round(MOTOR.danoBase(autor,A.tipo,A.rank,A)*(MOTOR.efeitoJutsu(A).mult||1)),cu=MOTOR.custoAcao(autor,A);
  const ac=MOTOR.acoesPede(autor,A),vp=MOTOR.vidaPaga(autor,A),extraTx=(ac>1?` Pede ${ac} ações.`:'')+(vp?` Custa ${fmt(vp)} da sua vida.`:'');
  if(['apoio','controle'].includes(A.tipo))return esc(A.txt)+' Custa '+fmt(cu)+' chakra.'+extraTx
  if(A.tipo==='plano')return `Prepara um plano (${autor.planos||0}/${1+(autor.st.assin||0)} prontos). Depois, no cartão, use o plano em alguém: +2 pra aliado ou −2 pra inimigo no próximo dado.`;
  if(A.tipo==='leitura')return 'Leitura de Combate: mostra vida, chakra e condições do alvo. Aliados ganham +1 contra ele por 2 turnos.';
  if(A.tipo==='alem'){const e=MOTOR.ESTAGIOS[A.est||'I'];return `Estágio ${A.est||'I'}: +${String(e[0]).replace('.',',')}x de dano, escudo de ${fmt(autor.st.vidaMax*e[1])}${e[2]?', +1 ação':''}, Controle DT ${e[3]} a cada turno. Dura 4 turnos e deixa Exausto.`}
  if(A.tipo==='soltar')return 'Teste de d20 contra d20 de quem prendeu. Gasta 1 ação.';
  if(A.tipo==='tratar')return 'Tira a condição do aliado marcado (ou a sua). Gasta 1 ação.';
  if(A.perkNome&&usoPerk(A.perkNome,MOTOR.perk(autor,A.perkNome))==='p')return 'Passiva: já vale sozinha quando a situação acontece.';
  if(A.perkNome&&!perkNoMestre(autor,A.perkNome))return `Usa ${esc(A.perkNome)}: o efeito entra na hora e vai pro registro.${A.livre?' Não gasta ação.':' Gasta 1 ação.'}`;
  if(A.tipo==='habil')return `Anuncia ${esc(A.nomeTec||'a habilidade')} no registro${cu?` e gasta ${fmt(cu)} chakra (tem ${fmt(autor.ck)})`:''}${A.livre?'. Não gasta ação.':`. Gasta ${ac} ação(ões).`}${vp?` Custa ${fmt(vp)} da sua vida.`:''}`;
  if(A.tipo==='cura')return `Cura de base ${fmt(b)} em 1 alvo · custa ${fmt(cu)} chakra (tem ${fmt(autor.ck)}).${extraTx}`;
  if(A.tipo==='escudo')return `Escudo de ${fmt(b)} por alvo, dura 3 turnos · custa ${fmt(cu)} chakra.${extraTx}`;
  return `Ataque d20 ${ba.b>=0?'+':''}${ba.b}${ba.nota.length?' ('+esc(ba.nota.join(', '))+')':''} · dano base ${fmt(b)}${MOTOR.efeitoJutsu(A).mult?' por projétil':''}${cu?` · custa ${fmt(cu)} chakra (tem ${fmt(autor.ck)})`:''}.${extraTx}`;
}
function bindArena(){
  const A=arAcao,re=()=>rArena();
  const on=(s,ev,fn)=>{const el=$(s);if(el)el[ev]=fn};
  on('#arIniciarAgora','onclick',()=>$('#arIni').click());on('#arAdd','onclick',addLutador);on('#arIni','onclick',()=>{snapshot();MOTOR.iniciar(AR);ajustaLib();salvaAR();re()});
  on('#arFecha','onclick',()=>abreFimLuta());
  on('#aAutor','onchange',e=>{A.autor=e.target.value;aplicaPreset({tipo:'soco'});re()});
  $$('[data-ab]').forEach(b=>b.onclick=()=>{arAba=b.dataset.ab;toca('aba');re()});
  $$('[data-ht]').forEach(b=>b.onclick=()=>{const p=arHabs[b.dataset.ht];if(!p)return;aplicaPreset(p);toca('aba');re()});
  on('#aTipoG','onchange',e=>{A.tipo=e.target.value;A.assinatura=false;A.distancia=false;re()});on('#aNomeH','oninput',e=>{A.nomeTec=e.target.value});on('#aCusto','onchange',e=>{A.custo=Math.max(0,+e.target.value||0)});on('#aTxt','oninput',e=>{A.txt=e.target.value});on('#aLivre','onchange',e=>{A.livre=e.target.checked});
  on('#aEdita','onclick',()=>editaLutador(MOTOR.achar(AR,A.autor)));
  $$('[data-le]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();editaLutador(MOTOR.achar(AR,b.dataset.le))});
  on('#aMestreFalas','onclick',abreFalas);
  on('#aMestrePr','onclick',()=>{const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">MAPA VISTO DE CIMA</h2><p class="trv">O site não consegue girar uma foto pra vista de cima sozinho. Mande a imagem pro gerador de imagem com este texto, salve o resultado e cole aqui na arena com Ctrl+V: ele vira o fundo na proporção certa.</p>
    <div class="campo"><label for="prL">O lugar</label><input id="prL" placeholder="ponte de madeira inacabada sobre o mar, névoa"></div>
    <textarea id="prT" readonly style="min-height:150px;width:100%"></textarea><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" id="prC">Copiar</button><button class="bt" data-fecha>Fechar</button></div>`);
    const gera=()=>{$('#prT',m).value=`Redesenhe este lugar como um mapa de batalha de RPG visto exatamente de cima (vista ortográfica, câmera a 90 graus, sem perspectiva). Lugar: ${$('#prL',m).value||'o da imagem anexada'}. Estilo anime de Naruto, cores fiéis à imagem, sombras curtas, sem personagens, sem texto, sem grade, sem moldura. Formato paisagem 3:2, chão bem legível pra colocar peças por cima.`};
    $('#prL',m).oninput=gera;gera();$('#prC',m).onclick=()=>navigator.clipboard?.writeText($('#prT',m).value).then(()=>toast('Copiado.'),()=>toast('Selecione e copie.'))});
  on('#aMestreCen','onclick',()=>{const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">CENÁRIO PRONTO</h2><p class="trv">Troca o mapa e coloca os inimigos do cenário. Quem já está na luta continua.</p><div class="campo"><select id="tcC">${cenarioOpcoes()}</select></div><p class="trv" id="tcN"></p><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Montar</button><button class="bt" data-fecha>Cancelar</button></div>`);
    $('#tcC',m).onchange=()=>{$('#tcN',m).textContent=CENARIOS.find(c=>c.id===$('#tcC',m).value)?.nota||''};
    $('[data-ok]',m).onclick=()=>{const v=$('#tcC',m).value;if(!v)return m.remove();snapshot();aplicaCenario(v);m.remove();rArena();toast('Cenário montado.')}});
  on('#aMestreCheio','onclick',()=>{const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">ENCHER VIDA E CHAKRA</h2><p style="color:var(--mut)">Volta vida e chakra ao máximo e tira o ferimento. Não mexe em condição nem escudo.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="bt pri" data-q="a">Aliados</button><button class="bt" data-q="i">Inimigos</button><button class="bt" data-q="t">Todo mundo</button><button class="bt" data-fecha>Cancelar</button></div>`);
    $$('[data-q]',m).forEach(b=>b.onclick=()=>{const q=b.dataset.q;snapshot();let n=0;for(const c of AR.comb){if(c.parceiro==='marionete'||(q!=='t'&&c.lado!==q))continue;if(c.vida<c.st.vidaMax)MOTOR.recuperaVida(c,c.st.vidaMax-c.vida);c.ck=c.st.ckMax;c.ferida=0;if(c.caido&&c.vida>0){c.caido=false;delete c.queda}n++}
      MOTOR.log(AR,`✎ Mestre encheu vida e chakra de ${n} lutador(es).`);salvaAR();m.remove();rArena();toast('Pronto: '+n+' lutador(es) cheios.')})});
  on('#aMestreVC','onclick',()=>{const id=A.alvos[0]||A.autor;const b=$(`[data-lv="${id}"]`);if(b)b.click();else toast('Marque um alvo.')});
  on('#aMestreCd','onclick',()=>{const id=A.alvos[0]||A.autor;const b=$(`[data-lk="${id}"]`);if(b)b.click();else toast('Marque um alvo.')});
  $$('[data-crit]').forEach(b=>b.onclick=()=>{A.dAtk=b.dataset.crit==='1'?20:'';re()});on('#aRank','onchange',e=>{A.rank=e.target.value;re()});on('#aElem','onchange',e=>{A.elem=e.target.value;re()});
  on('#aDado','onchange',e=>{A.dAtk=e.target.value===''?'':Math.max(1,Math.min(+e.target.max||20,Math.trunc(+e.target.value)||1));re()});on('#aExtra','onchange',e=>{A.extra=+e.target.value||0;re()});on('#aIgn','onchange',e=>{A.ignora=+e.target.value;re()});
  $$('[data-aa]').forEach(b=>b.onclick=()=>{marcaAlvoArena(b.dataset.aa)});
  $$('[data-lc]').forEach(c=>c.onclick=e=>{if(e.target.closest('button,summary,select,details'))return;marcaAlvoArena(c.dataset.lc)});
  $$('[data-acn]').forEach(b=>b.onclick=()=>{const n=b.dataset.acn;A.conds=A.conds.includes(n)?A.conds.filter(x=>x!==n):[...A.conds,n];re()});
  $$('[data-dt]').forEach(s=>s.onchange=()=>{A.def[s.dataset.dt]={...(A.def[s.dataset.dt]||{}),tipo:s.value};re()});
  $$('[data-dsente]').forEach(s=>s.onchange=()=>{(A.def[s.dataset.dsente]||={tipo:'esquiva'}).sente=s.checked;re()});
  on('#aForma','onchange',e=>{A.forma=e.target.value;re()});on('#aQuantia','onchange',e=>{A.quantia=Math.max(0,Math.round(+e.target.value||0))});on('#aCondT','onchange',e=>{A.condT=e.target.value});
  $$('[data-dd]').forEach(s=>s.onchange=()=>{(A.def[s.dataset.dd]=A.def[s.dataset.dd]||{tipo:'esquiva'}).d=s.value===''?0:Math.max(1,Math.min(+s.max||20,Math.trunc(+s.value)||1));re()});
  $$('[data-dx]').forEach(s=>s.onchange=()=>{(A.def[s.dataset.dx]=A.def[s.dataset.dx]||{tipo:'esquiva'}).extra=+s.value||0;re()});
  $$('[data-dr]').forEach(s=>s.onchange=()=>{(A.def[s.dataset.dr]=A.def[s.dataset.dr]||{tipo:'negar'}).rank=s.value});
  on('#aMae','onchange',e=>{A.maestria=e.target.value;re()});on('#aEst','onchange',e=>{A.est=e.target.value;re()});on('#aEstilo','onchange',e=>{A.estilo=e.target.value;re()});
  const ck=(id,k)=>{const el=$(id);if(el)el.onchange=()=>{A[k]=el.checked;re()}};ck('#aFolha','folha');ck('#aBist','bisturi');ck('#aLimpa','limpa');ck('#aExplosao','explosao');
  $$('[data-exe]').forEach(b=>b.onclick=()=>{snapshot();const e=MOTOR.executa(AR,MOTOR.achar(AR,b.dataset.exe));if(e){arHist.pop();return toast(e)}salvaAR();re()});
  $$('[data-lev]').forEach(b=>b.onclick=()=>{snapshot();const e=MOTOR.levanta(AR,MOTOR.achar(AR,b.dataset.lev));if(e){arHist.pop();return toast(e)}salvaAR();re()});
  on('#arLibTodos','onclick',()=>{snapshot();AR.lib=AR.comb.filter(c=>c.lado==='a'&&!c.caido).map(c=>c.id);toast('Aliados liberados');salvaAR();re()});
  on('#arTravaTodos','onclick',()=>{snapshot();AR.lib=[];toast('Todos travados');salvaAR();re()});
  on('#arAuto','onchange',e=>{snapshot();AR.auto=e.target.checked;if(AR.auto)ajustaLib();salvaAR();re()});
  $$('[data-lb]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const id=b.dataset.lb;snapshot();AR.lib=(AR.lib||[]).includes(id)?AR.lib.filter(x=>x!==id):[...(AR.lib||[]),id];salvaAR();re()});
  const vai=forca=>{
    if(!ehMestre())return toast('Só o mestre resolve.');
    const autor=MOTOR.achar(AR,A.autor);if(!podeMexer(autor))return toast('Esse ninja não é seu.');if(!podeAgir(autor))return toast('O mestre ainda não liberou o seu movimento.');
    if(A.alvos.some(id=>!podeMirar(autor,MOTOR.achar(AR,id))))return toast('Escolha um alvo válido.');
    if(A.perkNome&&perkNoMestre(autor,A.perkNome))return abreResolucaoPerk({...A,alvos:[...A.alvos]});
    snapshot();
    const marca=autor.st.cls==='kag'&&A.alvos.length&&A.alvos.every(id=>(autor.marcas?.[id]||0)>=3);
    const r=MOTOR.agir(AR,{autor:A.autor,tipo:A.tipo,rank:A.rank,elem:A.tipo==='jutsu'?A.elem:'',alvos:A.alvos,extra:+A.extra||0,ignora:+A.ignora||0,dAtk:+A.dAtk||0,def:A.def,conds:A.conds,nomeTec:A.nomeTec,perkNome:A.perkNome,maestria:A.maestria||'Intermediário',folha:!!A.folha,bisturi:!!A.bisturi,limpa:A.limpa!==false,armadilha:!!A.armadilha,estilo:A.estilo||'',est:A.est||'I',ocultoMarca:marca,custo:+A.custo||0,txt:A.txt||'',livre:!!A.livre,item:A.item||'',fixo:+A.fixo||0,assinatura:!!A.assinatura,distancia:!!A.distancia,olho:A.olho||null,clanHab:A.clanHab||'',bijuu:!!A.bijuu,forma:A.tipo==='jutsu'?A.forma||'':'',explosao:!!A.explosao,quantia:+A.quantia||0,cond:A.condT||'',forca:forca===true});
    if(!r.ok){arHist.pop();if(r.trava)return kfConfirma(r.erro,{titulo:'Resolver mesmo assim?',ok:'Resolver'}).then(s=>s&&vai(true));return toast(r.erro)}
    const ult=r.linhas.join(' ');if(/CRÍTICO/.test(ult))sfx('gongo');else if(/✔|◐|▣/.test(ult))toca('entra');else toca('aba');
    A.dAtk='';A.def={};A.extra=0;A.folha=false;A.bisturi=false;A.conds=[...(A.condsItem||[])]; /* a técnica escolhida mantém as condições dela no segundo uso */if(A.tipo==='habil'&&A.item){A.item=''}
    if(r.fimTurno&&MOTOR.daVez(AR)?.id===A.autor){toast(r.quebra?'Sequência quebrada: a vez passa.':'Acabaram as ações: a vez passa.');passaVez();A.autor=MOTOR.daVez(AR)?.id||A.autor;A.alvos=[];aplicaPreset({tipo:'soco'})}
    salvaAR();re();
  };on('#aVai','onclick',()=>vai());
  on('#aProx','onclick',()=>{if(!ehMestre())return; if(!AR)return;snapshot();passaVez();A.autor=MOTOR.daVez(AR)?.id||A.autor;A.alvos=[];A.def={};aplicaPreset({tipo:'soco'});toca('aba');salvaAR();re()});
  on('#aDesfaz','onclick',()=>{if(desfazArena()){salvaAR();toast('Desfeito'+(arHist.length?' · dá pra voltar mais '+arHist.length:''));re()}});
  on('#arLogBt','onclick',()=>{const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">REGISTRO</h2><div id="arLogTx">${AR.log.filter(l=>ehMestre()||!l.mestre).slice(-80).reverse().map(l=>`<p>${esc(l.t)}</p>`).join('')||'<p>Nada ainda.</p>'}</div><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" id="arCopia">Copiar pro Discord</button><button class="bt" data-fecha>Fechar</button></div>`);
    $('#arCopia',m).onclick=async()=>{const t=AR.log.filter(l=>!l.mestre).slice(-40).map(l=>l.t).join('\n');try{await navigator.clipboard.writeText('```\n'+t+'\n```');toast('Copiado')}catch(e){const x=$('#arLogTx',m);if(x){const r=document.createRange();r.selectNodeContents(x);getSelection().removeAllRanges();getSelection().addRange(r)}}}});
  on('#arCopia','onclick',async()=>{const t=AR.log.filter(l=>!l.mestre).slice(-40).map(l=>l.t).join('\n');try{await navigator.clipboard.writeText('```\n'+t+'\n```');toast('Copiado')}catch(e){modal(`<textarea readonly style="min-height:300px">${esc(t)}</textarea><button class="bt" data-fecha>Fechar</button>`)}});
  $$('[data-lx]').forEach(b=>b.onclick=()=>{if(!MOTOR.achar(AR,b.dataset.lx))return re();snapshot();tiraDaLuta(AR,b.dataset.lx);A.alvos=A.alvos.filter(x=>x!==b.dataset.lx);salvaAR();re()});
  $$('[data-lm]').forEach(b=>b.onclick=()=>{const c=MOTOR.achar(AR,b.dataset.lm),eu=EU();if(!eu)return login();if(!ehMestre())return;snapshot();c.dono=eu.id;salvaAR();toast(`${c.nome} agora é seu.`);re()});
  {const bu=$('#arBusca');if(bu)bu.oninput=()=>{AR_FILTRO.q=bu.value;aplicaFiltroArena()};$$('[data-arf]').forEach(b=>b.onclick=()=>{AR_FILTRO.t=b.dataset.arf;aplicaFiltroArena()})}
  $$('details.arGestao[data-gid]').forEach(d=>d.ontoggle=()=>{const S=window.__gestAberta||(window.__gestAberta=new Set());d.open?S.add(d.dataset.gid):S.delete(d.dataset.gid)});
  $$('[data-lv]').forEach(b=>b.onclick=()=>{const idL=b.dataset.lv;let c=MOTOR.achar(AR,idL);if(!c)return;const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">${esc(c.nome)}</h2><div class="campos"><div class="campo"><label for="mV">Vida</label><input id="mV" type="number" min="0" value="${c.vida}"></div><div class="campo"><label for="mVM">Vida máxima</label><input id="mVM" type="number" min="1" value="${c.st.vidaMax}"></div><div class="campo"><label for="mC">Chakra</label><input id="mC" type="number" min="0" value="${c.ck}"></div><div class="campo"><label for="mCM">Chakra máximo</label><input id="mCM" type="number" min="0" value="${c.st.ckMax}"></div></div><div class="eBts"><button type="button" class="bt mini" id="mVC">Vida cheia</button><button type="button" class="bt mini" id="mCC">Chakra cheio</button><button type="button" class="bt mini" id="mTudo">Tudo cheio e sem ferimento</button></div><div class="campos"><div class="campo"><label for="mE">Escudo</label><input id="mE" type="number" value="${c.escudo.v}"></div><div class="campo"><label for="mS">Ações usadas neste turno</label><input id="mS" type="number" min="0" max="9" value="${c.seq||0}"></div><div class="campo"><label for="mF">Ferimento</label><select id="mF">${MOTOR.FER.map((x,i)=>`<option value="${i}"${(c.ferida||0)===i?' selected':''}>${x.n}</option>`).join('')}</select></div></div><label style="display:flex;gap:8px;align-items:center;min-height:40px"><input type="checkbox" id="mCh"${c.chefe?' checked':''}> Chefe (turnos intercalados)</label><label style="display:flex;gap:8px;align-items:center;min-height:40px"><input type="checkbox" id="mCa"${c.caido?' checked':''}> Caído</label><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
    $('#mVC',m).onclick=()=>{$('#mV',m).value=$('#mVM',m).value};$('#mCC',m).onclick=()=>{$('#mC',m).value=$('#mCM',m).value};
    $('#mTudo',m).onclick=()=>{$('#mV',m).value=$('#mVM',m).value;$('#mC',m).value=$('#mCM',m).value;$('#mF',m).value='0';$('#mCa',m).checked=false};
    $('[data-ok]',m).onclick=()=>{c=MOTOR.achar(AR,idL);if(!c){m.remove();return toast('Esse lutador saiu da luta.')} /* a luta pode ter sido atualizada pela nuvem com o modal aberto */
      snapshot();const vm=Math.max(1,Math.round(+$('#mVM',m).value||c.st.vidaMax)),cm=Math.max(0,Math.round(+$('#mCM',m).value||0));
      c.st.vidaMax=vm;c.st.ckMax=cm;if(c.baseFicha){c.baseFicha.vidaMax=-1;c.baseFicha.ckMax=-1} /* ajuste do mestre: a ficha não passa por cima */
      const vida=Math.max(0,Math.min(c.st.vidaMax,Math.round(+$('#mV',m).value||0)));
      if(vida>c.vida)MOTOR.recuperaVida(c,vida-c.vida);else c.vida=vida;c.ck=Math.max(0,Math.min(c.st.ckMax,Math.round(+$('#mC',m).value||0)));c.escudo={v:Math.max(0,+$('#mE',m).value),t:c.escudo.t||3};c.chefe=$('#mCh',m).checked;c.ferida=Math.max(0,Math.min(MOTOR.FER.length-1,+$('#mF',m).value||0));{const sq=Math.max(0,Math.round(+$('#mS',m).value||0));if(sq!==(c.seq||0)){c.seq=sq;if(!sq){c.mov=0;c.movAcoes=0}}}if(c.vida===0){
      if(!c.caido)MOTOR.zerou(AR,c,t=>MOTOR.log(AR,t));
    }else{
      c.caido=$('#mCa',m).checked;
      if(!c.caido)delete c.queda;
    }
    MOTOR.log(AR,`✎ Mestre ajustou ${c.nome}: ${c.vida} vida, ${c.ck} chakra.`);salvaAR();m.remove();re()}});
  $$('[data-lk]').forEach(b=>b.onclick=()=>{const c=MOTOR.achar(AR,b.dataset.lk);const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">CONDIÇÕES · ${esc(c.nome)}</h2><div class="aAlvos">${COND.map(k=>`<button class="${c.cond.some(x=>x.n===k[0])?'on':''}" data-kn="${esc(k[0])}">${esc(k[0])}</button>`).join('')}</div><div class="campo" style="margin-top:10px"><label for="kT">Duração (turnos) <small>99 = até o fim da luta</small></label><input id="kT" type="number" min="1" value="2"></div><button class="bt" data-fecha style="margin-top:10px">Pronto</button>`);
    $$('[data-kn]',m).forEach(x=>x.onclick=()=>{const c=MOTOR.achar(AR,b.dataset.lk);if(!c)return;snapshot();const n=x.dataset.kn;if(c.cond.some(k=>k.n===n))c.cond=c.cond.filter(k=>k.n!==n);else{const vz=MOTOR.daVez(AR);if(!MOTOR.poeCond(c,n,Math.max(1,Math.min(99,Math.round(+$('#kT',m).value)||2)),vz&&MOTOR.hostil(vz,c)?{por:vz.id,inimigo:true}:null))toast(c.nome+' é imune a '+n+'.')}x.classList.toggle('on',c.cond.some(k=>k.n===n));MOTOR.log(AR,`✎ Mestre: ${c.nome} ${c.cond.some(k=>k.n===n)?'está':'não está'} ${n}.`);salvaAR();re()})});
}
function novaLuta(){if(!ehMestre()||AR)return;const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">ABRIR ARENA</h2><div class="campo"><label for="nA">Nome da luta</label><input id="nA" value="Ponte de Tazuna"></div><div class="campo"><label for="nI">Quem puxou a briga</label><select id="nI"><option value="a">Aliados</option><option value="i">Inimigos</option></select></div><div class="campo"><label for="nC">Cenário pronto <small>(mapa, inimigos e regras já montados)</small></label><select id="nC">${cenarioOpcoes()}</select></div><p class="trv" id="nCnota"></p><div style="display:flex;gap:8px;margin-top:10px"><button class="bt pri" data-ok>Abrir</button><button class="bt" data-fecha>Cancelar</button></div>`);
  $('#nC',m).onchange=()=>{const C=CENARIOS.find(c=>c.id===$('#nC',m).value);$('#nCnota',m).textContent=C?C.nota:'';if(C&&($('#nA',m).value==='Ponte de Tazuna'||CENARIOS.some(x=>x.n===$('#nA',m).value)))$('#nA',m).value=C.n};
  $('[data-ok]',m).onclick=()=>{if(!ehMestre()||AR)return;AR=MOTOR.novaArena($('#nA',m).value.trim()||'Arena');AR.ini=$('#nI',m).value;arHist=[];const cen=$('#nC',m).value;if(cen)aplicaCenario(cen);if(atual==='mapa')ir('arena',true);mostraPainelMesa('arena');salvaAR();m.remove();sfx('gongo');rArena();addLutador()}}
const AR_FILTRO={q:'',t:'todos'};
/* quem é quem na arena: player (ficha com dono), NPC do lado dos players, ou inimigo */
function tipoLutador(c){return c.lado==='i'?['ini','Inimigo']:(c.fichaId&&c.dono)||(c.mestreDe&&AR?.comb.find(x=>x.id===c.mestreDe)?.dono)?['pl','Player']:['npc','NPC aliado']}
const semAcento=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function arFiltroEsconde(c){return (AR_FILTRO.t!=='todos'&&tipoLutador(c)[0]!==AR_FILTRO.t)||(AR_FILTRO.q&&!semAcento(c.nome).includes(semAcento(AR_FILTRO.q)))}
function aplicaFiltroArena(){if(!AR)return;for(const el of $$('.arCampo [data-lc]')){const c=MOTOR.achar(AR,el.dataset.lc);if(c)el.classList.toggle('arFora',!!arFiltroEsconde(c))}
  for(const b of $$('[data-arf]')){const on=b.dataset.arf===AR_FILTRO.t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  if(typeof arMesa!=='undefined'&&arMesa)arMesa.desenha()}
function addLutador(){
  const cof=(typeof ARQ!=='undefined'&&ARQ?.itens||[]).filter(x=>['ind','ini'].includes(x.pasta)&&(x.ficha||x.nv));
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">CHAMAR PRA LUTA</h2>
  <div class="campo"><label for="lBusca">Procurar</label><input class="busca" id="lBusca" placeholder="Nome, vila, clã, tag… (vale pra fichas, Cofre e bestiário)"></div>
  <div class="campo"><label>Das fichas <button type="button" class="bt mini" id="lTodas">Chamar todos os players</button></label><div class="aAlvos">${fichas.filter(f=>!f.morto).map(f=>`<button data-af="${esc(f.id)}">${esc(f.nome)}</button>`).join('')||'<span class="trv">Nenhuma ficha.</span>'}</div></div>
  ${(()=>{const L=AR.comb.filter(c=>c.fichaId&&!c.caido).flatMap(c=>{const f=fichas.find(x=>x.id===c.fichaId);return parceirosDaFicha(f).filter(p=>p.id!=='assinatura'||!AR.comb.some(x=>x.mestreDe===c.id&&x.st.equipamento?.tipo==='marionete')).map(p=>({c,p}))});return L.length?`<div class="campo"><label>Invocar parceiro <small>(age no turno do dono)</small></label><div class="aAlvos">${L.map(({c,p})=>`<button data-ip="${esc(c.id)}|${esc(p.id)}">${esc(p.nome)} · ${esc(c.nome)}</button>`).join('')}</div></div>`:''})()}
  ${cof.length?`<div class="campo"><label>Do Cofre</label><div class="campo" style="margin:0 0 6px"><label for="lcLado">Entra como</label><select id="lcLado"><option value="auto">Automático (pasta Inimigos → inimigo, Indivíduos → aliado)</option><option value="a">Aliado</option><option value="i">Inimigo</option></select></div><div class="aAlvos lFiltro">${[['todos','Todos'],['ini','Inimigos'],['ind','Indivíduos']].map(([k,n],i)=>`<button type="button" class="${i?'':'on'}" data-lcf="${k}">${n}</button>`).join('')}</div><div class="aAlvos lCofre">${cof.map(x=>`<button type="button" data-lcx="${esc(x.id)}" data-pasta="${x.pasta}" data-busca="${esc(semAcento([x.nome,x.tags,x.ficha?.vila,x.ficha?.cla,x.ficha?.patente].join(' ')))}">${esc(x.nome)}${x.ficha?.nivel?` <small>nv ${x.ficha.nivel}</small>`:''}</button>`).join('')}</div></div>`:''}
  <div class="campo"><label for="lLado">Lado</label><select id="lLado"><option value="a">Aliados</option><option value="i">Inimigos</option></select></div><label class="aChk"><input type="checkbox" id="lCheio" checked> Ficha entra com vida e chakra cheios <small>(desmarque pra usar a vida que ficou salva na ficha)</small></label>
  <h3 style="font:400 20px var(--disp);margin:14px 0 6px">NPC rápido</h3><div class="nRapido"><div class="campo"><label for="nModelo">Modelo pronto</label><select id="nModelo"><option value="">Escolher do banco…</option>${bancoOpcoes()}</select><small>Escolha e toque em Criar. Ctrl+V cola a foto.</small></div><div class="nFotoBox"><span class="crPrev" id="nFP"></span><label class="bt mini">Foto<input type="file" accept="image/*" id="nF" hidden></label><button type="button" class="bt mini" id="nFX">Sem foto</button></div></div><div class="campos"><div class="campo"><label for="nN">Nome</label><input id="nN" value="Ninja da Névoa"></div><div class="campo"><label for="nV">Nível</label><input id="nV" type="number" min="1" max="100" value="20"></div>
  <div class="campo"><label for="nT">Estilo</label><select id="nT">${Object.entries(NPC_TIPO).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select></div>
  <div class="campo"><label for="nQ">Quantos</label><input id="nQ" type="number" min="1" max="20" value="1"></div><div class="campo"><label for="nHP">Vida <small>(vazio = automática)</small></label><input id="nHP" type="number" min="1" placeholder="auto"></div></div>
  <div class="campos"><div class="campo"><label for="nC">Chefe</label><select id="nC"><option value="0">Não é chefe</option>${CHEFE_NIVEIS.map((c,i)=>`<option value="${i+1}">${c.n} · vida ×${String(c.vida).replace('.',',')}${c.acao?' e +1 ação':''}</option>`).join('')}</select><small>${CHEFE_NIVEIS.map(c=>`${c.n}: ${c.dica}`).join(' · ')}</small></div></div>
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" id="nAdd">Criar NPC</button><button class="bt" id="nAddEd">Criar e editar ficha</button><button class="bt" id="nSalva">Salvar no bestiário</button><button class="bt" id="nCompleta">Ficha completa…</button><button class="bt" data-fecha>Fechar</button></div>
  <h3 style="font:400 20px var(--disp);margin:14px 0 6px">Bestiário <small style="font:12px var(--corpo,inherit);opacity:.7">(toque pra chamar pra luta)</small></h3><div class="aAlvos" id="nBest"></div>`);
  $$('[data-ip]',m).forEach(b=>b.onclick=()=>{const [cid,pid]=b.dataset.ip.split('|'),c=MOTOR.achar(AR,cid),f=fichas.find(x=>x.id===c.fichaId),p=parceirosDaFicha(f).find(x=>x.id===pid);
    if(!ehMestre()||!p||pid==='assinatura'&&AR.comb.some(x=>x.mestreDe===c.id&&x.st.equipamento?.tipo==='marionete'))return;
    if(p.tipo==='marionete'){const mx=MOTOR.maxMarionetes(f.nivel,f.patente),tem=AR.comb.filter(x=>x.mestreDe===c.id&&x.parceiro==='marionete'&&!x.caido).length;if(tem>=mx)return toast(c.nome+' controla '+(mx===1?'1 marionete por vez (2 a partir do Chunin).':'2 marionetes por vez.'))}
    snapshot();const L=lutadorDeParceiro(f,p,c);AR.comb.push(L);MOTOR.log(AR,`煙 ${c.nome} invoca ${p.nome}.`);poofSom();b.disabled=true;salvaAR();rArena()});
  {const lt=$('#lTodas',m);if(lt)lt.onclick=()=>{snapshot();let n=0;for(const f of fichas.filter(f=>f.dono&&!f.morto&&!f.teste&&!AR.comb.some(c=>c.fichaId===f.id))){const L=lutadorDeFicha(f,'a');if($('#lCheio',m)?.checked!==false)encheLutador(L);AR.comb.push(L);n++}salvaAR();rArena();toast(n?n+' player(s) na luta.':'Todos os players já estão na luta.');$$('[data-af]',m).forEach(b=>{if(AR.comb.some(c=>c.fichaId===b.dataset.af))b.disabled=true})}}
  {let pasta='todos';const filtra=()=>{const q=semAcento($('#lBusca',m).value.trim());
      for(const b of $$('[data-af],[data-ip],[data-lcx],#nBest button',m)){const t=b.dataset.busca||semAcento(b.textContent);b.hidden=!!(q&&!t.includes(q))||(b.dataset.lcx&&pasta!=='todos'&&b.dataset.pasta!==pasta)}};
    $('#lBusca',m).oninput=filtra;m._filtra=filtra;
    $$('[data-lcf]',m).forEach(b=>b.onclick=()=>{pasta=b.dataset.lcf;$$('[data-lcf]',m).forEach(x=>x.classList.toggle('on',x===b));filtra()});
    $$('[data-lcx]',m).forEach(b=>b.onclick=()=>{const x=ARQ.itens.find(y=>y.id===b.dataset.lcx);if(!x)return;snapshot();const ld=$('#lcLado',m).value;const n=inimigoPraArena(x,{lado:ld==='auto'?(x.pasta==='ini'?'i':'a'):ld});if(n){b.disabled=true;rArena()}})}
  $$('[data-af]',m).forEach(b=>b.onclick=()=>{const f=fichas.find(x=>x.id===b.dataset.af);snapshot();{const L=lutadorDeFicha(f,$('#lLado',m).value);if($('#lCheio',m)?.checked)encheLutador(L);AR.comb.push(L)}MOTOR.log(AR,`＋ ${f.nome} entrou na luta.`);b.disabled=true;salvaAR();rArena()});
  /* cria 1 ou vários NPCs de uma vez (Capanga 1, Capanga 2...), com vida opcional */
  const criaNpcs=(d)=>{
    snapshot();const q=Math.max(1,Math.min(20,+d.qtd||1)),vida=Math.round(+d.vida)||0,lado=$('#lLado',m).value;let ult=null;
    for(let i=1;i<=q;i++){
      let L;
      if(d.full){L=JSON.parse(JSON.stringify(d.full));L.id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)+i;L.lado=lado;L.nome=q>1?`${d.full.nome} ${i}`:d.full.nome;L.vida=L.st.vidaMax;L.adapt={};delete L.vidaPerdidaInimigos;L.ck=L.st.ckMax;(L.itens||[]).forEach(it=>{it.id=it.id||'it'+Math.random().toString(36).slice(2,6)})}
      else if(d.modelo&&d.modelo.startsWith('f:')){L=lutadorDoBanco(d.modelo.slice(2),lado);if(q>1)L.nome=`${L.nome} ${i}`;if(d.chefe){const cn=CHEFE_NIVEIS[d.chefe-1];L.chefe=true;L.st.vidaMax=Math.round(L.st.vidaMax*cn.vida);L.vida=L.st.vidaMax;if(cn.acao)L.st.acoes=Math.min(4,(L.st.acoes||1)+1)}}
      else{const bx=d.modelo&&bancoTodos().find(y=>'b:'+y.id===d.modelo),fm=bx&&d.tipo===bx.tipo?fichaDoModelo(bx,d.nv):null;
      if(fm){fm.nome=q>1?`${d.nome} ${i}`:d.nome;L=lutadorNpc(fm,lado,d.chefe)}else L=npc(q>1?`${d.nome} ${i}`:d.nome,d.nv,d.tipo,lado,d.chefe,bx?.jt);L.meta={tipo:d.tipo};if(bx){L.kanji=bx.kanji;L.bancoId='b:'+bx.id}
      if(vida>0){L.st.vidaMax=vida;L.vida=vida}}
      if(d.img)L.ret=d.img;
      AR.comb.push(L);parceirosDoNpc(L);ult=L}
    MOTOR.log(AR,q>1?`＋ ${q}× ${d.nome} (NPC) entraram na luta.`:`＋ ${ult.nome} (NPC) entrou na luta.`);
    salvaAR();toast(q>1?`${q} NPCs criados`:ult.nome+' criado');rArena();return ult};
  let fotoNpc='',modelo='';
  const poeFoto=u=>{fotoNpc=u;$('#nFP',m).style.backgroundImage=u?`url('${u}')`:'none';if(modelo&&u)bancoGuardaFoto(modelo,u)};
  $('#nF',m).onchange=e=>{const f=e.target.files[0];if(f)miniImg(f,420,poeFoto)};$('#nFX',m).onclick=()=>{fotoNpc='';$('#nFP',m).style.backgroundImage='none';if(modelo)bancoGuardaFoto(modelo,'')};
  $('#nModelo',m).onchange=e=>{modelo=e.target.value;if(!modelo)return;const [t,id]=modelo.split(':');
    if(t==='f'){const f=BANCO_FICHAS[id];$('#nN',m).value=f.nome;$('#nV',m).value=f.nivel;$('#nQ',m).value=1;$('#nC',m).value=0}
    else{const x=bancoTodos().find(y=>y.id===id);if(!x)return;$('#nN',m).value=x.nome;$('#nV',m).value=x.nv;$('#nT',m).value=x.tipo;$('#nQ',m).value=x.qtd||1;$('#nC',m).value=x.chefe||0;$('#lLado',m).value='i'}
    fotoNpc=bancoFoto(modelo);$('#nFP',m).style.backgroundImage=fotoNpc?`url('${fotoNpc}')`:'none'};
  const lerForm=()=>({modelo,img:fotoNpc,nome:$('#nN',m).value.trim()||'NPC',nv:Math.max(1,Math.min(100,+$('#nV',m).value||10)),tipo:$('#nT',m).value,chefe:+$('#nC',m).value||0,qtd:Math.max(1,Math.min(20,+$('#nQ',m).value||1)),vida:+$('#nHP',m).value||0});
  const pintaBest=()=>{const B=cfg.bestiario||[],el=$('#nBest',m);
    el.innerHTML=B.length?B.map(x=>`<span style="display:inline-flex;gap:2px"><button data-bs="${esc(x.id)}">${esc(x.nome)} · nv ${x.nv}${x.qtd>1?' ×'+x.qtd:''}${x.chefe?' ★':''}</button><button data-bx="${esc(x.id)}" title="Apagar do bestiário" aria-label="Apagar ${esc(x.nome)} do bestiário">✕</button></span>`).join(''):'<span class="trv">Vazio. Monte um NPC acima e toque em “Salvar no bestiário”.</span>';
    $$('[data-bs]',el).forEach(b=>b.onclick=()=>{const x=(cfg.bestiario||[]).find(y=>y.id===b.dataset.bs);if(x)criaNpcs(x)});
    $$('[data-bx]',el).forEach(b=>b.onclick=()=>{cfg.bestiario=(cfg.bestiario||[]).filter(y=>y.id!==b.dataset.bx);salvaCfg();pintaBest()});
    /* inimigos do Cofre do mestre, prontos pra mandar */
    const C=(typeof ARQ!=='undefined'?ARQ.itens:[]).filter(x=>x.pasta==='ini');
    if(C.length&&ehMestre()){el.insertAdjacentHTML('beforeend',`<div class="nCofre"><small>Do Cofre</small>${C.map(x=>`<button data-bc="${esc(x.id)}">${esc(x.nome)} · nv ${x.nv||30}${x.qtd>1?' ×'+x.qtd:''}${x.chefe?' ★':''}</button>`).join('')}</div>`);
      $$('[data-bc]',el).forEach(b=>b.onclick=()=>{const x=C.find(y=>y.id===b.dataset.bc);if(x){m.remove();mandaPraArena(x)}})}};
  $('#nAdd',m).onclick=()=>criaNpcs(lerForm());
  $('#nCompleta',m).onclick=()=>{m.remove();abreCriadorRapido('npc')};
  $('#nAddEd',m).onclick=()=>{const L=criaNpcs({...lerForm(),qtd:1});m.remove();if(L)editaLutador(L)};
  $('#nSalva',m).onclick=()=>{const d=lerForm();
    if(typeof editaCofre==='function'&&editaCofre()){const ja=ARQ.itens.find(y=>y.pasta==='ini'&&y.nome===d.nome);const x=ja||{id:'a'+Date.now().toString(36),pasta:'ini',nome:d.nome,img:'',tags:'',texto:'',segredo:'',ver:'oculto'};
      Object.assign(x,{nv:d.nv,estilo:d.tipo,chefe:+d.chefe||0,qtd:d.qtd,vida:d.vida||0});if(d.img)x.img=d.img;if(!ja)ARQ.itens.push(x);const a=arqPasta;arqPasta='ini';salvaArq();arqPasta=a;pintaBest();toast(d.nome+' guardado no Cofre (Inimigos)');return}
    cfg.bestiario=(cfg.bestiario||[]).filter(y=>y.nome!==d.nome);cfg.bestiario.push({id:'b'+Date.now().toString(36),...d});salvaCfg();pintaBest();toast(d.nome+' salvo no bestiário')};
  pintaBest();
}
/* ---------- etapa 4: login salvo no aparelho e "essas fichas são suas?" ---------- */
const PERFIL_KEY='konfusao.perfil';
(function restauraPerfil(){try{if(!cfg.perfil){const p=JSON.parse(localStorage.getItem(PERFIL_KEY)||'null');if(p&&p.id){cfg.perfil=p;salvaCfg()}}}catch(e){}})();
function gravaPerfil(p){try{if(p)localStorage.setItem(PERFIL_KEY,JSON.stringify(p));else localStorage.removeItem(PERFIL_KEY)}catch(e){}}
function mudouPerfil(){const e=$('#arQuem');if(e)e.textContent=EU()?.apelido||'Entrar';atualizaControlesChat();if(atual==='arena')puxaFeedMesa()}
/* login (redesenho 19/12): um caminho só. Apelido + senha → Entrar. Se o apelido ainda não existe,
   o próprio formulário vira "criar conta" e pede a senha de novo. Arte em cima, "último usado" no apelido. */
const ULTIMO_APELIDO='konfusao.ultimoApelido';
const ultimoApelido=()=>{try{return localStorage.getItem(ULTIMO_APELIDO)||''}catch{return ''}};
function login(depois,modo){
  const eu=EU()||{};
  const art=NUVEM.modo==='artefato';
  let cria=modo==='cria';
  const ult=!eu.apelido?ultimoApelido():'';
  const m=modal(`<div class="lgArte" aria-hidden="true">${m7Portao()}<span>KON//FUSÃO</span></div>
  <div class="lgCorpo"><h2 id="lgTit"></h2><p id="lgDica"></p>
  ${eu.apelido?`<div class="lgEu"><b>${esc(eu.apelido.slice(0,1).toUpperCase())}</b><span><small>Conectado como</small>${esc(eu.apelido)}</span></div>
  <div class="lgBts"><button class="bt pri" id="lgMinhas">Minhas fichas</button><button class="bt" id="lgSai">Sair</button></div>`:`
  <div class="campos lgCampos"><div class="campo"><label for="lgA">Apelido${ult?' <span class="lgUlt">último usado</span>':''}</label><input id="lgA" value="${esc(eu.apelido||ult)}" maxlength="20" autocomplete="username" autocapitalize="off" spellcheck="false"></div>${art?'':`<div class="campo"><label for="lgP">Senha</label><input id="lgP" maxlength="32" type="password" autocomplete="current-password"></div><div class="campo lgP2" id="lgCampoP2" hidden><label for="lgP2">Repita a senha pra criar a conta</label><input id="lgP2" maxlength="32" type="password" autocomplete="new-password"></div>`}</div>
  <button class="bt pri lgOk" data-ok id="lgOk"></button>`}
  <p class="lgPe">${eu.apelido?'':'<button class="lgAgora" data-fecha>Agora não</button>'}<span>Teu apelido aparece pra mesa toda. Só tu edita os teus ninjas.</span></p></div>`);
  m.classList.add('lgModal');
  const modoUI=()=>{
    $('#lgTit',m).textContent=eu.apelido?'SUA CONTA':cria?'CRIAR CONTA':'ENTRAR NA MESA';
    $('#lgDica',m).textContent=eu.apelido?'':art?'Você já entrou com a sua conta do Claude. Escolha só como quer aparecer.':cria?'Esse apelido ainda não existe. Repete a senha e a conta é criada na hora.':'Primeira vez? É só escolher um apelido e uma senha: se ele não existir, a gente cria a conta.';
    const ok=$('#lgOk',m);if(ok)ok.textContent=cria?'Criar conta e entrar':'Entrar';
    const c2=$('#lgCampoP2',m);if(c2){c2.hidden=!cria;if(cria)setTimeout(()=>$('#lgP2',m)?.focus(),30)}
  };
  modoUI();
  setTimeout(()=>{const a=$('#lgA',m),p=$('#lgP',m);if(a&&a.value&&p)p.focus();else a?.focus()},60);
  m.querySelectorAll('.lgCampos input').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#lgOk',m)?.click()}}));
  const fecha=m.querySelector('[data-fecha]');if(fecha&&!eu.apelido)fecha.addEventListener('click',()=>{cfg.loginAdiado=1;salvaCfg()});
  const ok=$('[data-ok]',m);
  if(ok)ok.onclick=async()=>{const a=$('#lgA',m).value.trim();if(!a)return toast('Escolha um apelido');let id=eu.id,nomeVisto=a;
    if(!art){const p=$('#lgP',m).value;if(p.length<4)return toast('A senha tem pelo menos 4 caracteres');
      if(cria&&p!==$('#lgP2',m).value)return toast('As duas senhas não batem');let h;
      ok.disabled=true;ok.classList.add('carregando');
      try{
      if(location.protocol!=='file:'&&!window.__loreDemo){
        try{const r=await fetch('/api/perfil',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({apelido:a,pin:p,acao:cria?'cadastra':'entra',perfilAnterior:eu.id,codigo:m.querySelector('[name=codigo]')?.value.trim()})});
          const v=await r.json();
          if(v.vinculo&&!m.querySelector('[name=codigo]'))m.querySelector('.campos').insertAdjacentHTML('beforeend','<label class="campo">Código entregue pelo mestre<input name="codigo" maxlength="32"></label>');
          if(v.novo){cria=true;modoUI();return}
          if(!r.ok)return toast(v.erro||'Falha ao entrar.');id=v.perfil;h=v.prova;nomeVisto=v.apelido||a;
        }catch{return toast('Servidor de login indisponível.')}
      }else{h=await hash(a.toLowerCase()+':'+p);id='u'+h.slice(0,16)}
      }finally{ok.disabled=false;ok.classList.remove('carregando')}
      try{localStorage.setItem(PROVA_MESA,h)}catch{}}
    cfg.perfil={id,apelido:nomeVisto,online:art};delete cfg.loginAdiado;salvaCfg();gravaPerfil(cfg.perfil);try{localStorage.setItem(ULTIMO_APELIDO,nomeVisto)}catch{}
    m.remove();mudouPerfil();toast((cria?'Conta criada. ':'')+'Bem-vindo, '+nomeVisto);try{sfx('entra');if(cria&&typeof festeja==='function')festeja(document.getElementById('toast'))}catch{}
    if(atual==='arena')rArena();if(atual==='fichas')rFichas();if(atual==='conta')rConta();if(atual==='ficha')rFicha();
    if(typeof depois==='function')depois();
    if(!ehMestre())setTimeout(()=>perguntaFichas(),250)};
  const mi=$('#lgMinhas',m);if(mi)mi.onclick=()=>{m.remove();ir('conta')};
  const s=$('#lgSai',m);if(s)s.onclick=()=>{sairConta();m.remove()};
}
function sairConta(){delete cfg.perfil;cfg.loginAdiado=1;salvaCfg();gravaPerfil(null);try{localStorage.removeItem(PROVA_MESA)}catch{}mudouPerfil();if(atual==='arena')rArena();if(atual==='fichas')rFichas();if(atual==='conta')rConta();if(atual==='ficha')rFicha()}
/* pergunta quais fichas são do player; só pergunta uma vez por ficha (a não ser que ele peça) */
function perguntaFichas(forcar){
  const eu=EU();if(!eu)return;if(ehMestre()&&!forcar)return;
  const visto=new Set(Array.isArray(cfg.donoVisto)?cfg.donoVisto:[]);
  const livres=fichas.filter(f=>!f.teste&&!f.npc&&!f.dono&&(forcar||!visto.has(f.id)));
  const minhas=fichas.filter(f=>!f.teste&&f.dono===eu.id);
  if(!livres.length&&!forcar)return;
  if(!livres.length&&!minhas.length){toast('Nenhuma ficha sem dono por aqui.');return}
  const linha=(f,on)=>{const c=CLA(f.cla),cl=CLSF(f.cls);return `<label class="linha" style="display:flex;gap:10px;align-items:center;padding:6px 0;cursor:pointer"><input type="checkbox" data-fc="${esc(f.id)}"${on?' checked':''}><span><b>${esc(f.nome)}</b> <small style="color:var(--mut)">nv ${f.nivel} · ${esc(c?c.n:'?')} · ${esc(cl?cl.n:'?')}</small></span></label>`};
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">ESSAS FICHAS SÃO SUAS?</h2><p style="color:var(--mut)">${esc(eu.apelido)}, marque as fichas que são suas. Elas passam a entrar na arena já com você como dono, e ninguém mais consegue pegar o controle delas.</p>
  ${minhas.length?`<p style="margin:10px 0 2px"><b>Já são suas</b> <small style="color:var(--mut)">(desmarque para soltar)</small></p>${minhas.map(f=>linha(f,true)).join('')}`:''}
  ${livres.length?`<p style="margin:10px 0 2px"><b>Sem dono</b></p>${livres.map(f=>linha(f,false)).join('')}`:''}
  <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Nenhuma é minha</button></div>`);
  const marcaVisto=()=>{cfg.donoVisto=[...new Set([...(Array.isArray(cfg.donoVisto)?cfg.donoVisto:[]),...livres.map(f=>f.id)])];salvaCfg()};
  const fecha=m.querySelector('[data-fecha]');if(fecha)fecha.addEventListener('click',marcaVisto);
  $('[data-ok]',m).onclick=()=>{
    const ids=new Set($$('[data-fc]:checked',m).map(i=>i.dataset.fc));let n=0,arMexeu=false;
    for(const f of [...livres,...minhas]){
      if(ids.has(f.id)&&f.dono!==eu.id){f.dono=eu.id;f.donoNome=eu.apelido;f.em=Date.now();n++}
      else if(!ids.has(f.id)&&f.dono===eu.id){delete f.dono;delete f.donoNome;f.em=Date.now();n++}
      if(typeof AR!=='undefined'&&AR&&AR.comb)for(const c of AR.comb){if(c.fichaId===f.id&&c.lado==='a'&&!c.parceiro){const novo=ids.has(f.id)?eu.id:null;if((c.dono||null)!==novo&&(!c.dono||c.dono===eu.id)){c.dono=novo;arMexeu=true}}}
    }
    marcaVisto();if(n)salvar();if(arMexeu)salvaAR();
    m.remove();toast(n?`${n} ficha(s) atualizada(s)`:'Nada mudou');
    if(atual==='fichas')rFichas();if(atual==='arena')rArena()};
}
/* na primeira visita pede o login; depois que o login existe, só pergunta das fichas novas */
function iniciaLogin(){
  if(document.querySelector('.modal,[data-fecha]'))return;
  if(!EU()){if(!cfg.loginAdiado&&!ehMestre())login();return}
  if(!ehMestre())perguntaFichas();
}
async function hash(t){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h).toString(16).padStart(16,'0')}}
$('#arQuemBt').onclick=login;
$('#arNova').onclick=()=>novaLuta();
let nuvemPronta=null,arenaPronta=false;
/* quem monta luta de fora da Arena (guia do arco, saga) espera a conexão: antes, a leitura do servidor chegava depois e apagava a luta recém-montada */
async function arenaLiga(){if(arenaPronta)return;if(!nuvemPronta)nuvemPronta=NUVEM.init();await nuvemPronta;arenaPronta=true}
function abreArena(painel='arena'){
  if(!nuvemPronta)nuvemPronta=NUVEM.init();
  /* já conectado: confere o servidor antes de decidir se tem luta (o mestre pode ter aberto outra enquanto a pessoa estava fora) */
  else if(arenaPronta&&NUVEM.busca&&!AR){arenaPronta=false;nuvemPronta=NUVEM.busca().catch(()=>{})}
  mostraPainelMesa(painel);
  rArena();
  agendaFeedMesa();
  nuvemPronta.then(()=>{arenaPronta=true;if(atual==='arena'){rArena();atualizaControlesChat();iniciaLogin()}});
}
setTimeout(()=>{try{iniciaLogin()}catch(e){}},3500);
{const b=$('#btMinhas');if(b)b.onclick=()=>{if(!EU())return login();perguntaFichas(true)}}

/* ---------- modo mestre nas configurações ---------- */
function rMestreCfg(){
  const B=$('#cfMestre');if(!B)return;
  const m=ehMestre(),t=chaveMestre();
  if(!m&&!t){B.innerHTML='';B.hidden=true;return}
  B.hidden=false;
  if(!m){
    B.innerHTML=`<h2>Mestre</h2><p>Este aparelho já passou pela porta do mestre.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="bt pri" id="cfEntraM">Entrar como mestre</button><button class="bt" id="cfEsqueceM">Esquecer este aparelho</button></div>`;
    $('#cfEntraM').onclick=async e=>{e.target.disabled=true;await entraMestre();rMestreCfg()};
    $('#cfEsqueceM').onclick=()=>esqueceMestre();
    return;
  }
  B.innerHTML=`<h2>Mestre</h2><p>Modo mestre ligado. Libera nível, patente, Rompimento, ryō, inventário, a redistribuição de pontos, o editar e o apagar ficha (que vai pra lixeira e dá pra restaurar), e deixa controlar todo mundo na arena.</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap">${window.__porta?'<button class="bt" id="cfSaiM">Sair do modo mestre</button>':''}${t?'<button class="bt" id="cfEsqueceM">Esquecer este aparelho</button>':''}</div><div id="cfLixo"></div><div id="cfDj"></div><div id="cfAparelhos"></div>`;
  const s=$('#cfSaiM');if(s)s.onclick=()=>{window.__porta=false;try{localStorage.setItem('konfusao.mestreOff','1')}catch(e){}marcaMestre();toast('Modo mestre desligado');rMestreCfg()};
  const q=$('#cfEsqueceM');if(q)q.onclick=()=>esqueceMestre();
  const emitir=document.createElement('button');emitir.className='bt';emitir.textContent='Código de vínculo pra jogador';B.append(emitir);
  emitir.onclick=()=>abreVinculo();
  listaLixeira();djCfg();listaAparelhos();
}

/* ---------- código de vínculo: jogador da conta antiga (PIN) entra pela primeira vez com a senha nova ---------- */
function abreVinculo(perfilId){
  const donos=new Map();fichas.filter(f=>f.dono&&!f.teste).forEach(f=>{const n=donos.get(f.dono);donos.set(f.dono,(n?n+', ':(f.donoNome?f.donoNome+' · ':''))+f.nome)});
  if(!donos.size)return toast('Nenhuma ficha tem dono ainda.');
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">CÓDIGO DE VÍNCULO</h2>
    <p class="trv">Serve pro jogador que tinha conta antiga (apelido + PIN) entrar pela primeira vez no cadastro novo. Ele digita o apelido, a senha de antes e este código. Depois disso não precisa mais.</p>
    <label class="campo">Jogador (pelas fichas dele)<select id="vjQuem">${[...donos].map(([id,n])=>`<option value="${esc(id)}"${id===perfilId?' selected':''}>${esc(n)}</option>`).join('')}</select></label>
    <div class="loreAcoes"><button class="bt pri" id="vjGera">Gerar código</button><button class="bt" data-fecha>Fechar</button></div>
    <div id="vjRes" aria-live="polite"></div>`);
  $('#vjGera',m).onclick=async()=>{const R=$('#vjRes',m);R.innerHTML='<p class="trv">Gerando…</p>';try{
    const r=await fetch('/api/perfil',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+chaveMestre()},body:JSON.stringify({acao:'liberar',perfil:$('#vjQuem',m).value})});const v=await r.json();
    if(!r.ok){R.innerHTML=`<p class="trv">${esc(v.erro||'Não deu.')}</p>`;return}
    R.innerHTML=`<div class="vjCodigo"><code>${esc(v.codigo)}</code><button class="bt" id="vjCopia">Copiar</button></div><p class="trv">Mande em particular. Vale por 24 horas e só uma pessoa usa.</p>`;
    $('#vjCopia',m).onclick=()=>navigator.clipboard?.writeText(v.codigo).then(()=>toast('Código copiado'),()=>toast('Copie à mão'));
  }catch{R.innerHTML='<p class="trv">O servidor de contas está fora do ar. Isso só funciona no site do Netlify.</p>'}};
}

/* ---------- arena: o que cada classe mostra e pode fazer ---------- */
function estadoClasse(c){const t=[];
  if(c.impeto)t.push(`Ímpeto ${c.impeto}`);if(c.oculto)t.push('Oculto');if(c.postura)t.push(c.postura==='muralha'?'Muralha':'Contra-golpe');
  if(c.planos)t.push(`${c.planos} plano(s)`);if(c.semSelosProx)t.push('Próximo jutsu sem selos');if(c.aparaPronta)t.push('Guarda armada (apara)');if(c.semFio)t.push('Sem chakra nos fios');if(c.surpresa)t.push('Pego de surpresa');if(c.modo)t.push(`Estágio ${c.modo.est} · ${c.modo.t}t`);
  const mk=Object.entries(c.marcas||{}).filter(([,v])=>v).map(([id,v])=>`${esc(MOTOR.achar(AR,id)?.nome||'?')} ${v}/3`);if(mk.length)t.push('Marcas: '+mk.join(', '));
  const ad=Object.keys(c.adapt||{}).map(id=>esc(MOTOR.achar(AR,id)?.nome||'?'));if(ad.length)t.push('Adaptado a '+ad.join(', '));
  if(c.buffs?.length)t.push(c.buffs.map(b=>(b.v>0?'+':'')+b.v+' '+esc(b.n||'no próximo dado')).join(', '));
  for(const e of c.efeitos||[])if(e.t>0)t.push(esc(e.n)+[e.dado?' '+(e.dado>0?'+':'')+e.dado+' nos dados':'',e.dano?' '+(e.dano>0?'+':'')+e.dano+'% de dano':''].join('')+' · '+e.t+'t');
  if(c.sobrecarga)t.push('Sobrecarga +'+c.sobrecarga+'%');if(c.supremo)t.push('Jutsu Supremo ×'+c.supremo);if(c.proxGolpe)t.push('Próximo golpe +20%');if(c.instantaneo)t.push('Genjutsu sem selos');if(c.selada)t.push('Arma selada pronta');
  if(c.copias?.n>0&&(AR?.rodada||1)<=c.copias.ate)t.push(c.copias.n+' cópia(s) ilusória(s)');if(c.muralha)t.push('Protegido por '+esc(MOTOR.achar(AR,c.muralha.por)?.nome||'?'));
  if((c.lesoes||[]).length)t.push('Lesão: '+c.lesoes.map(esc).join(', '));if(c.quedas)t.push(`${c.quedas} queda(s)`);
  if(c.olho)t.push(`眼 ${esc(c.olho.nome)}`);if(c.naAgua)t.push('Na água');if(c.casco)t.push('Casco de Coral');if(c.colmeiaOff>0)t.push('Colmeia queimada');if(MOTOR.odioUchiha(AR,c))t.push('Maldição do Ódio +1');
  if(c.mestreDe)t.push(`${esc(c.parceiro||'parceiro')} de ${esc(MOTOR.achar(AR,c.mestreDe)?.nome||'?')}`);
  return t.length?`<div class="lEst">${t.map(x=>`<span>${x}</span>`).join('')}</div>`:''}
function livres(c){if(!podeAgir(c)||c.caido)return '';const b=[];
  if(ehMestre()&&c.execucao)b.push(`<button class="bt mini red" data-exe="${c.id}">Confirmar queda (Golpe Executor)</button>`);
  if(ehMestre()&&MOTOR.temC(c,'Derrubado'))b.push(`<button class="bt mini" data-lev="${c.id}">Levantar</button>`);
  return b.join('')+botoesDeClasse(c)} /* fonte/classes-v7.js */
function opcoesAcao(autor){if(!autor)return '';const A=arAcao,cl=autor.st.cls,o=[];
  if(['jutsu','genjutsu','tecnica'].includes(A.tipo))o.push(`<div class="campo"><label for="aMae">Maestria da técnica</label><select id="aMae">${Object.keys(MOTOR.MAESTRIA).map(m=>`<option${m===(A.maestria||'Intermediário')?' selected':''}>${m}</option>`).join('')}</select></div>`);
  if(A.tipo==='alem'&&ehMestre())o.push(`<div class="campo"><label for="aEst">Estágio</label><select id="aEst">${Object.keys(MOTOR.ESTAGIOS).map(e=>`<option${e===(A.est||'I')?' selected':''}>${e}</option>`).join('')}</select></div>`);
  if(cl==='ken'&&A.tipo==='arma')o.push(`<div class="campo"><label for="aEstilo">Estilo da Lâmina</label><select id="aEstilo"><option value="">Corte básico</option>${(autor.st.assin||0)>=1?Object.entries(MOTOR.ESTILO_KEN).filter(([k])=>k==='final'?(autor.st.assin||0)>=2&&autor.st.lamina?.length===2&&!autor.usos?.golpeFinal:!autor.st.lamina?.length||autor.st.lamina.includes(k)).map(([k,n])=>`<option value="${k}"${k===A.estilo?' selected':''}>${n}</option>`).join(''):''}</select></div>`);
  const chk=[];
  if(cl==='tai'&&['soco','tecnica'].includes(A.tipo)&&!autor.usos?.folha)chk.push(`<label class="aChk"><input type="checkbox" id="aFolha"${A.folha?' checked':''}> Folha Rodopiante (quebra a guarda)</label>`);
  if(cl==='iya'&&['soco','arma','tecnica'].includes(A.tipo)&&!autor.usos?.bisturi)chk.push(`<label class="aChk"><input type="checkbox" id="aBist"${A.bisturi?' checked':''}> Bisturi de Chakra (1x por luta)</label>`);
  if(cl==='iya'&&A.tipo==='cura'&&(autor.st.assin||0)>=1)chk.push(`<label class="aChk"><input type="checkbox" id="aLimpa"${A.limpa===false?'':' checked'}> Tirar veneno e condições (vem junto da cura)</label>`);
  if(A.tipo==='jutsu'&&MOTOR.perk(autor,'Explosão em Área')&&A.alvos.length>1&&!['cone','linha','esfera'].includes(A.forma))chk.push(`<label class="aChk"><input type="checkbox" id="aExplosao"${A.explosao?' checked':''}> Explosão em Área: quem está em volta do primeiro alvo leva ${[0,50,70,100][MOTOR.perk(autor,'Explosão em Área')]}%</label>`);
  if(A.tipo==='habil'&&(A.perkNome==='Transferência'||A.item&&['ck','vida'].includes(MOTOR.efeitoItem((autor.itens||[]).find(x=>x.id===A.item))?.e)))o.push(`<div class="campo"><label for="aQuantia">${A.perkNome?'Quanto passar <small>(vazio = o máximo)</small>':'Quanto recupera <small>(o mestre define)</small>'}</label><input id="aQuantia" type="number" min="0" value="${A.quantia||''}"></div>`);
  if(A.tipo==='tratar'){const al=MOTOR.achar(AR,A.alvos[0])||autor,q=al.cond.map(k=>k.n).filter(n=>MOTOR.trataveis(autor).includes(n));if(!q.includes(A.condT))A.condT=q[0]||'';o.push(`<div class="campo"><label for="aCondT">Condição de ${esc(al.nome)}</label><select id="aCondT">${q.map(n=>`<option${n===A.condT?' selected':''}>${esc(n)}</option>`).join('')||'<option value="">Nenhuma pra tratar</option>'}</select></div>`)}
  if(A.tipo==='jutsu'&&MOTOR.podeForma(autor,A.maestria||'Intermediário'))o.push(`<div class="campo"><label for="aForma">Forma</label><select id="aForma"><option value="">A do jutsu</option>${Object.entries(MOTOR.FORMAS).map(([k,n])=>`<option value="${k}"${k===A.forma?' selected':''}>${n}${k==='barreira'?' (vira escudo)':k==='projetil'?' (1 alvo)':' (extras 50%)'}</option>`).join('')}</select></div>`);
  const ocM=cl==='kag'&&A.alvos.length&&A.alvos.every(id=>(autor.marcas?.[id]||0)>=3);
  if(autor.oculto||ocM)chk.push(`<p class="aNota">影 ${autor.oculto?'Saindo do Oculto':'3 marcas: conta como Oculto'}: o alvo só defende com Kawarimi e o crítico vem no 18–20.</p>`);
  if(cl==='iya'&&['soco','arma','tecnica'].includes(A.tipo))chk.push('<p class="aNota">Golpes físicos do Iyashino ignoram a resistência.</p>');
  chk.push(...lembretesDeClasse(autor,A).map(t=>`<p class="aNota">${esc(t)}</p>`));
  return (o.length?`<div class="campos">${o.join('')}</div>`:'')+(chk.length?`<div class="aChks">${chk.join('')}</div>`:'')}

/* ---------- ficha do inimigo (e de qualquer lutador): foto, atributos, itens, habilidades ---------- */
const ST_FINAL=[['vidaMax','Vida máx.'],['ckMax','Chakra máx.'],['soco','Soco'],['arma','Arma'],['jut','Jutsu'],['gen','Genjutsu'],['cura','Cura'],['res','Resistência'],['acoes','Ações']];
const HAB_TIPOS=[['jutsu','Jutsu'],['genjutsu','Genjutsu'],['tecnica','Técnica física'],['soco','Soco'],['arma','Arma'],['cura','Cura'],['escudo','Escudo'],['habil','Habilidade (só anuncia)']];
const NPC_ITENS=[['Kunai e shuriken','Ataque à distância básico.',''],['Bomba de fumaça','Esconde o grupo por 1 turno.',2],['Pílula de chakra','Recupera 300 de chakra.',1],['Pergaminho explosivo','Dano em área, mestre define.',1],['Kit médico','Cura 500 de vida.',2]];
function derivaAtr(atr,nv,cls){
  const f0={id:'npc',nome:'x',cla:'semcla',cls,nivel:nv,livres:{},clsp:{},perks:{}},base=calc(f0).a,livres={};
  for(const x of ATR)livres[x.k]=Math.max(0,Math.round((+atr[x.k]||0)-(+base[x.k]||0)));
  return lutadorDeFicha({...f0,livres},'i').st;
}
function sugereHabs(tipo,nv){
  const alvo=nv<15?'D':nv<30?'C':nv<50?'B':'A',ord='DCBAS',ok=r=>ord.indexOf(r)<=ord.indexOf(alvo);
  const pool=JT.filter(j=>!j[4]&&ok(j[2])&&(tipo==='nin'?ELEM_K.includes(j[0]):tipo==='gen'?j[0]==='gen':['corpo','neutro'].includes(j[0])));
  const pick=[];for(let i=0;i<3&&pool.length;i++){pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])}
  return pick.map(j=>({n:j[1],...presetJutsu({n:j[1]}),e:j[3]||''}));
}
const pkRow=(n,v)=>`<div class="eRow" data-pk><select class="pn" aria-label="Perk">${PK.map(e=>`<option${e[1]===n?' selected':''}>${esc(e[1])}</option>`).join('')}</select><select class="pv" aria-label="Nível">${[1,2,3].map(x=>`<option${x===+v?' selected':''}>${x}</option>`).join('')}</select><button type="button" class="bt mini" data-rm aria-label="Tirar">×</button></div>`;
function editaLutador(c){
  if(!c)return;
  let ret=c.ret||'';const nv0=c.nv||1,tipo0=c.meta?.tipo||(['tai','ken','nin','gen','shi'].includes(c.st.cls)?c.st.cls:'tai');
  const hRow=h=>`<div class="eRow" data-h><input class="n" placeholder="Nome" value="${esc(h.n||'')}" aria-label="Nome da habilidade"><select class="t" aria-label="Tipo">${HAB_TIPOS.map(([k,n])=>`<option value="${k}"${k===(h.tipo||'jutsu')?' selected':''}>${n}</option>`).join('')}</select><select class="r" aria-label="Rank">${Object.keys(MOTOR.RKM).map(r=>`<option${r===(h.r||'C')?' selected':''}>${r}</option>`).join('')}</select><select class="el" aria-label="Elemento"><option value="">Sem elemento</option>${ELEM_K.map(e=>`<option value="${e}"${e===h.elem?' selected':''}>${EL[e]}</option>`).join('')}</select><select class="ig" aria-label="Ignora resistência">${[[0,'Ignora 0%'],[.5,'Ignora 50%'],[.75,'Ignora 75%']].map(([v,n])=>`<option value="${v}"${+h.ign===v?' selected':''}>${n}</option>`).join('')}</select><input class="cu" type="number" min="0" placeholder="Chakra (habilidade)" value="${h.custo||''}" aria-label="Custo de chakra"><input class="e" placeholder="Descrição" value="${esc(h.e||'')}" aria-label="Descrição"><button type="button" class="bt mini" data-rm aria-label="Remover">✕</button></div>`;
  const iRow=i=>`<div class="eRow" data-i data-id="${esc(i.id||'')}"><input class="n" placeholder="Item" value="${esc(i.n||'')}" aria-label="Item"><input class="e" placeholder="Efeito / nota" value="${esc(i.nota||'')}" aria-label="Efeito"><input class="u" type="number" min="0" placeholder="Usos (vazio = ∞)" value="${i.usos===''||i.usos==null?'':i.usos}" aria-label="Usos"><button type="button" class="bt mini" data-rm aria-label="Remover">✕</button></div>`;
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">FICHA · ${esc(c.nome)}</h2>${c.fichaId?'<p class="trv">Veio de uma ficha de player: as mudanças valem só nesta luta.</p>':''}
  <div class="eTopo"><div class="campo"><label>Foto</label><div class="crImg"><span class="crPrev eFoto" id="eFP" ${ret?`style="background-image:url('${esc(ret)}')"`:''}></span><label class="bt">Escolher<input type="file" accept="image/*" id="eF" hidden></label><button type="button" class="bt" id="eFx">Tirar</button></div></div>
   <div class="campos"><div class="campo"><label for="eN">Nome</label><input id="eN" value="${esc(c.nome)}"></div><div class="campo"><label for="eK">Símbolo</label><input id="eK" maxlength="2" value="${esc(c.kanji||'')}" placeholder="忍"></div><div class="campo"><label for="eCor">Cor</label><input id="eCor" type="color" value="${/^#[0-9a-f]{6}$/i.test(c.cor||'')?c.cor:(c.lado==='a'?'#4cc3ff':'#d7263d')}"></div><div class="campo"><label for="eL">Lado</label><select id="eL"><option value="a"${c.lado==='a'?' selected':''}>Aliados</option><option value="i"${c.lado==='i'?' selected':''}>Inimigos</option></select></div></div></div>
  <h3 class="eH">Gerador automático</h3><div class="campos"><div class="campo"><label for="eNv">Nível</label><input id="eNv" type="number" min="1" max="100" value="${nv0}"></div><div class="campo"><label for="eT">Estilo</label><select id="eT">${Object.entries(NPC_TIPO).map(([k,v])=>`<option value="${k}"${k===tipo0?' selected':''}>${v[0]}</option>`).join('')}</select></div></div>
  <div class="eBts"><button type="button" class="bt" id="eGA">Gerar atributos e status</button><button type="button" class="bt" id="eGH">Sugerir habilidades</button><button type="button" class="bt" id="eGI">Sugerir itens</button></div>
  <h3 class="eH">Atributos</h3><div class="eAtr">${ATR.map(x=>`<label><span>${esc(x.n)}</span><input type="number" min="0" data-ea="${x.k}" value="${Math.round(+c.st[x.k]||0)}"></label>`).join('')}</div>
  <div class="eBts"><button type="button" class="bt" id="eRec">↻ Recalcular status pelos atributos</button></div>
  <h3 class="eH">Status finais <small>(edite à vontade)</small></h3><div class="eAtr">${ST_FINAL.map(([k,n])=>`<label><span>${n}</span><input type="number" min="0" data-ef="${k}" value="${Math.round(+c.st[k]||0)}"></label>`).join('')}</div>
  <label class="aChk"><input type="checkbox" id="eC"${c.chefe?' checked':''}> Chefe (turnos intercalados)</label>
  <label class="aChk"><input type="checkbox" id="eEsc"${c.escondido?' checked':''}> Escondido dos players (aparece quando agir ou quando você desmarcar)</label>
  <h3 class="eH">Ajustes do mestre <small>(valem só nesta luta, passam por cima das regras)</small></h3>
  <div class="eAtr">
    <label><span>Dano causado (%)</span><input type="number" step="5" id="ajDano" value="${+c.aj?.dano||0}" title="+50 = causa 50% a mais"></label>
    <label><span>Dano recebido a menos (%)</span><input type="number" step="5" min="0" max="100" id="ajReduz" value="${+c.aj?.reduz||0}"></label>
    <label><span>Bônus no dado de ataque</span><input type="number" min="-20" max="20" id="ajAtk" value="${+c.aj?.atk||0}"></label>
    <label><span>Bônus no dado de defesa</span><input type="number" min="-20" max="20" id="ajDef" value="${+c.aj?.def||0}"></label>
    <label><span>Crítico a partir de</span><input type="number" min="2" max="20" id="ajCrit" value="${+c.aj?.crit||20}"></label>
  </div>
  <div class="campo"><label>Imune a</label><div class="aAlvos" id="ajImune">${[...new Set([...COND.map(k=>k[0]),'Em genjutsu','Marcado','Agarrado','Provocado','Lido'])].map(n=>`<button type="button" class="${c.aj?.imune?.includes(n)?'on':''}" data-im="${esc(n)}" aria-pressed="${!!c.aj?.imune?.includes(n)}">${esc(n)}</button>`).join('')}</div></div>
  <div class="campo"><label>Perks deste lutador</label><div id="ePk">${Object.entries(c.st.perks||{}).filter(([,v])=>+v>0).map(([n,v])=>pkRow(n,v)).join('')}</div><button type="button" class="bt" id="ePkA">+ Perk</button></div>
  <h3 class="eH">Habilidades e jutsus</h3><div id="eHs">${(c.habs||[]).map(hRow).join('')}</div><button type="button" class="bt" id="eHA">+ Habilidade</button>
  <h3 class="eH">Itens</h3><div id="eIs">${(c.itens||[]).map(iRow).join('')}</div><button type="button" class="bt" id="eIA">+ Item</button>
  <div class="campo"><label for="eNo">Notas do mestre</label><textarea id="eNo" style="min-height:70px">${esc(c.notas||'')}</textarea></div>
  <div class="eBts"><button class="bt pri" data-ok>Salvar</button><button class="bt" id="eBest">Salvar no bestiário</button><button class="bt" id="eDup">Duplicar</button><button class="bt" data-fecha>Cancelar</button></div>`);
  m.classList.add('eModal');
  const q=s=>$(s,m),qa=s=>$$(s,m);
  q('#eF').onchange=e=>{const fl=e.target.files[0];if(!fl)return;miniImg(fl,300,u=>{ret=u;q('#eFP').style.backgroundImage=`url('${u}')`})};
  q('#eFx').onclick=()=>{ret='';q('#eFP').style.backgroundImage=''};
  const pAtr=()=>Object.fromEntries(qa('[data-ea]').map(i=>[i.dataset.ea,+i.value||0]));
  const poeFinal=st=>qa('[data-ef]').forEach(i=>{i.value=Math.round(+st[i.dataset.ef]||0)});
  q('#eGA').onclick=()=>{const L=npc(c.nome,Math.max(1,+q('#eNv').value||1),q('#eT').value,c.lado,q('#eC').checked);qa('[data-ea]').forEach(i=>{i.value=Math.round(+L.st[i.dataset.ea]||0)});poeFinal(L.st);toast('Gerado. Pode editar.')};
  q('#eRec').onclick=()=>{poeFinal(derivaAtr(pAtr(),Math.max(1,+q('#eNv').value||1),c.st.cls));toast('Status recalculados')};
  const add=(box,fn,o)=>{const d=document.createElement('div');d.innerHTML=fn(o);box.append(d.firstElementChild)};
  q('#ePkA').onclick=()=>add(q('#ePk'),()=>pkRow(PK[0][1],1),{});
  qa('[data-im]').forEach(b=>b.onclick=()=>{const on=!b.classList.contains('on');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  q('#eHA').onclick=()=>add(q('#eHs'),hRow,{tipo:'jutsu'});q('#eIA').onclick=()=>add(q('#eIs'),iRow,{});
  q('#eGH').onclick=()=>{const hs=sugereHabs(q('#eT').value,Math.max(1,+q('#eNv').value||1));if(!hs.length)return toast('Nada sugerido para esse nível.');hs.forEach(h=>add(q('#eHs'),hRow,{n:h.n,tipo:h.tipo,r:h.rank,elem:h.elem,ign:h.ignora,e:h.txt}));toast(hs.length+' habilidade(s) sugerida(s)')};
  q('#eGI').onclick=()=>{const L=NPC_ITENS.slice(0,3);L.forEach(([n,nota,u])=>add(q('#eIs'),iRow,{n,nota,usos:u}))};
  m.addEventListener('click',e=>{const r=e.target.closest('[data-rm]');if(r)r.closest('.eRow').remove()});
  const ler=()=>({
    habs:qa('[data-h]').map(r=>({n:$('.n',r).value.trim(),tipo:$('.t',r).value,r:$('.r',r).value,elem:$('.el',r).value,ign:+$('.ig',r).value||0,custo:+$('.cu',r).value||0,e:$('.e',r).value.trim()})).filter(h=>h.n),
    itens:qa('[data-i]').map(r=>{const u=$('.u',r).value;return {id:r.dataset.id||'it'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:$('.n',r).value.trim(),nota:$('.e',r).value.trim(),usos:u===''?'':Math.max(0,+u)}}).filter(i=>i.n)});
  const aplica=(alvo)=>{
    const {habs,itens}=ler(),antV=alvo.st.vidaMax,antC=alvo.st.ckMax;
    alvo.nome=q('#eN').value.trim()||alvo.nome;alvo.kanji=q('#eK').value.trim();alvo.cor=q('#eCor').value;alvo.lado=q('#eL').value;alvo.ret=ret;alvo.chefe=q('#eC').checked;{const e=q('#eEsc');if(e){if(e.checked)alvo.escondido=true;else if(alvo.escondido){delete alvo.escondido;MOTOR.log(AR,`眼 ${alvo.nome} aparece!`)}}}alvo.nv=Math.max(1,+q('#eNv').value||1);
    alvo.meta={tipo:q('#eT').value};alvo.habs=habs;alvo.itens=itens;alvo.notas=q('#eNo').value;
    const a=pAtr();for(const k in a)alvo.st[k]=a[k];
    qa('[data-ef]').forEach(i=>{alvo.st[i.dataset.ef]=Math.max(i.dataset.ef==='acoes'?1:0,Math.round(+i.value||0))});
    const num=(id,min,max,pad=0)=>{const v=Math.round(+q(id).value);return Number.isFinite(v)?Math.max(min,Math.min(max,v)):pad};
    alvo.aj={dano:num('#ajDano',-90,500),reduz:num('#ajReduz',0,100),atk:num('#ajAtk',-20,20),def:num('#ajDef',-20,20),crit:num('#ajCrit',2,20,20),imune:qa('[data-im].on').map(b=>b.dataset.im)};
    if(alvo.aj.crit===20)delete alvo.aj.crit;
    alvo.st.perks={};qa('[data-pk]').forEach(r=>{alvo.st.perks[$('.pn',r).value]=+$('.pv',r).value});alvo.st.passo=+alvo.st.perks['Passo Fantasma']||0;
    alvo.vida=alvo.vida>=antV?alvo.st.vidaMax:Math.min(alvo.vida,alvo.st.vidaMax);alvo.ck=alvo.ck>=antC?alvo.st.ckMax:Math.min(alvo.ck,alvo.st.ckMax);
  };
  q('[data-ok]').onclick=()=>{const atual=MOTOR.achar(AR,c.id);if(!atual){m.remove();return toast('Esse lutador saiu da luta.')}c=atual;snapshot();aplica(c);MOTOR.log(AR,`✎ Mestre editou a ficha de ${c.nome}.`);salvaAR();m.remove();rArena()};
  q('#eDup').onclick=()=>{c=MOTOR.achar(AR,c.id)||c;snapshot();const d=JSON.parse(JSON.stringify(c));d.id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);d.cond=[];d.efeitos=[];d.recargas={};d.escudo={v:0,t:0};d.seq=0;d.caido=false;delete d.queda;delete d.vidaPerdidaInimigos;d.ferida=0;d.fichaId=null;d.dono=null;aplica(d);d.nome=d.nome+' 2';d.vida=d.st.vidaMax;d.ck=d.st.ckMax;AR.comb.push(d);MOTOR.log(AR,`＋ ${d.nome} entrou na luta (cópia).`);salvaAR();m.remove();rArena()};
  q('#eBest').onclick=()=>{const d=JSON.parse(JSON.stringify(c));aplica(d);d.id=undefined;d.cond=[];d.escudo={v:0,t:0};d.seq=0;d.caido=false;delete d.queda;delete d.vidaPerdidaInimigos;d.ferida=0;d.fichaId=null;d.dono=null;d.vida=d.st.vidaMax;d.ck=d.st.ckMax;
    cfg.bestiario=(cfg.bestiario||[]).filter(y=>y.nome!==d.nome);cfg.bestiario.push({id:'b'+Date.now().toString(36),nome:d.nome,nv:d.nv,tipo:d.meta.tipo,chefe:d.chefe,qtd:1,vida:0,full:d});salvaCfg();toast(d.nome+' salvo no bestiário (com foto, status, habilidades e itens)')};
}
/* ---------- parceiros: ficha própria e invocação na arena ---------- */
const PARC_T={invocacao:['Invocação','5 pontos por nível + 30, fórmulas normais'],companheiro:['Companheiro','5 pontos por nível + 30, fórmulas normais'],ninken:['Ninken','1 ponto por nível · vida 600 + 25 × nível'],marionete:['Marionete','vida 1.200 + 60 × Mente do dono · dano 25 × Mente do dono']};
function parcStats(f,p){
  const a=Object.fromEntries(ATR.map(x=>[x.k,+(p.at?.[x.k]||0)])),nv=+p.nv||1,dono=attrs(f);
  if(p.tipo==='marionete'){const m=dono.men,q=typeof marioneteAjuste==='function'?marioneteAjuste(p.equipamento):{vida:0};return {...a,equipamento:p.equipamento&&typeof equipNaLuta==='function'?equipNaLuta(p.equipamento):p.equipamento,genA:0,soco:25*m,arma:25*m,jut:0,gen:0,cura:0,res:q.resCheia?dono.con:Math.round(dono.con/2),acoes:+f.nivel>=SEQ.jounin?2:1,cls:'kug',assin:0,passo:0,vidaMax:1200+60*m+q.vida,ckMax:0}}
  if(p.tipo==='ninken')return {...a,genA:a.gen,soco:10*a.tai,arma:10*a.agi,jut:18*a.nin,gen:12*a.gen,cura:0,res:a.con,acoes:Math.min(4,1+Math.floor(a.agi/SEQ.agi)),cls:'tai',assin:0,passo:0,vidaMax:600+25*nv,ckMax:500+100*a.cha};
  return {...a,genA:a.gen,soco:10*a.tai,arma:10*a.agi,jut:18*a.nin,gen:12*a.gen,cura:15*a.nin,res:a.con,acoes:Math.min(4,1+Math.floor(a.agi/SEQ.agi)),cls:p.cls||'tai',assin:0,passo:0,vidaMax:2000+50*(nv+a.con),ckMax:500+100*a.cha};
}
const parcPts=p=>p.tipo==='marionete'?0:p.tipo==='ninken'?(+p.nv||1):5*(+p.nv||1)+30;
EXTRA_ABA.parc={html(f){
  const L=parceirosDaFicha(f);
  return `<div class="bloco"><h2>Parceiros</h2><p class="trv">Invocações, companheiros, ninken e marionetes. Cada um tem ficha própria e pode ser chamado na arena pelo mestre.</p><button class="bt pri" id="pcNovo">+ Parceiro</button></div>
  <div class="pcGrade">${L.map(p=>{const s=parcStats(f,p),T=PARC_T[p.tipo]||PARC_T.companheiro;return `<article class="pcCarta"><header>${p.ret?`<img src="${esc(p.ret)}" alt="">`:`<i>${p.tipo==='marionete'?'傀':p.tipo==='ninken'?'犬':p.tipo==='invocacao'?'召':'友'}</i>`}<div><small>${T[0]}${p.tipo==='marionete'?'':' · nível '+(p.nv||1)}</small><b>${esc(p.nome)}</b></div></header>
    <div class="pcNum"><div><small>Vida</small><b>${fmt(s.vidaMax)}</b></div><div><small>Chakra</small><b>${fmt(s.ckMax)}</b></div><div><small>Golpe</small><b>${fmt(Math.max(s.soco,s.arma))}</b></div><div><small>Jutsu</small><b>${fmt(s.jut)}</b></div></div>
    ${p.notas?`<p>${esc(p.notas)}</p>`:''}${p.equipamento?`<p><b>Assinatura · ${esc(propriedadesEquipamento[p.equipamento.propriedade][0])}</b></p>`:
    `<button class="bt mini" data-pce="${esc(p.id)}">Editar</button>`}</article>`}).join('')||''}</div>
  ${f.parc?`<div class="bloco"><h2>Anotações antigas</h2><p style="white-space:pre-wrap">${esc(f.parc)}</p></div>`:''}`},
 bind(f,re){$('#pcNovo').onclick=()=>editaParc(f,null,re);$$('[data-pce]').forEach(b=>b.onclick=()=>editaParc(f,f.parceiros.find(p=>p.id===b.dataset.pce),re))}};
function editaParc(f,p,re){
  const n=p?JSON.parse(JSON.stringify(p)):{id:'pc'+Date.now().toString(36),nome:'',tipo:f.cls==='kug'?'marionete':'invocacao',nv:Math.max(1,Math.round(f.nivel/2)),at:{},ret:'',notas:'',cls:'tai'};let ret=n.ret;
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">${p?'EDITAR':'NOVO'} PARCEIRO</h2><div class="campos"><div class="campo"><label for="qN">Nome</label><input id="qN" value="${esc(n.nome)}"></div><div class="campo"><label for="qT">Tipo</label><select id="qT">${Object.entries(PARC_T).map(([k,v])=>`<option value="${k}"${k===n.tipo?' selected':''}>${v[0]}</option>`).join('')}</select></div><div class="campo"><label for="qV">Nível</label><input id="qV" type="number" min="1" max="100" value="${n.nv}"></div><div class="campo"><label for="qC">Luta como</label><select id="qC">${CLS.map(c=>`<option value="${c.id}"${c.id===n.cls?' selected':''}>${c.n}</option>`).join('')}</select></div></div>
  <div class="campo qMolde"><label for="qM">Molde de bicho <small>(distribui os pontos sozinho)</small></label><div style="display:flex;gap:8px;flex-wrap:wrap"><select id="qM"><option value="">Escolher…</option>${MOLDES_INVOCACAO.map(x=>`<option value="${x.id}"${x.id===n.molde?' selected':''}>${esc(x.nome)}</option>`).join('')}</select><button class="bt" id="qMD" type="button">Distribuir</button></div></div>
  <p class="trv" id="qRegra"></p><div class="pcAt">${ATR.map(x=>`<label><span>${x.n}</span><input type="number" min="0" data-qa="${x.k}" value="${n.at[x.k]||0}"></label>`).join('')}</div><p class="trv" id="qSoma"></p>
  ${campoImg2('qI',ret)}<div class="campo"><label for="qX">Notas (técnicas, contrato, personalidade)</label><textarea id="qX">${esc(n.notas)}</textarea></div>
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" data-ok>Salvar</button>${p?'<button class="bt red" id="qDel">Apagar</button>':''}<button class="bt" data-fecha>Cancelar</button></div>`);
  const conta=()=>{const t=$('#qT',m).value,nv=+$('#qV',m).value||1,tot=parcPts({tipo:t,nv}),u=$$('[data-qa]',m).reduce((s,i)=>s+(+i.value||0),0);$('#qRegra',m).textContent=PARC_T[t][1];$('#qSoma',m).textContent=t==='marionete'?'A marionete usa a Mente do dono, sem pontos próprios.':`${u} de ${tot} pontos usados${u>tot?' (passou do limite)':''}.`;$$('[data-qa]',m).forEach(i=>i.disabled=t==='marionete')};
  conta();m.addEventListener('input',conta);$('#qT',m).onchange=conta;
  $('#qMD',m).onclick=()=>{const id=$('#qM',m).value;if(!id)return toast('Escolha um bicho.');const t=$('#qT',m).value;if(t==='marionete')return toast('Marionete usa a Mente do dono.');
    const M=MOLDES_INVOCACAO.find(x=>x.id===id),nv=+$('#qV',m).value||1,at=crReparte(parcPts({tipo:t,nv}),M.pesos);
    $$('[data-qa]',m).forEach(i=>i.value=at[i.dataset.qa]||0);if(!$('#qN',m).value.trim())$('#qN',m).value=M.nome;if(!$('#qX',m).value.trim())$('#qX',m).value=M.notas;const c=$('#qC',m);if(c&&[...c.options].some(o=>o.value===M.cls))c.value=M.cls;n.molde=id;conta()};
  $('#qI',m).onchange=e=>{const fl=e.target.files[0];if(!fl)return;miniImg(fl,400,u=>{ret=u;$('#qIP',m).style.backgroundImage=`url('${u}')`})};
  $('[data-ok]',m).onclick=()=>{n.nome=$('#qN',m).value.trim()||'Parceiro';n.tipo=$('#qT',m).value;n.nv=Math.max(1,+$('#qV',m).value||1);n.cls=$('#qC',m).value;n.notas=$('#qX',m).value;n.ret=ret;n.at={};$$('[data-qa]',m).forEach(i=>{const v=Math.max(0,+i.value||0);if(v)n.at[i.dataset.qa]=v});
    f.parceiros=f.parceiros||[];const i=f.parceiros.findIndex(x=>x.id===n.id);if(i>=0)f.parceiros[i]=n;else f.parceiros.push(n);salvar();m.remove();re()};
  const d=$('#qDel',m);if(d)d.onclick=()=>{f.parceiros=f.parceiros.filter(x=>x.id!==n.id);salvar();m.remove();re()};
}
function campoImg2(id,atual){return `<div class="campo"><label>Imagem</label><div class="crImg"><span class="crPrev" id="${id}P" ${atual?`style="background-image:url('${esc(atual)}')"`:''}></span><label class="bt">Escolher<input type="file" accept="image/*" id="${id}" hidden></label></div></div>`}
function lutadorDeParceiro(f,p,dono){const L=MOTOR.lutador({id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),nome:p.nome,lado:dono.lado,fichaId:null,nv:p.nv||1,st:parcStats(f,p),ret:p.ret,kanji:p.tipo==='marionete'?'傀':p.tipo==='ninken'?'犬':'召',cor:dono.cor,dono:dono.dono,mestreDe:dono.id,parceiro:p.tipo});const its=itensDaMarionete(L.st.equipamento);if(its.length)L.itens=its;return L}
/* a marionete cresce junto com a Mente e o nível do dono, inclusive no meio da luta */
function atualizaMarionete(c){
  const d=MOTOR.achar(AR,c.mestreDe),f=d?.fichaId&&fichas.find(x=>x.id===d.fichaId);if(!f)return;
  /* a peça da ficha é a que vale: renomeou, trocou peça ou melhorou, a luta acompanha */
  const eq=c.st.equipamento&&validaEquipamento(f,f.equipamento);
  if(eq?.tipo==='marionete'&&(!c.st.equipamento.eq||c.st.equipamento.eq===eq.eq)){if(c.nome===c.st.equipamento.nome)c.nome=eq.nome;c.st.equipamento=equipNaLuta(eq);
    const tem=new Map((c.itens||[]).map(i=>[i.id,i])),its=itensDaMarionete(eq).map(i=>tem.get(i.id)||i);if(its.length)c.itens=its;else delete c.itens}
  const n=parcStats(f,{tipo:'marionete',equipamento:c.st.equipamento,at:{}}),b=c.baseMar;
  for(const k of ['soco','arma','res','acoes','vidaMax']){if(b&&c.st[k]===b[k]&&n[k]!==b[k]){if(k==='vidaMax'&&c.vida>=c.st.vidaMax)c.vida=n[k];c.st[k]=n[k]}}
  c.vida=Math.min(c.vida,c.st.vidaMax);c.baseMar={soco:n.soco,arma:n.arma,res:n.res,acoes:n.acoes,vidaMax:n.vidaMax};
}
