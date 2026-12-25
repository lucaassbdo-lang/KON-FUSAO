/* ===== Chaves de confronto (regra pura, sem tela) =====
   Serve pra torneio, preliminar ou treino, com qualquer número de gente a partir de 2.
   - número ímpar: um fica de folga (nunca o mesmo duas vezes enquanto houver outro) ou, se o mestre preferir, uma luta vira de três;
   - desistência a qualquer hora: antes, durante ou depois da rodada, sem travar a chave;
   - luta que acaba sem ninguém de pé (duplo) elimina os dois; empate passa os dois;
   - ninguém aparece duas vezes na mesma rodada, e o sorteio foge de colega de time e de luta repetida enquanto der.
   K = {id, modo, impar, semente, parts:[{id,n,time}], fora:{<id>:{r,como}}, folgas:[ids], rod:[{lutas:[{id,l:[ids],v:[ids]|null,como}],folga:''}], fim:'', campeao:[ids]} */
function chDado(semente){let a=(Math.trunc(+semente)||1)>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function chEmbaralha(L,rnd){const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const chPar=(a,b)=>a<b?a+'|'+b:b+'|'+a;
/* limpa a lista: sem id vazio e sem gente repetida */
function chGente(L){const V=new Set();return (Array.isArray(L)?L:[]).filter(p=>p&&p.id!=null&&String(p.id)&&!V.has(String(p.id))&&V.add(String(p.id))).map(p=>({id:String(p.id),n:String(p.n||p.id),time:String(p.time||''),...(Array.isArray(p.membros)?{membros:p.membros.map(String)}:{})}))}
/* emparelha todo mundo com o menor custo possível. Até 16 lugares a conta é exata; acima disso, tenta muitas vezes e fica com a melhor. */
function chEmparelha(L,custo,rnd){
  const n=L.length;if(!n)return [];
  if(n<=16){
    const m=new Array(1<<n).fill(Infinity),de=new Array(1<<n).fill(0),cheio=(1<<n)-1;m[0]=0;
    for(let s=0;s<cheio;s++){if(m[s]===Infinity)continue;let i=0;while(s&1<<i)i++;
      for(let j=i+1;j<n;j++){if(s&1<<j)continue;const t=s|1<<i|1<<j,c=m[s]+custo(L[i],L[j]);if(c<m[t]){m[t]=c;de[t]=i*32+j}}}
    const out=[];for(let s=cheio;s;){const i=de[s]>>5,j=de[s]&31;out.push([L[i],L[j]]);s^=1<<i|1<<j}return out.reverse();
  }
  let melhor=null,mc=Infinity;const total=P=>P.reduce((t,[a,b])=>t+custo(a,b),0);
  for(let k=0;k<60&&mc>0;k++){const a=k?chEmbaralha(L,rnd):L,P=[];for(let i=0;i<a.length;i+=2)P.push([a[i],a[i+1]]);
    let mudou=true;while(mudou){mudou=false;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const [a1,b1]=P[i],[a2,b2]=P[j],c0=custo(a1,b1)+custo(a2,b2);
      if(custo(a1,a2)+custo(b1,b2)<c0){P[i]=[a1,a2];P[j]=[b1,b2];mudou=true}else if(custo(a1,b2)+custo(b1,a2)<c0){P[i]=[a1,b2];P[j]=[b1,a2];mudou=true}}}
    const c=total(P);if(c<mc){mc=c;melhor=P.map(x=>[...x])}}
  return melhor;
}
/* sorteia uma rodada. ja: Set de pares que já se enfrentaram; folgas: ids que já folgaram */
function chRodada(parts,{rnd=Math.random,impar='folga',ja=new Set(),folgas=[]}={},num=1){
  const L=chEmbaralha(chGente(parts),rnd),F=new Set(folgas),vazio={id:'',vazio:1};
  const custo=(a,b)=>a.vazio||b.vazio?(F.has((a.vazio?b:a).id)?1000:0):(ja.has(chPar(a.id,b.id))?100:0)+(a.time&&a.time===b.time?1:0);
  const P=chEmparelha(L.length%2?[...L,vazio]:L,custo,rnd);let folga='';const lutas=[];
  for(const [a,b] of P){if(a.vazio||b.vazio)folga=(a.vazio?b:a).id;else lutas.push([a,b])}
  if(folga&&impar==='trio'&&lutas.length){const p=L.find(x=>x.id===folga);let k=0,m=Infinity;lutas.forEach((l,i)=>{const c=l.reduce((t,x)=>t+custo(x,p),0);if(c<m){m=c;k=i}});lutas[k].push(p);folga=''}
  return {lutas:lutas.map((l,i)=>({id:'r'+num+'l'+(i+1),l:l.map(x=>x.id),v:null,como:''})),folga};
}
function chNova(parts,{id='',semente=1,impar='folga',modo='solo',ja=[]}={}){
  const P=chGente(parts),K={id:String(id||'ch'),modo:modo==='dupla'?'dupla':'solo',impar:impar==='trio'?'trio':'folga',semente:Math.trunc(+semente)||1,parts:P,fora:{},folgas:[],ja:[...ja],rod:[],fim:'',campeao:[]};
  if(P.length<2){K.fim=P.length?'sozinho':'vazia';K.campeao=P.map(p=>p.id);return K}
  chAbre(K);return K;
}
/* monta duplas a partir de gente solta: primeiro dentro do time, depois entre quem sobrou. Ímpar: um fica sem par e volta em "sobra" */
function chDuplas(parts){
  const P=chGente(parts),G={},D=[],resto=[],faz=(a,b)=>D.push({id:a.id+'+'+b.id,n:a.n+' e '+b.n,time:a.time===b.time?a.time:'',membros:[a.id,b.id]});
  for(const p of P)(G[p.time||'·'+p.id]||=[]).push(p);
  for(const L of Object.values(G)){while(L.length>1)faz(L.shift(),L.shift());resto.push(...L)}
  while(resto.length>1)faz(resto.shift(),resto.shift());
  return {duplas:D,sobra:resto[0]||null};
}
const chAtual=K=>K.rod[K.rod.length-1]||null;
const chNome=(K,id)=>K.parts.find(p=>p.id===id)?.n||'?';
const chFora=(K,id)=>Object.hasOwn(K.fora,id);
/* quem segue de pé depois da rodada atual (só conta luta fechada) */
function chVivos(K){const R=chAtual(K);if(!R)return K.parts.filter(p=>!chFora(K,p.id)).map(p=>p.id);const S=[...R.lutas.flatMap(x=>x.v||[]),...(R.folga?[R.folga]:[])];return K.parts.map(p=>p.id).filter(id=>S.includes(id)&&!chFora(K,id))}
const chPronta=K=>!K.fim&&!!chAtual(K)&&chAtual(K).lutas.every(x=>x.v);
const chComecou=K=>K.rod.length>1||Object.keys(K.fora).length>0||!!chAtual(K)?.lutas.some(x=>x.v);
function chAbre(K){
  const vivos=K.parts.filter(p=>K.rod.length?chVivos(K).includes(p.id):!chFora(K,p.id));
  if(vivos.length<2){K.fim=vivos.length?'campeao':'ninguem';K.campeao=vivos.map(p=>p.id);return K}
  const num=K.rod.length+1,R=chRodada(vivos,{rnd:chDado(K.semente*31+num),impar:K.impar,ja:new Set(K.ja),folgas:K.folgas},num);
  K.rod.push(R);if(R.folga)K.folgas.push(R.folga);
  for(const x of R.lutas)for(let i=0;i<x.l.length;i++)for(let j=i+1;j<x.l.length;j++)K.ja.push(chPar(x.l[i],x.l[j]));
  return K;
}
/* resultado: venceu = id, lista de ids, [] (ninguém de pé). Só mexe em luta da rodada atual. */
function chResultado(K,lutaId,venceu,como='vitoria'){
  const x=chAtual(K)?.lutas.find(y=>y.id===lutaId);if(!x||K.fim)return {erro:'Essa luta não está na rodada atual.'};
  const V=[...new Set((Array.isArray(venceu)?venceu:[venceu]).filter(v=>v!=null&&v!=='').map(String))];
  if(V.some(v=>!x.l.includes(v)))return {erro:'Esse ninja não está nessa luta.'};
  if(V.some(v=>chFora(K,v)&&K.fora[v].como==='desistencia'))return {erro:'Quem desistiu não vence.'};
  for(const id of x.l)if(chFora(K,id)&&K.fora[id].luta===x.id&&K.fora[id].como!=='desistencia')delete K.fora[id];
  x.v=V;x.como=V.length>1&&V.length===x.l.length?'empate':V.length?como:'duplo';
  for(const id of x.l)if(!V.includes(id)&&!chFora(K,id))K.fora[id]={r:K.rod.length,como:x.como==='duplo'?'duplo':'derrota',luta:x.id};
  return {ok:true,pronta:chPronta(K)};
}
/* errou o toque: a luta volta a ficar aberta (só na rodada atual). Quem desistiu continua fora. */
function chReabre(K,lutaId){
  const x=chAtual(K)?.lutas.find(y=>y.id===lutaId);if(!x||!x.v)return {erro:'Só dá pra reabrir luta da rodada atual.'};
  for(const id of x.l)if(chFora(K,id)&&K.fora[id].luta===x.id&&K.fora[id].como!=='desistencia')delete K.fora[id];
  x.v=null;x.como='';chAnda(K,x);return {ok:true};
}
/* luta com um só de pé (os outros desistiram) fecha sozinha; sem ninguém, fecha vazia */
function chAnda(K,x){if(x.v)return;const pe=x.l.filter(id=>!chFora(K,id));if(pe.length<2){x.v=pe;x.como=pe.length?'desistencia':'duplo'}}
function chDesiste(K,id){
  id=String(id);if(!K.parts.some(p=>p.id===id))return {erro:'Esse ninja não está na chave.'};if(K.fim)return {erro:'A chave já acabou.'};if(chFora(K,id))return {erro:'Esse ninja já saiu.'};
  const R=chAtual(K);K.fora[id]={r:K.rod.length,como:'desistencia'};
  const x=R?.lutas.find(y=>y.l.includes(id));
  if(x){if(x.v)x.v=x.v.filter(v=>v!==id);else chAnda(K,x)}
  return {ok:true,pronta:chPronta(K)};
}
function chVolta(K,id){ /* desistência marcada por engano, enquanto a rodada é a mesma */
  const o=K.fora[id];if(!o||o.como!=='desistencia'||o.r!==K.rod.length||K.fim)return {erro:'Não dá mais pra voltar atrás.'};
  delete K.fora[id];const x=chAtual(K)?.lutas.find(y=>y.l.includes(id));
  if(x){for(const o2 of x.l)if(chFora(K,o2)&&K.fora[o2].luta===x.id&&K.fora[o2].como!=='desistencia')delete K.fora[o2];x.v=null;x.como='';chAnda(K,x)}
  return {ok:true};
}
function chProxima(K){if(K.fim)return {erro:'A chave já acabou.'};if(!chPronta(K))return {erro:'Ainda tem luta aberta nesta rodada.'};chAbre(K);return {ok:true,fim:K.fim}}
const chNomeRodada=(K,i)=>{const n=K.rod[i].lutas.reduce((t,x)=>t+x.l.length,0)+(K.rod[i].folga?1:0);return n<=2?'Final':n<=4?'Semifinal':n<=8?'Quartas':'Rodada '+(i+1)};
