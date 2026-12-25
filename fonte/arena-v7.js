/* ======================= ARENA v7: tela de luta =======================
   O mapa ocupa a tela; por cima ficam a fila de turno (alto), os dois lutadores (embaixo) e os comandos (meio).
   Aqui só entra tela: conta, vez, liberação e gravação continuam em MOTOR, terminaCombate, passaVez, NUVEM.
   A ação guiada (iniciaGuia/selecionaGuia) foi redesenhada aqui; #guiaTurno mantém os campos d, bx, def, rolar e errou. */
const A7={foco:null,extras:[],extrasDe:'',regAberto:false,enviado:null,reacao:null,usados:new Set(),mover:null,ultCmd:{},fxT:0,mapaLobby:false};
const A7_TP={
  soco:{kj:'拳',n:'Atacar',g:['atq']},jutsu:{kj:'術',n:'Jutsu',g:['jut']},defesa:{kj:'守',n:'Defender',g:[]},
  cura:{kj:'癒',n:'Curar',g:['apo']},item:{kj:'具',n:'Itens',g:['hab','alem']},mover:{kj:'歩',n:'Mover',g:[]}};
const A7_COND={Atordoado:'眩',Preso:'縛',Derrubado:'倒',Sangrando:'血',Envenenado:'毒',Cego:'盲',Exausto:'疲','Chakra bloqueado':'封','Tenketsu fechados':'点',Amedrontado:'恐','Em genjutsu':'幻',Marcado:'虫',Queimado:'炎',Paralisado:'雷',Encharcado:'濡',Agarrado:'掴',Provocado:'挑',Lido:'読',Desarmado:'素','Guarda quebrada':'崩',Exposto:'隙',Bisturi:'刃','Enrolado no fio':'糸',Furtivo:'影',Oculto:'影'};
const A7_DEF={nenhuma:['無','Sem defesa','Toma o golpe'],esquiva:['避','Desviar','Se vencer, não leva nada'],bloqueio:['守','Defender','Resistência dobrada; se vencer, quebra a sequência'],kawarimi:['替','Kawarimi','50 de chakra; troca de lugar'],negar:['消','Negar','Só contra jutsu; gasta um jutsu seu'],aparar:['刃','Aparar','Kenjutsu contra golpe físico'],madeira:['木','Escudo de Madeira','A marionete leva o golpe'],muralha:['壁','Muralha','O Shīrudoāto ao lado toma o golpe']};
const A7_ATQ=['soco','arma','tecnica','jutsu','genjutsu'];
const a7Num=x=>Number.isFinite(+x)?+x:0;
const a7KjCond=n=>A7_COND[String(n).replace(/ \(.*/,'')]||'状';
const a7Anima=()=>comEfeitos()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const a7Pequena=()=>innerWidth<=1000||innerHeight<=560;
const a7C=id=>AR&&id?MOTOR.achar(AR,id):null;
const a7Ve=c=>!!c&&vePlayer(c)&&(!c.oculto||ehMestre()||podeMexer(c)||enxergaOculto(c));
const a7Nome=c=>a7Ve(c)?c.nome:'???';
const a7Ficha=c=>c?.fichaId&&fichas.find(f=>f.id===c.fichaId)||null;
const a7Restam=c=>Math.max(0,MOTOR.acoesDe(c)-(c.seq||0)); /* acoesDe já tira o que foi gasto andando */
const a7Meus=()=>{const eu=EU();return eu&&AR?AR.comb.filter(c=>c.dono===eu.id&&!c.mestreDe):[]};
/* quem tá escondido aparece de máscara */
const A7_MASC='<img class="a7Masc" src="assets/loja/seg-mascara.webp" alt="">';
function a7Img(c){const f=a7Ficha(c);return aparViva(c)||(f?retratoDe(f,'arena'):'')}
const a7Foto=(c,cls='')=>{const u=a7Ve(c)&&a7Img(c);return `<span class="a7Foto ${cls}" aria-hidden="true">${u?`<img src="${esc(u)}" alt="">`:a7Ve(c)?`<b>${esc(c.kanji||'忍')}</b>`:A7_MASC}${a7Ve(c)&&(c.escondido||c.oculto)?A7_MASC.replace('a7Masc','a7Masc mini'):''}</span>`};
const a7Poe=(el,h)=>{if(!el||el.__h===h)return false;el.__h=h;el.innerHTML=h;return true};
const a7Grupos=c=>{const ant=arHabs,g=habsDe(c);arHabs=ant;return g};
const a7Dist=(a,b)=>{const M=mesaDe(a)||AR.mesa,p=M?.pos||{};return camadaDe(a)===camadaDe(b)&&p[a.id]&&p[b.id]?Mesa.metros(M,p[a.id],p[b.id]):Infinity};
const a7Metros=(a,b)=>{const d=a7Dist(a,b);return Number.isFinite(d)?String(Math.round(d*10)/10).replace('.',',')+' m':''};

/* ---------- peças fixas da tela ---------- */
{
  const W=$('#arena .arWorkspace'),nav=$('#arena .turnoRapido');
  const mk=(id,tag,rot)=>{const e=document.createElement(tag);e.id=id;if(rot)e.setAttribute('aria-label',rot);return e};
  W.append(mk('a7Eu','section','Seu lutador'),mk('a7Alvo','section','Alvo'),mk('a7Vez','div'),mk('a7Reg','aside','Registro da luta'),mk('a7Lob','section','Montagem da luta'));
  $('#a7Vez').setAttribute('role','status');
  for(const k of ['item','mover']){const b=document.createElement('button');b.type='button';b.className='bt';b.dataset.turno=k;b.onclick=()=>iniciaGuia(k);nav.append(b)}
  for(const b of $$('[data-turno]',nav)){b.type='button';b.classList.add('a7Cmd');b.innerHTML=`<i aria-hidden="true">${A7_TP[b.dataset.turno].kj}</i><b>${A7_TP[b.dataset.turno].n}</b><small class="a7Cu"></small>`}
  W.addEventListener('click',a7Clique);
  for(const d of ['#acoesTurno','#arAvancado'])$(d).addEventListener('toggle',e=>{if(e.target.open)$(d==='#arAvancado'?'#acoesTurno':'#arAvancado').open=false;a7Pinta()});
  for(const ev of ['online','offline'])window.addEventListener(ev,()=>a7Pinta());
}

/* ---------- lutador (dossiê de luta) ---------- */
function a7Estados(c){
  const L=[];
  if(c.modo)L.push(['極',`Estágio ${c.modo.est}`,c.modo.t,'Além do Limite ligado']);
  if(c.olho)L.push(['眼',c.olho.nome||'Dōjutsu','',c.olho.txt||'Dōjutsu ligado']);
  /* do adversário o player só enxerga o que está à vista na cena */
  if(!ehMestre()&&!podeMexer(c)&&!a7Meus().some(m=>m.lado===c.lado))return L;
  const N=(kj,n,q,t)=>L.push([kj,n,q??'',t]),quem=id=>a7Nome(a7C(id));
  if(c.oculto)N('影','Oculto','','Só Kawarimi defende o próximo golpe dele');
  if(c.postura)N('盾',c.postura==='muralha'?'Muralha':'Contra-golpe','','Postura do Shīrudoāto');
  if(c.impeto)N('勢','Ímpeto',c.impeto,'Acertos em sequência');
  if(c.planos)N('巻','Plano',c.planos,'Planos prontos');
  if(c.semSelosProx)N('印','Sem selos','','O próximo jutsu não gasta ação');
  if(c.aparaPronta)N('刃','Guarda armada','','Apara o próximo golpe físico');
  if(c.surpresa)N('驚','Pego de surpresa','','Perde 1 ação neste turno');
  if(c.semFio)N('糸','Sem chakra nos fios','','A marionete não age');
  for(const b of c.buffs||[])N('巻',(b.v>0?'+':'−')+Math.abs(b.v)+' '+(b.n||'no próximo dado'),'','Vale no próximo dado');
  for(const e of (c.efeitos||[]).filter(e=>e.t>0))N('✦',e.n,e.t,[e.dado?(e.dado>0?'+':'')+e.dado+' nos dados':'',e.dano?(e.dano>0?'+':'')+e.dano+'% de dano':'',...efeitoDiz(e),e.t+(e.t===1?' turno':' turnos')].filter(Boolean).join(', '));
  if(c.sobrecarga)N('雷','Sobrecarga','','+'+c.sobrecarga+'% no próximo jutsu ofensivo');
  if(c.supremo)N('極','Jutsu Supremo','','×'+c.supremo+' no próximo jutsu');
  if(c.proxGolpe)N('撃','Explosão de Chakra','','+20% no próximo golpe');
  if(c.instantaneo)N('幻','Genjutsu sem selos','','O próximo genjutsu sai de graça');
  if(c.selada)N('巻','Arma selada','','O próximo golpe de arma não gasta ação');
  if(c.copias?.n>0&&(AR?.rodada||1)<=c.copias.ate)N('鏡','Cópias ilusórias',c.copias.n,'50% de o golpe pegar numa cópia');
  for(const k of MOTOR.clonesDe(c))N('分',k.n,'',k.chance<1?Math.round(k.chance*100)+'% de o golpe pegar no clone':'O clone recebe o próximo golpe');
  if(c.muralha)N('壁','Protegido',''," "+quem(c.muralha.por)+' toma o golpe no lugar');
  if(c.naAgua)N('水','Na água','','+2 em todos os dados');
  if(c.casco)N('珊','Casco de Coral','','Ativo');
  if(c.colmeiaOff>0)N('虫','Colmeia queimada',c.colmeiaOff,'Sem Marca e sem dreno');
  if(MOTOR.odioUchiha(AR,c))N('怒','Maldição do Ódio','','+1 em todos os dados');
  for(const [id,v] of Object.entries(c.marcas||{}))if(v)N('的','Marca em '+quem(id),v,v+' de 3 no Ponto Vital');
  for(const id of Object.keys(c.adapt||{}))if(c.adapt[id])N('適','Adaptado a '+quem(id),'','+1 no ataque e na defesa contra ele');
  for(const n of c.lesoes||[])N('傷',n,'','Lesão que veio da ficha');
  if(c.defesaPreparada)N('守','Bloqueio pronto','','d20 '+c.defesaPreparada+' guardado pro próximo ataque');
  return L;
}
function a7Barra(c){
  const mx=c.st.vidaMax||1,p=Math.max(0,Math.min(1,c.vida/mx));
  /* quatro faixas: as mesmas dos ferimentos (abaixo de 75%, 50% e 25%) */
  return `<div class="a7Vida g${grau7(c)}" role="img" aria-label="Vida ${fmt(c.vida)} de ${fmt(mx)}">${[0,1,2,3].map(i=>{const w=Math.max(0,Math.min(1,(p-i*.25)/.25))*100;return `<i><u style="width:${w}%"></u><s style="width:${w}%"></s></i>`}).join('')}${c.escudo?.v?`<em style="width:${Math.min(100,c.escudo.v/mx*100)}%"></em>`:''}</div>`;
}
/* a vida que acabou de sair fica branca um instante e escorre, como em jogo de luta */
const A7_ANT=new Map();
function a7Rastro(E,c){
  if(!c)return;const p=Math.max(0,Math.min(1,c.vida/(c.st.vidaMax||1))),k=E+c.id,a=A7_ANT.get(k);A7_ANT.set(k,p);if(a===undefined||a===p||!a7Anima())return;
  $$('.a7Vida i',$(E)).forEach((x,i)=>{const w=v=>Math.max(0,Math.min(1,(v-i*.25)/.25))*100+'%';if(w(a)===w(p))return;const u=$('u',x),b=$('s',x);
    if(p<a)u.animate([{width:w(a)},{width:w(a),offset:.38},{width:w(p)}],{duration:950,easing:'cubic-bezier(.5,0,.3,1)'});else b.animate([{width:w(a)},{width:w(p)}],{duration:420,easing:'ease-out'})});
  if(p<a)$(E+' .a7Vida')?.animate([{translate:'0 0'},{translate:'-5px 2px'},{translate:'4px -1px'},{translate:'0 0'}],{duration:240});
}
const grau7=c=>{const p=c.vida/(c.st.vidaMax||1);return p<=0?4:p<.25?3:p<.5?2:p<.75?1:0};
function a7Dossie(c,lado,rot){
  if(!c)return `<div class="a7Vazio"><i aria-hidden="true">${lado==='eu'?'観':'的'}</i><p>${lado==='eu'?'Você está assistindo.':'Toque numa peça pra ver o lutador.'}</p></div>`;
  const vez=MOTOR.daVez(AR),daVez=vez?.id===c.id,n=MOTOR.acoesDe(c)+(daVez?c.movAcoes||0:0),r=daVez?a7Restam(c):n,f=a7Ficha(c),vp=f&&vilaInfoF(f.vila);
  const pk=c.st.ckMax?Math.max(0,Math.min(1,c.ck/c.st.ckMax)):0,fer=a7Num(c.ferida),tp=tipoLutador(c),est=a7Estados(c);
  const chip=(kj,nome,num,txt,cl)=>`<button type="button" class="a7Chip ${cl}" data-a7="diz" data-t="${esc(nome+(num!==''&&num!=null?' ('+num+')':'')+'. '+txt)}" aria-label="${esc(nome+(num?', '+num:''))}"><i aria-hidden="true">${esc(kj)}</i><span>${esc(nome)}</span>${num!==''&&num!=null&&num<90?`<em>${esc(num)}</em>`:''}</button>`;
  const cond=c.cond.map(k=>{const d=COND.find(x=>x[0]===k.n);return chip(a7KjCond(k.n),k.n.replace(/ \(.*/,''),k.p||k.t,(d?d[1]+' Sai: '+d[2]:'Condição ativa')+(k.t<90?' Turnos: '+k.t+'.':''),'ruim')}).join('');
  return `<button type="button" class="a7Abre" data-a7="abre" aria-label="Ver ${esc(c.nome)} inteiro"></button>
    <div class="a7Ret" style="--v:${esc(vp?.cor||(c.lado==='a'?'#4cc3ff':'#d7263d'))}">${a7Foto(c)}<span class="a7Placa" aria-hidden="true">${esc(vp?.vk||(c.chefe?'鬼':'忍'))}</span>${c.caido?'<span class="a7Caiu" aria-hidden="true">倒</span>':''}</div>
    <div class="a7Corpo">
      <header><small>${esc(rot)}</small><b class="a7N">${esc(c.nome)}</b><span class="a7Tp">${c.chefe?'Chefe · ':''}${esc(tp[1])}${c.nv&&(ehMestre()||podeMexer(c))?' · nv '+a7Num(c.nv):''}</span></header>
      <div class="a7Lin"><span class="a7R">Vida</span><b class="a7Q">${fmt(c.vida)}<small>/${fmt(c.st.vidaMax)}</small></b>${c.escudo?.v?`<span class="a7Esc" title="Escudo">盾 ${fmt(c.escudo.v)}</span>`:''}${fer?`<span class="a7Fer f${fer}">傷 ${esc(MOTOR.feridaDe(c).n)}</span>`:''}</div>${a7Barra(c)}
      <div class="a7Lin ck"><span class="a7R">Chakra</span><b class="a7Q">${fmt(c.ck)}<small>/${fmt(c.st.ckMax)}</small></b></div><div class="a7Ck${pk>=1?' cheio':''}" role="img" aria-label="Chakra ${fmt(c.ck)} de ${fmt(c.st.ckMax)}"><s style="width:${pk*100}%"></s></div>
      <div class="a7Pe"><span class="a7Ac" role="img" aria-label="${r} de ${n} ações${daVez?'':' por turno'}">${Array.from({length:Math.min(6,n)},(_,i)=>`<i class="${i<r?'':'foi'}">動</i>`).join('')}<small>${daVez?(r===1?'ação':'ações'):'por turno'}</small></span>${est.map(e=>chip(e[0],e[1],e[2],e[3],'bom')).join('')}${cond}</div>
      ${a7Botoes(c,lado)}
    </div>`;
}
const A7_CURTO={'Próximo jutsu em 1 ação':'1 ação','Voltar às 2 ações':'1 ação','Vida e chakra':'Vida','Condição':'Estado','Levar pra outro lugar':'Lugar','Tirar da luta':'Tirar'};
function a7Botoes(c,lado){
  const M=ehMestre(),vez=MOTOR.daVez(AR),age=vez&&podeAgir(vez),B=[],G=[];
  if(lado==='alvo'&&age&&!c.caido){
    if(AR.sino&&!AR.sino.fim&&sinoSensei(AR)?.id===c.id&&sinoRestam(AR))B.push(['sino','鈴','Pegar o sino']);if(MOTOR.hostil(vez,c))B.push(['soco','拳','Atacar'],['jutsu','術','Jutsu']);else if(c.id!==vez.id)B.push(['cura','癒','Curar'])}
  if(M){
    G.push(['px','lv','命','Vida e chakra'],['px','lk','状','Condição'],['px','le','記','Ficha']);
    if(c.lado==='a'&&!c.caido)G.push(['px','lb',liberado(c)?'封':'解',liberado(c)?'Travar':'Liberar']);
    if(!c.caido&&c.execucao)B.push(['exe','終','Confirmar queda']);
    if(!c.caido&&MOTOR.temC(c,'Derrubado'))G.push(['px','lev','起','Levantar']);
    if(!c.caido&&!c.mestreDe)G.push(['j1',c.jutsu1?'on':'','速',c.jutsu1?'Voltar às 2 ações':'Próximo jutsu em 1 ação']);
    if(!c.mestreDe)G.push(['lugar','','場','Levar pra outro lugar']);
    G.push(['px','lx','去','Tirar da luta'])}
  return `<div class="a7Bts">${B.map(([k,kj,n])=>`<button type="button" class="bt mini pri" data-a7="${k==='exe'?'px':'age'}" data-p="${k}" data-k="${k}" data-id="${esc(c.id)}"><i aria-hidden="true">${kj}</i>${n}</button>`).join('')}${G.map(([a,p,kj,n])=>`<button type="button" class="bt mini${a==='j1'&&p?' a7J1':''}"${a==='j1'?` aria-pressed="${!!p}"`:''} data-a7="${a}" data-p="${p}" data-id="${esc(c.id)}"><i aria-hidden="true">${kj}</i><small aria-hidden="true">${A7_CURTO[n]||n}</small><span>${n}</span></button>`).join('')}<span class="a7Mais"></span></div>${M&&!c.caido?`<div class="a7Cls">${botoesDeClasse(c)}</div>`:""}`;
}

/* ---------- de quem é a vez e o que dá pra fazer ---------- */
function a7Situacao(){
  const v=MOTOR.daVez(AR),M=ehMestre(),meus=a7Meus(),nomeV=v?a7Nome(v):'';
  if(!v)return {k:'parada',kj:'止',t:'Ninguém na vez',s:M?'Reinicie a ordem no menu Mais.':'O mestre está arrumando a ordem.'};
  if(AR.pausa)return {k:'pausada',kj:'止',t:'Luta pausada',s:M?'Os players não agem até você continuar. Vez de '+nomeV+'.':'O mestre parou a luta um instante.',bt:M?[['continua','Continuar','pri']]:[]};
  const p=M&&a7Pedido(v);
  if(p)return {k:'pedido',kj:'請',t:`${nomeV} pediu ${p.txt}`,s:p.alvos.map(a=>a.nome).join(', ')+(p.d?` · d20 ${p.d}${p.bx?(p.bx>0?' +':' −')+Math.abs(p.bx):''}`:''),bt:[['pedido','Resolver','pri'],['passa','Passar a vez','']]};
  const r=a7Restam(v),ac=r===1?'1 ação':r+' ações';
  if(M)return {k:'mestre',kj:'番',t:'Vez de '+nomeV,s:ac+(v.lado==='a'&&v.dono&&!liberado(v)?' · player travado':''),bt:[...(v.lado==='a'&&v.dono&&!liberado(v)?[['solta','Liberar','']]:[]),['passa','Passar a vez','pri']]};
  if(podeMexer(v)){
    if(!liberado(v))return {k:'espera',kj:'封',t:'É a sua vez',s:'Falta o mestre liberar.'};
    if(A7.enviado?.turno===turnoMesa(v))return {k:'enviado',kj:'送',t:'Jogada enviada',s:A7.enviado.txt+' · o mestre resolve agora'};
    return r?{k:'vez',kj:'番',t:'Sua vez',s:ac+' pra usar'}:{k:'espera',kj:'止',t:'Sem ações',s:'O mestre passa a vez.'}}
  const eu=a7Reator();
  if(eu)return A7.reacao?.turno===a7ChaveVez()?{k:'enviado',kj:A7_DEF[A7.reacao.tipo][0],t:'Reação enviada',s:`${A7_DEF[A7.reacao.tipo][1]} contra ${nomeV}`,bt:[['reage','Trocar','']]}
    :{k:'reage',kj:'守',t:'Você pode reagir',s:'Vez de '+nomeV,bt:[['reage','Reagir','pri']]};
  if(meus.length&&meus.every(c=>c.caido))return {k:'caido',kj:'倒',t:'Você caiu',s:rotulosQueda[meus[0].queda?.estado]||'Fora de combate'};
  return {k:'outro',kj:'観',t:'Vez de '+nomeV,s:meus.length?'Espere a sua vez.':'Você está assistindo.'};
}
const a7ChaveVez=()=>AR?[AR.id,AR.rodada,AR.vez].join('|'):'';
/* quem do player pode reagir agora: está de pé e quem age é do outro lado */
function a7Reator(){const v=MOTOR.daVez(AR);if(!v||AR.pausa||ehMestre()||window.__ESPECT)return null;return a7Meus().find(c=>!c.caido&&MOTOR.hostil(v,c))||null}

/* pedidos que os players mandaram pelo site viram um toque pro mestre (só o dono da ficha conta) */
function a7Eventos(c,re){
  const ini=c.nome+' · ';
  return eventosMesa.filter(e=>e.tipo==='chat'&&!A7.usados.has(e.id)&&Date.now()-e.em<6e5&&String(e.texto||'').startsWith(ini)&&(!c.dono||!e.perfil||e.perfil===c.dono)&&!AR.comb.some(o=>o.nome.length>c.nome.length&&o.nome.startsWith(c.nome)&&e.texto.startsWith(o.nome+' · ')))
    .map(e=>({e,m:re.exec(e.texto.slice(ini.length))})).filter(x=>x.m);
}
function a7Pedido(v){
  const L=a7Eventos(v,/^(.+) → (.+?)(?: · (?:d20 (\d{1,2})(?:, bônus ([+−]\d+))?|sem dado))?\. Aguardando/);
  const x=L.at(-1);if(!x)return null;
  const ult=(AR.log||[]).at(-1)?.em||0;if(x.e.em<ult-15000)return null;
  const [,txt,quem,d,bx]=x.m,nomes=quem.split(', '),alvos=AR.comb.filter(c=>nomes.includes(c.nome)&&!c.caido);
  return {id:x.e.id,txt,alvos,d:+d||0,bx:bx?parseInt(bx.replace('−','-'),10):0};
}
function a7ReacaoPedida(c){
  const x=a7Eventos(c,/^Reação: (.+?)(?: rank ([DCBAS]))? · d20 (\d{1,2})\./).at(-1);if(!x||Date.now()-x.e.em>18e4)return null;
  const tipo=Object.keys(MOTOR.DEFS).find(k=>MOTOR.DEFS[k]===x.m[1]);return tipo?{id:x.e.id,tipo,rank:x.m[2]||'C',d:+x.m[3],pedida:true}:null;
}

/* ---------- registro em tira ---------- */
function a7Log(){
  let L=AR.log||[];
  if(!ehMestre()){const fora=AR.comb.filter(c=>!a7Ve(c)).map(c=>c.nome),meus=a7Meus().map(c=>c.nome);
    /* player: sem anotação do mestre, sem nome de quem está escondido, sem defesa guardada de adversário */
    L=L.filter(l=>!/^\s*[✎✦]/.test(l.t)&&!fora.some(n=>n&&l.t.includes(n))&&(!/preparou|prepara|DT/.test(l.t)||meus.some(n=>l.t.includes(n))))}
  if(!ehMestre())L=L.filter(l=>!l.mestre);
  const G=[];for(const l of L){if(/^\s/.test(l.t)&&G.length)G.at(-1).d.push(l.t.trim());else G.push({t:l.t,d:[],em:l.em,r:l.r,mestre:l.mestre})}
  return G;
}
function a7Painel(g,i,ult){
  const S={'⏱':'刻','▶':'番','＋':'加','✎':'師','✦':'験','☁':'天','✸':'極','✚':'癒'},m=/^(\S)\s+(.*)$/.exec(g.t),kj=m&&/[^\w\s]/.test(m[1])?S[m[1]]||m[1]:'記',cab=m&&kj!=='記'?m[2]:g.t,tx=g.d.join(' ');
  const s=/CRÍTICO/.test(tx)?['crit','会心','Crítico']:/✔ Acertou/.test(tx)?['ok','命中','Acertou']:/▣/.test(tx)?['def','防御','Bloqueou']:/◐/.test(tx)?['ras','擦過','De raspão']:/✗ Errou/.test(tx)?['nao','空振','Errou']:/✗/.test(tx)?['def','回避','Escapou']:/✚/.test(tx)?['cura','治癒','Curou']:null;
  const n=[...tx.matchAll(/(?:Acertou|Raspão em|Bloqueado por|Bloqueio firme de) .+?: (\d+) de dano/g)].reduce((t,x)=>t+ +x[1],0),cu=/recupera (\d+) de vida/.exec(tx);
  return `<li class="${s?s[0]:''}"><i class="a7Lk" aria-hidden="true">${esc(kj)}</i><p>${esc(cab)}</p>${s?`<span class="a7Ls">${s[2]}${n?` <b>−${fmt(n)}</b>`:cu?` <b>+${fmt(+cu[1])}</b>`:''}</span>`:''}${g.d.length?`<details><summary>Ver a conta</summary>${g.d.map(x=>`<p>${esc(x)}</p>`).join('')}</details>`:''}</li>`;
}
function a7PintaReg(){
  const E=$('#a7Reg'),G=a7Log(),u=G.at(-1),ab=A7.regAberto;
  E.classList.toggle('aberto',ab);
  const abertas=new Set($$('details[open]',E).map(d=>d.dataset.i));
  if(a7Poe(E,`<button type="button" class="a7RegBt" data-a7="reg" aria-expanded="${ab}"><i aria-hidden="true">巻</i><span>${ab?'Registro da luta':u?esc(u.t.replace(/^\S\s+(?=\S)/,x=>/\w/.test(x)?x:'')):'A luta ainda não teve golpes.'}</span><em aria-hidden="true">${ab?'×':'▾'}</em></button>${ab?`<ol>${G.slice(-40).reverse().map(a7Painel).join('')||'<li><p>Nada ainda.</p></li>'}</ol><button type="button" class="bt mini" data-a7="copia">Copiar pro Discord</button>`:''}`))
    $$('details',E).forEach((d,i)=>{d.dataset.i=i;if(abertas.has(String(i)))d.open=true});
}

/* ---------- montagem da luta ---------- */
function a7PintaLobby(){
  const E=$('#a7Lob'),M=ehMestre(),V=AR.comb.filter(c=>a7Ve(c)&&!c.mestreDe),lado=(l,n,kj)=>{const L=V.filter(c=>c.lado===l);
    return `<section class="a7Lado ${l}"><h3><i aria-hidden="true">${kj}</i>${n}<em>${L.length}</em></h3><ul>${L.map(c=>`<li>${a7Foto(c)}<div><b>${esc(c.nome)}</b><small>${c.chefe?'Chefe · ':''}${M||podeMexer(c)?`nv ${a7Num(c.nv||1)} · ${fmt(c.vida)} de vida`:esc(tipoLutador(c)[1])}${c.escondido?' · escondido':''}</small></div>${M?`<button type="button" class="a7Ic" data-a7="lado" data-id="${esc(c.id)}" aria-label="Passar ${esc(c.nome)} pro outro lado" title="Trocar de lado">⇄</button><button type="button" class="a7Ic" data-a7="px" data-p="le" data-id="${esc(c.id)}" aria-label="Editar ${esc(c.nome)}" title="Editar">記</button><button type="button" class="a7Ic" data-a7="px" data-p="lx" data-id="${esc(c.id)}" aria-label="Tirar ${esc(c.nome)}" title="Tirar">×</button>`:''}</li>`).join('')||`<li class="vz">${l==='a'?'Nenhum aliado ainda.':'Nenhum inimigo ainda.'}</li>`}</ul></section>`};
  const fora=M?fichas.filter(f=>!f.morto&&!f.teste&&!AR.comb.some(c=>c.fichaId===f.id)):[],ok=V.some(c=>c.lado==='a')&&V.some(c=>c.lado==='i');
  a7Poe(E,`<header><small>${M?'Monte os dois lados':'A luta está sendo montada'}</small><h2>${esc(AR.nome)}</h2></header>
    <div class="a7Vs">${lado('a','Aliados','味')}<b class="a7VsKj" aria-hidden="true">対</b>${lado('i','Inimigos','敵')}</div>
    ${M?`${lobbyRegras()}${fora.length?`<div class="a7Fora"><h4>Fichas da mesa</h4><div>${fora.map(f=>`<button type="button" data-a7="entra" data-id="${esc(f.id)}"><img src="${esc(retratoDe(f,'menu'))}" alt=""><span>${esc(f.nome)}</span></button>`).join('')}</div></div>`:''}
    <footer><button type="button" class="bt" data-a7="chama">NPC, Cofre e bestiário</button><button type="button" class="bt" data-a7="clima">Clima e hora</button><button type="button" class="bt" data-a7="vermapa">Arrumar o mapa</button><label>Quem começa<select data-a7ini><option value="a"${AR.ini!=='i'?' selected':''}>Aliados</option><option value="i"${AR.ini==='i'?' selected':''}>Inimigos</option></select></label><button type="button" class="bt pri a7Comeca" data-a7="comeca"${ok?'':' disabled'}>${ok?'Começar a luta':'Falta um dos lados'}</button></footer>`:`<p class="a7Aguarda">O mestre está chamando os lutadores. A luta começa sozinha nesta tela.</p>`}`);
}
document.addEventListener('change',e=>{if(e.target.matches?.('[data-a7ini]')&&AR&&ehMestre()){AR.ini=e.target.value;salvaAR()}});

/* ---------- menu Mais em grupos (os botões são os mesmos; só mudam de lugar) ---------- */
const A7_MENU=[['Luta',['aProx','aDesfaz','arPausa','arOrdem','arAdd','abreElenco','arIni','arFecha']],['Players',['arLibTodos','arTravaTodos']],['Contas',['arCalc']],['Mapa',['arVerMesa']]];
const A7_ORD=A7_MENU.flatMap(x=>x[1]);
const A7_MKJ={aProx:'次',arPausa:'止',arOrdem:'序',arIni:'始',arAdd:'加',abreElenco:'衆',aDesfaz:'戻',arFecha:'終',arLibTodos:'解',arTravaTodos:'封',arLogBt:'巻',arCalc:'式',arVerMesa:'図'};
function a7Menu(){
  const L=$('#arena .grupoAcoesLista');if(!L||L.dataset.a7)return;L.dataset.a7=1;
  const extra=(k,kj,n)=>{const b=document.createElement('button');b.type='button';b.className='bt';b.dataset.a7='menu';b.dataset.k=k;b.dataset.kj=kj;b.textContent=n;return b};
  const cx={};for(const [n] of [...A7_MENU,['Mesa']]){const s=document.createElement('section');s.innerHTML=`<h4>${n}</h4><div></div>`;cx[n]=s}
  for(const b of [...L.children].sort((x,y)=>A7_ORD.indexOf(x.id)-A7_ORD.indexOf(y.id))){const g=A7_MENU.find(([,ids])=>ids.includes(b.id));if(A7_MKJ[b.id])b.dataset.kj=A7_MKJ[b.id];
    $('div',cx[g?g[0]:b.matches('.arAuto')?'Players':'Mesa']).append(b)}
  if(!ehMestre())$('#arVerMesa',L)?.remove(),$$('#arVerMesa',cx.Mapa).forEach(b=>b.remove()); /* o player sempre vê o mapa */
  if(ehMestre()){
    $('div',cx.Contas).append(extra('calc','算','Calculadora de combate'),extra('avan','全','Comandos avançados'));
    $('div',cx.Mapa).append(extra('clima','天','Clima e hora'),extra('cen','景','Trocar cenário'));
    $('div',cx.Players).append(extra('cheio','満','Encher vida e chakra'));
    $('div',cx.Mesa).append(extra('hub','新','Nova arena ou trocar'),extra('chat','話','Chat da mesa'),extra('xp','験','Experiência guardada'),extra('falas','声','Falas dos NPCs'))}
  for(const s of Object.values(cx))if($('div',s).children.length)L.append(s);
}

/* ---------- desenho geral ---------- */
function a7Pinta(){
  const S=$('#arena');if(!AR||!S.classList.contains('emBatalha')||S.hidden)return;
  const lobby=!(AR.ordem||[]).length,sit=lobby?null:a7Situacao();
  if(!lobby)A7.mapaLobby=false;
  S.classList.toggle('a7Lobby',lobby&&!A7.mapaLobby);S.classList.toggle('a7Arruma',lobby&&A7.mapaLobby);S.dataset.a7s=sit?.k||'lobby';
  a7Menu();
  {const u=mesaDoAR()?.fundo||'',v=/^(assets\/|data:image\/)/.test(u)?`url("${u.replace(/["\\\n]/g,'')}")`:'none';if(S.__chao!==v){S.__chao=v;S.style.setProperty('--a7chao',v)}}
  S.classList.toggle('a7SemMapa',!$('#arCorpo>.arMesa'));
  const topo=$('#arCorpo .arTopoInfo');
  if(topo&&!$('.a7Con',topo)){
    const off=navigator.onLine===false||NUVEM.esperando||NUVEM.falhas>0;
    if(off&&NUVEM.modo!=='artefato'&&location.protocol!=='file:'||navigator.onLine===false){const s=document.createElement('span');s.className='a7Con';s.setAttribute('role','status');s.textContent='Sem conexão: fica salvo aqui e sobe quando voltar';$('.arIdentidade',topo).after(s)}
  }else if(topo&&navigator.onLine!==false&&!NUVEM.esperando&&!(NUVEM.falhas>0))$('.a7Con',topo)?.remove();
  if(!$('#arCorpo .a7ElX')){const x=document.createElement('button');x.type='button';x.className='a7ElX bt mini';x.dataset.a7='elenco';x.textContent='Fechar combatentes';$('#arCorpo').append(x)}
  {const L=$('#mesaChatLateral');if(L?.children.length&&!$('.a7ChX',L)){const x=document.createElement('button');x.type='button';x.className='a7ChX bt mini';x.textContent='Fechar chat';x.dataset.mesaChat='';L.prepend(x)}}
  /* cartão de quem está escondido não fica nem no código da página do player */
  if(!ehMestre())$$('#arCorpo .arCampo [data-lc],#arHudAvancado option').forEach(el=>{const c=a7C(el.dataset.lc||el.value);if(c&&!a7Ve(c))el.remove()});
  if(lobby){a7PintaLobby();if(typeof sinoPinta==='function')sinoPinta(null);if(A7.mapaLobby)a7Poe($('#a7Vez'),'<i class="a7Kj" aria-hidden="true">図</i><div><b>Arrume o mapa</b><small>Arraste as peças pro lugar.</small></div><button type="button" class="bt mini pri" data-a7="vermapa">Pronto</button>');return}
  const vez=MOTOR.daVez(AR),M=ehMestre(),meus=a7Meus();
  const eu=M?vez:meus.find(c=>c.id===vez?.id)||meus.find(c=>!c.caido)||meus[0]||null;
  let alvo=a7C(A7.foco);if(!a7Ve(alvo)){alvo=null;A7.foco=null}
  if(!alvo&&vez&&vez.id!==eu?.id&&a7Ve(vez))alvo=vez;
  if(alvo&&alvo.id===eu?.id)alvo=null;
  a7Poe($('#a7Eu'),a7Dossie(eu||(!meus.length&&vez&&a7Ve(vez)?vez:null),'eu',M?'Na vez':eu?(eu.id===vez?.id?'Sua vez':'Você'):'Na vez'));
  a7Poe($('#a7Alvo'),a7Dossie(eu||meus.length||alvo?.id!==vez?.id?alvo:null,'alvo',alvo?.id===vez?.id?'Agindo agora':eu&&alvo?(M?'Selecionado':MOTOR.hostil(eu,alvo)?'Adversário':'Aliado'):'Lutador'));
  a7Rastro('#a7Eu',eu);a7Rastro('#a7Alvo',alvo);if(typeof sinoPinta==='function')sinoPinta(sit);
  for(const [s,c] of [['#a7Eu',eu],['#a7Alvo',alvo]]){const E=$(s);E.classList.toggle('vz',!c);E.dataset.lado=c?.lado||''}
  if(A7.foco&&A7.extrasDe===A7.foco){const h=$('#a7Alvo .a7Mais')||$('#a7Eu .a7Mais');h?.append(...A7.extras)}
  a7Poe($('#a7Vez'),`<i class="a7Kj" aria-hidden="true">${sit.kj}</i><div><b>${esc(sit.t)}</b><small>${esc(sit.s||'')}</small></div>${(sit.bt||[]).map(([k,n,c])=>`<button type="button" class="bt mini ${c}" data-a7="${k}">${n}</button>`).join('')}`);
  /* chefe aparece mais de uma vez na fila: só a primeira é a de agora (ou a próxima) */
  for(const cl of ['atual','prox'])$$('.ordemAtaque .turnoFicha.'+cl).slice(1).forEach(li=>{li.classList.remove(cl,'local');$('.turnoVez',li)?.remove()});
  a7Comandos(vez,sit);a7PintaReg();a7Tokens();
  if(escolhaGuia?.a7){if(a7GuiaVale())a7Guia();else fechaGuia()}
}
function a7Comandos(vez,sit){
  const a=vez&&podeAgir(vez)?vez:null,G=a?a7Grupos(a):null,r=a?a7Restam(a):0,reage=!!a7Reator();
  const mn=L=>{const v=(L||[]).map(p=>a7Info(a,p).ck).filter(x=>x>0);return v.length?fmt(Math.min(...v))+'+ ck':'1 ação'};
  const k=a&&movCusto(AR,a,0),T={
    soco:a?'1 ação':'',jutsu:a?mn(G.jut.filter(p=>p.nomeTec).length?G.jut.filter(p=>p.nomeTec):G.jut):'',defesa:reage?'Reagir':a?'sem custo':'',
    cura:a?mn(G.apo):'',item:a?(n=>n+(n===1?' pronto':' prontos'))(G.hab.filter(p=>!a7Util(p)).length-1+G.alem.length):'',
    mover:a?(k?.cobra?(k.andou>=k.livre?'gasta ação':Math.max(0,Math.floor((k.livre-k.andou)*10)/10).toString().replace('.',',')+' m livres'):'livre'):''};
  for(const b of $$('.a7Cmd')){const t=b.dataset.turno,liga=t==='defesa'?!!a||reage:t==='mover'||t==='item'?!!a:!!a&&r>0;
    b.setAttribute('aria-disabled',String(!liga));b.classList.toggle('viva',t==='defesa'&&reage);
    $('b',b).textContent=t==='defesa'&&reage&&!a?'Reagir':A7_TP[t].n;$('small',b).textContent=t==='defesa'&&reage&&!a?'fora da vez':liga?T[t]:'';
    b.classList.toggle('on',escolhaGuia?.tipo===t)}
}
{const rA=rArena;rArena=function(){const r=rA.apply(this,arguments);try{a7Pinta()}catch(e){console.error(e)}return r}}
{const pf=pintaFeedMesa;pintaFeedMesa=function(){const r=pf.apply(this,arguments);try{if(ehMestre()&&atual==='arena'&&AR)a7Pinta()}catch(e){}return r}}

/* ---------- cliques ---------- */
function a7Clique(e){
  const li=e.target.closest('.ordemAtaque [data-turno-id]');
  if(li){const id=li.dataset.turnoId;if(escolhaGuia&&selecionaGuia(id))return;A7.foco=id;a7Pinta();return}
  const b=e.target.closest('[data-a7]');if(!b)return;
  const id=b.dataset.id,c=a7C(id),k=b.dataset.a7;
  if(k==='diz')return toast(b.dataset.t);
  if(k==='abre'){const P=b.closest('#a7Eu,#a7Alvo'),on=!P.classList.contains('aberto');$$('#a7Eu,#a7Alvo').forEach(x=>x.classList.remove('aberto'));P.classList.toggle('aberto',on);return}
  if(k==='age'&&b.dataset.k==='sino')return sinoAbre();
  if(k==='age'){iniciaGuia(b.dataset.k);if(escolhaGuia)selecionaGuia(id);return}
  if(k==='px'){const o=$(`#arCorpo .arCampo [data-${b.dataset.p}="${CSS.escape(id)}"]`);if(o)o.click();else if(b.dataset.p==='le')editaLutador(c);return}
  if(k==='lugar')return abreMoverCamada([id]);
  if(k==='passa')return $('#aProx')?.click();
  if(k==='solta')return $(`#arCorpo .arCampo [data-lb="${CSS.escape(MOTOR.daVez(AR)?.id||'')}"]`)?.click();
  if(k==='continua')return $('#arPausa')?.click();
  if(k==='reage')return iniciaGuia('defesa');
  if(k==='pedido')return a7AbrePedido();
  if(k==='reg'){A7.regAberto=!A7.regAberto;a7PintaReg();return}
  if(k==='copia'){const t=a7Log().filter(g=>!g.mestre).slice(-15).flatMap(g=>[g.t,...(ehMestre()?g.d.map(x=>'   '+x):[])]).join('\n');navigator.clipboard?.writeText('```\n'+t+'\n```').then(()=>toast('Copiado'),()=>toast('Não deu pra copiar.'));return}
  if(k==='elenco')return $('#arCorpo').classList.remove('elencoAberto');
  if(k==='vermapa'){A7.mapaLobby=!A7.mapaLobby;a7Pinta();return}
  if(!ehMestre())return;
  if(k==='j1'){const c=a7C(id);if(!c)return;snapshot();if(c.jutsu1)delete c.jutsu1;else c.jutsu1=true;toast(c.jutsu1?'O próximo jutsu A ou S de '+c.nome+' sai em 1 ação':c.nome+' volta a pagar 2 ações');salvaAR();rArena();return}
  if(k==='comeca')return $('#arIni')?.click();
  if(k==='chama')return addLutador();
  if(k==='clima')return abreClima();
  if(k==='lado'&&c){snapshot();c.lado=c.lado==='a'?'i':'a';for(const M of [AR.mesa,...camadas().map(l=>l.mesa)])if(M?.pos)delete M.pos[c.id];salvaAR();rArena();return}
  if(k==='entra'){const f=fichas.find(x=>x.id===id);if(!f)return;snapshot();const L=lutadorDeFicha(f,'a');encheLutador(L);AR.comb.push(L);MOTOR.log(AR,`＋ ${f.nome} entrou na luta.`);salvaAR();rArena();return}
  if(k==='menu'){const m=b.dataset.k,d=$('#arFerramentas');if(d)d.open=false;
    if(m==='calc'||m==='avan'){const x=$(m==='calc'?'#acoesTurno':'#arAvancado');x.hidden=false;x.open=true;return}
    if(m==='hub')return novaLuta();if(m==='chat')return $('[data-mesa-chat]').click();
    if(m==='clima')return abreClima();if(m==='xp')return abreXp();if(m==='falas')return abreFalas();
    $(m==='cen'?'#aMestreCen':'#aMestreCheio')?.click()}
}
/* fecha o menu e o painel aberto tocando fora */
document.addEventListener('pointerdown',e=>{const d=$('#arFerramentas');if(d?.open&&!d.contains(e.target))d.open=false;
  if(!e.target.closest?.('#a7Eu,#a7Alvo'))$$('#a7Eu.aberto,#a7Alvo.aberto').forEach(x=>x.classList.remove('aberto'))});

/* ======================= AÇÃO GUIADA ======================= */
/* o que cada comando custa, faz e por que está travado */
/* golpe que uma perk ou a classe deixou sem gastar ação */
const a7Brinde=(a,p)=>p.tipo==='jutsu'&&(a.semSelosProx||a.par&&!a.par.j)||p.tipo==='genjutsu'&&a.instantaneo===2||p.tipo==='arma'&&!!a.selada;
const a7TemBrinde=a=>!!(a.semSelosProx||a.par&&!a.par.j||a.instantaneo===2||a.selada);
function a7Info(a,p){
  const rk=p.rank||'C',ac={...p,autor:a.id,rank:rk,maestria:p.maestria||'Intermediário',alvos:[]},ck=MOTOR.custoAcao(a,ac);let pede=p.livre||a7Brinde(a,p)?0:MOTOR.acoesPede(a,ac),vida=MOTOR.vidaPaga(a,ac)||0;
  const num=[...A7_ATQ,'cura','escudo'].includes(p.tipo)&&!MOTOR.efeitoJutsu(ac).semDano?Math.round((MOTOR.danoBase(a,p.tipo,rk,p)||0)*(MOTOR.efeitoJutsu(ac).mult||1)):0;
  const nat=p.nomeTec?naturezaJutsu(infoJutsu(p.nomeTec)):'',kj=p.tipo==='jutsu'||p.tipo==='genjutsu'||p.tipo==='controle'?JT_KAN[nat]||JT_KAN[p.elem]||(p.tipo==='genjutsu'?'幻':'術'):p.armadilha?'罠':p.folha?'葉':p.bisturi?'医':p.estilo?'剣':p.distancia&&p.tipo==='arma'?'投':({soco:'拳',arma:'刃',tecnica:'撃',cura:'癒',escudo:'盾',plano:'巻',leitura:'読',alem:'極',apoio:'援',soltar:'縛',tratar:'医'})[p.tipo]||(p.item?'具':p.perkNome?'技':JT_KAN[nat]||'技');
  /* pro mestre, faltar 1 ação não trava o jutsu: ele sai com a que sobrou */
  const so1=ehMestre()&&!+p.acoes&&pede===2&&a7Restam(a)===1;if(so1)pede=1;
  let trava=rotuloRecarga(a,ac);
  if(!trava&&p.perkNome&&usoPerk(p.perkNome,MOTOR.perk(a,p.perkNome))==='p')trava='Passiva: já vale sozinha';
  /* o que depende do alvo o motor confere na hora; aqui só o que já dá pra saber */
  if(!trava){const e=MOTOR.requisitoTecnica(AR,a,ac);if(e&&!/^(Escolha|Esta técnica se aplica)/.test(e))trava=e.replace(/\.$/,'')}
  if(!trava&&a.soCorpo&&(!['soco','arma','tecnica'].includes(p.tipo)||p.distancia))trava='Só na mão agora';
  if(!trava&&pede>a7Restam(a))trava=a7Restam(a)?`Pede ${pede} ações`:'Sem ações';
  if(!trava&&ck>a.ck&&MOTOR.vidaPorChakra(a,p.tipo,ck)===null)trava='Falta chakra';
  return {ck,num,pede,so1,vida,kj,cor:EL_COR[nat]||EL_COR[p.elem]||p.cor||'',selo:kj&&(kj===JT_KAN[nat]||kj===JT_KAN[p.elem])?elSelo(kj===JT_KAN[nat]?nat:p.elem):'',trava,rk:p.nomeTec&&p.rank?p.rank:''};
}
/* quem pode ser alvo de cada comando */
function a7Pode(a,p,c){
  if(!visivelArena(c)||camadaDe(c)!==camadaDe(a))return false;
  if(A7_ATQ.includes(p.tipo)||['controle','leitura'].includes(p.tipo))return MOTOR.hostil(a,c);
  if(['cura','escudo'].includes(p.tipo))return !MOTOR.hostil(a,c);
  if(p.tipo==='tratar')return a.lado===c.lado;
  if(a7Mira(p))return MOTOR.hostil(a,c);
  if(p.tipo==='apoio')return a.lado===c.lado&&(!JT_TATICOS[p.nomeTec]?.soProprio||a.id===c.id)&&(p.nomeTec!=='Transferência de Chakra'||a.id!==c.id);
  return p.tipo==='habil';
}
const a7Mira=p=>{if(p.tipo!=='habil'||!p.nomeTec||p.item||p.perkNome)return false;const e=MOTOR.efeitoJutsu(p);return !!(e.drena||e.resiste)};
const a7Util=p=>p.tipo==='habil'&&!p.perkNome&&!p.item&&!!MOTOR.catalogo(p.nomeTec);
const a7SemAlvo=p=>['plano','alem','soltar'].includes(p.tipo)||!!MOTOR.efeitoJutsu(p).sombra,a7AlvoLivre=p=>p.tipo==='habil'&&!a7Mira(p),a7TemDado=p=>A7_ATQ.includes(p.tipo)||p.tipo==='controle';
const a7Igual=(x,y)=>!!x&&!!y&&x.k===y.k&&x.n===y.n;
const a7GuiaVale=()=>{const g=escolhaGuia,a=a7C(g?.a);if(!a||a.caido)return false;return g.reacao?g.vez===a7ChaveVez():podeAgir(a)&&turnoMesa(a)===g.turno};

iniciaGuia=function(tipo){
  fechaGuia();
  if(!AR||window.__ESPECT)return;
  const v=MOTOR.daVez(AR);
  if(tipo==='defesa'&&!(v&&podeAgir(v))){const r=a7Reator();if(r){escolhaGuia={a7:1,tipo,reacao:true,a:r.id,vez:a7ChaveVez(),d:'',bx:0,dk:'esquiva',rank:'C',passo:'dado'};return a7AbreGuia()}}
  if(!v||!podeAgir(v))return toast(v?'Aguarde sua vez · vez de '+a7Nome(v)+'.':'Luta não iniciada.');
  if(tipo==='mover')return a7Mover(v);
  if(a7Restam(v)<1&&!a7TemBrinde(v)&&!['item','defesa'].includes(tipo))return toast('Sem ações neste turno.');
  A7.mover=null;a7GuiaDe(v,tipo);
};
function a7GuiaDe(a,tipo){
  const ops=tipo==='defesa'?[]:(G=>[...A7_TP[tipo].g.flatMap(k=>G[k].filter(p=>k!=='hab'||!a7Util(p)).map(p=>({...p,gr:k}))),...(tipo==='jutsu'?G.hab.filter(a7Util).map(p=>({...p,gr:'util'})):[])])(a7Grupos(a));
  if(tipo==='jutsu'){const conhece=ops.filter(p=>p.nomeTec);ops.sort((x,y)=>!!y.nomeTec-!!x.nomeTec);if(!ops.length&&!conhece.length)return toast('Nenhum jutsu disponível nesta ficha.')}
  const passiva=p=>p.perkNome&&usoPerk(p.perkNome,MOTOR.perk(a,p.perkNome))==='p'?1:0;if(tipo==='item')ops.sort((x,y)=>passiva(x)-passiva(y));
  const ult=ops.find(p=>p.k+p.n===A7.ultCmd[a.id+tipo]),cmd=ult||ops.find(p=>!a7Info(a,p).trava)||ops[0]||{};
  const ant=dadoMesaAtual(a);
  escolhaGuia={a7:1,tipo,a:a.id,turno:turnoMesa(a),opcoes:ops,cmd,alvo:null,alvos:[],varios:false,def:{},d:ant&&!ehMestre()?ant.valores[0]:'',rolado:!!ant,bx:0,q:'',fl:'',dk:'bloqueio',passo:tipo==='defesa'?'dado':a7SemAlvo(cmd)?'jeito':'alvo'};
  const f=a7C(A7.foco);if(f&&tipo!=='defesa'&&a7Pode(a,cmd,f)){a7PoeAlvo(f.id)}
  else if(tipo==='cura'&&a7Pode(a,cmd,a)&&AR.comb.filter(c=>a7Pode(a,cmd,c)).length===1)a7PoeAlvo(a.id);
  else if(tipo==='item')escolhaGuia.passo='jeito';
  a7AbreGuia();
}
function a7AbreGuia(){bandeja.hidden=false;bandeja.__q='';a7Guia();a7Pinta();if(!a7Pequena())$('.sairGuia',bandeja)?.focus({preventScroll:true})}
function a7PoeAlvo(id){
  const g=escolhaGuia;
  if(g.varios)g.alvos=g.alvos.includes(id)?g.alvos.filter(x=>x!==id):[...g.alvos,id];else g.alvos=[id];
  g.alvo=g.alvos[0]||null;
  for(const x of g.alvos)if(!g.def[x]){const c=a7C(x),p=ehMestre()&&a7ReacaoPedida(c);
    g.def[x]=p?{...p}:c.defesaPreparada?{tipo:'bloqueio',d:c.defesaPreparada,pronta:true}:{tipo:'nenhuma',d:''}}
  if(!g.varios)g.passo=g.tipo==='soco'||g.escolheu?'dado':'jeito';
}
selecionaGuia=function(id){
  const g=escolhaGuia;if(!g)return false;
  if(!a7GuiaVale()){fechaGuia();a7Pinta();return true}
  const a=a7C(g.a),c=a7C(id);
  if(g.reacao||g.tipo==='defesa'){if(ehMestre()&&g.tipo==='defesa'&&c&&visivelArena(c)){g.a=id;g.turno=turnoMesa(c);a7Guia();return true}if(id!==g.a)toast('Aqui você prepara a sua própria defesa.');return true}
  if(!c||!visivelArena(c))return true;
  if(!a7Pode(a,g.cmd,c)){
    /* o alvo não serve pro golpe escolhido, mas serve pra outro da mesma lista */
    const o=!g.escolheu&&g.opcoes.find(p=>a7Pode(a,p,c)&&!a7Info(a,p).trava);
    if(!o){toast(a7SemAlvo(g.cmd)?'Essa técnica não pede alvo.':MOTOR.hostil(a,c)?'Escolha um aliado.':'Escolha um adversário.');return true}
    g.cmd=o}
  a7PoeAlvo(id);A7.foco=id;a7Guia();a7Pinta();return true;
};
fechaGuia=function(){
  const foco=bandeja.contains(document.activeElement)&&escolhaGuia?.tipo;
  escolhaGuia=null;bandeja.hidden=true;bandeja.replaceChildren();bandeja.className='';
  $$('.a7Cmd.on').forEach(b=>b.classList.remove('on'));a7Tokens();
  if(foco)$(`[data-turno="${foco}"]`)?.focus({preventScroll:true});
};

/* desenho da folha: 1 alvo, 2 jeito, 3 dado. No PC os três ficam lado a lado; no celular, um por vez */
function a7Guia(){
  const g=escolhaGuia,a=a7C(g.a),T=A7_TP[g.tipo],p=g.cmd,def=g.reacao||g.tipo==='defesa';
  const al=g.alvos?.map(a7C).filter(Boolean)||[],ps=def?[]:[['alvo','Quem',a7SemAlvo(p)?'Você':al.map(c=>c.nome).join(', ')||'Escolher'],['jeito','Como',p.n||'Escolher'],['dado',a7TemDado(p)?'Dado':'Confirmar',a7TemDado(p)?(g.d||'d20'):'Pronto']];
  const rol=$('.a7gLista',bandeja)?.scrollTop||0,rolA=$('.a7gAlvos',bandeja)?.scrollLeft||0,foco=document.activeElement&&bandeja.contains(document.activeElement)?document.activeElement.name||'':'';
  bandeja.className='a7G'+(def?' a7Gd':'');bandeja.dataset.passo=g.passo;
  const pares=ehMestre()&&!def?AR.comb.filter(c=>!c.caido&&(c.id===MOTOR.daVez(AR)?.id||c.mestreDe===MOTOR.daVez(AR)?.id)):AR.comb.filter(c=>!def&&!c.caido&&podeAgir(c)&&MOTOR.turnoDe(AR,c));
  bandeja.innerHTML=`<header class="a7gCab"><div class="alcaPainel" aria-hidden="true"></div><i aria-hidden="true">${T.kj}</i><div><h3>${g.reacao?'Reagir':T.n}</h3><small>${esc(a.nome)}${def?'':` · ${fmt(a.ck)} de chakra`}</small></div>
      ${pares.length>1?`<label class="a7gQuem">Quem age<select data-g="autor">${pares.map(c=>`<option value="${esc(c.id)}"${c.id===a.id?' selected':''}>${esc(c.nome)}</option>`).join('')}</select></label>`:''}
      ${ps.length?`<nav aria-label="Passos">${ps.map(([k,n,v],i)=>`<button type="button" data-g="passo" data-k="${k}" class="${g.passo===k?'on':''}" aria-current="${g.passo===k?'step':'false'}"><em>${i+1}</em><span><small>${n}</small><b>${esc(v)}</b></span></button>`).join('')}</nav>`:''}
      <button type="button" class="bt mini sairGuia" aria-label="Fechar">×</button></header>
    <form class="a7gCorpo" novalidate>${def?a7SecDefesa(a,g):`<section class="a7gS s-alvo"><h4><em>1</em>${a7SemAlvo(p)?'Vale em você':'Quem é o alvo?'}</h4>${a7SecAlvo(a,g)}</section>
      <section class="a7gS s-jeito"><h4><em>2</em>${g.tipo==='soco'?'Com que golpe?':g.tipo==='item'?'O que você usa?':'Qual técnica?'}</h4>${a7SecJeito(a,g)}</section>
      <section class="a7gS s-dado">${a7SecDado(a,g)}</section>`}</form>`;
  $('.sairGuia',bandeja).onclick=()=>{fechaGuia();a7Pinta()};gestoFechar(bandeja,()=>{fechaGuia();a7Pinta()});
  const F=$('form',bandeja);F.onsubmit=a7Envia;
  const L=$('.a7gLista',bandeja);if(L)L.scrollTop=rol;const LA=$('.a7gAlvos',bandeja);if(LA)LA.scrollLeft=rolA;
  if(foco)F.elements[foco]?.focus?.({preventScroll:true});
  if(!def)a7Conta();a7Tokens();
}
function a7SecAlvo(a,g){
  const p=g.cmd;if(a7SemAlvo(p))return `<p class="a7gNota">${esc(p.n)} não pede alvo. Confira e confirme.</p>`;
  const L=AR.comb.filter(c=>a7Pode(a,p,c)).sort((x,y)=>a7Dist(a,x)-a7Dist(a,y)),area=[...A7_ATQ,'escudo'].includes(p.tipo)&&L.length>1;
  const golpes=g.tipo==='soco'?`<div class="a7gGolpes" role="group" aria-label="Golpe">${g.opcoes.map((o,i)=>{const f=a7Info(a,o);return `<button type="button" data-g="cmd" data-i="${i}" class="${a7Igual(o,p)?'on':''}"${f.trava?' data-trava="1"':''}><i aria-hidden="true">${f.kj}</i>${esc(o.n)}</button>`}).join('')}</div>`:'';
  return `${golpes}<div class="a7gAlvos">${L.map(c=>`<button type="button" data-g="alvo" data-id="${esc(c.id)}" class="${g.alvos.includes(c.id)?'on':''} ${c.lado}" aria-pressed="${g.alvos.includes(c.id)}">${a7Foto(c)}<span><b>${esc(c.nome)}</b>${a7Barra(c)}<small>${c.id===a.id?'você':a7Metros(a,c)||'sem posição'}${c.cond.length?' · '+c.cond.map(k=>a7KjCond(k.n)).join(''):''}</small></span></button>`).join('')||`<p class="a7gNota">Ninguém ao alcance desse comando neste lugar.</p>`}</div>
    <div class="a7gPeA">${area?`<button type="button" class="bt mini${g.varios?' pri':''}" data-g="varios" aria-pressed="${g.varios}">Mais de um alvo</button>`:''}${a7AlvoLivre(p)?'<small>Alvo opcional.</small>':''}${g.varios?'':'<small class="a7gToque">Ou toque na peça no mapa.</small>'}${g.varios&&g.alvos.length?'<button type="button" class="bt mini pri a7gSegue" data-g="passo" data-k="dado">Seguir</button>':''}</div>`;
}
function a7SecJeito(a,g){
  const p=g.cmd,q=semAcento(g.q),FL=g.tipo==='jutsu'?[['jutsu','Ataque'],['genjutsu','Genjutsu'],['controle','Controle'],['util','Utilidade'],['livre','Livre']]:g.tipo==='cura'?[['cura','Cura'],['escudo','Escudo'],['apoio','Apoio'],['tratar','Tratar']]:g.tipo==='item'?[['item','Itens'],['perk','Perks'],['alem','Além do Limite']]:[];
  const bate=(o,k)=>k==='livre'?!o.nomeTec:k==='item'?!!o.item:k==='perk'?!!o.perkNome:k==='alem'?o.gr==='alem':k==='util'?o.gr==='util':o.tipo===k&&(g.tipo!=='jutsu'||!!o.nomeTec);
  const fl=FL.filter(([k])=>g.opcoes.some(o=>bate(o,k))),L=g.opcoes.map((o,i)=>[o,i]).filter(([o])=>(!g.fl||bate(o,g.fl))&&(!q||semAcento(o.n+' '+(o.sub||'')).includes(q)));
  const muitos=g.opcoes.length>6;
  return `${muitos?`<div class="a7gBusca"><input type="search" name="q" value="${esc(g.q)}" placeholder="Buscar" aria-label="Buscar técnica">${fl.length>1?`<div role="group" aria-label="Filtrar">${fl.map(([k,n])=>`<button type="button" data-g="fl" data-k="${k}" class="${g.fl===k?'on':''}" aria-pressed="${g.fl===k}">${n}</button>`).join('')}</div>`:''}</div>`:''}
    <div class="a7gLista">${L.map(([o,i])=>{const f=a7Info(a,o);return `<button type="button" data-g="cmd" data-i="${i}" class="a7gT${a7Igual(o,p)?' on':''}"${f.trava?' data-trava="1"':''}${f.cor?` style="--el:${esc(f.cor)}"`:''} aria-pressed="${a7Igual(o,p)}">${f.selo||`<i aria-hidden="true">${esc(f.kj)}</i>`}<span><b>${esc(o.n)}</b><small>${f.trava?`<em>${esc(f.trava)}</em>`:esc(o.perkNome||o.item||!o.nomeTec?o.sub||'':(o.sub||'').split(' · ').slice(0,2).join(' · '))}</small></span><u>${f.num?`<b>${fmt(f.num)}</b>`:''}${f.ck?`<small>${fmt(f.ck)} ck</small>`:''}${f.pede!==1?`<small class="ac">${f.pede?f.pede+' ações':'sem ação'}</small>`:''}${f.vida?`<small class="vd">−${fmt(f.vida)} vida</small>`:''}</u></button>`}).join('')||'<p class="a7gNota">Nada com esse nome.</p>'}</div>
    ${a7Ajustes(a,g)}`;
}
/* escolhas que só alguns golpes têm: rank e elemento do livre, estilo da lâmina, folha, bisturi */
function a7Ajustes(a,g){
  const f1=a7Info(a,{...g.cmd,...(g.rank&&!g.cmd.nomeTec?{rank:g.rank}:{})}),p=g.cmd,cl=a.st.cls,B=[],sel=(k,n,L,v)=>`<label>${n}<select data-g="aj" data-k="${k}">${L.map(([x,t])=>`<option value="${x}"${x===v?' selected':''}>${t}</option>`).join('')}</select></label>`,chk=(k,n)=>`<label class="a7gChk"><input type="checkbox" data-g="aj" data-k="${k}"${g[k]?' checked':''}> ${n}</label>`;
  if(!p.nomeTec&&['jutsu','genjutsu','tecnica','cura','escudo'].includes(p.tipo))B.push(sel('rank','Rank',Object.keys(MOTOR.RKM).map(r=>[r,r]),g.rank||p.rank||'C'));
  if(!p.nomeTec&&p.tipo==='jutsu')B.push(sel('elem','Elemento',[['','Nenhum'],...ELEM_K.map(e=>[e,EL[e]])],g.elem||''));
  if(ehMestre()&&['A','S'].includes(p.nomeTec?(infoJutsu(p.nomeTec)?.[2]||p.rank):g.rank||p.rank)&&['jutsu','genjutsu','tecnica','cura','escudo','apoio','controle','habil'].includes(p.tipo)&&!p.item&&!p.perkNome&&!p.livre)B.push(sel('acoes','Ações',[['',f1.so1?'1 ação (só sobrou 1)':a.jutsu1?'1 ação (liberado)':'Pela maestria'],['1','1 ação'],['2','2 ações']],String(g.acoes||'')));
  if(cl==='tai'&&p.tipo==='tecnica'&&!a.usos?.folha)B.push(chk('folha','Folha Rodopiante'));
  if(cl==='iya'&&['arma','tecnica'].includes(p.tipo)&&!a.usos?.bisturi)B.push(chk('bisturi','Bisturi de Chakra'));
  if(cl==='iya'&&p.tipo==='cura'&&(a.st.assin||0)>=1){if(g.limpa===undefined)g.limpa=true;B.push(chk('limpa','Tirar veneno e condições'))}
  if(p.tipo==='jutsu'&&MOTOR.podeForma(a,p.maestria||'Intermediário'))B.push(sel('forma','Forma',[['','A do jutsu'],...Object.entries(MOTOR.FORMAS).map(([k,n])=>[k,n+(k==='barreira'?' (vira escudo)':k==='projetil'?' (1 alvo)':' (extras 50%)')])],g.forma||''));
  if(p.tipo==='jutsu'&&g.alvos.length>1&&MOTOR.perk(a,'Explosão em Área')&&!['cone','linha','esfera'].includes(g.forma)){if(g.explosao===undefined)g.explosao=true;B.push(chk('explosao','Explosão em Área: em volta leva '+[0,50,70,100][MOTOR.perk(a,'Explosão em Área')]+'%'))}
  if(pedeQuantia(a,p))B.push(`<label>${p.perkNome?'Quanto passar (vazio: o máximo)':'Quanto recupera (o mestre define)'}<input type="number" min="0" inputmode="numeric" data-g="aj" data-k="quantia" value="${esc(g.quantia||'')}"></label>`);
  if(p.tipo==='tratar'){const al=a7C(g.alvos[0])||a,q=al.cond.map(k=>k.n).filter(n=>MOTOR.trataveis(a).includes(n));if(!q.includes(g.cond))g.cond=q[0]||'';B.push(q.length?sel('cond','Condição de '+esc(al.nome),q.map(n=>[esc(n),esc(n)]),g.cond):`<p class="a7gTxt">${esc(al.nome)} não tem condição que ${esc(a.nome)} saiba tratar.</p>`)}
  if(p.txt)B.push(`<p class="a7gTxt">${esc(p.txt)}</p>`);
  for(const t of [MOTOR.lembreteJutsu(p),...(A7_ATQ.includes(p.tipo)?lembretesDeClasse(a):[])].filter(x=>x&&!String(p.txt||'').includes(x)))B.push(`<p class="a7gTxt a7gLem">${esc(t)}</p>`);
  return B.length?`<div class="a7gAj">${B.join('')}</div>`:'';
}
const A7_D20='<svg viewBox="0 0 100 100" aria-hidden="true"><path class="f" d="M50 3 93 27v46L50 97 7 73V27z"/><path class="t" d="M50 18 79 66H21z"/><path class="l" d="M50 3v15M93 27 79 66M7 27l14 39M50 97 21 66M50 97l29-31M7 73l14-7M93 73l-14-7M50 18l43 9M50 18 7 27"/></svg>';
/* lados do dado de quem está rolando: 20, ou mais quando a marca especial está valendo */
const a7Lados=g=>MOTOR.dadoDe(a7C(g.a),g.reacao||g.tipo==='defesa'?'def':'atk');
function a7Dado(g,rot){
  const dc=dadoOrigem()==='dc',fc=a7Lados(g);
  return `<div class="a7gDado"><button type="button" class="a7D20${+g.d===20?' n20':+g.d===1?' n1':''}" name="rolar"${dc?' disabled':''} aria-label="${dc?`d${fc} do Discord`:`Rolar o d${fc}`}">${A7_D20}<b>${g.d||'?'}</b></button>
    <div><div class="a7gOrig" role="group" aria-label="De onde sai o dado"><button type="button" data-g="orig" data-k="site" class="${dc?'':'on'}" aria-pressed="${!dc}">Pelo site</button><button type="button" data-g="orig" data-k="dc" class="${dc?'on':''}" aria-pressed="${dc}">Pelo Discord</button></div>
    <label>${dc?'O que saiu':'Ou digite'}<input name="d" type="number" inputmode="numeric" min="1" max="${fc}" value="${esc(g.d)}" placeholder="d${fc}"></label></div></div>`;
}
function a7SecDado(a,g){
  const p=g.cmd,M=ehMestre(),al=g.alvos.map(a7C).filter(Boolean),f=a7Info(a,{...p,...(g.rank&&!p.nomeTec?{rank:g.rank}:{}),acoes:+g.acoes||0}),ck=g.rank&&!p.nomeTec?a7Info(a,{...p,rank:g.rank}).ck:f.ck,falta=!al.length&&!a7SemAlvo(p)&&!a7AlvoLivre(p);
  const pagar=`<p class="a7gPaga"><span>Paga</span> ${f.pede?f.pede===1?'1 ação':f.pede+' ações':'nenhuma ação'}${f.vida?` e <b class="vd">${fmt(f.vida)}</b> da própria vida`:''}${ck?` e <b>${fmt(ck)}</b> de chakra <small>(tem ${fmt(a.ck)})</small>`:''}${ck>a.ck&&MOTOR.vidaPorChakra(a,p.tipo,ck)?` <small>O que falta sai da vida: ${fmt(MOTOR.vidaPorChakra(a,p.tipo,ck))}.</small>`:''}</p>`;
  const temD=a7TemDado(p);
  return `<div class="a7gCol"><h4><em>3</em>${temD?'O dado':'Confirme'}</h4>${temD?a7Dado(g):`<p class="a7gNota">${esc(p.n||'')} não rola dado.</p>`}
      ${A7_ATQ.includes(p.tipo)?`<div class="a7gBonus" data-bonus></div><div class="a7gBx"><span>Bônus extra</span><button type="button" data-g="bx" data-v="-1" aria-label="Menos um">−</button><input name="bx" type="number" value="${a7Num(g.bx)}" aria-label="Bônus extra"><button type="button" data-g="bx" data-v="1" aria-label="Mais um">+</button></div>`:''}${pagar}</div>
    <div class="a7gCol">${M&&a7TemDado(p)&&al.length?al.map((c,i)=>a7DefAlvo(a,p,c,g,i)).join(''):''}
      <output class="a7gPrev" aria-live="polite"></output>
      <div class="a7gFim"><button class="bt pri a7gVai" name="vai"${falta||f.trava?' disabled':''}>${falta?'Escolha o alvo':f.trava?esc(f.trava):M?'Aplicar':'Confirmar'}</button>${M&&temD&&al.length?'<button class="bt" name="errou" title="Decidir que o golpe errou, sem contar o dado">Errou</button>':''}</div></div>`;
}
/* só as defesas que o motor aceita; na reação, sem saber o golpe, junta as de golpe físico e as de jutsu */
const a7Defs=(a,p,c)=>p?MOTOR.defesasDe(AR,c,p,a):[...new Set([...MOTOR.defesasDe(AR,c,{tipo:'soco'},a),...MOTOR.defesasDe(AR,c,{tipo:'jutsu'},a)])].filter(k=>k!=='negar'||!MOTOR.temC(c,'Chakra bloqueado'));
function a7DefAlvo(a,p,c,g,i){
  const L=a7Defs(a,{...a7Acao(),def:undefined},c),d0=g.def[c.id]||{tipo:'nenhuma'},d=L.includes(d0.tipo)?d0:(g.def[c.id]={tipo:'nenhuma',d:''}),dc=dadoOrigem()==='dc';
  return `<fieldset class="a7gDef"><legend>Defesa de ${esc(c.nome)}${d.pedida?' <em>pedida pelo player</em>':d.pronta?' <em>já preparada</em>':''}</legend>
    <div class="a7gDk" role="group">${L.map(k=>`<button type="button" data-g="dk" data-id="${esc(c.id)}" data-k="${k}" class="${d.tipo===k?'on':''}" aria-pressed="${d.tipo===k}" title="${esc(A7_DEF[k]?.[2]||'')}"><i aria-hidden="true">${A7_DEF[k]?.[0]||'守'}</i>${esc(k==='nenhuma'?'Nada':A7_DEF[k]?.[1]||MOTOR.DEFS[k])}</button>`).join('')}</div>
    <div class="a7gDd"${['nenhuma','madeira','muralha'].includes(d.tipo)?' hidden':''}><label>d${MOTOR.dadoDe(c,'def')} da defesa<input name="${i?'def'+i:'def'}" data-def="${esc(c.id)}" type="number" inputmode="numeric" min="1" max="${MOTOR.dadoDe(c,'def')}" value="${esc(d.d||'')}" placeholder="${dc?'Discord':'rola sozinho'}"></label>${dc?'':`<button type="button" class="bt mini" data-g="rdef" data-id="${esc(c.id)}">Rolar</button>`}${d.tipo==='negar'?`<label>Rank gasto<select data-g="drk" data-id="${esc(c.id)}">${Object.keys(MOTOR.RKM).map(r=>`<option${r===(d.rank||'C')?' selected':''}>${r}</option>`).join('')}</select></label>`:''}${d.tipo==='esquiva'&&MOTOR.temC(c,'Cego')&&!MOTOR.perk(c,'Sensor')?`<label class="a7gChk"><input type="checkbox" data-g="sente" data-id="${esc(c.id)}"${d.sente?' checked':''}> Cego: ouve ou sente o golpe</label>`:''}</div></fieldset>`;
}
function a7SecDefesa(a,g){
  const at=g.reacao?MOTOR.daVez(AR):null,L=g.reacao?a7Defs(at,null,a).filter(k=>k!=='nenhuma'):['bloqueio'];if(!L.includes(g.dk))g.dk=L[0];
  const b=MOTOR.bonusDefesa(AR,a,g.dk,g.bx||0,at,{previa:true,tipoAtaque:g.dk==='negar'?'jutsu':'soco'});
  return `<section class="a7gS s-jeito"><h4><em>1</em>${g.reacao?`Como reagir a ${esc(a7Nome(at))}?`:'Preparar a guarda'}</h4><div class="a7gReac">${L.map(k=>`<button type="button" data-g="reac" data-k="${k}" class="${g.dk===k?'on':''}" aria-pressed="${g.dk===k}"><i aria-hidden="true">${A7_DEF[k][0]}</i><b>${A7_DEF[k][1]}</b><small>${A7_DEF[k][2]}</small></button>`).join('')}</div>
      ${g.reacao?'':'<p class="a7gNota">O dado fica guardado e vale contra o próximo ataque. Não gasta ação.</p>'}${g.dk==='negar'?`<div class="a7gAj"><label>Rank do jutsu que você gasta<select data-g="rkr">${Object.keys(MOTOR.RKM).map(r=>`<option${r===g.rank?' selected':''}>${r}</option>`).join('')}</select></label></div>`:''}</section>
    <section class="a7gS s-dado"><div class="a7gCol"><h4><em>2</em>O dado</h4>${a7Dado(g)}</div><div class="a7gCol"><div class="a7gBonus">${a7Bonus(b,g.d)}</div><div class="a7gFim"><button class="bt pri a7gVai" name="vai">${ehMestre()?'Guardar defesa':g.reacao?'Avisar o mestre':'Confirmar'}</button></div></div></section>`;
}
const a7Bonus=(b,d,n=escolhaGuia?a7Lados(escolhaGuia):20)=>`<p class="a7gSoma"><span>${d?`d${n} <b>${+d}</b>`:'d'+n}</span><span class="${b.b<0?'neg':''}">${b.b<0?'−':'+'}<b>${Math.abs(b.b)}</b></span>${d?`<span>= <b>${Math.max(0,+d+b.b)}</b></span>`:''}</p>${b.nota.length?`<ul>${b.nota.map(n=>`<li class="${/^[−-]/.test(n)?'neg':''}">${esc(n)}</li>`).join('')}</ul>`:'<p class="a7gNota">Sem bônus neste dado.</p>'}`;

/* monta a ação do jeito que o motor espera (a mesma dos comandos avançados) */
function a7Acao(g0){
  const g=g0||escolhaGuia,a=a7C(g.a),p=g.cmd,al=a7SemAlvo(p)?[]:[...g.alvos],livre=!p.nomeTec,rank=livre&&g.rank||p.rank||'C';
  const def={};for(const id of al){const d=g.def[id];if(d)def[id]={tipo:d.tipo,d:+d.d||0,...(d.sente?{sente:true}:{}),...(d.tipo==='negar'?{rank:d.rank||'C'}:{})}}
  return {autor:a.id,tipo:p.tipo,rank,elem:p.tipo==='jutsu'?(livre&&g.elem||p.elem||''):'',alvos:al,extra:a7Num(g.bx),ignora:+p.ignora||0,dAtk:+g.d||0,def:ehMestre()?def:{},conds:[...(p.conds||[])],nomeTec:p.nomeTec||'',perkNome:p.perkNome||'',maestria:p.maestria||'Intermediário',
    folha:!!(p.folha||g.folha),bisturi:!!(p.bisturi||g.bisturi),limpa:g.limpa!==false,armadilha:!!p.armadilha,estilo:p.estilo||'',bijuu:!!p.bijuu,deslocamento:!!p.deslocamento,forma:p.tipo==='jutsu'?g.forma||'':'',explosao:g.explosao!==false,quantia:+g.quantia||0,cond:g.cond||'',est:p.est||'I',ocultoMarca:a.st.cls==='kag'&&al.length>0&&al.every(id=>(a.marcas?.[id]||0)>=3),custo:+p.custo||0,txt:p.txt||'',livre:!!p.livre,item:p.item||'',fixo:+p.fixo||0,assinatura:!!p.assinatura,distancia:!!p.distancia,olho:p.olho||null,clanHab:p.clanHab||'',acoes:ehMestre()?+g.acoes||(a7Info(a,{...p,rank}).so1?1:0):0};
}
/* prévia do golpe: atualiza sem redesenhar a folha (quem está digitando não perde o campo) */
function a7Conta(){
  const g=escolhaGuia;if(!g||g.reacao||g.tipo==='defesa')return;const a=a7C(g.a),p=g.cmd,O=$('.a7gPrev',bandeja),B=$('[data-bonus]',bandeja),D=$('.a7D20',bandeja),V=$('.a7gVai',bandeja),dc=dadoOrigem()==='dc';
  const ac=a7Acao(),al=ac.alvos.map(a7C).filter(Boolean);
  if(D){$('b',D).textContent=g.d||'?';D.classList.toggle('n20',+g.d===20);D.classList.toggle('n1',+g.d===1)}
  const ps=$('.a7gCab [data-k=dado] b',bandeja);if(ps&&a7TemDado(p))ps.textContent=g.d||'d'+a7Lados(g);
  if(B)B.innerHTML=a7Bonus(MOTOR.bonusAtaque(AR,a,p.tipo,ac.extra,al[0],{maestria:ac.maestria,assinatura:ac.assinatura,previa:true,nomeTec:ac.nomeTec,distancia:ac.distancia,armadilha:ac.armadilha,fixo:!!ac.fixo}),g.d);
  if(V&&!V.disabled&&a7TemDado(p)&&(al.length||a7AlvoLivre(p)))V.textContent=g.d?(ehMestre()?'Aplicar':'Confirmar'):dc?'Digite o dado do Discord':'Rolar o d'+a7Lados(g);
  if(!O)return;
  if(A7_ATQ.includes(p.tipo))O.innerHTML=al.map(c=>a7PrevGolpe(a,ac,c,g)).join('')||'<p class="a7gNota">Escolha o alvo pra ver o dano.</p>';
  else if(p.tipo==='cura')O.innerHTML=al.map(c=>{const v=MOTOR.previaCura(a,c,ac.rank);return `<div class="a7gRes cura"><b class="danoG cura">+${fmt(v.v)}</b><span>${esc(c.nome)} vai a <b>${fmt(Math.min(c.st.vidaMax,c.vida+v.v))}</b> de vida${v.notas.length?`<small>${esc(v.notas.join(', '))}</small>`:''}</span></div>`}).join('');
  else if(p.tipo==='escudo')O.innerHTML=`<div class="a7gRes"><b class="danoG">${fmt(MOTOR.danoBase(a,'escudo',ac.rank))}</b><span>de escudo por alvo, 3 turnos</span></div>`;
  else if(p.tipo==='controle')O.innerHTML=al.map(c=>{const q=JT_TATICOS[p.nomeTec]?.controle||['Preso',1],v=MOTOR.previa(AR,a,ac,c),l=[avisoAlcance(a,c,ac),...v.avisos].filter(Boolean);return `<p class="a7gNota">Sem dano: ${esc(q[0])} por ${q[1]} turno${q[1]>1?'s':''}. Bloquear não impede; desviar, Kawarimi e Negar impedem.</p>${l.length?`<p class="a7gAv">${esc(l.join(' · '))}</p>`:''}`}).join('');
  else O.innerHTML=p.txt?'':`<p class="a7gNota">O efeito vai pro registro da luta.</p>`;
}
function a7PrevGolpe(a,ac,c,g){
  const p=MOTOR.previa(AR,a,ac,c),n=+g.d,alvo=a7C(p.alvoDano)||c,crit=n>=p.critMin,av=[avisoAlcance(a,c,ac),...p.avisos].filter(Boolean);
  const cai=v=>Math.max(0,alvo.vida-Math.max(0,v-p.escudo)),mx=alvo.st.vidaMax||1,semDef=!ehMestre()&&A7_ATQ.includes(ac.tipo);
  const temD=!!n&&!!p.fim,avs=av.length?`<p class="a7gAv">${esc(av.join(' · '))}</p>`:'';
  if(!temD){
    const Q=[['nao',p.pr.erro,'Erra'],['def',p.pr.evitou,'Escapa'],['blo',p.pr.bloq,'Bloqueia'],['ras',p.pr.raspao,'Raspão'],['ok',p.pr.acerto,'Acerta']].filter(x=>x[1]>0);
    return `<div class="a7gRes"><b class="danoG">${fmt(p.dano.acerto)}</b><span>${g.alvos.length>1?esc(c.nome)+': ':''}se acertar · sobra <b>${fmt(cai(p.dano.acerto))}</b><small>Crítico ${fmt(p.dano.crit)}${p.dt==='bloqueio'?` · bloqueado ${fmt(p.dano.bloq)}`:''}</small></span></div>${semDef?'':`<div class="a7gCh" role="img" aria-label="${Q.map(x=>x[2]+' '+x[1]+'%').join(', ')}">${Q.map(([k,v])=>`<i class="${k}" style="flex:${v}"></i>`).join('')}</div><p class="a7gChT">${Q.map(([k,v,t])=>`<span class="${k}">${t} ${v}%</span>`).join('')}</p>`}${avs}`}
  const k=p.fim.k,v=p.fim.dano,s=cai(v);
  const rot=k?{crit:'Crítico',critBloq:'Crítico bloqueado',bloq:'Bloqueado',raspao:'Raspão',acerto:'Acerta'}[k]:n===1?'Falha natural':'Escapa';
  return `<div class="a7gRes ${k||'nao'}"><b class="danoG">${fmt(v)}</b><span><i class="seloD${/crit/.test(k)?' crit':''}">${rot}</i>${g.alvos.length>1?esc(c.nome)+' · ':''}${s<=0&&v?'derruba':`sobra <b>${fmt(s)}</b> de vida`}${semDef&&k?'<small>Se o alvo não reagir</small>':''}</span></div>
    <div class="a7gHp" aria-hidden="true"><s style="width:${s/mx*100}%"></s><em style="width:${(alvo.vida-s)/mx*100}%"></em></div>${p.escudo&&v?`<p class="a7gNota">Escudo segura ${fmt(Math.min(v,p.escudo))}.</p>`:''}${avs}
    ${k&&ehMestre()?`<details class="a7gConta"${A7.conta?' open':''}><summary>Ver a conta</summary><p>${(p.conta[k]||[]).map(([x,y])=>`<span>${esc(x)} <b>${esc(y)}</b></span>`).join('')}</p></details>`:''}`;
}
bandeja.addEventListener('toggle',e=>{if(e.target.matches?.('.a7gConta'))A7.conta=e.target.open},true);
async function a7Rola(para){
  const g=escolhaGuia;if(!g||g.rolando)return;const def=para&&para!=='d',a=a7C(g.a);let v;
  g.rolando=true;
  try{
    if(!def&&!ehMestre()&&!g.reacao){estadoCombate.autor=a.id;v=(await rolaDadoDaMesa(20)).valores[0];g.rolado=true}else v=def?MOTOR.rolaDado(a7C(para),'def'):MOTOR.rolaDado(a,g.reacao||g.tipo==='defesa'?'def':'atk');
    if(escolhaGuia!==g)return;
    const el=def?$(`[data-def="${CSS.escape(para)}"]`,bandeja):$('.a7D20 b',bandeja);
    if(a7Anima()&&el){$('.a7D20',bandeja)?.classList.toggle('gira',!def);for(let i=0;i<8;i++){const x=1+Math.floor(Math.random()*20);if(def)el.value=x;else el.textContent=x;await new Promise(r=>setTimeout(r,45))}}
    if(escolhaGuia!==g)return;
    sfx('dado');if(def)g.def[para].d=v;else g.d=v;
    a7Guia();
    if(a7Anima()&&!def)$('.a7D20',bandeja)?.animate([{transform:'scale(1.25) rotate(8deg)'},{transform:'none'}],{duration:240,easing:'cubic-bezier(.2,1.6,.4,1)'});
  }catch(err){toast(err.message)}finally{g.rolando=false}
}
async function a7Envia(e){
  e.preventDefault();const g=escolhaGuia,bt=e.submitter;if(!g||g.rolando)return;
  if(!a7GuiaVale()){fechaGuia();a7Pinta();return toast('O turno mudou.')}
  const a=a7C(g.a),M=ehMestre(),dc=dadoOrigem()==='dc',n=+g.d,errou=bt?.name==='errou';
  if(g.reacao||g.tipo==='defesa'){
    if(!n)return dc?($('[name=d]',bandeja).focus(),toast('Digite o d20 que saiu no Discord.')):a7Rola();
    if(M){snapshot();a.defesaPreparada=n;MOTOR.log(AR,a.nome+' preparou bloqueio com d20 '+n);salvaAR();fechaGuia();rArena();return toast('Bloqueio preparado para o próximo ataque.')}
    bt.disabled=true;
    try{
      if(g.reacao){await enviaFeedMesa('chat',{canal:'geral',texto:`${a.nome} · Reação: ${MOTOR.DEFS[g.dk]}${g.dk==='negar'?' rank '+g.rank:''} · d20 ${n}.`});A7.reacao={turno:a7ChaveVez(),tipo:g.dk};toast('Reação enviada ao mestre.')}
      else{estadoCombate.autor=a.id;if(!g.rolado)await rolaDadoDaMesa(20,1,0,n);await enviaFeedMesa('chat',{canal:'geral',texto:`${a.nome} · Defender → ${a.nome} · d20 ${n}. Aguardando resolução do mestre.`});A7.enviado={turno:turnoMesa(a),txt:'Defender'};toast('Jogada enviada à mesa.')}
      fechaGuia();a7Pinta();
    }catch(err){bt.disabled=false;toast(err.message)}
    return}
  const p=g.cmd,ac=a7Acao(),al=ac.alvos.map(a7C).filter(Boolean);
  if(!al.length&&!a7SemAlvo(p)&&!a7AlvoLivre(p)){g.passo='alvo';a7Guia();return toast('Escolha o alvo.')}
  if(a7TemDado(p)&&!n&&!errou){if(dc){g.passo='dado';a7Guia();$('[name=d]',bandeja)?.focus();return toast('Digite o d20 que saiu no Discord.')}return a7Rola()}
  if(a7TemDado(p)&&!errou&&(n<1||n>a7Lados(g)||n%1))return toast(`O dado vai de 1 a ${a7Lados(g)}.`);
  if(M&&dc&&!errou){const s=al.find(c=>!['nenhuma','madeira','muralha'].includes(g.def[c.id]?.tipo||'nenhuma')&&!+g.def[c.id].d);if(s)return toast('Falta o d20 da defesa de '+s.nome+'.')}
  A7.ultCmd[a.id+g.tipo]=p.k+p.n;
  if(M){
    if(errou)ac.confirmado='erro';
    if(p.perkNome&&perkNoMestre(a,p.perkNome)){fechaGuia();return abreResolucaoPerk(ac)}
    if(g.pedido)ac.x='p.'+String(g.pedido).replace(/[^\w.-]/g,'').slice(0,60); /* a mesma jogada do player não rende prática duas vezes */
    const marca='a7:'+Date.now(),usados=[g.pedido,...ac.alvos.map(id=>g.def[id]?.pedida&&g.def[id].id)].filter(Boolean);
    usados.forEach(x=>A7.usados.add(x));
    /* o motor pode pedir confirmação do mestre (condição que trava): espera a resposta antes de fechar a folha */
    await terminaCombate(ac,marca);
    if(estadoCombate.ultimo!==marca){usados.forEach(x=>A7.usados.delete(x));return}
    estadoCombate.ultimo='Golpe registrado na luta.';fechaGuia();a7Pinta();return}
  bt.disabled=true;
  try{
    estadoCombate.autor=a.id;
    if(a7TemDado(p)&&!g.rolado){const d=await rolaDadoDaMesa(20,1,0,n);g.d=d.valores[0]}
    const bx=a7Num(g.bx);
    await enviaFeedMesa('chat',{canal:'geral',texto:`${a.nome} · ${p.n} → ${al.map(c=>c.nome).join(', ')||a.nome} · ${a7TemDado(p)?`d20 ${g.d}${bx?`, bônus ${bx>0?'+':'−'}${Math.abs(bx)}`:''}`:'sem dado'}. Aguardando resolução do mestre.`});
    A7.enviado={turno:turnoMesa(a),txt:`${p.n}${al.length?' em '+al.map(c=>c.nome).join(', '):''}`};
    toast('Jogada enviada à mesa.');fechaGuia();a7Pinta();
  }catch(err){bt.disabled=false;toast(err.message)}
}
/* o pedido do player chega pronto na folha do mestre */
function a7AbrePedido(){
  const v=MOTOR.daVez(AR),p=v&&a7Pedido(v);if(!p)return;
  if(p.txt==='Pegar o sino')return sinoAbre(p);
  if(p.txt==='Defender'&&p.d){A7.usados.add(p.id);snapshot();v.defesaPreparada=p.d;MOTOR.log(AR,v.nome+' preparou bloqueio com d20 '+p.d);salvaAR();rArena();return}
  const G=a7Grupos(v),t=G.hab.some(o=>o.n===p.txt&&a7Util(o))?'jutsu':Object.keys(A7_TP).find(k=>A7_TP[k].g.some(q=>G[q].some(o=>o.n===p.txt)))||'soco';
  A7.foco=null;a7GuiaDe(v,t);const g=escolhaGuia;if(!g)return;
  g.cmd=g.opcoes.find(o=>o.n===p.txt)||g.cmd;g.escolheu=true;g.varios=p.alvos.length>1;g.alvos=[];g.pedido=p.id;
  p.alvos.forEach(c=>a7PoeAlvo(c.id));if(p.alvos.length||a7SemAlvo(g.cmd))g.passo='dado';g.d=p.d||'';g.bx=p.bx;a7Guia();
}
bandeja.addEventListener('click',e=>{
  if(e.target.closest('[name=rolar]'))return void a7Rola();
  const b=e.target.closest('button[data-g]'),g=escolhaGuia;if(!b||!g?.a7)return;const k=b.dataset.g,a=a7C(g.a);
  if(k==='passo')g.passo=b.dataset.k;
  else if(k==='alvo'){a7PoeAlvo(b.dataset.id);A7.foco=b.dataset.id;a7Guia();a7Pinta();return}
  else if(k==='varios'){g.varios=!g.varios;if(!g.varios)g.alvos=g.alvos.slice(0,1);g.alvo=g.alvos[0]||null}
  else if(k==='cmd'){const o=g.opcoes[+b.dataset.i],f=a7Info(a,o);if(f.trava){toast(o.n+': '+f.trava+'.');return}
    toca('aba');g.cmd=o;g.escolheu=true;g.alvos=a7SemAlvo(o)?[]:g.alvos.filter(id=>a7Pode(a,o,a7C(id)));if(!['soco','arma','tecnica','jutsu','genjutsu','escudo'].includes(o.tipo)){g.varios=false;g.alvos=g.alvos.slice(0,1)}for(const x of ['forma','explosao','quantia','cond','folha','bisturi','elem','rank','acoes'])delete g[x];g.alvo=g.alvos[0]||null;
    if(b.closest('.s-jeito'))g.passo=g.alvos.length||a7SemAlvo(o)||a7AlvoLivre(o)?'dado':'alvo'}
  else if(k==='fl')g.fl=g.fl===b.dataset.k?'':b.dataset.k;
  else if(k==='bx')g.bx=a7Num(g.bx)+ +b.dataset.v;
  else if(k==='orig'){cfg.dadoOrigem=b.dataset.k;salvaCfg();AR.dadoOrigem=b.dataset.k;salvaAR()}
  else if(k==='dk'){const d=g.def[b.dataset.id]||={};d.tipo=b.dataset.k;delete d.pronta}
  else if(k==='rdef')return void a7Rola(b.dataset.id);
  else if(k==='reac')g.dk=b.dataset.k;
  a7Guia();
});
bandeja.addEventListener('input',e=>{
  const g=escolhaGuia,t=e.target;if(!g?.a7)return;
  if(t.name==='d'){g.d=t.value===''?'':Math.max(0,Math.min(a7Lados(g),Math.trunc(+t.value)||0))||'';g.rolado=false;if(g.reacao||g.tipo==='defesa'){const D=$('.a7D20 b',bandeja);if(D)D.textContent=g.d||'?';const at=g.reacao?MOTOR.daVez(AR):null;$('.a7gBonus',bandeja).innerHTML=a7Bonus(MOTOR.bonusDefesa(AR,a7C(g.a),g.dk,0,at,{previa:true}),g.d)}else a7Conta()}
  else if(t.name==='bx'){g.bx=t.value;a7Conta()}
  else if(t.name==='q'){g.q=t.value;const s=t.selectionStart;a7Guia();const n=$('[name=q]',bandeja);if(n){n.focus({preventScroll:true});try{n.setSelectionRange(s,s)}catch(x){}}}
  else if(t.dataset.def){const d=g.def[t.dataset.def]||={tipo:'nenhuma'};d.d=t.value;if(d.tipo==='nenhuma'&&t.value)d.tipo='bloqueio';a7Conta()}
});
bandeja.addEventListener('change',e=>{
  const g=escolhaGuia,t=e.target;if(!g?.a7)return;const k=t.dataset.g;
  if(k==='autor'){const c=a7C(t.value);if(c)a7GuiaDe(c,g.tipo);return}
  if(k==='aj'){g[t.dataset.k]=t.type==='checkbox'?t.checked:t.value;a7Guia()}
  if(k==='sente'){g.def[t.dataset.id].sente=t.checked;a7Conta()}
  if(k==='drk'){g.def[t.dataset.id].rank=t.value;a7Conta()}
  if(k==='rkr')g.rank=t.value;
});

/* ---------- mover: liga a ferramenta e mostra até onde dá pra ir de graça ---------- */
function a7Mover(c){
  const k=movCusto(AR,c,0);if(MOTOR.temC(c,'Preso'))return toast('Preso: não dá pra andar.');
  {const b=$('.msBarra [data-f=mover]');if(b&&!b.classList.contains('on'))b.click()}A7.mover=A7.mover===c.id?null:c.id;arMesa?.desenha();
  if(A7.mover)toast(k.cobra?`Arraste a sua peça. ${String(Math.max(0,Math.round((k.livre-k.andou)*10)/10)).replace('.',',')} m livres; passou disso, gasta ação.`:'Arraste a peça.');
}

/* ======================= PEÇAS DO MAPA ======================= */
const a7NS='http://www.w3.org/2000/svg';
function a7Token(g){
  if(g.__a7)return;g.__a7=1;const c=a7C(g.dataset.tk),H=g.querySelector('.halo');if(!c||!H)return;
  const r=+H.getAttribute('r')-12,f=a7Ficha(c),esconde=g.hasAttribute('opacity'),anel=g.querySelector('.anel');
  g.dataset.lado=c.lado;if(f)g.dataset.ficha='';g.setAttribute('aria-label',a7Nome(c)+', '+(c.lado==='a'?'aliado':'inimigo')+(c.caido?', caído':'')+', vida '+Math.round(c.vida/(c.st.vidaMax||1)*100)+'%');
  const add=(h,antes)=>{const x=document.createElementNS(a7NS,'g');x.setAttribute('class','a7Tk');x.setAttribute('pointer-events','none');x.innerHTML=h;antes?g.insertBefore(x,antes):g.append(x)};
  if(!esconde){
    const img=g.querySelector('image');
    if(img)img.setAttribute('preserveAspectRatio','xMidYMin slice');
    else if(f){const t=[...g.children].find(x=>x.tagName==='text');if(t)t.style.display='none';add(`<image href="${esc(retratoPadrao(f))}" x="${-r}" y="${-r}" width="${r*2}" height="${r*2}" clip-path="url(#msCl)" preserveAspectRatio="xMidYMin slice"/>`,anel)}
    const v=[...g.querySelectorAll('circle[pathLength]')].find(x=>+x.getAttribute('r')>r);
    if(v){const p=c.vida/(c.st.vidaMax||1),fundo=v.previousElementSibling,R=r+7;for(const [x,w] of [[fundo,10],[v,6]]){x.setAttribute('r',R);x.setAttribute('stroke-width',w)}fundo.setAttribute('stroke-opacity','.8');
      v.setAttribute('stroke',p>=.75?'#6fd66f':p>=.5?'#f0d04a':p>=.25?'#ff8a2b':'#ff4343');
      add([.25,.5,.75].map(q=>{const a=(q*360-90)*Math.PI/180;return `<path d="M${Math.cos(a)*(R-5)} ${Math.sin(a)*(R-5)}L${Math.cos(a)*(R+5)} ${Math.sin(a)*(R+5)}" stroke="#0b0d0c" stroke-width="3"/>`}).join(''))}
    const vk=f?vilaInfoF(f.vila)?.vk:c.chefe?'鬼':'',q=r*.4;
    if(vk)add(`<g transform="translate(${-r*.8} ${r*.72}) rotate(-8)"><rect x="${-q*1.25}" y="${-q*.8}" width="${q*2.5}" height="${q*1.6}" rx="2" fill="${c.chefe?'#d7263d':'#b9c0c6'}" stroke="#14170f" stroke-width="2"/><text y="${q*.48}" text-anchor="middle" font-size="${q*1.3}" fill="${c.chefe?'#fff':'#1b2024'}" style="font-family:var(--brush,serif)">${esc(vk)}</text></g>`);
    /* condições viram selos com o kanji, no máximo três */
    const velho=[...g.children].find(x=>x.tagName==='g'&&x.querySelector('title'));if(velho)velho.remove();
    const L=[...(c.modo?[['極','#ff6a13']]:[]),...c.cond.map(k=>[a7KjCond(k.n),'#8b1f33'])];
    if(L.length)add(L.slice(0,3).map(([k,cor],i)=>{const a=(-52+i*34)*Math.PI/180,x=Math.cos(a)*(r+7),y=Math.sin(a)*(r+7),s=r*.32;return `<g transform="translate(${x} ${y})"><circle r="${s}" fill="${cor}" stroke="#efe5cf" stroke-width="2"/><text y="${s*.36}" text-anchor="middle" font-size="${s*1.15}" fill="#fff" style="font-family:var(--kan,serif);font-weight:700">${L.length>3&&i===2?'+'+(L.length-2):k}</text></g>`}).join(''));
    if(c.modo)add(`<circle class="a7Aura" r="${r+15}" fill="none" stroke="#ff6a13" stroke-width="4" stroke-dasharray="3 9"/>`,H);
  }
  if(c.caido)add(`<g transform="rotate(-14)"><rect x="${-r*.62}" y="${-r*.62}" width="${r*1.24}" height="${r*1.24}" fill="#d7263d" stroke="#fff" stroke-width="3"/><text y="${r*.36}" text-anchor="middle" font-size="${r}" fill="#fff" style="font-family:var(--brush,serif)">倒</text></g>`);
  if(g.classList.contains('vez'))add(`<path class="a7Seta" d="M0 ${-r-17}l-11-17h6v-17h10v17h6z" fill="#ffd34d" stroke="#14170f" stroke-width="3" stroke-linejoin="round"/>`);
}
function a7Tokens(){
  const S=$('#arena .msCena');if(!S||!AR)return;
  const g=escolhaGuia?.a7&&!escolhaGuia.reacao&&escolhaGuia.tipo!=='defesa'?escolhaGuia:null,a=g&&a7C(g.a);
  for(const el of S.querySelectorAll('.msTk')){a7Token(el);const c=a7C(el.dataset.tk);
    el.classList.toggle('a7Ok',!!(g&&c&&a7Pode(a,g.cmd,c)));el.classList.toggle('a7Nao',!!(g&&c&&!a7Pode(a,g.cmd,c)&&c.id!==a.id));
    el.classList.toggle('a7Mira',!!(g&&g.alvos.includes(el.dataset.tk)));el.classList.toggle('a7Foco',!g&&A7.foco===el.dataset.tk)}
  /* muita gente e pouco espaço: fica o nome de quem importa agora, o resto aparece no toque */
  const ct=S.getScreenCTM?.(),Ms=mesaDoAR();S.classList.toggle('a7Cheio',!!ct&&!!Ms&&ct.a*Ms.cel<36&&S.querySelectorAll('.msTk').length>7);
  S.querySelector('.a7Passo')?.remove();
  const m=A7.mover&&a7C(A7.mover),M=m&&mesaDe(m),p=M?.pos?.[A7.mover];
  if(m&&p&&MOTOR.daVez(AR)?.id===m.id&&M===mesaDoAR()){const k=movCusto(AR,m,0),R=Math.max(0,k.livre-k.andou)/M.m*M.cel,x=document.createElementNS(a7NS,'g');x.setAttribute('class','a7Passo');x.setAttribute('pointer-events','none');
    x.innerHTML=`${k.restam>0?`<circle cx="${p.x}" cy="${p.y}" r="${R+k.livre/M.m*M.cel}" class="paga"/>`:''}<circle cx="${p.x}" cy="${p.y}" r="${R}"/>`;S.insertBefore(x,S.querySelector('.msTk'))}
  else if(A7.mover&&(!m||MOTOR.daVez(AR)?.id!==A7.mover))A7.mover=null;
}
/* golpe em cena: quem leva sacode, quem escapa sai de lado, crítico risca a tela */
function a7Impacto(k){
  const fx=mesaDoAR()?.fx,al=fx?.alvos?.[k];if(!al||!a7Anima())return;
  const el=$(`#arena .msCena [data-tk="${CSS.escape(al.id)}"]`);if(!el)return;
  const deu=/^−\d/.test(al.txt)&&!/chakra/.test(al.txt),fuga=/Errou|Defendeu/.test(al.txt);
  if(deu){el.animate([{translate:'0 0',filter:'brightness(2.6)'},{translate:'9px -3px',filter:'brightness(1.8)'},{translate:'-7px 2px'},{translate:'4px 0'},{translate:'0 0',filter:'none'}],{duration:320,easing:'ease-out'});
    if(AR.rolagem?.res==='critico'&&Date.now()-AR.rolagem.t<6000){const b=el.getBoundingClientRect(),d=document.createElement('div');d.className='a7Risco';d.setAttribute('aria-hidden','true');d.style.setProperty('--x',b.left+b.width/2+'px');d.style.setProperty('--y',b.top+b.height/2+'px');document.body.append(d);setTimeout(()=>d.remove(),520)}}
  else if(fuga)el.animate([{translate:'0 0'},{translate:'34px -12px',opacity:.45,offset:.4},{translate:'0 0',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.3,1)'});
}
/* a mesa é montada sob demanda: ao montar, passo a vestir as peças e a mandar o toque pro painel do alvo */
{const mt=Mesa.monta;Mesa.monta=function(host,O){
  if(!(O&&O.estado===mesaDoAR)){return mt.apply(this,arguments)}
  const sel=O.aoSelecionar;
  O={...O,aoSelecionar:id=>{
    if(!id){A7.foco=null;a7Pinta();return}
    const c=a7C(id);if(!a7Ve(c))return;
    A7.foco=id;A7.extras=[];A7.extrasDe=id;
    if(!c.caido){sel(id);
      /* botões que outras partes do site põem na bandeja do mestre continuam aqui, menos os que o painel já tem */
      const ja=/^(Vida e chakra|Condição|Editar ficha|Levar pra outro lugar)$/;
      A7.extras=[...$$('.bandejaMestre>*',bandeja)].filter(b=>!ja.test(b.textContent.trim()));if(!escolhaGuia)fechaGuia()}
    a7Pinta()}};
  const r=mt.call(this,host,O),cena=host.querySelector('.msCena'),ef=host.querySelector('.msEf');
  if(cena)new MutationObserver(L=>{if(L.every(m=>[...m.addedNodes,...m.removedNodes].every(n=>n.classList?.contains('a7Passo'))))return;try{a7Tokens()}catch(e){console.error(e)}}).observe(cena,{childList:true});
  /* a folha da ação muda o tamanho da cena: redesenha pras peças e letras acompanharem */
  {const sv=host.querySelector('.msSvg');let t=0,w=0;if(sv)new ResizeObserver(()=>{const h=sv.clientHeight+sv.clientWidth;if(h===w)return;w=h;clearTimeout(t);t=setTimeout(()=>{if(sv.isConnected&&h)arMesa?.desenha()},70)}).observe(sv)}
  if(ef){let n=0,z=0;new MutationObserver(L=>{for(const m of L)for(const x of m.addedNodes)if(x.classList?.contains('msImpacto')){clearTimeout(z);z=setTimeout(()=>{n=0},400);const k=n++;setTimeout(()=>a7Impacto(k),380+k*110)}}).observe(ef,{childList:true})}
  return r}}

/* ---------- retrato da fila ---------- */
retratoTurno=function(c,ativo,local,prox){
  const p=Math.max(0,Math.min(100,Math.round(c.vida/Math.max(1,c.st?.vidaMax||100)*100)))||0,cond=(c.cond||[]).map(x=>x.n);
  const rot=[c.nome,'Vida '+p+'%',c.caido?'Caído':'',ativo?'Da vez':'',local?'Sua vez':'',prox?'Próximo':'',...cond].filter(Boolean).join(', ');
  return `<li data-turno-id="${esc(c.id)}" class="turnoFicha g${grau7(c)} ${c.lado==='a'?'aliado':'inimigo'}${ativo?' atual':''}${prox?' prox':''}${local?' local':''}${c.caido?' caido':''}">
    <button type="button" class="turnoRetrato" aria-label="${esc(rot)}"${ativo?' aria-current="step"':''}><span class="turnoFoto">${a7Foto(c)}</span><span class="turnoVida" aria-hidden="true" style="--vida:${p}%"></span>
      <span class="turnoNome">${esc(c.nome)}</span>${ativo?`<span class="turnoVez">${local?'Sua vez':'Agora'}</span>`:prox?'<span class="turnoVez prox">Próximo</span>':''}
      ${c.caido?'<span class="turnoCaido" aria-hidden="true">倒</span>':''}${cond.length||c.modo?`<span class="turnoCond" aria-hidden="true">${c.modo?'極':a7KjCond(cond[0])}${cond.length>1?`<small>${cond.length}</small>`:''}</span>`:''}</button></li>`;
};

/* ---------- resultado carimbado ---------- */
mostraRolagem=function(R){
  document.getElementById('d20Mesa')?.remove();
  const anima=R.origem!=='dc'&&a7Anima(),K={acertou:['命中','Acertou'],critico:['会心','Crítico'],evitou:['回避','Escapou'],raspao:['擦過','De raspão'],falha:['空振','Errou'],bloqueou:['防御','Bloqueou']}[R.res]||['判','Resultado'];
  const quem=AR?.comb.find(c=>c.nome===R.quem&&a7Ve(c)),fx=quem&&mesaDe(quem)?.fx,deste=fx&&Math.abs(fx.t-R.t)<4000,nomeA=R.def?.nome||R.alvo,alvo=(nomeA?AR?.comb.find(c=>c.nome===nomeA&&a7Ve(c)):deste&&[a7C(fx.alvos?.[0]?.id)].find(a7Ve))||null,dano=deste?fx.alvos?.find(x=>x.id===alvo?.id)?.txt||'':'';
  const lado=(c,n,v,cl,sub)=>`<div class="a7rL ${cl}">${c?a7Foto(c):'<span class="a7Foto"><b>忍</b></span>'}<div><b class="a7rN">${esc(n)}</b><small>${esc(sub||'')}</small></div>${v?`<span class="a7rD${v.d===20?' n20':v.d===1?' n1':''}">${A7_D20}<b>${a7Num(v.d)}</b></span><span class="a7rT">${v.b<0?'−':'+'}${Math.abs(a7Num(v.b))}<b>${a7Num(v.tot)}</b></span>`:''}</div>`;
  const el=document.createElement('div');el.id='d20Mesa';el.className='a7R r-'+(R.res||'');el.setAttribute('role','status');el.setAttribute('aria-live','polite');
  el.innerHTML=`<div class="a7rCx">${lado(quem,quem||ehMestre()?R.quem:'???',R.atk,'at',R.tec||(R.origem==='dc'?'Dado do Discord':'Ataque'))}<div class="a7rS"><i aria-hidden="true">${K[0]}</i><b>${K[1]}</b>${/^−\d/.test(dano)?`<em>${esc(dano)}</em>`:''}</div>${lado(alvo,alvo?alvo.nome:ehMestre()?nomeA||'':nomeA?'???':'',R.def,'df',R.def?R.def.tipo:'Sem defesa')}</div>`;
  document.body.append(el);el.onclick=()=>el.remove();
  const D=[...el.querySelectorAll('.a7rD b')],fim=D.map(b=>b.textContent);
  if(anima){let n=0;const t=setInterval(()=>{D.forEach(b=>b.textContent=1+Math.floor(Math.random()*20));if(++n>8){clearInterval(t);D.forEach((b,i)=>b.textContent=fim[i]);el.classList.add('pousou');try{sfx('dado')}catch(e){}}},50)}else el.classList.add('pousou');
  setTimeout(()=>{el.classList.add('sai');setTimeout(()=>el.remove(),300)},3000);
};
fxSuaVez=function(c,anima){
  $$('.fxVez').forEach(x=>x.remove());
  const el=document.createElement('div');el.className='fxVez a7Fv'+(anima?'':' quieto');el.setAttribute('role','status');
  el.innerHTML=`<i aria-hidden="true">番</i>${a7Foto(c)}<div><small>${esc(c.nome)}</small><strong>Sua vez</strong></div>`;
  document.body.append(el);setTimeout(()=>el.remove(),anima?1700:2200);try{navigator.vibrate?.(120)}catch(e){}
};
/* na janela da ordem, quem está na vez fica marcado (a janela se redesenha sozinha a cada toque) */
{const ao=abreOrdem;abreOrdem=function(){ao.apply(this,arguments);const R=$('#orRaiz');if(!R)return;const marca=()=>$$('[data-orl]',R).forEach(x=>x.classList.toggle('vez',+x.dataset.orl===AR?.vez));marca();new MutationObserver(marca).observe(R,{childList:true})}}
/* janelas da arena com a mesma cara */
{const f=(o,cl)=>function(){const r=o.apply(this,arguments);$$('.modal').at(-1)?.classList.add('a7M',cl);return r};
  abreOrdem=f(abreOrdem,'a7Mordem');addLutador=f(addLutador,'a7Mchama');novaLuta=f(novaLuta,'a7Mnova');abreClima=f(abreClima,'a7Mclima');abreFimLuta=f(abreFimLuta,'a7Mfim')}
