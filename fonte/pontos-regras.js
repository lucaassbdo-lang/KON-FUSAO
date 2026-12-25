/* ===== O que o player pode mexer em ponto, perk e controle (só o servidor usa; vai no catálogo gerado) =====
   É a mesma regra da tela (faixaPontos, pkMotivo e pisoPerk): soma dentro do total, põe ponto da classe só nos atributos dela,
   e só tira o que pôs depois da última trava. f.libera (o mestre soltou a redistribuição) derruba o piso, não o total.
   Valor que já estava salvo continua valendo, mesmo fora da conta: foi o mestre que deu. */
const ptN=v=>Math.max(0,Math.trunc(Number(v))||0);
const ptSoma=o=>PTS.atr.reduce((s,k)=>s+ptN(o?.[k]),0);
const ptIgual=(a,b)=>{const K=new Set([...Object.keys(a||{}),...Object.keys(b||{})]);return [...K].every(k=>(a?.[k]||0)===(b?.[k]||0))};
/* níveis de perk que a ficha não consegue pagar. Espelho do calc() da ficha; testes/npc-rapida.mjs compara os dois */
function perksFora(f){
  const C=PTS.cla[f.cla]||{fx:{}},K=PTS.cls[f.cls],a={};
  for(const k of PTS.atr)a[k]=(Number(f.livres?.[k])||0)+(Number(f.clsp?.[k])||0)+(C.fx[k]||0)*(Number(f.nivel)||0);
  const alvo=[...(K?.at||[]),...(K?.ger?['ger']:[])],usa={};
  let prof=(K?3:0)+PTS.atr.reduce((s,k)=>s+Math.floor(a[k]/50),0)+(Number(f.romp)||0),mente=Math.floor(a.men/25),extra=Math.max(0,Number(f.pkExtra)||0),fora=0;
  const cats=[...new Set(Object.values(PTS.pk))];
  for(const [n,l] of Object.entries(f.perks||{}))if(Object.hasOwn(PTS.pk,n))usa[PTS.pk[n]]=(usa[PTS.pk[n]]||0)+Math.min(3,ptN(l));
  for(const c of cats){let r=usa[c]||0;const tira=q=>{const n=Math.min(r,Math.max(0,q));r-=n;return n};
    if(alvo.includes(c))prof-=tira(prof);if(c==='ger'||c==='men')mente-=tira(mente);extra-=tira(extra);fora+=r}
  return fora;
}
/* f = o que o player mandou, l = o que está salvo (null na ficha nova). Devolve a ficha certa e se algo foi barrado */
function validaPontos(f,l){
  const g={...f},solta=!!l?.libera,nv=Number(l?l.nivel:f.nivel)||1,C=PTS.cla[g.cla],K=PTS.cls[g.cls],T=l?.trava;let barrado=false;
  const piso=(p,k,a)=>solta||!l?0:Math.min(a,T?.[p]?ptN(T[p][k]):a);
  for(const p of ['livres','clsp']){
    const antes=l?.[p]||{},vem=g[p]&&typeof g[p]==='object'?g[p]:{},cap=p==='livres'?(C?.livre?5:3)*nv:K?.pts||30,out={};
    for(const k of PTS.atr){const a=ptN(antes[k]);let v=Math.max(piso(p,k,a),ptN(vem[k]));if(p==='clsp'&&v>a&&K&&!K.at.includes(k))v=a;out[k]=v}
    let certo=out;if(ptSoma(out)>Math.max(cap,0)&&PTS.atr.some(k=>out[k]>ptN(antes[k])))certo=antes;
    if(!ptIgual(certo,vem)){barrado=true;g[p]=Object.fromEntries(Object.entries(certo).filter(([,v])=>v))}
  }
  {const antes=l?.perks||{},vem=g.perks&&typeof g.perks==='object'?g.perks:{},out={};let subiu=false;
    for(const n of new Set([...Object.keys(antes),...Object.keys(vem)])){const a=ptN(antes[n]);if(!Object.hasOwn(PTS.pk,n)){if(a)out[n]=antes[n];continue}
      const v=Math.min(Math.max(3,a),Math.max(piso('perks',n,a),ptN(vem[n])));if(v)out[n]=v;if(v>a)subiu=true}
    let certo=out;if(subiu&&perksFora({...g,nivel:nv,romp:l?.romp,pkExtra:l?.pkExtra,perks:out})>(l?perksFora(l):0))certo=antes;
    if(!ptIgual(certo,vem)){barrado=true;g.perks={...certo}}
  }
  /* a trava anda junto, mas nunca desce por conta do player */
  if(g.trava||T){const tr={};for(const p of ['livres','clsp','perks']){tr[p]={};for(const k of Object.keys(g[p]||{})){const v=ptN(g[p][k]),q=Math.max(piso(p,k,ptN(l?.[p]?.[k])),Math.min(v,ptN((g.trava||T)?.[p]?.[k])));if(q)tr[p][k]=q}}g.trava=tr}
  if(g.libera&&!solta){delete g.libera;barrado=true}
  /* controle de chakra: escolhe o caminho uma vez, sempre do primeiro grau. O resto é do mestre */
  const c=l?.ctrl?.ramo?l.ctrl:g.ctrl&&['refino','total'].includes(g.ctrl.ramo)?{ramo:g.ctrl.ramo,m:0}:undefined;
  if(JSON.stringify(c)!==JSON.stringify(g.ctrl)){if(g.ctrl||c)barrado=true;if(c)g.ctrl=c;else delete g.ctrl}
  return {f:g,barrado};
}
