/* ===== APARÊNCIA: retrato por contexto, formas e troca na luta (a regra mora em aparencia-regras.js) =====
   abreAparencia(o)  editor de imagens de uma ficha (dono ou mestre) ou de um item do Cofre (mestre)
   abreForma(c)      o mestre escolhe a forma de um lutador na arena
   aparTudo()        acerta a imagem de todo mundo da luta; roda antes de cada gravação */
const AP_CTX=[['base','Principal','Vale onde não houver outra'],['arena','Arena','Peça, retrato e barra da luta'],['dialogo','Diálogo','Falas dos NPCs'],['ficha','Ficha','Cabeçalho da ficha'],['menu','Menu','Galeria, mural e listas'],['jornal','Jornal','Foto de matéria']];
const apEhFicha=o=>fichas.includes(o);
/* forma secreta: na ficha de player fica em aparSeg; de NPC fica no Cofre, por id do banco */
const apFormasCofre=()=>ARQ&&ARQ.formas&&typeof ARQ.formas==='object'&&!Array.isArray(ARQ.formas)?ARQ.formas:{};
const apNoCofre=o=>!apEhFicha(o)||Object.hasOwn(apFormasCofre(),aparId(o));
function aparSecretas(o){
  if(!ehMestre()||!o)return {};
  const id=aparId(o),F=apFormasCofre();
  return {...(Object.hasOwn(F,id)?limpaApar({modos:F[id].modos})?.modos:{}),...(o.aparSeg?.modos||{})};
}
const aparModos=o=>({...(o?.apar||o?.ficha?.apar||{}).modos,...aparSecretas(o)});
function retratoDe(f,ctx='base',modo){return aparImg(f,ctx,modo,modo&&aparModos(f))||retratoPadrao(f)}
/* zoom e posição foram ajustados na foto principal: em outra imagem não valem */
const retEnq=(f,ctx)=>!!f.ret&&aparImg(f,ctx)===f.ret;

/* ---------- acha alguém por referência ("f:id", "c:id") ou pelo nome da fala ---------- */
function aparAcha(q){
  const s=String(q||'');
  if(/^f:/.test(s))return fichas.find(f=>f.id===s.slice(2))||null;
  if(/^c:/.test(s))return ARQ.itens.find(x=>x.id===s.slice(2))||null;
  const k=semAcento(s).trim();if(!k)return null;
  const L=[...fichas,...ARQ.itens.filter(x=>['ind','ini'].includes(x.pasta)),...Object.values(BANCO_FICHAS)],n=x=>semAcento(x.nome||'').trim();
  return L.find(x=>n(x)===k&&aparImg(x,'dialogo'))||L.find(x=>n(x).split(' ')[0]===k&&aparImg(x,'dialogo'))||null;
}
function aparRosto(q){const u=aparImg(aparAcha(q),'dialogo');return u?`<img class="apRosto" src="${esc(u)}" alt="" loading="lazy">`:''}
function aparNoJornal(){
  const L=[...fichas.filter(f=>!f.teste).map(f=>['f:'+f.id,f]),...ARQ.itens.filter(x=>x.pasta==='ind').map(x=>['c:'+x.id,x])].filter(([,o])=>aparImg(o,'jornal'));
  return L.length?`<div class="campo"><label for="jmR">Ou a foto de alguém</label><select id="jmR"><option value="">Escolha</option>${L.map(([k,o])=>`<option value="${esc(k)}">${esc(o.nome)}</option>`).join('')}</select></div>`:'';
}

