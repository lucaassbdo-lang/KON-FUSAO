/* ===== APARÊNCIA (regra pura, sem tela) =====
   f.apar = {base,arena,dialogo,ficha,menu,jornal, usa:'<idModo>', modos:{<idModo>:{n,quando,img,arena}}}
   Tudo opcional. Sem `apar`, a imagem é f.ret (ou x.img no Cofre) e, se o dono não pôs nenhuma, a do banco (RETRATOS).
   `quando` diz o que liga a forma na luta; vazio = só o mestre escolhe.
   Forma que o player ainda não pode conhecer NÃO mora em `apar`: fica em `aparSeg` (ficha) ou em ARQ.formas (Cofre), e o servidor não manda.
   Na luta: c.ret é sempre a imagem que todo mundo vê agora. c.apar é a memória do mestre (o servidor tira do que manda pro player). */
const APAR_RUIM=new Set(); /* endereços que não abriram neste aparelho: a forma sem arte cai pra aparência anterior */
const aparBoa=u=>typeof u==='string'&&u&&!APAR_RUIM.has(u)?u:'';
/* id do banco: serve pra ficha de NPC, item do Cofre (sem-…) e lutador que veio do menu Lutador */
function aparId(o){
  const B=typeof BANCO_FICHAS==='undefined'?{}:BANCO_FICHAS,k=String(o?.bancoId||o?.id||'').replace(/^(sem-|b:)/,'');
  return String(o?.ficha?.id||(Object.hasOwn(B,k)?B[k].id:k));
}
const aparBanco=o=>{const id=aparId(o);return Object.hasOwn(RETRATOS,id)?RETRATOS[id]:null};
/* imagem do contexto, ou '' (quem chama põe o retrato de tinta ou o kanji). modo: id da forma; sem ele vale a aparência escolhida */
function aparImg(o,ctx='base',modo,modos){
  if(!o)return '';
  const a=o.apar||o.ficha?.apar||{},propria=aparBoa(a.base)||aparBoa(o.ret)||aparBoa(o.img)||aparBoa(o.ficha?.ret);
  const b=propria?{}:aparBanco(o)||{},id=modo===undefined?a.usa:modo,m=id&&(modos||a.modos||{})[id];
  const daForma=m&&((ctx==='arena'&&aparBoa(m.arena))||aparBoa(m.img)||aparBoa(m.arena));
  return daForma||(ctx!=='base'&&(aparBoa(a[ctx])||aparBoa(b[ctx])))||propria||aparBoa(b.base)||'';
}
/* o que está ligado no lutador agora, do mais forte pro mais fraco. Estágio sem arte desce pro estágio de baixo */
const APAR_EST=['I','II','III','IV','V'];
function aparLigado(c){
  const L=[],desce=(p,est)=>{for(let i=APAR_EST.indexOf(est);i>=0;i--)L.push(p+':'+APAR_EST[i]);L.push(p)};
  if(c.forma?.id)L.push('forma:'+c.forma.id);
  if(c.estigma&&!c.estigma.pub&&c.estigma.t>0)L.push('marca');
  if(c.modo){if(c.modo.n)L.push('modo:'+c.modo.n);if(c.st?.bijuu)desce('bijuu',c.modo.est);desce('alem',c.modo.est)}
  for(const e of c.efeitos||[])if(e.n&&e.t>0)L.push('efeito:'+e.n);
  if(c.olho)L.push('olho:'+c.olho.id,'olho');
  return L;
}
function aparEscolhe(c,modos){
  if(c.forma?.id==='normal')return null; /* o mestre mandou mostrar o rosto de sempre */
  const M=Object.entries(modos||{});
  for(const g of aparLigado(c))for(const [id,m] of M)if(g==='forma:'+id||m.quando&&m.quando===g){const img=aparBoa(m.arena)||aparBoa(m.img);if(img)return {id,g,img}}
  return null;
}
const aparMarca=s=>{let h=7;for(let i=0;i<(s||'').length;i++)h=(h*31+s.charCodeAt(i))|0;return (s||'').length.toString(36)+'.'+(h>>>0).toString(36)};
/* acerta c.ret com o que está ligado. Pode rodar quantas vezes quiser: a conta sai sempre do estado da luta,
   por isso recarga, desfazer, expiração e outro aparelho do mestre chegam no mesmo lugar.
   fonte: {base,arena,modos} da ficha ou do Cofre; vazio = não achou ou ainda não carregou (vale a memória da luta) */
function aparAcerta(c,fonte){
  const antes=c.ret||'',tinha=c.apar;
  if(!tinha&&!(fonte&&(fonte.tem||fonte.arena&&fonte.arena!==antes&&(!antes||antes===fonte.base))))return false;
  const a=c.apar=tinha||{};
  /* trocaram a foto na mão no meio da forma: essa passa a ser a aparência normal */
  let base=a.ativo&&a.h===aparMarca(antes)?a.base||'':antes;
  if(fonte){
    if(a.f===undefined){if(!base||base===fonte.base)base=fonte.arena||base}
    else if(a.f!==aparMarca(fonte.arena)&&aparMarca(base)===a.f)base=fonte.arena; /* a foto da ficha mudou durante a luta */
    a.f=aparMarca(fonte.arena);
    /* imagem embutida pesa: fica só na ficha, a luta guarda o endereço das outras */
    a.modos=Object.fromEntries(Object.entries(fonte.modos||{}).map(([id,m])=>[id,{n:m.n||'',quando:m.quando||'',...(/^data:/.test(m.img||'')?{}:{img:m.img}),...(/^data:/.test(m.arena||'')?{}:{arena:m.arena})}]));
  }
  let at=aparEscolhe(c,fonte?fonte.modos:a.modos);
  if(!at&&!fonte&&a.ativo&&a.h===aparMarca(antes)&&aparBoa(antes)&&aparLigado(c).includes(a.g))at={id:a.ativo,g:a.g,img:antes};
  if(at){a.base=base;a.ativo=at.id;a.g=at.g;a.h=aparMarca(at.img);c.ret=at.img}
  else{c.ret=base;delete a.base;delete a.ativo;delete a.g;delete a.h}
  return c.ret!==antes;
}
