function fundeAR(b,l,r){
  if(!l||!r||l.id!==r.id)return r||l;
  if(!b||b.id!==l.id)return l;
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const out=JSON.parse(JSON.stringify(r)),bm=new Map((b.comb||[]).map(c=>[c.id,c])),lm=new Map((l.comb||[]).map(c=>[c.id,c])),vistos=new Set(),comb=[];
  for(const c of r.comb||[]){vistos.add(c.id);const bc=bm.get(c.id),lc=lm.get(c.id);
    if(!lc){if(!bc)comb.push(c);continue}        /* eu tirei da luta (tinha na base): sai; o outro pôs agora: fica */
    if(!bc){comb.push(lc);continue}
    const mesclado={...c};
    for(const k of new Set([...Object.keys(bc),...Object.keys(lc)])){if(!eq(bc[k],lc[k]))mesclado[k]=lc[k]}
    comb.push(mesclado)}                /* eu não mexi: vale o do servidor; eu mexi: vale o meu */
  for(const c of l.comb||[])if(!vistos.has(c.id)&&!bm.has(c.id))comb.push(c); /* entrou por mim */
  out.comb=comb;
  for(const k of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])){
    if(k==='mesa'&&l.mesa&&r.mesa){
      const merge=(base,local,remoto)=>{
        const v={...remoto};
        for(const campo of new Set([...Object.keys(base||{}),...Object.keys(local||{})])){
          if(!eq(base?.[campo],local?.[campo])){
            if(Object.hasOwn(local||{},campo))v[campo]=local[campo];else delete v[campo];
          }
        }
        return v;
      };
      out.mesa=merge(b.mesa,l.mesa,r.mesa);
      out.mesa.pos=merge(b.mesa?.pos,l.mesa.pos,r.mesa.pos);
      continue;
    }
    if(k==='comb'||k==='log'||k==='rev')continue;
    if(!eq(b[k],l[k]))out[k]=l[k]}
  const turno=(!eq(b.vez,l.vez)||!eq(b.ordem,l.ordem)?l:r);const ativo=turno.ordem?.[turno.vez];
  const ids=new Set(comb.map(c=>c.id));out.ordem=(out.ordem||[]).filter(x=>ids.has(x));
  if(out.ordem.includes(ativo))out.vez=out.ordem.indexOf(ativo);else out.vez=Math.max(0,Math.min(out.vez||0,out.ordem.length-1));
  const chave=x=>x.em+'|'+x.t,ja=new Set((r.log||[]).map(chave)),bl=new Set((b.log||[]).map(chave));
  out.log=(r.log||[]).concat((l.log||[]).filter(x=>!bl.has(chave(x))&&!ja.has(chave(x)))).sort((x,y)=>x.em-y.em).slice(-400);
  out.rev=r.rev;return out;
}