/* ---------- arena: de onde vem a aparência de cada lutador ---------- */
function aparFonte(c){
  if(c.mestreDe)return null;
  let o=null;
  if(c.fichaId){o=fichas.find(f=>f.id===c.fichaId);if(!o)return null}
  else{
    if(!editaCofre())return null; /* o Cofre ainda está chegando: vale a memória da luta */
    o=c.cofreId&&ARQ.itens.find(x=>x.id===c.cofreId)||c.fichaNpc||(c.bancoId?{bancoId:c.bancoId,ret:bancoFoto(c.bancoId)}:null);if(!o)return null;
  }
  const modos=aparModos(o);
  return {base:aparImg(o,'base',''),arena:aparImg(o,'arena'),modos,tem:Object.keys(modos).length>0};
}
function aparTudo(){
  if(!AR||!ehMestre()||NUVEM.mascarada)return false; /* só o aparelho do mestre decide; o player recebe pronto */
  let mudou=false;
  for(const c of AR.comb){if(!aparAcerta(c,aparFonte(c)))continue;mudou=true;if(c.apar?.ativo)apConfere(c.ret)}
  return mudou;
}
/* antes de mandar a forma nova, confere se a arte abre. Se não abrir, a luta volta pra aparência anterior em todo aparelho */
const AP_VISTAS=new Set();
function apConfere(u){
  if(!u||/^data:/.test(u)||AP_VISTAS.has(u))return;AP_VISTAS.add(u);
  const im=new Image();im.onerror=()=>{AP_VISTAS.delete(u);apQuebrou(u)};im.src=u;
}
function apQuebrou(u){
  if(!u||APAR_RUIM.has(u)||navigator.onLine===false)return;
  APAR_RUIM.add(u);if(!AR)return;
  if(aparTudo()){toast('A arte dessa forma não abriu. Voltei pra aparência anterior.');salvaAR()}
  if(atual==='arena')rArena();
}
window.addEventListener('online',()=>APAR_RUIM.clear());
document.addEventListener('error',e=>{
  const t=e.target,u=t?.getAttribute&&/^(img|image)$/i.test(t.tagName)&&(t.getAttribute('src')||t.getAttribute('href'));
  if(!u)return;if(AR?.comb.some(c=>c.ret===u))apQuebrou(u);
  if(t.closest('.apQ'))t.outerHTML='<i title="A imagem não abriu">無</i>'},true);
/* imagem que este aparelho mostra: a que veio da luta ou, se ela não abre aqui, a última que abriu */
const AP_ANT=new Map();
function aparViva(c){
  const a=AP_ANT.get(c.id)||{at:'',ant:''};
  if(a.at!==(c.ret||'')){a.ant=aparBoa(a.at)||a.ant;a.at=c.ret||'';AP_ANT.set(c.id,a)}
  return aparBoa(c.ret)||(c.ret?aparBoa(a.ant):'');
}
{const _s=NUVEM.salva;NUVEM.salva=function(){aparTudo();return _s.apply(this,arguments)}}
/* mudou a ficha ou o Cofre com a luta aberta: acerta no próximo desenho e grava uma vez */
let apGrava=0;
{const _r=rArena;rArena=function(){if(aparTudo()&&!apGrava)apGrava=setTimeout(()=>{apGrava=0;if(AR)salvaAR()},300);return _r.apply(this,arguments)}}

/* selo da forma escolhida, botão do mestre e o clarão curto da troca */
{const _e=a7Estados;a7Estados=function(c){const L=_e.apply(this,arguments);return c.forma?.n?[['変',c.forma.n,c.forma.t||'','Mudou de forma'],...L]:L}}
{const _b=a7Botoes;a7Botoes=function(c){
  const h=_b.apply(this,arguments);if(!ehMestre()||c.mestreDe||!Object.keys(aparFonte(c)?.modos||c.apar?.modos||{}).length)return h;
  return h.replace('<span class="a7Mais"></span>',`<button type="button" class="bt mini" data-a7="forma" data-apforma="${esc(c.id)}"><i aria-hidden="true">変</i><small aria-hidden="true">Forma</small><span>Trocar forma</span></button><span class="a7Mais"></span>`)}}
const AP_CLARAO=new Map();
{const _r=a7Rastro;a7Rastro=function(E,c){
  _r.apply(this,arguments);if(!c)return;const k=E+c.id,u=aparViva(c),a=AP_CLARAO.get(k);AP_CLARAO.set(k,u);
  if(a!==undefined&&a!==u&&a7Anima())$(E+' .a7Ret')?.animate([{filter:'brightness(3) saturate(0)'},{filter:'none'}],{duration:320,easing:'ease-out'})}}
