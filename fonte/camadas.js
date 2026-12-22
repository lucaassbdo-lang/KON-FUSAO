/* ---------- Camadas da arena ----------
   A luta pode se dividir em lugares: alguém correu pra floresta, e a floresta vira uma camada nova,
   com mesa, fundo, terreno e clima próprios. Cada lutador está numa camada (c.camada; sem nada = a principal).
   A ordem de turno continua uma só. Quem é invocado anda junto com quem invocou.
   O mestre vê as abas de todas e, quando o turno passa pra alguém de outra camada, a mesa dele pula pra lá. */
const CAM_BASE='base';
let camVista=null,camVistaTurno='',camConhecidos={id:'',ids:new Set()};
function camadas(){return Array.isArray(AR?.camadas)?AR.camadas:[]}
function camadaDe(c){
  if(!c||!AR)return CAM_BASE;
  const dono=!c.camada&&c.mestreDe?MOTOR.achar(AR,c.mestreDe):null,id=c.camada||dono?.camada;
  return id&&camadas().some(l=>l.id===id)?id:CAM_BASE;
}
function nomeCamada(id){return id===CAM_BASE?(AR?.nomeBase||'Principal'):camadas().find(l=>l.id===id)?.nome||'?'}
function mesaDaCamada(id){
  if(!AR)return null;
  if(!AR.mesa)AR.mesa=Mesa.novo({w:32,h:20,fundo:MESA_FUNDOS[0].u,escuro:.15});
  if(!id||id===CAM_BASE)return AR.mesa;
  return camadas().find(l=>l.id===id)?.mesa||AR.mesa;
}
function mesaDe(c){return mesaDaCamada(camadaDe(c))}
const marcaTurnoCam=()=>AR?[AR.id,AR.rodada,AR.vez].join('|'):'';
function camadaVista(){
  if(!AR||!camadas().length)return CAM_BASE;
  const existe=id=>id===CAM_BASE||camadas().some(l=>l.id===id);
  const vez=MOTOR.daVez(AR),turno=marcaTurnoCam();
  /* escolha manual vale até o turno mudar pra alguém de outro lugar */
  if(camVista&&existe(camVista)&&(camVistaTurno===turno||!vez||camadaDe(vez)===camVista))return camVista;
  camVista=null;
  if(ehMestre())return vez?camadaDe(vez):CAM_BASE;
  if(vez&&podeMexer(vez))return camadaDe(vez);
  const meu=AR.comb.find(c=>podeMexer(c)&&!c.caido)||AR.comb.find(c=>podeMexer(c));
  if(meu)return camadaDe(meu);
  return vez?camadaDe(vez):CAM_BASE;
}
function vaiPraCamada(id){camVista=id;camVistaTurno=marcaTurnoCam();toca('aba');rArena()}
/* a mesa que aparece é a da camada vista */
mesaDoAR=function(){if(!AR)return null;return mesaDaCamada(camadaVista())};
/* a mesa só desenha quem está na camada vista (no mapa da vila não mexe) */
{const mt=Mesa.monta;Mesa.monta=function(host,O){
  if(O&&O.estado===mesaDoAR){
    const tk=O.tokens,sel=O.aoSelecionar;
    O={...O,tokens:()=>{const v=camadaVista();return tk().filter(t=>{const c=MOTOR.achar(AR,t.id);return !c||camadaDe(c)===v})},
      aoSelecionar:id=>{sel(id);try{botaoCamadaNaBandeja(id)}catch(e){}}};
  }
  return mt.call(this,host,O)}}
