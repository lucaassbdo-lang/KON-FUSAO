/* ===================== MESA TÁTICA NA ARENA ===================== */
const MESA_FUNDOS=[{n:'Campo de treino',u:'assets/bm-treino.webp'},{n:'Ponte na névoa',u:'assets/bm-ponte.webp'},{n:'Floresta',u:'assets/bm-floresta.webp'},{n:'Arena do Exame',u:'assets/bm-exame.webp'}];
const COR_ATQ={katon:'#ff6a13',fuuton:'#7bd389',raiton:'#f5d76e',doton:'#c9a46a',suiton:'#4cc3ff',genjutsu:'#c08cff',cura:'#7bd389',escudo:'#4cc3ff',alem:'#ff3b3b',soco:'#f4efe6',arma:'#d9d4cc',tecnica:'#ffb072',jutsu:'#ff6a13'};
let arMesa=null,arMesaHost=null,tMesa=0,ultimaVezAvisada=null;
const mesaVisivel=()=>cfg.arMesa!==0;
function mesaDoAR(){if(!AR)return null;if(!AR.mesa)AR.mesa=Mesa.novo({w:32,h:20,fundo:MESA_FUNDOS[0].u,escuro:0});return AR.mesa}
async function enviaMovimentoMesa(id){
  if(!id||!AR||!podeAgir(MOTOR.achar(AR,id))||NUVEM.modo!=='netlify')return;
  const atual=AR,luta=AR.id,pos=(mesaDe(MOTOR.achar(AR,id))||AR.mesa).pos[id],base=NUVEM.rev;
  try{
    const r=await fetch('/api/arena',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({
      acao:'mover',luta,base,posicoes:{[id]:pos},...perfilMesa()
    })});
    const v=await r.json();
    if(AR!==atual||NUVEM.rev!==base)return;
    if(r.ok&&v.s){NUVEM.rev=v.rev;NUVEM.baseS=v.s;AR=leArena(v.s)}
    else{
      AR=leArena(v.atual?.s||NUVEM.baseS);
      if(v.atual){NUVEM.rev=v.atual.rev;NUVEM.baseS=v.atual.s}
      toast(v.erro||'A vez mudou. Confira a arena.');
    }
  }catch{
    if(AR===atual&&NUVEM.rev===base)AR=leArena(NUVEM.baseS);
    toast('Não deu para mover a peça.');
  }
  if(atual!==null)rArena();
}
function montaMesaAR(){
  if(arMesa)return;
  arMesaHost=document.createElement('section');arMesaHost.className='arMesa';
  arMesa=Mesa.monta(arMesaHost,{
    estado:mesaDoAR, efeitos:comEfeitos, turnoGuiado:true, alvoGuiado:id=>selecionaGuia(id),
    salvar:id=>{
      if(!ehMestre()){enviaMovimentoMesa(id);return}
      clearTimeout(tMesa);tMesa=setTimeout(()=>{if(AR)salvaAR()},250)
    },
    antes:()=>{if(ehMestre())snapshot()},
    podeUsar:ferr=>ehMestre()||['mover','mira','regua'].includes(ferr),
    tokens:()=>{if(!AR)return[];const vez=MOTOR.daVez(AR);return AR.comb.filter(c=>vePlayer(c)&&(!c.oculto||ehMestre()||podeMexer(c)||enxergaOculto(c))).map(c=>{const f=c.fichaId&&fichas.find(x=>x.id===c.fichaId);
      return {apagado:typeof arFiltroEsconde==='function'&&!!arFiltroEsconde(c),id:c.id,nome:c.nome,cor:c.cor||(c.lado==='a'?'#4cc3ff':'#d7263d'),rot:c.kanji||'忍',img:aparViva(c)||aparImg(f,'arena'),lado:c.lado,condicoes:c.cond?.map(x=>x.n)||[],vida:c.vida,vidaMax:c.st.vidaMax,ck:c.ck,ckMax:c.st.ckMax,caido:c.caido,vez:!!(vez&&vez.id===c.id),oculto:!!c.oculto,dono:c.mestreDe||null,tam:c.chefe?1.5:c.mestreDe?.72:1}})},
    movTexto:(id,d)=>{const c=MOTOR.achar(AR,id);if(!c)return '';const k=movCusto(AR,c,d);if(!k.cobra)return '';
      return k.acoes===0?` · livre (sobram ${String(Math.floor(k.sobra*10)/10).replace(".",",")} m)`:k.acoes>k.restam?' · sem ação pra isso':` · gasta ${k.acoes} ação`},
    aoMover:(id,d)=>{const c=MOTOR.achar(AR,id);if(!c)return false;
      if(ehMestre()){snapshot();const r=movCobra(AR,c,d);if(!r.ok){arHist.pop();toast(r.erro);return false}
        if(r.acoes){MOTOR.log(AR,`走 ${c.nome} andou além do limite e gastou ${r.acoes} ação(ões) no deslocamento.`);toast(`${c.nome} gastou ${r.acoes} ação andando.`);setTimeout(()=>rArena(),0)}return true}
      const k=movCusto(AR,c,d);if(k.cobra&&k.acoes>k.restam){toast(`Sem ação sobrando pra andar tanto (livre: ${k.livre} m por ação).`);return false}
      if(k.cobra&&k.acoes)toast(`Andar isso gasta ${k.acoes} ação.`);return true},
    podeMover:id=>podeAgir(MOTOR.achar(AR,id))&&(ehMestre()||!MOTOR.temC(MOTOR.achar(AR,id),'Preso')),
    mestre:()=>ehMestre(),
    alvos:()=>arAcao.alvos,
    aoMirar:marcaAlvoArena,
    aoSelecionar:id=>{
      const c=id&&MOTOR.achar(AR,id);
      if(!c||!visivelArena(c))return;
      if(podeMexer(c)&&MOTOR.temC(c,'Preso'))toast('Você está preso e não pode mover a peça.');
      if(!escolhaGuia){bandeja.hidden=false;bandeja.innerHTML='<button class="bt mini sairGuia" aria-label="Fechar">×</button><h3>'+esc(c.nome)+' <span class="tag lt-'+tipoLutador(c)[0]+'">'+tipoLutador(c)[1]+'</span></h3><p>Vida '+fmt(c.vida)+' · Chakra '+fmt(c.ck)+'</p><p>'+esc(c.cond.map(k=>k.n).join(', ')||'Sem condições')+'</p>';bandeja.firstChild.onclick=fechaGuia}
      if(!escolhaGuia&&ehMestre()){const fila=document.createElement('div');fila.className='bandejaMestre';
        for(const [k,t] of [['lv','Vida e chakra'],['lk','Condição'],['le','Editar ficha']]){const bt=document.createElement('button');bt.type='button';bt.className='bt mini';bt.textContent=t;
          bt.onclick=()=>{const alvo=document.querySelector(`[data-${k}="${CSS.escape(id)}"]`);if(alvo)alvo.click();else if(k==='le')editaLutador(MOTOR.achar(AR,id));else toast('Abra os comandos avançados pra ajustar.')};fila.append(bt)}
        bandeja.append(fila)}
      if(!escolhaGuia&&MOTOR.daVez(AR)&&podeAgir(MOTOR.daVez(AR))){
        const anterior=MOTOR.daVez(AR),tipos=MOTOR.hostil(anterior,c)?['soco','jutsu']:c===anterior?['defesa','cura']:['cura'];
        for(const tipo of tipos){const bt=document.createElement('button');bt.type='button';bt.className='bt mini';bt.textContent=$('[data-turno='+tipo+']').textContent;bt.onclick=()=>{iniciaGuia(tipo);if(escolhaGuia)selecionaGuia(id)};bandeja.append(bt)}
      }
      if(c.caido||!podeMexer(c))return;
      if(!$('#arAvancado').open)selecionaAutorCombate(id);
      else if(arAcao.autor!==id){arAcao.autor=id;aplicaPreset({tipo:'soco'})}
      rArena();
    },
    aoArea:ids=>{$('#arAvancado').open=true;arAcao.alvos=ids;toast(ids.length+' alvo(s) marcados pela área.');rArena()},
    rodada:()=>AR?.rodada||1,
    som:t=>t==='ping'?sfx('gongo'):t==='solta'?toca('aba'):toca('aba'),
    presets:MESA_FUNDOS,
    encolhe:f=>new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/webp',.78))};im.onerror=no;im.src=fr.result};fr.readAsDataURL(f)}),
    lados:{a:'Aliados',i:'Inimigos'}
  });
}
/* depois de cada desenho da arena, a mesa volta pro lugar (sem perder zoom nem ferramenta) */
{const _r=rArena;rArena=function(){
  const tira=arMesaHost&&$('.ordemAtaque',arMesaHost);
  const anterior=new Map(tira?[...$('ol',tira).children].slice(0,8).map(li=>[li.dataset.turnoId,[li.offsetLeft,li.offsetTop]]):[]);
  const foco=document.activeElement?.closest('.ordemAtaque [data-turno-id]')?.dataset.turnoId;
  if(arMesaHost?.parentNode)arMesaHost.remove();
  _r();
  const topo=$('#arCorpo .arTopoInfo');
  if(!AR||!topo){if(arMesa){arMesa.destroi();arMesa=null;arMesaHost=null}return}
  const bt=document.createElement('button');bt.className='bt'+(mesaVisivel()?' on':'');bt.id='arVerMesa';bt.textContent=mesaVisivel()?'Ocultar mapa tático':'Mostrar mapa tático';bt.title='Mostrar ou esconder a mesa tática';
  bt.onclick=()=>{cfg.arMesa=mesaVisivel()?0:1;salvaCfg();toca('aba');rArena()};$('.grupoAcoesLista',topo)?.prepend(bt);
  const daVez=MOTOR.daVez(AR);
  const marcaVez=daVez&&[AR.id,AR.rodada,AR.vez,daVez.id].join('|');
  if(!ehMestre()&&daVez&&podeAgir(daVez)&&marcaVez!==ultimaVezAvisada&&atual==='arena'){
    ultimaVezAvisada=marcaVez;
    fxSuaVez(daVez,comEfeitos()&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
    toca('aba');
  }
  if(!mesaVisivel()&&ehMestre())return;
  montaMesaAR();topo.after(arMesaHost);atualizaOrdemAtaque(arMesaHost,anterior,foco);arMesa.desenha();
}}
/* alcance que o texto do jutsu dá, em metros. Sem número no texto, golpe físico é corpo a corpo e o resto o mestre julga. */
function alcanceMetros(acao,M){
  if(!acao)return null;if(+acao.alc>0)return +acao.alc;const j=MOTOR.catalogo(acao.nomeTec),t=/Alcance: ([^.]+)\./.exec(j?.[3]||'')?.[1]||'';
  const km=/(\d+) km/.exec(t),m=/(\d+) m\b/.exec(t);
  if(km)return +km[1]*1000;if(m)return +m[1];if(/toque/i.test(t))return M?.faixas?.[0]?.[0]||2;
  if(t)return null;return ['soco','tecnica'].includes(acao.tipo)||acao.tipo==='arma'&&!acao.distancia?M?.faixas?.[0]?.[0]||2:null;
}
/* aviso quando a peça está longe demais: não trava, porque o mestre pode querer assim */
function avisoAlcance(autor,alvo,acao){
  const M=AR&&autor&&mesaDe(autor),a=M?.pos?.[autor.id],b=M?.pos?.[alvo?.id];if(!a||!b||autor.id===alvo.id||camadaDe(alvo)!==camadaDe(autor))return '';
  const lim=alcanceEquip(autor,acao)??alcanceMetros(acao,M);if(lim==null)return '';const d=Mesa.metros(M,a,b);
  return d>lim+.25?`${alvo.nome} está a ${String(Math.round(d*10)/10).replace('.',',')} m e o alcance é ${lim} m`:'';
}
/* distância de quem age até cada alvo, na prévia da ação */
{const _p=previa;previa=function(autor){let s=_p(autor);const M=AR&&mesaDe(autor);if(!M||!arAcao.alvos.length)return s;const pa=M.pos[autor.id];if(!pa)return s;
  const ds=arAcao.alvos.map(id=>{const a=MOTOR.achar(AR,id),pb=M.pos[id];if(a&&camadaDe(a)!==camadaDe(autor))return `${esc(a.nome)} está em ${esc(nomeCamada(camadaDe(a)))}`;if(!a||!pb||id===autor.id)return '';const d=Mesa.metros(M,pa,pb);return `${esc(a.nome)} a ${String(Math.round(d*10)/10).replace('.',',')} m (${esc(Mesa.faixa(M,d))})`}).filter(Boolean);
  const longe=arAcao.alvos.map(id=>avisoAlcance(autor,MOTOR.achar(AR,id),arAcao)).filter(Boolean);if(longe.length)s+=`<br><span class="aDist longe">距 ${esc(longe.join(' · '))}</span>`;
  return ds.length?s+'<br><span class="aDist">距 '+ds.join(' · ')+'</span>':s}}
/* efeito na mesa quando uma ação resolve: projétil, impacto e número (todo mundo online vê) */
{const _agir=MOTOR.agir;MOTOR.agir=function(A,o){
  const autor=MOTOR.achar(A,o.autor),chakra=autor?.ck;
  const ids=[...(o.alvos||[])],antes={};ids.forEach(id=>{const c=MOTOR.achar(A,id);if(c)antes[id]={v:c.vida,e:c.escudo.v,ck:c.ck}});
  const r=_agir(A,o);
  try{const AM=A===AR&&autor?mesaDe(autor):A.mesa;if(r&&r.ok&&AM&&ids.length){const t=o.tipo,cor=COR_ATQ[o.elem]||COR_ATQ[t]||'#ff6a13';
    const alvos=ids.map(id=>{const c=MOTOR.achar(A,id),b=antes[id];if(!c||!b)return null;
      if(t==='cura'){const g=c.vida-b.v;return {id,txt:g>0?'+'+fmt(g):'cheio',cor:'#7bd389'}}
      if(t==='escudo'){const g=c.escudo.v-b.e;return {id,txt:'⛨ '+fmt(Math.max(0,g)),cor:'#8fd8ff'}}
      const d=(b.v+b.e)-(c.vida+c.escudo.v);return {id,txt:d>0?'−'+fmt(d):o.confirmado==='erro'||o.dAtk===1?'Errou':'Defendeu',cor:d>0?(c.caido?'#ff4d4d':'#ffd2b0'):'#cfd8ff'}}).filter(Boolean);
    if(autor&&autor.ck<chakra)alvos.push({id:autor.id,txt:'−'+fmt(chakra-autor.ck)+' chakra',cor:'#6acaff'});
    AM.fx={t:Date.now(),de:o.autor,alvos,cor,elem:t==='jutsu'?(o.elem||'neutro'):t==='arma'?'arma':t==='genjutsu'?'gen':''}}}catch(e){}
  return r}}

/* números de dano e cura flutuando sobre o lutador, sempre que a vida muda entre um desenho e outro */
{const vidas=new Map();let arenaId=null;const _r=rArena;rArena=function(){
  _r();
  if(!AR){vidas.clear();return}
  if(arenaId!==AR.id){vidas.clear();arenaId=AR.id}
  const anima=!document.documentElement.classList.contains('calmo');
  for(const c of AR.comb){
    const antes=vidas.get(c.id);vidas.set(c.id,c.vida);
    if(antes==null||antes===c.vida||!anima)continue;
    const d=c.vida-antes,forte=d<0&&Math.abs(d)>=c.st.vidaMax*.25;
    for(const el of $$(`[data-lc="${c.id}"],[data-turno-id="${c.id}"],[data-tk="${c.id}"]`)){
      if(mesaDe(c)?.fx&&Date.now()-mesaDe(c).fx.t<3000){if(d<0&&el.tagName!=='g'){el.classList.remove('levaGolpe');void el.offsetWidth;el.classList.add('levaGolpe')}continue} /* a própria mesa já escreve o número desse golpe */
      const r=el.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)continue;
      const n=document.createElement('span');n.className='numFlut '+(d<0?'dano':'cura')+(forte?' forte':'');n.setAttribute('aria-hidden','true');
      n.textContent=(d<0?'−':'+')+fmt(Math.abs(d));
      n.style.left=(r.left+r.width/2)+'px';n.style.top=(r.top+Math.min(r.height/2,40))+'px';
      document.body.append(n);n.addEventListener('animationend',()=>n.remove(),{once:true});
      if(d<0&&el.tagName!=='g'){el.classList.remove('levaGolpe');void el.offsetWidth;el.classList.add('levaGolpe')}
    }
  }
}}

/* quem estava escondido aparece quando age */
{const _ag=MOTOR.agir;MOTOR.agir=function(A,acao){const au=acao&&MOTOR.achar(A,acao.autor);const r=_ag.apply(this,arguments);if(r?.ok&&au?.escondido){delete au.escondido;MOTOR.log(A,`眼 ${au.nome} aparece!`)}return r}}