document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-apforma]');if(b)return abreForma(b.dataset.apforma);
  const r=e.target.closest?.('[data-apnr]')?.dataset.apnr;if(r)return abreAparencia(/^f:/.test(r)?fichas.find(f=>f.id===r.slice(2)):ARQ.itens.find(x=>x.id===r.slice(2)));
  if(e.target.closest?.('[data-apar="ficha"]')){const f=fichas.find(x=>x.id===fAtual);if(f)abreAparencia(f)}});

function abreForma(id){
  if(!ehMestre()||!AR)return;const luta=AR.id,c=MOTOR.achar(AR,id);if(!c)return;
  const F=aparFonte(c),M=Object.entries(F?.modos||c.apar?.modos||{}),normal=c.apar?.ativo?c.apar.base:c.ret,at=c.forma?.id||'';
  const carta=(k,n,u,s)=>`<button type="button" class="apCarta${at===k?' on':''}" data-apf="${esc(k)}" aria-pressed="${at===k}"${k&&k!=='normal'&&!u?' disabled':''}><span class="apQ">${u?`<img src="${esc(u)}" alt="">`:`<i aria-hidden="true">${esc(c.kanji||'忍')}</i>`}</span><b>${esc(n)}</b><small>${esc(s)}</small></button>`;
  const m=modal(`<div class="apCx"><h2>Forma de ${esc(c.nome)}</h2><p>A troca aparece na peça, no retrato e na barra de todo mundo. O nome da forma vai junto.</p>
    <div class="campo apDura"><label for="apT">Quanto dura</label><select id="apT"><option value="0">Até eu tirar</option>${[1,2,3,4,5,6,8,10].map(n=>`<option value="${n}"${c.forma?.t===n?' selected':''}>${n} turno${n>1?'s':''} dele</option>`).join('')}</select></div>
    <div class="apCartas">${carta('','Automática',c.forma?normal:c.ret,'Segue o olho, o estágio e a marca')}${carta('normal','Rosto normal',normal,'Mesmo com poder ligado')}${M.map(([k,x])=>carta(k,x.n||'Sem nome',aparBoa(x.arena)||aparBoa(x.img),apQuando(x.quando))).join('')}</div>
    <div class="apBts"><button type="button" class="bt" data-fecha>Fechar</button></div></div>`);
  m.classList.add('apM');
  m.addEventListener('click',e=>{
    const b=e.target.closest('[data-apf]');if(!b)return;const alvo=AR?.id===luta?MOTOR.achar(AR,id):null;if(!alvo){m.remove();return toast('Esse lutador saiu da luta.')}
    const k=b.dataset.apf,x=M.find(([q])=>q===k)?.[1],t=+$('#apT',m).value||0;snapshot();
    const tinha=alvo.forma;if(k)alvo.forma={id:k,n:x?x.n||'':'',t};else delete alvo.forma;
    if(x)MOTOR.log(AR,`変 ${alvo.nome} muda de forma${x.n?': '+x.n:''}.`);else if(tinha&&tinha.id!=='normal')MOTOR.log(AR,`変 ${alvo.nome} volta à aparência de antes.`);
    salvaAR();m.remove();rArena()});
}