function poeNaCamada(ids,dest,{log=true}={}){
  if(!AR||!ehMestre())return;
  const quem=[];
  for(const id of ids){const c=MOTOR.achar(AR,id);if(!c)continue;
    const de=camadaDe(c);if(de===dest&&c.camada===(dest===CAM_BASE?undefined:dest))continue;
    const M0=mesaDaCamada(de);if(M0?.pos){delete M0.pos[c.id];if(M0.rastro)delete M0.rastro[c.id]}
    /* invocações vão junto */
    for(const s of AR.comb.filter(x=>x.mestreDe===c.id&&!x.camada)){if(M0?.pos){delete M0.pos[s.id]}}
    if(dest===CAM_BASE)delete c.camada;else c.camada=dest;
    if(de!==dest)quem.push(c.nome);
  }
  if(log&&quem.length)MOTOR.log(AR,`場 ${quem.join(', ')} ${quem.length>1?'foram':'foi'} pra ${nomeCamada(dest)}.`);
  salvaAR();
}
function criaCamada({nome,fundo,w,h,escuro,clima,terreno}){
  if(!AR||!ehMestre())return null;
  const base=AR.mesa||mesaDaCamada(CAM_BASE);
  const id='cam'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const mesa=Mesa.novo({w:w||base.w||30,h:h||base.h||20,cel:base.cel||50,m:base.m||1.5,fundo:fundo??base.fundo,escuro:escuro??base.escuro??.2,...(clima?{clima}:{}),
    terreno:Array.isArray(terreno)?terreno:[]});
  (AR.camadas||(AR.camadas=[])).push({id,nome:nome||'Outro lugar',mesa});
  return id;
}
function fechaCamada(id){
  if(!AR||!ehMestre()||id===CAM_BASE)return;
  const L=camadas().find(l=>l.id===id);if(!L)return;
  snapshot();
  poeNaCamada(AR.comb.filter(c=>c.camada===id).map(c=>c.id),CAM_BASE,{log:false});
  AR.camadas=camadas().filter(l=>l.id!==id);
  MOTOR.log(AR,`場 ${L.nome} foi fechada. Quem estava lá voltou pra ${nomeCamada(CAM_BASE)}.`);
  if(camVista===id)camVista=null;salvaAR();rArena();
}
/* fundos que dá pra escolher: os prontos, os dos cenários e os que um arco do guia trouxer */
function fundosCamada(){
  const L=[...MESA_FUNDOS.map(f=>({n:f.n,u:f.u})),{n:'Desfiladeiro',u:'assets/bm-desfiladeiro.webp'}];
  try{for(const f of (typeof arcoFundos==='function'?arcoFundos():[]))if(f&&f.u)L.push(f)}catch(e){}
  const vistos=new Set();return L.filter(f=>!vistos.has(f.n+f.u)&&vistos.add(f.n+f.u));
}
function abreNovaCamada(pre=[]){
  if(!AR||!ehMestre())return;
  const v=camadaVista(),lista=AR.comb.filter(c=>!c.mestreDe);
  const F=fundosCamada();
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">NOVA CAMADA</h2>
    <p class="trv">Um lugar novo dentro da mesma luta. Quem você marcar vai pra lá; a ordem de turno continua a mesma. Inimigo que você puser na luta enquanto estiver olhando essa camada entra nela.</p>
    <div class="campos"><div class="campo"><label for="cmN">Nome do lugar</label><input id="cmN" maxlength="40" placeholder="Floresta"></div>
    <div class="campo"><label for="cmF">Fundo</label><select id="cmF"><option value="__igual">Igual ao de ${esc(nomeCamada(v))}</option><option value="">Sem imagem (escuro)</option>${F.map((f,i)=>`<option value="${i}">${esc(f.n)}</option>`).join('')}</select></div>
    <div class="campo"><label for="cmC">Clima</label><select id="cmC"><option value="">Igual ao de agora</option>${[['limpo','Limpo'],['chuva','Chuva'],['nevoa','Névoa'],['tempestade','Tempestade'],['neve','Neve']].map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div></div>
    <fieldset class="cmQuem"><legend>Quem vai pra lá</legend>${lista.map(c=>`<label><input type="checkbox" value="${esc(c.id)}"${pre.includes(c.id)?' checked':''}> <span class="tag lt-${tipoLutador(c)[0]}">${tipoLutador(c)[1]}</span> ${esc(c.nome)} <small>${esc(nomeCamada(camadaDe(c)))}</small></label>`).join('')||'<p class="trv">Ninguém na luta ainda.</p>'}</fieldset>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" data-ok>Criar e levar</button><button class="bt" data-fecha>Cancelar</button></div>`);
  m.firstElementChild.classList.add('larga');
  $('#cmN',m).focus();
  $('[data-ok]',m).onclick=()=>{
    snapshot();
    const fv=$('#cmF',m).value,Mv=mesaDaCamada(v),f=fv===''?{u:''}:fv==='__igual'?{u:Mv.fundo,w:Mv.w,h:Mv.h,escuro:Mv.escuro}:F[+fv];
    const cl=$('#cmC',m).value,clima=cl?{t:cl,h:Mv.clima?.h||'dia'}:Mv.clima;
    const id=criaCamada({nome:$('#cmN',m).value.trim()||'Outro lugar',fundo:f.u,w:f.w,h:f.h,escuro:f.escuro,clima});
    const ids=$$('.cmQuem input:checked',m).map(i=>i.value);
    if(ids.length)poeNaCamada(ids,id);else{MOTOR.log(AR,`場 Novo lugar na luta: ${nomeCamada(id)}.`);salvaAR()}
    m.remove();vaiPraCamada(id);
  };
}
function abreMoverCamada(ids){
  if(!AR||!ehMestre()||!ids.length)return;
  const nomes=ids.map(id=>MOTOR.achar(AR,id)?.nome).filter(Boolean).join(', ');
  const daqui=camadaDe(MOTOR.achar(AR,ids[0]));
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">LEVAR PRA ONDE?</h2><p class="trv">${esc(nomes)} · agora em ${esc(nomeCamada(daqui))}</p>
    <div class="lista">${[CAM_BASE,...camadas().map(l=>l.id)].filter(id=>id!==daqui).map(id=>`<button class="bt" data-cm="${esc(id)}">${esc(nomeCamada(id))}</button>`).join('')}<button class="bt pri" data-cmnova>＋ Lugar novo</button></div>
    <button class="bt" data-fecha style="margin-top:8px">Cancelar</button>`);
  $$('[data-cm]',m).forEach(b=>b.onclick=()=>{snapshot();poeNaCamada(ids,b.dataset.cm);m.remove();rArena()});
  $('[data-cmnova]',m).onclick=()=>{m.remove();abreNovaCamada(ids)};
}
function renomeiaCamada(id){
  if(!ehMestre())return;const atual=nomeCamada(id);
  const m=modal(`<h2>Nome do lugar</h2><div class="campo"><input id="cmR" maxlength="40" value="${esc(atual)}"></div><div style="display:flex;gap:8px"><button class="bt pri" data-ok>Salvar</button><button class="bt" data-fecha>Cancelar</button></div>`);
  $('[data-ok]',m).onclick=()=>{const n=$('#cmR',m).value.trim();if(n&&AR){snapshot();if(id===CAM_BASE)AR.nomeBase=n;else{const L=camadas().find(l=>l.id===id);if(L)L.nome=n}salvaAR()}m.remove();rArena()};
}
/* botão "Levar pra outro lugar" quando o mestre toca numa peça */
function botaoCamadaNaBandeja(id){
  if(!ehMestre()||typeof escolhaGuia!=='undefined'&&escolhaGuia)return;
  const b=$('#guiaTurno');if(!b||b.hidden)return;const fila=$('.bandejaMestre',b)||b;
  if($('[data-cmleva]',fila))return;
  const bt=document.createElement('button');bt.type='button';bt.className='bt mini';bt.dataset.cmleva=1;bt.textContent='Levar pra outro lugar';
  bt.onclick=()=>abreMoverCamada([id]);fila.append(bt);
}
/* abas das camadas, em cima da mesa */
function barraCamadas(){
  if(!AR)return null;
  const L=[CAM_BASE,...camadas().map(l=>l.id)],v=camadaVista(),vez=MOTOR.daVez(AR);
  if(L.length<2&&!ehMestre())return null;
  const conta=id=>AR.comb.filter(c=>!c.caido&&!c.mestreDe&&camadaDe(c)===id&&(ehMestre()||!c.oculto));
  const bar=document.createElement('nav');bar.className='camBar';bar.setAttribute('aria-label','Lugares da luta');
  bar.innerHTML=(L.length>1?L.map(id=>{const q=conta(id),a=q.filter(c=>c.lado!=='i').length,i=q.filter(c=>c.lado==='i').length;
      return `<button type="button" class="camAba${id===v?' on':''}" data-cam="${esc(id)}" aria-pressed="${id===v}">${vez&&camadaDe(vez)===id?'<i class="camVez" title="O turno está aqui"></i>':''}<b>${esc(nomeCamada(id))}</b><small>${a} aliado${a===1?'':'s'} · ${i} inimigo${i===1?'':'s'}</small></button>`}).join(''):'')
    +(ehMestre()?`<span class="camAcoes"><button type="button" class="bt mini" data-camnova title="Alguém correu pra outro lugar? Cria uma camada nova">＋ Lugar</button>${L.length>1?`<button type="button" class="bt mini" data-camren>Renomear</button>${v!==CAM_BASE?'<button type="button" class="bt mini" data-camfecha>Fechar este lugar</button>':''}`:''}</span>`:'');
  $$('[data-cam]',bar).forEach(b=>b.onclick=()=>vaiPraCamada(b.dataset.cam));
  const nv=$('[data-camnova]',bar);if(nv)nv.onclick=()=>abreNovaCamada();
  const rn=$('[data-camren]',bar);if(rn)rn.onclick=()=>renomeiaCamada(v);
  const fc=$('[data-camfecha]',bar);if(fc)fc.onclick=async()=>{if(await kfConfirma(`Fechar ${nomeCamada(v)}? Quem está lá volta pra ${nomeCamada(CAM_BASE)}.`))fechaCamada(v)};
  return bar;
}
{const rA=rArena;rArena=function(){
  /* quem entra na luta enquanto o mestre olha outra camada, entra nela */
  if(AR&&ehMestre()){
    if(camConhecidos.id!==AR.id){camConhecidos={id:AR.id,ids:new Set(AR.comb.map(c=>c.id))}}
    else{const v=camadaVista();let mudou=false;
      for(const c of AR.comb)if(!camConhecidos.ids.has(c.id)){camConhecidos.ids.add(c.id);if(v!==CAM_BASE&&!c.camada&&!c.mestreDe){c.camada=v;mudou=true}}
      if(mudou)salvaAR()}
  }
  const r=rA.apply(this,arguments);
  try{document.querySelector('.camBar')?.remove();const bar=barraCamadas();
    const host=document.querySelector('.arMesa');if(bar&&host)host.before(bar);else if(bar){const t=$('#arCorpo .arTopoInfo');if(t)t.after(bar)}
    /* na fila de turno, quem está em outro lugar ganha o nome do lugar */
    if(camadas().length)for(const li of $$('.ordemAtaque [data-turno-id]')){const c=MOTOR.achar(AR,li.dataset.turnoId);if(!c||li.querySelector('.camTag'))continue;
      const t=document.createElement('span');t.className='camTag'+(camadaDe(c)===camadaVista()?' aqui':'');t.textContent=nomeCamada(camadaDe(c));li.append(t)}
  }catch(e){console.error(e)}
  return r}}
