/* ===== Sagas: regra pura (estado, fases, desfechos e marcador de entrada única) =====
   Uma saga é um arco "konfusao-arco" com tipo:'saga' e a lista "fases". O texto dela só existe no arquivo do mestre e no Cofre:
   aqui não entra nome nem roteiro de saga nenhuma. O andamento fica em ARQ.arcos[id].e.sg, que o servidor nunca manda pro player. */
const SAGA_ST={rascunho:'Rascunho, ainda não começou',ativa:'Em andamento',pausada:'Pausada',encerrada:'Encerrada'};
const SAGA_SITU={ativo:'No exame',eliminado:'Eliminado',desistiu:'Desistiu',fora:'Fora desta saga'};
const SAGA_GAT=['noticia','arena','chave','doc','pessoa','recompensa'];
const sgObj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
/* completa o que falta sem mexer no que já existe: rodar duas vezes dá no mesmo */
function sagaEstado(c,e){
  const s=e.sg=sgObj(e.sg);
  if(!Object.hasOwn(SAGA_ST,s.st))s.st='rascunho';
  for(const k of ['des','feitas','situ','reg','chaves','pts','av'])s[k]=sgObj(s[k]);
  if(!Array.isArray(s.extra))s.extra=[];
  s.nv=Math.max(-5,Math.min(8,Math.round(+s.nv||0)));
  const F=c.fases||[];if(!F.some(f=>f.id===s.fase))s.fase=F[0]?.id||'';
  return s;
}
function sagaMuda(s,pra,em=Date.now()){
  const pode={rascunho:['ativa'],ativa:['pausada','encerrada'],pausada:['ativa','encerrada'],encerrada:['ativa']}[s.st]||[];
  if(!pode.includes(pra))return false;s.st=pra;if(pra==='ativa'&&!s.ini)s.ini=em;s.mudou=em;return true;
}
/* ---------- entrada única ----------
   Cada prêmio, edição, documento ou rodada tem uma chave. A chave fica em dois lugares: no andamento da saga (reg) e, como um
   código sem significado, no que foi criado (ficha ou edição). Se o andamento for zerado ou não salvar, o código ainda barra a repetição. */
function sagaCodigo(...p){const t=p.join('\u0001');let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return 'u'+(4294967296*(2097151&b)+(a>>>0)).toString(36)}
const sagaFeito=(s,k)=>Object.hasOwn(s.reg,k)?s.reg[k]:null;
function sagaMarca(s,k,alvo='',em=Date.now()){if(sagaFeito(s,k))return false;s.reg[k]={em,...(alvo?{alvo}:{})};return true}
/* ---------- fases e desfechos ---------- */
const sagaFase=(c,id)=>(c.fases||[]).find(f=>f.id===id)||null;
const sagaTimesJog=c=>(c.times||[]).filter(t=>t.jog);
/* quem decide o desfecho da fase: cada time dos players, ou "*" quando vale pra todo mundo */
const sagaDecide=(c,f)=>f.porTime?sagaTimesJog(c).map(t=>t.id):['*'];
function sagaDesfecho(c,s,fid,quem,did){
  const f=sagaFase(c,fid);if(!f||!sagaDecide(c,f).includes(quem))return false;
  const D=s.des[fid]=sgObj(s.des[fid]);if(!did||D[quem]===did){delete D[quem];if(!Object.keys(D).length)delete s.des[fid];return true}
  if(!(f.desfechos||[]).some(d=>d.id===did))return false;D[quem]=did;return true;
}
/* se: uma condição ou lista (todas precisam bater). {f:fase, d:[desfechos], t:time (sem t: qualquer um)}, nao:1 inverte.
   Volta true, false ou null (ainda não dá pra saber: ninguém marcou o desfecho) */
/* no jornal a condição também olha a chave e a situação de quem lutou. x = {c,E} (arquivo e elenco); sem x fica em dúvida.
   {ch:chave, v:['mesa','casa','fora','ninguem','aberta']} quem venceu: time dos players, outro time da vila, gente de fora, ninguém, ou ainda não acabou
   {situ:'desistiu', t:time} alguém dos players (ou do time t) está nessa situação */