/* ---------- editor ---------- */
/* ficha rápida do NPC: só dá pra editar o que está guardado (mural ou Cofre), não o modelo do banco */
const apNrDono=o=>/^f:/.test(o.ref)?fichas.some(f=>'f:'+f.id===o.ref):/^x:/.test(o.ref)&&ARQ.itens.some(x=>'x:'+x.id===o.ref);
const AP_EST_N={alem:'Além do Limite',bijuu:'Modo bijū'};
function apQuando(q){
  if(!q)return 'Só quando o mestre escolher';if(q==='marca')return 'Marca especial, segunda etapa';if(q==='olho')return 'Qualquer dōjutsu ligado';
  const [a,...r]=q.split(':'),b=r.join(':');if(AP_EST_N[a])return AP_EST_N[a]+(b?', estágio '+b:', qualquer estágio');
  if(a==='olho'){const d=typeof djPorId==='function'&&djPorId(b);return (d?.n||b).split(' →')[0]+' ligado'}
  return b?b+' ativo':q;
}
function apQuandos(o,atual){
  const f=apEhFicha(o)?o:o.ficha||null,L=[''],M=ehMestre();
  if(f){
    for(const {d} of olhosDaFicha(f))L.push('olho:'+d.id);
    for(const x of modosDaLinhagem(f))L.push('modo:'+x.n);
    for(const j of f.jutsus||[]){const t=JT_TATICOS[j.n];if(t?.soProprio&&t.efeito)L.push('efeito:'+j.n)}
    if(bijuuDe(f))L.push('bijuu',...APAR_EST.map(e=>'bijuu:'+e));
  }
  if(M)L.push('olho');L.push('alem',...APAR_EST.map(e=>'alem:'+e));if(M)L.push('marca');
  if(atual&&!L.includes(atual))L.push(atual);
  return [...new Set(L)];
}
function aparGrava(o){
  if(apEhFicha(o)){o.em=Date.now();salvar();if(atual==='ficha'&&fAtual===o.id)rFicha()}
  else{salvaArq7(o);if(atual==='cronica')rCronica()}
  if(ehMestre()&&AR&&aparTudo())salvaAR();
}
function abreAparencia(o){
  if(!o)return;const ficha=apEhFicha(o),M=ehMestre();
  if(ficha?!podeEditarFicha(o):!editaCofre())return toast('Só o dono da ficha ou o mestre troca estas imagens.');
  let sel='base',indo='';
  const A=()=>o.apar||(o.apar=o.ficha?.apar?JSON.parse(JSON.stringify(o.ficha.apar)):{});
  const limpa=()=>{const a=limpaApar(o.apar);if(a)o.apar=a;else delete o.apar;if(o.ficha)delete o.ficha.apar};
  const secretas=()=>aparSecretas(o),ehSeg=id=>Object.hasOwn(secretas(),id);
  const poeSeg=(id,x)=>{ /* x null tira */
    if(apNoCofre(o)){const k=aparId(o),F=ARQ.formas={...apFormasCofre()},v={...(F[k]?.modos||{})};if(x)v[id]=x;else delete v[id];if(Object.keys(v).length)F[k]={modos:v};else delete F[k];salvaArco(true);if(x&&o.aparSeg?.modos)delete o.aparSeg.modos[id]}
    if(!apNoCofre(o)||!x&&o.aparSeg?.modos?.[id]){const v={...(o.aparSeg?.modos||{})};if(x)v[id]=x;else delete v[id];if(Object.keys(v).length)o.aparSeg={modos:v};else delete o.aparSeg}
  };
  const poeModo=(id,x,seg)=>{if(seg){poeSeg(id,x);if(o.apar?.modos)delete o.apar.modos[id]}else{const a=A();a.modos={...(a.modos||{})};if(x)a.modos[id]=x;else delete a.modos[id];if(M&&ehSeg(id))poeSeg(id,null)}if(o.apar?.usa&&!o.apar.modos?.[o.apar.usa])delete o.apar.usa;limpa()};
  const m=modal('<div class="apCx"></div>');m.classList.add('apM');const B=$('.apCx',m);
  const foto=(u,cls='')=>`<span class="apQ ${cls}">${u?`<img src="${esc(u)}" alt="">`:`<i aria-hidden="true">${esc(o.kanji||(o.est||o.ficha?.est)?.kanji||'忍')}</i>`}</span>`;
  const envia=(id,rot,tem)=>`<label class="bt${tem?'':' pri'}">${tem?'Trocar ':'Pôr '}${rot}<input type="file" accept="image/*" data-apimg="${id}"></label>`;
  function desenha(foco){
    const modos=aparModos(o),a=o.apar||{};if(!AP_CTX.some(x=>x[0]===sel)&&!modos[sel])sel='base';
    const x=modos[sel],ctx=AP_CTX.find(q=>q[0]===sel),seg=x&&ehSeg(sel),propria=ctx&&(sel==='base'?!!(a.base||o.ret||o.img):!!a[sel]),u=x?aparBoa(x.img)||aparBoa(x.arena):aparImg(o,sel,'');
    B.innerHTML=`<h2>Imagens de ${esc(o.nome||'Ninja')}</h2>
    <div class="apDois"><section class="apVe" aria-live="polite">${foto(u,'grande')}
      ${x?`<div class="campo"><label for="apN">Nome da forma</label><input id="apN" maxlength="40" value="${esc(x.n)}" placeholder="Ex.: Sharingan"></div>
        <div class="campo"><label for="apQd">Aparece na luta com</label><select id="apQd">${apQuandos(o,x.quando).map(q=>`<option value="${esc(q)}"${q===(x.quando||'')?' selected':''}>${esc(apQuando(q))}</option>`).join('')}</select></div>
        <div class="apBts">${envia('img','retrato',x.img)}${envia('arena','pose de luta',x.arena)}</div>
        ${x.arena?`<div class="apPose">${foto(aparBoa(x.arena))}<span>Pose de luta<button type="button" class="linkBt" data-ap="tiraPose">Tirar</button></span></div>`:''}
        ${M?`<label class="aChk"><input type="checkbox" data-ap="seg"${seg?' checked':''}> Só o mestre sabe desta forma</label><p class="apNota">${seg?'O player não recebe nome nem imagem até ela ligar na luta.':'O dono da ficha e a mesa já podem ver esta forma.'}</p>`:''}
        <div class="apBts"><button type="button" class="bt${a.usa===sel?' on':''}" data-ap="usa" aria-pressed="${a.usa===sel}"${seg||!u?' disabled':''}>${a.usa===sel?'Voltar ao normal':'Usar como aparência atual'}</button><button type="button" class="bt red" data-ap="apaga">Apagar forma</button></div>`
      :`<h3>${ctx[1]}</h3><p class="apNota">${propria?ctx[2]+'.':sel==='base'?(u?'Arte que veio com o banco. Pôr outra troca em tudo.':'Sem foto ainda.'):u&&aparBanco(o)?.[sel]===u?'Arte que veio com o banco.':'Usando a principal.'}</p>
        <div class="apBts">${envia(sel,'imagem',propria)}${propria&&sel!=='base'?'<button type="button" class="bt" data-ap="tira">Voltar à principal</button>':''}</div>`}
      ${indo?`<p class="apNota" role="status">${esc(indo)}</p>`:''}</section>
    <section class="apLista"><h3>Por lugar</h3><div class="apCartas lugares">${AP_CTX.map(([k,n])=>`<button type="button" class="apCarta${sel===k?' on':''}" data-apsel="${k}" aria-pressed="${sel===k}">${foto(aparImg(o,k,''),k!=='base'&&!a[k]?'fraca':'')}<b>${n}</b></button>`).join('')}</div>
      <h3>Formas</h3><div class="apCartas">${Object.entries(modos).map(([k,q])=>`<button type="button" class="apCarta${sel===k?' on':''}" data-apsel="${esc(k)}" aria-pressed="${sel===k}">${foto(aparBoa(q.img)||aparBoa(q.arena))}<b>${esc(q.n||'Sem nome')}</b><small>${ehSeg(k)?'Secreta':a.usa===k?'Em uso':'Liberada'}</small></button>`).join('')}
      ${Object.keys(modos).length<24?'<button type="button" class="apCarta nova" data-ap="nova"><span class="apQ"><i aria-hidden="true">＋</i></span><b>Nova forma</b></button>':''}</div></section></div>
    <div class="apBts"><button type="button" class="bt" data-fecha>Fechar</button></div>`;
    if(foco)$(foco,B)?.focus({preventScroll:true});
  }
  const muda=(chave,v)=>{const x={...aparModos(o)[sel]};if(v)x[chave]=v;else delete x[chave];poeModo(sel,x,ehSeg(sel));aparGrava(o)};
  B.addEventListener('click',e=>{
    const s=e.target.closest('[data-apsel]')?.dataset.apsel;if(s){sel=s;return desenha(`[data-apsel="${CSS.escape(s)}"]`)}
    const k=e.target.closest('button[data-ap]')?.dataset.ap;if(!k)return;
    if(k==='nova'){sel='f'+Date.now().toString(36);poeModo(sel,{n:'',quando:''},M);aparGrava(o);return desenha('#apN')}
    if(k==='tira'){delete A()[sel];limpa();aparGrava(o);return desenha()}
    if(k==='tiraPose'){muda('arena','');return desenha()}
    if(k==='usa'){const a=A();if(a.usa===sel)delete a.usa;else a.usa=sel;limpa();aparGrava(o);return desenha('[data-ap="usa"]')}
    if(k==='apaga'){const id=sel,velho={...aparModos(o)[id]},eraSeg=ehSeg(id);poeModo(id,null,eraSeg);sel='base';aparGrava(o);desenha();
      desfaz7('Forma apagada',()=>{poeModo(id,velho,eraSeg);aparGrava(o);if(B.isConnected)desenha()})}
  });
  B.addEventListener('change',async e=>{
    const t=e.target;
    if(t.id==='apN'){muda('n',t.value.trim());return desenha()}
    if(t.id==='apQd'){muda('quando',t.value);return desenha('#apQd')}
    if(t.dataset.ap==='seg'){const x={...aparModos(o)[sel]};poeModo(sel,x,t.checked);aparGrava(o);return desenha('[data-ap="seg"]')}
    const c=t.dataset.apimg,fl=c&&t.files[0];if(!fl)return;const alvo=sel;
    if(c==='base'&&ficha)return lerRetrato(fl,u=>{o.ret=u;if(o.apar)delete o.apar.base;limpa();aparGrava(o);desenha()});
    indo='Guardando a imagem…';desenha();
    let u='';try{u=await guardaImg(fl,960)}catch(x){toast(x.message)}
    indo='';if(u){
      if(AP_CTX.some(q=>q[0]===alvo)){if(c==='base'){o.img=u;if(o.apar)delete o.apar.base}else A()[c]=u;limpa()}
      else{const x=aparModos(o)[alvo];if(x)poeModo(alvo,{...x,[c]:u},ehSeg(alvo))}
      aparGrava(o)}
    if(B.isConnected)desenha()});
  desenha();
}