function sagaVenceu(c,s,k){
  const K=s.chaves[k];if(!K||!K.fim)return 'aberta';const id=(K.campeao||[])[0],p=(K.parts||[]).find(y=>y.id===id);if(!p)return 'ninguem';
  const t=(c.times||[]).find(y=>y.id===p.time);return t?.jog?'mesa':t?.vila==='Konoha'?'casa':'fora';
}
function sagaVale(s,se,cx){
  if(!se)return true;let duvida=false;
  for(const x of Array.isArray(se)?se:[se]){
    if(x.ch||x.situ){if(!cx){duvida=true;continue}
      const J=new Set(sagaTimesJog(cx.c).map(t=>t.id)),bate=x.ch?[].concat(x.v||[]).includes(sagaVenceu(cx.c,s,x.ch)):cx.E.some(y=>y.situ===x.situ&&(x.t?y.time===x.t:J.has(y.time)));
      if(bate===!!x.nao)return false;continue}
    const D=sgObj(s.des[x.f]),V=x.t?(D[x.t]?[D[x.t]]:[]):Object.values(D);
    if(!V.length){duvida=true;continue}
    const bate=V.some(v=>[].concat(x.d||[]).includes(v));if(bate===!!x.nao)return false}
  return duvida?null:true;
}
/* próxima fase: a do desfecho marcado (o primeiro que indicar uma), senão a da fase, pulando a que não se aplica */
function sagaProxima(c,s,fid=s.fase){
  const f=sagaFase(c,fid);if(!f)return '';const D=sgObj(s.des[fid]);
  let id=Object.values(D).map(v=>(f.desfechos||[]).find(d=>d.id===v)?.prox).find(Boolean)||f.prox||'';
  for(let k=0;k<30&&id;k++){const p=sagaFase(c,id);if(!p)return '';if(sagaVale(s,p.se)!==false)return id;id=p.prox||''}
  return id;
}
function sagaVai(c,s,id,em=Date.now()){if(!sagaFase(c,id)||s.st==='rascunho')return false;if(s.fase&&s.fase!==id&&!s.feitas[s.fase])s.feitas[s.fase]=em;s.fase=id;return true}
function sagaProgresso(c,s){const n=(c.fases||[]).length,i=(c.fases||[]).findIndex(f=>f.id===s.fase);return {n,i:i+1,pct:n?Math.round((s.st==='encerrada'?n:s.st==='rascunho'?0:i)/n*100):0}}
/* ---------- elenco ---------- */
const sgPrim=n=>String(n||'').trim().split(/\s+/)[0].toLowerCase();
/* fichas: as da mesa. Time de player entra pelo campo "time" da ficha; rival entra pelas pessoas do arquivo. */
function sagaElenco(c,s,fichas=[]){
  const L=[],poe=x=>{if(!L.some(y=>y.id===x.id))L.push({...x,situ:Object.hasOwn(SAGA_SITU,s.situ[x.id])?s.situ[x.id]:'ativo'})};
  for(const t of c.times||[]){
    if(t.jog)for(const f of fichas)if(f&&f.time===t.id&&!f.teste&&!f.morto)poe({id:'f:'+f.id,n:f.nome,time:t.id,jog:!f.npc,fid:f.id});
    for(const pid of t.membros||[]){const p=(c.pessoas||[]).find(q=>q.id===pid);if(p&&!L.some(y=>y.time===t.id&&sgPrim(y.n)===sgPrim(p.n)))poe({id:'p:'+pid,n:p.n,time:t.id,pid})}
  }
  for(const x of s.extra)if(x&&x.id&&x.n)poe({id:String(x.id),n:String(x.n),time:String(x.time||''),livre:1,nv:+x.nv||12});
  return L;
}
const sagaAtivos=E=>E.filter(x=>x.situ==='ativo');
/* sobe ou desce o nível de uma ficha pronta mantendo o jeito dela: os pontos livres seguem a mesma divisão */
function sagaNivela(f,d){
  const g=JSON.parse(JSON.stringify(f)),n0=Math.max(1,+f.nivel||1),n1=Math.max(1,Math.min(100,n0+Math.round(+d||0)));if(n1===n0)return g;
  const L=Object.entries(g.livres||{}).filter(([,v])=>v>0),tot=L.reduce((t,[,v])=>t+v,0);if(!tot){g.nivel=n1;return g}
  const alvo=Math.max(0,Math.round(tot*n1/n0));let dado=0;for(const [k,v] of L){g.livres[k]=Math.floor(v*alvo/tot);dado+=g.livres[k]}
  L.sort((a,b)=>b[1]-a[1]);for(let i=0;dado<alvo;i++,dado++)g.livres[L[i%L.length][0]]++;
  g.nivel=n1;return g;
}
/* ---------- notícia ---------- */
const sgLista=L=>L.length>1?L.slice(0,-1).join(', ')+' e '+L[L.length-1]:L[0]||'';
function sagaVars(c,s,E){
  const nomes=L=>sgLista(L.map(x=>x.n)),V={quem:nomes(sagaAtivos(E).filter(x=>x.jog||sagaTimesJog(c).some(t=>t.id===x.time)))||'os genin da vila',fora:nomes(E.filter(x=>x.situ==='eliminado'||x.situ==='desistiu'))||'ninguém',
    desistiu:nomes(E.filter(x=>x.situ==='desistiu'&&sagaTimesJog(c).some(t=>t.id===x.time)))||'ninguém',
    promovidos:nomes(E.filter(x=>x.jog&&sagaFeito(s,'promove|'+x.id)))||''};
  for(const t of c.times||[]){V['quem:'+t.id]=nomes(sagaAtivos(E).filter(x=>x.time===t.id))||t.n||t.id;V['time:'+t.id]=nomes(E.filter(x=>x.time===t.id&&x.situ!=='fora'))||t.n||t.id}
  for(const [k,K] of Object.entries(s.chaves)){const N=ids=>sgLista(ids.map(id=>K.parts?.find(p=>p.id===id)?.n).filter(Boolean));V['campeao:'+k]=K.fim==='campeao'?N(K.campeao||[]):'';V['vivos:'+k]=K.rod?.length?N(chVivos(K)):''}
  return V;
}
const sagaTexto=(t,V)=>String(t||'').replace(/\{([^{}]+)\}/g,(m,k)=>V[k]||m);
/* monta a edição de um gatilho: só entram as matérias cuja condição bate. falta = fases sem desfecho que seguram matéria */
function sagaEdicao(c,s,edId,E,extra){
  const ed=[...(extra||[]),...(c.edicoes||[])].find(x=>x.id===edId);if(!ed)return null;
  const V=sagaVars(c,s,E),falta=new Set(),M=[];let nao=0;
  for(const m of ed.materias||[]){const v=sagaVale(s,m.se,{c,E});if(v===null){for(const x of [].concat(m.se))if(x.f&&(!Object.keys(sgObj(s.des[x.f])).length||x.t&&!s.des[x.f]?.[x.t]))falta.add(x.f);continue}if(!v){nao++;continue}
    const {se,...r}=m;M.push({...r,tit:sagaTexto(m.tit,V),sub:sagaTexto(m.sub,V),txt:sagaTexto(m.txt,V),...(m.leg?{leg:sagaTexto(m.leg,V)}:{})})}
  if(M.length&&!M.some(m=>m.dest))(M.find(m=>!['boato','classificado','carta','tempo'].includes(m.sec))||M[0]).dest=true;let ja=false;for(const m of M){if(m.dest&&ja)m.dest=false;ja=ja||!!m.dest}
  const buraco=[...new Set(M.flatMap(m=>[m.tit,m.sub,m.txt,m.leg].join(' ').match(/\{[^{}]+\}/g)||[]))];
  return {n:ed.n||'',data:ed.data||'',preco:ed.preco??5,materias:M,falta:[...falta],buraco,nao};
}
/* ---------- conferência do arquivo, na importação ---------- */
function sagaValida(c){
  const er=[],ids=(L,o)=>{const V=new Set();for(const x of L||[]){if(!x||!x.id)er.push(`${o} sem id`);else if(V.has(x.id))er.push(`${o} repetido: ${x.id}`);else V.add(x.id)}return V};
  if(!Array.isArray(c.fases)||!c.fases.length)return ['a saga não tem fases'];
  const F=ids(c.fases,'fase'),P=ids(c.pessoas,'pessoa'),D=ids(c.docs,'documento'),G=ids(c.lugares,'lugar'),U=ids(c.lutas,'luta'),T=ids(c.times,'time'),N=ids(c.edicoes,'edição'),GT=new Set(),CH=new Set(c.fases.flatMap(f=>(f.gatilhos||[]).map(g=>g.ch).filter(Boolean)));
  const tem=(S,id,o)=>{if(id&&!S.has(id))er.push(`${o}: "${id}" não existe`)};
  const cond=(se,o)=>{for(const x of se?[].concat(se):[]){if(x.t&&(x.ch||x.situ))tem(T,x.t,o);if(x.ch){if(!CH.has(x.ch))er.push(`${o}: chave "${x.ch}" não existe`);for(const v of [].concat(x.v||['?']))if(!['mesa','casa','fora','ninguem','aberta'].includes(v))er.push(`${o}: resultado "${v}" não existe`);continue}if(x.situ){if(!Object.hasOwn(SAGA_SITU,x.situ))er.push(`${o}: situação "${x.situ}" não existe`);continue}tem(F,x.f,o);if(x.t)tem(T,x.t,o);const f=sagaFase(c,x.f);for(const d of [].concat(x.d||[]))if(f&&!(f.desfechos||[]).some(y=>y.id===d))er.push(`${o}: desfecho "${d}" não existe em ${x.f}`)}};
  for(const f of c.fases){const o='fase '+f.id;tem(G,f.local,o);tem(F,f.prox,o);cond(f.se,o);for(const p of f.participantes||[])tem(P,p,o);ids(f.desfechos,o+', desfecho');
    for(const d of f.desfechos||[])tem(F,d.prox,o);for(const [,,se] of f.lerV||[])cond(se,o);
    for(const t of f.testes||[])if(!['tai','agi','con','cha','nin','gen','men'].includes(t.atr)||!(+t.dt>0))er.push(`${o}: teste sem atributo ou DT`);
    for(const g of f.gatilhos||[]){if(!g.id)er.push(o+': gatilho sem id');else if(GT.has(g.id))er.push('gatilho repetido: '+g.id);GT.add(g.id);if(!SAGA_GAT.includes(g.tipo))er.push(`${o}: gatilho "${g.tipo}" desconhecido`);
      cond(g.se,'gatilho '+g.id);if(g.tipo==='noticia')tem(N,g.ed||'?','gatilho '+g.id);if(g.tipo==='arena'||g.luta)tem(U,g.luta||'?','gatilho '+g.id);if(g.tipo==='doc')tem(D,g.doc||'?','gatilho '+g.id);if(g.tipo==='pessoa')tem(P,g.p||'?','gatilho '+g.id);if(g.tipo==='chave'&&!g.ch)er.push('gatilho '+g.id+': chave sem nome')}}
  for(const t of c.times||[])for(const p of t.membros||[])tem(P,p,'time '+t.id);
  for(const l of c.lutas||[]){tem(G,l.lugar,'luta '+l.id);for(const x of [...l.inimigos||[],...l.aliados||[]])if(x.p)tem(P,x.p,'luta '+l.id)}
  for(const e of c.edicoes||[])for(const m of e.materias||[])cond(m.se,'edição '+e.id);
  for(const v of c.vinculos||[]){tem(F,v.fase,'vínculo');tem(T,v.time,'vínculo')}
  return er;
}