/* ---------- pacote do mestre (formato "konfusao-formas"): formas que ainda são segredo ----------
   As imagens vêm dentro do arquivo. Com o servidor no ar, cada uma sobe pra /api/img e fica com um endereço que não diz de quem é. */
function importaFormas(p){
  if(!ehMestre())return toast('Só o mestre importa formas.');
  if(!editaCofre())return toast('O Cofre ainda está carregando. Tenta de novo em uns segundos.');
  const L=(Array.isArray(p.formas)?p.formas:[]).map(x=>[alId(x?.npc),limpaApar({modos:x?.modos})?.modos]).filter(x=>x[0]&&x[1]);
  if(!L.length)return toast('Esse arquivo não tem forma nenhuma.');
  (async()=>{
    const F={...apFormasCofre()};let n=0,falhou=0;
    toast('Guardando as formas…');
    for(const [id,modos] of L){
      const v={...(Object.hasOwn(F,id)?F[id].modos:{})};
      for(const [k,x] of Object.entries(modos)){
        const ja=v[k];if(ja&&(ja.img||ja.arena)&&!/^data:/.test(ja.img||''))continue; /* o que o mestre já tem fica como está */
        const novo={...x,...(ja?{n:ja.n,quando:ja.quando}:{})};
        for(const c of ['img','arena'])if(nuvemOn&&/^data:/.test(novo[c]||''))try{novo[c]=await guardaImg(apArquivo(novo[c]),1280)}catch(e){falhou++}
        v[k]=novo;n++;
      }
      F[id]={modos:v};
    }
    ARQ.formas={...apFormasCofre(),...F};salvaArco(true);if(AR&&aparTudo())salvaAR();
    toast(n?`${n} forma${n>1?'s':''} no Cofre, só pra você.${falhou?` ${falhou} não subiu: importe de novo mais tarde.`:''}`:'Você já tinha todas essas formas.');
  })();
  return true;
}
function apArquivo(u){const [c,d]=u.split(','),b=atob(d),t=/data:([^;]+)/.exec(c)[1];return new File([Uint8Array.from(b,x=>x.charCodeAt(0))],'forma',{type:t})}
